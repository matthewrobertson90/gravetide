# Round 1: the Smuggler ranks the three formats
**What I played.** Shore: tier 3 by hand to the boss, tier 8 through three packs and into the fourth. Wreck: tier 3 one room, tier 8 two rooms. Road: tiers 3 and 12, about 2 and 5 turns. Bots finished the boss of shore 3 and wreck 8, and most of both roads; shore 8 and wreck 3 broke first (see the warning).

| | a real choice | b running a map | c my moment | d set-up, pay-off | e reads on a phone | f one more | total |
|---|---|---|---|---|---|---|---|
| **1. Shore** | 8 | 9 | 10 | 9 | 5 | 9 | **50** |
| **2. Wreck** | 6 | 6 | 8 | 7 | 9 | 6 | **42** |
| **3. Road** | 7 | 5 | 5 | 5 | 8 | 5 | **35** |

My own idea wins, but it is too kind: I lost no life on either shore while playing by hand.

## Best and worst
**Shore, best.** Tier 8. A rare nurse asleep behind a causeway wore a weapon. My dog plugged the gap, she broke through with 953 damage marked, and two hidden cards, a step aside and the poison finished her. I wanted that fight because I could see her weapon.
**Shore, worst.** The window scrolls in the middle of a fight. Twice the square I aimed at had become another one: a wrong tap on a phone. Also, my Gunner woke a pack I was setting up on.

**Wreck, best.** The plan. I read "3 Lost Keepers, vault" and planned a route. The board never scrolls and is the clearest of the three.
**Wreck, worst.** Doors. Stepping through one dodges every blow, and the pack arrives a turn later, clumped round the door and not ready to strike. I killed five that way for nothing. Another door woke a pack as I walked in, with no warning. And two rooms were enough: I went to the boss, and the bot won in 17 turns.

**Road, best.** The fork: "a shrine" or "a rare leader and his guard".
**Road, worst.** The next pack appears awake with blows already marked, on the breath you had left.

## What the shore must take
- **From the wreck:** a window that stands still in a fight, and a small plan of the whole shore with what each pack is and wears.
- **From the road:** the fork's plain two-line choice, at the place where the shore splits.

## Rule changes, in order
1. **Lock the window while anybody is awake.** If you reach its first or last row, slide it 3 rows, after your turn ends.
2. **Waiting must cost.** I ended three turns with nobody awake, and two hidden cards grew by 120%. One hit four sleepers for 8,200 each; the second all but finished a tier 8 pack of five before it moved. Contraband should grow at most once while nobody is awake, and that turn costs one row of tide.
3. **Steady tide.** It jumped 3 to 7 rows in one turn at tier 3, and 1 to 5 at tier 8. Make it at most 1 row a turn, from turn 6.
4. **Crew leave sleepers alone** unless you send them.
5. **More danger once they wake.** Keep the turn they lose. Then one monster in each pack of four or more should go for you, not the nearest crew: my dogs soaked nearly every blow. From tier 5, one pack in three has a lookout with three lit squares, so the approach is a puzzle too.
6. **No repeats.** I crossed the same causeway in both maps. At least 14 shapes, none twice in a map, and one in four with a second way in.

If the wreck lives on as side places: a door costs your turn, whoever follows arrives ready to strike, and nobody sleeps within 3 squares of a door.

## A warning about the numbers
The good bot plans on a copy of the fight, but `clone` in `tests/careful.js` does not copy `C.W`, the map itself. So its pretend turns move the real one. Twice in mid-map it crashed (`endgame.js` line 237) and left the map wrong: the window jumped to the boss's end, and in the wreck I stood in another room. **Do not trust any good-bot numbers for shore or wreck until that is fixed.** The road has no `C.W`.
