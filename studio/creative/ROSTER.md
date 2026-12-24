**Since 4.0 the rules of each monster are in `../fight/DESIGN.md` and INTENT in `items_data.js`. Where this file speaks of rows, the front, winding up or aiming, it describes 3.x. Looks, names and reasons still hold.**

# Roster expansion (3.0): 12 enemies, 5 bosses, 16 formations
**Rule:** an enemy earns its place by asking the player a question no other enemy asks. If you would play the same card at it as at a Husk, it is not finished. One rule each, sayable in one sentence, shown before it happens (intent icon and long-press text), and always with at least two answers. They are townspeople and working gear first, monsters second: a job, a tool, what the water did to them.
Existing nine: Husk (walks and hits), Tidehound (fast), Skitter (swarm), Archer (aims, never misses), Deacon (your hand size), Barnacle Brute (winds up), Lost Keeper (heals), Shellback (first hit blocked), Bloater (explodes on you).

| id | Name | Home, first tier | One rule | The question | Look |
|---|---|---|---|---|---|
| `potter` | Potman | Saltmarsh, 2 | Winds up a turn, then throws a crab pot: one random card in your hand is caged and cannot be played for 2 turns, or until he dies | who first? | broad old fisherman bent under a tower of wicker crab pots, one held ready in a long arm, small claws poking through the weave |
| `eels` | Eel Knot | Saltmarsh and Glass Reef, 2 | A hit that does not kill it splits it into two knots, each with half of what was left (twice at most) | one big hit, or a mess? | a rolling ball of black eels tangled round a drowned man's boot and a lantern glow deep inside, many small mouths |
| `stoker` | Stoker | Cinder Coast, 2 | Gets hotter every turn. After 3 turns, or when he dies, he explodes: heavy cinder damage to every monster within one square, and to you if he is in the front two rows | bomb them with him, or rush him? | heavy boiler-room man whose belly is an iron furnace door, shovel in hand, three glowing vents on the shoulders that light one by one |
| `lamplighter` | Lamplighter | Cinder Coast and Sunken Nave, 3 | Each turn lights the strongest unlit monster: it hits 40% harder and with cinder until the Lamplighter dies | cut the source, or the strongest? | tall thin man on short stilts, long pole with a live flame, coat hung with glass chimneys, wax-dripped top hat |
| `chorister` | Chorister | Sunken Nave, 3 | All Choristers share damage: what one takes is split evenly between every Chorister standing | gather or avoid them? | small robed figure, open round mouth with light inside, ruff of oyster shells, hymn sheet of kelp; reads well in rows of three |
| `bearer` | Pallbearer | Sunken Nave and Blightwood, 4 | When it falls, the last monster to die this fight gets up again with 40% life | kill order | huge stooped mourner in a wet black coat with a small coffin strapped to its back, lid half open, cold light in it |
| `netter` | Net Maker | Blightwood, 3 | Winds up a turn, then casts a net: you draw 2 fewer cards next turn | stop it this turn or accept it? | long-armed old woman tangled in her own nets, floats and lead weights, net spread between both hands like a cat's cradle |
| `leech` | Sick Nurse | Blightwood, 4 | At the front it latches on: hits every turn, 50% harder each time, and heals by what it takes | never let it settle | nurse's cap and apron over a body of swollen leeches, enamel basin, too many hands |
| `whaler` | Harpooner | Whalebone Flats, 4 | His harpoon sticks in you: while he lives, breath you keep blocks half as much. He throws from any row | your safety net has a hole | rangy hunter in a whalebone cage-vest, harpoon with a rope running back to a winch on his hip |
| `cart` | Bone Cart | Whalebone Flats, 3 | Waits a turn, then rolls three rows straight down, crushing any monster in the way. Hits very hard if it reaches you | leave them in its path? | runaway cart built of whale ribs and iron wheels, heap of skulls, nobody pulling it, a lantern swinging |
| `ray` | Glass Ray | Glass Reef, 4 | Learns: each card that has hit it does 70% less to it for the rest of the turn | vary your cards | manta ray of cracked stained glass gliding at chest height, light through its wings, trailing lead lines |
| `buoy` | Buoy Maid | Glass Reef, 5 | Takes half of all damage aimed at monsters next to her | break her or go round? | rusted bell buoy grown into a woman from the waist, crown of the cage and bell, weed skirts, welcoming arms |

Weights and numbers: start from the nearest existing enemy. New ones appear from their first tier in their home, one tier later in "any enemy" rolls, two tiers later everywhere above tier 8. From tier 9 two of the twelve may be rare leaders with their own names.

## Formations (about half of all ordinary waves; the rest stay loose)
Hand-made groups with places on the grid, each a small tactical picture, scaled by tier with loose filler. Names are for us; show nothing. Shield Wall (Shellbacks in front, Archers behind). Choir Practice (3-5 Choristers in a row, a Deacon behind). Funeral (Pallbearer, four Husks two by two in front). Powder Store (Stoker in the middle of a tight crowd). Night Round (Lamplighter behind a Brute and Hounds). The Pack (all Hounds, two rows). Swarm (all Skitters, wide). Rock Pool (Buoy Maid ringed by Skitters and a Shellback). Runaway (Bone Carts behind Husks in two lanes). Sick Ward (Nurses, Bloaters, a Lost Keeper). Market Day (Potman, Net Maker, a crowd). Whale Hunt (two Harpooners at the back corners, Brutes in the middle). Glass House (Rays and a Keeper). Low Water (Eel Knots spread wide). Firing Line (Archers across the back row, nothing in front). Procession (a rare leader with a matched guard).

## Bosses
| id | Name | Joins | What is new | Look |
|---|---|---|---|---|
| `b_council` | The Town Council | the ordinary pool, tier 5+ | Levy: your next turn's cards cost 1 more for the first card, then normal. Motion Carried: heals if three or more monsters stand. They paid Ansa Crewe to put out the light | five drowned councillors fused along one long table that walks on many legs, chains of office, a gavel, a lamp nobody will look at |
| `b_dredge` | The Dredger | the ordinary pool, tier 4+ | Drag: every monster moves two rows closer. Bucket: a slam that hits harder for each monster in the front row | dredging machine grown over its driver, a wheel of iron buckets full of the town's things, chain arm |
| `b_wheel` | The Mill Wheel | the ordinary pool, tier 6+ | Turns each turn: one side resists cinder and storm, the other rime and murk; the side is shown. Grind: damage over time | the miller Josiah Grist and others caught in a huge turning mill wheel, water pouring off it, axle eye |
| `b_isolde` | Isolde Without Shore | replaces borrowed art | no rule change | the small boat and the woman are one: ribs of a rowing boat as her dress and crown, holding a dead lantern, reaching |
| `b_furnace` | The Furnace Below | replaces borrowed art | no rule change | a town-hall furnace walking, clerk's ledgers burning in its belly, one page held out safe in tongs |

## Art contract
As BRIEF.md: `assets/mon/<id>.webp` and `<id>_a.webp` (attack pose), 448x448 transparent, facing us and slightly to our left, feet at 94% of height, same scale and place in both; bosses 960x960. Light and materials as the existing cast (BRAND.md, One world). Silhouette first: at 70 px each must be told from every other enemy by shape alone.

## Dot's lines
For `guide.js`, in the shape of the `s_` lessons. Key: id, then the line.
- `potter`: **A Potman.** He throws pots that cage your cards. Kill him and they come free.
- `eels`: **An Eel Knot.** A hit that does not kill it splits it. Hit it once, hard.
- `stoker`: **A Stoker.** He explodes in three turns, or when killed. Do it beside his friends.
- `lamplighter`: **A Lamplighter.** Whatever he lights hits 40% harder. Kill him and they all go out.
- `chorister`: **Choristers.** They share all damage, so hit as many as you can at once.
- `bearer`: **A Pallbearer.** When it falls, the last one you killed gets up. Kill it first.
- `netter`: **A Net Maker.** Her net costs you two cards. Stop her while she is winding up.
- `leech`: **A Sick Nurse.** She bites harder every turn at the front. Kill her or push her.
- `whaler`: **A Harpooner.** With his harpoon in you, bracing works half as well. Kill him early.
- `cart`: **A Bone Cart.** It rolls three rows next turn and crushes monsters. Do not let it arrive.
- `ray`: **A Glass Ray.** It learns each card you hit it with. Use a different one next.
- `buoy`: **A Buoy Maid.** She takes half the damage meant for her neighbours. Kill her first.

## As built (24 Dec 2026)
Rules and words: INTENT in `items_data.js` (each number and the long-press text). Life, damage, weight, first tier: MON in `data.js`. Who does what: `newcomer`, `X.fell`, `X.spread`, `X.parted`, `X.drawn` in `items.js`. Tests: "the newcomers" in `tests/items.js`.

| id | Life, damage (Husk is 1) | Numbers |
|---|---|---|
| `potter` | 1.5, .85 | the pot hits for .95x and cages one card for 2 turns, two cards at most. A caged card stays in the hand |
| `eels` | 1.3, 1 | halves twice, so four knots at most, each with .62 of the damage. Damage over time never splits it. Knots carry no loot |
| `stoker` | 1.7, 1 | goes off on his third turn: 90% of his life as cinder to monsters within one square; you take 1.1, 1.6 or 2.2x by heat |
| `lamplighter` | .8, .8 | +40%, as cinder. With nobody left to light he throws his flame |
| `chorister` | .9, .85 | even split between all standing, any distance, damage over time too |
| `bearer` | 2.4, 1.3 | 40% life, with its traits, no loot, and nobody gets up twice. The one who will rise is marked on the ground |
| `netter` | 1, .8 | the net hits for 1.3x and costs 2 cards; two nets in one turn do not add up |
| `leech` | 1.6, 1 | +50% a turn, up to 4x. Heals the same share of her life as she takes of yours. Push or freeze resets it |
| `whaler` | 1.1, .65 | throws for 1x, then hauls for .32x every turn. Brace is 20, 33 and 40% while hooked. A push pulls it out |
| `cart` | 1.6, 1.9 | crushes anything short of a rare or a boss with up to 3 Husks of life; hits for 2.5x and breaks |
| `ray` | 1.7, 1.05 | by skill, not by copy; one playing of a card counts once however often it strikes |
| `buoy` | 2.6, 1.1 | within one square, corners too. Two of them do not add up |

Where they turn up: at home from their first tier (80% of a loose wave), from anybody one tier later (20%, 30% above tier 8). Never in a new character's first three maps. A place that has them takes up to 20% off every loose monster's life, so waves last about as long as before. From tier 9 a rare Potman may be Sam Cobbold and a rare Harpooner Meg Harkaway, once a map.
Formations: FORMS in `data.js`, half of ordinary waves (`formShare`), at home from their tier and everywhere two tiers later, with life scaled .7 to 1.25 to match a loose wave.
Bosses: numbers 10 The Town Council, 11 The Dredger, 12 The Mill Wheel in BOSSES (9 stays the Harbourmaster), on 21 maps between tiers 4 and 16 and in the Fathoms. Council: Levy 1.4x and the next first card +1 breath; Motion Carried heals 10% if three others stand. Dredger: Drag .8x and two rows; Bucket 1.5x plus .35x for each monster in the front row. Mill Wheel: 45 resistance, turns after every move; Grind .7x, then .45x a turn for 3 turns.
Until a picture is in `assets/mon`, `MONALT` in `assets.js` lends the nearest one. Joints: the stand-in skeleton with a gait and a way of striking for each (`1b_rig.js`); draw real joints when the art is final. New bosses borrow a voice (`BOSSV` in `audio.js`).

Share of maps lost, before and after (same heroes, same seeds; careless and quick 200 maps a cell, autopilot 120, careful 60, or 150 at tier 12):

| Tier | Careless | Quick | Autopilot | Careful |
|---|---|---|---|---|
| 5 | 12.5 > 11.5 | 8.5 > 4.5 | 6.7 > 7.5 | |
| 8 | 15.5 > 14.5 | 6 > 6.5 | 9.2 > 10 | 6.7 > 3.3 |
| 12 | 38.5 > 33 | 14 > 9 | 20.8 > 20 | 8.7 > 10 |
| 16 | 40.5 > 39.5 | 20 > 20 | 24.2 > 26.7 | 20 > 20 |

Autopilot and careful were measured just before the last small cut to the Harpooner, Stoker, Bone Cart and Potman. A map takes 2 to 10% more turns. Noise is about 4 points a cell, 5 for careful.
Deaths at tier 16 for each hundred that turned up (careless, quick): Harpooner 4.0, 2.1; Potman 3.4, 0; Bone Cart 3.2, 2.1; Stoker 1.3, 1.9; against the old Deacon 7.3, 2.8 and Brute 2.9, .6. All the other newcomers are lower or too few to say. The Harpooner is the one to watch.
