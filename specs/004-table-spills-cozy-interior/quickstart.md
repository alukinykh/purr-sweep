# Quickstart Validation: Interactive Tabletop Spills & Cozy Living Room Details

**Feature**: `004-table-spills-cozy-interior` | **Date**: 2026-12-20

## Scenario 1: High-Speed Coffee Table Bump vs. Low-Speed Brush

1. Run `node server.js` and open `http://localhost:8080`.
2. Start a **1P vs Bot** round and gently brush against the center coffee table at low speed.
   - **Expected**: Coffee mug, small leafy plant, and paper notes remain upright on the table; no spills or messes spawn.
3. Accelerate (or Dash) into the coffee table.
   - **Expected**: The nearest upright item visibly tumbles off onto adjacent walkable floor:
     - **Coffee mug**: creates a temporary slippery espresso-brown coffee puddle + nearby drops + `"COFFEE SPILL!"` feedback.
     - **Leaves / Notes**: scatters 2–3 cleanable leaf or paper-note messes (`+1` each) on walkable floor tiles.
   - Bumping again while all items are fallen does not spawn infinite spills; items reappear cleanly after their cooldown.

## Scenario 2: Cozy Living Room Interior Details

1. Inspect the living room before and during play.
2. **Expected**:
   - Sofa displays draped knit blanket and textured pillows; rug displays woven tassels/fringe; cozy non-blocking perimeter accents (slippers, woven basket, scratching mat, wall console/trim) render cleanly without blocking movement or obscuring cats/messes.

## Scenario 3: 2P Online Sync & Reset

1. Open two tabs (`Create Online` + `Join Online`) and bump the coffee table.
2. **Expected**: Both host and guest see the fallen item disappear from the tabletop, the coffee puddle or leaf/paper messes appear in sync, and everything reset cleanly on **Play Again**.
