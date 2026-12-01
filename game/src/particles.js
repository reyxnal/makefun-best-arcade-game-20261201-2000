// Short-lived sparks, trails and shockwave rings that sell every impact.

export function createParticles() {
  return [];
}

export function spawnBurst(particles, rng, x, y, color, count, speed, life, size) {
  for (let i = 0; i < count; i++) {
    const angle = rng() * Math.PI * 2;
    const velocity = speed * (0.3 + rng() * 0.9);
    particles.push({
      kind: 'spark',
      x,
      y,
      vx: Math.cos(angle) * velocity,
      vy: Math.sin(angle) * velocity,
      life: life * (0.5 + rng() * 0.8),
      maxLife: life,
      size: size * (0.6 + rng() * 0.9),
      color,
    });
  }
}

export function spawnTrail(particles, x, y, color, size, life) {
  particles.push({
    kind: 'trail',
    x,
    y,
    vx: 0,
    vy: 0,
    life,
    maxLife: life,
    size,
    color,
  });
}

export function spawnRing(particles, x, y, color, maxRadius, life) {
  particles.push({
    kind: 'ring',
    x,
    y,
    vx: 0,
    vy: 0,
    life,
    maxLife: life,
    size: maxRadius,
    color,
  });
}

export function spawnGrazeSparks(particles, rng, x, y) {
  for (let i = 0; i < 11; i++) {
    const angle = rng() * Math.PI * 2;
    const velocity = 90 + rng() * 130;
    particles.push({
      kind: 'spark',
      x,
      y,
      vx: Math.cos(angle) * velocity,
      vy: Math.sin(angle) * velocity - 40,
      life: 0.32,
      maxLife: 0.32,
      size: 3.4,
      color: '#fff3b0',
    });
  }
}

export function updateParticles(particles, dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life -= dt;
    if (p.life <= 0) {
      particles.splice(i, 1);
      continue;
    }
    if (p.kind === 'spark') {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 1 - 3.2 * dt;
      p.vy *= 1 - 3.2 * dt;
    }
  }
}

export function drawParticles(ctx, particles) {
  for (const p of particles) {
    const fade = Math.max(0, p.life / p.maxLife);
    ctx.globalAlpha = fade;
    if (p.kind === 'ring') {
      const grown = 1 - fade;
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 6 * fade + 1;
      ctx.beginPath();
      ctx.arc(p.x, p.y, Math.max(1, p.size * grown), 0, Math.PI * 2);
      ctx.stroke();
    } else if (p.kind === 'trail') {
      ctx.globalAlpha = fade * 0.5;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, Math.max(0.5, p.size * fade), 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, Math.max(0.5, p.size * fade), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}
