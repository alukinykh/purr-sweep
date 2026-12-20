# Feature Specification: Cat Vacuum Living Room Arcade

**Feature Branch**: `001-cat-vacuum-arcade`

**Created**: 2026-12-20

**Status**: Draft

**Input**: User description: "A lightweight top-down 2D arcade game where two real-life cats—Пухля (male Munchkin, 5 kg, ginger-cream coat with white chest/muzzle/paws and signature 2-paw begging pose) and Тесла (female Munchkin, 3 kg, petite dilute calico: white chest/paws with grey-brown and warm ginger/peach patches)—ride robot vacuums around a living room and compete for treats by cleaning up the most messes within a 60-second round."

## Clarifications

### Session 2026-12-20

- Q: What art style should be used for the detailed design of the cats (Пухля and Тесла) and robot vacuums? → A: Detailed procedural 2D Canvas art (layered fluffy fur, whiskers, photo-accurate markings/stripes, animated ears/tail, and detailed robot vacuums).
- Q: Which robot vacuum details and animations should be visible in the arena while moving? → A: Full set (spinning front side-brushes, LiDAR turret with glowing LED ring, front bumper, and subtle motion trail).
- Q: Which live animations should be added to the cats (Пухля and Тесла) while riding? → A: Swaying fluffy tail, ear twitches, blinking expressive eyes, white paw socks, and whiskers.
- Q: How should cat selection (Пухля or Тесла) work in 1P vs Bot and 2P Online modes? → A: Selection on the Start Screen: in 1P the bot takes the other cat; in Online the host picks their cat and the guest automatically gets the other cat.
- Q: What should the "stop/pause game" feature do during a round (including 2P Online)? → A: Full Pause (`⏸` in HUD or `Esc`/`P`), freezing timer, movement, and spawning, with a Resume / Restart / Exit to Menu overlay; synchronized for both players in 2P Online.
- Q: How should knockback physics be calculated when the cats collide with each other on their vacuums? → A: Relative-velocity elastic impulse with light weight scaling (Пухля 5 kg vs Тесла 3 kg) plus a brief knockback slide without losing control.
- Q: How should bot difficulty be tuned in 1P vs Bot mode? → A: Easy / Normal / Hard difficulty selector on the Start Screen (defaulting to Normal, gentler than the original) with distinct bot speed and reaction tuning.
- Q: What perspective and level of detail should be used so the cats and vacuums do not look like simple circles? → A: 3/4 (2.5D) tilted perspective: volumetric vacuum body (thickness, bumper, dustbin seam, power button, vent grilles, spinning brushes) and an anatomical fluffy cat silhouette (face, cheek ruffs, white chest bib, short Munchkin paws, S-curved fluffy tail, and shading).
- Q: How should the new living room items (cat tunnel, feeder, water bowl, flower pots, and floor toys) interact with the vacuums? → A: Sofa, coffee table, and cat tree are solid obstacles; multiple flower pots, water bowl, and kibble feeder are knockable (+3 messes with cooldown); the white cat tunnel is pass-through with a gentle speed boost; floor toys (mouse, balls, feather wand) are non-blocking decor.
- Q: What additional living room interior details should be added? → A: Full cozy upgrade (balcony window sunlight beams on the floor, warm floor-lamp glow near the sofa, wicker cat house bed next to the cat tree, wood-grain floor texture & woven rug ornament, and 2.5D depth/shading on all furniture).
- Q: How should LAN invite links and Guest cat assignment work in 2P Online? → A: When Host creates a room, Copy Link uses the host's LAN IP (`http://<LAN_IP>:8080/?room=XXXX`) when opened on localhost so a second device on the same Wi-Fi connects to the same server; when the Guest opens the invite link or enters the room code, the Start Screen automatically switches/highlights the Guest's assigned cat (the opposite of the Host's chosen cat) and clearly displays who plays as whom.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Start Screen, Cat Selection & Mode Selection (Priority: P1)

A player launches the game and sees a start screen featuring the game title, the treat-competition premise (Пухля standing on two paws begging for food while Тесла gears up to race), selectable cat cards for **Пухля** (chunky 5 kg ginger-cream male Munchkin) and **Тесла** (petite 3 kg dilute-calico female Munchkin), and mode controls for **1P vs Bot**, **Create Online**, and **Join Online** (by room code or invite link). Selecting **1P vs Bot** starts the round immediately with the chosen cat; creating an online room displays a 4-character room code and shareable link until a second player joins.

**Why this priority**: Without the start screen, cat selection, and mode/room entry, players cannot choose their cat or enter solo or online gameplay.

**Independent Test**: Can be fully tested by opening the game, selecting either Пухля or Тесла, clicking **1P vs Bot** to verify the selected cat is player-controlled, and clicking **Create Online** / **Join Online** across two browser tabs to confirm room pairing starts the 60-second round.

**Acceptance Scenarios**:

1. **Given** the game is loaded, **When** the player views the start screen, **Then** the game title, selectable cards for **Пухля** and **Тесла**, and controls for **1P vs Bot**, **Create Online**, and **Join Online** are displayed.
2. **Given** the player selects a cat and bot difficulty (**Easy**, **Normal**, or **Hard**) on the start screen, **When** the player clicks **1P vs Bot**, **Then** the 60-second round starts with the player controlling the chosen cat and the AI bot controlling the other cat at the selected difficulty level.
3. **Given** the host selects a cat and clicks **Create Online**, **When** a second player joins via the 4-character room code or invite link, **Then** the 60-second round starts for both players with the host controlling their selected cat and the guest controlling the remaining cat.

---

### User Story 2 - Vacuum Movement, Physics & Controls (Priority: P1)

During an active round, players steer their cat-ridden robot vacuums around the living room. Vacuums accelerate and decelerate smoothly with slight inertia/drift, move at a consistent speed regardless of cardinal or diagonal direction, remain contained within the room walls, and bounce slightly apart when colliding with each other without getting stuck. In **1P vs Bot** mode, the player uses either WASD or Arrow keys while the AI steers the opposing cat toward the nearest mess. In **2P Online** mode, both the host and the guest independently control their assigned cat using WASD or Arrow keys from their own browsers.

**Why this priority**: Responsive, fair movement and collision physics are the core feel of an arcade game and are required for every other gameplay interaction.

**Independent Test**: Can be tested by starting both modes, pressing cardinal and diagonal movement keys, steering into walls and the opposing vacuum, and observing smooth drift, normalized diagonal speed, wall containment, clean bounce separation, AI pursuit of messes, and synchronized remote movement.

**Acceptance Scenarios**:

1. **Given** an active **1P vs Bot** round, **When** the player holds either WASD/Arrow keys on desktop or drags the on-screen virtual joystick on a touch device (including diagonal/360° directions), **Then** the player's selected cat accelerates smoothly in that direction with normalized speed, while the opposing cat's AI autonomously steers toward the nearest available mess.
2. **Given** an active **2P Online** round, **When** the host and guest use WASD/Arrow keys or mobile touch controls (virtual joystick + Dash button) on their respective devices, **Then** both vacuums move independently and stay synchronized across both screens.
3. **Given** a moving vacuum, **When** the player releases all movement keys, **Then** the vacuum decelerates smoothly with slight inertia/drift rather than stopping instantaneously.
4. **Given** a vacuum moving toward a room boundary, **When** it contacts a wall, **Then** it stays inside the walkable room area without clipping out of bounds.
5. **Given** both vacuums colliding, **When** one vacuum rams into the other at speed, **Then** the struck vacuum is knocked back along the collision normal using relative-velocity elastic impulse weighted lightly by cat mass (5 kg vs 3 kg), with both vacuums separating cleanly without getting stuck.

---

### User Story 3 - Mess Spawning, Cleaning & Scoring (Priority: P1)

Throughout the 60-second round, messes—such as fur tufts, spilled kibble, and paw prints—appear randomly on walkable floor areas every 1.5 to 2 seconds up to a maximum on-screen cap, never spawning inside furniture or walls. Each mess type has a distinct, detailed silhouette so players can recognize it immediately: **fur tufts** look like wispy multi-strand cat hair clouds, **spilled kibble** looks like crunchy star/fish-shaped pet food nuggets with crumbs, **paw prints** show a clear cat pad with four toe beans, and **rare messes** appear as a sparkling golden yarn ball / treat (`+2`). When a vacuum touches a mess, the mess is cleaned up, the player earns +1 point (or +2 points for rare messes), the HUD score updates immediately, and a visual/audio feedback effect plays.

**Why this priority**: Collecting messes to score points is the primary objective and win condition of the game.

**Independent Test**: Can be tested by observing mess spawn intervals and positions over a round, driving over standard and rare messes, and verifying point increments (+1 / +2), immediate HUD updates, screen cap enforcement, and feedback effects.

**Acceptance Scenarios**:

1. **Given** an active round, **When** 1.5 to 2 seconds elapse and the active mess count is below the screen cap, **Then** a new mess spawns on a walkable floor tile outside all walls and static obstacles.
2. **Given** messes are present on the floor, **When** the active mess count reaches the screen cap, **Then** no additional scheduled messes spawn until existing messes are cleaned.
3. **Given** a standard mess (fur tuft, spilled kibble, or paw print) on the floor, **When** a cat's vacuum touches it, **Then** the mess disappears, that player's score increases by +1, the HUD updates immediately, and a cleaning effect/sound plays.
4. **Given** a rare mess on the floor, **When** a cat's vacuum touches it, **Then** the mess disappears, that player's score increases by +2, the HUD updates immediately, and a cleaning effect/sound plays.

---

### User Story 4 - Room Obstacles & Knockable Hazards (Priority: P2)

The cozy living room contains detailed static obstacles (cream sofa with pillows, wooden coffee table with coasters/mug, grey multi-tier cat tree) that vacuums navigate around, interactive knockable hazards (multiple potted houseplants, a water bowl, and a kibble feeder) that tip over on high-speed impact and scatter 3 extra messes nearby (with a cooldown), a white fabric cat tunnel (with peekaboo hole) that vacuums can zoom straight through with a brief speed boost, and scattered floor toys (toy mouse, ball, feather wand) as homey non-blocking props.

**Why this priority**: Obstacles and knockable hazards add spatial variety, risk-reward decisions, and comeback opportunities, elevating the game beyond an empty box.

**Independent Test**: Can be tested by steering vacuums into static furniture to confirm solid collision, and colliding with the knockable object at both low and high speeds to verify tip-over behavior, 3-mess burst spawning, and cooldown enforcement.

**Acceptance Scenarios**:

1. **Given** an active round, **When** a vacuum collides with a static obstacle (sofa, coffee table, or cat tree), **Then** the vacuum is blocked from passing through the obstacle without getting stuck.
2. **Given** a knockable object is upright and off cooldown, **When** a vacuum hits it at or above the high-speed impact threshold, **Then** the object visually tips over and spawns 3 extra messes on nearby walkable floor areas.
3. **Given** a knockable object has just tipped over, **When** a vacuum hits it again during its cooldown period, **Then** it does not spawn additional messes until the cooldown expires.

---

### User Story 5 - Round Timer, HUD & End-of-Round Flow (Priority: P1)

During gameplay, a heads-up display (HUD) continuously shows Player 1's score, Player 2's score, the remaining round time counting down from 60 seconds to 0 seconds, and a Pause button (`⏸`, also triggered by `Esc` or `P`). Pausing freezes the countdown timer, vacuum movement, and mess spawning, and displays a pause overlay with **Resume**, **Restart**, and **Exit to Menu** buttons (synchronized for both players in **2P Online**). When the timer reaches 0, all vacuum movement stops, an end-of-round overlay announces the winner (or a tie) alongside final scores, and provides **Play Again** and **Change Mode** buttons. If **Пухля** wins, his end-screen avatar plays an animated 2-paw stand-up celebration; if **Тесла** wins, a warm purring sound effect and gentle purr animation play.

**Why this priority**: A clear timer, live score visibility, and complete end-of-round loop are essential for a playable arcade match.

**Independent Test**: Can be tested by letting a round count down from 60s to 0s, verifying movement freezes at 0s, checking winner/tie announcement accuracy, and testing both **Play Again** and **Change Mode** buttons.

**Acceptance Scenarios**:

1. **Given** an active round, **When** time elapses, **Then** the HUD updates Player 1 score, Player 2 score, and remaining time from `60` down to `0` seconds.
2. **Given** the timer reaches `0`, **When** the round ends, **Then** both vacuums stop moving, mess spawning stops, and an overlay displays the final scores and announces the winner (or a tie if scores are equal), playing Пухля's 2-paw stand-up animation if Пухля wins or a purring sound/visual if Тесла wins.
3. **Given** the end-of-round overlay is visible, **When** the player clicks **Play Again**, **Then** scores reset to `0`, the timer resets to `60` seconds, the room resets, and a new round starts immediately in the same mode.
4. **Given** the end-of-round overlay is visible, **When** the player clicks **Change Mode**, **Then** the player returns to the start screen to select a mode.
5. **Given** an active round, **When** a player clicks the Pause button (`⏸`) or presses `Esc` / `P`, **Then** the timer, movement, and mess spawning freeze (for both players in **2P Online**) and a pause overlay with **Resume**, **Restart**, and **Exit to Menu** is shown.

---

### Edge Cases

- What happens when both players reach the exact same score at 0 seconds? The end-of-round overlay announces a tie with both final scores clearly shown.
- What happens when a knockable object tips over near a wall or static obstacle? All 3 spawned messes must still be placed on valid walkable floor areas and never inside walls or furniture.
- What happens when the AI bot's target mess is cleaned by Player 1 mid-pursuit? The AI immediately retargets the next nearest available mess without stalling, or patrols/waits cleanly if no messes are currently on the floor.
- What happens if two vacuums collide while pinning each other against a wall or static obstacle? Collision resolution separates them cleanly without trapping either vacuum inside a wall, obstacle, or the other vacuum.
- What happens if a vacuum touches multiple messes on the same frame or in rapid succession? Each mess is cleaned once and awards its exact point value without double-counting.
- What happens if a player enters an invalid or full room code, or if an online opponent disconnects mid-round? The UI displays a clear error/disconnect notice and allows returning cleanly to the Start Screen.
- What happens if a player pauses and resumes repeatedly? The round timer, cooldowns, and mess spawn timer resume from their exact paused values without skipping time.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST present a Start Screen displaying the game title, the treat-begging premise, selectable cat cards for **Пухля** and **Тесла**, and controls for **1P vs Bot**, **Create Online**, and **Join Online** (room code / invite link).
- **FR-002**: System MUST support **1P vs Bot** mode with selectable bot difficulty (**Easy**, **Normal**, **Hard**, defaulting to **Normal**) where the player controls their selected cat using either WASD or Arrow keys and an AI opponent steers the remaining cat toward messes according to the chosen difficulty's speed and reaction tuning.
- **FR-003**: System MUST support **2P Online** mode where a host creates a room (receiving a 4-character code and a LAN-reachable shareable link using the host's local network IP when accessed via `localhost`), a guest joins from another tab or LAN device, the guest's Start Screen automatically switches/highlights their assigned cat (the opposite of the host's chosen cat), and both players control their assigned cats over the network using WASD or Arrow keys.
- **FR-004**: System MUST simulate vacuum movement with smooth acceleration, smooth deceleration (slight inertia/drift), normalized diagonal movement speed, surface-aware grip (higher traction on the center rug, slippery drift over spilled water puddles), a rechargeable Turbo Dash (`Space` / `Shift`, 0.22 s burst, 2.5 s cooldown), and drift dust clouds on sharp high-speed turns.
- **FR-005**: System MUST keep both vacuums inside the living room walls and resolve vacuum-to-vacuum collisions using elastic momentum impulse based on relative velocity and light mass weighting (5 kg vs 3 kg) with a brief cosmetic spin-out on heavy impacts so the struck cat knocks back cleanly without vacuums getting stuck.
- **FR-006**: System MUST spawn visually distinct, detailed messes—wispy multi-strand **fur tufts**, crunchy shaped **spilled kibble** with crumbs, 4-toe **paw prints**, and sparkling **rare** yarn/treat variants—at random intervals between 1.5 and 2.0 seconds up to a defined on-screen cap, strictly on walkable floor areas outside walls, obstacles, and a 65 px safety radius around both vacuums, with increased rare-mess frequency during the final 10 seconds ("Last 10s Fever") and a special **Golden Fish Treat (`+5` points)** drop at 30 s and 12 s remaining.
- **FR-007**: System MUST remove a mess upon vacuum contact, award +1 point for standard messes and +2 points for rare messes, track consecutive clean combos (within 2.2 seconds) with ascending audio pitch and `COMBO xN!` feedback, update the HUD score immediately with a pop animation, and trigger suction/cleaning particle feedback.
- **FR-008**: System MUST include detailed 2.5D static living room obstacles (cream sofa with pillows, wooden coffee table, grey cat tree with adjacent wicker cat house bed) that block vacuum movement and mess spawning, plus rich cozy room details (wood-grain oak floor with balcony sunlight beams, warm floor-lamp glow, patterned woven rug, interactive kickable floor toys that roll and bounce without slowing vacuums, and a pass-through white cat tunnel that gives a gentle speed boost).
- **FR-009**: System MUST include multiple knockable household objects (2–3 flower pots, water bowl, and kibble feeder) that tip over on high-speed vacuum impact, spawn 3 extra messes on nearby walkable floor areas (plus a temporary slippery water puddle when the water bowl tips), and enforce a cooldown before they can be knocked over again.
- **FR-010**: System MUST display a live HUD during gameplay showing Player 1 score, Player 2 score, and remaining round time counting down from 60 seconds to 0 seconds.
- **FR-011**: System MUST freeze vacuum movement at 0 seconds, display an end-of-round overlay announcing the winner or tie with final scores, play Пухля's animated 2-paw stand-up celebration when Пухля wins or a purring sound/visual when Тесла wins, and provide **Play Again** and **Change Mode** actions.
- **FR-012**: System MUST support pausing and resuming an active round via a HUD Pause button (`⏸`) or `Esc`/`P` key (freezing timer, movement, and mess spawning, and synchronizing pause/resume/restart/exit across both players in **2P Online**), offering **Resume**, **Restart**, and **Exit to Menu** actions.
- **FR-013**: System MUST present a brief pre-round countdown (`3 — 2 — 1 — MEOW!`) before vacuum movement and the 60-second timer begin, and play subtle countdown ticks during the final 5 seconds of the round.
- **FR-014**: System MUST provide tactile "juice" feedback including a brief screen shake on high-speed ramming (`BONK!`) or knockable tip-overs (`CRASH!` / `SPLASH!`), plus suction air particles near moving vacuum bumpers.
- **FR-015**: System MUST support mobile and tablet browsers with a responsive, scroll-locked layout (portrait and landscape) and on-screen multi-touch controls—a virtual analog joystick for 360° movement and a dedicated **Dash** button—automatically displayed on touch-capable devices for both **1P vs Bot** and **2P Online** modes.

### Key Entities *(include if feature involves data)*

- **Cat Racer**: Represents a cat and its robot vacuum; attributes include cat name, visual appearance/avatar, position, velocity, facing/drift state, control source (Player 1, Player 2, or Bot), and current score.
- **Mess**: Represents a cleanable floor item; attributes include type (fur tuft, spilled kibble, paw print, or rare variant), point value (+1 or +2), and floor position.
- **Obstacle**: Represents a static room furnishing (sofa, coffee table, cat tree) with a collision footprint that blocks movement and mess placement.
- **Knockable Object**: Represents an interactive room hazard (e.g., plant pot or water bowl) with position, tipped/upright state, impact speed threshold, and cooldown timer.
- **Match Session**: Represents a single 60-second round; tracks selected mode, remaining time, active messes, and winner/tie outcome.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Players can launch the game, select a mode, and begin controlling a vacuum within 2 clicks/actions from initial load.
- **SC-002**: Both vacuums maintain consistent, responsive movement with normalized diagonal speed (diagonal speed within 1% of cardinal speed) and zero instances of getting permanently stuck on walls, furniture, or each other.
- **SC-003**: 100% of spawned messes (both periodic and knockable-object bursts) appear exclusively on walkable floor areas with zero spawns inside walls or static obstacles.
- **SC-004**: Scoring, HUD updates, and audio/visual feedback occur immediately upon mess contact, with exact +1 / +2 point accounting matching the end-of-round final scores.
- **SC-005**: A full 60-second round completes cleanly at 0 seconds, transitions immediately to the end-of-round overlay, and allows starting a fresh round via **Play Again** or returning to mode selection via **Change Mode** in 1 click.
- **SC-006**: On mobile phones and tablets, players can open the game (or a LAN `?room=` invite link), select a cat/mode, and steer + dash simultaneously using multi-touch controls without accidental page scrolling or zoom.

## Assumptions

- **Online Room Multiplayer**: Two players can play together from separate browsers/devices via lightweight room-based networking (4-character room code or shareable `?room=` URL).
- **Out of Scope**: Public matchmaking/leaderboards, multiple rooms/maps, level editors, progression/shop systems, user accounts, and persistent player profiles remain excluded.
- **Audio Feedback**: Cleaning and impact sound effects are lightweight synthesized or bundled arcade sounds that do not require external network calls; if audio is muted or blocked by a browser until first click, clicking a mode button satisfies user-gesture activation.
- **Cat Details**: Player 1 is **Пухля** (male Munchkin, 5 kg, ginger-cream coat with white chest/muzzle/paws, pink nose, fluffy tail, noticeably larger/chunkier proportions, and a signature upright 2-paw begging pose on Start/End screens and brief flavor animations when idling or cleaning kibble) and Player 2 is **Тесла** (female Munchkin, 3 kg, dilute calico with white chest/paws/muzzle and grey-brown/warm ginger patches, green eyes, fluffy tail, noticeably smaller proportions). Both cats and their robot vacuums are rendered in a 3/4 (2.5D) tilted perspective with anatomical fluffy fur silhouettes (distinct head, cheek/neck ruffs, short Munchkin paws, S-curved fluffy tail, whiskers, blinking eyes, tabby/calico markings) and volumetric vacuum hardware (3D body thickness, front bumper gap, IR sensor window, dustbin seam, power button, vent grilles, glowing LiDAR turret, spinning side-brushes, and subtle motion trail). Gameplay hitboxes remain balanced and fair for both players.
