# Quickstart & Validation Guide: Cat Vacuum Living Room Arcade

**Feature**: `001-cat-vacuum-arcade` | **Date**: 2026-12-20

## Prerequisites

- Any modern desktop browser (Chrome, Firefox, Safari, Edge)
- A simple static file server (e.g., Python 3's built-in `http.server`), since ES6 modules require HTTP(S) rather than `file://`

## Run the Game

From the repository root:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080` in your browser.

## End-to-End Validation Scenarios

1. **Start Screen & Mode Selection**
   - Load `http://localhost:8080` and verify the title, both cat names/avatars, **1P vs Bot**, and **2P Local** buttons appear.
   - Click **1P vs Bot**; confirm the 60-second round begins immediately.
2. **Movement, Drift & Collisions**
   - Test both `WASD` and Arrow keys in `1P vs Bot`; confirm smooth acceleration, slight drift on key release, and consistent diagonal speed.
   - Drive into walls and static obstacles (sofa, coffee table, cat tree); confirm vacuums stay in bounds and slide/stop without getting stuck.
   - Collide with Cat 2's vacuum; confirm slight bounce separation without sticking.
3. **2P Local Controls**
   - Return to Start Screen (via End Screen **Change Mode** or reload) and click **2P Local**.
   - Move Player 1 with `WASD` and Player 2 with Arrow keys simultaneously; confirm independent control.
4. **Mess Spawning, Cleaning & Knockable Hazard**
   - Observe messes spawning every 1.5–2.0s on walkable floor areas (never inside furniture).
   - Clean standard messes (+1) and rare messes (+2); confirm HUD score updates and visual/audio feedback plays.
   - Ram the knockable object (plant pot) at high speed; confirm it tips over, spawns 3 nearby messes, and ignores further hits until its cooldown expires.
5. **Timer & End-of-Round Flow**
   - Let the timer reach `0`; confirm movement stops and the end-of-round overlay displays the winner (or tie) and final scores.
   - Click **Play Again** (resets round in same mode) and **Change Mode** (returns to Start Screen).
