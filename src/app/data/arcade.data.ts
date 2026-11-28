import { MonsterType } from '../models/monster.model';

export const SIGNAL_GLYPHS = [
  { symbol: '◆', name: 'diamond' },
  { symbol: '▣', name: 'square' },
  { symbol: '▲', name: 'triangle' },
  { symbol: '✚', name: 'cross' },
] as const;

export interface SignalPuzzle {
  id: string;
  sequence: readonly number[];
}

export const SIGNAL_PUZZLES: readonly SignalPuzzle[] = [
  { id: 'signal-1', sequence: [0, 1, 2] },
  { id: 'signal-2', sequence: [3, 0, 1, 0] },
  { id: 'signal-3', sequence: [2, 2, 0, 3] },
  { id: 'signal-4', sequence: [1, 3, 2, 0, 2] },
  { id: 'signal-5', sequence: [0, 3, 1, 3, 2, 1] },
  { id: 'signal-6', sequence: [3, 2, 1, 0, 0, 2] },
];

export interface CounterPuzzle {
  id: string;
  loanIds: readonly string[];
  foes: readonly MonsterType[];
}

export const COUNTER_PUZZLES: readonly CounterPuzzle[] = [
  { id: 'counter-1', loanIds: ['M001', 'M002', 'M003', 'M004', 'M005'], foes: ['Fire', 'Water', 'Dark'] },
  { id: 'counter-2', loanIds: ['M003', 'M004', 'M005', 'M006', 'M012'], foes: ['Machine', 'Beast', 'Light'] },
  { id: 'counter-3', loanIds: ['M013', 'M002', 'M012', 'M007', 'M006'], foes: ['Nature', 'Light', 'Toxic'] },
  { id: 'counter-4', loanIds: ['M002', 'M004', 'M005', 'M008', 'M012'], foes: ['Water', 'Water', 'Toxic'] },
  { id: 'counter-5', loanIds: ['M001', 'M005', 'M006', 'M012', 'M013'], foes: ['Light', 'Dark', 'Beast'] },
  { id: 'counter-6', loanIds: ['M006', 'M002', 'M012', 'M004', 'M003'], foes: ['Dark', 'Fire', 'Machine'] },
];
