# Phase 0 Research: Selectable Room Arenas

**Feature**: `007-selectable-room-arenas` | **Date**: 2026-12-20

## 1. Data-Driven Room Configuration (`src/config.js`)

- **Decision**: Define `ROOM_CONFIGS` in `src/config.js` keyed by `'living' | 'kitchen' | 'bedroom'`, storing `id`, `label`, `floorStyle`, `frictionScale`, `turnDampingScale`, `accelScale`, `obstacles`, `knockables`, `cables`, `toys`, `tunnel` (nullable), `rug` (nullable), and `messKinds`. Keep `STATIC_OBSTACLES`, `KNOCKABLE_OBJECTS`, and `RUG_AREA` exported as aliases of `ROOM_CONFIGS.living` for backward compatibility.
- **Rationale**: Single source of truth for all 3 rooms; `entities.js`, `physics.js`, `ai.js`, and `renderer.js` read from `state.room` / `ROOM_CONFIGS[state.roomId]` without hardcoded per-room branches.

## 2. Room-Specific Mechanics (`src/physics.js`, `src/ai.js`)

- **Decision**:
  - **Living Room (`living`)**: Identical obstacles, tunnel, rug, knockables, friction (`1.0`), and messes (`fur`, `kibble`, `pawprint`).
  - **Kitchen (`kitchen`)**: Lower surface friction (`frictionScale: 0.42`, `turnDampingScale: 0.48`) for slippery tile drift; kitchen island + edge counters/fridge; multiple knockable water bowls; `'milk'` messes and `'milk'`/`'water'` puddles.
  - **Bedroom (`bedroom`)**: Large bed + nightstand + dresser with wide walkable lanes; `'sock'` messes; floor charging cables (`state.cables`) that trigger `cat.tangleTimer = 1.0` (`0.42x` speed/accel) + `cable.cooldown = 4.5`s + `"TANGLED!"` feedback/SFX.
  - **AI (`src/ai.js`)**: Already uses `state.obstacles` dynamically for obstacle skirting! Add a soft hazard-avoidance steering repulsion away from active (off-cooldown) `state.cables` and puddles when not tangled.
- **Rationale**: Keeps physics unified while giving each room unmistakable tactile personality.

## 3. Offscreen Background Caching Per Room (`src/renderer.js`)

- **Decision**: Key `staticBgCanvas` cache in `src/renderer.js` by `state.roomId` (and `obstacles` reference) so switching rooms rebuilds the offscreen cache once per room change (or caches per room ID in a `Map`), drawing themed floors (oak planks / checkered kitchen tiles / soft bedroom planks & woven runner), room-specific furniture, and lighting.
- **Rationale**: Preserves the 60 FPS offscreen cache optimization from `006-render-performance-optimization` across all 3 rooms.

## 4. UI & Online Room Sync (`index.html`, `styles.css`, `src/ui.js`, `server.js`, `src/network.js`, `src/main.js`)

- **Decision**: Add a 3-pill Arena Selector (`Living Room`, `Kitchen`, `Bedroom`) on the Start Screen in `index.html`/`styles.css`/`src/ui.js`. Pass `selectedArenaId` to `onStartBot` and `onCreateOnline`. Store `arenaId` on the server room in `server.js`, broadcast it in `room_created`, `room_ready`, and `/api/room`, and include `roomId` + `cables` in `buildSnapshot()`/`applySnapshot()` in `src/main.js`.
- **Rationale**: Minimal, intuitive UI addition that keeps Play Again in the same room and synchronizes host/guest arenas automatically.
