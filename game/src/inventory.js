// inventory.js — Mara's pack. One job: hold the objects, draw the strip at
// the bottom of the screen, and let the player pick one up to use.

import { CANVAS_W, CANVAS_H } from './config.js';

export const STRIP = { x: 24, y: CANVAS_H - 92, w: CANVAS_W - 48, h: 68 };

export function hasItem(state, id) {
  return state.inventory.some((item) => item.id === id);
}

export function addItem(state, item) {
  if (!hasItem(state, item.id)) state.inventory.push(item);
}

export function removeItem(state, id) {
  state.inventory = state.inventory.filter((item) => item.id !== id);
  if (state.selectedId === id) state.selectedId = null;
}

// Tap an item to select it; tap it again to put it down.
export function selectItem(state, id) {
  state.selectedId = state.selectedId === id ? null : id;
}

export function selectedItemObject(state) {
  return state.inventory.find((item) => item.id === state.selectedId) || null;
}

export function slotRect(index) {
  return { x: STRIP.x + 92 + index * 62, y: STRIP.y + 10, w: 48, h: 48 };
}

export function slotAt(state, x, y) {
  for (let i = 0; i < state.inventory.length; i++) {
    const r = slotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return state.inventory[i];
  }
  return null;
}

// One small painted icon per object, drawn with canvas shapes only.
export function drawItemIcon(ctx, id, x, y, size) {
  const s = size;
  ctx.save();
  ctx.translate(x, y);
  if (id === 'letter') {
    ctx.fillStyle = '#f7efdc';
    ctx.fillRect(0, 0, s, s * 0.72);
    ctx.strokeStyle = '#8a6a42';
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 0, s, s * 0.72);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(s / 2, s * 0.4);
    ctx.lineTo(s, 0);
    ctx.stroke();
    ctx.fillStyle = '#b3402f';
    ctx.beginPath();
    ctx.arc(s * 0.72, s * 0.5, s * 0.13, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'matches') {
    ctx.fillStyle = '#c22f2f';
    ctx.fillRect(0, s * 0.1, s * 0.7, s * 0.8);
    ctx.fillStyle = '#f7efdc';
    ctx.fillRect(s * 0.7, s * 0.1, s * 0.3, s * 0.8);
    ctx.fillStyle = '#ffd98a';
    ctx.fillRect(s * 0.12, s * 0.22, s * 0.46, s * 0.1);
    ctx.fillRect(s * 0.12, s * 0.42, s * 0.46, s * 0.1);
  } else if (id === 'key') {
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(s * 0.3, s * 0.42, s * 0.22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(s * 0.48, s * 0.42);
    ctx.lineTo(s * 0.95, s * 0.42);
    ctx.moveTo(s * 0.8, s * 0.42);
    ctx.lineTo(s * 0.8, s * 0.68);
    ctx.moveTo(s * 0.95, s * 0.42);
    ctx.lineTo(s * 0.95, s * 0.68);
    ctx.stroke();
  } else if (id === 'oil') {
    ctx.fillStyle = '#33506e';
    ctx.fillRect(s * 0.18, s * 0.3, s * 0.6, s * 0.55);
    ctx.beginPath();
    ctx.moveTo(s * 0.78, s * 0.35);
    ctx.lineTo(s * 0.98, s * 0.15);
    ctx.lineTo(s * 0.98, s * 0.35);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#d9a441';
    ctx.fillRect(s * 0.4, s * 0.12, s * 0.16, s * 0.2);
    ctx.fillStyle = '#ffd98a';
    ctx.fillRect(s * 0.3, s * 0.5, s * 0.36, s * 0.12);
  }
  ctx.restore();
}

// The strip itself: a PACK label, one slot per object, and the hint line.
export function drawInventoryStrip(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(20, 16, 12, 0.72)';
  ctx.fillRect(STRIP.x, STRIP.y, STRIP.w, STRIP.h);
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 2;
  ctx.strokeRect(STRIP.x, STRIP.y, STRIP.w, STRIP.h);
  ctx.fillStyle = '#f7efdc';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('PACK', STRIP.x + 16, STRIP.y + STRIP.h / 2);
  state.inventory.forEach((item, i) => {
    const r = slotRect(i);
    const selected = state.selectedId === item.id;
    ctx.fillStyle = selected ? '#d9a441' : '#3a2f22';
    ctx.fillRect(r.x - 3, r.y - 3, r.w + 6, r.h + 6);
    ctx.fillStyle = '#f7efdc';
    ctx.fillRect(r.x, r.y, r.w, r.h);
    drawItemIcon(ctx, item.id, r.x + 6, r.y + 6, 36);
    if (selected) {
      ctx.strokeStyle = '#ffd98a';
      ctx.lineWidth = 3;
      ctx.strokeRect(r.x - 3, r.y - 3, r.w + 6, r.h + 6);
    }
  });
  const hint = state.selectedId
    ? `${selectedItemObject(state).name} — ${selectedItemObject(state).blurb} Click where to use it.`
    : 'Click an object, then click where to use it. Tab cycles hotspots, R restarts.';
  ctx.fillStyle = '#d9c9a8';
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(hint, STRIP.x + STRIP.w - 14, STRIP.y + STRIP.h / 2);
  ctx.restore();
}
