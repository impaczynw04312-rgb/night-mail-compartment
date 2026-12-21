[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/impaczynw04312-rgb/night-mail-compartment/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/impaczynw04312-rgb/night-mail-compartment/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

# The Night Mail Compartment — an escape room in one sleeper-train room

A complete, original escape-room game for the desktop browser. No install, no network — serve `game/` with any static server and open `index.html` (or `node serve.ts`, then http://localhost:8080).

**You are M., the mail clerk, locked in the mail compartment of the Night Mail** — lantern in hand, satchel on your hip, **Postmark the cat** enthroned on Berth 7, and **Conductor Ilya Vane** liable to appear at the door porthole for a ticket inspection. The train is rolling through a moonlit night that **thins toward dawn as you clear locks**, the hanging lamp sways with the carriage, station signs flash past the window — and the compartment door is locked **three ways**: a **keypad**, a rusted **padlock**, and a heavy **chain**. The border stop comes at dawn. Search the room, read the clues hiding in plain sight, and get out first.

**One room, one frame, everything in it.** The whole compartment is painted on a single canvas and never scrolls: upper and lower **bunks** (Berth 7, striped blankets, suitcases, a ladder), the **window** with passing hills, telegraph poles and **station signs flashing by** (ASHBY 18 · BRIXHAM 42 · CORIN 07 — yes, those numbers matter), the legible **wall timetable** (VELMORA 21:47 … BORDER: DAWN), twelve **sorting pigeonholes** of town envelopes, the teal **mail safe with its great rotary dial**, the conductor's brass-buttoned **coat** on its hook, tagged **mail sacks**, a **telegraph desk** with a **parcel stamp press**, a **route-map pin board** (red string, brass pins, VELMORA → BORDER), a pot-bellied **stove** with a singing kettle, a **washstand**, five glinting **lost-property keepsakes** to hunt, and the scarlet door itself with porthole, keypad, padlock and chain all in view. Your **nine-slot satchel inventory bar** is always visible along the bottom, the **objective card** (with parcel/keepsake/signal counters) and three lock pips are always on screen, and the HUD counts your time, moves, keepsakes and the minutes to the border.

## The puzzle chain

Every lock is opened by a clue you can see, examine and cross-check — nothing is guessed:

1. **Search** — the conductor's coat pockets hold a **brass key** and your star-punched **ticket stub** ("door code = when we left"); the bunk pillow hides a **tin photo** with a warning ("mind the chain, oil the lock, and wire me when you're out") and a matchbox; the mail sacks hide a **sorting card**.
2. **Lock 1 · Keypad** — the ticket plus the wall timetable give the departure time. Four digits, entered on the big keypad panel (or your keyboard). The beep brings **Conductor Vane to the porthole**: *“Tickets, please! …Locked in again, M.?”* Show your star-punched ticket for his hint — and a medal.
3. **The parcel stamp press** — three parcels wait on the desk (jam jars for Ashby, wedding boots for Brixham, ticking clock parts for Corin). Strike each with its **own town stamp** — wrong stamps are rejected with a buzz — and the press drawer pops open on the **oil can**.
4. **The pigeonhole sort** — file the town envelopes in route order **A → D** (ASHBY · BRIXHAM · CORIN · DUNSMORE) and the last slot gives up the safe card: the towns keep count.
5. **The rotary-dial safe** — the brass key unlocks it; set the three dial wheels to the town counts (the same numbers flashing past the window) and it swings open on a **screwdriver**, a **telegraph slip** and a brass **signal lamp**.
6. **Lock 2 · Padlock** — oil the rusted padlock, then turn the brass key.
7. **The telegraph relay** — the chain release is dead until wired. **Key the letter K** on the telegraph (dash · dot · dash): short tap for a dot, press-and-hold for a dash, mouse or space bar.
8. **The signal-lamp reply** — the route map warns the trackside signal must acknowledge first. Raise the signal lamp at the window and **flash A (dot · dash)**; far down the line, the signal turns green.
9. **Lock 3 · Chain** — unscrew the **vent grille** with the screwdriver and pull the release lever inside. The chain crashes to the floor.
10. **Escape** — open the door into the dawn corridor before the border stop, and be graded **S / A / B / C** on time, moves and hints, with a full stats card, medal tally and keepsake count.

## Systems

- **Characters** — M. the mail clerk stands in frame with lantern and satchel (blinking, swaying with the carriage); Postmark the cat can be petted for morale; Conductor Vane inspects your ticket through the porthole after Lock 1, speech bubble and all.
- **Lost-property keepsakes** — five optional collectibles glint around the room (paw charm, star badge, toy Night Mail, inverted stamp, conductor's whistle) with a live **🐾 n/5 counter** in the HUD, objective card, journal and ending card.
- **Dawn progression** — the window sky warms from moonlit navy to sunrise gold as locks clear and the border approaches; the room's lamplight breathes with the train's sway.
- **Examine cards** — ticket, timetable, tin photo, sorting card, dial card, telegraph slip and route map each open a close-up card with the clue written out; the room stays visible behind every panel (keypad, stamp press, dial, sort, telegraph, signal lamp, journal).
- **Journal & objective checklist** — nine objectives ticked off live, plus fifteen **medals** (Pocketful of Clues, Stamp of Approval, Tickets Please, Sorted by Town, Safe Hands, Dash Dot Dash, Signal Answered, Postmark's Friend, Lost & Found, Unaided, Before the Border…).
- **Hints** — three escalating hints (H), each costing score; **timer** to the border, **move counter**, narration line for every discovery, hover name-plates on all sixteen hotspots.
- **Sound** — every noise is synthesised with WebAudio, no audio files: the sleeper's rail clatter (ka-tunk, ka-tunk), keypad beeps, the stamp press's THUNK, dial ticks, padlock clunks, chain crash, telegraph clacks, signal-lamp chirps, a cat's meow, a knock at the porthole, a distant whistle and the dawn jingle. **M** mutes.
- **Keyboard play** — **1–9** select satchel items, **E** examine, **H** hint, **J** journal, **Tab + Enter** cycle and activate hotspots, digits on the keypad, space bar on the telegraph and signal lamp, **Esc** closes panels.

## Controls

- **Mouse** — click hotspots to search and use; click satchel items to select, double-click (or **E**) to examine; press-and-hold the telegraph key / signal lamp for a dash.
- **Keyboard** — 1–9 satchel · E examine · H hint · J journal · M mute · Tab/Shift-Tab + Enter hotspot focus · Esc close.

## Layout

- `game/` — the static game (plain ES modules, canvas 2D, zero dependencies, zero network requests):
  - `game/src/room.js` — the one-frame compartment: clerk M. and Postmark the cat, conductor in the porthole, bunks, dawn-thinning window and flashing station signs, timetable, route map, pigeonholes, rotary-dial safe, coat, mail sacks, stamp press, telegraph desk, stove, washstand, keepsakes, vent, keypad, and the door with its three locks
  - `game/src/render.js` — HUD, objective card, narration, conductor speech bubble, and the close-up panels (keypad, stamp press, dial, sort, telegraph, signal lamp, examine, journal, intro, dawn ending)
  - `game/src/main.js` — game state, searching and lock actions, input, timer, hints, achievements, screenshot staging
  - `game/src/puzzles.js` — the lock logic: departure-time keypad, parcel stamp matching, town-count dial, A→D sort, telegraph K, signal-lamp A, escape grading
  - `game/src/story.js` — items, parcels, keepsakes, examine-card clue text, objectives, hints, medals, station signs
  - `game/src/inventory.js` — the always-visible satchel bar and hand-drawn item icons
  - `game/src/audio.js` — WebAudio synthesis: rail clatter, beeps, ticks, clacks, whistle, jingle
  - `game/src/util.js` — drawing and maths helpers
- `screenshots/` — four real renders of the game (mid-escape cover with clerk, cat, conductor and three locks; the keypad panel; the parcel stamp press; the dawn ending)
- `main.ts` + `vendor/makefun-game.ts` — the make.fun hand-in program; `serve.ts` — local static server
