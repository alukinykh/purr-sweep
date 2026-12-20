# Feature Specification: Selectable Room Arenas (Living Room, Kitchen & Bedroom)

**Feature Branch**: `007-selectable-room-arenas`

**Created**: 2026-12-20

**Status**: Draft

**Input**: User description: "Add selectable room arenas—Living Room, Kitchen, and Bedroom—to our existing 2D cat robot-vacuum arcade game, so players can choose a room before starting a match while keeping core round rules, scoring, cat profiles, and controls intact."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Room Selection, Replay & Online Room Sync (Priority: P1)

Before starting a match, players can choose one of three room arenas—**Living Room** (default), **Kitchen**, or **Bedroom**—directly on the Start Screen alongside existing cat and mode selection. Starting a match loads the selected room's floor, obstacles, hazards, and themed messes. Clicking **Play Again** restarts the round in the same selected room, while returning to the menu lets players pick a different room. In **Online Multiplayer**, the host's selected room determines the arena for both players.

**Why this priority**: Players must be able to pick a room, play in it, replay in it, and have online opponents load the exact same arena before any room-specific mechanics can be enjoyed.

**Independent Test**: Can be fully tested by selecting each of the 3 rooms on the Start Screen, starting a **1P vs Bot** match to verify the chosen room loads, clicking **Play Again** to confirm it stays in that room, returning to the menu to switch rooms, and creating/joining an **Online Multiplayer** room to confirm both host and guest load the host's chosen room.

**Acceptance Scenarios**:

1. **Given** the Start Screen is open, **When** the player views the arena options, **Then** **Living Room** (selected by default), **Kitchen**, and **Bedroom** are selectable alongside cat and mode controls.
2. **Given** the player selects a room and starts a match, **When** the round ends and the player clicks **Play Again**, **Then** the new round restarts in the same selected room; clicking **Change Mode** / returning to the menu allows selecting a different room.
3. **Given** an **Online Multiplayer** match where the host selects **Kitchen** or **Bedroom**, **When** a guest joins the room, **Then** both host and guest play in the host's selected room with synchronized obstacles, hazards, and messes.

---

### User Story 2 - Living Room (Classic) & Kitchen (Slippery Tiles) (Priority: P1)

Selecting **Living Room** preserves the classic living room layout, furniture obstacles (sofa, coffee table, cat tree, cat tunnel), knockable hazards, floor friction, and messes unchanged. Selecting **Kitchen** places the cats on a tiled kitchen floor with lower surface friction so vacuums drift and slide noticeably more on turns and collisions, navigating around kitchen-themed static obstacles (kitchen island/table, counters/fridge along edges), knockable water bowls that spill temporary water puddles on high-speed impact, and spilled milk messes/puddles fitting the kitchen theme.

**Why this priority**: Preserving the classic Living Room while delivering the distinct slippery-tile physics and themed hazards of the Kitchen proves multi-room differentiation immediately.

**Independent Test**: Can be tested by playing a round in **Living Room** to verify classic layout and handling, then switching to **Kitchen** to verify tiled floor visuals, increased drift/slide on turns and collisions, kitchen obstacles, knockable water bowls spilling puddles, and spilled milk messes/puddles.

**Acceptance Scenarios**:

1. **Given** **Living Room** is selected, **When** a round runs, **Then** the classic living room layout, obstacles, hazards, floor friction, and messes behave identically to the existing game.
2. **Given** **Kitchen** is selected, **When** a cat vacuum turns or collides on the tiled floor, **Then** lower surface friction causes noticeably longer drift and slide compared to the Living Room.
3. **Given** **Kitchen** is selected, **When** a vacuum hits a kitchen water bowl at high speed, **Then** it tips over and spills a temporary puddle nearby, while spilled milk messes/puddles appear on walkable kitchen floor areas.

---

### User Story 3 - Bedroom (Cozy Clutter, Socks & Charging Cables) (Priority: P2)

Selecting **Bedroom** places the cats in a cozy bedroom with bedroom-themed static obstacles (a large bed, nightstand/dresser) arranged with open pathways around them, scattered socks as cleanable themed messes (+1 point), and floor charging cables as hazards. Driving over an active charging cable tangles the robot vacuum for 1 second—temporarily slowing its movement with a clear visual/audio tangle indicator—followed by a brief per-cable cooldown so a cat does not immediately get re-tangled on the same cable. In **1P vs Bot** mode, the AI bot navigates around each room's unique obstacles and avoids active hazards like charging cables when possible.

**Why this priority**: The Bedroom introduces a unique hazard mechanic (charging-cable tangle) and distinct obstacle geometry that tests AI pathing and adds strategic variety.

**Independent Test**: Can be tested by starting a **Bedroom** match, steering around the bed and nightstand/dresser, cleaning scattered sock messes, driving over a charging cable to observe the 1-second tangle slowdown, visual/audio indicator, and per-cable cooldown, and observing the AI bot navigating around obstacles and avoiding active cables.

**Acceptance Scenarios**:

1. **Given** **Bedroom** is selected, **When** a round runs, **Then** a large bed and nightstand/dresser appear with clear walkable pathways around them, and scattered socks spawn as cleanable messes (+1 point).
2. **Given** an active floor charging cable in the **Bedroom**, **When** a cat vacuum drives over it, **Then** the vacuum becomes tangled for 1 second with reduced movement speed and a clear visual/audio tangle indicator, and that cable enters a brief cooldown before it can tangle again.
3. **Given** **1P vs Bot** mode in **Kitchen** or **Bedroom**, **When** the AI bot pursues targets, **Then** it navigates cleanly around that room's static obstacles and steers around active hazards like charging cables when possible.

---

### Edge Cases

- What happens when messes, power-ups (Laser Pointer, Cardboard Box, Toy Ball), or knockable splashes spawn in **Kitchen** or **Bedroom**? All spawn checks validate against the active room's static obstacles and room walls so nothing spawns inside furniture or out of bounds.
- What happens if a vacuum is already tangled on a charging cable and touches it again before leaving? The per-cable cooldown (and active tangle guard) prevents infinite re-tangling on the same spot.
- What happens when switching rooms between matches? Cached static room backgrounds, obstacles, puddles, cables, and messes reset cleanly so no previous room's furniture or hazards bleed into the next round.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The Start Screen MUST allow players to select one of 3 curated rooms—**Living Room** (default), **Kitchen**, or **Bedroom**—alongside existing cat and mode selection.
- **FR-002**: Clicking **Play Again** MUST restart the match in the currently selected room; returning to the menu MUST allow selecting a different room.
- **FR-003**: In **Online Multiplayer**, the host's selected room MUST determine the arena for both host and guest, with room ID, obstacles, hazards, and messes synchronized.
- **FR-004**: **Living Room** MUST preserve the existing classic living room layout, obstacles, knockables, floor friction, and messes unchanged.
- **FR-005**: **Kitchen** MUST feature a tiled floor with lower surface friction (increasing drift/slide on turns and collisions), kitchen-themed static obstacles (kitchen island/table, counters/fridge along edges), knockable water bowls that spill temporary puddles on high-speed impact, and spilled milk messes/puddles.
- **FR-006**: **Bedroom** MUST feature bedroom-themed static obstacles (large bed, nightstand/dresser) with open walkable pathways, scattered socks as cleanable messes, and floor charging cables that tangle a vacuum for 1 second (slowing movement with a clear visual/audio indicator) followed by a brief per-cable cooldown.
- **FR-007**: Messes, interactive events (Laser Pointer, Cardboard Box, Toy Ball), and knockable splashes MUST NEVER spawn inside the active room's static obstacles or outside room bounds.
- **FR-008**: In **1P vs Bot** mode, the AI bot MUST navigate around the active room's static obstacles and avoid active hazards such as charging cables when possible.
- **FR-009**: Core round rules (60-second timer), scoring rules, cat profiles, and controls MUST remain intact; no custom room editor or procedural room generation is included.

### Key Entities

- **Room Definition**: Represents one of the 3 curated arenas (`living`, `kitchen`, `bedroom`), defining its display name, floor friction/drift parameters, static obstacles, knockable objects, floor cables (for Bedroom), themed mess pool, and visual theme.
- **Charging Cable Hazard**: Bedroom floor hazard with position, radius/span, per-cable `cooldown` timer, and visual tangle state.
- **Cat Tangle State**: Per-vacuum `tangleTimer` (`1.0s` when triggered by a charging cable) that temporarily reduces vacuum speed/acceleration and displays a tangle indicator.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Players can select any of the 3 rooms on the Start Screen, replay in the same room via **Play Again**, switch rooms from the menu, and play synchronized in **Online Multiplayer** in 100% of test runs.
- **SC-002**: **Kitchen** tiles produce measurably longer drift/slide than **Living Room**, and **Bedroom** charging cables apply a consistent 1-second tangle slowdown with per-cable cooldown protection.
- **SC-003**: 0% of messes, power-ups, or knockable splashes spawn inside static furniture or outside room walls in any of the 3 rooms.
- **SC-004**: All 3 rooms maintain smooth 60 FPS gameplay and preserve core 60-second round rules, scoring, cat profiles, and controls.

## Assumptions

- Existing game modes (**1P vs Bot** and **Online Multiplayer**) remain the active modes; room selection integrates directly into the existing Start Screen without adding a separate room-editor screen.
- Each room reuses the standard `960x600` arena dimensions and wall padding so controls and camera framing stay consistent across all 3 rooms.
