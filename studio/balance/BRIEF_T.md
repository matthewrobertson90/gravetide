# Making toughness matter (25 Dec, after the owner's review)
The owner measured that a careful player's life never moves: halving life and ward changed nothing. He wants: big blows stay avoidable, some small damage always gets through, and holding your ground is rewarded. **No new systems: cut, clarify, polish.** You are the expert for ONE class. Design this with us, for your class and for all five.

## The draft that is in the code now (HOLD in engine.js)
1. **A blow catches you in passing.** A monster's or boss's red squares that touch your square, without covering it, do 45% of the blow, at most 32% of an ordinary character's life of that tier. Two squares off, rock between (a shot stops), a kill, a freeze, a shove that turns it: nothing.
2. **Big blows are softened against the life usual for the tier** (CURVE.pool), not against your own. Extra life is worth having, missing life is missed. The water and the ground also take a share of the usual life.
3. **Stand firm.** After a blow whose red square you stood on has landed and you live, your next damaging card hits 30% harder (`C.firm`). A graze gives nothing.
Median lowest life of the careful bot now: 77 / 60 / 65 / 66% at tiers 5 / 8 / 12 / 16. Halving life at least doubles his losses.

## Targets
Careful player's median lowest life 50 to 70% from tier 5, for EVERY class (now storm 100, 93, 100, 100; pyre 0 at tier 16). Losses, careful at most 0 / 1 / 3 / 6 / 12% and careless about 5 / 25 / 45 / 60 / 70% at tiers 3 / 5 / 8 / 12 / 16. Halving life at least doubles the careful losses.

## Tools
- `node studio/balance/tough.js 5,8,12,16 12 1` (K=yourclass for one class; third number .5 halves life; add `spam` for the careless bot). Use at least 24 maps a tier for a verdict on one class.
- Text play: `node studio/lab/lab.js PORT`, `curl -s localhost:PORT --data-binary 'help'` (own port, own folder under /tmp). Never change files outside those named below while others work; never commit.

## Do
1. Play by hand about two maps at tier 5 to 6 and the opening packs at tier 9 to 12 with your class. Ask: when did I choose to be hit? Was the graze readable, fair, avoidable at a price? Is standing firm ever right for me?
2. Bring your class to the targets by changing only its own file (`cls_*.js`) and its own rows in `data.js`. Prefer changing or cutting an existing rule to adding one. At most three changes. Say what each does to the numbers, before and after. Run your class's test file.
3. If the shared draft is wrong, say precisely what to change (numbers, words, or a better shared rule in its place) and why it helps the other four.
Final message, under 350 words: what you changed (file, old, new), measured before/after, what you want changed in the shared rule, and one sentence on whether being hit is now an interesting choice for your class.

## Added by the owner, 08:31
"Show the exact graze damage before I end my turn, make sure there is always something I can do to reduce it, and treat the 50 to 70% life target as a guide. If it feels like a tax, soften it." So: judge by feel first. If your class cannot cheaply step clear, brace, shove or kill, say so and soften it (HOLD.graze, HOLD.scrape, or your class's own rule).

## True damage (measured, not shown): `node studio/balance/dps.js 9,13,16 8`
The owner also wants classes closer in damage: about 100k a turn at tier 9 and 400k at tier 13. Measured a turn at 9 / 13 / 16: pyre 99 / 364 / 1288k, storm 98 / 527 / 1056k, reaver 85 / 200 / 878k, stalker 101 / 290 / 1349k, binder 105 / 394 / 1605k. Move your class towards 100 / 400 / 1100 while you are at it.
