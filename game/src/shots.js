// Deterministic screenshot poses: each one arranges real game state, steps the
// real simulation, then leaves the frozen action frame for the renderer.

import { COLORS } from './config.js';
import { silentAudio } from './audio.js';
import { fireBullet } from './bullets.js';
import { spawnEnemy } from './enemies.js';
import { spawnBurst, spawnRing } from './particles.js';
import { spawnPickup } from './pickups.js';
import { startGame, startWave, updateWorld } from './world.js';

function poseInput(mouseX, mouseY, keys = []) {
  return {
    down: new Set(keys),
    pressed: new Set(),
    mouseX,
    mouseY,
    mouseDown: true,
    clicked: false,
    anyGesture: true,
  };
}

function stepFrames(world, input, frames) {
  for (let i = 0; i < frames; i++) {
    updateWorld(world, input, 1 / 60, silentAudio);
    input.pressed.clear();
  }
}

function placeRing(world, kinds, centerX, centerY, radius, startAngle) {
  kinds.forEach((kind, i) => {
    const angle = startAngle + (i / kinds.length) * Math.PI * 2;
    const wobble = (i % 3) * 34;
    spawnEnemy(world.enemies, kind, centerX + Math.cos(angle) * (radius + wobble), centerY + Math.sin(angle) * (radius * 0.72 + wobble * 0.5), world.wave, world.rng);
  });
}

function coverPose(world) {
  startGame(world, silentAudio);
  startWave(world, 3, silentAudio);
  world.spawnQueue.length = 0;
  world.bannerTimer = 0;
  world.player.x = 545;
  world.player.y = 415;
  world.score = 12450;
  world.lives = 3;
  world.bombs = 2;
  placeRing(world, ['chaser', 'splitter', 'chaser', 'orbiter', 'chaser', 'splitter', 'chaser', 'orbiter', 'chaser'], 600, 380, 255, -0.4);
  spawnEnemy(world.enemies, 'chaser', 880, 215, 3, world.rng);
  spawnEnemy(world.enemies, 'splitter', 300, 215, 3, world.rng);
  spawnEnemy(world.enemies, 'chaser', 715, 300, 3, world.rng);
  spawnEnemy(world.enemies, 'orbiter', 405, 300, 3, world.rng);
  spawnEnemy(world.enemies, 'chaser', 660, 520, 3, world.rng);
  spawnEnemy(world.enemies, 'splitter', 820, 470, 3, world.rng);
  fireBullet(world.bullets, 820, 300, Math.atan2(392 - 300, 545 - 820), 545, 6, 'enemy');
  fireBullet(world.bullets, 330, 250, Math.atan2(430 - 250, 545 - 330), 545, 6, 'enemy');
  spawnPickup(world.pickups, 430, 545, 'oil');
  const input = poseInput(930, 230, ['KeyD']);
  stepFrames(world, input, 22);
  world.multiplier = 8;
  world.multiplierTimer = 3.4;
  world.score = 12450;
  spawnBurst(world.particles, world.rng, 610, 372, COLORS.lanternHot, 10, 150, 0.4, 3.5);
  return input;
}

function dashPose(world) {
  startGame(world, silentAudio);
  startWave(world, 2, silentAudio);
  world.spawnQueue.length = 0;
  world.bannerTimer = 0;
  world.player.x = 470;
  world.player.y = 395;
  world.score = 4350;
  world.lives = 3;
  world.player.dashTime = 0.16;
  world.player.dashCooldown = 1.1;
  world.player.dashAngle = -0.12;
  world.player.invulnerable = 0.3;
  spawnBurst(world.particles, world.rng, 712, 372, COLORS.splitter, 26, 260, 0.55, 4.5);
  spawnRing(world.particles, 712, 372, COLORS.splitter, 120, 0.5);
  spawnEnemy(world.enemies, 'mini', 690, 348, 2, world.rng);
  spawnEnemy(world.enemies, 'mini', 742, 402, 2, world.rng);
  spawnEnemy(world.enemies, 'chaser', 905, 250, 2, world.rng);
  spawnEnemy(world.enemies, 'chaser', 240, 520, 2, world.rng);
  spawnPickup(world.pickups, 780, 500, 'shield');
  const input = poseInput(1010, 340, ['KeyD']);
  stepFrames(world, input, 9);
  world.multiplier = 4;
  world.multiplierTimer = 3.0;
  world.score = 4350;
  return input;
}

function bossPose(world) {
  startGame(world, silentAudio);
  startWave(world, 5, silentAudio);
  world.spawnQueue.length = 0;
  world.player.x = 470;
  world.player.y = 445;
  world.score = 18750;
  world.lives = 2;
  world.bombs = 1;
  const sniper = spawnEnemy(world.enemies, 'sniper', 945, 285, 5, world.rng);
  sniper.sniperState = 'telegraph';
  sniper.sniperTimer = 0.75;
  sniper.aimAngle = Math.atan2(world.player.y - sniper.y, world.player.x - sniper.x);
  spawnEnemy(world.enemies, 'orbiter', 760, 520, 5, world.rng);
  spawnEnemy(world.enemies, 'chaser', 265, 265, 5, world.rng);
  spawnEnemy(world.enemies, 'splitter', 1080, 500, 5, world.rng);
  spawnPickup(world.pickups, 640, 545, 'bomb');
  spawnRing(world.particles, world.player.x, world.player.y, COLORS.bomb, 330, 0.6);
  const input = poseInput(760, 520, ['KeyA']);
  stepFrames(world, input, 14);
  world.bannerTimer = 1.9;
  world.multiplier = 6;
  world.multiplierTimer = 3.2;
  world.score = 18750;
  return input;
}

function gameOverPose(world) {
  startGame(world, silentAudio);
  startWave(world, 6, silentAudio);
  world.spawnQueue.length = 0;
  world.bannerTimer = 0;
  world.player.x = 640;
  world.player.y = 400;
  world.player.alive = false;
  world.score = 28400;
  world.best = 31200;
  world.lives = 0;
  world.wave = 6;
  world.lastHitCause = 'HIT BY SNIPER';
  world.phase = 'gameover';
  spawnEnemy(world.enemies, 'chaser', 420, 300, 6, world.rng);
  spawnEnemy(world.enemies, 'sniper', 880, 320, 6, world.rng);
  spawnEnemy(world.enemies, 'orbiter', 700, 540, 6, world.rng);
  spawnBurst(world.particles, world.rng, 640, 400, COLORS.lantern, 34, 300, 0.8, 4.5);
  const input = poseInput(640, 300);
  stepFrames(world, input, 12);
  return input;
}

export function applyShotPose(world, name) {
  if (name === 'dash') return dashPose(world);
  if (name === 'boss') return bossPose(world);
  if (name === 'gameover') return gameOverPose(world);
  return coverPose(world);
}

export function isShotName(name) {
  return name === 'cover' || name === 'dash' || name === 'boss' || name === 'gameover';
}
