---

description: "Task list for Interactive Arena Events (Laser Pointer, Cardboard Box & Toy Ball)"
---

# Tasks: Interactive Arena Events (Laser Pointer, Cardboard Box & Toy Ball)

**Input**: Design documents from `/specs/005-interactive-arena-events/`  
**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/arena-events.md`, `quickstart.md`

**Tests**: Manual browser validation per `quickstart.md` + `node --check` on all modified modules.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Foundational (Config, Entities & Audio Primitives)

**Purpose**: Shared constants, state initialization/reset, and SFX hooks required by all three arena events

- [x] T001 Add configurable `LASER_EVENT`, `BOX_EVENT`, and `TOY_BALL` constants in `src/config.js` per `contracts/arena-events.md`
- [x] T002 Initialize and reset `state.laser` (`LaserState` in `data-model.md`), `state.box` (`BoxState` in `data-model.md`), `state.ball` (`ToyBallState` in `data-model.md`), and per-cat `CatVacuum.boxBuffTimer` (`data-model.md#CatVacuum`) in `src/entities.js`
- [x] T003 [P] Add `playLaserCatch()`, `playBoxClaim()`, and `playBallKick()` synthesized sound effects in `src/audio.js` respecting `this.muted` and `this.masterVolume`

**Checkpoint**: Shared config, state resets, and audio primitives are ready.

---

## Phase 2: User Story 1 - Laser Pointer Chase (Priority: P1) 🎯 MVP

**Goal**: Bright red laser dot spawns every 15s, darts smoothly avoiding walls/obstacles for up to 7s, awards +3 points + celebratory feedback on catch, and is chased as top priority by the AI bot.

**Independent Test**: Observe 15s spawn, obstacle-free darting, AI bot pursuit, +3 points + celebratory particles/SFX on catch, and 7s timeout despawn.

### Implementation for User Story 1

- [x] T004 [US1] Implement `stepLaserEvent(state, dt)` in `src/physics.js` to handle `LaserState.spawnTimer` (15s), `LaserState.activeTimer` (7s), obstacle/wall-safe darting via `findWalkablePosition`, +3 point catch detection, celebratory particles/SFX, and `laser_catch` online event emission
- [x] T005 [P] [US1] Update `getBotInput(...)` in `src/ai.js` so the AI bot treats `state.laser.active` as a high-priority target over standard messes
- [x] T006 [US1] Render the glowing red laser dot and subtle motion trail in `src/renderer.js` when `state.laser.active` is true

**Checkpoint**: User Story 1 (Laser Pointer) is independently playable and testable (MVP).

---

## Phase 3: User Story 2 - Cardboard Box Power-Up (Priority: P2)

**Goal**: Cardboard box spawns every 20s near the center without overlapping obstacles/vacuums, despawns after 10s if unclaimed, and grants a 4s speed boost + knockback/puddle shield with visual aura/badge.

**Independent Test**: Verify 20s central spawn, 10s unclaimed despawn, and 4s speed + puddle/knockback resistance + aura on claim.

### Implementation for User Story 2

- [x] T007 [US2] Implement `stepBoxEvent(state, dt)` in `src/physics.js` to handle `BoxState.spawnTimer` (20s), central open-floor placement, `BoxState.lifeTimer` (10s), claim detection setting `cat.boxBuffTimer = 4.0`, puddle/knockback resistance in `stepCatMovement` & `resolveVacuumPairCollision`, and `box_claim` online event emission
- [x] T008 [US2] Render the 2.5D cardboard box (`drawBoxEvent`) and per-cat golden/teal shield aura & countdown badge when `cat.boxBuffTimer > 0` in `src/renderer.js`

**Checkpoint**: User Stories 1 and 2 work together cleanly.

---

## Phase 4: User Story 3 - Rolling Toy Ball (Priority: P2)

**Goal**: Persistent toy ball rolls with friction, bounces off walls and static obstacles without getting stuck, gets kicked by vacuum collisions/dashes, and nudges struck vacuums off-course on fast hits without changing scores.

**Independent Test**: Kick/dash into the ball, verify wall/furniture bounces, friction slowdown, and slight off-course bump impulse on fast hits with zero score change.

### Implementation for User Story 3

- [x] T009 [US3] Implement `stepToyBall(state, dt)` in `src/physics.js` for floor friction, wall/obstacle bounces, vacuum kick/dash impulses, fast-ball bump impulses on opposing vacuums (respecting `boxBuffTimer` shield and `ToyBallState.hitCooldown`), and `ball_hit` online event emission
- [x] T010 [US3] Render the rolling striped toy ball with 2.5D drop shadow and `ToyBallState.spinAngle` rotation in `src/renderer.js`

**Checkpoint**: All three arena events are playable locally.

---

## Phase 5: Online Multiplayer Sync & Verification

**Purpose**: Synchronize all three events in 2P Online and verify syntax & quickstart scenarios

- [x] T011 Extend `buildSnapshot()` and `applySnapshot()` in `src/main.js` to sync `laser`, `box`, `ball`, `vacuums[i].boxBuffTimer`, and `laser_catch` / `box_claim` / `ball_hit` events
- [x] T012 Run `node --check` on `src/config.js`, `src/entities.js`, `src/physics.js`, `src/ai.js`, `src/audio.js`, `src/renderer.js`, and `src/main.js`, and validate all scenarios in `specs/005-interactive-arena-events/quickstart.md`

---

## Dependencies & Execution Order

- **Phase 1 (`T001` → `T002`, `T003` [P])**: Prerequisite for all events.
- **Phase 2 (`T004` + `T005` [P] → `T006`)**: US1 MVP.
- **Phase 3 (`T007` → `T008`)**: US2 (depends on Phase 1).
- **Phase 4 (`T009` → `T010`)**: US3 (depends on Phase 1).
- **Phase 5 (`T011` → `T012`)**: Final online sync & validation.
