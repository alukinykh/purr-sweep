---

description: "Task list for Selectable Room Arenas (Living Room, Kitchen & Bedroom)"
---

# Tasks: Selectable Room Arenas (Living Room, Kitchen & Bedroom)

**Input**: Design documents from `/specs/007-selectable-room-arenas/`  
**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/room-arenas.md`, `quickstart.md`

**Tests**: `node --check` on all modified JS modules + manual verification per `quickstart.md`.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1, US2, US3)

---

## Phase 1: Foundational (Data-Driven Room Config & Entities)

**Purpose**: Establish `ROOM_CONFIGS` and dynamic room-aware state initialization/reset

- [x] T001 Define `ROOM_CONFIGS` (`living`, `kitchen`, `bedroom` per `data-model.md#RoomConfig`) with obstacles, `frictionScale`, `turnDampingScale`, knockables, Bedroom `cables`, tunnel/rug, and `messKinds` in `src/config.js`
- [x] T002 Update `src/entities.js` to initialize/reset `state.roomId`, `state.room`, `state.obstacles`, `state.knockables`, `state.cables` (`ChargingCable` in `data-model.md`), `state.tunnel`, `state.rug`, `cat.tangleTimer`, and room-aware `spawnMess` / `isWalkablePoint` (respecting `state.tunnel` only when present)

**Checkpoint**: Any of the 3 rooms can be initialized and reset cleanly from `ROOM_CONFIGS`.

---

## Phase 2: User Story 1 - Room Selection, Replay & Online Room Sync (Priority: P1) 🎯 MVP

**Goal**: Players can pick Living Room, Kitchen, or Bedroom on the Start Screen, Play Again keeps the selected room, and Online Multiplayer syncs the host's room to the guest.

**Independent Test**: Select each room on Start Screen, start 1P vs Bot, click Play Again, return to menu, and test Create/Join Online across two tabs.

- [x] T003 [P] [US1] Add Start Screen room selector pills (`Living Room`, `Kitchen`, `Bedroom`) in `index.html` and style them in `styles.css`
- [x] T004 [P] [US1] Store and broadcast `arenaId` in `create_room`, `room_created`, `room_ready`, and `/api/room` in `server.js` per `contracts/room-arenas.md`
- [x] T005 [P] [US1] Pass `arenaId` in `createRoom(...)` and `onRoomCreated` / `onRoomReady` callbacks in `src/network.js`
- [x] T006 [US1] Wire room selector state, `selectedRoomId` persistence across Play Again, and guest room preview in `src/ui.js` and `src/main.js` (including `roomId`, `tangleTimer`, `cables`, and `tangle` event in `buildSnapshot()`/`applySnapshot()`)

**Checkpoint**: Room selection, replay, and online room synchronization work end-to-end.

---

## Phase 3: User Story 2 - Living Room (Classic) & Kitchen (Slippery Tiles) (Priority: P1)

**Goal**: Living Room stays identical; Kitchen renders tiled floor & kitchen obstacles/milk messes with lower surface friction for noticeably longer drift/slide.

**Independent Test**: Compare Living Room handling vs Kitchen slippery tile drift, kitchen island/counter obstacles, water bowl spills, and milk messes/puddles.

- [x] T007 [US2] Update `src/physics.js` to apply `state.room.frictionScale` and `state.room.turnDampingScale` in `updateVacuumMotion`, check `state.tunnel` dynamically, and support `'milk'` puddles/messes on kitchen water bowl / milk spills
- [x] T008 [US2] Update `src/renderer.js` to cache `staticBgCanvas` per `state.roomId`, render Kitchen checkered tiles, kitchen island/counter/fridge obstacles, and `'milk'` messes/puddles alongside classic Living Room visuals

**Checkpoint**: Living Room and Kitchen are visually distinct and play with distinct surface physics.

---

## Phase 4: User Story 3 - Bedroom (Cozy Clutter, Socks & Charging Cables) (Priority: P2)

**Goal**: Bedroom features bed & nightstand/dresser obstacles, sock messes, 1-second charging cable tangle hazard with cooldown & visual/audio indicator, and AI obstacle/cable avoidance.

**Independent Test**: Play Bedroom, clean socks, drive over a charging cable for 1s tangle + cooldown, and verify AI bot navigates around bed/dresser and avoids active cables.

- [x] T009 [P] [US3] Add `playTangle()` SFX in `src/audio.js`
- [x] T010 [US3] Implement Bedroom charging cable tangle (`cat.tangleTimer = 1.0`, `0.42x` speed/accel, `cable.cooldown = 4.5`s, `'TANGLED!'` particles/event) in `src/physics.js`
- [x] T011 [US3] Update `src/ai.js` to steer around active (off-cooldown) `state.cables` and puddles when not tangled while navigating each room's `state.obstacles`
- [x] T012 [US3] Render Bedroom floor planks/runner, bed & nightstand/dresser obstacles, `'sock'` messes, floor charging cables (active vs cooldown), and cat tangle indicator in `src/renderer.js`

**Checkpoint**: All 3 rooms are complete and playable in 1P vs Bot and Online Multiplayer.

---

## Phase 5: Verification

- [x] T013 Run `node --check` on `server.js`, `src/config.js`, `src/entities.js`, `src/physics.js`, `src/ai.js`, `src/audio.js`, `src/renderer.js`, `src/ui.js`, `src/network.js`, and `src/main.js`, and validate `specs/007-selectable-room-arenas/quickstart.md`
