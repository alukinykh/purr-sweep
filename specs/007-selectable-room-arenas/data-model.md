# Data Model: Selectable Room Arenas

**Feature**: `007-selectable-room-arenas` | **Date**: 2026-12-20

## 1. `RoomConfig` (`ROOM_CONFIGS[id]` in `src/config.js`)

- `id`: `'living' | 'kitchen' | 'bedroom'`
- `label`: string (`'Living Room' | 'Kitchen' | 'Bedroom'`)
- `floorTheme`: `'oak' | 'tiles' | 'bedroom'`
- `frictionScale`: number (`1.0` living, `0.42` kitchen, `1.05` bedroom)
- `turnDampingScale`: number (`1.0` living, `0.48` kitchen, `1.05` bedroom)
- `obstacles`: `StaticObstacle[]`
- `knockables`: `KnockableObject[]`
- `cables`: `ChargingCable[]` (non-empty for `'bedroom'`)
- `tunnel`: `CatTunnel | null`
- `rug`: `RugArea | null`
- `toys`: `FloorToy[]`
- `messKinds`: `string[]` (`['fur', 'kibble', 'pawprint']` / `['milk', 'kibble', 'pawprint']` / `['sock', 'fur', 'pawprint']`)

## 2. `ChargingCable` (`state.cables` in `src/entities.js`)

- `id`: string
- `x1`, `y1`, `x2`, `y2`: number (segment endpoints on floor)
- `x`, `y`, `radius`: number (center & trigger radius)
- `cooldown`: number (seconds remaining before cable can tangle again, default `4.5`s)

## 3. `CatVacuum` & `GameState` Extensions (`src/entities.js`)

- `state.roomId`: `'living' | 'kitchen' | 'bedroom'` (default `'living'`)
- `state.cables`: `ChargingCable[]`
- `cat.tangleTimer`: number (`0` normally, `1.0`s when tangled on a Bedroom charging cable)
