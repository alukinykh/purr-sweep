# Data Model: Interactive Arena Events

**Feature**: `005-interactive-arena-events` | **Date**: 2026-12-20

## 1. `LaserState` (`state.laser` in `src/entities.js`)

- `active`: boolean (`false` initially)
- `x`, `y`: number (current arena position)
- `vx`, `vy`: number (current darting velocity)
- `targetX`, `targetY`: number (current walkable waypoint)
- `retargetTimer`: number (seconds until next waypoint)
- `activeTimer`: number (counts down from `7.0`s while active)
- `spawnTimer`: number (counts up toward `15.0`s while inactive)

## 2. `BoxState` (`state.box` in `src/entities.js`)

- `active`: boolean (`false` initially)
- `x`, `y`: number (spawned open floor position near arena center)
- `radius`: number (`20`)
- `lifeTimer`: number (counts down from `10.0`s while active)
- `spawnTimer`: number (counts up toward `20.0`s while inactive)

## 3. `CatVacuum` Extension (`src/entities.js`)

- `boxBuffTimer`: number (`0` normally, `4.0`s when Cardboard Box is claimed; synced in online snapshots)

## 4. `ToyBallState` (`state.ball` in `src/entities.js`)

- `x`, `y`: number
- `vx`, `vy`: number
- `radius`: number (`13`)
- `spinAngle`: number (visual roll rotation)
- `lastKickerId`: `'p1' | 'p2' | null`
- `hitCooldown`: number (seconds remaining before next vacuum bump impulse)
