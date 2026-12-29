# Builds in 13.0 (29 Dec 2026)
"Whatever skills you get at the start, as you naturally get a few items and passive tree nodes you quickly become a beast by default ... clear step changes in power as your build comes online later."

## What was measured
`tools/builds.js`: three players with the same number of maps behind them, the same luck, on the same maps. **No plan**: the nearest stone at random, whatever has the larger figures, the first cards there are. **Planned**: `plans.js`. **Two half plans**. Think bot, 20 tries, 45 maps a cell, error about 7 points. The table below is from before the last calibration (monsters and places as they were then); **the figures of the game as it is: `BALANCE.md`, chapter 0, and `builds.png`**.

| Maps won at tier | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| before: no plan | 91 | 89 | 84 | 80 | 78 | 64 | 67 | 62 | 62 | 49 | 51 | 33 |
| before: planned | 96 | 91 | 76 | 73 | 84 | 82 | 60 | 71 | 71 | 69 | 62 | 56 |
| before: half plans | 89 | 96 | 78 | 71 | 80 | 67 | 62 | 62 | 62 | 69 | 67 | 58 |
| after: no plan | 91 | 89 | 84 | 82 | 78 | 67 | 69 | 62 | 60 | 60 | 67 | 56 |
| after: planned | 96 | 89 | 76 | 84 | 93 | 96 | 93 | 100 | 91 | 93 | 87 | 91 |
| after: half plans | 100 | 84 | 80 | 84 | 98 | 93 | 89 | 91 | 93 | 91 | 89 | 89 |

- **A plan was worth nothing up to tier 8** and 10 to 20 points after that. That is "a beast by default": what you did with your points and cards hardly mattered.
- **Where strength came from** (one tier up, each part taken away, 15 maps a cell, so rough): without amounts nobody wins from tier 8 on; without the lines on items almost nobody. Without stones about half as many wins, whether the stones were planned or random. Without rigs, without chosen cards, without Named things: no difference that can be told from chance. And amounts alone win nothing from tier 8 on.
- **The guess that amounts carry everybody was half right.** 13.0's monsters already outgrow them: somebody without a plan is at 60 to 70% from tier 10 on. So item amounts and small stones were left alone. A flatter curve was tried (1.105 a tier from tier 5): no plan fell to 47, 33 and 37% at tiers 12, 14 and 16.

## The design: a place works again
One rule for all fifteen places of the tree (`WORKS` in fight_data.js, `works` in build10.js):
- **Works again**: its great stone, 2 of its other stones, and 2 to 5 cards that go with it. Those cards do **two and a half times** as much: what they hit for, the Guard they give, the Burn, Poison and Bleed they leave.
- **Works in full**: 5 of its other stones and one more card. **Four and a half times** as much.
- **Life**: whoever has a place that works has 25% more life, 50% when it works in full, once, however many work. It gives back what monsters gain from tier 6 to 13 (`T10.steep`).
- What goes with it is asked of the card as he has it, so a rig or a line can make a card belong: Kindle on Split Volley counts for the Kiln, Rimebind on anything for the Ice House.
- The rule of a Named or Kept thing counts as the stone it is named after, so a find can bring a build online early.
- Four differ: the Long Count (cards land twice as your third or later), the Parish (whoever fights beside you as well), the Infirmary (life), the Bell Loft (asks for four and five cards that hit). The Steeplejack's own place lifts Thunder as well (half as hard again, twice).

It is all in the kit. fight.js knows nothing of it, so every figure on every card, look ahead and preview has it in.

**The steps** (planned builds against a map two tiers up, the day before and the day after, 45 each): works again 22 > 53% (comes at tier 8 to 9), works in full 36 > 72% (tier 11 to 13), an ordinary map between 68 > 69%. A build in one of the outer places changes over at level 18, about tier 13. Later a second place multiplies with the first.
**Climb**: careers reach no tier later than before (tier 5 at map 5.7 and 5.9, tier 10 at 18 and 25, tier 16 at 42 and 59; 30 careers, 60 maps, whoever never got there counted as 61). `GEAR.might` counted a place as 1.8 and 3 tiers then, 2.4 and 3.8 now (`FIT.works`), a second one half. The climb was not measured again after the calibration.

## Changing a build
Stones, rigs and cards were free to change already. What was missing: a way back, and a way to try. 
- **Builds** (Skills, from level 5): keep up to six, put one on again whole (`keepBuild wearBuild`; things are kept by their number, never copied). A kept thing is not sold when the bag is full, nor marked by "below what you wear".
- **Practise**, in the same sheet: one company at any tier you have won, as you are now. Nobody carries anything, nothing is won or lost, nothing is saved (`practice` in engine.js, `uPracticeEnd` in b.js).
- **First win with a place**: 2 Graft Embers and a rig, once for each of the fifteen (`firstWith`, `h.wins`).
- **Shown**: on the tree a place that works is lit; each stone says how far its place is; a card carries the sign of the place that lifts it; Works together has a row for each place. The first time, it is held up like a great stone; after that a line is enough. After a fall from tier 8 on, somebody with no working place is told.

## To add or change
- **What a place asks or gives**: its line in `WORKS` (`c` the words after "Cards that", `ok` the same as a question to a card, `n` how many cards), then `tests/builds13.js` (words and figures of every card with every place) and `builds.js table`.
- **A card**: nothing to do, unless its strength is in a field `lift` does not know. If its text has the figure fixed, write `{mul}` or `{v}`.
- **A plan**: a line in `plans.js`. `early: [plan, level]` for what he plays until his place is in reach.
- `builds.js table | parts | steps | maps`, `E='T10.growB=1.2'` to try a change, `OUT=` for the raw fights, `builds_chart.py` for the picture.

## Limits
- Bots. They do not plan combinations over turns, and cannot say whether it is fun.
- Nothing new comes to anybody before tier 8, so up to there a plan is worth little.
- Somebody without a plan stumbles into a working place too: about half by tier 16.
- Outer places cost 17 points for the second step, the far ones 21 to 29.
