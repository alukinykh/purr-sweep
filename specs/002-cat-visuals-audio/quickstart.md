# Quickstart Validation: Lifelike Cat Visuals & Real Cat Audio

**Feature**: `002-cat-visuals-audio` | **Date**: 2026-12-20

## Prerequisites

- Node.js installed (to run `node server.js`).
- A modern desktop browser (Chrome, Firefox, Safari, or Edge).

## Scenario 1: Graceful Fallback (No Custom Assets Present)

1. Ensure `assets/images/cat1.png`, `assets/images/cat2.png`, and `assets/audio/*.mp3` are absent (or temporarily renamed).
2. Start the server: `node server.js`
3. Open `http://localhost:8080` and check the browser DevTools console.
4. **Expected**:
   - Start screen loads immediately with zero blocking or uncaught exceptions.
   - Start a **1P vs Bot** round: both cats render cleanly with the existing procedural fallback visuals, soft vacuum floor shadows, spinning brushes, and collection particles.
   - Collide, tip a hazard, and finish the round: existing synthesized sounds play normally and respect the mute button.

## Scenario 2: Custom Cat Images / Sprite Sheets & Micro-Animations

1. Place `assets/images/cat1.png` and `assets/images/cat2.png` (either single PNGs or horizontal sprite sheets) in `assets/images/`.
2. Reload `http://localhost:8080` and start a **1P vs Bot** round.
3. **Expected**:
   - Both cats render via `ctx.drawImage(...)` seated on their robot vacuums, facing their movement direction, with distinct player accent rings/badges.
   - Soft drop shadows appear beneath each vacuum; vacuum side-brushes rotate continuously.
   - Moving/colliding triggers subtle scale/tilt wobble; collecting a mess emits dust/sparkle particles and a brief happy reaction; bumping or tipping a hazard triggers a brief startled reaction.
   - Physics, movement speeds, hitboxes, bot behavior, scoring (+1/+2/+5), and 60s timer behave identically to before.

## Scenario 3: Real Cat Audio & Cooldown / Mute Controls

1. Place `assets/audio/cat1_meow.mp3`, `assets/audio/cat2_meow.mp3`, and `assets/audio/purr.mp3` in `assets/audio/`.
2. Reload `http://localhost:8080`, click to start a round (unlocking audio), and play for 15–20 seconds.
3. **Expected**:
   - Real recorded cat meows play on round start, collisions, and hazard knock-overs without spamming on rapid consecutive bumps (per-cat cooldown enforced).
   - Victory triggers round-end fanfare and `purr.mp3` (when applicable).
   - Clicking the mute toggle immediately silences all real cat clips and ambient audio; unmuting restores playback.
