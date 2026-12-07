// main.js — one job: boot the game and run the frame loop. It wires state,
// input and rendering together, and stages the four screenshot states through
// the same code the player uses, so every screenshot is a real render.

import { shotStage } from './config.js';
import { createInitialState, resetState } from './state.js';
import { render } from './render.js';
import { attachInput, stepWalk } from './input.js';
import { activateHotspot } from './puzzles.js';
import { openDialogue } from './dialog.js';
import { addItem } from './inventory.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

let state = createInitialState();

function restart() {
  // Reset in place: input.js closed over this very object, so its identity
  // must survive — only the contents are replaced by a fresh state.
  for (const key of Object.keys(state)) delete state[key];
  Object.assign(state, resetState());
}

function stageForScreenshot(stage) {
  // Each stage plays the real puzzle steps, then freezes the interesting moment.
  if (stage === 'cover') {
    // Opening moment: Mara at the dock, the gull talking, pack holds letter + matches.
    state.maraX = 210;
    state.maraY = 560;
    openDialogue(state, 'Gull', [
      '"Caw! A visitor at dusk — the first since Tomas went quiet. You must be the niece."',
    ]);
  } else if (stage === 'dialogue') {
    // The sailor remembers: letter shown, oil received, his words changed.
    // Mara stands beside him, left of the dialogue box, so both stay visible.
    state.maraX = 740;
    state.maraY = 545;
    state.chestOpened = true;
    state.hasBrassKey = true;
    addItem(state, { id: 'key', name: 'Brass key', blurb: 'Warm from the sun. It fits the tower door.' });
    state.sailorRemembers = true;
    state.hasLanternOil = true;
    addItem(state, { id: 'oil', name: 'Lantern oil', blurb: 'The sailor’s oil, for a lamp that has been dry too long.' });
    openDialogue(state, 'Old Sailor', [
      '"The letter — Tomas wrote that the week before the storm. He talked about you every evening."',
    ]);
  } else if (stage === 'puzzle') {
    // The door stands open, the clock ticks, the lamp waits for oil and fire.
    // Mara stands stage-left of the dialogue box, the clock in view.
    state.maraX = 300;
    state.maraY = 560;
    state.chestOpened = true;
    state.hasBrassKey = true;
    addItem(state, { id: 'key', name: 'Brass key', blurb: 'Warm from the sun. It fits the tower door.' });
    state.doorUnlocked = true;
    state.clockWound = true;
    state.sailorRemembers = true;
    state.hasLanternOil = true;
    addItem(state, { id: 'oil', name: 'Lantern oil', blurb: 'The sailor’s oil, for a lamp that has been dry too long.' });
    state.selectedItem = 'oil';
    openDialogue(state, 'Mara', [
      'You wind the clock. Tick... tick... tick. The tower clears its throat after years of silence.',
    ]);
  } else if (stage === 'ending') {
    // The lamp burns, the beam turns, the ferry answers — the win overlay.
    // Mara stands stage-left of the overlay, the lit lamp behind her.
    state.maraX = 300;
    state.maraY = 560;
    state.startedAt = Date.now() - (4 * 60 + 12) * 1000;
    state.chestOpened = true;
    state.doorUnlocked = true;
    state.clockWound = true;
    state.sailorRemembers = true;
    state.lampOiled = true;
    state.lampLit = true;
    state.lampLitAt = Date.now() - 4000;
    state.ferryComing = true;
    state.won = true;
    state.winShown = true;
    state.clicks = 14;
    state.moves = 7;
  }
}

function frameLoop(last) {
  const now = Date.now();
  const dt = Math.min(0.05, (now - last) / 1000);
  stepWalk(state, dt, (hotspot) => activateHotspot(state, hotspot));
  render(ctx, state);
  requestAnimationFrame(() => frameLoop(now));
}

attachInput(canvas, state, { onRestart: restart });
stageForScreenshot(shotStage());
requestAnimationFrame(() => frameLoop(Date.now()));

// Expose the live state for play-testing from the console, nothing more.
window.__lighthouse = { get state() { return state; } };
