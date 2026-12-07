// config.js — the fixed numbers for The Lighthouse Keeper's Last Letter.
// One job: every tunable constant lives here so the other modules read it
// instead of inventing their own magic numbers.

export const CANVAS_W = 1280;
export const CANVAS_H = 720;

// Mara walks across the beach at this speed; walking is the game's feel,
// so the number is slow enough to read as a walk, fast enough to never bore.
export const WALK_SPEED_PX_PER_SEC = 170;

// How long a hotspot's hover ring stays bright after the mouse leaves it.
export const HOVER_GLOW_MS = 260;

// Dusk palette for Gull Rock: a low sun, a dark sea, a white tower.
export const PALETTE = {
  skyTop: '#2b3a6e',
  skyMid: '#7a5a8e',
  skyLow: '#e8915a',
  sunCore: '#ffd98a',
  sunGlow: '#ff9e57',
  seaFar: '#3d5a80',
  seaNear: '#274060',
  sandWet: '#8a6f4d',
  sandDry: '#c2a878',
  grass: '#5d7a4a',
  towerWhite: '#f4ede0',
  towerRed: '#b3402f',
  roofSlate: '#4a4a58',
  cottageWall: '#e8d9b8',
  windowLit: '#ffcf6e',
  woodDark: '#5a3d24',
  woodLight: '#8a6a42',
  maraDress: '#c22f2f',
  maraHair: '#2e2118',
  maraSkin: '#f2c9a0',
  sailorCoat: '#33506e',
  gullWhite: '#f8f8f2',
  ink: '#1d1a16',
  paper: '#f7efdc',
  gold: '#d9a441',
};

// Screenshot stages, picked by ?shot= in the page URL. The playtest harness
// and the screenshot run use these; a normal player never sees them.
export function shotStage() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (shot === 'cover' || shot === 'dialogue' || shot === 'puzzle' || shot === 'ending') return shot;
  return null;
}
