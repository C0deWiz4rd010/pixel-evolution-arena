# Pixel Evolution Arena

Pixel Evolution Arena is a modern Angular 21 singlepage browsergame prototype about building a squad of original digital pixel creatures, winning quick arena simulations, earning rewards, and unlocking evolution paths.

The focus is game feel first: fast decisions, visible progress, compact battles, satisfying unlock goals, and a dense sci-fi evolution-tree HUD inspired by the project references without using protected names, logos, or copied assets.

## Current Prototype

- Angular 21 standalone app with Signals and `computed` state.
- 71 original playable creatures, with branching paths and additional roster concepts.
- Creature Studio with eight original 48×48 pixel forms, alternate palettes, markings and accessories.
- Searchable Squad reserves, slot-by-slot comparisons against the current arena forecast, formation order and presets.
- Signal Sequence and Counter Lab offer 12 optional puzzles that unlock Studio parts.
- Evolution, Squad, Battle, Explore and Archive contain the core game views.
- Local-only game state: no backend, no login, no external runtime APIs.
- Tactical turn-based battles with manual, assisted and automatic control, plus XP, coins, DNA shards and item drops.
- Brand-safe SVG logo, mark, and favicon.
- PixiJS battle stage and a canvas feedback layer.

## Gameplay Loop

1. Inspect the Evolution Tree.
2. Select an unlocked creature.
3. Build a squad of up to three.
4. Start a short Arena battle.
5. Gain XP, coins, DNA shards, and possible items.
6. Evolve creatures when requirements are met.
7. Use Collection filters to choose the next unlock goal.

## Local Development

Install dependencies:

```bash
npm.cmd install
```

Start the app:

```bash
npm.cmd start
```

Build:

```bash
npm.cmd run build
```

PowerShell note: use `npm.cmd`/`npx.cmd` if local execution policy blocks `npm.ps1`.

## Tech Stack

- Angular `21.2.x`
- TypeScript
- SCSS/CSS custom properties
- Angular Signals and standalone components
- PixiJS for the view-only battle stage
- Local mock data only

## Important Docs

- [Game Design](docs/game-design.md)
- [Balance And Progression](docs/balance-and-progression.md)
- [Gameplay Checklist](docs/gameplay-implementation-checklist.md)
- [Current Masterplan](docs/creature-studio-roadmap.md)
- [Modern Angular Skill](docs/angular-modern-skill.md)
- [Technical Decisions](docs/technical-decisions.md)
- [Asset Guidelines](docs/asset-guidelines.md)
- [Concept Images](docs/concept-images/README.md)
- [Brand Assets](docs/brand-assets.md)
- [100 Creature Roster](docs/creature-roster-100.md)
- [100 Sprite Manifest](docs/creature-sprite-manifest-100.md)

## Asset Policy

Reference images are stored under `docs/concept-images/reference/` and are inspiration only.

Generated project concepts are stored under `docs/concept-images/generated/`.

Runtime assets live under `public/assets/`.

All app data, names, and sprites should remain original and brand-safe.

## Status

Version 0.24 adds cosmetic design, optional training puzzles and tactical squad comparisons. The next waves expand support across the creature catalogue and bring the squad comparison to more encounters.
