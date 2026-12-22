// render.js — everything around the room: the HUD (timer to the border,
// difficulty mode, moves, the three locks), the objective card with live
// system counters, narration, and the close-up panels that keep the room
// visible behind them — keypad, cipher wheel, customs scale & declaration,
// points levers, conductor dialogue, rotary dial, pigeonhole sort,
// telegraph key, signal lamp, examine cards, journal and the dawn ending.
import { drawRoom } from './room.js';
import { drawInventoryBar, drawItemIcon } from './inventory.js';
import { EXAMINE, OBJECTIVES, ACHIEVEMENTS, SORT_TOWNS, INTRO, PARCELS, STAMP_TOWNS, KEEPSAKES, DIALOGUE, DIFFICULTIES, POINTS_TOWNS } from './story.js';
import { locksCleared, nextObjective, gradeEscape, cipherPreview, CIPHER_CIPHERTEXT, POINTS_ORDER, PARCEL_WEIGHTS_TENTHS } from './puzzles.js';
import { fillRound, strokeRound, circle, ring, line, text, wrapText, formatClock, clamp } from './util.js';

const INK = '#2a1c14';
export const PANELS = {
  keypad:    { x: 688, y: 108, w: 344, h: 452 },
  stamps:    { x: 330, y: 96, w: 620, h: 464 },
  signal:    { x: 330, y: 110, w: 620, h: 440 },
  dial:      { x: 402, y: 112, w: 476, h: 452 },
  sort:      { x: 330, y: 102, w: 620, h: 452 },
  telegraph: { x: 356, y: 128, w: 568, h: 404 },
  examine:   { x: 318, y: 92,  w: 560, h: 472 },
  cipher:    { x: 296, y: 84,  w: 688, h: 488 },
  scale:     { x: 296, y: 84,  w: 688, h: 488 },
  points:    { x: 326, y: 92,  w: 628, h: 468 },
  dialogue:  { x: 326, y: 104, w: 628, h: 452 },
  journal:   { x: 252, y: 74,  w: 776, h: 514 },
  intro:     { x: 302, y: 92,  w: 676, h: 476 },
  ending:    { x: 76,  y: 84,  w: 724, h: 496 },
};

// Every clickable button in the current frame (also exposed for playtests).
export function panelButtons(state) {
  const buttons = [
    { id: 'hud-hint', x: 1012, y: 8, w: 78, h: 36, label: 'Hint' },
    { id: 'hud-journal', x: 1098, y: 8, w: 88, h: 36, label: 'Journal' },
    { id: 'hud-sound', x: 1194, y: 8, w: 74, h: 36, label: state.muted ? 'Muted' : 'Sound' },
  ];
  if (state.screen === 'intro') {
    const p = PANELS.intro;
    Object.keys(DIFFICULTIES).forEach((mode, i) => {
      buttons.push({ id: 'mode-' + mode, x: p.x + 40 + i * 204, y: p.y + p.h - 148, w: 192, h: 52, label: DIFFICULTIES[mode].name });
    });
    if (state.hasSave) {
      buttons.push({ id: 'continue', x: p.x + p.w / 2 - 272, y: p.y + p.h - 76, w: 260, h: 54, label: '▶ Continue Saved Escape' });
      buttons.push({ id: 'begin', x: p.x + p.w / 2 + 12, y: p.y + p.h - 76, w: 260, h: 54, label: 'New Escape' });
    } else {
      buttons.push({ id: 'begin', x: p.x + p.w / 2 - 130, y: p.y + p.h - 76, w: 260, h: 54, label: 'Begin the Escape' });
    }
    return buttons;
  }
  if (state.screen === 'ending') {
    const p = PANELS.ending;
    buttons.push({ id: 'again', x: p.x + p.w / 2 - 130, y: p.y + p.h - 62, w: 260, h: 52, label: 'Ride Again' });
    return buttons;
  }
  const panel = state.panel;
  if (!panel) return buttons;
  const p = PANELS[panel];
  buttons.push({ id: 'close-panel', x: p.x + p.w - 52, y: p.y + 12, w: 40, h: 40, label: '✕' });
  if (panel === 'keypad') {
    const labels = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⏎'];
    labels.forEach((label, i) => {
      buttons.push({ id: 'key-' + label, x: p.x + 52 + (i % 3) * 84, y: p.y + 168 + Math.floor(i / 3) * 62, w: 72, h: 52, label });
    });
  } else if (panel === 'dial') {
    for (let wheel = 0; wheel < 3; wheel++) {
      const wx = p.x + 58 + wheel * 132;
      buttons.push({ id: `dial-${wheel}-minus10`, x: wx, y: p.y + 252, w: 52, h: 40, label: '−10' });
      buttons.push({ id: `dial-${wheel}-minus1`, x: wx + 56, y: p.y + 252, w: 52, h: 40, label: '−1' });
      buttons.push({ id: `dial-${wheel}-plus1`, x: wx, y: p.y + 300, w: 52, h: 40, label: '+1' });
      buttons.push({ id: `dial-${wheel}-plus10`, x: wx + 56, y: p.y + 300, w: 52, h: 40, label: '+10' });
    }
    buttons.push({ id: 'dial-open', x: p.x + p.w / 2 - 120, y: p.y + p.h - 66, w: 240, h: 50, label: 'Try the Safe' });
  } else if (panel === 'sort') {
    // Envelopes deliberately shuffled on the table; sort them A → D.
    const shuffled = ['CORIN', 'ASHBY', 'DUNSMORE', 'BRIXHAM'];
    shuffled.forEach((town, i) => {
      buttons.push({ id: 'sort-' + town, x: p.x + 42 + (i % 2) * 276, y: p.y + 150 + Math.floor(i / 2) * 122, w: 252, h: 104, label: town });
    });
  } else if (panel === 'stamps') {
    STAMP_TOWNS.forEach((town, i) => {
      buttons.push({ id: 'stamp-' + town, x: p.x + 42 + i * 138, y: p.y + 330, w: 124, h: 84, label: town });
    });
  } else if (panel === 'signal') {
    buttons.push({ id: 'signal-key', x: p.x + p.w / 2 - 150, y: p.y + 252, w: 300, h: 84, label: 'SIGNAL LAMP — tap / hold' });
  } else if (panel === 'telegraph') {
    buttons.push({ id: 'tele-key', x: p.x + p.w / 2 - 150, y: p.y + 238, w: 300, h: 84, label: 'TELEGRAPH KEY — tap / hold' });
  } else if (panel === 'cipher') {
    buttons.push({ id: 'cipher-minus5', x: p.x + 48, y: p.y + p.h - 84, w: 84, h: 52, label: '−5' });
    buttons.push({ id: 'cipher-minus1', x: p.x + 142, y: p.y + p.h - 84, w: 84, h: 52, label: '◀ −1' });
    buttons.push({ id: 'cipher-plus1', x: p.x + p.w - 226, y: p.y + p.h - 84, w: 84, h: 52, label: '+1 ▶' });
    buttons.push({ id: 'cipher-plus5', x: p.x + p.w - 132, y: p.y + p.h - 84, w: 84, h: 52, label: '+5' });
    buttons.push({ id: 'cipher-read', x: p.x + p.w / 2 - 100, y: p.y + p.h - 84, w: 200, h: 52, label: 'Read the Letter' });
  } else if (panel === 'scale') {
    PARCELS.forEach((parcel, i) => {
      buttons.push({ id: 'weigh-' + i, x: p.x + 52 + i * 196, y: p.y + 238, w: 176, h: 46, label: '⚖ Weigh ' + parcel.town });
    });
    buttons.push({ id: 'decl-ones-minus', x: p.x + 98, y: p.y + 352, w: 52, h: 48, label: '−1' });
    buttons.push({ id: 'decl-ones-plus', x: p.x + 154, y: p.y + 352, w: 52, h: 48, label: '+1' });
    buttons.push({ id: 'decl-tenths-minus', x: p.x + 284, y: p.y + 352, w: 52, h: 48, label: '−0.1' });
    buttons.push({ id: 'decl-tenths-plus', x: p.x + 340, y: p.y + 352, w: 52, h: 48, label: '+0.1' });
    buttons.push({ id: 'declare', x: p.x + p.w - 176, y: p.y + 348, w: 160, h: 56, label: 'Declare & Seal' });
  } else if (panel === 'points') {
    POINTS_TOWNS.forEach((town, i) => {
      buttons.push({ id: 'lever-' + town, x: p.x + 44 + i * 140, y: p.y + 196, w: 124, h: 176, label: town });
    });
  } else if (panel === 'dialogue') {
    DIALOGUE.forEach((topic, i) => {
      buttons.push({ id: 'topic-' + topic.id, x: p.x + 216, y: p.y + 104 + i * 64, w: 368, h: 52, label: topic.topic });
    });
  }
  return buttons;
}

function drawButton(ctx, b, primary = false) {
  fillRound(ctx, b.x, b.y, b.w, b.h, 10, primary ? '#a8323e' : '#f7ead0');
  strokeRound(ctx, b.x, b.y, b.w, b.h, 10, primary ? '#ffd970' : '#8a6420', 2.5);
  text(ctx, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, `bold ${b.h > 44 ? 19 : 15}px Georgia, serif`, primary ? '#fff6e0' : '#33475e', 'center');
}
function panelShell(ctx, p, title, subtitle) {
  ctx.fillStyle = 'rgba(16,10,24,0.45)'; ctx.fillRect(0, 52, 1280, 584);
  fillRound(ctx, p.x + 6, p.y + 8, p.w, p.h, 16, 'rgba(0,0,0,0.35)');
  fillRound(ctx, p.x, p.y, p.w, p.h, 16, '#f7ead0');
  strokeRound(ctx, p.x, p.y, p.w, p.h, 16, '#8a6420', 3.5);
  fillRound(ctx, p.x, p.y, p.w, 62, 16, '#274b63');
  ctx.fillStyle = '#274b63'; ctx.fillRect(p.x, p.y + 40, p.w, 22);
  text(ctx, title, p.x + 26, p.y + 27, 'bold 23px Georgia, serif', '#fff6e0');
  if (subtitle) text(ctx, subtitle, p.x + 26, p.y + 50, 'italic 14px Georgia, serif', '#c9d6e8');
}

function drawHud(ctx, state) {
  const grad = ctx.createLinearGradient(0, 0, 0, 52);
  grad.addColorStop(0, '#2c2138'); grad.addColorStop(1, '#1a1226');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 1280, 52);
  line(ctx, 0, 52, 1280, 52, '#e8b64c', 3);
  text(ctx, '✉ THE NIGHT MAIL COMPARTMENT', 18, 22, 'bold 19px Georgia, serif', '#ffd970');
  text(ctx, `★ ${DIFFICULTIES[state.difficulty]?.name || 'Mail Clerk'} shift · autosaves`, 20, 43, 'bold 10.5px Georgia, serif', '#b8a888');
  // Border countdown + elapsed + moves.
  const toBorder = Math.max(0, (state.borderSeconds || 900) - state.seconds);
  fillRound(ctx, 432, 7, 252, 38, 19, '#3d2c4e'); strokeRound(ctx, 432, 7, 252, 38, 19, '#8a6420', 2);
  text(ctx, `⏱ ${formatClock(state.seconds)}   ·   border in ${formatClock(toBorder)}`, 558, 27, 'bold 15.5px Georgia, serif', '#f7ead0', 'center');
  text(ctx, `moves ${state.moves} · 🐾 ${(state.keepsakes || []).length}/5`, 798, 27, 'bold 13.5px Georgia, serif', '#ffd970', 'right');
  // The three locks as pips.
  const locks = [['KEYPAD', state.keypadOpen], ['PADLOCK', state.padlockOpen], ['CHAIN', state.chainDropped]];
  locks.forEach(([label, open], i) => {
    const lx = 806 + i * 68;
    circle(ctx, lx + 10, 20, 9, open ? '#57c785' : '#c0392b');
    text(ctx, open ? '✓' : '✕', lx + 10, 21, 'bold 11px Georgia, serif', '#fff6e0', 'center');
    text(ctx, label, lx + 10, 40, 'bold 8.5px Georgia, serif', open ? '#a8d8b9' : '#e8a8a8', 'center');
  });
  for (const b of panelButtons(state).filter((btn) => btn.id.startsWith('hud-'))) {
    fillRound(ctx, b.x, b.y, b.w, b.h, 9, '#3d2c4e'); strokeRound(ctx, b.x, b.y, b.w, b.h, 9, '#8a6420', 2);
    text(ctx, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, 'bold 14px Georgia, serif', '#f2d492', 'center');
  }
}

function drawObjectiveCard(ctx, state) {
  const x = 16, y = 62, w = 356, h = 112;
  fillRound(ctx, x + 4, y + 5, w, h, 12, 'rgba(0,0,0,0.35)');
  fillRound(ctx, x, y, w, h, 12, 'rgba(247,234,208,0.96)');
  strokeRound(ctx, x, y, w, h, 12, '#8a6420', 3);
  text(ctx, 'OBJECTIVE', x + 16, y + 20, 'bold 13px Georgia, serif', '#a8323e');
  text(ctx, `locks ${locksCleared(state)} / 3`, x + w - 16, y + 20, 'bold 13px Georgia, serif', '#33475e', 'right');
  const current = OBJECTIVES.find((o) => o.id === nextObjective(state));
  wrapText(ctx, current ? current.label : 'Escape!', x + 16, y + 44, w - 32, 21, 'bold 18px Georgia, serif', '#22364e');
  const weighed = (state.weighed || []).filter(Boolean).length;
  text(ctx, `stamped ${state.stampsDone ? 3 : (state.stampIndex || 0)}/3 · weighed ${weighed}/3 · cipher ${state.cipherDecoded ? '✓' : '—'} · customs ${state.customsDone ? '✓' : '—'}`, x + 16, y + h - 30, 'bold 13.5px Georgia, serif', '#7a4a20');
  text(ctx, `points ${state.pointsSet ? '✓' : '—'} · signal ${state.signalReplied ? '✓' : '—'} · keepsakes ${(state.keepsakes || []).length}/5 · dawn deadline`, x + 16, y + h - 13, 'bold 13px Georgia, serif', '#6e5636');
}

function drawNarration(ctx, state) {
  if (!state.narration) return;
  const long = state.narration.length > 98;
  const w = long ? 980 : Math.min(920, Math.max(420, state.narration.length * 8.6 + 48));
  const h = long ? 58 : 38;
  const x = 640 - w / 2, y = 630 - h;
  fillRound(ctx, x, y, w, h, 19, 'rgba(26,18,38,0.94)');
  strokeRound(ctx, x, y, w, h, 19, '#e8b64c', 2.5);
  if (long) wrapText(ctx, state.narration, 640, y + 19, w - 56, 21, 'bold 15px Georgia, serif', '#fff6e0', 'center');
  else text(ctx, state.narration, 640, y + 20, 'bold 16.5px Georgia, serif', '#fff6e0', 'center');
}
function drawAchievementToast(ctx, state) {
  if (!state.achievementToast) return;
  const label = '🏅 ' + state.achievementToast;
  const w = label.length * 9.4 + 44, x = 640 - w / 2;
  fillRound(ctx, x, 62, w, 36, 18, 'rgba(39,75,99,0.96)');
  strokeRound(ctx, x, 62, w, 36, 18, '#ffd970', 2.5);
  text(ctx, label, 640, 81, 'bold 16px Georgia, serif', '#fff6e0', 'center');
}

function drawKeypadPanel(ctx, state) {
  const p = PANELS.keypad;
  panelShell(ctx, p, 'Lock 1 · Door Keypad', 'Four digits. The ticket and timetable know.');
  fillRound(ctx, p.x + 52, p.y + 82, p.w - 104, 62, 10, state.keypadOpen ? '#a8d8b9' : '#22364e');
  strokeRound(ctx, p.x + 52, p.y + 82, p.w - 104, 62, 10, '#8a6420', 3);
  const shown = state.keypadOpen ? 'OPEN ✓' : (state.keypadEntry.padEnd(4, '·').split('').join(' '));
  text(ctx, shown, p.x + p.w / 2, p.y + 114, 'bold 34px Georgia, serif', state.keypadOpen ? '#1e4a2e' : '#ffd970', 'center');
  for (const b of panelButtons(state).filter((btn) => btn.id.startsWith('key-'))) {
    drawButton(ctx, b, b.label === '⏎');
  }
  text(ctx, 'Keyboard digits work too. C clears, ⏎ tries.', p.x + p.w / 2, p.y + p.h - 22, 'italic 13.5px Georgia, serif', '#6e5636', 'center');
}
function drawDialPanel(ctx, state) {
  const p = PANELS.dial;
  panelShell(ctx, p, 'Mail Safe · Rotary Dial', 'Three numbers, 00–99. The towns keep count.');
  // Big dial echoing the safe door.
  const cx = p.x + 112, cy = p.y + 158;
  circle(ctx, cx, cy, 66, '#22364e'); ring(ctx, cx, cy, 66, '#e8b64c', 6); ring(ctx, cx, cy, 47, '#8aa8c8', 2);
  for (let n = 0; n < 10; n++) {
    const a = (n / 10) * Math.PI * 2 - Math.PI / 2 + (state.dialAngle || 0);
    text(ctx, String(n * 10), cx + Math.cos(a) * 56, cy + Math.sin(a) * 56, 'bold 13px Georgia, serif', '#f7ead0', 'center');
  }
  circle(ctx, cx, cy, 24, '#e8b64c'); circle(ctx, cx, cy, 10, '#8a6420');
  ctx.beginPath(); ctx.moveTo(cx - 9, cy - 78); ctx.lineTo(cx + 9, cy - 78); ctx.lineTo(cx, cy - 64); ctx.closePath();
  ctx.fillStyle = '#c0392b'; ctx.fill();
  text(ctx, 'ASHBY → BRIXHAM → CORIN', p.x + 318, p.y + 104, 'bold 16px Georgia, serif', '#33475e', 'center');
  wrapText(ctx, 'Set each wheel to the town count from the sorting card, then try the safe. Listen for the ticks.', p.x + 212, p.y + 134, 220, 21, '15px Georgia, serif', '#4a3a26');
  state.dialValues.forEach((value, i) => {
    const wx = p.x + 58 + i * 132;
    fillRound(ctx, wx, p.y + 196, 108, 48, 10, '#22364e');
    strokeRound(ctx, wx, p.y + 196, 108, 48, 10, '#e8b64c', 3);
    text(ctx, String(((value % 100) + 100) % 100).padStart(2, '0'), wx + 54, p.y + 221, 'bold 32px Georgia, serif', '#ffd970', 'center');
    text(ctx, SORT_TOWNS[i], wx + 54, p.y + 186, 'bold 12px Georgia, serif', '#a8323e', 'center');
  });
  for (const b of panelButtons(state).filter((btn) => btn.id.startsWith('dial-'))) {
    drawButton(ctx, b, b.id === 'dial-open');
  }
}
function drawSortPanel(ctx, state) {
  const p = PANELS.sort;
  panelShell(ctx, p, 'Sorting Pigeonholes', 'File the town envelopes in route order, A → D.');
  text(ctx, state.sorted ? 'Sorted! The last slot gave up its card ✓' : `Filed so far: ${state.sortPicked.join(' → ') || '—'}`,
    p.x + p.w / 2, p.y + 92, 'bold 18px Georgia, serif', state.sorted ? '#2e7a4a' : '#33475e', 'center');
  text(ctx, 'ASHBY · BRIXHAM · CORIN · DUNSMORE', p.x + p.w / 2, p.y + 120, 'bold 14px Georgia, serif', '#8a6420', 'center');
  for (const b of panelButtons(state).filter((btn) => btn.id.startsWith('sort-'))) {
    const town = b.label, done = state.sortPicked.includes(town) || state.sorted;
    fillRound(ctx, b.x, b.y, b.w, b.h, 10, done ? '#dff2e2' : '#fff6e0');
    strokeRound(ctx, b.x, b.y, b.w, b.h, 10, done ? '#57c785' : '#b98a3e', 3);
    line(ctx, b.x, b.y, b.x + b.w / 2, b.y + 42, '#b98a3e', 2.5);
    line(ctx, b.x + b.w, b.y, b.x + b.w / 2, b.y + 42, '#b98a3e', 2.5);
    circle(ctx, b.x + b.w - 26, b.y + 24, 13, '#c0392b');
    text(ctx, '✉', b.x + b.w - 26, b.y + 25, 'bold 13px Georgia, serif', '#fff6e0', 'center');
    text(ctx, town, b.x + b.w / 2, b.y + 66, 'bold 24px Georgia, serif', '#22364e', 'center');
    text(ctx, done ? 'FILED ✓' : 'click to file', b.x + b.w / 2, b.y + 90, 'italic 13px Georgia, serif', done ? '#2e7a4a' : '#8a7a5e', 'center');
  }
}
function drawTelegraphPanel(ctx, state) {
  const p = PANELS.telegraph;
  panelShell(ctx, p, 'Telegraph Key', 'Wake the chain relay: key the letter K.');
  text(ctx, 'K  =  DASH · DOT · DASH', p.x + p.w / 2, p.y + 104, 'bold 30px Georgia, serif', '#22364e', 'center');
  text(ctx, 'Short tap = dot  ·  press and hold = dash', p.x + p.w / 2, p.y + 140, 'italic 15.5px Georgia, serif', '#6e5636', 'center');
  const sent = state.teleSent.map((s) => (s === 'dash' ? '—' : '·')).join('  ');
  fillRound(ctx, p.x + 120, p.y + 162, p.w - 240, 52, 10, state.telegraphWired ? '#a8d8b9' : '#22364e');
  text(ctx, state.telegraphWired ? 'RELAY WIRED ✓' : (sent || '· · ·'), p.x + p.w / 2, p.y + 189, 'bold 26px Georgia, serif', state.telegraphWired ? '#1e4a2e' : '#ffd970', 'center');
  const b = panelButtons(state).find((btn) => btn.id === 'tele-key');
  fillRound(ctx, b.x, b.y + (state.teleHeld ? 5 : 0), b.w, b.h, 16, state.teleHeld ? '#7a2430' : '#a8323e');
  strokeRound(ctx, b.x, b.y + (state.teleHeld ? 5 : 0), b.w, b.h, 16, '#ffd970', 3.5);
  circle(ctx, b.x + b.w / 2, b.y + 30 + (state.teleHeld ? 5 : 0), 17, '#8e2f38');
  ring(ctx, b.x + b.w / 2, b.y + 30 + (state.teleHeld ? 5 : 0), 17, '#ffd970', 3);
  text(ctx, 'TELEGRAPH KEY — tap / hold', b.x + b.w / 2, b.y + 64 + (state.teleHeld ? 5 : 0), 'bold 16px Georgia, serif', '#fff6e0', 'center');
  text(ctx, 'Space bar works too. A wrong signal resets the letter.', p.x + p.w / 2, p.y + p.h - 24, 'italic 13.5px Georgia, serif', '#6e5636', 'center');
}
function drawStampPanel(ctx, state) {
  const p = PANELS.stamps;
  panelShell(ctx, p, 'Parcel Stamp Press', 'Stamp each parcel with its own town stamp — the drawer holds something useful.');
  PARCELS.forEach((parcel, i) => {
    const px = p.x + 52 + i * 178, py = p.y + 96, done = state.stampsDone || i < (state.stampIndex || 0);
    const current = !state.stampsDone && i === (state.stampIndex || 0);
    fillRound(ctx, px, py, 158, 118, 10, done ? '#e6d3a8' : '#c9a86a');
    strokeRound(ctx, px, py, 158, 118, 10, current ? '#c0392b' : '#8a6420', current ? 4 : 2.5);
    line(ctx, px, py + 59, px + 158, py + 59, '#8e2f38', 5); line(ctx, px + 79, py, px + 79, py + 118, '#8e2f38', 5);
    fillRound(ctx, px + 24, py + 34, 110, 44, 5, '#fff6e0'); strokeRound(ctx, px + 24, py + 34, 110, 44, 5, '#b98a3e', 2);
    text(ctx, 'TO:', px + 79, py + 47, 'bold 11px Georgia, serif', '#8a6a34', 'center');
    text(ctx, parcel.town, px + 79, py + 66, 'bold 19px Georgia, serif', '#22364e', 'center');
    if (done) {
      ctx.save(); ctx.translate(px + 116, py + 92); ctx.rotate(-0.22);
      ring(ctx, 0, 0, 27, '#2e7a4a', 4); text(ctx, parcel.town, 0, -3, 'bold 10px Georgia, serif', '#2e7a4a', 'center');
      text(ctx, 'NIGHT MAIL ✓', 0, 10, 'bold 8px Georgia, serif', '#2e7a4a', 'center'); ctx.restore();
    } else if (current) text(ctx, '▼ stamp me ▼', px + 79, py + 132, 'bold 14px Georgia, serif', '#c0392b', 'center');
  });
  const current = PARCELS[state.stampIndex || 0];
  text(ctx, state.stampsDone ? 'All stamped! The press drawer popped open — oil can in your satchel ✓'
    : current ? `${current.label} — ${current.note}` : '',
    p.x + p.w / 2, p.y + 262, 'bold 16px Georgia, serif', state.stampsDone ? '#2e7a4a' : '#33475e', 'center');
  text(ctx, 'Choose the matching town stamp:', p.x + p.w / 2, p.y + 292, 'italic 14.5px Georgia, serif', '#6e5636', 'center');
  for (const b of panelButtons(state).filter((btn) => btn.id.startsWith('stamp-'))) {
    fillRound(ctx, b.x, b.y, b.w, b.h, 12, '#a8323e'); strokeRound(ctx, b.x, b.y, b.w, b.h, 12, '#ffd970', 3);
    ring(ctx, b.x + b.w / 2, b.y + 34, 24, '#fff6e0', 3.5);
    text(ctx, '✉', b.x + b.w / 2, b.y + 35, 'bold 19px Georgia, serif', '#fff6e0', 'center');
    text(ctx, b.label, b.x + b.w / 2, b.y + 68, 'bold 16px Georgia, serif', '#fff6e0', 'center');
  }
  text(ctx, `Parcels stamped: ${state.stampsDone ? 3 : (state.stampIndex || 0)} / 3`, p.x + p.w / 2, p.y + p.h - 20, 'bold 15px Georgia, serif', '#7a4a20', 'center');
}
function drawSignalPanel(ctx, state) {
  const p = PANELS.signal;
  panelShell(ctx, p, 'Signal Lamp · Window Reply', 'The trackside signal is waiting. Flash A — dot · dash.');
  // Night window with the trackside signal answering.
  fillRound(ctx, p.x + 60, p.y + 84, p.w - 120, 128, 14, '#1c3060'); strokeRound(ctx, p.x + 60, p.y + 84, p.w - 120, 128, 14, '#e8b64c', 3);
  for (let i = 0; i < 26; i++) circle(ctx, p.x + 84 + (i * 67) % (p.w - 160), p.y + 100 + (i * 37) % 70, 1.7, '#fff6e0');
  circle(ctx, p.x + p.w - 130, p.y + 116, 17, '#fdf3d0');
  line(ctx, p.x + 150, p.y + 212, p.x + 150, p.y + 140, '#101c2c', 7);
  const lit = state.signalReplied || state.signalHeld;
  circle(ctx, p.x + 150, p.y + 128, 17, lit ? '#ffd970' : '#57c785'); ring(ctx, p.x + 150, p.y + 128, 17, '#e8b64c', 3.5);
  text(ctx, state.signalReplied ? 'TRACKSIDE: ACKNOWLEDGED ✓' : 'TRACKSIDE SIGNAL WAITING…', p.x + p.w / 2 + 40, p.y + 132, 'bold 19px Georgia, serif', lit ? '#ffd970' : '#a8d8b9', 'center');
  text(ctx, 'A  =  DOT · DASH', p.x + p.w / 2 + 40, p.y + 168, 'bold 24px Georgia, serif', '#fff6e0', 'center');
  const sent = (state.signalSent || []).map((sg) => (sg === 'dash' ? '—' : '·')).join('  ');
  fillRound(ctx, p.x + 190, p.y + 196, p.w - 380, 44, 10, state.signalReplied ? '#a8d8b9' : '#22364e');
  text(ctx, state.signalReplied ? 'REPLY SENT ✓' : (sent || '· —'), p.x + p.w / 2, p.y + 219, 'bold 23px Georgia, serif', state.signalReplied ? '#1e4a2e' : '#ffd970', 'center');
  const b = panelButtons(state).find((btn) => btn.id === 'signal-key');
  fillRound(ctx, b.x, b.y + (state.signalHeld ? 5 : 0), b.w, b.h, 16, state.signalHeld ? '#8a6420' : '#274b63');
  strokeRound(ctx, b.x, b.y + (state.signalHeld ? 5 : 0), b.w, b.h, 16, '#ffd970', 3.5);
  circle(ctx, b.x + b.w / 2, b.y + 30 + (state.signalHeld ? 5 : 0), 17, state.signalHeld ? '#ffd970' : '#3d6a8a');
  ring(ctx, b.x + b.w / 2, b.y + 30 + (state.signalHeld ? 5 : 0), 17, '#ffd970', 3);
  text(ctx, 'SIGNAL LAMP — tap / hold', b.x + b.w / 2, b.y + 64 + (state.signalHeld ? 5 : 0), 'bold 16px Georgia, serif', '#fff6e0', 'center');
  text(ctx, 'Short tap = dot · press and hold = dash · space bar works too', p.x + p.w / 2, p.y + p.h - 22, 'italic 13.5px Georgia, serif', '#6e5636', 'center');
}

function drawCipherPanel(ctx, state) {
  const p = PANELS.cipher;
  panelShell(ctx, p, 'Cipher Wheel · Passenger Letter', '“Shift the wheel by my berth.” — I.V.  ·  Turn until the letter reads plain.');
  // The great brass wheel: outer ring fixed, inner ring turns with the shift.
  const cx = p.x + 168, cy = p.y + 212, shift = state.cipherShift || 0;
  circle(ctx, cx, cy, 118, '#274b63'); ring(ctx, cx, cy, 118, '#e8b64c', 6);
  circle(ctx, cx, cy, 86, '#f7ead0'); ring(ctx, cx, cy, 86, '#8a6420', 3);
  circle(ctx, cx, cy, 52, '#2e7a72'); ring(ctx, cx, cy, 52, '#e8b64c', 4);
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 - Math.PI / 2;
    text(ctx, String.fromCharCode(65 + i), cx + Math.cos(a) * 102, cy + Math.sin(a) * 102, 'bold 14px Georgia, serif', '#f7ead0', 'center');
    const b = a + shift * (Math.PI * 2 / 26);
    text(ctx, String.fromCharCode(65 + i), cx + Math.cos(b) * 69, cy + Math.sin(b) * 69, 'bold 13px Georgia, serif', '#a8323e', 'center');
  }
  ctx.beginPath(); ctx.moveTo(cx - 10, cy - 134); ctx.lineTo(cx + 10, cy - 134); ctx.lineTo(cx, cy - 118); ctx.closePath();
  ctx.fillStyle = '#c0392b'; ctx.fill();
  circle(ctx, cx, cy, 30, '#e8b64c'); ring(ctx, cx, cy, 30, INK, 2.5);
  text(ctx, state.cipherDecoded ? '✓' : String(shift), cx, cy + 1, 'bold 26px Georgia, serif', '#7a4a20', 'center');
  text(ctx, 'WHEEL SHIFT', cx, cy + 148, 'bold 12px Georgia, serif', '#8a6420', 'center');
  // Ciphertext and the live reading at this wheel setting.
  const tx = p.x + 322, tw = p.w - 356;
  text(ctx, 'THE LETTER, AS SEALED:', tx, p.y + 96, 'bold 13px Georgia, serif', '#a8323e');
  fillRound(ctx, tx, p.y + 110, tw, 74, 10, '#efe0c0'); strokeRound(ctx, tx, p.y + 110, tw, 74, 10, '#b98a3e', 2.5);
  wrapText(ctx, CIPHER_CIPHERTEXT, tx + 16, p.y + 132, tw - 32, 24, 'bold 17px Georgia, serif', '#6e5636');
  text(ctx, state.cipherDecoded ? 'DECODED — THE LETTER READS:' : 'AT THIS SETTING IT READS:', tx, p.y + 212, 'bold 13px Georgia, serif', state.cipherDecoded ? '#2e7a4a' : '#a8323e');
  fillRound(ctx, tx, p.y + 226, tw, 92, 10, state.cipherDecoded ? '#dff2e2' : '#22364e');
  strokeRound(ctx, tx, p.y + 226, tw, 92, 10, state.cipherDecoded ? '#57c785' : '#e8b64c', 3);
  wrapText(ctx, cipherPreview(shift), tx + 16, p.y + 250, tw - 32, 26, 'bold 18px Georgia, serif', state.cipherDecoded ? '#1e4a2e' : '#ffd970');
  text(ctx, state.cipherDecoded
    ? 'Points order learned. Declare the true weight, too.'
    : 'Berth 7… a number you sleep in. ← → keys turn it.',
    tx, p.y + 344, 'italic 14.5px Georgia, serif', '#6e5636');
  for (const b of panelButtons(state).filter((btn) => btn.id.startsWith('cipher-'))) {
    drawButton(ctx, b, b.id === 'cipher-read');
  }
}

function drawScalePanel(ctx, state) {
  const p = PANELS.scale;
  panelShell(ctx, p, 'Customs Scale · Weigh & Declare', 'Stamped parcels only. Weigh every one, then declare the TRUE total.');
  // Balance beam across the top, needle swinging to the last parcel weighed.
  const cx = p.x + p.w / 2, beamY = p.y + 94;
  const weighedIdx = (state.weighed || []).map((w, i) => (w ? i : -1)).filter((i) => i >= 0);
  const last = weighedIdx.length ? weighedIdx[weighedIdx.length - 1] : -1;
  const tilt = state.customsDone ? 0 : last >= 0 ? -0.03 - PARCEL_WEIGHTS_TENTHS[last] * 0.003 : 0.045;
  line(ctx, cx, beamY + 54, cx, beamY - 14, '#8a6420', 8);
  circle(ctx, cx, beamY - 20, 11, '#e8b64c'); ring(ctx, cx, beamY - 20, 11, INK, 2.5);
  ctx.save(); ctx.translate(cx, beamY); ctx.rotate(tilt);
  line(ctx, -196, 0, 196, 0, '#e8b64c', 7);
  for (const side of [-196, 196]) {
    line(ctx, side, 0, side - 30, 38, '#8a7a5e', 3); line(ctx, side, 0, side + 30, 38, '#8a7a5e', 3);
    ctx.beginPath(); ctx.ellipse(side, 43, 38, 11, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#c99a44'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
  }
  if (last >= 0) {
    fillRound(ctx, -228, 10, 64, 32, 6, '#c9a86a'); strokeRound(ctx, -228, 10, 64, 32, 6, '#2a1c14', 2.5); line(ctx, -228, 26, -164, 26, '#8e2f38', 4); line(ctx, -196, 10, -196, 42, '#8e2f38', 4);
    text(ctx, PARCELS[last].town, -196, 27, 'bold 12px Georgia, serif', '#22364e', 'center');
  }
  for (let i = 0; i < 4; i++) { fillRound(ctx, 168 + i * 15, 22 - i * 6, 13, 20 + i * 6, 2, '#8a6420'); strokeRound(ctx, 168 + i * 15, 22 - i * 6, 13, 20 + i * 6, 2, INK, 2.5); }
  ctx.restore();
  fillRound(ctx, cx - 86, beamY + 56, 172, 38, 10, state.customsDone ? '#a8d8b9' : '#22364e');
  strokeRound(ctx, cx - 86, beamY + 56, 172, 38, 10, '#e8b64c', 3);
  text(ctx, state.customsDone ? 'SEALED 7.3 kg ✓' : last >= 0 ? `${PARCELS[last].town}: ${(PARCEL_WEIGHTS_TENTHS[last] / 10).toFixed(1)} kg` : '⚖ place a parcel…',
    cx, beamY + 76, 'bold 19px Georgia, serif', state.customsDone ? '#1e4a2e' : '#ffd970', 'center');
  // Parcel cards with weigh buttons.
  PARCELS.forEach((parcel, i) => {
    const px = p.x + 52 + i * 196, py = p.y + 196, done = (state.weighed || [])[i];
    fillRound(ctx, px, py, 176, 34, 8, done ? '#dff2e2' : '#efe0c0');
    strokeRound(ctx, px, py, 176, 34, 8, done ? '#57c785' : '#b98a3e', 2.5);
    text(ctx, done ? `${parcel.town} · ${(PARCEL_WEIGHTS_TENTHS[i] / 10).toFixed(1)} kg ✓` : `${parcel.town} · unweighed`,
      px + 88, py + 18, 'bold 15px Georgia, serif', done ? '#1e4a2e' : '#6e5636', 'center');
  });
  for (const b of panelButtons(state).filter((btn) => btn.id.startsWith('weigh-'))) drawButton(ctx, b, false);
  // Declaration steppers + seal.
  line(ctx, p.x + 40, p.y + 306, p.x + p.w - 40, p.y + 306, '#d8c8a8', 2);
  text(ctx, 'CUSTOMS DECLARATION — total weight:', p.x + 52, p.y + 330, 'bold 16px Georgia, serif', '#33475e');
  const ones = state.declOnes || 0, tenths = state.declTenths || 0;
  fillRound(ctx, p.x + 40, p.y + 352, 52, 48, 10, '#22364e'); strokeRound(ctx, p.x + 40, p.y + 352, 52, 48, 10, '#e8b64c', 3);
  text(ctx, String(ones), p.x + 66, p.y + 377, 'bold 30px Georgia, serif', '#ffd970', 'center');
  text(ctx, '.', p.x + 216, p.y + 380, 'bold 30px Georgia, serif', '#33475e', 'center');
  fillRound(ctx, p.x + 226, p.y + 352, 52, 48, 10, '#22364e'); strokeRound(ctx, p.x + 226, p.y + 352, 52, 48, 10, '#e8b64c', 3);
  text(ctx, String(tenths), p.x + 252, p.y + 377, 'bold 30px Georgia, serif', '#ffd970', 'center');
  text(ctx, `= ${ones}.${tenths} kg`, p.x + 452, p.y + 377, 'bold 24px Georgia, serif', state.customsDone ? '#2e7a4a' : '#a8323e', 'center');
  for (const b of panelButtons(state).filter((btn) => btn.id.startsWith('decl-') || btn.id === 'declare')) {
    drawButton(ctx, b, b.id === 'declare');
  }
  text(ctx, state.customsDone
    ? 'True weight declared — the stamp-press drawer popped open: oil can in your satchel ✓'
    : 'A false declaration keeps the drawer sealed. Add the three scale readings.',
    p.x + p.w / 2, p.y + p.h - 28, 'italic 14.5px Georgia, serif', state.customsDone ? '#2e7a4a' : '#6e5636', 'center');
}

function drawPointsPanel(ctx, state) {
  const p = PANELS.points;
  panelShell(ctx, p, 'Points Levers · Signal Frame', 'Pull the town levers in the cipher letter’s order. A wrong pull springs them all back.');
  fillRound(ctx, p.x + 64, p.y + 84, p.w - 128, 52, 12, state.pointsSet ? '#dff2e2' : '#22364e');
  strokeRound(ctx, p.x + 64, p.y + 84, p.w - 128, 52, 12, state.pointsSet ? '#57c785' : '#e8b64c', 3);
  text(ctx, state.pointsSet ? 'POINTS SET — CHAIN RELAY FREE ✓'
    : `Letter order: ${POINTS_ORDER.join('  →  ')}   ·   pulled: ${(state.pointsPulled || []).join(' → ') || '—'}`,
    p.x + p.w / 2, p.y + 111, 'bold 17px Georgia, serif', state.pointsSet ? '#1e4a2e' : '#ffd970', 'center');
  const handleColours = ['#e84a4a', '#e8a83e', '#57c785', '#6ab8e8'];
  for (const b of panelButtons(state).filter((btn) => btn.id.startsWith('lever-'))) {
    const town = b.label, i = POINTS_TOWNS.indexOf(town);
    const pulled = state.pointsSet || (state.pointsPulled || []).includes(town);
    fillRound(ctx, b.x, b.y, b.w, b.h, 12, pulled ? '#dff2e2' : '#efe0c0');
    strokeRound(ctx, b.x, b.y, b.w, b.h, 12, pulled ? '#57c785' : '#8a6420', 3);
    // Lever slot and hauled handle.
    fillRound(ctx, b.x + b.w / 2 - 7, b.y + 34, 14, 96, 6, '#333a44'); strokeRound(ctx, b.x + b.w / 2 - 7, b.y + 34, 14, 96, 6, INK, 2.5);
    const hy = pulled ? b.y + 118 : b.y + 44;
    line(ctx, b.x + b.w / 2, b.y + 130, b.x + b.w / 2, hy, '#c8ccd4', 7);
    circle(ctx, b.x + b.w / 2, hy, 19, handleColours[i]); ring(ctx, b.x + b.w / 2, hy, 19, INK, 3);
    circle(ctx, b.x + b.w / 2 - 6, hy - 6, 5, 'rgba(255,255,255,0.65)');
    text(ctx, town, b.x + b.w / 2, b.y + 152, 'bold 16px Georgia, serif', '#22364e', 'center');
    text(ctx, pulled ? 'PULLED ✓' : 'pull', b.x + b.w / 2, b.y + 168, 'italic 12.5px Georgia, serif', pulled ? '#2e7a4a' : '#8a7a5e', 'center');
  }
  text(ctx, 'The chain release in the vent will not move until the points agree with the letter.',
    p.x + p.w / 2, p.y + p.h - 30, 'italic 14.5px Georgia, serif', '#6e5636', 'center');
}

function drawDialoguePanel(ctx, state) {
  const p = PANELS.dialogue;
  panelShell(ctx, p, 'Conductor Ilya Vane · Porthole', 'He is not letting you out — but he will talk. Ask all three.');
  // Vane's face, large.
  const fx = p.x + 108, fy = p.y + 168;
  circle(ctx, fx, fy, 78, '#16264e'); ring(ctx, fx, fy, 78, '#e8b64c', 6);
  ctx.save(); ctx.beginPath(); ctx.arc(fx, fy, 74, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = '#f2c184'; ctx.fillRect(fx - 78, fy - 78, 156, 156);
  circle(ctx, fx, fy + 16, 52, '#f6c79a');
  fillRound(ctx, fx - 58, fy - 62, 116, 28, 10, '#22364e'); strokeRound(ctx, fx - 58, fy - 62, 116, 28, 10, INK, 2.5); fillRound(ctx, fx - 42, fy - 92, 84, 34, 12, '#274b63');
  circle(ctx, fx, fy - 48, 10, '#ffd970'); text(ctx, '✉', fx, fy - 47, 'bold 11px Georgia, serif', '#7a4a20', 'center');
  for (const dx of [-20, 20]) { circle(ctx, fx + dx, fy + 6, 5.5, '#22364e'); line(ctx, fx + dx - 11, fy - 10, fx + dx + 11, fy - 13, '#5e3a26', 6); }
  ctx.beginPath(); ctx.ellipse(fx, fy + 38, 28, 11, 0, 0, Math.PI * 2); ctx.fillStyle = '#e8e2d4'; ctx.fill();
  circle(ctx, fx - 34, fy + 26, 10, 'rgba(232,120,110,0.5)'); circle(ctx, fx + 34, fy + 26, 10, 'rgba(232,120,110,0.5)');
  fillRound(ctx, fx - 50, fy + 58, 100, 34, 8, '#274b63'); strokeRound(ctx, fx - 50, fy + 58, 100, 34, 8, INK, 2.5);
  ctx.restore();
  text(ctx, 'ILYA VANE', fx, fy + 104, 'bold 14px Georgia, serif', '#a8323e', 'center');
  text(ctx, `asked ${(state.topicsAsked || []).length}/3`, fx, fy + 126, 'italic 13px Georgia, serif', '#6e5636', 'center');
  for (const b of panelButtons(state).filter((btn) => btn.id.startsWith('topic-'))) {
    const asked = (state.topicsAsked || []).includes(b.id.slice(6));
    fillRound(ctx, b.x, b.y, b.w, b.h, 12, asked ? '#dff2e2' : '#f7ead0');
    strokeRound(ctx, b.x, b.y, b.w, b.h, 12, asked ? '#57c785' : '#8a6420', 2.5);
    text(ctx, (asked ? '✓ ' : '💬 ') + b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, 'bold 17px Georgia, serif', '#33475e', 'center');
  }
  fillRound(ctx, p.x + 40, p.y + p.h - 132, p.w - 80, 96, 14, 'rgba(255,246,224,0.97)');
  strokeRound(ctx, p.x + 40, p.y + p.h - 132, p.w - 80, 96, 14, '#8a6420', 3);
  wrapText(ctx, state.dialogueAnswer || '“Well, M.? The dawn will not wait, and neither will customs.”',
    p.x + 64, p.y + p.h - 104, p.w - 128, 24, 'bold 16.5px Georgia, serif', '#33475e');
}

function drawExaminePanel(ctx, state) {
  const p = PANELS.examine, card = EXAMINE[state.examineId];
  if (!card) return;
  panelShell(ctx, p, card.title, 'Examine — Esc or ✕ to put it back');
  // Big rendering of the item / document on the left.
  fillRound(ctx, p.x + 34, p.y + 96, 196, 250, 12, '#efe0c0');
  strokeRound(ctx, p.x + 34, p.y + 96, 196, 250, 12, '#b98a3e', 3);
  const iconId = { ticket: 'ticket', photo: 'photo', sortCard: 'sortCard', teleSlip: 'teleSlip', cipherLetter: 'cipherLetter', customsForm: 'customsForm' }[state.examineId];
  if (iconId) drawItemIcon(ctx, iconId, p.x + 132, p.y + 210, 3.1);
  else if (state.examineId === 'timetable') {
    text(ctx, '21:47', p.x + 132, p.y + 190, 'bold 52px Georgia, serif', '#a8323e', 'center');
    text(ctx, 'VELMORA', p.x + 132, p.y + 238, 'bold 20px Georgia, serif', '#33475e', 'center');
    text(ctx, 'departure', p.x + 132, p.y + 266, 'italic 15px Georgia, serif', '#6e5636', 'center');
  } else if (state.examineId === 'routeMap') {
    text(ctx, 'A ·—', p.x + 132, p.y + 196, 'bold 52px Georgia, serif', '#a8323e', 'center');
    text(ctx, 'signal answers A', p.x + 132, p.y + 242, 'italic 15px Georgia, serif', '#6e5636', 'center');
  } else if (state.examineId === 'poster') {
    text(ctx, '✉', p.x + 132, p.y + 200, 'bold 64px Georgia, serif', '#a8323e', 'center');
    text(ctx, 'write home!', p.x + 132, p.y + 248, 'italic 15px Georgia, serif', '#6e5636', 'center');
  } else {
    text(ctx, '18 · 42 · 07', p.x + 132, p.y + 200, 'bold 36px Georgia, serif', '#22364e', 'center');
    text(ctx, 'the towns keep count', p.x + 132, p.y + 244, 'italic 15px Georgia, serif', '#6e5636', 'center');
  }
  card.lines.forEach((row, i) => {
    text(ctx, row, p.x + 262, p.y + 122 + i * 27, i === 0 ? 'bold 17px Georgia, serif' : '16.5px Georgia, serif', '#33475e');
  });
}
function drawJournalPanel(ctx, state) {
  const p = PANELS.journal;
  panelShell(ctx, p, 'Journal — Escape Checklist', 'What is done, what remains, and your medals');
  const done = {
    search: state.searchedCoat && state.searchedSacks, keypad: state.keypadOpen, cipher: state.cipherDecoded,
    stamps: state.stampsDone, customs: state.customsDone, safe: state.safeOpen,
    padlock: state.padlockOpen, telegraph: state.telegraphWired, signal: state.signalReplied,
    points: state.pointsSet, chain: state.chainDropped, escape: state.screen === 'ending',
  };
  OBJECTIVES.forEach((objective, i) => {
    const y = p.y + 94 + i * 32;
    circle(ctx, p.x + 40, y, 11, done[objective.id] ? '#57c785' : '#e8dcc0');
    ring(ctx, p.x + 40, y, 11, '#8a6420', 2);
    text(ctx, done[objective.id] ? '✓' : String(i + 1), p.x + 40, y + 1, 'bold 12px Georgia, serif', done[objective.id] ? '#fff6e0' : '#6e5636', 'center');
    text(ctx, objective.label, p.x + 62, y, 'bold 15.5px Georgia, serif', done[objective.id] ? '#2e7a4a' : '#33475e');
  });
  line(ctx, p.x + 392, p.y + 84, p.x + 392, p.y + p.h - 52, '#d8c8a8', 2);
  text(ctx, `MEDALS  ${state.achievements.length}/${ACHIEVEMENTS.length}`, p.x + 416, p.y + 94, 'bold 14px Georgia, serif', '#a8323e');
  ACHIEVEMENTS.forEach((achievement, i) => {
    const mx = p.x + 416 + Math.floor(i / 10) * 178, y = p.y + 122 + (i % 10) * 32;
    const earned = state.achievements.includes(achievement.id);
    text(ctx, earned ? '🏅' : '○', mx + 8, y, '15px Georgia, serif', earned ? '#e8b64c' : '#b8a888', 'center');
    text(ctx, achievement.name, mx + 28, y, 'bold 13.5px Georgia, serif', earned ? '#22364e' : '#a89878');
  });
  text(ctx, `Mode ${DIFFICULTIES[state.difficulty]?.name || 'Mail Clerk'} · time ${formatClock(state.seconds)} · moves ${state.moves} · hints ${state.hintsUsed} / ${5} · 🐾 keepsakes ${(state.keepsakes || []).length}/${KEEPSAKES.length} · progress autosaves`, p.x + 40, p.y + p.h - 28, 'bold 14.5px Georgia, serif', '#6e5636');
}
function drawIntro(ctx, state) {
  const p = PANELS.intro;
  ctx.fillStyle = 'rgba(16,10,24,0.42)'; ctx.fillRect(0, 52, 1280, 584);
  fillRound(ctx, p.x + 6, p.y + 8, p.w, p.h, 18, 'rgba(0,0,0,0.35)');
  fillRound(ctx, p.x, p.y, p.w, p.h, 18, '#f7ead0');
  strokeRound(ctx, p.x, p.y, p.w, p.h, 18, '#8a6420', 4);
  fillRound(ctx, p.x, p.y, p.w, 92, 18, '#a8323e');
  ctx.fillStyle = '#a8323e'; ctx.fillRect(p.x, p.y + 60, p.w, 32);
  text(ctx, '✉ THE NIGHT MAIL COMPARTMENT', p.x + p.w / 2, p.y + 36, 'bold 29px Georgia, serif', '#fff6e0', 'center');
  text(ctx, 'an escape room in one sleeper-train room · three locks · one dawn deadline', p.x + p.w / 2, p.y + 68, 'italic 14.5px Georgia, serif', '#f2d492', 'center');
  INTRO.forEach((row, i) => text(ctx, row, p.x + p.w / 2, p.y + 126 + i * 26, '17px Georgia, serif', '#33475e', 'center'));
  text(ctx, 'CHOOSE YOUR SHIFT — difficulty:', p.x + p.w / 2, p.y + p.h - 168, 'bold 14px Georgia, serif', '#a8323e', 'center');
  for (const b of panelButtons(state).filter((btn) => btn.id.startsWith('mode-'))) {
    const mode = b.id.slice(5), selected = state.difficulty === mode;
    fillRound(ctx, b.x, b.y, b.w, b.h, 12, selected ? '#a8323e' : '#f7ead0');
    strokeRound(ctx, b.x, b.y, b.w, b.h, 12, selected ? '#ffd970' : '#8a6420', selected ? 3.5 : 2.5);
    text(ctx, (selected ? '★ ' : '') + b.label, b.x + b.w / 2, b.y + 18, 'bold 17px Georgia, serif', selected ? '#fff6e0' : '#33475e', 'center');
    text(ctx, DIFFICULTIES[mode].blurb, b.x + b.w / 2, b.y + 39, '11.5px Georgia, serif', selected ? '#f2d492' : '#6e5636', 'center');
  }
  text(ctx, 'Click to search & use · 1–9 satchel · E examine · H hint · J journal · Tab+Enter · autosaves', p.x + p.w / 2, p.y + p.h - 88, 'bold 13.5px Georgia, serif', '#6e5636', 'center');
  for (const b of panelButtons(state).filter((btn) => btn.id === 'begin' || btn.id === 'continue')) {
    drawButton(ctx, b, b.id === 'continue' || !state.hasSave);
  }
}
function drawEnding(ctx, state) {
  const p = PANELS.ending;
  ctx.fillStyle = 'rgba(40,20,10,0.30)'; ctx.fillRect(0, 52, 1280, 584);
  fillRound(ctx, p.x + 6, p.y + 8, p.w, p.h, 18, 'rgba(0,0,0,0.35)');
  fillRound(ctx, p.x, p.y, p.w, p.h, 18, '#fdf3d8');
  strokeRound(ctx, p.x, p.y, p.w, p.h, 18, '#e8b64c', 4);
  const mode = DIFFICULTIES[state.difficulty] || DIFFICULTIES.clerk;
  const result = gradeEscape({ seconds: state.seconds, moves: state.moves, hintsUsed: state.hintsUsed, hintPenalty: mode.hintPenalty, scoreBonus: mode.scoreBonus });
  text(ctx, '🌅 YOU ESCAPED INTO THE DAWN CORRIDOR', p.x + p.w / 2, p.y + 44, 'bold 27px Georgia, serif', '#a8323e', 'center');
  text(ctx, 'The border stop slides past the window. The conductor tips his cap —', p.x + p.w / 2, p.y + 78, 'italic 16px Georgia, serif', '#6e5636', 'center');
  text(ctx, '“Mind the chain, indeed.”', p.x + p.w / 2, p.y + 102, 'italic 16px Georgia, serif', '#6e5636', 'center');
  circle(ctx, p.x + 150, p.y + 222, 78, '#a8323e'); ring(ctx, p.x + 150, p.y + 222, 78, '#e8b64c', 6);
  text(ctx, result.grade, p.x + 150, p.y + 226, 'bold 92px Georgia, serif', '#fff6e0', 'center');
  text(ctx, result.title, p.x + 150, p.y + 326, 'bold 17px Georgia, serif', '#33475e', 'center');
  const stats = [
    ['Escape time', formatClock(state.seconds)], ['Moves', String(state.moves)],
    ['Hints used', `${state.hintsUsed} / 5`], ['Locks cleared', '3 / 3'],
    ['Cipher · Customs · Points', `${state.cipherDecoded ? '✓' : '—'} · ${state.customsDone ? '✓' : '—'} · ${state.pointsSet ? '✓' : '—'}`],
    ['Difficulty', mode.name],
    ['Score', String(result.score)], ['Medals · Keepsakes', `${state.achievements.length}/${ACHIEVEMENTS.length} · 🐾 ${(state.keepsakes || []).length}/5`],
  ];
  stats.forEach(([label, value], i) => {
    const sx = p.x + 292 + (i % 2) * 204, sy = p.y + 134 + Math.floor(i / 2) * 58;
    fillRound(ctx, sx, sy, 188, 52, 10, '#f2e4c8'); strokeRound(ctx, sx, sy, 188, 52, 10, '#b98a3e', 2);
    text(ctx, label.toUpperCase(), sx + 94, sy + 15, 'bold 11px Georgia, serif', '#a8323e', 'center');
    text(ctx, value, sx + 94, sy + 37, 'bold 21px Georgia, serif', '#22364e', 'center');
  });
  const medals = ACHIEVEMENTS.filter((a) => state.achievements.includes(a.id)).map((a) => a.name);
  wrapText(ctx, medals.length ? '🏅 ' + medals.join(' · ') : 'No medals this ride.', p.x + p.w / 2, p.y + 382, p.w - 64, 17, 'bold 12px Georgia, serif', '#6e5636', 'center');
  drawButton(ctx, panelButtons(state).find((b) => b.id === 'again'), true);
}

export function drawScene(ctx, state, t) {
  drawRoom(ctx, state, t, state.hoverId, state.focusId);
  if (state.screen !== 'ending') drawObjectiveCard(ctx, state);
  if (state.conductorBubble && !state.panel && state.screen === 'play') {
    const bx = 806, by = 96, bw = 300;
    fillRound(ctx, bx, by, bw, 62, 16, 'rgba(255,246,224,0.97)'); strokeRound(ctx, bx, by, bw, 62, 16, '#8a6420', 3);
    ctx.beginPath(); ctx.moveTo(bx + bw - 30, by + 52); ctx.lineTo(bx + bw + 16, by + 76); ctx.lineTo(bx + bw - 66, by + 60); ctx.closePath();
    ctx.fillStyle = 'rgba(255,246,224,0.97)'; ctx.fill();
    wrapText(ctx, state.conductorBubble, bx + bw / 2, by + 20, bw - 30, 21, 'bold 15.5px Georgia, serif', '#33475e', 'center');
  }
  if (state.panel === 'keypad') drawKeypadPanel(ctx, state);
  else if (state.panel === 'stamps') drawStampPanel(ctx, state);
  else if (state.panel === 'signal') drawSignalPanel(ctx, state);
  else if (state.panel === 'dial') drawDialPanel(ctx, state);
  else if (state.panel === 'sort') drawSortPanel(ctx, state);
  else if (state.panel === 'telegraph') drawTelegraphPanel(ctx, state);
  else if (state.panel === 'cipher') drawCipherPanel(ctx, state);
  else if (state.panel === 'scale') drawScalePanel(ctx, state);
  else if (state.panel === 'points') drawPointsPanel(ctx, state);
  else if (state.panel === 'dialogue') drawDialoguePanel(ctx, state);
  else if (state.panel === 'examine') drawExaminePanel(ctx, state);
  else if (state.panel === 'journal') drawJournalPanel(ctx, state);
  if (state.screen === 'intro') drawIntro(ctx, state);
  if (state.screen === 'ending') drawEnding(ctx, state);
  drawNarration(ctx, state);
  drawAchievementToast(ctx, state);
  drawHud(ctx, state);
  drawInventoryBar(ctx, state.inventory, state.hoverSlot);
  void clamp; void INK;
}
