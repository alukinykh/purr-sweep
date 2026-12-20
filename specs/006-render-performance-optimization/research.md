# Phase 0 Research: Rendering & Runtime Performance Optimization

**Feature**: `006-render-performance-optimization` | **Date**: 2026-12-20

## 1. Offscreen Static Arena Cache (`src/renderer.js`)

- **Decision**: Lazily allocate a `960x600` offscreen `<canvas>` (`staticBgCanvas`) on first render in `renderGame(ctx, state)` (or if dimensions/obstacles change), pre-rendering `drawFloorAndWalls`, `drawCatTunnelBase`, and `drawStaticObstacles` once, then blitting with `ctx.drawImage(staticBgCanvas, 0, 0)` every frame.
- **Rationale**: Floor planks, rug pattern, sunlight `createLinearGradient`, lamp `createRadialGradient`, tunnel base, and furniture shading never move during a match; caching them eliminates hundreds of path/gradient operations per frame.
- **Alternatives considered**:
  - *Caching only the floor*: Rejected because static obstacles and tunnel base also stay fixed and are drawn right after the floor.

## 2. Pre-Rendered Vacuum Shadow & Laser Glow Sprites (`src/renderer.js`)

- **Decision**: Pre-render the vacuum drop shadow once onto a small offscreen `<canvas>` (`vacuumShadowCanvas`, ~`72x64`) using `createRadialGradient` at init time, and draw it with `ctx.drawImage(...)` in `drawRobotVacuum25D(...)`. Also pre-render the laser dot radial glow onto a small offscreen sprite (`laserGlowCanvas`, `40x40`) so zero `createRadialGradient` calls happen per frame.
- **Rationale**: Eliminates per-frame gradient object allocation and rasterization on every vacuum and laser frame.

## 3. Opaque Main Canvas Context (`src/main.js`)

- **Decision**: Initialize `canvas.getContext('2d', { alpha: false })` in `src/main.js`.
- **Rationale**: The 960x600 living room fills 100% of the canvas opaquely; disabling the backbuffer alpha channel lets the browser compositor skip blending the canvas against the page background.

## 4. Particle Capping & Zero-Allocation In-Place Cleanup (`src/entities.js`, `src/renderer.js`)

- **Decision**: Enforce a hard cap of `MAX_PARTICLES = 100` across `state.particles` (in `spawnParticles` in `src/entities.js`, shifting/dropping oldest when full) and `visualParticles` (in `spawnSparkleDust` in `src/renderer.js`, keeping `state.particles.length + visualParticles.length <= 100` or capping `visualParticles` at `40` and `state.particles` at `60` so combined total never exceeds `100`). Update and remove expired particles in-place via reverse-index `splice` or swap-pop (zero `.filter()` allocations).
- **Rationale**: Prevents unbounded array growth during multi-object collisions and eliminates GC churn.

## 5. Pre-Scaled Cat Sprites on Load (`src/assets.js`)

- **Decision**: In `AssetRegistry._loadImage` in `src/assets.js`, once an `HTMLImageElement` loads, if `frameWidth > 256` or `frameHeight > 256`, downscale it once onto an offscreen `<canvas>` (capping max frame dimension to `256px` while preserving aspect ratio and `frameCount`) and store that offscreen canvas in `entry.image` with updated `frameWidth`/`frameHeight`.
- **Rationale**: `ctx.drawImage` accepts `HTMLCanvasElement` identically to `HTMLImageElement`, ensuring GPU/CPU blits never sample oversized 512px–4000px source textures every frame.
