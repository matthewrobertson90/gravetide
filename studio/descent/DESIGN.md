# Further out, further down: the design of 9.0 (26 Dec 2026)
**One sentence: charts make you strong enough to go further out, and going further out leads to the way down.**
Made from three separate papers (`papers/P1_WORLD.md`, `P2_RUN.md`, `P3_WORTH.md`), a story (`STORY.md`), one round of attack (`papers/ATTACK_*.md`) and what playing it showed. The owner's words are `BRIEF.md`.

## 1. One scale
Everything has a **strength** on the scale of the chart tiers: you, a chart, a named place, a boss, a floor below. It never moves to suit you.
- **You** have one figure with a decimal ("Strength 6.4"), worked out from what you really deal and what you can really take, fitted to who won and who fell in 1,600 measured fights (`studio/balance/might.js`, `mightfit.py`). Damage is honest: about what you deal in a turn, within a third.
- **A place** has a whole number and one of five words, by how often a careful player like you fell there: *Weak* (under 1 in 300), *Easy* (under 1 in 33), *A fair match* (under 1 in 3), *Hard* (under 4 in 5), *It would kill you*. The same words everywhere. They never lock anything, and what you have beaten with your own hands is never called worse than Hard.
- **A fall** says who did it and what with, then the one or two things that would have helped most, worked out by the rules: a free step to a safe square, breath kept, a resistance, or simply how far beneath the place you were.

## 2. The shores
- Strengths are fixed. **Marsh**: Cockle Bank 2, Eel Beds 3, Sluice 4, Tern Hide 4, Withy Cut 5, Wreck 6, Long Hide 7, Sheep Wash 8, Reed Gate 8, Tar House 9, Black Pool 10, Coll Braddock 12. **Ribs**: Cooper's Hut 7, Slipway 8, Tail Bank 9, Harpoon Row 10, Try Pots 11, Knuckles 12, the Bell 13, Kelp Racks 13, Flensing Yard 14, Salt Pans 15, Gull Flat 16, Silas Oake 17.
- **The link: win a chart of a tier you have never won, and the sea goes back.** A place of strength S lies under water until you have won tier S-2, so what rises is always the next hard thing and never a hopeless one. Only a real win counts: a boss killed, a runner caught, a winch wound, three crates. You see it on the plan and on the shore: a lamp burning under the water, its name, "Under water. Win a tier 5 chart." After the win you are shown the place rising, once. The Ribs open with tier 6, the way down with tier 4.
- **The first time you beat a place** it gives one prize that was named beforehand, and one line of the story. After that it pays about 85% of a chart of its strength, falling with your best tier won, not with your gear: within 2 of it all, 3 or 4 below a third, further down nothing but the walk, and those far beneath you wade off when they see who it is.
- **Landings** are lanterns only: they heal once in five fights and you can travel to them. Gear, Skills and Tree live in the bar.
- **The ladder**: one upright list, strongest on top: places, bosses, gates, the floors where a prize waits, you between them. What is beaten, what is next, what is far beyond and still named; its strength, its word, what it pays, and what opens it. It opens from your Strength, from the line "Next", and from Set out.

## 3. The way down
A drowned street goes down under the marsh with its lamps lit. It stands near where you first come ashore, under water, and can be seen on the first visit. Tier 4 opens it.
- **Floor N is strength N.** A floor is one room of the street, everybody awake, three to five turns.
- **One life, your whole build, no Auto.** Life carries over, **the cold takes a tenth of it at every door**, and nothing your sheet heals works: doors, landings and flasks do. Dot's rope reaches the landings at 1, 4, 7, 10 and so on: any up to two tiers beyond your best chart. You choose where to start, and it offers the deepest where the first floor is a fair match (on the very first run, an easy one). What your own sheet heals works at a third below; doors, landings and flasks mend in full.
- **Powers bend rules, never plain numbers.** Two of four at the start, kept until a floor is won; after every floor two doors, each saying who waits behind it and what it gives: a power by name, a third of your life, or a second prize for the bag. The better the gift, the worse the company. Five powers at most; after that a new one takes the place of an old one.
- **Every third floor (4, 7, 10...) is a keeper**, a boss of one tier less with half the life. Behind him is a landing with a rope: **go up with what is in the bag, or go on and stake it.** The first landing of a run pays one prize, the second two, the third three, so going on is worth more than going up and starting again. A fall loses the bag, never your mark.
- **Prizes charts cannot give**: 4 *Keepsake* (one power from this run, for one chart), 7 *Keel Nail* (raise an item you love to the strength of the floor it came from, never past your best tier), 10 *Pilot's Pen* (strike out one danger on a chart and write another), 13 *Second Sailing* (a chart comes back once after you win it), 16 *Cold Chisel* (cut one line you choose from a Found item and have another in its place, once an item). A landing first gives the lowest of these you have never had, no deeper than its floor; once you have had it, one of those you know, at random; from 19 on you choose one of two. No gear, salt or gems below, nothing a tier 16 chart could not match, and nothing that says you must go. *Clear Water* was cut: it undid the one gamble that ends an item.
- **Your mark** is your deepest floor, on the street as lit lamps, on the ladder, and beside it the next prize. A Fathom n of before is floor 16+n; `h.depth` stays.
- **Losing**: what did it, how near it was ("The Kilnwife had 11% left"), what waits next, and one lit button: go down again.

## 4. No free way out
A fight is written down after everything you do, exactly as it stands, dice and hand included (`snap.js`), on charts, on the shores and below. Closing the page is neither a way out nor a loss: you come back to the same turn. Leaving by the button costs what a fall costs.

## 5. The story
`STORY.md`. The sea goes back because somebody has been let go. Nine-year-old Hob is lighting the lamps, waiting for the last person off the sand, and that is you. Told in one line a place, one line a floor, and seven short cards from Dot. Nothing during a fight; everything can be skipped and is kept under "What you know so far".

## 6. Cut
The choice of tier; Gear, Skills and Tree as places; what washed ashore; corners that climb; the endless mission; the second and third bonus for calling; the Fathoms as charts, their Auto and their rising pay; the old Damage figure; the shore's opening lecture.

## 7. How we would know we are wrong
1. Fair fights lost by more than 3 in 10 cold players, or "It would kill you" won by more than 1 in 4: the words are wrong.
2. Fewer than 4 of 5 cold players can name something beyond them and what opens it: the sea is not doing its work.
3. More than 8 in 10, or fewer than 2 in 10, go up at the first landing: the stake is not a decision.
4. Fewer than 6 in 10 can say what a power made them do differently: cut to those they name.
5. Most would not go down again at once after a fall: change it, try again with new players, and if it still fails leave the descent out.

## 8. What the attack changed
Words fitted to measured falls, not to a gap in tiers; the sea opens at S-2, not S-3; strong characters start at their own landing and the prizes come to them; keepers at half life, three tiers less; the stake pays 1, 2, 3; the Nail comes early and the Chisel last, once an item; the Pen swaps a danger and never writes an aim; Clear Water cut; a fight is saved as it stands; a win counts for the sea only when something was beaten. The way down stands by the Sluice, near where you first land, not at the Long Hide: it must be seen on the first visit.

## 9. What playing changed
Five cold players on the first build (`cold/report_1` to `_5`), one for each class. They knew what they worked towards and what was out of reach, and all three who chose for themselves went on at the landing, but **nobody was in danger**: full life at floor 7 and floor 10, bosses dead before they struck. So:
- the rope reaches two tiers beyond your best chart, and offers the deepest fair landing instead of one far above it; healing from the sheet works at a third (later not at all); keepers stand one tier below their floor instead of three, with half their life; Long Swell doubles the blows it puts off. Bots now win 4 to 5 floors in about 40 turns, and seven falls in ten are at a keeper;
- a won floor has its moment (the bell, its name, the power that is yours) before the next doors;
- a Shellback never leads a company below: every one who met him named him the worst thing;
- "Below you" was read as "further down the street": the word is Weak;
- Rest is not offered to somebody unhurt, nor Knock Back to a Wakekeeper;
- Strike beside the fight strikes, Step clear steps, Call asks twice: buttons that only showed something were the most common complaint;
- a list inside a sheet scrolls up under a finger. It closed the ladder instead, which no bot and no mouse would have found.
Five more (`report_6` to `_11`) on the second and third builds. The first two parts held: one of them went from the ladder to the marsh, to a chart, back to a marsh the sea had left, and down the street without being told, and named the word on the Wreck changing from "It would kill you" to "A fair match" as very satisfying. Below, danger was still only a figure on a square, because a careful player steps clear every turn, and hard had come to mean long:
- **the cold**: every door costs a tenth of your life, whatever you dodge. It is drawn on the bar before you choose. So a run always comes to an end, Rest is worth a door, and the rope is a question;
- nobody below has more than four lives of an ordinary one of his floor (a keeper eight, whoever he is: the Council had three times the Dredger's), and none of them mends: a leader with five lives who healed was a stalemate at full life;
- more of them strike at once from floor 8 and from floor 14;
- a boss's bar tells the truth (his life was set after the field had been told of it), giving up says that the bag is lost, and the stair answers a tap from any side.

The last two (`report_12`, `_13`) on the fourth build reached an end. Both stood at the rope on floor 10 torn, went up by choice with "relief, a grin" and "glee, then relief", and went on from there: one spent the Keepsake on a chart and set out on it, the other used a nail and went straight down again. After them: only rest mends (the sheet had healed the cold away), a keeper has the life of eight whoever he is, floors are shorter and blows harder, a Keepsake shows on its chart, and "Go down again" starts where you went up.

## 10. A dare and not a list (14.0)
The owner at levels 7 to 10: "very easy goals like get to level 6", "I found myself feeling like these were chores". Where this section and those above differ, this one holds.
- **Nothing in the game sends you down.** No Next line, no floor as a goal, no "Next: Keel Nail, at floor 6" at the gate or after a run. The gate asks how far down you can get in one life and shows your record. Everything the ropes give is one row of seven pictures, lit when you have had one, explained at a tap.
- **The start bites.** You are offered the deepest landing whose first floor is at most `K.dare` (1.6) tiers above your strength, on the first run as well. You may choose any landing whose first floor would not kill you. Nothing is lost by it: a rope gives what you have never had first, also from the floors above.
- **How far bots get from the start they are offered**: `studio/fourteen/tools/street.js` (careful: 40 tries a turn, ordinary: 12), 60 runs a figure, all fifteen plans, never been down before, on at every rope until they fall or have won nine floors:

| Strength | First rope, careful: 13.1 / now | First rope, ordinary: 13.1 / now | Second rope of those, careful / ordinary now | Turns in a run now, careful / ordinary |
|---|---|---|---|---|
| 6 | 100 / 83 | 95 / 55 | 2 / 0 | 33 / 25 |
| 8 | 100 / 77 | 93 / 65 | 28 / 18 | 33 / 27 |
| 9 | - / 62 | - / 38 | 27 / 22 | 30 / 22 |
| 11 | 98 / 87 | 90 / 73 | 58 / 32 | 41 / 31 |
| 14 | - / 87 | 90 / 62 | 88 / 70 | 47 / 35 |

  With n runs of 60 a figure is good to about 6 either way. Going on pays 2 for a stake of 1, so it is worth it on average from a chance of 1 in 3: at strengths 8 to 11 that is close, at 6 it is a bad bet and at 14 a good one.
- **The rope is the best moment.** The bag lies open, what is new drops into it, and going on is called "Stake it and go on". `DOWN.offer(R)` says what the next rope is certain to give, and `tests/down.js` compares that with what hangs there. Whoever goes on sees the rope drawn up.
- `h.down.had` also holds `bell` and `named` since 14.0.
- Pictures of every state on all six sizes: `studio/fourteen/tools/street_shots.py`.
