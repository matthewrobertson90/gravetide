# The pictures of 15.0
25 cards (five a class), the signs of the fifteen crossings and five Named items (u77 to u81), made the way the cards of 5.0 were: a sculpted plate from Blender, then the card painter.

- `shelf.py` shapes and stuffs they share (hooks, anchors, coins, blocks, thrown water, wet cobbles that fade out round the light). `b15.py` is the stage (v5/base5.py with its own folders).
- `reaver.py pyre.py storm.py stalker.py binder.py`: one function a card, named by its id. `python3 storm.py icebreak -q` quick, `-m` middling (what is in the game), nothing for full.
- `paints.py` is read by `p15.py`: air, fire, sparks, spray. `python3 p15.py icebreak final` writes `assets/skill/icebreak.webp` (without `final`: `/tmp/art/out`).
- `finds.py u77 final` writes `assets/item/u77.webp`. `signs.js` holds the signs; art.js carries a copy in `IC` under the ids of `CROSS`. `node signs.js out.svg` draws them beside old ones.
- `sheet.py out.jpg id ...` lays pictures side by side, full and at 60 px. `all.sh` makes every plate, one after the other.

Plates go to `/tmp/art/hero` and are not kept. Run `studio/setup.sh` first: the older tools use fixed paths. A card shows the upper part of its picture best, the lower half lies under the words: keep the thing itself above the middle or a little below.
