// dialog.js — every spoken line in the game. One job: given the story so
// far, say what a speaker says next. The gull, the sailor, the radio and the
// boat all remember what Mara has already done.

import { progressStage } from './state.js';

// Open a dialogue box: speaker name plus the lines to step through.
export function openDialogue(state, speaker, lines) {
  state.dialogue = { speaker, lines, index: 0 };
}

// Step to the next line; returns true while there is more to say.
export function advanceDialogue(state) {
  if (!state.dialogue) return false;
  state.dialogue.index += 1;
  if (state.dialogue.index >= state.dialogue.lines.length) {
    state.dialogue = null;
    return false;
  }
  return true;
}

export function currentLine(state) {
  if (!state.dialogue) return null;
  return { speaker: state.dialogue.speaker, text: state.dialogue.lines[state.dialogue.index] };
}

// The gull on the GULL ROCK sign: the game's greeter, and its memory.
// It knows Tomas went quiet, and it notices every step Mara takes.
export function gullLines(state) {
  const stage = progressStage(state);
  if (stage >= 6) return ['Caw! The light is back, keeper. Even the fish are looking up.'];
  if (stage >= 3) return ['Caw! The tower is humming again. Tomas would have liked that sound.'];
  if (stage >= 1) return ['Caw! A brass key, shining. The tower door has waited years for it.'];
  return [
    'Caw! A visitor at dusk — the first since Tomas went quiet.',
    'You must be the niece. The letter in your pack says so. He talked about you every evening.',
  ];
}

// The old sailor by the cottage: the story's heart. He only trusts Mara
// once she shows him Tomas's letter — then he hands over the lantern oil.
export function sailorIntroLine(state) {
  if (state.flags.letterShown) {
    return 'The letter — Tomas wrote that the week before the storm. He talked about you every evening.';
  }
  return 'Tomas? Aye, I knew him. Forty years he kept that light, and then the sea took his voice, not his lamp.';
}

export function sailorLines(state) {
  if (state.flags.letterShown) {
    return [
      'The letter — Tomas wrote that the week before the storm. He talked about you every evening.',
      'Take my oil, keeper. A lamp that has been dry too long deserves one last burning.',
    ];
  }
  return [
    'Tomas? Aye, I knew him. Forty years he kept that light, and then the sea took his voice, not his lamp.',
    'If you carry proof you are his blood, show it to me. A stranger I will not help — a niece I will.',
  ];
}

// The cottage radio: silent until the lamp burns, then the ferry answers.
export function radioLines(state) {
  if (state.flags.lampLit) {
    return [
      '...Marisol to Gull Rock, Marisol to Gull Rock. We see your light, keeper. Ten minutes out.',
      'The letter will reach the mainland tonight. Tomas kept the light. Now, so do you.',
    ];
  }
  return ['Static. The ferry only answers a light it can see — and the lamp has been dark for years.'];
}

// The rowboat at the dock: a hint-giver, never a puzzle solution.
export function boatLines(state) {
  const stage = progressStage(state);
  if (stage >= 7) return ['The ferry Marisol is coming in. Your rowboat can rest — the letter sails tonight.'];
  if (stage >= 6) return ['The lamp burns! Now the radio, keeper — call the ferry home.'];
  if (stage >= 4) return ['The sailor gave you oil. The lamp room is thirsty — take it up the tower.'];
  if (stage >= 2) return ['The tower door stands open. Something inside still ticks — wind it, and the tower will wake.'];
  if (stage >= 1) return ['A brass key! The lighthouse door has waited years for it.'];
  return ['An old rowboat, beached and patient. The tide-pool chest glints — something in it wants finding.'];
}
