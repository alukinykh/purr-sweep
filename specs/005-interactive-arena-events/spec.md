# Feature Specification: Interactive Arena Events (Laser Pointer, Cardboard Box & Toy Ball)

**Feature Branch**: `005-interactive-arena-events`

**Created**: 2026-12-20

**Status**: Draft

**Input**: User description: "Add three playful interactive arena events—Laser Pointer, Cardboard Box, and Toy Ball—to our existing 2D cat robot-vacuum arcade game, keeping all core round rules, scoring, controls, and cat profiles intact."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Laser Pointer Chase (Priority: P1)

Every 15 seconds during an active 60-second round, a bright red laser dot appears on a walkable area of the living room floor and darts smoothly around the room for up to 7 seconds, staying inside room boundaries and steering clear of static furniture. Both cats race to catch it: in solo mode, the AI bot immediately treats the active laser dot as a high-priority target. The first cat vacuum to touch the dot catches it, earns +3 points, triggers a celebratory visual burst and sound effect, and the laser dot disappears until the next 15-second cycle.

**Why this priority**: The Laser Pointer is a signature cat behavior that creates high-energy, head-to-head races and meaningful +3 point comeback swings every 15 seconds.

**Independent Test**: Can be fully tested by starting a 1P vs Bot or multiplayer round, waiting for the 15-second laser spawn, observing smooth obstacle-free darting and AI pursuit, catching the dot to verify +3 points and celebratory feedback (or letting 7 seconds expire to verify despawn), and verifying the next cycle triggers 15 seconds later.

**Acceptance Scenarios**:

1. **Given** an active round, **When** a 15-second laser cycle elapses, **Then** a bright red laser dot spawns on a walkable floor tile outside static furniture and darts smoothly around the room for up to 7 seconds without entering walls or obstacles.
2. **Given** an active laser dot on the floor, **When** a cat's vacuum touches the laser dot, **Then** that player earns +3 points, a celebratory visual effect and sound play, and the laser dot disappears until the next 15-second cycle.
3. **Given** an active laser dot that is not caught within 7 seconds, **When** the 7-second window expires, **Then** the laser dot disappears cleanly until the next 15-second cycle.
4. **Given** a **1P vs Bot** match with an active laser dot, **When** the AI bot selects its target, **Then** the bot prioritizes chasing the active laser dot over standard messes.

---

### User Story 2 - Cardboard Box Power-Up (Priority: P2)

Every 20 seconds during an active round (provided no box is already on the floor), a cardboard box spawns in an open floor spot near the center of the living room, never overlapping static furniture or either cat vacuum. The first cat vacuum to drive into the box claims it and gains a 4-second power-up: a noticeable movement speed boost combined with a temporary shield that resists opponent knockback and slippery puddle slowdowns, displayed with a clear visual aura/badge around the empowered cat. If unclaimed within 10 seconds, or immediately upon being claimed, the box disappears until the next 20-second spawn cycle.

**Why this priority**: Cats love cardboard boxes, and a timed central power-up adds tactical positioning, speed plays, and puddle/knockback defense without altering core controls.

**Independent Test**: Can be tested by waiting for the 20-second box spawn near the center, verifying it never overlaps furniture or vacuums, driving into it to confirm the 4-second speed boost, knockback/puddle resistance, and visual aura/badge, and also leaving a box untouched for 10 seconds to confirm automatic despawn.

**Acceptance Scenarios**:

1. **Given** an active round with no cardboard box currently on the floor, **When** 20 seconds elapse, **Then** a cardboard box spawns in an open floor spot near the arena center without overlapping static furniture or vacuums.
2. **Given** an active cardboard box on the floor, **When** a cat vacuum drives into it, **Then** the box disappears and that cat receives a 4-second power-up granting a speed boost plus resistance to opponent knockback and puddle slowdowns, indicated by a clear visual aura/badge.
3. **Given** an active cardboard box that remains unclaimed for 10 seconds, **When** the 10-second lifetime expires, **Then** the box disappears cleanly until the next 20-second spawn cycle.

---

### User Story 3 - Rolling Toy Ball (Priority: P2)

A lightweight toy ball starts in an open spot on the living room floor at the beginning of each round and remains active for the entire match. When a cat vacuum collides with or dashes into the ball, the ball is kicked in the impact direction, rolling across the floor with momentum, gradually slowing due to floor friction, and bouncing cleanly off room walls and static obstacles. If a fast-moving ball strikes the opposing cat vacuum, it nudges that cat slightly off-course with a brief bump impulse and playful visual/audio feedback, without changing either player's score.

**Why this priority**: A persistent, physics-driven toy ball adds playful emergent chaos and skill-shot interactions between players throughout the entire 60-second round.

**Independent Test**: Can be tested by colliding with and dashing into the toy ball from different angles to verify directional kicks, momentum, gradual friction slowdown, wall/furniture bounces, and off-course knockback (with zero score change) when a fast-moving ball hits the opposing vacuum.

**Acceptance Scenarios**:

1. **Given** a round starts, **When** the arena initializes, **Then** a lightweight toy ball is placed on an open walkable floor spot and remains active for the full round.
2. **Given** the toy ball on the floor, **When** a cat vacuum collides with or dashes into it, **Then** the ball is kicked along the impact direction, rolls with momentum, slows gradually from friction, and bounces off room walls and static obstacles without getting stuck.
3. **Given** a fast-moving toy ball, **When** it strikes a cat vacuum, **Then** the struck vacuum receives a slight off-course bump impulse with playful visual/audio feedback, and neither player's score changes.

---

### Edge Cases

- What happens if a laser dot, cardboard box, or toy ball would spawn overlapping static furniture, walls, the cat tunnel, or a cat vacuum? Spawn placement validates walkable clearance so none of the three objects can spawn inside or become permanently trapped inside furniture, walls, or the cat tunnel.
- What happens if the toy ball gets wedged between a wall or static obstacle and a vacuum? Solid collision separation pushes the ball cleanly out into walkable space so it never becomes permanently stuck.
- What happens when a cat with an active Cardboard Box shield is hit by a fast-moving Toy Ball or enters a puddle? The shield resists opponent knockback and puddle slowdowns for the remaining 4-second duration while still allowing normal steering.
- What happens in Online Multiplayer (and 1P vs Bot / 2P Local if applicable) when these events occur or when a round restarts? All three events—laser position/catch, box spawn/claim/aura, and ball position/velocity/bumps—stay synchronized across players and reset cleanly on every round restart.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: During an active round, the system MUST spawn a bright red laser dot every 15 seconds on a walkable floor tile outside static obstacles and walls.
- **FR-002**: An active laser dot MUST dart smoothly across walkable floor areas for up to 7 seconds while staying within room bounds and avoiding static obstacles, and MUST disappear if uncaught after 7 seconds.
- **FR-003**: The first cat vacuum to touch an active laser dot MUST catch it, award +3 points to that player, trigger celebratory visual and audio feedback, and despawn the dot until the next 15-second cycle.
- **FR-004**: In **1P vs Bot** mode, the AI bot MUST recognize an active laser dot as a high-priority target.
- **FR-005**: Every 20 seconds during an active round (when no box is currently active), the system MUST spawn a cardboard box on an open floor spot near the arena center that does not overlap static furniture or vacuums, and MUST despawn it if unclaimed after 10 seconds.
- **FR-006**: The first cat vacuum to drive into an active cardboard box MUST claim it, removing the box and granting that cat a 4-second power-up that provides a movement speed boost, resistance to opponent knockback and puddle slowdowns, and a clear visual aura/badge.
- **FR-007**: A lightweight toy ball MUST start in an open floor spot at the beginning of each round and remain active throughout the round, rolling with momentum, decelerating from floor friction, and bouncing off room walls and static obstacles.
- **FR-008**: Colliding with or dashing into the toy ball MUST kick it in the impact direction; when a fast-moving ball hits the opposing cat vacuum, it MUST apply a slight off-course bump impulse with playful feedback without modifying either player's score.
- **FR-009**: None of the three interactive objects (laser dot, cardboard box, toy ball) MAY spawn inside or get permanently stuck inside static furniture, room walls, or the cat tunnel.
- **FR-010**: All three interactive events MUST function consistently across **1P vs Bot**, **2P Local** (if present), and **Online Multiplayer** modes, and MUST reset cleanly when a round restarts.
- **FR-011**: Existing core round rules (60-second timer), standard/rare mess scoring, player controls, cat profiles, and existing menus MUST remain intact without adding new game modes, menus, or event-toggle settings screens.

### Key Entities

- **Laser Pointer Event**: Represents the periodic laser dot (`active`, position, velocity/target waypoint, `activeTimer` up to 7s, `spawnCooldown` of 15s).
- **Cardboard Box Power-Up**: Represents the periodic central box (`active`, position, `lifeTimer` up to 10s, `spawnCooldown` of 20s) and per-cat `boxBuffTimer` (4s speed boost + knockback/puddle resistance).
- **Toy Ball**: Represents the persistent arena ball (`x`, `y`, `vx`, `vy`, `radius`, `lastKickedBy`, `spinAngle`) subject to floor friction, wall/obstacle bounces, and vacuum kick/bump impulses.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: In 100% of active rounds, the Laser Pointer spawns on schedule every 15 seconds (lasting up to 7 seconds), awards +3 points on catch, and is actively pursued by the AI bot in 1P mode.
- **SC-002**: In 100% of active rounds, the Cardboard Box spawns every 20 seconds when inactive, despawns after 10 seconds if unclaimed, and grants a 4-second speed boost + knockback/puddle resistance aura when claimed.
- **SC-003**: The Toy Ball remains active for 100% of each round, responds to vacuum kicks/dashes, bounces off walls and furniture without getting stuck, and nudges struck vacuums without altering scores.
- **SC-004**: 0% of Laser Pointer, Cardboard Box, or Toy Ball spawns occur inside static obstacles, walls, or the cat tunnel, and all three stay synchronized across online players and reset cleanly on round restart.

## Assumptions

- Existing game modes (**1P vs Bot** and **Online Multiplayer**) remain the active modes; no new menus or settings toggles are added.
- "2P Local" compatibility in the prompt is satisfied by ensuring the shared simulation/entity architecture works cleanly for all supported modes without requiring a new mode menu (per Out of Scope).
- The Cardboard Box shield resists opponent-to-opponent and toy-ball knockback as well as puddle slowdowns, while still allowing the empowered cat to steer, dash, and bounce off solid walls/furniture normally.
