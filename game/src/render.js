// render.js — one job: paint the island. Every pixel on screen comes from this
// file: the sunset sky, the sea, the lighthouse, the cottage, the people, the
// hotspot markers, the dialogue box and the win overlay. No image files are
// loaded; the scene is drawn fresh every frame from the same seeded strokes,
// so a screenshot is always a render of this code.

import { CANVAS_W, CANVAS_H, PALETTE, HOVER_GLOW_MS } from './config.js';
import { SCENERY, visibleHotspots } from './world.js';
import { drawInventoryStrip } from './inventory.js';
import { currentLine } from './dialog.js';

// Deterministic dabs: the same seed paints the same strokes every run.
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function paintSky(ctx, now) {
  const g = ctx.createLinearGradient(0, 0, 0, 320);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(0.55, PALETTE.skyMid);
  g.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_W, 330);

  // Low sun, half-sunk into the horizon haze.
  const sun = SCENERY.sun;
  const halo = ctx.createRadialGradient(sun.x, sun.y, 8, sun.x, sun.y, 150);
  halo.addColorStop(0, 'rgba(255, 217, 138, 0.95)');
  halo.addColorStop(0.4, 'rgba(255, 158, 94, 0.55)');
  halo.addColorStop(1, 'rgba(255, 158, 94, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(sun.x - 160, sun.y - 160, 320, 320);
  ctx.fillStyle = PALETTE.sunCore;
  ctx.beginPath();
  ctx.arc(sun.x, sun.y, sun.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(242, 163, 94, 0.8)';
  ctx.fillRect(sun.x - sun.r, sun.y + 18, sun.r * 2, 10);

  // Painterly cloud strokes, drifting slowly.
  const rnd = mulberry32(20261206);
  ctx.save();
  for (let i = 0; i < 26; i++) {
    const cx = rnd() * CANVAS_W;
    const cy = 30 + rnd() * 180;
    const w = 60 + rnd() * 130;
    const drift = ((now / 24000 + rnd()) % 1) * 40 - 20;
    ctx.fillStyle = rnd() > 0.5 ? 'rgba(255, 190, 140, 0.20)' : 'rgba(90, 70, 110, 0.28)';
    ctx.beginPath();
    ctx.ellipse(cx + drift, cy, w, 7 + rnd() * 9, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function paintSea(ctx, now) {
  const g = ctx.createLinearGradient(0, 300, 0, 560);
  g.addColorStop(0, PALETTE.seaShallow);
  g.addColorStop(1, PALETTE.seaDeep);
  ctx.fillStyle = g;
  ctx.fillRect(0, 300, CANVAS_W, 260);

  // Sun path: glittering strokes on the water, under the low sun.
  const rnd = mulberry32(77);
  for (let i = 0; i < 46; i++) {
    const y = 310 + rnd() * 210;
    const w = 24 + rnd() * 90;
    const x = 420 + (rnd() - 0.5) * (60 + (y - 300) * 1.6);
    const a = 0.10 + rnd() * 0.22;
    ctx.fillStyle = `rgba(255, 201, 120, ${a})`;
    ctx.fillRect(x - w / 2, y, w, 2.5);
  }
  // Slow wave lines.
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.10)';
  ctx.lineWidth = 2;
  for (let r = 0; r < 7; r++) {
    const y = 330 + r * 32;
    ctx.beginPath();
    for (let x = 0; x <= CANVAS_W; x += 16) {
      const yy = y + Math.sin(x / 90 + now / 1400 + r * 1.7) * 4;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
}

function paintGround(ctx) {
  // The island: sand and grass headland from the left, rocks on the right.
  const g = ctx.createLinearGradient(0, 520, 0, 640);
  g.addColorStop(0, '#8a7a52');
  g.addColorStop(0.35, PALETTE.sand);
  g.addColorStop(1, '#7a5f43');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, 560);
  ctx.quadraticCurveTo(320, 520, 640, 545);
  ctx.quadraticCurveTo(980, 570, 1280, 540);
  ctx.lineTo(1280, 640);
  ctx.lineTo(0, 640);
  ctx.closePath();
  ctx.fill();

  // Grass tufts on the headland.
  const rnd = mulberry32(913);
  ctx.strokeStyle = PALETTE.grass;
  ctx.lineWidth = 2;
  for (let i = 0; i < 60; i++) {
    const x = rnd() * 1280;
    const y = 532 + rnd() * 60;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 3, y - 8 - rnd() * 6);
    ctx.moveTo(x + 3, y);
    ctx.lineTo(x + 5, y - 7 - rnd() * 6);
    ctx.stroke();
  }

  // Rocks and the tide pool on the right.
  ctx.fillStyle = PALETTE.rockDark;
  ctx.beginPath();
  ctx.ellipse(1090, 585, 130, 48, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = PALETTE.rockLight;
  ctx.beginPath();
  ctx.ellipse(1050, 568, 46, 26, -0.3, 0, Math.PI * 2);
  ctx.ellipse(1140, 572, 38, 22, 0.25, 0, Math.PI * 2);
  ctx.fill();
  // Tide pool: still water catching the sky.
  ctx.fillStyle = '#7fa8b0';
  ctx.beginPath();
  ctx.ellipse(1075, 596, 62, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 217, 138, 0.5)';
  ctx.beginPath();
  ctx.ellipse(1062, 593, 26, 4, 0, 0, Math.PI * 2);
  ctx.fill();
}

function paintLighthouse(ctx, state) {
  const t = SCENERY.tower;
  // Tower body, slightly tapered, with red bands.
  ctx.fillStyle = PALETTE.towerWhite;
  ctx.beginPath();
  ctx.moveTo(t.x + 12, t.y + t.h);
  ctx.lineTo(t.x + 22, t.y);
  ctx.lineTo(t.x + t.w - 22, t.y);
  ctx.lineTo(t.x + t.w - 12, t.y + t.h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.towerBand;
  ctx.fillRect(t.x + 15, t.y + 92, t.w - 30, 34);
  ctx.fillRect(t.x + 13, t.y + 218, t.w - 26, 34);
  // Shading on the tower's dusk side.
  ctx.fillStyle = 'rgba(90, 60, 90, 0.25)';
  ctx.beginPath();
  ctx.moveTo(t.x + t.w - 40, t.y);
  ctx.lineTo(t.x + t.w - 22, t.y);
  ctx.lineTo(t.x + t.w - 12, t.y + t.h);
  ctx.lineTo(t.x + t.w - 34, t.y + t.h);
  ctx.closePath();
  ctx.fill();

  // Lamp room: glass, glowing when lit. Its base meets the tower top exactly.
  const lx = t.x + 8;
  const ly = t.y - 62;
  ctx.fillStyle = PALETTE.towerTop;
  ctx.fillRect(lx - 6, ly - 14, t.w + 4, 16);
  ctx.fillStyle = state.lampLit ? '#fff3c0' : '#3a3f55';
  ctx.fillRect(lx, ly, t.w - 8, 62);
  ctx.strokeStyle = '#1c1626';
  ctx.lineWidth = 3;
  for (let i = 0; i <= 4; i++) {
    ctx.beginPath();
    ctx.moveTo(lx + (i * (t.w - 8)) / 4, ly);
    ctx.lineTo(lx + (i * (t.w - 8)) / 4, ly + 62);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.towerTop;
  ctx.beginPath();
  ctx.moveTo(lx - 10, ly - 14);
  ctx.lineTo(lx + (t.w - 8) / 2, ly - 44);
  ctx.lineTo(lx + t.w + 2, ly - 14);
  ctx.closePath();
  ctx.fill();
  if (state.lampLit) {
    const glow = ctx.createRadialGradient(625, ly + 30, 6, 625, ly + 30, 120);
    glow.addColorStop(0, 'rgba(255, 240, 180, 0.9)');
    glow.addColorStop(1, 'rgba(255, 240, 180, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(505, ly - 90, 240, 240);
  }

  // The beam, sweeping the sea once the lamp burns.
  if (state.lampLit) {
    const sweep = Math.sin(Date.now() / 2600) * 0.5;
    ctx.save();
    ctx.translate(625, ly + 30);
    ctx.rotate(0.12 + sweep * 0.25);
    const beam = ctx.createLinearGradient(0, 0, 1280, 0);
    beam.addColorStop(0, 'rgba(255, 240, 180, 0.55)');
    beam.addColorStop(1, 'rgba(255, 240, 180, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(1280, -90);
    ctx.lineTo(1280, 60);
    ctx.lineTo(0, 14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Door: arched oak, open once unlocked — the clock shows inside.
  const dx = t.x + 26;
  const dy = t.y + t.h - 96;
  if (state.doorUnlocked) {
    ctx.fillStyle = '#1c1420';
    ctx.beginPath();
    ctx.moveTo(dx, dy + 96);
    ctx.lineTo(dx, dy + 28);
    ctx.arc(dx + 38, dy + 28, 38, Math.PI, 0);
    ctx.lineTo(dx + 76, dy + 96);
    ctx.closePath();
    ctx.fill();
    // The tower clock, ticking inside the doorway, hung high so it stays
    // visible above the dialogue box.
    ctx.fillStyle = '#f3e6c8';
    ctx.beginPath();
    ctx.arc(dx + 38, dy + 30, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2f2a33';
    ctx.lineWidth = 2;
    ctx.stroke();
    const tick = state.clockWound ? Date.now() / 1000 : 5.9;
    ctx.beginPath();
    ctx.moveTo(dx + 38, dy + 30);
    ctx.lineTo(dx + 38 + Math.cos(tick - 1.2) * 11, dy + 30 + Math.sin(tick - 1.2) * 11);
    ctx.moveTo(dx + 38, dy + 30);
    ctx.lineTo(dx + 38 + Math.cos(tick + 2.4) * 8, dy + 30 + Math.sin(tick + 2.4) * 8);
    ctx.stroke();
    // Open door leaf, swung out to the left.
    ctx.fillStyle = PALETTE.woodDark;
    ctx.beginPath();
    ctx.moveTo(dx, dy + 96);
    ctx.lineTo(dx - 26, dy + 88);
    ctx.lineTo(dx - 26, dy + 8);
    ctx.lineTo(dx, dy + 28);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillStyle = PALETTE.woodDark;
    ctx.beginPath();
    ctx.moveTo(dx, dy + 96);
    ctx.lineTo(dx, dy + 28);
    ctx.arc(dx + 38, dy + 28, 38, Math.PI, 0);
    ctx.lineTo(dx + 76, dy + 96);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.woodLight;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(dx + 38, dy + 28);
    ctx.lineTo(dx + 38, dy + 96);
    ctx.stroke();
    ctx.fillStyle = '#e8c25e';
    ctx.beginPath();
    ctx.arc(dx + 52, dy + 66, 5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintCottage(ctx, state) {
  const c = SCENERY.cottage;
  ctx.fillStyle = PALETTE.cottageWall;
  ctx.fillRect(c.x, c.y, c.w, c.h);
  ctx.fillStyle = PALETTE.cottageRoof;
  ctx.beginPath();
  ctx.moveTo(c.x - 14, c.y);
  ctx.lineTo(c.x + c.w / 2, c.y - 52);
  ctx.lineTo(c.x + c.w + 14, c.y);
  ctx.closePath();
  ctx.fill();
  // Warm window, lit from inside.
  ctx.fillStyle = state.lampLit ? '#ffd98a' : '#ffb46a';
  ctx.fillRect(c.x + 22, c.y + 34, 44, 48);
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 3;
  ctx.strokeRect(c.x + 22, c.y + 34, 44, 48);
  ctx.beginPath();
  ctx.moveTo(c.x + 44, c.y + 34);
  ctx.lineTo(c.x + 44, c.y + 82);
  ctx.moveTo(c.x + 22, c.y + 58);
  ctx.lineTo(c.x + 66, c.y + 58);
  ctx.stroke();
  // Door of the cottage.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(c.x + 120, c.y + 48, 42, 77);
  // The old radio on the windowsill, under the window.
  ctx.fillStyle = '#6a4a2a';
  ctx.fillRect(c.x + 92, c.y + 96, 58, 26);
  ctx.fillStyle = '#e8c25e';
  ctx.beginPath();
  ctx.arc(c.x + 108, c.y + 109, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2f2a33';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(c.x + 118, c.y + 96);
  ctx.lineTo(c.x + 130, c.y + 74);
  ctx.stroke();
  if (state.radioHeard && !state.lampLit) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.font = 'italic 12px Georgia, serif';
    ctx.fillText('~ static ~', c.x + 92, c.y + 66);
  }
}

function paintDockAndBoat(ctx) {
  const d = SCENERY.dock;
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(d.x, d.y, d.w, d.h);
  ctx.fillStyle = PALETTE.woodLight;
  for (let i = 0; i < 8; i++) {
    ctx.fillRect(d.x + 8 + i * 38, d.y + 2, 26, 4);
  }
  ctx.fillStyle = '#4a2c18';
  ctx.fillRect(d.x + 300, d.y + 20, 8, 40);
  // Mara's rowboat, tied at the dock.
  ctx.fillStyle = '#7a4a2e';
  ctx.beginPath();
  ctx.moveTo(120, 600);
  ctx.quadraticCurveTo(185, 640, 250, 600);
  ctx.lineTo(238, 588);
  ctx.lineTo(132, 588);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a06a42';
  ctx.fillRect(150, 592, 70, 5);
  ctx.strokeStyle = '#d8c9a8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(250, 600);
  ctx.quadraticCurveTo(300, 585, 368, 606);
  ctx.stroke();
}

// A small painted person: cloak, head, hair, boots. Reads by silhouette.
function paintPerson(ctx, x, y, scale, opts) {
  const s = scale;
  const bob = opts.bob || 0;
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(opts.facing || 1, 1);
  // Cloak.
  ctx.fillStyle = opts.cloak;
  ctx.beginPath();
  ctx.moveTo(-13 * s, 0);
  ctx.quadraticCurveTo(-16 * s, -34 * s, -7 * s, -52 * s);
  ctx.lineTo(7 * s, -52 * s);
  ctx.quadraticCurveTo(16 * s, -34 * s, 13 * s, 0);
  ctx.closePath();
  ctx.fill();
  // Boots.
  ctx.fillStyle = '#2f241c';
  ctx.fillRect(-11 * s, -4 * s, 9 * s, 5 * s);
  ctx.fillRect(2 * s, -4 * s, 9 * s, 5 * s);
  // Head and hair.
  ctx.fillStyle = opts.skin;
  ctx.beginPath();
  ctx.arc(0, -60 * s, 9 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = opts.hair;
  ctx.beginPath();
  ctx.arc(-1 * s, -63 * s, 9.5 * s, Math.PI * 0.9, Math.PI * 2.05);
  ctx.fill();
  ctx.fillRect(-10 * s, -62 * s, 5 * s, 16 * s);
  // Arm, reaching a little toward the scene.
  ctx.strokeStyle = opts.cloak;
  ctx.lineWidth = 5 * s;
  ctx.beginPath();
  ctx.moveTo(6 * s, -46 * s);
  ctx.lineTo(14 * s, -34 * s);
  ctx.stroke();
  ctx.restore();
}

function paintGull(ctx, state, now) {
  const px = SCENERY.signpost.x;
  const py = SCENERY.signpost.y;
  // Signpost.
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(px, py + 130);
  ctx.lineTo(px, py);
  ctx.stroke();
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(px - 52, py + 6, 104, 22);
  ctx.fillStyle = '#2f2a33';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('GULL ROCK', px, py + 21);
  // The gull, perched on top, bobbing and blinking.
  const bob = Math.sin(now / 700) * 2;
  const gx = px + 4;
  const gy = py - 8 + bob;
  ctx.fillStyle = '#e8e8ea';
  ctx.beginPath();
  ctx.ellipse(gx, gy, 20, 13, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d8d8dc';
  ctx.beginPath();
  ctx.ellipse(gx - 16, gy + 4, 14, 7, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f4f4f6';
  ctx.beginPath();
  ctx.arc(gx + 16, gy - 12, 8, 0, Math.PI * 2);
  ctx.fill();
  // One white wing, the gull's mark.
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(gx - 2, gy - 6, 12, 5, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2a35e';
  ctx.beginPath();
  ctx.moveTo(gx + 23, gy - 12);
  ctx.lineTo(gx + 31, gy - 9);
  ctx.lineTo(gx + 23, gy - 7);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1c1626';
  ctx.beginPath();
  ctx.arc(gx + 18, gy - 14, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.textAlign = 'left';
}

function paintSailor(ctx, state) {
  // Sitting on a barrel between the tower and the cottage, mending a net.
  const x = 800;
  const y = 550;
  ctx.fillStyle = '#6a4a2a';
  ctx.beginPath();
  ctx.ellipse(x, y - 8, 22, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#4a2c18';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(x, y - 18, 22, 5, 0, 0, Math.PI);
  ctx.stroke();
  paintPerson(ctx, x, y - 22, 0.95, {
    cloak: '#3c5a6a',
    skin: '#d8a878',
    hair: '#e8e8e8',
    facing: -1,
    bob: 0,
  });
  // Net in his lap.
  ctx.strokeStyle = '#c9b98a';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(x - 18 + i * 10, y - 30);
    ctx.lineTo(x - 10 + i * 10, y - 12);
    ctx.stroke();
  }
}

function paintFerry(ctx, state, now) {
  if (!state.ferryComing) return;
  // The ferry Marisol, coming in on the beam — big enough to spot at a glance.
  const t = Math.min(1, (Date.now() - (state.lampLitAt || Date.now())) / 9000);
  const fx = 1140 - t * 180;
  const fy = 318;
  ctx.save();
  ctx.globalAlpha = 0.35 + t * 0.65;
  // Its own riding light, warm against the dusk sea.
  const glow = ctx.createRadialGradient(fx, fy - 26, 2, fx, fy - 26, 60);
  glow.addColorStop(0, 'rgba(255, 217, 138, 0.9)');
  glow.addColorStop(1, 'rgba(255, 217, 138, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(fx - 60, fy - 88, 120, 120);
  ctx.translate(fx, fy);
  ctx.scale(1.8, 1.8);
  ctx.translate(-fx, -fy);
  ctx.fillStyle = '#3a3340';
  ctx.beginPath();
  ctx.moveTo(fx - 46, fy);
  ctx.lineTo(fx + 46, fy);
  ctx.lineTo(fx + 36, fy + 14);
  ctx.lineTo(fx - 36, fy + 14);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f3e6c8';
  ctx.fillRect(fx - 28, fy - 16, 56, 16);
  ctx.fillStyle = '#ffd98a';
  for (let i = 0; i < 4; i++) ctx.fillRect(fx - 22 + i * 12, fy - 12, 6, 8);
  ctx.strokeStyle = '#2f2a33';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(fx, fy - 16);
  ctx.lineTo(fx, fy - 30);
  ctx.stroke();
  ctx.fillStyle = '#a03d2d';
  ctx.beginPath();
  ctx.moveTo(fx, fy - 30);
  ctx.lineTo(fx + 16, fy - 25);
  ctx.lineTo(fx, fy - 20);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function paintHotspotMarkers(ctx, state, now) {
  const pulse = 0.55 + 0.45 * Math.sin(now / 320);
  for (const h of visibleHotspots(state)) {
    // Once the door stands open, the clock inside is the live hotspot —
    // the door's own marker would only crowd the clock's label.
    if (h.id === 'door' && state.doorUnlocked) continue;
    const m = h.marker;
    // A warm glint dot above each hotspot, so all three read as usable.
    ctx.save();
    ctx.globalAlpha = 0.5 + pulse * 0.5;
    ctx.fillStyle = PALETTE.accent;
    ctx.beginPath();
    ctx.arc(m.x, m.y, 5 + pulse * 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 217, 138, 0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(m.x, m.y, 10 + pulse * 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    // Small label under the glint.
    ctx.fillStyle = 'rgba(28, 20, 38, 0.72)';
    ctx.font = 'bold 12px Georgia, serif';
    const w = ctx.measureText(h.short).width + 12;
    ctx.beginPath();
    ctx.roundRect(m.x - w / 2, m.y + 14, w, 18, 9);
    ctx.fill();
    ctx.fillStyle = '#fdf3d8';
    ctx.textAlign = 'center';
    ctx.fillText(h.short, m.x, m.y + 27);
    ctx.textAlign = 'left';
  }
  // Hover ring + tooltip label for the hotspot under the mouse.
  const hover = state.hoverHotspot;
  if (hover) {
    ctx.save();
    ctx.strokeStyle = PALETTE.accent;
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    ctx.lineDashOffset = -(now / 60) % 14;
    ctx.strokeRect(hover.x - 4, hover.y - 4, hover.w + 8, hover.h + 8);
    ctx.restore();
    const label = hover.label + (state.selectedItem ? '  ·  use ' + state.selectedItem : '');
    ctx.font = 'bold 14px Georgia, serif';
    const w = ctx.measureText(label).width + 18;
    const lx = Math.max(8, Math.min(CANVAS_W - w - 8, (state.hoverX || hover.x) + 14));
    const ly = Math.max(8, (state.hoverY || hover.y) - 34);
    ctx.fillStyle = PALETTE.uiPanel;
    ctx.beginPath();
    ctx.roundRect(lx, ly, w, 26, 8);
    ctx.fill();
    ctx.strokeStyle = PALETTE.uiEdge;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = PALETTE.uiText;
    ctx.fillText(label, lx + 9, ly + 18);
  }
}

function paintDialogueBox(ctx, state) {
  const line = currentLine(state);
  if (!line) return;
  // The dialogue box sits on the right, so Mara (usually stage-left) stays
  // visible beside it — the cover screenshot needs both at once.
  const box = { x: 420, y: 500, w: 600, h: 124 };
  ctx.save();
  ctx.fillStyle = PALETTE.uiPanel;
  ctx.strokeStyle = PALETTE.uiEdge;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(box.x, box.y, box.w, box.h, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.accent;
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText(line.speaker, box.x + 22, box.y + 30);
  ctx.fillStyle = PALETTE.uiMuted;
  ctx.font = 'italic 13px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(state.dialogue.length > 1 ? 'click to continue ▸' : 'click to close ▸', box.x + box.w - 18, box.y + 30);
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.uiText;
  ctx.font = '17px Georgia, serif';
  wrapText(ctx, line.text, box.x + 22, box.y + 58, box.w - 44, 24);
  ctx.restore();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, yy);
      line = word;
      yy += lineHeight;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, x, yy);
}

function paintToast(ctx, state) {
  if (!state.toast || Date.now() > state.toastUntil) return;
  ctx.save();
  ctx.font = 'italic 16px Georgia, serif';
  const w = ctx.measureText(state.toast).width + 28;
  const x = (CANVAS_W - w) / 2;
  ctx.fillStyle = PALETTE.uiPanel;
  ctx.beginPath();
  ctx.roundRect(x, 452, w, 34, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.uiEdge;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = PALETTE.uiText;
  ctx.textAlign = 'center';
  ctx.fillText(state.toast, CANVAS_W / 2, 475);
  ctx.restore();
}

function paintHud(ctx, state) {
  // Title, top-left.
  ctx.save();
  ctx.fillStyle = 'rgba(28, 20, 38, 0.72)';
  ctx.beginPath();
  ctx.roundRect(16, 14, 430, 44, 10);
  ctx.fill();
  ctx.fillStyle = PALETTE.accent;
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText("The Lighthouse Keeper's Last Letter", 30, 34);
  ctx.fillStyle = PALETTE.uiMuted;
  ctx.font = '13px Georgia, serif';
  ctx.fillText('Gull Rock · dusk — light the lamp before first light', 30, 50);
  // Restart button, top-right.
  ctx.fillStyle = 'rgba(28, 20, 38, 0.82)';
  ctx.strokeStyle = PALETTE.uiEdge;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(1120, 16, 136, 36, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.uiText;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('↻  Restart  (R)', 1188, 39);
  ctx.textAlign = 'left';
  ctx.restore();
}

function paintWinOverlay(ctx, state) {
  if (!state.won || currentLine(state)) return;
  ctx.save();
  ctx.fillStyle = 'rgba(20, 12, 30, 0.55)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  const box = { x: 340, y: 180, w: 600, h: 330 };
  ctx.fillStyle = PALETTE.uiPanel;
  ctx.strokeStyle = PALETTE.accent;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(box.x, box.y, box.w, box.h, 16);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.accent;
  ctx.font = 'bold 30px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('The Light Is Lit', CANVAS_W / 2, box.y + 58);
  ctx.fillStyle = PALETTE.uiText;
  ctx.font = '17px Georgia, serif';
  const secs = Math.round((Date.now() - state.startedAt) / 1000);
  const timeText = secs >= 60 ? `${Math.floor(secs / 60)}m ${secs % 60}s` : `${secs}s`;
  const lines = [
    'The beam turns over the sea, and the ferry Marisol',
    'answers on the radio: ten minutes out.',
    '',
    'The letter will reach the mainland tonight.',
    'Tomas kept the light. Now, so do you.',
    '',
    `Solved in ${state.clicks} clicks · ${state.moves} walks · ${timeText}`,
  ];
  lines.forEach((l, i) => ctx.fillText(l, CANVAS_W / 2, box.y + 104 + i * 26));
  // Play again button.
  ctx.fillStyle = PALETTE.accent;
  ctx.beginPath();
  ctx.roundRect(CANVAS_W / 2 - 90, box.y + box.h - 64, 180, 44, 10);
  ctx.fill();
  ctx.fillStyle = '#2f241c';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText('↻  Play again', CANVAS_W / 2, box.y + box.h - 36);
  ctx.restore();
}

function paintChest(ctx, state) {
  // A small sea chest, half-buried at the tide pool's edge.
  const x = 1042;
  const y = 566;
  ctx.save();
  ctx.fillStyle = '#5a3a28';
  ctx.beginPath();
  ctx.roundRect(x, y, 76, 34, 6);
  ctx.fill();
  ctx.fillStyle = state.chestOpened ? '#3a2418' : '#7a5232';
  ctx.beginPath();
  if (state.chestOpened) {
    ctx.moveTo(x, y);
    ctx.lineTo(x + 10, y - 26);
    ctx.lineTo(x + 66, y - 26);
    ctx.lineTo(x + 76, y);
  } else {
    ctx.ellipse(x + 38, y, 38, 12, 0, Math.PI, 0);
  }
  ctx.fill();
  ctx.strokeStyle = '#e8c25e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 38, y - (state.chestOpened ? 26 : 12));
  ctx.lineTo(x + 38, y + 34);
  ctx.stroke();
  ctx.fillStyle = '#e8c25e';
  ctx.beginPath();
  ctx.arc(x + 38, y + 6, 5, 0, Math.PI * 2);
  ctx.fill();
  // Seaweed draped over the lid.
  ctx.strokeStyle = '#3c6a4a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 8, y + 2);
  ctx.quadraticCurveTo(x + 16, y - 10, x + 26, y);
  ctx.moveTo(x + 58, y + 4);
  ctx.quadraticCurveTo(x + 66, y - 8, x + 72, y + 2);
  ctx.stroke();
  ctx.restore();
}

export function render(ctx, state) {
  const now = Date.now();
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  paintSky(ctx, now);
  paintSea(ctx, now);
  paintFerry(ctx, state, now);
  paintGround(ctx);
  paintLighthouse(ctx, state);
  paintCottage(ctx, state);
  paintDockAndBoat(ctx);
  paintChest(ctx, state);
  paintGull(ctx, state, now);
  paintSailor(ctx, state);
  // Mara, walking with a little bob.
  const bob = state.walkTargetX !== null ? Math.abs(Math.sin(state.walkBob)) * 4 : 0;
  paintPerson(ctx, state.maraX, state.maraY, 1.05, {
    cloak: '#a03d2d',
    skin: '#e8b98a',
    hair: '#3a2a1c',
    facing: state.facing,
    bob,
  });
  // The dialogue box sits on the right, so Mara (usually stage-left) stays
  // visible beside it — the cover screenshot needs both at once. Hotspot
  // markers are painted after it, so their labels stay readable over it.
  paintToast(ctx, state);
  paintDialogueBox(ctx, state);
  paintHotspotMarkers(ctx, state, now);
  paintHud(ctx, state);
  drawInventoryStrip(ctx, state);
  paintWinOverlay(ctx, state);
}
