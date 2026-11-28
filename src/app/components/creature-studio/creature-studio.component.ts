import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { STUDIO_ACCESSORIES, STUDIO_FORM_BY_ID, STUDIO_MARKINGS, STUDIO_PALETTES } from '../../data/creature-studio.data';
import { StudioTextPipe } from '../../i18n/studio-text.pipe';
import { CreatureDesign } from '../../models/creature-studio.model';
import { sameDesign, STANDARD_DESIGN, TRAINING_REWARDS } from '../../rules/creature-studio.rules';
import { CreatureArtService } from '../../services/creature-art.service';
import { CreatureStudioStore } from '../../services/creature-studio.store';
import { GameStateService } from '../../services/game-state.service';
import { CreaturePortraitComponent } from '../creature-portrait/creature-portrait.component';

@Component({
  selector: 'app-creature-studio',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CreaturePortraitComponent, StudioTextPipe],
  templateUrl: './creature-studio.component.html',
  styleUrl: './creature-studio.component.scss',
})
export class CreatureStudioComponent {
  readonly game = inject(GameStateService);
  readonly studio = inject(CreatureStudioStore);
  private readonly art = inject(CreatureArtService);

  private readonly picked = signal<string | null>(null);
  private readonly draft = signal<CreatureDesign | null>(null);
  readonly status = signal('');
  readonly roster = computed(() => this.game.monsters().filter((monster) => monster.unlocked && STUDIO_FORM_BY_ID.has(monster.id)));
  readonly active = computed(() => {
    const id = this.picked() ?? this.game.selectedMonster()?.id;
    return this.roster().find((monster) => monster.id === id) ?? this.roster()[0];
  });
  readonly savedDesign = computed(() => this.studio.design(this.active()?.id ?? ''));
  readonly design = computed(() => this.draft() ?? this.savedDesign());
  readonly dirty = computed(() => !sameDesign(this.savedDesign(), this.design()));
  readonly customized = computed(() => !sameDesign(this.savedDesign(), STANDARD_DESIGN));
  readonly preview = computed(() => {
    const monster = this.active();
    return monster ? this.art.resolve(monster.id, monster.spriteUrl, 'still', this.design()) : '';
  });
  readonly palettes = computed(() => {
    const id = this.active()?.id;
    const form = id ? STUDIO_FORM_BY_ID.get(id) : undefined;
    return STUDIO_PALETTES.map((key, index) => ({ key, colors: form?.palettes[index].slice(2, 5) ?? [] }));
  });
  readonly parts = [
    { slot: 'marking', keys: STUDIO_MARKINGS },
    { slot: 'accessory', keys: STUDIO_ACCESSORIES },
  ] as const;
  readonly trainingRewards = [...TRAINING_REWARDS.signal, ...TRAINING_REWARDS.counter];

  pick(id: string): void {
    this.picked.set(id);
    this.draft.set(null);
    this.status.set('');
  }

  update(slot: keyof CreatureDesign, value: string | null): void {
    this.draft.set({ ...this.design(), [slot]: value });
    this.status.set('');
  }

  cancel(): void {
    this.draft.set(null);
    this.status.set('resetDraft');
  }

  apply(design = this.design(), status = 'saved'): void {
    const monster = this.active();
    if (!monster) return;
    this.studio.apply(monster.id, design);
    this.draft.set(null);
    this.status.set(status);
  }

  restore(): void {
    this.apply({ ...STANDARD_DESIGN }, 'restored');
  }
}
