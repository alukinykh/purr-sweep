# Data Model: Cat Vacuum Living Room Arcade

**Feature**: `001-cat-vacuum-arcade` | **Date**: 2026-12-20

## Entities

### 1. CatVacuum (Player / Bot Racer)
Represents a cat riding a robot vacuum in the arena.

| Field | Type | Description | Constraints / Defaults |
|-------|------|-------------|------------------------|
| `id` | `string` | `'p1'` or `'p2'` | Unique per racer |
| `name` | `string` | Display name of the cat | Configurable in `config.js` (`'Пухля'`, `'Тесла'`) |
| `appearance` | `object` | Fur color, pattern, accent color, vacuum color | Used by procedural renderer & UI avatars |
| `controlType` | `'p1' \| 'p2' \| 'bot'` | Input source | `'p1'` always human; `'p2'` in 2P Local; `'bot'` in 1P vs Bot |
| `x`, `y` | `number` | Center position in arena coordinates (px) | Clamped within `[radius, arenaWidth - radius]` and `[radius, arenaHeight - radius]` |
| `vx`, `vy` | `number` | Current velocity (px/s) | Smoothly accelerated/decelerated; max speed capped |
| `angle` | `number` | Facing angle (radians) | Updated smoothly toward movement direction |
| `radius` | `number` | Collision radius (px) | Fixed (e.g., `24`) |
| `score` | `number` | Current round score | Integer `>= 0`, reset to `0` on round start |

### 2. Mess
Represents a cleanable item on the living room floor.

| Field | Type | Description | Constraints / Defaults |
|-------|------|-------------|------------------------|
| `id` | `number` | Unique runtime identifier | Auto-incremented |
| `kind` | `'fur' \| 'kibble' \| 'pawprint' \| 'rare'` | Visual type & rarity | `'rare'` spawns at lower probability (e.g., 15%) |
| `points` | `number` | Score awarded on clean | `1` for standard (`fur`, `kibble`, `pawprint`), `2` for `rare` |
| `x`, `y` | `number` | Center position on walkable floor (px) | Must not overlap walls, static obstacles, or knockables |
| `radius` | `number` | Pickup radius (px) | e.g., `14` |
| `age` | `number` | Seconds since spawn | Used for subtle spawn pop-in animation |

### 3. StaticObstacle
Represents non-movable living room furniture.

| Field | Type | Description | Constraints / Defaults |
|-------|------|-------------|------------------------|
| `id` | `string` | `'sofa' \| 'coffee-table' \| 'cat-tree'` | 2–3 obstacles placed in the room |
| `label` | `string` | Display/debug name | e.g., `'Sofa'`, `'Coffee Table'`, `'Cat Tree'` |
| `x`, `y`, `width`, `height` | `number` | Axis-aligned bounding box (px) | Fixed layout inside arena bounds |
| `style` | `object` | Colors and rounded-corner visual style | Used by renderer |

### 4. KnockableObject
Represents an interactive hazard (e.g., plant pot or water bowl) that tips over on high-speed impact.

| Field | Type | Description | Constraints / Defaults |
|-------|------|-------------|------------------------|
| `id` | `string` | Identifier (e.g., `'plant-pot'`) | At least 1 in the arena |
| `x`, `y` | `number` | Center position (px) | Placed on walkable floor |
| `radius` | `number` | Collision radius (px) | e.g., `20` |
| `tipped` | `boolean` | Whether currently tipped over | `false` initially |
| `cooldown` | `number` | Remaining cooldown in seconds | `0` when ready; resets to e.g. `8.0`s after tip-over |
| `tipSpeedThreshold` | `number` | Minimum impact speed (px/s) to tip | e.g., `180` |

### 5. Particle / FloatingText (Visual Feedback)
Ephemeral effects spawned when cleaning a mess or tipping an object.

| Field | Type | Description |
|-------|------|-------------|
| `x`, `y`, `vx`, `vy` | `number` | Position and velocity |
| `life`, `maxLife` | `number` | Remaining and total lifetime (seconds) |
| `text` | `string?` | Optional floating score text (`'+1'`, `'+2!'`) |
| `color` | `string` | Particle/text color |

### 6. GameState (Match Session)
Top-level state machine for the application.

- **States**: `'start'` → `'playing'` → `'ended'` (transitions: `'ended'` → `'playing'` via **Play Again**, or `'ended'` → `'start'` via **Change Mode**).
- **Fields**:
  - `screen`: `'start' | 'playing' | 'ended'`
  - `mode`: `'1p' | '2p'`
  - `timeRemaining`: `number` (counts down from `60.0` to `0.0`)
  - `spawnTimer`: `number` (counts up to next random interval in `[1.5, 2.0]` seconds)
  - `maxMesses`: `number` (on-screen cap, e.g., `18`)
  - `vacuums`: `[CatVacuum, CatVacuum]`
  - `messes`: `Mess[]`
  - `obstacles`: `StaticObstacle[]`
  - `knockables`: `KnockableObject[]`
  - `particles`: `Particle[]`
