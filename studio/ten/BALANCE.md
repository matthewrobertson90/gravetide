# Balance: what stands out, worst first
Measured, not changed (`tools/pieces.js`, `tricks.js`, `mixed.js` with `mixed.py`). +-: one standard error. The early stage is below, as it was before its fixes went in.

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
