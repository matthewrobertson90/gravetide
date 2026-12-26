# Trimmed rules: notes for the main game's session

## The strike that does nothing ("Cannot read properties of null (reading 'dmg')")
**Where:** `ui.js`, function `whatIf` (source: `studio/ui/work/`, the line `function whatIf(fn, undo)`), reached from a tap on a monster:
`uTapSq` or `uWay` > `uLook(m)` > `uWearT(it)` > `uUpT(it)` > `cmp(it)` > `whatIf()`, which reads `P0.dmg` while `P0` is still `null`.

**Why:** `P0` is what the character is worth now. Only `changed()` fills it, and `uPlay` empties it (`P0 = null`) before calling `changed()`. A fight that is started without a visit to the harbour, by calling `fight(mapInfo(...))` straight after loading, never had it filled. `fight()` does not need it, so nothing goes wrong until you tap **a leader who wears an item**: the note about him says how much better his item is than yours, asks `whatIf`, and throws. The throw leaves `uTapSq` before `uLit()` and `uCmd()` and leaves `uWay` in the same place, so his Strike and Shove buttons never appear. That is why it is only sometimes: it takes a wearer.

**Who meets it:** everything that starts a fight straight away (`studio/fight/play.py`, `judge/A/seat.py`, `studio/walk.py` and the like). In the game itself every way to a fight goes through `town()`, `uPlay()` or `guideStart()`, and all three fill `P0` first, so I know of no way for a player to reach it. It was reproduced on the unedited game with the judge's own save and is gone with the line below.

**The one-line fix,** first thing in `fight(M)` (same source folder):

    if (!P0) changed();

The overlay does the same: `TPAGE.go` calls `changed()` before every fight, under both sets of rules.

## What was overlaid, and where today's rules give the thing away
- Free step: `startTurn` in engine.js sets `this.free = 1`; `P.stepCost` in board.js reads it. The overlay takes that one back after `startTurn`. Free steps you earn (Flensing Sweep, Sure Feet, Slipstream) stay.
- Pay for dodging: `HOLD.slip` in engine.js, used by `Combat.slip`, `uClear` and `uSlipAt`. Set to 0, every figure and label follows by itself. `missB` in crew.js belongs to the knack Near Miss: the overlay never fires it.
- Copies: `buildSkill` (skills), `buildAll` (rites, crew). The overlay caps them after `Combat.rebuild` and builds two more skills in slots `x0` and `x1`, at the main card's gem rank with those of its supports that fit. `makeDeck` takes any slot in `C.K` as it is, so a real "third skill" place in the game is cheap.
- Words that go untrue without the free step are listed in `FIX` in `page.js`: the note on yourself, two lines on the fall sheet, the breath sheet, Flensing Sweep, Sure Feet. The lessons in guide.js (`step`, `slip`, `air`) would need rewriting too; the page has lessons off.
- `BOARD.tactics` only weighs a step while one is free. Without a free step the autopilot stands still, so the overlay has its own weighing.

## Tools
`measure.js` compares the two sets of rules with three bots. `play.py` plays a whole map of the built page by touch, and checks what End turn promises. `build.sh` makes the page; `files.txt` is the list of pictures and sounds it takes.

## What was measured (26 Dec 2026)
Both classes, four fair heroes each, the six maps of the page, no dangers. Careful: 80 maps a line, the others 120. One map in 80 is 1.3 points, so differences of 3 or 4 points in losses are noise.

| | lost, today > trimmed | turns a map |
|---|---|---|
| Careful, tier 4 / 9 / 13 | 4 > 0, 6 > 4, 9 > 5% | 15.8 > 16.1, 21.4 > 19.6, 23.3 > 23.5 |
| Sensible | 3 > 0, 3 > 2, 5 > 4% | 15.3 > 16.5, 19.5 > 19.8, 22.1 > 22.2 |
| Careless | 12 > 14, 38 > 40, 85 > 74% | 18.4 > 19.8, 20.4 > 19.7, 17.8 > 18.7 |

- Threatened turns on which one step is safe and leaves a card that reaches somebody (careful): 52 > 53, 49 > 58, 37 > 35%. The way out is there as often as before; it now costs a breath.
- Main card in the opening hand: 99, 96, 97% today; 76, 76, 77% trimmed. Main card's share of cards played: 44 to 49% > 24 to 25%.
- Without any crew (sensible, 120 maps): today 15.7, 20.6, 23.5 turns for 15.3, 19.5, 22.1 with them; trimmed 15.9, 20.6, 22.8 for 16.5, 19.8, 22.2. About a turn a map at most.
- The careful bot weighs steps with the overlay's own rule in the trimmed game, and the careless one walks when nothing is in reach: bots written for a free step cannot play without one.
