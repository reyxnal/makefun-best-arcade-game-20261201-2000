// Deterministic seeded randomness: one stream drives spawns, drops and poses,
// so a given seed always plays and renders the same game.

export function createRng(seed) {
  let state = (seed >>> 0) || 1;
  return function nextRandom() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function rngRange(rng, low, high) {
  return low + rng() * (high - low);
}

export function rngInt(rng, low, high) {
  return Math.floor(rngRange(rng, low, high + 1));
}

export function rngPick(rng, items) {
  return items[Math.min(items.length - 1, Math.floor(rng() * items.length))];
}

export function rngShuffle(rng, items) {
  const copy = items.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

export function rngChance(rng, probability) {
  return rng() < probability;
}

export function rngSign(rng) {
  return rng() < 0.5 ? -1 : 1;
}
