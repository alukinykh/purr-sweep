# Feature Specification: Smooth Cat Pose Transitions

**Feature Branch**: `003-smooth-cat-pose-transitions`

**Created**: 2026-12-20

**Status**: Draft

**Input**: User description: "давай сделаем плавную анимацию когда коты меняют позы во время движения"

## Clarifications

### Session 2026-12-20

- Q: How should Пухля's 2-paw standing pose and in-round happy reactions behave during movement? → A: Reserve Пухля's upright 2-paw standing pose exclusively for the victory celebration when Пухля wins (never triggering a tall vertical silhouette snap during active riding). During active rounds, Пухля uses a seated happy pose matching his riding silhouette plus a joyful springy bounce and sparkles on mess collection.
- Q: How should movement animation feel smoother while riding and turning? → A: Combine all three refinements: (1) smooth acceleration/braking pitch and turn banking reactive to vacuum acceleration, (2) a gentler, slightly longer pose cross-fade (~0.24–0.28s) with wider speed hysteresis between idle and moving, and (3) softer left-right horizontal turn easing.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Smooth Pose Blending & Anti-Flicker Stability (Priority: P1)

When either cat (Пухля or Тесла) transitions between poses during a match—such as accelerating from sitting (`idle`) into riding (`move`), slowing back down to idle, reacting happily on mess collection (`happy`), or reacting with surprise on collision (`startled`)—the visual transitions smoothly between the outgoing and incoming poses instead of snapping abruptly in a single frame. When a cat hovers near the speed threshold between sitting and riding, the pose stays steady without jittering or flickering back and forth.

**Why this priority**: Eliminating abrupt single-frame pose swaps and boundary flickering is the core visual polish needed to make multi-pose cat illustrations feel alive during continuous movement.

**Independent Test**: Can be fully tested by starting a match, gently accelerating and decelerating across the idle/moving speed boundary, collecting a mess, and bumping an obstacle or opposing vacuum while observing smooth visual blending between poses and zero rapid pose flickering.

**Acceptance Scenarios**:

1. **Given** a cat is sitting in its `idle` pose on its robot vacuum, **When** the player accelerates into movement, **Then** the cat smoothly blends from the `idle` pose into the `move` pose over a brief, natural transition window rather than popping instantaneously.
2. **Given** a cat is moving at a speed close to the idle/moving boundary, **When** its speed fluctuates slightly, **Then** its pose does not rapidly flicker back and forth between `idle` and `move`.
3. **Given** a cat triggers a `happy` reaction (mess collection) or `startled` reaction (collision or hazard knock-over), **When** the reaction starts and later returns to `idle` or `move`, **Then** both entering and exiting the reaction pose transition smoothly using a silhouette-compatible seated pose (with Пухля's upright 2-paw standing pose reserved exclusively for his end-of-round victory celebration).

---

### User Story 2 - Smooth Directional Turns & Elastic Motion Cushioning (Priority: P2)

As a cat steers left, right, or reverses direction while riding its robot vacuum, its facing orientation turns smoothly rather than snapping instantaneously from left to right. Each pose change is accompanied by a subtle, natural squash-and-stretch cushion so shifting posture (for example, Пухля rising onto two paws or Тесла leaning into a turn) feels weightless, elastic, and lifelike while remaining anchored atop the vacuum.

**Why this priority**: Smooth horizontal turning and subtle elastic cushioning make the transition between distinct static illustrations read like continuous character animation.

**Independent Test**: Can be tested by steering in tight figure-eights and sudden left-right reversals during a round to verify smooth facing turns and subtle elastic bounce on pose switches without any change to steering responsiveness or hitboxes.

**Acceptance Scenarios**:

1. **Given** a cat is riding toward the right, **When** the player steers toward the left, **Then** the cat's facing direction eases smoothly across the turn rather than flipping abruptly in one frame.
2. **Given** a cat accelerates, brakes, turns, or changes from one pose to another (such as `idle` to `move`, or `move` to `happy`), **When** the motion or transition occurs, **Then** subtle acceleration/braking lean, turn banking, and elastic squash-and-stretch cushioning make the cat feel naturally perched and responsive atop its vacuum.

---

### Edge Cases

- What happens when a cat receives two rapid pose-changing events back-to-back (e.g., collecting a mess immediately followed by colliding with the other vacuum)? The ongoing transition smoothly redirects to the newest target pose without freezing, flashing, or leaving ghosted visuals behind.
- What happens when steering straight up or down where left/right horizontal velocity is near zero? The cat preserves its last facing direction cleanly without jittering left and right.
- What happens when a match pauses, restarts, or ends during a pose transition? Pose transition states reset cleanly on restart/new round without carrying stale mid-transition visuals into the next match.
- What happens if a cat only has a single fallback image or procedural fallback visual? Directional turning and motion cushioning still behave cleanly without visual errors.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The game MUST smoothly blend visual transitions whenever a cat switches between any two in-round poses (`idle`, `move`, `happy`, `startled`) over a gentle cross-fade (~0.24–0.28s for idle/move, ~0.16s for reactions) instead of swapping poses instantaneously in a single frame.
- **FR-002**: The pose selection logic MUST prevent rapid pose flickering near speed thresholds using wide enter/exit speed hysteresis and a brief minimum hold between non-urgent pose switches.
- **FR-003**: When a cat changes facing direction between left and right while moving, the game MUST smoothly ease the horizontal turn rather than snapping instantaneously, while keeping facing stable during near-vertical movement.
- **FR-004**: Motion and pose transitions MUST apply subtle, damped elastic cushioning (light squash/stretch and joyful bounce on mess collection) plus acceleration/braking lean and turn banking reactive to vacuum acceleration while keeping the cat visually anchored atop its robot vacuum.
- **FR-005**: Rapidly succeeding events (e.g., `happy` interrupted by `startled`) MUST cleanly redirect the active transition to the latest pose without ghosting, visual artifacts, or stuck states.
- **FR-006**: Пухля's upright 2-paw standing pose MUST be reserved exclusively for his end-of-round victory celebration (never snapping into a tall vertical silhouette during active gameplay); during active rounds, Пухля MUST use a silhouette-compatible seated `happy` pose when collecting messes.
- **FR-007**: All existing gameplay mechanics, physics, hitboxes, movement speeds, AI behavior, scoring rules, round timers, and game modes MUST remain completely unchanged.

### Key Entities

- **Cat Pose Transition State**: Per-cat transient visual state tracking the current target pose, previous outgoing pose, transition blend progress, smoothed horizontal facing factor, elastic transition impulse, and pose stability hold timer.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of in-round pose changes (`idle`, `move`, `happy`, `startled`) complete over a smooth, visible transition window (approximately 0.16–0.28 seconds) with silhouette-compatible poses and zero single-frame hard snaps; Пухля's 2-paw standing pose appears only on his victory celebration.
- **SC-002**: Sustained steering near the idle/moving speed threshold or straight up/down produces zero rapid pose or left/right facing flicker across a 60-second round.
- **SC-003**: Smooth pose transitions and directional turn easing maintain 60 FPS gameplay with zero measurable input lag or gameplay/physics changes.
- **SC-004**: All existing gameplay invariants (physics, hitboxes, speeds, AI, scoring, 60-second timer, 1P vs Bot and 2P Online modes) behave identically before and after the animation upgrade.

## Assumptions

- Both cats already have 4 distinct transparent-background pose illustrations (`idle`, `move`, `happy`, `startled`) plus procedural fallback visuals.
- Pose transitions are purely visual and are computed per frame on the client (including for both local and remote cats in 2P Online mode) without altering network snapshots or game physics.
- Transition durations should remain snappy (under 0.25 seconds) so expressive reactions (`happy` and `startled`) remain immediately readable at fast arcade speeds.
