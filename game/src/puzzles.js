// puzzles.js — the lock logic, kept pure and testable: the departure-time
// keypad, the cipher wheel, the customs weighing & declaration, the
// town-count rotary dial, the A→D pigeonhole sort, the telegraph letter K,
// the signal reply A, the points-lever sequence, and the final grade.
// The room renders; this module decides.
export const KEYPAD_CODE = '2147';          // Velmora departure 21:47 (ticket + timetable)
export const DIAL_COMBINATION = [18, 42, 7]; // Ashby 18 · Brixham 42 · Corin 07 (sorting card)
export const SORT_ORDER = ['ASHBY', 'BRIXHAM', 'CORIN', 'DUNSMORE'];
export const TELEGRAPH_TARGET = ['dash', 'dot', 'dash']; // the letter K
export const SIGNAL_TARGET = ['dot', 'dash'];            // the letter A, "acknowledged"
export const PARCEL_TOWNS = ['ASHBY', 'BRIXHAM', 'CORIN'];
export const PARCEL_WEIGHTS_TENTHS = [24, 18, 31]; // 2.4 + 1.8 + 3.1 kg on the brass scale
export const CUSTOMS_TOTAL_TENTHS = PARCEL_WEIGHTS_TENTHS.reduce((a, b) => a + b, 0); // 73 = 7.3 kg
export const CIPHER_SHIFT = 7; // "shift the wheel by my berth" — Berth 7
export const CIPHER_PLAINTEXT = 'POINTS CORIN ASHBY DUNSMORE BRIXHAM DECLARE TRUE WEIGHT';
export const POINTS_ORDER = ['CORIN', 'ASHBY', 'DUNSMORE', 'BRIXHAM'];

// Caesar shift, letters only; spaces and punctuation pass through.
export function caesar(text, shift) {
  const s = ((shift % 26) + 26) % 26;
  return text.replace(/[A-Z]/g, (ch) => String.fromCharCode(65 + ((ch.charCodeAt(0) - 65 + s) % 26)));
}
export const CIPHER_CIPHERTEXT = caesar(CIPHER_PLAINTEXT, CIPHER_SHIFT);
// What the wheel shows at a given setting: decode by shifting back.
export function cipherPreview(wheelShift) { return caesar(CIPHER_CIPHERTEXT, -wheelShift); }
export function checkCipher(wheelShift) {
  return ((wheelShift % 26) + 26) % 26 === CIPHER_SHIFT ? 'decoded' : 'gibberish';
}
// Customs declaration: all three parcels weighed, declared total true.
export function checkDeclaration(weighed, ones, tenths) {
  if (!weighed || weighed.filter(Boolean).length < PARCEL_WEIGHTS_TENTHS.length) return 'unweighed';
  return ones * 10 + tenths === CUSTOMS_TOTAL_TENTHS ? 'sealed' : 'false';
}
// Returns 'progress' | 'solved' | 'reset' for one points-lever pull.
export function pointsClick(pulled, town) {
  if (pulled.includes(town)) return 'progress';
  if (town !== POINTS_ORDER[pulled.length]) return 'reset';
  return pulled.length + 1 === POINTS_ORDER.length ? 'solved' : 'progress';
}

export function checkKeypad(entry) {
  if (entry.length < KEYPAD_CODE.length) return 'typing';
  return entry === KEYPAD_CODE ? 'open' : 'denied';
}
export function checkDial(values) {
  return values.every((v, i) => ((v % 100) + 100) % 100 === DIAL_COMBINATION[i]);
}
// Returns 'progress' | 'solved' | 'reset' for one envelope click in the sort.
export function sortClick(picked, town) {
  if (picked.includes(town)) return 'progress';
  const expected = SORT_ORDER[picked.length];
  if (town !== expected) return 'reset';
  return picked.length + 1 === SORT_ORDER.length ? 'solved' : 'progress';
}
// Returns 'progress' | 'solved' | 'wrong' for one stamp-press strike.
export function stampStrike(stampedCount, stampTown) {
  if (stampTown !== PARCEL_TOWNS[stampedCount]) return 'wrong';
  return stampedCount + 1 === PARCEL_TOWNS.length ? 'solved' : 'progress';
}
// Returns 'progress' | 'solved' | 'reset' for one signal-lamp flash.
export function signalTap(sent, signal) {
  if (signal !== SIGNAL_TARGET[sent.length]) return 'reset';
  return sent.length + 1 === SIGNAL_TARGET.length ? 'solved' : 'progress';
}
// Returns 'progress' | 'solved' | 'reset' for one telegraph tap.
export function telegraphTap(sent, signal) {
  if (signal !== TELEGRAPH_TARGET[sent.length]) return 'reset';
  return sent.length + 1 === TELEGRAPH_TARGET.length ? 'solved' : 'progress';
}
export function locksCleared(state) {
  return [state.keypadOpen, state.padlockOpen, state.chainDropped].filter(Boolean).length;
}
export function canEscape(state) {
  return state.keypadOpen && state.padlockOpen && state.chainDropped;
}
// Grade the escape: swift, few moves and no hints earn the conductor's
// respect; difficulty moves the hint cost and adds its bonus.
export function gradeEscape({ seconds, moves, hintsUsed, hintPenalty = 90, scoreBonus = 0 }) {
  let score = 1000 - Math.floor(seconds * 0.8) - moves * 4 - hintsUsed * hintPenalty + scoreBonus;
  score = Math.max(50, score);
  const grade = score >= 780 ? 'S' : score >= 600 ? 'A' : score >= 400 ? 'B' : 'C';
  const title = { S: 'Ghost of the Night Mail', A: 'First-Class Escape', B: 'Out Before the Border', C: 'Just in Time' }[grade];
  return { score, grade, title };
}
export function nextObjective(state) {
  if (!state.searchedCoat || !state.searchedSacks) return 'search';
  if (!state.keypadOpen) return 'keypad';
  if (!state.cipherDecoded) return 'cipher';
  if (!state.stampsDone) return 'stamps';
  if (!state.customsDone) return 'customs';
  if (!state.safeOpen) return 'safe';
  if (!state.padlockOpen) return 'padlock';
  if (!state.telegraphWired) return 'telegraph';
  if (!state.signalReplied) return 'signal';
  if (!state.pointsSet) return 'points';
  if (!state.chainDropped) return 'chain';
  return 'escape';
}
