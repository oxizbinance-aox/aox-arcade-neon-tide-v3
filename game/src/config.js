// Tuning + palette for Neon Tide: Undertow.
// One place holds every number a designer would tweak: sizes, speeds, scores,
// wave shape, storm behaviour, upgrade tiers. Code reads these; it never
// hard-codes a magic number twice.

export const VIEW = { width: 1280, height: 720 };

export const PALETTE = {
  deepTop: '#141238',
  deepMid: '#1d1650',
  deepBottom: '#0a0824',
  diveTop: '#0b0626',
  diveBottom: '#05030f',
  moon: '#ffe9a8',
  moonGlow: 'rgba(255, 233, 168, 0.35)',
  player: '#3df3ff',
  playerGlow: 'rgba(61, 243, 255, 0.55)',
  bolt: '#d8fbff',
  boltGlow: 'rgba(61, 243, 255, 0.8)',
  ember: '#ff5a3c',
  emberCore: '#ffd23f',
  emberGlow: 'rgba(255, 90, 60, 0.55)',
  hunter: '#ff2e88',
  hunterGlow: 'rgba(255, 46, 136, 0.55)',
  darter: '#ff9f1c',
  darterGlow: 'rgba(255, 159, 28, 0.55)',
  core: '#ffd23f',
  coreGlow: 'rgba(255, 210, 63, 0.6)',
  gold: '#ffd23f',
  ink: '#eaf6ff',
  dim: '#9db8d6',
  danger: '#ff3b30',
  surge: '#7dff5e',
  card: '#171233',
  cardEdge: '#3df3ff',
};

export const PLAYER = {
  radius: 24,
  accel: 2600,
  maxSpeed: 430,
  drag: 0.86,
  fireInterval: 0.16,
  boltSpeed: 780,
  diveSpeedBonus: 1.25,
  invulnSeconds: 1.6,
  lives: 3,
};

export const EMBER = {
  drifterRadius: 22,
  hunterRadius: 24,
  darterRadius: 20,
  drifterSpeed: 55,
  hunterSpeed: 118,
  darterChargeSpeed: 520,
  baseScore: 100,
  contactDamage: 1,
};

export const CORE = {
  radius: 13,
  baseScore: 150,
  riskRadius: 120,
  riskMultiplier: 3,
  magnetRadius: 150,
};

export const COMBO = {
  perStep: 5,
  maxMultiplier: 5,
};

export const SURGE = {
  maxCharge: 100,
  perKill: 9,
  perCore: 12,
  duration: 4,
  fireRateMultiplier: 3,
  speedMultiplier: 1.35,
};

export const DIVE = {
  scoreMultiplier: 2,
  emberSpeedMultiplier: 1.35,
  deepLine: 470,
};

export const WAVES = {
  baseCount: 12,
  perWave: 2,
  stormEvery: 5,
  stormMultiplier: 1.6,
  hunterFromWave: 2,
  darterFromWave: 4,
  clearBonusPerWave: 500,
};

export const UPGRADES = [
  {
    id: 'fan',
    key: '1',
    name: 'FAN LANTERN',
    icon: 'fan',
    blurb: '+1 bolt in the fan — wider light',
    maxTier: 3,
  },
  {
    id: 'aegis',
    key: '2',
    name: 'AEGIS LANTERN',
    icon: 'shield',
    blurb: 'Absorb one hit — a free save',
    maxTier: 2,
  },
  {
    id: 'magnet',
    key: '3',
    name: 'TIDE MAGNET',
    icon: 'magnet',
    blurb: 'Tide-cores drift toward the skiff',
    maxTier: 3,
  },
  {
    id: 'keel',
    key: '4',
    name: 'SWIFT KEEL',
    icon: 'keel',
    blurb: '+12% speed — outrun the hunters',
    maxTier: 3,
  },
  {
    id: 'fuse',
    key: '5',
    name: 'LONG FUSE',
    icon: 'fuse',
    blurb: '+2s surge — the tide burns longer',
    maxTier: 2,
  },
];
