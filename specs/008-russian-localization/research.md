# Phase 0 Research: Russian Localization

**Feature**: `008-russian-localization` | **Date**: 2026-12-20

## 1. Zero-Dependency Translation Module (`src/i18n.js`)

- **Decision**: Create `src/i18n.js` holding `STRINGS = { ru: {...}, en: {...} }`, `getLang()`, `setLang(lang)`, and `t(key, vars)`. Initialize `currentLang` from `localStorage.getItem('purr_sweep_lang')` (falling back to `'en'` or browser `navigator.language` if unset, wrapped in `try/catch`).
- **Rationale**: Fits the zero-build vanilla ES6+ architecture, allows instant runtime switching without page reload, and lets `ui.js`, `physics.js`, and `main.js` share one source of truth for all UI strings and arena floating callouts.

## 2. DOM Binding & Dynamic Updates (`index.html`, `styles.css`, `src/ui.js`)

- **Decision**: Add a compact two-button language toggle (`🇷🇺 Русский` / `🇬🇧 English`) at the top of the Start Card in `index.html`, styled in `styles.css`, and add `data-i18n` / `data-i18n-placeholder` attributes (or explicit DOM translation in `applyTranslations()`) so switching language updates all static and dynamic labels (`YOU`/`ВЫ`, `BOT`/`БОТ`, `ONLINE`/`ОНЛАЙН`, difficulty tags, winner subtitles, lobby status, and online error messages) immediately.
- **Rationale**: Keeps HTML clean and ensures zero untranslated strings across Start, Lobby, HUD, Pause, End-of-Round, and Touch Controls.

## 3. Floating Arena Callouts (`src/physics.js`, `src/main.js`)

- **Decision**: Replace hardcoded English floating particle strings in `src/physics.js` and `src/main.js` (`'GOLDEN FISH +5!'`, `'LASER +3!'`, `'BOX SHIELD!'`, `'TANGLED!'`, `'SPLASH!'`, `'MILK SPILL!'`, `'KIBBLE!'`, `'CRASH!'`, `'BONK!'`, `'BOING!'`) with `t('callout.golden')`, `t('callout.laser')`, etc., so both local play and Online Multiplayer guests see callouts in their own active language.
- **Rationale**: Ensures Mom sees Russian callouts even when playing online with an English-speaking player.
