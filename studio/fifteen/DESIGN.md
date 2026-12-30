# 15.0: a build is something you choose (30 Dec 2026)
The owner: "Do we have enough variation in cards for each class, and enough passive tree nodes that actually help players find different synergies and build archetypes? ... at the moment it feels like you have no choice but to do the full passive wheel thats immediately in front of you and also that the spells you get early end up being the main damage dealers and fit with the first passive wheel. We need to get more creative about the interaction between cards and the passives and items ... more cards for each class and at least one other class oriented passive wheel that can be chosen early ... we might even consider removing passive wheels in their current symmetric form ... something more versatile allowing players to get creative with different skill combinations and these synergising with passives."

## What was measured (14.1)
- Points: 1 at level 2, about 7 at tier 8, about 17 at tier 16. So distance is everything.
- Each class starts at ONE wheel (`START` touches one stone). Its first stone is 2 points away, its great stone 6. The next class's wheel is 6 away. A Tallyman's Bleed (Counting House) is 10 and 14 away, his shoves (Breaker's Yard) 8 and 12; the Smuggler's Poison 8 and 12, though he starts with a Poison card; the Steeplejack's Long Count 8 and 12.
- A place works only with its own great stone, stones of its own and cards of its own kind. So the wheel in front of you, with the cards you began with, is the plan, for everybody. Nothing on the tree rewards two kinds of card together.
- Nine cards a class. The four you begin with all serve the first wheel.

## The idea
1. **Three places at every door.** The fifteen places are handed to the classes, three each, all one step from the start and equally far to the great stone (5 points, as much as the home wheel cost). From the first point on it is a choice.
   | Class | Places |
   |---|---|
   | Tallyman `reaver` | Sea Wall `wall` (Guard), Counting House `ledger` (Bleed), Breaker's Yard `yard` (shove, drag) |
   | Wrecklight `pyre` | Kiln `kiln` (Burn), Lamp Room `lamp` (lure, turn, Weaken, Expose), Winch `winch` (cards that cost 2 or more) |
   | Steeplejack `storm` | Spire `spire` (Shock), Long Count `count` (many cheap cards), Ice House `ice` (Chill) |
   | Smuggler `stalker` | Back Stairs `stairs` (walking, backs), Marsh `marsh` (Poison), Gate `gate` (how a fight begins, reach) |
   | Wakekeeper `binder` | Parish `parish` (the dead), Bell Loft `bell` (Might, hitting himself), Infirmary `infirm` (life, Guard cards) |
2. **No wheels.** A place is streets that branch: rules on the way, no ring to complete, several ways in and out.
3. **Crossings.** Between any two places of a class stands a crossing, a new great stone with a rule that makes the two kinds of card feed each other. It works like a place: with 2 stones from the two places together and 3 (then 4) cards, at least one of each kind, all of those cards do more. So half of one thing and half of another is a build, with a name. Fifteen new archetypes, three a class.
4. **More cards.** Five a class, 25 in all, so that each of the three places has cards of the class, one for the second and one for the third place already among the first picks after maps 1 and 2. At least two of the five are payoffs that open from level 6 on and outgrow the first four cards. At least two serve two places at once.
5. **Finds follow.** Every new card has lines on found items, one Named item a class for a crossing.

## Rules that hold
- Never remove or renumber an id: stones, cards, rules, lines, Named items are only added, at the end of their list. The 255 stones of the tree keep number and rule; only where they lie and what they touch changes. A tree that no longer hangs together is walked again to the same rules as far as the points go, once, and the rest is free (`GEAR.rewalk`).
- Figures are true: whatever a card or rule does goes through fight.js and shows in previews made on a copy (`FT.copy`: add new state there; never touch the real state in a look; `S.ev?.`).
- Balance as in `studio/thirteen/BALANCE.md`: planned, ordinary about 60 to 70% level with the map; no plan with a careful player 50 or less; no card gives more than about half a life of Guard for one breath. A crossing should be as good as a place, not better.
- Plain words. One sentence a card where possible, two at most. Names of the harbour town, no other game's names.
- One new idea a card. Reuse fields that are there before adding a new one.

## Names every part uses
- `CARDS[id]` with `cls`, `rung` (level that opens it). New ones stand after the class's nine.
- `CROSS` (fight_data.js): `[{ id, a, b, cls, n (name), r (its rule), c? }]`. `RULES[r]` with `cross: id, great: 1, n`. `WORKS[id]` is made from the two places by `build10.js`; a crossing counts in `K.wk` as `{ w: id, cross: 1 }`.
- Tree node `{ k: 'great', cross: id, w: a, r }`, added after all old ones.
- Files a class agent may change: its own cards in fight_data.js, its three rules in `CROSS`/`RULES`, fight.js where its rules live (small, commented `15.0`), its lines and Named item in build10.js, its plans in studio/ten/tools/plans.js, its test `tests/fifteen_<cls>.js`, wiki notes for its plans.
