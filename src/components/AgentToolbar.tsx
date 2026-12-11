import { useEffect, useState } from 'react';
import { ChevronDown, FastForward, Pause, Play, RotateCcw } from 'lucide-react';
import type { AgentEngine } from '../agents/AgentEngine';
import type { EngineSnapshot } from '../agents/types';
import { MAX_AGENT_COUNT } from '../config/agents';
import { useBuildTarget } from '../hooks/useBuildTarget';
import { BuildAction, BuiltIcon, TypeWords } from './Build';

const AGENT_COUNTS = Array.from({ length: MAX_AGENT_COUNT }, (_, index) => index + 1);

export function AgentToolbar({ engine }: { engine: AgentEngine | null }) {
  const countRef = useBuildTarget();
  const [snapshot, setSnapshot] = useState<EngineSnapshot | null>(null);
  useEffect(() => engine?.subscribe((next) => {
    setSnapshot((previous) =>
      previous?.paused === next.paused && previous?.done === next.done &&
      previous?.teamSize === next.teamSize && previous?.profiles === next.profiles &&
      previous?.agentLimit === next.agentLimit
        ? previous : next,
    );
  }), [engine]);

  const paused = snapshot?.paused ?? false;
  const teamSize = snapshot?.teamSize ?? 0;
  return (
    <div className="agent-toolbar mono" role="group"
      aria-label={teamSize ? `Simulated construction controls, ${teamSize} cursor agents` : 'Simulated construction controls'}>
      {teamSize > 0 && (
        <BuiltIcon className="agent-dots">
          {snapshot?.profiles.slice(0, teamSize).map(({ id, color }) => <i key={id} style={{ backgroundColor: color }} />)}
        </BuiltIcon>
      )}
      <TypeWords className="agent-state">Simulated construction</TypeWords>
      <BuildAction className="icon-button" disabled={!engine || snapshot?.done}
        onClick={() => (paused ? engine?.resume() : engine?.pause())}
        aria-label={paused ? 'Resume construction' : 'Pause construction'} title={paused ? 'Resume' : 'Pause'}
        leading={paused ? <Play size={15} /> : <Pause size={15} />} />
      <BuildAction className="icon-button" onClick={() => engine?.replay({ fromTop: true })} aria-label="Replay construction" title="Replay" leading={<RotateCcw size={15} />} />
      <BuildAction className="icon-button" disabled={!engine || snapshot?.done} onClick={() => engine?.skip()}
        aria-label="Skip construction" title="Skip animation" leading={<FastForward size={16} />} />
      <div className="agent-settings">
        <label htmlFor="cursor-agent-limit"><TypeWords>Agents</TypeWords></label>
        <div ref={countRef} className="build-action agent-count-control" data-build="button"
          data-id="cursor-agent-count" data-priority="10" data-label="Agent count">
          <select className="agent-count-select" id="cursor-agent-limit" disabled={!engine}
            value={snapshot?.agentLimit ?? 'auto'}
            onChange={({ currentTarget }) => engine?.setAgentLimit(currentTarget.value === 'auto' ? null : Number(currentTarget.value))}>
            <option value="auto">Auto</option>
            {AGENT_COUNTS.map((count) => <option key={count} value={count}>{count}</option>)}
          </select>
          <ChevronDown className="agent-count-icon" size={13} aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}
