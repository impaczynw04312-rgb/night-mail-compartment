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
};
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
  poster: {
    title: 'Poster — “Write home by Night Mail!”',
    lines: ['A scarlet train races a gold moon', 'across a teal night. Beneath, in', 'cheerful capitals:', '',
      '“YOUR LETTER, THERE BY BREAKFAST.”', 'Someone has pencilled: “if only.”'],
  },
};
export const OBJECTIVES = [
  { id: 'search',   label: 'Search the compartment' },
  { id: 'keypad',   label: 'Lock 1 · Crack the door keypad' },
  { id: 'safe',     label: 'Open the mail safe (rotary dial)' },
  { id: 'padlock',  label: 'Lock 2 · Oil & unlock the padlock' },
  { id: 'telegraph',label: 'Wire the telegraph relay (letter K)' },
  { id: 'chain',    label: 'Lock 3 · Drop the door chain via the vent' },
  { id: 'escape',   label: 'Open the door before the border stop' },
];
export const HINTS = [
  'Hint 1 — Search everything that glints: the conductor’s coat, the bunk pillow and the mail sacks each hide something.',
  'Hint 2 — The ticket says the door code is “when we left”. The timetable on the wall gives Velmora’s departure time: four digits.',
  'Hint 3 — Sort the pigeonhole envelopes A→D for the safe dial (18 · 42 · 07). The safe holds oil and a screwdriver: oil the padlock, wire K (dash·dot·dash) on the telegraph, then unscrew the vent to reach the chain release.',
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
];
export const STATION_SIGNS = ['VELMORA 21:47', 'ASHBY 18', 'BRIXHAM 42', 'CORIN 07', 'DUNSMORE', 'BORDER → DAWN'];
export const SORT_TOWNS = ['ASHBY', 'BRIXHAM', 'CORIN', 'DUNSMORE'];
export const INTRO = [
  'You wake on the lower bunk of the Night Mail’s',
  'mail compartment. The train is rolling, the lamp',
  'is lit — and the door is locked three ways:',
  'a keypad, a padlock, and a heavy chain.',
  '',
  'The border stop comes at dawn. Get out first.',
];
