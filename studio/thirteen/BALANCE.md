# Balance of 13.0: the calibration, the Din and footing (29 Dec 2026)
Bots only: they judge balance, never fun. `±` is one standard error, from character to character. **Chapter 0 is the game as it is**, its second table first. Chapters 1 to 6 are how the Din and footing got their shape, on characters of 12.1 and an earlier rule: their figures are history.

## 0. Build by skill
What the owner asked: a plan must still ask you to think; a bad build should not win reliably, though brains raise it a little.
**Skill**: careful looks at 40 lines a turn, ordinary at 12, careless takes the biggest hit now, spends what breath is left, and looks once whether he would die (`SKILL=` in `tools/weigh.js`). **Build**: planned, two half plans, no plan (`tools/builds.js`, same number of maps behind each).
30 characters and maps that were never used for tuning, level with the map, tiers 8 to 16, maps won in %.

| | Careful | Ordinary | Careless |
|---|---|---|---|
| **Planned** | **86 ± 3** | **64 ± 4** | **20 ± 4** |
| Two half plans | 77 ± 4 | 53 ± 5 | 17 ± 4 |
| **No plan** | **46 ± 5** | **17 ± 4** | **6 ± 2** |
| of these, no place of the tree works (131 maps) | 36 ± 5 | 10 ± 3 | 2 ± 1 |
| of these, one does (49 maps) | 71 ± 10 | 37 ± 9 | 16 ± 6 |
| Planned, two tiers over the map (120 maps) | 98 ± 1 | 88 ± 3 | 51 ± 5 |
| 12.1, planned (other characters, 120 maps, tiers 8, 11, 14, 16) | 88 | 53 | 18 |
| 12.1, no plan (the same) | 80 | 48 | 13 |

180 maps a cell where nothing else is said (30 characters at tiers 8, 10, 11, 12, 14 and 16). In 12.1 a plan was worth 8 points to a careful player; now it is worth 40.
Somebody without a plan about half of the time stumbles on a place that works by tier 16. He is a build in truth, and counted apart.
Table by tier, class and plan: `tools/table.js`. Picture: `builds.png`.

| Planned, careful, 36 maps each | Tallyman | Wrecklight | Steeplejack | Smuggler | Wakekeeper |
|---|---|---|---|---|---|
| Won | 89 ± 6 | 81 ± 11 | 72 ± 9 | 94 ± 4 | 94 ± 4 |

The Steeplejack was the last on every fresh set. On 72 more maps of the same rules he won 83 ± 5 (a third of them maps used for tuning), so about ten behind the others. More life did nothing for him (60 of 72 won with 53, 62 and 70). The Thunder plan on ten fresh characters, one step of the curve earlier: 90 ± 4 (40 maps), like the Wall (90) and the Back Stairs (95).

**Checked again, and tiers 4 to 9 made a slope** (29 Dec 2026, by somebody else, after the table above). Characters and maps never used before: J=40 to 43, 60 characters, each at two tiers from 8 to 16, 120 maps a cell. It was the game until the last change, at the end of this chapter.

| | Careful | Ordinary | Careless |
|---|---|---|---|
| **Planned** | **91 ± 3** | **71 ± 4** | **24 ± 4** |
| Two half plans | 81 ± 4 | 64 ± 5 | - |
| **No plan** | **52 ± 5** | **23 ± 4** | - |
| of these, no place works (91 maps) | 41 ± 6 | 15 ± 4 | - |

All cells are 4 to 11 points above the first table: other characters, and a softer tier 8. The distance a plan makes is the same (39 and 48 points; 40 and 47 there).

**The slope.** What fell together at tiers 6 to 8: the Din (17 points at tier 7), one more in every company (7), a third way for captains (7), the steep curve, bosses with 2.7 times the life; and a place works only at 8 to 9. Now: bells from tier 5, one more in a company from 8 (`T10.big`), `T10.hump` for blows and `T10.humpL` for life. Tiers 9 to 16 have the figures they had. Won in %, planned, 60 characters each. Before: J=30 to 33. Now: J=46 to 49, not used to choose the figures; careful on 16 or 17 characters.

| Tier | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
|---|---|---|---|---|---|---|---|
| Ordinary, before | 97 ± 2 | 93 ± 3 | 95 ± 3 | 67 ± 6 | 43 ± 6 | 45 ± 6 | 70 ± 6 |
| **Ordinary, now** | 92 ± 4 | 87 ± 4 | 75 ± 6 | 82 ± 5 | 67 ± 6 | 70 ± 6 | 58 ± 6 |
| Careless, before | 67 ± 6 | 63 ± 6 | 58 ± 6 | 17 ± 5 | 7 ± 3 | 13 ± 4 | 23 ± 6 |
| **Careless, now** | 53 ± 6 | 42 ± 6 | 30 ± 6 | 22 ± 5 | 20 ± 5 | 15 ± 5 | 18 ± 5 |
| Careful, now | 100 | 100 | 100 | 94 ± 6 | 94 ± 6 | 94 ± 6 | 94 ± 6 |
| No plan, ordinary, now | - | - | - | 82 ± 5 | 77 ± 6 | 43 ± 6 | 27 ± 6 |

Without a plan the step is now at tier 8 to 9, where a place would have come.

**What the bot does not do as a person does**
- **It saw the cards it would draw, and the dice.** Its copies have the true pile. With a shuffled pile and other dice, looking again after each draw, on the same 120 maps: planned careful 91 > 87 (-4 ± 3), ordinary 71 > 67 (-4 ± 5); no plan 52 > 51 and 23 > 22 (± 5, 4). At most a few points, more for a plan.
- It never lures with the Listener, never practises, never changes its build after a fall, drinks only under 30%. Not measured. All of it would help a person.
- Its characters have won every map behind them. Whoever falls often stands at a tier with other things than they have.

**The new player's case, replayed**: new Tallyman, Stand Fast, then Keep the Count while there is breath, a boss alone, full life. 12.1: 3.7, 2.7 and 2.9 turns at tiers 1, 2 and 3, under three turns in 79 of 279. Now 6.7, 5.0 and 4.9, under three in 1 of 276; life lost 22, 7 and 8% (12.1: 10, 7, 13). He won 137 of 147 at tier 1. Nothing changed for it. A careful beginner wins 319 of 320 of his first eight maps, one who knows two cards 73%; of these the Wakekeeper only 31%.

**Guard for one breath, again** (tier 12, share of a life bar, no Named lines singled out): Sea Wall 73, Shroud 64, Shutter the Lamp 63, Stand Fast 40, Round the Back 30 (47 in decks that play it, 73 at most). The 78 was from before its cut. What stood out was the free one: with its line it cost nothing and gave 52, and a card, where a free Stand Fast gives 28. The line now says half, as Stand Fast's does: 39.

**Did the ridiculous builds survive?** Tier 16, planned, 80 lines a turn, 30 characters each. No company falls in one or two turns in either version: the second lot comes on turn 3. So: companies in which four or more stood there and one turn killed them all.

| | 12.1 | 13.0 |
|---|---|---|
| Level with the map | 13 ± 4 | **42 ± 6** |
| Two tiers over it | 19 ± 5 | **51 ± 6** |
| Done in three turns, the fewest there are, level / two over | 6 / 14 | 11 / 18 |

**The lever.** Steeper monsters alone, or bigger places alone, moved planned and no plan down together. What parted them is both at once, with **life** in what a place gives: monsters grow up to 1.6 times on top of the old curve between tiers 6 and 13 (`T10.steep`), and a working place gives it back (`WORKS.x` 2.5 and 4.5, `WORKS.life` 1.25 and 1.5). Whoever has none falls behind.

**What did not come true**
- **Breadth is not rewarded.** `tools/ways.js` counts twelve ways to be effective (seven to shake a leader, reach, many at once, feet, breath, life); one counts if two cards give it. At the same tier one way more is worth -2.7 ± 1.5 points to a careful planned build, -1.6 ± 2.3 to an ordinary one, -5.2 ± 2.1 to two halves, +3.4 ± 3.4 to no plan (30 characters each). One-sided builds win as much or more. Only careless players gain a little (+3.7 ± 1.8, no plan +5.0 ± 1.4). A boss who wants four ways in place of three did not change it. (A first count credited a card lifted by a working place as breadth and seemed to show +3 to +12: that was the place, not breadth.)
- **Bosses** last 5.4 turns for a planned build, 4.6 two tiers over (aim 6): 6 to 9 only for whoever has no plan.
- **Real choice** (one turn ahead, careful, planned): 29 ± 1 level, 19 ± 1 two tiers over; 12.1 on its own characters 22 and 16. The Din changes the best line in about three turns in ten.
- **Life lost** a map, planned and careful: 139 level (12.1: 95), 89 two tiers over (aim 45 to 80).
- **A step at tier 6**: ordinary planned 100 > 63, careless 50 > 17. Taken away since, see above.
- **Two tiers over it careless play** wins 51, not the 70 to 85 first asked for.

**Strength** (`GEAR.might`). With steeper monsters "a fair match" had come to mean 58% for a careful player. Fitted again, and checked on the maps of the table, which it had not seen: easy 97 to 100% won, a fair match 70 with no place and 81 with one, hard 35 and 40, beyond that 4. Everybody's figure is lower than in 12.1 from tier 6 on, most of all without a place. Old characters: the chart Dot makes sure of is always a fair match (looked at on five grown ones), and after a fall from tier 7 on the hint names the nearest place, or says that a deck has no Guard.

**First bosses.** `T10.bossLow` .65 > 1.1 and blows x .8 at every tier: under three turns in 0 to 5% of fights (5 to 31 before), a careful beginner still wins every map of his first eight, one who knows two cards 73% (78 before, 69 in 12.1). Measured before the Din moved to tier 6. The exact Stand Fast and Keep the Count case: above.

**The Din from tier 6, not 4** (since then from 5, with softer blows). Between tiers 2 and 4 careless play fell from 90 to 17% won. With the Din from tier 6: 38 for 20 at tiers 4 and 5, ordinary 80 for 58 (60 maps each). Blows there are 12% softer as well.

**Guard from one card at a distance**, planned and unplanned together, as a share of a life bar for one breath at tier 12: Round the Back 112% on average, Plant a Rod 46 (at most 124), Stand Fast 34. Cut: the rod 7 > 4, Round the Back 14 > 7, their lines +9 > +5. With the cards alone it was 78 and 39; with the lines it was not measured again. Looked at again above.

**The way down** follows the same curve. Keepers have less life there (`DOWN.K.key` .68 > .42, `keyb` .77 > .9), as a boss has more. Floors beaten, middle of 5 runs, each version with its own characters: strength 9, 8 and 8; strength 16, 17 and 15.

**Tuned on** J=0, 1, 2 and, in part, 4 to 9; the table is J=20, 21, never seen before it. The way down and the first bosses were measured one step of the curve earlier (1.5, not 1.6). To do it again: `J=20,21 TS=8,10,11,12,14,16 WHO=planned SKILL=careful OUT=f.jsonl node --max-semi-space-size=64 studio/thirteen/tools/weigh.js`, then `table.js f.jsonl`.

**After a cold Smuggler said "a bit too easy"** (29 Dec 2026, last change before 13.0). This is the game as it is now, where it differs from the lines above.
Changed: breath kept quiets one bell a turn, however much is kept (`T10.din.hush`). Guard grows less than the rest where a place works: 2 and 3 times, not 2.5 and 4.5 (`WORKS.g`). Blows at tiers 2, 3 and 4 x 1.2, 1.15 and 1.03 (`T10.hump`; 4 had .93). On his first six maps a Wakekeeper always has one of his dead beside him. "Easy" now reaches to half a tier under your strength, not one (`MIGHT.CUT`).

Characters and maps never used before (J=60 to 63; ordinary Tallymen also 64 to 67), the same ones before and after, planned, level with the map, tiers 8 to 16. Maps won in %.

| | Careful | Ordinary | Careless |
|---|---|---|---|
| Before | 86 ± 4 (120) | 61 ± 4 (144) | 25 ± 5 (120) |
| **Now** | **86 ± 3** (120) | **60 ± 4** (144) | **20 ± 4** (120) |
| No plan, now | 49 ± 5 (120) | 20 ± 4 (120) | - |

| Planned, careful, before > now | Tallyman | Wrecklight | Steeplejack | Smuggler | Wakekeeper |
|---|---|---|---|---|---|
| Won, 24 maps each (± 7 to 10) | 83 > 88 | 83 > 83 | 79 > 83 | 92 > 88 | 92 > 88 |

- These maps are harder than the ones before (86 where those gave 91), so there was less room than it seemed.
- Life lost a map, the same maps: careful +10 ± 4 points (136 > 146), ordinary +3 ± 4. Real choice: careful 27 > 28 (+2 ± 1), ordinary 24 > 27 (+2 ± 1). **A small step, not a different game.** Whether three bells worry a person now, no bot can say.
- Slope, ordinary, J=68, 69, 30 maps a tier (± 3 to 9), tiers 3 to 9: before 97 80 83 60 73 73 80, now 97 80 87 70 80 63 70. Together +0 ± 3 won, life lost +8 ± 2.

**Guard for one breath** (tier 12, share of a life bar, 39 to 41 characters a card; `tools/guard.js`), mean and, where a place works in full: Sea Wall 73 > 52 (95 > 63), Shutter the Lamp 63 > 48 (115 > 77), Shroud 64 > 45 (82 > 55), Collar Up 41 > 29 (61 > 41), Stand Fast 40 > 29 (53 > 36). Without a place nothing changed. It is still 133 for the best Shutter seen and 115 for the best Collar Up.

**The words**, careful, 510 maps with and without a plan, tiers 2 to 16: easy 95% won, a fair match 79 (T 4-5 82, T 6-7 85, T 8-9 77, T 10-12 80, T 13-16 66), hard 43, beyond that 6. With the old border, fair meant 83 and was 92 for a tier just under you. The figure itself is as it was.

**The first eight maps** (`tools/first8.js`, 64 maps a class, the same careers before and after). Life lost is a map's, maps 3 to 8, 100 = a full bar.

| | Tallyman | Wrecklight | Steeplejack | Smuggler | Wakekeeper | All |
|---|---|---|---|---|---|---|
| Careful, won | 100 > 100 | 100 > 100 | 100 > 100 | 100 > 100 | 98 > 97 | 100 > 99 |
| Careful, life lost (± 3 to 8) | 21 > 28 | 16 > 22 | 7 > 17 | 24 > 20 | 26 > 30 | 19 > 23 |
| Knows two cards, won (± 2 to 5) | 95 > 83 | 94 > 78 | 70 > 73 | 72 > 73 | 34 > 50 | 73 > 72 |

- Half of a careful beginner's maps 1 to 8 are at tier 1, which was left alone. So the gain is small.
- **Why the two-card Wakekeeper lost**: not his life (48 for 40 gave 31% where 40 gave 38, 32 maps). The bot must play one of the two cards he was offered, and mostly ends with a pair without Raise Husk. Without it he won 8 of 46, with it 14 of 18, and 66% if told to play Raise and Toll. His other cards are made to serve his dead. A free first Raise did not help (28 where he had 34): who does not play it does not play it for nothing either. One who stands there anyway: 52, and 50 with the harder blows. He is still the last of the five, and will be as long as somebody plays him without his dead.
- For good, not only on the first six maps, it gave a grown one +12 ± 6 careful and +8 ± 8 ordinary, and he is the strongest class already.

# How the Din and footing got their shape
With characters of 12.1, before places worked and before a square was free as it opens. `±` is one standard error, from map to map. Fresh maps meant fresh then.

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
- Bosses were under 6 turns still.

## 6. How far to trust it
- `greed.js` picked the gentler line and judged it on the same play-outs, so it took luck for skill. `weigh.js` judges on others and also judges the same line twice. With 4 play-outs that alone gave 14 to 19% of turns "saved"; with 16 (`SEEDS=16`, used above) 8 to 9%. So the 15% of trades are partly noise in both versions; the difference in "doing the most is right" is not.
- The one-turn measure has no play-outs and no noise of that kind, but it does not see what a line is worth later.
- Three values of what the bot thinks a loud turn is worth (`DINW` 0, 6, 14) gave 93 to 98% won on 45 maps: no clear best. 6 stays.
- `flood` and `wakesAt` in `fight.js` are quicker, same results on the same luck: about 15% a map. Always run with `--max-semi-space-size=64`: that saves more.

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
