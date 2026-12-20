# Interface Contract: Configurable Event Constants & Online Snapshot

**Feature**: `005-interactive-arena-events` | **Date**: 2026-12-20

## 1. `src/config.js` Exports

- `LASER_EVENT`: `{ spawnInterval: 15, activeDuration: 7, radius: 10, points: 3, speed: 250, retargetInterval: 0.75 }`
- `BOX_EVENT`: `{ spawnInterval: 20, lifetime: 10, radius: 20, buffDuration: 4, speedMultiplier: 1.32 }`
- `TOY_BALL`: `{ radius: 13, friction: 2.1, maxSpeed: 540, kickMultiplier: 1.45, dashKickBonus: 220, wallBounce: 0.82, obstacleBounce: 0.78, hitCatSpeedThreshold: 190, catBumpImpulse: 155, hitCooldown: 0.35 }`

## 2. `state_sync` Snapshot Extensions (`src/main.js`)

- `vacuums[i].boxBuffTimer`: number (rounded to 0.01s)
- `laser`: `{ active, x, y, activeTimer }`
- `box`: `{ active, x, y, lifeTimer }`
- `ball`: `{ x, y, vx, vy, spinAngle }`
- `events[]`: adds `laser_catch`, `box_claim`, and `ball_hit` event kinds for synchronized guest particles/audio.
