// main.js — the game's entry point. One job: own the canvas, the frame loop,
// the restart, and the screenshot stages the harness asks for.

import { CANVAS_W, CANVAS_H, shotStage } from './config.js';
import { createInitialState, resetState } from './state.js';
import { paintFrame } from './render.js';
import { stepWalk, attachInput } from './input.js';
import { openDialogue, gullLines, sailorLines } from './dialog.js';
import { addItem } from './inventory.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const state = createInitialState();

// A fresh start: Mara back on the beach, the chain unsolved.
export function restart() {
  resetState(state);
}

// Put the game into a named moment for a screenshot: cover, dialogue,
// puzzle or ending. A normal visit (no ?shot=) plays from the start.
export function stageForScreenshot(stage) {
  resetState(state);
  if (stage === 'cover') {
    openDialogue(state, 'Gull', gullLines(state));
  } else if (stage === 'dialogue') {
    state.maraX = 1060;
    state.maraY = 560;
    state.flags.chestOpen = true;
    state.flags.hasKey = true;
    state.flags.doorOpen = true;
    state.flags.clockWound = true;
    state.flags.letterShown = true;
    state.flags.hasOil = true;
    addItem(state, { id: 'key', name: 'Brass key', blurb: 'A brass key, green with salt — it fits the tower door.' });
    addItem(state, { id: 'oil', name: 'Lantern oil', blurb: "The sailor's oil, for a lamp that has been dry too long." });
    openDialogue(state, 'Old Sailor', sailorLines(state));
  } else if (stage === 'puzzle') {
    state.maraX = 1060;
    state.maraY = 560;
    state.flags.chestOpen = true;
    state.flags.hasKey = true;
    state.flags.doorOpen = true;
    state.flags.letterShown = true;
    state.flags.hasOil = true;
    addItem(state, { id: 'key', name: 'Brass key', blurb: 'A brass key, green with salt — it fits the tower door.' });
    addItem(state, { id: 'oil', name: 'Lantern oil', blurb: "The sailor's oil, for a lamp that has been dry too long." });
    state.selectedId = 'oil';
    openDialogue(state, 'Mara', ['You wind the clock. Tick... tick... tick. The tower clears its throat after years of silence.']);
    state.flags.clockWound = true;
  } else if (stage === 'ending') {
    state.flags.chestOpen = true;
    state.flags.hasKey = true;
    state.flags.doorOpen = true;
    state.flags.clockWound = true;
    state.flags.letterShown = true;
    state.flags.hasOil = true;
    state.flags.lampOiled = true;
    state.flags.lampLit = true;
    state.flags.radioCalled = true;
    state.flags.ferryHere = true;
    state.flags.won = true;
    state.clicks = 20;
    state.walks = 5;
    state.startedAt = Date.now() - 15000;
    state.wonAt = Date.now();
  }
}

attachInput(canvas, state, restart);

// The loop: walk a step, then paint. requestAnimationFrame keeps it smooth.
let lastTime = performance.now();
function frameLoop(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  stepWalk(state, dt);
  paintFrame(ctx, state);
  requestAnimationFrame(frameLoop);
}

// The staged moment, if the URL asked for one, then the loop starts.
const stage = shotStage();
if (stage) stageForScreenshot(stage);
requestAnimationFrame(frameLoop);

// A handle for the playtest harness: read the state, restart, or re-stage.
window.__game = { state, restart, stageForScreenshot, canvas };
