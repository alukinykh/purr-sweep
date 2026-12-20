# Feature Specification: Rendering & Runtime Performance Optimization

**Feature Branch**: `006-render-performance-optimization`

**Created**: 2026-12-20

**Status**: Draft

**Input**: User description: "Optimize rendering and runtime performance in src/renderer.js (and canvas initialization in src/main.js) to maintain a smooth, consistent 60 FPS across laptops and mobile devices without changing any gameplay mechanics, physics, or visual appearance."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Smooth 60 FPS Arena Rendering via Static Background Caching (Priority: P1)

Players on laptops and mobile devices experience consistent 60 FPS gameplay without visual changes: static living room layers (wood-grain floor, walls, sunlight beams, lamp glow, woven rug, cat tunnel base, and static furniture) are pre-rendered once onto an offscreen canvas and blitted in a single draw call per frame, while vacuum drop shadows are pre-rendered once as a reusable sprite.

**Why this priority**: Eliminating hundreds of static path draws and per-frame gradient allocations every frame delivers the largest immediate FPS and battery improvement.

**Independent Test**: Launch a match and verify the arena, lighting, shadows, tunnel layering, and obstacles look identical to before while running with zero per-frame static geometry or gradient allocations.

**Acceptance Scenarios**:

1. **Given** the game initializes or renders its first frame, **When** `renderGame()` runs, **Then** static floor, walls, sunlight/lamp gradients, rug, tunnel base, and static obstacles are drawn from a cached offscreen canvas (`960x600`) in one `drawImage` call.
2. **Given** vacuums move across the floor, **When** vacuum drop shadows are drawn, **Then** a pre-rendered offscreen shadow sprite is reused via `ctx.drawImage(...)` without calling `createRadialGradient` per frame.
3. **Given** the main game canvas is initialized, **When** its 2D context is created, **Then** `{ alpha: false }` is enabled so the browser skips unnecessary alpha compositing.

---

### User Story 2 - Particle Capping, Zero-Allocation Cleanup & Pre-Scaled Cat Sprites (Priority: P2)

During heavy collisions or rapid events, active particles remain bounded by a hard cap (e.g., max 100 particles) and are updated/removed in-place without per-frame array allocations, while oversized custom cat sprites/images are downscaled once onto an offscreen canvas upon load so per-frame `ctx.drawImage(...)` never scales multi-megapixel textures.

**Why this priority**: Bounding particles and pre-scaling loaded cat textures prevents GC pauses and GPU texture-sampling spikes on mobile devices.

**Independent Test**: Trigger rapid collisions/mess pickups to confirm particles cap cleanly at 100 with zero frame drops, and verify loaded cat sprites are pre-scaled once to compact offscreen canvases.

**Acceptance Scenarios**:

1. **Given** rapid collisions and pickups occur, **When** particles are spawned and updated, **Then** total active particles never exceed the configured cap (100) and expired particles are removed in-place without `.filter()` allocations.
2. **Given** custom cat PNGs or sprite sheets are loaded, **When** `src/assets.js` finishes loading an oversized image, **Then** it is downscaled once onto an offscreen canvas (e.g. `<= 256px` per frame) before `ctx.drawImage(...)` uses it.

---

### Edge Cases

- What happens if `obstacles` or arena dimensions change, or a round restarts? The static background cache renders cleanly and stays valid across restarts without visual artifacts.
- What happens if a sprite sheet has multiple horizontal frames? Pre-scaling preserves frame aspect ratios and clean frame boundaries.

## Requirements *(mandatory)*

- **FR-001**: `src/renderer.js` MUST pre-render `drawFloorAndWalls`, `drawCatTunnelBase`, and `drawStaticObstacles` (including sunlight and lamp glow gradients) onto a cached `960x600` offscreen canvas and blit it in a single `ctx.drawImage` call per frame.
- **FR-002**: `src/renderer.js` MUST pre-render the vacuum drop shadow once onto a small offscreen canvas and draw it via `ctx.drawImage(...)` without per-frame `createRadialGradient` allocations.
- **FR-003**: `src/main.js` MUST initialize the main game `<canvas>` context with `{ alpha: false }`.
- **FR-004**: `src/entities.js` and `src/renderer.js` MUST enforce a hard cap on active particles (max 100 total) and update/remove expired particles in-place without per-frame `.filter()` allocations.
- **FR-005**: `src/assets.js` MUST pre-scale oversized loaded cat PNGs/sprite sheets once onto an offscreen canvas (`<= 256px` per frame) so `ctx.drawImage(...)` never downscales large textures every frame.
- **FR-006**: Visual appearance, gameplay mechanics, physics, scoring, and game modes MUST remain identical.

## Success Criteria *(mandatory)*

- **SC-001**: 0 per-frame `createLinearGradient` / `createRadialGradient` calls during normal vacuum/arena rendering (outside rare transient effects).
- **SC-002**: Active particle count never exceeds 100 and zero `.filter()` allocations occur in the particle update loop.
- **SC-003**: Visual appearance of floor, lighting, shadows, obstacles, tunnel layering, cats, and particles is preserved with zero gameplay/physics changes.
