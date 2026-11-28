import { DOCUMENT } from '@angular/common';
import { computed, inject, Injectable } from '@angular/core';
import { STUDIO_FORM_BY_ID } from '../data/creature-studio.data';
import { CreatureDesign } from '../models/creature-studio.model';
import { CREATURE_GRID, paintCreature } from '../rules/creature-art.rules';
import { STANDARD_DESIGN } from '../rules/creature-studio.rules';
import { heroSprite, stillSprite } from '../rules/sprite.rules';
import { GameStore } from './game-store.service';

const MAX_RENDERED_DESIGNS = 96;

@Injectable({ providedIn: 'root' })
export class CreatureArtService {
  private readonly document = inject(DOCUMENT);
  private readonly game = inject(GameStore);
  private readonly designs = computed(() => this.game.player().creatureDesigns);
  private readonly rendered = new Map<string, string>();

  appearanceKey(id: string): string {
    const design = this.designs()[id] ?? STANDARD_DESIGN;
    return [id, design.palette, design.marking, design.accessory].join('|');
  }

  resolve(id: string | undefined, src: string | undefined, portrait: 'still' | 'hero', draft?: CreatureDesign): string {
    const fallback = portrait === 'still' ? stillSprite(src) : heroSprite(src, this.game.motionReduced());
    const form = id ? STUDIO_FORM_BY_ID.get(id) : undefined;
    if (!form) return fallback;

    const design = draft ?? this.designs()[form.id] ?? STANDARD_DESIGN;
    const key = [form.id, design.palette, design.marking, design.accessory].join('|');
    const cached = this.rendered.get(key);
    if (cached) return cached;

    try {
      const canvas = this.document.createElement('canvas');
      canvas.width = canvas.height = CREATURE_GRID;
      const context = canvas.getContext('2d');
      if (!context) return fallback;
      paintCreature(context, form, design);
      const url = canvas.toDataURL('image/png');
      if (!isPixelSprite(url)) return fallback;
      if (this.rendered.size >= MAX_RENDERED_DESIGNS) {
        const oldest = this.rendered.keys().next().value;
        if (oldest) this.rendered.delete(oldest);
      }
      this.rendered.set(key, url);
      return url;
    } catch {
      return fallback;
    }
  }
}

export function isPixelSprite(url: string): boolean {
  return url.startsWith('data:image/png;base64,');
}
