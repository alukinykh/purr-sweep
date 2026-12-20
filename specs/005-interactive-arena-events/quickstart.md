# Quickstart Validation: Interactive Arena Events

**Feature**: `005-interactive-arena-events` | **Date**: 2026-12-20

## Scenario 1: Laser Pointer Chase (+3 pts & AI Priority)

1. Run `node server.js` and open `http://localhost:8080`.
2. Start a **1P vs Bot** round and observe the arena at the 15-second mark (`45s` remaining).
3. **Expected**:
   - A bright red laser dot spawns on walkable floor and darts smoothly around obstacles/walls for up to 7s.
   - The AI bot immediately steers toward the laser dot.
   - Catching the dot awards +3 points, spawns celebratory particles + sound, and removes the dot until the next 15s cycle.

## Scenario 2: Cardboard Box Power-Up (4s Speed + Shield)

1. Wait for the 20-second mark (`40s` remaining) when no box is active.
2. **Expected**:
   - A cardboard box spawns near the center without overlapping furniture or vacuums.
   - Driving into it grants a 4-second golden/teal aura, faster movement, and resistance to puddle slowdowns and opponent knockback.
   - Leaving a box untouched for 10 seconds causes it to disappear cleanly until the next 20s cycle.

## Scenario 3: Toy Ball Physics, Online Sync & Reset

1. Collide with and dash into the toy ball present from round start; test in both **1P vs Bot** and **2P Online** (two browser tabs).
2. **Expected**:
   - The ball rolls with momentum, slows with friction, bounces off walls and furniture without getting stuck, and nudges an opposing cat slightly off-course on fast hits without changing scores.
   - Online host and guest stay synchronized; clicking **Play Again** resets all three events cleanly.
