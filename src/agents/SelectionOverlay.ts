import type { Agent, Rect, RegisteredComponent } from './types';

interface Box {
  root: HTMLDivElement;
  label: HTMLSpanElement;
  guideX: HTMLDivElement;
  guideY: HTMLDivElement;
  color: string;
}

/**
 * Figma-style selection frames that track live DOM rects.
 * Uses fixed positioning, so the frames stay glued to components
 * during scroll, resize and layout changes.
 */
export class SelectionOverlay {
  private container: HTMLDivElement;
  private pageLayer: HTMLDivElement;
  private navbarLayer: HTMLDivElement;
  private pageTop = 0;
  private boxes = new Map<string, Box>();

  constructor() {
    this.container = document.createElement('div');
    this.container.className = 'selection-layer';
    this.container.setAttribute('aria-hidden', 'true');
    this.pageLayer = document.createElement('div');
    this.navbarLayer = document.createElement('div');
    this.pageLayer.className = this.navbarLayer.className = 'selection-region';
    this.container.append(this.pageLayer, this.navbarLayer);
    document.body.appendChild(this.container);
  }

  update(agents: readonly Agent[], registry: { get(id: string): RegisteredComponent | undefined }, contentTop = 0): void {
    if (contentTop !== this.pageTop) {
      this.pageTop = contentTop;
      this.pageLayer.style.clipPath = contentTop ? `inset(${contentTop}px 0 0)` : '';
    }
    for (const agent of agents) {
      const box = this.ensure(agent);
      const record = agent.taskId ? registry.get(agent.taskId) : undefined;
      const active =
        record &&
        !record.completed &&
        (agent.state === 'approach' || agent.state === 'select' || agent.state === 'construct');

      if (!active || !record) {
        box.root.classList.remove('is-on');
        box.guideX.classList.remove('is-on');
        box.guideY.classList.remove('is-on');
        continue;
      }

      const region = record.section === 'nav' ? this.navbarLayer : this.pageLayer;
      if (box.root.parentElement !== region) region.append(box.guideX, box.guideY, box.root);

      const rect = record.el.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2) {
        box.root.classList.remove('is-on');
        box.guideX.classList.remove('is-on');
        box.guideY.classList.remove('is-on');
        continue;
      }
      const pad = 5;
      this.place(box.root, {
        x: rect.left - pad,
        y: rect.top - pad,
        width: rect.width + pad * 2,
        height: rect.height + pad * 2,
      });
      box.label.hidden = record.el.matches('.build-words, .build-action');
      if (!box.label.hidden) {
        box.label.textContent =
          agent.state === 'construct' ? `${record.label} · building` : record.label;
      }

      const centerY = rect.top + rect.height / 2;
      const centerX = rect.left + rect.width / 2;
      box.guideX.style.transform = `translate3d(0, ${centerY.toFixed(1)}px, 0)`;
      box.guideY.style.transform = `translate3d(${centerX.toFixed(1)}px, 0, 0)`;

      const on = agent.state !== 'approach';
      box.root.classList.toggle('is-on', on);
      box.root.classList.toggle('is-working', agent.state === 'construct');
      box.guideX.classList.toggle('is-on', on);
      box.guideY.classList.toggle('is-on', on);
    }
  }

  /** Hide every frame, e.g. after skip or when agents leave the page. */
  hideAll(): void {
    for (const box of this.boxes.values()) {
      box.root.classList.remove('is-on', 'is-working');
      box.guideX.classList.remove('is-on');
      box.guideY.classList.remove('is-on');
    }
  }

  private place(el: HTMLElement, rect: Rect): void {
    el.style.transform = `translate3d(${rect.x.toFixed(1)}px, ${rect.y.toFixed(1)}px, 0)`;
    el.style.width = `${rect.width.toFixed(1)}px`;
    el.style.height = `${rect.height.toFixed(1)}px`;
  }

  private ensure(agent: Agent): Box {
    const existing = this.boxes.get(agent.profile.id);
    if (existing) {
      if (existing.color !== agent.profile.color) {
        existing.color = agent.profile.color;
        for (const element of [existing.root, existing.guideX, existing.guideY]) {
          element.style.setProperty('--agent', existing.color);
        }
      }
      return existing;
    }

    const root = document.createElement('div');
    root.className = 'selection-box';
    root.style.setProperty('--agent', agent.profile.color);

    for (const corner of ['tl', 'tr', 'bl', 'br']) {
      const handle = document.createElement('span');
      handle.className = `selection-handle selection-handle--${corner}`;
      root.appendChild(handle);
    }
    const label = document.createElement('span');
    label.className = 'selection-label';
    root.appendChild(label);

    const guideX = document.createElement('div');
    guideX.className = 'selection-guide selection-guide--x';
    guideX.style.setProperty('--agent', agent.profile.color);
    const guideY = document.createElement('div');
    guideY.className = 'selection-guide selection-guide--y';
    guideY.style.setProperty('--agent', agent.profile.color);

    this.pageLayer.append(guideX, guideY, root);
    const box: Box = { root, label, guideX, guideY, color: agent.profile.color };
    this.boxes.set(agent.profile.id, box);
    return box;
  }

  mount(host: HTMLElement): void {
    host.append(this.container);
  }

  destroy(): void {
    this.container.remove();
    this.boxes.clear();
  }
}
