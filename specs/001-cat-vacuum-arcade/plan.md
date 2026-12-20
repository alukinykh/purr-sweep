# Implementation Plan: Cat Vacuum Living Room Arcade

**Branch**: `001-cat-vacuum-arcade` | **Date**: 2026-12-20 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-cat-vacuum-arcade/spec.md`

## Summary

Build a lightweight top-down 2D arcade game where two cats ride robot vacuums around a living room to clean up messes within a 60-second round, supporting both **1P vs Bot** and **2P Local** modes. Implemented with zero build step using vanilla HTML5 `<canvas>`, CSS3, and modular ES6+ JavaScript, targeting 60 FPS via `requestAnimationFrame` with clamped delta-time (`dt`) physics, procedural 2D shapes, and lightweight Web Audio API sound effects.

## Technical Context

**Language/Version**: Vanilla HTML5, CSS3, ES6+ JavaScript (native browser modules)  
**Primary Dependencies**: None (zero frameworks, zero bundlers, zero npm packages)  
**Storage**: N/A (in-memory match state only; no backend or persistence)  
**Testing**: Manual browser verification against [quickstart.md](./quickstart.md) scenarios + optional lightweight browser console/unit checks  
**Target Platform**: Modern desktop web browsers (Chrome, Firefox, Safari, Edge) served via `index.html` / static HTTP server  
**Project Type**: Client-side 2D browser game  
**Performance Goals**: Smooth 60 FPS via `requestAnimationFrame` and delta-time (`dt`) movement  
**Constraints**: Zero build step, zero external runtime dependencies, single-screen fixed living room arena  
**Scale/Scope**: 1 living room arena, 2 cat vacuum racers, 2–3 static obstacles, 1+ knockable hazard, 60-second rounds

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- `.specify/memory/constitution.md` is currently an unpopulated template with no project-specific constraints or gates defined.
- **Result**: PASS (no violations; architecture adheres to simplicity, zero-dependency, and modular separation).

## Project Structure

### Documentation (this feature)

```text
specs/001-cat-vacuum-arcade/
├── plan.md              # This file (/speckit-plan command output)
├── research.md          # Phase 0 output (/speckit-plan command)
├── data-model.md        # Phase 1 output (/speckit-plan command)
├── quickstart.md        # Phase 1 output (/speckit-plan command)
├── contracts/           # Phase 1 output (/speckit-plan command)
│   └── ui-and-controls.md
└── tasks.md             # Phase 2 output (/speckit-tasks command - NOT created by /speckit-plan)
```

### Source Code (repository root)

```text
index.html               # Root HTML page with <canvas>, Start Screen, HUD, and End Overlay
styles.css               # Arcade UI styling, responsive canvas centering, overlays
src/
├── config.js            # Arena dimensions, physics constants, cat profiles, obstacle/mess definitions
├── main.js              # Entry point, requestAnimationFrame loop (clamped dt), state machine
├── entities.js          # Entity factories/state resets (CatVacuum, Mess, StaticObstacle, KnockableObject, Particles)
├── physics.js           # Input normalization, acceleration/drift, wall/obstacle/vacuum/knockable/mess collisions
├── ai.js                # Simple bot steering toward nearest mess with basic obstacle avoidance
├── renderer.js          # Procedural 2D canvas rendering (floor, furniture, knockables, messes, cat vacuums, particles)
├── audio.js             # Lightweight Web Audio API synthesized arcade SFX
└── ui.js                # DOM bindings for Start Screen, live HUD, End-of-Round overlay, and button actions
```

**Structure Decision**: Flat modular `src/` layout at the repository root loaded via `<script type="module" src="src/main.js">`. This directly satisfies the zero-build-step requirement while keeping the game loop, entities, physics/collisions, bot AI, rendering, audio, and HUD/screens cleanly separated.

## Complexity Tracking

No constitution violations or extra complexity required.
