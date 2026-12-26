# Judge 1: results
Margins are 95%. "Matched" means monsters scaled until the best simple rule wins about half (A: life and blows x2, one rope; B: x1.3). Raw output is in out/. The plan was fixed first in PLAN.md.

## Departures from the plan
- Experiment 2: my first simple rule was too weak for B (29% at shipped difficulty). I tried three more per game and kept the best: A "hit, then step off", B "guard against the forecast, then hit".
- Experiment 4: only I am moved, not the monsters, so aimed blows stay legal in both games.
- Experiment 6: the damage-taken half is void. Changing nothing gave "20% change" in 53% (A) and 75% (B) of cases. It is noise.
- Experiment 7: free lunch was measured at step 0 and at "spare" step 10 only. Step 5 and "rich" were dropped for time. 100 turns, not 200.
- Experiment 8: 18 of 26 one-card decks in B were tested, with one class and one hired hand.
- Sample sizes in 5, 6, 8 and 9 were cut. Experiment 3's half-time test was too noisy to use.
- A's text tool did not start: a file it needs is missing. I wrote a stand-in. I opened a pack in A by hand (a bot finished the map), played B's third fight nearly to its end, and began its boss. I did not use the browser and no human was tested.

## 1. Push and pull: NEITHER, both fail
Free lunch (one play gives 90% of the most harm and is within 5% of the safest):
B matched 79% ±6 (n 200), shipped 86% ±5. A matched 89% ±5 (n 170), shipped 92% ±4, tier 16 90% ±6 (n 100).
The gap is 10 points; the bar was 15. Both pass the 60% "both bad" line.
Only on turns with a real threat: B 48% (n 83), A 70% (n 64). That cut was not in the threshold.
Against expectation: I expected B to win this clearly.
The same planner with every guard card removed still wins 100% in B at x1.3 (n 40).

## 2. One rule of thumb: B
Matched. A: random 0% (n 60), best rule 49% ±8, A's own expert bot 49% ±8, my planner 46% ±10.
B: best rule 46% ±8, planner 99% ±1. Blows and life x2.4: rule 0%, planner 73% ±14.
As shipped: best rule 86% in A (one rope), 84% in B. Neither passes the 90% "solved" line. A's own auto button wins 93% at tier 8 and 80% at tier 16 with normal ropes.
Caution: my planner may be poor at A. Giving it more plans did not reliably help. In an early set of 40 maps it won 63%.

## 3. Looking ahead: leans B, threshold not met
Counting only harm now, then seeing the enemy's answer: B 27% to 99%; A 31% to 46% (±10 each).
One more turn: B at x2.4 73% ±14 to 83% ±9; A 46% to 52% ±10. Neither gain is proven.
Wins where life fell under 35%, best rule: B 38%, A 20%. With the planner: B 24%, A 22%.

## 4. Do positions decide the play: B, narrowly
Change of cards when I am moved, less the change on solving the same position twice: B .18 ±.05, A .06 ±.04. Gap .12, bar .10. At shipped difficulty the gap is .09, just under.
Warning: in grown B it falls to .07 ±.05.
Never walking (planner): B 38% at x1.3 (from 99%), A 36% at x1 (from 80%). Walking matters in both.

## 5. Does a build change the play: NEITHER
Build told from one map or run (chance 25%): A, four main skills in each of five classes, 78% ±6 (n 200). B, three finds and gear, 94% ±5 (n 80).
Distance between builds in scatter units: A 1.30, B 1.37. The bar was 25%.
Without the kinds of card counted: A 71%, B 76%.
Looking ahead, whole themed decks in B: 100%, distance 6.2. A made-up test, but the rules allow it.
Against expectation: A should have won. Two biases help B: its fights are fixed, and A was played by one bot with one style.

## 6. Does one piece matter: B on play, A on big moments
Turns changed by 10% or more: A supports 15%, knacks 1%, Named items 33% (229 pieces in all); B cards 25%, gear 36% (68 in all). Pooled about 17% against 29%: under the 15-point bar.
Way of playing clearly moved: A supports 11%, knacks 0%, Named 33%; B cards 73%, gear 61%. Changing nothing: 0 to 3%.
Biggest single find: A 40% fewer turns (The Third Bell on the Tallyman), B 19%.
B's small deck makes this easy. It would fade in a bigger one.

## 7. Looking ahead, ordinary growth: B PASSES
Step 10 (4th breath, 5th card, supports, rules): monsters need x6.7 life and x8.7 blows. Rule 54%, planner 99%. Blows 1.8 times harder: 3% against 88% (step 0: 3% against 98%). "Rich" step 10: 9% against 88%.
Free lunch 81% ±8, against A's 90% at tier 16.
Figures 10 and 100 times bigger: shoves and water fall from 14% of harm to 3% and 2%. Poison climbs from 78% to 86% and wins faster (15 turns to 11), because its harm grows with the square of the number.
Against expectation: I thought growth would sink it.

## 8. Extremes and tricks: extremes B, tricks A
B, mock: 9 extreme builds, all further from the nearest ordinary build than ordinary builds are from each other (2.6 to 6.8 against 2.2). Plague wins in 10 turns against 20 to 28. The feared free-card loop did not appear; those thin decks lost.
A, real items: 2 of 8 went beyond the ordinary gap (1.36). Most won faster, not differently. One generic bot played them, which hurts A.
Tricks in B as shipped, played by the planner: 6 of 18 one-card decks win 90% or more (Flensing Sweep, Emberlob, Running Fire, Rime Harpoon, Murkbloom, Tar Barrel). No attack cards: 3 of 4 pairs win 90% or more. No guard cards: 4 of 4 win 100%. Guard only: nobody dies for 60 turns.
Tricks in A: main card only 52% (planner, one rope, n 25); no attack 0%; nothing 0%. A's auto button is its one fail.

## 9. Weak ground and 300 maps: A
Inputs a kill at level: A 4.7, B 6.5. A tier 16 character on tier 8: 1.9. B grown to step 10 on step 0 monsters: 3.7.
300 maps of 30 monsters at 3 seconds an input: at level A 35 hours, B 49; weak ground A 14, B 28.

## 10. The twentieth time: A
Kinds of card played in a turn: effective patterns A 74 (47 to 106 by class), B 41. Exact cards: A 119, B 114, no difference.
B has only four fixed fights, so this partly measures content.

## Verdict
(a) decisions: B, 75%. (b) build design: A today, because it exists; as a base, undecided with a lean to B, 55%. (c) lasting hundreds of fights: A, 65%.
Parts of each. Do not rebuild on B yet.
