import {
  ARENA,
  BOX_EVENT,
  CAT_PROFILES,
  PHYSICS,
  ROOM_CONFIGS,
  ROUND,
  TOY_BALL,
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
    boxBuffTimer: 0,
    tangleTimer: 0,
    spinVelocity: 0,
    driftParticleTimer: 0,
    comboCount: 0,
    comboTimer: 0,
    aiRetargetTimer: 0,
    aiTargetMessId: null,
  };
}

function createInitialToys(roomConfig) {
  return (roomConfig.toys || []).map((t) => ({
    ...t,
    vx: 0,
    vy: 0,
    spin: 0,
    radius: t.kind === 'wand' ? 14 : t.kind === 'mouse' ? 10 : 8,
  }));
}

function getRoomConfig(roomId) {
  return ROOM_CONFIGS[roomId] || ROOM_CONFIGS.living;
}

function createInitialLaser() {
  return {
    active: false,
    x: ARENA.width * 0.5,
    y: ARENA.height * 0.5,
    vx: 0,
    vy: 0,
    targetX: ARENA.width * 0.5,
    targetY: ARENA.height * 0.5,
    retargetTimer: 0,
    activeTimer: 0,
    spawnTimer: 0,
  };
}

function createInitialBox() {
  return {
    active: false,
    x: ARENA.width * 0.5,
    y: ARENA.height * 0.5,
    radius: BOX_EVENT.radius,
    lifeTimer: 0,
    spawnTimer: 0,
  };
}

function createInitialBall(state) {
  const pos = state ? findWalkablePosition(state, TOY_BALL.radius + 8, ARENA.width * 0.5, ARENA.height * 0.72, 110, true) : null;
  return {
    x: pos ? pos.x : ARENA.width * 0.5,
    y: pos ? pos.y : ARENA.height * 0.74,
    vx: 0,
    vy: 0,
    radius: TOY_BALL.radius,
    spinAngle: 0,
    lastKickerId: null,
    hitCooldown: 0,
  };
}

export function createGameState(roomId = 'living') {
  const room = getRoomConfig(roomId);
  const state = {
    screen: 'start',
    mode: '1p',
    roomId: room.id,
    room,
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
    toys: createInitialToys(room),
    laser: createInitialLaser(),
    box: createInitialBox(),
    ball: null,
    tunnel: room.tunnel ? { ...room.tunnel } : null,
    rug: room.rug ? { ...room.rug } : null,
    obstacles: room.obstacles.map((obs) => ({ ...obs })),
    knockables: room.knockables.map((obj) => ({
      ...obj,
      tipped: false,
      cooldown: 0,
      tipAngle: 0,
    })),
    cables: (room.cables || []).map((c) => ({
      ...c,
      cooldown: 0,
    })),
    particles: [],
    pendingEvents: [],
  };
  state.ball = createInitialBall(state);
  return state;
}

export function resetMatchState(
  state,
  mode,
  selectedCatId = 'p1',
  botDifficulty = 'normal',
  roomId = state.roomId || 'living'
) {
  const room = getRoomConfig(roomId);
  state.screen = 'playing';
  state.mode = mode;
  state.roomId = room.id;
  state.room = room;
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
  state.tunnel = room.tunnel ? { ...room.tunnel } : null;
  state.rug = room.rug ? { ...room.rug } : null;
  state.obstacles = room.obstacles.map((obs) => ({ ...obs }));
  state.toys = createInitialToys(room);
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

  state.knockables = room.knockables.map((obj) => ({
    ...obj,
    tipped: false,
    cooldown: 0,
    tipAngle: 0,
  }));
  state.cables = (room.cables || []).map((c) => ({
    ...c,
    cooldown: 0,
  }));

  state.laser = createInitialLaser();
  state.box = createInitialBox();
  state.ball = createInitialBall(state);

  for (let i = 0; i < ROUND.initialMessCount; i += 1) {
    spawnMess(state);
  }
}

export function isWalkablePoint(x, y, margin, state, avoidTunnel = false) {
  const minX = ARENA.wallPadding + margin;
  const maxX = ARENA.width - ARENA.wallPadding - margin;
  const minY = ARENA.wallPadding + margin;
  const maxY = ARENA.height - ARENA.wallPadding - margin;

  if (x < minX || x > maxX || y < minY || y > maxY) {
    return false;
  }

  const tunnel = state.tunnel;
  if (
    avoidTunnel &&
    tunnel &&
    x + margin > tunnel.x &&
    x - margin < tunnel.x + tunnel.width &&
    y + margin > tunnel.y &&
    y - margin < tunnel.y + tunnel.height
  ) {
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

export function findWalkablePosition(
  state,
  margin,
  nearX = null,
  nearY = null,
  maxOffset = 95,
  avoidTunnel = false
) {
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

    if (isWalkablePoint(x, y, margin, state, avoidTunnel)) {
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
    const pool = state.room?.messKinds || STANDARD_MESS_KINDS;
    kind =
      Math.random() < rareChance
        ? 'rare'
        : pool[Math.floor(Math.random() * pool.length)];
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

const MAX_GAME_PARTICLES = 60;

export function spawnParticles(state, x, y, color, count = 8, floatingText = null) {
  for (let i = 0; i < count; i += 1) {
    if (state.particles.length >= MAX_GAME_PARTICLES) {
      state.particles.shift();
    }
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
    if (state.particles.length >= MAX_GAME_PARTICLES) {
      state.particles.shift();
    }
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
