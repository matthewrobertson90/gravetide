# Interface kit (v2, 3.0). CSS: ui/work/kit.css, inlined first in index.html.
Read `../creative/BRAND.md` first: plain blue-black panels, one flat red button a screen, one thin line. Textured things are objects (rooms, items, cards, monsters, letters), never chrome.
Type is ours: `../ui/type/display.py` draws Gravetide Display (capitals, one weight, 400, 18px and up, never sentences); `text.py` cuts Gravetide Text from Commissioner (OFL). `logo.py` makes logo.svg, mark.svg and the icons. Rebuild with `python3 display.py && python3 logo.py`; look with `proof.py`.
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

## Worth and inks (added with ITEMS.md)
- `uApp(item)` cached appraisal or null, `uGr(item)` grade 0-4, `uTagOf(item)` the small brass tag, `uLines(item)`, `uLineHtml(line)`, `uWho(item)`, `uKeepIt(item)` the loot filter (setting `h.fg` 0-3 = lowest grade that comes home), `DUSTOF(item)` price.
- Sections: `item.sec` undefined bag, 1 bases, 2 for later. Items in 1 and 2 are never sold by a bulk action. Count the bag with `!i.sec`.
- Inks: `uInk(id)` {n,g,c,d}, `uWash(id)` the stain for a card (after `.art`, before `.fr`), `uDropI(ink,count)` the drop. In a fight a card object carries `card.ink`.
- Fight: `#thr` on the life orb comes from `IT.threat(C)`. `F.prize` handles non-gear drops in the field, so ui.js stays quiet there; the full-screen Kept moment plays in the haul.

Build note: `ui/build.py --go` keeps every `<script src>` and stylesheet `<link>` it finds in the live index.html. `vTree` and its acts may be reassigned by tree.js; the header badge reads `treePoints(h)`.

## Bag safety and checks
- `uStore(item)` puts anything new in the bag; when the bag is full it goes to Lost and found (`sec: 3`, no limit). `uPrize(item)` is true for Kept, unique, salted, masterwork, and Great Find or better: never sold in bulk, filtered or dropped. `uLoose()` is what counts against the 72.
- A played card is the real element moved out of the hand (`uTake`), so its picture is always whole.
- Each hand card gets `--nw --fz --sx` (name) and `--ns` (number) from the width that is really visible.
- Checks: `t_ui.py [WxH ...]`, `t_fin.py`, `t_run.py`, and the game's `tests/play.py`.
