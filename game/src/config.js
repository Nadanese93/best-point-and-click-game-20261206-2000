// config.js — one job: every tunable constant for "The Lighthouse Keeper's Last Letter".
// Palette, canvas size, walk speed and the staging hooks for screenshots live here
// so no other file hard-codes a number that belongs to the game's look.

export const CANVAS_W = 1280;
export const CANVAS_H = 720;

// Sunset palette: warm painterly dusk over a cold sea.
export const PALETTE = {
  skyTop: '#2e2a55',
  skyMid: '#b85c6e',
  skyLow: '#f2a35e',
  sunCore: '#ffd98a',
  sunHalo: '#ff9e5e',
  seaDeep: '#274b63',
  seaShallow: '#4d7d8a',
  seaGlint: '#ffc978',
  sand: '#c99a68',
  rockDark: '#4a3f4d',
  rockLight: '#7a5f66',
  grass: '#5d7048',
  cottageWall: '#e8d3a8',
  cottageRoof: '#8a4a3c',
  towerWhite: '#f3e6c8',
  towerBand: '#a03d2d',
  towerTop: '#2f2a33',
  woodDark: '#5a3a28',
  woodLight: '#8a5f3c',
  uiPanel: 'rgba(28, 20, 38, 0.88)',
  uiEdge: '#e8c98a',
  uiText: '#fdf3d8',
  uiMuted: '#d8b98a',
  accent: '#ffd98a',
};

export const WALK_SPEED_PX_PER_SEC = 420;
export const HOVER_GLOW_MS = 900;

// Staging hook for screenshots: ?shot=cover|dialogue|puzzle|ending
// stages a real game state through the same code path as play.
export function shotStage() {
  const params = new URLSearchParams(window.location.search);
  return params.get('shot') || '';
}
