# Round 1: Tallyman
Six maps. Shore at tiers 3 and 12, wreck at 8 and 12, road at 8 and 3. By hand: shore 3 up to the boss, two rooms of wreck 8, the opening fights of the others; then the bot. Shore is close to my own idea, so I looked for reasons to mark it down.

| | (a) choice | (b) running a map | (c) my moment | (d) set-up, pay-off | (e) reads on a phone | (f) one more | Rank |
|---|---|---|---|---|---|---|---|
| **Shore** | 9 | 9 | 9 | 9 | 7 | 8 | **1** |
| **Wreck** | 7 | 6 | 7 | 8 | 9 | 7 | **2** |
| **Road** | 7 | 5 | 9 | 6 | 8 | 6 | **3** |

(e) is judged from text, not from a screen.

## Shore
**Best.** Tier 3: a fine Shellback stood between two rocks. My Diver pushed him down one square, I walked round and shoved him diagonally into deep water. At tier 12 I woke a pack and stood in a gap between two rocks, because from that one square both sides led to water. Two of the pack drowned, then the last from the next square. I left on full life.
**Worst.** The best turn is closed to me. My cards reach one or two squares and packs wake at two, so I never once got the 50% on sleepers. Also, the window moved in the middle of a fight, and the same stretch turned up in both maps.

## Wreck
**Best.** Tier 8: a pack of four in a corner. Foghorn, then two Gravequakes: all four hit, two Eel Knots split, seven killed.
**Worst.** There is no clock, so I stood at the door ending turns until the hand was perfect. Correct play, and dull. The boss can be reached past four unopened rooms (I met him on turn 9, after the bot walked me through a door), and nothing makes you regret it.

## Road
**Best.** The best shoving of the night, in the sealed hold at tier 8. I let them come to me, then drowned three in two turns, one breath each, walking round the pool between them.
**Worst.** Everybody is awake and out of reach on turn 1. So I ended the turn and waited. When a pack falls, a new one arrives. It is still waves, on better ground.

**The surprise:** water and rock did more for my class than any skill, and all three formats have them. Shore wins because I choose where the fight happens.

## What Shore must take
- From the wreck: the **plan**. A strip at the side with each pack, its leader, its rope and its chest.
- From the wreck: **noise**. After 4 turns in one fight the next pack comes.
- From the road: the **sealed hold** as a second path, once a map.

## Rule changes, in order
1. **Ambush for everybody.** The 50% also counts for your first damaging card in the turn a pack wakes, even if you woke it by walking up.
2. **Water near every pack.** Each stretch has at least 2 deep squares and 2 rocks within 2 squares of where the pack lies. The wreck room at tier 12 had none I could use, and I was just another area class.
3. **Hold the window still while anybody is awake**, unless you stand on its first or last row. Then slide it when the turn ends.
4. **Drowning by rank.** Common: gone. Fine: 60% of its life. Rare: 40%, once each. It climbs out and loses its next blow. From tier 8 a drowning shove costs 2 breath, except for my class: at 1 it beats any card.
5. **Waiting costs.** With nobody awake, ending a turn moves the tide two rows.
6. **24 stretches, not 9**, and no stretch twice in three maps.

## Faults to fix before round 2
- **The shore can be impossible to finish.** At tier 12 the last pack fell when the window was already at the top. The boss never came (turn 59, water rising). `meetBoss` is only called from `X.frame` in world.js, so it needs calling from `X.clear` as well.
- The bot crashes on both shore and wreck: endgame.js line 237 reads `C.waves[C.wi].k` when `C.wi` has no wave.
