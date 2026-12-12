import { useEffect, useState } from 'react';
import { ChevronDown, FastForward, Minus, Pause, Play, Plus, RotateCcw, Swords } from 'lucide-react';
import type { AgentEngine } from '../agents/AgentEngine';
import type { EngineSnapshot } from '../agents/types';
import { CURSOR_SPEED, MAX_AGENT_COUNT } from '../config/agents';
import { useBuildTarget } from '../hooks/useBuildTarget';
import { BuildAction, BuiltIcon, TypeWords } from './Build';
import type { FightMenuProps } from './FightMenu';

const AGENT_COUNTS = Array.from({ length: MAX_AGENT_COUNT }, (_, index) => index + 1);

export function AgentToolbar({ engine, fights }: { engine: AgentEngine | null; fights: Pick<FightMenuProps, 'count' | 'onToggle'> }) {
  const countRef = useBuildTarget();
  const [snapshot, setSnapshot] = useState<EngineSnapshot | null>(null);
  useEffect(() => engine?.subscribe((next) => {
    setSnapshot((previous) =>
      previous?.paused === next.paused && previous?.done === next.done &&
      previous?.teamSize === next.teamSize && previous?.profiles === next.profiles &&
      previous?.agentLimit === next.agentLimit && previous?.cursorSpeed === next.cursorSpeed
        ? previous : next,
    );
  }), [engine]);

  const paused = snapshot?.paused ?? false;
  const teamSize = snapshot?.teamSize ?? 0;
  const speed = snapshot?.cursorSpeed ?? CURSOR_SPEED.default;
  const fighting = fights.count > 0;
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
        <BuildAction className="icon-button agent-fight-toggle" priority={14} disabled={!engine}
          aria-label="Cursor fights" aria-pressed={fighting} title={fighting ? 'Turn cursor fights off' : 'Turn cursor fights on'}
          leading={<Swords size={18} />} onClick={fights.onToggle} />
      </div>
      <div className="agent-speed" role="group" aria-label="Animated cursor speed">
        <TypeWords>Cursor speed</TypeWords>
        <BuildAction className="icon-button" aria-label="Decrease cursor speed" disabled={!engine || speed <= CURSOR_SPEED.min}
          onClick={() => engine?.setCursorSpeed(speed - CURSOR_SPEED.step)} leading={<Minus size={15} />} />
        <output aria-label="Cursor speed">{speed}%</output>
        <BuildAction className="icon-button" aria-label="Increase cursor speed" disabled={!engine || speed >= CURSOR_SPEED.max}
          onClick={() => engine?.setCursorSpeed(speed + CURSOR_SPEED.step)} leading={<Plus size={15} />} />
      </div>
    </div>
  );
}
