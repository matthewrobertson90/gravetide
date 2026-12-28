# The Smuggler in 12.0 (28 Dec 2026)
**Short answer.** He is not weak. The 73% was before the gentler blows, and the 14-try bot plays him badly: at 40 tries he wins 95% at an even match and 77% two tiers over it. That is above both aims. Changed: less safety from Collar Up, more from decoys, more worth in the poison pieces nobody needed.

## Questions
| | |
|---|---|
| Can he get behind them? | Yes. Bot (14 tries): once in two turns with the Back plan. By hand: Round the Back on to a captain at the far end, Gutting Knife x3, captain dead, the rest Weakened, two cards. The best turn I had |
| Do decoys pull a company apart? | Not enough: one decoy drew 0.95 of the 3.5 awake. At reach 3 it draws 1.8, and the struck-out figures show it. By hand: "you fall, by 106" became "nothing" with Collar Up, two steps and a decoy |
| Does poison pay in time? | Yes, from the second turn. Two Murkblooms killed one and nearly a second on turn 2 |

## Research, and what it decided
- [Slay the Spire on data](https://gamedeveloper.com/design/how-i-slay-the-spire-i-s-devs-use-data-to-balance-their-roguelike-deck-builder): a card nobody takes is not in the game, so buff it; one in every winning deck is too strong. Decided: Murkbloom up, Collar Up's lines down.
- [Input and output randomness](https://gamedeveloper.com/design/how-randomness-contributes-to-strategic-thinking): the writer argues with the view that chance after a choice should go. Decided: nothing rolled in any change.
Two searches and two pages. Both pages read as summaries.

## Before and after
| Wins % (maps), standard error | Before | After |
|---|---|---|
| Even match, 14 tries: Brew / Back / Decoy | 83 (40) +-6 / 78 (32) +-7 / 81 (32) +-7 | 94 (32) +-4 / 81 (32) +-7 / 91 (32) +-5 * |
| Two tiers over, 14 tries | 30 (40) +-7 / 31 (32) +-8 / 53 (32) +-9 | 53 (32) +-9 / 31 (32) +-8 / 31 (32) +-8 * |
| Even match, 40 tries, 20 maps each: too few for one plan | 95 / 90 / 100 | 95 / 95* / 95* |
| Two tiers over, 40 tries, 20 each | 75 / 70 / 85 (all 77 +-5) | 85 / 75* / 80* |

\* Measured while Strong Stock still made Poison grow (taken back, see below). Only Brew at 40 tries was run again after that.

| Packs at an even match (`mobs.js`, 40 tries, 23 a plan, +-10) | Never touched him | Life lost a pack |
|---|---|---|
| All three, before | 41% | 22% |
| All three, after * | 33% | 24% |
| Brew, before > final state | 48 > 43% | 26 > 21% |

## Changes
| What | Why | Effect |
|---|---|---|
| Found lines on Collar Up: "draws a card" and "2 squares for free" each cost 9 Guard. The same line twice counts once | These two lines made the tester's 34 Guard, card and 2 squares for 1 breath. They were free and stacked | With both 6 Guard at level 1, not 24. Untouched packs, all plans, 38 > 33% |
| Decoy draws from 3 squares, not 2 (`T10.draws`) | They stand further apart | 0.95 > 1.8 drawn. Life lost at an even match 86 > 69% a map (14 tries) |
| Murkbloom hits for 3 as well, Poison 3 > 4 | Worth nothing to an ordinary character: 63% with it, 86 with Split Volley, 79 with a second Eel Knives (56 maps, +-6) | 79 |
| Goes Round the Village: 3 Poison on everyone awake, not 4 within 2 squares | +4 +-6 | +13 +-7 |
| Queasy three times a turn, not once: Murkbloom weakens a group | +2 +-4 | +9 +-5 |
| Under the Ribs 3 > 5 Poison | +2 +-2 | +2 +-2: still weak |

Tried and taken back: Strong Stock growing Poison by a quarter a turn. Brew then beat bosses a turn sooner (5.9 > 4.8) and lost 41% life a map, not 68. As it is now: 5.2 and 55%.
Tried, not taken: Murkbloom with more reach (66), 6 Poison (70), or a hit of 4 (89, better than anybody's card).

## Left alone
- Knows the House +32 +-8, more than twice its neighbours (Light Feet +14, Nobody Looks Up +9). A second free square is worth more since everybody has one. It is a great stone, and cutting it cuts the Back plan.
- Turncoat +30, Round the Back +27, Call It In +21, Decoy +20, Lamp Out +18. Strong, and each asks for a target and a place.
- Rigs were not screened one by one. Named items: only read. Only a Scratch changes with its two stones.

## Played by hand
Under the plan of 90 calls and three maps: the machine was overloaded and a picture failed twice. Three first companies in part (Back tier 11, Decoy 9, Brew 9), 8 full turns, no company finished, no boss. The Back company was before any change; Decoy and Brew had the new decoys, Brew also the new village stone. Nobody has played Murkbloom's hit or the Collar Up lines by hand. Real choices in 7 of 8 turns, one dead turn (Brew, turn 3).

## Proposals for shared things
1. **He is above the aim two tiers over it: 77 +-5 at 40 tries, aim 30 to 50.** Check the other classes at 40 tries before touching anybody: 14 tries hide strength.
2. The Kilnwife fell on turn 2 to a tester. In my runs 4 of 105 bosses fell in under three turns, 2 of 103 before. Her case was not looked into.
3. Giving an order to the hired hand cannot be left by touching empty ground, only by touching him.
4. `tests/fixes.js` fails "they run" now and before my changes.
