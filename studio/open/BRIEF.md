# Open waters: the brief (25 Dec 2026, late)
## In the owner's words
"Currently it feels like you do the same thing over and over: kill a bunch of monsters, go forward, kill some more, forward again, boss. How can we create more variety? ... make the game play loop more interesting."
"What if we introduce something a bit like how Destiny works, where those repetitive maps are kind of like 'strikes', but strikes aren't the only thing to do. There are also more open world areas where you can do a lot more blasting with your build through enemies, so bigger grids that loop around and have interesting designs, but then maybe you get missions to explore these areas, and they also have the passive tree, gear, skill tabs as areas you can teleport around to, but they are separated by open world areas that you can grind in and farm mobs and have events and harder enemies also within them. We just need to work out how we can weave this into the same picture as the current end game PoE style mapping setup we have."
This overrides "no new systems" (5.0) for this work only.

## Why maps feel the same (read from world.js)
Every map is the same sentence: 4 to 8 slabs of 6 rows, each with one sleeping pack of 3 to 5, exactly one split, one or two side pockets, the tide behind, the boss at the end. 20 slabs and 16 formations change the picture, not the question. The goal never changes and the way is always up.

## What the engine already allows
- The window already has a sideways place: `W.ox` runs through world.js (`X.frame` takes oy and ox, moves everybody by dx, keeps who is dead in `W.packs`). A place wider than 7 with loops is mostly supported by the rules.
- What is not ready: the drawing and the interface take `W.w === COLS` for granted (6_shore.js 15, 36, 78; `uW` in c.js), the camera only slides up and down, the ground sheet is a ring of 80 rows by 7, and the strip, the shore map, `nextStop`, `walkOn`, the tide, the bots and the shore tests all assume one way up.
- 7.0 gave a view that stays where it is put, which an open place needs.

## Proposal to start from (a director's view, to be tested, not a decision)
- **Two kinds of outing.** Charts stay what they are: short, rolled, a boss at the end (the strikes). **Open waters** are lasting places, about 21 by 40, that loop: no tide at your back, no single way, no chart spent. You go for as long as you like and leave by any mooring with what you have.
- **What you do there:** packs are larger and weaker, so a build can be let loose; they come back when you have been round. One to three jobs at a time from the harbour's people (hunt somebody by name, bring something back, hold a place, ring a bell, follow a trail). Events you come upon: a rival, a Rip, a Sealed Hold, a wreck. A few harder places in the corners with somebody much too strong for now.
- **How it feeds the charts and they feed it:** open waters are where charts, lures, letters and keys are found by what you hunt and where; charts are where the best gear and the bosses are. A won chart changes the open water next to it. The sea chart is the one map of both.
- **The harbour as a place:** Gear, Skills, Tree and Market stand as places you walk to and can also jump to from the bar at the foot at any moment. The bar must never go: a walk to change a gem would be a chore on a phone.
- **And charts need variety too**, cheaply: shapes and aims in place of one sentence. Hunt (a rare who runs from pack to pack), Hold (stand at the winch while they come), Escort, Race the tide, Nest (kill the callers first), Two bosses, a crossing with no fork, a ring. Each map says its aim in one line on Set out.
- Dangers: size of the job; a grind with no aim; balance of pay between the two; no timers, dailies or streaks (standing order).

## Before building the whole of it
Prove the smallest thing that answers the question "is this more fun?": one open water in one biome with two jobs, one event and one hard corner, playable, beside three new chart aims. Then grow it.
