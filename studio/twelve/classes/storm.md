# The Steeplejack in 12.0 (28 Dec 2026)

**Open:** two tiers over him he now wins 18 to 25 in 100 (34 to 41 before, aim 30 to 50). At tier 11 Thunder still loses only 19% of his life a company (aim 22 to 35), and both plans go untouched in 47% (aim 45 at most). At tiers 8 and 14 Arc won 67% in `mobs.js`.

## Was it the same turn every time?
Not the cards: the thinking bot's commonest opening three (by kind of card) was 7% of turns. A rote bot (two blows, then the Belt) won 1 of 16 maps with Thunder, 4 of 16 with Arc, 7 of 16 with Clap, against 14 of 16 each when thinking. The **result** was the same: Heavy Air put Shock on everybody, any card jumped to anybody for double damage, and half the company was dead before it acted. Win rate hid it.

## Before and after
`mobs.js`, 14 tries, same characters and maps. Three characters a plan and tier, so the error is larger than the count says: about 8 points for "untouched", 9 to 11 for wins.
| | Turns | Untouched | Life lost | Never struck | Won |
|---|---|---|---|---|---|
| Arc, tier 11 (43 companies) | 4.4 > 5.4 | 65 > 47% | 10 > 31% | 89 > 75% | 89 > 78 |
| Arc, tiers 8 and 14 (42, 40) | 4.0 > 5.0 | 83 > 30% | 7 > 34% | 91 > 74% | 89 > 67 |
| Thunder, tier 11 (43) | 4.6 > 5.5 | 65 > 47% | 8 > 19% | 76 > 67% | 100 > 94 |
| Thunder, tiers 8 and 14 (42) | 4.9 > 5.9 | 55 > 48% | 15 > 22% | 74 > 70% | 89 > 83 |
| Clap, tiers 8, 11, 14 (84, 62) | 5.6 > 7.0 | 38 > 29% | 33 > 40% | 72 > 65% | 78 > 78 |

`kit.js`, tiers 5, 9, 13, 16, 56 maps each, one standard error 5 to 6:
| Won | Arc | Thunder | Clap |
|---|---|---|---|
| Even match | 79 > 79 | 86 > 79 | 80 > 84 |
| Two tiers harder | 41 > 18 | 34 > 21 | 34 > 25 |

## Changes
| What | Why |
|---|---|
| **Shock** (the word): a card jumps to nobody twice. From its third jump on it does half, except to a boss or captain, or to whoever stands in shallows or next to a rod | One card hit the same body again and again. The chain still runs through everybody once |
| **Any Tall Thing**: any distance as before. First to a boss, or whoever stands in shallows or next to a rod, and only on them from behind; then to a captain. Alone, it strikes the same one again in full, not half | Double damage now has to be set up with place or a rod. Before, distance did not matter at all |
| **Heavy Air**: 2 Shock on the boss or captain, or else on whoever has most life (was 1 on everyone awake) | Turn 1 was a free salvo. Now it asks whether to go for the captain |
| **Weather Turning**: 1 Shock on everyone next to you or to a rod (was everyone awake) | Where you and your rods stand decides the next turn |
| **Quick Feet**: a free square on a kill, once a turn (was: on leaving Shock) | It was a free escape every turn |
| **Live Wire**: as third card or later, behind you too | An answer to being caught between two, and a rival to the Belt for third card |
| **Thunderclap**: as third card or later, shoves one more | The same, for Clap |
| **Thunderhead**: also 10 Guard | A two-breath card left Arc open now that fights last |
| **Double** on Safety Belt: 20 more Guard as third card, not 28 | It stopped nearly a whole turn's blows (82 Guard on 102 life at tier 9) |

Tried and dropped: a rod that draws everyone within 2 a square closer (pulled them out of their blows: shorter, safer fights); captains hit from behind at any distance (two cards and Thunder killed one at the far end on turn 1); no Guard on the rod (nothing gained); only the first jump whole (Arc 57%); Earthed 3 > 4 Guard (nothing).

## Played by hand
Most of it in a text board on the real rules, not on the screen: the machine was too full for the browser. On the screen: the cards, setting out, and the jump preview, which shows the weaker later jumps correctly. No whole map was played to its end by hand.
- **Best turn (old rules):** rods on both sides of a captain and a Deacon with two Thunders stored: 45 on one, 30 on the other. Pure place, and it should stay.
- **Same opening, tier 11, Arc:** Stormleash, Split Volley, Belt killed the captain and three others of seven. Now three die and the captain stands at 21 of 67.
- Clap, five orders of one hand: 44 to 111 life left. Order matters most here.

## Left alone, and why
- Charged Rods: 70% of the bot's stored strikes hit nobody (6% of Thunder's damage). A person can aim them, and widening them would end the puzzle above.
- Split Volley is shared. It killed six only through the jumps.
- Named items were read, not measured. Single stones and cards: the run was too slow and its base (9%) too weak to conclude from.

## Research that changed a decision
The makers of Slay the Spire 2 welcome broken combinations and cut a card once it makes other strategies pointless ([GamesRadar](https://www.gamesradar.com/games/roguelike/slay-the-spire-2-devs-want-you-to-break-the-game-as-thats-part-of-the-fun-of-deckbuilders-and-if-somethings-busted-they-can-do-one-of-their-favorite-things-nerf-cards)). Hence: the chain stays, its free setup goes.

## Proposals for shared things
- The Shock word and the two "third card" lines are in `fight.js` and `fight_data.js` (`T10.jumps` 2, `T10.later` .5). Other classes with Bottled Storm or a Shock line meet the weaker jump too: not measured.
- If two tiers over him should be winnable again, ease the harder map rather than give the jumps back.
- Arc and Clap never carry a rod, so the signature does nothing for them. Ask Matt whether he should start with one.

## Marks (new rules, my own)
Clarity 6, tension 7, choice 7, power 8, combinations 8, one more map 7.
