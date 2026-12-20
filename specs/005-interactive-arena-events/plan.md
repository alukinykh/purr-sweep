# Implementation Plan: Interactive Arena Events (Laser Pointer, Cardboard Box & Toy Ball)

**Branch**: `005-interactive-arena-events` | **Date**: 2026-12-20 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/005-interactive-arena-events/spec.md`

## Summary

Implement three playful interactive arena events—**Laser Pointer** (15s spawn, 7s darting, +3 pts, AI high-priority target), **Cardboard Box** (20s central spawn, 10s lifetime, 4s speed + knockback/puddle shield aura), and **Toy Ball** (persistent rolling/bouncing physics ball with directional kicks and off-course bumps)—within the existing vanilla HTML5 `<canvas>` / ES6+ modular architecture (`src/config.js`, `src/entities.js`, `src/physics.js`, `src/ai.js`, `src/renderer.js`, `src/audio.js`, and `src/main.js` state sync), preserving 60 FPS delta-time updates and all core round rules.

## Technical Context

**Language/Version**: Vanilla HTML5, CSS3, ES6+ JavaScript  
**Primary Dependencies**: None (zero frameworks, zero bundlers)  
**Storage**: In-memory match state synced over existing WebSocket `state_sync` messages  
**Testing**: Manual browser verification against [quickstart.md](./quickstart.md) + `node --check` on all modified modules  
**Target Platform**: Modern desktop & mobile web browsers  
**Project Type**: Client-side 2D browser game  
**Performance Goals**: 60 FPS via `requestAnimationFrame` with clamped `dt`  
**Constraints**: All timing, physics constants, and spawn intervals configurable in `src/config.js`; zero spawns/trapping inside obstacles, walls, or cat tunnel; no new menus or event-toggle screens  
**Scale/Scope**: 3 new arena events, 6 modified `src/` modules (`config.js`, `entities.js`, `physics.js`, `ai.js`, `renderer.js`, `audio.js`, `main.js`)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- `.specify/memory/constitution.md` is an unpopulated template with no project-specific gates defined.
- **Pre-Design & Post-Design Result**: PASS.

## Project Structure

### Documentation (this feature)

```text
specs/005-interactive-arena-events/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/
│   └── arena-events.md
└── tasks.md             # Phase 2 output (/speckit-tasks)
```

### Source Code (repository root)

```text
src/
├── config.js            # MODIFIED: Add LASER_EVENT, BOX_EVENT, TOY_BALL constants
├── entities.js          # MODIFIED: Add state.laser, state.box, state.ball, cat.boxBuffTimer & clean resets
├── physics.js           # MODIFIED: Step laser darting/catch, box spawn/claim/buff, ball momentum/bounces/kicks
├── ai.js                # MODIFIED: Prioritize active laser dot in 1P vs Bot target selection
├── renderer.js          # MODIFIED: Draw laser dot + trail, cardboard box, toy ball, and cat shield aura
├── audio.js             # MODIFIED: Add playLaserCatch(), playBoxClaim(), playBallKick() SFX
└── main.js              # MODIFIED: Sync laser, box, ball, boxBuffTimer, and event SFX/particles in 2P Online
```

**Structure Decision**: Extend the existing modular `src/` files directly; `server.js` and `src/network.js` already relay `state_sync` payloads verbatim and require no protocol changes.

## Complexity Tracking

No constitution violations.
