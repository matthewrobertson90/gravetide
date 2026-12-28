
// ================= the battlefield =================
const TALL = { brute: 2, bearer: 2.05, buoy: 2, stoker: 1.9, potter: 1.9, cart: 1.9, lamplighter: 1.95, whaler: 1.8, leech: 1.76, netter: 1.74, ray: 1.7, eels: 1.66, chorister: 1.5 }, LOW = { hound: 1, skitter: 1, crab: 1, eels: 1, cart: 1, ray: 1 }; // LOW: squat, so the life bar sits nearer
const BIG = v => v.name ? 2.35 : v.rival ? 2.15 : (v.title ? 2.12 : v.r === 2 ? Math.max(1.84, TALL[v.ty] || 0) : TALL[v.ty] || 1.66) * (v.gen ? Math.pow(.84, v.gen) : 1) * (v.spring ? 1.12 : 1);
const hue = c => hx(c).map(v => Math.pow(v / 255, 1.7) * 1.25);
class Field {
  static lock = globalThis.FXQ ?? null; // pin the quality level (0-4), for tests
  constructor(cv, on) {
    this.cv = cv; this.on = on; this.q = []; this.wait = 0; this.speed = 1; this.hide = 0; this.V = new Map(); this.N = []; this.shake = 0; this.flash = 0; this.fc = LC.white; this.hurt = 0; this.t = this.t0 = 0; this.raf = 0; this.stopT = 0; this.stopCd = 0; this.slow = 0; this.cam = [0, 0]; this.foc = { x: 0, y: 0, z: 1, tx: 0, ty: 0, tz: 1, t: 0 }; this.fr = 0; this.ord = []; this.rw = Array.from({ length: 96 }, () => ({})); this.rn = 0; this.tp = [0, 0]; this.zm = 0; this.ca = 0; this.bk = 0; this.by = 0; this.shoreInit();
    // text, bars and labels sit on their own canvas over the picture
    const o = this.ov = document.createElement('canvas'); o.id = 'cvt'; o.setAttribute('aria-hidden', 'true'); o.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none'; cv.after(o); this.x = o.getContext('2d');
    this.Q = Field.lock ?? Field.guess(); this.ft = 16; this.fn = 0; this.good = 0; this.f0 = 0; this.js = 0; this.pre = []; this.mk = null; this.FX = new Fx(this); this.dead2d = false; this.g = null;
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); this.g = this.mk = Field.mk = null; this.lost = true; cv.style.visibility = 'hidden'; }); cv.addEventListener('webglcontextrestored', () => { this.lost = false; cv.style.visibility = ''; });
    this.ro = new ResizeObserver(() => this.size()); this.ro.observe(cv.parentElement); if (document.fonts) document.fonts.addEventListener?.('loadingdone', () => Glyph.clear());
  }
    stop() { cancelAnimationFrame(this.raf); this.raf = 0; }
  // where to start: what this device settled on last time, or a guess from what it says about itself
  static guess() { let q; try { q = +(localStorage.getItem('gravetide.gfx') ?? NaN); } catch (e) { } if (q >= 0 && q <= 4) return q | 0; const phone = matchMedia('(pointer:coarse)').matches, n = navigator; return phone ? ((n.deviceMemory || 8) <= 3 || (n.hardwareConcurrency || 8) <= 4 ? 2 : 3) : 4; }
  // build the graphics engine ahead of the first fight
  static warm() { const cv = document.getElementById('cv'); if (!cv || Field.begun) return; Field.begun = 1; cv.addEventListener('webglcontextlost', e => e.preventDefault()); const p = Field.mk = Gfx.make(cv); p.catch(() => { }); }
  setQ(q) { this.Q = q; this.good = 0; this.fn = -300; this.ft = 16; try { localStorage.setItem('gravetide.gfx', q); } catch (e) { } this.size(); }
  // watch the frame time; give up detail before giving up smoothness. If the lowest level is no faster than the first, the screen itself runs at that rate (battery saver), so give the detail back
  tune(d) { if (d > 400 || document.hidden || !this.g || Field.lock != null) return; this.ft += (Math.min(d, 80) - this.ft) * .06; if ((this.fn += d) < 900 || this.even) return; if (this.ft > 21.5) { if (this.Q > 0) { if (!this.f0) { this.f0 = this.ft; this.q0 = this.Q; } this.no = this.Q;  this.setQ(Math.max(0, this.Q - (this.ft > 38 ? 2 : 1))); } else if (this.f0 && this.ft > this.f0 * .9 && this.js < 9) { this.even = 1; this.setQ(this.q0); } else this.good = 0; } else if (this.ft < 17.6 && this.Q + 1 < (this.no ?? 5)) { if (++this.good > 700) { this.f0 = 0; this.setQ(this.Q + 1); } } else this.good = 0; }
  kick(k) { this.shake = Math.max(this.shake, k); if (k > 7) this.ca = Math.max(this.ca, Math.min(16, k) * .0007); }
  flashK(c, k) { this.fc = c; this.flash = Math.max(this.flash, k); }
        // ----- event playback -----
        // ----- drawing -----
        // send up the pictures this map will need, one a frame, before they are called for
  ahead(G) { const L = this.pre; if (!L.length) return; for (let i = 0; i < 3 && i < L.length; i++) if (!G.T.has(L[i])) artPx(L[i]); const k = L[0], im = k.startsWith('mon/') && !G.T.has(k) && artPx(k); if (im && !G.bite(k, im, this.open || [...this.V.values()].some(v => this.unseen(v)) ? 14 : 3.5)) return; if (G.T.has(k) || G.pic(k, () => artPx(k), k === this.floorKey() ? { rep: true } : undefined)) L.shift(); else if (ART.m.get(k)?.bad) L.shift(); else if (!ART.get(k) && L.length > 1) L.push(L.shift()); }
    // which picture, and how it sits: rendered art when it has arrived, the drawn stand-in until then
  look(G, ty, atk) { const id = 'mon/' + ty, k = atk ? id + '_a' : id; let t = G.pic(k, () => artPx(k)); if (t) return { t, m: G.M.get(k), k: ty[1] === '_' && ty[0] === 'b' ? 1 : 1.06 }; if (atk || this.t - this.t0 < 5 || this.slowArt(ty)) return null; const b = this.C.map?.bio ?? this.C.bio ?? 0, w = 'v:' + ty + b; t = G.pic(w, () => standin(ty, b)); return t ? { t, m: G.M.get(w), k: 1.1 } : null; }
    // weather, mist and shafts of light
  ambient(dt, B) {
    const X = this.FX, W = this.W, H = this.H, T = this.t, U = this.geo.cw, q = [.25, .5, .75, 1, 1][this.Q] * (this.cm ? .3 : 1), hz = this.geo.top - H * .012; if (this.flash < .02) this.fc = LC.white;
    if (this.Q > 0) for (let i = 0; i < 3; i++) { const c = B.shaft, x = W * (.02 + i * .34) + Math.sin(T * .05 + i * 2) * 26, w = W * (.36 + .1 * Math.sin(i * 5)), k = c[3] * (.55 + .45 * Math.sin(T * .23 + i * 2.4)) * .45 * (1 - .55 * (this.nt || 0)), y1 = H * (.86 - i * .07); X.g.L[LG].q(x - W * .20, -10, x - W * .20 + w * .55, -10, x + w * .95 + W * .16, y1, x + W * .10, y1, 0, 0, 1, 1, c[0] * k, c[1] * k, c[2] * k, i ? .55 : .35, M.SHAFT, i * .37, 0, 0); }
    // low mist drifting across: some behind the packs, one bank in front
    const n = this.Q > 1 ? 6 : 3; for (let i = 0; i < n; i++) { const d = (((i + .5) / n + this.cum * .11) % 1 + 1) % 1, y = lerp(hz + U * .25, H * .97, d), sp = 5 + d * 13, w = W * (.6 + d * .55), x = ((i * .618 + T * sp / (W * 2)) % 1) * (W + w * 1.2) - w * .6; X.mist(LG, x, y, w, U * (1 + d * 1.1), 0, B.fog, .5, .1 * Math.min(1, d * 7, (1 - d) * 7) * (.7 + .3 * Math.sin(T * .3 + i)), .6, (i * .29) % 1); }
    X.mist(LG, W * .5, H + U * .15, W * 1.5, U * 1.5, 0, B.fog.map(v => v * .3), 1, .4, .9, .3);
    const N = Math.round(26 * q), P = X.amb; while (P.length < N) P.push({ k: B.amb[P.length % 3 ? 0 : 1], x: rnd(W), y: rnd(H), z: rnd(.35, 1.15), p: rnd(9), b: P.length % 3 }); P.length = Math.min(P.length, N);
    for (const a of P) {
      const z = a.z, t = T * .7 + a.p; let c, cell, s, vx, vy, k, al = 1, r = 0, w; switch (a.k) {
        case 'ember': c = LC.fire; cell = A.EMBER; s = 5 * z; vx = 22 + Math.sin(t * 2) * 26; vy = -46 * z; k = 2.6; al = .5 + .5 * Math.sin(T * 9 + a.p * 7); break;
        case 'ash': c = [.42, .36, .36]; cell = A.ASH; s = 8 * z; vx = 18 + Math.sin(t) * 20; vy = 24 * z; k = .8; al = .6; r = t * 1.4; break;
        case 'fly': c = LC.mint; cell = A.CORE; s = 13 * z; vx = Math.sin(t * .9) * 26; vy = Math.cos(t * 1.3 + a.p) * 18; k = 1.6; al = Math.max(0, Math.sin(T * 1.6 + a.p * 5)); if (z > .8 && al > .4) X.light(a.x, a.y, U * .9, c, .28 * al); break;
        case 'rain': c = [.6, .8, .85]; cell = A.STREAK; s = 2.2; w = 34 * z; vx = -50; vy = 640 * z; r = Math.atan2(vy, vx); k = .6; al = .42; break;
        case 'mote': c = [.95, .9, .75]; cell = A.GLOW; s = 6 * z; vx = 6 + Math.sin(t) * 9; vy = -5 + Math.cos(t * 1.4) * 7; k = .8; al = .35 + .35 * Math.sin(t * 2); break;
        case 'spore': c = a.b ? [.66, .36, 1] : [.55, 1, .4]; cell = A.SPORE; s = 9 * z; vx = Math.sin(t * .8) * 22; vy = -13 * z + Math.cos(t) * 8; k = 1.3; al = .45 + .4 * Math.sin(t * 1.7); break;
        case 'sand': c = [.95, .78, .52]; cell = A.STREAK; s = 2.6; w = 46 * z; vx = 330 * z; vy = 16 + Math.sin(t * 2) * 22; r = Math.atan2(vy, vx); k = .5; al = .42; break;
        case 'bub': c = [.8, 1, 1]; cell = A.BUBBLE; s = 9 * z; vx = Math.sin(t * 2) * 12; vy = -50 * z; k = .9; al = .5; break;
        case 'rise': c = LC.void; cell = z > .8 ? A.SHARD : A.GLOW; s = 9 * z; vx = Math.sin(t) * 10; vy = -70 * z; k = 1; al = .5; r = t * 2; break;
        default: c = [.85, .97, 1]; cell = z > .85 ? A.FLAKE : A.GLOW; s = (z > .85 ? 9 : 5) * z; vx = -14 + Math.sin(t * 1.2) * 20; vy = 36 * z; k = 1; al = .75; r = t * .6;
      } a.x += vx * dt; a.y += vy * dt; if (a.x < -30) a.x = W + 25; if (a.x > W + 30) a.x = -25; if (a.y < -20) a.y = H + 10; if (a.y > H + 20) a.y = -15; X.spr(LF, cell, a.x, a.y, w || s, s, r, c, k, al);
    }
  }
}
Object.assign(Field.prototype, {
  boot() {
    if (this.g || this.dead2d || this.lost || this.again > performance.now()) return true; if (!this.mk) {
      if (FXP.some(p => !ART.get(p))) return true; Field.begun = 1; const p = this.mk = Field.mk || Gfx.make(this.cv); Field.mk = null; this.mkT = performance.now();
      p.then(g => { if (this.mk !== p) return; this.mk = null; if (g.g.isContextLost()) { this.again = performance.now() + 1500; return; } g.fr = 0; g.rush = 60; this.g = g; if (this.flt) this.open = performance.now(); /* the flat picture stays until this one has its own */ this.size(); }, e => { if (this.mk !== p) return; this.mk = null; if (this.lost || /lost/.test(e.message)) { this.again = performance.now() + 1500; return; } console.warn('GRAVETIDE: flat renderer,', e.message); this.dead2d = true; });
    } return this.flt = true; /* the shaders take seconds on some phones: the flat ground stands there meanwhile, not a dark one */
  },
  curtain() { const G = this.g; if (!this.open) return false; if (!G || performance.now() - this.open > 2500 || !this.pre.length || this.pre[0].startsWith('mon/b_') && G.T.size || !this.flt && performance.now() - this.open > 700 && G.T.has('bio/' + this.scene) && G.T.has(this.floorKey())) { /* the ground first: whoever has no picture yet comes in on it */ this.open = 0; if (G) this.flt = false; return false; } G.fr++; G.ups = 0; G.rush = G.fr + 60; for (let i = 0; i < 3; i++) this.ahead(G); return true; },
  step(dt) {
    if (!this.C || !this.geo || this.nap) return; /* the pack is open over it (prize.js) */ this.cm = calm(); if (!this.boot() || this.curtain()) return; const js0 = performance.now(); this.t += dt; this.stopCd -= dt; let ts = 1; if (this.stopT > 0) { this.stopT -= dt; ts = .05; } else if (this.slow > 0) { this.slow -= dt; ts = .28 + .72 * (1 - sm(0, .5, this.slow)); }
    const back = this.q.length > 220 ? 3 : this.q.length > 90 ? 1.8 : 1; if (this.bigT > 0) this.bigT -= dt; const pc = this.pace(); let ms = dt * 1000 * pc * (this.rush || 1) * back * ts, guard = 0;
    while (ms > 0 && !this.pin && guard++ < 400) { /* pin: something is held up, and waits to be taken */ if (this.wait > 0) { const u = Math.min(this.wait, ms); this.wait -= u; ms -= u; if (this.wait > 0) break; } if (!this.q.length) break; const e = this.q.shift(); try { this.run(e); } catch (err) { if (!this.oops) { this.oops = 1; setTimeout(() => { throw err; }); } } } // a broken effect is reported once and never stops the fight
    this.ahead2(); this.draw(dt * Math.min(2.5, pc) * ts, dt); this.js += (performance.now() - js0 - this.js) * .05;
  },
  rowAt(py) { return 1 + clamp(Math.floor(this.geo.ry(py)), 0, ROWS - 1); },
  head(v) { const p = this.foot(v); if (v.boss) p.s = p.S * .62; return p; },
  move(dt) { this.fr++; this.ddt = dt; this.roll(dt); this.apart();
    for (const v of this.V.values()) this.alive(v, dt);
  },
  deep(dt) {
    const G = this.g, gl = G.g, X = this.FX, W = this.W, H = this.H, B = this.air(), T = this.t, Q = this.Q, f = G.fx; G.t = T % 600; G.ups = 0; G.fr = (G.fr || 0) + 1;
    const sh = this.cm ? 0 : this.shake * .75, a = T * 47; this.cam[0] += ((this.cm ? 0 : Math.sin(T * .21) * 9 + Math.sin(T * .093) * 6) - this.cam[0]) * .05; this.cam[1] += ((this.cm ? 0 : Math.sin(T * .17) * 3) - this.cam[1]) * .05;
    this.lens(dt); const fc = this.foc; G.view = { x: fc.x, y: fc.y, z: fc.z + (this.cm ? 0 : this.zm * .03), sx: sh * (Math.sin(a * 1.13) + Math.sin(a * 2.71 + 1)) * .5, sy: sh * (Math.sin(a * 1.37 + 2) + Math.sin(a * 2.33)) * .5 + this.by };
    X.run(dt); this.lamp(dt); this.ambient(dt, B); this.auras(dt); this.shoreFx(dt); this.wings(dt); this.planFx(dt);
    if (this.skip) return this.text(dt); // tests step the clock without paying for the picture
    G.send(); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    // light pools, then the refraction map
    G.to(G.li); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); G.use(G.P.light, []); G.bat(G.B.light); const warp = Q > 1 && G.B.dist.n && !this.cm; if (warp) { G.to(G.di); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); G.use(G.P.dist, [f.noise]); G.bat(G.B.dist); } this.lampPass(G, gl);
    // ground
    const bio = this.C.bio, sc = this.scene, art = G.pic('bio/' + sc, () => artPx('bio/' + sc)), bg = art || (T - this.t0 < 5 ? G.white : null) || G.pic('scn', () => scenery(Math.round(W), Math.round(H), bio, this.geo), { mip: false }); this.ahead(G); G.to(G.sc, 1); gl.disable(gl.BLEND); const fl = art && this.floorPic(G); let u = G.use(G.P.bg, [bg || G.white, f.noise, G.li.t, fl || G.white, G.lw.t]); gl.uniform1f(u.uNt, this.nt); this.floorSet(gl, u, fl); const hz = this.geo.top - H * .012;
    const fr = this.frame(art); const D = this.dol, ax = art ? .5 - W / 2 / fr.w : .015, ay = art ? -fr.y / fr.h : .01, bx = art ? 1 / fr.w : .97 / W, by = art ? 1 / fr.h : .98 / H; gl.uniform4f(u.uI, ax + bx * (W / 2 - W / 2 / D.k), ay + by * (D.hz - D.hz / D.k), bx / D.k, by / D.k); 
    gl.uniform3f(u.uG, art ? fr.ky : 1, art ? fr.st : 0, fr.T); gl.uniform2f(u.uR, W, this.Hc); gl.uniform4f(u.uCam, this.cam[0] * (art ? 1 : .4), this.cam[1] * (art ? 1 : .4), art ? 1 : .8, art ? 1 : .8); gl.uniform1f(u.uWet, B.wet); gl.uniform1f(u.uHz, D.hz + ((art ? fr.hz : hz) - D.hz) * D.k); gl.uniform3f(u.uGr, Math.min(.62, this.geo.cw * COLS * .515 / W), B.gr[0], art ? B.gr[1] : 1); gl.uniform1f(u.uFl, this.cm ? 0 : X.sky * (.6 + .4 * Math.sin(T * 70))); gl.uniform3fv(u.uFog, B.fog); gl.uniform1f(u.uFk, this.fogK); G.tri();
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); this.pack(G, B); G.poses(); const bod = (i, j, q) => { const u = G.use(G.P.spr, [q.t, f.noise, G.li.t, G.pt, G.lw.t]); gl.uniform1f(u.uMode, 0); gl.uniform1f(u.uNt, this.nt); G.bodies(u, q.m, q.t, i, j - i); }; for (let i = 0; i < this.rf; i++) bod(i, i + 1, this.rw[i]); /* grates in the ground: under the squares and every mark */ this.drawGrid(G, gl, B); G.layer(LG);
    // creatures, far to near, with effects threaded between the rows
    this.shadows(G, gl, B); let r = 1; for (let i = this.rf; i < this.rn;) { const q = this.rw[i]; while (r < q.r) G.layer(r++); let j = i + 1; while (j < this.rn && this.rw[j].m === q.m && this.rw[j].r === q.r) j++; bod(i, j, q); i = j; } while (r < LF) G.layer(r++); G.layer(LF); G.layer(LN - 1);
    // glow, then the final grade
    gl.disable(gl.BLEND); const bl = Q > 0; if (bl) { u = G.use(G.P.down, [G.sc.t]); const lv = Q > 2 ? 4 : 3; let src = G.sc; for (let i = 0; i < lv; i++) { G.to(G.bl[i], 1); gl.bindTexture(gl.TEXTURE_2D, src.t); gl.uniform2f(u.uR, .5 / G.bl[i].w, .5 / G.bl[i].h); gl.uniform1f(u.uK, i ? 0 : .95); G.tri(); src = G.bl[i]; } gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); u = G.use(G.P.up, [G.sc.t]); for (let i = lv - 1; i > 0; i--) { G.to(G.bl[i - 1]); gl.bindTexture(gl.TEXTURE_2D, G.bl[i].t); gl.uniform2f(u.uR, 1 / G.bl[i].w, 1 / G.bl[i].h); gl.uniform1f(u.uK, .95); G.tri(); } gl.disable(gl.BLEND); }
    G.to(null); u = G.use(G.P.comp, [G.sc.t, G.bl[0].t, G.di.t, f.noise]); gl.uniform1f(u.uBl, bl ? .3 : 0); gl.uniform1f(u.uDs, warp ? 1 : 0); gl.uniform1f(u.uHurt, Math.min(1, this.hurt)); gl.uniform1f(u.uFlash, this.cm ? 0 : Math.min(.85, this.flash * .7)); gl.uniform3fv(u.uFlC, this.fc); gl.uniform1f(u.uVig, 1); gl.uniform3f(u.uVc, .10, .19, .22); gl.uniform1f(u.uSat, B.sat); gl.uniform1f(u.uCA, this.cm || Q < 2 ? 0 : this.ca); gl.uniform1f(u.uFocus, this.cm ? 0 : sm(0, .5, X.focus) * .8); gl.uniform2fv(u.uFp, X.fp); const dk = 1 - this.dk * (this.cm ? .4 : .76); gl.uniform3f(u.uGain, B.gain[0] * dk, B.gain[1] * dk, B.gain[2] * dk); gl.uniform3fv(u.uLift, B.lift); gl.uniform2f(u.uR, W, this.Hc); G.tri(); this.text(dt);
  },
  auras(dt) {
    const X = this.FX, T = this.t; for (const v of this.V.values()) {
      if (v.slk > .02) { this.asleep(v, dt); if (v.slk > .5) continue; } const p = this.foot(v), S = p.S, y = p.y + p.s * .1, l = this.layerOf(v), a = v.in * (v.dead ? Math.max(0, 1 - v.dead * 1.6) : 1); this.grounds(v, l, a); this.glows(v, l, a); if (v.dead) continue;
      if (v.rage && Math.random() < dt * 9) X.tendril(p.x + rnd(-.3, .3) * S, y - rnd(.2, .7) * S, -1.57 + rnd(-.6, .6), S * rnd(.18, .32), LC[v.elt], .6, l, .16); if (v.r === 2 || v.boss) { const c = v.boss ? LC[v.elt] : RL[2]; if (!v.boss) X.spr(LG, A.GLOW, p.x, y, S * 1.1, S * .4, 0, c, .16 + .05 * Math.sin(T * 3 + v.ph), a); X.light(p.x, y - S * .3, S * (v.boss ? 1.1 : .9), c, (v.boss ? .3 : .42) * a); if (Math.random() < dt * (v.boss ? 14 : 5)) X.p({ x: p.x + rnd(-.4, .4) * S, y: y - rnd(.1) * S, vx: rnd(-8, 8), vy: rnd(-60, -25), m: rnd(.7, 1.3), s: rnd(4, 8), cell: A.EMBER, c, k: 1.9, wb: 12, l }); } else if (v.r === 1) X.light(p.x, y - S * .3, S * .75, RL[1], .3 * a);
      if (v.burn && a > .5) { const h = Math.min(3, (v.st?.burn || 0) / 6), n = v.boss ? 3 : S > p.s * 1.7 ? 2 : 1, k = 1 + h * .16; for (let i = 0; i < n; i++) X.book(l, M.FLAME, p.x + (i ? 1 : -1) * S * (i > 1 ? .13 : .17), y - (i > 1 ? S * .6 : S * .075 * k), S * .115 * k, S * .19 * k, (T * 34 + v.ph * 9 + i * 13) % 35, LC.fire, .8 * a, 1, .05, i % 2); X.light(p.x, y - S * .1, S * .7, LC.fire, (.07 + .03 * h + .03 * Math.sin(T * 23 + v.ph)) * a); if (Math.random() < dt * (1.2 + h * 1.6)) X.embers(p.x, y - S * .25, 1, 30, LC.fire, .8); }
      if (v.pois && Math.random() < dt * 5) X.p({ x: p.x + rnd(-.25, .25) * S, y: y - rnd(.2, .7) * S, vx: rnd(-6, 6), vy: rnd(-26, -8), m: rnd(.6, 1.1), s: rnd(5, 10), cell: A.BUBBLE, c: LC.dot, k: 1.1, wb: 8 }); if (v.shk && Math.random() < dt * 4) { const a0 = rnd(TAU), R = S * .3, x0 = p.x + Math.cos(a0) * R, y0 = y - S * .4 + Math.sin(a0) * R, a1 = a0 + rnd(.7, 1.9), sd = rnd(1); X.ev(.09, q => { X.bolt(LF, x0, y0, p.x + Math.cos(a1) * R, y - S * .4 + Math.sin(a1) * R, 1.8, LC.light, 1 - q, sd, .28, 0); X.light(p.x, y - S * .3, S, LC.light, .28); }); } if (v.bleed && Math.random() < dt * 4) X.p({ x: p.x + rnd(-.2, .2) * S, y: y - rnd(.2, .6) * S, vy: 10, g: 420, m: .5, s: 6, cell: A.DROP, c: [.8, .06, .08], k: 1, fl: y });
    }
  },
});
