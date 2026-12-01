// Oil refills the lantern light, shield absorbs one hit, bomb clears the screen.

import { COLORS, PICKUP_TUNING } from './config.js';
import { rngChance, rngPick } from './random.js';

export const PICKUP_KINDS = ['oil', 'shield', 'bomb'];

export function createPickups() {
  return [];
}

export function spawnPickup(pickups, x, y, kind) {
  pickups.push({ x, y, kind, r: PICKUP_TUNING.radius, age: 0 });
}

export function maybeDropPickup(pickups, rng, x, y) {
  if (!rngChance(rng, PICKUP_TUNING.dropChance)) return null;
  const kind = rngPick(rng, PICKUP_KINDS);
  spawnPickup(pickups, x, y, kind);
  return kind;
}

export function updatePickups(pickups, dt) {
  for (let i = pickups.length - 1; i >= 0; i--) {
    pickups[i].age += dt;
    if (pickups[i].age > PICKUP_TUNING.lifetimeSeconds) pickups.splice(i, 1);
  }
}

export function pickupColor(kind) {
  if (kind === 'oil') return COLORS.oil;
  if (kind === 'shield') return COLORS.shield;
  return COLORS.bomb;
}

export function pickupLabel(kind) {
  if (kind === 'oil') return 'OIL';
  if (kind === 'shield') return 'SHIELD';
  return 'BOMB';
}

export function drawPickups(ctx, pickups, time) {
  for (const p of pickups) {
    const bob = Math.sin(time * 4 + p.x * 0.05) * 3;
    const blink = p.age > PICKUP_TUNING.lifetimeSeconds - 2.5 && Math.floor(time * 8) % 2 === 0;
    if (blink) continue;
    const color = pickupColor(p.kind);
    ctx.save();
    ctx.translate(p.x, p.y + bob);
    ctx.fillStyle = 'rgba(3, 20, 27, 0.85)';
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, p.r + 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = color;
    if (p.kind === 'oil') {
      ctx.beginPath();
      ctx.moveTo(0, -11);
      ctx.quadraticCurveTo(8, 1, 7, 6);
      ctx.quadraticCurveTo(5, 12, 0, 12);
      ctx.quadraticCurveTo(-5, 12, -7, 6);
      ctx.quadraticCurveTo(-8, 1, 0, -11);
      ctx.fill();
    } else if (p.kind === 'shield') {
      ctx.beginPath();
      ctx.moveTo(0, -12);
      ctx.lineTo(10, -7);
      ctx.lineTo(10, 3);
      ctx.quadraticCurveTo(10, 11, 0, 13);
      ctx.quadraticCurveTo(-10, 11, -10, 3);
      ctx.lineTo(-10, -7);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(0, 3, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(2, -5);
      ctx.quadraticCurveTo(9, -12, 13, -10);
      ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = color;
    ctx.font = '900 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(pickupLabel(p.kind), p.x, p.y + bob + p.r + 20);
  }
}
