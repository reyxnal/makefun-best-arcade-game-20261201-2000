// Score, lives, wave, banners and end screens, sized to read at a glance.

import { COLORS, GRAZE, LIGHT, VIEW } from './config.js';

function hudFont(size) {
  return `900 ${size}px system-ui, sans-serif`;
}

function drawLanternIcon(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = COLORS.lantern;
  ctx.beginPath();
  ctx.moveTo(0, -13);
  ctx.lineTo(10, -4);
  ctx.lineTo(8, 10);
  ctx.lineTo(-8, 10);
  ctx.lineTo(-10, -4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COLORS.lanternHot;
  ctx.beginPath();
  ctx.arc(0, 2, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = COLORS.lantern;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -14, 4, Math.PI, 0);
  ctx.stroke();
  ctx.restore();
}

export function drawHud(ctx, world) {
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = hudFont(19);
  ctx.fillText('SCORE', VIEW.width / 2, 34);
  ctx.fillStyle = COLORS.hudText;
  ctx.font = hudFont(52);
  ctx.fillText(String(world.score).padStart(6, '0'), VIEW.width / 2, 86);

  ctx.font = hudFont(31);
  ctx.fillStyle = world.multiplier > 1 ? COLORS.lantern : COLORS.hudDim;
  ctx.fillText(`GRAZE x${world.multiplier}`, VIEW.width / 2, 122);
  if (world.multiplier > 1) {
    const hold = Math.max(0, Math.min(1, world.multiplierTimer / GRAZE.holdSeconds));
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(VIEW.width / 2 - 70, 130, 140, 6);
    ctx.fillStyle = COLORS.lantern;
    ctx.fillRect(VIEW.width / 2 - 70, 130, 140 * hold, 6);
  }

  ctx.textAlign = 'left';
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = hudFont(19);
  ctx.fillText('LIVES', 26, 34);
  for (let i = 0; i < Math.max(0, world.lives); i++) {
    drawLanternIcon(ctx, 42 + i * 38, 62, 1.15);
  }
  ctx.fillStyle = COLORS.hudText;
  ctx.font = hudFont(34);
  ctx.fillText(`x${Math.max(0, world.lives)}`, 42 + Math.max(0, world.lives) * 38, 74);

  ctx.textAlign = 'right';
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = hudFont(19);
  ctx.fillText('WAVE', VIEW.width - 26, 34);
  ctx.fillStyle = COLORS.hudText;
  ctx.font = hudFont(52);
  ctx.fillText(String(world.wave), VIEW.width - 26, 86);

  ctx.textAlign = 'left';
  ctx.font = hudFont(22);
  ctx.fillStyle = COLORS.bomb;
  ctx.fillText(`BOMBS x${world.bombs}  [E]`, 26, VIEW.height - 52);
  if (world.player.shield) {
    ctx.fillStyle = COLORS.shield;
    ctx.fillText('SHIELD READY', 26, VIEW.height - 82);
  }
  const lightFrac = Math.max(0, Math.min(1, (world.lightRadius - LIGHT.minRadius) / (LIGHT.maxRadius - LIGHT.minRadius)));
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = hudFont(17);
  ctx.fillText('LIGHT', 26, VIEW.height - 24);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(92, VIEW.height - 36, 150, 9);
  ctx.fillStyle = COLORS.lantern;
  ctx.fillRect(92, VIEW.height - 36, 150 * lightFrac, 9);

  if (world.bannerTimer > 0 && world.phase === 'playing') {
    const alpha = Math.min(1, world.bannerTimer / 0.4);
    ctx.globalAlpha = alpha;
    ctx.textAlign = 'center';
    ctx.fillStyle = COLORS.lantern;
    ctx.font = hudFont(84);
    ctx.fillText(world.bannerText, VIEW.width / 2, VIEW.height / 2 - 120);
    ctx.font = hudFont(26);
    ctx.fillStyle = COLORS.hudText;
    ctx.fillText('LIGHT SHRINKS - GRAZE FOR SCORE', VIEW.width / 2, VIEW.height / 2 - 78);
    ctx.globalAlpha = 1;
  }

  if (world.hitCauseTimer > 0 && world.lastHitCause) {
    ctx.textAlign = 'center';
    ctx.font = hudFont(30);
    ctx.fillStyle = world.lastHitCause.startsWith('HIT') ? COLORS.danger : COLORS.lanternHot;
    ctx.fillText(world.lastHitCause, VIEW.width / 2, 172);
  }
}

export function drawTitle(ctx, world) {
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.lantern;
  ctx.font = hudFont(92);
  ctx.fillText('LANTERNFALL', VIEW.width / 2, 210);
  ctx.fillStyle = COLORS.hudText;
  ctx.font = hudFont(64);
  ctx.fillText('ARENA', VIEW.width / 2, 282);
  ctx.font = hudFont(28);
  ctx.fillStyle = COLORS.hudDim;
  ctx.fillText('Shoot the swarm. Dash through danger. Graze for score.', VIEW.width / 2, 352);
  ctx.fillStyle = COLORS.hudText;
  ctx.font = hudFont(25);
  ctx.fillText('WASD move    MOUSE aim + hold fire    SPACE dash    E bomb    P pause', VIEW.width / 2, 430);
  ctx.fillText('Near misses raise your multiplier. Oil keeps the light alive.', VIEW.width / 2, 470);
  const pulse = 0.7 + Math.sin(world.time * 4) * 0.3;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = COLORS.lantern;
  ctx.font = hudFont(38);
  ctx.fillText('PRESS ENTER OR CLICK TO START', VIEW.width / 2, 560);
  ctx.globalAlpha = 1;
  if (world.best > 0) {
    ctx.fillStyle = COLORS.hudDim;
    ctx.font = hudFont(24);
    ctx.fillText(`BEST ${world.best}`, VIEW.width / 2, 612);
  }
}

export function drawGameOver(ctx, world) {
  ctx.fillStyle = 'rgba(2, 10, 14, 0.62)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.danger;
  ctx.font = hudFont(96);
  ctx.fillText('GAME OVER', VIEW.width / 2, 220);
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = hudFont(28);
  ctx.fillText('FINAL SCORE', VIEW.width / 2, 292);
  ctx.fillStyle = COLORS.hudText;
  ctx.font = hudFont(92);
  ctx.fillText(String(world.score), VIEW.width / 2, 382);
  ctx.font = hudFont(36);
  ctx.fillText(`WAVE REACHED ${world.wave}`, VIEW.width / 2, 452);
  ctx.fillStyle = COLORS.lantern;
  ctx.fillText(`BEST ${world.best}`, VIEW.width / 2, 502);
  if (world.lastHitCause) {
    ctx.fillStyle = COLORS.danger;
    ctx.font = hudFont(28);
    ctx.fillText(world.lastHitCause, VIEW.width / 2, 552);
  }
  ctx.fillStyle = COLORS.hudText;
  ctx.font = hudFont(34);
  ctx.fillText('PRESS R TO RESTART', VIEW.width / 2, 622);
}

export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(2, 10, 14, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.hudText;
  ctx.font = hudFont(72);
  ctx.fillText('PAUSED', VIEW.width / 2, VIEW.height / 2);
  ctx.font = hudFont(28);
  ctx.fillText('PRESS P TO RESUME', VIEW.width / 2, VIEW.height / 2 + 56);
}
