# The Wakekeeper in 12.0 (28 Dec 2026)
**Bad news first.** The gain in wins is not proven (84 > 86%, one standard error 3). Ordinary fights are still shorter than the aim: Parish 5.0 turns and Burial 5.1, aim 5.5 to 6.5. No map was played to its end by hand: the browser starved with five players on two cores. Two tiers over an even match she won about half, just above the aim of 30 to 50, and that was not run again with the last figure of Drowned Kiss.

## Is it readable, and do her dead matter?
Yes to both. Her dead are teal, have green life and show with an arrow what they will do. The preview says "Cook falls" before you end the turn. Most crowded are the first two turns, when the company wakes round you.
| What her dead do (bots; before 72 maps, after 48) | Before | After |
|---|---|---|
| Share of all blows that land on them | 67 to 71% | 61 to 76% |
| Turns with Raise in hand and no place to use it | 20 to 27% | 10 to 13% |
| Hatches held down, a map | 0.04 to 0.17 | 0.44 to 0.88 |

So they already blocked. What they did not do was hold a grate: they walked off it, and one blow from below (51 on a Husk of 23) killed them.

## Changes
| What | Why | Instead of |
|---|---|---|
| Raise Husk and Pyrehound also come up out of a hatch within reach | A quarter of the time Raise was a dead card; an answer to hatches | Raising beside an occupied grave: takes away the puzzle of shoving somebody off it |
| One of the dead on a hatch when somebody is due stays there, strikes from it, and loses half his life a turn, not a monster's blow. An order sends him on | Two turns drown whoever is below; he can just do that alone | Nothing: before, he left or died |
| Shroud guards the dead within 2 squares of you, not all | Place matters: a tight group, or one sent far who stands alone | Less Guard for all (7, not 14): not measured on its own |
| Toll the Bell: they walk a square further for it | 3 or 4 in 10 of those called never got there | |
| Pile On: twice as hard with one of yours straight across from you, else half again as before | "Caught between", for her | |
| Open Grave: one of your dead can get up in the middle | Makes a place for Raise | |
| Drowned Kiss 6 > 7 | The Registrar was the weak plan | 8: first bosses down in under three turns 31% (18% before, 20% with 7) |
| A dark Raise card says "Stood on" when somebody stands on the grave | It said "No room". Not yet seen on the screen | |

## Measured
Same characters and maps. `kit.js`, 48 maps a plan, 16 tries, one standard error 4 to 6 (3 for all). `mobs.js`, tiers 8, 11 and 14, 30 maps a plan, 14 tries, one standard error about 7 for wins and 6 for "never touched".
| | Wins, kit | Wins, mobs | Turns a pack | Never touch her | Life lost a pack |
|---|---|---|---|---|---|
| Parish | 83 > 88 | 77 > 90 | 4.7 > 5.0 | 36 > 40% | 31 > 26% |
| Burial | 90 > 94 | 80 > 87 | 5.1 > 5.1 | 44 > 32% | 22 > 27% |
| Registrar | 79 > 77 | 73 > 83 | 5.6 > 5.6 | 34 > 29% | 41 > 36% |

- **Parish at tier 11:** the 67% untouched came from 15 packs. On 23 it was 52% before and is 38% now, at 4.8 turns (4.4).
- **Two tiers over, with Drowned Kiss 8:** Parish 60 > 54, Burial 54 > 63, Registrar 44 > 40, all 53 > 52.
- **New characters, first eight maps** (64 maps): 95 > 95. The fall from 97 to 88 did not show again; these maps already had the gentler blows.
- Registrar with Drowned Kiss at 8 won 88 in the kit. The step from 6 to 7 shows no effect there by itself.

## Single pieces (new rules, 40 maps each, bare character a tier under his own; one standard error 3 to 8)
Cover Me +8, Good Company +5, Two Shifts +3, Point Him Out, Hot Soup and Pile On 0, Last Orders -3. As a fifth card: Open Grave -8, Burial at Sea -10, Bone Choir -15. None is two standard errors from nothing. Named items were not measured.

## Played by hand
Previews on the screen for one company (Parish, tier 10, old rules until the last turn): 5 turns, no life lost, too safe. The rest on the same rules with the board as text, no pictures.
| Fight | Turns | Life lost | Best moment |
|---|---|---|---|
| Parish, tier 10, On the Double (old rules) | 8 | 105 of 136, 48 of it from hitting a keg beside me | Burial into two at once |
| the next company, not finished | 3 | 10 | Raised beside the captain five squares off, tolled, captain down |
| Burial, tier 11, Shields Up (new rules), not finished | 5 | 2 of 133 | Changed Places up to the hatches, raised one on a hatch beside the captain: captain dead, the one below drowned, in the same turn |
| Registrar, tier 9, Close Ranks (new rules), not finished | 2, then stopped | 80 of 93 in the first | Two from a Skitter's grave: from certain death to unhurt for one breath |

Nearly every turn had a real choice. Dead turns: two, chasing the last captain.

## Research
One page read, on [Summoners Fate](https://gamedeveloper.com/design/designing-unique-tactical-combat-mechanics-for-summoners-fate): short turns, no clutter of signs on the figures. It is why the new rules add no marks to the board. Searches on Into the Breach and Slay the Spire gave only titles, so nothing is taken from them.

## Left alone
- **Burial 94%** in the kit is over 92, but 87% in `mobs.js`. Not cut.
- **Bone Choir** looks weak (-15, one standard error 8). Making it stronger would shorten Parish, which is short already. First candidate next time: "and strike at once".
- **Hot Soup** hardly ever changes a result.

## For shared things
- **Early deaths** in lost maps are mostly by Shellback, Drowned Deacon and Husk in the first company. Fewer Deacons (BALANCE.md, 7) would help her too.
- **"Wake them"** put me in the middle of the company, with 80 to 130 life at stake on turn one. Starting at the edge would make turn one a choice.
- `tests/fixes.js` has 2 failures ("they run"). They were there before.
