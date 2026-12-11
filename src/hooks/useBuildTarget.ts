import { createContext, useCallback, useContext, useRef } from 'react';
import type { AgentEngine } from '../agents/AgentEngine';

export const ConstructionContext = createContext<AgentEngine | null>(null);

export function useBuildTarget() {
  const engine = useContext(ConstructionContext);
  const current = useRef<HTMLElement | null>(null);

  return useCallback((element: HTMLElement | null) => {
    if (current.current) engine?.unregisterElement(current.current);
    current.current = element;
    if (element) engine?.registerElement(element);
  }, [engine]);
}
