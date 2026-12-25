# Attack 2, by the author of P2

1. **The words lie below.** P1 and P3 counted a loss only when every rope was gone (`lost`, `might.js`); charts give two or three (`portals`, engine.js), the street one. Today, 100 bot maps a cell, usual tier 6 characters:

| Place | Two ropes: lost | One life: lost |
|---|---|---|
| 6 | 5% | 28% |
| 7 | 16% | 37% |
| 8 | 45% | 73% |

"A fair match" would kill four in ten. *Mend:* fit the words below to one life; expect them about one step harsher.

2. **The first run is long, and its start is dull.** "Up to two below your best chart" puts a tier 4 winner on floor 1: three floors he has outgrown before the first keeper. My bots needed 24 turns for four floors, not three to five each. Reaching 7 is about 40 turns, some 16 minutes at the pace in ASK.md. *Mend:* the first run starts on floor 3. The first rope comes after two floors, 7 after five.

3. **Keepers are walls.** P1's spacing came in and my lowering went out: a boss every third floor, at the floor's full strength. Full bosses ended 46 of my 50 bot runs, typically with 68% of his life left. Nobody remembers that as nearly winning. *Mend:* half his life, and blows from three tiers lower.

4. **Runs from one landing are alike.** STORY fixes one keeper to each floor, so whoever starts at 13 always meets the Mill Wheel. He has one power, and perhaps two more, before that fight. *Mend:* choose two powers at the start, and let the two doors before a keeper show two different keepers.

5. **A fall gives no reason to return.** The bag is gone, the mark often unmoved, and the button leads to the same stair. *Mend:* deal the next run's three powers on the fall screen, above the button. Keep them until a floor is won, which also stops people leaving and re-entering for better ones.

**Wrongly left out:** P1's "You hit like 7. You last like 5." One figure says you are weak; two say what to fix.

**Cut:** Clear Water, which was mine. It takes the risk out of the Drowned Ember, and hardly anyone will reach 19 soon.

**The cheat:** about to die, close the page. The floor begins again for a third of your life, so a lost fight becomes a cheap second try. An honest player whose phone drops the tab pays the same. *Mend:* P3's rule: save every turn, dice included, and resume there at no cost.

---

# Ten powers for the first build
A power is an object pushed on `C.temp`, then `C.rebuild()`, as `wearBoon` does (engine.js). New `d_` keys need a line in `STAT` (data.js), or `addM` ignores them. Never offer one the build already has. That line of P2 is missing from the draft, and two of these are rules of Kept items.

| # | Name | Rule, as read | Hook or place | Excites most |
|---|---|---|---|---|
| 1 | **Both Hands** | Your main card also casts your second skill, free. | `{k_pair:1}`; works as it is (`play`, engine.js) | Steeplejack: Thunderhead on every Stormleash |
| 2 | **Twice Told** | The first of each different card you play each turn happens twice. | `{k_twice:1}`; works (`play`, `cast`, engine.js; `summon`, cls_binder.js). Crew are not doubled: offer it as "skill or rite" if that confuses | Wakekeeper: raises two |
| 3 | **Long Swell** | Enemies act every second turn, but hit half again as hard. | `{k_berth:1, more_taken:50}`. It skips odd turns by `turn`; for the power use `waveTurn % 2 === 0`, so every floor opens free. Change three places together: `endTurn` (engine.js), `IT.danger` and the threat list below it (board.js) | Smuggler: hides cards on the free turn |
| 4 | **On Tick** | Short of breath? Pay 4% life for each, three cards a turn. | `{f_credit:1, d_tick:4}`. `f_credit` works, at `SLATE.credit` (8%). Read `d_tick` first in `play` (engine.js), and in `canPay` and `price` (cls_reaver.js) | Tallyman: it goes on the slate |
| 5 | **Full Hands** | Draw two more, one less breath. Unplayed cards fly at enemies. | `{draw:2, mana:-1, cd_throw:60}`; works (`X.endHand`, items.js). Not for a main card that raises | Smuggler: hides one, throws the rest |
| 6 | **Comes Back** | A card that kills returns to your hand, free, once a turn. | `{d_back:1}`. `X.finish` (items.js): copy the `slackrope` line, without its ink, for skill cards. Set `card.fr = C.turn`; `X.cost` returns 0 while it matches | Tallyman: each kill wipes a mark and pays for the next |
| 7 | **Knock Back** | Everything your cards hit is thrown back two squares. Not bosses. | `{d_knock:2}`. End of `X.cast` (items.js): for `C.now.hits`, furthest first, `C.knock(e, BOARD.dirTo(me, e), 2)`, then `C.explosions()`. Bumps hurt already | Wrecklight: throws them into his fires |
| 8 | **All Hands** | Crew cost no breath, and strike the moment they arrive. | `{d_crew:1}`. `X.cost` (items.js) returns 0 for kind `crew`; end of `X.arrive` (crew.js): `m.moved = 0; X.act(C, m)`. Only with a crew card in the deck | Wakekeeper: a crowd on the first turn |
| 9 | **Hit and Run** | Every skill card you play gives you a free move. | `{d_run:1}`. `X.finish` (items.js), in the line for kind `skill`: `C.free++`, as the knack `surefeet` does | Smuggler: stab from behind, then leave |
| 10 | **Loud Bell** | Every floor opens with double breath and twice the cards. | `{d_bell:1}`. `nextWave` (engine.js), after `openWave`: `this.carry += this.D.mana; this.drawN(this.D.draw)`. Not `k_bell`: `openWave` skips it in rooms. `carry`, because `startTurn` sets breath afresh. The hand stops at 10 | Steeplejack: Thunder on the first turn |

**Checked.** I ran nine of the ten in the real rules through a test wrapper, changing no game file: all five classes, one life, tier 6 characters on tier 8 charts, 15 maps a class. None broke. Full Hands never threw for the Wakekeeper, as its rule says. Maps lost by bots, all classes together (75 maps, so about 11 points either way; it shows strength, not fun):

| None | Both Hands | Knock Back | Twice Told | Hit and Run | Full Hands | All Hands | Comes Back | Long Swell | On Tick |
|---|---|---|---|---|---|---|---|---|---|
| 71% | 59% | 59% | 61% | 65% | 68% | 68% | 75% | 75% | 88% |

The last three were tested in weaker forms: Comes Back without "free", Long Swell at twice as hard, On Tick at 8%. The table's versions are my correction, and **are not tested**. Loud Bell was only read in the code: on a shore the test cannot show what it does in rooms. `FORE` previews were not checked for any of the new `d_` keys.

**Build first:** 1, 2, 5 (no new code), then 7, 9 and 6.
