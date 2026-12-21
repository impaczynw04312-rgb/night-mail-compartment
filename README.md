[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/impaczynw04312-rgb/night-mail-compartment/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/impaczynw04312-rgb/night-mail-compartment/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

# The Night Mail Compartment — an escape room in one sleeper-train room

A complete, original escape-room game for the desktop browser. No install, no network — serve `game/` with any static server and open `index.html` (or `node serve.ts`, then http://localhost:8080).

**You wake locked in the mail compartment of the Night Mail.** The train is rolling through a moonlit night, the hanging lamp sways with the carriage, station signs flash past the window — and the compartment door is locked **three ways**: a **keypad**, a rusted **padlock**, and a heavy **chain**. The border stop comes at dawn. Search the room, read the clues hiding in plain sight, and get out first.

**One room, one frame, everything in it.** The whole compartment is painted on a single canvas and never scrolls: upper and lower **bunks** (Berth 7, striped blankets, suitcases, a ladder), the **window** with passing hills, telegraph poles and **station signs flashing by** (ASHBY 18 · BRIXHAM 42 · CORIN 07 — yes, those numbers matter), the legible **wall timetable** (VELMORA 21:47 … BORDER: DAWN), twelve **sorting pigeonholes** of town envelopes, the teal **mail safe with its great rotary dial**, the conductor's brass-buttoned **coat** on its hook, tagged **mail sacks**, a **telegraph desk**, a pot-bellied **stove** with a singing kettle, a **washstand**, and the scarlet door itself with porthole, keypad, padlock and chain all in view. Your **satchel inventory bar** is always visible along the bottom, the **objective card** and three lock pips are always on screen, and the HUD counts your time, moves and the minutes to the border.

## The puzzle chain

Every lock is opened by a clue you can see, examine and cross-check — nothing is guessed:

1. **Search** — the conductor's coat pockets hold a **brass key** and your star-punched **ticket stub** ("door code = when we left"); the bunk pillow hides a **tin photo** with a warning ("mind the chain, oil the lock, and wire me when you're out") and a matchbox; the mail sacks hide a **sorting card**.
2. **Lock 1 · Keypad** — the ticket plus the wall timetable give the departure time. Four digits, entered on the big keypad panel (or your keyboard).
3. **The pigeonhole sort** — file the town envelopes in route order **A → D** (ASHBY · BRIXHAM · CORIN · DUNSMORE) and the last slot gives up the safe card: the towns keep count.
4. **The rotary-dial safe** — the brass key unlocks it; set the three dial wheels to the town counts (the same numbers flashing past the window) and it swings open on an **oil can**, a **screwdriver** and a **telegraph slip**.
5. **Lock 2 · Padlock** — oil the rusted padlock, then turn the brass key.
6. **The telegraph relay** — the chain release is dead until wired. **Key the letter K** on the telegraph (dash · dot · dash): short tap for a dot, press-and-hold for a dash, mouse or space bar.
7. **Lock 3 · Chain** — unscrew the **vent grille** with the screwdriver and pull the release lever inside. The chain crashes to the floor.
8. **Escape** — open the door into the dawn corridor before the border stop, and be graded **S / A / B / C** on time, moves and hints, with a full stats card and medal tally.

## Systems

- **Examine cards** — ticket, timetable, tin photo, sorting card, dial card and telegraph slip each open a close-up card with the clue written out; the room stays visible behind every panel (keypad, dial, sort, telegraph, journal).
- **Journal & objective checklist** — seven objectives ticked off live, plus ten **medals** (Pocketful of Clues, Sorted by Town, Safe Hands, Dash Dot Dash, Unaided, Before the Border…).
- **Hints** — three escalating hints (H), each costing score; **timer** to the border, **move counter**, narration line for every discovery, hover name-plates on all sixteen hotspots.
- **Sound** — every noise is synthesised with WebAudio, no audio files: the sleeper's rail clatter (ka-tunk, ka-tunk), keypad beeps, dial ticks, padlock clunks, chain crash, telegraph clacks, a distant whistle and the dawn jingle. **M** mutes.
- **Keyboard play** — **1–8** select satchel items, **E** examine, **H** hint, **J** journal, **Tab + Enter** cycle and activate hotspots, digits on the keypad, space bar on the telegraph, **Esc** closes panels.

## Controls

- **Mouse** — click hotspots to search and use; click satchel items to select, double-click (or **E**) to examine; press-and-hold the telegraph key for a dash.
- **Keyboard** — 1–8 satchel · E examine · H hint · J journal · M mute · Tab/Shift-Tab + Enter hotspot focus · Esc close.

## Layout

- `game/` — the static game (plain ES modules, canvas 2D, zero dependencies, zero network requests):
  - `game/src/room.js` — the one-frame compartment: bunks, moonlit window and flashing station signs, timetable, pigeonholes, rotary-dial safe, coat, mail sacks, telegraph desk, stove, washstand, vent, keypad, and the door with its three locks
  - `game/src/render.js` — HUD, objective card, narration, and the close-up panels (keypad, dial, sort, telegraph, examine, journal, intro, dawn ending)
  - `game/src/main.js` — game state, searching and lock actions, input, timer, hints, achievements, screenshot staging
  - `game/src/puzzles.js` — the lock logic: departure-time keypad, town-count dial, A→D sort, telegraph K, escape grading
  - `game/src/story.js` — items, examine-card clue text, objectives, hints, medals, station signs
  - `game/src/inventory.js` — the always-visible satchel bar and hand-drawn item icons
  - `game/src/audio.js` — WebAudio synthesis: rail clatter, beeps, ticks, clacks, whistle, jingle
  - `game/src/util.js` — drawing and maths helpers
- `screenshots/` — four real renders of the game (the whole room with three locks, the keypad panel, the ticket examine card, the dawn ending)
- `main.ts` + `vendor/makefun-game.ts` — the make.fun hand-in program; `serve.ts` — local static server
