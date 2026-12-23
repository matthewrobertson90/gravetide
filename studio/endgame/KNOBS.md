# Tuning knobs
Line numbers as of 22:13 on 23 December, before the balance merge of 24 December; search for the name if a file has moved on. Paths are under /home/claude/gravetide.


## Monsters, first things to turn
| Knob | Where | What it does |
|---|---|---|
| CURVE.life, CURVE.dmg | items_data.js:105 | A Husk's life and blow at the tiers listed (1, 3, 5, 8, 12, 14, 15, 16; any tier can be added); even growth between; past = growth per tier after 16. The main difficulty dial. More life widens the gap between good and random play and lengthens maps; more damage hurts both. |
| INTENT | items_data.js:108 | What each ordinary monster does: brute wind-up x, archer shot x, deacon damage per held card (hand), keeper heal % (mend), skitter swarm % and max, crab shell %. The q text repeats some numbers: change both. |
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
