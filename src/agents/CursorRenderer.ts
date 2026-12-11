import { clamp } from '../utils/random';
import { getCursorProfile, isHardwareConstrained } from './deviceProfile';
import type { CursorDuel, DuelImpact } from './CursorDuel';
import type { Agent } from './types';

type Point = readonly [x: number, y: number];
type Polygon = readonly [Point, ...Point[]];

const INK = '#141811';
const PATH_HEIGHT = 28.4;
const OUTLINE_WIDTH = 3.6;
const FONT_STACK = '600 10px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

// The upper-left curve meets the hotspot at (0, 0).
function makePointerPath(): Path2D {
  const path = new Path2D();
  path.moveTo(0, 0);
  path.bezierCurveTo(1.2, -1.5, 2.7, -1.5, 4.1, 0.2);
  path.lineTo(22.2, 12.3);
  path.bezierCurveTo(24.85, 14.2, 24.2, 17.35, 21.45, 17.8);
  path.lineTo(11.25, 19.25);
  path.quadraticCurveTo(10.2, 19.4, 9.35, 20.3);
  path.lineTo(3.3, 26.35);
  path.bezierCurveTo(1.15, 28.2, -1.22, 27.2, -1.22, 24.7);
  path.lineTo(-1.22, 3.3);
  path.quadraticCurveTo(-1.22, 1.1, 0, 0);
  path.closePath();
  return path;
}

function makePath([first, ...rest]: Polygon): Path2D {
  const path = new Path2D();
  path.moveTo(first[0], first[1]);
  for (const [x, y] of rest) path.lineTo(x, y);
  path.closePath();
  return path;
}

/** Canvas 2D pointer layer. One shared frame loop, never intercepts input. */
export class CursorRenderer {
  private ctx: CanvasRenderingContext2D | null;
  private dpr = 1;
  private width = 0;
  private height = 0;
  private pointerHeight: number = 24;
  private constrained = isHardwareConstrained(navigator, window.matchMedia('(any-pointer: coarse)').matches);
  private introPointers = false;
  private pointerPaths = {
    classic: makePointerPath(),
    delta: makePath([[0, 0], [24, 16], [13, 17], [7, 27], [4, 18]]),
    notch: makePath([[0, 0], [25, 10], [18, 17], [12, 14], [11, 22], [4, 28], [2, 18]]),
    swept: makePath([[0, 0], [21, 8], [25, 17], [14, 16], [9, 27], [4, 22], [7, 14]]),
  };
  private labelPlates = new Map<string, { width: number; path: Path2D }>();

  constructor(private canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext('2d');
    this.resize();
  }

  resize(): void {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.pointerHeight = getCursorProfile().height;
    const area = Math.max(1, this.width * this.height);
    const pixelBudget = this.constrained ? 540_000 : 2_400_000;
    this.dpr = Math.min(window.devicePixelRatio || 1, this.constrained ? 1 : 2, Math.sqrt(pixelBudget / area));
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
  }

  useIntroPointers(enabled: boolean): void {
    this.introPointers = enabled;
  }

  draw(agents: readonly Agent[], now: number, duel?: CursorDuel,
    contentTop = 0, navbarAgent?: (agent: Agent) => boolean): void {
    const ctx = this.ctx;
    if (!ctx) return;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, this.width, this.height);

    if (contentTop > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, contentTop, this.width, Math.max(0, this.height - contentTop));
      ctx.clip();
    }

    if (duel?.active) {
      ctx.save();
      ctx.globalAlpha = 0.55;
      ctx.lineCap = 'round';
      ctx.lineWidth = 1.6;
      for (const { agent, from } of duel.trails) {
        if (!agent.visible) continue;
        ctx.strokeStyle = agent.profile.color;
        ctx.beginPath();
        ctx.moveTo(from.x, from.y);
        ctx.lineTo(agent.pos.x, agent.pos.y);
        ctx.stroke();
      }
      ctx.restore();
      for (const impact of duel.impacts) this.drawClash(ctx, impact, now);
      for (const { agent } of duel.trails) if (agent.visible) this.drawPointer(ctx, agent, now);
    }

    for (const agent of agents) {
      if (!agent.visible || (contentTop > 0 && navbarAgent?.(agent))) continue;
      this.drawRipple(ctx, agent, now);
      this.drawPointer(ctx, agent, now);
    }

    if (contentTop > 0) {
      ctx.restore();
      for (const agent of agents) {
        if (!agent.visible || !navbarAgent?.(agent)) continue;
        this.drawRipple(ctx, agent, now);
        this.drawPointer(ctx, agent, now);
      }
    }
  }

  private drawClash(ctx: CanvasRenderingContext2D, impact: DuelImpact, now: number): void {
    const t = (now - impact.at) / 280;
    if (t < 0 || t >= 1) return;
    const scale = this.pointerHeight / 24;
    const raysPerColor = this.constrained ? 2 : 4;
    ctx.save();
    ctx.translate(impact.x, impact.y);
    ctx.rotate(impact.bearing + Math.PI / 4);
    ctx.scale(scale, scale);
    ctx.globalAlpha = 0.82 * (1 - t);
    ctx.lineWidth = 1.65;
    for (const color of impact.colors) {
      ctx.strokeStyle = color;
      ctx.beginPath();
      for (let ray = 0; ray < raysPerColor; ray++) {
        const distance = 5 + t * (ray % 2 ? 35 : 24);
        ctx.moveTo(distance, 0);
        ctx.lineTo(distance + 8 * (1 - t), 0);
        ctx.rotate(2 * Math.PI / raysPerColor);
      }
      ctx.stroke();
      ctx.rotate(2 * Math.PI / (raysPerColor * impact.colors.length));
    }
    ctx.strokeStyle = '#fff';
    ctx.strokeRect(-4 - t * 8, -4 - t * 8, 8 + t * 16, 8 + t * 16);
    ctx.restore();
  }

  private drawRipple(ctx: CanvasRenderingContext2D, agent: Agent, now: number): void {
    if (!agent.ripple) return;
    const progress = (now - agent.ripple.at) / 480;
    if (progress < 0 || progress >= 1) return;

    const pulseScale = this.pointerHeight / 24;
    const radius = (7 + 21 * progress) * pulseScale;
    const arm = (4 + 3 * progress) * pulseScale;
    ctx.save();
    ctx.translate(agent.ripple.x, agent.ripple.y);
    ctx.rotate(Math.PI / 4 + progress * 0.16);
    ctx.globalAlpha = (1 - progress) * 0.9;
    ctx.strokeStyle = agent.profile.color;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let corner = 0; corner < 4; corner++) {
      ctx.moveTo(radius - arm, -radius);
      ctx.lineTo(radius, -radius);
      ctx.lineTo(radius, -radius + arm);
      ctx.rotate(Math.PI / 2);
    }
    ctx.stroke();
    ctx.restore();
  }

  private drawPointer(ctx: CanvasRenderingContext2D, agent: Agent, now: number): void {
    const { x, y } = agent.pos;
    const pointerScale = (this.pointerHeight - OUTLINE_WIDTH) / PATH_HEIGHT;
    const travelling = agent.state === 'approach' || agent.state === 'exit';
    let angle = travelling ? Math.sin(now / 145 + agent.jitterSeed) * 0.18 : 0;
    let scale = pointerScale;
    let alpha = 1;

    if (agent.state === 'duel') {
      angle = Math.atan2(agent.target.y - y, agent.target.x - x) + 3 * Math.PI / 4;
    }

    if (agent.state === 'complete') {
      const t = clamp((now - agent.stateSince) / 160, 0, 1);
      if (t === 1) return;
      angle = t * (Math.floor(agent.jitterSeed) % 2 === 0 ? 0.85 : -0.85);
      scale *= 1 - t * 0.55;
      alpha = 1 - t;
    }

    ctx.save();
    ctx.translate(x, y);
    if (angle) ctx.rotate(angle);
    if (scale !== 1) ctx.scale(scale, scale);
    const path = this.pointerPaths[this.introPointers || agent.state === 'duel' ? agent.profile.shape : 'classic'];
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#080a08';
    ctx.fill(path);

    ctx.lineJoin = 'round';
    ctx.strokeStyle = INK;
    ctx.lineWidth = OUTLINE_WIDTH / pointerScale;
    ctx.stroke(path);

    ctx.strokeStyle = agent.profile.color;
    ctx.lineWidth = 2.15 / pointerScale;
    ctx.stroke(path);

    if (!this.constrained || agent.state !== 'duel') {
      ctx.strokeStyle = '#f8fff7';
      ctx.globalAlpha = alpha * 0.62;
      ctx.lineWidth = 0.52 / pointerScale;
      ctx.stroke(path);
    }
    ctx.restore();

    if (agent.taskId && x >= 0 && x <= this.width && y >= 0 && y <= this.height) {
      this.drawLabel(ctx, agent);
    }
  }

  private drawLabel(ctx: CanvasRenderingContext2D, agent: Agent): void {
    const text = agent.profile.label;
    ctx.save();
    ctx.font = FONT_STACK;
    let plate = this.labelPlates.get(text);
    if (!plate) {
      const width = Math.ceil(ctx.measureText(text).width) + 18;
      const path = makePath([[0, 4], [4, 0], [width, 0], [width, 11], [width - 4, 15], [0, 15]]);
      plate = { width, path };
      this.labelPlates.set(text, plate);
    }

    const { width, path } = plate;
    const { x, y } = agent.pos;
    const gapX = this.pointerHeight + 1;
    const gapY = this.pointerHeight * 0.5;
    const left = clamp(x + gapX + width > this.width ? x - width - 7 : x + gapX, 2, this.width - width - 2);
    const top = clamp(y + gapY + 17 > this.height ? y - 20 : y + gapY, 2, this.height - 17);
    ctx.translate(left, top);

    ctx.fillStyle = INK;
    ctx.fill(path);
    ctx.strokeStyle = agent.profile.color;
    ctx.lineWidth = 1;
    ctx.stroke(path);
    ctx.fillStyle = agent.profile.color;
    ctx.fillRect(4, 5, 3, 5);
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 10, 8);
    ctx.restore();
  }
}
