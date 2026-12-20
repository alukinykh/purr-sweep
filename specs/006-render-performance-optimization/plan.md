# Implementation Plan: Rendering & Runtime Performance Optimization

**Branch**: `006-render-performance-optimization` | **Date**: 2026-12-20 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/006-render-performance-optimization/spec.md`

## Summary

Eliminate per-frame static geometry draws, per-frame gradient allocations, canvas alpha compositing, unbounded particle growth, and oversized texture scaling across `src/renderer.js`, `src/main.js`, `src/entities.js`, and `src/assets.js` while preserving identical visual appearance and gameplay mechanics.

## Technical Context

**Language/Version**: Vanilla HTML5 `<canvas>` 2D, ES6+ JavaScript  
**Primary Dependencies**: None  
**Storage**: N/A (offscreen `<canvas>` caches in memory)  
**Testing**: `node --check` on all modified modules + browser visual/FPS verification per [quickstart.md](./quickstart.md)  
**Target Platform**: Desktop & mobile web browsers  
**Project Type**: Client-side 2D browser game  
**Performance Goals**: Consistent 60 FPS with zero per-frame gradient allocations and `<= 100` active particles  
**Constraints**: Zero changes to gameplay mechanics, physics, scoring, or visual appearance

## Constitution Check

- `.specify/memory/constitution.md` is an unpopulated template.
- **Pre-Design & Post-Design Result**: PASS.

## Project Structure

```text
src/
├── main.js              # MODIFIED: Initialize canvas 2D context with { alpha: false }
├── renderer.js          # MODIFIED: Offscreen staticBgCanvas (960x600), pre-rendered vacuumShadowCanvas & laserGlowCanvas, capped in-place visualParticles
├── entities.js          # MODIFIED: Enforce hard particle cap in spawnParticles()
└── assets.js            # MODIFIED: Pre-scale oversized loaded cat sprites onto offscreen canvas (<= 256px/frame)
```

## Complexity Tracking

No constitution violations.
