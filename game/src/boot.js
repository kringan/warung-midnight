// Boot and the one loop: state, dialogue, audio and input are wired here, the
// renderer paints every requestAnimationFrame, and the screenshot staging
// short-circuits into a frozen, reproducible frame when ?shot= is present.

import { createState, advanceClock } from './state.js';
import { createDialogue, updateDialogue, clickDialogue, active, say } from './dialogue.js';
import { createRenderer } from './render.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';
import { CANVAS_W, CANVAS_H } from './data/scenes.js';
import { INTRO } from './data/dialogue.js';

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');

const canvas = document.getElementById('game');
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;

const state = createState();
const dialogue = createDialogue();
const renderer = createRenderer(canvas);
const audio = createAudio();

const input = createInput(canvas, state, dialogue, audio);

// The night starts speaking on its own: two lines to set the shift.
if (!shotName) say(dialogue, INTRO);

// Exposed for automated playthrough testing only; the game never reads it.
window.__state = state;

// The ending is queued by the story, not clicked: Danu leaves, the clock
// strikes, the room cross-fades into the pier.
let endingStarted = false;
let endingHold = 0;

if (shotName) {
  stageShot(state, dialogue, shotName);
}

let last = performance.now();
let painted = 0;
const FIXED = 1 / 60;

function frame(now) {
  let dt = Math.min((now - last) / 1000, 0.25);
  last = now;
  if (shotName) {
    // staged frames keep the world still: fixed time, no ticking
    dt = 0;
    renderer.paint(state, dialogue, 2.0);
    painted++;
    if (painted >= 3) window.__shotReady = true;
    requestAnimationFrame(frame);
    return;
  }
  // fixed-step update so dialogue typing and the kettle timer are steady
  let remaining = dt;
  while (remaining > 0) {
    const step = Math.min(remaining, FIXED);
    update(step);
    remaining -= step;
  }
  renderer.paint(state, dialogue, now / 1000);
  requestAnimationFrame(frame);
}

let radioWasOn = false;
let purrsSeen = 0;

function update(dt) {
  updateDialogue(dialogue, dt);
  const f = state.flags;
  if (f.radioOn !== radioWasOn) {
    radioWasOn = f.radioOn;
    audio.setRadio(f.radioOn);
  }
  if ((state.purrCount ?? 0) !== purrsSeen) {
    purrsSeen = state.purrCount ?? 0;
    audio.purr();
  }
  if (state.kettleTimer !== undefined && f.stoveLit && !f.kettleHot) {
    state.kettleTimer -= dt;
    if (state.kettleTimer <= 0) {
      f.kettleHot = true;
      audio.kettleWhistle();
    }
  }
  if (state.pendingEnding && !endingStarted && !active(dialogue)) {
    endingStarted = true;
    audio.horn();
  }
  if (endingStarted && state.scene === 'warung') {
    endingHold += dt;
    if (endingHold > 2.6) {
      state.scene = 'pier';
      advanceClock(state, 26);
    }
  }
}

function beginAmbience() {
  audio.ensure();
  audio.startRain();
  if (state.flags.radioOn) audio.setRadio(true);
}

canvas.addEventListener('pointerdown', beginAmbience, { once: true });
window.addEventListener('keydown', (e) => {
  if (e.key === 'm' || e.key === 'M') audio.toggleMute();
});

requestAnimationFrame(frame);
