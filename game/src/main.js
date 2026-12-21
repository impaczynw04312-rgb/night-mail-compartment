// main.js — game state and the escape itself: searching the compartment,
// working the three locks in any order the clues allow, input (mouse,
// keyboard, Tab-focus), the timer to the border, hints, achievements,
// screenshot staging, and the render loop.
import { HOTSPOTS } from './room.js';
import { drawScene, panelButtons } from './render.js';
import { createInventory, giveItem, hasItem, slotRect } from './inventory.js';
import { HINTS, ACHIEVEMENTS, EXAMINE, KEEPSAKES, PARCELS } from './story.js';
import { checkKeypad, checkDial, sortClick, telegraphTap, stampStrike, signalTap, canEscape, locksCleared } from './puzzles.js';
import * as audio from './audio.js';
import { pointInRect } from './util.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const W = 1280, H = 720;
let view = { scale: 1, ox: 0, oy: 0 };
function resize() {
  canvas.width = window.innerWidth; canvas.height = window.innerHeight;
  view.scale = Math.min(canvas.width / W, canvas.height / H);
  view.ox = (canvas.width - W * view.scale) / 2;
  view.oy = (canvas.height - H * view.scale) / 2;
}
window.addEventListener('resize', resize); resize();

function freshState() {
  return {
    screen: 'intro', panel: null, examineId: null,
    inventory: createInventory(),
    searchedCoat: false, searchedBunk: false, searchedSacks: false,
    sorted: false, sortPicked: [],
    safeUnlocked: false, safeOpen: false, dialValues: [0, 0, 0], dialAngle: 0,
    keypadOpen: false, keypadEntry: '',
    padlockOiled: false, padlockOpen: false,
    telegraphWired: false, teleSent: [], teleHeld: false,
    stampsDone: false, stampIndex: 0,
    signalReplied: false, signalSent: [], signalHeld: false,
    keepsakes: [], catPetted: false,
    conductorVisible: false, conductorBubble: '', inspectionPending: false, ticketShown: false,
    ventOpen: false, chainDropped: false, doorOpen: false,
    seconds: 0, moves: 0, hintsUsed: 0, startedAt: null,
    narration: '', achievements: [], achievementToast: '', toastUntil: 0,
    hoverId: null, focusId: null, hoverSlot: -1, muted: false, frozenTime: null,
  };
}
let state = freshState();
let teleDownAt = 0, spaceDownAt = 0, signalDownAt = 0, conductorTimer = null;

function narrate(message) {
  state.narration = message;
  if (statusEl) statusEl.textContent = message;
}
function award(id) {
  if (state.achievements.includes(id)) return;
  state.achievements.push(id);
  const achievement = ACHIEVEMENTS.find((a) => a.id === id);
  state.achievementToast = achievement ? `${achievement.name} — ${achievement.desc}` : id;
  state.toastUntil = performance.now() / 1000 + 3.2;
}
function openExamine(id) { state.examineId = id; state.panel = 'examine'; audio.sfxPaper(); }
function examineItem(id) {
  if (!id) { narrate('Select something in the satchel first (keys 1–9).'); return; }
  if (EXAMINE[id]) { openExamine(id); return; }
  const notes = {
    brassKey: 'Brass key, stamped “MAIL”. It fits the safe — and, oiled, the padlock.',
    oilCan: 'A squat oil can. The padlock on the door is rusted solid…',
    screwdriver: 'A flat screwdriver. Those vent screws look inviting.',
    matchbox: 'Matches from the Velmora station café. “Write home!”',
    signalLamp: 'A brass signal lamp. Flash it at the window: A = dot · dash (route map).',
  };
  narrate(notes[id] || 'Nothing more to learn from that.');
}

// ---- Searching and using the room -------------------------------------------
function activateHotspot(id) {
  if (state.screen !== 'play' || state.panel) return;
  state.moves++;
  audio.initAudio();
  if (id.startsWith('keepsake-')) {
    const kid = id.slice(9), keep = KEEPSAKES.find((k) => k.id === kid);
    if (!state.keepsakes.includes(kid)) {
      state.keepsakes.push(kid); audio.sfxSparkle();
      narrate(`Lost & found: ${keep.name} — ${keep.where}. Keepsakes ${state.keepsakes.length}/5.`);
      if (state.keepsakes.length === KEEPSAKES.length) award('lostFound');
    }
  } else if (id === 'cat') {
    state.catPetted = true; award('catFriend'); audio.sfxMeow();
    narrate('Postmark the cat purrs like a small locomotive and headbutts your lantern hand. Morale +1.');
  } else if (id === 'porthole') {
    if (state.inspectionPending && !state.ticketShown) {
      state.ticketShown = true; state.inspectionPending = false; award('ticketsPlease'); audio.sfxPickup();
      state.conductorBubble = '“Star-punched. Stamp those parcels, M. — drawer holds the oil.”';
      narrate('You press your ticket to the porthole. Conductor Vane nods: stamp the parcels, the press drawer holds the oil.');
      clearTimeout(conductorTimer);
      conductorTimer = setTimeout(() => { state.conductorVisible = false; state.conductorBubble = ''; }, 6000);
    } else if (state.conductorVisible) narrate('Conductor Ilya Vane peers in, moustache first. “Nearly dawn, M.”');
    else narrate('Through the porthole: corridor lamplight, and nobody to let you out. Yet.');
  } else if (id === 'stampPress') {
    if (state.stampsDone) narrate('Three parcels stamped and sealed for Ashby, Brixham and Corin. The drawer gave up its oil.');
    else { state.panel = 'stamps'; audio.sfxPaper(); narrate('The stamp press: match each parcel to its town stamp. Something rattles in the drawer…'); }
  } else if (id === 'routeMap') {
    openExamine('routeMap');
  } else if (id === 'coat') {
    if (!state.searchedCoat) {
      state.searchedCoat = true;
      giveItem(state.inventory, 'brassKey'); giveItem(state.inventory, 'ticket');
      award('firstSearch'); audio.sfxPickup();
      narrate('Coat pockets: a brass key and your punched ticket stub. Examine the ticket (E).');
    } else narrate('Empty pockets now — lint, and a smell of coal smoke and peppermints.');
  } else if (id === 'bunk') {
    if (!state.searchedBunk) {
      state.searchedBunk = true;
      giveItem(state.inventory, 'photo'); giveItem(state.inventory, 'matchbox');
      award('photoFound'); audio.sfxPickup();
      narrate('Under the pillow: a tin photo and a matchbox. Someone left you a message.');
    } else narrate('Berth 7. The blanket still holds the shape of your nap.');
  } else if (id === 'sacks') {
    if (!state.searchedSacks) {
      state.searchedSacks = true;
      giveItem(state.inventory, 'sortCard'); audio.sfxPickup();
      narrate('Between the mail sacks: a sorting card for the pigeonholes.');
    } else narrate('Letters to Ashby, Brixham, Corin, Dunsmore — all waiting for dawn.');
  } else if (id === 'timetable') {
    openExamine('timetable');
  } else if (id === 'window') {
    if (hasItem(state.inventory, 'signalLamp') && !state.signalReplied) {
      state.panel = 'signal'; audio.sfxClick();
      narrate('You raise the signal lamp to the window. The trackside signal waits for A: dot · dash.');
    } else {
      audio.sfxWhistle();
      narrate(state.signalReplied
        ? 'The trackside signal glows green behind you: acknowledged. Dawn is thinning the dark.'
        : 'Moonlit hills, telegraph poles, and station signs flashing by: ASHBY 18 · BRIXHAM 42 · CORIN 07…');
    }
  } else if (id === 'pigeonholes') {
    if (state.sorted) openExamine('dialHint');
    else if (!hasItem(state.inventory, 'sortCard')) narrate('Rows of town envelopes. A sorting card would tell you the order — search the mail sacks.');
    else { state.panel = 'sort'; audio.sfxPaper(); }
  } else if (id === 'safe') {
    if (state.safeOpen) narrate('The safe stands open and empty. You took everything useful.');
    else if (!state.safeUnlocked) {
      if (hasItem(state.inventory, 'brassKey')) {
        state.safeUnlocked = true; audio.sfxUnlock();
        narrate('The brass key turns. Now the rotary dial: three town counts.');
        state.panel = 'dial';
      } else narrate('A mail safe with a rotary dial — and a keyhole. You need a key first.');
    } else state.panel = 'dial';
  } else if (id === 'keypad') {
    if (state.keypadOpen) narrate('Lock 1 is open — the keypad glows green.');
    else { state.panel = 'keypad'; audio.sfxClick(); }
  } else if (id === 'padlock') {
    if (state.padlockOpen) narrate('Lock 2 hangs open, well oiled.');
    else if (!state.padlockOiled) {
      if (hasItem(state.inventory, 'oilCan')) {
        state.padlockOiled = true; audio.sfxPadlock();
        narrate('Oil seeps into the rusty padlock. Now turn the brass key in it.');
      } else narrate('Lock 2: a padlock rusted solid. It needs oil — the stamp-press drawer rattles with something oily.');
    } else if (hasItem(state.inventory, 'brassKey')) {
      state.padlockOpen = true; award('padlockDone'); audio.sfxPadlock(); audio.sfxUnlock();
      narrate(`The brass key turns sweetly. Lock 2 open — ${locksCleared(state)} of 3 locks cleared!`);
    } else narrate('Oiled and ready — but you need the brass key.');
  } else if (id === 'telegraph') {
    if (state.telegraphWired) narrate('The relay hums, wired and ready. The chain release is live.');
    else if (!hasItem(state.inventory, 'teleSlip')) narrate('A telegraph key, dead. A slip in the safe might say how to wake the relay.');
    else { state.panel = 'telegraph'; audio.sfxClick(); }
  } else if (id === 'vent') {
    if (!state.ventOpen) {
      if (hasItem(state.inventory, 'screwdriver')) {
        state.ventOpen = true; audio.sfxScrew();
        narrate(state.telegraphWired && state.signalReplied
          ? 'Four screws out. Inside: the chain release lever. Click the vent again to pull it!'
          : 'Vent open — a chain release lever inside, but the relay is dead. Wire K and flash the signal reply first.');
      } else narrate('A vent grille, screwed shut. Behind it, something chain-shaped. You need a screwdriver.');
    } else if (state.chainDropped) narrate('The release lever hangs spent. The chain is down.');
    else if (!state.telegraphWired) narrate('You haul the lever — nothing. The relay is dead until the telegraph wakes it (K).');
    else if (!state.signalReplied) narrate('The lever budges, then locks: the trackside signal has not acknowledged. Flash A (dot·dash) at the window with the signal lamp.');
    else {
      state.chainDropped = true; award('chainDone'); audio.sfxChain(); audio.sfxUnlock();
      narrate(`CLANK! The chain crashes to the floor. Lock 3 down — ${locksCleared(state)} of 3!`);
    }
  } else if (id === 'chain') {
    narrate(state.chainDropped ? 'The chain lies in a heap by the door.'
      : 'Lock 3: a heavy chain. Its release must hide somewhere — that vent, perhaps.');
  } else if (id === 'door') {
    if (canEscape(state)) escapeRoom();
    else {
      const left = [!state.keypadOpen && 'keypad', !state.padlockOpen && 'padlock', !state.chainDropped && 'chain'].filter(Boolean);
      audio.sfxDenied();
      narrate(`Locked fast. Still holding you: ${left.join(' · ')}.`);
    }
  } else if (id === 'stove') {
    narrate('The stove ticks with heat. A kettle, nearly singing. Not an exit, sadly.');
  } else if (id === 'washstand') {
    narrate('Cold water, a chipped pitcher, and your own determined face in the mirror.');
  } else if (id === 'lamp') {
    narrate('The hanging lamp sways with the carriage, gilding every clue in the room.');
  }
}
function escapeRoom() {
  state.doorOpen = true; state.screen = 'ending'; state.panel = null;
  if (state.hintsUsed === 0) award('noHints');
  if (state.seconds < 300) award('swift');
  audio.sfxWin();
  narrate('Dawn, corridor air, freedom — you escaped the Night Mail compartment!');
}

// ---- Panel actions ------------------------------------------------------------
function pressKeypadKey(label) {
  state.moves++;
  if (state.keypadOpen) return;
  if (label === 'C') { state.keypadEntry = ''; audio.sfxClick(); return; }
  if (label === '⏎') { tryKeypad(); return; }
  if (state.keypadEntry.length >= 4) return;
  state.keypadEntry += label;
  audio.sfxKeypadBeep(Number(label));
  if (state.keypadEntry.length === 4) tryKeypad();
}
function tryKeypad() {
  const result = checkKeypad(state.keypadEntry);
  if (result === 'open') {
    state.keypadOpen = true; award('keypadDone'); audio.sfxUnlock();
    narrate(`21:47 — departure time! Lock 1 open. ${locksCleared(state)} of 3 locks cleared. A knock at the porthole…`);
    state.conductorVisible = true; state.inspectionPending = true;
    state.conductorBubble = '“Tickets, please! …Locked in again, M.?” (click the porthole)';
    audio.sfxKnock();
    clearTimeout(conductorTimer);
    conductorTimer = setTimeout(() => { state.conductorVisible = false; state.conductorBubble = ''; state.inspectionPending = false; }, 45000);
  } else if (result === 'denied') {
    audio.sfxDenied(); state.keypadEntry = '';
    narrate('Denied. The ticket said “door code = when we left” — check the timetable.');
  }
}
function adjustDial(wheel, delta) {
  state.moves++;
  state.dialValues[wheel] = (((state.dialValues[wheel] + delta) % 100) + 100) % 100;
  state.dialAngle += delta * 0.06;
  audio.sfxDialTick();
}
function tryDial() {
  state.moves++;
  if (checkDial(state.dialValues)) {
    state.safeOpen = true; award('safeOpen'); audio.sfxUnlock();
    giveItem(state.inventory, 'screwdriver'); giveItem(state.inventory, 'teleSlip'); giveItem(state.inventory, 'signalLamp');
    state.panel = null;
    narrate('18 · 42 · 07 — the safe swings open: screwdriver, telegraph slip, and a brass signal lamp!');
  } else {
    audio.sfxDenied();
    narrate('The dial clicks, unmoved. Town counts: Ashby, Brixham, Corin — sort the pigeonholes.');
  }
}
function clickSortEnvelope(town) {
  if (state.sorted) return;
  state.moves++;
  const result = sortClick(state.sortPicked, town);
  if (result === 'reset') {
    state.sortPicked = []; audio.sfxDenied();
    narrate(`Wrong slot — the card says A → D. Start again with ASHBY.`);
  } else {
    state.sortPicked.push(town); audio.sfxSort();
    if (result === 'solved') {
      state.sorted = true; award('sorted'); audio.sfxUnlock();
      narrate('Sorted A→D! The last slot gives up a card: safe dial 18 · 42 · 07.');
    } else narrate(`${town} filed. Next town in route order…`);
  }
}
function sendTelegraphSignal(signal) {
  if (state.telegraphWired) return;
  state.moves++;
  audio.sfxTelegraph(signal === 'dash');
  const result = telegraphTap(state.teleSent, signal);
  if (result === 'reset') {
    state.teleSent = []; audio.sfxDenied();
    narrate('The relay buzzes and resets. K is DASH · DOT · DASH.');
  } else {
    state.teleSent.push(signal);
    if (result === 'solved') {
      state.telegraphWired = true; award('wired'); audio.sfxUnlock();
      narrate('Dash·dot·dash — K! The chain relay clicks awake. Now the vent release will work.');
    } else narrate(`Sent ${signal}. ${3 - state.teleSent.length} signal(s) to go for K.`);
  }
}
function strikeStamp(town) {
  if (state.stampsDone) return;
  state.moves++;
  const result = stampStrike(state.stampIndex, town);
  if (result === 'wrong') {
    audio.sfxDenied();
    narrate(`THUNK — wrong stamp! This parcel is for ${PARCELS[state.stampIndex].town}. The press shakes its head.`);
  } else {
    state.stampIndex++; audio.sfxStamp();
    if (result === 'solved') {
      state.stampsDone = true; award('stamped'); audio.sfxUnlock();
      giveItem(state.inventory, 'oilCan');
      narrate('Stamped & sealed, all three! The press drawer pops open: an oil can, just what Lock 2 needs.');
    } else narrate(`${town} stamped with a satisfying THUNK. ${3 - state.stampIndex} parcel(s) to go.`);
  }
}
function sendSignal(signal) {
  if (state.signalReplied) return;
  state.moves++;
  audio.sfxSignal(signal === 'dash');
  const result = signalTap(state.signalSent, signal);
  if (result === 'reset') {
    state.signalSent = []; audio.sfxDenied();
    narrate('The trackside signal flickers, confused. A is DOT · DASH.');
  } else {
    state.signalSent.push(signal);
    if (result === 'solved') {
      state.signalReplied = true; award('signalDone'); audio.sfxUnlock();
      narrate('Dot·dash — A acknowledged! Far down the line the trackside signal turns green. The chain relay is free.');
    } else narrate(`Flashed ${signal}. One more for A…`);
  }
}
function useHint() {
  if (state.screen !== 'play') return;
  const index = Math.min(state.hintsUsed, HINTS.length - 1);
  if (state.hintsUsed < HINTS.length) state.hintsUsed++;
  audio.sfxPaper();
  narrate(HINTS[index]);
}
function pressButton(id) {
  audio.initAudio();
  if (id === 'begin') {
    state.screen = 'play'; state.startedAt = performance.now();
    narrate('Locked in! Search the coat, bunk and mail sacks — three locks, three parcels, one cat.');
    audio.sfxWhistle(); return;
  }
  if (id === 'again') { const muted = state.muted; state = freshState(); state.muted = muted; return; }
  if (id === 'hud-hint') { useHint(); return; }
  if (id === 'hud-journal') { state.panel = state.panel === 'journal' ? null : 'journal'; audio.sfxPaper(); return; }
  if (id === 'hud-sound') { state.muted = audio.toggleMute(); return; }
  if (id === 'close-panel') { state.panel = null; audio.sfxClick(); return; }
  if (id.startsWith('key-')) { pressKeypadKey(id.slice(4)); return; }
  if (id === 'dial-open') { tryDial(); return; }
  if (id.startsWith('dial-')) {
    const [, wheel, kind] = id.split('-');
    adjustDial(Number(wheel), { minus10: -10, minus1: -1, plus1: 1, plus10: 10 }[kind]);
    return;
  }
  if (id.startsWith('sort-')) { clickSortEnvelope(id.slice(5)); return; }
  if (id.startsWith('stamp-')) { strikeStamp(id.slice(6)); return; }
  // 'tele-key' and 'signal-key' are handled on press/release, not click.
}

// ---- Input --------------------------------------------------------------------
function toGame(event) {
  return { x: (event.clientX - view.ox) / view.scale, y: (event.clientY - view.oy) / view.scale };
}
canvas.addEventListener('mousemove', (event) => {
  const p = toGame(event);
  state.hoverSlot = state.inventory.items.findIndex((_, i) => pointInRect(p.x, p.y, slotRect(i)));
  const hs = (!state.panel && state.screen === 'play')
    ? HOTSPOTS.find((h) => pointInRect(p.x, p.y, h)) : null;
  state.hoverId = hs ? hs.id : null;
  canvas.style.cursor = hs || state.hoverSlot >= 0 ? 'pointer' : 'default';
});
canvas.addEventListener('mousedown', (event) => {
  const p = toGame(event);
  const tele = panelButtons(state).find((b) => b.id === 'tele-key');
  if (tele && pointInRect(p.x, p.y, tele)) { state.teleHeld = true; teleDownAt = performance.now(); audio.initAudio(); }
  const sig = panelButtons(state).find((b) => b.id === 'signal-key');
  if (sig && pointInRect(p.x, p.y, sig)) { state.signalHeld = true; signalDownAt = performance.now(); audio.initAudio(); }
});
canvas.addEventListener('mouseup', (event) => {
  const p = toGame(event);
  if (state.teleHeld) {
    state.teleHeld = false;
    const tele = panelButtons(state).find((b) => b.id === 'tele-key');
    if (tele && pointInRect(p.x, p.y, tele)) sendTelegraphSignal(performance.now() - teleDownAt >= 280 ? 'dash' : 'dot');
  }
  if (state.signalHeld) {
    state.signalHeld = false;
    const sig = panelButtons(state).find((b) => b.id === 'signal-key');
    if (sig && pointInRect(p.x, p.y, sig)) sendSignal(performance.now() - signalDownAt >= 280 ? 'dash' : 'dot');
  }
});
canvas.addEventListener('click', (event) => {
  const p = toGame(event);
  audio.initAudio();
  const button = panelButtons(state).find((b) => b.id !== 'tele-key' && b.id !== 'signal-key' && pointInRect(p.x, p.y, b));
  if (button) { pressButton(button.id); return; }
  if (state.panel || state.screen !== 'play') return;
  const slot = state.inventory.items.findIndex((_, i) => pointInRect(p.x, p.y, slotRect(i)));
  if (slot >= 0) {
    const id = state.inventory.items[slot];
    if (state.inventory.selected === id && event.detail >= 2) examineItem(id);
    else { state.inventory.selected = id; audio.sfxClick(); narrate(`${id === 'ticket' ? 'Ticket stub' : 'Selected'} — press E or double-click to examine.`); }
    return;
  }
  const hs = HOTSPOTS.find((h) => pointInRect(p.x, p.y, h));
  if (hs) activateHotspot(hs.id);
});
window.addEventListener('keydown', (event) => {
  const key = event.key;
  if (key === 'Tab') {
    event.preventDefault();
    const ids = HOTSPOTS.map((h) => h.id);
    const next = state.focusId ? (ids.indexOf(state.focusId) + (event.shiftKey ? -1 : 1) + ids.length) % ids.length : 0;
    state.focusId = ids[next];
    narrate('Focused: ' + HOTSPOTS[next].label + ' — Enter to use.');
    return;
  }
  if (key === 'Enter' && state.focusId && !state.panel && state.screen === 'play') { activateHotspot(state.focusId); return; }
  if (key === 'Escape') { state.panel = null; return; }
  if (state.panel === 'keypad' && /^[0-9]$/.test(key)) { pressKeypadKey(key); return; }
  if (state.panel === 'keypad' && key === 'Backspace') { state.keypadEntry = state.keypadEntry.slice(0, -1); return; }
  if (state.panel === 'telegraph' && key === ' ' && !event.repeat) {
    event.preventDefault(); state.teleHeld = true; spaceDownAt = performance.now(); return;
  }
  if (state.panel === 'signal' && key === ' ' && !event.repeat) {
    event.preventDefault(); state.signalHeld = true; spaceDownAt = performance.now(); return;
  }
  if (/^[1-9]$/.test(key)) {
    const id = state.inventory.items[Number(key) - 1];
    if (id) { state.inventory.selected = id; narrate('Selected — press E to examine.'); }
    return;
  }
  const lower = key.toLowerCase();
  if (lower === 'e') examineItem(state.inventory.selected);
  else if (lower === 'h') useHint();
  else if (lower === 'j') state.panel = state.panel === 'journal' ? null : 'journal';
  else if (lower === 'm') state.muted = audio.toggleMute();
});
window.addEventListener('keyup', (event) => {
  if (event.key === ' ' && state.panel === 'telegraph' && state.teleHeld) {
    state.teleHeld = false;
    sendTelegraphSignal(performance.now() - spaceDownAt >= 280 ? 'dash' : 'dot');
  }
  if (event.key === ' ' && state.panel === 'signal' && state.signalHeld) {
    state.signalHeld = false;
    sendSignal(performance.now() - spaceDownAt >= 280 ? 'dash' : 'dot');
  }
});

// ---- Screenshot staging (real renders of staged states) -----------------------
function stageShot(name) {
  state.screen = 'play'; state.frozenTime = 27.8; state.seconds = 187; state.moves = 14;
  state.searchedCoat = state.searchedBunk = state.searchedSacks = true;
  for (const id of ['brassKey', 'ticket', 'photo', 'sortCard', 'matchbox']) giveItem(state.inventory, id);
  state.inventory.selected = 'ticket';
  state.keepsakes = ['pawCharm', 'starBadge'];
  state.achievements = ['firstSearch', 'photoFound', 'catFriend'];
  if (name === 'cover') {
    state.keypadOpen = true; state.stampsDone = true; state.stampIndex = 3;
    giveItem(state.inventory, 'oilCan'); state.inventory.selected = 'oilCan';
    state.conductorVisible = true;
    state.conductorBubble = '“Star-punched. Stamp those parcels, M. — drawer holds the oil.”';
    state.achievements.push('keypadDone', 'stamped', 'ticketsPlease');
    narrate('Lock 1 open, parcels stamped, oil in hand — now the safe dial: the towns keep count.');
  } else if (name === 'keypad') {
    state.seconds = 214; state.moves = 17; state.panel = 'keypad'; state.keypadEntry = '21';
    narrate('Departure time… the ticket and timetable agree. Four digits.');
  } else if (name === 'stamps') {
    state.seconds = 246; state.moves = 19; state.keypadOpen = true; state.stampIndex = 2;
    state.conductorVisible = true;
    state.achievements.push('keypadDone');
    state.panel = 'stamps';
    narrate('Two parcels stamped — Ashby, Brixham. One to go: Corin. THUNK!');
  } else if (name === 'ending') {
    state.seconds = 241; state.moves = 41; state.hintsUsed = 0;
    state.sorted = state.safeUnlocked = state.safeOpen = true;
    state.stampsDone = true; state.stampIndex = 3; state.signalReplied = true;
    state.keypadOpen = state.padlockOiled = state.padlockOpen = true;
    state.telegraphWired = state.ventOpen = state.chainDropped = state.doorOpen = true;
    state.keepsakes = ['pawCharm', 'starBadge', 'toyTrain', 'rareStamp', 'whistle'];
    for (const id of ['oilCan', 'screwdriver', 'teleSlip', 'signalLamp']) giveItem(state.inventory, id);
    state.achievements = ['firstSearch', 'photoFound', 'catFriend', 'keypadDone', 'stamped', 'ticketsPlease', 'sorted', 'safeOpen', 'padlockDone', 'wired', 'signalDone', 'chainDone', 'lostFound', 'noHints', 'swift'];
    state.screen = 'ending';
    narrate('Dawn, corridor air, freedom — you escaped the Night Mail compartment!');
  }
}
const shotName = new URLSearchParams(location.search).get('shot');
if (shotName) stageShot(shotName);

// ---- Loop -----------------------------------------------------------------------
let lastNow = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastNow) / 1000); lastNow = now;
  if (state.screen === 'play' && !state.frozenTime) state.seconds += dt;
  if (state.achievementToast && now / 1000 > state.toastUntil) state.achievementToast = '';
  const t = state.frozenTime ?? now / 1000;
  ctx.fillStyle = '#141021'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.save(); ctx.translate(view.ox, view.oy); ctx.scale(view.scale, view.scale);
  drawScene(ctx, state, t);
  ctx.restore();
  if (shotName) window.__shotReady = true;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Playtest / judge introspection.
window.__game = {
  get screen() { return state.screen; },
  get panel() { return state.panel; },
  hotspots: HOTSPOTS,
  buttons: () => panelButtons(state),
  state: () => ({
    screen: state.screen, panel: state.panel, seconds: Math.floor(state.seconds),
    moves: state.moves, hintsUsed: state.hintsUsed,
    inventory: [...state.inventory.items], selected: state.inventory.selected,
    searchedCoat: state.searchedCoat, sorted: state.sorted, safeOpen: state.safeOpen,
    keypadOpen: state.keypadOpen, padlockOiled: state.padlockOiled, padlockOpen: state.padlockOpen,
    telegraphWired: state.telegraphWired, ventOpen: state.ventOpen,
    stampsDone: state.stampsDone, stampIndex: state.stampIndex,
    signalReplied: state.signalReplied, keepsakes: [...state.keepsakes],
    conductorVisible: state.conductorVisible, inspectionPending: state.inspectionPending,
    chainDropped: state.chainDropped, doorOpen: state.doorOpen,
    locks: locksCleared(state), achievements: [...state.achievements],
    narration: state.narration,
  }),
};
