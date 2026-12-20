# Phase 0 Research: Interactive Arena Events

**Feature**: `005-interactive-arena-events` | **Date**: 2026-12-20

## 1. Laser Pointer Movement & Obstacle Avoidance (`src/config.js`, `src/physics.js`, `src/ai.js`)

- **Decision**: Configure `LASER_EVENT` in `src/config.js` (`spawnInterval: 15`, `activeDuration: 7`, `radius: 10`, `points: 3`, `speed: 250`, `retargetInterval: 0.75`). When active, steer the laser dot smoothly toward random walkable waypoints using `findWalkablePosition(...)`, bouncing/steering away from `STATIC_OBSTACLES`, `CAT_TUNNEL`, and `ARENA` walls. In `src/ai.js`, if `state.laser.active` is true, override target selection to pursue `{ x: state.laser.x, y: state.laser.y }` with high priority.
- **Rationale**: Reusing `findWalkablePosition(...)` guarantees the laser dot never spawns or gets trapped inside furniture or walls, while smooth velocity steering makes it dart playfully like a real laser pointer.
- **Alternatives considered**:
  - *Instant teleporting dot*: Rejected because smooth darting is explicitly required and far fairer to chase.

## 2. Cardboard Box Spawn & 4-Second Shield/Speed Buff (`src/config.js`, `src/physics.js`)

- **Decision**: Configure `BOX_EVENT` in `src/config.js` (`spawnInterval: 20`, `lifetime: 10`, `buffDuration: 4`, `speedMultiplier: 1.32`, `radius: 20`). Spawn near the arena center (sampling within a central band around `(ARENA.width / 2, ARENA.height / 2)` outside `STATIC_OBSTACLES`, `CAT_TUNNEL`, and vacuums). On pickup, set `cat.boxBuffTimer = 4.0`. While `cat.boxBuffTimer > 0`:
  - Apply `BOX_EVENT.speedMultiplier` alongside dash/tunnel multipliers.
  - Ignore puddle speed penalties (`onPuddle` drag/slowdown) and resist opponent vacuum-to-vacuum and toy-ball knockback impulses.
- **Rationale**: Cleanly integrates into existing `stepCatMovement` and `resolveVacuumPairCollision` without altering core controls or round timers.

## 3. Toy Ball Physics & Kick/Bump Interaction (`src/config.js`, `src/physics.js`)

- **Decision**: Configure `TOY_BALL` in `src/config.js` (`radius: 13`, `friction: 2.1`, `maxSpeed: 540`, `kickMultiplier: 1.45`, `dashKickBonus: 220`, `wallBounce: 0.82`, `obstacleBounce: 0.78`, `hitCatSpeedThreshold: 190`, `catBumpImpulse: 155`, `hitCooldown: 0.35`). Spawn at an open walkable spot on match start/reset. Each frame, integrate velocity with friction, resolve circle-vs-wall and circle-vs-AABB obstacle bounces, and resolve vacuum-vs-ball collisions (kicking the ball if the vacuum is moving/dashing, or nudging the vacuum off-course if a fast-moving ball hits it while `boxBuffTimer <= 0`).
- **Rationale**: Keeps the toy ball energetic, bouncy, and impossible to wedge inside furniture, while preventing infinite multi-frame hit loops via `hitCooldown`.

## 4. Multiplayer Sync & Audio/Visual Feedback (`src/main.js`, `src/renderer.js`, `src/audio.js`)

- **Decision**: Include `laser`, `box`, `ball`, and per-vacuum `boxBuffTimer` in `buildSnapshot()` / `applySnapshot()` in `src/main.js`, plus `pendingEvents` (`laser_catch`, `box_claim`, `ball_hit`) so guest screens play identical particles and sounds. Add dedicated procedural synth sounds (`playLaserCatch`, `playBoxClaim`, `playBallKick`) in `src/audio.js` and crisp 2.5D visuals (glowing red laser dot + trail, taped cardboard box with `"📦"`/flaps, spinning striped toy ball, and golden/teal shield aura on buffed cats) in `src/renderer.js`.
- **Rationale**: `server.js` and `src/network.js` already relay `state_sync` packets verbatim, so extending the snapshot keeps 2P Online 100% synchronized with zero protocol changes.
