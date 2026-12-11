import type { CodeToken } from '../utils/syntax';
import type { AgentProfile } from '../config/agents';

export type BuildKind =
  | 'text'
  | 'code'
  | 'control'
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
  | 'duel'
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

export type TypingState =
  | { kind: 'type'; char: number; startedAt: number; endAt: number }
  | { kind: 'edit'; nextAt: number };

export interface TextEdit {
  letters: number[];
  step: number;
}

export interface RegisteredComponent {
  id: string;
  el: HTMLElement;
  kind: BuildKind;
  section: string;
  priority: number;
  label: string;
  lines: string[];
  spans: HTMLElement[];
  tokens: CodeToken[][] | null;
  caret: HTMLElement | null;
  totalChars: number;
  typedChars: number;
  visible: boolean;
  completed: boolean;
  assignedTo: string | null;
  typing: TypingState | null;
  edit: TextEdit | null;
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
  teamSize: number;
  agentLimit: number | null;
  cursorSpeed: number;
  profiles: readonly AgentProfile[];
  progress: number;
  paused: boolean;
  done: boolean;
  built: number;
  total: number;
}

export type SnapshotListener = (snapshot: EngineSnapshot) => void;
