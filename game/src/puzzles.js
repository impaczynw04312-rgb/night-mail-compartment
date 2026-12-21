// puzzles.js — the lock logic, kept pure and testable: the departure-time
// keypad, the town-count rotary dial, the A→D pigeonhole sort, the telegraph
// letter K, and the final grade. The room renders; this module decides.
export const KEYPAD_CODE = '2147';          // Velmora departure 21:47 (ticket + timetable)
export const DIAL_COMBINATION = [18, 42, 7]; // Ashby 18 · Brixham 42 · Corin 07 (sorting card)
export const SORT_ORDER = ['ASHBY', 'BRIXHAM', 'CORIN', 'DUNSMORE'];
export const TELEGRAPH_TARGET = ['dash', 'dot', 'dash']; // the letter K
export const SIGNAL_TARGET = ['dot', 'dash'];            // the letter A, "acknowledged"
export const PARCEL_TOWNS = ['ASHBY', 'BRIXHAM', 'CORIN'];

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
// Grade the escape: swift, few moves and no hints earn the conductor's respect.
export function gradeEscape({ seconds, moves, hintsUsed }) {
  let score = 1000 - Math.floor(seconds * 0.8) - moves * 4 - hintsUsed * 90;
  score = Math.max(50, score);
  const grade = score >= 780 ? 'S' : score >= 600 ? 'A' : score >= 400 ? 'B' : 'C';
  const title = { S: 'Ghost of the Night Mail', A: 'First-Class Escape', B: 'Out Before the Border', C: 'Just in Time' }[grade];
  return { score, grade, title };
}
export function nextObjective(state) {
  if (!state.searchedCoat) return 'search';
  if (!state.keypadOpen) return 'keypad';
  if (!state.stampsDone) return 'stamps';
  if (!state.safeOpen) return 'safe';
  if (!state.padlockOpen) return 'padlock';
  if (!state.telegraphWired) return 'telegraph';
  if (!state.signalReplied) return 'signal';
  if (!state.chainDropped) return 'chain';
  return 'escape';
}
