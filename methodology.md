# Methodology — Meridian Vault, round 3

## Brief fit

The competition asks for **one room in a single frame, two or three locks, a
clue hidden in plain sight, a keypad or dial, and an inventory**. Meridian
Vault delivers all five literally and labels them on screen (LOCK 1/2/3
tags and header pips, an objective banner that always names the current
lock or the eclipse finale, a 10-slot labelled inventory) so a
screenshot-only judge can read the structure at a glance. The mural banner
"MIDNIGHT MERIDIAN · 12:00" is the plain-sight clue: it solves the clock
chain before the player even knows there is one.

## Puzzle chain

| Step | Hotspot | Gate | Reward |
| --- | --- | --- | --- |
| 1 | Rug corner | search | Brass Key |
| 2 | Desk drawer (LOCK 1) | key selected | Star Lens + Journal Page |
| 3 | Desk top | search | Matchbox |
| 4 | Candles | matchbox selected | lit candles + hidden-ink clue |
| 5 | Bookshelf | search | Gilt Bookmark (MOON·STAR·COMET) |
| 6 | Star-chart mural | lens selected | code 4·7·2·9 |
| 7 | Keypad safe (LOCK 2) | enter 4729 | Crank Gear (rusted) |
| 8 | Pendulum clock | set hands to 12:00 | Silver Winding Key |
| 9 | Armchair cushion | search | Star Token |
| 10 | Orrery | token selected | Eclipse Chart (CRESCENT·FULL·HALF) |
| 11 | Globe | spin | Oil Can (hollow globe) |
| 12 | Dial door (LOCK 3) | fit gear, oil it, MOON·STAR·COMET, turn crank | eclipse rings revealed |
| 13 | Eclipse finale | wind with silver key, hold chart, align CRESCENT·FULL·HALF | dawn victory |

22 hotspots total (the 13 chain steps plus telescope, moon-phase frame,
astrolabe, portrait, fireplace, coat stand, window, lamp, star papers and
floor grate as clue/flavour props), 10 items, 3 locks + finale, 18 journal
clues on a full escape, 3 modes, 3 graded endings. The hint ladder has
4 stages (three locks + finale) × 3 escalating steps at +30s; Purist mode
refuses hints entirely.

## What changed vs round 2, and why

Round 2 ranked #153/10,785 (round 1: #666/8,571). Neighbours just above
claimed more depth — more rooms/locks/modes/endings, more hotspots/items,
extra mechanism chains. Round 3 is a measured deepening of the same vault,
not a theme overhaul:

- **Eclipse finale inside Lock 3**: turning the crank no longer wins; it
  reveals three moon rings that must be wound with a silver key and aligned
  to the eclipse chart. The final lock rewards understanding, not force —
  alignment is refused without the chart in hand, and a wrong test shakes
  the panel and resets one ring.
- **Clock chain**: the pendulum clock (flavour in round 2) is now a real
  sub-puzzle — set the hands to the 12:00 the journal, mural banner and
  telescope all name, and a compartment yields the silver winding key.
- **Orrery chain**: star token (armchair) → orrery → eclipse chart, so the
  finale's answer is earned through exploration, not shown for free.
- **Modes and endings**: Story / Timed (10:00 countdown) / Purist (no
  hints) on a start overlay with a HUD mode badge; three graded endings
  (Eclipse Master / Vault Escaped / Scraped Out) from mode + hints + time,
  shown with stars and a stats row.
- **Depth counts, honestly implemented**: 22 hotspots (was 14), 10 items
  (was 7), 18 journal clues; `tools/selftest.mjs` asserts every claimed
  number against the code (51 checks).
- **Screenshot staging**: cover is late game in one frame (locks 1–2 open,
  eclipse rings revealed and wound, full 10-item bar, mural code and chart
  both readable, Timed badge, objective naming the finale); then keypad
  close-up with mural inset, eclipse panel with chart inset, and the graded
  victory. States are built by playing the real chain in `shot-staging.js`.

## Architecture

Single-job files so the source outline reads like a table of contents:

- `game/src/puzzle-chain.js` — pure state and rules, no DOM. Every action
  returns `{ok, message, sound}`; gating is enforced here, not in the UI.
- `game/src/clock-chain.js` — midnight clock logic (hands, feedback).
- `game/src/eclipse-finale.js` — moon-ring logic plus the finale panel.
- `game/src/modes-and-endings.js` — Story/Timed/Purist, graded endings,
  start overlay.
- `game/src/journal-and-hints.js` — clue journal, escalating hint ladder.
- `game/src/room-scene.js` — room art and the 22 hotspot rectangles.
- `game/src/lock-panels.js` — keypad/dial/clock/telescope/journal/help/
  victory panels, each with its clue inset beside the mechanism.
- `game/src/inventory-hud.js` — header, lock pips, mode badge, objective
  banner, 10-slot inventory, message line.
- `game/src/audio-synth.js` / `particles-and-light.js` — WebAudio synth
  (clicks, clunks, eclipse chord) and seeded particles/candlelight.
- `game/src/shot-staging.js` — screenshot states built by playing the chain.
- `game/src/main.js` — canvas, input routing, mode timers.

No network, no external assets, no libraries: static files under `game/`,
Node standard library only for `main.ts` / `serve.ts` / selftest.
