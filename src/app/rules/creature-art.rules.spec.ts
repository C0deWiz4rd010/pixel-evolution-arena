import { describe, expect, it } from 'vitest';
import { EXTENDED_STUDIO_FORMS } from '../data/creature-family-art.data';
import { STARTER_STUDIO_FORMS, StudioForm } from '../data/creature-studio.data';
import { MONSTERS } from '../data/monsters.data';
import { FAMILY_BY_FORM, getStudioFamily, STUDIO_ACCESSORIES, STUDIO_FAMILIES, STUDIO_MARKINGS, STUDIO_PALETTES } from '../data/studio-families.data';
import { CREATURE_GRID, paintCreature } from './creature-art.rules';
import { STANDARD_DESIGN } from './creature-studio.rules';

const forms = [...STARTER_STUDIO_FORMS, ...EXTENDED_STUDIO_FORMS];

function raster(form: StudioForm, design = STANDARD_DESIGN) {
  const pixels = Array<string>(CREATURE_GRID * CREATURE_GRID).fill('');
  const context = {
    fillStyle: '',
    fillRect(x: number, y: number, width: number, height: number) {
      if (
        ![x, y, width, height].every(Number.isInteger) ||
        x < 0 || y < 0 || width < 1 || height < 1 || x + width > CREATURE_GRID || y + height > CREATURE_GRID
      ) {
        throw new Error(`${form.id} draws outside the pixel grid at ${x},${y} (${width}×${height})`);
      }
      for (let row = y; row < y + height; row++) {
        for (let col = x; col < x + width; col++) {
          pixels[row * CREATURE_GRID + col] = this.fillStyle;
        }
      }
    },
  };
  paintCreature(context as CanvasRenderingContext2D, form, design);
  return pixels;
}

describe('creature studio artwork', () => {
  it('covers the entire playable roster in complete families', () => {
    const allIds = MONSTERS.map((monster) => monster.id).sort();
    expect(forms.map((form) => form.id).sort()).toEqual(allIds);
    expect(Object.values(STUDIO_FAMILIES).flatMap((family) => [...family.ids]).sort()).toEqual(allIds);

    for (const monster of MONSTERS) {
      for (const target of monster.evolutionTargets) {
        const expected = monster.id === 'M030' ? 'foundry' : FAMILY_BY_FORM.get(monster.id);
        expect(FAMILY_BY_FORM.get(target), `${monster.id} → ${target}`).toBe(expected);
      }
    }
  });

  it('paints distinct, readable silhouettes entirely on the 48px grid', () => {
    const silhouettes = forms.map((form) => {
      const pixels = raster(form);
      expect(pixels.filter(Boolean).length, form.id).toBeGreaterThan(500);
      return pixels.map((pixel) => pixel ? '1' : '0').join('');
    });
    expect(new Set(silhouettes).size).toBe(forms.length);
  });

  it('uses the declared anchors for every module and preserves silhouette when recoloring', () => {
    for (const form of forms) {
      const family = getStudioFamily(form.id)!;
      const base = raster(form);
      const alternate = raster(form, { ...STANDARD_DESIGN, palette: STUDIO_PALETTES[1] });
      expect(alternate.some((pixel, index) => pixel !== base[index]), form.id).toBe(true);
      expect(alternate.every((pixel, index) => Boolean(pixel) === Boolean(base[index])), form.id).toBe(true);
      for (const marking of [...STUDIO_MARKINGS, family.marking.id]) {
        expect(raster(form, { ...STANDARD_DESIGN, marking }).some((pixel, index) => pixel !== base[index]), `${form.id} ${marking}`).toBe(true);
      }
      for (const accessory of [...STUDIO_ACCESSORIES, family.accessory.id]) {
        expect(raster(form, { ...STANDARD_DESIGN, accessory }).some((pixel, index) => pixel !== base[index]), `${form.id} ${accessory}`).toBe(true);
      }
    }
  });
});
