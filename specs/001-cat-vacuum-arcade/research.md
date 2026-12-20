# Research & Technical Decisions: Cat Vacuum Living Room Arcade

**Feature**: `001-cat-vacuum-arcade` | **Date**: 2026-12-20

## 1. Zero-Build Modular Architecture

- **Decision**: Use native ES6+ modules (`<script type="module" src="src/main.js">`) with vanilla HTML5 `<canvas>` and CSS3, zero external libraries, zero bundlers, and zero npm dependencies.
- **Rationale**: Keeps the codebase cleanly separated into single-responsibility modules (`config.js`, `main.js`, `entities.js`, `physics.js`, `ai.js`, `renderer.js`, `audio.js`, `ui.js`) without any build step.
- **Note on `file://` vs Static Server**: Modern browsers enforce CORS on `<script type="module">` over `file://`. Running via any built-in static server (e.g., `python3 -m http.server 8080`) works out of the box across Chrome, Firefox, and Safari.
- **Alternatives Considered**: Single-file script or global namespace IIFEs (works over `file://` but clutters global scope and weakens modularity).

## 2. Game Loop & Frame-Rate Independence

- **Decision**: Use `requestAnimationFrame` with delta-time (`dt` in seconds), clamped to a maximum step (e.g., `Math.min(dt, 0.05)`) to prevent tunneling or physics spikes when switching browser tabs.
- **Rationale**: Ensures consistent vacuum speed, acceleration, drift, mess spawn timers, and 60-second countdown across 60Hz, 120Hz, and 144Hz displays.
- **Alternatives Considered**: Fixed-tick `setInterval` (less smooth, not synchronized with display refresh).

## 3. Movement, Drift & Collision Physics

- **Decision**:
  - **Movement**: Normalize input vector `(ix, iy)` so diagonal movement has magnitude `1.0`. Apply acceleration toward target velocity and exponential/linear friction damping (`vx *= Math.exp(-drag * dt)`) when keys are released for smooth inertia/drift.
  - **Vacuum-to-Wall**: Clamp circular vacuum bounds `[radius, width - radius]` and `[radius, height - radius]` while reflecting/zeroing the outward velocity component.
  - **Vacuum-to-Obstacle (Circle vs AABB)**: Find closest point on each rectangular static obstacle to the vacuum center; if distance `< radius`, push the vacuum out along the minimum penetration normal and dampen/reflect the normal velocity component so vacuums slide smoothly along furniture without getting stuck.
  - **Vacuum-to-Vacuum (Circle vs Circle)**: When `dist < r1 + r2`, separate each vacuum by half the overlap along the collision normal and apply a gentle impulse/bounce so neither gets stuck.
  - **Knockable Object**: Check impact speed (`relativeSpeed >= threshold`) on collision; if upright and off cooldown, set tipped state, start cooldown timer, and spawn 3 messes in nearby walkable positions (verified against walls and all obstacles).
- **Rationale**: Simple analytical 2D circle/AABB geometry is fast (<0.1ms per frame), deterministic, and immune to getting wedged in corners when overlap resolution is applied before velocity response.
- **Alternatives Considered**: Full rigid-body physics engine (overkill and violates zero-dependency constraint).

## 4. Simple Bot AI Steering

- **Decision**: In `1P vs Bot` mode, Cat 2's AI locates the nearest active mess (with slight preference or equal weighting), computes a desired direction vector toward it, and applies a lightweight obstacle-avoidance whisker/repulsion vector when close to static obstacles or walls so it doesn't get caught on furniture edges.
- **Rationale**: Satisfies "steers toward the nearest mess" while remaining playable and competitive around the sofa, coffee table, and cat tree.
- **Alternatives Considered**: Full A* grid pathfinding (unnecessary for 2–3 convex rectangular obstacles in an open living room).

## 5. Procedural Visuals & Synthesized Audio

- **Decision**:
  - **Visuals**: Procedural 2D Canvas drawing—warm living room floor with subtle rug/plank details, rounded-rectangle furniture (sofa, coffee table, cat tree), plant pot / water bowl knockable hazard with tipped visual state, circular robot vacuums with distinct cat riders (ears, tail, markings), and recognizable mess shapes (fur tufts, kibble clusters, paw prints, golden/sparkling rare messes) plus pop/sparkle particles on clean.
  - **Audio**: Lightweight Web Audio API synthesizer (`AudioContext` resumed on first button click) generating short, pleasant arcade blips for standard clean, chime for rare clean, soft thud for bump/tip-over, and fanfare for round end.
- **Rationale**: Zero external image/audio asset loading failures, instant startup, and crisp scaling at any DPI.
- **Alternatives Considered**: External PNG/WAV assets (requires asset pipeline and adds loading states).

## 6. Cat Profiles (Clarification Default)

- **Decision**: Centralize Cat 1 and Cat 2 names, colors, proportions, and markings in `src/config.js` for **Пухля** (male Munchkin, 5 kg, orange-cream, larger/chunkier silhouette) and **Тесла** (female Munchkin, 3 kg, multicolor white/brown/orange/grey, smaller silhouette), with balanced collision radii for fair gameplay.
- **Rationale**: Resolves the placeholder in `spec.md` cleanly for the v1 prototype without blocking implementation.
