---

description: "Task list for Rendering & Runtime Performance Optimization"
---

# Tasks: Rendering & Runtime Performance Optimization

**Input**: Design documents from `/specs/006-render-performance-optimization/`  
**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `quickstart.md`

**Tests**: `node --check` on all modified modules + visual verification per `quickstart.md`.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1, US2)

---

## Phase 1: User Story 1 - Smooth 60 FPS Arena Rendering via Static Background Caching (Priority: P1) 🎯 MVP

**Goal**: Eliminate per-frame static geometry draws, per-frame gradient allocations, and canvas alpha compositing while keeping visual appearance identical.

**Independent Test**: Verify static floor, sunlight/lamp gradients, tunnel base, and static obstacles render from `staticBgCanvas` (`960x600`), vacuum drop shadows reuse `vacuumShadowCanvas`, and main `<canvas>` uses `{ alpha: false }`.

- [x] T001 [P] [US1] Initialize main `<canvas>` 2D context with `{ alpha: false }` in `src/main.js`
- [x] T002 [US1] Pre-render `drawFloorAndWalls`, `drawCatTunnelBase`, and `drawStaticObstacles` (including sunlight and lamp glow gradients) onto `staticBgCanvas` (`960x600` in `data-model.md#staticBgCanvas`) and blit via `ctx.drawImage(staticBgCanvas, 0, 0)` in `renderGame()` in `src/renderer.js`
- [x] T003 [US1] Pre-render vacuum drop shadow onto `vacuumShadowCanvas` (`data-model.md#vacuumShadowCanvas`) and laser radial glow onto `laserGlowCanvas` (`data-model.md#laserGlowCanvas`), replacing per-frame `createRadialGradient` calls in `src/renderer.js`

---

## Phase 2: User Story 2 - Particle Capping, Zero-Allocation Cleanup & Pre-Scaled Cat Sprites (Priority: P2)

**Goal**: Cap active particles (`<= 100` total) with in-place cleanup and pre-scale oversized loaded cat sprites once onto offscreen canvases.

**Independent Test**: Trigger rapid collisions/events to confirm particle counts remain capped and cat PNGs/sprite sheets are downscaled once on load (`<= 256px` per frame).

- [x] T004 [P] [US2] Enforce hard particle cap (`60` in `state.particles`, `data-model.md#state.particles`) with oldest-eviction on spawn in `src/entities.js`
- [x] T005 [P] [US2] Enforce hard particle cap (`40` in `visualParticles`, `data-model.md#visualParticles`) with zero-allocation in-place removal in `src/renderer.js`
- [x] T006 [P] [US2] Downscale oversized loaded cat PNGs/sprite sheets once onto an offscreen canvas (`<= 256px` per frame, `data-model.md#ImageAssetEntry.image`) in `src/assets.js`

---

## Phase 3: Verification

- [x] T007 Run `node --check` on `src/main.js`, `src/renderer.js`, `src/entities.js`, and `src/assets.js`, verify zero per-frame `createLinearGradient`/`createRadialGradient` calls in `drawRobotVacuum25D`/`drawLaserEvent`/`renderGame`, and validate `specs/006-render-performance-optimization/quickstart.md`
