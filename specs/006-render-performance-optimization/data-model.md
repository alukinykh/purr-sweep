# Data Model: Rendering & Runtime Performance Optimization

**Feature**: `006-render-performance-optimization` | **Date**: 2026-12-20

## Renderer Offscreen Caches (`src/renderer.js`)

- `staticBgCanvas`: `HTMLCanvasElement | null` (`960x600`, stores `drawFloorAndWalls` + `drawCatTunnelBase` + `drawStaticObstacles`)
- `vacuumShadowCanvas`: `HTMLCanvasElement | null` (`72x60`, pre-rendered radial gradient drop shadow)
- `laserGlowCanvas`: `HTMLCanvasElement | null` (`40x40`, pre-rendered radial red laser glow)

## Particle Pool Caps (`src/entities.js`, `src/renderer.js`)

- `state.particles`: capped at `60` entries (oldest evicted in-place on spawn; updated/removed in-place)
- `visualParticles`: capped at `40` entries (combined max `<= 100` active particles at all times)

## Pre-Scaled Image Asset (`src/assets.js`)

- `ImageAssetEntry.image`: `HTMLImageElement | HTMLCanvasElement` (downscaled once on load when `max(frameWidth, frameHeight) > 256`)
