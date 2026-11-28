import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FAMILY_BY_FORM, getStudioFamily, STUDIO_ACCESSORIES, STUDIO_FAMILIES, STUDIO_MARKINGS, STUDIO_PALETTES, StudioFamilyId } from '../../data/studio-families.data';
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
  readonly familyFilter = signal('');
  readonly nameFilter = signal('');
  private readonly roster = computed(() => this.game.monsters().filter((monster) => monster.unlocked && FAMILY_BY_FORM.has(monster.id)));
  readonly languageIndex = computed(() => this.game.settings().language === 'de' ? 1 : 0);
  readonly familyOptions = computed(() => {
    const known = new Set(this.roster().map((monster) => FAMILY_BY_FORM.get(monster.id)));
    return (Object.keys(STUDIO_FAMILIES) as StudioFamilyId[])
      .filter((id) => known.has(id))
      .map((id) => ({ id, label: STUDIO_FAMILIES[id].name[this.languageIndex()] }));
  });
  readonly visibleRoster = computed(() => {
    const family = this.familyFilter();
    const query = this.nameFilter().trim().toLowerCase();
    return this.roster().filter((monster) =>
      (!family || FAMILY_BY_FORM.get(monster.id) === family) && monster.name.toLowerCase().includes(query));
  });
  readonly active = computed(() => {
    const id = this.picked() ?? this.game.selectedMonster()?.id;
    return this.roster().find((monster) => monster.id === id) ?? this.roster()[0];
  });
  readonly savedDesign = computed(() => this.studio.design(this.active()?.id ?? ''));
  readonly family = computed(() => getStudioFamily(this.active()?.id ?? ''));
  readonly design = computed(() => this.draft() ?? this.savedDesign());
  readonly dirty = computed(() => !sameDesign(this.savedDesign(), this.design()));
  readonly customized = computed(() => !sameDesign(this.savedDesign(), STANDARD_DESIGN));
  readonly preview = computed(() => {
    const monster = this.active();
    return monster ? this.art.resolve(monster.id, monster.spriteUrl, 'still', this.design()) : '';
  });
  readonly palettes = computed(() => {
    const id = this.active()?.id;
    const palettes = (id ? this.art.form(id)?.palettes : undefined) ?? this.family()?.palettes;
    return STUDIO_PALETTES.map((key, index) => ({ key, colors: palettes?.[index].slice(2, 5) ?? [] }));
  });
  readonly parts = computed(() => [
    { slot: 'marking', keys: STUDIO_MARKINGS, familyPart: this.family()?.marking },
    { slot: 'accessory', keys: STUDIO_ACCESSORIES, familyPart: this.family()?.accessory },
  ] as const);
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
