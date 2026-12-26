# 10.0: progress
Read BRIEF.md (note the change in section 11: a forced reset, no conversion), DESIGN.md, TABLES.md, CONTRACT.md, then this. Everything is on `next`. The live game is 9.0 and is untouched (branch `release-9.0`).

## Where it stands (26 Dec 2026, evening)
Stage A is under way. Nothing is released.
| Part | State |
|---|---|
| Rules: `fight_data.js`, `fight.js`, `shore10.js`, `build10.js`, `run10.js` | Work, all five classes. `node studio/ten/tools/smoke.js`: 466 fights, every card, rig, line, Named item and place of the tree, no wrong figure |
| Bots and gates: `studio/ten/tools` | `gates.js`, `career.js`, `par.js`, `fit.js`, `scale.js`, `plans.js`, `tables.js` |
| Critic on paper | asked, not back yet |
| Fight screen (`studio/ui/work/c.js`, `fight.css`, `studio/fx/src`) | being built |
| Engine under the town, charts, harbour, money, saves | being built |
| Gear, Skills, Hired hand, Tree screens (`b.js`, `tree.js`) | next, after the critic |
| Two cold players for stage A | after that |

## Next
1. Put in what the critic found. 2. Gear, Skills, Tree screens. 3. Join, play it in a browser, two cold players at 690x735. 4. Pass stage A's gates or change the design. 5. Stages B, C, D as in the brief.

## Decisions
- 26 Dec, Matt: forced reset. SAVE_GEN 10, nothing converted, old drawers left alone.
- See also the list at the end of DESIGN.md.

## Numbers against the gates (bots, Tallyman, stage A's monsters)
| Gate | Asked | Now |
|---|---|---|
| Attack only, Guard only, step and attack | under 15% | 4, 6, 7% |
| One-turn planner, fair | 85 to 93% | 88 to 96% |
| Hard | 50 to 70% | 55% at +2, 34% at +3 |
| Without Guard cards / without walking | 15 points worse | 13 / 36 |
| Shared plays between two builds | under half | 42 to 44% |
| Five tiers up | 2 inputs a kill, 8 turns | 2.0, 7.0 |
| Tier 16 | map 60 to 80 | map 54 to 61 |
| Something better to wear | 2 in 3 to tier 4, 1 in 3 to 16, 1 in 6 to map 150 | 80, 67, 43, 43, 31, 31, 25, then 18, 4, 1%: **fails after map 80** (needs charts beyond tier 16) |
| No finds at all | stops before tier 6 | reached 7: **fails** |
| End turn is right | 100% of 2,000 | all of about 800 turns |

## Known faults
- The other four classes are not tuned: Steeplejack and Wakekeeper win nearly everything. That is stage B.
