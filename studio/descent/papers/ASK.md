# What each expert is asked (26 Dec 2026)
You are one of three designers asked for a separate proposal for Gravetide 9.0. Do not read the others' papers before yours is finished.
Read: `studio/descent/BRIEF.md` (the owner's words; everything in it binds), `studio/open/DESIGN.md`, the 8.0 to 6.0 entries of `CHANGELOG.md`, `studio/feel/CLEAR.md`, `studio/fight/WORLD.md`. Look into code only for a fact you need (lines are very long: search with `python3 /tmp/d/g.py "regex" 300 file.js`, never cat a whole script). Look at how good roguelikes and action RPGs handle visible goals, risk and variety between runs: at most 6 web calls. Take principles; never names or art.
Play: `node studio/lab/lab.js PORT` then `curl -s localhost:PORT --data-binary 'help'` (studio/lab/README.md). Play at least one map and one visit to the Marsh with your class at the tier given, turn by turn, before you write.

## Facts
- Charts: tiers 1 to 16, three arms, then gates (17), the Gravetide (19). `h.maxTier` is the best tier won. A map is 10 to 20 turns, 4 to 8 minutes. 7 won maps is about tier 3; 18 won maps about tier 6 to 8.
- Open shores now: tier is chosen by the player. Marsh (21x38, from 7 won maps, hard corner Braddock) and Ribs (23x36, from 18, hard corner Oake). Start in the south, corner in the north-east. Fights happen in a 7x8 window. 11 named places each.
- Fathoms now: after the Gravetide, tier 17 + depth, each an ordinary map; pays more per depth. Nobody knew it existed. `h.depth` is the deepest cleared and must keep its meaning for its owner.
- The fight: 7x8 squares, about 4 breath and 5 cards a turn, blows shown as red squares first, breath kept braces, dodging makes the next card stronger, crew, knacks, Second Wind.
- Blessings now: one of three once a map (`BOONS` in data.js): mostly plain numbers.
- Crafting now: four embers (flux, graft, zenith, hollow), inks, marks, bench; charts are rolled for danger, 36 lures, 43 letter sets, Soundings (chart passives).
- What exists to build with: 21 monsters, 16 formations, 12 bosses with voices, 6 rivals, 6 biomes of ground and light, hazards (pool, oil, fire, ice, vent, spore, rock, deep water), chests, shrines, a wreck, a bell. New art is possible in Blender, a handful of pieces.
- It is one night's work by one director and helpers. What cannot be built well tonight must be left out by you, not by me.

## Write (at most 900 words, plain sentences)
1. What the player is working towards, minute by minute, in the first ten minutes after this opens, and in week three.
2. Part 1: how strength is said, in the exact words on screen, and where. How a fall is explained.
3. Part 2: which tiers lie where on the two shores; what a won chart visibly does out there; what the one ladder looks like at 690x735; what pays, what does not.
4. Part 3: the run. Entrance, length, one level's shape, the choices with real examples of six to ten temporary powers that bend a build (say how each plays differently with two of the five classes), risk and banking, what is lost on a fall, where strong characters start, the ladder's strengths, the rewards (name them, say why charts cannot give them and why nobody is forced to descend), what `h.depth` becomes.
5. What you cut from the game as it stands. At least as much as you add.
6. What goes stale first, and after how many runs.
7. **How we would know you are wrong**: three observations of cold players or numbers, with thresholds, each of which would make you drop a part of your own proposal.
