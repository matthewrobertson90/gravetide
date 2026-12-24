# Smuggler, built (cls_stalker.js)
**The turn:** hide a card, get behind them or make them look away, poison them, call the poison in.

## Built
| Part | Rule now | Level |
|---|---|---|
| Two cards | Eel Knives and Bottled Storm. A line gains 25% for each monster it passes, up to 75% | 1 |
| Contraband | You choose the card. Free from the next turn, 50% harder for each turn hidden, up to 200%. What you do not play goes back by itself. Each card grows once only while nobody is awake | 2, second place at 10 |
| Blind Side (knack) | 50% more to anybody asleep, staggered or with his back to you (the three squares behind him) | 3 |
| Call It In (rite) | One square and those beside it: 80% of the poison left goes off and is used up. A kill passes half to its neighbours. Aimed; finds its own best square if none is given | 5 |
| Decoy Boy (crew) | Set down up to 4 squares away. Everybody within 3 turns to look and goes for him. Sleepers walk to him, stay asleep and stop hearing you | 6 |
| Poison | 20% of the hit a turn (was 12), no limit of 30. For every class. Knives' own hit cut by 20% | |
| Eelmonger | More poison, deaths spread it, clouds for 2 turns, evasion, double poison from the crate | class points |
| Moonless | One more crate, sleepers killed by Contraband wake nobody, cards, critical hits, stronger Blind Side | class points |
| Keystone False Papers | No pack wakes until your third card in a turn. One card fewer | |

Items: One Eel (level 16), The Long Cellar (27), Bill of Lading (35), The Back Stairs (35), Moth's Coat (52, meant for bosses only: the loot tables must say so). Only a Scratch now passes on all the poison.

## Changed or dropped
- **Blind Side 60% became 50%.** With the ambush and a hidden card it already multiplies to more than three.
- **Bottled Storm ignores extra projectiles and chains** and takes 15% damage for each instead. With three extra projectiles it was a net again and hit five of five.
- **The boy also hides you from sleepers.** Without that, a lookout he drew towards me woke the pack.
- **Running Start and Slipstream** left the kit; both can still be found.
- **35 flat murk damage** at the start, so that the first bolt kills an ambushed Husk.
- **Class modifiers** other than the loot engineer's two trade lines are not on drops. The stats `blind`, `lineG`, `hideT` and `ailT` are ready for that.

## Shared changes
- `CLASSES[x].on` brings a rite or crew in later; `gift` now also equips a knack.
- `HINTS[class]` is asked first by the thinking bot and by autoplay.
- Monsters face whoever they are going for, not always you.
- The bots could walk between two squares for ever while nobody was awake; limited in `B.tactics`.
- `tests/careful.js` crashed on the shore (`W.later`); fixed.
- `tests/cls_stalker.js` (38 checks, all pass) replaces three old Contraband checks in `tests/rules.js`. That file still reports about 70 failures and `tests/tree.js` 2 to 4. I fixed the three that named my changes; I did not trace the rest.

## Played by hand
The opening of maps at levels 1, 3 and 15 and at tiers 8 and 12, not whole maps; the bot played the rest. Not played by hand: tier 16, and levels 4 to 10 in order.
- **Tier 12, One Eel and Moonless:** boy and two hidden cards in a quiet turn. Next turn two cards killed a rare and a Shellback; Call It In finished a Tidehound.

## Measured
A snapshot: item and monster numbers were still moving. 24 maps a cell.

| Tier | Masher lost (target) | Thinker lost (target) | Thinker's turns |
|---|---|---|---|
| 3 | 0% (5) | 0% (0) | 10.5 |
| 5 | 13% (25) | 0% (1) | 16.0 |
| 8 | 8% (45) | 0% (3) | 17.0 |
| 12 | 4% (60) | 0% (6) | 15.7 |
| 16 | 4% (70) | 0% (12) | 14.4 |

- **The masher target is missed from tier 5 up.** With harder monsters about half an hour earlier he lost 83 to 100% at tiers 8 to 16, and the thinker still 0%. All five classes were this safe in the same snapshot (10 maps a cell), so it is the monsters' curve, not this class.
- **First 12 maps, two careers a player:** good and sensible lost none, careless lost maps 7 and 12 once each.
- **Setting up is worth it:** without the class's own decisions the same bot takes 30.9 turns at tier 12, not 19.7.
- **Builds at tier 12, 12 maps each:** 17 to 21 turns whichever item or class points; Moonless 24.5, because the bot does not use its third place well. I then raised Moonless a little and did not measure it again.

## Still open
Pictures: `callin`, `cr_decoy` and `blind` are copies of older ones; five items need their own. List at the end of cls_stalker.js. The guide does not yet teach hiding a card.
