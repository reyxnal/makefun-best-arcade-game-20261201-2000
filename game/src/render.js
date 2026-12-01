// Canvas drawing: night arena, lantern light falloff and every entity layer.

import { COLORS, VIEW } from './config.js';
import { drawBullets } from './bullets.js';
import { drawEnemies, drawEnemyTelegraphs } from './enemies.js';
import { drawParticles } from './particles.js';
import { drawPickups } from './pickups.js';
import { drawPlayer } from './player.js';

function drawBackground(ctx, time) {
  const gradient = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  gradient.addColorStop(0, COLORS.night);
  gradient.addColorStop(1, COLORS.nightDeep);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  ctx.strokeStyle = COLORS.grid;
  ctx.lineWidth = 1;
  ctx.globalAlpha = 0.55;
  for (let x = 0; x <= VIEW.width; x += 80) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, VIEW.height);
    ctx.stroke();
  }
  for (let y = 0; y <= VIEW.height; y += 80) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW.width, y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  ctx.fillStyle = 'rgba(159, 216, 232, 0.5)';
  for (let i = 0; i < 46; i++) {
    const x = ((i * 173) % VIEW.width) + Math.sin(time * 0.4 + i) * 2;
    const y = (i * 97) % VIEW.height;
    ctx.fillRect(x, y, 2, 2);
  }

  ctx.strokeStyle = 'rgba(255, 215, 94, 0.35)';
  ctx.lineWidth = 3;
  ctx.strokeRect(6, 6, VIEW.width - 12, VIEW.height - 12);
}

function drawDarkness(ctx, world) {
  if (world.phase === 'gameover') {
    ctx.fillStyle = 'rgba(2, 10, 14, 0.45)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    return;
  }
  const player = world.player;
  const radius = world.lightRadius;
  const gradient = ctx.createRadialGradient(player.x, player.y, radius * 0.45, player.x, player.y, radius * 1.55);
  gradient.addColorStop(0, 'rgba(2, 10, 14, 0)');
  gradient.addColorStop(0.62, 'rgba(2, 10, 14, 0.18)');
  gradient.addColorStop(1, 'rgba(2, 10, 14, 0.64)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  ctx.strokeStyle = 'rgba(255, 215, 94, 0.16)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(player.x, player.y, radius, 0, Math.PI * 2);
  ctx.stroke();
}

function drawAimLine(ctx, world, input) {
  if (world.phase !== 'playing' || !input) return;
  const player = world.player;
  ctx.strokeStyle = 'rgba(255, 243, 176, 0.35)';
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 8]);
  ctx.beginPath();
  ctx.moveTo(player.x + Math.cos(player.angle) * 30, player.y + Math.sin(player.angle) * 30);
  ctx.lineTo(player.x + Math.cos(player.angle) * 74, player.y + Math.sin(player.angle) * 74);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = COLORS.lanternHot;
  ctx.beginPath();
  ctx.arc(input.mouseX, input.mouseY, 9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(input.mouseX - 13, input.mouseY);
  ctx.lineTo(input.mouseX + 13, input.mouseY);
  ctx.moveTo(input.mouseX, input.mouseY - 13);
  ctx.lineTo(input.mouseX, input.mouseY + 13);
  ctx.stroke();
}

export function drawWorld(ctx, world, input) {
  ctx.save();
  if (world.shake > 0) {
    const dx = Math.sin(world.time * 91) * world.shake;
    const dy = Math.cos(world.time * 113) * world.shake;
    ctx.translate(dx, dy);
  }
  drawBackground(ctx, world.time);
  drawPickups(ctx, world.pickups, world.time);
  drawEnemies(ctx, world.enemies, world.time);
  drawBullets(ctx, world.bullets);
  if (world.player.alive) drawPlayer(ctx, world.player, world.time);
  drawParticles(ctx, world.particles);
  drawDarkness(ctx, world);
  drawEnemyTelegraphs(ctx, world.enemies, world.time);
  drawAimLine(ctx, world, input);
  ctx.restore();

  if (world.hitFlash > 0) {
    ctx.fillStyle = `rgba(255, 46, 77, ${Math.min(0.42, world.hitFlash)})`;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  }
}
