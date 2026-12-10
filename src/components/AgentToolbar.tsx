import { useEffect, useState } from 'react';
import { FastForward, Pause, Play, RotateCcw } from 'lucide-react';
import type { AgentEngine } from '../agents/AgentEngine';
import type { EngineSnapshot } from '../agents/types';
import { AGENT_PROFILES } from '../config/agents';

export function AgentToolbar({ engine }: { engine: AgentEngine | null }) {
  const [snapshot, setSnapshot] = useState<EngineSnapshot | null>(null);

  useEffect(() => {
    if (!engine) return;
    return engine.subscribe(setSnapshot);
  }, [engine]);

  const progress = snapshot?.progress ?? 0;
  const paused = snapshot?.paused ?? false;
  const done = snapshot?.done ?? false;
  const percent = Math.round(progress * 100);

  return (
    <div className="agent-toolbar" role="group" aria-label="Construction controls">
      <div className="toolbar-agents">
        <div className="toolbar-dots" aria-hidden="true">
          {AGENT_PROFILES.map((profile) => (
            <span key={profile.id} style={{ backgroundColor: profile.color }} />
          ))}
        </div>
        <span className="toolbar-count">
          {done ? 'Build complete' : `${snapshot?.active ?? 0} agents`}
        </span>
      </div>

      <div className="toolbar-meter">
        <div
          className="toolbar-meter-track"
          role="progressbar"
          aria-label="Construction progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
        >
          <span style={{ transform: `scaleX(${Math.max(progress, 0.004)})` }} />
        </div>
        <span className="toolbar-percent">{percent}%</span>
      </div>

      <div className="toolbar-controls">
        <button
          type="button"
          className="toolbar-button"
          onClick={() => (paused ? engine?.resume() : engine?.pause())}
          aria-label={paused ? 'Resume construction' : 'Pause construction'}
          title={paused ? 'Resume' : 'Pause'}
        >
          {paused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
        </button>
        <button
          type="button"
          className="toolbar-button"
          onClick={() => engine?.replay()}
          aria-label="Replay construction"
          title="Replay"
        >
          <RotateCcw size={14} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="toolbar-button"
          onClick={() => engine?.skip()}
          aria-label="Skip construction animation"
          title="Skip animation"
        >
          <FastForward size={14} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
