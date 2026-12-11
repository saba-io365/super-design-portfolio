import { createAgentProfiles, createFighterProfile, CURSOR_SPEED, MAX_FIGHTER_COUNT } from '../config/agents';
import { rectCenter } from '../utils/dom';
import { clamp, random, randomInt, shuffle } from '../utils/random';
import { AgentController } from './AgentController';
import { ComponentRegistry, isTextKind } from './ComponentRegistry';
import { CursorDuel } from './CursorDuel';
import { CursorPhysics } from './CursorPhysics';
import { CursorRenderer } from './CursorRenderer';
import { PerformanceManager } from './PerformanceManager';
import { RevealController } from './RevealController';
import { ScrollObserver } from './ScrollObserver';
import { SelectionOverlay } from './SelectionOverlay';
import { TaskScheduler } from './TaskScheduler';
import { TypingEngine } from './TypingEngine';
import type { Agent, EngineSnapshot, RegisteredComponent, SnapshotListener, Vec } from './types';

const IDLE_EXIT_MS = 350;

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
  private duel = new CursorDuel();
  private fighters: Agent[] = [];
  private introBearing: number | null = null;
  private cursorSpeed: number = CURSOR_SPEED.default;
  private nameSectors: number[] = [];
  private nameEntries = new Map<Agent, number>();
  private profiles = createAgentProfiles();
  private perf = new PerformanceManager();
  private scroll: ScrollObserver | null = null;
  private navbar: HTMLElement | null = null;
  private navbarObserver: ResizeObserver | null = null;
  private navbarBottom = 0;
  private overlay: SelectionOverlay | null = null;
  private overlayHost: HTMLElement | null = null;
  private renderer: CursorRenderer | null = null;
  private canvas: HTMLCanvasElement | null = null;

  private listeners = new Set<SnapshotListener>();
  private raf = 0;
  private running = false;
  private paused = false;
  private skipped = false;
  private pausedAt = 0;
  private lastNow = 0;
  private lastEmit = 0;
  private started = false;
  private resizedAt = 0;
  private targetsDirty = false;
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

    this.syncProfiles();

    if (typeof IntersectionObserver !== 'undefined') {
      this.scroll = new ScrollObserver((el, visible) => this.onVisibility(el, visible));
      this.navbar = document.querySelector<HTMLElement>('.site-nav');
      this.measureNavbar();
      this.scroll.observeAll();
      if (this.navbar && typeof ResizeObserver !== 'undefined') {
        this.navbarObserver = new ResizeObserver(this.measureNavbar);
        this.navbarObserver.observe(this.navbar);
      }
    }

    window.addEventListener('resize', this.onResize);
    window.addEventListener('scroll', this.onScroll, { passive: true });
    this.removeMotionListener = this.perf.onChange(() => this.onMotionChange());

    if (this.perf.reducedMotion || !this.scroll) {
      this.skip();
      return;
    }
    this.wake();
    this.emit(true);
  }

  registerElement(el: HTMLElement): void {
    if (!this.started) return;
    const record = this.registry.register(el);
    if (!record) return;
    if (this.skipped || this.perf.reducedMotion) this.registry.complete(record);
    else this.scroll?.observe(el);
    this.emit();
  }

  unregisterElement(el: HTMLElement): void {
    const record = this.registry.unregister(el);
    if (!record) return;
    this.scroll?.unobserve(el);
    this.finishAgentFor(record.id);
    this.emit();
  }

  retypeText(id: string, fromLeft: boolean): boolean {
    const record = this.registry.get(id);
    if (!record?.completed || !this.scroll || this.paused || this.skipped || this.perf.reducedMotion) return false;
    if (record.kind !== 'text' || record.lines.length !== 1 || !this.registry.inScope(record.el)) return false;
    const line = record.lines[0]!;
    const positions = Array.from(line.matchAll(/\S/g), (match) => match.index!);
    if (!positions.length) return false;
    const start = fromLeft || positions.length === 1 ? 0 : randomInt(1, positions.length - 1);
    const count = randomInt(2, fromLeft ? Math.max(2, positions.length) : 5);
    this.registry.resetRecord(record, false, { letters: positions.slice(start, start + count), step: 0 });
    this.scroll.observe(record.el);
    return true;
  }

  setOverlayHost(host: HTMLElement | null, preserveFrame = false): void {
    this.duel.stop(performance.now());
    this.introBearing = null;
    this.syncCursorSpeed();
    this.overlayHost = host;
    this.renderer?.useIntroPointers(false);
    this.registry.setScope(host);
    this.targetsDirty = true;
    if (this.canvas) (host ?? document.body).append(this.canvas);
    this.overlay?.mount(host ?? document.body);
    this.overlay?.hideAll();
    if (!preserveFrame) this.renderer?.draw([], performance.now());

    for (const agent of this.agents.agents) {
      const record = agent.taskId ? this.registry.get(agent.taskId) : undefined;
      if (!record || (host && host.contains(record.el))) continue;
      if (host || record.el.closest('dialog')) {
        this.releaseConstruction(record);
        this.finishAgentFor(record.id);
      }
    }
    if (this.registry.nextTask() || this.registry.coveredTasks.size) this.wake();
  }

  playOverlay(host: HTMLElement): void {
    this.setOverlayHost(host);
    if (this.perf.reducedMotion || !this.scroll) return;

    if (this.skipped) {
      this.skipped = false;
      for (const record of this.registry.all) {
        if (host.contains(record.el)) this.registry.resetRecord(record);
      }
      this.scroll.observeAll();
    }
    this.introBearing = random(0, 2 * Math.PI);
    this.syncCursorSpeed();
    this.renderer?.useIntroPointers(true);
    if (this.paused) this.resume();
    this.wake();
  }

  playCursorDuel(count: number): boolean {
    if (!Number.isInteger(count) || count < 1 || count > MAX_FIGHTER_COUNT) return false;
    if (this.paused || this.perf.reducedMotion || this.duel.active) return false;
    if (this.overlayHost && this.introBearing === null) return false;

    while (this.fighters.length < count) {
      const index = this.fighters.length;
      this.fighters.push(CursorPhysics.createAgent(createFighterProfile(index), index));
    }
    this.duel.start(shuffle(this.fighters.slice(0, count)), performance.now());
    this.wake();
    return true;
  }

  stopCursorDuel(): void {
    if (!this.duel.active) return;
    this.duel.stop(performance.now());
    this.wake();
  }

  carryOverlayAgents(destination: HTMLElement): void {
    this.duel.stop(performance.now());
    this.introBearing = null;
    this.syncCursorSpeed();
    this.registry.setScope(destination);
    this.targetsDirty = true;
    this.overlay?.hideAll();

    for (const agent of this.agents.agents) {
      const record = agent.taskId ? this.registry.get(agent.taskId) : undefined;
      if (record && destination.contains(record.el)) continue;
      if (record) this.releaseConstruction(record);
      if (!agent.visible) continue;
      agent.taskId = null;
      agent.path = null;
      agent.ripple = null;
      agent.state = 'idle';
      agent.stateSince = performance.now();
    }
    this.wake();
  }

  setAgentLimit(limit: number | null): void {
    this.perf.setAgentLimit(limit);
    this.syncProfiles();
    this.emit(true);
  }

  setCursorSpeed(value: number): void {
    if (!Number.isFinite(value)) return;
    const speed = clamp(value, CURSOR_SPEED.min, CURSOR_SPEED.max);
    if (speed === this.cursorSpeed) return;
    this.cursorSpeed = speed;
    this.syncCursorSpeed();
    this.emit(true);
  }

  private syncCursorSpeed(): void {
    const speed = this.introBearing === null ? this.cursorSpeed / 100 : 1;
    const now = this.paused ? this.pausedAt : performance.now();
    this.agents.setSpeed(speed, now);
    this.duel.setSpeed(speed, now);
  }

  private syncProfiles(): void {
    const profiles = this.profiles.slice(0, this.perf.agentBudget());
    const current = this.agents.agents;
    if (profiles.length === current.length && profiles.every((profile, index) => profile === current[index]?.profile)) return;

    for (const agent of this.agents.agents.slice(profiles.length)) {
      this.nameEntries.delete(agent);
      const record = agent.taskId ? this.registry.get(agent.taskId) : undefined;
      if (record && !record.completed) this.releaseConstruction(record);
    }

    this.agents.setProfiles(profiles);
    this.overlay?.hideAll();
    this.emit(true);
    if (this.registry.nextTask()) this.wake();
  }

  private onVisibility(el: HTMLElement, visible: boolean): void {
    const record = this.registry.get(el.dataset.id ?? '');
    if (!record || record.el !== el || record.completed || record.visible === visible) return;
    this.registry.setVisible(record, visible);
    if (!visible && record.assignedTo) {
      this.releaseConstruction(record);
      this.finishAgentFor(record.id);
    }
    if (visible && this.registry.inScope(record.el)) this.wake();
  }

  private onMotionChange(): void {
    if (this.perf.reducedMotion) this.skip();
    this.syncProfiles();
  }

  private measureNavbar = (): void => {
    const bottom = Math.max(0, Math.ceil(this.navbar?.getBoundingClientRect().bottom ?? 0));
    if (bottom === this.navbarBottom) return;
    this.navbarBottom = bottom;
    this.scroll?.setContentTop(bottom);
    this.targetsDirty = true;
    if (!this.skipped) this.wake();
  };

  private onResize = (): void => {
    this.renderer?.resize();
    this.measureNavbar();
    this.syncProfiles();
    const now = performance.now();
    if (now - this.resizedAt < 180) return;
    this.resizedAt = now;
    this.duel.stop(now);
    this.targetsDirty = true;
    this.wake();
  };

  private onScroll = (): void => {
    if (!this.running && !this.registry.coveredTasks.size) return;
    this.targetsDirty = true;
    this.wake();
  };

  private syncTargets(now: number): void {
    for (const record of this.registry.coveredTasks) {
      if (!record.visible || !this.registry.inScope(record.el)) continue;
      const rect = record.el.getBoundingClientRect();
      if (!this.navbarCovers(record, rect, this.approachPoint(record, rect))) this.registry.setCovered(record, false);
    }
    for (const agent of this.agents.agents) {
      if (!agent.taskId) continue;
      const record = this.registry.get(agent.taskId);
      if (!record || record.completed) continue;
      const rect = record.el.getBoundingClientRect();
      const target = this.workPoint(record, rect);
      if (this.deferCoveredTask(record, rect, target, now)) continue;
      if (agent.state === 'approach' && Math.hypot(target.x - agent.target.x, target.y - agent.target.y) > 60) {
        this.agents.retarget(agent, target, now);
      }
    }
  }

  private contentTop(record: RegisteredComponent): number {
    return record.section === 'nav' || this.overlayHost?.contains(record.el) ? 0 : this.navbarBottom;
  }

  private navbarCovers(record: RegisteredComponent, rect: DOMRect, target: Vec): boolean {
    const top = this.contentTop(record);
    return top > 0 && (rect.bottom <= top || target.y <= top);
  }

  private deferCoveredTask(record: RegisteredComponent, rect: DOMRect, target: Vec, now: number): boolean {
    if (!this.navbarCovers(record, rect, target)) return false;
    this.registry.setCovered(record, true);
    this.releaseConstruction(record);
    this.finishAgentFor(record.id, now);
    return true;
  }

  private navbarAgent = (agent: Agent): boolean => {
    const record = agent.taskId ? this.registry.get(agent.taskId) : undefined;
    return record?.section === 'nav' && !record.completed;
  };

  private approachPoint(record: RegisteredComponent, rect: DOMRect): Vec {
    if (!isTextKind(record.kind) || !record.spans[0]) return this.revealPoint(record, rect);
    if (record.typedChars > 0) {
      const line = record.spans.reduce((last, span) => Number(span.dataset.charCount) > 0 ? span : last, record.spans[0]);
      const range = document.createRange();
      const last = line.lastChild;
      if (record.edit?.step === 0 && last?.nodeType === Node.TEXT_NODE) {
        range.setStart(last, record.edit.letters[0]!);
        range.collapse(true);
      } else {
        range.selectNodeContents(last?.lastChild ?? last ?? line);
        range.collapse(false);
      }
      const tail = range.getBoundingClientRect();
      if (tail.height > 0) return { x: tail.right + 2, y: tail.bottom + 2 };
    }
    const line = record.spans[0].getBoundingClientRect();
    return { x: line.left + 2, y: line.bottom };
  }

  private revealPoint(record: RegisteredComponent, rect: DOMRect): Vec {
    const center = rectCenter(rect);
    const sweep = record.kind === 'image' || record.kind === 'graphic' || record.kind === 'button' || record.kind === 'icon';
    return {
      x: sweep ? rect.left + Math.min(record.revealProgress, 0.98) * rect.width : center.x,
      y: Math.max(20, this.contentTop(record) + 2, Math.min(window.innerHeight - 24, center.y)),
    };
  }

  private workPoint(record: RegisteredComponent, rect: DOMRect): Vec {
    const caret = record.typing ? record.caret?.getBoundingClientRect() : null;
    return caret && caret.height > 0 ? { x: caret.right + 2, y: caret.bottom + 2 } : this.approachPoint(record, rect);
  }

  private update(now: number, dt: number): void {
    if (this.targetsDirty) {
      this.targetsDirty = false;
      this.syncTargets(now);
    }
    // Progress typing and reveals that agents already started.
    for (const id of this.typing.tick(now)) this.completeComponent(id, now);
    for (const id of this.reveal.tick(now)) this.completeComponent(id, now);

    this.duel.tick(now);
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
    const record = this.scheduler.claim(agent.profile.id, !agent.visible);
    if (!record) {
      if (agent.visible && now - agent.stateSince > IDLE_EXIT_MS) this.agents.sendExit(agent, now);
      return;
    }

    const rect = record.el.getBoundingClientRect();
    if (!rect.width || rect.bottom < -40 || rect.top > window.innerHeight + 100) {
      this.registry.setVisible(record, false);
      this.releaseConstruction(record);
      return;
    }
    const target = this.approachPoint(record, rect);
    if (this.deferCoveredTask(record, rect, target, now)) return;

    if (!agent.visible) {
      let bearing = this.introBearing === null ? undefined : this.introBearing + 2 * Math.PI
        * this.agents.agents.indexOf(agent) / this.agents.agents.length;
      if (record.el.dataset.enterFromEdge) {
        if (!this.nameSectors.length) this.nameSectors = shuffle([0, 1, 2, 3, 4, 5, 6, 7]);
        bearing = (this.nameSectors.pop()! + random(0.1, 0.9)) * Math.PI / 4;
        this.nameEntries.set(agent, bearing);
      }
      this.agents.respawn(agent, now, bearing);
    }
    agent.taskId = record.id;
    agent.state = 'assign';
    agent.stateSince = now;
    const offset = { x: target.x + random(-3, 3), y: Math.max(this.contentTop(record) + 1, target.y + random(-2, 2)) };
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
    if (this.contentTop(record) > 0) {
      const rect = record.el.getBoundingClientRect();
      if (this.deferCoveredTask(record, rect, this.approachPoint(record, rect), now)) return;
    }
    agent.state = 'construct';
    agent.stateSince = now;
    if (isTextKind(record.kind)) {
      record.el.style.setProperty('--typing-ink', agent.profile.color);
      this.typing.begin(record);
    } else {
      this.reveal.begin(record);
    }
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

    if (!rect.width || rect.bottom < -80 || rect.top > window.innerHeight + 160) {
      this.registry.setVisible(record, false);
      this.releaseConstruction(record);
      this.finishAgentFor(record.id, now);
      return;
    }

    const caret = record.typing ? record.caret : null;
    if (caret && record.el.dataset.followCaret) {
      const viewport = record.el.closest<HTMLElement>('[data-output-viewport]');
      if (viewport) {
        const bounds = viewport.getBoundingClientRect();
        const bottom = caret.getBoundingClientRect().bottom;
        if (bottom > bounds.bottom - 12) viewport.scrollTop += bottom - bounds.bottom + 16;
      }
    }
    const target = this.workPoint(record, rect);
    if (this.deferCoveredTask(record, rect, target, now)) return;
    this.agents.workNear(agent, target, now, dt);
  }

  private releaseConstruction(record: RegisteredComponent): void {
    if (record.typing) this.typing.suspend(record);
    if (record.revealing) this.reveal.suspend(record);
    record.assignedTo = null;
  }

  private completeComponent(id: string, now: number): void {
    const record = this.registry.get(id);
    if (!record || record.completed) return;
    const nameAgent = record.el.dataset.enterFromEdge ? this.agents.agents.find((agent) => agent.taskId === id) : undefined;
    this.registry.complete(record);
    this.scroll?.unobserve(record.el);
    this.finishAgentFor(id, now);
    if (nameAgent?.visible) {
      const entry = this.nameEntries.get(nameAgent) ?? random(0, 2 * Math.PI);
      this.agents.sendExit(nameAgent, now, entry + random(Math.PI * 0.5, Math.PI * 1.5));
      this.nameEntries.delete(nameAgent);
    }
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
      teamSize: this.agents.agents.length,
      agentLimit: this.perf.agentLimit,
      cursorSpeed: this.cursorSpeed,
      profiles: this.profiles,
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
    if (this.duel.active) return true;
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

    const contentTop = this.overlayHost ? 0 : this.navbarBottom;
    this.overlay?.update(this.agents.agents, this.registry, contentTop);
    this.renderer?.draw(this.agents.agents, now, this.duel, contentTop, this.navbarAgent);
    this.emit();

    if (!this.paused && this.shouldRun()) {
      this.raf = requestAnimationFrame(this.loop);
    } else {
      this.running = false;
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
    const now = performance.now();
    const delta = now - this.pausedAt;
    this.paused = false;
    this.duel.shiftTime(delta);
    for (const agent of this.agents.agents) {
      if (agent.path) agent.path.start += delta;
      if (agent.selectUntil) agent.selectUntil += delta;
      agent.stateSince += delta;
    }
    this.targetsDirty = true;
    this.typing.shiftTime(delta);
    this.registry.all.forEach((record) => {
      if (record.revealing) record.revealStartedAt += delta;
    });
    this.wake();
    this.emit(true);
  }

  skip(): void {
    this.duel.stop(performance.now());
    this.paused = false;
    this.skipped = true;
    this.registry.finishAll();
    this.scroll?.disconnect();
    this.typing.clear();
    this.reveal.clear();
    this.scheduler.releaseAll();
    this.nameEntries.clear();
    this.agents.hideAll();
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.running = false;
    this.renderer?.draw([], performance.now());
    this.overlay?.hideAll();
    this.emit(true);
  }

  replay({ fromTop = false } = {}): void {
    if (fromTop) window.scrollTo({ top: 0, behavior: 'instant' });
    if (this.perf.reducedMotion || !this.scroll) return;
    this.skipped = false;
    this.duel.stop(performance.now());
    this.scroll?.disconnect();
    this.registry.reset();
    this.typing.clear();
    this.reveal.clear();
    this.profiles = createAgentProfiles();
    this.syncProfiles();
    this.agents.resetAll();
    this.nameEntries.clear();
    this.paused = false;
    this.overlay?.hideAll();

    this.scroll?.observeAll();
    this.wake();
    this.emit(true);
  }

  destroy(): void {
    this.duel.stop(performance.now());
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.running = false;
    this.started = false;
    this.scroll?.disconnect();
    this.navbarObserver?.disconnect();
    this.overlay?.destroy();
    this.canvas?.remove();
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('scroll', this.onScroll);
    this.removeMotionListener?.();
    this.listeners.clear();
  }
}
