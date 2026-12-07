// puzzles.js — one job: the puzzle chain. Every click on a hotspot lands here,
// and every step is solved from the story (key from the tide, oil from a memory,
// fire from the matches) — never by combining everything with everything.

import { addItem, hasItem, selectItem } from './inventory.js';
import { gullLines, sailorLines, radioLines, boatLines, openDialogue } from './dialog.js';

export function showToast(state, text) {
  state.toast = text;
  state.toastUntil = Date.now() + 2600;
}

function say(state, speaker, lines) {
  openDialogue(state, speaker, lines);
}

// What happens when Mara arrives at a hotspot and uses it (or uses an item on it).
// Returns nothing; it mutates state, opens dialogue, or shows a toast.
export function activateHotspot(state, hotspot) {
  const item = state.selectedItem;
  state.selectedItem = null;

  switch (hotspot.id) {
    case 'chest': {
      if (!state.chestOpened) {
        state.chestOpened = true;
        state.hasBrassKey = true;
        addItem(state, { id: 'key', name: 'Brass key', blurb: 'Warm from the sun. It fits the tower door.' });
        say(state, 'Mara', [
          'The lid gives with a salty groan. Inside, wrapped in oilcloth: a brass key.',
          '"Tomas hid the tower key where only the tide could keep it. Clever old keeper."',
        ]);
      } else {
        say(state, 'Mara', ['The chest is empty now, except for wet sand and one very smug hermit crab.']);
      }
      break;
    }
    case 'door': {
      if (item === 'key' && !state.doorUnlocked) {
        state.doorUnlocked = true;
        say(state, 'Mara', [
          'The brass key turns — once, twice — and the door swings open on the smell of oil and old storms.',
          'Inside the doorway, the tower clock hangs silent, stopped at dusk.',
        ]);
      } else if (!state.doorUnlocked) {
        showToast(state, 'Locked. The keyhole is brass, and shaped like a gull in flight.');
        say(state, 'Mara', ['Locked tight. Tomas hid the key somewhere the tide could keep it...']);
      } else {
        say(state, 'Mara', ['The door stands open. The clock inside waits to be wound.']);
      }
      break;
    }
    case 'clock': {
      if (!state.clockWound) {
        state.clockWound = true;
        say(state, 'Mara', [
          'You wind the clock. Tick... tick... tick. The tower clears its throat after years of silence.',
          '"One more thing, keeper: the lamp is dry. It needs oil before it can burn."',
        ]);
      } else {
        say(state, 'Mara', ['The clock ticks on, steady as a heartbeat. Dusk will not catch it stopped again.']);
      }
      break;
    }
    case 'gull': {
      if (item === 'letter') {
        say(state, 'Gull', [
          'The gull pecks the wax seal once, respectfully. "Tomas\'s hand, sure as sunrise."',
          '"Take it to the sailor, keeper. He has been waiting to hear that letter longer than you have."',
        ]);
      } else {
        say(state, 'Gull', gullLines(state));
      }
      break;
    }
    case 'sailor': {
      if (item === 'letter' && !state.sailorRemembers) {
        state.sailorRemembers = true;
        state.hasLanternOil = true;
        addItem(state, { id: 'oil', name: 'Lantern oil', blurb: 'The sailor’s oil, for a lamp that has been dry too long.' });
        say(state, 'Old Sailor', sailorLines(state));
      } else if (item === 'letter') {
        say(state, 'Old Sailor', ['"I have read it in my heart already, girl. Keep it safe — and light that lamp."']);
      } else {
        say(state, 'Old Sailor', sailorLines(state));
      }
      break;
    }
    case 'lamp': {
      if (item === 'oil' && !state.lampOiled && state.doorUnlocked) {
        state.lampOiled = true;
        say(state, 'Mara', ['You pour the oil slow, the way Tomas taught you. The wick drinks it up, dark and ready.']);
      } else if (item === 'matches' && state.lampOiled && !state.lampLit) {
        lightTheLamp(state);
      } else if (!state.doorUnlocked) {
        say(state, 'Mara', ['The lamp room is high above, behind the locked door. The tower must be opened first.']);
      } else if (!state.lampOiled) {
        showToast(state, 'The lamp is dry. It needs oil first.');
        say(state, 'Mara', ['The great lens is dark and dry as bone. Oil first — then fire.']);
      } else if (state.lampLit) {
        say(state, 'Mara', ['The beam turns slow and sure, painting the sea gold. The ferry will see it.']);
      } else {
        say(state, 'Mara', ['The lamp is oiled and waiting. Strike a match.']);
      }
      break;
    }
    case 'radio': {
      if (!state.radioHeard) state.radioHeard = true;
      say(state, 'Radio', radioLines(state));
      break;
    }
    case 'boat': {
      say(state, 'Mara', boatLines());
      break;
    }
    default: {
      showToast(state, 'Nothing happens.');
    }
  }
}

// The win: the lamp burns, the beam turns, the ferry answers on the radio.
export function lightTheLamp(state) {
  state.lampLit = true;
  state.ferryComing = true;
  state.won = true;
  state.winShown = true;
  say(state, 'Mara', [
    'The match catches. The lamp blooms — and the beam rolls out across the water like sunrise.',
    'On the radio, faint and clear: "...ferry Marisol, we see your light. Ten minutes out."',
    'The letter will reach the mainland tonight. Tomas kept the light. Now, so do you.',
  ]);
}

// Hint line for a wrong item on a hotspot, so a wrong try still teaches.
export function wrongUseHint(state, hotspot) {
  if (!state.selectedItem) return;
  const hints = {
    door: 'The key is brass, and it came from the tide.',
    lamp: state.lampOiled ? 'The lamp is oiled — it wants fire now.' : 'A dry lamp wants oil, not that.',
    chest: 'The chest opens by hand. Something inside is waiting.',
  };
  if (hints[hotspot.id]) showToast(state, hints[hotspot.id]);
}
