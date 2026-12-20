# Implementation Plan: Interactive Tabletop Spills & Cozy Living Room Details

**Branch**: `004-table-spills-cozy-interior` | **Date**: 2026-12-20 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/004-table-spills-cozy-interior/spec.md`

## Summary

Make the center coffee table reactive by placing 3 knockable tabletop props (`coffee` mug, `leaves` potted plant, and `notes` paper stack) on it that tumble onto adjacent walkable floor on high-speed bumps—spawning slippery coffee puddles (`kind: 'coffee'`) or cleanable `leaf`/`paper` messes (`+1` pt each) with cooldowns and 2P Online sync—and enrich the living room interior with cozy, non-blocking home details in `src/renderer.js`.

## Technical Context

**Language/Version**: Vanilla HTML5, CSS3, ES6+ JavaScript  
**Primary Dependencies**: None (zero frameworks, zero bundlers)  
**Storage**: In-memory match state synced over existing WebSocket snapshots  
**Testing**: Manual browser verification against [quickstart.md](./quickstart.md) + `node --check` syntax verification  
**Target Platform**: Modern desktop & mobile web browsers  
**Project Type**: Client-side 2D browser game  
**Performance Goals**: Smooth 60 FPS with zero extra allocations in hot render loops  
**Constraints**: Preserve existing solid obstacle footprints, cat physics/hitboxes, scoring values, and 60-second round timer; synchronize new tabletop/puddle state cleanly in 2P Online  
**Scale/Scope**: 3 tabletop items on the coffee table, 2 new mess visual types (`leaf`, `paper`), 1 new puddle visual type (`coffee`), cozy interior details in `src/renderer.js`

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- `.specify/memory/constitution.md` is an unpopulated template with no project-specific gates defined.
- **Pre-Design & Post-Design Result**: PASS.

## Project Structure

### Documentation (this feature)

```text
specs/004-table-spills-cozy-interior/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
└── tasks.md             # Phase 2 output (/speckit-tasks)
```

### Source Code (repository root)

```text
src/
├── config.js            # MODIFIED: Add TABLETOP_ITEMS definitions
├── entities.js          # MODIFIED: Initialize/reset state.tableItems and support forced mess kinds ('leaf', 'paper')
├── physics.js           # MODIFIED: Detect high-speed coffee-table bumps, trigger tabletop falls, coffee puddles, leaf/paper messes, cooldowns
├── main.js              # MODIFIED: Sync puddle.kind and state.tableItems in 2P Online snapshots
└── renderer.js          # MODIFIED: Draw tabletop props + tumble animation, coffee puddles, leaf/paper messes, and richer cozy living room details
```

**Structure Decision**: Extend the existing flat ES6 modules cleanly without introducing new files or altering `ai.js`, `audio.js`, `network.js`, or `ui.js`.

## Complexity Tracking

No constitution violations.
