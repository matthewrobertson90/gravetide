The lab plays the real rules through text. Commands, parted by ; or new lines:
Career: new <pyre|storm|reaver|stalker|binder> <seed> | jump <tier> [variant] (a typical character of that tier) | save <file> | load <file> | hero | bag | wear <id> [slot] | wearall | drop (melt the bag) | gems | gem <n> (after a map) | skill <main|second|rite|aura> <id> | sup <main|second> <i> <id or -> | crew <i> <id> | knack <i> <id> | autogems | tree [hit|both|live] (spend points towards a goal) | asc | charts | roll <chart> (dangers, for salt) | chest <n> and named <n> (what the boss leaves you) | craft <item id> <flux/graft/zenith/hollow> [line] | line <item id> <n> (after a Graft) | salt <item id> <line> | look | hand | aim <card> (best targets) | play <card> [row col] | move <row> <col> | undo | strike <letter> | shove <letter> | order <unit> <letter> or <row> <col> | swap <card> | flask 0 (life) or 1 (breath) | boon <n> | fog y/n | end
Bots: bot [turns] [good|sensible|careless] (plays some turns for you) | sim <maps> [good|sensible|careless] (plays whole maps and looks after the character; one line a map)
Rows count from the far edge (0) to yours. eval <js> runs code with h (character) and C (fight) in reach.

`see strike A`, `see shove A`, `see order c1 A`, `see act <id> r c`, `see play <card> r c` and `see move r c` say what would happen before you do it, played out by the rules: damage, KILL (dead whatever the luck), what it does to you and whom it wakes. `aim` says the same for a card's best squares, and why the number is what it is.

With nobody awake you walk for free with `move`, as far as you can see, or with `walk`: one go to the last safe square before the next pack, chest, shrine or split. `act` lists and does what is your class's own (the light, the crate, the dead).

`aimgo <strip|run|hold> [tier]` starts a map that asks for something other than the boss; `look` then says how far you are.
