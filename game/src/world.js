// Game state and rules: waves, scoring, graze risk, hits, pickups and game over.

import { COLORS, GRAZE, LIGHT, PLAYER_TUNING, VIEW, WAVE_TUNING, lightRadiusForWave } from './config.js';
import { clearEnemyBullets, createBullets, fireBullet, updateBullets } from './bullets.js';
import { createEnemies, damageEnemy, spawnEnemy, spawnPointAtEdge, updateEnemies } from './enemies.js';
import { wasPressed } from './input.js';
import { createParticles, spawnBurst, spawnGrazeSparks, spawnRing, updateParticles } from './particles.js';
import { createPickups, maybeDropPickup, spawnPickup, updatePickups } from './pickups.js';
import { createPlayer, playerIsInvulnerable, playerWantsToFire, resetPlayer, updatePlayer } from './player.js';
import { createRng, rngChance, rngShuffle } from './random.js';

const BEST_KEY = 'lanternfall-arena-best';

export function loadBestScore() {
  try {
    return Number(globalThis.localStorage?.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
}

export function saveBestScore(score) {
  try {
    globalThis.localStorage?.setItem(BEST_KEY, String(score));
  } catch {
    // Storage can be unavailable; the run still counts in memory.
  }
}

export function createWorld(seed) {
  return {
    seed,
    rng: createRng(seed),
    phase: 'title',
    time: 0,
    player: createPlayer(),
    enemies: createEnemies(),
    bullets: createBullets(),
    pickups: createPickups(),
    particles: createParticles(),
    score: 0,
    best: loadBestScore(),
    lives: PLAYER_TUNING.startLives,
    bombs: PLAYER_TUNING.startBombs,
    wave: 1,
    kills: 0,
    multiplier: 1,
    multiplierTimer: 0,
    multiplierDecay: 0,
    spawnQueue: [],
    spawnTimer: 0,
    spawnSide: 0,
    bannerText: '',
    bannerTimer: 0,
    lightRadius: LIGHT.startRadius,
    hitFlash: 0,
    hitStop: 0,
    shake: 0,
    lastHitCause: '',
    hitCauseTimer: 0,
    waveClearTimer: 0,
  };
}

export function waveComposition(wave, rng) {
  const total = WAVE_TUNING.baseCount + wave * WAVE_TUNING.perWaveCount;
  const kinds = [];
  for (let i = 0; i < total; i++) {
    const roll = rng();
    if (wave >= 4 && roll < 0.14) kinds.push('sniper');
    else if (wave >= 3 && roll < 0.32) kinds.push('orbiter');
    else if (wave >= 2 && roll < 0.52) kinds.push('splitter');
    else kinds.push('chaser');
  }
  return rngShuffle(rng, kinds);
}

export function startWave(world, wave, audio) {
  world.wave = wave;
  world.spawnQueue = waveComposition(wave, world.rng);
  world.spawnTimer = 0.4;
  world.bannerText = `WAVE ${wave}`;
  world.bannerTimer = WAVE_TUNING.bannerSeconds;
  world.lightRadius = Math.min(world.lightRadius, lightRadiusForWave(wave));
  if (wave > 1) world.lightRadius = lightRadiusForWave(wave);
  world.waveClearTimer = 0;
  audio.wave();
}

export function startGame(world, audio) {
  world.rng = createRng(world.seed);
  resetPlayer(world.player);
  world.enemies.length = 0;
  world.bullets.length = 0;
  world.pickups.length = 0;
  world.particles.length = 0;
  world.score = 0;
  world.lives = PLAYER_TUNING.startLives;
  world.bombs = PLAYER_TUNING.startBombs;
  world.kills = 0;
  world.multiplier = 1;
  world.multiplierTimer = 0;
  world.multiplierDecay = 0;
  world.lightRadius = LIGHT.startRadius;
  world.hitFlash = 0;
  world.hitStop = 0;
  world.shake = 0;
  world.lastHitCause = '';
  world.hitCauseTimer = 0;
  world.phase = 'playing';
  startWave(world, 1, audio);
}

export function addScore(world, basePoints) {
  world.score += basePoints * world.multiplier;
}

function registerGraze(world, x, y, audio) {
  world.multiplier = Math.min(GRAZE.maxMultiplier, world.multiplier + 1);
  world.multiplierTimer = GRAZE.holdSeconds;
  world.multiplierDecay = 0;
  world.score += GRAZE.points * world.multiplier;
  spawnGrazeSparks(world.particles, world.rng, x, y);
  if (world.multiplier >= 6) world.lastHitCause = `GRAZE x${world.multiplier}`;
  if (world.multiplier >= 6) world.hitCauseTimer = Math.max(world.hitCauseTimer, 0.7);
  audio.graze(world.multiplier);
}

function checkGraze(world, entity, audio) {
  const player = world.player;
  const dist = Math.hypot(entity.x - player.x, entity.y - player.y);
  const grazeDist = player.r + entity.r + GRAZE.reach;
  const hitDist = player.r + entity.r;
  if (dist > grazeDist + GRAZE.resetReach) entity.grazed = false;
  if (!entity.grazed && dist <= grazeDist && dist > hitDist && player.alive) {
    entity.grazed = true;
    registerGraze(world, (entity.x + player.x) / 2, (entity.y + player.y) / 2, audio);
  }
  return dist;
}

function killEnemy(world, enemy, audio, awardScore = true) {
  if (awardScore) addScore(world, enemy.score);
  world.kills += 1;
  spawnBurst(world.particles, world.rng, enemy.x, enemy.y, enemy.kind === 'splitter' ? COLORS.splitter : COLORS.lantern, enemy.kind === 'splitter' ? 22 : 13, 230, 0.5, 4);
  audio.kill();
  if (enemy.kind === 'splitter') {
    for (let i = 0; i < 2; i++) {
      const mini = spawnEnemy(world.enemies, 'mini', enemy.x + (i === 0 ? -14 : 14), enemy.y + (i === 0 ? 8 : -8), world.wave, world.rng);
      mini.vx = i === 0 ? -120 : 120;
      mini.vy = i === 0 ? 70 : -70;
    }
  }
  maybeDropPickup(world.pickups, world.rng, enemy.x, enemy.y);
}

function hurtPlayer(world, causeLabel, fromX, fromY, audio) {
  const player = world.player;
  if (playerIsInvulnerable(player) || !player.alive) return;
  const angle = Math.atan2(player.y - fromY, player.x - fromX);
  player.x += Math.cos(angle) * 26;
  player.y += Math.sin(angle) * 26;
  player.x = Math.max(player.r, Math.min(VIEW.width - player.r, player.x));
  player.y = Math.max(player.r, Math.min(VIEW.height - player.r, player.y));
  world.shake = Math.max(world.shake, 10);
  spawnBurst(world.particles, world.rng, player.x, player.y, COLORS.danger, 16, 260, 0.45, 4);

  if (player.shield) {
    player.shield = false;
    player.invulnerable = PLAYER_TUNING.shieldInvulnerable;
    world.lastHitCause = 'SHIELD SAVED YOU';
    world.hitCauseTimer = 1.6;
    audio.shieldSave();
    return;
  }

  world.lives -= 1;
  world.multiplier = 1;
  world.multiplierTimer = 0;
  world.hitFlash = 0.4;
  world.hitStop = 0.07;
  world.lastHitCause = `HIT BY ${causeLabel}`;
  world.hitCauseTimer = 2.2;
  player.invulnerable = PLAYER_TUNING.hurtInvulnerable;
  audio.hurt();

  if (world.lives <= 0) {
    player.alive = false;
    world.phase = 'gameover';
    if (world.score > world.best) {
      world.best = world.score;
      saveBestScore(world.best);
    }
    spawnBurst(world.particles, world.rng, player.x, player.y, COLORS.lantern, 42, 340, 0.9, 5);
    spawnRing(world.particles, player.x, player.y, COLORS.lantern, 190, 0.8);
    audio.gameOver();
  }
}

function useBomb(world, audio) {
  if (world.bombs <= 0) return;
  world.bombs -= 1;
  const victims = world.enemies.slice();
  world.enemies.length = 0;
  for (const enemy of victims) killEnemy(world, enemy, audio, true);
  clearEnemyBullets(world.bullets);
  world.shake = Math.max(world.shake, 16);
  world.hitFlash = Math.max(world.hitFlash, 0.18);
  spawnRing(world.particles, world.player.x, world.player.y, COLORS.bomb, 620, 0.65);
  spawnRing(world.particles, world.player.x, world.player.y, COLORS.lanternHot, 420, 0.5);
  audio.bomb();
}

function collectPickup(world, pickup, audio) {
  if (pickup.kind === 'oil') {
    world.lightRadius = Math.min(LIGHT.maxRadius, world.lightRadius + LIGHT.oilRestore);
    world.lastHitCause = 'OIL +LIGHT';
  } else if (pickup.kind === 'shield') {
    world.player.shield = true;
    world.lastHitCause = 'SHIELD READY';
  } else {
    world.bombs += 1;
    world.lastHitCause = 'BOMB +1 (E)';
  }
  world.hitCauseTimer = 1.4;
  world.score += 25 * world.multiplier;
  spawnBurst(world.particles, world.rng, pickup.x, pickup.y, COLORS.lanternHot, 12, 180, 0.4, 3.5);
  audio.pickup();
}

function updateSpawning(world, dt) {
  if (world.spawnQueue.length === 0) return;
  world.spawnTimer -= dt;
  if (world.spawnTimer > 0) return;
  world.spawnTimer = WAVE_TUNING.spawnInterval;
  const kind = world.spawnQueue.shift();
  const point = spawnPointAtEdge(world.rng, world.spawnSide % 4);
  world.spawnSide += 1;
  spawnEnemy(world.enemies, kind, point.x, point.y, world.wave, world.rng);
}

function updateMultiplier(world, dt) {
  if (world.multiplier <= 1) return;
  if (world.multiplierTimer > 0) {
    world.multiplierTimer -= dt;
    return;
  }
  world.multiplierDecay += dt;
  if (world.multiplierDecay >= GRAZE.decayStepSeconds) {
    world.multiplierDecay = 0;
    world.multiplier = Math.max(1, world.multiplier - 1);
  }
}

export function updateWorld(world, input, dt, audio) {
  world.time += dt;
  world.bannerTimer -= dt;
  world.hitFlash -= dt;
  world.hitCauseTimer -= dt;
  world.shake = Math.max(0, world.shake - dt * 30);
  updateParticles(world.particles, dt);
  if (world.phase !== 'playing') return;

  if (world.hitStop > 0) {
    world.hitStop -= dt;
    return;
  }

  updateSpawning(world, dt);
  updatePlayer(world.player, input, dt, world.particles, audio);

  if (playerWantsToFire(world.player, input)) {
    world.player.fireTimer = PLAYER_TUNING.fireInterval;
    fireBullet(
      world.bullets,
      world.player.x + Math.cos(world.player.angle) * 24,
      world.player.y + Math.sin(world.player.angle) * 24,
      world.player.angle,
      PLAYER_TUNING.bulletSpeed,
      PLAYER_TUNING.bulletRadius,
      'player',
    );
    audio.shoot();
  }

  if (wasPressed(input, 'KeyE')) useBomb(world, audio);

  updateEnemies(world.enemies, world.player, dt, world.bullets, audio);
  updateBullets(world.bullets, dt);
  updatePickups(world.pickups, dt);
  updateMultiplier(world, dt);

  for (let i = world.bullets.length - 1; i >= 0; i--) {
    const bullet = world.bullets[i];
    if (bullet.from === 'player') {
      for (let j = world.enemies.length - 1; j >= 0; j--) {
        const enemy = world.enemies[j];
        if (Math.hypot(bullet.x - enemy.x, bullet.y - enemy.y) <= bullet.r + enemy.r) {
          world.bullets.splice(i, 1);
          if (damageEnemy(enemy, 1)) {
            world.enemies.splice(j, 1);
            killEnemy(world, enemy, audio);
          }
          break;
        }
      }
    } else {
      const dist = checkGraze(world, bullet, audio);
      if (dist <= bullet.r + world.player.r) {
        world.bullets.splice(i, 1);
        hurtPlayer(world, 'SNIPER SHOT', bullet.x - bullet.vx * 0.05, bullet.y - bullet.vy * 0.05, audio);
      }
    }
  }

  for (let i = world.enemies.length - 1; i >= 0; i--) {
    const enemy = world.enemies[i];
    const dist = checkGraze(world, enemy, audio);
    if (dist <= enemy.r + world.player.r - 2) {
      world.enemies.splice(i, 1);
      spawnBurst(world.particles, world.rng, enemy.x, enemy.y, COLORS.danger, 12, 220, 0.4, 4);
      hurtPlayer(world, enemy.label, enemy.x, enemy.y, audio);
    }
  }

  for (let i = world.pickups.length - 1; i >= 0; i--) {
    const pickup = world.pickups[i];
    if (Math.hypot(pickup.x - world.player.x, pickup.y - world.player.y) <= pickup.r + world.player.r + 6) {
      world.pickups.splice(i, 1);
      collectPickup(world, pickup, audio);
    }
  }

  if (world.phase === 'playing' && world.spawnQueue.length === 0 && world.enemies.length === 0) {
    world.waveClearTimer += dt;
    if (world.waveClearTimer > 1.1) {
      world.score += 100 * world.wave;
      if (rngChance(world.rng, 0.55)) spawnPickup(world.pickups, VIEW.width / 2, VIEW.height / 2, 'oil');
      startWave(world, world.wave + 1, audio);
    }
  } else {
    world.waveClearTimer = 0;
  }
}
