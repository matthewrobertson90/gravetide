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
