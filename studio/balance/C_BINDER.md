# Wakekeeper (binder), as built for 5.0
Code: `cls_binder.js`, rows in `data.js` and `tree_data.js`, small hooks in `engine.js`, `crew.js` and `items.js`. Test: `node tests/binder.js`, 44 of 44.

## What it is now
1. **Few and mortal.** 3 of your dead, 4 at level 14, 5 at 34, never more than 6. He stands 2 blows, and when he falls he is gone. Full strength comes back when a fight ends.
2. **Raise what fell.** The last 4 kills leave bodies. Raise Husk on one within 3 squares and he strikes as that monster did: one, two in a line, all round, three in front, a line, a cross.
3. **The Toll.** Your own card hits a monster, and each of the dead who can get there goes and strikes it for 60%, once a turn each. The first card on a sleeping pack takes the whole Toll along at +40%.
4. **Orders.** One tap sends everybody who can reach a monster (`rally`), for a full strike. Left alone they hold their square and strike at 25%.
5. **Lay to rest.** Raise on one of your own: 50% on everything round him, then he has one blow left and half his kills. Do it to him again and he stays down, so a masher ruins his own company.
6. **Names.** 4% a kill. 5 kills: one more blow. 10: a square further. 20: each strike lands again for half. One you lose leaves a body, and raised again he keeps his name and half his kills.
7. **The First Name.** One of them starts the map beside you. The best survivor comes along, with up to 10 kills.
8. **Three skills.** Pyrehound eats bodies (+10% each, 10 a map). Bone Choir ignores the Toll and sings on a rite, once more for each body, up to 4.

**Starting out:** two kinds of card until level 3 (then Evil Eye), crew from level 6. **Items:** Sunday Best (item level 4), Sexton's Spade (8), Choirmaster's Baton (18, Toll twice, one fewer), Hands of the Kelpmother (20), Ferryman's Coin (32), The Splintered King (40), The Parish Register (45). New knack: Graveside Manner.

## Changed from the paper
- Lay to rest kept the man instead of replacing him: with a new name each time nobody was worth remembering.
- Bodies can be raised at the limit. Without that, kill order stopped mattering as soon as you had your three.
- Raise and Drowned Kiss have 4 copies each. With 5 and 3, one hand in six had no Kiss.
- Ferryman's Coin: five of the eight traits do something (Swift, Savage, Bursting; Stoneclad, Warded and Veiled make him tougher). Mending and Splitting do nothing yet.
- **Not built:** choosing which survivor comes along (the most kills goes), and "no Live Wire for a class that cannot shock", which sits in `gemChoice` (loot).

## By hand
Openings only, one pack each: levels 1 and 5, tier 5, tier 8 with Bone Choir (set-up only) and tier 16 with Only Child. Bots did the rest, so the brief's hand-play (levels 1 to 10, tier 12, second builds) is **not done**.
- Tier 16, Only Child: Kiss killed two, he got up from one of the bodies as a Skitter and took the other four in a turn. Too strong while monsters are this soft, so I cut 70% to 60% afterwards.

## Measured
Par characters, two variants, `V.spam` 20 maps and `V.think` 14 maps a cell. Losses are plus or minus 10 points or more.

| Tier | Careless lost, ropes, turns | Wanted | Thinking lost, turns | Wanted |
|---|---|---|---|---|
| 3 | 0%, 0.25, 17.2 | 5% | 0%, 12.7 | 0% |
| 5 | 5%, 0.60, 19.6 | 25% | 0%, 14.7 | 1% |
| 8 | 5%, 0.65, 18.8 | 45% | 0%, 16.8 | 3% |
| 12 | 0%, 0.75, 19.2 | 60% | 0%, 15.6 | 6% |
| 16 | 5%, 0.50, 17.7 | 70% | 0%, 14.6 | 12% |

**The careless targets are missed from tier 3 up, so on today's monsters the owner's complaint still holds.** Monsters are too soft for the other classes I tried as well: Wrecklight's masher lost 10% at tier 8 and the Tallyman's 0% (10 maps each). I did not touch the monsters.

With monster life x 2 and blows x 1.6 the careless player loses 43 / 36 / 14% at tiers 5 / 12 / 16 (14 maps each). With life x 2 and blows x 1.5 he loses about as many ropes as Wrecklight's (tier 8: 1.1 and 1.5; tier 12: 1.1 and 1.2; 10 maps).

**Watch:** the thinking player is hardly ever hit himself (0 to 1 blow a map). If he is too safe after the curve moves, lower `T.stand` for the dead first.

## Open
- **Maps that never end.** 2 of 10 maps stalled in a probe at tier 12, life x 1.8. Monsters stood on one side of the rock between two lanes, mine on the other, and nobody walked round. I think it is the greedy step in `B.walk` and in the bots; I did not prove it, or check other classes. Director.
- Old cases in `tests/rules.js` for `f_named`, `f_minstrike` and `f_minward` describe 4.0 and fail. I have not sorted the other failures there or in `tests/board.js`.
