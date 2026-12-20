# Phase 0 Research: Lifelike Cat Visuals & Real Cat Audio

**Feature**: `002-cat-visuals-audio` | **Date**: 2026-12-20

## 1. Non-Blocking Asset Preloading (`src/assets.js`)

- **Decision**: Create a dedicated `src/assets.js` module that eagerly starts loading images (`assets/images/cat1.png`, `assets/images/cat2.png`) and audio clips (`assets/audio/cat1_meow.mp3`, `assets/audio/cat2_meow.mp3`, `assets/audio/purr.mp3`) on startup without awaiting them in `main.js` or blocking the game loop.
- **Rationale**: Keeping asset loading asynchronous and fire-and-forget ensures the Start Screen and 60 FPS `requestAnimationFrame` loop remain immediately responsive even when assets are missing (404), slow on LAN, or still decoding. Each asset entry tracks a `status` (`'loading' | 'ready' | 'failed'`) so `renderer.js` and `audio.js` can check readiness synchronously in O(1) per frame.
- **Alternatives considered**:
  - *Blocking preloader screen before Start Screen*: Rejected because Requirement 4 explicitly forbids blocking gameplay if a custom image or audio clip is missing or still loading.
  - *Inlining asset loading inside `renderer.js`*: Rejected to keep `renderer.js` focused on drawing and allow both `renderer.js` and `audio.js` to share a clean asset registry.

## 2. Single PNG vs. Horizontal Sprite Sheet Detection

- **Decision**: Inspect `img.naturalWidth` and `img.naturalHeight` once loaded. If `naturalWidth >= naturalHeight * 2.5` (e.g., a 3-frame or 4-frame horizontal strip such as 3:1 or 4:1 aspect ratio), treat it as a horizontal sprite sheet with `frameCount = Math.round(naturalWidth / naturalHeight)` frames (`idle`, `moving`, `happy`/`startled`); otherwise treat it as a single detailed PNG (`frameCount = 1`).
- **Rationale**: Allows dropping either a single cropped cat photo/illustration (`cat1.png`, `cat2.png`) or a multi-frame horizontal sprite sheet into `assets/images/` with zero extra manifest configuration.
- **Alternatives considered**:
  - *Mandatory JSON sprite atlas*: Rejected as unnecessary overhead for 2 characters in a zero-build vanilla JS project.

## 3. Canvas Rendering & Facing Orientation (`src/renderer.js`)

- **Decision**: Draw the robot vacuum base (`drawRobotVacuum25D` with added soft floor drop shadow and animated spinning side-brushes) first, then apply `ctx.save()`, `ctx.translate(0, -10 + rideBob)`, `ctx.rotate(lean + wobbleAngle)`, `ctx.scale(scaleX, scaleY)`, and `ctx.drawImage(...)` centered over the vacuum. For facing direction, support horizontal mirroring (`ctx.scale(facing, 1)`) when moving left vs. right, or top-down rotation (`ctx.rotate(cat.angle)`) configurable via cat asset metadata, while preserving the existing player accent rim/LED and name badge.
- **Rationale**: Preserves the 2.5D tilted perspective of the living room and vacuums while cleanly swapping the procedural cat body for `ctx.drawImage(...)` when `assets.images[catId]` is ready, and falling back to `drawCatBody(...)` when not ready.
- **Alternatives considered**:
  - *Replacing the entire vacuum+cat with one flat top-down sprite*: Rejected because the robot vacuum has dynamic LED rings, dash cooldown arc, and spinning brushes that should remain crisp and color-coded per player.

## 4. Visual Reactions & Micro-Details Without Touching `physics.js`

- **Decision**: Maintain a lightweight per-cat visual state map inside `src/renderer.js` keyed by `cat.id` (`'p1'`, `'p2'`). By comparing each frame's `cat.score`, `cat.vx`/`cat.vy` delta, and `state.shakeTimer` against the previous frame, `renderer.js` detects mess collections (triggers `'happy'` reaction + sparkle/dust particles) and collisions/hazard tips (triggers `'startled'` reaction + scale/tilt wobble) without modifying `src/physics.js`, `src/entities.js`, or `src/ai.js`.
- **Rationale**: Strictly honors the constraint to leave `src/physics.js`, `src/entities.js`, and `src/ai.js` untouched while delivering responsive visual feedback in both 1P vs Bot and 2P Online modes.
- **Alternatives considered**:
  - *Adding reaction timers to `CatVacuum` in `entities.js` and `physics.js`*: Rejected because it violates the constraint against modifying gameplay/entity/physics files.

## 5. Real Audio Playback, Cooldowns & Server MIME Types (`src/audio.js`, `server.js`)

- **Decision**:
  - Upgrade `ArcadeAudio` in `src/audio.js` to decode/cache loaded `AudioBuffer`s (or `HTMLAudioElement` fallback) from `assets/audio/` (`cat1_meow.mp3`, `cat2_meow.mp3`, `purr.mp3`) using the existing Web Audio `AudioContext` and `this.muted` flag.
  - Add per-cat cooldown tracking (e.g., `1200 ms` per cat for meows) to prevent audio spam during rapid collisions or consecutive pickups.
  - Keep existing `playBump()`, `playTipOver()`, `playClean()`, `playPurr()`, `playRoundEnd()` signatures backward-compatible (accepting optional `catId` so `physics.js` needs zero edits, while `main.js` can pass `winnerId` / `catId` where appropriate).
  - Add `.mp3`, `.wav`, `.ogg`, and `.webp` to `MIME_TYPES` in `server.js` so the built-in Node static server serves audio/image assets with valid `Content-Type` headers.
- **Rationale**: Using Web Audio `AudioBufferSourceNode` routed through a master `GainNode` gives low-latency playback, clean volume control, instant mute, and effortless fallback to existing procedural synth tones when MP3 files are absent.
- **Alternatives considered**:
  - *Plain `new Audio(url).play()` only*: Works as a secondary fallback, but `AudioBuffer` via `AudioContext` avoids overlapping-element stutter and integrates directly with `audio.unlock()` and `this.muted`.
