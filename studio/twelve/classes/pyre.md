# The Wrecklight in 12.0 (28 Dec 2026)
**Oil and barrels: a joy for a person, a cost for the bot. Longer chains were the better cure; the extra life matters only on the first charts, and there it is needed.**

Not done: one map was played by hand (fuse, tier 10, before the changes) and one opening turn of a second (puppet, tier 12, after them), not three maps. Slow Fuse setting fire round the dead, and the new Walking Torch, have been measured and pass the tests but have not been watched on the screen. Tar Barrel's change was not measured alone.

## Research used
| What | Where | What it decided |
|---|---|---|
| Two figures for a card: how often it is taken, how often it is in a deck that wins. One that is hardly ever taken is "basically not a card" | [Slay the Spire's makers](https://gamedeveloper.com/design/how-i-slay-the-spire-i-s-devs-use-data-to-balance-their-roguelike-deck-builder) | Walking Torch made a character worse, so it was changed |
| Fire is fun when it spreads and combines, and when you can build so that it does not hurt you. It is painful when it runs out of your control | [PC Gamer on Divinity 2](https://www.pcgamer.com/uk/great-moments-in-pc-gaming-playing-with-fire-in-divinity-original-sin-2/) | Safety from fire as something you choose (a stone), not as a gift to everybody |

## Before and after
Bot, 14 tries, the same characters and maps in both (`kit.js`). In brackets one standard error of the difference.

| | Before | After | Difference |
|---|---|---|---|
| Even match, tiers 5, 9, 13, 16 (190 maps) | 66 | 75 | +9 (4) |
| - Slow Fuse (fuse) | 55 | 70 | |
| - Burn the Boats (fleet) | 72 | 77 | |
| - False lights (puppet) | 71 | 77 | |
| Life lost a map | 125% | 110% | |
| Only wharf maps (96) | 69 | 78 | +9 (4) |
| Two tiers over it (120) | 39 | 43 | +3 (4) |
| Tiers 1 to 4 (120) | 89 | 87 | -3 (2) |
| Bosses beaten in under three turns, tiers 1 to 4 | 0 of 107 | 0 of 104 | |

All three plans are still under the aim of 78 to 92. Fuse is the furthest off.

Ordinary companies at tier 11 (`mobs.js`): 5.1 turns and 30% untouched before (54 companies), 4.6 turns and 32% after (108). Untouched is inside the aim of 30 to 45, turns are 0.4 under the aim of 5 to 6.5. The numbers of maps differ, so the half turn is a hint, not a measurement.

## Changes
| What | Why | Effect |
|---|---|---|
| Pass It On reaches 3 squares, not 2 (`T10.pass`) | Only 1.4 others stand within two squares now, so the fire often died with its bearer | With Walking Torch and Tar Barrel, before Slow Fuse: +5 (4) over 168 maps |
| Slow Fuse: whoever goes up sets fire to every square round him. Not bosses | The weakest plan, and "they go up" did nothing to anybody. Now it lights friends, oil and kegs | Fuse 61 > 70, +9 (5) over 56 maps |
| Walking Torch: fire on the ground does not burn you | The stone cost wins. On oil I was shut in by my own fire and could not reach somebody I wanted to save | The stone on the wharf: -3 (2) before, +4 (3) now |
| Tar Barrel doubles the Burn on what it hits, once a turn for each, shared with Stoke | It had nothing to do with the class's fire | Not measured alone |

`smoke.js` expected 22 Burn next to a fuse and now expects 30: 3, 8 passed on, 2 from the fire, 2 from standing in it, then doubled.

## The two questions
**Oil and barrels.** On wharf maps the old game's bot won 69 with them and 79 with both taken away: they cost it 10 (5). By hand they were the best thing on the map. False Light drew a company round two kegs, Running Fire lit kegs and slick together, 84 to each of them, and most of an eight-strong company was gone in a turn. Later two Emberlobs on the kegs beside the hatches killed all three who came up. The preview says what each keg will do. The hard edge is one keg for 118 against 122 life: it is shown, but it leaves no room for a mistake.

**The extra life.** Life 51 in place of 64, everything else as now: -1 (2) at tiers 5 to 16. Life 56 at tiers 1 to 4: -4 (2), fleet 88 > 75. So it stays. The 23% of first bosses beaten in under three turns did not show up here. These characters are grown by `kit.js`, not by careers, so that figure is not disproved.

## Played by hand
Cinder Lock, tier 10, the wharf, fuse, strength 9.3. No life lost over the map.

| Fight | Turns | Life lost | Best combination | Turns with a real choice | Dead turns |
|---|---|---|---|---|---|
| The Glass House | 6 | 2, healed | False Light, Running Fire, two kegs and oil | 3 | 2, waiting for those who come later |
| The Gasworks | 3 | 0 | Burn passed on up to 116, Burn the Boats twice | 2 | 0 |
| The Town Council | 4 | 0 | Emberlob's shove turned the boss away, Burn 208 | 2 | 1 |

That is easier than "a fair match" should be. This character had both lines for Burn the Boats (costs 1, Burn stays) with Slow Fuse: Burn doubles every turn and is paid out every turn.

## Left alone, and why
- Burn the Boats that leaves its Burn, with Slow Fuse: very strong in my hands, but fuse is the bot's weakest plan. Watch it with real players first.
- Life 64 and 3 Burn from the ground: see above.

## Proposals for shared things
1. A keg does 17 times their blows to you. Try 12 for you only. Not measured.
2. A keg your own card sets off lights the oil under you and burns you, while the card's own fire does not. One rule for both would be easier to learn.
3. Once a monster has lit a fire in a fight, `S.foefire` stays on and your own ground fire burns for their figure, not yours (`catches`; `S.mineFire` is read and never set).
4. A Tar Barrel that spills oil would suit the class best. The picture of the ground is drawn once when a fight starts, so it needs the graphics too.
