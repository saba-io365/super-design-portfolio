import { tokenize } from '../utils/syntax';
import { textLinesOf } from '../utils/dom';
import type { BuildKind, RegisteredComponent, TextEdit } from './types';

const TEXT_KINDS: BuildKind[] = ['text', 'stat', 'nav', 'code', 'control'];

export const isTextKind = (kind: BuildKind): boolean => TEXT_KINDS.includes(kind);

/**
 * Central registry of every foreground component the agents construct.
 * Elements opt in with data-build / data-id / data-lines / data-priority.
 */
export class ComponentRegistry {
  private items = new Map<string, RegisteredComponent>();
  private covered = new Set<RegisteredComponent>();
  private scope: HTMLElement | null = null;

  get all(): RegisteredComponent[] {
    return [...this.items.values()];
  }

  get size(): number {
    return this.items.size;
  }

  get coveredTasks(): ReadonlySet<RegisteredComponent> {
    return this.covered;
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
    root.querySelectorAll<HTMLElement>('[data-build]').forEach((el) => this.register(el));
  }

  register(el: HTMLElement): RegisteredComponent | null {
    const id = el.dataset.id;
    if (!id || this.items.has(id)) return null;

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
      spans: Array.from(el.querySelectorAll<HTMLElement>('.tw-line')).filter((span) => span.closest('[data-build]') === el),
      tokens: kind === 'code' ? lines.map(tokenize) : null,
      caret: null,
      totalChars,
      typedChars: 0,
      visible: false,
      completed: false,
      assignedTo: null,
      typing: null,
      edit: null,
      revealProgress: 0,
      revealStartedAt: 0,
      revealDuration: 0,
      revealing: false,
    };

    el.classList.add('is-pending');
    el.style.setProperty('--p', '0');
    this.items.set(id, record);
    if (isTextKind(kind)) this.renderText(record, 0);
    return record;
  }

  unregister(el: HTMLElement): RegisteredComponent | null {
    const id = el.dataset.id;
    const record = id ? this.items.get(id) : undefined;
    if (!record || record.el !== el) return null;
    this.items.delete(record.id);
    this.covered.delete(record);
    return record;
  }

  setScope(scope: HTMLElement | null): void {
    this.scope = scope;
  }

  inScope(el: HTMLElement): boolean {
    return !this.scope || this.scope.contains(el);
  }

  renderText(record: RegisteredComponent, count: number, showCaret = false): void {
    record.caret?.remove();
    record.typedChars = count;
    if (record.kind === 'control') {
      record.el.style.setProperty('--p', String(count / Math.max(1, record.totalChars)));
    }
    let remaining = count;
    let caretHost = record.spans[0];
    record.spans.forEach((span, index) => {
      const line = record.lines[index] ?? '';
      const take = Math.min(line.length, remaining);
      if (span.dataset.charCount !== String(take)) {
        span.dataset.charCount = String(take);
        if (record.tokens) {
          span.replaceChildren();
          let left = take;
          for (const token of record.tokens[index] ?? []) {
            if (left <= 0) break;
            const text = token.text.slice(0, left);
            if (token.kind) {
              const element = document.createElement('span');
              element.className = `syntax-${token.kind}`;
              element.textContent = text;
              span.append(element);
            } else {
              span.append(text);
            }
            left -= text.length;
          }
        } else {
          span.textContent = line.slice(0, take);
        }
      }
      if (take > 0) caretHost = span;
      remaining -= take;
    });
    if (showCaret && caretHost) {
      caretHost.append(this.caretFor(record));
    }
  }

  renderEdit(record: RegisteredComponent, edit: TextEdit): void {
    const span = record.spans[0];
    const line = record.lines[0];
    if (!span || !line) return;
    const { step, letters } = edit;
    const restored = Math.max(0, step - letters.length);
    const hidden = letters.slice(restored, Math.min(step, letters.length));
    const caretAt = step <= letters.length ? letters[Math.min(step, letters.length - 1)]!
      : letters[restored - 1]! + 1;
    const caret = this.caretFor(record);
    delete span.dataset.charCount;
    span.replaceChildren();
    for (let index = 0; index < line.length; index++) {
      if (index === caretAt) span.append(caret);
      const letter = line[index]!;
      if (hidden.includes(index)) {
        const gap = document.createElement('span');
        gap.style.visibility = 'hidden';
        gap.textContent = letter;
        span.append(gap);
      } else {
        span.append(letter);
      }
    }
    if (caretAt === line.length) span.append(caret);
  }

  private caretFor(record: RegisteredComponent): HTMLElement {
    if (!record.caret) {
      record.caret = document.createElement('span');
      record.caret.className = 'tw-caret';
      record.caret.setAttribute('aria-hidden', 'true');
    }
    return record.caret;
  }

  setVisible(record: RegisteredComponent, visible: boolean): void {
    record.visible = visible;
    record.el.classList.toggle('is-visible', visible);
    if (!visible) this.covered.delete(record);
  }

  setCovered(record: RegisteredComponent, covered: boolean): void {
    if (covered) this.covered.add(record);
    else this.covered.delete(record);
  }

  /** Prefer work that matches an agent’s role within the priority queue. */
  nextTask(agentId?: string, canEnterFromEdge = true): RegisteredComponent | null {
    let best: RegisteredComponent | null = null;
    let score = -Infinity;
    for (const record of this.items.values()) {
      if (!record.visible || record.completed || record.assignedTo || this.covered.has(record)) continue;
      if (record.el.dataset.enterFromEdge && !canEnterFromEdge) continue;
      if (!record.el.isConnected || !this.inScope(record.el)) continue;
      const priority = record.priority + (agentId && record.el.dataset.role === agentId ? 3 : 0);
      if (priority > score) {
        best = record;
        score = priority;
      }
    }
    return best;
  }

  pendingVisibleCount(): number {
    let count = 0;
    for (const record of this.items.values()) {
      if (!record.completed && record.visible && !this.covered.has(record) && this.inScope(record.el)) count += 1;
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
    this.covered.delete(record);
    record.el.classList.remove('is-pending', 'is-typing', 'is-revealing');
    record.el.classList.add('is-built');
    record.el.style.setProperty('--p', '1');
    if (isTextKind(record.kind)) this.renderText(record, record.totalChars);
    record.typing = null;
    record.edit = null;
    record.revealing = false;
    record.revealProgress = 1;
    record.completed = true;
    record.assignedTo = null;
  }

  reset(): void {
    this.items.forEach((record) => this.resetRecord(record));
  }

  resetRecord(record: RegisteredComponent, visible = false, edit: TextEdit | null = null): void {
    this.covered.delete(record);
    record.completed = false;
    record.visible = visible;
    record.assignedTo = null;
    record.typing = null;
    record.edit = edit;
    record.revealing = false;
    record.revealProgress = 0;
    record.revealStartedAt = 0;
    record.revealDuration = 0;
    record.el.classList.remove('is-built', 'is-visible', 'is-typing', 'is-revealing');
    record.el.classList.add('is-pending');
    if (record.visible) record.el.classList.add('is-visible');
    record.el.style.setProperty('--p', '0');
    if (isTextKind(record.kind) && !edit) this.renderText(record, 0);
  }
}
