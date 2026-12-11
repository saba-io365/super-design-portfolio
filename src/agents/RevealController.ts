import { random } from '../utils/random';
import type { ComponentRegistry } from './ComponentRegistry';
import type { RegisteredComponent } from './types';

const DURATIONS: Record<string, [number, number]> = {
  image: [600, 1000],
  graphic: [700, 1100],
  card: [500, 800],
  button: [350, 600],
  icon: [250, 400],
  divider: [280, 450],
  text: [0, 0],
  stat: [0, 0],
  nav: [0, 0],
};

/**
 * Progressive reveals for images, graphics, buttons, icons and dividers.
 * Each reveal is driven by the assigned cursor and writes a CSS custom
 * property, so the whole construction shares one animation clock.
 */
export class RevealController {
  private active = new Set<string>();

  constructor(private registry: ComponentRegistry) {}

  begin(record: RegisteredComponent): void {
    if (record.completed || record.revealing) return;
    const [min, max] = DURATIONS[record.kind] ?? [600, 900];
    if (!record.revealDuration) record.revealDuration = random(min, max);
    record.revealStartedAt = performance.now() - record.revealProgress * record.revealDuration;
    record.revealing = true;
    record.el.classList.add('is-revealing');
    this.active.add(record.id);
  }

  get isActive(): boolean {
    return this.active.size > 0;
  }

  tick(now: number): string[] {
    const finished: string[] = [];
    for (const id of [...this.active]) {
      const record = this.registry.get(id);
      if (!record?.revealing || record.completed) {
        this.active.delete(id);
        continue;
      }
      const raw = (now - record.revealStartedAt) / Math.max(1, record.revealDuration);
      const progress = Math.min(1, raw);
      record.revealProgress = progress;
      record.el.style.setProperty('--p', progress.toFixed(4));
      if (progress >= 1) {
        finished.push(record.id);
        this.active.delete(id);
      }
    }
    return finished;
  }

  suspend(record: RegisteredComponent): void {
    this.active.delete(record.id);
    record.revealing = false;
    record.el.classList.remove('is-revealing');
  }

  clear(): void {
    this.active.clear();
  }
}
