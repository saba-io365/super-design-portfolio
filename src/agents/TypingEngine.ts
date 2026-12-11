import type { ComponentRegistry } from './ComponentRegistry';
import { random } from '../utils/random';
import type { RegisteredComponent } from './types';

export class TypingEngine {
  private active = new Set<string>();

  constructor(private registry: ComponentRegistry) {}

  begin(record: RegisteredComponent): void {
    if (record.completed || record.typing || !record.visible) return;
    const now = performance.now();
    record.el.classList.add('is-typing');
    this.active.add(record.id);
    if (record.edit) {
      record.typing = { kind: 'edit', nextAt: now + random(72, 145) };
      this.registry.renderEdit(record, record.edit);
      return;
    }
    const requestedDuration = Number(record.el.dataset.duration);
    const standardDuration = record.kind === 'code'
      ? 2900
      : Math.min(1850, 250 + record.totalChars * 13);
    const duration = Number.isFinite(requestedDuration) && requestedDuration > 0 ? requestedDuration : standardDuration;
    const startedAt = now - duration * record.typedChars / Math.max(1, record.totalChars);
    record.typing = { kind: 'type', char: record.typedChars, startedAt, endAt: startedAt + duration };
    this.registry.renderText(record, record.typedChars, true);
  }

  get isActive(): boolean {
    return this.active.size > 0;
  }

  tick(now: number): string[] {
    const finished: string[] = [];
    for (const id of this.active) {
      const record = this.registry.get(id);
      if (!record?.typing || record.completed) {
        this.active.delete(id);
        continue;
      }
      const timing = record.typing;
      if (timing.kind === 'edit') {
        const edit = record.edit;
        if (!edit || now < timing.nextAt) continue;
        edit.step++;
        if (edit.step >= edit.letters.length * 2) {
          finished.push(id);
          this.active.delete(id);
        } else {
          this.registry.renderEdit(record, edit);
          timing.nextAt = now + (edit.step === edit.letters.length ? random(140, 320) : random(60, 155));
        }
        continue;
      }
      const fraction = Math.max(0, Math.min(1, (now - timing.startedAt) / (timing.endAt - timing.startedAt)));
      const count = Math.floor(record.totalChars * fraction);
      if (count > timing.char) {
        timing.char = count;
        this.registry.renderText(record, count, count < record.totalChars);
      }
      if (fraction >= 1) {
        finished.push(id);
        this.active.delete(id);
      }
    }
    return finished;
  }

  suspend(record: RegisteredComponent): void {
    this.active.delete(record.id);
    record.typing = null;
    record.caret?.remove();
    record.el.classList.remove('is-typing');
  }

  shiftTime(delta: number): void {
    for (const id of this.active) {
      const timing = this.registry.get(id)?.typing;
      if (!timing) continue;
      if (timing.kind === 'edit') {
        timing.nextAt += delta;
      } else {
        timing.startedAt += delta;
        timing.endAt += delta;
      }
    }
  }

  clear(): void {
    this.active.clear();
  }
}
