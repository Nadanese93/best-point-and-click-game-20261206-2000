// state.js — one job: the whole mutable game state, and the only way to reset it.
// Every flag the NPCs remember and every puzzle step lives here, so a restart is
// one call and can never leave a stale flag behind.

export function createInitialState() {
  return {
    // Where Mara stands, and where she is walking to (null = standing still).
    maraX: 210,
    maraY: 560,
    walkTargetX: null,
    facing: 1, // 1 = right, -1 = left
    walkBob: 0,

    // Puzzle chain, in story order. Each flag is set exactly once, by puzzles.js.
    chestOpened: false,
    hasBrassKey: false,
    doorUnlocked: false,
    clockWound: false,
    sailorRemembers: false, // letter shown: the sailor remembers Mara's uncle
    hasLanternOil: false,
    lampOiled: false,
    lampLit: false,
    ferryComing: false,
    radioHeard: false,

    // Inventory: the letter and the matches are Mara's from the start.
    inventory: [
      { id: 'letter', name: 'Last letter', blurb: "Uncle Tomas's last letter, sealed with wax." },
      { id: 'matches', name: 'Matches', blurb: 'A dry box of matches from the boat.' },
    ],
    selectedItem: null, // inventory id, or null when nothing is selected

    // Dialogue queue: [{ speaker, text }]; empty means no dialogue box is open.
    dialogue: [],
    dialogueSpeaker: '',

    // Win / end state.
    won: false,
    winShown: false,
    startedAt: Date.now(),
    clicks: 0,
    moves: 0,

    // Hover + keyboard focus, for the cursor and the tooltip.
    hoverHotspot: null,
    focusIndex: -1,
    toast: '', // one-line feedback shown under the scene, e.g. "Locked."
    toastUntil: 0,
  };
}

// Reset every flag by building a fresh state object; the caller swaps it in.
export function resetState() {
  return createInitialState();
}

// Progress summary the NPCs use to remember what Mara has done.
export function progressStage(state) {
  if (state.lampLit) return 'lit';
  if (state.lampOiled) return 'oiled';
  if (state.clockWound) return 'wound';
  if (state.doorUnlocked) return 'door';
  if (state.hasBrassKey) return 'key';
  if (state.chestOpened) return 'chest';
  return 'arrived';
}
