# Tallyman (`reaver`) in 12.0
**Bad news first.** No whole map was played on the screen: with six browsers open my page crashed twice for want of memory. I played four full turns on the screen (tiers 10 and 11: Wall before and after, Yard) and about six in text with the same rules, far short of the three maps asked for. Marks for "one more map" are therefore a guess. The Wall reaches 75, not 78, with the usual shallow bot.

## Research used
- [How Slay the Spire is balanced](https://gamedeveloper.com/design/how-i-slay-the-spire-i-s-devs-use-data-to-balance-their-roguelike-deck-builder): figures say what is weak, players say what feels bad, and decks in a game for one need not be equal. So I lifted only the Wall and cut nothing.
- One more page (Into the Breach) could not be read. Nothing here rests on it.

## Is standing fast still worth it?
**Not when it came to me, yes now.** Three things broke it: a cross left you Exposed even when Guard took all of it, two on opposite sides hit half as hard again, and the step out of the cross threw away the Guard, although Rooted speaks of walking a square. Deacons did 26% of the damage blows did to the Wall's life (Yard 12%, Ledger 6%).

**The Wall is hard to play more than weak.** On the same 32 maps before any change, the bot won 22 with 16 tries a turn and 30 with 60. The strong turns are long: Boathook, Last Call, two Guard cards, then Keep the Count.

**Shoves** feel good into water. I played none into a keg, and into a grate they do nothing. The preview shows who drowns. But drowning somebody did not count for Note the Sound and Splinters, so the best shove paid the least. Now it counts. Captains do not drown (they are rare): the preview says so in time.

## Before and after
Even match unless it says otherwise; same characters and maps; difference with its standard error.
| Plan | Tries | Maps | Before | After | Difference | Life lost a map |
|---|---|---|---|---|---|---|
| Wall | 16 | 64 | 55 | 75 | +20 (6) | 34 points less |
| Wall | 40 | 40 | 88 | 98 | +10 (6) | 42 points less |
| Wall, two tiers over | 16 | 48 | 13 | 29 | +17 (7) | 7 points less |
| Yard | 16 | 48 | 77 | 83 | +6 (5) | the same |
| Ledger | 16 | 48 | 81 | 79 | -2 (6) | the same |
| Yard, two tiers over | 16 | 32 | 31 | 34 | noise | the same |
| Ledger, two tiers over | 16 | 32 | 38 | 38 | none | the same |

Yard and Ledger at an even match ran with a stronger Dig In that is no longer in; neither plays it. Their rows two tiers over it are from before Third Coat. "Before" at an even match for all three: 71 of 100 (144 maps).
**Watch:** a bot that thinks longer now wins 98 with the Wall and won 93 to 95 with the others before. A good player will find an even match easy, and two tiers over it is his real game.

## Changes
| What | Now | Why |
|---|---|---|
| Rooted | The first square you walk in a turn costs you no Guard. Walk no further and Guard up to your full life does not halve | A way out of a cross or a net for the price of your free step |
| Third Coat | As before, and a blow your Guard stops whole leaves nothing on you | Answers crosses, nets and hounds. Every Wall from tier 9 on had it |
| Stand Fast | 30 Guard. Until your next turn nobody catches you between two | Standing in the middle is the class. Also keeps it useful beside Sea Wall |
| Note the Sound, Splinters | Deep water counts as something you shove them into | See above |
| Open the Book | A captain also takes his Bleed at once, as a boss does | Boathook, Sweep, Book: a way to the captain for the Ledger |
| "Broad" on Stand Fast (item line) | Keeps the rest of the card's text | It overwrote the new sentence |

The first three were measured together, not one by one. Rooted and Stand Fast alone gave +10 (7), Third Coat the rest.
In play: the same six cards at tier 9 ended turn 2 with 14 Guard and Exposed before, 66 Guard and clean after.
**Considered:** Last Call within 3 (Spread Net would no longer fit it, and saved characters have it there); more Guard at the start (Up Before Them is in most plans of all classes); a drag on Sea Wall (not needed).

## For whoever merges
- `studio/ui/work/c.js`: one condition, so that a step with Rooted no longer says "leaves n Guard behind". Built, not seen on the screen. `ui.js` must be built again.
- The Yard's stones are also in the plans Clap, Puppet, Decoy and Burial, so drowning pays there too. Not measured.
- `smoke.js` and `companies_rules.js` all well. `fixes.js` fails 2 checks ("they run"), the same two without my changes.

## Left alone
Yard and Ledger figures, Sweep, Boathook, Sea Wall, Keep the Count, Hooks Outward. Single stones, rigs and named items were read but not measured one by one (`pieces.js` was too slow with this load).

## Proposals for shared things
| What | Figure | My view |
|---|---|---|
| Dig In (anybody's) 4 > 8 Guard | Wall 72 with it, 75 without | No gain in wins. At tier 13 it gives 10 to 17 Guard against blows of 79, so it reads as a trap. Raise it for feel only |
| One for One: Might once a card, not for each who falls | `T10.grudge` 2 > 1: Wall +2 (2) | One Keep the Count killed five and gave the rest 125 Might each at tier 13. It punishes the best turn the class has. Worth doing for feel |
| Crosses in half as many companies (`T10.spoil`) | Wall +2 (5) | Not needed now. Deacons still strike the last blow in 11 of the Wall's 16 defeats |
| Grates | none | Shoving one of theirs onto a grate does nothing. It could hold the lid down |

## Marks (from four turns on the screen)
Clarity 9, tension 8, choice 8, power 9, combinations 9, one more map 8.
