// dialog.js — one job: everything anyone says. The gull and the sailor remember
// what Mara has done: every line is picked from the current progress stage, so
// talking to them twice is never the same conversation twice.

import { progressStage } from './state.js';

export function openDialogue(state, speaker, lines) {
  state.dialogue = lines.map((text) => ({ speaker, text }));
  state.dialogueSpeaker = speaker;
}

export function advanceDialogue(state) {
  if (state.dialogue.length > 0) state.dialogue.shift();
  if (state.dialogue.length === 0) state.dialogueSpeaker = '';
}

export function currentLine(state) {
  return state.dialogue.length > 0 ? state.dialogue[0] : null;
}

// The gull's lines, by how far Mara has got. It saw everything from the signpost.
export function gullLines(state) {
  const stage = progressStage(state);
  if (stage === 'lit') {
    return [
      'The gull puffs its chest. "Told you the light would bring them. I never miss a boat."',
      '"Your uncle used to feed me the crusts. You can have my perch any evening, keeper."',
    ];
  }
  if (stage === 'oiled' || stage === 'wound') {
    return [
      '"The clock ticks again — I can hear it from my post. Now the lamp, keeper. Oil, then fire."',
      '"The sailor has the oil, if you show him what you carry. He forgets nothing about Tomas."',
    ];
  }
  if (stage === 'door') {
    return [
      '"The door is open! Inside, the clock stopped at dusk. Wind it, and the tower wakes."',
      '"Mind the lamp, though. A dry lamp is just a pretty window."',
    ];
  }
  if (stage === 'key' || stage === 'chest') {
    return [
      '"A brass key! The tide gives back what it takes, if you ask nicely. That opens the tower door."',
      '"Careful with the door — it sticks. Tomas always kicked it twice, like this. Caw."',
    ];
  }
  return [
    '"Caw! A visitor at dusk — the first since Tomas went quiet. You must be the niece."',
    '"Three things sleep on this island: a chest in the tide pool, a clock in the tower, and a lamp with no oil. Wake them in order, keeper."',
  ];
}

// The sailor's lines. Showing him the letter flips sailorRemembers on, and his
// words — and what he hands over — change for the rest of the game.
export function sailorLines(state) {
  if (state.lampLit) {
    return [
      'The sailor stands, shading his eyes. "There she is — the ferry, right on the beam."',
      '"Tomas would be proud, Mara. You kept the light. That is the whole job, and you did it."',
    ];
  }
  if (state.sailorRemembers) {
    if (state.hasLanternOil) {
      return [
        '"The oil is in your pack, girl. Pour it slow, and mind the wick. The lamp drinks deep."',
        '"I mended Tomas\'s nets forty years. He always said: a keeper lights the lamp for strangers she will never meet."',
      ];
    }
    return [
      '"The letter — Tomas wrote that the week before the storm. He talked about you every evening."',
      '"Take my lantern oil. It is yours now. The lamp has been dry too long."',
    ];
  }
  return [
    '"Evening, miss. You look like Tomas around the eyes. What brings you to his rock?"',
    '"If you carry anything of his, show me. I knew that man better than my own brother."',
  ];
}

export function sailorIntroLine(state) {
  return state.sailorRemembers
    ? 'The sailor nods, already smiling. "Still here, keeper."'
    : 'The sailor looks up from his net, squinting at you.';
}

export function radioLines(state) {
  if (state.lampLit) {
    return [
      'The radio crackles alive: "...ferry Marisol to Gull Rock, we see your light. Ten minutes out. Over."',
      'You did it. The letter will reach the mainland tonight.',
    ];
  }
  if (state.radioHeard) {
    return ['Only static. The shipping forecast repeats: dusk, rising tide, ferry at first light.'];
  }
  return [
    'The radio hisses. "...ferry Marisol... first light... Gull Rock..." Then static.',
    'The ferry comes at first light — but only if it can see the lamp.',
  ];
}

export function boatLines() {
  return [
    'Your rowboat, paint peeling, rope still wet. You rowed here at dusk, the way Tomas taught you.',
    'The tide is turning. You cannot row home in the dark — the lamp has to burn first.',
  ];
}
