# Implementation Plan: Russian Localization ("Специально для мамы")

**Branch**: `008-russian-localization` | **Date**: 2026-12-20 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/008-russian-localization/spec.md`

## Summary

Add full Russian (`ru`) and English (`en`) localization with a one-click Start Screen language toggle (`Русский` / `English`) persisted in `localStorage`. Create `src/i18n.js` as a zero-dependency translation dictionary and wire it into `index.html`, `styles.css`, `src/ui.js`, `src/physics.js`, and `src/main.js` so every screen, button, HUD label, winner message, and floating arena callout translates cleanly without altering gameplay or physics.

## Technical Context

**Language/Version**: Vanilla HTML5, CSS3, ES6+ JavaScript  
**Primary Dependencies**: None  
**Storage**: `localStorage` (`purr_sweep_lang`, optional with safe try/catch fallback)  
**Testing**: `node --check` on all modified JS modules + browser verification per [quickstart.md](./quickstart.md)  
**Target Platform**: Modern desktop & mobile web browsers  
**Project Type**: Client-side 2D browser game  
**Performance Goals**: Instantaneous (< 50 ms) language switch without page reload  
**Constraints**: Zero changes to gameplay mechanics, physics, scoring, or 60s round rules

## Constitution Check

- `.specify/memory/constitution.md` is an unpopulated template.
- **Pre-Design & Post-Design Result**: PASS.

## Project Structure

```text
index.html               # MODIFIED: Add Русский / English toggle + data-i18n hooks
styles.css               # MODIFIED: Style language toggle pills on Start Card
src/
├── i18n.js              # NEW: ru/en translation dictionary, getLang(), setLang(), t()
├── ui.js                # MODIFIED: Bind language toggle, applyTranslations(), localize dynamic HUD/lobby/end text
├── physics.js           # MODIFIED: Localize floating particle callout strings via t()
└── main.js              # MODIFIED: Localize guest online event callouts & error/status messages via t()
```

## Complexity Tracking

No constitution violations.
