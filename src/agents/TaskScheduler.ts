import type { ComponentRegistry } from './ComponentRegistry';
import type { RegisteredComponent } from './types';

/**
 * Assigns unclaimed visible components to agents. One agent -> one task,
 * one component -> one agent. The registry orders work by priority.
 */
export class TaskScheduler {
  constructor(private registry: ComponentRegistry) {}

  claim(agentId: string, canEnterFromEdge: boolean): RegisteredComponent | null {
    const record = this.registry.nextTask(agentId, canEnterFromEdge);
    if (record) record.assignedTo = agentId;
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
