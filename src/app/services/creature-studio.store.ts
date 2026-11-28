import { computed, inject, Injectable } from '@angular/core';
import { COUNTER_PUZZLES, SIGNAL_PUZZLES } from '../data/arcade.data';
import { MONSTERS } from '../data/monsters.data';
import { STUDIO_FORM_BY_ID } from '../data/creature-studio.data';
import { CreatureDesign } from '../models/creature-studio.model';
import { availableTrainingParts, counterMatchups, normalizeDesign, sameDesign, signalMatches, STANDARD_DESIGN } from '../rules/creature-studio.rules';
import { GameStore } from './game-store.service';

@Injectable({ providedIn: 'root' })
export class CreatureStudioStore {
  private readonly game = inject(GameStore);
  readonly completed = computed(() => this.game.player().completedTraining);
  readonly rewards = computed(() => availableTrainingParts(this.completed()));

  canCustomize(id: string): boolean {
    return STUDIO_FORM_BY_ID.has(id) && this.game.getMonsterById(id)?.unlocked === true;
  }

  design(id: string): CreatureDesign {
    return this.game.player().creatureDesigns[id] ?? { ...STANDARD_DESIGN };
  }

  apply(id: string, draft: CreatureDesign): void {
    if (!this.canCustomize(id)) return;
    const design = normalizeDesign(draft, this.rewards());
    if (sameDesign(design, this.design(id))) return;
    this.game.player.update((player) => {
      const creatureDesigns = { ...player.creatureDesigns };
      if (sameDesign(design, STANDARD_DESIGN)) {
        delete creatureDesigns[id];
      } else {
        creatureDesigns[id] = design;
      }
      return { ...player, creatureDesigns };
    });
  }

  submitSignal(id: string, attempt: readonly number[]): boolean {
    const puzzle = SIGNAL_PUZZLES.find((candidate) => candidate.id === id);
    if (!puzzle || !signalMatches(puzzle.sequence, attempt)) return false;
    this.complete(id);
    return true;
  }

  submitCounter(id: string, loanIds: readonly string[]): boolean {
    const puzzle = COUNTER_PUZZLES.find((candidate) => candidate.id === id);
    if (!puzzle || loanIds.length !== puzzle.foes.length || new Set(loanIds).size !== loanIds.length) return false;
    if (!loanIds.every((loanId) => puzzle.loanIds.includes(loanId))) return false;
    const types = loanIds.map((loanId) => MONSTERS.find((monster) => monster.id === loanId)?.type ?? null);
    if (!counterMatchups(puzzle.foes, types).every((value) => value === 1)) return false;
    this.complete(id);
    return true;
  }

  private complete(id: string): void {
    this.game.player.update((player) =>
      player.completedTraining.includes(id) ? player : { ...player, completedTraining: [...player.completedTraining, id] },
    );
  }
}
