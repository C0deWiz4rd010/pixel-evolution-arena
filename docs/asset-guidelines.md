# Asset Guidelines

## Folder Structure

```txt
docs/concept-images/
  reference/   # user-provided or external visual references
  generated/   # Codex-generated concept art for this project

public/assets/
  creatures/   # runtime creature sprites, if added later
  ui/          # runtime UI images, icons, and backgrounds
```

## Current Reference Images

- `docs/concept-images/reference/concept-evolution-tree-poster-v2-primary-reference.png`
- `docs/concept-images/reference/concept-evolution-tree-poster-v1-reference.png`
- `docs/concept-images/reference/concept-evolution-tree-wide-reference.png`
- `docs/concept-images/reference/concept-creature-roster-040.png`
- `docs/concept-images/reference/concept-creature-roster-010.png`

## Current Generated Images

- `docs/concept-images/generated/pixel-evolution-arena-ui-concept-v0.png`
- `docs/concept-images/generated/pixel-evolution-arena-ui-concept-v1.png`
- `docs/concept-images/generated/pixel-evolution-arena-ui-concept-v2-digital-monster-charm.png`
- `docs/concept-images/generated/pixel-evolution-arena-arena-battle-concept-v1.png`
- `docs/concept-images/generated/pixel-evolution-arena-arena-battle-concept-v2-active.png`
- `docs/concept-images/generated/pixel-evolution-arena-squad-management-concept.png`
- `docs/concept-images/generated/pixel-evolution-arena-collection-dex-concept.png`
- `docs/concept-images/generated/pixel-evolution-arena-evolution-lab-concept.png`
- `docs/concept-images/generated/pixel-evolution-arena-rewards-inventory-concept.png`

## Naming Rules

- Use lowercase words separated by hyphens.
- Include role and version where useful.
- Use `reference` for source material and `concept` for generated or design-stage material.
- Runtime assets should name the subject directly, for example `creature-bubblit-id-m001.png`.

## Visual QA Rules

- Pixel art should stay crisp.
- Avoid blur filters on sprites.
- Stage colors must match across cards, labels, connection lines, and legends.
- Connection lines should not cover labels or important creature silhouettes.
- Check at mobile, tablet, and desktop widths.

## Creature Studio

Studio forms use original 48×48 indexed pixel art. The manifest in `src/app/data/creature-studio.data.ts`
defines a stable monster ID, two six-color palettes, ordered base shapes and the marking and accessory
anchors. Each color slot has the same function in both palettes. Use integer coordinates and check
every module at both anchor points. Keep a distinctive outline, a readable face and a shared motif
across each evolution family.

The app composites the base, marking and accessory onto one transparent PNG and reuses it across
the creature portraits and battle stage. The existing SVG serves as a fallback. For each new form,
verify the grid and modules with the artwork tests, then review the silhouette at the micro, card
and battle sizes at 1× and 2× device pixel ratios.
