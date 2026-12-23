'use strict';
// Loads the rendered artwork. ART.get returns an image once ready, or null, so every caller can fall back while loading.
// A dropped connection gets a second try straight away, and a file that still failed is asked for again a while later.
const ART = { m: new Map(), get(p) { const e = this.m.get(p); if (!e || e.bad && e.n < 4 && Date.now() > e.bad) { this.want(p); return null; } return e.ok ? e.im : null; },
  want(p) { let e = this.m.get(p); if (e && !(e.bad && e.n < 4 && Date.now() > e.bad)) return e.pr; const n = e ? e.n + 1 : 1; e = { im: null, ok: false, bad: 0, n }; this.m.set(p, e);
    const gl = /^(fx|mon|bio\/\d)/.test(p); // the battlefield decodes its own copy off the main thread, so decoding these here would be wasted
    e.pr = new Promise(r => { const go = again => { const im = e.im = new Image(); im.onload = () => { (im.decode && !gl ? im.decode() : Promise.resolve()).catch(() => { }).then(() => { e.ok = true; r(im); }); }; im.onerror = () => { if (again) setTimeout(go, 600); else { e.bad = Date.now() + 15000; r(null); } }; im.src = 'assets/' + p + '.webp'; }; go(1); }); return e.pr; },
  load(list, on) { let n = 0; return Promise.all(list.map(p => this.want(p).then(x => { on && on(++n / list.length); return x; }))); } };
