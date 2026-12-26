# The ten worst, and what was done (27 Dec 2026)
| # | What | How bad | Done | After |
|---|---|---|---|---|
| 1 | Hooks Outward, an early stone | 51 > 82% at tier 3 for somebody who only guards | Hurts only whom a card of yours hit that turn, half without Rooted | +7 to 8 |
| 2 | Guard first, then everything (Keep the Count) | wins 51% at tier 3, 64% at tier 2 | Keep the Count spends half of the Guard, unless Rooted | 26% at tiers 3 and 4 |
| 3 | The Tallyman in the middle game | 59% of his maps, the others 89 to 94 | Dragged or shoved, half of your Guard stays (everybody); Rooted allows a step; Sweep, Last Call; three bosses eased | 82% at fair maps, the others 86 to 97 |
| 4 | Turncoat | Smuggler 66 > 90 | Works only on one with a friend beside him | not measured alone again |
| 5 | Kit Marlow | Smuggler 66 > 86 | Half as much and no Burn on one alone | not measured alone again |
| 6 | Never Heard to Complain | Wakekeeper 56 > 76 | Once a fight for all the dead together | not measured alone again |
| 7 | Rime Harpoon | 61 > 87 | 1 Chill, not 2 | 63 > 75 |
| 8 | The wall at map 4 | 96 > 68% in four tiers | Blows start higher and grow slower | 83, 73, 75, 76% over the first 30 maps (before the later changes) |
| 9 | Ferryman's Coin | 62 > 76 | Half the Might, once a turn | 62 > 67 |
| 10 | Things not worth taking: Harbourmaster's Chain, Compound Interest, Gull's Eye, Warm Feet, Evil Eye, Plant a Rod, Burial at Sea | 0 or less | Each has a rule or more effect | not measured alone again |
Not reached: most Named items and rigs one by one, floors for most finds, four that belong together (target 15, only four or five plans pass).

# Balance: what stands out, worst first
Measured, not changed (`tools/pieces.js`, `tricks.js`, `mixed.js` with `mixed.py`). +-: one standard error. The early stage is below, as it was before its fixes went in.

## Late (finished builds, tiers 13 and 16, one tier above fair, 200 a side)
Only the rules of a find count here, not its amounts, nor the stone points it gives back when you have the rule already (which matters for 5, 6 and 7). A real one also pushes something out of its place. Tools: `latemix.js` (3,842 mixed fights to find the outliers), `lateone.js` (one thing alone).
| # | Piece | Who | Wins without > with | Wrong | Proposed |
|---|---|---|---|---|---|
| 1 | The Wall and Round the Back | Tallyman, Smuggler | Fair maps, tiers 11, 13, 16: Wall 48, Back 63, Yard 70%; the other twelve 85 to 100 (27 each) | Classes 69 to 91, 22 points apart, not 8 | The middle proposal: half his Guard comes along, if he played a Guard card. Untested |
| 2 | Ferryman's Coin | Wakekeeper | 62 > 76 (+-3); blended with A Held Breath 63 > 78 | 4 Might and a card twice a turn for losing what gets up again | 2 Might and a card, once a turn: 62 > 67 (200, tested) |
| 3 | Somebody's Heart | anybody | 59 > 70 (+-3); 2.2 floors deeper (+-0.7, 30 runs) | On the limit, but it is Kept | Leave it |
| 4 | The Harbour Bell | anybody | 59 > 69 (+-3) | On the limit, Kept | Leave it |
| 5 | The Harbourmaster's Chain | Tallyman | 48 > 50 (+-4, 120) | A Kept item that adds nothing: his builds have its rules already | One rule of its own, about being moved |
| 6 | Compound Interest | Tallyman | 48 > 46 (+-4, 120) | Same | A rule the Ledger's stones do not have |
| 7 | Gull's Eye | Steeplejack | 69 > 69 (+-3) | Nothing gained, even without Any Tall Thing | A jump also leaves 1 Shock, once a turn |
| 8 | The Second Lamp, Warm Feet | Wrecklight | 58 > 58 (+-4, 3) | Nothing gained | Second Lamp helps Fuse (+8, 67 maps); Warm Feet needs a reason to walk |

**Blends:** A Held Breath with Not Out 60 > 69 (but no deeper on the way down: -0.5 floors, +-0.7, 30 runs), Coat of Several with The Sea Went Around 59 > 65, Hands of the Kelpmother with Final Argument 62 > 70, Parish Register with Pallbearer 62 > 68, Second Lamp with Looking Pool 56 > 61. None runs away (error 3 to 4).
**Within the target:** Hands of the Kelpmother +8, The Last Spark +5, The Back Stairs +5, Bill of Lading +4, Threefold Knot +4, Handshake from Below +3.
**Rigs:** Rising Swell 57 > 62 (+-2), Dead Weight 57 > 54, Long Handle 59 > 59 (+-3). In the mixed fights all 22 lie between -2 and +4: no rig is too strong, and none is a find.
**Four that belong together, tier 13 (20 each, error about 12 a plan):** 6 points better than four others on average, target 15. Only Yard (+35), Fleet and Brew (+20) pass; Arc -20, Back -10.
**Finished builds from landing 6** reach floor 17.7 on average (30 runs, 10 tries).
**Not done:** floors for most Named items and blends; most Named items only in the mixed fights (error 3 for anybody's, 6 for one class's); Kept items other than three.

## Middle (tiers 5 to 10, one tier above fair, 16 tries, 200 a side)
Characters from 30 played careers, keeping the stones, rigs and gear they had. A piece may be tried a few levels before it opens.
| # | Piece | Class | Wins without > with | Wrong | Proposed (all untested) |
|---|---|---|---|---|---|
| 1 | The Tallyman himself | Tallyman | an ordinary one wins 19%, the other four 56 to 77% on the same terms. Finished: Wall 63, Yard 71, Ledger 88% at fair maps (68 each) | See below | See below |
| 2 | Turncoat | Smuggler, Wakekeeper | 66 > 90 (+-4), 77 > 88 (+-3) | Takes the worst blow away and gives it to a friend, from 4 squares, whoever it is | Only one who could reach that friend now: you must have stood him there |
| 3 | Kit Marlow, against Bram | Smuggler | 66 > 86 (+-4) | Hits a crowd and burns it, unasked | His keg also hits you if you stand next to its target |
| 4 | Never Heard to Complain | Wakekeeper | none 56 > 76 (+-4) | Each of the dead has it once a fight, new ones too | Once a fight between all of the dead |
| 5 | Guard first, then everything | Tallyman, Wrecklight | tiers 5 to 8: 30, 13, 3, 2% and 26, 11, 14, 19% (200 each) | Over 15% at tier 5, and at 8 for the Wrecklight | More packs with a Net Maker or Deacon at tier 5 |
| 6 | Evil Eye | Wrecklight, Tallyman | 56 > 49 (+-4), 19 > 11 (+-3) | Weak: a card and a breath for nothing now | Also draws a card, if you hit the same one this turn |
| 7 | Plant a Rod | Steeplejack | 71 > 57 (+-4) | Weak: only pays with a third card near it | A rod also takes a blow meant for its square, as a decoy does |
| 8 | Burial at Sea | Wakekeeper | 77 > 69 (+-3) | Weak: costs a body | Whoever goes off may be raised again anywhere this turn |

No gain either way (200 each): Murkbloom 66 > 64, Bloodletting 56 > 53, Put Your Back In 19 > 18. Inside the target: Two Shifts 83 > 90, Mind the Edge 66 > 75.

Hooks Outward could not be tried alone: all 170 Tallymen of this stage already had it. In mixed characters it is worth about +8 (+-2, 483 fights, all classes).

**The Tallyman.** 53 losses in 204 finished fair maps: 25 are to Isolde (12), Vael (7) and the Mill Wheel (6), who make him walk or be dragged, and so lose his Guard. Forced against each he wins 51, 52, 47% (144 each); Wrecklight, Steeplejack and Smuggler beat Isolde 85% (144). Tried, and none clearly better: Sweep gives 4 Guard a body 74 > 77, Boathook Weakens 74 > 76, Keep the Count Weakens and Exposes 74 > 77 (204 each); Isolde drags before her rows 51 > 55, Vael heals half 52 > 54 (144 each).
Proposal, untested: when he is dragged, or walks beside a monster, half his Guard comes with him, if he played a Guard card this turn. It answers all three bosses and asks for the Guard card first.

**Four that belong together against four others (50 each, two tiers above fair, target 15).** With the plan's own cards: Puppet +22, Brew +14, Registrar +14, Thunder +12, Parish +12, Fuse +10, Yard +10, Arc +6, Clap +6, Ledger +4, Decoy +4, Fleet +2, Burial +2, Back 0, Wall -10. Error about 8 to 10, and Wall, Back and Clap won so little (under 15%) that they say nothing. The "others" were picked by hand.

**One trick at tiers 5, 7, 9 (30 each):** every other habit 0 to 7%.
**Climb:** careers win 85, 88, 83, 83, 83, 83% at tiers 5 to 10 (80 to 148 maps each): no wall on average. But the Tallyman wins only 59% of his (170), falling from 76% at tier 5 to 48% at tier 10, against 89 to 94% for the other four (129 to 167 each).
**Rough only:** rigs, item lines and Named items were judged in 5,576 mixed fights three tiers up, not confirmed one by one.

Measured, not changed. Think bot, 24 tries, on characters taken out of 50 careers played with the starting cards and no plan (`tools/pieces.js`, `tools/tricks.js`). Each piece added alone, same maps with and without. +-: one standard error.

## Early (tiers 3 to 5, fair maps, 200 a side), before the fixes of 247fa89
| # | Piece | Class | Wins without > with | Wrong | Proposed |
|---|---|---|---|---|---|
| 1 | The climb, tiers 3 to 5 | all | careers win 96, 96, 86, 74, 68% at tiers 1 to 5, then 77 at 6 (52 to 175 maps each) | A wall at map 4: a tier a map until then at level 2. Tallyman 48% at tier 5 (45), Steeplejack 81% (33) | Blows grow a third a tier here. Start higher, end lower (blowAt1 1.5, blowAt5 3.4). Untested; blowAt5 also lowers every later tier |
| 2 | Rime Harpoon | Wrecklight, Tallyman, Wakekeeper | 61 > 87, 63 > 82, 70 > 88 (+-4) | Best card for three classes; two of them freeze anybody. Tested from level 2, opens at 5 | 1 Chill, not 2: Tallyman 63 > 75 (200, tested). Still a little over |
| 3 | Guard first, then everything | Tallyman, Steeplejack | tiers 1 to 4: 92, 83, 51, 25% and 96, 77, 48, 17% (200 each) | No thought wins tier 3; target under 30 | Packs at tiers 2 and 3 that punish standing: Net Loft and Curse and carry more often. Untested |
| 4 | Hooks Outward | Tallyman | 63 > 79 (+-4). With no. 3: tier 3 51 > 82, tier 4 25 > 54 (200) | Still too strong two stones in. Only the first blow each turn: no better, 63 > 80 | Swap its place with Third Coat, so it takes four steps, and pay back only what a Guard card played this turn stopped. Untested |
| 5 | Nan Quill, against nobody | Tallyman, Smuggler | 51 > 71, 84 > 97 (+-4, 3) | A free shot and shove every turn, unasked. Bram screened alike (24) | She shoves only whom you order her at. Untested |
| 6 | Boathook costs nothing (line) | Tallyman | 63 > 79 (+-4) | Free drag, twice a turn | Free only if you have not walked this turn. Untested |
| 7 | Home by Supper | Tallyman | 72 > 84 (+-3) | Not Today and Strong Medicine from tier 1 | From tier 4. Untested |
| 8 | First hit leaves 1 Shock (line) | Tallyman | 63 > 72 (+-4) | Just inside the target | Leave it |

Evil Eye does nothing for a Wrecklight: 61 > 62 (200).

## Screened only, 16 to 24 maps, one tier above fair: do not act on these yet
- Strong: Rime Harpoon that hits everyone round its target (Tallyman 19 > 75, includes the card itself), Wake Runners, Choirmaster's Baton, Long Stride for a Tallyman.
- Weak: Dry Coats (50 > 25), Evil Eye for a Smuggler (79 > 54), Plant a Rod (79 > 50), Murkbloom (79 > 50; in for a starting card or another fifth).
- One card spammed, attack only, Guard and End turn, step and hit, hired hand does it all: 0 to 8% at tiers 3 to 5 for every class (40 each). Tiers 1 and 2 are softer: Gutting Knife with Guard 93 and 55%.

## Not measured yet
Rigs; item lines for the Steeplejack, Smuggler and Wakekeeper; four that belong together against four that do not; middle; late.
