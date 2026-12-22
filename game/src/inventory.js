// inventory.js — the always-visible satchel bar: found items, selection,
// and hand-drawn item icons (key, ticket, photo, card, oil can, driver,
// telegraph slip, matchbox) so the bar reads at thumbnail size.
import { ITEMS } from './story.js';
import { fillRound, strokeRound, circle, ring, line, text } from './util.js';

export const INVENTORY_BAR = { x: 0, y: 636, w: 1280, h: 84 };
export function createInventory() { return { items: [], selected: null }; }
export function giveItem(inv, id) { if (!inv.items.includes(id)) inv.items.push(id); inv.selected = id; }
export const hasItem = (inv, id) => inv.items.includes(id);
export const SATCHEL_SLOTS = 11;
export function slotRect(index) { return { x: 176 + index * 82, y: 644, w: 76, h: 66 }; }

export function drawItemIcon(ctx, id, cx, cy, scale = 1) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(scale, scale);
  const c = ITEMS[id]?.colour || '#f2d492';
  if (id === 'brassKey') {
    ring(ctx, -12, 0, 10, c, 5); line(ctx, -3, 0, 24, 0, c, 6);
    line(ctx, 16, 0, 16, 10, c, 5); line(ctx, 24, 0, 24, 13, c, 5);
  } else if (id === 'ticket') {
    fillRound(ctx, -26, -14, 52, 28, 4, '#f7e3ae'); strokeRound(ctx, -26, -14, 52, 28, 4, '#b98a3e', 2);
    line(ctx, -18, -5, 12, -5, '#8a6a34', 3); line(ctx, -18, 4, 6, 4, '#8a6a34', 3);
    text(ctx, '★', 18, 2, 'bold 16px Georgia, serif', '#c0392b', 'center');
  } else if (id === 'photo') {
    fillRound(ctx, -18, -22, 36, 44, 3, '#e8eef6'); strokeRound(ctx, -18, -22, 36, 44, 3, '#7a8aa0', 2);
    circle(ctx, 0, -6, 9, '#e8b88a'); fillRound(ctx, -11, 4, 22, 14, 5, '#34506e');
    fillRound(ctx, -13, -19, 26, 7, 3, '#22364e');
  } else if (id === 'sortCard' || id === 'teleSlip') {
    fillRound(ctx, -22, -16, 44, 32, 3, id === 'sortCard' ? '#dff2e2' : '#efe8fb');
    strokeRound(ctx, -22, -16, 44, 32, 3, '#7a8a7a', 2);
    text(ctx, id === 'sortCard' ? 'A→D' : '—·—', 0, 1, 'bold 15px Georgia, serif', '#33475e', 'center');
  } else if (id === 'oilCan') {
    fillRound(ctx, -14, -6, 28, 24, 5, '#c96a2e'); fillRound(ctx, -6, -16, 12, 11, 3, '#8a4a20');
    line(ctx, 4, -14, 24, -24, '#e8b64c', 5); circle(ctx, 26, -20, 3, '#f2d492');
    text(ctx, 'OIL', 0, 7, 'bold 10px Georgia, serif', '#fff2d8', 'center');
  } else if (id === 'screwdriver') {
    line(ctx, -22, 12, 8, -8, '#c8ccd4', 6); line(ctx, 8, -8, 24, -18, '#9aa2ae', 4);
    ctx.save(); ctx.rotate(-0.6); fillRound(ctx, -28, -7, 24, 14, 6, '#c0392b'); ctx.restore();
  } else if (id === 'signalLamp') {
    fillRound(ctx, -15, -12, 30, 34, 5, '#274b63'); strokeRound(ctx, -15, -12, 30, 34, 5, '#e8b64c', 3);
    circle(ctx, 0, 4, 10, '#ffd970'); circle(ctx, 0, 4, 5, '#fff6e0');
    line(ctx, -10, -12, 0, -24, '#e8b64c', 4); line(ctx, 10, -12, 0, -24, '#e8b64c', 4);
    line(ctx, 18, -4, 27, -10, '#ffd970', 3); line(ctx, 19, 6, 29, 6, '#ffd970', 3); line(ctx, 18, 15, 27, 21, '#ffd970', 3);
  } else if (id === 'cipherLetter') {
    fillRound(ctx, -26, -16, 52, 32, 3, '#e8f2fb'); strokeRound(ctx, -26, -16, 52, 32, 3, '#4a7aa8', 2);
    line(ctx, -26, -16, 0, 2, '#4a7aa8', 2); line(ctx, 26, -16, 0, 2, '#4a7aa8', 2);
    circle(ctx, 0, 4, 9, '#2e5f8a'); ring(ctx, 0, 4, 9, '#ffd970', 2);
    text(ctx, '7', 0, 5, 'bold 11px Georgia, serif', '#fff6e0', 'center');
  } else if (id === 'customsForm') {
    fillRound(ctx, -20, -24, 40, 48, 3, '#fdf3d8'); strokeRound(ctx, -20, -24, 40, 48, 3, '#a87a3e', 2);
    text(ctx, '⚖', 0, -11, 'bold 16px Georgia, serif', '#a8323e', 'center');
    line(ctx, -13, 1, 13, 1, '#8a6a34', 3); line(ctx, -13, 9, 7, 9, '#8a6a34', 3);
    ring(ctx, 9, 16, 8, '#2e7a4a', 2.5); text(ctx, '✓', 9, 17, 'bold 10px Georgia, serif', '#2e7a4a', 'center');
  } else if (id === 'matchbox') {
    fillRound(ctx, -24, -13, 48, 26, 3, '#e07840'); strokeRound(ctx, -24, -13, 48, 26, 3, '#9a4a20', 2);
    circle(ctx, 0, 0, 8, '#f7e3ae'); text(ctx, '✦', 0, 1, 'bold 13px Georgia, serif', '#c0392b', 'center');
  }
  ctx.restore();
}

export function drawInventoryBar(ctx, inv, hoverIndex = -1) {
  const bar = INVENTORY_BAR;
  const grad = ctx.createLinearGradient(0, bar.y, 0, 720);
  grad.addColorStop(0, '#453058'); grad.addColorStop(1, '#241832');
  ctx.fillStyle = grad; ctx.fillRect(bar.x, bar.y, bar.w, bar.h);
  line(ctx, 0, bar.y, 1280, bar.y, '#e8b64c', 3);
  text(ctx, 'SATCHEL', 26, 668, 'bold 17px Georgia, serif', '#f2d492');
  text(ctx, 'click item · E examine', 26, 692, '12px Georgia, serif', '#b8a888');
  for (let i = 0; i < SATCHEL_SLOTS; i++) {
    const r = slotRect(i), id = inv.items[i];
    fillRound(ctx, r.x, r.y, r.w, r.h, 9, id ? '#5a4176' : '#312243');
    strokeRound(ctx, r.x, r.y, r.w, r.h, 9, id && inv.selected === id ? '#ffd970' : i === hoverIndex ? '#c9a86a' : '#5a4a6e', id && inv.selected === id ? 3 : 2);
    text(ctx, String(i + 1), r.x + 11, r.y + 12, 'bold 11px Georgia, serif', '#8a7a9e', 'center');
    if (id) {
      drawItemIcon(ctx, id, r.x + r.w / 2, r.y + 26, 0.92);
      text(ctx, ITEMS[id].name, r.x + r.w / 2, r.y + 56, 'bold 10px Georgia, serif', '#fff6e0', 'center');
    } else {
      text(ctx, '· · ·', r.x + r.w / 2, r.y + 34, '14px Georgia, serif', '#4e4062', 'center');
    }
  }
  text(ctx, 'Tab + Enter', 1172, 662, 'bold 12.5px Georgia, serif', '#b8a888', 'center');
  text(ctx, 'H hint · J journal', 1172, 682, '12.5px Georgia, serif', '#b8a888', 'center');
  text(ctx, 'Esc close', 1172, 702, '12.5px Georgia, serif', '#b8a888', 'center');
}
