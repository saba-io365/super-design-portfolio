/**
 * Announces individual [data-build] components as they scroll into view.
 * On initial page load, only components already in the viewport activate —
 * anything below the fold waits until the user actually scrolls to it.
 */
export class ScrollObserver {
  private observer: IntersectionObserver | null = null;

  constructor(private onComponent: (id: string) => void) {}

  observeAll(): void {
    if (typeof IntersectionObserver === 'undefined') {
      document.querySelectorAll<HTMLElement>('[data-build]').forEach((el) => {
        const id = el.dataset.id;
        if (id) this.onComponent(id);
      });
      return;
    }

    this.observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          const id = el.dataset.id;
          if (id) {
            this.onComponent(id);
            this.observer?.unobserve(el);
          }
        }
      },
      { rootMargin: '0px 0px 0px 0px', threshold: 0 },
    );

    document.querySelectorAll<HTMLElement>('[data-build]').forEach((el) => {
      this.observer?.observe(el);
    });

    if (typeof window !== 'undefined') {
      this.activateIntersecting();
    }
  }

  activateIntersecting(): void {
    document.querySelectorAll<HTMLElement>('[data-build]').forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.bottom > 0 && rect.top < window.innerHeight) {
        const id = el.dataset.id;
        if (id) {
          this.onComponent(id);
          this.observer?.unobserve(el);
        }
      }
    });
  }

  disconnect(): void {
    this.observer?.disconnect();
    this.observer = null;
  }
}
