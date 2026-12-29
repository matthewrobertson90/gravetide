# Balance of 13.0: the shape of the Din and of footing (29 Dec 2026)
Bots only: they judge balance, never fun. All of it with the characters of 12.1, before the builds branch. **The figures for each tier are not final**: they are to be set again on the new characters (target there: no plan 55 to 70% from tier 6 on, planned 85 to 95%).
`±` is one standard error, from map to map. Tools: `tools/weigh.js` (everything in one pass, map by map), `tools/shape.js`, `tests/thirteen.js`.

## 1. Is the promise met?
Promised: keep the Din only if turns with a real choice go from about 20% to about 30%, without feeling weaker.
| Fresh maps, 90 a cell, fifteen plans, tiers 9, 13, 16 | 12.1 | 13.0 |
|---|---|---|
| **Real choice, level with the map** (one turn ahead) | 23 ± 1 | **32 ± 1** |
| **Real choice, two tiers over it** | 15 ± 1 | **23 ± 1** |
| Doing the most is right, over three turns, level | 62 ± 4 | 49 ± 4 |
| A trade, over three turns, level | 15 ± 3 | 15 ± 3 |
| Holding back is simply better, over three turns, level | 23 ± 4 | 36 ± 4 |
| Doing the most is right / a trade / holding back better, two over | 69 / 12 / 19 (± 4 to 5) | 61 / 16 / 24 (± 4 to 5) |
| Nobody asks anything of him, level / two over | 37 / 51 | 25 / 36 |

**Yes level with the map, by the measure it was promised in. Two tiers over it, no: it rises by half, to 23, not to 30.** And the three-turn look says what kind of choice it is. Level with the map the greedy line is wrong more often (62 > 49%), so he has to think first; there are not more turns in which one good thing is given up for another. Two tiers over it the three-turn figures lean the same way but are within the error.
Played again with other luck the same maps gave 21 > 31 and 15 > 23, and 13.0 won 92 and 96%.
Not weaker: no card, stone or combination was touched, what a leader's footing holds back is no longer lost, and the Listener takes monsters for him.

## 2. Does the Din matter?
| 13.0, a map | Level | Two over |
|---|---|---|
| The Listener comes | 5.0 | 4.4 |
| Finds him | 1.4 | 1.2 |
| Swallows (monsters) | 3.7 | 2.7 |
| Life the Din takes, its share of blows counted in (100 = a full bar) | 54 ± 4 | 42 ± 4 |
| Turns in which he would have played another line without it, which would cost him 2% or more with it | 27 ± 1 | 28 ± 1 |
| of these quieter / louder on purpose, of all turns | 11 / 3 | 12 / 3 |
| **Fights in which it changed a turn at least once** | **81 ± 3** | **78 ± 3** |
| Fights in which he held back / filled it on purpose | 45 / 18 | 45 / 15 |
| Fights in which it came / swallowed somebody | 95 / 50 | 92 / 45 |

As a threat it works everywhere. As a weapon it is real but smaller: he fills it on purpose in one fight in six. The bot looks one turn ahead and does not lure, so a person should use it more; nobody has measured that. By class it swallows 6 to 7 a map for the Smuggler and the Tallyman, who fight close, 1.2 to 1.3 for the Wrecklight and the Wakekeeper.
Without the Din, with the sooner arrivals alone (45 maps): 22 level, 14 two over. With both, in the version of then: 32 and 23. **Most of the gain is the Din's; the arrivals alone give next to nothing.**

## 3. Before and after
| 90 maps a cell | 12.1 level | 13.0 level | 12.1 two over | 13.0 two over |
|---|---|---|---|---|
| Won | 93 ± 3 | 88 ± 3 | 100 | 99 ± 1 |
| Life lost a map | 70 ± 7 | 114 ± 7 | 28 ± 3 | 63 ± 6 |
| Turns | 17.4 | 16.4 | 14.1 | 14.5 |
| Turns a boss | 6.2 | 5.6 | 4.2 | 4.2 |
| Life lost to a boss | 17 ± 4 | 29 ± 4 | 4 ± 1 | 15 ± 2 |

| Won / life lost, level (18 maps each: ± 6 to 10) | 12.1 | 13.0 |
|---|---|---|
| Tallyman | 94 / 110 | 78 / 142 |
| Wrecklight | 94 / 60 | 100 / 82 |
| Steeplejack | 94 / 64 | 78 / 115 |
| Smuggler | 89 / 83 | 94 / 131 |
| Wakekeeper | 94 / 32 | 89 / 99 |

| Level, 30 maps each | 9 | 13 | 16 |
|---|---|---|---|
| 12.1 won / life lost | 100 / 54 | 93 / 68 | 87 / 87 |
| 13.0 won / life lost | 90 / 101 | 80 / 137 | 93 / 105 |

Another set of maps (J=0 and 1, 90 maps) was harder: 13.0 won 81% there. Tallyman and Steeplejack look about ten points behind, within the error: to be watched in the calibration.
Deaths by an ailment: none of 11 in 13.0 on these maps.

**The danger of each turn** (life lost in it, %, companies)
| Turn | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 on |
|---|---|---|---|---|---|---|---|---|
| 12.1 level | 8.2 | 5.3 | 3.6 | 3.7 | 2.6 | 3.3 | 2.7 | 5.4 |
| 13.0 level | 9.1 | 11.2 | 7.5 | 7.5 | 5.7 | 6.3 | 2.0 | 5.6 |
| 12.1 two over | 4.2 | 2.4 | 1.5 | 1.4 | 2.2 | 3.1 | 0.6 | 2.6 |
| 13.0 two over | 5.6 | 6.0 | 3.7 | 4.7 | 3.9 | 2.3 | 3.0 | 5.2 |

It no longer falls away after the second turn.
**The first eight maps** (`early.js`, 64 maps a class): a careful bot 100, 100, 100, 100, 97% in 12.1 and 100, 100, 100, 98, 97% now; one who knows two cards only 95, 83, 69, 66, 34 and now 88, 89, 80, 64, 48. No harder. First bosses fall in under three turns a little more often (Wrecklight 13 > 22%, Steeplejack 19 > 25%).

## 4. What was tried
Rows with 45 maps have an error of about 2 on "real"; the ones with 90 about 1.3. 12.1 on the same: 20 and 13.
| Shape | Real, level | Two over | What it did |
|---|---|---|---|
| As first built: full at 8, you see it a turn before | 20 | 15 | He walks away. A price that comes next turn is not weighed in this one |
| Each mark adds 1% / 2% of your life to every blow | 22 / 23 | - / 15 | Changes the best line twice as often (11 > 21%), but nothing two tiers over |
| Each mark makes blows 12% harder instead | 23 | 15 | The same, and gear takes it away again |
| **It opens in the very turn it is full**, one square round | 25 | 17 | The first thing that helped him who is two tiers over |
| Full at 5 | 28 | 16 | Oftener |
| Two squares round, corners cut | 24 | 16 | Swallows 2.7 in place of 1.0, and takes no longer to leave |
| Before their turn, not after | 26 | 18 | Same, but nobody can be lured into it |
| Mowing twice as loud, full at 8 | 27 | 16 | Nothing gained |
| Their blows 25% lower, 4% a mark | 23 | 15 | Less threat when it is quiet: fewer choices |
| **The rest come sooner** (turn 2, one more of them) | 32 | 23 | Together with the Din. Alone 22 and 14 |
| A leader loses 60% to it, not 40% | 28 | 20 | No difference |
| **Every death is heard**, whoever did it | 29 | 24 | The Wakekeeper's and the Wrecklight's fall outside your turn: they had hardly heard it |
| **and full at 4** | 31 | 28 | Chosen |
| Full at 6, but from the third card on | 31 | 27 | As good, but it taxes an ordinary turn of three cards |
| Three and four more of them, blows 10% lower | 29 | 25 | No more choices |

## 5. Footing
- What a leader's footing holds back is kept (`e.held`) and all lands when he goes over. So Slow Fuse, Burn the Boats and Call It In lose nothing: set them off first, then trouble him. With it a boss lasted 5.0 turns, without 5.7, so all bosses from tier 5 on have a fifth more life.
- Nobody can be kept on the floor: he gets up after one turn, not two, and each time he wants one more way. No boss went over more than 3 times; on average 1.7 times in 5.6 turns.
- Bosses are under 6 turns still. `T10.bossL` is the lever for the calibration.

## 6. How far to trust it
- `greed.js` picked the gentler line and judged it on the same play-outs, so it took luck for skill. `weigh.js` judges on others and also judges the same line twice. With 4 play-outs that alone gave 14 to 19% of turns "saved"; with 16 (`SEEDS=16`, used above) 8 to 9%. So the 15% of trades are partly noise in both versions; the difference in "doing the most is right" is not.
- The one-turn measure has no play-outs and no noise of that kind, but it does not see what a line is worth later.
- Three values of what the bot thinks a loud turn is worth (`DINW` 0, 6, 14) gave 93 to 98% won on 45 maps: no clear best. 6 stays.
- `flood` and `wakesAt` in `fight.js` are quicker, same results on the same luck: about 15% a map. Always run with `--max-semi-space-size=64`: that saves more.
- `tests/companies_rules.js` fails on captains in the first WIP commit too: it does not know footing.

## 7. The way out of the Listener's mouth (after two cold players)
A grown player was swallowed six times, 62 life each, and never lured anybody. Tool: `tools/maw.js` (whole turns tried on copies; only turns in which the best line has it open). 45 maps a cell, tiers 6, 9, 13, all fifteen plans, level with the map unless it says otherwise. Errors are not worked out in that tool; from map set to map set the first column moved by 1.
| | Stays in it | No way out found | Best line that stays / gets out costs, % of life | Staying is the cheapest | Gets out and it takes somebody | Life lost a map | Won |
|---|---|---|---|---|---|---|---|
| As it was | 57% | 23% | 40 / 29 | 29% | 26% | 156 | 87 |
| `out`: outside it the bells add nothing to their blows | 56 | 23 | 40 / 29 | 28 | 26 | 156 | 87 |
| `fed`: a breath more if it takes one of them and not you | 60 | 24 | 40 / 29 | 29 | 24 | 153 | 87 |
| **`slip` 1: one square is free as it opens** (with `out` and `fed`) | **45** | **11** | 34 / 18 | **18** | 31 | 137 | 82 |
| `slip` 2 (with both) | 27 | 5 | 35 / 10 | 9 | 39 | 107 | 93 |
| Other maps: as it was | 56 | 28 | 33 / 26 | 28 | 26 | 119 | 93 |
| Other maps: **`slip` 1 alone, chosen** | **44** | **9** | 35 / 23 | **22** | 33 | 109 | 89 |
| Two tiers over it, 30 maps: as it was | 63 | 21 | 30 / 22 | 26 | 22 | 118 | 93 |
| Two tiers over it, 30 maps: `slip` 1 | 42 | 12 | 32 / 12 | 13 | 30 | 75 | 100 |

It was a flat fee because the way out is three steps, the free square is gone with the first card, and the breath with the cards that rang the bells. One free square makes it about an even question; two make leaving nearly automatic. The bot does not count a breath of the next turn as worth anything, so `fed` is not judged by this, only not shown to be needed.
`weigh.js`, 45 maps level, without and with it: won 98 ± 2 and 96 ± 3, life lost 125 ± 8 and 131 ± 11, real choice 35 ± 2 and 36 ± 2, comes 5.2 and 5.2, finds him 2.5 and 2.3, takes 4.8 and 5.1. Level with the map nothing got easier that can be seen. Two tiers over it he loses less life (118 > 75, 30 maps, no error known): for the calibration to look at. `T10.maw.slip` is the lever.
