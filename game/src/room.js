// room.js — the whole compartment in ONE frame, painted on canvas: bunks,
// the moonlit window with station signs flashing by (the clue in plain
// sight), timetable poster, sorting pigeonholes, rotary-dial safe, the
// conductor's coat, mail sacks, telegraph desk, stove, washstand — and the
// door with its three locks: keypad, padlock and chain.
import { STATION_SIGNS, SORT_TOWNS } from './story.js';
import { fillRound, strokeRound, circle, ring, line, text, roundRect, seeded, clamp } from './util.js';

export const HOTSPOTS = [
  { id: 'padlock',    label: 'Padlock (Lock 2)',        x: 1062, y: 356, w: 92,  h: 96 },
  { id: 'chain',      label: 'Door Chain (Lock 3)',     x: 1096, y: 292, w: 152, h: 58 },
  { id: 'keypad',     label: 'Door Keypad (Lock 1)',    x: 1024, y: 242, w: 66,  h: 132 },
  { id: 'vent',       label: 'Vent Grille',             x: 1024, y: 102, w: 66,  h: 92 },
  { id: 'door',       label: 'Compartment Door',        x: 1096, y: 84,  w: 156, h: 528 },
  { id: 'coat',       label: "Conductor's Coat",        x: 646,  y: 326, w: 122, h: 222 },
  { id: 'timetable',  label: 'Wall Timetable',          x: 648,  y: 88,  w: 148, h: 224 },
  { id: 'pigeonholes',label: 'Sorting Pigeonholes',     x: 808,  y: 88,  w: 228, h: 216 },
  { id: 'safe',       label: 'Mail Safe · Rotary Dial', x: 826,  y: 336, w: 192, h: 212 },
  { id: 'window',     label: 'Window · Passing Signs',  x: 332,  y: 92,  w: 300, h: 248 },
  { id: 'bunk',       label: 'Bunk & Pillow',           x: 20,   y: 356, w: 292, h: 158 },
  { id: 'sacks',      label: 'Mail Sacks',              x: 326,  y: 436, w: 212, h: 172 },
  { id: 'telegraph',  label: 'Telegraph Key',           x: 538,  y: 428, w: 106, h: 104 },
  { id: 'stove',      label: 'Stove',                   x: 196,  y: 446, w: 116, h: 166 },
  { id: 'washstand',  label: 'Washstand',               x: 20,   y: 516, w: 168, h: 96 },
  { id: 'lamp',       label: 'Hanging Lamp',            x: 438,  y: 52,  w: 88,  h: 96 },
];

const INK = '#2a1c14';
function panel(ctx, x, y, w, h, fill, stroke = INK, r = 8) {
  fillRound(ctx, x, y, w, h, r, fill); strokeRound(ctx, x, y, w, h, r, stroke, 2.5);
}

function drawWallsAndFloor(ctx, t) {
  const wall = ctx.createLinearGradient(0, 52, 0, 636);
  wall.addColorStop(0, '#7a4a34'); wall.addColorStop(0.45, '#93593a'); wall.addColorStop(1, '#6e4030');
  ctx.fillStyle = wall; ctx.fillRect(0, 52, 1280, 584);
  // Teal upper panels with brass rivets — a sleeper car's polished wood and paint.
  ctx.fillStyle = '#2e5f5a'; ctx.fillRect(0, 52, 1280, 34);
  line(ctx, 0, 86, 1280, 86, '#e8b64c', 3);
  const rand = seeded(7);
  for (let x = 24; x < 1280; x += 64) { circle(ctx, x, 69, 4, '#e8b64c'); circle(ctx, x, 69, 1.8, '#8a6420'); }
  for (let x = 0; x <= 1280; x += 160) line(ctx, x, 86, x, 548, 'rgba(42,28,20,0.35)', 2);
  // Floorboards in perspective + a scarlet runner rug.
  const floor = ctx.createLinearGradient(0, 548, 0, 636);
  floor.addColorStop(0, '#5e3a26'); floor.addColorStop(1, '#3e2618');
  ctx.fillStyle = floor; ctx.fillRect(0, 548, 1280, 88);
  for (let i = 0; i <= 16; i++) line(ctx, i * 80, 548, i * 80 - 30, 636, 'rgba(0,0,0,0.35)', 2);
  line(ctx, 0, 548, 1280, 548, INK, 3);
  ctx.beginPath(); ctx.moveTo(300, 636); ctx.lineTo(430, 562); ctx.lineTo(900, 562); ctx.lineTo(1040, 636); ctx.closePath();
  ctx.fillStyle = '#8e2f38'; ctx.fill(); ctx.strokeStyle = '#e8b64c'; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(360, 636); ctx.lineTo(470, 578); ctx.lineTo(870, 578); ctx.lineTo(970, 636); ctx.closePath();
  ctx.strokeStyle = 'rgba(242,212,146,0.7)'; ctx.lineWidth = 2; ctx.stroke();
  // Gentle carriage sway: a warm lamp-glow breathing over the room.
  const glow = ctx.createRadialGradient(640, 150, 40, 640, 300, 760);
  glow.addColorStop(0, `rgba(255,214,130,${0.20 + Math.sin(t * 2.1) * 0.02})`);
  glow.addColorStop(1, 'rgba(255,214,130,0)');
  ctx.fillStyle = glow; ctx.fillRect(0, 52, 1280, 584);
  void rand;
}

function drawBunk(ctx, state) {
  // Upper + lower bunks, striped blankets, suitcases on top.
  panel(ctx, 24, 176, 284, 18, '#4a2e1e');
  panel(ctx, 24, 392, 284, 18, '#4a2e1e');
  for (const x of [30, 292]) { panel(ctx, x, 176, 12, 338, '#5e3a26', INK, 4); }
  // Suitcases on the upper bunk.
  panel(ctx, 48, 128, 104, 50, '#8a5a34'); line(ctx, 48, 153, 152, 153, INK, 3);
  panel(ctx, 88, 128, 14, 50, '#c0392b', INK, 2);
  panel(ctx, 166, 140, 88, 38, '#2e5f5a'); line(ctx, 166, 159, 254, 159, INK, 3);
  text(ctx, 'VELMORA', 200, 150, 'bold 11px Georgia, serif', '#f2d492', 'center');
  // Upper mattress + blanket.
  panel(ctx, 36, 196, 260, 44, '#f2e4c8');
  panel(ctx, 120, 196, 176, 52, '#2e7a72');
  for (let x = 136; x < 296; x += 28) line(ctx, x, 198, x, 246, '#f2d492', 4);
  panel(ctx, 44, 202, 66, 32, '#fff6e0');
  // Lower bunk: pillow (searched), scarlet blanket, folded sheet.
  panel(ctx, 36, 410, 260, 48, '#f2e4c8');
  panel(ctx, 128, 408, 168, 62, '#a8323e');
  for (let x = 144; x < 296; x += 28) line(ctx, x, 410, x, 468, '#e8b64c', 4);
  panel(ctx, 44, 414, 76, 38, state.searchedBunk ? '#e8dcc0' : '#fff6e0');
  if (!state.searchedBunk) text(ctx, '✦', 82, 426, 'bold 18px Georgia, serif', '#c0392b', 'center');
  text(ctx, 'BERTH 7', 116, 486, 'bold 13px Georgia, serif', '#f2d492', 'center');
  // Ladder.
  for (const x of [268, 296]) line(ctx, x, 196, x, 470, '#e8b64c', 5);
  for (let y = 230; y < 470; y += 44) line(ctx, 268, y, 296, y, '#e8b64c', 4);
}

function drawWindow(ctx, t) {
  const x = 336, y = 96, w = 292, h = 240;
  panel(ctx, x - 8, y - 8, w + 16, h + 16, '#4a2e1e', INK, 26);
  ctx.save(); roundRect(ctx, x, y, w, h, 20); ctx.clip();
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#16264e'); sky.addColorStop(0.55, '#2a4a72'); sky.addColorStop(1, '#7a8aa8');
  ctx.fillStyle = sky; ctx.fillRect(x, y, w, h);
  const rand = seeded(42);
  for (let i = 0; i < 70; i++) {
    const sx = x + ((rand() * w + t * 6) % w), sy = y + rand() * 110;
    circle(ctx, sx, sy, rand() * 1.6 + 0.6, 'rgba(255,246,220,0.9)');
  }
  // Moon with halo.
  const halo = ctx.createRadialGradient(x + 228, y + 52, 8, x + 228, y + 52, 70);
  halo.addColorStop(0, 'rgba(255,240,200,0.75)'); halo.addColorStop(1, 'rgba(255,240,200,0)');
  ctx.fillStyle = halo; ctx.fillRect(x, y, w, h);
  circle(ctx, x + 228, y + 52, 26, '#fdf3d0'); circle(ctx, x + 218, y + 44, 6, '#e8dcb8'); circle(ctx, x + 238, y + 62, 4, '#e8dcb8');
  // Passing hills, pines and telegraph poles (parallax scroll).
  for (const [base, amp, speed, colour] of [[196, 26, 34, '#22405e'], [222, 20, 62, '#18304a']]) {
    ctx.beginPath(); ctx.moveTo(x, y + h);
    for (let px = 0; px <= w; px += 8) ctx.lineTo(x + px, y + base + Math.sin((px + t * speed) / 46) * amp * 0.4 - amp * 0.4);
    ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fillStyle = colour; ctx.fill();
  }
  for (let i = 0; i < 7; i++) {
    const px = x + w - ((t * 150 + i * 92) % (w + 120)) + 40;
    line(ctx, px, y + 150, px, y + 228, '#101c2c', 5);
    line(ctx, px - 16, y + 162, px + 16, y + 162, '#101c2c', 4);
  }
  // A station sign flashes by every ten seconds — the clue in plain sight.
  const cycle = t % 10, signIndex = Math.floor(t / 10) % STATION_SIGNS.length;
  if (cycle > 5.6 && cycle < 9.6) {
    const p = (cycle - 5.6) / 4;
    const sx = x + w - p * (w + 190) + 60;
    panel(ctx, sx, y + 168, 178, 40, '#f7ead0', INK, 5);
    line(ctx, sx + 20, y + 208, sx + 20, y + 240, INK, 5); line(ctx, sx + 158, y + 208, sx + 158, y + 240, INK, 5);
    text(ctx, STATION_SIGNS[signIndex], sx + 89, y + 189, 'bold 19px Georgia, serif', '#22364e', 'center');
  }
  // Snow-dusted foreground bank rushing past.
  ctx.fillStyle = '#dfe9f4'; ctx.fillRect(x, y + h - 16, w, 16);
  ctx.restore();
  line(ctx, x + w / 2, y, x + w / 2, y + h, '#4a2e1e', 8);
  line(ctx, x, y + h / 2, x + w, y + h / 2, '#4a2e1e', 6);
  strokeRound(ctx, x - 8, y - 8, w + 16, h + 16, 26, '#e8b64c', 3);
  // Curtains.
  for (const cx of [x - 4, x + w - 34]) {
    panel(ctx, cx, y - 4, 38, 150, '#a8323e', INK, 8);
    for (let i = 1; i < 4; i++) line(ctx, cx + i * 9, y, cx + i * 9, y + 142, 'rgba(0,0,0,0.3)', 3);
  }
  text(ctx, 'NIGHT MAIL · CAR 4', x + w / 2, y + h + 26, 'bold 13px Georgia, serif', '#f2d492', 'center');
}

function drawTimetable(ctx) {
  const x = 652, y = 92, w = 140, h = 216;
  panel(ctx, x, y, w, h, '#f7ead0', INK, 6);
  panel(ctx, x, y, w, 40, '#a8323e', INK, 6);
  text(ctx, 'NIGHT MAIL', x + w / 2, y + 15, 'bold 16px Georgia, serif', '#fff6e0', 'center');
  text(ctx, 'TIMETABLE', x + w / 2, y + 31, 'bold 11px Georgia, serif', '#f2d492', 'center');
  const rows = [['VELMORA', '21:47'], ['ASHBY', '23:05'], ['BRIXHAM', '00:18'], ['CORIN', '01:42'], ['DUNSMORE', '03:07'], ['BORDER', 'DAWN']];
  rows.forEach(([town, time], i) => {
    const ry = y + 58 + i * 21;
    if (i === 0) fillRound(ctx, x + 6, ry - 10, w - 12, 20, 4, '#f2d492');
    text(ctx, town, x + 10, ry, 'bold 12.5px Georgia, serif', '#33475e');
    text(ctx, time, x + w - 10, ry, 'bold 12.5px Georgia, serif', '#a8323e', 'right');
  });
  line(ctx, x + 10, y + 188, x + w - 10, y + 188, '#b98a3e', 2);
  text(ctx, 'keypads reset to', x + w / 2, y + 198, 'italic 11.5px Georgia, serif', '#6e5636', 'center');
  text(ctx, 'the departure time', x + w / 2, y + 212 - 4, 'italic 11.5px Georgia, serif', '#6e5636', 'center');
}

function drawPigeonholes(ctx, state) {
  const x = 812, y = 92, w = 220, h = 208;
  panel(ctx, x, y, w, h, '#5e3a26', INK, 8);
  text(ctx, '✉  SORTING PIGEONHOLES', x + w / 2, y + 16, 'bold 13.5px Georgia, serif', '#f2d492', 'center');
  const towns = [...SORT_TOWNS, 'VELMORA', 'BORDER', 'PARCELS', 'WIRES', 'STAMPS', 'RETURNS', 'CUSTOMS', 'DAWN'];
  towns.forEach((town, i) => {
    const cx = x + 10 + (i % 4) * 52, cy = y + 32 + Math.floor(i / 4) * 56;
    panel(ctx, cx, cy, 46, 50, '#3e2618', '#8a6420', 4);
    // Envelope peeking out, town label beneath.
    fillRound(ctx, cx + 6, cy + 8, 34, 24, 2, i < 4 ? '#fff6e0' : '#e8dcc0');
    line(ctx, cx + 6, cy + 8, cx + 23, cy + 22, '#b98a3e', 2); line(ctx, cx + 40, cy + 8, cx + 23, cy + 22, '#b98a3e', 2);
    if (i < 4) circle(ctx, cx + 34, cy + 14, 4, '#c0392b');
    text(ctx, town, cx + 23, cy + 42, 'bold 8.5px Georgia, serif', i < 4 ? '#ffd970' : '#c9b490', 'center');
  });
  if (state.sorted) text(ctx, 'SORTED A→D ✓', x + w / 2, y + h - 8, 'bold 11px Georgia, serif', '#a8d8b9', 'center');
}

function drawSafe(ctx, state, t) {
  const x = 830, y = 340, w = 184, h = 204;
  panel(ctx, x, y, w, h, state.safeOpen ? '#2e4a44' : '#2e5f5a', INK, 12);
  panel(ctx, x + 12, y + 12, w - 24, h - 24, state.safeOpen ? '#1e332e' : '#357068', '#e8b64c', 10);
  text(ctx, 'MAIL SAFE', x + w / 2, y + 30, 'bold 15px Georgia, serif', '#f2d492', 'center');
  if (state.safeOpen) {
    // Open door swung aside, treasures gone (they are in your satchel).
    panel(ctx, x + 30, y + 52, 92, 118, '#14241f', '#8a6420', 8);
    text(ctx, 'EMPTY', x + 76, y + 104, 'bold 14px Georgia, serif', '#7ab8a8', 'center');
    text(ctx, '(well raided)', x + 76, y + 126, 'italic 11px Georgia, serif', '#7ab8a8', 'center');
    panel(ctx, x + 132, y + 58, 40, 110, '#2e5f5a', '#e8b64c', 8);
    circle(ctx, x + 152, y + 112, 13, '#e8b64c'); circle(ctx, x + 152, y + 112, 5, '#8a6420');
  } else {
    // The great rotary dial, numbers around the rim.
    const cx = x + w / 2, cy = y + 112;
    circle(ctx, cx, cy, 56, '#22364e'); ring(ctx, cx, cy, 56, '#e8b64c', 5); ring(ctx, cx, cy, 40, '#8aa8c8', 2);
    for (let n = 0; n < 10; n++) {
      const a = (n / 10) * Math.PI * 2 - Math.PI / 2 + (state.dialAngle || 0);
      text(ctx, String(n * 10), cx + Math.cos(a) * 47, cy + Math.sin(a) * 47, 'bold 11px Georgia, serif', '#f7ead0', 'center');
    }
    circle(ctx, cx, cy, 22, '#e8b64c'); circle(ctx, cx, cy, 9, '#8a6420');
    line(ctx, cx, cy, cx + Math.cos(-Math.PI / 2 + (state.dialAngle || 0)) * 20, cy + Math.sin(-Math.PI / 2 + (state.dialAngle || 0)) * 20, INK, 4);
    // Pointer at top.
    ctx.beginPath(); ctx.moveTo(cx - 8, cy - 66); ctx.lineTo(cx + 8, cy - 66); ctx.lineTo(cx, cy - 54); ctx.closePath();
    ctx.fillStyle = '#c0392b'; ctx.fill();
    text(ctx, state.safeUnlocked ? 'DIAL READY — CLICK' : 'LOCKED · NEEDS A KEY', cx, y + h - 22, 'bold 12px Georgia, serif', '#ffd970', 'center');
  }
  void t;
}

function drawCoat(ctx, state) {
  const x = 652, y = 330;
  circle(ctx, x + 55, y + 6, 7, '#e8b64c');
  // Conductor's long coat on its hook, brass buttons, deep pockets.
  // Sleeves first, then the broad body of the coat.
  panel(ctx, x - 2, y + 36, 26, 118, '#1e3a4e', INK, 10);
  panel(ctx, x + 86, y + 36, 26, 118, '#1e3a4e', INK, 10);
  circle(ctx, x + 11, y + 158, 10, '#e8b64c'); circle(ctx, x + 99, y + 158, 10, '#e8b64c');
  ctx.beginPath();
  ctx.moveTo(x + 55, y + 10); ctx.lineTo(x + 14, y + 30); ctx.lineTo(x + 10, y + 196);
  ctx.lineTo(x + 100, y + 196); ctx.lineTo(x + 96, y + 30); ctx.closePath();
  ctx.fillStyle = '#274b63'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 55, y + 12); ctx.lineTo(x + 40, y + 40); ctx.lineTo(x + 55, y + 56); ctx.lineTo(x + 70, y + 40); ctx.closePath();
  ctx.fillStyle = '#f7ead0'; ctx.fill(); ctx.stroke();
  line(ctx, x + 55, y + 56, x + 55, y + 196, INK, 3);
  for (let i = 0; i < 4; i++) { circle(ctx, x + 44, y + 74 + i * 24, 4.5, '#e8b64c'); circle(ctx, x + 66, y + 74 + i * 24, 4.5, '#e8b64c'); }
  panel(ctx, x + 16, y + 116, 30, 32, '#1e3a4e', '#e8b64c', 4);
  panel(ctx, x + 64, y + 116, 30, 32, '#1e3a4e', '#e8b64c', 4);
  if (!state.searchedCoat) {
    text(ctx, '✦', x + 31, y + 132, 'bold 17px Georgia, serif', '#ffd970', 'center');
    text(ctx, '✦', x + 79, y + 132, 'bold 17px Georgia, serif', '#ffd970', 'center');
  }
  // Cap on the hook beside it.
  panel(ctx, x + 76, y - 2, 42, 13, '#22364e', INK, 6); fillRound(ctx, x + 83, y - 16, 28, 16, 7, '#274b63');
  circle(ctx, x + 97, y - 8, 5, '#e8b64c');
  text(ctx, 'CONDUCTOR', x + 55, y + 212, 'bold 11px Georgia, serif', '#f2d492', 'center');
}

function drawSacksAndDesk(ctx, state, t) {
  // Mail sacks with town tags.
  const sacks = [[338, 486, 'ASHBY'], [424, 470, 'CORIN'], [382, 528, 'NIGHT MAIL']];
  for (const [sx, sy, tag] of sacks) {
    ctx.beginPath(); ctx.ellipse(sx + 52, sy + 44, 56, 48, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#c9a86a'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(sx + 52, sy + 6, 24, 13, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#a8844e'; ctx.fill(); ctx.stroke();
    line(ctx, sx + 28, sy + 16, sx + 76, sy + 16, '#8e2f38', 5);
    panel(ctx, sx + 16, sy + 36, 72, 24, '#f7ead0', INK, 4);
    text(ctx, tag, sx + 52, sy + 48, 'bold 11px Georgia, serif', '#33475e', 'center');
  }
  if (!state.searchedSacks) text(ctx, '✦', 486, 492, 'bold 20px Georgia, serif', '#ffd970', 'center');
  // Sorting / telegraph desk.
  panel(ctx, 548, 512, 236, 16, '#5e3a26');
  for (const lx of [562, 752]) panel(ctx, lx, 528, 14, 80, '#4a2e1e', INK, 3);
  // Envelopes and parcels on the desk.
  for (let i = 0; i < 4; i++) {
    ctx.save(); ctx.translate(470 + i * 6, 452 - i * 5); ctx.rotate(-0.08 + i * 0.05);
    panel(ctx, -30, -14, 60, 28, '#fff6e0', '#b98a3e', 3); ctx.restore();
  }
  panel(ctx, 792, 566, 58, 42, '#a8844e'); line(ctx, 792, 587, 850, 587, '#8e2f38', 4); line(ctx, 821, 566, 821, 608, '#8e2f38', 4);
  // Telegraph key on its wooden base, wire curling away.
  panel(ctx, 548, 488, 96, 24, '#3e2618', '#e8b64c', 5);
  line(ctx, 560, 488, 622, 466, '#c8ccd4', 6);
  circle(ctx, 630, 462, 13, '#8e2f38'); ring(ctx, 630, 462, 13, INK, 2.5);
  circle(ctx, 562, 488, 7, '#e8b64c');
  ctx.beginPath(); ctx.moveTo(644, 500); ctx.bezierCurveTo(700, 460, 760, 420, 800, 400);
  ctx.strokeStyle = '#22364e'; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, state.telegraphWired ? 'RELAY WIRED ✓' : 'TELEGRAPH', 596, 540, 'bold 12px Georgia, serif', state.telegraphWired ? '#a8d8b9' : '#f2d492', 'center');
  // Candle-lamp on the desk, flickering.
  const flick = Math.sin(t * 11) * 2;
  panel(ctx, 758, 470, 20, 42, '#8a6420', INK, 4);
  ctx.beginPath(); ctx.ellipse(768, 458 + flick * 0.3, 8, 14 + flick, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#ffd970'; ctx.fill(); circle(ctx, 768, 462, 4, '#fff6e0');
}

function drawStoveAndWashstand(ctx, t) {
  // Washstand: basin, pitcher, towel.
  panel(ctx, 28, 548, 156, 14, '#5e3a26');
  for (const lx of [40, 158]) panel(ctx, lx, 562, 12, 50, '#4a2e1e', INK, 3);
  ctx.beginPath(); ctx.ellipse(84, 544, 46, 15, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#eef4fa'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(84, 542, 36, 10, 0, 0, Math.PI * 2); ctx.fillStyle = '#9fc4de'; ctx.fill();
  panel(ctx, 140, 506, 30, 42, '#dfe9f4', INK, 7); circle(ctx, 155, 506, 9, '#dfe9f4');
  panel(ctx, 34, 500, 26, 52, '#f7ead0', '#b98a3e', 3);
  line(ctx, 34, 540, 60, 540, '#a8323e', 4);
  // Pot-bellied stove with a glowing door and pipe.
  panel(ctx, 238, 446, 22, 70, '#333a44', INK, 4);
  ctx.beginPath(); ctx.ellipse(252, 548, 52, 58, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#232a33'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  const fire = 0.75 + Math.sin(t * 7) * 0.15;
  panel(ctx, 228, 522, 48, 44, `rgba(255,${Math.floor(120 * fire + 40)},40,0.95)`, '#e8b64c', 8);
  text(ctx, '♨', 252, 545, 'bold 24px Georgia, serif', '#fff2d8', 'center');
  circle(ctx, 252, 502, 14, '#333a44'); ring(ctx, 252, 502, 14, '#e8b64c', 3);
  for (const lx of [218, 278]) line(ctx, lx, 598, lx - 4, 620, INK, 6);
  // Kettle.
  ctx.beginPath(); ctx.ellipse(252, 486, 22, 15, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#8aa8c8'; ctx.fill(); ctx.strokeStyle = INK; ctx.stroke();
  line(ctx, 272, 482, 288, 470, '#8aa8c8', 6);
}

function drawLampAndClock(ctx, t, state) {
  // Hanging lamp, swaying with the carriage.
  const sway = Math.sin(t * 1.4) * 7, lampX = 482;
  line(ctx, lampX, 52, lampX + sway, 104, INK, 4);
  ctx.beginPath(); ctx.moveTo(lampX - 34 + sway, 138); ctx.lineTo(lampX + 34 + sway, 138); ctx.lineTo(lampX + 12 + sway, 104); ctx.lineTo(lampX - 12 + sway, 104); ctx.closePath();
  ctx.fillStyle = '#2e7a72'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
  circle(ctx, lampX + sway, 142, 13, '#ffd970'); circle(ctx, lampX + sway, 142, 6, '#fff6e0');
  // Wall clock counting toward the border dawn.
  const cx = 640, cy = 196;
  // (clock sits between window and timetable, small but legible)
  void cx; void cy; void state;
}

function drawVentAndKeypad(ctx, state) {
  // Vent grille above the keypad — the chain release hides behind it.
  panel(ctx, 1028, 106, 58, 84, state.ventOpen ? '#14241f' : '#8aa8c8', INK, 6);
  if (state.ventOpen) {
    text(ctx, 'RELEASE', 1057, 138, 'bold 10px Georgia, serif', '#a8d8b9', 'center');
    line(ctx, 1057, 148, 1057, 176, '#e8b64c', 6); circle(ctx, 1057, 180, 8, '#c0392b');
  } else {
    for (let i = 0; i < 5; i++) line(ctx, 1036, 120 + i * 14, 1078, 120 + i * 14, '#33475e', 5);
    for (const [sx, sy] of [[1036, 114], [1078, 114], [1036, 182], [1078, 182]]) circle(ctx, sx, sy, 4, '#e8b64c');
  }
  text(ctx, 'VENT', 1057, 202, 'bold 11px Georgia, serif', '#f2d492', 'center');
  // Keypad beside the door (Lock 1).
  panel(ctx, 1028, 246, 58, 124, '#22364e', '#e8b64c', 8);
  panel(ctx, 1036, 254, 42, 26, state.keypadOpen ? '#a8d8b9' : '#f2d492', INK, 4);
  text(ctx, state.keypadOpen ? 'OPEN' : '····', 1057, 268, 'bold 13px Georgia, serif', '#22364e', 'center');
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    circle(ctx, 1042 + c * 15, 296 + r * 17, 6, '#f7ead0');
    text(ctx, String(r * 3 + c + 1), 1042 + c * 15, 297 + r * 17, 'bold 9px Georgia, serif', '#22364e', 'center');
  }
  circle(ctx, 1057, 356, 6, state.keypadOpen ? '#57c785' : '#c0392b');
  text(ctx, 'LOCK 1', 1057, 384, 'bold 11px Georgia, serif', '#f2d492', 'center');
}

function drawDoorAndLocks(ctx, state, t) {
  const x = 1096, y = 84, w = 156, h = 528;
  if (state.doorOpen) {
    // Dawn corridor beyond.
    const dawn = ctx.createLinearGradient(x, y, x, y + h);
    dawn.addColorStop(0, '#ffd970'); dawn.addColorStop(0.6, '#ffb060'); dawn.addColorStop(1, '#c96a4a');
    ctx.fillStyle = dawn; ctx.fillRect(x, y, w, h);
    circle(ctx, x + w / 2, y + 150, 34, '#fff6e0');
    ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x + 40, y + 330); ctx.lineTo(x + w - 40, y + 330); ctx.lineTo(x + w, y + h); ctx.closePath();
    ctx.fillStyle = '#7a4a34'; ctx.fill();
    text(ctx, 'DAWN', x + w / 2, y + 250, 'bold 22px Georgia, serif', '#7a3a20', 'center');
    // Door swung open toward us.
    panel(ctx, x - 58, y + 20, 62, h - 40, '#6e4030', INK, 8);
    circle(ctx, x - 14, y + 300, 9, '#e8b64c');
    return;
  }
  panel(ctx, x, y, w, h, '#7a3a2e', INK, 10);
  panel(ctx, x + 14, y + 14, w - 28, h - 28, '#8e4636', '#e8b64c', 8);
  // Porthole window with night sky.
  circle(ctx, x + w / 2, y + 92, 42, '#16264e'); ring(ctx, x + w / 2, y + 92, 42, '#e8b64c', 6);
  circle(ctx, x + w / 2 + 16, y + 78, 11, '#fdf3d0');
  const rand = seeded(9);
  for (let i = 0; i < 14; i++) circle(ctx, x + w / 2 - 34 + rand() * 68, y + 60 + rand() * 60, 1.6, '#fff6e0');
  panel(ctx, x + 28, y + 158, w - 56, 40, '#f7ead0', INK, 5);
  text(ctx, 'MAIL', x + w / 2, y + 172, 'bold 17px Georgia, serif', '#a8323e', 'center');
  text(ctx, 'KEEP LOCKED', x + w / 2, y + 189, 'bold 10.5px Georgia, serif', '#33475e', 'center');
  // Panels + handle.
  panel(ctx, x + 24, y + 392, w - 48, 96, '#7a3a2e', '#5e2c22', 6);
  circle(ctx, x + 26, y + 300, 11, '#e8b64c'); ring(ctx, x + 26, y + 300, 11, INK, 2.5);
  // Lock 3: the heavy chain across the door (or dropped in a heap).
  if (!state.chainDropped) {
    const sag = Math.sin(t * 1.4) * 2;
    for (let i = 0; i <= 12; i++) {
      const p = i / 12, cxp = x + 6 + p * (w - 12), cyp = y + 232 + Math.sin(p * Math.PI) * (26 + sag);
      ring(ctx, cxp, cyp, 9, '#c8ccd4', 4.5); ring(ctx, cxp, cyp, 9, 'rgba(42,28,20,0.55)', 1.5);
    }
    panel(ctx, x + w - 34, y + 218, 28, 34, '#8aa8c8', INK, 4);
    text(ctx, 'LOCK 3 · CHAIN', x + w / 2, y + 286, 'bold 11.5px Georgia, serif', '#ffd970', 'center');
  } else {
    for (let i = 0; i < 7; i++) ring(ctx, x + 34 + i * 15, y + h - 26 - (i % 2) * 9, 9, '#c8ccd4', 4.5);
    text(ctx, 'CHAIN DROPPED ✓', x + w / 2, y + 286, 'bold 11.5px Georgia, serif', '#a8d8b9', 'center');
  }
  // Lock 2: padlock on the hasp.
  const px = x + 8, py = y + 330;
  panel(ctx, px - 8, py - 14, 66, 22, '#8aa8c8', INK, 4);
  if (!state.padlockOpen) {
    ctx.beginPath(); ctx.arc(px + 25, py + 16, 19, Math.PI, 0); ctx.strokeStyle = '#c8ccd4'; ctx.lineWidth = 8; ctx.stroke();
    panel(ctx, px, py + 12, 52, 46, state.padlockOiled ? '#e8b64c' : '#b98a3e', INK, 8);
    circle(ctx, px + 26, py + 32, 7, INK); line(ctx, px + 26, py + 32, px + 26, py + 44, INK, 5);
    text(ctx, state.padlockOiled ? 'OILED' : 'RUSTY', px + 26, py + 68, 'bold 10px Georgia, serif', '#ffd970', 'center');
  } else {
    ctx.beginPath(); ctx.arc(px + 25, py + 10, 19, Math.PI * 1.15, Math.PI * 2.1); ctx.strokeStyle = '#c8ccd4'; ctx.lineWidth = 8; ctx.stroke();
    panel(ctx, px, py + 18, 52, 46, '#e8b64c', INK, 8);
    circle(ctx, px + 26, py + 38, 7, '#2e7a4a');
    text(ctx, 'OPEN ✓', px + 26, py + 74, 'bold 10.5px Georgia, serif', '#a8d8b9', 'center');
  }
  text(ctx, 'LOCK 2 · PADLOCK', px + 26, py + 88, 'bold 11px Georgia, serif', '#f2d492', 'center');
}

export function drawRoom(ctx, state, t, hoverId = null, focusId = null) {
  drawWallsAndFloor(ctx, t);
  drawBunk(ctx, state);
  drawWindow(ctx, t);
  drawTimetable(ctx);
  drawPigeonholes(ctx, state);
  drawSafe(ctx, state, t);
  drawCoat(ctx, state);
  drawSacksAndDesk(ctx, state, t);
  drawStoveAndWashstand(ctx, t);
  drawVentAndKeypad(ctx, state);
  drawDoorAndLocks(ctx, state, t);
  drawLampAndClock(ctx, t, state);
  // Hover / keyboard-focus highlight + name plate.
  const active = HOTSPOTS.find((hs) => hs.id === (hoverId || focusId));
  if (active && !state.doorOpen) {
    strokeRound(ctx, active.x, active.y, active.w, active.h, 10, 'rgba(255,217,112,0.95)', 3);
    const labelW = Math.max(120, active.label.length * 8.4 + 24);
    const lx = clamp(active.x + active.w / 2 - labelW / 2, 8, 1280 - labelW - 8);
    const ly = Math.max(58, active.y - 34);
    fillRound(ctx, lx, ly, labelW, 26, 13, 'rgba(26,18,38,0.92)');
    strokeRound(ctx, lx, ly, labelW, 26, 13, '#e8b64c', 2);
    text(ctx, active.label, lx + labelW / 2, ly + 14, 'bold 13.5px Georgia, serif', '#ffd970', 'center');
  }
}
