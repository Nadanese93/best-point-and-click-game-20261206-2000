// world.js — Gull Rock itself: where the hotspots are, what they are called,
// and which of them the player can see right now. One job: the map.

// Every hotspot: its id, its label, the point the player clicks, the ring
// radius, and the spot on the beach Mara walks to before she uses it.
export const HOTSPOTS = [
  { id: 'chest', label: 'Tide-pool chest', x: 1125, y: 605, r: 46, walkX: 1030, walkY: 600 },
  { id: 'gull', label: 'White gull', x: 185, y: 420, r: 34, walkX: 250, walkY: 555 },
  { id: 'door', label: 'Lighthouse door', x: 640, y: 425, r: 44, walkX: 640, walkY: 560 },
  { id: 'clock', label: 'Tower clock', x: 640, y: 330, r: 36, walkX: 640, walkY: 560 },
  { id: 'sailor', label: 'Old sailor', x: 935, y: 445, r: 40, walkX: 855, walkY: 560 },
  { id: 'radio', label: 'Cottage radio', x: 1085, y: 415, r: 36, walkX: 990, walkY: 560 },
  { id: 'lamp', label: 'Lamp room', x: 640, y: 135, r: 42, walkX: 640, walkY: 560 },
  { id: 'boat', label: 'Rowboat', x: 185, y: 620, r: 42, walkX: 290, walkY: 600 },
];

// The clock only shows once the door stands open; the lamp room only answers
// once Mara has something to do with it. Everything else is always there.
export function visibleHotspots(state) {
  return HOTSPOTS.filter((spot) => {
    if (spot.id === 'clock') return state.flags.doorOpen;
    return true;
  });
}

// The hotspot under a canvas point, nearest first, or null.
export function hotspotAt(state, x, y) {
  let best = null;
  let bestD = Infinity;
  for (const spot of visibleHotspots(state)) {
    const dx = x - spot.x;
    const dy = y - spot.y;
    const d = Math.sqrt(dx * dx + dy * dy);
    if (d <= spot.r + 14 && d < bestD) {
      best = spot;
      bestD = d;
    }
  }
  return best;
}

// Fixed scenery the painter reads: sun, sign, cottage and dock positions.
export const SCENERY = {
  sun: { x: 215, y: 185, r: 58 },
  sign: { x: 185, y: 470 },
  cottage: { x: 1000, y: 380, w: 190, h: 110 },
  dock: { x: 60, y: 585, w: 260, h: 18 },
  lighthouse: { x: 640, baseY: 470, topY: 110, halfW: 52 },
};
