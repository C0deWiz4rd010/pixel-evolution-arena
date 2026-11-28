import { afterNextRender, ChangeDetectionStrategy, Component, computed, ElementRef, inject, Injector, signal, viewChild } from '@angular/core';
import { StudioTextPipe } from '../../i18n/studio-text.pipe';
import { Monster, MonsterType } from '../../models/monster.model';
import { stageClass } from '../../rules/stage.rules';
import { GameStateService } from '../../services/game-state.service';
import { getSlotRole, SlotRoleDescriptor } from '../../rules/squad.rules';
import { SquadOrderCard } from '../../rules/squad-order.rules';
import { CreaturePortraitComponent } from '../creature-portrait/creature-portrait.component';

interface SquadSlotView {
  index: number;
  role: SlotRoleDescriptor;
  monster: Monster | null;
}

interface CoverageView {
  type: MonsterType;
  count: number;
  covered: boolean;
}

interface NextActionView {
  title: string;
  message: string;
  tone: 'add' | 'remove' | 'battle' | 'unlock';
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-squad',
  imports: [CreaturePortraitComponent, StudioTextPipe],
  templateUrl: './squad.component.html',
  styleUrl: './squad.component.scss',
})
export class SquadComponent {
  readonly game = inject(GameStateService);
  private readonly injector = inject(Injector);
  private readonly comparisonHeading = viewChild<ElementRef<HTMLHeadingElement>>('comparisonHeading');
  private readonly reserveSearchField = viewChild<ElementRef<HTMLInputElement>>('reserveSearchField');
  readonly squadTrainingDrill = this.game.squadTrainingDrill;

  readonly squadSlots = computed<SquadSlotView[]>(() => {
    const squad = this.game.squad();
    return [0, 1, 2].map((index) => ({
      index,
      role: getSlotRole(index),
      monster: squad[index] ?? null,
    }));
  });

  readonly presetDraftName = signal('');
  readonly presets = computed(() => this.game.player().squadPresets);
  readonly canRunSquadTraining = computed(
    () => this.game.squad().length > 0 && this.game.canAffordCoins(this.squadTrainingDrill().costCoins),
  );

  readonly slotsFilled = computed(() => this.game.squad().length);
  readonly emptySlots = computed(() => 3 - this.slotsFilled());

  readonly coverageItems = computed<CoverageView[]>(() =>
    this.game.types.map((type) => {
      const count = this.typeCount(type);
      return { type, count, covered: count > 0 };
    }),
  );

  readonly missingTypes = computed(() => this.coverageItems().filter((item) => !item.covered).map((item) => item.type));
  readonly coveredTypeCount = computed(() => this.coverageItems().filter((item) => item.covered).length);

  readonly weakestMember = computed(() =>
    this.game.squad().reduce<Monster | null>((weakest, monster) => {
      if (!weakest) {
        return monster;
      }

      return this.power(monster) < this.power(weakest) ? monster : weakest;
    }, null),
  );

  readonly candidates = computed(() => {
    const squadIds = new Set(this.game.player().squadIds);

    return this.game
      .monsters()
      .filter((monster) => monster.unlocked && !squadIds.has(monster.id))
      .sort((a, b) => this.candidateScore(b) - this.candidateScore(a));
  });

  readonly stageClassOf = stageClass;

  readonly reserveSearch = signal('');
  readonly reserveType = signal('');
  readonly reserveStage = signal('');
  readonly filteredCandidates = computed(() => {
    const name = this.reserveSearch().trim().toLowerCase();
    const type = this.reserveType();
    const stage = this.reserveStage();
    return this.candidates().filter((monster) =>
      (!name || monster.name.toLowerCase().includes(name)) &&
      (!type || monster.type === type) && (!stage || monster.stage === stage));
  });

  private readonly selectedSlot = signal<number | null>(null);
  private readonly selectedReserve = signal<string | null>(null);
  readonly lineupStatus = signal('');
  readonly comparableSlots = computed(() => this.squadSlots().slice(0, Math.min(3, this.slotsFilled() + 1)));
  readonly targetSlot = computed(() => {
    const selected = this.selectedSlot();
    if (selected !== null && selected < this.comparableSlots().length) return selected;
    if (this.emptySlots() > 0) return this.slotsFilled();
    return Math.max(0, this.game.squad().findIndex((monster) => monster.id === this.weakestMember()?.id));
  });
  readonly comparison = computed(() => {
    const candidate = this.candidates().find((monster) => monster.id === this.selectedReserve());
    if (!candidate) return null;
    const slot = this.targetSlot();
    const squad = this.game.squad();
    const occupant = squad.at(slot) ?? null;
    const proposedSquad = [...squad];
    proposedSquad[slot] = candidate;
    const current = this.game.arenaLineup();
    const proposed = this.game.assessArenaLineup(proposedSquad);
    return {
      candidate, occupant, current, proposed,
      gains: proposed.synergies.filter((entry) => !current.synergies.some((previous) => previous.id === entry.id)),
      losses: current.synergies.filter((entry) => !proposed.synergies.some((next) => next.id === entry.id)),
    };
  });

  readonly recommendedCandidate = computed(() => this.candidates()[0] ?? null);
  readonly recommendedCandidateId = computed(() => this.recommendedCandidate()?.id ?? '');

  readonly powerDelta = computed(() => this.game.teamPower() - this.game.enemyPower());
  readonly powerMatchPercent = computed(() => {
    const enemyPower = this.game.enemyPower();
    if (enemyPower <= 0) {
      return 0;
    }

    return Math.min(100, Math.round((this.game.teamPower() / enemyPower) * 100));
  });

  readonly powerDeltaLabel = computed(() => {
    const delta = this.powerDelta();
    if (delta === 0) {
      return 'Even with enemy grid';
    }

    return `${delta > 0 ? '+' : ''}${delta} PW ${delta > 0 ? 'ahead' : 'behind'}`;
  });

  readonly powerStatus = computed(() => {
    if (this.powerDelta() >= 0) {
      return 'ahead';
    }

    if (this.powerMatchPercent() >= 75) {
      return 'near';
    }

    return 'behind';
  });

  readonly synergySignals = this.game.squadSynergies;
  readonly battleEdge = this.game.squadTypePressure;
  readonly activeFormation = this.game.activeFormation;
  readonly arenaDirective = this.game.arenaDirective;
  readonly squadOrders = this.game.squadOrderCards;

  readonly nextAction = computed<NextActionView>(() => {
    const candidate = this.recommendedCandidate();
    const weakest = this.weakestMember();

    if (this.slotsFilled() === 0) {
      return candidate
        ? {
            title: 'Slot grid offline',
            message: `Add ${candidate.name} to light up Slot 01 and start ${candidate.type} coverage.`,
            tone: 'add',
          }
        : {
            title: 'No unlocked reserve',
            message: 'Unlock a creature in the Evolution Tree before loading the squad.',
            tone: 'unlock',
          };
    }

    if (this.slotsFilled() < 3) {
      return candidate
        ? {
            title: `${this.emptySlots()} ${this.emptySlots() === 1 ? 'slot' : 'slots'} open`,
            message: `Add ${candidate.name} next: ${this.candidateCue(candidate)}.`,
            tone: 'add',
          }
        : {
            title: 'Reserve empty',
            message: 'Battle and evolve to reveal more unlocked squad options.',
            tone: 'unlock',
          };
    }

    if (candidate && weakest && this.power(candidate) > this.power(weakest)) {
      const gain = this.power(candidate) - this.power(weakest);
      return {
        title: 'Upgrade route found',
        message: `Compare ${candidate.name} with ${weakest.name}. The swap adds ${gain} PW before gear.`,
        tone: 'remove',
      };
    }

    return {
      title: 'Squad ready',
      message: 'Compare a reserve against the current opponent or deploy in the Arena.',
      tone: 'battle',
    };
  });

  recommendation(): string {
    return this.nextAction().message;
  }

  inspect(id: string): void {
    this.game.squadOps.selectMonster(id);
    this.game.requestTab('Evolution Tree');
  }

  typeCount(type: MonsterType): number {
    return this.game.squad().filter((monster) => monster.type === type).length;
  }

  power(monster: Monster): number {
    return this.game.getMonsterPower(monster);
  }

  candidateCue(monster: Monster): string {
    if (this.missingTypes().includes(monster.type)) {
      return `adds ${monster.type} coverage`;
    }

    const weakest = this.weakestMember();
    if (weakest && this.slotsFilled() >= 3) {
      const gain = this.power(monster) - this.power(weakest);
      return gain > 0 ? `beats ${weakest.name} by ${gain} PW` : 'reserve signal only';
    }

    return `${this.power(monster)} PW reserve power`;
  }

  addRecommended(): void {
    const candidate = this.recommendedCandidate();
    if (!candidate) {
      return;
    }

    this.selectSlot(this.slotsFilled());
    this.compareCandidate(candidate);
  }

  selectSlot(slot: number): void {
    this.selectedSlot.set(slot);
  }

  compareCandidate(candidate: Monster): void {
    this.selectedReserve.set(candidate.id);
    this.lineupStatus.set('');
    afterNextRender(() => this.comparisonHeading()?.nativeElement.focus(), { injector: this.injector });
  }

  confirmLineup(): void {
    const comparison = this.comparison();
    if (!comparison) return;
    if (comparison.occupant) {
      this.game.squadOps.replaceSquadMember(comparison.occupant.id, comparison.candidate.id);
    } else {
      this.game.squadOps.addToSquad(comparison.candidate.id);
    }
    this.cancelComparison();
    this.lineupStatus.set('lineupApplied');
  }

  cancelComparison(): void {
    this.selectedReserve.set(null);
    afterNextRender(() => this.reserveSearchField()?.nativeElement.focus({ preventScroll: true }), { injector: this.injector });
  }

  autoBuildSquad(): void {
    this.game.squadOps.autoBuildBestSquad();
  }

  onPresetDraftChange(name: string): void {
    this.presetDraftName.set(name);
  }

  savePreset(): void {
    const name = this.presetDraftName().trim();
    if (!name) {
      return;
    }

    const saved = this.game.squadOps.saveSquadPreset(name);
    if (saved) {
      this.presetDraftName.set('');
    }
  }

  loadPreset(id: string): void {
    this.game.squadOps.loadSquadPreset(id);
  }

  deletePreset(id: string): void {
    this.game.squadOps.deleteSquadPreset(id);
  }

  runSquadOrder(order: SquadOrderCard): void {
    if (order.disabled) {
      return;
    }
    this.game.runSquadOrder(order.actionId);
  }

  private candidateScore(monster: Monster): number {
    const missingCoverageBonus = this.missingTypes().includes(monster.type) ? 1000 : 0;
    const openSlotBonus = this.slotsFilled() < 3 ? 220 : 0;
    const weakest = this.weakestMember();
    const upgradeBonus = weakest ? Math.max(0, this.power(monster) - this.power(weakest)) * 3 : 0;

    return this.power(monster) + missingCoverageBonus + openSlotBonus + upgradeBonus;
  }

}
