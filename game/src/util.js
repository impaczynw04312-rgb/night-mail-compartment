// util.js — small drawing and maths helpers shared by every module.
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const TAU = Math.PI * 2;

export function roundRect(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
export function fillRound(ctx, x, y, w, h, r, colour) {
  roundRect(ctx, x, y, w, h, r); ctx.fillStyle = colour; ctx.fill();
}
export function strokeRound(ctx, x, y, w, h, r, colour, width = 2) {
  roundRect(ctx, x, y, w, h, r); ctx.strokeStyle = colour; ctx.lineWidth = width; ctx.stroke();
}
export function circle(ctx, x, y, r, colour) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = colour; ctx.fill();
}
export function ring(ctx, x, y, r, colour, width = 3) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.strokeStyle = colour; ctx.lineWidth = width; ctx.stroke();
}
export function line(ctx, x1, y1, x2, y2, colour, width = 2) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = colour; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.stroke();
}
export function text(ctx, str, x, y, font, colour, align = 'left') {
  ctx.font = font; ctx.fillStyle = colour; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
export function wrapText(ctx, str, x, y, maxWidth, lineHeight, font, colour, align = 'left') {
  ctx.font = font;
  const words = String(str).split(' ');
  let row = '', yy = y;
  for (const word of words) {
    const trial = row ? row + ' ' + word : word;
    if (ctx.measureText(trial).width > maxWidth && row) {
      text(ctx, row, x, yy, font, colour, align); yy += lineHeight; row = word;
    } else row = trial;
  }
  if (row) { text(ctx, row, x, yy, font, colour, align); yy += lineHeight; }
  return yy;
}
export function formatClock(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
}
// Deterministic pseudo-random from an integer seed (stable stars, rivets, grain).
export function seeded(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const pointInRect = (px, py, r) => px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
