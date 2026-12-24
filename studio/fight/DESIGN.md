# The fight (4.0): you are on the board
## Why it changed
The owner, 24 Dec 2026: "Currently it feels like just spamming cards kills enemies. But we have a grid and configurations of enemies that can give and receive attacks across grid dimensions - thats a lot of unused potential!" He named Duelyst as a game to learn from. In 3.1 you had no place on the grid, every card reached every square, and no blow could be avoided, so the only question was which card did most damage.
What we took from tactics games (ideas, never names, art or cards): your own figure on a small board, a short free move, melee and range, pushing, things worth standing on, your own creatures standing in the way. What is ours: everything is shown before it happens, and what monsters swing at is a SQUARE, not you.

## The rules, in the order a player meets them
1. **You stand on the board** (6 by 6). Once a turn you may move up to 2 squares, not diagonally, for free. More moves cost 1 breath each. You can take a move back until you do something else.
2. **Red squares get hit when you end the turn.** Every monster shows where its blow will land. Stand somewhere else and it misses. The number on a square is what you would take there.
3. **Whoever is standing there gets hit**, monsters too. Get two of them to swing at each other.
4. **Cards have a reach.** Some fly 3 squares, some run in a straight line from you, some only touch what is next to you.
5. **Shove** a monster next to you 1 square for 1 breath. Its swing goes with it. Shove it into something and both are hurt.
6. **Air pockets**: step on one for 1 breath.
7. Your raised dead stand on the board, block squares and can be hit in your place.
A monster's turn: everybody strikes the squares they showed, then everybody moves, then everybody shows the next blow. Nothing is ever done without being shown first.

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
