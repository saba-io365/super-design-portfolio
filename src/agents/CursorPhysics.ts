import { random } from '../utils/random';
import type { AgentProfile } from '../config/agents';
import type { Agent, CursorPath, Vec } from './types';

const TAU = Math.PI * 2;

/**
 * Cubic Bézier approach paths with random 360° entry geometry,
 * distance-aware duration and a subtle human-like wobble.
 */
export class CursorPhysics {
  static buildPath(from: Vec, to: Vec, overrideDuration?: number): CursorPath {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const distance = Math.hypot(dx, dy);
    const entryAngle = random(0, TAU);
    const bend = random(0.24, 0.62);
    const reach = Math.max(70, distance * bend);

    const p0 = { ...from };
    const p3 = { ...to };
    const c1 = {
      x: p0.x + Math.cos(entryAngle) * reach + random(-25, 25),
      y: p0.y + Math.sin(entryAngle) * reach + random(-25, 25),
    };
    const c2 = {
      x: p3.x + Math.cos(entryAngle + Math.PI + random(-0.5, 0.5)) * reach * random(0.6, 1.0),
      y: p3.y + Math.sin(entryAngle + Math.PI + random(-0.5, 0.5)) * reach * random(0.6, 1.0),
    };

    const duration =
      overrideDuration ??
      Math.max(350, Math.min(900, 160 + distance * random(0.6, 1.0)));

    return { p0, c1, c2, p3, start: performance.now(), duration };
  }

  static pointAt(path: CursorPath, t: number): Vec {
    const u = 1 - t;
    const a = u * u * u;
    const b = 3 * u * u * t;
    const c = 3 * u * t * t;
    const d = t * t * t;
    return {
      x: a * path.p0.x + b * path.c1.x + c * path.c2.x + d * path.p3.x,
      y: a * path.p0.y + b * path.c1.y + c * path.c2.y + d * path.p3.y,
    };
  }

  /** Off-screen entry point from a random direction. */
  static spawnPoint(width: number, height: number): Vec {
    const angle = random(0, TAU);
    const margin = random(40, 120);
    const radius = Math.max(width, height) * 0.7;
    return {
      x: width / 2 + Math.cos(angle) * radius + random(-margin, margin),
      y: height / 2 + Math.sin(angle) * radius * 0.8 + random(-margin, margin),
    };
  }

  static offscreenEdge(width: number, height: number): Vec {
    const angle = random(0, TAU);
    const radius = Math.max(width, height) * 0.95;
    return {
      x: width / 2 + Math.cos(angle) * radius,
      y: height / 2 + Math.sin(angle) * radius,
    };
  }

  static spawnAtBearing(width: number, height: number, bearing: number): Vec {
    const x = Math.cos(bearing);
    const y = Math.sin(bearing);
    const scale = Math.max(Math.abs(x), Math.abs(y));
    return { x: width / 2 + x / scale * (width / 2 + 35), y: height / 2 + y / scale * (height / 2 + 35) };
  }

  static createAgent(profile: AgentProfile, index: number): Agent {
    const point = this.spawnPoint(window.innerWidth, window.innerHeight);
    return {
      profile,
      state: 'idle',
      pos: point,
      target: point,
      path: null,
      taskId: null,
      stateSince: performance.now(),
      selectUntil: 0,
      jitterSeed: index * 13.37 + random(0, 10),
      ripple: null,
      visible: false,
    };
  }
}
