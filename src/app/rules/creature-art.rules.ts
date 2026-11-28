import { PixelPoint, PixelShape, StudioForm } from '../data/creature-studio.data';
import { CreatureDesign } from '../models/creature-studio.model';

export const CREATURE_GRID = 48;

const MARKINGS: Readonly<Record<string, readonly PixelShape[]>> = {
  freckles: [[4, -3, -1, -1, 1], [4, 1, 0, 3, 2]],
  stripe: [[4, -3, 0, -1, -2, 3, -2, 1, 0], [5, -2, 1, 1, 2]],
  'signal-stars': [[5, -3, 0, 4, 1], [5, 0, -3, 1, 4], [4, 0, 0, 1, 1]],
  'signal-glyph': [[0, -3, -2, 4, 3], [4, -2, -1, 3, 2], [3, 0, -1, 1, 2]],
};

const ACCESSORIES: Readonly<Record<string, readonly PixelShape[]>> = {
  pin: [[0, -3, -2, 4, 3], [5, -2, -1, 3, 2], [4, -1, -1, 1, 0]],
  crest: [[0, -4, 0, 0, -6, 4, 0, 2, 3, -2, 3], [5, -2, 0, 0, -4, 2, 0, 1, 2, -1, 2]],
  'counter-charm': [[0, -3, -2, 4, 5], [3, -2, -1, 3, 4], [4, -1, 0, 2, 3], [0, 0, 1, 1, 2]],
  'counter-crown': [[0, -5, 2, -6, -5, -2, -2, 0, -7, 3, -2, 6, -5, 5, 2], [5, -4, 1, -4, -2, -1, 0, 0, -5, 2, 0, 4, -2, 4, 1], [4, -1, 0, 2, 1]],
};

export function paintCreature(context: CanvasRenderingContext2D, form: StudioForm, design: CreatureDesign): void {
  const palette = form.palettes[design.palette === 'alternate' ? 1 : 0];
  drawLayer(context, form.shapes, palette, [0, 0]);
  if (design.marking) drawLayer(context, MARKINGS[design.marking] ?? [], palette, form.marking);
  if (design.accessory) drawLayer(context, ACCESSORIES[design.accessory] ?? [], palette, form.accessory);
}

function drawLayer(
  context: CanvasRenderingContext2D,
  shapes: readonly PixelShape[],
  palette: readonly string[],
  [xOffset, yOffset]: PixelPoint,
): void {
  for (const [swatch, ...outline] of shapes) {
    context.fillStyle = palette[swatch];
    if (outline.length === 4) {
      const [left, top, right, bottom] = outline;
      context.fillRect(left + xOffset, top + yOffset, right - left, bottom - top);
      continue;
    }
    const vertices: PixelPoint[] = [];
    for (let i = 0; i < outline.length; i += 2) {
      vertices.push([outline[i], outline[i + 1]]);
    }
    const minX = Math.min(...vertices.map(([x]) => x));
    const maxX = Math.max(...vertices.map(([x]) => x));
    const minY = Math.min(...vertices.map(([, y]) => y));
    const maxY = Math.max(...vertices.map(([, y]) => y));
    for (let y = minY; y < maxY; y += 1) {
      for (let x = minX; x < maxX; x += 1) {
        if (containsPixel(vertices, x + 0.5, y + 0.5)) {
          context.fillRect(x + xOffset, y + yOffset, 1, 1);
        }
      }
    }
  }
}

// Sample each pixel centre so diagonal edges stay on the same grid as the rectangles.
function containsPixel(vertices: readonly PixelPoint[], x: number, y: number): boolean {
  let inside = false;
  let previous = vertices[vertices.length - 1];
  for (const current of vertices) {
    const [x1, y1] = previous;
    const [x2, y2] = current;
    if ((y1 > y) !== (y2 > y) && x < ((x2 - x1) * (y - y1)) / (y2 - y1) + x1) {
      inside = !inside;
    }
    previous = current;
  }
  return inside;
}
