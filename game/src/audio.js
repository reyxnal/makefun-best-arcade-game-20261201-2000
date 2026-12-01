// Procedural WebAudio sounds: every effect is synthesized, no audio files.
// The context is created on the first user gesture so browsers allow playback.

export function createAudio() {
  let context = null;
  let master = null;
  let noiseBuffer = null;
  let lastShootAt = 0;

  function ensureContext() {
    if (context) {
      if (context.state === 'suspended') context.resume();
      return true;
    }
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return false;
    context = new AudioCtor();
    master = context.createGain();
    master.gain.value = 0.32;
    master.connect(context.destination);
    noiseBuffer = context.createBuffer(1, context.sampleRate * 0.5, context.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    return true;
  }

  function tone(type, fromHz, toHz, seconds, volume, delay = 0) {
    if (!context) return;
    const start = context.currentTime + delay;
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(fromHz, start);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, toHz), start + seconds);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + seconds);
    osc.connect(gain);
    gain.connect(master);
    osc.start(start);
    osc.stop(start + seconds + 0.02);
  }

  function noise(seconds, volume, filterHz, delay = 0) {
    if (!context || !noiseBuffer) return;
    const start = context.currentTime + delay;
    const source = context.createBufferSource();
    source.buffer = noiseBuffer;
    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(filterHz, start);
    filter.frequency.exponentialRampToValueAtTime(120, start + seconds);
    const gain = context.createGain();
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + seconds);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    source.start(start);
    source.stop(start + seconds + 0.02);
  }

  return {
    unlock() {
      ensureContext();
    },
    shoot() {
      if (!context) return;
      const now = context.currentTime;
      if (now - lastShootAt < 0.045) return;
      lastShootAt = now;
      tone('square', 840 + Math.random() * 90, 320, 0.07, 0.12);
    },
    dash() {
      noise(0.16, 0.16, 2400);
      tone('sine', 240, 720, 0.14, 0.1);
    },
    graze(multiplier) {
      tone('triangle', 620 + multiplier * 60, 980 + multiplier * 80, 0.09, 0.14);
    },
    kill() {
      noise(0.18, 0.22, 1600);
      tone('sawtooth', 300, 60, 0.16, 0.12);
    },
    hurt() {
      tone('sawtooth', 220, 55, 0.3, 0.3);
      noise(0.25, 0.25, 900);
    },
    shieldSave() {
      tone('triangle', 520, 1040, 0.18, 0.2);
    },
    pickup() {
      tone('sine', 660, 660, 0.07, 0.16);
      tone('sine', 990, 990, 0.1, 0.16, 0.07);
    },
    bomb() {
      noise(0.55, 0.4, 3000);
      tone('sine', 160, 40, 0.5, 0.35);
    },
    wave() {
      tone('triangle', 392, 392, 0.12, 0.18);
      tone('triangle', 587, 587, 0.16, 0.18, 0.12);
    },
    sniperFire() {
      tone('square', 1400, 200, 0.12, 0.14);
    },
    gameOver() {
      tone('triangle', 440, 440, 0.2, 0.2);
      tone('triangle', 330, 330, 0.2, 0.2, 0.2);
      tone('triangle', 220, 110, 0.45, 0.22, 0.4);
    },
  };
}

export const silentAudio = {
  unlock() {},
  shoot() {},
  dash() {},
  graze() {},
  kill() {},
  hurt() {},
  shieldSave() {},
  pickup() {},
  bomb() {},
  wave() {},
  sniperFire() {},
  gameOver() {},
};
