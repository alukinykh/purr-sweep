export const ARENA = {
  width: 960,
  height: 600,
  wallPadding: 14,
};

export const ROUND = {
  durationSeconds: 60,
  countdownSeconds: 1.8,
  spawnIntervalMin: 1.5,
  spawnIntervalMax: 2.0,
  feverSpawnIntervalMin: 1.15,
  feverSpawnIntervalMax: 1.55,
  maxMesses: 18,
  rareMessChance: 0.16,
  feverRareMessChance: 0.34,
  initialMessCount: 5,
  comboWindowSeconds: 2.2,
  safeSpawnRadiusFromVacuum: 65,
  goldenFishTimes: [30, 12],
};

export const PHYSICS = {
  vacuumRadius: 24,
  acceleration: 980,
  maxSpeed: 295,
  drag: 5.4,
  wallBounce: 0.35,
  obstacleBounce: 0.3,
  vacuumBounceImpulse: 145,
  dashDuration: 0.22,
  dashCooldown: 2.5,
  dashSpeedMultiplier: 1.85,
  puddleDuration: 5.5,
  puddleRadius: 44,
  maxDt: 0.05,
};

export const RUG_AREA = {
  x: 290,
  y: 182,
  width: 380,
  height: 236,
};

export const BOT_DIFFICULTIES = {
  easy: {
    label: 'EASY',
    speedScale: 0.62,
    retargetInterval: 0.75,
    rareBias: 1.0,
    wanderStrength: 0.24,
  },
  normal: {
    label: 'NORMAL',
    speedScale: 0.78,
    retargetInterval: 0.35,
    rareBias: 0.92,
    wanderStrength: 0.08,
  },
  hard: {
    label: 'HARD',
    speedScale: 0.96,
    retargetInterval: 0.08,
    rareBias: 0.8,
    wanderStrength: 0.0,
  },
};

export const CAT_PROFILES = {
  p1: {
    id: 'p1',
    name: 'Пухля',
    weightLabel: '5 kg Munchkin',
    mass: 5,
    visualScale: 1.1,
    begOnIdleSeconds: 1.1,
    begOnKibbleSeconds: 1.1,
    appearance: {
      furMain: '#e5a462',
      furLight: '#f3cb99',
      furWhite: '#fffaf2',
      nose: '#ea8d8d',
      eyes: '#7aa874',
      vacuumBody: '#343840',
      vacuumRim: '#f09a4b',
      vacuumLed: '#ffb56b',
      accentColor: '#f09a4b',
    },
  },
  p2: {
    id: 'p2',
    name: 'Тесла',
    weightLabel: '3 kg Calico Munchkin',
    mass: 3,
    visualScale: 0.9,
    begOnIdleSeconds: 0,
    begOnKibbleSeconds: 0,
    appearance: {
      furMain: '#8e7f72',
      furGinger: '#e6a366',
      furWhite: '#fffaf3',
      nose: '#b86c52',
      eyes: '#7fc28a',
      vacuumBody: '#eef1f4',
      vacuumRim: '#4db6ac',
      vacuumLed: '#7be3d8',
      accentColor: '#5ec2b7',
    },
  },
};

export const STATIC_OBSTACLES = [
  {
    id: 'sofa',
    label: 'Sofa',
    x: 68,
    y: 74,
    width: 196,
    height: 84,
    style: {
      base: '#f1ece1',
      cushion: '#e4dccb',
      border: '#c7bca8',
    },
  },
  {
    id: 'coffee-table',
    label: 'Coffee Table',
    x: 404,
    y: 248,
    width: 152,
    height: 92,
    style: {
      base: '#b98352',
      top: '#cf9866',
      border: '#8c5d34',
    },
  },
  {
    id: 'cat-tree',
    label: 'Cat Tree & Wicker House',
    x: 738,
    y: 74,
    width: 152,
    height: 112,
    style: {
      base: '#8b8d91',
      platform: '#a8aaae',
      sisal: '#d9c5a0',
      border: '#636569',
    },
  },
];

export const CAT_TUNNEL = {
  id: 'cat-tunnel',
  x: 392,
  y: 66,
  width: 176,
  height: 62,
  boostMultiplier: 1.24,
  boostDuration: 0.45,
};

export const FLOOR_TOYS = [
  { kind: 'mouse', x: 245, y: 278, angle: 0.45 },
  { kind: 'ball', x: 645, y: 418, color: '#e87a64', stripe: '#ffd166' },
  { kind: 'wand', x: 642, y: 205, angle: -0.55 },
  { kind: 'ball', x: 162, y: 382, color: '#6cb8d4', stripe: '#fff8f0' },
];

export const KNOCKABLE_OBJECTS = [
  {
    id: 'plant-pot-1',
    kind: 'plant',
    variant: 'monstera',
    label: 'Plant Pot',
    x: 112,
    y: 482,
    radius: 21,
    tipSpeedThreshold: 170,
    cooldownDuration: 8.0,
    burstCount: 3,
  },
  {
    id: 'plant-pot-2',
    kind: 'plant',
    variant: 'flowers',
    label: 'Flower Pot',
    x: 306,
    y: 122,
    radius: 19,
    tipSpeedThreshold: 170,
    cooldownDuration: 8.0,
    burstCount: 3,
  },
  {
    id: 'plant-pot-3',
    kind: 'plant',
    variant: 'fern',
    label: 'Corner Plant',
    x: 848,
    y: 484,
    radius: 21,
    tipSpeedThreshold: 170,
    cooldownDuration: 8.0,
    burstCount: 3,
  },
  {
    id: 'water-bowl',
    kind: 'water',
    label: 'Water Bowl',
    x: 848,
    y: 312,
    radius: 18,
    tipSpeedThreshold: 160,
    cooldownDuration: 8.0,
    burstCount: 3,
  },
  {
    id: 'kibble-feeder',
    kind: 'feeder',
    label: 'Kibble Feeder',
    x: 302,
    y: 492,
    radius: 20,
    tipSpeedThreshold: 160,
    cooldownDuration: 8.0,
    burstCount: 3,
  },
];
