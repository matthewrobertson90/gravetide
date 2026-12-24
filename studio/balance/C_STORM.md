# Storm (Steeplejack): what was built
Tests: `tests/storm.js`.

## Built
| Part | Rule now |
|---|---|
| Thunder | Every third card in a fight gives back 55% of what your cards did. The count carries over, does not move while everybody sleeps (unless the card hits), and waits when there is nothing to hit. Stoneclad does not weaken it |
| The debt | A monster that dies first passes half of what it owed to the nearest within 3 squares |
| Earthed | Each Thunder: barrier of 8% of life and ward, 16% beside your Rod, twice a turn |
| Stormleash | Base 20. Each jump 10% weaker. With nobody new it comes back for 30% until 4 strikes |
| The Rod | 1 breath, 3 blows, up to 3 squares away, never moves. Lightning jumps through it 3 squares each way, or is aimed at it. Thunder strikes everything beside it for 40%. Comes back after the fight |
| Thunderhead | 2 breath, 3 x 3, up to 3 away. The cloud stays until the end of your next turn and strikes for 60% with each Thunder |
| Thunderclap | New, 1 breath, hits and pushes everything beside you |
| The Caller | 2 breath, 30% |
| Class points | Long Count: Thunder one card later and 50% harder; Strike: first Thunder each turn strikes again for half. Copper Coat: barrier 75% bigger |
| Keystones | Wait for It (the paper's Hold Your Breath: cards 25% less, Thunder 120%), Quick Count (every second card, 45%). In place of Act of God and Count Aloud |
| Items | The Tuning Fork, The Late Bell, Struck Every Year, The Wet Coat, The Thirteenth Stroke; both trade lines |

**Steps:** level 1 Stormleash and Slipstream only; 2 Thunderhead; 3 Third Time; 4 Bell Boy; 6 The Rod; 8 Thunderclap; 14 The Caller.

`C.preview` includes the Thunder a card would land. `STORM.botHint` tells bots where a Rod goes.

## Changed from the paper, and why
- **The whole debt passing on** made one kill clear a pack (tier 8 in 9.5 turns). Half is enough.
- **Long Count at double, with Strike as "first skill twice":** one card cleared six at tier 16. Strike now belongs to Thunder.
- **Quick Count** is 45%, not 35%, which was worse than no keystone.
- **Earthed** became a barrier, not ward, and the Rod doubles it: that is the reason to stand on one square.
- **Dropped:** hand limit of 8 (it should be one rule for all classes, not mine) and "Every Other Sunday" (Quick Count does it).
- **"Of the Count"**: the stat `thunP` is there; loot decides on a row.

## Played by hand
Less than the brief asked. Level 1: the first pack and the start of the second, a bot finished. Tier 3: one opening. Tier 8: one pack. Tier 12: one pack. Tier 16: I only read the aim numbers for the Count build, and played one card of the Shove build before a bot took over. **Tier 5 was not played by hand, nor levels 2 to 10 in order**; bots played those.

**Best (tier 12):** a Rod dropped among three monsters stood in a rare Archer's line of fire and was the count's last card but one. The next Stormleash landed Thunder and all three died. Long Count was 70% then; it is 50% now.
**Worst (tier 8, bot):** a rare Brute with 275k life, Stoneclad, took about 90 turns. With Thunder through Stoneclad that map fell from 110 turns to 59.

## Measured
Bots, 15 maps a cell, while others were still changing monsters and loot. Trust big gaps only.

| Tier | Masher lost | Target | Thinker lost | Thinker's turns (want 13 to 20) |
|---|---|---|---|---|
| 1 | 0% | | 0% | 4.3 |
| 3 | 0% | 5% | 0% | 8.3 |
| 5 | 13% | 25% | 0% | 17.3 |
| 8 | 13% | 45% | 0% | 19.7 |
| 12 | 13% | 60% | 0% | 19.1 |
| 16 | 33% | 70% | 0% | 16.2 |

**Masher losses miss the target from tier 5 up.** Monster blows are not mine, and they moved between runs (tier 8: 2,150, then 1,000).

Builds at tier 12, thinker's turns, 10 maps each: plain 17.1, Thunderclap 17.5, without the Rod 16.7, Wait for It 13.5, Quick 15.8, Fork 14.8, Bell 15.6, Wet Coat 15.7, Thirteenth 13.2. **The Rod does not yet show as a gain for bots**; by hand it felt decisive. Struck Every Year's rule is unproven (only measured on a far better weapon).

## For others
1. **Rares:** a rare Brute at tier 8 has 31 ordinary lives. The target is 8 cards.
2. **Tiers 1 to 4 are too quick:** a bot career finished tier 4 maps in 5 to 9 turns, at level 17.
3. **First map:** the first leader can be a Shellback, whose shell blunts a new player's only attack.
4. **Crits:** a typical tier 16 storm crits nearly always, from tree and gear.
5. Shared tests: `tests/board.js` fails 31 of 66 (mostly 6 x 6 squares), `tests/tree.js` 3 and `tests/items.js` 1. I fixed only the one that was mine, a name used twice.
