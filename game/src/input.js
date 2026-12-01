// Keyboard and mouse state. Held keys live in `down`; one-frame presses live in
// `pressed` and are cleared by the game loop after each update.

import { VIEW } from './config.js';

const PREVENTED = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space']);

export function createInput(canvas) {
  const input = {
    down: new Set(),
    pressed: new Set(),
    mouseX: VIEW.width / 2,
    mouseY: VIEW.height / 2,
    mouseDown: false,
    clicked: false,
    anyGesture: false,
  };

  function onKeyDown(event) {
    if (PREVENTED.has(event.code)) event.preventDefault();
    if (!event.repeat) input.pressed.add(event.code);
    input.down.add(event.code);
    input.anyGesture = true;
  }

  function onKeyUp(event) {
    input.down.delete(event.code);
  }

  function onMouseMove(event) {
    const rect = canvas.getBoundingClientRect();
    input.mouseX = ((event.clientX - rect.left) / rect.width) * VIEW.width;
    input.mouseY = ((event.clientY - rect.top) / rect.height) * VIEW.height;
  }

  function onMouseDown(event) {
    onMouseMove(event);
    input.mouseDown = true;
    input.clicked = true;
    input.anyGesture = true;
  }

  function onMouseUp() {
    input.mouseDown = false;
  }

  function onBlur() {
    input.down.clear();
    input.mouseDown = false;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('mousemove', onMouseMove);
  window.addEventListener('mousedown', onMouseDown);
  window.addEventListener('mouseup', onMouseUp);
  window.addEventListener('blur', onBlur);
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  return input;
}

export function isDown(input, ...codes) {
  return codes.some((code) => input.down.has(code));
}

export function wasPressed(input, ...codes) {
  return codes.some((code) => input.pressed.has(code));
}

export function endInputFrame(input) {
  input.pressed.clear();
  input.clicked = false;
}

export function moveAxis(input) {
  let x = 0;
  let y = 0;
  if (isDown(input, 'KeyA', 'ArrowLeft')) x -= 1;
  if (isDown(input, 'KeyD', 'ArrowRight')) x += 1;
  if (isDown(input, 'KeyW', 'ArrowUp')) y -= 1;
  if (isDown(input, 'KeyS', 'ArrowDown')) y += 1;
  if (x !== 0 && y !== 0) {
    const scale = Math.SQRT1_2;
    x *= scale;
    y *= scale;
  }
  return { x, y };
}
