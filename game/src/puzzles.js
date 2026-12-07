// puzzles.js — the puzzle chain itself. One job: decide what happens when
// Mara arrives at a hotspot, with or without an object in hand.

import { openDialogue, gullLines, sailorLines, radioLines, boatLines } from './dialog.js';
import { addItem, selectedItemObject } from './inventory.js';
import { playPickup, playClick, playWin } from './sfx.js';

// A short line under the scene that fades after a few seconds.
export function showToast(state, text) {
  state.toast = text;
  state.toastUntil = Date.now() + 3600;
}

// A line spoken by Mara herself, in the dialogue box.
export function say(state, text) {
  openDialogue(state, 'Mara', [text]);
}

// A nudge when the player uses the wrong object somewhere.
export function wrongUseHint(state, itemName, place) {
  showToast(state, `${itemName} does not belong at ${place}.`);
  playClick();
}

// The heart of the game: Mara has arrived at a hotspot. What happens depends
// on the chain — each link only opens once the one before it is solved.
export function activateHotspot(state, spot) {
  const f = state.flags;
  const held = selectedItemObject(state);
  state.selectedId = null;

  switch (spot.id) {
    case 'chest': {
      if (f.chestOpen) {
        say(state, 'The tide-pool chest stands open and empty. The sea gave up its key already.');
        return;
      }
      f.chestOpen = true;
      f.hasKey = true;
      addItem(state, { id: 'key', name: 'Brass key', blurb: 'A brass key, green with salt — it fits the tower door.' });
      playPickup();
      say(state, 'Inside the chest, wrapped in oilcloth: a brass key, green with salt. It has to fit the tower door.');
      return;
    }
    case 'door': {
      if (f.doorOpen) {
        say(state, 'The tower door stands open. The clock inside still ticks — wind it, and the tower will wake.');
        return;
      }
      if (held && held.id === 'key') {
        f.doorOpen = true;
        playPickup();
        say(state, 'The brass key turns with a groan, and the tower door swings open. Inside, a clock ticks in the dark.');
        return;
      }
      say(state, 'Locked. The keyhole is brass, and old. Something brass would fit it — something from the tide.');
      return;
    }
    case 'clock': {
      if (f.clockWound) {
        say(state, 'The clock ticks steady now. The tower has cleared its throat after years of silence.');
        return;
      }
      f.clockWound = true;
      playPickup();
      say(state, 'You wind the clock. Tick... tick... tick. The tower clears its throat after years of silence.');
      return;
    }
    case 'sailor': {
      if (held && held.id === 'letter') {
        if (!f.letterShown) {
          f.letterShown = true;
          f.hasOil = true;
          addItem(state, { id: 'oil', name: 'Lantern oil', blurb: "The sailor's oil, for a lamp that has been dry too long." });
          playPickup();
        }
        openDialogue(state, 'Old Sailor', sailorLines(state));
        return;
      }
      if (f.letterShown) {
        openDialogue(state, 'Old Sailor', sailorLines(state));
        return;
      }
      openDialogue(state, 'Old Sailor', sailorLines(state));
      return;
    }
    case 'lamp': {
      if (f.lampLit) {
        say(state, 'The lamp burns bright, and its beam turns over the sea. Now the radio — call the ferry home.');
        return;
      }
      if (held && held.id === 'oil') {
        f.lampOiled = true;
        playPickup();
        say(state, 'You pour the oil into the lamp. It drinks it down. Now a match — one small flame for forty years of dark.');
        return;
      }
      if (held && held.id === 'matches') {
        if (!f.lampOiled) {
          say(state, 'The lamp is dry as bone. A match alone will not light it — it needs oil first.');
          return;
        }
        lightTheLamp(state);
        return;
      }
      if (!f.lampOiled) {
        say(state, 'The lamp room is dark, and the lamp is dry. It needs oil — and then a flame.');
        return;
      }
      say(state, 'The lamp is oiled and waiting. Strike a match.');
      return;
    }
    case 'radio': {
      if (f.radioCalled) {
        say(state, 'The ferry Marisol is ten minutes out. The letter will reach the mainland tonight.');
        return;
      }
      if (!f.lampLit) {
        openDialogue(state, 'Radio', radioLines(state));
        return;
      }
      f.radioCalled = true;
      f.ferryHere = true;
      playWin();
      openDialogue(state, 'Radio', radioLines(state));
      state.flags.won = true;
      state.wonAt = Date.now();
      return;
    }
    case 'gull': {
      openDialogue(state, 'Gull', gullLines(state));
      return;
    }
    case 'boat': {
      openDialogue(state, 'Rowboat', boatLines(state));
      return;
    }
    default: {
      showToast(state, 'Nothing happens here.');
    }
  }
}

// The lamp catches: oil plus a struck match, the beam turns, the sea answers.
export function lightTheLamp(state) {
  state.flags.lampLit = true;
  playWin();
  say(state, 'The match catches. The lamp flares — and the beam turns over the sea for the first time in years.');
}

// How long Mara has been playing, as "Xm Ys" for the win panel.
export function elapsedText(state) {
  const end = state.wonAt || Date.now();
  const seconds = Math.max(0, Math.round((end - state.startedAt) / 1000));
  const minutes = Math.floor(seconds / 60);
  return `${minutes}m ${seconds % 60}s`;
}
