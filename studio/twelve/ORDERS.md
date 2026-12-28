# 12.0: names and jobs
Read `DESIGN.md` beside this first, then `studio/creative/BRAND.md`. How agents work here: the last part of `studio/eleven/ORDERS.md` ("How we work") holds in full: own worktree, own branch, own port, sources only, small local changes, no push.

## What the rules give (done: `fight_data.js`, `fight.js`, `shore10.js`)
- **Board** `T10.rows` 10, `T10.cols` 9. `S.w.rows`, `FT.cols(S)`. Nothing may write 7 or 8 for the board any more. A saved fight from before is widened when it is loaded.
- **Up to 8 awake** (`T10.most`), 9 to 12 in a company, the rest on their way.
- **One free square** before the first card (`T10.free` 1; two were tried and made every escape free).
- `ORDERS[k]` { n, ic, d, ask }, `orderText(k, S)`. `S.cmds` = [{ k, id, pk }] the orders that hold now, `id` the captain. `e.cap` 1 a captain, `e.purse` what he is worth in salt. `FT.under(S, e, k)`.
- `S.w.packs[i]` { name, d, order } the company; `S.w.land` a key of `SHORE.LANDS` { n, d }. `SHORE.COMPANY`, `SHORE.SETS` (n, t, k, d, o).
- `GROUND` { oil, shallow, hatch, keg } { n, d }. In `S.w.g`: 1 rock, 2 deep, 3 oil, 4 shallows. `FT.oil(S,y,c)`, `FT.shallow(S,y,c)`, `FT.slick(S, L)` all of the oil that hangs together with L. `S.w.hatch` = [[y, c]]. Kegs are in `S.foes` with `prop: 1`, `k: 'keg'`, `lit: 1` when burning (goes off after their turn); `FT.awake` leaves them out, `S.foes` does not. They sleep never, have no `int`, and every card that hits, shoves or drags may be aimed at one.
- `FT.pinch(S, e, me)` the friend straight across from e with somebody between them: both hit half as hard again. The figures have it already.
- `FT.closing(S)`: three or fewer left and nobody on his way: they walk a square further and do not keep their distance.
- `S.waves[].L[]` { p: [y, c], k, held }: `held` how many turns the lid has been held down. Those who come up through hatches have `p` on a hatch.
- A company you walk up to comes to meet you when it wakes (moves, no blows). Hit while it sleeps it does not.
- `S.w.mend`: a beaten company gives back that share of your life.
- Nobody runs because half are down. `FT.runsAt` always says no.
- Walking out of shallows costs 2: `FT.steps(S)[k].cost` and `.n` are what the way costs, `.path.length` how many squares it has.
### Events that are new
`wake` has `n` (name of the company), `order`, `cap` (id). `broke {id, k, ids}` the captain is down, his order is over, ids are Weakened. `lid {y, c, n, of, k, dead}` one of yours holds a hatch down (dead: he has drowned under it). `called {id}` the captain has sent for two more. `loot.what` may have `purse: 1|2` (a captain's salt, 2: doubled). `hit` on a keg: d 1. `boom` as before, for kegs too.

## For everybody who measures
Two processor cores for all: run with `nice -n 10`, no run over 4 minutes, one at a time. The game as it was (11.3) lies in /tmp/old for comparing; never change it. `studio/twelve/tools/mobs.js` measures ordinary packs. Targets: a thinking bot at an even match wins 85 to 92% of charts and loses 20 to 30% of its life a company; two tiers over it 98% and 8 to 14%; a company lasts 4 to 6 turns; a bot that only attacks loses far more than one that thinks. Combos are never nerfed: change who comes, where they stand, how many, then their figures, and a player's piece last.
