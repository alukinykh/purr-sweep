# Implementation Plan: Selectable Room Arenas (Living Room, Kitchen & Bedroom)

**Branch**: `007-selectable-room-arenas` | **Date**: 2026-12-20 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/007-selectable-room-arenas/spec.md`

## Summary

Implement 3 selectable room arenas (**Living Room**, **Kitchen**, **Bedroom**) driven by a unified `ROOM_CONFIGS` structure in `src/config.js`. Each room configures its own floor theme, friction/drift multipliers, static obstacles, knockables, floor charging cables (Bedroom), and themed messes (`milk`, `sock`). Update `src/entities.js`, `src/physics.js`, `src/ai.js`, `src/renderer.js` (per-room offscreen background cache), `src/audio.js`, `src/ui.js`, `index.html`, `styles.css`, `server.js`, `src/network.js`, and `src/main.js`.

## Technical Context

**Language/Version**: Vanilla HTML5, CSS3, ES6+ JavaScript, Node.js `http`/WebSocket server  
**Primary Dependencies**: None  
**Storage**: In-memory match and room state  
**Testing**: `node --check` on all modified modules + browser verification per [quickstart.md](./quickstart.md)  
**Target Platform**: Modern desktop & mobile web browsers  
**Project Type**: Client-side 2D browser game + Node.js multiplayer relay  
**Performance Goals**: 60 FPS with per-room offscreen static background caching  
**Constraints**: Preserve 60s round rules, scoring, cat profiles, controls, and obstacle-safe spawning across all 3 rooms

## Constitution Check

- `.specify/memory/constitution.md` is an unpopulated template.
- **Pre-Design & Post-Design Result**: PASS.

## Project Structure

```text
index.html               # MODIFIED: Add Start Screen room selector (Living Room, Kitchen, Bedroom)
styles.css               # MODIFIED: Style room selector pills cleanly on desktop & mobile
server.js                # MODIFIED: Store & broadcast host arenaId in create_room / room_created / room_ready / /api/room
src/
├── config.js            # MODIFIED: Add ROOM_CONFIGS for living, kitchen, bedroom
├── entities.js          # MODIFIED: Initialize/reset state.roomId, obstacles, knockables, cables, tunnel, rug, cat.tangleTimer
├── physics.js           # MODIFIED: Room-driven friction/drift, tunnel check, Bedroom cable tangle + cooldown
├── ai.js                # MODIFIED: Hazard avoidance for active Bedroom charging cables
├── audio.js             # MODIFIED: Add playTangle() SFX
├── renderer.js          # MODIFIED: Per-room offscreen bg cache, kitchen tiles/islands/milk, bedroom bed/socks/cables, tangle aura
├── ui.js                # MODIFIED: Room selector state, guest room sync preview, Play Again preservation
├── network.js           # MODIFIED: Pass arenaId on createRoom and room callbacks
└── main.js              # MODIFIED: Wire selectedRoomId into 1P, Online, Play Again, and state_sync snapshots
```

## Complexity Tracking

No constitution violations.
