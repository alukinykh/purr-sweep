---

description: "Task list for Lifelike Cat Visuals & Real Cat Audio"
---

# Tasks: Lifelike Cat Visuals & Real Cat Audio

**Input**: Design documents from `/specs/002-cat-visuals-audio/`  
**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/assets-and-audio.md`, `quickstart.md`

**Tests**: Manual browser validation per `quickstart.md` (no automated test suite requested in spec).

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Prepare static asset directories and server MIME types

- [x] T001 Create optional asset directories `assets/images/` and `assets/audio/` at repository root
- [x] T002 [P] Add `.mp3`, `.wav`, `.ogg`, and `.webp` MIME types to `MIME_TYPES` in `server.js`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Non-blocking asset preloader required by both visual (US1/US2) and audio (US3) stories

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T003 Create non-blocking asset preloader in `src/assets.js` implementing `ImageAssetEntry` (`data-model.md#ImageAssetEntry.key`, `ImageAssetEntry.status`, `ImageAssetEntry.isSpriteSheet`, `ImageAssetEntry.frameCount`, `ImageAssetEntry.frameWidth`, `ImageAssetEntry.frameHeight`) and `AudioAssetEntry` (`data-model.md#AudioAssetEntry.key`, `AudioAssetEntry.status`, `AudioAssetEntry.arrayBuffer`, `AudioAssetEntry.audioBuffer`) per `contracts/assets-and-audio.md`
- [x] T004 Invoke `assets.preloadAll()` on startup in `src/main.js` without awaiting or blocking the Start Screen or `requestAnimationFrame` loop

**Checkpoint**: Foundation ready — asset preloading runs asynchronously without blocking game startup.

---

## Phase 3: User Story 1 - Lifelike Custom Cat & Vacuum Visuals with Graceful Fallback (Priority: P1) 🎯 MVP

**Goal**: Render high-detail custom cat artwork/photos or horizontal sprite sheets via `ctx.drawImage(...)` aligned to vacuum position and facing direction, with seamless fallback to existing procedural cat drawings when missing or loading.

**Independent Test**: Launch a round with `assets/images/cat1.png` and `assets/images/cat2.png` present to verify `ctx.drawImage(...)` rendering, orientation, and player accent indicators; remove them and reload to verify instant non-blocking fallback rendering.

### Implementation for User Story 1

- [x] T005 [US1] Add `drawCatSprite(...)` helper in `src/renderer.js` using `ctx.drawImage(...)` with `ctx.translate`, `ctx.rotate`, and horizontal facing flip, supporting both single PNG and horizontal sprite-sheet frame slicing (`ImageAssetEntry.isSpriteSheet`, `ImageAssetEntry.frameWidth`, `ImageAssetEntry.frameHeight` in `data-model.md`)
- [x] T006 [US1] Update `drawVacuums(...)` and `renderCatAvatar(...)` in `src/renderer.js` to render `assets.getCatImage(cat.id)` when `ImageAssetEntry.status === 'ready'` (`data-model.md#ImageAssetEntry.status`), preserving player accent indicators and name labels, and falling back to `drawCatBody(...)` when unavailable

**Checkpoint**: User Story 1 is independently playable and testable (MVP complete).

---

## Phase 4: User Story 2 - Micro-Animations, Liveliness & Event Visual Feedback (Priority: P2)

**Goal**: Add soft vacuum floor shadows, animated spinning side-brushes, scale/tilt wobble, periodic blinking/ear twitches, happy/startled reactions, and dust/sparkle collection particles without modifying `src/physics.js`, `src/entities.js`, or `src/ai.js`.

**Independent Test**: Observe idle/moving vacuums for shadows, spinning brushes, bobbing, and blink/ear twitches; collect a mess for sparkle/dust particles and happy reaction; collide or tip a hazard for wobble and startled reaction.

### Implementation for User Story 2

- [x] T007 [P] [US2] Add soft floor drop shadow beneath each vacuum and animated rotating side-brushes in `drawRobotVacuum25D(...)` in `src/renderer.js`
- [x] T008 [US2] Implement renderer-local `CatVisualState` tracking (`data-model.md#CatVisualState.reaction`, `CatVisualState.reactionTimer`, `CatVisualState.wobbleTimer`, `CatVisualState.wobblePhase`, `CatVisualState.blinkTimer`, `CatVisualState.earTwitchTimer`) in `src/renderer.js` to detect mess pickups, collisions, and hazard shakes from frame deltas
- [x] T009 [US2] Implement renderer-local `VisualParticle` dust/sparkle bursts (`data-model.md#VisualParticle.kind`, `VisualParticle.life`, `VisualParticle.maxLife`, `VisualParticle.color`) and expressive `happy`/`startled` visual reaction overlays in `src/renderer.js`

**Checkpoint**: User Stories 1 and 2 work together smoothly at 60 FPS with zero changes to physics/entities/AI.

---

## Phase 5: User Story 3 - Real Cat Audio & Volume Controls (Priority: P2)

**Goal**: Play recorded real-life audio clips per cat on start, collision, hazard knock-over, and victory, plus optional purr/vacuum hum ambience, respecting mute/volume controls and per-cat cooldowns with clean synth fallback.

**Independent Test**: Place `cat1_meow.mp3`, `cat2_meow.mp3`, and `purr.mp3` in `assets/audio/`, start a round, collide, tip a hazard, finish a round, and toggle mute to verify per-cat clips, cooldowns, and fallback behavior.

### Implementation for User Story 3

- [x] T010 [US3] Upgrade `ArcadeAudio` in `src/audio.js` to lazily decode `AudioAssetEntry.audioBuffer` (`data-model.md#AudioAssetEntry.audioBuffer`) on `unlock()`, add `playMeow(catId, force)` enforcing `ArcadeAudio.lastCatMeowAt` and `ArcadeAudio.meowCooldownMs` (`data-model.md#ArcadeAudio.meowCooldownMs`), and respect `ArcadeAudio.muted` and `ArcadeAudio.masterVolume`
- [x] T011 [US3] Update `playBump(catId)`, `playTipOver(catId)`, and `playPurr(winnerId)` in `src/audio.js` to play real cat audio clips with Web Audio synth fallback, and implement `startAmbience()` / `stopAmbience()` (`data-model.md#ArcadeAudio.ambientSource`, `ArcadeAudio.ambientGain`)
- [x] T012 [US3] Hook `audio.playMeow(...)`, `audio.startAmbience()`, and `audio.stopAmbience()` into round start, pause/resume, and round end in `src/main.js`

**Checkpoint**: All three user stories are independently functional and complete.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Final verification of invariants and end-to-end validation

- [x] T013 Verify `src/physics.js`, `src/entities.js`, and `src/ai.js` have zero changes (`git diff --stat`) and validate all scenarios in `specs/002-cat-visuals-audio/quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately.
- **Foundational (Phase 2)**: Depends on Setup (`T001`, `T002`) — BLOCKS all user stories.
- **User Story 1 (Phase 3)**: Depends on Foundational (`T003`, `T004`).
- **User Story 2 (Phase 4)**: Depends on Foundational (`T003`, `T004`); integrates cleanly with US1 in `src/renderer.js`.
- **User Story 3 (Phase 5)**: Depends on Foundational (`T003`, `T004`); can run in parallel with US1/US2 since it touches `src/audio.js` and `src/main.js`.
- **Polish (Phase 6)**: Depends on Phases 3, 4, and 5.

### Parallel Opportunities

- `T001` and `T002` can run in parallel.
- Once Phase 2 (`T003`, `T004`) completes, **US1/US2** (`src/renderer.js`) and **US3** (`src/audio.js`, `src/main.js`) can be implemented in parallel by different developers.
- Within US2, `T007` (vacuum shadow + spinning brushes) can be implemented independently alongside `T008` (cat reaction/wobble state).

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1 (Setup) and Phase 2 (Foundational `src/assets.js`).
2. Complete Phase 3 (User Story 1: `ctx.drawImage` cat rendering + fallback in `src/renderer.js`).
3. **STOP and VALIDATE**: Test both custom-image and missing-image fallback scenarios.

### Incremental Delivery

1. Setup + Foundational → Non-blocking asset loader ready.
2. Add User Story 1 → Custom cat visuals & fallback working (MVP).
3. Add User Story 2 → Micro-animations, shadows, spinning brushes, wobble, and collection particles.
4. Add User Story 3 → Real cat meows/purr with per-cat cooldowns and mute/volume support.
5. Run Phase 6 (`quickstart.md` validation + invariant check).

---

## Phase 7: Convergence

**Purpose**: Close gaps introduced by clarified visual requirements (semi-realistic transparent-background illustrations for all 4 poses per cat and full-silhouette rendering without circular photo clipping)

- [x] T014 Generate 4 semi-realistic digital illustrations with transparent backgrounds for Пухля (`assets/images/cat1_idle.png`, `assets/images/cat1_move.png`, `assets/images/cat1_happy.png` standing on 2 paws, `assets/images/cat1_startled.png`, and `assets/images/cat1.png`) faithfully modeled after `assets/images/cat1_refs/` per FR-001, FR-005 (contradicts)
- [x] T015 Generate 4 semi-realistic digital illustrations with transparent backgrounds for Тесла (`assets/images/cat2_idle.png`, `assets/images/cat2_move.png`, `assets/images/cat2_happy.png`, `assets/images/cat2_startled.png`, and `assets/images/cat2.png`) faithfully modeled after `assets/images/cat2_refs/` per FR-001, FR-005 (contradicts)
- [x] T016 Update `drawCatSprite(...)` in `src/renderer.js` to render full transparent-background cat silhouettes perched directly on top of the robot vacuums (removing circular photo-frame clipping while preserving facing flip, wobble, breathing, and player accent indicators) per FR-001, US1/AC1 (contradicts)
