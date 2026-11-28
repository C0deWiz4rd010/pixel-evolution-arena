import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { MonsterStage } from '../../models/monster.model';
import { stageClass, stageGlyph } from '../../rules/stage.rules';
import { CreatureArtService, isPixelSprite } from '../../services/creature-art.service';

export type CreaturePortraitSize = 'micro' | 'compact' | 'card' | 'hero' | 'battle';

/** Sizes that show the animated sprite; everything smaller uses the frozen still copy. */
const ANIMATED_SIZES: ReadonlySet<CreaturePortraitSize> = new Set(['hero', 'battle']);

@Component({
  selector: 'app-creature-portrait',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `@if (resolvedSrc(); as url) { <img [src]="url" [alt]="decorative() ? '' : name()" [class.silhouette]="silhouette()" [class.pixel-sprite]="pixelSprite(url)" loading="lazy" decoding="async" /> } @else { <span aria-hidden="true">?</span> }`,
  styleUrl: './creature-portrait.component.scss',
  host: {
    '[class]': "'portrait size-' + size() + ' stage-' + stageClassName()",
    '[style.--portrait-scale]': 'scale()',
    '[attr.data-glyph]': 'glyph()',
  },
})
export class CreaturePortraitComponent {
  private readonly art = inject(CreatureArtService);

  readonly monsterId = input<string>();
  readonly src = input<string | undefined>();
  readonly name = input('');
  readonly stage = input<MonsterStage>('Rookie');
  readonly size = input<CreaturePortraitSize>('compact');
  readonly silhouette = input(false);
  readonly decorative = input(false);
  readonly scale = input<number | null>(null);

  /** Shown as a corner mark in colorblind mode so stage never relies on color alone. */
  readonly glyph = computed(() => stageGlyph(this.stage()));
  readonly pixelSprite = isPixelSprite;
  readonly stageClassName = computed(() => stageClass(this.stage()));
  readonly resolvedSrc = computed(() =>
    this.art.resolve(this.monsterId(), this.src(), ANIMATED_SIZES.has(this.size()) ? 'hero' : 'still'),
  );
}
