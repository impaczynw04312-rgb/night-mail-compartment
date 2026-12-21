// story.js — the compartment's cast of objects: items, clues in plain sight,
// objectives, hints, journal entries and achievements. All original fiction:
// the Night Mail to the border, conductor Ilya Vane, and one locked door.
export const ITEMS = {
  brassKey:   { name: 'Brass Key',      short: 'KEY',    colour: '#e8b64c' },
  ticket:     { name: 'Ticket Stub',    short: 'TICKET', colour: '#f2d492' },
  photo:      { name: 'Tin Photo',      short: 'PHOTO',  colour: '#c9d6e8' },
  sortCard:   { name: 'Sorting Card',   short: 'SORT',   colour: '#a8d8b9' },
  oilCan:     { name: 'Oil Can',        short: 'OIL',    colour: '#e08a4c' },
  screwdriver:{ name: 'Screwdriver',    short: 'DRIVER', colour: '#e86a6a' },
  teleSlip:   { name: 'Telegraph Slip', short: 'WIRE',   colour: '#d8c8f0' },
  matchbox:   { name: 'Matchbox',       short: 'MATCH',  colour: '#f0a860' },
  signalLamp:{ name: 'Signal Lamp',    short: 'LAMP',   colour: '#ffd970' },
};
// The three parcels waiting on the stamp press, in press order.
export const PARCELS = [
  { town: 'ASHBY',   label: 'Parcel for ASHBY',   note: '“Fragile — jam jars. Mind the corners.”' },
  { town: 'BRIXHAM', label: 'Parcel for BRIXHAM', note: '“One pair of boots, polished for a wedding.”' },
  { town: 'CORIN',   label: 'Parcel for CORIN',   note: '“Clock parts. Ticking, faintly, in a friendly way.”' },
];
export const STAMP_TOWNS = ['ASHBY', 'BRIXHAM', 'CORIN', 'DUNSMORE'];
// Lost-property keepsakes hidden around the compartment (optional, counted).
export const KEEPSAKES = [
  { id: 'pawCharm',  name: 'Paw Charm',       where: 'on the lower bunk, by Postmark the cat' },
  { id: 'starBadge', name: 'Star Badge',      where: 'pinned by the washstand mirror' },
  { id: 'toyTrain',  name: 'Toy Night Mail',  where: 'derailed gently on the scarlet rug' },
  { id: 'rareStamp', name: 'Inverted Stamp',  where: 'stuck to the RETURNS pigeonhole' },
  { id: 'whistle',   name: "Conductor's Whistle", where: 'dangling from the coat pocket' },
];
export const EXAMINE = {
  ticket: {
    title: 'Ticket Stub — punched with a star',
    lines: ['NIGHT MAIL · BERTH 7 · CAR 4', 'Departed VELMORA 21:47', 'One passenger. No return.', '',
      'The conductor punched a little star', 'through the corner. On the back,', 'pencil: “door code = when we left.”'],
  },
  timetable: {
    title: 'Wall Timetable — the Night Mail',
    lines: ['VELMORA ............ 21:47', 'ASHBY ............... 23:05', 'BRIXHAM ............. 00:18', 'CORIN ............... 01:42', 'DUNSMORE ............ 03:07', 'BORDER STOP ......... DAWN', '',
      'Small print: “Compartment keypads', 'reset to the departure time.”'],
  },
  photo: {
    title: 'Tin Photo — under the pillow',
    lines: ['A woman in a stationmaster’s cap', 'laughs beside a mail sack taller', 'than she is. On the back:', '',
      '“M. — mind the chain, oil the lock,', 'and wire me when you’re out. — I.V.”'],
  },
  sortCard: {
    title: 'Sorting Card — pigeonholes',
    lines: ['“Sort the town envelopes A → D', 'and the last slot gives up its secret.', 'ASHBY · BRIXHAM · CORIN · DUNSMORE”', '',
      'Someone has underlined A → D twice.'],
  },
  teleSlip: {
    title: 'Telegraph Slip — from the safe',
    lines: ['“CHAIN RELAY DEAD UNTIL WIRED.', 'KEY THE LETTER K TO WAKE IT:', '', 'K  =  DASH · DOT · DASH', '',
      'Short tap = dot. Hold = dash.”'],
  },
  dialHint: {
    title: 'Card from the last pigeonhole',
    lines: ['“SAFE DIAL — the towns keep count:', '', 'ASHBY 18 → BRIXHAM 42 → CORIN 07', '',
      'Turn, settle, turn. Mind the ticks.”'],
  },
  routeMap: {
    title: 'Route Map — pins and string',
    lines: ['VELMORA → ASHBY → BRIXHAM →', 'CORIN → DUNSMORE → BORDER', '',
      'Red string, brass pins, and a note:', '“Trackside signal answers A —', 'dot · dash — before it lets', 'the chain relay go. — I.V.”'],
  },
  poster: {
    title: 'Poster — “Write home by Night Mail!”',
    lines: ['A scarlet train races a gold moon', 'across a teal night. Beneath, in', 'cheerful capitals:', '',
      '“YOUR LETTER, THERE BY BREAKFAST.”', 'Someone has pencilled: “if only.”'],
  },
};
export const OBJECTIVES = [
  { id: 'search',   label: 'Search the compartment' },
  { id: 'keypad',   label: 'Lock 1 · Crack the door keypad' },
  { id: 'stamps',   label: 'Stamp the 3 parcels on the press' },
  { id: 'safe',     label: 'Open the mail safe (rotary dial)' },
  { id: 'padlock',  label: 'Lock 2 · Oil & unlock the padlock' },
  { id: 'telegraph',label: 'Wire the telegraph relay (letter K)' },
  { id: 'signal',   label: 'Flash the signal-lamp reply (A)' },
  { id: 'chain',    label: 'Lock 3 · Drop the door chain via the vent' },
  { id: 'escape',   label: 'Open the door before the border stop' },
];
export const HINTS = [
  'Hint 1 — Search everything that glints: the conductor’s coat, the bunk pillow and the mail sacks each hide something.',
  'Hint 2 — The ticket says the door code is “when we left”. The timetable on the wall gives Velmora’s departure time: four digits.',
  'Hint 3 — Stamp the three parcels with their town stamps: the press drawer holds the oil. Sort the pigeonholes A→D for the safe dial (18 · 42 · 07); the safe holds a screwdriver, telegraph slip and signal lamp. Oil the padlock, wire K (dash·dot·dash), flash A (dot·dash) at the window, then unscrew the vent.',
];
export const ACHIEVEMENTS = [
  { id: 'firstSearch', name: 'Pocketful of Clues', desc: 'Search the conductor’s coat' },
  { id: 'photoFound',  name: 'Mind the Chain',     desc: 'Find the tin photo' },
  { id: 'sorted',      name: 'Sorted by Town',     desc: 'Sort the pigeonholes A→D' },
  { id: 'safeOpen',    name: 'Safe Hands',         desc: 'Open the rotary-dial safe' },
  { id: 'keypadDone',  name: 'Departure Time',     desc: 'Crack the door keypad' },
  { id: 'padlockDone', name: 'Well Oiled',         desc: 'Oil and unlock the padlock' },
  { id: 'wired',       name: 'Dash Dot Dash',      desc: 'Wire the letter K' },
  { id: 'chainDone',   name: 'Chain Reaction',     desc: 'Drop the door chain' },
  { id: 'noHints',     name: 'Unaided',            desc: 'Escape without a hint' },
  { id: 'swift',       name: 'Before the Border',  desc: 'Escape in under five minutes' },
  { id: 'stamped',     name: 'Stamp of Approval',  desc: 'Stamp all three parcels' },
  { id: 'ticketsPlease', name: 'Tickets, Please',  desc: 'Show your ticket at inspection' },
  { id: 'signalDone',  name: 'Signal Answered',    desc: 'Flash the lamp reply A' },
  { id: 'catFriend',   name: "Postmark's Friend",  desc: 'Pet the compartment cat' },
  { id: 'lostFound',   name: 'Lost & Found',       desc: 'Find all 5 keepsakes' },
];
export const STATION_SIGNS = ['VELMORA 21:47', 'ASHBY 18', 'BRIXHAM 42', 'CORIN 07', 'DUNSMORE', 'BORDER → DAWN'];
export const SORT_TOWNS = ['ASHBY', 'BRIXHAM', 'CORIN', 'DUNSMORE'];
export const INTRO = [
  'You wake on the lower bunk of the Night Mail’s',
  'mail compartment. The train is rolling, the lamp',
  'is lit — and the door is locked three ways:',
  'a keypad, a padlock, and a heavy chain.',
  'Postmark the cat is watching. So is the conductor.',
  '',
  'The border stop comes at dawn. Get out first.',
];
