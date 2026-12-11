import { easeInOutCubic } from '../utils/easing';
import { clamp, random, shuffle } from '../utils/random';
import { CursorPhysics } from './CursorPhysics';
import type { Agent, CursorPath, Vec } from './types';

export interface DuelImpact extends Vec {
  at: number;
  bearing: number;
  colors: readonly string[];
}

interface DuelTrail {
  agent: Agent;
  from: Vec;
}

interface DuelTrack extends DuelTrail {
  legs: CursorPath[];
  endsAt: number;
}

function arc(from: Vec, to: Vec, start: number, end: number, bend: number): CursorPath {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const scale = bend / Math.max(1, Math.hypot(dx, dy));
  const x = -dy * scale;
  const y = dx * scale;
  return {
    p0: from, p3: to,
    c1: { x: from.x + dx / 3 + x, y: from.y + dy / 3 + y },
    c2: { x: to.x - dx / 3 + x, y: to.y - dy / 3 + y },
    start, duration: end - start,
  };
}

/** Fight groups rotate through all nine regions of the visible viewport. */
export class CursorDuel {
  private tracks: DuelTrack[] = [];
  private startedAt = 0;
  private speed = 1;
  private hits: DuelImpact[] = [];
  private regions: number[] = [];

  get active(): boolean { return this.tracks.length > 0; }
  get trails(): readonly DuelTrail[] { return this.tracks; }
  get impacts(): readonly DuelImpact[] { return this.hits; }

  setSpeed(speed: number, now: number): void {
    if (speed === this.speed) return;
    if (this.active) {
      const scale = this.speed / speed;
      this.startedAt = now - (now - this.startedAt) * scale;
      for (const hit of this.hits) if (hit.at > now) hit.at = now + (hit.at - now) * scale;
    }
    this.speed = speed;
  }

  start(fighters: readonly Agent[], now: number): void {
    const width = window.innerWidth;
    const height = window.innerHeight;
    this.startedAt = now;
    const groupCount = Math.max(1, Math.floor(fighters.length / 2));
    if (groupCount >= 9) this.regions = [];
    const reach = clamp(Math.min(width, height) * (groupCount > 5 ? 0.07 : 0.12), 16, 66);
    const inset = reach + 12;
    const spread = Math.min(random(108, 128), 405 / Math.max(1, groupCount - 1));
    for (let group = 0; group < groupCount; group++) {
      const index = group * 2;
      const remaining = fighters.length - index;
      const size = remaining <= 3 ? remaining : 2;
      const members = fighters.slice(index, index + size);
      if (!this.regions.length) this.regions = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8]);
      const region = this.regions.pop()!;
      const origin = {
        x: clamp((region % 3 + random(0.14, 0.86)) / 3 * width, inset, width - inset),
        y: clamp((Math.floor(region / 3) + random(0.14, 0.86)) / 3 * height, inset, height - inset),
      };
      const bearing = random(0, Math.PI * 2);
      const turn = random(0.85, 1.65) * (Math.random() < 0.5 ? -1 : 1);
      const offset = (group + random(0, 0.2)) * spread;
      const firstHit = 445 + offset + random(0, spread * 0.2);
      const secondHit = 900 + offset + random(0, spread * 0.2);
      const colors = members.map(({ profile }) => profile.color);
      this.hits.push(
        { ...origin, at: now + firstHit / this.speed, bearing, colors },
        { ...origin, at: now + secondHit / this.speed, bearing: bearing + turn, colors },
      );

      const point = (angle: number, distance: number): Vec => ({
        x: clamp(origin.x + Math.cos(angle) * distance, 12, width - 12),
        y: clamp(origin.y + Math.sin(angle) * distance, 12, height - 12),
      });
      members.forEach((agent, slot) => {
        const axis = bearing + slot / size * 2 * Math.PI;
        const from = agent.visible ? { ...agent.pos } : CursorPhysics.spawnAtBearing(width, height, axis);
        const first = point(axis, reach);
        const cross = point(axis + Math.PI, reach);
        const second = point(axis + Math.PI + turn, reach);
        const land = point(axis + turn, reach);
        const fallBack = CursorPhysics.spawnAtBearing(width, height, axis + random(Math.PI / 2, Math.PI * 1.5));
        const lunge = random(86, 130);
        const returnLunge = random(80, 118);
        const end = secondHit + returnLunge + random(245, 335);
        const legs = [
          arc(from, first, offset + slot * 47 + random(0, 40), firstHit - lunge, reach * 0.62),
          arc(first, cross, firstHit - lunge, firstHit + lunge, reach * 0.1),
          arc(cross, second, firstHit + lunge, secondHit - returnLunge, reach * 0.35),
          arc(second, land, secondHit - returnLunge, secondHit + returnLunge, reach * 0.1),
          arc(land, fallBack, secondHit + returnLunge, end, reach * 0.32),
        ];
        agent.state = 'duel';
        agent.stateSince = now;
        agent.pos = { ...from };
        agent.target = first;
        agent.path = null;
        agent.ripple = null;
        this.tracks.push({ agent, legs, from, endsAt: end });
      });
    }
  }

  tick(now: number): void {
    if (!this.active) return;
    const elapsed = (now - this.startedAt) * this.speed;
    let activeTracks = 0;
    for (const track of this.tracks) {
      if (elapsed >= track.endsAt) {
        track.agent.state = 'idle';
        track.agent.visible = false;
        track.agent.stateSince = now;
        continue;
      }
      this.tracks[activeTracks++] = track;
      const leg = track.legs.find(({ start, duration }) => elapsed < start + duration);
      if (!leg || elapsed < leg.start) continue;
      track.agent.visible = true;
      const t = clamp((elapsed - leg.start) / leg.duration, 0, 1);
      track.agent.pos = CursorPhysics.pointAt(leg, easeInOutCubic(t));
      track.agent.target = leg.p3;
      track.from = CursorPhysics.pointAt(leg, easeInOutCubic(Math.max(0, t - 0.18)));
    }
    this.tracks.length = activeTracks;
    if (!activeTracks) this.hits = [];
  }

  stop(now: number): void {
    if (!this.active) return;
    for (const { agent } of this.tracks) {
      agent.state = 'idle';
      agent.visible = false;
      agent.stateSince = now;
    }
    this.tracks = [];
    this.hits = [];
  }

  shiftTime(delta: number): void {
    this.startedAt += delta;
    for (const hit of this.hits) hit.at += delta;
  }
}
