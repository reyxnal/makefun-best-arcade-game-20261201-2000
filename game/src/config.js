// LANTERNFALL ARENA - shared tuning constants for every module.

export const VIEW = { width: 1280, height: 720 };

export const COLORS = {
  night: '#06222b',
  nightDeep: '#03141b',
  grid: '#0d3d4a',
  lantern: '#ffd75e',
  lanternHot: '#fff3b0',
  playerBody: '#ffb703',
  playerRing: '#ffe9a3',
  bullet: '#fff7ae',
  enemyBullet: '#ff5d8f',
  chaser: '#ff5964',
  splitter: '#c77dff',
  mini: '#e0aaff',
  sniper: '#ff9f1c',
  orbiter: '#4cc9f0',
  telegraph: '#ff2e4d',
  oil: '#ffd75e',
  shield: '#80ffdb',
  bomb: '#ff70a6',
  hudText: '#ffffff',
  hudDim: '#9fd8e8',
  danger: '#ff2e4d',
};

export const PLAYER_TUNING = {
  radius: 16,
  speed: 275,
  dashSpeed: 920,
  dashSeconds: 0.18,
  dashCooldown: 1.1,
  dashInvulnerable: 0.3,
  fireInterval: 0.12,
  bulletSpeed: 760,
  bulletRadius: 6,
  hurtInvulnerable: 2.0,
  shieldInvulnerable: 1.4,
  knockback: 340,
  startLives: 3,
  startBombs: 1,
};

export const GRAZE = {
  reach: 34,
  resetReach: 86,
  maxMultiplier: 12,
  holdSeconds: 4.0,
  decayStepSeconds: 1.4,
  points: 10,
};

export const LIGHT = {
  startRadius: 430,
  shrinkPerWave: 16,
  minRadius: 215,
  oilRestore: 85,
  maxRadius: 470,
};

export const ENEMY_TUNING = {
  chaser: { radius: 17, hitPoints: 2, speed: 118, score: 50, label: 'CHASER' },
  splitter: { radius: 24, hitPoints: 3, speed: 74, score: 90, label: 'SPLITTER' },
  mini: { radius: 11, hitPoints: 1, speed: 165, score: 30, label: 'SPLITLING' },
  sniper: { radius: 18, hitPoints: 3, speed: 96, score: 130, label: 'SNIPER' },
  orbiter: { radius: 16, hitPoints: 2, speed: 150, score: 85, label: 'ORBITER' },
};

export const SNIPER_TUNING = {
  keepDistance: 335,
  telegraphSeconds: 0.95,
  cooldownSeconds: 1.7,
  bulletSpeed: 545,
  bulletRadius: 6,
};

export const PICKUP_TUNING = {
  radius: 17,
  lifetimeSeconds: 12,
  dropChance: 0.16,
};

export const WAVE_TUNING = {
  baseCount: 7,
  perWaveCount: 4,
  spawnInterval: 0.72,
  bannerSeconds: 2.1,
};

export function lightRadiusForWave(wave) {
  return Math.max(LIGHT.minRadius, LIGHT.startRadius - (wave - 1) * LIGHT.shrinkPerWave);
}
