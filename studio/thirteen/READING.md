# Reading the board (13.0). Takes the place of studio/twelve/READING.md
The owner: "at the moment it makes the board too messy and busy", then: "it's not just about trying different configurations of the same fonts and colours and numbers ... think more deeply about different ways to apply gravetide branded objects and make it really feel like part of the game instead of just a bunch of colours and numbers bolted over the top."

**So what the board has to say lies on it as things.** One light, one bronze, one shadow (`studio/art/ground/gear.py`, one sheet: `assets/prop/gear.webp`). A figure is only written where a figure is needed, and then on a thing.
**Ground says what happens to you. Heads say what somebody does. Lines say who and whom.** Order for the eye: who hits you and for how much, where it is safe, then all else.

| Thing | Means | Never |
|---|---|---|
| **Net line**: hemp with glass floats | The edge of safe ground | round anything else |
| Ground in pale sea light | You can step there and it costs no life | |
| Dark ground, black where it is deadly | You can step there and it costs life, the darker the more | |
| Lines of water beside the rope | Only drawing, as on a chart | |
| **Tally**: a cast plate with a figure | Life you lose if you step there and end the turn, Guard counted | a range, or a guess |
| Black token with a skull | You would fall there | |
| Glass beads | Breath to get there, one each. No bead: free | |
| Anchor | The nearest safe square of that stretch, while yours is not safe | |
| Coals, spores, hooks | End there and you Burn, are Poisoned, Bleed | |
| **Red plate over a head** | He hits you, for so much, and some gets through | |
| Iron plate | He hits you and your Guard takes all of it. Or he hits one of yours | |
| Sea plate, figure struck out | He hits you now and no longer would. His chain lies cut | at rest |
| Bronze plate, a glass and a number | He winds up, so many turns | |
| Glass stud on a plate: amber, green, red | What he leaves on you. **Dark glass: he would, and your Guard keeps it off** | |
| Chain with a barbed head | Who strikes you from where he stands, over a distance | from those who walk first |
| Red lead, whole, short strokes inward | A slam that lands when you end the turn | for a strike |
| Pale chalk, broken, a number in a ring | A slam that lands later, in so many turns | |
| Chalk round a field | Everywhere the monster you touched can strike. Broken: not this turn | at rest |
| Wedges at a life bar | His footing: how many are left. Knocked out: hollow | |
| Dark round stud, a sign in it | He helps the others | |
| Dotted red way | How he walks before he strikes | at rest |
Unchanged from 12: the hired hand's green way, "Falls", what a map asks for, a keg's box, "from behind", plaques on a base.

## When
- **At rest, detailed**: rope, dark, tallies only on the squares next to you (not the one your own plate hangs over), one skull for each deadly stretch, one heap of each sore, anchors if you are not safe, plates, chains.
- **Move open**: every square its own tally, beads and studs.
- **Something touched or held**: as in 12. The ground is laid again as it would be, chains of whoever would miss lie cut.
- **Simple** (the eye, V, `DB.fig` 0): rope, dark, plates, your own plate. No tallies, anchors or heaps, one depth of dark and black.
- Nothing gets through: no plate of your own at rest. End turn says it.
- Life bars of whoever is unhurt are a thread.

## Where
`studio/fx/src/6_sight.js`: `chartOf` (light and dark), `netLine`, `tallies`, `slams`, `seal cast haul stud` for the plates. `coast` and `trail` make loops with round corners from squares, `lay_` lays a strip along points, `plate_` draws a plate as long as it must be. All on the ground is painted into the sheet of marks (`MS` finer on a fine screen) and only when something changes; the rope is kept as a picture. Signs and your own plate: `signBox signs mineBox mineTag threads` in `6_ten.js`. Who is told what: `signs missing paint` in c.js.
A new thing: a function in `gear.py`, a width in `cut.py`, `python3 gear.py "name" final`, `python3 cut.py` (it needs all raw pictures in /tmp/gear).
Every figure is `FT.stand`. `studio/ten/tools/field.py ground` holds it against what really happens.
