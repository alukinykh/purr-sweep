# Feature Specification: Interactive Tabletop Spills & Cozy Living Room Details

**Feature Branch**: `004-table-spills-cozy-interior`

**Created**: 2026-12-20

**Status**: Draft

**Input**: User description: "давай добавим функцию при наезде на стол если там есть предметы то они могли падать на пол, например кофе опрокидывался как вода, листочки падали на пол что то в этом духе и давай добавим больше деталей в интерьер"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Tabletop Items Falling & Spilling on Table Bump (Priority: P1)

During a round, the living room coffee table holds recognizable everyday items—such as a coffee mug, a small decorative tabletop plant with leaves, and loose paper notes/pages. When a cat rides its robot vacuum hard enough into the coffee table, the table jolts and one of its resting items tumbles off onto the nearby floor: the coffee mug spills into a temporary slippery coffee puddle (behaving like a water spill) along with splattered drops, while fallen leaves or loose paper notes scatter onto nearby walkable floor tiles as cleanable messes worth points. Once an item has fallen, it visually disappears from the tabletop until a short cooldown restores it.

**Why this priority**: Turning the static coffee table into a playful, reactive physics moment directly fulfills the core gameplay request and creates fun risk-reward moments during the 60-second match.

**Independent Test**: Can be fully tested by driving a vacuum into the coffee table at low speed (verifying items stay put) and at high speed (verifying the coffee mug or leaves/notes visually tumble off the table, create a temporary slippery coffee puddle or cleanable floor messes on walkable tiles, trigger visual/audio feedback, and respect a reset cooldown).

**Acceptance Scenarios**:

1. **Given** an active round with items resting on the coffee table, **When** a cat's vacuum collides with the coffee table at or above the bump speed threshold, **Then** an available tabletop item is visibly knocked off the table toward the nearby walkable floor and the table shows brief impact shake/feedback.
2. **Given** the coffee mug is knocked off the table, **When** it lands on the adjacent floor, **Then** a temporary slippery coffee puddle appears on walkable floor space (slowing/sliding vacuums like a water puddle) along with nearby cleanable mess drops and splash feedback.
3. **Given** tabletop plant leaves or paper notes are knocked off the table, **When** they scatter onto the floor, **Then** 2–3 cleanable leaf or paper messes appear on nearby walkable floor tiles (each worth +1 point when vacuumed) with a brief falling/fluttering visual effect.
4. **Given** a tabletop item has just been knocked off, **When** a vacuum bumps the table again before the cooldown expires, **Then** the already-fallen item does not re-trigger until it resets after the cooldown.
5. **Given** a **2P Online** match, **When** either player knocks an item off the coffee table, **Then** both host and guest see the updated tabletop state, coffee puddle, scattered messes, and feedback in sync.

---

### User Story 2 - Richer Cozy Living Room Interior Details (Priority: P2)

The living room feels warmer, fuller, and more lived-in with richer interior details—such as a draped knit throw blanket and decorative pillows on the sofa, cozy perimeter furniture accents (e.g., low media/book shelf detail, woven basket, cozy slippers, scratching mat/pad, rug fringe/tassels, and warm sunlit accents)—while preserving clean visual contrast so messes, puddles, and cats remain immediately readable at arcade speed.

**Why this priority**: Enriching the living room interior makes the arena feel like a real cozy home for Пухля and Тесла without disrupting gameplay fairness or visual clarity.

**Independent Test**: Can be tested by viewing the arena before and during a round to verify the added interior details render cleanly, do not block walkable paths outside existing furniture boundaries, and keep messes, puddles, and cats easy to spot.

**Acceptance Scenarios**:

1. **Given** the living room arena is displayed, **When** a player looks around the room, **Then** additional cozy home details (draped sofa blanket, textured cushions, rug fringe, perimeter home accents, and clearly visible tabletop props) are rendered with consistent depth and lighting.
2. **Given** a player steers around the enriched living room, **When** driving over decorative floor accents (such as rug fringe, sunlight beams, or flat mats), **Then** movement and collision boundaries remain identical to the existing arena so gameplay fairness is unaffected.

---

### Edge Cases

- What happens when a vacuum brushes against the coffee table slowly? Below the bump speed threshold, tabletop items stay upright (at most a tiny visual rattle) and no spill or mess spawns.
- What happens when the coffee table is bumped from a tight side near another obstacle? Spawned coffee puddles and fallen leaf/paper messes are always clamped to valid walkable floor coordinates outside all obstacles and walls.
- What happens when the active mess count is already at the normal spawn cap when leaves/notes fall? Like existing knockable hazards, tabletop spill bursts still spawn cleanly on the floor so the bump always feels rewarding.
- What happens when a round ends or restarts while a coffee puddle is active or tabletop items are knocked off? All tabletop items reset to upright on the table and all coffee puddles clear cleanly for the new match.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The coffee table MUST hold distinct, visible tabletop items (at minimum a coffee mug, a small leafy tabletop plant, and loose paper notes/pages) whose upright vs. knocked-off state is visually reflected on the table.
- **FR-002**: Colliding with the coffee table at or above a high-speed bump threshold MUST knock an available tabletop item onto the adjacent walkable floor, accompanied by brief impact feedback (shake/particles/sound).
- **FR-003**: Knocking off the coffee mug MUST create a temporary slippery coffee puddle on walkable floor space (matching the slippery puddle behavior of spilled water, visually styled as coffee) plus nearby cleanable drops.
- **FR-004**: Knocking off tabletop leaves or paper notes MUST scatter 2–3 cleanable leaf/paper messes onto nearby walkable floor tiles (worth +1 point each when cleaned), visually distinct from fur/kibble/paw prints.
- **FR-005**: Each knocked-off tabletop item MUST enforce a cooldown period before respawning on the table so repeated rapid bumps cannot spam infinite spills or messes.
- **FR-006**: All tabletop spills, coffee puddles, and fallen messes MUST synchronize between host and guest in **2P Online** mode and reset cleanly on round restart.
- **FR-007**: The living room arena MUST include richer cozy interior details (sofa throw blanket & pillows, rug fringe/tassels, cozy perimeter/floor accents, and detailed tabletop props) without altering existing solid furniture collision footprints or obscuring messes and cats.
- **FR-008**: Existing cat physics, hitboxes, movement speeds, scoring rules, round duration (60 seconds), and AI core behavior MUST remain balanced and unchanged.

### Key Entities

- **Tabletop Item**: A destructible/knockable prop resting on the coffee table, with type (`coffee` | `leaves` | `notes`), local position on the table, upright/fallen state, cooldown timer, and brief fall animation state.
- **Spill Puddle (Extended)**: Existing temporary slippery floor puddle extended with a visual `kind` (`water` | `coffee`) so coffee spills look distinct from water bowl splashes while sharing slippery floor physics.
- **Fallen Tabletop Mess (Extended)**: Existing floor mess extended with visual types for fallen `leaf` and `paper` scraps (standard +1 point pickups).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of high-speed coffee table bumps (when at least one tabletop item is upright) visibly knock an item off the table and spawn its corresponding floor effect (coffee puddle or 2–3 leaf/paper messes) on valid walkable tiles.
- **SC-002**: 0% of low-speed table brushes trigger spills, and 0% of fallen items or coffee puddles spawn clipped inside furniture or outside room walls.
- **SC-003**: In **2P Online** mode, tabletop item states, coffee puddles, and fallen messes remain visually synchronized on both host and guest screens.
- **SC-004**: Enriched living room interior details maintain smooth 60 FPS gameplay and preserve 100% of existing obstacle collision boundaries and 60-second round rules.

## Assumptions

- The coffee table remains a solid static obstacle in the center of the living room; bumping its outer edge at high speed triggers tabletop item falls without letting vacuums drive through the table.
- Coffee puddles share the same duration and slippery feel as existing water bowl puddles so gameplay feel stays intuitive and consistent.
- New interior details (rug tassels, sofa throw blanket, perimeter shelf/basket/slippers/scratcher mat) are non-blocking visual enhancements that do not shrink walkable floor space.
