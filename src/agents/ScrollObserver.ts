/** Tracks construction targets through page scroll, nested scrollers and tab changes. */
export class ScrollObserver {
  private observer: IntersectionObserver | null = null;

  constructor(private onVisibility: (element: HTMLElement, visible: boolean) => void) {}

  observeAll(): void {
    this.disconnect();
    this.observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        this.onVisibility(target as HTMLElement, isIntersecting);
      }
    });

    document.querySelectorAll<HTMLElement>('[data-build]').forEach((el) => this.observe(el));
  }

  observe(el: HTMLElement): void {
    this.observer?.observe(el);
  }

  unobserve(el: HTMLElement): void {
    this.observer?.unobserve(el);
  }

  disconnect(): void {
    this.observer?.disconnect();
    this.observer = null;
  }
}
