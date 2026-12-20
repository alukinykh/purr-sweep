---

description: "Task list for Russian Localization (Специально для мамы)"
---

# Tasks: Russian Localization ("Специально для мамы")

**Input**: Design documents from `/specs/008-russian-localization/`  
**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `quickstart.md`

**Tests**: `node --check` on all modified JS modules + browser verification per `quickstart.md`.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1, US2)

---

## Phase 1: Foundational (Translation Dictionary & Persistence)

- [x] T001 Create `src/i18n.js` with complete `ru` / `en` `STRINGS` dictionary, `STORAGE_KEY` (`'purr_sweep_lang'`), `getLang()`, `setLang(lang)`, and `t(key, params)` per `data-model.md`

---

## Phase 2: User Story 1 - One-Click Language Switcher & Persistence (Priority: P1) 🎯 MVP

- [x] T002 [P] [US1] Add **🇷🇺 Русский** / **🇬🇧 English** toggle buttons and `data-i18n` / `data-i18n-placeholder` attributes across Start, Lobby, HUD, Pause, End-of-Round, and Touch Controls in `index.html`
- [x] T003 [P] [US1] Style the language switcher pills cleanly at the top of `.start-card` in `styles.css`
- [x] T004 [US1] Wire language toggle buttons, `applyTranslations()`, and `localStorage` persistence on load in `src/ui.js`

---

## Phase 3: User Story 2 - Full Russian Gameplay HUD, Overlays & Arena Callouts (Priority: P1)

- [x] T005 [P] [US2] Localize dynamic HUD tags (`ВЫ` / `БОТ` / `ОНЛАЙН`), lobby waiting/room-ready messages, pause subtitles, and winner/tie messages in `src/ui.js`
- [x] T006 [P] [US2] Localize floating arena callouts (`GOLDEN FISH +5!`, `LASER +3!`, `BOX SHIELD!`, `TANGLED!`, `SPLASH!`, `MILK SPILL!`, `KIBBLE!`, `CRASH!`, `BONK!`, `BOING!`) via `t(...)` in `src/physics.js` and `src/main.js`

---

## Phase 4: Verification

- [x] T007 Run `node --check` on `src/i18n.js`, `src/ui.js`, `src/physics.js`, and `src/main.js`, and validate `specs/008-russian-localization/quickstart.md`
