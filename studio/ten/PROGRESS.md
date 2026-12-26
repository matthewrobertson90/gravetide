# 10.0: progress
Orders for tonight: TONIGHT.md (they replace the order in HANDOVER.md). Then BRIEF.md, CLEAR.md, ENDGAME.md, DESIGN.md, TABLES.md, CONTRACT.md. Work is on `next`. Kept: `release-9.0`, `release-9.5`. SAVE_GEN is still 10: characters of 9.5 carry on in 9.6.

## Where it stands (27 Dec 2026, 01:40)
| Piece | State |
|---|---|
| Clear at a glance | Built. Cold player: who, how much and from where right in all six stopped moments, two options in each. His row of answers gave the solution away ("I stopped thinking and looked for lose 0"), so it was rebuilt: a kind shows every way of doing it, none marked. Not yet judged again |
| Early balance | Done (BALANCE.md has the agent's table). Tiers 3 and 4: fair 85%, guard first 18%, attack only and Guard only 0%. Careers 83, 73, 75, 76% over maps 1-5, 6-10, 11-20, 21-30 |
| Guidance | The chart that moves you on is marked and always there; the harbour opens one thing at a time with one card |
| First session | A lesson a map that stands until it is done |
| Endgame | Built: floors refitted (finished builds: middle run ends at 19), stacked dangers fixed for each character, Bell Bronze, one of two Named items, blending, deepest floor of each build. Late finds 12 to 14% (asked 17): `tools/late.js` |
| Encyclopaedia | Opens from anything in town and in a fight; made again from the new data |
| Sound | Score follows the danger, held Guard and a deadly turn are heard. Nobody has listened to it |
| Missions, letters, badges, rope screen, accounts | Done, with tests (`tests/mission.js`, `book.py`, `town.py`, `account.mjs`) |

## Numbers against the gates (bots, 24 tries, 180 fair maps unless said)
| Gate | Asked | Now |
|---|---|---|
| Fair, all classes | 85 to 93% | 92 (before the last early changes) |
| Classes at a fair map | within 8 | 83 to 100: Tallyman low, Steeplejack high |
| Hard, +2 and +3 | 50 to 70% | 67 and 46 |
| Leaving out Guard cards | 15 worse | 21 |
| Tier 16 first won | map 60 to 80 | 40 to 75 (6 careers, late.js) |
| No finds | stops before tier 6 | 5.8 at map 45 (10 careers) |
| Something that changes the build, late | 1 in 6 | 12 to 14% |

## Next
1. 9.6 live. 2. The agent's middle and late findings (BALANCE.md). 3. Late finds, classes. 4. Cold players for the other four classes, on the new row of answers. 5. guide.js and other dead code out, HANDBOOK.md, NEXT.md. 6. Release 10.0.

## Known faults
- The boss screen of a boss who falls on turn 2 (the Kilnwife, cold player 1): bosses have about a third more life since.
- `tests/town.py` checks of Skills at 690x600 fail now and then when the machine is busy.
- Nobody has played it on a real phone but Matt; Safari and live sign-in are not checked.
