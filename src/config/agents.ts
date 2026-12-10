export interface AgentProfile {
  id: string;
  label: string;
  color: string;
  tint: string;
}

/** Twenty-eight distinct collaborators. */
export const AGENT_PROFILES: readonly AgentProfile[] = [
  { id: 'atlas', label: 'atlas', color: '#245BFF', tint: 'rgba(36, 91, 255, 0.18)' },
  { id: 'nova', label: 'nova', color: '#E8FF00', tint: 'rgba(232, 255, 0, 0.14)' },
  { id: 'kite', label: 'kite', color: '#FF6B4A', tint: 'rgba(255, 107, 74, 0.16)' },
  { id: 'pixel', label: 'pixel', color: '#9B7BFF', tint: 'rgba(155, 123, 255, 0.16)' },
  { id: 'orbit', label: 'orbit', color: '#2EE6A8', tint: 'rgba(46, 230, 168, 0.14)' },
  { id: 'echo', label: 'echo', color: '#FF4D9D', tint: 'rgba(255, 77, 157, 0.16)' },
  { id: 'pulse', label: 'pulse', color: '#00E5FF', tint: 'rgba(0, 229, 255, 0.15)' },
  { id: 'spark', label: 'spark', color: '#FF9E00', tint: 'rgba(255, 158, 0, 0.16)' },
  { id: 'drift', label: 'drift', color: '#7CFF6B', tint: 'rgba(124, 255, 107, 0.14)' },
  { id: 'flux', label: 'flux', color: '#FF3D71', tint: 'rgba(255, 61, 113, 0.16)' },
  { id: 'zenith', label: 'zenith', color: '#5E81FF', tint: 'rgba(94, 129, 255, 0.16)' },
  { id: 'prism', label: 'prism', color: '#D4FF33', tint: 'rgba(212, 255, 51, 0.14)' },
  { id: 'vectra', label: 'vectra', color: '#00F5D4', tint: 'rgba(0, 245, 212, 0.15)' },
  { id: 'cipher', label: 'cipher', color: '#FF70A6', tint: 'rgba(255, 112, 166, 0.16)' },
  { id: 'lumen', label: 'lumen', color: '#FFD166', tint: 'rgba(255, 209, 102, 0.15)' },
  { id: 'quanta', label: 'quanta', color: '#B388FF', tint: 'rgba(179, 136, 255, 0.16)' },
  { id: 'apex', label: 'apex', color: '#4CC9F0', tint: 'rgba(76, 201, 240, 0.15)' },
  { id: 'surge', label: 'surge', color: '#FF5400', tint: 'rgba(255, 84, 0, 0.16)' },
  { id: 'beacon', label: 'beacon', color: '#80FF72', tint: 'rgba(128, 255, 114, 0.14)' },
  { id: 'helix', label: 'helix', color: '#F72585', tint: 'rgba(247, 37, 133, 0.16)' },
  { id: 'relay', label: 'relay', color: '#3A86FF', tint: 'rgba(58, 134, 255, 0.16)' },
  { id: 'quark', label: 'quark', color: '#FFBE0B', tint: 'rgba(255, 190, 11, 0.15)' },
  { id: 'trace', label: 'trace', color: '#06D6A0', tint: 'rgba(6, 214, 160, 0.15)' },
  { id: 'node', label: 'node', color: '#C77DFF', tint: 'rgba(199, 125, 255, 0.16)' },
  { id: 'vortex', label: 'vortex', color: '#FF6D00', tint: 'rgba(255, 109, 0, 0.16)' },
  { id: 'delta', label: 'delta', color: '#48BFE3', tint: 'rgba(72, 191, 227, 0.15)' },
  { id: 'sigma', label: 'sigma', color: '#AACC00', tint: 'rgba(170, 204, 0, 0.14)' },
  { id: 'kappa', label: 'kappa', color: '#FF85A1', tint: 'rgba(255, 133, 161, 0.16)' },
];

export const AGENT_TIMING = {
  approachMin: 400,
  approachMax: 900,
  selectMin: 80,
  selectMax: 140,
  typeMin: 20,
  typeMax: 55,
  typingPauseChance: 0.04,
  typingPauseMin: 50,
  typingPauseMax: 130,
  exitMin: 350,
  exitMax: 600,
} as const;
