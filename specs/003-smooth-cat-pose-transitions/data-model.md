# Data Model: Smooth Cat Pose Transitions

**Feature**: `003-smooth-cat-pose-transitions` | **Date**: 2026-12-20

## Renderer-Local `CatVisualState` Extensions (`src/renderer.js`)

Extends the existing per-cat `CatVisualState` map entry (keyed by `'p1' | 'p2'`) with pose transition and turn smoothing fields:

- `currentPose`: `'idle' | 'move' | 'happy' | 'startled'` (active target pose)
- `prevPose`: `'idle' | 'move' | 'happy' | 'startled'` (outgoing pose during blend)
- `poseBlend`: number (`0.0` to `1.0`, `1.0` = transition complete)
- `poseBlendDuration`: number (seconds: `0.16` for `idle`<->`move`, `0.12` for urgent reactions)
- `poseHoldTimer`: number (seconds remaining before non-urgent `idle`<->`move` switch is allowed)
- `transitionBounce`: number (`0.0` to `1.0`, damped elastic squash-and-stretch envelope)
- `targetFacing`: `-1 | 1` (stable facing target updated outside vertical dead-zone)
- `smoothFacing`: number (`-1.0` to `1.0`, continuously eased toward `targetFacing`)
- `lastScreen`: string (used to reset pose transitions cleanly on match restart / screen change)
