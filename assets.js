'use strict';
// Loads the rendered artwork. ART.get returns an image once ready, or null, so every caller can fall back while loading.
// A dropped connection gets a second try straight away, and a file that still failed is asked for again a while later.
// who stands in for a creature whose picture has not been painted yet. Only read when the file is missing, so it stops mattering when the file is there
const MONALT = { potter: 'acolyte', eels: 'skitter', stoker: 'bloater', lamplighter: 'wisp', chorister: 'acolyte', bearer: 'husk', netter: 'acolyte', leech: 'bloater', whaler: 'archer', cart: 'crab', ray: 'hound', buoy: 'brute', b_council: 'b_harbour', b_dredge: 'b_crab', b_wheel: 'b_brute', b_isolde: 'b_saint', b_furnace: 'b_brute' };
const ART = { m: new Map(), get(p) { const e = this.m.get(p); if (!e || e.bad && e.n < 4 && Date.now() > e.bad) { this.want(p); return null; } return e.ok ? e.im : null; },
  want(p) { let e = this.m.get(p); if (e && !(e.bad && e.n < 4 && Date.now() > e.bad)) return e.pr; const n = e ? e.n + 1 : 1; e = { im: null, ok: false, bad: 0, n }; this.m.set(p, e);
    const gl = /^(fx|mon|bio\/\d)/.test(p); // the battlefield decodes its own copy off the main thread, so decoding these here would be wasted
    e.pr = new Promise(r => { const go = again => { const im = e.im = new Image(); im.onload = () => { (im.decode && !gl ? im.decode() : Promise.resolve()).catch(() => { }).then(() => { e.ok = true; r(im); }); }; const alt = /^mon\/(\w+?)(_a)?$/.exec(p); im.onerror = () => { const s = alt && MONALT[alt[1]]; if (s && again) { again = 0; im.src = 'assets/mon/' + s + (alt[2] || '') + '.webp'; } else if (again) setTimeout(go, 600); else { e.bad = Date.now() + 15000; r(null); } }; im.src = 'assets/' + p + '.webp'; }; go(1); }); return e.pr; },
  src(p) { const e = this.m.get(p); return e && e.ok && e.im.getAttribute('src') || 'assets/' + p + '.webp'; }, // the file that really loaded, which may be a stand-in
  load(list, on) { let n = 0; return Promise.all(list.map(p => this.want(p).then(x => { on && on(++n / list.length); return x; }))); } };
// a plain picture on a page whose file is missing: the same stand-in, or nothing at all rather than a broken-picture box
addEventListener('error', e => { const i = e.target; if (!i || i.tagName !== 'IMG' || i.dataset.alt) return; i.dataset.alt = 1; const m = /assets\/mon\/(\w+?)(_a)?\.webp/.exec(i.src), s = m && MONALT[m[1]]; if (s) i.src = 'assets/mon/' + s + (m[2] || '') + '.webp'; else i.style.visibility = 'hidden'; }, true);
