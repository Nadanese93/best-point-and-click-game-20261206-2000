// input.js — one job: turn mouse and keyboard into game actions. Hover shows
// the cursor and the label; a click walks Mara to the hotspot and uses it on
// arrival, so walking and using answer at once and never leave the player waiting.

import { hotspotAt, visibleHotspots } from './world.js';
import { slotAt } from './inventory.js';
import { activateHotspot, wrongUseHint } from './puzzles.js';
import { advanceDialogue, currentLine } from './dialog.js';
import { WALK_SPEED_PX_PER_SEC } from './config.js';

export function toCanvasCoords(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  return { x: (clientX - rect.left) * scaleX, y: (clientY - rect.top) * scaleY };
}

// Advance Mara's walk by dt seconds. Returns the hotspot she arrived at, or null.
export function stepWalk(state, dt, onArrive) {
  if (state.walkTargetX === null) return;
  const dx = state.walkTargetX - state.maraX;
  const step = WALK_SPEED_PX_PER_SEC * dt;
  state.walkBob += dt * 10;
  if (Math.abs(dx) <= step) {
    state.maraX = state.walkTargetX;
    state.walkTargetX = null;
    state.walkBob = 0;
    const target = state.pendingHotspot;
    state.pendingHotspot = null;
    if (target && onArrive) onArrive(target);
  } else {
    state.maraX += Math.sign(dx) * step;
    state.facing = Math.sign(dx);
  }
}

export function attachInput(canvas, state, hooks) {
  const { onRestart } = hooks;

  function updateHover(clientX, clientY) {
    const { x, y } = toCanvasCoords(canvas, clientX, clientY);
    const h = hotspotAt(state, x, y);
    state.hoverHotspot = h;
    state.hoverX = x;
    state.hoverY = y;
    canvas.style.cursor = h ? 'pointer' : 'default';
  }

  canvas.addEventListener('mousemove', (e) => updateHover(e.clientX, e.clientY));

  canvas.addEventListener('click', (e) => {
    const { x, y } = toCanvasCoords(canvas, e.clientX, e.clientY);
    state.clicks += 1;

    // A dialogue line is open: clicking advances it instead of walking.
    if (currentLine(state)) {
      advanceDialogue(state);
      return;
    }

    // Win overlay is showing (no dialogue left): the Play again button.
    if (state.won && !currentLine(state)) {
      if (x >= 550 && x <= 730 && y >= 446 && y <= 490) {
        onRestart();
        return;
      }
      return; // clicks elsewhere on the overlay do nothing
    }

    // Restart button (top-right corner).
    if (x >= 1120 && x <= 1256 && y >= 16 && y <= 52) {
      onRestart();
      return;
    }

    // Inventory strip: select (or deselect) an object.
    const slot = slotAt(x, y);
    if (slot >= 0 && slot < state.inventory.length) {
      const item = state.inventory[slot];
      state.selectedItem = state.selectedItem === item.id ? null : item.id;
      return;
    }

    // Hotspot: walk there, then use it.
    const h = hotspotAt(state, x, y);
    if (h) {
      if (state.selectedItem) wrongUseHint(state, h);
      state.moves += 1;
      state.pendingHotspot = h;
      state.walkTargetX = h.walkToX;
      state.maraY = h.walkToY;
      if (Math.abs(state.maraX - h.walkToX) < 4) {
        state.walkTargetX = null;
        state.pendingHotspot = null;
        activateHotspot(state, h);
      }
      return;
    }

    // Bare ground: walk there, no action.
    state.pendingHotspot = null;
    state.walkTargetX = Math.max(80, Math.min(1200, x));
    state.maraY = 560;
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'r' || e.key === 'R') {
      onRestart();
      return;
    }
    if (e.key === 'Escape') {
      if (currentLine(state)) advanceDialogue(state);
      state.selectedItem = null;
      return;
    }
    if (e.key === ' ' || e.key === 'Enter') {
      if (currentLine(state)) {
        advanceDialogue(state);
        e.preventDefault();
        return;
      }
      if (e.key === 'Enter' && state.focusIndex >= 0) {
        const list = visibleHotspots(state);
        const h = list[state.focusIndex % list.length];
        if (h) {
          state.pendingHotspot = h;
          state.walkTargetX = h.walkToX;
          state.maraY = h.walkToY;
          if (Math.abs(state.maraX - h.walkToX) < 4) {
            state.walkTargetX = null;
            state.pendingHotspot = null;
            activateHotspot(state, h);
          }
        }
        e.preventDefault();
      }
      return;
    }
    if (e.key === 'Tab') {
      const list = visibleHotspots(state);
      if (list.length === 0) return;
      state.focusIndex = (state.focusIndex + (e.shiftKey ? -1 : 1) + list.length) % list.length;
      state.hoverHotspot = list[state.focusIndex];
      e.preventDefault();
      return;
    }
    if (e.key >= '1' && e.key <= '9') {
      const i = Number(e.key) - 1;
      if (i < state.inventory.length) {
        const item = state.inventory[i];
        state.selectedItem = state.selectedItem === item.id ? null : item.id;
      }
    }
  });
}
