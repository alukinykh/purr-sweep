---

description: "Task list for Interactive Tabletop Spills & Cozy Living Room Details"
---

# Tasks: Interactive Tabletop Spills & Cozy Living Room Details

**Input**: Design documents from `/specs/004-table-spills-cozy-interior/`  
**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `quickstart.md`

**Tests**: Manual browser validation per `quickstart.md` + `node --check` syntax checks.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2)
- Include exact file paths in descriptions

---

## Phase 1: Foundational (Tabletop Config & Entity State)

**Purpose**: Define tabletop item configuration and match state initialization/reset needed by US1 and US2

- [ ] T001 Add `TABLETOP_ITEMS` definitions (`table-coffee`, `table-leaves`, `table-notes` with `id`, `kind`, `offsetX`, `offsetY`, `cooldownDuration`) in `src/config.js` per `data-model.md#TabletopItem`
- [ ] T002 Initialize and reset `state.tableItems` (`TabletopItem.fallen`, `TabletopItem.cooldown`, `TabletopItem.fallTimer`, `TabletopItem.fallTargetX`, `TabletopItem.fallTargetY` in `data-model.md`) and support explicit `'leaf'` and `'paper'` mess kinds (`data-model.md#Mess.kind`) in `src/entities.js`

**Checkpoint**: Match state tracks tabletop props and supports fallen leaf/paper messes cleanly on start and reset.

---

## Phase 2: User Story 1 - Tabletop Items Falling & Spilling on Table Bump (Priority: P1) 🎯 MVP

**Goal**: High-speed coffee table bumps knock upright tabletop items onto adjacent walkable floor—spawning slippery coffee puddles (`kind: 'coffee'`) or cleanable `leaf`/`paper` messes (`+1` pt each) with cooldowns, visual tumble, and 2P Online sync.

**Independent Test**: Brush the coffee table slowly (nothing falls), then bump it fast to verify coffee spill puddles, leaf/paper messes, cooldown reset, and 2P Online synchronization.

### Implementation for User Story 1

- [ ] T003 [US1] Detect high-speed impacts (`impactSpeed >= 155`) on `coffee-table` in `src/physics.js`, knock the nearest upright `TabletopItem` onto adjacent walkable floor, spawn a slippery coffee puddle (`Puddle.kind = 'coffee'` in `data-model.md`) or 2–3 `'leaf'`/`'paper'` messes, emit tip-over particles/audio, and tick `TabletopItem.cooldown` and `TabletopItem.fallTimer`
- [ ] T004 [P] [US1] Extend `buildSnapshot()` and `applySnapshot()` in `src/main.js` to sync `puddle.kind` (`data-model.md#Puddle.kind`) and `state.tableItems` (`data-model.md#TabletopItem`) for **2P Online**
- [ ] T005 [US1] Render upright and tumbling `state.tableItems` on/off the coffee table, espresso-brown `'coffee'` puddles in `drawPuddles(...)`, and distinct `'leaf'` and `'paper'` mess sprites in `drawMesses(...)` in `src/renderer.js`

**Checkpoint**: User Story 1 is independently playable and synchronized in both 1P and 2P Online (MVP complete).

---

## Phase 3: User Story 2 - Richer Cozy Living Room Interior Details (Priority: P2)

**Goal**: Enrich the living room with warm, lived-in home details without changing solid obstacle footprints or hurting visual clarity.

**Independent Test**: Inspect the arena before and during play to verify draped sofa blanket, textured pillows, rug fringe, and perimeter cozy details render cleanly without blocking walkable paths.

### Implementation for User Story 2

- [ ] T006 [US2] Enhance `drawFloorAndWalls(...)` in `src/renderer.js` with woven rug fringe/tassels, cozy non-blocking perimeter accents (slippers near sofa, low TV/book console edge, woven basket, scratching mat/pad, and warm baseboard/sunlit accents)
- [ ] T007 [US2] Enhance `drawStaticObstacles(...)` in `src/renderer.js` with a draped knit throw blanket and textured pillows on the sofa, plus richer wood-grain/coaster detail on the coffee table

**Checkpoint**: Both User Stories 1 and 2 are complete and visually cohesive at 60 FPS.

---

## Phase 4: Polish & Verification

**Purpose**: Verify syntax and validate all scenarios

- [ ] T008 Run `node --check` on `src/config.js`, `src/entities.js`, `src/physics.js`, `src/main.js`, and `src/renderer.js`, and verify all scenarios in `specs/004-table-spills-cozy-interior/quickstart.md`

---

## Dependencies & Execution Order

- **Phase 1 (`T001` → `T002`)**: Blocks US1 physics/rendering.
- **Phase 2 (`T003` + `T004` [P] → `T005`)**: US1 MVP.
- **Phase 3 (`T006`, `T007`)**: Can run right after Phase 2 in `src/renderer.js`.
- **Phase 4 (`T008`)**: Final syntax & quickstart verification.
