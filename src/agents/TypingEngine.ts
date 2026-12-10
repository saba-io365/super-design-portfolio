import type { ComponentRegistry } from './ComponentRegistry';
import type { RegisteredComponent } from './types';

const prefersReducedTyping = (): boolean =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const BATCH_DURATION_MS = 1400;

/**
 * Types real characters into an already space-reserved text component.
 * All active components in a batch pace themselves to finish together.
 */
export class TypingEngine {
  private active = new Set<string>();
  private batchEndAt = 0;

  constructor(private registry: ComponentRegistry) {}

  begin(record: RegisteredComponent): void {
    if (record.completed || record.typing) return;
    // Only start typing if the component has been measured (visible)
    // and has height reserved. If not measured yet, skip — it will be
    // picked up when the section activates and measures it.
    if (!record.visible) return;
    const now = performance.now();
    if (this.active.size === 0 || this.batchEndAt <= now) {
      this.batchEndAt = now + (prefersReducedTyping() ? 0 : BATCH_DURATION_MS);
    }
    record.typing = { char: 0, nextAt: now };
    record.el.classList.add('is-typing');
    this.active.add(record.id);
    this.render(record);
  }

  get isActive(): boolean {
    return this.active.size > 0;
  }

  tick(now: number): string[] {
    const finished: string[] = [];
    const remainingMs = Math.max(0, this.batchEndAt - now);
    const progress =
      BATCH_DURATION_MS <= 0 ? 1 : Math.min(1, Math.max(0, 1 - remainingMs / BATCH_DURATION_MS));

    for (const id of [...this.active]) {
      const record = this.registry.get(id);
      if (!record || !record.visible) {
        if (record && record.assignedTo === null) this.active.delete(id);
        continue;
      }
      if (record.completed) {
        this.active.delete(id);
        continue;
      }
      if (!record.typing) {
        this.active.delete(id);
        continue;
      }

      const targetChar =
        now >= this.batchEndAt
          ? record.totalChars
          : Math.min(record.totalChars, Math.floor(record.totalChars * progress));

      if (targetChar > record.typing.char || now >= this.batchEndAt) {
        record.typing.char = targetChar;
        this.render(record);
      }

      if (now >= this.batchEndAt && record.typing.char >= record.totalChars) {
        finished.push(record.id);
        this.active.delete(id);
      }
    }

    if (this.active.size === 0) {
      this.batchEndAt = 0;
    }
    return finished;
  }

  private render(record: RegisteredComponent): void {
    if (!record.typing) return;
    const spans = record.el.querySelectorAll<HTMLElement>('.tw-line');
    let remaining = record.typing.char;
    let caretHost: HTMLElement | null = null;

    spans.forEach((span, index) => {
      const line = record.lines[index] ?? '';
      const take = Math.max(0, Math.min(line.length, remaining));
      const segment = line.slice(0, take);
      span.textContent = segment;
      if (segment.length > 0) caretHost = span;
      remaining -= take;
    });

    record.el.querySelector('.tw-caret')?.remove();
    if (record.typing.char < record.totalChars) {
      const caret = document.createElement('span');
      caret.className = 'tw-caret';
      caret.setAttribute('aria-hidden', 'true');
      (caretHost ?? spans[0] ?? record.el).appendChild(caret);
    }
    record.el.dataset.progress = String(
      record.totalChars === 0 ? 1 : record.typing.char / record.totalChars,
    );
  }

  clear(): void {
    this.active.clear();
  }
}
