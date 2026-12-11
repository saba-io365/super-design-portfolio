import type { AgentProfile } from '../config/agents';
import { AGENT_TIMING } from '../config/agents';
import { easeInOutCubic } from '../utils/easing';
import { random } from '../utils/random';
import { CursorPhysics } from './CursorPhysics';
import type { Agent, Vec } from './types';

interface MotionResult {
  arrived: Agent[];
  exited: Agent[];
}

/**
 * Owns agent lifecycle and movement. Agents enter from random bearings,
 * travel on Bézier curves, hover while working and leave the viewport
 * when there is nothing left for them to construct.
 */
export class AgentController {
  agents: Agent[] = [];
  private speed = 1;

  setSpeed(speed: number, now: number): void {
    if (speed === this.speed) return;
    const scale = this.speed / speed;
    for (const { path } of this.agents) {
      if (!path) continue;
      // Keep the current position on the curve while changing its remaining travel time.
      path.start = now - (now - path.start) * scale;
      path.duration *= scale;
    }
    this.speed = speed;
  }

  setProfiles(profiles: readonly AgentProfile[]): void {
    const existing = new Map(this.agents.map((agent) => [agent.profile.id, agent]));
    this.agents = profiles.map((profile, index) => {
      const agent = existing.get(profile.id);
      if (!agent) return CursorPhysics.createAgent(profile, index);
      agent.profile = profile;
      return agent;
    });
  }

  resetAll(): void {
    this.agents.forEach((agent) => {
      agent.state = 'idle';
      agent.taskId = null;
      agent.path = null;
      agent.ripple = null;
      agent.visible = false;
      agent.pos = CursorPhysics.spawnPoint(window.innerWidth, window.innerHeight);
      agent.target = { ...agent.pos };
      agent.selectUntil = 0;
      agent.stateSince = performance.now();
    });
  }

  hideAll(): void {
    this.agents.forEach((agent) => {
      agent.visible = false;
      agent.path = null;
      agent.state = 'idle';
      agent.taskId = null;
    });
  }

  get activeCount(): number {
    return this.agents.filter((agent) => agent.visible && agent.state !== 'exit' && agent.state !== 'idle')
      .length;
  }

  get visibleCount(): number {
    return this.agents.filter((agent) => agent.visible).length;
  }

  respawn(agent: Agent, now: number, bearing?: number): void {
    agent.pos = bearing === undefined ? CursorPhysics.spawnPoint(window.innerWidth, window.innerHeight)
      : CursorPhysics.spawnAtBearing(window.innerWidth, window.innerHeight, bearing);
    agent.visible = true;
    agent.state = 'idle';
    agent.stateSince = now;
    agent.taskId = null;
    agent.path = null;
    agent.ripple = null;
  }

  sendTo(agent: Agent, target: Vec, now: number): void {
    agent.visible = true;
    agent.target = target;
    agent.path = this.pathTo(agent, target, now);
    agent.state = 'approach';
    agent.stateSince = now;
    agent.ripple = null;
  }

  retarget(agent: Agent, target: Vec, now: number): void {
    agent.target = target;
    agent.path = this.pathTo(agent, target, now, random(420, 800));
  }

  sendExit(agent: Agent, now: number, bearing?: number): void {
    agent.state = 'exit';
    agent.stateSince = now;
    agent.taskId = null;
    agent.path = this.pathTo(
      agent,
      bearing === undefined ? CursorPhysics.offscreenEdge(window.innerWidth, window.innerHeight)
        : CursorPhysics.spawnAtBearing(window.innerWidth, window.innerHeight, bearing),
      now,
      random(AGENT_TIMING.exitMin, AGENT_TIMING.exitMax),
    );
  }

  private pathTo(agent: Agent, target: Vec, now: number, duration?: number) {
    const path = CursorPhysics.buildPath(agent.pos, target, duration);
    path.start = now;
    path.duration /= this.speed;
    return path;
  }

  /** Hover near the active component while it is being typed or revealed. */
  workNear(agent: Agent, target: Vec, now: number, dt: number): void {
    const phase = now / 240 + agent.jitterSeed;
    const jitterX = Math.sin(phase) * 1.4 + Math.sin(phase * 0.4) * 0.7;
    const jitterY = Math.cos(phase * 1.2) * 1.4;
    const ease = 1 - Math.exp(-dt * this.speed / 40);
    agent.pos.x += (target.x + jitterX - agent.pos.x) * ease;
    agent.pos.y += (target.y + jitterY - agent.pos.y) * ease;
    agent.target = target;
  }

  tick(now: number): MotionResult {
    const arrived: Agent[] = [];
    const exited: Agent[] = [];

    for (const agent of this.agents) {
      if (!agent.path || !agent.visible) continue;
      if (agent.state !== 'approach' && agent.state !== 'exit') continue;

      const raw = Math.min(1, (now - agent.path.start) / Math.max(1, agent.path.duration));
      const eased = easeInOutCubic(raw);
      const point = CursorPhysics.pointAt(agent.path, eased);
      const wobble = (1 - raw) * 2.0;
      agent.pos.x = point.x + Math.sin(raw * Math.PI * 3.1 + agent.jitterSeed) * wobble;
      agent.pos.y = point.y + Math.cos(raw * Math.PI * 2.6 + agent.jitterSeed) * wobble;

      if (raw < 1) continue;
      agent.path = null;

      if (agent.state === 'exit') {
        agent.visible = false;
        agent.state = 'idle';
        agent.stateSince = now;
        exited.push(agent);
        continue;
      }

      agent.pos = { ...agent.target };
      agent.state = 'select';
      agent.stateSince = now;
      agent.selectUntil = now + random(AGENT_TIMING.selectMin, AGENT_TIMING.selectMax);
      agent.ripple = {
        x: agent.target.x + random(-6, 6),
        y: agent.target.y + random(-4, 4),
        at: now,
      };
      arrived.push(agent);
    }

    return { arrived, exited };
  }
}
