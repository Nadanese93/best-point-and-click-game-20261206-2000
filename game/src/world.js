// world.js — one job: describe the island. Every hotspot, NPC and walk-to point
// is data here; input.js asks this file what is under the mouse, render.js asks
// it where things are drawn, puzzles.js asks it what an action means.

export const HOTSPOTS = [
  {
    id: 'door',
    label: 'Lighthouse door',
    short: 'Door',
    // Clickable region (the arched door at the tower base, drawn at y 464..560).
    x: 580, y: 458, w: 90, h: 102,
    walkToX: 620, walkToY: 545,
    marker: { x: 624, y: 446 },
    blurb: 'A round-topped oak door, salt-swollen in its frame.',
  },
  {
    id: 'radio',
    label: 'Old radio',
    short: 'Radio',
    // The radio sits on the cottage windowsill (drawn at y 474..500).
    x: 945, y: 468, w: 75, h: 38,
    walkToX: 950, walkToY: 545,
    marker: { x: 982, y: 460 },
    blurb: 'A brass radio, its dial frozen on the shipping forecast.',
  },
  {
    id: 'chest',
    label: 'Tide-pool chest',
    short: 'Chest',
    // Half-buried in the tide pool at the foot of the rocks.
    x: 1030, y: 552, w: 100, h: 60,
    walkToX: 1075, walkToY: 600,
    marker: { x: 1080, y: 498 },
    blurb: 'A small sea chest, wedged between the rocks by the tide.',
  },
  {
    id: 'gull',
    label: 'Talking gull',
    short: 'Gull',
    // Perched on the signpost by the dock.
    x: 300, y: 380, w: 90, h: 70,
    walkToX: 345, walkToY: 560,
    marker: { x: 345, y: 368 },
    blurb: 'A grey gull with one white wing, watching you like it knows you.',
  },
  {
    id: 'sailor',
    label: 'Old sailor',
    short: 'Sailor',
    // Sitting on a barrel between the tower and the cottage, mending a net.
    x: 760, y: 440, w: 80, h: 110,
    walkToX: 800, walkToY: 545,
    marker: { x: 800, y: 428 },
    blurb: 'An old sailor mending a net. He knew your uncle Tomas.',
  },
  {
    id: 'lamp',
    label: 'Lamp room',
    short: 'Lamp',
    // The glass room at the top of the tower (drawn at y 102..164).
    x: 565, y: 90, w: 130, h: 90,
    walkToX: 620, walkToY: 545,
    marker: { x: 625, y: 60 },
    blurb: 'The lamp room. The great lens is dark and dry.',
  },
  {
    id: 'clock',
    label: 'Tower clock',
    short: 'Clock',
    // Revealed inside the doorway once the door is unlocked (drawn at y 477..511).
    x: 600, y: 472, w: 50, h: 45,
    walkToX: 620, walkToY: 545,
    marker: { x: 624, y: 464 },
    blurb: 'The tower clock, stopped at dusk. Its keyhole waits.',
    hiddenUntil: (state) => state.doorUnlocked,
  },
  {
    id: 'boat',
    label: 'Rowboat',
    short: 'Boat',
    // Mara's rowboat, tied at the dock.
    x: 120, y: 585, w: 130, h: 55,
    walkToX: 210, walkToY: 560,
    marker: { x: 185, y: 575 },
    blurb: 'Your rowboat. You rowed here at dusk, the way Tomas taught you.',
  },
];

// Hotspots the player can actually click right now.
export function visibleHotspots(state) {
  return HOTSPOTS.filter((h) => !h.hiddenUntil || h.hiddenUntil(state));
}

export function hotspotAt(state, x, y) {
  const list = visibleHotspots(state);
  for (let i = list.length - 1; i >= 0; i--) {
    const h = list[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

// Fixed scenery anchors render.js paints around.
export const SCENERY = {
  sun: { x: 420, y: 238, r: 62 },
  tower: { x: 560, y: 180, w: 130, h: 380 },
  cottage: { x: 860, y: 378, w: 190, h: 125 },
  dock: { x: 60, y: 585, w: 320, h: 22 },
  rocks: { x: 990, y: 540, w: 220, h: 110 },
  signpost: { x: 330, y: 430 },
  horizonY: 300,
  groundY: 545,
};
