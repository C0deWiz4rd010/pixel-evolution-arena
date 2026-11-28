# Pixel Evolution Arena masterplan

## 0.25 release

- Every playable form has a 48×48 artwork recipe, two palettes and anchors for markings and accessories.
- Nine families share recognizable motifs. Tideglass splits into wave and ice forms. Eclipse pairs
  obsidian wings with a wisp branch. Sunweave pairs sunlit raptors with pale moth wings.
  Verdigris keeps its mossy copper-shell art until Ironmoss evolves into the shared Iron Foundry line.
- Each family supplies one marking and one accessory. Players can filter the Studio roster by family
  and name, and open the Studio from their selected creature in the Collection.

## 0.24 release

- **Creature Studio** under Squad adds designs for Bubblit, Aquabun, Sproutbit, Leafbyte, Emberling,
  Cinderpaw, Shadepuff and Nightnub. Designs apply per form. They carry no combat modifiers. The
  Studio shows from the detail view once a supported form is unlocked.
- **Formation** compares an unlocked reserve with a chosen squad slot before applying the change.
  Arena and Formation use one forecast, including opponent scaling, equipped gear, type pressure,
  synergies and the current battle plan. Filters and movement controls work with presets.
- **Training Room** under Explore offers six Signal Sequence and six Counter Lab puzzles. Solving
  three or six different puzzles in one game unlocks its first or second appearance part.
  Puzzle completion and appearance choices are local and persist in save v14.
- **Interface refresh** moves desktop navigation to a compact side rail and retains the mobile
  bottom bar. Evolution has a family picker and a scrollable route. Squad cards keep formation
  controls within reach on phones. Arena starts from its header and uses a new pixel landscape.
  Expedition has a single launch panel. Archive puts the selected creature beside or above its grid.

## Next releases

1. Extend the lineup preview to campaign and expedition encounters. Teach more encounter rules
   through loan squads in the Konterlabor. Add and tune encounters around at least two viable
   squad compositions, checked with the tactical simulator.
2. Add new playable species with a reachable evolution route, a distinct tactical role and full
   Creature Studio support. Use the family art guidance for outlines, motifs and attachment points.
3. Recheck the existing layout and action hierarchy as new content ships. Run visual checks on
   narrow phones and with all three visual profiles before expanding the catalogue again.

## Release checks

- Gate on typecheck, unit tests, sprite checks, production build, Pages build and Chromium E2E.
  Keep the initial bundle below 480 kB.
- Verify new and migrated saves, all training puzzles, cosmetic fallback art, add/remove/reorder,
  and the full battle and evolution loop. Include reduced motion, keyboard, touch and phone widths.
- Keep the pre-release commit recoverable as `baseline-v0.23.0`. The Pages workflow deploys
  from `develop`.
