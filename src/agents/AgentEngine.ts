import { AGENT_PROFILES } from '../config/agents';
import { rectCenter } from '../utils/dom';
import { random } from '../utils/random';
import { AgentController } from './AgentController';
import { ComponentRegistry, isTextKind } from './ComponentRegistry';
import { CursorRenderer } from './CursorRenderer';
import { PerformanceManager } from './PerformanceManager';
import { RevealController } from './RevealController';
import { ScrollObserver } from './ScrollObserver';
import { SelectionOverlay } from './SelectionOverlay';
import { TaskScheduler } from './TaskScheduler';
import { TypingEngine } from './TypingEngine';
import type { Agent, EngineSnapshot, SnapshotListener } from './types';

const IDLE_EXIT_MS = 1800;

/**
 * The multi-agent construction engine.
 *
 * One requestAnimationFrame loop drives cursor physics, typing, reveals,
 * selection frames and scheduling. All high-frequency state lives here,
 * outside React.
 */
export class AgentEngine {
  readonly registry = new ComponentRegistry();

  private scheduler = new TaskScheduler(this.registry);
  private typing = new TypingEngine(this.registry);
  private reveal = new RevealController(this.registry);
  private agents = new AgentController();
  private perf = new PerformanceManager();
  private scroll: ScrollObserver | null = null;
  private overlay: SelectionOverlay | null = null;
  private renderer: CursorRenderer | null = null;
  private canvas: HTMLCanvasElement | null = null;

  private listeners = new Set<SnapshotListener>();
  private raf = 0;
  private running = false;
  private paused = false;
  private pausedAt = 0;
  private lastNow = 0;
  private lastEmit = 0;
  private started = false;
  private resizedAt = 0;
  private sweepQueued = false;
  private removeMotionListener: (() => void) | null = null;

  get isPaused(): boolean {
    return this.paused;
  }

  subscribe(listener: SnapshotListener): () => void {
    this.listeners.add(listener);
    listener(this.snapshot());
    return () => this.listeners.delete(listener);
  }

  start(): void {
    if (this.started) return;
    this.started = true;
    this.registry.scan();

    this.canvas = document.createElement('canvas');
    this.canvas.className = 'cursor-layer';
    this.canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(this.canvas);
    this.renderer = new CursorRenderer(this.canvas);
    this.overlay = new SelectionOverlay();

    this.agents.setProfiles(this.profiles());

    this.scroll = new ScrollObserver((id) => this.onComponent(id));
    this.scroll.observeAll();

    window.addEventListener('resize', this.onResize);
    window.addEventListener('scroll', this.onScroll, { passive: true });
    this.removeMotionListener = this.perf.onChange(() => this.onMotionChange());

    if (this.perf.reducedMotion) {
      this.skip();
      return;
    }
    this.wake();
    this.emit(true);
  }

  private profiles() {
    return AGENT_PROFILES.slice(0, this.perf.agentBudget());
  }

  private onComponent(id: string): void {
    const activated = this.registry.activateComponent(id);
    if (this.registry.nextTask() === null) return;
    if (activated === 0 && this.registry.pendingVisibleCount() === 0) return;

    this.agents.setProfiles(this.profiles());
    for (const agent of this.agents.agents) {
      if (!agent.visible && (agent.state === 'idle' || agent.state === 'exit')) {
        this.agents.respawn(agent, performance.now());
      }
    }
    this.wake();
  }

  private onMotionChange(): void {
    if (this.perf.reducedMotion) this.skip();
  }

  private onResize = (): void => {
    this.renderer?.resize();
    const now = performance.now();
    if (now - this.resizedAt < 180) return;
    this.resizedAt = now;
    this.registry.measureAll();
    this.syncTargets(now);
    this.wake();
  };

  private onScroll = (): void => {
    if (this.sweepQueued) return;
    this.sweepQueued = true;
    requestAnimationFrame(() => {
      this.sweepQueued = false;
      this.sweepPassedComponents();
      this.syncTargets(performance.now());
    });
  };

  /** Finish components the visitor has already scrolled past. */
  private sweepPassedComponents(): void {
    for (const record of this.registry.all) {
      if (record.completed || !record.visible) continue;
      const rect = record.el.getBoundingClientRect();
      if (rect.bottom < -80) {
        this.registry.complete(record);
        this.finishAgentFor(record.id);
      }
    }
  }

  private syncTargets(now: number): void {
    for (const agent of this.agents.agents) {
      if (agent.state !== 'approach' || !agent.taskId) continue;
      const record = this.registry.get(agent.taskId);
      if (!record || record.completed) continue;
      const rect = record.el.getBoundingClientRect();
      const target = rectCenter(rect);
      if (Math.hypot(target.x - agent.target.x, target.y - agent.target.y) > 60) {
        this.agents.retarget(agent, target, now);
      }
    }
  }

  private update(now: number, dt: number): void {
    // Progress typing and reveals that agents already started.
    for (const id of this.typing.tick(now)) this.completeComponent(id, now);
    for (const id of this.reveal.tick(now)) this.completeComponent(id, now);

    this.agents.tick(now);

    for (const agent of this.agents.agents) {
      switch (agent.state) {
        case 'idle':
          this.assignOrExit(agent, now);
          break;
        case 'select':
          if (now >= agent.selectUntil) this.beginConstruction(agent, now);
          break;
        case 'construct':
          this.followTask(agent, now, dt);
          break;
        case 'complete':
          if (now - agent.stateSince > 180) {
            agent.state = 'idle';
            agent.stateSince = now;
          }
          break;
        default:
          break;
      }
    }
  }

  private assignOrExit(agent: Agent, now: number): void {
    const record = this.scheduler.claim(agent.profile.id);
    if (!record) {
      if (this.registry.pendingVisibleCount() > 0) return;
      if (now - agent.stateSince > IDLE_EXIT_MS) this.agents.sendExit(agent, now);
      return;
    }

    const rect = record.el.getBoundingClientRect();
    if (rect.bottom < -40 || rect.top > window.innerHeight + 260) {
      this.registry.complete(record);
      return;
    }

    if (!agent.visible) this.agents.respawn(agent, now);
    agent.taskId = record.id;
    agent.state = 'assign';
    agent.stateSince = now;
    const target = rectCenter(rect);
    const offset = { x: target.x + random(-3, 3), y: target.y + random(-2, 2) };
    this.agents.sendTo(agent, offset, now);
  }

  private beginConstruction(agent: Agent, now: number): void {
    if (!agent.taskId) {
      agent.state = 'idle';
      agent.stateSince = now;
      return;
    }
    const record = this.registry.get(agent.taskId);
    if (!record || record.completed) {
      agent.state = 'complete';
      agent.stateSince = now;
      return;
    }
    if (!record.visible) {
      record.assignedTo = null;
      agent.taskId = null;
      agent.state = 'idle';
      agent.stateSince = now;
      return;
    }
    agent.state = 'construct';
    agent.stateSince = now;
    if (isTextKind(record.kind)) this.typing.begin(record);
    else this.reveal.begin(record);
  }

  private followTask(agent: Agent, now: number, dt: number): void {
    if (!agent.taskId) {
      agent.state = 'idle';
      agent.stateSince = now;
      return;
    }
    const record = this.registry.get(agent.taskId);
    if (!record) {
      agent.state = 'complete';
      agent.stateSince = now;
      return;
    }
    if (record.completed) {
      agent.state = 'complete';
      agent.stateSince = now;
      return;
    }
    const rect = record.el.getBoundingClientRect();

    // Safety net: never let an agent work on content nobody can see.
    if (rect.bottom < -80) {
      this.registry.complete(record);
      agent.state = 'complete';
      agent.stateSince = now;
      agent.taskId = null;
      return;
    }
    if (now - agent.stateSince > 25000) {
      this.registry.complete(record);
      agent.state = 'complete';
      agent.stateSince = now;
      agent.taskId = null;
      return;
    }

    const caret = record.typing
      ? record.el.querySelector<HTMLElement>('.tw-caret')
      : null;

    const caretRect = caret?.getBoundingClientRect();

    const target = caretRect && caretRect.height > 0
      ? { x: caretRect.right + 2, y: caretRect.bottom + 2 }
      : rectCenter(rect);

    this.agents.workNear(agent, target, now, dt);
  }

  private completeComponent(id: string, now: number): void {
    const record = this.registry.get(id);
    if (!record || record.completed) return;
    this.registry.complete(record);
    this.finishAgentFor(id, now);
    this.wake();
  }

  private finishAgentFor(componentId: string, now = performance.now()): void {
    for (const agent of this.agents.agents) {
      if (agent.taskId !== componentId) continue;
      agent.state = 'complete';
      agent.stateSince = now;
      agent.taskId = null;
      agent.path = null;
    }
  }

  private snapshot(): EngineSnapshot {
    const total = this.registry.size;
    const built = this.registry.completedCount;
    return {
      active: this.agents.activeCount,
      progress: total === 0 ? 0 : built / total,
      paused: this.paused,
      done: total > 0 && built === total,
      built,
      total,
    };
  }

  private emit(force = false): void {
    const now = performance.now();
    if (!force && now - this.lastEmit < 140) return;
    this.lastEmit = now;
    const snapshot = this.snapshot();
    this.listeners.forEach((listener) => listener(snapshot));
  }

  private shouldRun(): boolean {
    if (this.paused) return false;
    if (this.typing.isActive || this.reveal.isActive) return true;
    if (this.agents.agents.some((agent) => agent.visible || agent.state !== 'idle')) return true;
    if (this.registry.pendingVisibleCount() > 0) return true;
    return false;
  }

  private loop = (now: number): void => {
    this.raf = 0;
    if (!this.running) return;
    const dt = Math.min(64, now - (this.lastNow || now));
    this.lastNow = now;

    if (!this.paused) this.update(now, dt);

    this.overlay?.update(this.agents.agents, this.registry);
    this.renderer?.draw(this.agents.agents, now);
    this.emit();

    if (!this.paused && this.shouldRun()) {
      this.raf = requestAnimationFrame(this.loop);
    } else {
      this.running = false;
      this.renderer?.draw(this.agents.agents, now);
      this.emit(true);
    }
  };

  wake(): void {
    if (this.paused || this.perf.reducedMotion) return;
    if (this.running) return;
    this.running = true;
    this.lastNow = performance.now();
    this.raf = requestAnimationFrame(this.loop);
  }

  pause(): void {
    if (this.paused) return;
    this.paused = true;
    this.pausedAt = performance.now();
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.running = false;
    this.emit(true);
  }

  resume(): void {
    if (!this.paused) return;
    const delta = performance.now() - this.pausedAt;
    this.paused = false;
    for (const agent of this.agents.agents) {
      if (agent.path) agent.path.start += delta;
      if (agent.selectUntil) agent.selectUntil += delta;
      agent.stateSince += delta;
    }
    this.registry.all.forEach((record) => {
      if (record.typing) record.typing.nextAt += delta;
      if (record.revealing) record.revealStartedAt += delta;
    });
    this.wake();
    this.emit(true);
  }

  skip(): void {
    this.paused = false;
    this.registry.finishAll();
    this.typing.clear();
    this.reveal.clear();
    this.scheduler.releaseAll();
    this.agents.hideAll();
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.running = false;
    this.renderer?.draw([], performance.now());
    this.overlay?.hideAll();
    this.emit(true);
  }

  replay(): void {
    this.registry.reset();
    this.typing.clear();
    this.reveal.clear();
    this.scheduler.releaseAll();
    this.agents.resetAll();
    this.paused = false;

    // Sections the visitor has already passed stay fully constructed.
    // Sections below the viewport wait for their own agents, as on first load.
    document.querySelectorAll<HTMLElement>('[data-section]').forEach((el) => {
      const id = el.dataset.section;
      if (!id) return;
      const rect = el.getBoundingClientRect();
      if (rect.top > window.innerHeight) return;
      this.registry.activate(id);
      if (rect.bottom < 0) {
        this.registry.all
          .filter((record) => record.section === id)
          .forEach((record) => this.registry.complete(record));
      }
    });

    this.scroll?.activateIntersecting();
    this.registry.activate('global');
    for (const agent of this.agents.agents) {
      if (!agent.visible) this.agents.respawn(agent, performance.now());
    }
    this.lastNow = performance.now();
    this.wake();
    this.emit(true);
  }

  destroy(): void {
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.running = false;
    this.started = false;
    this.scroll?.disconnect();
    this.overlay?.destroy();
    this.canvas?.remove();
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('scroll', this.onScroll);
    this.removeMotionListener?.();
    this.listeners.clear();
  }
}
