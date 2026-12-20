# Quickstart Validation: Rendering & Runtime Performance Optimization

**Feature**: `006-render-performance-optimization` | **Date**: 2026-12-20

## Scenario 1: Visual Parity & Static Cache

1. Run `node server.js` and open `http://localhost:8080`.
2. Inspect Start Screen, active 1P vs Bot gameplay, and round restart.
3. **Expected**:
   - Floor planks, rug, sunlight beams, lamp glow, sofa, coffee table, cat tree, tunnel layering, vacuum shadows, and cat sprites look identical to before.
   - Main canvas context uses `{ alpha: false }`.

## Scenario 2: Particle Cap & Smooth 60 FPS Under Load

1. Trigger rapid collisions, hazard knock-overs, laser catch, and mess pickups.
2. **Expected**:
   - Smooth 60 FPS without stutter; total active particles never exceed 100; round restarts and resizes work cleanly.
