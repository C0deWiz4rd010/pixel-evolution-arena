import { describe, expect, it } from 'vitest';
import { STUDIO_ACCESSORIES, STUDIO_FORMS, STUDIO_MARKINGS, STUDIO_PALETTES } from '../data/creature-studio.data';
import { CREATURE_GRID, paintCreature } from './creature-art.rules';
import { STANDARD_DESIGN } from './creature-studio.rules';

function raster(form: (typeof STUDIO_FORMS)[number], design = STANDARD_DESIGN) {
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
  it('paints eight distinct, readable silhouettes entirely on the 48px grid', () => {
    const silhouettes = STUDIO_FORMS.map((form) => {
      const pixels = raster(form);
      expect(pixels.filter(Boolean).length).toBeGreaterThan(500);
      return pixels.map((pixel) => pixel ? '1' : '0').join('');
    });
    expect(new Set(silhouettes).size).toBe(8);
  });

  it('uses the declared anchors for every module and preserves silhouette when recoloring', () => {
    for (const form of STUDIO_FORMS) {
      const base = raster(form);
      const alternate = raster(form, { ...STANDARD_DESIGN, palette: STUDIO_PALETTES[1] });
      expect(alternate).not.toEqual(base);
      expect(alternate.map(Boolean)).toEqual(base.map(Boolean));
      for (const marking of STUDIO_MARKINGS) {
        expect(raster(form, { ...STANDARD_DESIGN, marking })).not.toEqual(base);
      }
      for (const accessory of STUDIO_ACCESSORIES) {
        expect(raster(form, { ...STANDARD_DESIGN, accessory })).not.toEqual(base);
      }
    }
  });
});
