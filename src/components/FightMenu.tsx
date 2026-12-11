import { ChevronDown, Minus, Plus } from 'lucide-react';
import { MAX_FIGHTER_COUNT } from '../config/agents';
import { BuildAction, BuiltIcon, TypeWords } from './Build';

export interface FightMenuProps {
  count: number;
  onAdjust: (change: number) => void;
  onToggle: () => void;
}

export function FightControls({ count, onAdjust, onToggle }: FightMenuProps) {
  return (
    <div className="fight-controls mono">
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
  );
}

export function FightMenu(props: FightMenuProps) {
  return (
    <details className="fight-menu mono">
      <summary aria-label="Cursor fights" title="Cursor fights">
        <TypeWords>Cursor fights</TypeWords>
        <BuiltIcon className="fight-menu-chevron"><ChevronDown size={13} /></BuiltIcon>
      </summary>
      <FightControls {...props} />
    </details>
  );
}
