# Tuning knobs
Line numbers as of 22:13 on 23 December, before the balance merge of 24 December; search for the name if a file has moved on. Paths are under /home/claude/gravetide.


## Monsters, first things to turn
| Knob | Where | What it does |
|---|---|---|
| CURVE.life, CURVE.dmg | items_data.js:105 | A Husk's life and blow at the tiers listed (1, 3, 5, 8, 12, 14, 15, 16; any tier can be added); even growth between; past = growth per tier after 16. The main difficulty dial. More life widens the gap between good and random play and lengthens maps; more damage hurts both. |
| INTENT | items_data.js:108 | What each ordinary monster does: brute wind-up x, archer shot x, deacon damage per held card (hand), keeper heal % (mend), skitter swarm % and max, crab shell %. The q text repeats some numbers: change both. |
| INTENT, newcomers | items_data.js, second half of INTENT | Potman wind-up x .95 and turns caged 2; Eel Knot split .5, damage .62, times 2; Stoker heat 3, x 1.1/1.6/2.2, boom 90% of his life; Lamplighter 40%; Pallbearer 40%; Net 2 cards, x 1.3; Nurse grip 50%, 6 steps; Harpooner x 1 then .32; Cart x 2.5, crush 3 Husks; Ray 70%; Buoy 50% |
| MON.t, monHere, monAny | data.js | First tier of each newcomer, and who can turn up at a tier at home or anywhere |
| FORMS, formShare | data.js | The 16 formations (who, row, column, first tier, home) and the share of ordinary waves that use one (.5) |
| hpx, loose | engine.js nextWave | How far a wave's life is scaled to match the first nine (.8 to 1 loose, .7 to 1.25 in formation); share of monsters from elsewhere (.2, .3 above tier 8) |
| LEADERS, LEADT | data.js | The two named rare leaders and their first tier (9) |
| WHEEL, levy to grind | data.js | The Mill Wheel's 45 resistance and sides; the newer bosses' moves are in MOVES |
| care | items.js X.care | What the autopilot and the suggested square kill first |
| BRACE | items_data.js, above INTENT | Percent off every blow until the next turn, by breath kept when the turn ends: 40, 65, 80. The main reward for thinking; the End turn button, keyword and How to play read these numbers. The threat number over the life orb includes it |
| wound-up blows | engine.js takeHit, `sure` | Archer shots, Brute crushes and charged boss blows cannot be evaded or blocked |
| MON | data.js:298 | Life, damage, speed, spawn weight of each kind, as multiples of the curve |
| ent rarity multipliers | engine.js:280 | Life x1, 2.4, 6 and damage x1, 1.3, 1.7 by rarity |
| spawnBoss | engine.js:286 | Boss life = curve x (13 + 0.9 per tier) x 1.6 for gates, 2.1 for the Gravetide. Boss damage = curve x 1.7 |
| MOVES | data.js:339 | Boss blows (x), hits and charge turns |
| stone | items.js:8 | Stoneclad: % of its life taken off each hit. Same line: bench raise costs, hold cost, markW (weight of mark lines), lift (salt to lift an ink) |
| planWaves | engine.js:247 | Number and size of waves. Charts use EG.planWaves, waveN and sizeN in endgame.js |
| tideUp | engine.js:530 | Turns before the tide rises, and how fast |

## Player defence
| Knob | Where | What it does |
|---|---|---|
| ARMK | engine.js:151 | Armour formula a / (a + ARMK x hit), capped at 85%. Lower makes armour better |
| evaC | engine.js:152 | Evasion formula and 72% cap |
| minion soak | engine.js takeHit and power, items.js threat | 8% a minion, up to 48%. Change all three and the Raise Husk text |
| derive | engine.js:58 | Breath (4), cards (5), resistance loss per tier (4, up to 60) and caps, minion limit, Second Wind need (6) |
| collect | engine.js:44 | Base life and life per level, base evasion, ward recharge |
| leech | engine.js:443 | Leech cap: 20% of life a turn |

## Skills and classes
| Knob | Where | What it does |
|---|---|---|
| SKILLS | data.js:87 | base (spells) or mult (attacks) is the damage dial of each skill |
| SUPPORTS | data.js:127 | Support gems |
| RITES | data.js:107 | Rites: a and up per rank |
| CLASSES | data.js:157 | Starting stats and signatures |
| level growth | engine.js:85 | Spells x1.139 and attacks x1.05 a gem level |
| supSlots, gemRank | engine.js:38 | Support sockets and ranks (levels are in SUPL, tree_data.js) |

## Items
| Knob | Where | What it does |
|---|---|---|
| TIER_F | items_data.js:26 | Share of the best value each of the 8 tiers rolls |
| TIER_L | items_data.js:27 | Item level that opens each tier (69 = tier 16 map) |
| TIER_W | items_data.js:28 | Odds of the six open tiers, best first |
| AFFIX | data.js:205 | The 52 plain modifiers: value at best tier, weight |
| hybrid, conditional, card and mark modifiers | items_data.js:37 | The other 130: value, weight, tv for whole numbers. Four blocks, this one first |
| BASEW | items_data.js:75 | What each base leans towards |
| MAKES | items_data.js:84 | Make bonuses and odds |
| ITDROP | items_data.js:89 | Chance of a salted line |
| worked | items.js T | A piece worked on sells for its found price, or this share (.3) of its new worth |
| lines on a rare | items.js:39 | 4, 5 or 6 lines: 55, 32, 13 |
| UNIQ | data.js:224 | Uniques |
| CORRUPT | data.js:295 | What a Drowned Ember can add |
| drowned odds | items.js:62 | 45% gains, 20% changes, 35% nothing |
| PAYOFF | items_data.js:99 | Set-up and pay-off multipliers (1.6 to 1.9) |
| INKKIND | items_data.js:117 | 26 inks, a value for each of four grades |
| INKGW, INKSALT | items_data.js:116 | Odds of each grade; INKSALT below is their salt price |
| TINCTURES | items_data.js:92 | Tincture weights, biomes, salt |

## Seeing value
| Knob | Where | What it does |
|---|---|---|
| DEF, COND, BUILDS | items.js:112 | What each build wants from a line. Changes grades and who wants it. Rebuild the reference after any change to affixes or these: node items.js ref 8000 |
| CUTS | items.js:129 | Percentiles that start each grade |
| priceAt | items.js:131 | Salt price by percentile |
| UP, FLAT | items.js:270 | Guessed worth of conditional and card lines inside power(), which drives upgrade arrows and the bots' gear choices |

## Loot and economy (systems designer)
| Knob | Where | What it does |
|---|---|---|
| EG.T | endgame.js:20 | Letter pace, chart sustain, lure, ink, tinct, bossInk, mark, glass, ember, chest and fog rates |
| dropRates | engine.js:616 | Items, embers and gems per kill by rarity; what bosses, rivals and holds add |
| uniqP | engine.js:623 | Chance that an item is a unique |
| SALT | endgame_data.js:140 | Salt value of everything but rares |
| MARKET | endgame_data.js:147 | Mark-up, exchange spread, restock |
| DROPS | endgame_data.js:160 | Letters, charts, lures, glass by rarity |
| CHARTMODS | endgame_data.js:99 | Each danger and its payment |
| CPAY | items.js:150 | Payment by tier of a chart danger |
| BELL | endgame_data.js:63 | Toll prices and offers |
| MECH | endgame_data.js:47 | Base chance of each mechanic |
| SPRING | endgame_data.js:162 | Spring Tide life and damage (250, 90). The Harbourmaster's tier is in HARBOURMASTER (22) |
| EG.T.deep | endgame.js:20 | What each Fathom down adds to pay: items, rarity, uniques, letters, Kept chance |
| KEPT | endgame_data.js:170 | Kept numbers and drop chances |
| LETTERS | endgame_data.js:203 | Set sizes, weights, rewards |
| SOUNDINGS | endgame_data.js:321 | Atlas marks and costs |

## Passive tree and levels (tree designer)
| Knob | Where | What it does |
|---|---|---|
| mapsFor | tree_data.js:208 | Maps per level: the pace of points |
| usualTier, depthOf | tree_data.js:202 | The tier a level belongs to; the par bots use it |
| SUPL | tree_data.js:204 | Levels that open support sockets |
| MOOR | tree_data.js:35 | Moorings |
| PAGES | tree_data.js:211 | Bonus points from maps |

## The first twelve maps
Measured with `node studio/front/gk/curve.js` (notes at the top of the file), 24 December 2026, 200 runs a class, the first try at each map. Careless: random cards, never keeps breath. Sensible: best card, keeps 2 breath when a big blow is coming. All dials are in guide.js and act only on a salvor still going through the opening (`h.gd.s` below 10, tips on). Everybody else, and all monsters on charts of tier 4 and up, are as they were.

| Dial | Where | What it does |
|---|---|---|
| EASE | guide.js, GD | Monster [life, blows] on maps 3 to 6, on charts below tier 4. Now 3: .95 .95, 4: 1.3 2.3, 5: 1.25 2.3, 6: 1.5 2.4 |
| e in CL | guide.js, GD | A trade's own share of that. Wrecklight 1.2 1.15, Tallyman 1.15 1.1, Smuggler .62 .7, Wakekeeper 1.1 1.1, Steeplejack 1 1 |
| BAND | guide.js, GD | Shallowest and deepest chart tier after so many maps won. On a win, charts already in the case rise to the first number; new finds are held to the second. 4.1 means tier 4 with a 1 in 10 chance of 5. The strongest dial for maps 7 to 12, because tier decides nearly everything (careless wins 99% at tier 3, 84% at 4, 55% at 5 on maps 7 to 12) |
| shy in CL | guide.js, GD | The Smuggler's charts may stay one tier shallower from map 7 |

Before: charts hung about at tiers 1 to 3 to the end, so every map after the eighth got easier.

| Map | Tier | Careless won % | Sensible won % | Careless under 40% life, % of maps | Sensible under 40% life, % of maps | Damage gained since last map, careless / sensible, after |
|---|---|---|---|---|---|---|
| | before, after | before, after | before, after | before, after | before, after | |
| 1 | 1.0, 1.0 | 100, 100 | 100, 100 | 3, 3 | 0, 0 | |
| 2 | 1.4, 1.4 | 100, 100 | 100, 100 | 0, 0 | 0, 0 | 45 / 45 |
| 3 | 1.4, 2.0 | 100, 99 | 100, 100 | 18, 54 | 1, 4 | 10 / 34 |
| 4 | 1.8, 2.3 | 97, 82 | 98, 98 | 22, 68 | 6, 22 | 87 / 86 |
| 5 | 2.1, 3.0 | 95, 79 | 100, 99 | 24, 89 | 4, 18 | 22 / 49 |
| 6 | 2.5, 3.0 | 92, 80 | 98, 97 | 30, 85 | 7, 19 | 23 / 27 |
| 7 (first ember) | 2.8, 4.0 | 90, 79 | 97, 96 | 29, 71 | 9, 16 | 24 / 29 |
| 8 | 3.0, 4.1 | 86, 69 | 94, 91 | 35, 75 | 16, 25 | 18 / 22 |
| 9 | 3.0, 4.3 | 89, 69 | 95, 93 | 29, 71 | 13, 24 | 21 / 27 |
| 10 | 3.1, 4.4 | 90, 75 | 95, 95 | 27, 63 | 13, 18 | 20 / 31 |
| 11 | 3.3, 4.9 | 91, 71 | 95, 96 | 27, 82 | 12, 19 | 23 / 32 |
| 12 | 3.4, 5.1 | 92, 69 | 97, 93 | 25, 63 | 9, 26 | 17 / 17 |

Tier is the sensible player's. Maps 3 to 12 by trade, after, careless / sensible: Wrecklight 81/98, Steeplejack 75/93, Tallyman 76/96, Smuggler 74/94, Wakekeeper 80/98.

Embers open after map 6 is won, so map 7 is the first one with dangers on the chart. Map 6 brings the first rips, holds and rivals.
Good player (tests/careful.js), after, only 25 runs a class: 98% of maps 4 to 6 and 97% of maps 7 to 12. Not run at 200.

Not on target: sensible still wins 97 to 99% of maps 4 to 6 (93 to 97 was wanted) and drops under 40% life in about one map in five, not one in three; more damage there pushes careless below 75%. On single maps a trade can still sit further than 8 points from the rest (careless Smuggler on map 7: 62% against 79%); averaged over maps 4 to 6, 7 to 12 or 3 to 12 none does. Blows on map 6 are heavier than on a plain tier 4 chart, so on map 7 each blow is lighter and the danger comes from life, numbers and the chart.

## How to measure
Set PARS=/tmp/x.json to reuse the par heroes while only monsters change. Delete that file after any change to items, skills or the tree.
- `node tests/value.js bots 200` loss, turns and ropes by tier, for a spam bot and a thoughtful bot, two gear steps down, at par and two up
- `node tests/value.js high 150 0,2` tier 16 calm, tier 16 with three dangers, and the gates; also the engine's own autopilot
- `node tests/value.js classes`, `skills`, `mods`, `inks`, `top`, `combos`, `appraise`, `projects`
- `node tests/items.js` and `node tests/rules.js` check rules text; `node tests/farm.js` the economy; `node tests/sim.js 1` whole careers
- Par gear: best of about 3 finds per slot at the tier's item level, level from tree_data.js, five or so more supports each few tiers (FINDS and par() in tests/value.js)
- Noise: 100 maps a cell is about plus or minus 4 points; `mods` and `inks` about plus or minus 10%
- `node tests/cls.js 24 8,12,16,16c,g` loss, turns and ropes by class for a careless, a quick thinking and a careful player. The careful one (tests/careful.js) plays each turn out in its head and is the only one that braces, so use it for anything about bracing. 24 maps a class is about plus or minus 8 points a class, 4 overall
- `node tests/career.js plan 150 1 3 /tmp/a.json` then `node tests/career_table.js /tmp/a.json` whole careers (also `spam`, `think`)
- The thinking bots raise the dead before anything else and use the tonic freely. Without that they play the Wakekeeper worse than chance
