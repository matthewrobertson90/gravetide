# Balance of 12.0: what the player has (28 Dec 2026)
Bots only, 14 tries a turn (few: a person does better), the same characters in both versions (`tools/kit.js`). "11.3" is commit caf3d25. All 12.0 figures are from before the bosses, shores and review branches were merged. One standard error: 3 for 350 maps, 5 for 60 to 120, 8 to 9 for one plan with 28.

## 1. Where it stands
| Wins at an even match | 11.3 | 12.0 as it came | with the changes below |
|---|---|---|---|
| All plans, 28 or 12 maps each (356) | 87 | 77 | 75 without the last three changes |
| Two maps a plan and tier (120, harder draw) | 83 | not run | 73 without the last Wrecklight change |
| Wrecklight, three plans (60) | 87 | not run | 68 before its last change, 83 after |

**Still under the target of 85 to 92.** Nobody has measured all fifteen plans with every change in at once.

| Other habits, 120 maps (12.0 before the last changes) | 11.3 | 12.0 |
|---|---|---|
| Two tiers harder | 36 | 32 |
| No Guard cards | 59 | 52 |
| Guard first | 18 | 15 |
| Only attacks | 3 | 0 |

By class at an even match, 11.3 > 12.0 before the last changes: Tallyman 72 > 69, Wrecklight 86 > 65, Steeplejack 93 > 90, Smuggler 88 > 73, Wakekeeper 93 > 80. The melee plans did not fall behind: Wall 64 > 64, Ledger 79 > 75, Clap 83 > 75, Yard 75 > 67, Back 83 > 75 (the last three 12 maps each, so noise). They were not touched.

## 2. Why the Wrecklight fell
| | 11.3 | 12.0 |
|---|---|---|
| Others next to a monster, on average | 1.1 | 0.4 |
| Others within two squares | 1.9 | 1.4 |
| Life a Wrecklight's own burning oil cost, a map | 0 | 14% |
| Life kegs and bursts cost, a map | 1% | 14% |
| Wharf maps won | | Wrecklight 3 of 8, Parish and Thunder 8 of 8 |

## 3. What was changed
| What | Why | Measured |
|---|---|---|
| Whatever goes over to "everyone next to them" reaches two squares: Runs in the Family, Goes Round the Village, Down the Line, Catching Cold, Splinters, Look Over There, Dry Coats, Pass It On | They stand further apart: it had lost two thirds of its worth | No clear gain in wins (73 > 71 of 140) |
| Turncoat takes a friend within two squares whom his blow can really reach | A friend stood beside only a third of them | Strikes that had to walk for it: 106 of 106 landed |
| Fire from your own cards does not burn you where you stand on oil. Walk into it and it does | Only the Wrecklight paid for oil | 65 > 73 (84 maps) |
| Shutter the Lamp 26 > 29, Wet Smoke 10 > 14 | Wrecklight | With life 56: 61 > 68 (84 maps) |
| Wrecklight's life 51 > 64, fire on the ground 2 > 3 Burn | Wrecklight | 68 > 83 (60 maps) |
| One fewer in a company at tiers 3 to 5 | Maps 3 to 8 of new characters | See 4 |
| Hatch: "you or anything of yours", as rods and decoys hold a lid too | Was not true | |
| Bodyguards does not count a keg. A hired gunner does not shoot kegs | Bugs (the same lines as in the review branch) | |

## 4. The first eight maps
| 60 careers | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|
| 11.3 | 100 | 97 | 82 | 78 | 90 | 93 | 87 | 83 |
| 12.0 before | 100 | 98 | 83 | 75 | 82 | 78 | 77 | 82 |
| one fewer at tiers 3 to 5 | 100 | 98 | 88 | 85 | 85 | 77 | 80 | 82 |

Maps 6 and 7 are still about ten lower. As the town really makes them (`early.js`, 32 maps a class) the careful bot won 94 to 100% in 11.3 and 97 to 100% in 12.0, but the Wakekeeper fell from 97 to 88 (one standard error 6). That was before the last changes, except the Wrecklight's 97. `EG.FIRST` was left alone.

**Watch:** with the last change the Wrecklight beats 23% of his first bosses in under three turns (6% before; 31 bosses).

## 5. Read and left alone
| What | Verdict |
|---|---|
| Knows the House, Off the Mark, Quick Feet | Work. Hold Still now costs two free squares, not one, for the same card |
| Any Tall Thing, Struck Every Year | Any Tall Thing jumps as often as there is Shock, not to everybody. Struck Every Year hits up to eight. Both left strong |
| Heavy Air with Earth It, Warm Hands, Bad Air | Count up to eight, not five: more Guard. Left |
| Rules at the start of a fight | Reach those awake, not those who come later |
| Kills that give breath or cards, Rush | All have a limit. No turn without end: at most 18 cards (11.3: 17). Over before anybody acts: 0 to 9% (11.3: up to 31%) |
| Rods and decoys on hatches | Hold the lid down. Meant as an answer, left |

## 6. Dangers (60 maps, tiers 9 and 13, 72% without)
Bad Gas 63, In a Hurry 58, Early Tide 70, No Queue 73. Their marks (`s`) can stay. The others were not run.

## 7. Proposals, not made
| Change | Wins | Life lost a map |
|---|---|---|
| None (120 maps) | 69 | 132% |
| `SHORE.PAR` blows .45 .55 .7 > .40 .47 .60 | 71 | 114% |
| `SHORE.PAR` life .55 .8 > .48 .70 (file, main) | 73 | 113% |
| `T10.pinch` 1.5 > 1.25, `pile` .25 > .15 | 69 | 120% |
| Blows and life together (73 maps, 64 without) | 73 | 113% |

The last row also has one fewer at tier 5. The Drowned Deacon strikes the last blow far more often than in 11.3 (new characters: 8 > 21 to 25 of their defeats): fewer of them in a company is worth trying first.

Ordinary packs (`mobs.js`, 15 maps a tier): even match 6.1 turns, 42% of life a pack; three tiers over it 4.8 turns, 14%.

## 8. As released
A careful bot (40 tries a turn, `classes.js 2 40`): even match 92% won (120 maps, standard error 2 to 3; Tallyman 88, Wrecklight 88, Steeplejack 100, Smuggler 88, Wakekeeper 96, each 24 maps, so about 6 either way), two tiers over it 58% (90 maps; Tallyman 61, Wrecklight 39, Steeplejack 56, Smuggler 72, Wakekeeper 61). Ordinary companies at tier 11: 5.5 turns, 39% never touch him, 23% of life a company. The first eight maps of new characters with the quick bot: 100, 100, 87, 93, 80, 87, 77, 80%. Bosses 93%, 7.2 turns. `SHORE.GROWN`: life of a company from tier 4 on, all of it from tier 7. `T10.blowAt5` 2.55, `growB` 1.24. Judge with 40 tries: with 14 to 16 the bot plays far worse than a careful person.
