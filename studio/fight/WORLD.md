# A map is a place (5.0)
A map is one real stretch of shore, 7 wide and 25 to 50 deep. Everything in it is there from the start: ground, sleeping packs, chests, shrines, the boss at the far end. You see 7 by 8 of it at a time and the view follows you up the shore. Rules: `world.js` (place, window, waking, tide), `ground.js` (what each kind of ground does), `board.js` (all in window squares).

## What the screen is told
All positions are window squares: row 0 is the far edge, row 7 is nearest. COLS = 7, ROWS = 8.
| Event | Means | Should look like |
|---|---|---|
| `road` {first, dy, dx, L, me, units, ents} | the window moved by dy rows (minus: up the shore, everything slides DOWN the screen). Everybody's square after the move is given: me [y,c], units [[eid,y,c]], ents [[id,y,c]] | one smooth slide of ground, figures, props and painted ground together, about 260 ms, eased; `first` is the opening, no slide |
| `ground` {L} | the ground changed, same list | cross-fade |
| `spawn` {e, still} | with `still`, somebody who was already lying there comes into view: no arrival effect, no sound, no wait | just there |
| `spawn` with `e.slp` | asleep | lies low and still, dark, slow breathing, eyes closed or lamp out, a faint Z-like curl of breath is allowed, no letters |
| `gone` {id, off} | with `off`, left the window, not dead | nothing |
| `wake` {ids, how, k} | these wake now. how: near, hit, rope | they start up together: a jolt, eyes light, one short sound, the light comes back into them. A beat of 250 ms |
| `rope` {n} | another pack is on its way, here in n turns | a rope goes taut across the top of the field, a bell far off |
| `lull` | the last one awake is down | the light eases, one low chord; the player breathes out |
| `flood` {n, L} | the tide has taken more of the rows behind you | the water line runs up the board: foam edge, then water |
| `haz` {k, L, y, c, id} | fire, vent, spore, ice, shock, drown | each its own effect |
| `chest` | a chest was opened under you | lid, light |
| `noise`, `door` | only in the rooms format | |
L is a list of [y, c, kind, n]. Kinds: rock, deep, pool, oil, fire, ice, vent (n turns to eruption, 1 = this turn), spore, chest, shrine, flood, door.
A leader wears what he drops: `e.wears` is the rarity and `e.slot` the kind (weapon, gloves...). It should show on him: a glint in the rarity's colour and a small sign over his bar.
`C.lit` squares can carry a warning that stepping there wakes a pack (`WORLD.steps` gives `wakes: 1`).
