# Phase 0 Research: Smooth Cat Pose Transitions

**Feature**: `003-smooth-cat-pose-transitions` | **Date**: 2026-12-20

## 1. Pose Cross-Fade & Anti-Flicker Hysteresis

- **Decision**: Track `currentPose`, `prevPose`, `poseBlend` (`0..1`), and `poseHoldTimer` inside `CatVisualState` in `src/renderer.js`. Use hysteresis for movement poses (`speed > 48` to enter `move`, `speed < 22` to return to `idle`) plus a `0.14s` minimum hold on non-urgent `idle`/`move` switches. Blend outgoing and incoming sprites using smoothstep (`t = b * b * (3 - 2 * b)`) over `0.16s` (or `0.12s` for urgent `happy`/`startled` reactions).
- **Rationale**: Hysteresis + minimum hold completely prevents flickering when a vacuum drifts near the idle threshold, while smoothstep cross-fading eliminates single-frame snapping with negligible GPU cost (at most 2 `ctx.drawImage` calls per cat during the brief ~10-frame transition).
- **Alternatives considered**:
  - *Generating 20+ intermediate raster frames per cat*: Rejected as heavy in asset size and unnecessary when smoothstep cross-fade + squash-and-stretch achieves fluid arcade motion.

## 2. Smooth Horizontal Turn Easing & Dead-Zone

- **Decision**: Maintain `targetFacing` (`-1 | 1`) updated only outside a vertical dead-zone (`|Math.cos(cat.angle)| > 0.25`), and ease `smoothFacing` toward `targetFacing` at `1 - exp(-14 * dt)`. When scaling horizontally, enforce a minimum magnitude (`Math.max(0.18, Math.abs(smoothFacing))`) so the cat turns smoothly without collapsing to zero width.
- **Rationale**: Gives a convincing 2.5D turn animation while keeping facing rock-steady when driving straight up or down.
- **Alternatives considered**:
  - *Instant `facing = -1 | 1` flip*: Rejected because it causes harsh single-frame snapping during steering reversals.

## 3. Elastic Motion Cushioning

- **Decision**: Trigger a short `transitionBounce` impulse (`0.22s` damped sine) whenever `currentPose` changes, modulating `scaleX` (`+7%`), `scaleY` (`-6%`), and a subtle `2px` vertical settle while anchored at the cat's bottom-center paws on the vacuum deck.
- **Rationale**: Adds tactile Disney-style follow-through that unifies the cross-fading poses into one continuous motion without affecting hitboxes or vacuum alignment.
