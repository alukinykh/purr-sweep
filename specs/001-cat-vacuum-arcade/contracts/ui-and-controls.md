# UI & Controls Contract: Cat Vacuum Living Room Arcade

**Feature**: `001-cat-vacuum-arcade` | **Date**: 2026-12-20

## 1. Screen States

### Start Screen (`screen === 'start'`)
- **Displays**:
  - Game title
  - Cat 1 & Cat 2 names and visual avatar previews
  - Mode buttons:
    - `1P vs Bot` (starts `'1p'` mode, 60s round)
    - `2P Local` (starts `'2p'` mode, 60s round)
  - Brief control legend for both modes

### Gameplay HUD (`screen === 'playing'`)
- **Displays**:
  - Player 1 (Cat 1) name + live score
  - Countdown timer (`60` → `0`, formatted in whole seconds `ceil(timeRemaining)` or `0` at end)
  - Player 2 (Cat 2 / Bot) name + live score

### End-of-Round Overlay (`screen === 'ended'`)
- **Behavior**:
  - All vacuum movement, physics, AI, and mess spawning freeze immediately at `0s`
  - Displays winner announcement (`"<Cat Name> Wins!"` or `"It's a Tie!"`) and final scores for both players
  - Action buttons:
    - `Play Again`: resets scores, timer (`60s`), vacuums, messes, and knockables, and starts a new round in the same mode
    - `Change Mode`: returns to Start Screen

## 2. Keyboard Input Mapping

| Mode | Player 1 (Cat 1) | Player 2 (Cat 2) |
|------|------------------|------------------|
| `1p` (1P vs Bot) | `W/A/S/D` **or** `ArrowUp/ArrowLeft/ArrowDown/ArrowRight` | Controlled by Bot AI |
| `2p` (2P Local) | `W/A/S/D` | `ArrowUp/ArrowLeft/ArrowDown/ArrowRight` |

- Default browser scrolling on Arrow keys is prevented (`event.preventDefault()`) during active gameplay.
- Diagonal inputs (e.g., `W` + `D`) are normalized to unit length (`1 / Math.SQRT2` per axis) so diagonal speed equals cardinal speed.
