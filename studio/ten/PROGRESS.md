13.0 (29 Dec 2026) changed the rules, the monsters' growth and what builds do: the figures now are in `studio/thirteen/BALANCE.md`, chapter 0. Everything below is older.

## 15.0 (31 Dec 2026)
Two cold players. New Tallyman, three maps: the tree at first sight "Path of Exile, but readable"; the first point half a choice (three cards for the Sea Wall, one and none for the others: since then the page names the cards that come later), the second a real one; crossings understood only after opening one (since then the page gives an example). Level 7 Smuggler: found out the build in about 15 taps, made his own (Blind Alley with a glove from the bag), wants to try three more. Figures all exact, but "you fall by 4" was not the whole danger (mended). Marks in CHANGELOG.

## 14.1 (30 Dec 2026)
Two cold players at tiers 7 to 10 (before the last figures). Clarity 6 and 6, tension 9 and 8, power 8 and 9, one more map 8 and 8. One met the captain's second order twice: noticed, understood, answered ("very satisfying"). One fell: believed the page, three taps to the next map. Both called the first turn of a fight a wall of signs.

## 14.0 (30 Dec 2026)
Three cold players at levels 5, 7 and 9, one review of the whole change. Marks (clarity, tension, reward, freedom, one more): first chart to the opening of the shore 7 8 9 8 9; the shore 6 8 3 8 7 (gear for himself, salt kept and risk by name were added after it, nobody new has played that yet); the way down 7 9 7 8 8. Next was a goal for one of them and "a mild chore" for two, the shore and the way down "a real temptation" for both who went. Most named: walking drops Guard, tips over the board, pages after a win.

12.1 (28 Dec 2026) changed what is shown, not the rules: see CHANGELOG.md. Nothing below was measured again.

# 12.0: where it stands (28 Dec 2026)
The fight has changed since the tables below: board 9 by 10, companies, captains, new ground (`studio/twelve/DESIGN.md`). SAVE_GEN is still 10, there was no reset, and fights in progress from 11.3 are carried over. The figures below are of 10.0 and were not measured again.
- Before the last changes, on part of the plans (`studio/twelve/BALANCE.md`): 75% of maps won at an even match, aim 85 to 92. No run with all fifteen plans and every change.
- After the last changes and the five class experts: A careful bot (40 tries a turn, `classes.js 2 40`): even match 92% won (120 maps, standard error 2 to 3; Tallyman 88, Wrecklight 88, Steeplejack 100, Smuggler 88, Wakekeeper 96, each 24 maps, so about 6 either way), two tiers over it 58% (90 maps; Tallyman 61, Wrecklight 39, Steeplejack 56, Smuggler 72, Wakekeeper 61). Ordinary companies at tier 11: 5.5 turns, 39% never touch him, 23% of life a company. The first eight maps of new characters with the quick bot: 100, 100, 87, 93, 80, 87, 77, 80%. Bosses 93%, 7.2 turns.
- Players: Players who knew nothing, one map each on the last build but one: Steeplejack tier 11: 11 turns, a real choice in 8, 106 of 132 life lost, tension 8, choice 8, power 8, one more 8 (the same class the same afternoon: 2 of 10, no life lost, tension 4, choice 3). Wrecklight tier 10: 21 turns, a choice in 7, tension 5, choice 5, power 9, one more 8. New Tallyman, three maps: tension 5, choice 7, power 9, one more 8. Done after them: an order to your hired hand shows what it costs you, first bosses last longer, no raw names, "Wake them" chooses its square.
- Not checked on a real phone.

# 10.0: progress
Orders for tonight: TONIGHT.md (they replace the order in HANDOVER.md). Then BRIEF.md, CLEAR.md, ENDGAME.md, DESIGN.md, TABLES.md, CONTRACT.md. Kept: `release-9.0`, `release-9.5`, `release-9.6`. SAVE_GEN is still 10: characters of 9.5 carry on, and there was no reset.

## Where it stands (27 Dec 2026, 05:00)
9.6 went live at 02:50 and 10.0 at 05:30 (commit 2408b1f, also `release-10.0`). The live link itself was not opened: no browser was connected and the workspace cannot reach it. A fresh copy of `gh-pages` was played instead, and a 9.5 character opened in it. What was not reached: `studio/NEXT.md`.

## Numbers against the gates (bots, 24 tries)
| Gate | Asked | Now |
|---|---|---|
| Fair, all classes, tiers 5 to 16 | 85 to 93% | 88 (600 maps) |
| Classes at a fair map | within 8 | 82 to 97: Tallyman 82, Wakekeeper 86, Smuggler 88, Wrecklight 88, Steeplejack 97. **Missed after three tries** |
| Hard, +2 and +3 | 50 to 70% | 55 and 38 (7 plans, 224 maps). **+3 missed** |
| Leaving out Guard cards (Tallyman) | 15 worse | 21 |
| Guard first, tiers 3 to 4 | under 30% | 26 before the last changes; Guard only 0, attack only 0 to 5% |
| Tier 16 first won | map 60 to 80 | 40, 50, 52, 56, 76. **Early** |
| Something that changes the build, late | 1 in 6 | 17% at maps 76 to 100, 32% after that, but only 3% at maps 26 to 75. **Missed in the middle** |
| Four that belong together beat four others | 15 points | Only Puppet (middle), Yard, Fleet and Brew (late). **Missed** |
| End turn says what you lose | always | 2,000 turns played in a browser, none wrong |
| Real choice on a deep floor | 60% of turns | 58% (one cold player, 12 turns; 23% before the last changes) |

## Cold players (each new to the game, a real browser at 690x735)
| Who | Maps | Real choices / turns | Clarity, tension, choice, reward, one more | Their trick | Worst |
|---|---|---|---|---|---|
| Tallyman, 9.6 | 5 won | 14 / 56 | 8 4 5 7 7 | Stand Fast, then Keep the Count | "I'm not playing a hand, I'm looking for the red card" |
| Steeplejack | 4 won | 10 / 29 | 6 4 4 8 8 | Shock, then any third card | "After map 2 nothing touched me" |
| Wrecklight | 4 won, 3 life left | 23 / 38 | 7 8 8 5 9 | False Light for nothing | A map without a find; burn unexplained |
| Smuggler | 3 won | 16 / 24 | 6 6 8 5 8 | A sneak hit on sleepers, then Collar Up | Taps that walked into a pack |
| Wakekeeper | 3 won | 15 / 28 | 6 7 8 5 8 | Raise, then Toll the Bell | The dead lost their Guard by walking |
| Finished Wrecklight, floors 1 to 15 | alive | 5 / 22 | 6 3 3 7 6 | One Emberlob a pack | Eight floors without a decision |
| New Tallyman, 10.0 | 2 won, third begun | 10 / 17 | 6 7 7 6 8 | Boathook, Stand Fast, Keep the Count (map 3's crowd broke it) | Tall figures hide squares; a tap that does nothing says nothing |
| Finished Wrecklight, floors 10 to 14, 10.0 | alive | 7 / 12 | 6 7 6 8 8 | Emberlob, step up, Stoke | Crowded screen, slow animations |
Everything in the last column of the first six has been changed since, except the Steeplejack's, which was only made a little harder.

## Known faults
- Weak charts and the first two maps are won without thinking, by everyone.
- Signs and life bars pile up when five stand together.
- Nobody has played it on a real phone but Matt; Safari, live sign-in and sound by ear are not checked.

11.2 (28 Dec 2026): a shore against charts, strength won in 70 turns at tiers 5, 8, 11, 14, 16: charts 1.71 1.22 0.83 0.88 0.69, a shore already beaten once 1.33 1.10 0.98 0.66 0.56 (before the hunt 0.39 at tier 5 and 0.13 at 11). `studio/open/worth.js`.

11.3 (28 Dec 2026): finds a chart holds for you to win on the way, by tier 1, 4, 8, 12, 16: 1.16 1.25 0.63 0.70 0.67, of them Named 0.07 to 0.01. So the stage stops a map about once.
