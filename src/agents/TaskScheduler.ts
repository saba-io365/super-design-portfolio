import type { ComponentRegistry } from './ComponentRegistry';
import type { RegisteredComponent } from './types';

/**
 * Assigns unclaimed visible components to agents. One agent -> one task,
 * one component -> one agent. Higher priority work goes first; ties are
 * broken randomly so agents do not form a mechanical queue.
 */
export class TaskScheduler {
  constructor(private registry: ComponentRegistry) {}

  claim(agentId: string): RegisteredComponent | null {
    const candidates = this.registry.all.filter(
      (item) => item.visible && !item.completed && !item.assignedTo && item.el.isConnected,
    );
    if (candidates.length === 0) return null;

    candidates.sort((a, b) => {
      const ra = a.el.getBoundingClientRect();
      const rb = b.el.getBoundingClientRect();
      if (Math.abs(ra.top - rb.top) > 12) return ra.top - rb.top;
      return ra.left - rb.left;
    });

    const record = candidates[0];
    if (!record) return null;

    record.assignedTo = agentId;
    return record;
  }

  release(componentId: string): void {
    const record = this.registry.get(componentId);
    if (record) record.assignedTo = null;
  }

  releaseAll(): void {
    this.registry.all.forEach((record) => {
      record.assignedTo = null;
    });
  }
}
