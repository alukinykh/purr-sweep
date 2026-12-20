---

description: "Task list for Cat Vacuum Living Room Arcade"
---

# Tasks: Cat Vacuum Living Room Arcade

**Input**: Design documents from `/specs/001-cat-vacuum-arcade/`
**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/ui-and-controls.md`, `quickstart.md`

**Tests**: Not requested in the specification; end-to-end validation is covered via `quickstart.md` in the final phase.

**Organization**: Tasks are grouped by user story in priority order to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., `US1`, `US2`, `US3`, `US4`, `US5`)
- Include exact file paths in descriptions

## Path Conventions

- Root web files: `index.html`, `styles.css`
- Modular ES6+ source files: `src/config.js`, `src/main.js`, `src/entities.js`, `src/physics.js`, `src/ai.js`, `src/renderer.js`, `src/audio.js`, `src/ui.js`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Create the zero-build HTML/CSS/ES6+ project skeleton and shared configuration.

- [X] T001 Create root HTML shell with `<canvas>`, Start Screen, HUD, and End-of-Round overlay containers in `index.html`
- [X] T002 [P] Create responsive arcade layout, screen overlays, and HUD styles in `styles.css`
- [X] T003 [P] Define arena dimensions, physics constants, cat profiles (`Пухля` & `Тесла` matching photo markings/Munchkin proportions), mess/obstacle configs, and round constants in `src/config.js`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core entity state, `requestAnimationFrame` loop, and base canvas renderer required by all user stories.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [X] T004 Implement entity factories and round reset state for `GameState` (`screen`, `mode`, `timeRemaining`, `spawnTimer`, `maxMesses` per `data-model.md`) and `CatVacuum` (`id`, `name`, `appearance`, `controlType`, `x`, `y`, `vx`, `vy`, `angle`, `radius`, `score` per `data-model.md`) in `src/entities.js`
- [X] T005 [P] Implement base 2D canvas renderer for living room floor, walls, and `CatVacuum` sprites (vacuum body + cat ears/tail/markings + Пухля's 2-paw begging animation) in `src/renderer.js`
- [X] T006 [P] Implement lightweight Web Audio API synthesizer (`AudioContext` unlock + arcade SFX stubs) in `src/audio.js`
- [X] T007 Implement `requestAnimationFrame` loop with clamped `dt` (`<= 0.05s`) and state machine transitions (`'start'`, `'playing'`, `'ended'` per `GameState.screen` in `data-model.md`) in `src/main.js`

**Checkpoint**: Foundation ready — `index.html` loads cleanly over a static server and renders the living room arena.

---

## Phase 3: User Story 1 - Start Screen & Mode Selection (Priority: P1) 🎯 MVP

**Goal**: Display game title, cat names/avatars, and `1P vs Bot` / `2P Local` buttons; clicking a mode starts a 60-second round.

**Independent Test**: Open the game, verify title, both cat names/avatars, and mode buttons are visible; click each mode button and confirm the round starts with the corresponding `GameState.mode` (`'1p'` or `'2p'`) and `CatVacuum.controlType`.

- [X] T008 [US1] Render Start Screen story premise (competing for treats with Пухля's 2-paw beg) + cat avatar previews and wire `1P vs Bot` (`'1p'`) and `2P Local` (`'2p'`) button handlers per `contracts/ui-and-controls.md` in `src/ui.js`
- [X] T009 [US1] Connect Start Screen mode selection to `startMatch(mode)` (resets `GameState`, unlocks `AudioContext`, switches `GameState.screen` to `'playing'`) in `src/main.js`

**Checkpoint**: User Story 1 is functional and independently testable.

---

## Phase 4: User Story 2 - Vacuum Movement, Physics & Controls (Priority: P1)

**Goal**: Smooth acceleration/deceleration with slight drift, normalized diagonal speed, wall containment, vacuum-to-vacuum bounce, keyboard mapping for 1P/2P, and Bot AI steering toward the nearest mess.

**Independent Test**: Start `1P vs Bot` and `2P Local`, test cardinal and diagonal movement, release keys to observe drift, hit walls and the other vacuum to verify containment and bounce separation without sticking, and observe Bot steering in `1P vs Bot`.

- [X] T010 [P] [US2] Implement keyboard input state tracker with normalized diagonal vectors (`WASD` and `Arrow` keys, `preventDefault()` on arrows) per `contracts/ui-and-controls.md` in `src/physics.js`
- [X] T011 [P] [US2] Implement Bot AI steering toward nearest active `Mess` with basic wall/obstacle avoidance in `src/ai.js`
- [X] T012 [US2] Implement vacuum acceleration, inertia/drift damping, wall clamping (`CatVacuum.x`, `CatVacuum.y` per `data-model.md`), and circle-vs-circle vacuum bounce separation in `src/physics.js`
- [X] T013 [US2] Integrate player/bot input routing (`CatVacuum.controlType`: `'p1'`, `'p2'`, `'bot'` per `data-model.md`) and physics update into the main loop in `src/main.js`

**Checkpoint**: User Stories 1 and 2 work together cleanly.

---

## Phase 5: User Story 3 - Mess Spawning, Cleaning & Scoring (Priority: P1)

**Goal**: Spawn messes (`fur`, `kibble`, `pawprint`, `rare`) every 1.5–2.0s on walkable floor areas up to a screen cap; clean on vacuum contact for +1/+2 points, update HUD, and play visual/audio feedback.

**Independent Test**: Observe mess spawn intervals and walkable placement, drive over standard and rare messes, and verify +1/+2 point awards, HUD updates, particle feedback, and audio chimes.

- [X] T014 [P] [US3] Add `Mess` (`id`, `kind`, `points`, `x`, `y`, `radius`, `age` per `data-model.md`) and `Particle` factories plus walkable-floor spawn helper in `src/entities.js`
- [X] T015 [P] [US3] Add procedural rendering for `fur`, `kibble`, `pawprint`, `rare` messes and cleaning particles/floating score text in `src/renderer.js`
- [X] T016 [P] [US3] Add standard clean blip and rare clean chime sound effects in `src/audio.js`
- [X] T017 [US3] Implement periodic mess spawner (`GameState.spawnTimer` in `[1.5, 2.0]`s, capped by `GameState.maxMesses` per `data-model.md`) and vacuum-to-mess pickup detection (`+1` / `+2` to `CatVacuum.score`) in `src/physics.js`
- [X] T018 [US3] Update live HUD scores and trigger cleaning particles/SFX on mess pickup in `src/ui.js` and `src/main.js`

**Checkpoint**: Core arcade loop (start, move, spawn, clean, score) is complete.

---

## Phase 6: User Story 5 - Round Timer, HUD & End-of-Round Flow (Priority: P1)

**Goal**: Display P1 score, P2 score, and 60s→0s countdown in the HUD; freeze movement at 0s, show winner/tie overlay with final scores, and support `Play Again` and `Change Mode`.

**Independent Test**: Play through or fast-forward a 60s round to 0s, verify movement stops, verify winner/tie accuracy, and test both `Play Again` and `Change Mode` buttons.

- [X] T019 [US5] Implement `GameState.timeRemaining` countdown (`60.0` to `0.0` per `data-model.md`) and transition to `'ended'` state with movement freeze at `0s` in `src/main.js`
- [X] T020 [US5] Implement live HUD timer/score rendering and End-of-Round overlay (winner/tie announcement, final scores, `Play Again`, `Change Mode`) per `contracts/ui-and-controls.md` in `src/ui.js`
- [X] T021 [P] [US5] Add round-end fanfare sound effect in `src/audio.js`

**Checkpoint**: Full 60-second match loop is complete and playable end-to-end.

---

## Phase 7: User Story 4 - Room Obstacles & Knockable Hazards (Priority: P2)

**Goal**: Add 2–3 static living room obstacles (sofa, coffee table, cat tree) and at least 1 knockable object (plant pot) that tips on high-speed impact, spawns 3 nearby messes, and enforces a cooldown.

**Independent Test**: Verify vacuums collide cleanly with static obstacles without getting stuck, messes never spawn inside obstacles, and high-speed hits on the knockable object tip it over, spawn 3 nearby messes, and respect its cooldown.

- [X] T022 [P] [US4] Add `StaticObstacle` (`id`, `label`, `x`, `y`, `width`, `height`, `style` per `data-model.md`) and `KnockableObject` (`id`, `x`, `y`, `radius`, `tipped`, `cooldown`, `tipSpeedThreshold` per `data-model.md`) initialization and walkable-check exclusion in `src/entities.js`
- [X] T023 [P] [US4] Add procedural rendering for sofa, coffee table, cat tree, and upright/tipped knockable object (plant pot) in `src/renderer.js`
- [X] T024 [P] [US4] Add bump/tip-over sound effect in `src/audio.js`
- [X] T025 [US4] Implement circle-vs-AABB static obstacle collision resolution and `KnockableObject` high-speed tip-over (`tipSpeedThreshold`, `cooldown`, 3-mess burst spawn on walkable floor) in `src/physics.js`
- [X] T026 [US4] Update Bot AI obstacle avoidance to steer smoothly around `StaticObstacle` bounds in `src/ai.js`

**Checkpoint**: All 5 user stories (MVP + obstacles/hazards) are complete and independently testable.

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Final visual/audio tuning, responsiveness, and full validation against `quickstart.md`.

- [X] T027 [P] Polish living room floor details, HUD typography, and button focus/hover states in `styles.css` and `src/renderer.js`
- [ ] T028 Run full end-to-end browser verification of all 5 scenarios in `specs/001-cat-vacuum-arcade/quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: Starts immediately.
- **Foundational (Phase 2)**: Depends on Phase 1; blocks all user stories.
- **User Stories (Phases 3–7)**: All depend on Phase 2 completion.
  - **US1 (Phase 3)** → **US2 (Phase 4)** → **US3 (Phase 5)** → **US5 (Phase 6)** form the P1 core loop.
  - **US4 (Phase 7, P2)** builds on the arena/physics/AI from Phases 4–5.
- **Polish (Phase 8)**: Depends on all desired user stories being complete.

### Parallel Opportunities

- Phase 1: `T002` and `T003` can run in parallel after/alongside `T001`.
- Phase 2: `T005` and `T006` can run in parallel with `T004`.
- Phase 4 (US2): `T010` (`physics.js` input) and `T011` (`ai.js`) can run in parallel.
- Phase 5 (US3): `T014` (`entities.js`), `T015` (`renderer.js`), and `T016` (`audio.js`) can run in parallel.
- Phase 7 (US4): `T022` (`entities.js`), `T023` (`renderer.js`), and `T024` (`audio.js`) can run in parallel.

---

## Implementation Strategy

### MVP First (P1 Core Loop)
1. Complete Phase 1 (Setup) + Phase 2 (Foundational).
2. Complete Phases 3–6 (US1 Start Screen, US2 Movement/AI, US3 Messes/Scoring, US5 Timer/End Screen) for a complete, playable 60-second arcade game.
3. Add Phase 7 (US4 Obstacles & Knockable Hazards) and Phase 8 (Polish & Quickstart validation).
