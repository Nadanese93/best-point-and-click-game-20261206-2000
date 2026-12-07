// input.js — mouse, touch and keyboard. One job: turn a click on the canvas
// into Mara walking somewhere and using something, and let the keyboard do
// the same. Walking is the feel: Mara goes to the hotspot first, and only
// then does the hotspot answer.

import { WALK_SPEED_PX_PER_SEC, HOVER_GLOW_MS } from './config.js';
import { hotspotAt, visibleHotspots } from './world.js';
import { slotAt, selectItem } from './inventory.js';
import { activateHotspot, showToast } from './puzzles.js';
import { advanceDialogue } from './dialog.js';
import { playClick } from './sfx.js';

// A mouse or touch point in page pixels becomes a canvas point.
export function toCanvasCoords(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  return { x: (clientX - rect.left) * scaleX, y: (clientY - rect.top) * scaleY };
}

// One walking step: move Mara toward her target. Returns true while she is
// still walking; the moment she arrives, the pending hotspot activates.
export function stepWalk(state, dtSeconds) {
  if (state.walkTargetX === null) {
    state.walking = false;
    return false;
  }
  const dx = state.walkTargetX - state.maraX;
  const dy = state.walkTargetY - state.maraY;
  const dist = Math.sqrt(dx * dx + dy * dy);
  const step = WALK_SPEED_PX_PER_SEC * dtSeconds;
  if (dist <= step) {
    state.maraX = state.walkTargetX;
    state.maraY = state.walkTargetY;
    state.walkTargetX = null;
    state.walkTargetY = null;
    state.walking = false;
    const spot = state.pendingHotspot;
    state.pendingHotspot = null;
    if (spot) activateHotspot(state, spot);
    return false;
  }
  state.maraX += (dx / dist) * step;
  state.maraY += (dy / dist) * step;
  state.facing = dx >= 0 ? 1 : -1;
  state.walkBob += dtSeconds * 9;
  state.walking = true;
  return true;
}

// Send Mara walking to a hotspot; she uses it when she gets there.
export function walkToHotspot(state, spot) {
  if (Math.abs(state.maraX - spot.walkX) < 6 && Math.abs(state.maraY - spot.walkY) < 6) {
    activateHotspot(state, spot);
    return;
  }
  state.walkTargetX = spot.walkX;
  state.walkTargetY = spot.walkY;
  state.pendingHotspot = spot;
  state.walking = true;
  state.walks += 1;
  playClick();
}

// Wire mouse, touch and keyboard to the canvas. `onRestart` is called for R
// and for the win panel's Play again button region (handled by main.js).
export function attachInput(canvas, state, onRestart) {
  let hoverAt = 0;

  function pickSpot(x, y) {
    return hotspotAt(state, x, y);
  }

  canvas.addEventListener('click', (event) => {
    const { x, y } = toCanvasCoords(canvas, event.clientX, event.clientY);
    state.clicks += 1;
    if (state.dialogue) {
      advanceDialogue(state);
      playClick();
      return;
    }
    if (state.flags.won) {
      // The win panel's Play again button.
      if (x >= 540 && x <= 740 && y >= 520 && y <= 566) onRestart();
      return;
    }
    const slot = slotAt(state, x, y);
    if (slot) {
      selectItem(state, slot.id);
      playClick();
      return;
    }
    // The Restart button in the title bar.
    if (x >= 1150 && x <= 1262 && y >= 7 && y <= 33) {
      onRestart();
      return;
    }
    const spot = pickSpot(x, y);
    if (spot) {
      walkToHotspot(state, spot);
      return;
    }
    showToast(state, 'Mara looks at the dusk and keeps walking.');
  });

  canvas.addEventListener('mousemove', (event) => {
    const { x, y } = toCanvasCoords(canvas, event.clientX, event.clientY);
    const spot = pickSpot(x, y);
    state.hoverId = spot ? spot.id : null;
    if (spot) hoverAt = Date.now();
    canvas.style.cursor = spot || slotAt(state, x, y) ? 'pointer' : 'default';
    state.hoverGlowUntil = hoverAt + HOVER_GLOW_MS;
  });

  canvas.addEventListener('mouseleave', () => {
    state.hoverId = null;
    canvas.style.cursor = 'default';
  });

  canvas.addEventListener('keydown', (event) => {
    if (event.key === 'r' || event.key === 'R') {
      onRestart();
      event.preventDefault();
      return;
    }
    if (event.key === 'Tab') {
      const spots = visibleHotspots(state);
      if (spots.length === 0) return;
      const current = spots.findIndex((s) => s.id === state.focusId);
      const next = spots[(current + 1) % spots.length];
      state.focusId = next.id;
      state.hoverId = next.id;
      event.preventDefault();
      return;
    }
    if ((event.key === 'Enter' || event.key === ' ') && state.focusId) {
      const spot = visibleHotspots(state).find((s) => s.id === state.focusId);
      if (spot) {
        state.clicks += 1;
        walkToHotspot(state, spot);
      }
      event.preventDefault();
    }
  });

  // The canvas must be focusable for the keyboard to reach it.
  canvas.tabIndex = 0;
}
