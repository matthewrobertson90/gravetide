# The fight
## 5.0: the fight is a walk up one shore
The format and why it was chosen: `DECISION5.md`. What the rules send to the screen: `WORLD.md`. This file is the rules in plain words, in the order a player meets them.

1. **The map is one shore**, 7 wide and 25 to 50 deep, with everybody on it from the start. You see 8 rows and the view follows you. The boss is at the far end.
2. **With nobody awake you walk for free.** Tap any marked square and you go there. No turns pass.
3. **They are asleep.** A pack wakes when you come within 2 squares (3 if they have a lantern), when you hurt one of them, or when a fight near them runs to its fourth turn. The boss gets up at 4 squares. An amber square wakes somebody: the first tap says who, the second goes.
4. **The first card on a pack hits 40% harder**, on sleepers or on those woken this turn.
5. **In a fight you take turns.** One free move of up to 2 squares, more for 1 breath each. You can take a move back until you do something else.
6. **Red squares get hit when you end the turn.** Everything a monster does is shown first. It swings at a square, not at you: stand somewhere else and it misses. Whoever is standing there is hit, monsters too.
7. **Cards have a reach.** Some fly, some run in a straight line from you, some only touch what is next to you. A dark card reaches nobody from here.
8. **Strike and shove** a monster next to you: one strike a turn is free, a shove costs 1 breath and pushes it 1 square. Into rock it is hurt. Into deep water it loses most of its life if it is ordinary, less if it is fine or rare.
9. **When the last one awake is down you have your breath and hand back.** Choose where the next fight starts.
10. **The water comes in behind you.** It starts on the fifth turn, a row each turn, and stops short of the boss's ground. Waiting with nobody awake lets it take 2 rows. Standing in it costs a tenth of your life a turn, more the deeper you are.
11. **The split.** Once a map two lanes run side by side: a plain one, and one with a better leader and a chest. You see both before you choose.
12. **A leader wears what he drops.** You can see what it is, and how rare, from the first turn.
13. **Air pockets**: step on one for 1 breath. Chests and shrines work the same way.
A monster's turn: everybody strikes the squares they showed, then everybody moves, then everybody shows the next blow.

## What the screen says, and where (c.js)
| Question | Answer |
|---|---|
| Where am I, who is ahead? | The strip down the right side. A dot is a pack (bigger for more, blue for a fine leader, a yellow diamond for a rare one, a ring round it when he wears something), red when awake. Squares are chests, the pale line is the split, the box is what you see, the lamp is you, the water rises from below. Tap it for names. |
| What is further up? | Pull the field down. It springs back. Mouse: the wheel. |
| Who is that? | Tap him, or hold a finger on him with a card up. Asleep: how near you may come, how many of your main card he takes, what he wears, who is with him. |
| What will this card do? | The number on the lifted card is for the one it is aimed at: green is more than usual, red is less. The box names who dies and who wakes. |
| Why can I not play it? | The same box says it: the breath it costs and what you have, nothing in reach, or caged. |
| What is coming? | Lines at the top: the next pack hears you in 2 turns, 5 more are coming, the water reaches you. |
| What does waiting cost? | It says so on the button, which reads Wait with nobody awake and End turn in a fight. |
| What can my class do? | Its button, bottom left. Tap it and a lit square, or pull it onto the square. The Smuggler's is a crate: drag a card in. |
One input made while something is still playing out is kept and done next. Nothing is kept while the monsters move.

# How we got here (4.0)
## Why it changed
The owner, 24 Dec 2026: "Currently it feels like just spamming cards kills enemies. But we have a grid and configurations of enemies that can give and receive attacks across grid dimensions - thats a lot of unused potential!" He named Duelyst as a game to learn from. In 3.1 you had no place on the grid, every card reached every square, and no blow could be avoided, so the only question was which card did most damage.
What we took from tactics games (ideas, never names, art or cards): your own figure on a small board, a short free move, melee and range, pushing, things worth standing on, your own creatures standing in the way. What is ours: everything is shown before it happens, and what monsters swing at is a SQUARE, not you.


## Who does what (INTENT.st in items_data.js; board.js reads it)
| Monster | Moves | Strikes | So |
|---|---|---|---|
| Husk | 2 | the square in front of it | step away |
| Tidehound | 3 | two squares in a line | step sideways, not back |
| Skitter | 3 | all 8 squares round it | get two away, or kill the pack |
| Drowned Archer | 1 | a straight line; the first body in it is hit | hide behind a monster |
| Drowned Deacon | 1 | a cross on the ground where you stood; worse for each card held | move two, empty your hand |
| Barnacle Brute | 1 | three squares in front, very hard, then rests a turn | shove him to face his friends |
| Shellback | 1 | the square in front; blocks 70% from the side it faces | walk round it |
| Lost Keeper | 1 | heals, or throws its lamp at one square | reach it |
| Bloater | 1 | the square in front; bursts on everyone within 1 square when killed | kill it among friends |
| Potman, Net Maker | 1 | a cross / a 3 by 3 on the ground: cages a card / costs 2 cards | be elsewhere |
| Stoker | 1 | explodes round himself on the third turn or when killed | bring him his friends |
| Pallbearer | 1 | three squares in front | kill order |
| Sick Nurse | 2 | the square in front; if she lands it she holds you there | shove her off |
| Harpooner | 1 | a straight line; drags you 2 squares to him | block the line |
| Bone Cart | 1 | rolls down a whole row or column over everything | step out of the lane, leave them in it |
| Glass Ray | 2, over others | two squares in a line; learns your cards | |
| Chorister, Buoy Maid, Eel Knot, Lamplighter | | as before, one square | |
Bosses stand at the far edge. Each move marks its own shape: Slam 3 by 3 where you stood, Volley your row and column, Seventh Wave everything but two columns, Grind and Hush round the boss, Rot every other square, Drain and Bucket three columns, Drag two rows.

## Words
Reach, move, shove, red squares, air pocket. Never "tile", "telegraph", "AoE", "friendly fire" on screen.

# Builds that come online
The owner, same evening: "its also making the build designing and actual game play more engaging than just drag spammy spells ... rewarding combos and make it so that your build eventually 'comes online' as you progress ... feels more like Duelyst". The deck used to be eight copies of two spells and two of a rite. Now it is spells, people and a rite, and a set of rules that set each other off.
## Your turn has four kinds of thing in it
Play cards. Move yourself. Strike once with your own weapon at something next to you, free. Command your crew: each of them may move and strike once a turn. Anybody you do not command acts by himself when the turn ends, so a quick turn is always possible and a careful one is always better.
## Crew (CREW in data.js, rules in crew.js)
Cards that put a person on the board, next to you. Two copies of each in the deck. They hit for a share of your main card, so everything that helps your build helps them. They stay until they fall, and then their card goes back to the discard pile. Three slots: level 1, 6 and 14. At most four stand at once. The Wakekeeper's dead are separate and have their own limit.
## Knacks (KNACKS in data.js, rules in crew.js)
One "when this happens, do that" each. Five slots: level 3, 8, 15, 24, 34. Made to chain: pushing, moving, crew, near misses, ailments and cards played are the triggers, and most effects are also somebody's trigger. Every knack has a limit a turn, so nothing loops.
Engines they are meant to grow into: **Shove** (Rebound, Brittle, Live Wire, Wrecking Yard), **Crew** (Roll Call, Pile On, Pincer, Last Orders), **Footwork** (Near Miss, Sure Feet, Running Start), **Cards** (Third Time, Empty Hand).
## Second Wind counts combos
It used to fill with kills only. Now a kill, a knack going off, a pay-off, a monster hitting its own and a monster pushed into something each fill it by one.
