# Interface Contract: Asset Paths, Renderer & Audio API

**Feature**: `002-cat-visuals-audio` | **Date**: 2026-12-20

## 1. Static Asset Directory Contract

Custom visual and audio files are optional. When present, they are loaded from:

| Asset | Path | Format | Notes |
|---|---|---|---|
| Cat 1 Visual | `assets/images/cat1.png` | PNG (transparent background recommended) | Single image OR horizontal sprite sheet (`idle`, `moving`, `happy`, optional `startled`) |
| Cat 2 Visual | `assets/images/cat2.png` | PNG (transparent background recommended) | Single image OR horizontal sprite sheet (`idle`, `moving`, `happy`, optional `startled`) |
| Cat 1 Meow | `assets/audio/cat1_meow.mp3` | MP3 | Played on start, collision, hazard tip, or victory for Cat 1 (`p1`) |
| Cat 2 Meow | `assets/audio/cat2_meow.mp3` | MP3 | Played on start, collision, hazard tip, or victory for Cat 2 (`p2`) |
| Purr / Ambience | `assets/audio/purr.mp3` | MP3 | Optional purr clip on victory and/or subtle ambient loop |

## 2. `src/assets.js` Module Contract

```js
export const assets = {
  preloadAll(): void,               // Starts non-blocking image + audio fetches
  getCatImage(catId): ImageAssetEntry | null,
  getAudioBuffer(key, audioCtx): Promise<AudioBuffer | null>,
};
```

- `preloadAll()` MUST never throw or block module evaluation.
- `getCatImage(catId)` returns the entry only when `status === 'ready'`; otherwise returns `null` so `renderer.js` uses the fallback procedural cat drawing.

## 3. `src/audio.js` Module Contract (Backward-Compatible)

Existing methods keep their names and default parameters so `src/physics.js` requires **zero changes**:

- `audio.unlock()`: Unlocks `AudioContext` and triggers lazy decoding of preloaded audio buffers.
- `audio.toggleMute()`: Toggles mute state and immediately silences any active ambient loop.
- `audio.playBump(catId?)`: Plays bump synth + optional cat meow (subject to per-cat cooldown).
- `audio.playTipOver(catId?)`: Plays tip-over synth + optional cat meow (subject to per-cat cooldown).
- `audio.playMeow(catId, force?)`: Plays `cat1_meow` or `cat2_meow` if loaded and off cooldown (falls back silently or to gentle synth if missing).
- `audio.playPurr(winnerId?)`: Plays `purr.mp3` if loaded, else falls back to existing Web Audio LFO purr synth.
- `audio.startAmbience()` / `audio.stopAmbience()`: Optional subtle purr/vacuum hum during active play, stopped on pause/round end.
