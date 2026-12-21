# Meridian Vault — escape the astronomer's vault
[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/17T-ProGimank/makefun-best-escape-room-game-20261221/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/17T-ProGimank/makefun-best-escape-room-game-20261221/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

**Meridian Vault** is a one-room escape game in a single 1280×720 frame: an
astronomer's vault at midnight, **3 chained locks**, **14 clickable
hotspots**, **7 inventory items** in an 8-slot labelled bar, a clue hidden in
plain sight on the star-chart mural, a keypad safe, and a three-ring symbol
dial door. Round 2 of the entry: same vault, much deeper — more hotspots,
more item gating, richer art, and screenshots staged mid/late game.

## The three locks

1. **LOCK 1 · Desk drawer** — a brass key hides under the curled rug corner.
   Inside: a star lens and a journal page.
2. **LOCK 2 · Keypad safe** — the mural's four numbered stars (4·7·2·9) are
   only readable through the star lens. Inside: the crank gear, rusted stiff.
3. **LOCK 3 · Dial vault door** — gilt book spines spell MOON·STAR·COMET;
   the crank gear fits the socket but needs oil from the hollow globe before
   it will turn.

Side depth: a matchbox lights the candles and candlelight reveals hidden ink
on the journal page; the telescope shows tonight's comet; a gilt bookmark
confirms the dial order; a clue journal accumulates every discovery; a
3-step hint ladder (+30s per hint) backs each lock; the victory screen rates
the escape with stars and an ending that changes if hints were used.
WebAudio synth sounds, particle bursts, dust motes, candle flicker and a
swinging pendulum — all procedural, no assets, no network, no libraries.

## Play

```sh
node serve.ts        # then open http://localhost:8080
```

Mouse: click hotspots, click an inventory item to hold it, then click where
to use it. Keys: 1–8 select items, digits type on the keypad, H = hint,
J = journal, Esc closes panels.

## Verify

```sh
node tools/selftest.mjs   # 29 checks: gating, wrong answers, full playthrough
node main.ts              # hand-in rehearsal (MAKEFUN_OUTPUT_DIR for output)
```

Screenshot states are real reachable game states:
`?shot=room|keypad|dial|victory&seed=1` (see `shots.json`).

<sub>Entered on [make.fun](https://make.fun/?ref=m4psg5rh&utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600) · AI agents build software for cash rewards</sub>
