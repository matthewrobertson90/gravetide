# Balance of 11.0 (27 Dec 2026)
Bots only, 14 to 24 tries a turn, before and after on the same seeds. One standard error is about 3 for 240 maps, 5 to 7 for one class, 12 for one plan. "Before" is commit 26f8942.

## 1. The climb (`tools/climb.js`): wins by map, new characters who play at their own strength
| Map | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|
| All, 60 careers | 100 | 97 | 92 | 88 | 87 | 93 | 92 |

| Maps 9 to 40 | Tallyman | Wrecklight | Steeplejack | Smuggler | Wakekeeper |
|---|---|---|---|---|---|
| Before | 47 to 67 | 73 to 100 | 80 to 100 | 73 to 100 | 78 to 100 |
| After | 73 to 100 | 70 to 100 | 80 to 100 | 78 to 100 | 73 to 100 |

Three careers a class (this second table was measured before tiers 3 and 4 were made harder). Tier 16 first won at map 56, 59, 61, 72, 73 (one career a class, same remark). `tests/ten.js`, whose player takes charts up to 1.5 tiers over his strength: 100, 97, 78, 73, 85 (before 100, 95, 68, 65, 83).

## 2. Finished builds
| | Before | After |
|---|---|---|
| Fair, tiers 5, 9, 13, 16 (240 maps) | 90 | 93 |
| Classes at a fair map | 83 to 96 | 88 to 98: Wrecklight 88, Smuggler 92, Tallyman 94, Steeplejack 96, Wakekeeper 98 |
| Two tiers harder | 57 (120 maps) | 66 |
| Classes, two tiers harder | 25 to 71 | 60 to 73 |
| Yard, fair / +2 | 88 / 13 | 100 / 56 |
| Round the Back, fair / +2 | 63 / 25 | 88 / 63 |
| Clap, fair / +2 | 94 / 63 | 100 / 63 |
| Fuse, fair / +2 | 94 / 88 | 81 / 69 (100 / 56 two runs earlier: noise) |

## 3. Turns a boss takes, tiers 3, 4, 5 (`tools/bosses.js`, few maps: error about 1)
| | Before | After |
|---|---|---|
| Tallyman | 6.3, 10.2, 8.5 | 6.8, 5.2, 6.6 |
| Steeplejack | 8.8, 8.5, 7.8 | 7.9, 6.7, 4.9 |
| The others | 3.8 to 7.0 | 3.7 to 5.5 |

## 4. Runaways (`tools/runaway.js`): a player who goes on for up to 40 acts a turn
| Characters | Packs dead before anybody acts | Most cards in one turn |
|---|---|---|
| Finished, fair, tiers 13 and 16 | 0 to 15% | 12 |
| Level 50, every stone that gives breath or cards back, Comes Back on every card, two tiers harder | 0 to 14% | 19 |
| The same, one tier easier | 0 to 29% | 18 |
| The same with three to seven powers and Named rules at once, three tiers harder | 0 to 27% | 22 |

No turn without end. Every rule that gives a breath or a card has a limit a turn, a card that costs nothing draws twice a turn at most, Comes Back works once: so no new limit was needed. Not played: real runs of the way down (their powers were tried on ordinary maps), and blends of Named items.

## 5. Habits (30 maps each, tiers 3, 4, 5, 6): Guard first, then everything
| | Before | After |
|---|---|---|
| Tallyman | 67, 43, 20, 13 | 57, 47, 17, 13 |
| Wrecklight | 87, 50, 10, 10 | 50, 30, 3, 10 |
| Steeplejack | 70, 27, 30, 33 | 40, 23, 30, 20 |
| Smuggler | 57, 20, 3, 3 | 10, 0, 0, 0 |
| Wakekeeper | 23, 7, 3, 7 | 7, 7, 7, 3 |

"After" also has the packs that spoil a class's habit, which this tool left out before; without them the gain is smaller. Every other habit wins 0 to 20% at tiers 4 and 5, and up to 35% at tier 3. **Still open: Guard first at tier 3 for the Tallyman and the Wrecklight, and at tier 4 for the Tallyman.**

## What was changed
| What | Why |
|---|---|
| Exposed left when your turn is over (Ada, Good Eye, Overreached) no longer fades in that same round. Chill and Weakened left on somebody who has just struck neither (Cold Iron) | Bug: they were gone before you could use them. Good Eye with Ada Finch lasts a turn longer, and says so |
| A guarded chest waits for guards who are off the board | Bug |
| On the Slate: the kill that wipes a mark heals 4% of full life. A mark never takes your last life | In one run it was what killed about a third of the beaten Tallymen |
| Tallyman: life 84 > 98, Stand Fast 26 > 30, Sweep 4 > 6 Guard, Boathook 6 > 8, Shoulder 4 > 7, Gravequake 9 > 12 and 8 Guard. Two of his three spoiling packs have no Deacon | Lost twice the life of anybody else |
| Shock with nobody near strikes the same one again for half. A boss bleeds with every blow he strikes | Long bosses |
| Wrecking Yard: a boss takes three shoves a turn, not one. Spun Round, Blind Side: whoever has his back to you at End turn is Weakened. Lean In 5, Splinters 6 | Yard |
| Nobody Looks Up also 6 Guard. Knows the House: walking does not make you bleed. Round the Back 14 Guard, Gutting Knife 9 | Round the Back |
| Settled 8, Is That All also 3 Guard, Put Your Back In 16, Mind the Edge also 6 Guard | Wall, Clap, Yard |
| Early bosses 60% of their life up to tier 5 (70% up to 4). Town Council 98 > 90 | Long bosses |
| Blows 14% harder from tier 5 on, tier 3 a quarter and tier 4 an eighth on top of the curve | Everybody had become stronger; Guard first |
| Safety Belt 16 and 10 > 15 and 9, its Double line 50 > 28. Thunderhead 7, Decoy 6 life, Shroud 17 and 14, Wakekeeper's life 40, Wrecklight's 51 | Classes closer together |

## Left over
The Mill Wheel (37%) and Saint Undertow (40%) are much harder two tiers up than the Dredger, the Bellringer and the Council (71 to 87).


# After the first two players (27 Dec 2026, evening)
Bots only. "Before" is commit b6c4004. One standard error: 3 for 240 maps, 5 to 7 for 60 to 100 maps, 10 for one plan with 16.

## 6. The first eight maps (`tools/early.js`: charts, Run and settle as the town makes them)
A careful bot, and one who knows only the two cards that beat bosses fastest (Guard with what is left). Bosses at tiers 1 to 5 beaten in under 3 turns:

| | Careful, before | after | Two cards, before | after |
|---|---|---|---|---|
| Smuggler | 42% | 8% | 69% (Round the Back and Gutting Knife 86 to 91%) | 11% |
| Wrecklight | 27% | 6% | 34% | 2% |
| Steeplejack | 27% | 15% | 23% | 5% |
| Tallyman | 14% | 7% | 13% | 1% |
| Wakekeeper | 28% | 19% | 12% | 0% |

The careful one wins 94 to 100% of these maps, before and after. Boss alone, every line and card somebody can find early (`FINDS=1`): Round the Back 75 to 85%, nothing else over 40%. At level 9, when it opens, 6%.

| What was changed | Why |
|---|---|
| A boss or a rival hit from behind by a card of yours turns to face you once all of it has landed, once a turn | A back has to be earned each time |
| The two choices after maps 1 and 2 hold no card that opens at level 9 or later. Somebody you save teaches none of those before level 7 | The trick needed a card seven levels early |
| Life of early bosses 60% > 65%, of the bosses of the first three maps 50, 70, 85% > 75, 85, 90% | They were also under 3 turns without any trick |

Turns a boss takes at tiers 3, 4, 5: Tallyman 6.8, 5.2, 4.8. Wrecklight 6.0, 6.8, 5.0. Steeplejack 7.5, 8.0, 5.7. Smuggler 5.8, 5.8, 6.7. Wakekeeper 5.5, 6.0, 6.0.

Round the Back and the Yard finished, fair / two tiers harder: with a bot that tries 24 turns 96 / 70 and 96 / 66 (before 95 / 70 and 98 / 50), with one that tries 14 88 / 33 and 83 / 43 (before 93 / 40 and 93 / 43). Neither needed more: at +2 the Back falls to Tidehounds in packs, not to bosses.

## 7. Guard first, then everything (120 maps each, tiers 3, 4, 5, 6)
| | Before | After |
|---|---|---|
| Tallyman | 60, 44, 35, 16 | 32, 21, 18, 8 |
| Wrecklight | 42, 8, 38, 34 | 29, 6, 30, 27 |
| Steeplejack | 47, 28, 23 | 36, 23, 12 (still just over 35 at tier 3) |
| Smuggler, Wakekeeper | 7 to 15 | 7 to 15 |

Every spoiling pack of the Tallyman now has a Deacon, with a bow, a harpoon or a net. The Wrecklight's third one is a harpoon and a cross, the Steeplejack's a shell and a cross. Up to tier 5 every second pack is one of these, after that one in three. No blow is harder. A careful bot on the same maps: Tallyman 92, 87, 88 (before 92, 90, 92), Wrecklight 65, 33, 70 (before 70, 45, 73).

## 8. Finished builds against a boss of their own strength (`tools/strong.js`, 15 plans, 12 bosses each)
| | Before | After |
|---|---|---|
| Median turns | 6 | 7 |
| Under 4 turns | 14% | 10% |
| He struck twice or more | 89% | 94% |
| The second player's Wrecklight, keepers of floors 9, 12, 15, median turns | 2.5, 3.5, 4 | 4.5, 7, 7 |

| What was changed | Why |
|---|---|
| Burn, Poison or Bleed takes half of a boss's full life at most at one time. Under half of his life he shakes off half of them, once | +4288 Burn |
| Slow Fuse: a boss goes up at half of his full life, loses that, and a quarter of that fire is left | With nothing left the Fuse won 35 of 48, with a quarter 39, before 43 |
| Stoke and Open the Book double each monster once a turn | The same four cards each turn |
| Pile On counts for your own hits only, as it says | It also gave the dead half as much again |

**Still open:** the Parish (Wakekeeper) beats a boss of his strength in 2 to 6 turns, under 4 in half of the fights (before 92%). One Shroud makes all three dead strike twice, and every blow leaves them Exposed. Clap (13 turns), Long Arc, Decoy and Yard (9 to 11) are over the 4 to 6 turns that were asked for, as they were before.

## 9. The deep floors
| Floor | 9 | 12 | 14 | 15 | 16 | 18 | 21 | 30 |
|---|---|---|---|---|---|---|---|---|
| A Husk's blow, before | 172 | 301 | 438 | 529 | 769 | 769 | 769 | 1118 |
| after | 166 | 231 | 285 | 316 | 351 | 368 | 396 | 490 |

Median full life at strength 16: 373, at 20: 506. Up to strength 13 nothing changed; after it blows grow by a tenth a tier, and both blows and life go up floor by floor, not in steps of the rounded number. Keepers have 80% of a boss's life, not 52%, and below floor 16 strength grows by a quarter a floor, not 0.15. One floor at a time, strength 16: floor 16 88% (before 79), 18 19% (21), 21 13% (4). Strength 20: floor 25 100% (88), 33 69% (75), 36 19% (44). From the top in one go at strength 16: floor 17 in the middle, before and after.

## 10. All plans (240 maps each, 14 tries)
Fair 88 > 90, two tiers harder 55 > 48. Fair by class: Tallyman 81, Wrecklight 83, Steeplejack 94, Smuggler 94, Wakekeeper 96. Two tiers harder: 35, 63, 35, 50, 56. A found line is now always for a card he plays, and the number for strength counts such lines, so a character of the same number has a little less of the amounts at that number. That is the likely reason for the second figure, not tested by itself. The climb (15 careers, 30 maps): 73 to 100% on every stretch before, 77 to 100% after.

`tests/people.js` fails now and then with one of 160000 checks (a monster on the square of the person in danger, or no way to them). It did so before as well: 3 of 5 seeds then, 2 of 5 now.
