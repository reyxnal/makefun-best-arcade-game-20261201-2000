// The lantern drone: WASD movement, mouse aim, a dash that slips through danger.

import { COLORS, PLAYER_TUNING, VIEW } from './config.js';
import { isDown, moveAxis, wasPressed } from './input.js';
import { spawnTrail } from './particles.js';

export function createPlayer() {
  return {
    x: VIEW.width / 2,
    y: VIEW.height / 2 + 40,
    vx: 0,
    vy: 0,
    r: PLAYER_TUNING.radius,
    angle: -Math.PI / 2,
    dashTime: 0,
    dashCooldown: 0,
    dashAngle: 0,
    invulnerable: 0,
    fireTimer: 0,
    shield: false,
    alive: true,
  };
}

export function resetPlayer(player) {
  const fresh = createPlayer();
  Object.assign(player, fresh);
}

export function playerIsInvulnerable(player) {
  return player.invulnerable > 0 || player.dashTime > 0;
}

export function updatePlayer(player, input, dt, particles, audio) {
  player.angle = Math.atan2(input.mouseY - player.y, input.mouseX - player.x);
  player.fireTimer -= dt;
  player.dashCooldown -= dt;
  player.invulnerable -= dt;

  const axis = moveAxis(input);
  const dashPressed = wasPressed(input, 'Space', 'ShiftLeft', 'ShiftRight');
  if (dashPressed && player.dashCooldown <= 0 && player.dashTime <= 0) {
    player.dashTime = PLAYER_TUNING.dashSeconds;
    player.dashCooldown = PLAYER_TUNING.dashCooldown;
    player.dashAngle = axis.x !== 0 || axis.y !== 0 ? Math.atan2(axis.y, axis.x) : player.angle;
    player.invulnerable = Math.max(player.invulnerable, PLAYER_TUNING.dashInvulnerable);
    audio.dash();
  }

  if (player.dashTime > 0) {
    player.dashTime -= dt;
    player.vx = Math.cos(player.dashAngle) * PLAYER_TUNING.dashSpeed;
    player.vy = Math.sin(player.dashAngle) * PLAYER_TUNING.dashSpeed;
    spawnTrail(particles, player.x, player.y, COLORS.lantern, 10, 0.3);
    spawnTrail(particles, player.x - player.vx * 0.01, player.y - player.vy * 0.01, COLORS.playerRing, 7, 0.22);
  } else {
    player.vx = axis.x * PLAYER_TUNING.speed;
    player.vy = axis.y * PLAYER_TUNING.speed;
  }

  player.x += player.vx * dt;
  player.y += player.vy * dt;
  player.x = Math.max(player.r, Math.min(VIEW.width - player.r, player.x));
  player.y = Math.max(player.r, Math.min(VIEW.height - player.r, player.y));
}

export function playerWantsToFire(player, input) {
  return (input.mouseDown || isDown(input, 'KeyJ')) && player.fireTimer <= 0;
}

export function drawPlayer(ctx, player, time) {
  const blink = player.invulnerable > 0 && player.dashTime <= 0 && Math.floor(time * 14) % 2 === 0;
  ctx.save();
  ctx.translate(player.x, player.y);
  if (blink) ctx.globalAlpha = 0.45;

  const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 46);
  glow.addColorStop(0, 'rgba(255, 215, 94, 0.55)');
  glow.addColorStop(1, 'rgba(255, 215, 94, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, 46, 0, Math.PI * 2);
  ctx.fill();

  ctx.rotate(player.angle);
  ctx.scale(1.35, 1.35);
  ctx.fillStyle = COLORS.playerBody;
  ctx.strokeStyle = COLORS.playerRing;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(20, 0);
  ctx.lineTo(-12, 12);
  ctx.lineTo(-7, 0);
  ctx.lineTo(-12, -12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = COLORS.lanternHot;
  ctx.beginPath();
  ctx.arc(1, 0, 7, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#7a4d00';
  ctx.fillRect(16, -3, 12, 6);
  ctx.restore();

  if (player.shield) {
    ctx.strokeStyle = COLORS.shield;
    ctx.lineWidth = 3;
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.arc(player.x, player.y, player.r + 11 + Math.sin(time * 5) * 2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  if (player.dashCooldown > 0 && player.dashTime <= 0) {
    const ready = 1 - player.dashCooldown / PLAYER_TUNING.dashCooldown;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.fillRect(player.x - 18, player.y + player.r + 8, 36, 4);
    ctx.fillStyle = COLORS.lantern;
    ctx.fillRect(player.x - 18, player.y + player.r + 8, 36 * Math.max(0, ready), 4);
  }
}
