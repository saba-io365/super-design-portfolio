import { useLayoutEffect, useState } from 'react';
import { AgentEngine } from '../agents/AgentEngine';

/** Creates and owns the single construction engine for the page. */
export function useAgentEngine(): AgentEngine | null {
  const [engine, setEngine] = useState<AgentEngine | null>(null);

  useLayoutEffect(() => {
    const instance = new AgentEngine();
    instance.start();
    if (import.meta.env.DEV) {
      Object.assign(window, { __haloEngine: instance });
    }
    setEngine(instance);
    return () => {
      instance.destroy();
      if (import.meta.env.DEV) Reflect.deleteProperty(window, '__haloEngine');
    };
  }, []);

  return engine;
}
