# Fights with groups: what other games do (28 Dec 2026)
How far to trust this: the pages were read through a summarising tool, and the design talks (GDC on Into the Breach, Duelyst, Divinity 2) were found but not watched. **[D]** = designers, **[W]** = wiki, **[P]** = a player's, critic's or reporter's write-up, **[R]** = our own reading. Nothing usable turned up on Fights in Tight Spaces' groups or Gloomhaven's monster rules. Wildfrost, Monster Train and Alina of the Arena were not looked at.

## 1. What they do
| Game | In fights with groups | Why it works | Source |
|---|---|---|---|
| Into the Breach | 8 by 8, three mechs, usually outnumbered. New ones dig up each turn; a body shoved onto the spot keeps them down and is hurt | The arrival is a job for this turn, and a monster becomes your tool | [P: PC Gamer preview](https://pcgamer.com/into-the-breach-preview) |
| Into the Breach | Weapons and firing patterns that testers could not follow were cut. Showing who does what came before showing damage | You can only plan against what you can read | [D: Justin Ma](https://gamedeveloper.com/design/-i-into-the-breach-i-dev-on-ui-design-sacrifice-cool-ideas-for-the-sake-of-clarity-every-time-) |
| Slay the Spire | Hand-written encounters: an easy list for the first two or three fights of an act, a hard list after. The same one never comes twice within three fights | A short list feels long if it does not echo | [W: Monsters](https://slaythespire.wiki.gg/wiki/Monsters) |
| Slay the Spire | Groups are small: mostly one to three bodies, gangs of four or five. Many pairs mix two kinds (Centurion and Mystic) | Few bodies, each one a decision [R] | [W: Monsters](https://slaythespire.wiki.gg/wiki/Monsters) |
| Slay the Spire, Gremlin Leader | Starts with two gremlins. With none left he mostly calls two more; with two or more he mostly strengthens them. Never the same move twice running, never more than three gremlins | The leader answers what you did to his followers, so killing order matters | [W: Gremlin Leader](https://slaythespire.wiki.gg/wiki/Gremlin_Leader) |
| Divinity 2 | A fight is meant to be predictable enough to plan, well paced, and to have a plot. Players may grow as strong as they like. Stuns were made less random because chance spoiled planning | Strength is no fault; an unreadable turn is | [D: Pechenin, excerpted](https://rpgcodex.net/article.php?id=10833) |
| Baldur's Gate 3 | The same enemies on other ground make another fight. Even a few goblins have tricks. Enemies are not scaled to you | Ground multiplies a short list of monsters | [D: Matt Holland](https://www.rpgsite.net/interview/9494-baldur-s-gate-iii-interview-discussing-combat-and-gameplay-with-larian-studios-designer-matt-holland) |
| Baldur's Gate 3 | Sides took turns as teams, and monsters were to act quickly, so that large fights would not drag. This was an early version, not the finished game | Waiting is a cost, thinking is not | [D: same interview](https://www.rpgsite.net/interview/9494-baldur-s-gate-iii-interview-discussing-combat-and-gameplay-with-larian-studios-designer-matt-holland) |
| Duelyst | Mana tiles in the middle draw both sides together. Taking one greedily can be a mistake | A square is worth a risk before anybody has struck | [P: PC Gamer primer](https://pcgamer.com/duelyst-primer-six-things-new-players-need-to-know) |
| Shogun Showdown | A single line of squares, rooms in waves. Trade places with somebody about to strike and he hits his own | A crowd becomes an opportunity; felling three at once clears room for the next wave | [P: PC Gamer review](https://www.pcgamer.com/games/roguelike/shogun-showdown-review) |

## 2. Ten principles
The principles are our conclusions from the table, not rules any designer has stated. "DESIGN" is DESIGN.md; "code" is what `shore10.js`, `aims.js` and the wiki say today.

1. **Show who does what, and in which order.** DESIGN: partly. Orders and hatches are shown; with eleven bodies, who strikes where needs its own check on a phone.
2. **Bring them in over time, and let the arrival be fought.** DESIGN: yes, with hatches and bodies standing on them.
3. **Make some worth more than others.** DESIGN: yes, the captain and his purse.
4. **Let the leader answer what you do.** DESIGN: no. His order is the same from first turn to last.
5. **Turn their numbers against them.** DESIGN: partly. Kegs and oil do it; the code already lets blows hit their own.
6. **Let the ground change the fight.** DESIGN: yes, six kinds of place.
7. **Give a square worth walking to.** DESIGN: only as an intention in part 1. Part 3 has no such square, only places to avoid or block.
8. **Let the player be strong; ask another question.** DESIGN: yes, and it says so outright.
9. **Write the groups and control the repeats.** DESIGN: half. Thirty companies are written; the code avoids a repeat within a map, and we saw no memory from map to map.
10. **Spend the player's time on his turn, not theirs.** DESIGN: no. It says nothing about how long eleven bodies take to move.

## 3. What to add next, cheapest first
**1. No echo between maps.** From Slay the Spire's rule.
Remember the last six companies met and leave them out at the next deal; two neighbours on a map never share an order.
Cost: a short list in the save and one filter in `X.company`. Decided at the deal, so nothing is rolled later.

**2. Two or three orders for each company.** Baldur's Gate's lesson, applied to orders.
Each company now has one fixed order, so its name gives away the answer. Write down which others suit it: The Shield Wall under Close Ranks, or under More to Come.
Cost: a list in place of one word in `COMPANY`, then a balance run. Thirty companies become sixty to ninety fights with no new art.

**3. One movement for all of them.** From the complaints in part 4.
The rank and file walk at the same moment, then blows land one by one, those on you last. Bodies who only walk get no pause of their own.
Cost: display only, no rule changes. Try for a monster turn under three seconds at normal speed (our target, not a sourced figure).

**4. The lamp square.** From Duelyst's tiles.
One lit square near the middle: end your turn on it for 1 breath next turn, once a fight. If one of them ends there first, the captain has it, and his next order is stronger.
Cost: one ground mark, one rule, and monsters who want the square. It rewards stepping into Caught Between, which is the point.

**5. A captain with a second act.** From the Gremlin Leader.
When half of his company are down he changes once, and says so a turn ahead: calls two up through a hatch, comes forward himself, or sends the rest at you together.
Cost: three behaviours, one per captain, fixed at the deal. This most directly gives Pechenin's plot: beginning, turn, end. Do not combine it with More to Come.

Not proposed because the game has it: goals other than killing everybody (wreck, runner, winch, in `aims.js`).

## 4. Warnings
| Complaint | Who says so | How to avoid it here |
|---|---|---|
| **Long enemy turns.** Late fights in Baldur's Gate 3 are called a slog: each body moves slowly, and allies run by the computer add more waiting | [P: Gamepur](https://www.gamepur.com/guides/how-baldurs-gate-3s-difficulty-makes-act-iii-combat-a-slog) | Idea 3. Measure seconds per monster turn in `tools/mobs.js` runs or by hand, and include builds with many raised dead |
| **Swarms that are tedious, not hard.** The same writer finds masses of enemies a test of patience | [P: Gamepur](https://www.gamepur.com/guides/how-baldurs-gate-3s-difficulty-makes-act-iii-combat-a-slog) | Cap how many are up at once; the Gremlin Leader has a cap. Late tiers here add husks and hounds: add a role before a fifth husk |
| **Losing your turn.** Stuns are named as more waiting | [P: Gamepur](https://www.gamepur.com/guides/how-baldurs-gate-3s-difficulty-makes-act-iii-combat-a-slog) | Nets and hooks may take squares from you, never all your breath |
| **Boards nobody can read.** Testers of Into the Breach saw the damage but not whose it was | [D: Justin Ma](https://gamedeveloper.com/design/-i-into-the-breach-i-dev-on-ui-design-sacrifice-cool-ideas-for-the-sake-of-clarity-every-time-) | Tap a square: everybody aiming at it lights up, with the total. One order on the board, never two |
| **Every fight is "kill them all".** Said of many Gloomhaven scenarios | [P: Opinionated Gamers](https://opinionatedgamers.com/2020/11/28/gloomhaven-does-it-live-up-to-the-hype-review-by-rj-garrison/) | Keep the one chart in three with an aim; the captain's purse gives ordinary fights a second goal |

Our own worry, from no source: if killing the captain first is always right, the orders do not matter. Count how often he falls first in simulated play. Above about two in three, his place or his purse is wrong.

**Three lines in DESIGN.md part 1 that these sources did not confirm** (they may come from the unwatched talks): that spawning is Into the Breach's strongest lever for difficulty; that Pechenin said one trick may not carry a player everywhere; and that the ground is half of the fight.
