# Implementation Plan: Lifelike Cat Visuals & Real Cat Audio

**Branch**: `002-cat-visuals-audio` | **Date**: 2026-12-20 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/002-cat-visuals-audio/spec.md`

## Summary

Upgrade the game's visuals in `src/renderer.js` and audio in `src/audio.js` to render detailed custom cat images/sprite sheets (`assets/images/cat1.png`, `assets/images/cat2.png`) via `ctx.drawImage(...)` and play real recorded cat audio (`assets/audio/cat1_meow.mp3`, `assets/audio/cat2_meow.mp3`, `assets/audio/purr.mp3`) with per-cat cooldowns, while keeping all gameplay logic in `src/physics.js`, `src/entities.js`, and `src/ai.js` completely untouched. A non-blocking asset preloader (`src/assets.js`) ensures missing or slow-loading assets fall back cleanly to the existing procedural 2D canvas cat drawings and Web Audio synthesized sounds.

## Technical Context

**Language/Version**: Vanilla HTML5, CSS3, ES6+ JavaScript (native browser modules), Node.js built-in `http` static/WebSocket server (`server.js`)  
**Primary Dependencies**: None (zero frameworks, zero bundlers, zero npm packages)  
**Storage**: Static asset files under `assets/images/` and `assets/audio/` (optional at runtime; in-memory match state only)  
**Testing**: Manual browser verification against [quickstart.md](./quickstart.md) scenarios (with and without custom assets)  
**Target Platform**: Modern desktop & mobile web browsers (Chrome, Firefox, Safari, Edge) served via `server.js`  
**Project Type**: Client-side 2D browser game with lightweight Node.js static + WebSocket server  
**Performance Goals**: Smooth 60 FPS via `requestAnimationFrame` with zero frame drops from particle/sprite rendering or audio decoding  
**Constraints**: Zero changes to `src/physics.js`, `src/entities.js`, or `src/ai.js`; non-blocking asset preloading; graceful fallback when assets are missing; zero build step  
**Scale/Scope**: 2 playable cats (`p1` / `p2`), 2 optional image/sprite-sheet assets, 3 optional audio clips, 1 renderer module, 1 audio module

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- `.specify/memory/constitution.md` is an unpopulated template with no project-specific gates defined.
- **Pre-Design Result**: PASS (zero-dependency, modular ES6 architecture preserved; gameplay modules isolated).
- **Post-Design Result**: PASS (`src/assets.js`, `src/renderer.js`, `src/audio.js`, `src/main.js`, and `server.js` MIME types cleanly satisfy all requirements without touching `src/physics.js`, `src/entities.js`, or `src/ai.js`).

## Project Structure

### Documentation (this feature)

```text
specs/002-cat-visuals-audio/
├── plan.md              # This file (/speckit-plan command output)
├── research.md          # Phase 0 output (/speckit-plan command)
├── data-model.md        # Phase 1 output (/speckit-plan command)
├── quickstart.md        # Phase 1 output (/speckit-plan command)
├── contracts/           # Phase 1 output (/speckit-plan command)
│   └── assets-and-audio.md
└── tasks.md             # Phase 2 output (/speckit-tasks command - NOT created by /speckit-plan)
```

### Source Code (repository root)

```text
assets/
├── images/              # Optional custom cat1.png, cat2.png (single PNG or horizontal sprite sheet)
└── audio/               # Optional custom cat1_meow.mp3, cat2_meow.mp3, purr.mp3
server.js                # Add .mp3/.wav/.ogg/.webp MIME types for static asset serving
src/
├── assets.js            # NEW: Non-blocking image & audio preloader with ready/failed status tracking
├── renderer.js          # MODIFIED: ctx.drawImage cat rendering + sprite-sheet frames, shadows, spinning brushes, wobble, particles, fallback
├── audio.js             # MODIFIED: Real audio buffer playback, per-cat cooldowns, optional ambience, synth fallback
├── main.js              # MODIFIED: Trigger assets.preloadAll(), pass round-start/victory cat IDs & pause/end ambience hooks
├── physics.js           # UNCHANGED
├── entities.js          # UNCHANGED
├── ai.js                # UNCHANGED
├── config.js            # UNCHANGED
├── network.js           # UNCHANGED
└── ui.js                # UNCHANGED
```

**Structure Decision**: Keep the flat ES6 module layout under `src/` and add `src/assets.js` plus optional `assets/images/` and `assets/audio/` directories. This preserves the zero-build-step architecture and keeps all gameplay logic (`physics.js`, `entities.js`, `ai.js`) untouched.

## Complexity Tracking

No constitution violations.
