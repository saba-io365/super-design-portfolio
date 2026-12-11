import { ChevronDown, Minus, Plus, Swords } from 'lucide-react';
import { MAX_FIGHTER_COUNT } from '../config/agents';
import { BuildAction, BuiltIcon, TypeWords } from './Build';

export interface FightMenuProps {
  count: number;
  onAdjust: (change: number) => void;
  onToggle: () => void;
}

export function FightMenu({ count, onAdjust, onToggle, compact = false }: FightMenuProps & { compact?: boolean }) {
  return (
    <details className={`fight-menu mono${compact ? ' fight-menu--compact' : ''}`}>
      <summary aria-label="Cursor fights" title="Cursor fights">
        {compact && <BuiltIcon><Swords size={16} /></BuiltIcon>}
        <TypeWords className="fight-menu-label">Cursor fights</TypeWords>
        <BuiltIcon className="fight-menu-chevron"><ChevronDown size={13} /></BuiltIcon>
      </summary>
      <div className="fight-controls">
        <BuildAction className="fight-toggle" label="Cursor fights" onClick={onToggle} aria-pressed={count > 0}
          trailing={<TypeWords>{count > 0 ? 'On' : 'Off'}</TypeWords>} />
        <div className="fight-count" role="group" aria-label="Fighter count">
          <BuildAction className="icon-button" aria-label="Fewer fighters" disabled={count === 0}
            leading={<Minus size={16} />} onClick={() => onAdjust(-1)} />
          <output aria-label="Fighter count">{count}</output>
          <BuildAction className="icon-button" aria-label="More fighters" disabled={count === MAX_FIGHTER_COUNT}
            leading={<Plus size={16} />} onClick={() => onAdjust(1)} />
        </div>
      </div>
    </details>
  );
}
