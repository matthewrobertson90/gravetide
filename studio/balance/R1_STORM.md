# Round 1: storm

**Played by hand:** shore at tiers 3 (to the boss's second turn), 8 (three packs), 12 (one). Wreck at 8 (two rooms) and 3 (to the boss). Road at 3 (two packs) and 8 (one). A bot played on from there. Shore is my own Climb, so allow for bias. I do not miss my Yard.

| | Shore | Wreck | Road |
|---|---|---|---|
| (a) Every turn a choice | 7 | 7 | 5 |
| (b) Running a map | 9 | 7 | 4 |
| (c) Storm has its moment | 8 | 7 | 7 |
| (d) Set-up and pay-off | 9 | 8 | 6 |
| (e) Reads at a glance, 390 px | 8 | 8 | 6 |
| (f) One more | 9 | 8 | 5 |
| **Total of 60** | **50** | **45** | **33** |

(e) is a guess from text.

## 1. Shore
**Best (tier 8):** a side pocket: a chest and a sleeping 37k Bloater I could have walked past. They could only reach me through one gap. Twice a free Slipstream landed Thunder: it killed two of his friends, then, next turn, him.

**Worst (tier 12):** I spent a turn in the quiet loading the count. Thunderhead then Stormleash killed six sleepers holding 195k life before one had moved. Glorious once, solved by the tenth time. And twice I walked into a pack I had never seen.

## 2. Wreck
**Best (tier 8):** a rare Brute (96k) was too much to kill, so I left by a door. He followed. I ambushed the next room's four sleepers and killed them all in one turn, as he came through the door behind me. The plan that says who is where is excellent.

**Worst:** that same Brute, alone. Lightning had nobody to jump to and he once mended 8k in a turn. At tier 3, stepping through a door woke the hounds at once; stepping back out lined up all four with no blow marked.

It is also too easy to skip: at tier 3 I cleared one pack, met the boss, and the bot won in 11 turns with 8 kills.

## 3. Road
**Best (tier 3):** Stoker on burning oil. **Worst (same map):** my last Skitter died with my move used, and seven monsters appeared round me mid-turn, a Bloater beside me. I met no fork, and had nothing to look forward to.

## What shore must take
- **From wreck:** the plan. A strip down the side showing each pack, its leader and its prize, plus the boss. The chase: awake monsters follow, and can be led. One door a map to a one-screen side room.
- **From road:** burning ground in most fights, and a real fork.

## Six rule changes, in order
1. **No free loading.** In the quiet, cards work only on sleepers. Ending a turn there does nothing. The count carries over.
2. **An ambush opens a fight, it does not end it.** Keep +50% on the first card. Until the pack has had its first turn, no sleeper with more than a quarter of its leader's life can drop below half. Small fry may die. Give back the quarter of life cut from tier 5.
3. **Never walk blind.** A walk stops the moment a new pack comes into view, and in the quiet you see 7 rows ahead, not 5. Random hits at turn end (one of my rings) must not wake sleepers.
4. **Thunderhead reaches 3 squares.** It hits sleepers at any distance, with no risk.
5. **Lone rares need an answer.** Lightning returns to a lone target for 30%, up to four strikes (measured in A_STORM.md). Chains reaching 1 square is good, but makes this urgent. Cap an ordinary rare at 5 times its pack's average life, and Mending at 3% a turn.
6. **The tide in small steps.** It jumped from 3 rows to 9 in one turn. At most 2 rows a turn, from turn 7.

## Bug that spoils bot numbers
On shore the bot's map never ended after the boss died (five runs of five). Its look-ahead (tests/careful.js, line 6) shares `C.W`: an imagined win sets `W.fight` to 0, so the real one never calls `win()`. Copy `W` there.
