// Player shots and enemy shots share one list; `from` decides who they can hurt.

import { COLORS, VIEW } from './config.js';

export function createBullets() {
  return [];
}

export function fireBullet(bullets, x, y, angle, speed, radius, from) {
  bullets.push({
    x,
    y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    r: radius,
    from,
    grazed: false,
    age: 0,
  });
}

export function updateBullets(bullets, dt) {
  const margin = 60;
  for (let i = bullets.length - 1; i >= 0; i--) {
    const b = bullets[i];
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.age += dt;
    if (b.x < -margin || b.x > VIEW.width + margin || b.y < -margin || b.y > VIEW.height + margin) {
      bullets.splice(i, 1);
    }
  }
}

export function drawBullets(ctx, bullets) {
  for (const b of bullets) {
    if (b.from === 'player') {
      ctx.fillStyle = COLORS.bullet;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r + 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = COLORS.lantern;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(b.x - b.vx * 0.03, b.y - b.vy * 0.03);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    } else {
      ctx.fillStyle = COLORS.enemyBullet;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r + 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r * 0.55, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export function clearEnemyBullets(bullets) {
  for (let i = bullets.length - 1; i >= 0; i--) {
    if (bullets[i].from === 'enemy') bullets.splice(i, 1);
  }
}
