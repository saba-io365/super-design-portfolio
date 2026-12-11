import { MAX_AGENT_COUNT } from '../config/agents';
import { getCursorProfile } from './deviceProfile';

const AGENT_LIMIT_KEY = 'portfolio.agent-limit';

function validLimit(limit: number): boolean {
  return Number.isInteger(limit) && limit >= 1 && limit <= MAX_AGENT_COUNT;
}

export class PerformanceManager {
  private media = window.matchMedia('(prefers-reduced-motion: reduce)');
  private limit = this.readLimit();

  get reducedMotion(): boolean {
    return this.media.matches;
  }

  get agentLimit(): number | null {
    return this.limit;
  }

  setAgentLimit(limit: number | null): void {
    if (limit !== null && !validLimit(limit)) return;
    this.limit = limit;
    try {
      if (limit === null) window.localStorage.removeItem(AGENT_LIMIT_KEY);
      else window.localStorage.setItem(AGENT_LIMIT_KEY, String(limit));
    } catch {
      // Keep the current preference even if storage is unavailable.
    }
  }

  private readLimit(): number | null {
    try {
      const value = Number(window.localStorage.getItem(AGENT_LIMIT_KEY));
      return validLimit(value) ? value : null;
    } catch {
      return null;
    }
  }

  onChange(listener: () => void): () => void {
    this.media.addEventListener('change', listener);
    return () => this.media.removeEventListener('change', listener);
  }

  agentBudget(): number {
    return this.reducedMotion ? 0 : this.limit ?? getCursorProfile().agents;
  }
}
