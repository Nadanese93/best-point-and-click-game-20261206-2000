// inventory.js — one job: the inventory strip. What Mara carries, which object
// is selected, and how the strip is drawn and clicked. The strip always shows
// at least the letter and the matches, so the cover screenshot always has its
// two objects.

import { PALETTE } from './config.js';

export const STRIP = { x: 24, y: 636, w: 1232, h: 62, slot: 76, gap: 12 };

export function hasItem(state, id) {
  return state.inventory.some((item) => item.id === id);
}

export function addItem(state, item) {
  if (!hasItem(state, item.id)) state.inventory.push(item);
}

export function selectItem(state, id) {
  state.selectedItem = state.selectedItem === id ? null : id;
}

export function selectedItemObject(state) {
  if (!state.selectedItem) return null;
  return state.inventory.find((item) => item.id === state.selectedItem) || null;
}

// Which slot, if any, sits under a canvas point. -1 means the click missed.
export function slotAt(x, y) {
  const s = STRIP;
  if (y < s.y || y > s.y + s.h) return -1;
  const startX = s.x + 70; // the PACK label owns the strip's left end
  const rel = x - startX;
  if (rel < 0) return -1;
  const slotW = s.slot + s.gap;
  const index = Math.floor(rel / slotW);
  if (index < 0 || rel - index * slotW > s.slot) return -1;
  return index;
}

export function slotRect(index) {
  const s = STRIP;
  return { x: s.x + 70 + index * (s.slot + s.gap), y: s.y + 8, w: s.slot, h: s.h - 16 };
}

// Draw one inventory object: a small painted icon per item id.
export function drawItemIcon(ctx, id, x, y, size) {
  const cx = x + size / 2;
  const cy = y + size / 2;
  ctx.save();
  ctx.lineWidth = 2.5;
  if (id === 'letter') {
    ctx.fillStyle = '#f7ecd2';
    ctx.strokeStyle = '#8a6a3c';
    ctx.beginPath();
    ctx.rect(x + size * 0.18, y + size * 0.22, size * 0.64, size * 0.56);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#a03d2d';
    ctx.beginPath();
    ctx.arc(cx, cy + size * 0.06, size * 0.11, 0, Math.PI * 2);
    ctx.fillStyle = '#a03d2d';
    ctx.fill();
    ctx.strokeStyle = '#5a4a3a';
    ctx.beginPath();
    ctx.moveTo(x + size * 0.3, y + size * 0.36);
    ctx.lineTo(x + size * 0.7, y + size * 0.36);
    ctx.moveTo(x + size * 0.3, y + size * 0.5);
    ctx.lineTo(x + size * 0.62, y + size * 0.5);
    ctx.stroke();
  } else if (id === 'matches') {
    ctx.fillStyle = '#7a4a2a';
    ctx.strokeStyle = '#4a2c18';
    ctx.beginPath();
    ctx.rect(x + size * 0.16, y + size * 0.3, size * 0.68, size * 0.42);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffd98a';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.rect(x + size * (0.26 + i * 0.16), y + size * 0.38, size * 0.07, size * 0.26);
      ctx.fill();
    }
    ctx.fillStyle = '#ff5a3c';
    ctx.beginPath();
    ctx.arc(x + size * 0.3, y + size * 0.38, size * 0.05, 0, Math.PI * 2);
    ctx.arc(x + size * 0.46, y + size * 0.38, size * 0.05, 0, Math.PI * 2);
    ctx.arc(x + size * 0.62, y + size * 0.38, size * 0.05, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'key') {
    ctx.strokeStyle = '#d8a83c';
    ctx.fillStyle = '#e8c25e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x + size * 0.34, cy, size * 0.17, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + size * 0.48, cy);
    ctx.lineTo(x + size * 0.86, cy);
    ctx.moveTo(x + size * 0.74, cy);
    ctx.lineTo(x + size * 0.74, cy + size * 0.14);
    ctx.moveTo(x + size * 0.84, cy);
    ctx.lineTo(x + size * 0.84, cy + size * 0.14);
    ctx.stroke();
  } else if (id === 'oil') {
    ctx.fillStyle = '#3c6a4a';
    ctx.strokeStyle = '#24402e';
    ctx.beginPath();
    ctx.roundRect(x + size * 0.24, y + size * 0.32, size * 0.52, size * 0.44, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#8a5f3c';
    ctx.fillRect(x + size * 0.42, y + size * 0.2, size * 0.16, size * 0.14);
    ctx.strokeStyle = '#e8c25e';
    ctx.beginPath();
    ctx.moveTo(x + size * 0.32, y + size * 0.58);
    ctx.lineTo(x + size * 0.68, y + size * 0.58);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawInventoryStrip(ctx, state) {
  const s = STRIP;
  ctx.save();
  ctx.fillStyle = PALETTE.uiPanel;
  ctx.strokeStyle = PALETTE.uiEdge;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(s.x, s.y, s.w, s.h, 10);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = PALETTE.uiMuted;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('PACK', s.x + 14, s.y + s.h / 2);

  state.inventory.forEach((item, i) => {
    const r = slotRect(i);
    const selected = state.selectedItem === item.id;
    ctx.fillStyle = selected ? 'rgba(255, 217, 138, 0.28)' : 'rgba(255, 255, 255, 0.07)';
    ctx.strokeStyle = selected ? PALETTE.accent : 'rgba(232, 201, 138, 0.45)';
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.stroke();
    drawItemIcon(ctx, item.id, r.x + 4, r.y + 4, r.w - 8);
  });

  // The selected object's name and blurb, or a hint when nothing is selected.
  const sel = selectedItemObject(state);
  ctx.fillStyle = PALETTE.uiText;
  ctx.font = '15px Georgia, serif';
  ctx.textAlign = 'left';
  const labelX = s.x + 70 + state.inventory.length * (s.slot + s.gap) + 8;
  if (sel) {
    ctx.fillText(sel.name + ' — ' + sel.blurb, labelX, s.y + s.h / 2);
  } else {
    ctx.fillStyle = PALETTE.uiMuted;
    ctx.font = 'italic 14px Georgia, serif';
    ctx.fillText('Click an object, then click where to use it.  Tab cycles hotspots, R restarts.', labelX, s.y + s.h / 2);
  }
  ctx.restore();
}
