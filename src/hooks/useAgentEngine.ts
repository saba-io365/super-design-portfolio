import { useEffect, useRef, useState } from 'react';
import { AgentEngine } from '../agents/AgentEngine';

/** Creates and owns the single construction engine for the page. */
export function useAgentEngine(): AgentEngine | null {
  const [engine, setEngine] = useState<AgentEngine | null>(null);
  const ref = useRef<AgentEngine | null>(null);

  useEffect(() => {
    const instance = new AgentEngine();
    ref.current = instance;
    instance.start();
    if (import.meta.env.DEV) {
      (window as unknown as { __haloEngine?: AgentEngine }).__haloEngine = instance;
    }
    setEngine(instance);
    return () => {
      instance.destroy();
      ref.current = null;
    };
  }, []);

  return engine;
}
