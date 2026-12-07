// render.js — the painter. One job: draw Gull Rock at dusk on the canvas,
// one painted layer at a time, and the dialogue box, hotspots and win panel
// on top. Everything is canvas shapes; there are no image files.

import { CANVAS_W, CANVAS_H, PALETTE } from './config.js';
import { visibleHotspots } from './world.js';
import { drawInventoryStrip } from './inventory.js';
import { currentLine } from './dialog.js';
import { elapsedText } from './puzzles.js';

// A tiny seeded random so the stars and waves look the same every run.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Break a line into lines that fit a width, for the dialogue box.
export function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function paintSky(ctx, state) {
  const grad = ctx.createLinearGradient(0, 0, 0, 320);
  grad.addColorStop(0, PALETTE.skyTop);
  grad.addColorStop(0.55, PALETTE.skyMid);
  grad.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS_W, 320);
  // Early stars, seeded so they never move.
  const rand = mulberry32(7);
  ctx.fillStyle = 'rgba(255, 244, 214, 0.85)';
  for (let i = 0; i < 46; i++) {
    const x = rand() * CANVAS_W;
    const y = rand() * 150;
    const r = rand() * 1.6 + 0.5;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // The low sun and its glow over the sea.
  const sun = { x: 215, y: 185, r: 58 };
  const glow = ctx.createRadialGradient(sun.x, sun.y, 8, sun.x, sun.y, 190);
  glow.addColorStop(0, 'rgba(255, 158, 87, 0.85)');
  glow.addColorStop(1, 'rgba(255, 158, 87, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sun.x - 200, sun.y - 200, 400, 400);
  ctx.fillStyle = PALETTE.sunCore;
  ctx.beginPath();
  ctx.arc(sun.x, sun.y, sun.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.sunGlow;
  ctx.beginPath();
  ctx.arc(sun.x, sun.y, sun.r * 0.72, 0, Math.PI * 2);
  ctx.fill();
}

export function paintSea(ctx, state) {
  const grad = ctx.createLinearGradient(0, 300, 0, 480);
  grad.addColorStop(0, PALETTE.seaFar);
  grad.addColorStop(1, PALETTE.seaNear);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 300, CANVAS_W, 180);
  // Sun road on the water: a soft warm glow beneath the sun.
  const road = ctx.createRadialGradient(215, 360, 8, 215, 360, 110);
  road.addColorStop(0, 'rgba(255, 176, 92, 0.6)');
  road.addColorStop(1, 'rgba(255, 176, 92, 0)');
  ctx.fillStyle = road;
  ctx.beginPath();
  ctx.ellipse(215, 375, 110, 46, 0, 0, Math.PI * 2);
  ctx.fill();
  // Seeded wave strokes.
  const rand = mulberry32(21);
  ctx.strokeStyle = 'rgba(230, 240, 255, 0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const x = rand() * CANVAS_W;
    const y = 315 + rand() * 150;
    const len = 26 + rand() * 42;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + len, y);
    ctx.stroke();
  }
}

export function paintGround(ctx, state) {
  // Grassy cliff top, then the beach down to the bottom of the screen.
  ctx.fillStyle = PALETTE.grass;
  ctx.fillRect(0, 460, CANVAS_W, 34);
  const grad = ctx.createLinearGradient(0, 494, 0, CANVAS_H);
  grad.addColorStop(0, PALETTE.sandDry);
  grad.addColorStop(1, PALETTE.sandWet);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 494, CANVAS_W, CANVAS_H - 494);
  // Tide pools near the chest.
  ctx.fillStyle = 'rgba(61, 90, 128, 0.55)';
  ctx.beginPath();
  ctx.ellipse(1125, 622, 74, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(980, 660, 52, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  // Seeded pebbles and shells.
  const rand = mulberry32(33);
  for (let i = 0; i < 30; i++) {
    const x = rand() * CANVAS_W;
    const y = 510 + rand() * 190;
    ctx.fillStyle = rand() > 0.5 ? '#7d6242' : '#d8c49a';
    ctx.beginPath();
    ctx.arc(x, y, 2 + rand() * 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function paintLighthouse(ctx, state) {
  const cx = 640;
  const baseY = 470;
  // The tower: a white column with two red bands, wider at the foot.
  ctx.fillStyle = PALETTE.towerWhite;
  ctx.beginPath();
  ctx.moveTo(cx - 52, baseY);
  ctx.lineTo(cx - 34, 150);
  ctx.lineTo(cx + 34, 150);
  ctx.lineTo(cx + 52, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.towerRed;
  ctx.beginPath();
  ctx.moveTo(cx - 47, 380);
  ctx.lineTo(cx - 41, 330);
  ctx.lineTo(cx + 41, 330);
  ctx.lineTo(cx + 47, 380);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx - 39, 250);
  ctx.lineTo(cx - 35, 210);
  ctx.lineTo(cx + 35, 210);
  ctx.lineTo(cx + 39, 250);
  ctx.closePath();
  ctx.fill();
  // The door, or the open dark doorway with the clock inside.
  if (state.flags.doorOpen) {
    ctx.fillStyle = '#241a10';
    roundRect(ctx, cx - 20, baseY - 62, 40, 62, 6);
    ctx.fill();
    ctx.fillStyle = '#f7efdc';
    ctx.beginPath();
    ctx.arc(cx, baseY - 96, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1d1a16';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, baseY - 96);
    ctx.lineTo(cx, baseY - 108);
    ctx.moveTo(cx, baseY - 96);
    ctx.lineTo(cx + 8, baseY - 92);
    ctx.stroke();
  } else {
    ctx.fillStyle = PALETTE.woodDark;
    roundRect(ctx, cx - 20, baseY - 62, 40, 62, 6);
    ctx.fill();
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath();
    ctx.arc(cx + 11, baseY - 32, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // The lamp room: dark glass until the lamp is lit, then gold.
  ctx.fillStyle = '#2c2c38';
  ctx.fillRect(cx - 36, 108, 72, 44);
  if (state.flags.lampLit) {
    const glow = ctx.createRadialGradient(cx, 130, 6, cx, 130, 150);
    glow.addColorStop(0, 'rgba(255, 214, 110, 0.95)');
    glow.addColorStop(1, 'rgba(255, 214, 110, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 160, -20, 320, 300);
    ctx.fillStyle = '#ffe9a8';
    ctx.fillRect(cx - 30, 112, 60, 36);
    // The beam, turning over the sea.
    ctx.fillStyle = 'rgba(255, 230, 150, 0.28)';
    ctx.beginPath();
    ctx.moveTo(cx, 130);
    ctx.lineTo(180, 300);
    ctx.lineTo(180, 200);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillStyle = '#14141e';
    ctx.fillRect(cx - 30, 112, 60, 36);
  }
  // Roof cap and railing.
  ctx.fillStyle = PALETTE.towerRed;
  ctx.beginPath();
  ctx.moveTo(cx - 42, 108);
  ctx.lineTo(cx, 78);
  ctx.lineTo(cx + 42, 108);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.arc(cx, 74, 5, 0, Math.PI * 2);
  ctx.fill();
}

export function paintCottage(ctx, state) {
  const c = { x: 1000, y: 380, w: 190, h: 110 };
  // Walls, slate roof, lit window, and the radio on its sill.
  ctx.fillStyle = PALETTE.cottageWall;
  ctx.fillRect(c.x, c.y, c.w, c.h);
  ctx.fillStyle = PALETTE.roofSlate;
  ctx.beginPath();
  ctx.moveTo(c.x - 12, c.y);
  ctx.lineTo(c.x + c.w / 2, c.y - 52);
  ctx.lineTo(c.x + c.w + 12, c.y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.windowLit;
  ctx.fillRect(c.x + 24, c.y + 28, 34, 40);
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 3;
  ctx.strokeRect(c.x + 24, c.y + 28, 34, 40);
  ctx.beginPath();
  ctx.moveTo(c.x + 41, c.y + 28);
  ctx.lineTo(c.x + 41, c.y + 68);
  ctx.moveTo(c.x + 24, c.y + 48);
  ctx.lineTo(c.x + 58, c.y + 48);
  ctx.stroke();
  // The radio: a small wooden box with a dial and an aerial.
  ctx.fillStyle = PALETTE.woodDark;
  roundRect(ctx, 1062, 402, 46, 30, 4);
  ctx.fill();
  ctx.fillStyle = PALETTE.windowLit;
  ctx.beginPath();
  ctx.arc(1072, 417, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2c2c38';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(1100, 402);
  ctx.lineTo(1118, 372);
  ctx.stroke();
  // Door.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(c.x + 120, c.y + 48, 36, 62);
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.arc(c.x + 148, c.y + 80, 3, 0, Math.PI * 2);
  ctx.fill();
}

export function paintDockAndBoat(ctx, state) {
  // Wooden dock planks and posts at bottom left.
  ctx.fillStyle = PALETTE.woodLight;
  for (let i = 0; i < 6; i++) {
    ctx.fillRect(60 + i * 42, 585, 38, 16);
  }
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(66, 600, 10, 34);
  ctx.fillRect(292, 600, 10, 34);
  // The rowboat, beached beside the dock.
  ctx.fillStyle = '#7a4a26';
  ctx.beginPath();
  ctx.moveTo(120, 628);
  ctx.lineTo(250, 628);
  ctx.lineTo(232, 656);
  ctx.lineTo(140, 656);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a06a3a';
  ctx.fillRect(150, 628, 70, 8);
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(185, 628);
  ctx.lineTo(185, 656);
  ctx.stroke();
  // The tide-pool chest at bottom right.
  const chestX = 1125;
  const chestY = 605;
  ctx.fillStyle = state.flags.chestOpen ? '#3a2a16' : PALETTE.woodDark;
  roundRect(ctx, chestX - 44, chestY - 26, 88, 44, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(chestX - 44, chestY - 8, 88, 6);
  if (!state.flags.chestOpen) {
    ctx.fillStyle = PALETTE.gold;
    ctx.fillRect(chestX - 6, chestY - 12, 12, 16);
  } else {
    ctx.fillStyle = '#2c2114';
    ctx.fillRect(chestX - 38, chestY - 22, 76, 12);
  }
  // The wooden GULL ROCK sign.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(180, 470, 10, 52);
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(138, 440, 104, 34);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('GULL ROCK', 190, 457);
}

export function paintPerson(ctx, state) {
  // Mara: a red dress, dark hair, a silhouette that reads at a glance.
  // She bobs gently while she walks.
  const bob = state.walking ? Math.sin(state.walkBob) * 3 : 0;
  const x = state.maraX;
  const y = state.maraY + bob;
  ctx.save();
  ctx.translate(x, y);
  // Dress.
  ctx.fillStyle = PALETTE.maraDress;
  ctx.beginPath();
  ctx.moveTo(0, -52);
  ctx.lineTo(-13, -6);
  ctx.lineTo(13, -6);
  ctx.closePath();
  ctx.fill();
  // Head and hair.
  ctx.fillStyle = PALETTE.maraSkin;
  ctx.beginPath();
  ctx.arc(0, -60, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.maraHair;
  ctx.beginPath();
  ctx.arc(0, -63, 10, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-10, -63, 5, 16);
  ctx.fillRect(5, -63, 5, 16);
  // Arms, swinging with the walk.
  const swing = state.walking ? Math.sin(state.walkBob) * 5 : 0;
  ctx.strokeStyle = PALETTE.maraSkin;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-6, -46);
  ctx.lineTo(-12, -30 + swing);
  ctx.moveTo(6, -46);
  ctx.lineTo(12, -30 - swing);
  ctx.stroke();
  // Feet.
  ctx.fillStyle = PALETTE.ink;
  ctx.fillRect(-9, -6, 7, 4);
  ctx.fillRect(2, -6, 7, 4);
  ctx.restore();
}

export function paintGull(ctx, state) {
  // The white gull, perched on the sign — it turns its head as the story moves.
  const x = 185;
  const y = 424;
  const stage = state.flags.lampLit ? 2 : state.flags.hasKey ? 1 : 0;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = PALETTE.gullWhite;
  ctx.beginPath();
  ctx.ellipse(0, 0, 16, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(13, -11, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8915a';
  ctx.beginPath();
  ctx.moveTo(19, -12);
  ctx.lineTo(28, -9);
  ctx.lineTo(19, -7);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1d1a16';
  ctx.beginPath();
  ctx.arc(15 + stage, -13, 1.8, 0, Math.PI * 2);
  ctx.fill();
  // A wing that lifts when the lamp is lit.
  ctx.strokeStyle = '#cfcfc4';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-4, -4);
  ctx.quadraticCurveTo(2, -14 - stage * 4, 12, -6);
  ctx.stroke();
  ctx.restore();
}

export function paintSailor(ctx, state) {
  // The old sailor by the cottage: navy coat, white beard, cap.
  const x = 935;
  const y = 445;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1.25, 1.25);
  ctx.fillStyle = '#46688c';
  ctx.beginPath();
  ctx.moveTo(0, -58);
  ctx.lineTo(-14, -4);
  ctx.lineTo(14, -4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(0, -64, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f8f8f2';
  ctx.beginPath();
  ctx.arc(0, -56, 7, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = '#2c3a4a';
  ctx.fillRect(-10, -74, 20, 7);
  ctx.fillRect(-12, -70, 24, 4);
  // His hand lifts in greeting once he trusts Mara.
  ctx.strokeStyle = '#f2c9a0';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(8, -48);
  ctx.lineTo(state.flags.letterShown ? 22 : 14, state.flags.letterShown ? -58 : -34);
  ctx.stroke();
  ctx.fillStyle = '#1d1a16';
  ctx.fillRect(-9, -4, 7, 4);
  ctx.fillRect(2, -4, 7, 4);
  ctx.restore();
}

export function paintFerry(ctx, state) {
  // The ferry Marisol, arriving on the horizon once the radio call lands.
  if (!state.flags.ferryHere) return;
  const x = 990;
  const y = 348;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#f4ede0';
  ctx.beginPath();
  ctx.moveTo(-52, 0);
  ctx.lineTo(52, 0);
  ctx.lineTo(40, 16);
  ctx.lineTo(-40, 16);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.towerRed;
  ctx.fillRect(-52, -4, 104, 6);
  ctx.fillStyle = '#33506e';
  ctx.fillRect(-30, -22, 60, 20);
  ctx.fillStyle = PALETTE.windowLit;
  for (let i = 0; i < 4; i++) ctx.fillRect(-24 + i * 14, -17, 8, 8);
  ctx.fillStyle = '#2c2c38';
  ctx.fillRect(-4, -34, 8, 14);
  ctx.restore();
  // Its wake.
  ctx.strokeStyle = 'rgba(240, 248, 255, 0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 70, y + 22);
  ctx.lineTo(x - 120, y + 30);
  ctx.moveTo(x + 70, y + 22);
  ctx.lineTo(x + 120, y + 30);
  ctx.stroke();
}

export function paintHotspotMarkers(ctx, state) {
  const now = Date.now();
  for (const spot of visibleHotspots(state)) {
    const active = state.hoverId === spot.id || state.focusId === spot.id;
    const glow = active || (state.hoverGlowUntil && now < state.hoverGlowUntil && state.hoverId === spot.id);
    ctx.save();
    ctx.strokeStyle = active ? '#ffd98a' : 'rgba(255, 217, 138, 0.75)';
    ctx.lineWidth = active ? 3 : 2;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.arc(spot.x, spot.y, spot.r * 0.62 + (glow ? 4 : 0), 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = active ? '#ffd98a' : 'rgba(255, 217, 138, 0.85)';
    ctx.beginPath();
    ctx.arc(spot.x, spot.y - spot.r * 0.62, 3.5, 0, Math.PI * 2);
    ctx.fill();
    // The label, small and readable, above the ring.
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillStyle = 'rgba(20, 16, 12, 0.72)';
    const labelW = ctx.measureText(spot.label).width + 12;
    ctx.fillRect(spot.x - labelW / 2, spot.y - spot.r - 26, labelW, 18);
    ctx.fillStyle = '#f7efdc';
    ctx.fillText(spot.label, spot.x, spot.y - spot.r - 9);
    ctx.restore();
  }
}

export function paintDialogueBox(ctx, state) {
  const line = currentLine(state);
  if (!line) return;
  const box = { x: 260, y: 470, w: 740, h: 108 };
  ctx.save();
  ctx.fillStyle = 'rgba(24, 18, 12, 0.88)';
  roundRect(ctx, box.x, box.y, box.w, box.h, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2;
  roundRect(ctx, box.x, box.y, box.w, box.h, 10);
  ctx.stroke();
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(line.speaker, box.x + 18, box.y + 12);
  ctx.fillStyle = '#f7efdc';
  ctx.font = '16px Georgia, serif';
  const wrapped = wrapText(ctx, line.text, box.w - 36);
  wrapped.forEach((row, i) => ctx.fillText(row, box.x + 18, box.y + 38 + i * 21));
  ctx.fillStyle = '#d9c9a8';
  ctx.font = '12px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('click to continue ▸', box.x + box.w - 14, box.y + box.h - 20);
  ctx.restore();
}

function paintTitleBar(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(20, 16, 12, 0.72)';
  ctx.fillRect(0, 0, CANVAS_W, 40);
  ctx.fillStyle = '#f7efdc';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText("The Lighthouse Keeper's Last Letter", 18, 21);
  ctx.font = '13px Georgia, serif';
  ctx.fillStyle = '#d9c9a8';
  ctx.fillText('Gull Rock · dusk', 430, 21);
  // Restart button, top right.
  ctx.fillStyle = '#3a2f22';
  roundRect(ctx, 1150, 7, 112, 26, 6);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 1.5;
  roundRect(ctx, 1150, 7, 112, 26, 6);
  ctx.stroke();
  ctx.fillStyle = '#f7efdc';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Restart (R)', 1206, 21);
  ctx.restore();
}

function paintToast(ctx, state) {
  if (!state.toast || Date.now() > state.toastUntil) return;
  ctx.save();
  ctx.font = '14px Georgia, serif';
  const w = ctx.measureText(state.toast).width + 28;
  ctx.fillStyle = 'rgba(20, 16, 12, 0.78)';
  roundRect(ctx, (CANVAS_W - w) / 2, 440, w, 30, 8);
  ctx.fill();
  ctx.fillStyle = '#f7efdc';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(state.toast, CANVAS_W / 2, 456);
  ctx.restore();
}

function paintWinPanel(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(12, 10, 16, 0.62)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  const panel = { x: 340, y: 150, w: 600, h: 330 };
  ctx.fillStyle = PALETTE.paper;
  roundRect(ctx, panel.x, panel.y, panel.w, panel.h, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 3;
  roundRect(ctx, panel.x, panel.y, panel.w, panel.h, 12);
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 30px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText('The Light Is Lit', CANVAS_W / 2, panel.y + 24);
  ctx.font = '16px Georgia, serif';
  const body = 'The beam turns over the sea, and the ferry Marisol answers on the radio: ten minutes out. The letter will reach the mainland tonight. Tomas kept the light. Now, so do you.';
  const wrapped = wrapText(ctx, body, panel.w - 72);
  wrapped.forEach((row, i) => ctx.fillText(row, CANVAS_W / 2, panel.y + 76 + i * 23));
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillStyle = '#7a4a26';
  ctx.fillText(`Solved in ${state.clicks} clicks · ${state.walks} walks · ${elapsedText(state)}`, CANVAS_W / 2, panel.y + 216);
  // Play again button.
  ctx.fillStyle = PALETTE.towerRed;
  roundRect(ctx, 540, 520, 200, 46, 8);
  ctx.fill();
  ctx.fillStyle = '#f7efdc';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('Play again', CANVAS_W / 2, 544);
  ctx.restore();
}

// Draw one whole frame: the scene, then the people, then the interface.
export function paintFrame(ctx, state) {
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  paintSky(ctx, state);
  paintSea(ctx, state);
  paintFerry(ctx, state);
  paintGround(ctx, state);
  paintLighthouse(ctx, state);
  paintCottage(ctx, state);
  paintDockAndBoat(ctx, state);
  paintGull(ctx, state);
  paintSailor(ctx, state);
  paintPerson(ctx, state);
  paintHotspotMarkers(ctx, state);
  drawInventoryStrip(ctx, state);
  paintToast(ctx, state);
  paintDialogueBox(ctx, state);
  paintTitleBar(ctx, state);
  if (state.flags.won && !state.dialogue) paintWinPanel(ctx, state);
}
