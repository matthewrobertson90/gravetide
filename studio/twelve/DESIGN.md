# 12.0: companies (28 Dec 2026)
The owner: "Mobs die before they can really get coordinated enough to force me to stop and think. I like feeling powerful." The last one often runs. More squares, mobs with a thought behind them, more varied maps. Not nerfed combos. "Slay the Spire with 3d tactical positioning", not Baldur's Gate.

## 1. What other games do
| Game | What it does | What we take |
|---|---|---|
| Duelyst | 5 by 9, two decks. Bodies are walls: Provoke holds you, position decides what may be hit. Squares in the middle are worth walking to | Room for a front and a back. A square you want for its own sake |
| Into the Breach | Every blow is shown first. New ones come up out of marked ground, and standing there keeps them down. Pushing beats hitting. Spawning is its strongest lever for difficulty; enemies do not plan, the maps do it for them | Hatches. Reinforcements as the measure of a fight, not more life |
| Divinity 2, Baldur's Gate 3 | Pechenin: a fight is a performance and wants a plot. Players may be as strong as they like, but one trick may not carry them everywhere. The ground is half of the fight: barrels, oil, water | A company has a beginning, a turn and an end. Kegs, oil, shallows. Orders that ask for another answer, never a smaller number on your card |
| Slay the Spire | Few enemies, each a question (kill the one who grows, or block?). Everything is shown | One order for each company, in one sentence, on the board |

## 2. What is too easy now (`tools/mobs.js`, ordinary packs only, 24 tries a turn)
| | An even match | Three tiers over it (how he plays) |
|---|---|---|
| Turns a pack lasts | 3.7 | 1.4 |
| Bodies in a pack | 5.3 | 4.4 |
| Bodies who never strike once | 67% | 81% |
| Packs that never touch you | 67% | 89% |
| Life a pack costs | 13% | 2% |
| Over within two turns | 28% | 97% |

Why: (1) everybody stands within three squares of everybody, so one chain or one sweep takes all. (2) All of them are there from the first turn, asleep, hit double. (3) They never do anything together: each walks up by himself. (4) Nobody is worth more than anybody else, so the order you kill them in does not matter. (5) Half dead, they run. (6) A board of 7 by 8 has no behind, no flank and no far end.

## 3. What is new
**The board** is 9 by 10, 90 squares in place of 56. 10 by 11 was too small for a finger on a phone and on a Fold with the browser's bars.

**A company** is written, not rolled: who stands in front, who shoots over them, who comes round the side, who comes up later and where (`shore10.js` `COMPANY`). Eight to eleven bodies in place of four to five, the rank and file with less life than before, so that you mow and still have to think.

**The captain and his order.** He stands at the back. While he stands his company is under one order. When he falls they are Weakened for 2 turns, and his purse is yours: double if at least half of them were still up. Wait for him, dive for him, or go round the order.
| Order | While he stands | It asks |
|---|---|---|
| Close Ranks | Whoever stands next to another takes a third less | Shove them apart |
| One for One | Each who falls gives the rest Might | All at once, or him first |
| Shields Up | After their turn they gain Guard. It goes when they are moved | Move them, or do not wait |
| On the Double | They walk a square further | Hold a narrow place |
| More to Come | Every third turn two more are on their way | Him now, or the hatches |
| Pile In | Each blow on you after the first in a turn is a quarter harder | How many may reach you? |

**Caught between.** Two of them on opposite sides of you hit half as hard again. They try for it. A wall, a rock or a friend at your back is the answer.

**Hatches.** Those who come later come up through hatches, and you see which a turn before. If you or one of yours stands on it, he stays down, but he beats against it: it hurts whoever holds it, and a rod or decoy breaks after one turn (`T10.lidHit`). Two turns held down, and he drowns.

**The ground.** Kegs go off when anything hits them, and can be shoved or dragged. Fire runs through a whole oil slick at once. A step out of shallows costs two. All of it works on them and on you.

**Nobody runs** because half are down.

**Places.** Every chart has a kind of ground, always the same for that chart: streets, causeway, yards, islands, wharf, wrecks. It decides the shapes, what lies there and what the chart says about itself.

## 4. What must stay true
Combos are not touched. Figures on the screen are what happens. Nothing is rolled after the deal. A fight in the middle of being played is carried over to the larger board. The first six maps teach what they taught.
