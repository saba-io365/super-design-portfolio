import { shuffle } from '../utils/random';

const AGENT_ROLES = [
  { id: 'frontend', label: 'Frontend' },
  { id: 'architect', label: 'Architect' },
  { id: 'designer', label: 'Designer' },
  { id: 'backend', label: 'Backend' },
  { id: 'debugger', label: 'Debugger' },
  { id: 'reviewer', label: 'Reviewer' },
  { id: 'editor', label: 'Editor' },
  { id: 'integrator', label: 'Integrator' },
  { id: 'tester', label: 'Tester' },
  { id: 'maintainer', label: 'Maintainer' },
  { id: 'typographer', label: 'Typographer' },
  { id: 'animator', label: 'Animator' },
  { id: 'writer', label: 'Writer' },
  { id: 'inspector', label: 'Inspector' },
  { id: 'curator', label: 'Curator' },
] as const;

export const MAX_AGENT_COUNT = AGENT_ROLES.length;
export const MAX_FIGHTER_COUNT = 30;
export const CURSOR_SPEED = { min: 50, default: 100, max: 200, step: 25 } as const;

const CURSOR_COLORS = [
  '#dbff12', '#83a4ff', '#ff8050', '#22eaff', '#ffbb2e',
  '#ff73d2', '#4bfd72', '#ba91ff', '#ffe52c', '#28ffd2',
  '#ff83ad', '#a6fa40', '#e783ff', '#ff9d45', '#48c2ff',
] as const;

const CURSOR_SHAPES = ['classic', 'delta', 'notch', 'swept'] as const;

export interface AgentProfile {
  id: string;
  label: string;
  color: string;
  shape: typeof CURSOR_SHAPES[number];
}

export function createAgentProfiles(): readonly AgentProfile[] {
  const colors = shuffle(CURSOR_COLORS);
  return AGENT_ROLES.map((role, index) => ({
    ...role,
    color: colors[index] ?? CURSOR_COLORS[0],
    shape: CURSOR_SHAPES[index % CURSOR_SHAPES.length] ?? 'classic',
  }));
}

export function createFighterProfile(index: number): AgentProfile {
  return {
    id: `fighter-${index}`,
    label: 'Fighter',
    color: CURSOR_COLORS[(index * 7) % CURSOR_COLORS.length] ?? CURSOR_COLORS[0],
    shape: CURSOR_SHAPES[index % CURSOR_SHAPES.length] ?? 'classic',
  };
}

export const AGENT_TIMING = {
  approachMin: 400,
  approachMax: 900,
  selectMin: 80,
  selectMax: 140,
  exitMin: 350,
  exitMax: 600,
} as const;
