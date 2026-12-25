# Interface kit (v4, 5.2: `bronze.css` hangs cast bronze parts over all of this; see BRAND.md). CSS: ui/work/kit.css, inlined first in index.html. **`/skin.css`, linked last, is the 5.1 look and wins over everything here.**
Read `../creative/BRAND.md` first. New looks and all layouts for phone, tablet, handheld and desktop go into `skin.css` (edited directly, raise its `?v=`); structure stays in the older files. Where this page says slate, red button or Gravetide Display's drawn capitals, the new look has replaced it: near-black, one bone button, Viaoda Libre and Hanken Grotesk under the old family names.
Type: `assets/ui/title.woff2` (Viaoda Libre) and `text-500/600/700.woff2` (Hanken Grotesk). `type/` still holds the scripts of the 3.0 typefaces, no longer used.
## Tokens (custom properties on :root)
- Type `--t1` 13 labels, `--t2` 15 secondary, `--t3` 17 body and buttons, `--t4` 21 titles, `--t5` 28 screen heading, `--t6` 40 one moment a screen. `--disp` (Gravetide Display) only at 18 and above; everything else `--sans`. Numbers: class `k-num`.
- Space `--s1` 4, `--s2` 8, `--s3` 16, `--s4` 24, `--s5` 32, `--s6` 48. Screen margin `--side`. Safe areas `--sat`, `--sab`. Touch targets 44 or more.
- Ink `--ink` main, `--ink2` secondary, `--ink3` faint (never under 15px). On paper the class swaps these for you.
- Meaning `--good` better, `--bad` worse, `--hot` act now, `--mint` breath and focus, `--lamp` warm highlight or text button, `--gold` salt. Damage `--fire --cold --light --phys --void`. Rarity: class `r0`..`r4` sets `--r` and the glow; `--thread` is the red thread of a Kept thing.
- Panels: `--p0` page, `--p1` panel, `--p2` raised, `--p3` higher; `--line1` the tideline. `--wood --cloth --felt --stone` still exist and are plain panel colours; `--paper` is only for real paper (charts, letters).
- Light: one lantern, upper left. Shadows fall down and right: `--lift1` resting, `--lift2` held, `--lift3` in the air. Hairlines `--hair`, `--hair2`.
- Motion: `--out` arrive, `--in` leave, `--spring` land. `--d1` 90ms press, `--d2` 180 small, `--d3` 320 sheet, `--d4` 620 number or reveal.

## Classes
| Class | Use |
|---|---|
| `k-place` with `style="--place:url(assets/place/market.webp);--fall:var(--wood) center/480px"` | full-bleed room behind a tab, absolute; `--fall` shows until the art exists |
| `k-surf wood/cloth/felt/stone/paper` | the material lying in it. `paper` flips ink to dark |
| `k-tray` | a darker recess with a hairline. Padding 14 |
| `k-well` (or `it`) + `r0`..`r4`, `o` round, `e` empty | one pocket. Put an `img.pic` inside; contact shadow and light from beneath come free |
| `k-obj` | contact shadow for a loose thing lying on a surface |
| `go` / `k-prime` | THE primary, one a screen, 56 high |
| plain `<button>` | quiet. Add `on` when chosen |
| `k-text` | tertiary, words only |
| `k-x` | round 44 icon button |
| `k-tabs` with `aria-pressed` | a choice of 2 to 5 |
| `k-chip`, `k-track` with `<i style="width:40%">` and `--k` colour, `k-pips` with `<i class="on">`, `k-line` (label left, number right), `k-hair` | small parts |
| `k-in`, `k-drop` with `--i:n` | staggered arrival; objects landing |

## Globals from ui.js you may call
`h` hero, `acts` (data-a/data-v on any element calls `acts[a](v,el)`), `sheet(html,cls,lock)`, `shut()`, `town(tab)`, `scr(html,flat)` fills #main, `toast(s)`, `save()`, `changed()`, `uPic(path,fallback)`, `uKw(text)` keywords, `itBtn(item,act,val,label,up)`, `itArt(item)`, `gem(id)`, `uCur(emberId)`, `uCount(el,to,from,ms)`, `num(n)`, `sfx(name)`, `calm()` (reduced motion), `panzoom(svg,key,start)`, `mapGo(M)` start a fight from a map object, `buzz(kind)`.
- Sheet class `paper`, `cloth`, `wood`, `full` (whole screen) choose the surface. Sheets carry a grab bar and a close button by themselves; do not add your own.
- `buzz`: `tap` 6ms, `pick` 12, `place` 10-30-16, `deny` 20-40-20, `good` 14-40-22, `rare`, `kept`. Clicks on `[data-a]` already tap.
- Drag: `uDrag(el, {ghost, over(x,y), drop(x,y), tap(), hold()})`. Pick-up is a sideways pull or a 200ms hold, so vertical scrolling still works.
- Replace by plain assignment: `vAtlas = () => …`, `acts.map = id => …`. Both are looked up at call time.
- Map end calls `uBell(r, done)` when `r.bell` is set and that global exists: draw the bell shop, call `done()` when finished.

## Layout
Header 56, tab bar 64. `#main` is what is left (660 at 390x780, 520 at 360x640). Compose one screen; let only a tray or drawer scroll. One primary, bottom, inside thumb reach.

## Sharing one page
All stylesheets share one namespace. Every unscoped rule in harbour.css should start with `.hb`, `.hbx` or your own prefix; ui.css keeps `.scr[data-k]`, `#sheet.<cls>` or a `u` prefix. `studio/ui/clash.py` lists class names both files define.
Room behind the tab: set `uPlace.atlas='market'` (any file in assets/place) and call `town()`; the header and tab bar float over it.

## Worth and inks
- `uApp(item)` cached appraisal or null, `DUSTOF(item)` price, `uLines(item)`, `uLineHtml(line)`, `uWho(item)`, `uKeepIt(item)` the one filter switch (`h.fg` 0 or 1: only what helps this build, and Named).
- `item.sec`: undefined bag, 2 later, 3 lost and found. Count the bag with `uLoose()`.
- Inks: `uInk(id)`, `uWash(id)` the stain for a card (after `.art`, before `.fr`), `uDropI(ink,count)` the drop. In a fight a card object carries `card.ink`.

## Loot in 5.0 (work/b.js, d.js; css between the two "loot in 5.0" markers in ui.css)
- **How much better, not which colour.** `uUpT(item)` is `IT.tell` for this hero, cached: `{ t, more, up, slot }`, or null when it is worn or has no place. `uStep(up)` turns the figure into 0 to 4 (1, 5, 12, 25%). Badge, row size, light, sound and length all follow that step: in the haul, on tiles, in the chest and on the field (`loot()` in studio/fx/src/5_text.js). Named is always at least step 3.
- Parts: `uTellH(T)` the sentence with its figures coloured, `uBadge(T)`, `uVerdict(item, cmp)`, `uDuo(item, cmp)` the two side by side, `uShort(item)` and `uShortH(lines)` lines as plain rows, `uMoment(...)` full screen, `uBig(item, done)` a big step up, `uUnique`, `uKept`.
- Names of rarity: Found, Named, Kept (`U_RN`). A gold line is kind `trade`: class `trd`, and `<i class="gdm">` is its mark, also on the tile.
- Bench: `acts._cur` ember, `acts._ln` line. A Graft leaves `item.gr`; `showItem` then shows the three lines until one is taken (`acts.grtake`), also after a reload.
- A prize you choose: `uPrizeGo('chest' or 'named', back)` reads `h.chest` / `h.named` and nothing else, so it can be opened again at any time. `uOwed()` does that when a character is opened.
- `uUnlocks(hero)` what each level still opens, from `CLASSES.on/gift/learn`, `KIT.from`, `CREWL`, `KNACKL`, `SUPL`: `[{ lv or t, n, d, id }]`, nearest first. New unlocks in those tables appear by themselves.

Build note: `ui/build.py --go` keeps every `<script src>` and stylesheet `<link>` it finds in the live index.html. `vTree` and its acts may be reassigned by tree.js; the header badge reads `treePoints(h)`.

## Bag safety and checks
- `uStore(item)` puts anything new in the bag; when the bag is full it goes to Lost and found (`sec: 3`, no limit). `uPrize(item)` is true for Kept, Named, salted, marked, a gold line, and Great Find or better: never sold in bulk, filtered or dropped. `uLoose()` is what counts against the 72.
- A played card is the real element moved out of the hand (`uTake`), so its picture is always whole.
- Each hand card gets `--nw --fz --sx` (name) and `--ns` (number) from the width that is really visible.
- Checks: `t_ui.py [WxH ...]`, `t_fin.py`, `t_run.py`, and the game's `tests/play.py`.

## The fight in 5.0 (work/c.js)
New parts in `#fld`, all HTML over the canvas. The field keeps its last 27 px on the right free for the strip.
| Id | What | Redrawn by |
|---|---|---|
| `#strip` | the whole shore at a glance; tap opens `acts.shore()` | `uStrip()` from `hud()` and the road, wake, flood and lull events |
| `#note` | what is true now: noise, water, and `uFlash(html, ms)` for a short line | `uNote()` |
| `#labs` | labels that stand over people: `amb` the first-card bonus, `who` packs while looking ahead, `mk` figures from `sig()` | `uTags()`, placed every frame by `uLabAt()` |
| `#find` | what came out of a chest | `uFind(html, rarity, ms)` |
| `#sigb` | your class's button (`#lightb`, `#sb_<id>`) and the crate (`#crate`) | `uSigB()` |
| `#cmd` | what you can do with whatever is chosen (`data-c` = go, hit, shove, swap, hide, raise, rally, undo) | `uCmd()` |
- Classes on `#fight`: `quiet` nobody awake, `csel` a card is up. To hide parts from a new player: `g-nostrip`, `g-nonote`, beside the older `g-nosig`, `g-nomom`, `g-nofl`, `g-nobag`.
- **A class's own control needs no code here.** `C.sig()` gives `line`, `acts: [{ id, n, s, on, why, aim: [[y,c]], best }]`, `marks: [{ id, s, kill }]`, `bodies`, `crate`; `C.sigAct(id, y, c)` does it; `C.sigView(id, y, c)` gives `{ cells, ids, text }` for the aim. A rite with `aim: 1` is aimed like a card (`C.riteBest`, `C.riteView` if there are any).
- Input: `uTapSq(y, c, touch)` is every tap on the field, in window squares. `buf` holds one function to run when the field is idle; `ending` is true while the monsters move, and then nothing is kept. `uStepTo(y, c)` walks, and asks twice when `uWakes(y, c)` finds somebody.
- All scripts share one namespace, and two `function`s with one name do not raise an error: the later one wins. Look a name up before you use it (`grep -rn "function uName"`).
- Without WebGL the board is plain but everything works: start Chromium with `--disable-webgl` for quick checks of behaviour.
