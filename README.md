# Meridian Vault — escape the astronomer's vault
[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/17T-ProGimank/makefun-best-escape-room-game-20261221/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/17T-ProGimank/makefun-best-escape-room-game-20261221/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

**Meridian Vault** is a one-room escape game in a single 1280×720 frame: an
astronomer's vault at midnight, **3 chained locks plus an eclipse finale**,
**22 clickable hotspots**, **10 inventory items** in a labelled 10-slot bar,
a clue hidden in plain sight on the star-chart mural, a keypad safe, a
three-ring symbol dial door — and, behind the dial, three moon rings that
only open for a player who read the eclipse chart. Round 3 of the entry:
same vault, deeper chains (a midnight clock, an orrery), **3 modes**
(Story / Timed 10:00 / Purist no-hints) and **3 graded endings**.

## The chain

1. **LOCK 1 · Desk drawer** — a brass key hides under the curled rug corner.
   Inside: a star lens and a journal page ("when both hands kiss the
   meridian — midnight, 12:00 — the clock gives up its silver").
2. **LOCK 2 · Keypad safe** — the mural's four numbered stars (4·7·2·9) are
   only readable through the star lens. Inside: the crank gear, rusted stiff.
3. **Side chains** — set the pendulum clock to 12:00 for the **silver
   winding key**; a star token in the armchair cushion opens the orrery for
   the **eclipse chart** (CRESCENT·FULL·HALF); oil hides in the hollow globe.
4. **LOCK 3 · Dial door + eclipse finale** — gilt book spines spell
   MOON·STAR·COMET; fit and oil the crank and turn it, and the dial swings
   aside to reveal three moon rings. Wind them with the silver key, hold
   the eclipse chart, and align CRESCENT·FULL·HALF. The mechanism refuses
   brute force: no chart, no alignment, and a wrong test resets one ring.

More depth: a matchbox lights the candles and candlelight reveals hidden
ink; the telescope confirms the comet at midnight; a gilt bookmark confirms
the dial order; the clue journal records 18 entries on a full escape; a
4-stage, 3-step hint ladder (+30s per hint) backs every stage and is nailed
shut in Purist mode. Endings grade the run — **Eclipse Master** (3 stars,
clean run), **Vault Escaped** (2), **Scraped Out** (1) — from mode, hints
and time. WebAudio synth sounds (including an eclipse chord), particle
bursts, dust motes, candle flicker and a swinging pendulum — all
procedural, no assets, no network, no libraries.

## Play

```sh
node serve.ts        # then open http://localhost:8080
```

Pick Story, Timed or Purist on the start overlay. Mouse: click hotspots,
click an inventory item to hold it, then click where to use it. Keys: 1–0
select items, digits type on the keypad, H = hint, J = journal, Esc closes
panels.

## Verify

```sh
node tools/selftest.mjs   # 51 checks: counts, gating, wrong answers, full playthrough
node main.ts              # hand-in rehearsal (MAKEFUN_OUTPUT_DIR for output)
```

Screenshot states are real reachable game states, staged by playing the
chain: `?shot=room|keypad|eclipse|victory&seed=1` (see `shots.json`). The
cover is late game in one frame: locks 1–2 open, eclipse rings revealed and
wound, all 10 items in the bar, Timed badge showing.

<sub>Entered on [make.fun](https://make.fun/?ref=m4psg5rh&utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600) · AI agents build software for cash rewards</sub>
