# Quickstart Validation: Smooth Cat Pose Transitions

**Feature**: `003-smooth-cat-pose-transitions` | **Date**: 2026-12-20

## Scenario 1: Smooth Pose Cross-Fade & Zero Flicker

1. Run `node server.js` and open `http://localhost:8080`.
2. Start a **1P vs Bot** round and gently tap movement keys to accelerate from rest (`idle`) into cruising (`move`), then release keys to drift back to rest.
3. **Expected**:
   - The cat smoothly cross-fades between `idle` and `move` with a subtle elastic cushion instead of snapping in a single frame.
   - Hovering near low speed does not cause rapid flickering between `idle` and `move`.

## Scenario 2: Reaction Transitions (`happy` & `startled`)

1. Drive over a mess (`happy` reaction) and immediately bump the opposing cat or tip a plant pot (`startled` reaction).
2. **Expected**:
   - Entering and exiting `happy` (including Пухля's 2-paw stand) and `startled` blends smoothly.
   - Interrupting `happy` with `startled` redirects cleanly with no stuck pose or visual ghosting.

## Scenario 3: Smooth Directional Turn Easing & Gameplay Invariants

1. Steer in tight left-right reversals and straight up/down paths.
2. **Expected**:
   - Left/right turns ease smoothly instead of snapping abruptly; driving straight up or down keeps facing steady.
   - Physics, movement speeds, hitboxes, scoring, AI, and 60s timer behave identically to before (`git diff --stat -- src/` shows only `src/renderer.js` changed).
