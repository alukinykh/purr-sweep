---

description: "Task list for Smooth Cat Pose Transitions"
---

# Tasks: Smooth Cat Pose Transitions

**Input**: Design documents from `/specs/003-smooth-cat-pose-transitions/`  
**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `quickstart.md`

**Tests**: Manual browser validation per `quickstart.md` + `node --check src/renderer.js` (no automated test suite requested in spec).

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2)
- Include exact file paths in descriptions

---

## Phase 1: Foundational (Per-Cat Transition State)

**Purpose**: Extend renderer-local `CatVisualState` so both pose cross-fading (US1) and turn/elastic cushioning (US2) share one clean per-cat animation state

- [x] T001 Extend `getCatVisualState(...)` and `updateCatVisualStates(...)` in `src/renderer.js` with `CatVisualState.currentPose`, `CatVisualState.prevPose`, `CatVisualState.poseBlend`, `CatVisualState.poseBlendDuration`, `CatVisualState.poseHoldTimer`, `CatVisualState.transitionBounce`, `CatVisualState.targetFacing`, `CatVisualState.smoothFacing`, and `CatVisualState.lastScreen` per `data-model.md`, including clean reset when `state.screen` restarts

**Checkpoint**: Per-cat pose transition and facing state updates smoothly every frame.

---

## Phase 2: User Story 1 - Smooth Pose Blending & Anti-Flicker Stability (Priority: P1) 🎯 MVP

**Goal**: Smoothly cross-fade between outgoing and incoming cat poses (`idle`, `move`, `happy`, `startled`) with speed hysteresis and minimum pose hold so poses never snap or flicker.

**Independent Test**: Accelerate/decelerate across the idle/move speed boundary, trigger `happy` and `startled` reactions, and confirm smooth ~0.12–0.16s blending with zero flickering.

### Implementation for User Story 1

- [x] T002 [US1] Implement speed hysteresis (`speed > 48` to enter `move`, `speed < 22` to exit to `idle`), `CatVisualState.poseHoldTimer` (`data-model.md#CatVisualState.poseHoldTimer`), and clean urgent-reaction interruption (`happy`/`startled`) in `updateCatVisualStates(...)` in `src/renderer.js`
- [x] T003 [US1] Update `drawCatSprite(...)` and `drawVacuums(...)` in `src/renderer.js` to cross-fade `CatVisualState.prevPose` and `CatVisualState.currentPose` using smoothstep easing over `CatVisualState.poseBlend` (`data-model.md#CatVisualState.poseBlend`), falling back cleanly when only one pose or procedural fallback is available

**Checkpoint**: User Story 1 is independently functional (MVP complete).

---

## Phase 3: User Story 2 - Smooth Directional Turns & Elastic Motion Cushioning (Priority: P2)

**Goal**: Ease horizontal facing turns smoothly with a vertical dead-zone and add subtle elastic squash-and-stretch cushioning on every pose switch.

**Independent Test**: Steer in tight left-right reversals and straight up/down paths to confirm smooth turns without vertical jitter and subtle elastic cushion on pose changes.

### Implementation for User Story 2

- [x] T004 [US2] Implement smooth horizontal turn easing (`CatVisualState.targetFacing` with `|cos(angle)| > 0.25` dead-zone and exponentially eased `CatVisualState.smoothFacing` in `data-model.md`) in `updateCatVisualStates(...)` and `drawVacuums(...)` in `src/renderer.js`
- [x] T005 [US2] Apply damped elastic squash-and-stretch cushioning from `CatVisualState.transitionBounce` (`data-model.md#CatVisualState.transitionBounce`) in `drawCatSprite(...)` in `src/renderer.js` while keeping cats anchored bottom-center atop the robot vacuum

**Checkpoint**: Both User Stories 1 and 2 work seamlessly together at 60 FPS.

---

## Phase 4: Polish & Verification

**Purpose**: Confirm zero gameplay changes and validate syntax/runtime behavior

- [x] T006 Run `node --check src/renderer.js`, verify `git diff --stat -- src/` confirms zero changes to `src/physics.js`, `src/entities.js`, and `src/ai.js`, and validate scenarios in `specs/003-smooth-cat-pose-transitions/quickstart.md`

---

## Dependencies & Execution Order

- **Phase 1 (`T001`)**: Prerequisite for all subsequent tasks.
- **Phase 2 (`T002` → `T003`)**: Depends on `T001` (MVP).
- **Phase 3 (`T004` → `T005`)**: Depends on `T001` and integrates with `T003` in `src/renderer.js`.
- **Phase 4 (`T006`)**: Depends on `T001`–`T005`.
- Because all implementation tasks edit `src/renderer.js`, execute sequentially (`T001` → `T006`).

---

## Phase 5: Convergence

**Purpose**: Close gaps introduced by the 2026-12-20 animation & pose clarifications (Пухля's 2-paw pose reserved for victory, seated happy pose for in-round pickups, gentler cross-fade/hysteresis/turn easing, and acceleration-reactive lean & banking)

- [x] T007 Preserve Пухля's upright 2-paw pose as `assets/images/cat1_win.png`, generate a silhouette-compatible seated happy illustration with transparent background for `assets/images/cat1_happy.png`, add `'win'` to `IMAGE_STATES` in `src/assets.js`, and update `renderCatAvatar(...)` and `updateCatVisualStates(...)` in `src/renderer.js` so Пухля's 2-paw stand plays only on victory celebration and never snaps during active rounds per FR-006, US1/AC3 (contradicts)
- [x] T008 Tune pose cross-fade durations (`0.26s` for `idle`<->`move`, `0.16s` for reactions), widen speed hysteresis (`speed > 55` / `speed < 20`, `poseHoldTimer = 0.20s`), and soften horizontal turn easing (`1 - Math.exp(-9.5 * dt)`) in `src/renderer.js` per FR-001, FR-002, FR-003, SC-001 (partial)
- [x] T009 Add smoothed acceleration/braking lean, turn banking, and joyful mess-pickup bounce in `updateCatVisualStates(...)` and `drawCatSprite(...)` in `src/renderer.js` while preserving all gameplay invariants per FR-004, FR-007, US2/AC2 (missing)

---

## Phase 6: Start Screen Cat Showcase

**Purpose**: Ensure the Start Screen immediately displays and gently animates the new semi-realistic illustrations of Пухля and Тесла once loaded (instead of freezing on the initial pre-load fallback frame)

- [x] T010 Add a lightweight Start Screen `requestAnimationFrame` preview loop in `src/ui.js` that renders `#avatar-p1` and `#avatar-p2` while the Start Screen is visible (and cancels cleanly when gameplay starts), so custom cat illustrations appear immediately upon load and respond to selected cat state
- [x] T011 Update `renderCatAvatar(...)` in `src/renderer.js` to frame the full illustrated silhouettes of Пухля and Тесла cleanly inside the Start Screen preview canvases (without top clipping, with gentle breathing/bobbing and spinning vacuum brushes, highlighting the selected cat's happy/signature pose)
- [x] T012 Enlarge and polish the Start Screen cat preview canvases (`#avatar-p1`, `#avatar-p2`) in `index.html` and `styles.css` so both illustrated cats read crisply on desktop and mobile, then verify `node --check src/ui.js && node --check src/renderer.js`
