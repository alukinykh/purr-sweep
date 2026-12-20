# Quickstart Validation: Russian Localization

**Feature**: `008-russian-localization` | **Date**: 2026-12-20

## Scenario 1: Language Switcher & Persistence

1. Open `http://localhost:8080` (or `index.html`).
2. Click **🇷🇺 Русский** on the Start Screen.
3. **Expected**: All Start Screen text, cat cards, room names (`Гостиная`, `Кухня`, `Спальня`), difficulty pills, mode buttons, and controls legend switch immediately to Russian; reloading the page keeps Russian active.

## Scenario 2: Full Russian Match Flow

1. Start a **1 игрок против бота** round in Russian mode, trigger pickups, hazards, pause (`Пауза`), and finish the 60-second round.
2. **Expected**: HUD (`ВРЕМЯ`, `ВЫ`, `БОТ`), floating arena callouts, Pause overlay, and End-of-Round screen (`Пухля победил!` / `Тесла победила!` / `Ничья!`) render cleanly in Russian with zero leftover English strings.
