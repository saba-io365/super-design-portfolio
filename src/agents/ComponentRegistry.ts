import { textLinesOf } from '../utils/dom';
import type { BuildKind, RegisteredComponent } from './types';

const TEXT_KINDS: BuildKind[] = ['text', 'stat', 'nav'];

export const isTextKind = (kind: BuildKind): boolean => TEXT_KINDS.includes(kind);

/**
 * Central registry of every foreground component the agents construct.
 * Elements opt in with data-build / data-id / data-lines / data-priority.
 */
export class ComponentRegistry {
  private items = new Map<string, RegisteredComponent>();

  get all(): RegisteredComponent[] {
    return [...this.items.values()];
  }

  get size(): number {
    return this.items.size;
  }

  get completedCount(): number {
    let count = 0;
    for (const item of this.items.values()) if (item.completed) count += 1;
    return count;
  }

  get(id: string): RegisteredComponent | undefined {
    return this.items.get(id);
  }

  scan(root: ParentNode = document): void {
    root.querySelectorAll<HTMLElement>('[data-build]').forEach((el) => {
      const id = el.dataset.id;
      if (!id || this.items.has(id)) return;

      const kind = (el.dataset.build as BuildKind | undefined) ?? 'text';
      const section = el.closest<HTMLElement>('[data-section]')?.dataset.section ?? 'global';
      const lines = textLinesOf(el);
      const priority = Number(el.dataset.priority ?? '1');
      const totalChars = lines.reduce((sum, line) => sum + line.length, 0);

      const record: RegisteredComponent = {
        id,
        el,
        kind,
        section,
        priority: Number.isFinite(priority) ? priority : 1,
        label: el.dataset.label ?? id,
        lines,
        totalChars,
        visible: false,
        completed: false,
        assignedTo: null,
        typing: null,
        revealProgress: 0,
        revealStartedAt: 0,
        revealDuration: 0,
        revealing: false,
      };

      el.classList.add('is-pending');
      el.style.setProperty('--p', '0');
      this.items.set(id, record);
    });
  }

  /** Reserve the final text height so typing never shifts the layout. */
  private measure(record: RegisteredComponent): void {
    const { el } = record;
    const spans = el.querySelectorAll<HTMLElement>('.tw-line');
    spans.forEach((span, index) => {
      span.textContent = record.lines[index] ?? '';
    });
    el.style.minHeight = '';
    const height = el.offsetHeight;
    if (height > 0 && el.offsetWidth > 0) {
      el.style.minHeight = `${height}px`;
    }
    spans.forEach((span) => {
      span.textContent = '';
    });
  }

  measureAll(): void {
    this.items.forEach((record) => {
      if (isTextKind(record.kind) && !record.completed && record.visible) this.measure(record);
    });
  }

  activateComponent(id: string): number {
    let changed = 0;
    const record = this.items.get(id);
    if (record && !record.visible) {
      record.visible = true;
      record.el.classList.add('is-visible');
      if (isTextKind(record.kind)) this.measure(record);
      changed += 1;
    }
    this.items.forEach((item) => {
      if (item.section === 'global' && !item.visible) {
        item.visible = true;
        if (isTextKind(item.kind)) this.measure(item);
        changed += 1;
      }
    });
    return changed;
  }

  activate(section: string): number {
    let changed = 0;
    this.items.forEach((record) => {
      if (record.section === section && !record.visible) {
        record.visible = true;
        record.el.classList.add('is-visible');
        if (isTextKind(record.kind)) this.measure(record);
        changed += 1;
      }
      if (record.section === 'global' && !record.visible) {
        record.visible = true;
        if (isTextKind(record.kind)) this.measure(record);
        changed += 1;
      }
    });
    return changed;
  }

  /** Highest priority pending component in an active section. */
  nextTask(): RegisteredComponent | null {
    let best: RegisteredComponent | null = null;
    for (const record of this.items.values()) {
      if (!record.visible || record.completed || record.assignedTo) continue;
      if (!record.el.isConnected) continue;
      if (!best || record.priority > best.priority) best = record;
    }
    return best;
  }

  hasPending(): boolean {
    for (const record of this.items.values()) {
      if (!record.completed) return true;
    }
    return false;
  }

  hasPendingVisible(): boolean {
    for (const record of this.items.values()) {
      if (!record.completed && record.visible && !record.assignedTo) return true;
    }
    return false;
  }

  pendingVisibleCount(): number {
    let count = 0;
    for (const record of this.items.values()) {
      if (!record.completed && record.visible) count += 1;
    }
    return count;
  }

  /** Instantly complete everything (skip / reduced motion / safety net). */
  finishAll(): void {
    this.items.forEach((record) => {
      this.complete(record);
    });
  }

  complete(record: RegisteredComponent): void {
    if (record.completed) return;
    record.el.classList.remove('is-pending', 'is-typing', 'is-revealing');
    record.el.classList.add('is-built');
    record.el.style.setProperty('--p', '1');
    record.el.style.minHeight = '';
    if (isTextKind(record.kind)) {
      const spans = record.el.querySelectorAll<HTMLElement>('.tw-line');
      spans.forEach((span, index) => {
        span.textContent = record.lines[index] ?? '';
      });
      record.el.querySelector('.tw-caret')?.remove();
    }
    record.typing = null;
    record.revealing = false;
    record.revealProgress = 1;
    record.completed = true;
    record.assignedTo = null;
    record.el.removeAttribute('data-build');
  }

  reset(): void {
    this.items.forEach((record) => {
      record.completed = false;
      record.visible = false;
      record.assignedTo = null;
      record.typing = null;
      record.revealing = false;
      record.revealProgress = 0;
      record.revealStartedAt = 0;
      record.el.classList.remove('is-built', 'is-visible', 'is-typing', 'is-revealing');
      record.el.classList.add('is-pending');
      record.el.style.setProperty('--p', '0');
      record.el.setAttribute('data-build', record.kind);
      if (isTextKind(record.kind)) {
        record.el.querySelectorAll<HTMLElement>('.tw-line').forEach((span) => {
          span.textContent = '';
        });
        record.el.style.minHeight = '';
        record.el.querySelector('.tw-caret')?.remove();
      }
    });
  }
}
