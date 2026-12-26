# 10.0: progress
Read BRIEF.md (section 11 changed: a forced reset, no conversion), ENDGAME.md, DESIGN.md, TABLES.md, CONTRACT.md, then this. Work is on `next`. 9.0 is kept as `release-9.0`. 9.5 is this work, put live early at the owner's request; characters made in it must carry into 10.0, so SAVE_GEN stays 10 and the save only grows.

## Where it stands (26 Dec 2026, night)
| Stage | State |
|---|---|
| A, one class to tier 16 | Built. Two cold players. Gates partly met, see below |
| B, the rest | Built: five classes, 21 monsters, 13 bosses, 6 rivals, 20 dangers, shores, missions, aims, the way down. Not tuned between classes; four classes have had no cold player |
| C, the shell | Screens and encyclopaedia built. Still to do: the guided first session, sound for the new fight, links from the game into the encyclopaedia |
| D, release | 9.5 is live (26 Dec 2026). 10.0 not begun |

## Next
The order is in HANDOVER.md, which is also the prompt that starts the next session: clear at a glance (CLEAR.md), failing gates not about late finds, then the endgame (ENDGAME.md), then what players named, the shell, cold players for four classes, clean-up, release.
Done in 9.5's last hours: the sea loop back, seeds in every test, all five tabs opened by tests/town.py. `tests/places.py` did not finish within five minutes when last run and is not in release.py. The live pages answered on 26 December, but the live game was not played there: the same files were, on a local server.

## Numbers against the gates (bots)
| Gate | Asked | Now |
|---|---|---|
| Attack only, Guard only, step and attack | under 15% | 0 to 10% |
| One-turn planner, fair | 85 to 93% | Tallyman 79 to 85, others 87 to 94 |
| Hard | 50 to 70% | 38 to 40: **low** |
| Without Guard cards / without walking | 15 points worse | 4 to 10: **fails** / 36 |
| Classes at a fair map | within 8 points | 79 to 94: **fails** |
| Shared plays between two builds | under half | 38 to 49% |
| Five tiers up | 2 inputs a kill, 8 turns | 2.0, 6.7 |
| Tier 16 | map 60 to 80 | map 48 to 61: **early** |
| Something better to wear, to map 150 | 1 in 6 | falls below after map 100: **fails** |
| No finds at all | stops before tier 6 | 6.4: **fails** |
| End turn is right | 100% of 2,000 | every one so far; the full count not yet run |

## Cold players
1. New Tallyman, 8 maps, all won. Half his turns were real choices. "You will feel clever constantly and scared never." Early maps dull, a Shellback that ran away was the worst moment.
2. A finished Wall, 4 maps. Half at his own strength, nothing on a weak map. "Position mattered more than any card." Worst: mopping up with 581 Guard.
3. A half-grown Tallyman, 5 outings, asked nothing about the loop. He gave his own reasons every time: the chart because "a tier 4 win uncovers the Wreck", the way down because it was new, the shore because it had just come up, and next "a tier 5 win uncovers the Long Hide". Where to go 7, fights 6 (9 in the best, 3 where Guard and End turn won by themselves), one more go 8. Worst: Skills did not open (two functions had one name; fixed, and tests/town.py now opens every tab), and a mission that promised a Named item four times without saying it was a step of three (fixed).
What the first two caused is in DESIGN.md at the end.

## Known faults
- The fight screen lost what 7.0 made clear: who attacks whom, what it costs your square, your options, why a card is dark. CLEAR.md.
- Somebody who shoots can stay behind cover for ever if you do not go to him (seen once, 173 turns, Tar Pier). He should come looking after a few turns.
- Found by the third player and still open: Stand Fast with Hooks Outward wins easy fights by itself; the Wear, Keep and Sell buttons and a rig to choose start below the fold; figures over monsters in one column cover each other; nothing explains lures or Rough marks.
- The "never ends" of `tests/aims.js` was the bot giving up before a passage full of sleepers with nothing in reach; a player only has to step. Fixed in `bot.js`.
- `tests/account.mjs`: signing out or in while a fight is on still expects the old rules.
- Missions have no test that follows one through. The rope screen of the way down has never been looked at in a browser.
