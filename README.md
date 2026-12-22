[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/impaczynw04312-rgb/night-mail-compartment/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/impaczynw04312-rgb/night-mail-compartment/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

# The Night Mail Compartment — an escape room in one sleeper-train room

A complete, original escape-room game for the desktop browser. No install, no network — serve `game/` with any static server and open `index.html` (or `node serve.ts`, then http://localhost:8080).

**You are M., the mail clerk, locked in the mail compartment of the Night Mail** — lantern in hand, satchel on your hip, **Postmark the cat** enthroned on Berth 7, and **Conductor Ilya Vane** liable to appear at the door porthole for a ticket inspection and corridor conversation. The train rolls through a moonlit night that **thins toward dawn as you clear locks**, villages and station platforms slide past the window, the hanging lamp sways with the carriage — and the compartment door is locked **three ways**: a **keypad**, a rusted **padlock**, and a heavy **chain**. Customs has sealed the oil drawer, a passenger letter hides in **cipher**, and the **points levers** must agree with it before the chain will drop. The border stop comes at dawn. Search the room, read the clues hiding in plain sight, and get out first.

**One room, one frame, everything in it.** The whole compartment is painted on a single canvas and never scrolls, and every puzzle station is labelled in the frame: upper and lower **bunks** (Berth 7, striped blankets, suitcases, a ladder), the **window** with passing hills, lit villages, a church spire, telegraph poles, a trackside signal and **station signs flashing by** (ASHBY 18 · BRIXHAM 42 · CORIN 07 — yes, those numbers matter), the legible **wall timetable** (VELMORA 21:47 … BORDER: DAWN), twelve **sorting pigeonholes** of town envelopes, the brass **cipher wheel**, the teal **mail safe with its great rotary dial**, the conductor's brass-buttoned **coat** on its hook, tagged **mail sacks**, the brass **customs parcel scale**, a **telegraph desk** with a **parcel stamp press**, a **route-map pin board** (red string, brass pins, VELMORA → BORDER), the four-lever **points frame** beside the door, a pot-bellied **stove** with a singing kettle, a **washstand**, five glinting **lost-property keepsakes** to hunt, and the scarlet door itself with porthole, keypad, padlock and chain all in view. Your **eleven-slot satchel inventory bar** is always visible along the bottom, the **objective card** (with live stamped/weighed/cipher/customs/points/signal/keepsake counters) and three lock pips are always on screen, and the HUD counts your time, moves, keepsakes, difficulty shift and the minutes to the border.

## The puzzle chain

Every lock is opened by a clue you can see, examine and cross-check — nothing is guessed:

1. **Search** — the conductor's coat pockets hold a **brass key** and your star-punched **ticket stub** ("door code = when we left"); the bunk pillow hides a **tin photo** with a warning ("mind the chain, oil the lock, and wire me when you're out") and a matchbox; the mail sacks hide a **sorting card** and a **passenger letter sealed in cipher**.
2. **Lock 1 · Keypad** — the ticket plus the wall timetable give the departure time. Four digits, entered on the big keypad panel (or your keyboard). The beep brings **Conductor Vane to the porthole**: *"Tickets, please! …Locked in again, M.?"* Show your star-punched ticket, then **ask him three questions** (the chain, the oil drawer, the border) in branching dialogue — each answer is a real clue.
3. **The cipher wheel** — the letter says *"shift the wheel by my berth"*. Turn the great brass Caesar wheel (buttons or ←/→ keys) and watch the ciphertext resolve live; at shift **7** it reads plain: **POINTS CORIN → ASHBY → DUNSMORE → BRIXHAM — DECLARE TRUE WEIGHT**. Wrong settings read as gibberish and are refused.
4. **The parcel stamp press** — three parcels wait on the desk (jam jars for Ashby, wedding boots for Brixham, ticking clock parts for Corin). Strike each with its **own town stamp** — wrong stamps are rejected with a buzz — and customs hands you a **declaration form**: the press drawer is sealed until the parcels are weighed true.
5. **Customs weighing & declaration** — put each stamped parcel on the **brass balance scale** (needle swings, readout dings: **2.4 kg · 1.8 kg · 3.1 kg**), add the readings, and set the declaration steppers to the **true total, 7.3 kg**. Declare early or declare false and customs refuses; declare true and the seal breaks — the drawer pops open on the **oil can**.
6. **The pigeonhole sort** — file the town envelopes in route order **A → D** (ASHBY · BRIXHAM · CORIN · DUNSMORE) and the last slot gives up the safe card: the towns keep count.
7. **The rotary-dial safe** — the brass key unlocks it; set the three dial wheels to the town counts (the same numbers flashing past the window) and it swings open on a **screwdriver**, a **telegraph slip** and a brass **signal lamp**.
8. **Lock 2 · Padlock** — oil the rusted padlock, then turn the brass key.
9. **The telegraph relay** — the chain release is dead until wired. **Key the letter K** on the telegraph (dash · dot · dash): short tap for a dot, press-and-hold for a dash, mouse or space bar.
10. **The signal-lamp reply** — the route map warns the trackside signal must acknowledge first. Raise the signal lamp at the window and **flash A (dot · dash)**; far down the line, the signal turns green (you can watch it pass the window).
11. **The points levers** — haul the four town levers on the signal frame in the **cipher letter's order** (CORIN → ASHBY → DUNSMORE → BRIXHAM). One wrong pull and all four spring back with a clang.
12. **Lock 3 · Chain** — unscrew the **vent grille** with the screwdriver and pull the release lever inside. It refuses until the relay is wired, the signal answered **and** the points set. Then the chain crashes to the floor.
13. **Escape** — open the door into the dawn corridor before the border stop, and be graded **S / A / B / C** on time, moves, hints and difficulty, with a full stats card (cipher/customs/points included), medal tally and keepsake count.

## Systems

- **Difficulty modes** — choose your shift on the intro card: **Conductor** (20 min to the border, hints free), **Mail Clerk** (15 min, hints cost score) or **Night Owl** (10 min, hints dear, +200 score bonus and its own medal). The HUD and journal always show your shift.
- **Autosave & continue** — progress autosaves to this browser every few seconds; reload and the intro offers **▶ Continue Saved Escape** with locks, parcels, cipher and satchel intact. Escaping clears the save.
- **Characters & dialogue** — M. the mail clerk stands in frame with lantern and satchel (blinking, swaying with the carriage); Postmark the cat can be petted for morale; Conductor Vane inspects your ticket through the porthole after Lock 1, stays for **branching dialogue** (three topics, each a clue), and comments in a speech bubble as you work.
- **Cipher wheel** — a working Caesar wheel with live decode preview: rotate the inner ring and the sealed letter re-reads itself at every setting until it turns plain at your berth number.
- **Customs scale** — balance-beam weighing with per-parcel readouts, a declaration form with kilogram/tenth steppers, and refusal states for unweighed or false declarations.
- **Points-lever frame** — four spring-loaded town levers with reset-on-error, gated by the decoded letter and gating the chain in turn.
- **Lost-property keepsakes** — five optional collectibles glint around the room (paw charm, star badge, toy Night Mail, inverted stamp, conductor's whistle) with a live counter in the HUD, objective card, journal and ending card.
- **Dawn progression** — the window sky warms from moonlit navy to sunrise gold as locks clear and the border approaches; villages, platforms and the trackside signal slide past; the room's lamplight breathes with the train's sway.
- **Examine cards** — ticket, timetable, tin photo, sorting card, cipher letter, customs form, dial card, telegraph slip and route map each open a close-up card with the clue written out; the room stays visible behind every panel (keypad, cipher wheel, stamp press, customs scale, points levers, dialogue, dial, sort, telegraph, signal lamp, journal).
- **Journal & objective checklist** — twelve objectives ticked off live, plus twenty **medals** (Pocketful of Clues, Cipher Clerk, Stamp of Approval, True Weight, Tickets Please, Corridor Gossip, Sorted by Town, Safe Hands, Dash Dot Dash, Signal Answered, Points Set, Postmark's Friend, Lost & Found, Unaided, Night Owl, Before the Border…).
- **Hints** — five escalating hints (H), each costing score by difficulty; **timer** to the border, **move counter**, narration line for every discovery, hover name-plates on all twenty-eight hotspots.
- **Sound** — every noise is synthesised with WebAudio, no audio files: the sleeper's rail clatter (ka-tunk, ka-tunk), keypad beeps, cipher-wheel ticks, the stamp press's THUNK, the scale's ding, the customs seal, dial ticks, padlock clunks, lever clangs, chain crash, telegraph clacks, signal-lamp chirps, a cat's meow, a knock at the porthole, a distant whistle and the dawn jingle. **M** mutes.
- **Keyboard play** — **1–9** select satchel items, **E** examine, **H** hint, **J** journal, **Tab + Enter** cycle and activate hotspots, digits on the keypad, **←/→ + Enter** on the cipher wheel, space bar on the telegraph and signal lamp, **Esc** closes panels.

## Controls

- **Mouse** — click hotspots to search and use; click satchel items to select, double-click (or **E**) to examine; press-and-hold the telegraph key / signal lamp for a dash.
- **Keyboard** — 1–9 satchel · E examine · H hint · J journal · M mute · Tab/Shift-Tab + Enter hotspot focus · ←/→ cipher wheel · Esc close.

## Layout

- `game/` — the static game (plain ES modules, canvas 2D, zero dependencies, zero network requests):
  - `game/src/room.js` — the one-frame compartment: clerk M. and Postmark the cat, conductor in the porthole, bunks, dawn-thinning window with villages/platforms/signal, timetable, route map, pigeonholes, cipher wheel, customs scale, points-lever frame, rotary-dial safe, coat, mail sacks, stamp press, telegraph desk, stove, washstand, keepsakes, vent, keypad, and the door with its three locks
  - `game/src/render.js` — HUD, objective card, narration, conductor speech bubble, and the close-up panels (intro with difficulty select, keypad, cipher wheel, stamp press, customs scale, points levers, dialogue, dial, sort, telegraph, signal lamp, examine, journal, dawn ending)
  - `game/src/main.js` — game state, searching, cipher/customs/points/dialogue actions, autosave/continue, input, timer, hints, achievements, screenshot staging
  - `game/src/puzzles.js` — the lock logic: departure-time keypad, Caesar cipher wheel, customs declaration, town-count dial, A→D sort, telegraph K, signal-lamp A, points-lever sequence, escape grading
  - `game/src/story.js` — items, parcels and weights, cipher letter, points order, dialogue topics, difficulty modes, keepsakes, examine-card clue text, objectives, hints, medals, station signs
  - `game/src/inventory.js` — the always-visible eleven-slot satchel bar and hand-drawn item icons
  - `game/src/audio.js` — WebAudio synthesis: rail clatter, beeps, ticks, scale ding, seal, lever clang, clacks, whistle, jingle
  - `game/src/util.js` — drawing and maths helpers
- `screenshots/` — four real renders of the game (mid-escape cover with clerk, cat, conductor, cipher/customs/points stations and a full satchel; the cipher wheel decoding the letter; the customs scale and declaration; the dawn ending)
- `main.ts` + `vendor/makefun-game.ts` — the make.fun hand-in program; `serve.ts` — local static server
