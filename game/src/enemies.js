// Four readable threats: chaser, splitter, telegraphing sniper and orbiter.

import { COLORS, ENEMY_TUNING, SNIPER_TUNING, VIEW } from './config.js';
import { fireBullet } from './bullets.js';
import { rngRange, rngSign } from './random.js';

export function createEnemies() {
  return [];
}

export function spawnEnemy(enemies, kind, x, y, wave, rng) {
  const tuning = ENEMY_TUNING[kind];
  const speedScale = 1 + Math.min(0.45, (wave - 1) * 0.05);
  const enemy = {
    kind,
    x,
    y,
    vx: 0,
    vy: 0,
    r: tuning.radius,
    hp: tuning.hitPoints,
    maxHp: tuning.hitPoints,
    speed: tuning.speed * speedScale * rngRange(rng, 0.9, 1.1),
    score: tuning.score,
    label: tuning.label,
    age: 0,
    flash: 0,
    grazed: false,
    orbitDir: rngSign(rng),
    sniperState: 'settle',
    sniperTimer: rngRange(rng, 0.6, 1.4),
    aimAngle: 0,
    wobble: rngRange(rng, 0, Math.PI * 2),
  };
  enemies.push(enemy);
  return enemy;
}

export function spawnPointAtEdge(rng, side) {
  const margin = 30;
  if (side === 0) return { x: rngRange(rng, 80, VIEW.width - 80), y: -margin };
  if (side === 1) return { x: VIEW.width + margin, y: rngRange(rng, 80, VIEW.height - 80) };
  if (side === 2) return { x: rngRange(rng, 80, VIEW.width - 80), y: VIEW.height + margin };
  return { x: -margin, y: rngRange(rng, 80, VIEW.height - 80) };
}

function steerToward(enemy, targetX, targetY, speed) {
  const dx = targetX - enemy.x;
  const dy = targetY - enemy.y;
  const dist = Math.hypot(dx, dy) || 1;
  enemy.vx = (dx / dist) * speed;
  enemy.vy = (dy / dist) * speed;
}

function updateSniper(enemy, player, dt, bullets, audio) {
  const dx = player.x - enemy.x;
  const dy = player.y - enemy.y;
  const dist = Math.hypot(dx, dy) || 1;
  enemy.sniperTimer -= dt;

  if (enemy.sniperState === 'settle') {
    if (dist > SNIPER_TUNING.keepDistance + 30) steerToward(enemy, player.x, player.y, enemy.speed);
    else if (dist < SNIPER_TUNING.keepDistance - 60) steerToward(enemy, enemy.x - dx, enemy.y - dy, enemy.speed * 0.7);
    else {
      enemy.vx = (-dy / dist) * enemy.speed * 0.35 * enemy.orbitDir;
      enemy.vy = (dx / dist) * enemy.speed * 0.35 * enemy.orbitDir;
    }
    if (enemy.sniperTimer <= 0) {
      enemy.sniperState = 'telegraph';
      enemy.sniperTimer = SNIPER_TUNING.telegraphSeconds;
      enemy.aimAngle = Math.atan2(dy, dx);
    }
  } else if (enemy.sniperState === 'telegraph') {
    enemy.vx *= 0.8;
    enemy.vy *= 0.8;
    const wanted = Math.atan2(dy, dx);
    let turn = wanted - enemy.aimAngle;
    while (turn > Math.PI) turn -= Math.PI * 2;
    while (turn < -Math.PI) turn += Math.PI * 2;
    enemy.aimAngle += turn * Math.min(1, dt * 2.2);
    if (enemy.sniperTimer <= 0) {
      fireBullet(bullets, enemy.x, enemy.y, enemy.aimAngle, SNIPER_TUNING.bulletSpeed, SNIPER_TUNING.bulletRadius, 'enemy');
      audio.sniperFire();
      enemy.sniperState = 'cooldown';
      enemy.sniperTimer = SNIPER_TUNING.cooldownSeconds;
    }
  } else {
    enemy.vx *= 0.9;
    enemy.vy *= 0.9;
    if (enemy.sniperTimer <= 0) {
      enemy.sniperState = 'settle';
      enemy.sniperTimer = 0.5;
    }
  }
}

export function updateEnemies(enemies, player, dt, bullets, audio) {
  for (const enemy of enemies) {
    enemy.age += dt;
    enemy.flash -= dt;
    if (enemy.kind === 'sniper') {
      updateSniper(enemy, player, dt, bullets, audio);
    } else if (enemy.kind === 'orbiter') {
      const dx = player.x - enemy.x;
      const dy = player.y - enemy.y;
      const dist = Math.hypot(dx, dy) || 1;
      const inward = dist > 185 ? 0.55 : dist < 140 ? -0.3 : 0.08;
      enemy.vx = ((dx / dist) * inward + (-dy / dist) * enemy.orbitDir) * enemy.speed;
      enemy.vy = ((dy / dist) * inward + (dx / dist) * enemy.orbitDir) * enemy.speed;
    } else {
      steerToward(enemy, player.x, player.y, enemy.speed);
      if (enemy.kind === 'chaser') {
        enemy.vx += Math.sin(enemy.age * 3 + enemy.wobble) * 14;
        enemy.vy += Math.cos(enemy.age * 2.6 + enemy.wobble) * 14;
      }
    }
    enemy.x += enemy.vx * dt;
    enemy.y += enemy.vy * dt;
  }
  separateEnemies(enemies);
}

function separateEnemies(enemies) {
  for (let i = 0; i < enemies.length; i++) {
    for (let j = i + 1; j < enemies.length; j++) {
      const a = enemies[i];
      const b = enemies[j];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.hypot(dx, dy);
      const minDist = a.r + b.r;
      if (dist > 0 && dist < minDist) {
        const push = ((minDist - dist) / dist) * 0.5;
        a.x -= dx * push;
        a.y -= dy * push;
        b.x += dx * push;
        b.y += dy * push;
      }
    }
  }
}

export function damageEnemy(enemy, amount) {
  enemy.hp -= amount;
  enemy.flash = 0.09;
  return enemy.hp <= 0;
}

export function enemyColor(kind) {
  if (kind === 'chaser') return COLORS.chaser;
  if (kind === 'splitter') return COLORS.splitter;
  if (kind === 'mini') return COLORS.mini;
  if (kind === 'sniper') return COLORS.sniper;
  return COLORS.orbiter;
}

export function drawEnemyTelegraphs(ctx, enemies, time) {
  for (const enemy of enemies) {
    if (enemy.kind !== 'sniper' || enemy.sniperState !== 'telegraph') continue;
    const pulse = 0.55 + Math.sin(time * 26) * 0.3;
    ctx.strokeStyle = COLORS.telegraph;
    ctx.globalAlpha = pulse;
    ctx.lineWidth = 3;
    ctx.setLineDash([14, 9]);
    ctx.beginPath();
    ctx.moveTo(enemy.x, enemy.y);
    ctx.lineTo(enemy.x + Math.cos(enemy.aimAngle) * 900, enemy.y + Math.sin(enemy.aimAngle) * 900);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
    ctx.fillStyle = COLORS.telegraph;
    ctx.beginPath();
    ctx.arc(enemy.x + Math.cos(enemy.aimAngle) * 34, enemy.y + Math.sin(enemy.aimAngle) * 34, 5, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawEnemies(ctx, enemies, time) {
  for (const enemy of enemies) {
    const color = enemy.flash > 0 ? '#ffffff' : enemyColor(enemy.kind);
    ctx.save();
    ctx.translate(enemy.x, enemy.y);
    ctx.fillStyle = color;
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 2.5;

    if (enemy.kind === 'chaser' || enemy.kind === 'mini') {
      const angle = Math.atan2(enemy.vy, enemy.vx);
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.moveTo(enemy.r + 4, 0);
      ctx.lineTo(-enemy.r, enemy.r * 0.8);
      ctx.lineTo(-enemy.r * 0.5, 0);
      ctx.lineTo(-enemy.r, -enemy.r * 0.8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (enemy.kind === 'splitter') {
      ctx.rotate(time * 1.6 + enemy.wobble);
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2;
        const px = Math.cos(a) * enemy.r;
        const py = Math.sin(a) * enemy.r;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#3c096c';
      ctx.beginPath();
      ctx.arc(0, 0, enemy.r * 0.42, 0, Math.PI * 2);
      ctx.fill();
    } else if (enemy.kind === 'sniper') {
      ctx.rotate(enemy.aimAngle);
      ctx.scale(1.18, 1.18);
      ctx.beginPath();
      ctx.moveTo(enemy.r + 8, 0);
      ctx.lineTo(-enemy.r, enemy.r * 0.7);
      ctx.lineTo(-enemy.r, -enemy.r * 0.7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#5f3700';
      ctx.fillRect(enemy.r - 2, -3, 16, 6);
      if (enemy.sniperState === 'telegraph') {
        ctx.fillStyle = COLORS.telegraph;
        ctx.beginPath();
        ctx.arc(0, 0, 6 + Math.sin(time * 20) * 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      ctx.rotate(time * 3 * enemy.orbitDir + enemy.wobble);
      ctx.beginPath();
      ctx.arc(0, 0, enemy.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#023047';
      ctx.beginPath();
      ctx.arc(enemy.r * 0.45, 0, enemy.r * 0.34, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(-enemy.r * 0.45, 0, enemy.r * 0.34, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    if (enemy.maxHp > 1 && enemy.hp < enemy.maxHp) {
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.fillRect(enemy.x - enemy.r, enemy.y - enemy.r - 11, enemy.r * 2, 5);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(enemy.x - enemy.r, enemy.y - enemy.r - 11, enemy.r * 2 * (enemy.hp / enemy.maxHp), 5);
    }
  }
}
