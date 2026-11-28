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

Studio forms use original 48×48 indexed pixel art. The [family catalogue](../src/app/data/studio-families.data.ts)
defines stable IDs, palettes and the family-specific marking and accessory. The eight starter forms
are defined in [starter art](../src/app/data/creature-studio.data.ts). The other 63 are defined in
[family art](../src/app/data/creature-family-art.data.ts), which loads when requested.

Give every form a distinct contour, a face that reads at card size and two attachment points.
Use darker facets to show how the silhouette is built and pick highlights that express the material.
Tideglass has refracted water and ice, Briarwood has leaf veins and split bark, Cinderforge has mineral
fissures, Eclipse has veiled faces, Sunweave has membrane markings and crests, Stoneheart has quartz
seams, Iron Foundry has vents and armor plates, Spore Circuit has spores, and Verdigris has copper shells.
Keep the six swatch roles consistent across both palettes and check every module on the integer grid.

The app composites the base, marking and accessory onto one transparent PNG and reuses it across
the creature portraits and battle stage. The existing SVG serves as a fallback. For each new form,
verify the grid and modules with the artwork tests, then review the silhouette at the micro, card
and battle sizes at 1× and 2× device pixel ratios.

## Arena backdrop

The built-in ImageGen tool created the source for [arena-dusk.webp](../public/assets/ui/arena-dusk.webp).
The runtime image uses the full composition downsampled to 724×241 and encoded as WebP.

> Use case: stylized-concept. Asset type: original low-resolution 16-bit pixel-art stage backdrop for the tactical browser game Pixel Evolution Arena. Make a wide panoramic side-view scene of a quiet abandoned digital arena at dusk, overlooking indigo mountains and a sparse teal signal skyline. A continuous flat low dark fighting deck occupies the bottom quarter. Keep the central and lower play area dark and open so small brightly colored creature sprites remain easy to read. One large subdued copper moon and scattered mint signal lights, jagged pixel rock forms, limited midnight indigo, desaturated teal and antique brass palette. Authentic crisp visible square pixel clusters, clean silhouettes, sparse dithering, no smooth gradients, no text, HUD, logo, people, creatures, weapons or foreground objects. Wide 3:1 landscape composition designed to survive cropping on phones.
