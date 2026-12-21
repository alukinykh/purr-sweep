# Feature Specification: Russian Localization ("Специально для мамы")

**Feature Branch**: `008-russian-localization`

**Created**: 2026-12-20

**Status**: Draft

**Input**: User description: "Add a Russian localization version of the game specially for Mom."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - One-Click Language Switcher & Persistence (Priority: P1)

On the Start Screen, players see a clear, accessible language toggle (**Русский / English**). Clicking **Русский** immediately translates the entire game interface into warm, natural Russian, and the chosen language is remembered across page reloads so Mom does not have to switch it again every time she opens the game.

**Why this priority**: A prominent, zero-friction language toggle with persistence makes the Russian version immediately usable without separate URLs or hidden menus.

**Independent Test**: Open the Start Screen, toggle between **Русский** and **English** to verify instant UI translation, reload the page to confirm the selected language persists, and verify all controls remain responsive.

**Acceptance Scenarios**:

1. **Given** the Start Screen is displayed, **When** the player clicks the **Русский** language option, **Then** all visible Start Screen text (title/tagline, story, cat cards, room names, difficulty levels, mode buttons, and controls legend) switches immediately to natural Russian.
2. **Given** the player selects **Русский**, **When** the browser tab is reloaded, **Then** the game opens directly in Russian without resetting back to English.
3. **Given** the player is in Russian mode, **When** the player clicks **English**, **Then** the interface cleanly switches back to English.

---

### User Story 2 - Full Russian Gameplay HUD, Overlays & Arena Callouts (Priority: P1)

Throughout an entire match in Russian mode—from the Start Screen and Online Lobby through active gameplay, Pause overlay, and End-of-Round celebration—every label, status message, button, and floating arena callout appears in warm, clear Russian (including room names, bot tags, timer label, pause/resume buttons, victory messages for Пухля and Тесла, and floating event callouts like `+5`, `+3`, shield, and tangle alerts).

**Why this priority**: Partial translation would break immersion; complete Russian coverage across HUD, overlays, and in-game callouts ensures Mom can understand every moment of the game effortlessly.

**Independent Test**: Play a full 60-second round in Russian mode (testing pause, mess pickups, hazard tips, laser/box/cable events, and round end) and verify zero untranslated English strings appear during gameplay or overlays.

**Acceptance Scenarios**:

1. **Given** Russian mode is active during a match, **When** viewing the HUD, **Then** the timer label (`ВРЕМЯ`), player/bot/online tags (`ВЫ`, `БОТ`, `ОНЛАЙН`), and mobile dash button (`РЫВОК`) are displayed in Russian.
2. **Given** Russian mode is active, **When** pausing or finishing a round, **Then** the Pause overlay (`Пауза`, `Продолжить`, `Заново`, `В меню`) and End-of-Round screen (`Время вышло!`, `Пухля победил!`, `Тесла победила!`, `Ничья!`, `Сыграть ещё`, `Сменить режим`) display in warm, natural Russian.
3. **Given** Russian mode is active during gameplay events, **When** golden fish, laser pointer, cardboard box, hazard tip-overs, or bedroom cable tangles occur, **Then** floating arena callouts and room-join messages display in Russian.

---

### Edge Cases

- What happens in **Online Multiplayer** if the host uses Russian and the guest uses English (or vice versa)? Each player's UI renders in their own selected language cleanly, and synchronized event callouts map to the local player's active language.
- What happens if browser storage is unavailable or restricted? The language switcher still works for the current session without throwing errors.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The Start Screen MUST provide an accessible **Русский / English** language toggle that translates the interface immediately upon click.
- **FR-002**: The selected language MUST persist across browser reloads (gracefully falling back to in-memory default if storage is unavailable).
- **FR-003**: All Start Screen elements (story text, cat descriptions, room names, bot difficulty labels, mode buttons, room code input/buttons, lobby status, and controls legend) MUST be fully translated into natural Russian.
- **FR-004**: All in-game HUD labels, Pause overlay, End-of-Round screen (including win/tie subtitles for Пухля and Тесла), and touch controls MUST be fully translated into Russian when Russian is active.
- **FR-005**: In-game floating event callouts (e.g., golden fish, laser catch, box shield, puddle splash, milk spill, kibble, tangle, bonk) MUST display in the active language for both local and online matches.
- **FR-006**: All gameplay mechanics, physics, hitboxes, scoring, round duration (60 seconds), and online multiplayer functionality MUST remain completely unchanged.

### Key Entities

- **Locale Dictionary (`ru` / `en`)**: Structured translation map covering UI text, dynamic formatters (winner announcements, lobby waiting messages, room ready messages), and floating arena callouts.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of user-facing screens (Start, Online Lobby, HUD, Pause, End-of-Round) and gameplay event callouts render in Russian with zero leftover English strings when Russian is selected.
- **SC-002**: Language preference persists across 100% of page reloads in standard browsers and switches instantaneously (< 50 ms) without reloading the page.
- **SC-003**: Zero regressions in 1P vs Bot, Online Multiplayer, all 3 rooms, or 60 FPS performance.

## Assumptions

- Both **Русский** and **English** remain available via the toggle so anyone in the family can play in their preferred language.
- Cat names (**Пухля** and **Тесла**) are already in Russian across both languages.
