# Feature Specification: Lifelike Cat Visuals & Real Cat Audio

**Feature Branch**: `002-cat-vacuum-arcade`

**Created**: 2026-12-20

**Status**: Draft

**Input**: User description: "Upgrade the game visuals and audio to feature detailed, lifelike representations of our two real cats ([Cat 1 Name] and [Cat 2 Name]) and their real sounds, while keeping all existing gameplay mechanics, physics, scoring, and game modes completely unchanged."

## Clarifications

### Session 2026-12-20

- Q: What artistic style should be used to draw the likenesses of Пухля and Тесла from their photos? → A: Semi-realistic digital illustrations closely matching the real photos' fur texture, coat markings, and facial features, with a clean transparent background and full cat silhouette perched directly on the robot vacuum (not raw pasted photos or circular photo frames).
- Q: How many distinct illustrated poses should be prepared for each cat? → A: 4 distinct illustrated poses per cat (`idle` sitting, `move` leaning forward/riding, `happy` excited with Пухля's signature 2-paw stand, and `startled` on collision/hazard knock-over).
- Q: What expression and pose should Тесла have in her `happy` state? → A: Bright, wide-open sparkling green eyes with a gentle closed-mouth content expression (natural feline happiness, not an open cartoonish grin) and her fluffy calico tail raised/curled happily.
- Q: Should purring play as background ambience during active gameplay or only on victory? → A: No purring at all during active gameplay (never use purr clips as meow fallbacks on start, bump, or hazard knock-over); play the winning cat's real purring recording strictly when a cat wins at the end of the round (stopped immediately if the player leaves/restarts or mutes).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Lifelike Custom Cat & Vacuum Visuals with Graceful Fallback (Priority: P1)

When playing any game mode (solo vs. AI or online multiplayer), players see high-detail, lifelike visual representations of their two real cats sitting atop their robot vacuums instead of placeholder shapes. Each cat clearly shows which direction it is facing as it steers around the living room, retains a distinct player accent indicator so players can immediately tell who is who, and remains playable even if a custom cat image is missing or still loading by seamlessly displaying the existing fallback visuals.

**Why this priority**: Replacing the placeholder visuals with recognizable, lifelike representations of the two real cats—without ever blocking gameplay if an asset fails to load—is the core visual upgrade of this feature.

**Independent Test**: Can be fully tested by launching a round with custom cat artwork/photos present to verify detailed rendering, facing orientation, and player accent indicators, and then launching again with one or both custom cat images missing or slow to load to confirm the game starts immediately and renders cleanly with fallback visuals.

**Acceptance Scenarios**:

1. **Given** custom semi-realistic digital cat illustrations (drawn from the real photos with transparent backgrounds) are provided for both cats, **When** a round begins or is previewed on the start/end screens, **Then** each cat is rendered as a full illustrated silhouette perched directly on its robot vacuum rather than raw pasted photos or placeholder shapes.
2. **Given** a cat-ridden vacuum is moving or turning in any direction, **When** the player steers around the arena, **Then** the cat's visual clearly communicates its current facing direction and displays a distinct player accent indicator.
3. **Given** a custom cat image is missing, unreadable, or still loading when the game starts, **When** the player enters a match, **Then** gameplay is never blocked or delayed and the game renders cleanly using the existing fallback cat visuals.

---

### User Story 2 - Micro-Animations, Liveliness & Event Visual Feedback (Priority: P2)

While riding their robot vacuums, both cats and their vacuums exhibit subtle, lifelike motion—gentle body bobbing while moving, natural blinking or ear twitching, a swaying tail, rotating vacuum side-brushes, and a soft floor shadow beneath each vacuum. When key gameplay events occur, players see immediate visual feedback: a brief happy or excited reaction alongside dust/sparkle particles when cleaning up a mess, and a brief startled reaction when colliding with another vacuum or knocking over a hazard.

**Why this priority**: Micro-animations and reactive expressions bring the cats to life and make every collection, bump, and hazard knock-over feel responsive and rewarding while keeping gameplay mechanics untouched.

**Independent Test**: Can be tested by observing an idle and moving cat in a round to verify bobbing, blinking/ear twitches, tail sway, rotating side-brushes, and floor shadows, then cleaning a mess, bumping the other vacuum, and knocking over a hazard to observe excited/startled reactions and collection particles.

**Acceptance Scenarios**:

1. **Given** an active round, **When** the cats are riding or idling on their vacuums, **Then** subtle micro-animations are visible, including gentle body bobbing during movement, periodic blinking or ear twitching, tail sway, rotating vacuum side-brushes, and a soft floor shadow under each vacuum.
2. **Given** a cat's vacuum cleans up a standard or rare mess, **When** the mess is collected, **Then** the cat displays a brief happy or excited reaction and dust/sparkle particles appear at the collection point.
3. **Given** a cat collides with the opposing vacuum or knocks over a hazard, **When** the impact occurs, **Then** the affected cat displays a brief startled reaction before smoothly returning to its normal riding expression.

---

### User Story 3 - Real Cat Audio & Volume Controls (Priority: P2)

During gameplay, the game plays recorded real-life audio clips for each cat so players hear their actual cats' voices. Distinct meows play for each cat on key moments such as round start, vacuum collisions, and hazard knock-overs, while real recorded purring plays only when a cat wins the round (no background purring loop during active play). All cat sounds respect the game's existing mute and volume controls.

**Why this priority**: Hearing the real cats' distinct voices alongside their lifelike visuals completes the personal, authentic experience without altering any game rules.

**Independent Test**: Can be tested by starting a round, colliding with the other vacuum, and knocking over a hazard with sound enabled to verify distinct real audio clips for each cat, and then toggling mute or adjusting volume to confirm all new audio obeys user settings.

**Acceptance Scenarios**:

1. **Given** real audio recordings are provided for both cats and audio is unmuted, **When** a round starts, two vacuums collide, or a hazard is knocked over, **Then** the corresponding cat's distinct recorded meow plays.
2. **Given** a round ends with a winner and audio is unmuted, **When** the end-of-round victory screen appears, **Then** the winning cat's real purring recording plays (with no background purring during active gameplay) and stops immediately if the player restarts, returns to menu, or mutes.
3. **Given** the player toggles mute or adjusts the volume level, **When** any cat sound or ambient audio would play, **Then** it immediately respects the current mute state and volume level.
4. **Given** a real audio clip is missing or fails to load, **When** the triggering event occurs, **Then** gameplay continues uninterrupted and falls back to existing sound behavior or silence without errors.

---

### Edge Cases

- What happens when only one cat has custom artwork or audio clips and the other does not? The cat with custom assets uses them while the other seamlessly uses the existing fallback visuals and sounds.
- What happens if custom visual or audio assets take longer to load than the start screen? The game remains immediately interactive and swaps in or falls back gracefully without freezing or blocking round start.
- What happens when multiple sound-triggering events occur in rapid succession (e.g., rapid collisions or back-to-back mess pickups)? Audio playback remains clean without clipping, overlapping painfully, or degrading frame rate.
- What happens when a player pauses the game or a round ends while an ambient purr/vacuum hum or reaction is active? Ambient loops pause or stop immediately, and reactions reset cleanly on restart or next round.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The game MUST display semi-realistic digital illustrations (or multi-frame sprite sheets) drawn from the real photos of both cats—matching their fur texture, markings, and facial likeness with a clean transparent background and full silhouette perched directly on their robot vacuums—rather than raw pasted photos or placeholder shapes.
- **FR-002**: The custom cat visuals MUST clearly indicate each cat's current facing direction/orientation during movement and rotation.
- **FR-003**: Each cat-vacuum pair MUST display a distinct player accent indicator so players can unambiguously distinguish Cat 1 from Cat 2 at a glance.
- **FR-004**: The game MUST animate subtle, lifelike micro-motions for both cats and vacuums, including gentle body bobbing while riding, periodic blinking or ear twitching, tail sway, rotating vacuum side-brushes, and a soft floor shadow beneath each vacuum.
- **FR-005**: The game MUST display brief expressive visual reactions on key gameplay events by switching to the corresponding illustrated pose (`happy` on mess collection—Пухля's 2-paw stand and Тесла's bright open-eyed happy expression with closed mouth and cheerful raised fluffy tail—and `startled` on vacuum collision or hazard knock-over) alongside brief visual accents.
- **FR-006**: The game MUST emit dust/sparkle particles when a mess is cleaned up.
- **FR-007**: If any custom cat visual asset is missing, invalid, or still loading, the game MUST render cleanly using the existing fallback visuals without blocking or delaying gameplay.
- **FR-008**: The game MUST support playing recorded real-life audio clips per cat for key events, including distinct meows on round start, vacuum collision, and hazard knock-over.
- **FR-009**: The game MUST NOT play background purring ambience during active gameplay; instead, it MUST play the winning cat's real purring recording when a cat wins at the end of a round (stopping cleanly on restart, exit to menu, or mute).
- **FR-010**: All real cat audio clips and ambient sounds MUST obey the game's existing mute and volume controls, and MUST fail gracefully (falling back to existing audio or silence) if an audio clip is missing or fails to load.
- **FR-011**: All existing gameplay mechanics, physics, hitboxes, movement speeds, AI behavior, scoring rules, round timers, and game modes MUST remain completely unchanged.

### Key Entities

- **Cat Character Profile**: Represents each of the two real cats (Cat 1 and Cat 2), associating their display name, player accent color/indicator, custom visual asset(s) (with fallback), micro-animation state, reaction state, and per-cat real audio clips.
- **Visual Reaction & Particle Effect**: Transient visual state attached to a cat (e.g., happy/excited, startled) or a collection location (dust/sparkle burst) with a brief display duration that never alters physics or hitboxes.
- **Cat Audio Set**: Collection of recorded sound clips per cat (start meow, collision meow, hazard knock-over meow, optional purr/vacuum hum) governed by existing mute/volume state and cooldowns to prevent audio spam.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Both cats are immediately recognizable as lifelike representations of the two real cats with clear facing orientation and distinct player accent indicators across 100% of gameplay frames.
- **SC-002**: All five micro-animation/liveliness elements (riding bob, blinking/ear twitch, tail sway, rotating side-brushes, and soft floor shadow) are visibly active during gameplay without introducing noticeable frame drops or input lag.
- **SC-003**: 100% of mess collections trigger collection particles and a happy/excited reaction, and 100% of vacuum collisions and hazard knock-overs trigger a startled reaction within one frame of the event.
- **SC-004**: Missing or slow-loading custom images or audio clips result in zero gameplay crashes, zero blocked round starts, and clean fallback rendering/audio in 100% of test cases.
- **SC-005**: All existing gameplay invariants—round duration (60 seconds), scoring values (+1 standard, +2 rare), collision physics, hitboxes, movement speeds, AI behavior, and game modes (1P vs. Bot and 2P Online)—behave identically before and after the visual and audio upgrade.

## Assumptions

- The two real cats correspond to the game's two playable cat characters (currently named **Пухля** and **Тесла** in the existing game) and can be populated with the user's real cat photos/artwork and audio recordings.
- Existing mute and volume controls already exist or are part of the audio system and will govern the new real cat audio clips without requiring a separate audio settings redesign.
- Custom cat visual and audio assets will be supplied in standard web-compatible image and audio formats and placed in the game's asset locations (to be defined during planning).
- Gameplay balance, hitboxes, and collision radii remain decoupled from visual sprite dimensions so richer artwork and shadows never alter gameplay fairness.
