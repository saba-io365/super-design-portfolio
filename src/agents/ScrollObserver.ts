/** Tracks construction targets through page scroll, nested scrollers and tab changes. */
export class ScrollObserver {
  private pageObserver: IntersectionObserver | null = null;
  private foregroundObserver: IntersectionObserver | null = null;
  private pageTargets = new Set<HTMLElement>();
  private contentTop = 0;

  constructor(private onVisibility: (element: HTMLElement, visible: boolean) => void) {}

  observeAll(): void {
    this.disconnect();
    this.foregroundObserver = new IntersectionObserver(this.notify, { threshold: [0, Number.EPSILON] });
    this.pageObserver = this.observePage();
    document.querySelectorAll<HTMLElement>('[data-build]').forEach((el) => this.observe(el));
  }

  setContentTop(top: number): void {
    if (top === this.contentTop) return;
    this.contentTop = top;
    if (!this.pageObserver) return;
    this.pageObserver.disconnect();
    this.pageObserver = this.observePage();
    for (const target of this.pageTargets) this.pageObserver.observe(target);
  }

  observe(el: HTMLElement): void {
    if (el.closest('.site-nav, dialog')) {
      this.foregroundObserver?.observe(el);
    } else if (this.pageObserver) {
      this.pageTargets.add(el);
      this.pageObserver.observe(el);
    }
  }

  unobserve(el: HTMLElement): void {
    if (this.pageTargets.delete(el)) this.pageObserver?.unobserve(el);
    else this.foregroundObserver?.unobserve(el);
  }

  disconnect(): void {
    this.pageObserver?.disconnect();
    this.foregroundObserver?.disconnect();
    this.pageObserver = null;
    this.foregroundObserver = null;
    this.pageTargets.clear();
  }

  private observePage(): IntersectionObserver {
    return new IntersectionObserver(this.notify, {
      rootMargin: `-${this.contentTop}px 0px 0px`,
      threshold: [0, Number.EPSILON],
    });
  }

  private notify: IntersectionObserverCallback = (entries, observer) => {
    if (observer !== this.pageObserver && observer !== this.foregroundObserver) return;
    for (const { target, isIntersecting, intersectionRect } of entries) {
      this.onVisibility(target as HTMLElement, isIntersecting && intersectionRect.width > 0 && intersectionRect.height > 0);
    }
  };
}
