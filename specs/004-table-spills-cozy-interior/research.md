# Phase 0 Research: Interactive Tabletop Spills & Cozy Living Room Details

**Feature**: `004-table-spills-cozy-interior` | **Date**: 2026-12-20

## 1. Tabletop Item Impact & Spill Mechanics

- **Decision**: Define `TABLETOP_ITEMS` in `src/config.js` anchored to the coffee table (`coffee`, `leaves`, `notes`), initialize them in `state.tableItems` in `src/entities.js`, and detect high-speed collisions (`impactSpeed >= 155`) during static obstacle resolution against `obs.id === 'coffee-table'` in `src/physics.js`.
- **Rationale**: Reuses the existing circle-vs-AABB collision normal `(nx, ny)` to knock the nearest upright tabletop item outward onto guaranteed walkable floor space, preventing items or puddles from ever spawning inside the table or other obstacles.
- **Alternatives considered**:
  - *Making the coffee table itself a `KNOCKABLE_OBJECT`*: Rejected because the coffee table must stay a solid static obstacle that blocks vacuums, while only the props *on top* of it fall off.

## 2. Coffee Puddles & Leaf/Paper Messes

- **Decision**: Extend `state.puddles` entries with `kind: 'water' | 'coffee'` (default `'water'`) and extend `spawnMess(...)` / `drawMesses(...)` with explicit `'leaf'` and `'paper'` mess kinds (`+1` point each, bypassing the normal spawn cap just like knockable bursts).
- **Rationale**: Gives coffee spills identical slippery vacuum physics via `isInPuddle(...)` with distinct rich coffee-brown rendering (crema highlight & splash rings), while fallen leaves and paper notes integrate seamlessly into existing scoring, combo, bot AI targeting, and 2P Online snapshot sync.
- **Alternatives considered**:
  - *Separate entity arrays for fallen leaves/notes*: Rejected because existing `state.messes` already handles pickups, scoring, combos, AI pursuit, and network sync cleanly.

## 3. Cozy Interior Details Without Altering Hitboxes

- **Decision**: Add purely visual interior layers inside `drawFloorAndWalls(...)` and `drawStaticObstacles(...)` in `src/renderer.js` (woven rug fringe/tassels, draped knit throw blanket and textured pillows on the sofa, cozy slippers, woven laundry/toy basket, cat scratching mat, low wall baseboard/console trim, and warm sunlit window highlights) while keeping `STATIC_OBSTACLES` bounding boxes and `ARENA.wallPadding` unchanged.
- **Rationale**: Preserves 100% of existing pathing, AI navigation, and collision fairness while noticeably elevating the living room's lived-in atmosphere at 60 FPS.
