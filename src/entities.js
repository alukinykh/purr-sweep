import {
  ARENA,
  CAT_PROFILES,
  FLOOR_TOYS,
  KNOCKABLE_OBJECTS,
  PHYSICS,
  ROUND,
  STATIC_OBSTACLES,
} from './config.js';

let nextMessId = 1;

export function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}

export function createCatVacuum(profile, controlType, x, y, angle) {
  return {
    id: profile.id,
    name: profile.name,
    mass: profile.mass || 4,
    visualScale: profile.visualScale,
    appearance: profile.appearance,
    controlType,
    x,
    y,
    vx: 0,
    vy: 0,
    angle,
    radius: PHYSICS.vacuumRadius,
    score: 0,
    idleTimer: 0,
    begTimer: 0,
    tunnelBoostTimer: 0,
    dashTimer: 0,
    dashCooldown: 0,
    spinVelocity: 0,
    driftParticleTimer: 0,
    comboCount: 0,
    comboTimer: 0,
    aiRetargetTimer: 0,
    aiTargetMessId: null,
  };
}

function createInitialToys() {
  return FLOOR_TOYS.map((t) => ({
    ...t,
    vx: 0,
    vy: 0,
    spin: 0,
    radius: t.kind === 'wand' ? 14 : t.kind === 'mouse' ? 10 : 8,
  }));
}

export function createGameState() {
  return {
    screen: 'start',
    mode: '1p',
    selectedCatId: 'p1',
    botDifficulty: 'normal',
    timeRemaining: ROUND.durationSeconds,
    countdownTimer: 0,
    lastTickSecond: 0,
    shakeTimer: 0,
    shakeIntensity: 0,
    spawnTimer: 0,
    nextSpawnInterval: randomBetween(ROUND.spawnIntervalMin, ROUND.spawnIntervalMax),
    maxMesses: ROUND.maxMesses,
    goldenFishDropped: [],
    vacuums: [
      createCatVacuum(CAT_PROFILES.p1, 'p1', 165, 315, 0),
      createCatVacuum(CAT_PROFILES.p2, 'bot', 795, 315, Math.PI),
    ],
    messes: [],
    puddles: [],
    toys: createInitialToys(),
    obstacles: STATIC_OBSTACLES.map((obs) => ({ ...obs })),
    knockables: KNOCKABLE_OBJECTS.map((obj) => ({
      ...obj,
      tipped: false,
      cooldown: 0,
      tipAngle: 0,
    })),
    particles: [],
    pendingEvents: [],
  };
}

export function resetMatchState(state, mode, selectedCatId = 'p1', botDifficulty = 'normal') {
  state.screen = 'playing';
  state.mode = mode;
  state.selectedCatId = selectedCatId;
  state.botDifficulty = botDifficulty;
  state.timeRemaining = ROUND.durationSeconds;
  state.countdownTimer = ROUND.countdownSeconds;
  state.lastTickSecond = 0;
  state.shakeTimer = 0;
  state.shakeIntensity = 0;
  state.spawnTimer = 0;
  state.nextSpawnInterval = randomBetween(ROUND.spawnIntervalMin, ROUND.spawnIntervalMax);
  state.goldenFishDropped = [];
  state.messes = [];
  state.puddles = [];
  state.toys = createInitialToys();
  state.particles = [];
  state.pendingEvents = [];

  const p1IsHost = selectedCatId === 'p1';
  let p1Control;
  let p2Control;

  if (mode === 'online') {
    p1Control = p1IsHost ? 'human' : 'remote';
    p2Control = p1IsHost ? 'remote' : 'human';
  } else {
    p1Control = p1IsHost ? 'human' : 'bot';
    p2Control = p1IsHost ? 'bot' : 'human';
  }

  state.vacuums = [
    createCatVacuum(CAT_PROFILES.p1, p1Control, 165, 315, 0),
    createCatVacuum(CAT_PROFILES.p2, p2Control, 795, 315, Math.PI),
  ];

  state.knockables = KNOCKABLE_OBJECTS.map((obj) => ({
    ...obj,
    tipped: false,
    cooldown: 0,
    tipAngle: 0,
  }));

  for (let i = 0; i < ROUND.initialMessCount; i += 1) {
    spawnMess(state);
  }
}

export function isWalkablePoint(x, y, margin, state) {
  const minX = ARENA.wallPadding + margin;
  const maxX = ARENA.width - ARENA.wallPadding - margin;
  const minY = ARENA.wallPadding + margin;
  const maxY = ARENA.height - ARENA.wallPadding - margin;

  if (x < minX || x > maxX || y < minY || y > maxY) {
    return false;
  }

  for (const obs of state.obstacles) {
    if (
      x + margin > obs.x &&
      x - margin < obs.x + obs.width &&
      y + margin > obs.y &&
      y - margin < obs.y + obs.height
    ) {
      return false;
    }
  }

  for (const knockable of state.knockables) {
    const dx = x - knockable.x;
    const dy = y - knockable.y;
    const minDist = knockable.radius + margin + 4;
    if (dx * dx + dy * dy < minDist * minDist) {
      return false;
    }
  }

  for (const cat of state.vacuums) {
    const dx = x - cat.x;
    const dy = y - cat.y;
    const minDist = ROUND.safeSpawnRadiusFromVacuum;
    if (dx * dx + dy * dy < minDist * minDist) {
      return false;
    }
  }

  return true;
}

export function findWalkablePosition(state, margin, nearX = null, nearY = null, maxOffset = 95) {
  const attempts = 45;
  for (let i = 0; i < attempts; i += 1) {
    let x;
    let y;
    if (nearX !== null && nearY !== null) {
      const theta = Math.random() * Math.PI * 2;
      const dist = randomBetween(34, maxOffset);
      x = nearX + Math.cos(theta) * dist;
      y = nearY + Math.sin(theta) * dist;
    } else {
      x = randomBetween(ARENA.wallPadding + margin, ARENA.width - ARENA.wallPadding - margin);
      y = randomBetween(ARENA.wallPadding + margin, ARENA.height - ARENA.wallPadding - margin);
    }

    if (isWalkablePoint(x, y, margin, state)) {
      return { x, y };
    }
  }
  return null;
}

const STANDARD_MESS_KINDS = ['fur', 'kibble', 'pawprint'];

export function spawnMess(state, options = {}) {
  const { forceKind = null, nearX = null, nearY = null, ignoreCap = false } = options;
  if (!ignoreCap && state.messes.length >= state.maxMesses) {
    return null;
  }

  const pos = findWalkablePosition(state, 18, nearX, nearY);
  if (!pos) {
    return null;
  }

  let kind = forceKind;
  if (!kind) {
    const isFever = state.timeRemaining <= 10;
    const rareChance = isFever ? ROUND.feverRareMessChance : ROUND.rareMessChance;
    kind =
      Math.random() < rareChance
        ? 'rare'
        : STANDARD_MESS_KINDS[Math.floor(Math.random() * STANDARD_MESS_KINDS.length)];
  }

  const points = kind === 'golden_fish' ? 5 : kind === 'rare' ? 2 : 1;
  const radius = kind === 'golden_fish' ? 18 : kind === 'rare' ? 16 : 14;
  const mess = {
    id: nextMessId++,
    kind,
    points,
    x: pos.x,
    y: pos.y,
    radius,
    age: 0,
  };

  state.messes.push(mess);
  return mess;
}

export function spawnParticles(state, x, y, color, count = 8, floatingText = null) {
  for (let i = 0; i < count; i += 1) {
    const angle = (Math.PI * 2 * i) / count + randomBetween(-0.25, 0.25);
    const speed = randomBetween(45, 125);
    state.particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      radius: randomBetween(2.5, 4.5),
      life: 0.42,
      maxLife: 0.42,
      color,
      text: null,
    });
  }

  if (floatingText) {
    state.particles.push({
      x,
      y: y - 10,
      vx: 0,
      vy: -38,
      radius: 0,
      life: 0.72,
      maxLife: 0.72,
      color,
      text: floatingText,
    });
  }
}
