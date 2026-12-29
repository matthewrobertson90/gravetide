# Reading the board (13.0). Takes the place of studio/twelve/READING.md
The owner: "at the moment it makes the board too messy and busy", then: "it's not just about trying different configurations of the same fonts and colours and numbers ... think more deeply about different ways to apply gravetide branded objects and make it really feel like part of the game instead of just a bunch of colours and numbers bolted over the top."

**So what the board has to say lies on it as things.** One light, one bronze, one shadow (`studio/art/ground/gear.py`, one sheet: `assets/prop/gear.webp`). A figure is only written where a figure is needed, and then on a thing.
**Ground says what happens to you. Heads say what somebody does. Lines say who and whom.** Order for the eye: who hits you and for how much, where it is safe, then all else.

| Thing | Means | Never |
|---|---|---|
| Stone in the light: its own relief stands out, brightest along the edge | You can step there and it costs no life | an even veil |
| Red line where the dark begins | The edge between the two, on the dark side only | round anything safe |
| Rim of your own square, its near half before your feet | Pale: nothing gets through to you. Red on dark: it does. Guard counted | |
| Ground under dark water, black where it is deadly | You can step there and it costs life, the darker the more | |
| **Tally**: a cast plate with a figure | Life you lose if you step there and end the turn, Guard counted | a range, or a guess |
| Black token with a skull | You would fall there | |
| Glass beads | Breath to get there, one each. No bead: free | |
| Coals, spores, hooks | End there and you Burn, are Poisoned, Bleed | |
| **Red plate over a head** | He hits you, for so much, and some gets through | |
| Iron plate | He hits you and your Guard takes all of it. Or he hits one of yours: only while he or they are touched | |
| Sea plate, figure struck out | He hits you now and no longer would. His chain lies cut | at rest |
| Bronze plate, a glass and a number | He winds up, so many turns | |
| Glass stud on a plate: amber, green, red | What he leaves on you. **Dark glass: he would, and your Guard keeps it off** | |
| Chain with a barbed head | Who strikes you from where he stands, over a distance, and some gets through | from those who walk first, or whose blow your Guard stops |
| Red lead, whole, short strokes inward | A slam that lands when you end the turn | for a strike |
| Pale chalk, broken, a number in a ring | A slam that lands later, in so many turns | |
| Chalk round a field | Everywhere the monster you touched can strike. Broken: not this turn | at rest |
| Wedges at a life bar | His footing: how many are left. Knocked out: hollow | |
| Dark round stud, a sign in it, over a head | He helps the others | |
| The same stud beside a life bar, the sign of a pennant in it | The captain's order helps him | at rest: only while the captain is touched, and as they wake |
| "Dies" on a sea plate | What is on him takes the last of his life when you end the turn | a skull |
| Grate that glows and shakes | Somebody comes up there next turn. Two strokes of chalk: over the edge | |
| Plaque "Captain" | He leads them | beside other plates: then his pennant says it. Always while they wake or he is touched |
| Small signs under a life bar | What is on him, each with its own sign and colour. Touched: with figures and names | |
| Tarred cable | The winch's own | a chain: chains aim at you |
| Dotted red way | How he walks before he strikes | at rest |
Unchanged from 12: the hired hand's green way, "Falls", what a map asks for, a keg's box, "from behind", plaques on a base.

## When
- **At rest, detailed**: light, dark, one skull for each deadly stretch, one heap of each sore, plates, chains. No square tells a figure: what is written then is what each of them does to you, and what you lose.
- **Move open**: every square its own tally, beads and studs. Not your own plate. A finger on a square you can reach always means the square (`meant` in 6_ten.js), and so does one on a lit square with a card or an order in hand.
- **Something touched or held**: as in 12. The ground is laid again as it would be, chains of whoever would miss lie cut.
- **Simple** (the eye, V, `DB.fig` 0): light, dark, plates, your own plate. No tallies or heaps, one depth of dark and black.
- Nothing gets through: no plate of your own at rest. End turn says it.
- Life bars of whoever is unhurt are a thread.

## What flies (`studio/fx/src/6_say.js`)
Whoever something happens to has one place over his head. In it one figure, large: blows add up in it, so it ends where the card, or End turn, said it would. Under it one line: the one or two words that weigh most (`RANK`). What a wedge, a shield or a life bar shows by itself gets no words. A place lies on no other, on no life, plate or banner: it moves aside, then loses its line, then is smaller, then waits. Use `tell` (a figure or words), `kept_` (Guard took it), `lays_` (a word laid on him), `pop` (a spot). Never write to `N` yourself.
Plates (`signLay`, `weighLay`) keep off you, off life bars and off each other; one that had to move has a thread (`toHim`), and a finger on it means its owner. Banners go where nobody stands and are gone about a second after you may act, at once if they touch a plate.
`GP=8214 python3 tests/polish13.py [sizes] [folder]` proves with taps what is said here of fingers, plates and sheets.
`GP=8212 python3 tests/crowd.py [sizes] [folder]` measures all this in the page, picture by picture. Run it after any change here.

## The ground (`studio/fx/src/6_ground.js`)
`chartOf` gives the shapes, `tideMask` paints them small, `tide` draws them in two strokes under the squares. The first MULTIPLIES the ground, so light and dark take the relief of the stone itself. Do not lay a colour over the ground instead: that is what looked like concrete. Light and dark must be told apart in grey. If the shader fails, `chartOf` paints flat washes.

## Where
`studio/fx/src/6_sight.js`: `chartOf` (light and dark), `tallies`, `chalked` (a keg's field), `slams`, `seal cast haul stud` for the plates. `coast` and `trail` make loops with round corners from squares, `lay_` lays a strip along points, `plate_` draws a plate as long as it must be. All on the ground is painted into the sheet of marks (`MS` finer on a fine screen) and only when something changes. Signs and your own plate: `signBox signs mineBox mineTag threads` in `6_ten.js`. Who is told what: `signs missing paint` in c.js.
A new thing: a function in `gear.py`, a width in `cut.py`, `python3 gear.py "name" final`, `python3 cut.py` (it needs all raw pictures in /tmp/gear).
Every figure is `FT.stand`. `studio/ten/tools/field.py ground` holds it against what really happens.
