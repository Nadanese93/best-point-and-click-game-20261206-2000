// state.js — the game's memory. One job: hold everything that changes as
// Mara plays, and nothing else. A fresh game is createInitialState(); a
// restart is resetState() on the same object shape.

export function createInitialState() {
  return {
    // Where Mara stands on the beach, and where she is walking to.
    maraX: 215,
    maraY: 560,
    walkTargetX: null,
    walkTargetY: null,
    // The hotspot she is walking towards; activated the moment she arrives.
    pendingHotspot: null,
    walking: false,
    facing: 1,
    walkBob: 0,
    // What Mara carries. She starts with Tomas's letter and a box of matches.
    inventory: [
      { id: 'letter', name: 'Letter', blurb: "Tomas's last letter — unsent, sea-stained." },
      { id: 'matches', name: 'Matches', blurb: 'A box of matches, dry against all odds.' },
    ],
    selectedId: null,
    // The puzzle chain, one flag per solved link.
    flags: {
      chestOpen: false,
      hasKey: false,
      doorOpen: false,
      clockWound: false,
      letterShown: false,
      hasOil: false,
      lampOiled: false,
      lampLit: false,
      radioCalled: false,
      ferryHere: false,
      won: false,
    },
    // Dialogue on screen: { speaker, lines, index } or null.
    dialogue: null,
    // A short toast line under the scene ("The chest is locked." and friends).
    toast: '',
    toastUntil: 0,
    // Hovered / keyboard-focused hotspot id, for the glow and the cursor.
    hoverId: null,
    focusId: null,
    // Score-keeping for the win panel.
    clicks: 0,
    walks: 0,
    startedAt: Date.now(),
    wonAt: null,
  };
}

// Put a live state back to the start of the story, keeping the object itself.
export function resetState(state) {
  const fresh = createInitialState();
  for (const key of Object.keys(fresh)) state[key] = fresh[key];
  return state;
}

// Which chapter of the story are we in? The scene re-reads itself through
// this: the gull, the sailor, the radio and the boat all answer differently
// as the number climbs.
export function progressStage(state) {
  const f = state.flags;
  if (f.won) return 8;
  if (f.radioCalled) return 7;
  if (f.lampLit) return 6;
  if (f.lampOiled) return 5;
  if (f.hasOil) return 4;
  if (f.clockWound) return 3;
  if (f.doorOpen) return 2;
  if (f.hasKey) return 1;
  return 0;
}
