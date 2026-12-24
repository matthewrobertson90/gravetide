# COLD5: cold playtest

Played as guest at 390x844: Wakekeeper through three maps (Low Tide, Reedbank, Tar Pier), then Wrecklight through Low Tide. Title, gear and a fight's opening at 1280x800. Screenshots are in `/tmp/cold5/s/`. Slow software renderer, so I do not judge speed. I restarted the browser once and replayed Low Tide.

## 1. Broken
- **Character page dies, both characters.** Clear a map, tap the portrait, Overview: "This page would not open. Nothing has been lost." Console: `ReferenceError: uSalt is not defined` (front.js:222, from vHero). Fine on a fresh level 1 character; the other tabs open. `HERO_PAGE_BROKEN.png`, `HERO_PAGE_BROKEN_2.png`
- **Blessing choice is crushed.** Wrecklight, Low Tide, after pack two: three cards about 44 px wide, words running over each other and out of the frames. `BLESSING_SQUASHED.png`
- **Skills page overlaps.** Raise Husk's nine-line description prints across the card's own damage number. `skills_overlap.png`
- **Loot banner covers the board.** "44% better" stays through two walks, its second line cut by the Walk on button. `unwarned_53.png`
- **Coach ring around nothing.** "False Light. Tap it." circles empty ground; the button is hidden. `coach_empty_ring.png`
- No freezes, no other script errors. Several game files were replaced at 08:40, about when I finished; recheck on that build.

## 2. In order of play (the game logged 42 minutes for three maps)
- **Low Tide.** Move, tap card, tap again: understood. Skulls for kills and red squares are excellent. "Replaces one" on Raise Husk I did not understand.
- **Reedbank.** Shoving a brute into deep water was the first thing I felt clever about.
- **Between maps.** Quick, but the coach dims whatever I am reading.
- **Tar Pier.** Real jump: one careless turn took me from 118+44 to 27+17. After pack one I fought almost entirely in the water. It hardly mattered: Drowned Kiss healed me back to full.
- **Tree.** Nine points at once, "Suggest a path", "Take all 8". I chose nothing.
- **Wrecklight.** Burning ground and hourglasses read well. The first boss now slams for 186; my first character met 28, with no word that the first was softened.
- **Tapped expecting something else.** Tapping empty ground to close a tooltip walked me out of range (`dismiss_moves.png`). Dragging Raise Husk at a pack put the husk behind me.

## 3. Untrue
- **"Nothing left to do here. End the turn."** I had 4 breath, and the tooltip on that same screen said "Tap a lit square to move into reach" (`contradict.png`). I moved, played Drowned Kiss and killed one (`contradict3.png`).
- **Same tip with the pack dead**, over a button reading "Wait, the water takes 4 rows". Waiting put me in the water (`bad_advice_water.png`). It appeared again at -203 against 118+17 life. I obeyed and lost a rope (`coach_kills.png`).
- **No warning of 53 damage.** I killed the last monster, its red area stayed, the life orb showed no loss, I pressed Walk on: 94+18 became 59 (`unwarned_53.png`).
- **Square numbers disagree with the forecast.** My square said 117, the orb -26. The panel listed two attackers, about 71 before bracing; the other 46 is unexplained (`num117.png`).
- **Water banner lags.** "Takes 10% of your life" (12 of 118); the orb said -17 (`m3_pile.png`).
- **"Tired: 25% weaker"** sits under "second time running x0.8" (`tired.png`).
- **"All set. Back to the harbour"** with two upgrades unworn and a point unspent (`allset_false.png`).
- **A better gem lowered the card.** Envenom took Raise Husk from 57 to 50 while Damage rose from 431 to 510 (`card57to50.png`).

## 4. Exciting and dull
Exciting: the shove; hitting the crab and stepping out of the slam; the Kilnwife's Seventh Wave killing her own crew for 1.6k; named dead with kill counts; choosing one of three from the chest.

Dull: two attack cards for two whole maps, so most turns are the same card with a tired penalty. Upgrades that are always green, so gear is never a decision.

Fourth map: yes with the Wakekeeper, to use 1.8k damage. Wrecklight: only if a third card arrives soon.

## 5. Ten fixes, by worth
1. **Character page:** crashes after a map. Fix `uSalt`; test every tab with loot in hand.
2. **"Nothing left to do":** fires with playable turns. Show it only when no move plus card can hit, never when the pack is dead or the turn is lethal. Then say "This kills you".
3. **Lingering blasts:** no forecast after the last kill. Count them on the orb and on Walk on.
4. **Blessing cards:** 44 px. Make them about 110 px, like the reward cards.
5. **One damage number:** squares show raw, the orb braced. Show the braced figure on both, and list every source.
6. **Third card in map one:** now two attacks until map three. Give the Rite after the first boss.
7. **Water:** ignorable with healing. Make it block healing, and state next turn's cost in life.
8. **Loot banner:** covers the board. Use a one-second toast by the bag.
9. **Skills page:** nine lines over the card. Two lines, the rest under Details, and explain when a gem lowers the hit but raises total damage.
10. **Tooltip dismissal:** walks you. The first tap outside should only close it.

At 1280x800 nothing broke. The name, the Next strip and the harbour title start at three different left edges (160, 360, 90), and the gear page leaves its lower part empty (`desktop_harbour.png`).
