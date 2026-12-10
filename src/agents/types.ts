import type { AgentProfile } from '../config/agents';

export type BuildKind =
  | 'text'
  | 'stat'
  | 'nav'
  | 'image'
  | 'icon'
  | 'button'
  | 'graphic'
  | 'divider'
  | 'card';

export type AgentState =
  | 'idle'
  | 'assign'
  | 'approach'
  | 'select'
  | 'construct'
  | 'complete'
  | 'exit';

export interface Vec {
  x: number;
  y: number;
}

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface TypingState {
  char: number;
  nextAt: number;
}

export interface RegisteredComponent {
  id: string;
  el: HTMLElement;
  kind: BuildKind;
  section: string;
  priority: number;
  label: string;
  lines: string[];
  totalChars: number;
  visible: boolean;
  completed: boolean;
  assignedTo: string | null;
  typing: TypingState | null;
  revealProgress: number;
  revealStartedAt: number;
  revealDuration: number;
  revealing: boolean;
}

export interface CursorPath {
  p0: Vec;
  c1: Vec;
  c2: Vec;
  p3: Vec;
  start: number;
  duration: number;
}

export interface Ripple {
  x: number;
  y: number;
  at: number;
}

export interface Agent {
  profile: AgentProfile;
  state: AgentState;
  pos: Vec;
  target: Vec;
  path: CursorPath | null;
  taskId: string | null;
  stateSince: number;
  selectUntil: number;
  jitterSeed: number;
  ripple: Ripple | null;
  visible: boolean;
}

export interface EngineSnapshot {
  active: number;
  progress: number;
  paused: boolean;
  done: boolean;
  built: number;
  total: number;
}

export type SnapshotListener = (snapshot: EngineSnapshot) => void;
