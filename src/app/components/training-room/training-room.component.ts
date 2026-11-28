import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { COUNTER_PUZZLES, SIGNAL_GLYPHS, SIGNAL_PUZZLES } from '../../data/arcade.data';
import { StudioTextPipe } from '../../i18n/studio-text.pipe';
import { TrainingGame } from '../../models/creature-studio.model';
import { counterMatchups, trainingCount, TRAINING_REWARDS } from '../../rules/creature-studio.rules';
import { CreatureStudioStore } from '../../services/creature-studio.store';
import { GameStateService } from '../../services/game-state.service';
import { GameStore } from '../../services/game-store.service';
import { CreaturePortraitComponent } from '../creature-portrait/creature-portrait.component';

@Component({
  selector: 'app-training-room',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CreaturePortraitComponent, StudioTextPipe],
  templateUrl: './training-room.component.html',
  styleUrl: './training-room.component.scss',
})
export class TrainingRoomComponent {
  readonly game = inject(GameStateService);
  readonly studio = inject(CreatureStudioStore);
  private readonly store = inject(GameStore);

  readonly games = ['signal', 'counter'] as const;
  readonly glyphs = SIGNAL_GLYPHS;
  readonly activeGame = signal<TrainingGame>('signal');
  readonly activeIndex = signal(0);
  readonly signalPuzzle = computed(() => SIGNAL_PUZZLES[this.activeIndex()]);
  readonly counterPuzzle = computed(() => COUNTER_PUZZLES[this.activeIndex()]);
  readonly puzzles = computed(() => this.activeGame() === 'signal' ? SIGNAL_PUZZLES : COUNTER_PUZZLES);
  readonly rewards = computed(() => TRAINING_REWARDS[this.activeGame()]);
  readonly count = computed(() => trainingCount(this.activeGame(), this.studio.completed()));

  readonly showingSequence = signal(true);
  readonly attempt = signal<number[]>([]);
  readonly assignments = signal<string[]>(['', '', '']);
  readonly checkedCounter = signal(false);
  readonly status = signal('');
  readonly earnedPart = signal<string | null>(null);

  readonly loans = computed(() => this.counterPuzzle().loanIds.map((id) => this.store.getMonsterById(id)!).filter(Boolean));
  readonly matchups = computed(() => counterMatchups(
    this.counterPuzzle().foes,
    this.assignments().map((id) => this.loans().find((loan) => loan.id === id)?.type ?? null),
  ));

  chooseGame(game: TrainingGame): void {
    if (this.activeGame() === game) return;
    this.activeGame.set(game);
    this.choosePuzzle(0);
  }

  choosePuzzle(index: number): void {
    this.activeIndex.set(index);
    this.reset();
  }

  reset(): void {
    this.showingSequence.set(true);
    this.attempt.set([]);
    this.assignments.set(['', '', '']);
    this.clearFeedback();
  }

  toggleSequence(): void {
    this.showingSequence.update((showing) => !showing);
    this.attempt.set([]);
    this.clearFeedback();
  }

  enterGlyph(glyph: number): void {
    if (this.showingSequence() || this.attempt().length >= this.signalPuzzle().sequence.length) return;
    this.attempt.update((current) => [...current, glyph]);
    this.clearFeedback();
  }

  undoGlyph(): void {
    this.attempt.update((current) => current.slice(0, -1));
    this.clearFeedback();
  }

  chooseLoan(lane: number, id: string): void {
    if (id && (!this.loans().some((loan) => loan.id === id) || this.loanTaken(lane, id))) return;
    this.assignments.update((current) => current.map((value, index) => index === lane ? id : value));
    this.clearFeedback();
  }

  loanTaken(lane: number, id: string): boolean {
    return this.assignments().some((value, index) => index !== lane && value === id);
  }

  checkSignal(): void {
    const before = this.studio.rewards();
    const correct = this.studio.submitSignal(this.signalPuzzle().id, this.attempt());
    this.showResult(correct, 'signalWrong', before);
  }

  checkCounter(): void {
    const before = this.studio.rewards();
    const correct = this.studio.submitCounter(this.counterPuzzle().id, this.assignments());
    this.checkedCounter.set(true);
    this.showResult(correct, 'counterWrong', before);
  }

  matchupLabel(value: number | null): string {
    if (value === 1) return 'advantage';
    return value === -1 ? 'weakness' : 'neutral';
  }

  private showResult(correct: boolean, wrongKey: string, previousRewards: ReadonlySet<string>): void {
    this.status.set(correct ? 'correct' : wrongKey);
    this.earnedPart.set([...this.studio.rewards()].find((id) => !previousRewards.has(id)) ?? null);
  }

  private clearFeedback(): void {
    this.status.set('');
    this.earnedPart.set(null);
    this.checkedCounter.set(false);
  }
}
