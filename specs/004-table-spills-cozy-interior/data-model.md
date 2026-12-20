# Data Model: Interactive Tabletop Spills & Cozy Living Room Details

**Feature**: `004-table-spills-cozy-interior` | **Date**: 2026-12-20

## 1. `TabletopItem` (`state.tableItems` in `src/entities.js`, config in `src/config.js`)

Represents an interactive prop resting on the coffee table:

- `id`: string (`'table-coffee' | 'table-leaves' | 'table-notes'`)
- `kind`: `'coffee' | 'leaves' | 'notes'`
- `offsetX`, `offsetY`: number (position relative to coffee table top-left)
- `fallen`: boolean (`false` when upright on table, `true` during cooldown)
- `cooldown`: number (seconds remaining until reset, default `9.0`s)
- `fallTimer`: number (`0..0.45`s brief visual tumble/arc animation toward the floor)
- `fallTargetX`, `fallTargetY`: number (landing floor coordinates for the tumble visual)

## 2. `Puddle` Extension (`state.puddles` in `src/physics.js`, `src/main.js`, `src/renderer.js`)

- `kind`: `'water' | 'coffee'` (optional, defaults to `'water'` for backward compatibility)
- Existing fields unchanged: `x`, `y`, `radius`, `life`, `maxLife`

## 3. `Mess` Extension (`state.messes` in `src/entities.js`, `src/renderer.js`)

- `kind`: adds `'leaf'` and `'paper'` alongside existing `'fur' | 'kibble' | 'paw' | 'rare' | 'golden_fish'`
- `points`: `1` for `'leaf'` and `'paper'`

## 4. Network Snapshot Extension (`src/main.js`)

- `puddles[]`: includes `kind` (`'water' | 'coffee'`)
- `tableItems[]`: `{ id, fallen, cooldown, fallTimer, fallTargetX, fallTargetY }` synced from host to guest
