import type { Agent } from './types';

const FONT_STACK =
  '600 10px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

/** Canvas 2D pointer layer. One shared frame loop, never intercepts input. */
export class CursorRenderer {
  private ctx: CanvasRenderingContext2D | null;
  private dpr = 1;
  private width = 0;
  private height = 0;

  constructor(private canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext('2d');
    this.resize();
  }

  resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
  }

  draw(agents: readonly Agent[], now: number): void {
    const ctx = this.ctx;
    if (!ctx) return;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, this.width, this.height);

    for (const agent of agents) {
      if (!agent.visible) continue;
      this.drawRipple(ctx, agent, now);
      this.drawPointer(ctx, agent, now);
    }
  }

  private drawRipple(ctx: CanvasRenderingContext2D, agent: Agent, now: number): void {
    if (!agent.ripple) return;
    const age = now - agent.ripple.at;
    if (age < 0 || age > 640) return;
    const progress = age / 640;
    const radius = 6 + progress * 34;
    ctx.save();
    ctx.strokeStyle = agent.profile.color;
    ctx.globalAlpha = (1 - progress) * 0.85;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(agent.ripple.x, agent.ripple.y, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = (1 - progress) * 0.25;
    ctx.beginPath();
    ctx.arc(agent.ripple.x, agent.ripple.y, radius * 0.55, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  private drawPointer(ctx: CanvasRenderingContext2D, agent: Agent, now: number): void {
    let alpha = 1;
    let angle = 0;
    let scale = 1;
    if (agent.state === 'complete') {
      const t = Math.min(1, Math.max(0, (now - agent.stateSince) / 140));
      if (t >= 1) return;
      const eased = 1 - Math.pow(1 - t, 3);
      const dir = agent.jitterSeed % 2 === 0 ? 1 : -1;
      angle = dir * eased * Math.PI * 2;
      scale = 1 - eased * 0.65;
      alpha = 1 - eased;
    }

    const { x, y } = agent.pos;
    const lift = Math.sin(now / 260 + agent.jitterSeed) * 0.6;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y + lift);
    if (angle !== 0) ctx.rotate(angle);
    if (scale !== 1) ctx.scale(scale, scale);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(14, 5.8);
    ctx.quadraticCurveTo(7.5, 7.5, 5, 14);
    ctx.closePath();

    ctx.fillStyle = agent.profile.color;
    ctx.fill();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = '#000000';
    ctx.stroke();
    ctx.restore();

    if (agent.taskId) {
      this.drawLabel(ctx, agent, now);
    }
  }

  private drawLabel(ctx: CanvasRenderingContext2D, agent: Agent, now: number): void {
    const text = agent.profile.label;
    ctx.save();
    ctx.font = FONT_STACK;
    const width = ctx.measureText(text).width + 12;
    const x = agent.pos.x + 16;
    const y = agent.pos.y + 20 + Math.sin(now / 320 + agent.jitterSeed) * 1.2;
    ctx.fillStyle = agent.profile.color;
    ctx.beginPath();
    ctx.roundRect(x, y, width, 15, 2);
    ctx.fill();
    ctx.fillStyle = '#141414';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x + 6, y + 8);
    ctx.restore();
  }
}
