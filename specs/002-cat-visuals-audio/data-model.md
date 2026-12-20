# Data Model: Lifelike Cat Visuals & Real Cat Audio

**Feature**: `002-cat-visuals-audio` | **Date**: 2026-12-20

## 1. Visual & Audio Asset Registry (`src/assets.js`)

In-memory registry tracking optional custom image and audio assets without blocking startup.

### `ImageAssetEntry`
- `key`: `'p1' | 'p2'` (maps to `cat1.png` and `cat2.png`)
- `src`: string (e.g. `'assets/images/cat1.png'`)
- `status`: `'loading' | 'ready' | 'failed'`
- `image`: `HTMLImageElement | null`
- `isSpriteSheet`: boolean (derived from aspect ratio when `status === 'ready'`)
- `frameCount`: number (`1` for single image; `>= 3` for horizontal strip)
- `frameWidth`: number (pixels per frame)
- `frameHeight`: number (pixels per frame)

### `AudioAssetEntry`
- `key`: `'cat1_meow' | 'cat2_meow' | 'purr'`
- `src`: string (e.g. `'assets/audio/cat1_meow.mp3'`)
- `status`: `'loading' | 'ready' | 'failed'`
- `arrayBuffer`: `ArrayBuffer | null` (fetched asynchronously)
- `audioBuffer`: `AudioBuffer | null` (decoded lazily once `AudioContext` is unlocked)

## 2. Renderer-Local Cat Visual State (`src/renderer.js`)

Transient visual state maintained per cat ID (`'p1'`, `'p2'`) inside `renderer.js` so `src/entities.js` and `src/physics.js` remain unmodified.

### `CatVisualState`
- `lastScore`: number (used to detect mess collection between frames)
- `lastVx`: number
- `lastVy`: number
- `lastShakeTimer`: number (used to detect collision/hazard shake onset)
- `reaction`: `'none' | 'happy' | 'startled'`
- `reactionTimer`: number (seconds remaining, e.g., `0.55` for happy, `0.5` for startled)
- `wobbleTimer`: number (seconds remaining for scale/tilt wobble)
- `wobblePhase`: number (radian phase for damped oscillation)
- `blinkTimer`: number (periodic blink countdown)
- `earTwitchTimer`: number (periodic ear twitch countdown)

### `VisualParticle` (Renderer-Local Sparkle/Dust Pool)
- `x`, `y`: number (arena coordinates)
- `vx`, `vy`: number (velocity)
- `life`, `maxLife`: number (seconds)
- `size`: number (radius)
- `kind`: `'dust' | 'sparkle'`
- `color`: string
- `rotation`: number (for 4-point sparkle stars)

## 3. Audio Playback & Cooldown State (`src/audio.js`)

### `ArcadeAudio` Extensions
- `muted`: boolean (existing mute toggle)
- `masterVolume`: number (`0.0` to `1.0`, default `1.0`)
- `lastCatMeowAt`: `Map<string, number>` (timestamp in ms keyed by `'p1' | 'p2'` to enforce cooldown)
- `meowCooldownMs`: number (default `1200` ms per cat)
- `ambientSource`: `AudioBufferSourceNode | null` (active purr/vacuum hum loop when enabled)
- `ambientGain`: `GainNode | null`
