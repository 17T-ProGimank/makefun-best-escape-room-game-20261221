# Meridian Vault — methodology

## Design
One room, one frame (1280×720 canvas): an astronomer's vault at midnight — arched moon
window, telescope, star-chart mural, gilt-spined bookshelf, desk, keypad wall safe,
grandfather clock, and a heavy dial vault door. Warm brass on deep teal, flickering lamp,
moonbeam, drifting dust, synthesized WebAudio (no files, no network, no libraries).

## Puzzle chain (3 locks, each feeds the next)
```
search rug corner ──► BRASS KEY ──► LOCK 1 desk drawer ──► STAR LENS + JOURNAL PAGE
star-chart mural (numbered stars 4·7·2·9, clue in plain sight)
                  ──► LOCK 2 keypad safe ──► CRANK GEAR
gilt book spines MOON · STAR · COMET
                  ──► LOCK 3 dial rings aligned ──► fit crank ──► turn ──► ESCAPE
```

## Clue fairness
- Every answer is readable in the room itself: mural digits sit beside numbered stars in
  line order; the journal says "follow the Meridian line, star by star"; three gilt spines
  carry the dial symbols left-to-right and the dial panel repeats that clue strip.
- Wrong keypad codes buzz and clear; the dial shows all six symbols per ring with the
  current one highlighted under a gold marker, so alignment is deduction, not brute force.
- Hints escalate per lock (nudge → location → exact steps) at +30s each; objective tracker
  and LOCK pips always show progress; message log narrates every result.

## Systems
Labeled 6-slot inventory (click to select, then click target; keys 1–6), hover hotspot
labels, close-up panels for keypad / dial / chart / books / journal / help, title screen
with feature list, victory screen with time, hints and 1–3 star rating, best time in
localStorage, mute (M), hint (H), journal (J), Esc closes panels, digits type on keypad.

## Code layout (one job per file)
- `game/src/puzzle-state.js` — pure rules: locks, inventory, hints, rating (no DOM)
- `game/src/room-art.js` — the whole room + hotspot map + symbol drawing
- `game/src/hud-panels.js` — HUD, inventory bar, message log, all close-up panels
- `game/src/audio-synth.js` — WebAudio clicks/beeps/clunks/chimes
- `game/src/particles.js` — dust motes + unlock bursts
- `game/src/shot-staging.js` — deterministic `?shot=` screenshot scenes (real state, frozen)
- `game/src/main.js` — loop, input dispatch, timer, wiring

## Screenshots
Real headless-Chrome renders of `?shot=room|keypad|dial|victory&seed=1` at 1280×720,
converted to JPEG (<256 KiB each): cover shows the full room mid-game (lock 1 open,
inventory filled, objective HUD), then keypad close-up with the mural clue, dial close-up
mid-alignment, and the victory screen.

## Selftest
`node tools/selftest.mjs` — 23 checks, all passing: chain solvable in order, drawer/crank
refuse unselected items, wrong code rejected, entry capped at 4 digits, dial aligns only
to MOON-STAR-COMET, hints escalate with penalty, star rating thresholds.
