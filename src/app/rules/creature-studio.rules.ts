import { COUNTER_PUZZLES, SIGNAL_PUZZLES } from '../data/arcade.data';
import { STUDIO_ACCESSORIES, STUDIO_FORM_BY_ID, STUDIO_MARKINGS, STUDIO_PALETTES } from '../data/creature-studio.data';
import { CreatureDesign, TrainingGame } from '../models/creature-studio.model';
import { MonsterType } from '../models/monster.model';
import { getTypeMatchupValue } from './type-matchup.rules';

export const STANDARD_DESIGN: Readonly<CreatureDesign> = { palette: 'original', marking: null, accessory: null };

export const TRAINING_REWARDS = {
  signal: [{ id: 'signal-stars', after: 3 }, { id: 'signal-glyph', after: 6 }],
  counter: [{ id: 'counter-charm', after: 3 }, { id: 'counter-crown', after: 6 }],
} as const;

const PUZZLES = { signal: SIGNAL_PUZZLES, counter: COUNTER_PUZZLES };
const PUZZLE_IDS = new Set([...SIGNAL_PUZZLES, ...COUNTER_PUZZLES].map((puzzle) => puzzle.id));

export function trainingCount(game: TrainingGame, completed: readonly string[]): number {
  return PUZZLES[game].filter((puzzle) => completed.includes(puzzle.id)).length;
}

export function availableTrainingParts(completed: readonly string[]): Set<string> {
  const result = new Set<string>();
  for (const game of ['signal', 'counter'] as const) {
    const count = trainingCount(game, completed);
    for (const reward of TRAINING_REWARDS[game]) {
      if (count >= reward.after) result.add(reward.id);
    }
  }
  return result;
}

export function sanitizeTrainingProgress(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter((id): id is string => typeof id === 'string' && PUZZLE_IDS.has(id)))];
}

export function sameDesign(left: CreatureDesign, right: CreatureDesign): boolean {
  return left.palette === right.palette && left.marking === right.marking && left.accessory === right.accessory;
}

export function normalizeDesign(value: unknown, rewards: ReadonlySet<string>): CreatureDesign {
  if (!value || typeof value !== 'object') return { ...STANDARD_DESIGN };
  const { palette, marking, accessory } = value as Partial<CreatureDesign>;
  return {
    palette: allowedPart(palette, STUDIO_PALETTES, rewards) ?? STANDARD_DESIGN.palette,
    marking: allowedPart(marking, STUDIO_MARKINGS, rewards),
    accessory: allowedPart(accessory, STUDIO_ACCESSORIES, rewards),
  };
}

function allowedPart(value: unknown, parts: readonly string[], rewards: ReadonlySet<string>): string | null {
  if (typeof value !== 'string' || !parts.includes(value)) return null;
  return parts.indexOf(value) < 2 || rewards.has(value) ? value : null;
}

export function sanitizeDesigns(value: unknown, completed: readonly string[]): Record<string, CreatureDesign> {
  if (!value || typeof value !== 'object') return {};
  const rewards = availableTrainingParts(completed);
  const result: Record<string, CreatureDesign> = {};
  for (const [id, entry] of Object.entries(value)) {
    if (!STUDIO_FORM_BY_ID.has(id)) continue;
    const design = normalizeDesign(entry, rewards);
    if (!sameDesign(design, STANDARD_DESIGN)) result[id] = design;
  }
  return result;
}

export function signalMatches(sequence: readonly number[], attempt: readonly number[]): boolean {
  return sequence.length === attempt.length && sequence.every((glyph, index) => glyph === attempt[index]);
}

export function counterMatchups(foes: readonly MonsterType[], loans: readonly (MonsterType | null)[]) {
  return foes.map((type, index) => {
    const loan = loans[index];
    return loan ? getTypeMatchupValue(loan, type) : null;
  });
}
