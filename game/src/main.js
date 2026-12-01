// LANTERNFALL ARENA entry point: canvas setup, the frame loop and phase changes.

import { VIEW } from './config.js';
import { createAudio } from './audio.js';
import { drawGameOver, drawHud, drawPaused, drawTitle } from './hud.js';
import { createInput, endInputFrame, wasPressed } from './input.js';
import { drawWorld } from './render.js';
import { applyShotPose, isShotName } from './shots.js';
import { createWorld, startGame, updateWorld } from './world.js';

const canvas = document.getElementById('game');
canvas.width = VIEW.width;
canvas.height = VIEW.height;
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed')) || 20261201;
const shotName = params.get('shot');

const world = createWorld(seed);
const audio = createAudio();
window.__lanternfall = { world };

function drawFrame(input) {
  drawWorld(ctx, world, input);
  if (world.phase === 'title') drawTitle(ctx, world);
  else drawHud(ctx, world);
  if (world.phase === 'gameover') drawGameOver(ctx, world);
  if (world.phase === 'paused') drawPaused(ctx);
}

if (shotName && isShotName(shotName)) {
  const input = applyShotPose(world, shotName);
  drawFrame(input);
  document.body.dataset.shotReady = '1';
} else {
  const input = createInput(canvas);
  let lastTime = performance.now();

  function handlePhaseKeys() {
    if (input.anyGesture) audio.unlock();
    if (world.phase === 'title') {
      if (wasPressed(input, 'Enter') || input.clicked) startGame(world, audio);
    } else if (world.phase === 'playing') {
      if (wasPressed(input, 'KeyP')) world.phase = 'paused';
      else if (wasPressed(input, 'KeyR')) startGame(world, audio);
    } else if (world.phase === 'paused') {
      if (wasPressed(input, 'KeyP')) world.phase = 'playing';
      else if (wasPressed(input, 'KeyR')) startGame(world, audio);
    } else if (world.phase === 'gameover') {
      if (wasPressed(input, 'KeyR', 'Enter')) startGame(world, audio);
    }
  }

  function frame(now) {
    const dt = Math.min(1 / 30, (now - lastTime) / 1000);
    lastTime = now;
    handlePhaseKeys();
    if (world.phase !== 'paused') updateWorld(world, input, dt, audio);
    drawFrame(input);
    endInputFrame(input);
    requestAnimationFrame(frame);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && world.phase === 'playing') world.phase = 'paused';
  });

  requestAnimationFrame(frame);
}
