import { isReducedMotion } from '../utils/dom';

export class PerformanceManager {
  private media = window.matchMedia('(prefers-reduced-motion: reduce)');

  get reducedMotion(): boolean {
    return isReducedMotion();
  }

  onChange(listener: () => void): () => void {
    this.media.addEventListener('change', listener);
    return () => this.media.removeEventListener('change', listener);
  }

  /** Agent budget (10) unless reduced motion is enabled. */
  agentBudget(): number {
    if (this.reducedMotion) return 0;
    return 10;
  }
}
