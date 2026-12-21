# Methodology — Meridian Vault, round 2

## Brief fit

The competition asks for **one room in a single frame, two or three locks, a
clue hidden in plain sight, a keypad or dial, and an inventory**. Meridian
Vault delivers all five literally, and labels them on screen (LOCK 1/2/3
tags, lock pips in the header, an objective banner that always names the
current lock) so a screenshot-only judge can read the structure at a glance.

## Puzzle chain

| Step | Hotspot | Gate | Reward |
| --- | --- | --- | --- |
| 1 | Rug corner | search | Brass Key |
| 2 | Desk drawer (LOCK 1) | key selected | Star Lens + Journal Page |
| 3 | Desk top | search | Matchbox |
| 4 | Candles | matchbox selected | lit candles + hidden-ink clue |
| 5 | Bookshelf | search | Gilt Bookmark (MOON·STAR·COMET) |
| 6 | Globe | spin | Oil Can (hollow globe) |
| 7 | Star-chart mural | lens selected | code 4·7·2·9 |
| 8 | Keypad safe (LOCK 2) | enter 4729 | Crank Gear (rusted) |
| 9 | Dial door (LOCK 3) | fit gear, oil it, rings MOON·STAR·COMET, turn crank | dawn victory |

14 hotspots total (the 9 chain steps plus telescope, clock, window, lamp and
star papers as flavour/clue props), 7 items, 3 locks. Every lock has a
3-step hint ladder at +30s per hint; the journal records each discovery.

## What changed vs round 1, and why

Round 1 ranked #666/8571 — neighbours above it won on **depth**: more
hotspots, items, sub-steps and endings. Round 2 is a measured iteration on
the same theme and room, not an overhaul:

- **Depth**: 14 hotspots (was ~9), 7 items, and LOCK 3 gained two sub-steps
  (fit the gear, then oil the rust) instead of a single dial check. Side
  chain added: matchbox → candles → hidden ink; hollow globe → oil can;
  gilt bookmark confirms the dial order; telescope view panel.
- **Legibility**: lock tags and clue captions moved to a top label layer so
  no prop can bury them; mural numbers, gilt spines and inventory labels are
  larger; the objective banner always states the current lock and verb.
- **Screenshot staging**: cover is now mid-game (LOCK 1 open, 6 of 8 slots
  filled, mural read, candles lit) instead of a fresh room; keypad shot
  shows 47·· entered with the mural clue inset; dial shot shows
  MOON·STAR·MOON with the gilt-spine inset and the crank already oiled;
  victory shows the dawn door, 2 stars, and the hint-free ending.
- **Art**: wood grain, rug diamond pattern, varied gilt-spine books, moonbeam,
  dust motes, candle flames with glow, pendulum, dawn spill. Still 100%
  procedural canvas — no assets, no libraries, no network.

## Architecture

- `game/src/puzzle-chain.js` — pure state and rules, no DOM. Every action
  returns `{ok, message, sound}`; gating is enforced here, not in the UI.
- `game/src/room-scene.js` — the room art and hotspot rectangles.
- `game/src/lock-panels.js` — keypad/dial/telescope/journal/help/victory
  panels, each with its clue inset beside the mechanism it solves.
- `game/src/inventory-hud.js` — header, objective banner, 8-slot inventory,
  message log.
- `game/src/shot-staging.js` — screenshot states built by *playing the real
  chain* to a reachable moment, then freezing the clock. No fake art.
- `game/src/audio-synth.js`, `particles-and-light.js`,
  `journal-and-hints.js`, `main.js` — synth SFX, glow/particles, hint
  ladder UI glue, input + render loop.

## Verification

- `node tools/selftest.mjs` — **29 checks pass**: hotspot/item counts,
  drawer/mural/keypad gating, wrong code shake-and-clear, rusted crank
  refusal, oil gating, wrong dial order, full honest playthrough to victory,
  hint ladder escalation and penalties, star rating, both endings, and all
  four staged screenshot states.
- Screenshots rendered with headless Chromium at 1280×720 from the
  `?shot=` states and visually inspected over two iterations (label
  clipping, crescent symbol, panel overlaps fixed); each JPEG ≤ 250 KiB.
- `main.ts` run twice into a temp output dir: `dossier.json` identical,
  `game/` and `screenshots/` copied.
