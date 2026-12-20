# Implementation Plan: Smooth Cat Pose Transitions

**Branch**: `003-smooth-cat-pose-transitions` | **Date**: 2026-12-20 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/003-smooth-cat-pose-transitions/spec.md`

## Summary

Upgrade cat pose rendering in `src/renderer.js` so switching between `idle`, `move`, `happy`, and `startled` poses during movement uses smoothstep cross-fade blending (`0.12–0.16s`), speed hysteresis + hold-timer anti-flicker, smooth horizontal turn easing with a vertical dead-zone, and subtle damped elastic squash-and-stretch cushioning—with zero changes to gameplay logic, physics, entities, AI, audio, or networking.

## Technical Context

**Language/Version**: Vanilla ES6+ JavaScript (HTML5 2D Canvas)  
**Primary Dependencies**: None (zero frameworks, zero bundlers)  
**Storage**: N/A (renderer-local per-cat transient animation state)  
**Testing**: Manual browser verification against [quickstart.md](./quickstart.md) + `node --check src/renderer.js` + `git diff --stat` invariant check  
**Target Platform**: Modern desktop & mobile web browsers  
**Project Type**: Client-side 2D browser game  
**Performance Goals**: Maintain 60 FPS with zero extra allocations per frame  
**Constraints**: Modify ONLY `src/renderer.js`; zero changes to `src/physics.js`, `src/entities.js`, `src/ai.js`, `src/audio.js`, `src/main.js`, or `src/network.js`  
**Scale/Scope**: 2 playable cats (`p1`, `p2`), 4 poses each (`idle`, `move`, `happy`, `startled`)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- `.specify/memory/constitution.md` is an unpopulated template with no project-specific gates defined.
- **Pre-Design & Post-Design Result**: PASS (self-contained visual enhancement inside `src/renderer.js`).

## Project Structure

### Documentation (this feature)

```text
specs/003-smooth-cat-pose-transitions/
├── plan.md              # This file (/speckit-plan command output)
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
└── tasks.md             # Phase 2 output (/speckit-tasks command)
```

### Source Code (repository root)

```text
src/
└── renderer.js          # MODIFIED: Pose hysteresis, smoothstep cross-fade blending, turn easing, elastic cushion
```

**Structure Decision**: Keep all animation state and rendering inside `src/renderer.js` alongside the existing `catVisualStates` map so gameplay modules remain 100% isolated.

## Complexity Tracking

No constitution violations.
