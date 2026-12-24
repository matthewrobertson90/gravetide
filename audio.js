'use strict';
// GRAVETIDE - sound engine. Everything is synthesised, there are no audio files.
// Each effect and instrument is drawn once in the background with OfflineAudioContext, then played back as a plain buffer,
// so a layered sound of sixty oscillators costs a phone the same as one sample.
// Public: sfx(name, opts), wakeAudio(), music(state, opts), intensity(0-1), and the flags SND (effects, ambience) and MUS (score).
let AC = null, SND = true, MUS = true;
const BOSSV = { b_council: 'b_harbour', b_dredge: 'b_crab', b_wheel: 'b_worm', b_isolde: 'b_saint', b_furnace: 'b_brute' }; // newer bosses that borrow a voice
// and what makes it their own. r: speed, f: [filter, hertz, resonance], w: what is heard with it: [sound, loudness, speed, seconds in]
const BOSST = { b_council: { r: .84, f: ['lowpass', 1900, .8], w: [['stagger', .9, .8, .5], ['stagger', .9, .8, .95], ['a_bell', 1.4, .8, 1.2]] }, b_dredge: { r: .72, f: ['peaking', 900, 1.4], w: [['a_chain', 2.6, .6, .1], ['a_chain', 2.4, .75, .9], ['a_creak', 2, .6, .5]] }, b_wheel: { r: .66, f: ['lowpass', 1300, 1.2], w: [['a_creak', 2.6, .5, .1], ['a_creak', 2.4, .62, 1], ['slam', .5, .6, .6]] }, b_isolde: { r: 1.12, f: ['highpass', 260, .7], w: [['a_whale', 1.6, 1.25, .3], ['a_creak', 1.6, .9, .8]] }, b_furnace: { r: .78, f: ['lowpass', 1500, 1], w: [['burn', 1.2, .6, .2], ['boom', .5, .6, .7], ['a_chain', 1.6, .8, 1]] } };
const AU = (() => {
  const LOW = (navigator.deviceMemory || 8) <= 3 || (navigator.hardwareConcurrency || 8) <= 2 && /Android|iPhone/.test(navigator.userAgent), RATE = LOW ? 24000 : 32000, TAU = Math.PI * 2, cl = (v, a, b) => v < a ? a : v > b ? b : v, D4 = 293.665, N = s => D4 * Math.pow(2, s / 12);
  const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;

  // ---------- building blocks, used only while baking ----------
  const BELL = [[.5, .55, 1], [1, 1, .82], [1.19, .5, .6], [1.5, .3, .5], [2, .7, .46], [2.51, .26, .3], [2.67, .2, .27], [3.01, .2, .22], [4.17, .15, .14], [5.43, .09, .08]];
  const PLATE = [[1, 1, 1], [2.32, .75, .7], [3.1, .4, .55], [4.25, .5, .45], [6.63, .35, .3], [9.38, .2, .18]], GLASS = [[1, 1, 1], [2.76, .5, .55], [5.4, .28, .3], [8.93, .12, .18]];
  const GOLD = BELL.map(([q, a, d]) => [q === 1.19 ? 1.26 : q === 2.51 ? 2.52 : q === 2.67 ? 3 : q, a, d]);
  // the bell-buoy: no third among its partials, so it stays warm and never sounds the minor third of BELL or the F sharp of GOLD
  const BUOY = [[.5, .42, 1], [1, 1, .9], [1.5, .1, .5], [2, .42, .5], [3, .15, .28], [4.2, .09, .13], [5.4, .04, .07]];
  // the brand motif, a buoy rocking twice: A4 D5, C5 F5 (semitones from D4)
  const BUOYS = [7, 12, 10, 15];
  const WOOD = [[1, 1, 1], [2.57, .5, .6], [4.7, .22, .4]], STR = [[1, 1, 1], [2.002, .6, .7], [3.006, .42, .5], [4.013, .28, .38], [5.02, .16, .28], [6.04, .1, .2]];
  const OH = [[430, 1], [780, .6], [2500, .1]], AH = [[720, 1], [1120, .6], [2550, .22]], OO = [[310, 1], [680, .35], [2300, .04]];
  const noiseCache = {};
  function noiseBuf(c, col) {
    const k = c.sampleRate + '|' + col; if (noiseCache[k]) return noiseCache[k]; const n = c.sampleRate * 3 | 0, b = c.createBuffer(1, n, c.sampleRate), a = b.getChannelData(0), r = rng(77 + col); let p0 = 0, p1 = 0, p2 = 0, br = 0;
    for (let i = 0; i < n; i++) { const w = r() * 2 - 1; if (!col) a[i] = w; else if (col === 1) { p0 = .99765 * p0 + w * .099; p1 = .963 * p1 + w * .2965; p2 = .57 * p2 + w * 1.0527; a[i] = (p0 + p1 + p2 + w * .1848) * .25; } else { br = (br + .025 * w) / 1.025; a[i] = br * 3; } }
    return noiseCache[k] = b;
  }
  const curves = {}, curve = k => { if (curves[k]) return curves[k]; const a = new Float32Array(1025); for (let i = 0; i < 1025; i++) { const x = i / 512 - 1; a[i] = Math.tanh(x * k) / Math.tanh(k); } return curves[k] = a; };
  function kit(c, out, seed) {
    const R = rng(seed * 7919 + 13), k = { c, R, out, r: (a, b) => a + (b - a) * R() };
    const env = (g, t, a, h, d, v) => { g.setValueAtTime(0, 0); g.setValueAtTime(0, t); g.linearRampToValueAtTime(v, t + a); if (h) g.setValueAtTime(v, t + a + h); g.exponentialRampToValueAtTime(Math.max(1e-6, v * .0008), t + a + h + d); g.linearRampToValueAtTime(0, t + a + h + d + .004); };
    const sweep = (p, t, a, b, d) => { p.setValueAtTime(a, t); if (b && b !== a) p.exponentialRampToValueAtTime(Math.max(8, b), t + d); };
    k.gain = (v, to = out) => { const g = c.createGain(); g.gain.value = v; g.connect(to); return g; };
    k.flt = (ty, f, q = .7, to = out, gn = 0) => { const b = c.createBiquadFilter(); b.type = ty; b.frequency.value = f; b.Q.value = q; b.gain.value = gn; b.connect(to); return b; };
    k.pan = (p, to = out) => { if (!c.createStereoPanner) return to; const n = c.createStereoPanner(); n.pan.value = p; n.connect(to); return n; };
    k.sh = (amt, to = out) => { const w = c.createWaveShaper(); w.curve = curve(amt); w.oversample = '2x'; w.connect(to); return w; };
    // tone: start, pitch, end pitch, decay, level
    k.o = (t, f, f1, d, v, o = {}) => { const s = c.createOscillator(), g = c.createGain(), a = o.a ?? .003, h = o.h || 0; s.type = o.ty || 'sine'; if (o.det) s.detune.value = o.det; sweep(s.frequency, t, f, f1, o.st || a + h + d); env(g.gain, t, a, h, d, v); if (o.vib) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = o.vib[0]; lg.gain.setValueAtTime(0, 0); lg.gain.setValueAtTime(0, t + (o.vib[2] || 0)); lg.gain.linearRampToValueAtTime(o.vib[1], t + (o.vib[2] || 0) + .4); l.connect(lg).connect(s.detune); l.start(t); l.stop(t + a + h + d + .05); } if (o.fm) { const m = c.createOscillator(), mg = c.createGain(); m.type = o.fm[3] || 'sine'; m.frequency.value = o.fm[0]; mg.gain.setValueAtTime(o.fm[1], t); if (o.fm[2] != null) mg.gain.linearRampToValueAtTime(o.fm[2], t + a + h + d); m.connect(mg).connect(s.frequency); m.start(t); m.stop(t + a + h + d + .05); } s.connect(g).connect(o.to || out); s.start(t); s.stop(t + a + h + d + .02); return s; };
    // filtered noise burst; up:1 makes a reversed swell that cuts at the end
    k.n = (t, d, v, f, f1, o = {}) => { const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(), a = o.a ?? .002, h = o.h || 0, L = a + h + d; s.buffer = noiseBuf(c, o.col || 0); s.loop = true; b.type = o.ft || 'bandpass'; b.Q.value = o.q ?? .8; sweep(b.frequency, t, f, f1, o.st || L); if (o.up) { g.gain.setValueAtTime(0, 0); g.gain.setValueAtTime(v * .003, t); g.gain.exponentialRampToValueAtTime(v, t + d); g.gain.linearRampToValueAtTime(0, t + d + .006); } else env(g.gain, t, a, h, d, v); if (o.am) { const l = c.createOscillator(), lg = c.createGain(), ag = c.createGain(); l.type = o.am[2] || 'sine'; l.frequency.value = o.am[0]; lg.gain.value = o.am[1]; ag.gain.value = 1 - o.am[1]; l.connect(lg).connect(ag.gain); g.connect(ag); ag.connect(o.to || out); l.start(t); l.stop(t + L + .05); } else g.connect(o.to || out); s.connect(b).connect(g); s.start(t, R() * 2.5); s.stop(t + L + .02); };
    // struck body: a bank of decaying partials
    k.m = (t, f, set, v, dec, o = {}) => { for (const [q, a, d] of set) if (f * q < c.sampleRate * .45) k.o(t, f * q * (1 + (R() - .5) * (o.sp || 0)), 0, dec * d, v * a, { a: o.a ?? .0015, ty: o.ty, to: o.to }); };
    k.b = (t, f, v, d = .06, to) => k.o(t, f, f * k.r(1.5, 2.3), d, v, { a: .004, to });
    k.g = (t, d, n, fn) => { for (let i = 0; i < n; i++) { const u = (i + R()) / n; fn(t + u * d, u, i); } };
    k.crack = (t, d, n, v, f = 2500, to) => k.g(t, d, n, (q, u) => k.n(q, k.r(.004, .02), v * k.r(.3, 1) * (1 - u * .7), f * k.r(.5, 1.8), 0, { q: 2.5, a: .0005, to }));
    k.drip = (t, d, n, v, f = 700, to) => k.g(t, d, n, (q, u) => k.b(q, f * k.r(.5, 1.9), v * k.r(.3, 1) * (1 - u * .6), k.r(.025, .09), to));
    k.voc = (t, f, v, a, h, d, o = {}) => { const m = k.gain(1, o.to || out), src = c.createGain(); for (const [q, x] of o.form || OH) { const g = k.gain(x * 2.4, m); src.connect(k.flt('bandpass', q, 5, g)); } const w = o.n || 5; for (let i = 0; i < w; i++) k.o(t, f, o.f1, d, v / w, { a, h, ty: 'sawtooth', det: (i - (w - 1) / 2) * (o.det || 9) + (R() - .5) * 6, vib: [k.r(4.2, 5.6), o.vib ?? 14, a * .5], to: src }); if (o.br) k.n(t, d, v * o.br, 1800, 900, { a, h, q: .6, to: m }); };
    k.growl = (t, f, f1, v, a, h, d, o = {}) => { const s = k.sh(o.dr || 5, k.gain(.5, o.to || out)), b1 = k.flt('bandpass', o.q1 || 420, 2.2, s), b2 = k.flt('bandpass', o.q2 || 1150, 3, s), b3 = k.flt('lowpass', 260, .7, s), L = a + h + d; for (const [b, x] of [[b1, o.q1 || 420], [b2, o.q2 || 1150]]) { b.frequency.setValueAtTime(x * .6, t); b.frequency.linearRampToValueAtTime(x * 1.35, t + L * .35); b.frequency.linearRampToValueAtTime(x * .55, t + L); } for (const det of [-14, 0, 17]) { const m = c.createGain(); for (const b of [b1, b2, b3]) m.connect(b); k.o(t, f, f1, d, v, { a, h, ty: 'sawtooth', det, fm: [k.r(17, 31), f * .22, f * .1, 'triangle'], to: m }); } };
    k.creak = (t, d, f, v, o = {}) => { const p = k.pan(o.p || 0, o.to || out), b = [[1, 1], [2.3, .6], [3.9, .35]].map(([q, x]) => k.flt('bandpass', f * q, 14, k.gain(x * 5, p))); let q = t; const r0 = k.r(24, 38), r1 = k.r(50, 95); while (q < t + d) { const u = (q - t) / d, s = Math.sin(u * Math.PI), g = c.createGain(); for (const y of b) g.connect(y); k.n(q, .006, v * s * k.r(.5, 1), 1800, 0, { ft: 'lowpass', a: .0005, to: g }); q += 1 / (r0 + (r1 - r0) * s) * k.r(.8, 1.25); } };
    k.thud = (t, f, v, d = .18) => { d *= 1.45; k.o(t, f * 2.4, f, d, v, { st: d * .2 }); k.o(t, f * 5, f * 2.7, d * .6, v * .6, { ty: 'triangle', st: d * .15 }); k.n(t, d * .35, v * .5, 900, 160, { ft: 'lowpass' }); };
    k.metal = (t, f, v, d, o = {}) => { k.m(t, f, PLATE, v, d, { sp: .03, ...o }); k.n(t, .02, v * 1.4, 5200, 2400, { q: .7, to: o.to }); };
    return k;
  }

  // ---------- effects. d length, n versions, pk peak level, b bus (S small, M medium, L large), p priority, gap least time between plays, dk duck [depth, hold, release] ----------
  const FX = {
    // cards and interface
    ui: { d: .12, n: 3, pk: .15, b: 'S', p: 2, f(k) { k.m(0, k.r(560, 620), WOOD, .5, .05); k.b(.006, 900, .25, .05); k.n(0, .01, .25, 3800, 0, { q: 1 }); } },
    tab: { d: .22, n: 2, pk: .16, b: 'S', p: 2, f(k) { k.n(0, .12, .5, 1200, 3200, { a: .03, q: .9 }); k.m(.05, 392, WOOD, .5, .07); k.m(.05, 784, GLASS, .06, .12); } },
    open: { d: .35, n: 2, pk: .16, b: 'S', p: 2, f(k) { k.n(0, .2, .5, 500, 2400, { a: .06, q: .7 }); k.crack(.02, .12, 5, .2, 2600); k.o(.03, 146.8, 0, .2, .3, { ty: 'triangle' }); } },
    close: { d: .3, n: 2, pk: .14, b: 'S', p: 2, f(k) { k.n(0, .16, .5, 2200, 500, { a: .02, q: .7 }); k.thud(.08, 90, .4, .1); } },
    deny: { d: .25, n: 1, pk: .22, b: 'S', p: 3, gap: .15, f(k) { for (const t of [0, .085]) { k.m(t, 190, WOOD, .7, .07); k.thud(t, 95, .5, .07); } } },
    draw: { d: .16, n: 5, pk: .16, b: 'S', p: 2, gap: .02, f(k) { k.n(0, .07, .7, k.r(2100, 2700), k.r(3900, 5200), { a: .018, q: 1.2 }); k.n(.055, .02, .5, 1500, 900, { q: 1 }); } },
    card: { d: .2, n: 4, pk: .2, b: 'S', p: 3, f(k) { k.n(0, .035, .8, 3400, 1500, { q: 1.1, a: .001 }); k.n(.02, .06, .3, 1700, 3000, { q: 1.5, a: .015 }); k.m(.004, 293.7, WOOD, .3, .06); k.m(.01, 880, GLASS, .07, .16); } },
    play: { d: .34, n: 4, pk: .38, b: 'M', p: 4, f(k) { k.n(0, .1, .7, 700, 2600, { a: .035, q: .9 }); k.n(.085, .05, .9, 2600, 700, { q: .8, a: .001 }); k.thud(.088, 82, .8, .15); k.crack(.09, .05, 4, .4, 3200); } },
    shuffle: { d: .5, n: 1, pk: .16, b: 'S', p: 2, f(k) { k.g(0, .36, 13, (t) => k.n(t, .018, k.r(.4, .9), k.r(2200, 3800), 0, { q: 1.4 })); } },
    equip: { d: .6, n: 3, pk: .34, b: 'M', p: 3, f(k) { k.n(0, .09, .5, 900, 400, { q: .7, a: .01 }); k.thud(.05, 100, .6, .12); k.metal(.055, k.r(620, 760), .16, .3); k.metal(.12, k.r(980, 1150), .08, .2); k.creak(0, .16, 420, .3); } },
    craft: { d: 1.1, n: 2, pk: .4, b: 'M', p: 4, f(k) { k.metal(0, 587, .28, .5); k.thud(0, 98, .6, .14); k.metal(.13, 880, .16, .45); k.n(.05, .5, .22, 1500, 6500, { a: .12, q: 1.5 }); k.crack(.03, .5, 14, .16, 4200); [0, 7, 12, 15].forEach((s, i) => k.m(.16 + i * .05, N(s + 12), GLASS, .14, .5)); } },
    level: { d: 3, n: 1, pk: .62, b: 'L', p: 8, ch: 2, dk: [.35, 1.2, 1], f(k) { k.thud(0, 58, .8, .5); [0, 7, 12, 17, 19, 24].forEach((s, i) => { k.m(i * .085, N(s), STR, .22, 1.3, { to: k.pan((i - 2.5) * .22) }); k.m(i * .085, N(s + 12), GLASS, .1, .8, { to: k.pan((2.5 - i) * .22) }); }); k.voc(.1, N(-12), .5, .5, .5, 1.5, { form: AH, to: k.pan(-.3) }); k.voc(.1, N(-5), .5, .5, .5, 1.5, { form: AH, to: k.pan(.3) }); k.voc(.35, N(0), .4, .4, .4, 1.4, { form: OH }); k.n(.1, 1.4, .12, 2500, 8000, { a: .4, q: .7 }); } },
    // the brand: title says the whole motif, the others borrow a note or two from it. dot_say is Dot the guide, reached by sfx('dot') with no damage type
    title: { d: 2.45, n: 1, pk: .42, b: 'L', p: 7, ch: 2, vr: .0001, gap: 3, f(k) { k.n(0, .9, .3, 240, 620, { a: .5, q: .5, col: 1, to: k.pan(-.45) }); k.n(.7, .9, .26, 620, 260, { a: .6, q: .5, col: 1, to: k.pan(.45) }); [[.03, .8, .9, -.22], [.42, 1, 1.15, .14], [1.02, .72, .9, -.1], [1.36, 1, 1.02, .2]].forEach(([t, v, d, p], i) => { const f = N(BUOYS[i]), to = k.pan(p); k.m(t, f, BUOY, .4 * v, d, { a: .004, to }); k.o(t, f * 1.003, 0, d * .8, .14 * v, { a: .02, to }); k.n(t, .02, .1 * v, 2600, 0, { q: .8, to }); }); for (const [s, p] of [[-9, -.3], [-2, .3], [3, 0]]) k.o(1.3, N(s), 0, .6, .075, { ty: 'triangle', a: .4, to: k.pan(p) }); } },
    tide_up: { d: 1.2, n: 1, pk: .44, b: 'M', p: 7, ch: 2, vr: .0001, gap: .3, f(k) { const l = k.pan(-.35), r = k.pan(.35); k.n(0, .5, .8, 170, 1500, { a: .34, q: .6, col: 1, to: l }); k.n(.05, .5, .8, 220, 1900, { a: .36, q: .6, col: 1, to: r }); k.n(.4, .58, .7, 2400, 170, { ft: 'lowpass', a: .08, q: .5, col: 1, st: .34 }); k.o(0, 62, 110, .4, .5, { a: .45 }); k.drip(.4, .4, 6, .1, 380); const b = k.flt('lowpass', 620, .6); k.m(.6, N(BUOYS[0]), BUOY, .5, .58, { a: .012, to: b }); k.o(.6, N(BUOYS[0] - 12), 0, .42, .2, { a: .03, to: b }); } },
    tide_down: { d: 1.12, n: 1, pk: .4, b: 'M', p: 7, ch: 2, vr: .0001, gap: .3, f(k) { const l = k.pan(-.35), r = k.pan(.35); k.n(0, .42, .8, 240, 4200, { a: .05, h: .2, q: .5, col: 1, st: .42, to: l }); k.n(.04, .42, .8, 200, 5200, { a: .07, h: .2, q: .5, col: 1, st: .42, to: r }); k.o(0, 110, 58, .4, .4, { a: .04 }); k.g(.12, .4, 8, (t, u) => k.b(t, 260 + u * 520, .16 * (1 - u * .5), .05, u > .5 ? l : r)); k.m(.42, N(BUOYS[3]), BUOY, .5, .7, { a: .004 }); k.o(.42, N(BUOYS[3]) * 1.003, 0, .46, .15, { a: .02 }); } },
    unlock: { d: 1.06, n: 1, pk: .36, b: 'M', p: 6, ch: 2, vr: .0001, gap: .3, f(k) { const b = k.flt('lowpass', 1500, .5); for (const [s, p] of [[-9, -.35], [-2, .35], [7, 0]]) k.o(0, N(s), 0, .58, .15, { ty: 'triangle', a: .16, h: .12, to: k.pan(p, b) }); k.m(.02, N(BUOYS[2]), BUOY, .34, .55, { a: .004, to: k.pan(-.15) }); k.m(.19, N(BUOYS[3]), BUOY, .42, .92, { a: .004, to: k.pan(.15) }); } },
    dot_say: { d: .18, n: 5, pk: .1, b: 'S', p: 1, gap: .09, vr: .05, f(k) { k.m(.004, N(-5) * k.r(.97, 1.03), WOOD, .5, .15, { a: .004 }); k.b(.006, N(7) * .7, .16, .06); k.n(0, .07, .3, k.r(700, 950), 420, { a: .008, q: 1.1 }); } },
    // blows, by damage type
    hit: { d: .2, n: 5, pk: .4, b: 'S', p: 3, gap: .038, f(k) { k.thud(0, k.r(88, 112), .7, .1); k.n(0, .05, .7, k.r(1500, 2100), 420, { q: .7 }); k.n(0, .008, .6, 4500, 0, { q: .6 }); k.b(.015, k.r(300, 520), .2, .05); } },
    hit_phys: { d: .3, n: 5, pk: .42, b: 'S', p: 3, gap: .038, f(k) { k.thud(0, k.r(92, 118), .7, .1); k.n(0, .035, .8, k.r(3600, 4800), 1500, { q: .9, a: .001 }); k.m(.002, k.r(820, 1080), PLATE, .13, .14, { sp: .04 }); k.crack(.012, .06, 4, .35, 1500); } },
    hit_fire: { d: .36, n: 5, pk: .4, b: 'S', p: 3, gap: .038, f(k) { k.thud(0, k.r(84, 100), .6, .1); k.n(0, .2, .55, k.r(500, 700), 1900, { a: .008, q: .7 }); k.n(0, .05, .4, 2400, 900, { q: .6 }); k.crack(.02, .2, 9, .4, 2800); } },
    hit_cold: { d: .4, n: 5, pk: .38, b: 'S', p: 3, gap: .038, f(k) { k.thud(0, k.r(95, 120), .5, .08); k.n(0, .03, .6, 6200, 4200, { q: .8, a: .0008 }); k.g(0, .07, 4, (t) => k.m(t, k.r(1900, 3900), GLASS, .17, k.r(.08, .22))); k.crack(.02, .14, 6, .3, 5200); } },
    hit_light: { d: .28, n: 5, pk: .4, b: 'S', p: 3, gap: .038, f(k) { const z = k.sh(4, k.gain(.45, k.flt('highpass', 350))); k.g(0, .09, 4, (t, u) => { k.n(t, .014, .9 * (1 - u * .6), k.r(3000, 6000), 0, { q: .6, a: .0004 }); k.o(t, k.r(1800, 3200), k.r(120, 260), .03, .5 * (1 - u * .5), { ty: 'sawtooth', to: z }); }); k.o(0, 100, 0, .13, .3, { ty: 'sawtooth', to: z }); k.thud(0, 98, .5, .08); } },
    hit_void: { d: .38, n: 5, pk: .4, b: 'S', p: 3, gap: .038, f(k) { k.o(0, k.r(330, 400), 52, .2, .7, { fm: [k.r(43, 61), 90, 10], a: .004 }); k.n(0, .16, .4, 1500, 240, { q: 2.2, a: .006 }); k.o(.02, 233, 208, .24, .14, { ty: 'triangle' }); k.o(.02, 247, 220, .24, .14, { ty: 'triangle' }); k.thud(0, 74, .5, .12); } },
    dot: { d: .14, n: 5, pk: .13, b: 'S', p: 1, gap: .06, f(k) { k.n(0, .07, .5, k.r(900, 1500), 500, { a: .006, q: 1.4 }); k.crack(0, .06, 3, .4, 3000); k.b(.01, k.r(400, 800), .3, .05); } },
    crit: { d: .6, n: 4, pk: .62, b: 'M', p: 5, gap: .05, dk: [.18, .05, .22], f(k) { const s = k.sh(3, k.gain(.8)); k.n(0, .012, 1.2, 5200, 0, { q: .4, a: .0004 }); k.o(0, 240, 46, .26, .9, { st: .07, to: s }); k.o(0, 520, 130, .12, .4, { ty: 'triangle', st: .05, to: s }); k.n(0, .13, .8, 2300, 240, { q: .5 }); k.metal(.002, k.r(1050, 1250), .14, .32); k.crack(.03, .16, 7, .35, 2200); } },
    cull: { d: .55, n: 2, pk: .6, b: 'M', p: 5, f(k) { k.n(0, .1, .6, 2200, 7000, { a: .03, q: 1.6 }); k.m(.05, 2100, PLATE, .1, .3); k.thud(.1, 66, .9, .2); k.n(.1, .06, .8, 1400, 300, { q: .7 }); k.drip(.14, .2, 5, .2, 380); } },
    boom: { d: .95, n: 4, pk: .7, b: 'M', p: 5, gap: .055, dk: [.22, .06, .3], f(k) { const s = k.sh(3.2, k.gain(.75)); k.o(0, 170, 33, .5, .95, { st: .16, to: s }); k.n(0, .45, .9, 2600, 130, { ft: 'lowpass', q: .4, to: s, st: .3 }); k.n(0, .02, .8, 3000, 0, { q: .4, a: .0005 }); k.n(.03, .5, .3, 420, 160, { q: .6, a: .03, col: 1 }); k.crack(.06, .6, 16, .3, 1700); k.drip(.15, .5, 6, .12, 420); } },
    die: { d: .5, n: 6, pk: .36, b: 'S', p: 3, gap: .042, f(k) { k.o(0, k.r(210, 280), k.r(58, 75), .2, .5, { ty: 'triangle' }); k.n(0, .14, .6, k.r(700, 1000), 170, { q: .6 }); k.crack(.004, .1, 7, .5, 1300); k.drip(.05, .25, 6, .3, k.r(380, 560)); k.n(.06, .25, .16, 2600, 700, { q: .6, a: .03 }); } },
    die_big: { d: 1.2, n: 3, pk: .58, b: 'M', p: 5, gap: .08, f(k) { k.thud(0, 62, .9, .32); k.growl(0, k.r(95, 120), 44, .3, .02, .06, .5); k.crack(.01, .3, 14, .5, 1000); k.creak(.03, .3, 260, .5); k.thud(.24, 54, .6, .22); k.drip(.25, .6, 10, .22, 360); k.n(.22, .5, .3, 900, 260, { q: .5, a: .03, col: 1 }); } },
    miss: { d: .28, n: 2, pk: .16, b: 'S', p: 2, gap: .08, f(k) { k.n(0, .16, .7, 900, 2600, { a: .05, q: 1.8 }); } },
    // you
    ouch: { d: .55, n: 4, pk: .62, b: 'M', p: 6, gap: .07, dk: [.15, .08, .3], f(k) { const s = k.sh(3, k.gain(.8)); k.o(0, 190, 48, .24, .9, { st: .08, to: s }); k.n(0, .12, .8, 700, 170, { ft: 'lowpass', to: s }); k.n(0, .02, .5, 2200, 0, { q: .6 }); k.growl(.02, 118, 84, .16, .015, .03, .2, { q1: 520, q2: 980 }); k.metal(.005, 410, .06, .2); } },
    ouch_big: { d: 1.3, n: 2, pk: .86, b: 'L', p: 8, dk: [.6, .35, .9], f(k) { const s = k.sh(4, k.gain(.8)); k.o(0, 230, 34, .6, 1, { st: .14, to: s }); k.n(0, .3, 1, 1500, 100, { ft: 'lowpass', to: s }); k.n(0, .02, 1, 3200, 0, { q: .4 }); k.growl(.03, 130, 70, .3, .02, .08, .4, { q1: 560, q2: 1050 }); k.metal(.004, 330, .14, .5); k.o(.05, 2637, 2610, 1.1, .05, { a: .05 }); k.o(.05, 2794, 2780, .9, .03, { a: .05 }); k.o(.5, 62, 40, .16, .5); k.o(.72, 62, 40, .16, .35); } },
    block: { d: .6, n: 3, pk: .46, b: 'M', p: 5, gap: .06, f(k) { k.thud(0, 105, .7, .12); k.metal(0, k.r(500, 580), .2, .42); k.m(.001, 1180, PLATE, .08, .3); k.n(0, .03, .7, 3600, 1800, { q: .8 }); } },
    dodge: { d: .35, n: 3, pk: .24, b: 'S', p: 4, gap: .06, f(k) { k.n(0, .2, .8, 500, 2400, { a: .06, q: 1.3 }); k.n(.03, .14, .3, 3000, 6000, { a: .04, q: 1.5 }); } },
    ward: { d: .7, n: 3, pk: .4, b: 'M', p: 5, gap: .07, f(k) { k.m(0, 1174.7, GLASS, .25, .4); k.m(.012, 1760, GLASS, .15, .32); k.n(0, .06, .5, 5200, 2600, { q: .8 }); k.thud(0, 98, .5, .1); k.n(.01, .3, .15, 3000, 5600, { a: .02, q: 3 }); } },
    flask: { d: 1.1, n: 2, pk: .44, b: 'M', p: 6, f(k) { k.m(0, 1400, GLASS, .12, .1); k.g(.05, .42, 9, (t, u) => k.b(t, 260 + u * 420, .5, .055)); k.n(.05, .4, .12, 700, 1500, { a: .05 }); k.voc(.35, N(-5), .35, .12, .05, .5, { form: AH }); [0, 7, 12].forEach((s, i) => k.m(.42 + i * .06, N(s), STR, .16, .5)); } },
    tonic: { d: 1, n: 1, pk: .42, b: 'M', p: 6, f(k) { k.m(0, 1700, GLASS, .12, .1); k.g(.04, .3, 8, (t, u) => k.b(t, 420 + u * 700, .4, .04)); k.n(.3, .4, .2, 1800, 7000, { a: .06, q: 1.4 }); [7, 12, 17, 24].forEach((s, i) => k.m(.34 + i * .045, N(s), GLASS, .2, .45)); } },
    // ailments
    freeze: { d: .8, n: 3, pk: .42, b: 'M', p: 4, gap: .08, f(k) { k.g(0, .22, 10, (t, u) => k.m(t, 1500 + u * 3200 * k.r(.8, 1.2), GLASS, .15, .22)); k.crack(0, .3, 14, .5, 5200); k.n(0, .3, .3, 3000, 8500, { a: .08, q: 2 }); k.o(.24, 210, 70, .12, .5); k.n(.24, .05, .7, 3200, 1500, { q: .7 }); } },
    burn: { d: .4, n: 3, pk: .2, b: 'S', p: 2, gap: .12, f(k) { k.n(0, .26, .6, 700, 2600, { a: .03 }); k.crack(.03, .25, 9, .5, 3000); } },
    shock: { d: .3, n: 3, pk: .2, b: 'S', p: 2, gap: .12, f(k) { k.g(0, .2, 8, (t) => { k.n(t, .008, .8, k.r(3500, 7000), 0, { q: .8, a: .0004 }); k.o(t, k.r(900, 2000), 200, .015, .4, { ty: 'square' }); }); } },
    poison: { d: .4, n: 3, pk: .2, b: 'S', p: 2, gap: .12, f(k) { k.drip(0, .26, 9, .6, 420); k.n(0, .2, .15, 600, 300, { q: 2, a: .03 }); } },
    bleed: { d: .28, n: 3, pk: .2, b: 'S', p: 2, gap: .12, f(k) { k.n(0, .06, .6, 2600, 900, { q: 1.2 }); k.drip(.03, .15, 4, .5, 330); } },
    hex: { d: .6, n: 2, pk: .24, b: 'S', p: 2, gap: .12, f(k) { k.voc(0, 233, .5, .06, .05, .35, { form: OO, f1: 220 }); k.voc(0, 247, .4, .08, .05, .3, { form: OO, f1: 233 }); k.n(0, .3, .2, 900, 300, { q: 3, a: .05 }); } },
    mend: { d: .7, n: 1, pk: .26, b: 'M', p: 3, gap: .15, f(k) { k.voc(0, 220, .5, .1, .1, .4, { form: OO }); k.drip(.05, .4, 7, .3, 500); } },
    // casting
    cast_fire: { d: .95, n: 3, pk: .56, b: 'M', p: 5, gap: .05, f(k) { k.n(0, .5, .9, 260, 1700, { a: .07, q: .5 }); k.n(.05, .4, .4, 1800, 3600, { a: .06, q: .8 }); k.o(0, 70, 140, .35, .5, { a: .05, ty: 'triangle' }); k.n(.07, .5, .5, 160, 90, { ft: 'lowpass', col: 2, a: .02 }); k.crack(.08, .6, 20, .4, 2600); k.o(.06, 110, 82, .4, .25, { ty: 'sawtooth', to: k.flt('lowpass', 500) }); } },
    cast_cold: { d: 1, n: 3, pk: .5, b: 'M', p: 5, gap: .05, f(k) { k.n(0, .4, .6, 5200, 1300, { a: .04, q: .8 }); k.g(.02, .3, 9, (t, u) => k.m(t, N(24 + [0, 3, 7, 10, 12][k.R() * 5 | 0]) * (1.02 - u * .04), GLASS, .11, .3)); k.crack(.05, .3, 9, .35, 5600); k.o(0, 420, 130, .3, .35, { ty: 'triangle' }); k.n(.06, .5, .25, 700, 300, { a: .05, q: 1.2 }); } },
    cast_light: { d: .95, n: 3, pk: .6, b: 'M', p: 5, gap: .05, f(k) { const z = k.sh(6, k.gain(.4, k.flt('highpass', 220))); k.n(0, .02, 1.3, 5000, 0, { q: .3, a: .0004 }); k.g(0, .22, 8, (t, u) => { k.n(t, .03, .9 * (1 - u * .6), k.r(2600, 6500), k.r(900, 2000), { q: .6, a: .0005 }); k.o(t, k.r(1500, 3600), k.r(90, 200), .05, .5 * (1 - u * .5), { ty: 'sawtooth', to: z }); }); k.n(.02, .6, .7, 900, 90, { ft: 'lowpass', col: 1, a: .01 }); k.o(0, 130, 40, .3, .7, { st: .1 }); k.crack(.15, .4, 8, .25, 4500); } },
    cast_void: { d: 1.05, n: 3, pk: .54, b: 'M', p: 5, gap: .05, f(k) { k.n(0, .13, .6, 300, 2200, { up: 1, q: 1.4 }); k.o(.13, 420, 40, .5, .8, { fm: [57, 120, 8], st: .3 }); k.voc(.13, 155.6, .6, .02, .08, .5, { form: OO, f1: 138, det: 22 }); k.voc(.13, 164.8, .5, .03, .08, .5, { form: OO, f1: 146.8, det: 22 }); k.n(.14, .5, .35, 1700, 160, { q: 2.5 }); } },
    cast_phys: { d: .65, n: 4, pk: .54, b: 'M', p: 5, gap: .05, f(k) { k.n(0, .09, .8, 900, 4200, { a: .04, q: 1.1 }); k.m(.03, k.r(1500, 1750), PLATE, .07, .35, { a: .01 }); k.thud(.075, 84, .8, .17); k.n(.075, .06, .9, 2600, 600, { q: .6 }); k.metal(.078, k.r(660, 800), .16, .3); } },
    cast_rite: { d: 1.5, n: 2, pk: .46, b: 'M', p: 5, gap: .08, f(k) { k.m(0, N(-12), BELL, .3, .9); k.voc(0, N(0), .5, .15, .2, .7, { form: AH, br: .1 }); k.voc(.05, N(7), .4, .18, .2, .6, { form: AH }); k.o(0, 73.4, 0, .6, .5, { ty: 'triangle', a: .02 }); k.n(.05, .7, .15, 1500, 5200, { a: .2, q: 1.5 }); } },
    summon: { d: 1.2, n: 2, pk: .5, b: 'M', p: 5, f(k) { k.creak(0, .45, 210, .8); k.crack(.05, .5, 16, .5, 1000); k.growl(.1, 62, 98, .3, .15, .1, .4); k.drip(.2, .6, 10, .25, 330); k.thud(.42, 60, .8, .25); k.m(.42, N(-12), BELL, .12, .6); } },
    minion: { d: .22, n: 4, pk: .22, b: 'S', p: 2, gap: .05, f(k) { k.n(0, .07, .6, 1400, 3400, { a: .015, q: 1.4 }); k.crack(.03, .05, 4, .5, 1500); k.o(0, 190, 120, .09, .4, { ty: 'triangle' }); } },
    // the enemy
    spawn: { d: .36, n: 6, pk: .15, b: 'S', p: 1, gap: .08, f(k) { k.o(.01, 95, 58, .1, .5); k.n(0, .1, .5, 480, 1100, { a: .02, q: .7, col: 1 }); k.drip(.03, .2, 5, .35, 480); } },
    step: { d: .3, n: 7, pk: .12, b: 'S', p: 1, gap: .1, f(k) { k.o(0, 105, 54, .09, .6); k.n(.005, .05, .5, 700, 260, { q: .6 }); k.n(.05, .1, .3, 600, 1500, { a: .03, q: 1.1 }); k.drip(.05, .12, 3, .3, 520); } },
    shot: { d: .3, n: 3, pk: .24, b: 'S', p: 3, gap: .06, f(k) { k.m(0, 220, WOOD, .4, .06); k.n(.01, .16, .6, 3200, 1100, { a: .012, q: 1.6 }); } },
    slam: { d: 1.8, n: 3, pk: .92, b: 'L', p: 9, gap: .1, dk: [.65, .3, .9], f(k) { const s = k.sh(4, k.gain(.8)); k.o(0, 200, 27, .95, 1, { st: .16, to: s }); k.o(0, 320, 70, .3, .5, { ty: 'triangle', st: .1, to: s }); k.n(0, .55, 1, 2200, 90, { ft: 'lowpass', to: s, st: .35 }); k.n(0, .02, 1, 3600, 0, { q: .4, a: .0004 }); k.crack(.02, .8, 26, .5, 1300); k.creak(.08, .5, 170, .8); k.metal(.004, 290, .1, .6); k.n(.1, .9, .4, 1500, 350, { a: .1, q: .5, col: 1 }); k.drip(.3, .9, 10, .16, 420); } },
    stagger: { d: 1.7, n: 2, pk: .82, b: 'L', p: 8, gap: .12, dk: [.5, .25, .7], f(k) { k.metal(0, 392, .34, 1); k.m(0, 587, PLATE, .2, .8, { sp: .03 }); k.thud(0, 58, 1, .4); k.n(0, .02, 1.2, 4500, 0, { q: .4, a: .0004 }); k.crack(.02, .5, 18, .5, 3200); k.g(.03, .3, 7, (t) => k.m(t, k.r(1400, 3200), GLASS, .1, .3)); k.growl(.06, 150, 48, .22, .03, .1, .7); k.n(.05, .7, .3, 2600, 200, { q: .8, a: .03 }); } },
    charge: { d: 1.7, n: 2, pk: .56, b: 'L', p: 8, gap: .3, dk: [.35, .7, .6], f(k) { k.growl(0, 46, 92, .5, .5, .25, .5, { dr: 4 }); k.n(0, 1.05, .5, 180, 2600, { up: 1, q: 1.1 }); k.o(0, 146.8, 233, 1, .12, { ty: 'sawtooth', a: .8, fm: [13, 9], to: k.flt('lowpass', 1100) }); for (let i = 0; i < 6; i++) k.thud(1.05 * (1 - Math.pow(.66, i)), 52, .25 + i * .07, .13); } },
    turn: { d: 2, n: 3, pk: .3, b: 'L', p: 4, gap: .3, ch: 2, f(k) { const l = k.pan(-.45), r = k.pan(.45); k.n(0, 1, .7, 260, 750, { a: .5, q: .5, col: 1, to: l }); k.n(.12, 1.1, .7, 700, 240, { a: .4, q: .5, col: 1, to: r }); k.n(.35, 1.1, .16, 2400, 900, { a: .3, q: .6, to: r }); k.o(0, 55, 41, 1.1, .6, { a: .3 }); k.m(.02, N(-24), BELL, .14, 1.3); k.drip(.3, 1.2, 10, .1, 460, l); for (const [t, p] of [[.16, l], [.42, r], [.68, l]]) { k.o(t, 98, 52, .14, .5, { to: p }); k.n(t, .07, .25, 600, 240, { to: p }); } } },
    wave: { d: 1.5, n: 2, pk: .34, b: 'L', p: 4, gap: .4, ch: 2, f(k) { k.n(0, .55, .8, 220, 1300, { a: .5, q: .5, col: 1, to: k.pan(-.4) }); k.n(.1, .7, .7, 900, 260, { a: .4, q: .5, col: 1, to: k.pan(.4) }); k.growl(.15, 74, 58, .12, .2, .1, .5); k.thud(.5, 55, .6, .3); } },
    rift: { d: 2.6, n: 1, pk: .7, b: 'L', p: 8, ch: 2, dk: [.45, .6, .9], f(k) { k.n(0, .42, .9, 250, 5200, { up: 1, q: 1.2 }); k.n(.42, .5, 1, 5200, 260, { q: .5 }); k.o(.42, 190, 30, 1, .9, { st: .4 }); for (const [f, p] of [[146.8, -.6], [155.6, .6], [220, -.3], [233, .3]]) k.voc(.42, f, .45, .1, .5, 1.3, { form: OO, det: 24, f1: f * .94, to: k.pan(p) }); k.crack(.42, .9, 20, .4, 3500); } },
    vault: { d: 2, n: 1, pk: .6, b: 'L', p: 7, ch: 2, dk: [.3, .5, .7], f(k) { k.creak(0, .6, 150, 1); k.metal(.02, 260, .16, .5); for (let i = 0; i < 7; i++) k.metal(.12 + i * .07, k.r(700, 1500), .06, .14, { to: k.pan(k.r(-.6, .6)) }); k.thud(.62, 52, 1, .45); k.metal(.62, 196, .26, .9); [0, 7, 12].forEach((s, i) => k.m(.72 + i * .1, N(s + 12), GLASS, .1, .7)); } },
    rival: { d: 2, n: 1, pk: .62, b: 'L', p: 7, ch: 2, dk: [.35, .5, .7], f(k) { for (const [t, f] of [[0, N(-12)], [.34, N(-5)], [.62, N(1 - 12)]]) { k.o(t, f, 0, .5, .35, { ty: 'sawtooth', a: .03, h: .12, to: k.flt('lowpass', 1300, 1) }); k.o(t, f * 1.005, 0, .5, .35, { ty: 'sawtooth', a: .03, h: .12, to: k.flt('lowpass', 1100, 1) }); k.thud(t, 58, .6, .22); } k.n(.6, .4, .3, 2500, 6500, { a: .08, q: 2 }); k.m(.62, 1560, PLATE, .08, .8); } },
    shrine: { d: 2.6, n: 1, pk: .5, b: 'L', p: 6, ch: 2, dk: [.25, .6, .8], f(k) { k.m(0, N(0), BELL, .28, 1.8); [0, 5, 7, 12].forEach((s, i) => { k.voc(.1 + i * .12, N(s - 12), .4, .35, .3, 1.1, { form: AH, to: k.pan((i - 1.5) * .4) }); k.m(.2 + i * .1, N(s + 12), GLASS, .12, .9, { to: k.pan((1.5 - i) * .4) }); }); } },
    boon: { d: 2, n: 1, pk: .46, b: 'L', p: 6, ch: 2, f(k) { k.n(0, .8, .3, 400, 2400, { a: .3, q: .7, col: 1 }); [0, 5, 7, 12, 15].forEach((s, i) => k.m(.05 + i * .07, N(s), STR, .2, 1, { to: k.pan((i - 2) * .3) })); k.voc(.1, N(-12), .5, .3, .2, 1, { form: AH }); k.voc(.15, N(-5), .4, .3, .2, 1, { form: AH }); } },
    enter: { d: 2.4, n: 1, pk: .56, b: 'L', p: 7, ch: 2, dk: [.3, .6, .8], f(k) { k.n(0, .75, .9, 180, 1900, { up: 1, q: .8, col: 1 }); k.n(.75, 1.2, .8, 1700, 200, { q: .5, col: 1, to: k.pan(-.4) }); k.n(.8, 1.2, .8, 1300, 180, { q: .5, col: 1, to: k.pan(.4) }); k.o(.75, 120, 32, 1, .9, { st: .35 }); k.m(.75, N(-12), BELL, .2, 1.4); k.drip(.8, 1, 16, .16, 520); k.voc(0, N(-12), .3, .7, .1, .9, { form: OO }); } },
    portal: { d: 3, n: 1, pk: .82, b: 'L', p: 9, ch: 2, dk: [.85, 1.3, 1.4], f(k) { k.o(0, 160, 24, 1.6, .9, { st: .9 }); k.n(0, .8, .8, 1600, 90, { ft: 'lowpass' }); k.voc(.05, N(-12), .6, .1, .3, 1.8, { form: OH, f1: N(-19), to: k.pan(-.3) }); k.voc(.05, N(-9), .5, .1, .3, 1.8, { form: OH, f1: N(-16), to: k.pan(.3) }); k.m(0, N(-24), BELL, .4, 2.4); k.g(.5, 1.6, 20, (t, u) => k.b(t, 260 + u * 500, .16 * (1 - u * .5), .08, k.pan(k.r(-.7, .7)))); } },
    // momentum and cascade
    mom: { d: 1.1, n: 1, pk: .5, b: 'M', p: 7, gap: .07, vr: 0, f(k) { k.m(0, N(0), STR, .4, .7); k.m(.004, N(12), GLASS, .28, .5); k.m(.05, N(19), GLASS, .12, .4); k.n(0, .22, .25, 1400, 5200, { a: .03, q: 1.6 }); k.o(0, 146.8, 73.4, .22, .5, { st: .08 }); k.n(0, .012, .5, 3500, 0, { q: .7 }); } },
    chain: { d: .3, n: 1, pk: .22, b: 'S', p: 4, gap: .05, vr: 0, f(k) { k.m(0, N(0), STR, .4, .16); k.m(0, N(12), GLASS, .3, .14); k.m(0, 293, WOOD, .3, .05); } },
    cascade: { d: 1.7, n: 1, pk: .72, b: 'L', p: 7, gap: .2, vr: 0, dk: [.35, .3, .7], f(k) { k.n(0, .24, .8, 300, 5200, { up: 1, q: 1 }); k.thud(.24, 55, 1, .5); k.n(.24, .5, .5, 2600, 200, { ft: 'lowpass' }); [0, 7, 12, 15].forEach((s, i) => { k.o(.24, N(s - 12), 0, .7, .16, { ty: 'sawtooth', a: .008, h: .1, to: k.flt('lowpass', 1500, 1) }); k.m(.24 + i * .035, N(s + 12), GLASS, .16, .7); }); k.crack(.26, .7, 16, .3, 3000); } },
    // loot
    got: { d: .16, n: 3, pk: .13, b: 'S', p: 2, gap: .05, f(k) { k.n(0, .05, .5, 1000, 500, { q: .8 }); k.m(.01, 1174, GLASS, .16, .1); } },
    drop0: { d: .2, n: 4, pk: .13, b: 'S', p: 1, gap: .05, f(k) { k.thud(0, k.r(105, 135), .6, .07); k.m(.002, k.r(420, 520), WOOD, .4, .05); k.m(.045, k.r(420, 520), WOOD, .2, .04); } },
    drop1: { d: .7, n: 3, pk: .26, b: 'S', p: 4, gap: .05, vr: 0, f(k) { k.thud(0, 115, .3, .06); k.m(.004, N(12), GLASS, .3, .35); k.m(.05, N(19), GLASS, .15, .3); k.n(0, .02, .3, 5000, 0, { q: 1 }); } },
    dropc: { d: .85, n: 3, pk: .3, b: 'S', p: 5, gap: .05, vr: 0, f(k) { k.metal(0, 1174.7, .14, .3); k.m(.05, 1760, PLATE, .1, .35); k.n(0, .35, .3, 1800, 5200, { a: .02, q: 1 }); k.crack(.02, .4, 10, .25, 5000); k.m(.01, N(0), STR, .15, .35); } },
    drop2: { d: 1.9, n: 2, pk: .52, b: 'M', p: 7, gap: .06, vr: 0, dk: [.12, .15, .4], f(k) { k.thud(0, 78, .7, .2); k.metal(0, 880, .12, .3); k.m(.01, N(12), BELL, .26, 1); k.m(.1, N(19), BELL, .26, 1.3); k.m(.1, N(31), GLASS, .1, .9); k.g(.12, .6, 9, (t) => k.m(t, N([24, 27, 31, 34, 36][k.R() * 5 | 0]), GLASS, .045, .3)); } },
    dropg: { d: 1.9, n: 2, pk: .5, b: 'M', p: 7, gap: .06, vr: 0, dk: [.12, .15, .4], f(k) { k.m(0, N(7), GLASS, .3, .8); [12, 17, 19, 24, 29, 31].forEach((s, i) => k.m(.05 + i * .045, N(s), GLASS, .17, .7)); k.voc(.05, N(0), .25, .15, .15, .8, { form: AH }); k.n(.02, .5, .18, 3000, 8000, { a: .1, q: 2 }); k.thud(0, 90, .4, .14); } },
    // The unique drop. The world holds its breath, then the only major chord in the whole game rings out.
    drop3: { d: 6, n: 1, pk: .94, b: 'L', p: 10, ch: 2, vr: 0, gap: .4, dk: [.97, 1.9, 2.2], f(k) {
      const T = .2, s = k.sh(3, k.gain(.8)); k.n(0, T, .7, 400, 7000, { up: 1, q: .9 }); k.voc(0, N(-12), .15, T * .9, .01, .05, { form: AH });
      k.o(T, 190, 36.7, 1.6, 1, { st: .14, to: s }); k.o(T, 293.7, 146.8, .6, .3, { ty: 'triangle', st: .05, to: s }); k.n(T, .25, .9, 5200, 220, { ft: 'lowpass', to: s }); k.n(T, .015, 1.4, 5200, 0, { q: .3, a: .0004 });
      k.m(T, N(0), GOLD, .5, 5); k.m(T, N(12), GOLD, .24, 4, { to: k.pan(.35) }); k.m(T + .015, N(7), GOLD, .2, 2.4, { to: k.pan(-.35) }); k.metal(T, 1174.7, .09, .9);
      [[-12, -.5, .7], [-5, .5, .5], [4, -.7, .7], [12, .7, .3], [16, 0, .26]].forEach(([q, p, v], i) => k.voc(T + .06 + i * .05, N(q), v, .35, 1.2, 2.2, { form: AH, det: 11, vib: 18, br: .05, to: k.pan(p) }));
      [12, 14, 16, 19, 21, 24, 26, 28, 31, 36].forEach((q, i) => { k.m(T + .26 + i * .058, N(q), STR, .13, .9, { to: k.pan(Math.sin(i * 1.7) * .7) }); k.m(T + .26 + i * .058, N(q), GLASS, .09, .8, { to: k.pan(-Math.sin(i * 1.7) * .7) }); });
      k.m(T + .9, N(24), GOLD, .17, 3.8); k.m(T + .9, N(31), GLASS, .15, 3, { to: k.pan(.4) }); k.m(T + 1.35, N(28), GLASS, .1, 1.8, { to: k.pan(-.4) });
      k.g(T + .5, 2.8, 22, (t, u) => k.m(t, N([24, 26, 28, 31, 33, 36, 38][k.R() * 7 | 0]), GLASS, .04 * (1 - u * .7), .35, { to: k.pan(k.r(-.9, .9)) })); k.n(T + .1, 2.2, .07, 3500, 9000, { a: .6, q: .8 });
      k.o(T + 1.05, 73.4, 0, .9, .4, { ty: 'triangle', a: .02 });
    } },
    // boss entrances and end
    boss: { d: 3.4, n: 1, pk: .88, b: 'L', p: 9, ch: 2, dk: [.8, 1.3, 1.4], f(k) { bossBase(k); k.growl(.3, 62, 48, .6, .3, .7, 1.2); } },
    boss_b_crab: { d: 4, n: 1, pk: .9, b: 'L', p: 9, ch: 2, dk: [.8, 1.5, 1.5], f(k) { bossBase(k); k.creak(.1, .8, 130, 1.6, { p: -.4 }); k.creak(.6, 1, 95, 1.6, { p: .4 }); for (const t of [.55, .72, 1.25]) { k.m(t, 170, WOOD, .8, .16); k.crack(t, .06, 8, .9, 1300); k.thud(t, 66, .5, .16); } for (const d of [-9, 0, 9]) k.o(.9, 73.4, 71, 1.4, .3, { ty: 'sawtooth', a: .15, h: .7, det: d, to: k.flt('lowpass', 620, 1.5) }); k.o(.9, 110, 107, 1.3, .2, { ty: 'sawtooth', a: .2, h: .7, to: k.flt('lowpass', 700, 1.5) }); k.drip(.5, 2.4, 24, .16, 380); } },
    boss_b_witch: { d: 4, n: 1, pk: .9, b: 'L', p: 9, ch: 2, dk: [.8, 1.5, 1.5], f(k) { bossBase(k); k.metal(.02, 150, .4, 1.2); k.n(.1, 1.9, .9, 220, 1500, { a: .4, h: .3, q: .5 }); k.n(.1, 2, .8, 130, 80, { ft: 'lowpass', col: 2, a: .3, h: .5 }); k.crack(.2, 2.6, 60, .5, 2600); for (const [f, p] of [[293.7, -.5], [311.1, .5], [440, .1]]) k.voc(.6, f, .4, .35, .4, 1.3, { form: AH, f1: f * .84, det: 16, vib: 40, to: k.pan(p) }); } },
    boss_b_saint: { d: 4.4, n: 1, pk: .86, b: 'L', p: 9, ch: 2, dk: [.85, 1.7, 1.6], f(k) { bossBase(k, .7); k.m(.02, N(-12), BELL, .5, 3); k.m(1, N(-11), BELL, .3, 2.4); [[-12, -.6], [-5, .6], [0, -.2], [3, .2], [8, 0]].forEach(([s, p], i) => k.voc(.25 + i * .12, N(s), .42, .6, .7, 1.7, { form: OO, vib: 22, br: .16, to: k.pan(p) })); k.g(.4, 2.4, 18, (t) => k.m(t, k.r(2200, 4600), GLASS, .035, .3, { to: k.pan(k.r(-.8, .8)) })); k.n(.2, 2.4, .2, 900, 300, { a: .8, q: 1.5 }); } },
    boss_b_moth: { d: 4.2, n: 1, pk: .86, b: 'L', p: 9, ch: 2, dk: [.8, 1.6, 1.5], f(k) { bossBase(k, .75); k.n(.05, 1.6, 1, 420, 300, { a: .4, h: .6, q: .7, am: [19, .5], to: k.pan(-.45) }); k.n(.15, 1.6, .9, 640, 420, { a: .4, h: .6, q: .7, am: [23, .5], to: k.pan(.45) }); for (const f of [110, 116.5, 123.5, 155.6]) k.o(.3, f, f * .93, 1.4, .14, { ty: 'sawtooth', a: .5, h: .7, fm: [21, 6], to: k.flt('bandpass', 700, 1.2) }); k.voc(.7, 233, .4, .4, .3, 1.3, { form: OO, f1: 185, det: 26 }); k.n(.4, 2.2, .1, 5200, 3000, { a: .9, q: 1.5, am: [31, .5] }); } },
    boss_b_brute: { d: 4.6, n: 1, pk: .92, b: 'L', p: 9, ch: 2, dk: [.9, 1.8, 1.7], f(k) { bossBase(k); k.m(.02, N(-24), BELL, .9, 3.6); k.m(.02, N(-12), BELL, .3, 2.6); k.metal(.02, 196, .16, 1); for (let i = 0; i < 12; i++) k.metal(.5 + i * .085, k.r(520, 1100), .06, .14, { to: k.pan(k.r(-.7, .7)) }); for (const t of [.75, 1.35]) { k.thud(t, 48, .9, .36); k.crack(t, .2, 8, .4, 1100); } k.growl(1.3, 66, 46, .45, .2, .4, 1.1); } },
    boss_b_worm: { d: 4, n: 1, pk: .9, b: 'L', p: 9, ch: 2, dk: [.8, 1.5, 1.5], f(k) { bossBase(k); k.growl(.12, 92, 40, .8, .25, .8, 1.5, { q1: 360, q2: 880, dr: 7 }); k.growl(.3, 137, 61, .35, .3, .7, 1.2, { q1: 620, q2: 1500, dr: 6 }); k.drip(.1, 2.8, 46, .3, 300); k.n(.2, 1.8, .4, 1900, 600, { a: .3, h: .4, q: .8, am: [27, .4] }); k.crack(.5, .9, 18, .4, 2200); } },
    boss_b_tide: { d: 5.6, n: 1, pk: .94, b: 'L', p: 10, ch: 2, dk: [.95, 2.4, 2], f(k) { k.n(0, .5, .8, 120, 900, { up: 1, col: 1, q: .5 }); k.o(.5, 110, 25, 2.6, 1, { st: 1 }); k.n(.5, 2.6, 1, 2600, 130, { ft: 'lowpass', col: 1 }); k.crack(.5, .8, 24, .5, 1200); k.m(.5, N(-24), BELL, .5, 3.4); [[-24, -.2], [-17, .2], [-12, -.6], [-11, .6], [-5, -.4], [1, .4], [8, 0]].forEach(([s, p], i) => k.voc(.6 + i * .09, N(s), .42, .8, 1, 2, { form: i % 2 ? OH : AH, det: 15, vib: 24, to: k.pan(p) })); for (const d of [-12, 0, 12]) k.o(.9, 36.7 * 2, 34.6 * 2, 2, .3, { ty: 'sawtooth', a: .5, h: 1, det: d, to: k.flt('lowpass', 520, 2) }); k.growl(1.2, 55, 37, .5, .6, .8, 1.8, { q1: 330, q2: 700 }); k.drip(1, 3.6, 40, .14, 420); } },
    bossdie: { d: 5, n: 1, pk: .94, b: 'L', p: 10, ch: 2, dk: [.92, 1.8, 2], f(k) { const s = k.sh(3.4, k.gain(.8)); k.o(0, 230, 26, 1.7, 1, { st: .3, to: s }); k.n(0, 1.1, 1, 4200, 90, { ft: 'lowpass', to: s }); k.n(0, .02, 1.2, 4200, 0, { q: .3, a: .0004 }); k.growl(.04, 170, 38, .5, .03, .4, 1.6, { q1: 520, q2: 1300, dr: 6 }); for (const [t, f] of [[.42, 60], [.86, 52], [1.5, 44]]) { k.thud(t, f, .8, .4); k.crack(t, .4, 14, .5, 1100); } k.creak(.3, 1, 140, 1); k.metal(.02, 220, .16, 1.2); k.m(1.5, N(-12), BELL, .3, 2.8); k.m(1.5, N(-5), BELL, .16, 2.4); k.n(1.4, 2.4, .7, 1500, 240, { a: .5, q: .4, col: 1, to: k.pan(-.5) }); k.n(1.6, 2.4, .7, 1200, 200, { a: .6, q: .4, col: 1, to: k.pan(.5) }); k.voc(1.6, N(-12), .3, .7, .6, 1.6, { form: AH }); k.voc(1.6, N(-5), .3, .7, .6, 1.6, { form: AH }); k.drip(1.6, 2.6, 24, .12, 500); } },
    // ambience one-shots
    a_creak: { d: 1.7, n: 4, pk: .3, b: 'A', p: 0, f(k) { k.creak(0, k.r(.6, 1.4), k.r(120, 260), 1); } },
    a_bell: { d: 7, n: 2, pk: .26, b: 'A', p: 0, f(k, i) { k.m(0, N(i ? -17 : -12), BELL, .4, 6, { a: .006 }); } },
    a_drip: { d: .5, n: 5, pk: .16, b: 'A', p: 0, f(k) { k.b(0, k.r(600, 1500), .8, .07); if (k.R() > .5) k.b(k.r(.1, .2), k.r(700, 1600), .4, .06); } },
    a_chain: { d: 1.4, n: 3, pk: .14, b: 'A', p: 0, f(k) { k.g(0, 1, 9, (t, u) => k.m(t, k.r(900, 2100), PLATE, .3 * Math.sin(u * 3.1) + .02, .1)); } },
    a_cry: { d: 2.6, n: 3, pk: .14, b: 'A', p: 0, f(k) { const f = k.r(520, 720); k.o(0, f, f * .72, .8, .4, { a: .3, h: .3, vib: [6, 40, .1] }); k.n(0, .9, .12, f * 2, f * 1.4, { a: .3, h: .2, q: 8 }); k.voc(.1, f / 2, .2, .5, .3, 1, { form: OO, f1: f * .36 }); } },
    a_whale: { d: 4, n: 3, pk: .26, b: 'A', p: 0, f(k) { const f = k.r(85, 130); k.o(0, f, f * k.r(1.4, 1.9), 1.4, .5, { a: .8, h: .8, ty: 'triangle', vib: [3, 30, .4] }); k.o(0, f * 2, f * 3.3, 1.2, .16, { a: .9, h: .7 }); } },
    a_chime: { d: 2.4, n: 4, pk: .12, b: 'A', p: 0, f(k) { k.g(0, .9, 5, (t) => k.m(t, N([24, 27, 31, 34, 36, 39][k.R() * 6 | 0]), GLASS, .3, 1.1)); } },
    a_thunder: { d: 4, n: 2, pk: .32, b: 'A', p: 0, f(k) { k.n(0, 2.6, .9, 320, 60, { ft: 'lowpass', a: .25, col: 1 }); k.g(.1, 1.6, 7, (t) => k.n(t, .5, k.r(.2, .6), 260, 80, { ft: 'lowpass', a: .05, col: 1 })); } },
    a_whisper: { d: 2, n: 4, pk: .1, b: 'A', p: 0, f(k) { k.g(0, 1.3, 7, (t) => k.n(t, k.r(.06, .2), k.r(.4, 1), k.r(1400, 4200), k.r(1200, 3600), { a: .03, q: 5 })); } },
    a_pop: { d: .5, n: 4, pk: .16, b: 'A', p: 0, f(k) { k.crack(0, .3, 6, 1, 1800); k.o(0, 180, 80, .08, .4); } },
  };
  function bossBase(k, v = 1) { const s = k.sh(3.5, k.gain(.75)); k.o(0, 170, 29, 1.4, v, { st: .3, to: s }); k.n(0, .7, v * .9, 1900, 90, { ft: 'lowpass', to: s }); k.n(0, .02, v, 3400, 0, { q: .4, a: .0005 }); k.crack(.02, .6, 14, .4 * v, 1100); for (const [q, p] of [[-24, -.4], [-17, .4], [-23, 0]]) k.o(.02, N(q), N(q) * .97, 1.5, .15 * v, { ty: 'sawtooth', a: .04, h: .5, to: k.flt('lowpass', 900, 1, k.pan(p)) }); }

  // ---------- instruments and loops. roots are semitones from D4 ----------
  const IN = {
    cel: { d: 4.6, loop: [1.4, 4.4], pk: .5, roots: [-24, -17, -12, -5, 0], f(k, f) { const b = k.flt('lowpass', Math.min(2600, 500 + f * 5), .8, k.flt('peaking', 260, 1, k.flt('peaking', 640, 1.4, k.out, 5), 4)); for (const [d, z] of [[0, .4], [-7, .12], [6, .13], [11, .07]]) k.o(0, f, 0, .1, z, { ty: 'sawtooth', a: .02, h: 4.6, det: d, vib: [k.r(4.4, 5.4), 7, .5], to: b }); k.n(0, .1, .1, f * 6, 0, { a: .03, h: 4.5, q: .7, to: b }); } },
    cho: { d: 4.8, loop: [1.5, 4.6], pk: .42, roots: [-12, -5, 0, 7], f(k, f) { k.voc(0, f, .8, .05, 4.8, .1, { form: OO, n: 6, det: 10, br: .05 }); k.voc(0, f, .4, .05, 4.8, .1, { form: AH, n: 4, det: 14 }); } },
    flu: { d: 3.6, loop: [1.3, 3.5], vib: 4.7, pk: .4, roots: [0, 7, 12, 19], f(k, f) { const V = [4.7, 16, .45]; k.o(0, f, 0, .1, .6, { a: .06, h: 3.5, vib: V }); k.o(0, f * 2, 0, .1, .12, { a: .08, h: 3.5, vib: V }); k.o(0, f * 3, 0, .1, .05, { a: .1, h: 3.5, vib: V }); k.n(0, .1, .1, f * 1.5, 0, { a: .04, h: 3.5, q: 2.5 }); k.n(0, .06, .3, f * 2.2, 0, { q: 2 }); } },
    hor: { d: 4, loop: [1.5, 3.8], pk: .5, roots: [-24, -12, -5, 0], f(k, f) { const b = k.flt('lowpass', f * 2, 1.2, k.sh(2.2, k.gain(.8))); b.frequency.setValueAtTime(f * 1.5, 0); b.frequency.linearRampToValueAtTime(f * 7, .28); b.frequency.linearRampToValueAtTime(f * 5, 1.2); for (const [d, z] of [[0, .5], [-7, .19], [8, .19]]) k.o(0, f, 0, .1, z, { ty: 'sawtooth', a: .04, h: 3.9, det: d, to: b }); } },
    dul: { d: 2.8, pk: .5, roots: [-12, 0, 7, 12, 19], f(k, f) { k.m(0, f, STR, .4, 2.2); k.m(.002, f * 1.0035, STR, .28, 1.7); k.m(0, f * 3.9, WOOD, .06, .03); k.n(0, .012, .25, 3400, 0, { q: 1 }); } },
    bel: { d: 7, pk: .4, roots: [-12, 0], f(k, f) { k.m(0, f, BELL, .4, 6.5, { a: .003 }); } },
    spi: { d: .5, pk: .5, roots: [-24, -17, -12, -5], f(k, f) { const b = k.flt('lowpass', 700 + f * 5, .8, k.flt('peaking', 420, 1, k.out, 5)); for (const d of [-7, 0, 6]) k.o(0, f, 0, .2, .4, { ty: 'sawtooth', a: .01, h: .05, det: d, to: b }); k.n(0, .05, .5, 1900, 700, { q: .8 }); } },
    tai: { d: 1.4, pk: .8, roots: [0, 0], f(k) { k.o(0, k.r(125, 140), 57, .75, 1, { st: .1 }); k.o(0, 460, 250, .3, .55, { ty: 'triangle', st: .06 }); k.o(0, 610, 410, .16, .25, { st: .05 }); k.n(0, .12, .8, 1300, 300, { ft: 'lowpass' }); k.n(0, .008, .5, 2600, 0, { q: .7 }); } },
    frm: { d: .5, pk: .5, roots: [0, 0, 0], f(k) { k.o(0, k.r(250, 280), k.r(160, 180), .2, .6, { st: .05 }); k.o(0, 430, 330, .1, .2); k.n(0, .06, .5, 1600, 500, { q: .6 }); } },
    tik: { d: .16, pk: .3, roots: [0, 0, 0], f(k) { k.m(0, k.r(900, 1250), WOOD, .5, .05); k.n(0, .02, .5, 4200, 0, { q: 1.2 }); } },
    shk: { d: .3, pk: .3, roots: [0, 0], f(k) { k.g(0, .06, 6, (t) => k.m(t, k.r(2200, 4200), PLATE, .12, .05)); k.n(0, .07, .3, 6200, 0, { q: 1, a: .012 }); } },
    anv: { d: 1.4, pk: .5, roots: [0], f(k) { k.metal(0, 587.3, .3, .8); k.m(0, 880, PLATE, .2, .5); k.thud(0, 120, .3, .1); } },
    wind: { d: 7.5, loop: [1.2, 7.4], ch: 2, pk: .5, f(k) { for (const p of [-.7, .7]) for (const [f, q, v] of [[260, 1.2, .8], [520, 3, .4], [900, 6, .16]]) { const g = k.gain(0, k.pan(p)); for (let t = 0; t <= 7.5; t += 1.25) g.gain.linearRampToValueAtTime(k.r(.3, 1), t + .01); k.n(0, .1, v, f * k.r(.9, 1.1), 0, { h: 7.5, q, col: 1, to: g }); } } },
    surf: { d: 9, loop: [1.4, 8.8], ch: 2, pk: .5, f(k) { for (const [p, o] of [[-.6, 0], [.6, 3.3]]) { const g = k.gain(.2, k.pan(p)); for (let i = 0; i < 4; i++) { const t = o + i * 3.7 - 3.6; if (t + 1.4 > 0) { g.gain.linearRampToValueAtTime(k.r(.75, 1), Math.max(.05, t + 1.4)); g.gain.linearRampToValueAtTime(.18, t + 3.5); } } k.n(0, .1, .8, 420, 0, { h: 9, q: .4, col: 1, to: g }); k.n(0, .1, .14, 2600, 0, { h: 9, q: .5, to: g }); } } },
    lap: { d: 7, loop: [1, 6.8], ch: 2, pk: .4, f(k) { k.g(0, 6.9, 64, (t) => k.b(t, k.r(240, 780), k.r(.1, .5), k.r(.05, .13), k.pan(k.r(-.8, .8)))); k.n(0, .1, .16, 380, 0, { h: 7, q: .6, col: 1, am: [.43, .4] }); } },
    fire: { d: 6, loop: [1, 5.8], ch: 2, pk: .4, f(k) { k.n(0, .1, .5, 220, 0, { h: 6, ft: 'lowpass', col: 2, am: [.5, .3] }); k.g(0, 5.9, 90, (t) => k.n(t, k.r(.003, .02), k.r(.05, .5), k.r(900, 4200), 0, { q: 2, a: .0005, to: k.pan(k.r(-.8, .8)) })); k.n(0, .1, .08, 1200, 0, { h: 6, q: .5 }); } },
  };

  // ---------- baking ----------
  const bank = {}, queued = new Set(); let queue = [], baking = false, bakeMs = 0, bytes = 0;
  const jobsFor = n => { const x = FX[n], y = IN[n]; if (!x && !y) return []; return Array.from({ length: x ? x.n || 1 : y.roots ? y.roots.length : 1 }, (_, i) => ({ n, i })); };
  const key = (n, i) => n + ':' + i;
  function want(names, front) { const add = []; for (const n of names) for (const j of jobsFor(n)) { const k = key(j.n, j.i); if (queued.has(k)) { if (front) { const q = queue.findIndex(x => key(x.n, x.i) === k); if (q >= 0) add.push(queue.splice(q, 1)[0]); } continue; } queued.add(k); add.push(j); } queue = front ? add.concat(queue) : queue.concat(add); pump(); }
  // the next sound waits for a quiet moment between frames, so baking never costs the picture
  const rest = () => new Promise(r => window.requestIdleCallback && !document.hidden ? requestIdleCallback(() => r(), { timeout: 120 }) : setTimeout(r, 6));
  async function pump() {
    if (baking || !OAC) return; baking = true;
    while (queue.length) { const j = queue.shift(), t0 = performance.now(); try { const b = await Promise.race([bake(j.n, j.i), new Promise((q, no) => setTimeout(no, 15000, 'slow bake ' + j.n))]); (bank[j.n] || (bank[j.n] = []))[j.i] = b; bytes += b.length * b.numberOfChannels * 4; } catch (e) { AU.err = String(e); } bakeMs += performance.now() - t0; await rest(); }
    baking = false;
  }
  const loopLen = (n, i) => { const x = IN[n], T = x.loop[1] - x.loop[0]; if (!x.vib) return T; const f = N(x.roots[i]), w = Math.floor(T * x.vib) / x.vib; return Math.round(w * f) / f; };
  async function bake(n, i) {
    const x = FX[n] || IN[n], ch = x.ch || 1; const c = new OAC(ch, Math.ceil((x.d + .05) * RATE), RATE); let s = 7; for (const q of n) s = s * 31 + q.charCodeAt(0) | 0; const dc = c.createBiquadFilter(); dc.type = 'highpass'; dc.frequency.value = 24; dc.connect(c.destination); const k = kit(c, dc, Math.abs(s % 9973) + i * 101);
    x.f(k, FX[n] ? i : x.roots ? N(x.roots[i]) : 0); const b = await new Promise((res, rej) => { c.oncomplete = e => res(e.renderedBuffer); const p = c.startRendering(); if (p && p.then) p.then(res, rej); });
    const D = []; for (let q = 0; q < ch; q++) D.push(b.getChannelData(q)); let pk = 0, end = 0; for (const a of D) for (let q = 0; q < a.length; q++) { const v = a[q] < 0 ? -a[q] : a[q]; if (v > pk) pk = v; } let g = pk > 0 ? x.pk / pk : 0; const th = pk * .0016; for (const a of D) for (let q = a.length - 1; q > end; q--) if (a[q] > th || a[q] < -th) { end = q; break; }
    let L = b.length; if (x.loop) { const ls = x.loop[0] * RATE | 0, le = ls + loopLen(n, i) * RATE | 0, X = Math.min(ls, RATE * .9 | 0); pk = 0; for (const a of D) { for (let q = 0; q < X; q++) { const u = q / X, w = x.vib ? 1 - u : Math.cos(u * Math.PI / 2), w2 = x.vib ? u : Math.sin(u * Math.PI / 2); a[le - X + q] = a[le - X + q] * w + a[ls - X + q] * w2; } for (let q = 0; q < le; q++) { const v = Math.abs(a[q]); if (v > pk) pk = v; } } g = pk > 0 ? x.pk / pk : 0; L = Math.min(L, le + 64); } else L = Math.min(b.length, end + 160);
    const o = c.createBuffer(ch, L, RATE); D.forEach((a, q) => { const w = o.getChannelData(q); for (let z = 0; z < L; z++) w[z] = a[z] * g; if (!x.loop) for (let z = 0; z < 160; z++) w[L - 1 - z] *= z / 160; }); return o;
  }

  // ---------- mixer ----------
  let G = null, IRC = null;
  function impulse(c) { const L = (LOW ? 1.6 : 2.7) * c.sampleRate | 0, b = c.createBuffer(2, L, c.sampleRate); for (let ch = 0; ch < 2; ch++) { const a = b.getChannelData(ch), r = rng(ch + 5); let lp = 0, lp2 = 0; for (let i = 0; i < L; i++) { const t = i / c.sampleRate, w = (r() * 2 - 1) * (t < .018 ? 0 : 1), k = .62 * Math.exp(-t * 1.7) + .05; lp += (w - lp) * k; lp2 += (lp - lp2) * .02; a[i] = (lp - lp2 * .8) * Math.exp(-t * 2.5) * Math.min(1, (t - .018) * 30 + .2); } for (let e = 0; e < 9; e++) { const q = (.019 + e * .0085 + r() * .006) * c.sampleRate | 0; a[q] += (r() > .5 ? 1 : -1) * (.55 - e * .045); } } return b; }
  function graph(c) {
    const g = (v, ...to) => { const n = c.createGain(); n.gain.value = v; for (const t of to) n.connect(t); return n; }, comp = (th, kn, ra, at, re) => { const n = c.createDynamicsCompressor(); n.threshold.value = th; n.knee.value = kn; n.ratio.value = ra; n.attack.value = at; n.release.value = re; return n; };
    const clip = c.createWaveShaper(), cv = new Float32Array(2049); for (let i = 0; i < 2049; i++) { const x = (i / 1024 - 1), a = Math.abs(x), y = a < .7 ? a : .7 + .26 * Math.tanh((a - .7) / .26); cv[i] = Math.sign(x) * y; } clip.curve = cv; clip.connect(c.destination);
    const lim = comp(-3, 0, 20, .001, .09); lim.connect(g(.86, clip)); const glue = comp(-15, 12, 2.4, .012, .24); glue.connect(g(.8, lim)); const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 28; hp.connect(glue);
    const conv = c.createConvolver(); conv.buffer = IRC && IRC.sampleRate === c.sampleRate ? IRC : (IRC = impulse(c)); conv.connect(g(.9, hp));
    const fx = g(SND ? 1 : 0, hp), fxv = g(SND ? 1 : 0, conv), m = { c, hp, fx, fxv }; m.S = g(1); m.Sd = g(1, fx); m.S.connect(m.Sd); m.Sd.connect(g(.05, fxv)); m.M = g(1); m.Mm = g(1, fx, g(.15, fxv)); m.M.connect(m.Mm); m.L = g(1, fx, g(.26, fxv));
    m.A = g(1); m.Ad = g(1, fx, g(.5, fxv)); m.A.connect(g(.6, m.Ad)); m.mus = g(MUS ? 1 : 0); m.Md = g(1, hp, g(.42, conv)); m.mus.connect(g(1.5, m.Md)); m.snd = SND; m.mu = MUS; return m;
  }
  const live = () => AC && G && (AU.force || AC.state === 'running');
  function duck(dk) { const t = AC.currentTime, [d, h, r] = dk, go = (p, v) => { if (p._u > t && p._v < v) return; p._u = t + h; p._v = v; p.cancelScheduledValues(t); p.setTargetAtTime(v, t, .018); p.setTargetAtTime(1, t + h, r / 3); }; go(G.Md.gain, 1 - d); go(G.Ad.gain, 1 - d * .85); go(G.Sd.gain, 1 - d * .75); if (d > .78) go(G.Mm.gain, 1 - d * .6); }

  // ---------- effects playback ----------
  const last = {}, turnN = {}, CAP = LOW ? 16 : 26; let voices = [], dens = 0, densT = 0, castTy = null, castT = -9, momN = 0, momT = -9, chN = 0, chT = -9, drN = 0, drT = -9, heat = 0;
  const PENT = [0, 3, 5, 7, 10, 12, 15, 17, 19, 22, 24], rate = s => Math.pow(2, s / 12);
  function play(n, o = {}) {
    const x = FX[n], b = bank[n]; if (!x) return; if (!b || !b.some(Boolean)) { want([n], 1); return; } const t = AC.currentTime, gap = x.gap ?? .03, tw = t + (o.w || 0); if (tw - (last[n] ?? -9) < gap) return; last[n] = tw;
    dens *= Math.exp((densT - t) * 5); densT = t; let v = (o.v ?? 1) * (.88 + Math.random() * .12); if (x.p < 6 && x.b !== 'A') { dens += x.b === 'S' ? .7 : 1.6; v /= 1 + Math.max(0, dens - 2.4) * .11; }
    voices = voices.filter(q => q.e > t); if (voices.length >= CAP) { let w = null; for (const q of voices) if (!w || q.p < w.p || q.p === w.p && q.e < w.e) w = q; if (w.p > x.p) return; try { w.g.gain.setTargetAtTime(0, t, .006); w.s.stop(t + .04); } catch (e) { } voices.splice(voices.indexOf(w), 1); }
    let i = (turnN[n] = ((turnN[n] ?? Math.random() * 9 | 0) + 1 + (b.length > 3 ? Math.random() * 2 | 0 : 0)) % b.length); if (!b[i]) i = b.findIndex(Boolean); const s = AC.createBufferSource(), g = AC.createGain(), r = (o.rate || 1) * (x.vr === 0 ? 1 : 1 + (Math.random() - .5) * (x.vr || .09)); s.buffer = b[i]; s.playbackRate.value = r; g.gain.value = v; if (o.f) { const q = AC.createBiquadFilter(); q.type = o.f[0]; q.frequency.value = o.f[1]; q.Q.value = o.f[2]; if (o.f[0] === 'peaking') q.gain.value = 9; s.connect(q); q.connect(g); } else s.connect(g);
    const p = o.x == null ? o.pan : (o.x - .5) * 1.1; if (p && AC.createStereoPanner && b[i].numberOfChannels === 1) { const q = AC.createStereoPanner(); q.pan.value = cl(p, -.8, .8); g.connect(q); q.connect(G[x.b]); } else g.connect(G[x.b]);
    const w = tw; s.start(w); voices.push({ s, g, p: x.p, e: w + b[i].duration / r }); if (x.dk) duck(x.dk); AU.plays++;
  }
  function fire(n, o) {
    const t = AC.currentTime; o = o || {};
    if (n.startsWith('cast_')) { castTy = n.slice(5); castT = t; if (o.shape === 'summon') return play('summon', o); play(n, o); if (o.big) play('boom', { v: .5, rate: .8 }); return; }
    const ty = o.ty && FX['hit_' + o.ty] ? o.ty : !o.ty && t - castT < 1.4 && FX['hit_' + castTy] ? castTy : null;
    switch (n) {
      case 'hit': heat += .008; return play(ty ? 'hit_' + ty : 'hit', o);
      case 'crit': heat += .02; play('crit', o); if (ty) play('hit_' + ty, { ...o, v: .8 }); return;
      case 'boom': heat += .03; play('boom', o); if (ty) play('hit_' + ty, { ...o, rate: .62, v: .9 }); return;
      case 'die': { heat += .02; play(o.r >= 2 ? 'die_big' : 'die', o); chN = t - chT < 1.1 ? chN + 1 : 0; chT = t; if (chN >= 2) { const q = Math.min(chN - 2, 14); play('chain', { x: o.x, v: .5 + q * .035, rate: rate(PENT[q % 5] + 12 * (q / 5 | 0) - 5) }); } return; }
      case 'mom': { momN = t - momT < 7 ? momN + 1 : 0; momT = t; if (o.n != null) momN = o.n; const q = PENT[Math.min(momN, 10)]; heat += .08; play('mom', { rate: rate(q), v: Math.min(1.25, .85 + momN * .05) }); if (momN > 2) play('drop1', { rate: rate(q + 7 > 19 ? q - 5 : q + 7), v: .7, w: .07 }); return; }
      case 'cascade': { const q = cl((o.n || 4) - 4, 0, 8); heat += .25; return play('cascade', { v: .75 + q * .05, rate: rate(PENT[q] / 2) }); }
      case 'drop1': case 'dropc': { drN = t - drT < 1.2 ? drN + 1 : 0; drT = t; return play(n, { ...o, rate: rate(PENT[drN % 6]) }); }
      case 'boss': { heat = 1; const id = BOSSV[o.id] || o.id; const q = BOSST[o.id]; if (q) { for (const [n, v, r, w] of q.w) play(n, { v: v * (o.v ?? 1), rate: r, w }); o = { ...o, rate: q.r * (o.rate || 1), f: q.f }; } return play(id && FX['boss_' + id] && bank['boss_' + id] ? 'boss_' + id : 'boss', o); }
      case 'ouch': heat += .08; return play(o.big ? 'ouch_big' : o.ward ? 'ward' : 'ouch', o);
      case 'slam': heat += .2; return play('slam', o);
      case 'turn': momN = -1; momT = t; chN = 0; return play('turn', o);
      case 'dot': return play(o.ty ? 'dot' : 'dot_say', o); // damage over time always names its type; the guide does not
      case 'drop3': return play(n, { ...o, v: 1.5 });
      default: play(n, o);
    }
  }

  // ---------- score ----------
  // D is home in every place, so every tuned effect above sits in key. No F sharp is ever played here: it belongs to the unique drop.
  const CH = { i: [0, 3, 7], VI: [-4, 0, 3], iv: [-7, -4, 0], v: [-5, -2, 2], III: [3, 7, 10], VII: [-2, 2, 5], bII: [1, 5, 8], dim: [0, 3, 6], IV: [-7, -3, 0], sus: [-5, 0, 2] };
  const P = s => s.split(' ').map(x => CH[x]);
  const SETS = {
    town: { bpm: 50, pr: [P('i i VI VI iv iv i i'), P('i III iv sus VI VII i i'), P('iv i VI v bII bII sus i')], lead: ['flu', 'dul'] },
    b0: { bpm: 74, pr: [P('i i VI iv i i VII v'), P('i III iv iv VI v i i')], lead: ['flu', 'cel'], os: [0, 0, 7, 0, 0, 12, 0, 0, 7, 0, 3, 7] },
    b1: { bpm: 82, pr: [P('i bII i bII i i VII bII'), P('i i iv bII i VII bII i')], lead: ['hor', 'cel'], os: [0, 0, 0, 7, 0, 0, 1, 0, 0, 7, 0, 1] },
    b2: { bpm: 68, pr: [P('i v VI iv i v iv sus'), P('VI VI iv i VI VII sus i')], lead: ['cho', 'bel'], os: [0, 7, 12, 7, 0, 7, 12, 7, 3, 7, 12, 7] },
    b3: { bpm: 72, pr: [P('i dim i bII i dim iv bII'), P('i i dim dim bII bII i i')], lead: ['cel', 'flu'], os: [0, 0, 6, 0, 0, 3, 0, 0, 6, 0, 1, 3] },
    b4: { bpm: 80, pr: [P('i IV i IV VII VII i i'), P('i VII IV i III VII IV i')], lead: ['hor', 'dul'], os: [0, 0, 7, 10, 0, 0, 7, 0, 12, 0, 10, 7] },
    b5: { bpm: 76, pr: [P('i III VI v i III iv iv'), P('VI III VII i VI III sus i')], lead: ['dul', 'flu'], os: [0, 7, 3, 7, 12, 7, 3, 7, 0, 7, 3, 10] },
    boss: { bpm: 98, pr: [P('i i bII i i i VII bII'), P('i VI bII i iv bII dim i'), P('i i i i bII bII sus i')], lead: ['hor', 'cho'], os: [0, 0, 7, 0, 0, 1, 0, 0, 7, 0, 3, 1] }
  };
  // the Gravetide theme: [step in a two bar phrase, semitones above D4, length in steps]
  const TH = [[[0, 0, 6], [6, 7, 3], [9, 8, 3], [12, 7, 6], [18, 3, 3], [21, 2, 3]], [[0, 5, 6], [6, 3, 3], [9, 2, 3], [12, 0, 11]], [[0, 7, 6], [6, 10, 3], [9, 12, 3], [12, 8, 6], [18, 7, 6]], [[0, 5, 3], [3, 3, 3], [6, 2, 6], [12, 0, 12]]];
  let st = null, IT = -1, IN2 = .2, stingEnd = 0, pendingState = null, mv = [], ambB = null, ambN = 0;
  const near = (ins, s) => { const r = IN[ins].roots; let b = 0; for (let i = 1; i < r.length; i++) if (Math.abs(r[i] - s) < Math.abs(r[b] - s)) b = i; return b; };
  function note(ins, s, t, dur, v, o = {}) {
    const bk = bank[ins]; if (!bk || v < .008 || !st) return; const x = IN[ins], drum = x.roots.every(r => r === x.roots[0]), i = drum ? Math.random() * x.roots.length | 0 : near(ins, s), b = bk[i]; if (!b) return; mv = mv.filter(q => q.e > t - .2); if (mv.length > (LOW ? 22 : 34)) return;
    const q = AC.createBufferSource(), g = AC.createGain(), r = drum ? rate(s || 0) * (.98 + Math.random() * .04) : rate(s - x.roots[i]) * (1 + (Math.random() - .5) * .003), a = o.a ?? .004, rel = o.r ?? .12; q.buffer = b; q.playbackRate.value = r;
    if (x.loop) { q.loop = true; q.loopStart = x.loop[0]; q.loopEnd = x.loop[0] + loopLen(ins, i); } const len = x.loop ? dur : Math.min(dur, b.duration / r), G2 = g.gain; G2.setValueAtTime(a > .01 ? 0 : v, t); if (a > .01) G2.linearRampToValueAtTime(v, t + a); if (x.loop || o.cut) { G2.setValueAtTime(v, t + Math.max(a, len)); G2.linearRampToValueAtTime(0, t + Math.max(a, len) + rel); }
    q.connect(g); if (o.p && AC.createStereoPanner) { const p = AC.createStereoPanner(); p.pan.value = o.p; g.connect(p); p.connect(st.g); } else g.connect(st.g); q.start(t); const e = t + (x.loop || o.cut ? Math.max(a, len) + rel : b.duration / r) + .02; q.stop(e); mv.push({ q, e });
  }
  const pc = s => (s % 12 + 12) % 12, fit = (s, c) => { if (c.some(x => pc(x) === pc(s))) return s; for (const d of [-1, 1]) if (c.some(x => pc(x) === pc(s + d))) return s + d; return s; };
  const gate = (I, a, b) => cl((I - a) / (b - a), 0, 1), H = v => v * (.86 + Math.random() * .2);
  function step(t) {
    const S = st, C = S.cfg, n = S.n, k = n % 12, bar = n / 12 | 0, ph = bar / 8 | 0, b8 = bar % 8, pr = C.pr[ph % C.pr.length], c = pr[b8], nx = c !== pr[(b8 + 7) % 8] || b8 === 0, d = S.dt, I = IN2, B = S.name === 'boss', run = () => { let q = 1; while (b8 + q < 8 && pr[b8 + q] === c && q < 2) q++; return q; }, town = S.name === 'town';
    if (town) {
      if (k === 0 && nx) { const L = run() * 12 * d; note('cel', c[0] - 24 < -29 ? c[0] - 12 : c[0] - 24, t, L, .34, { a: .9, r: 1.6, p: -.2 }); note('cel', c[2] - 12, t + .1, L, .15, { a: 1.3, r: 1.8, p: .3 }); if (ph % 2) for (const [q, p] of [[c[0], -.5], [c[1], .5]]) note('cho', q, t, L, .15, { a: 1.8, r: 2, p }); }
      if (k === 0 && b8 === 0) { note('bel', 0, t, 9, .16, { p: .4 }); note('tai', -3, t, 2, .3); } if (k === 0 && b8 === 4) note('tai', -3, t, 2, .2);
      const rest = ph % 3 === 2, two = b8 >> 1, ph24 = n % 24, th = TH[two];
      if (!rest) for (const [q, s, l] of th) if (q === ph24) { const ins = two < 2 ? C.lead[ph % 2] : C.lead[1]; note(ins, (l >= 5 ? fit(s, c) : s) + (ins === 'flu' ? 12 : 0), t + (Math.random() - .3) * .03, l * d * .94, H(ins === 'flu' ? .15 : .27), { a: ins === 'flu' ? .08 : 0, r: .3, p: ins === 'flu' ? .15 : -.25 }); }
      if ([0, 3, 7, 9].includes(k) && (rest || Math.random() < .3)) { const q = [c[0], c[2], c[1] + 12, c[0] + 12][[0, 3, 7, 9].indexOf(k)]; note('dul', q, t, 3, H(rest ? .2 : .09), { p: .35 }); }
      return;
    }
    // combat: every layer fades in with intensity
    const lo = c[0] - 24 < -29 ? c[0] - 12 : c[0] - 24;
    if (k === 0) { note('cel', lo, t, 12 * d, .4 + .1 * gate(I, .05, .7), { a: B ? .08 : .3, r: .4, p: -.15 }); if (gate(I, .3, .8)) { note('cel', c[1] - 12, t, 12 * d, .15 * gate(I, .3, .8), { a: .3, r: .4, p: .3 }); note('cel', c[2] - 12, t, 12 * d, .13 * gate(I, .4, .9), { a: .3, r: .4, p: -.35 }); } const cg = B ? .5 + I * .5 : C.lead.includes('cho') ? .4 + .6 * I : Math.max(.3, gate(I, .4, 1)); if (cg > .02) for (const [q, p] of [[c[0], -.5], [c[2] - 12, .5]]) note('cho', q, t, 12 * d, (.2 * cg), { a: .4, r: .5, p }); }
    // low string figure
    const og = gate(I, .18, .75); if (og > .02) { const acc = k % 3 === 0, s = C.os[k], sh = c[0] > 3 ? c[0] - 12 : c[0]; if (acc || I > .34 || k % 3 === 2) note('spi', (s === 0 || s === 12 || s === 7 ? s : fit(s + sh, c) - sh) + sh - 24 + (s < 12 && lo < -26 ? 12 : 0), t, .4, H((acc ? .4 : .24) * og), { p: k % 2 ? .28 : -.28 }); }
    // drums
    const f = b8 === 7 && k >= 6, dr = gate(I, .1, .6), D = (ins, on, v, s = 0, p = 0) => { if (on && v > .01) note(ins, s, t, 2, H(v), { p }); };
    D('tai', k === 0, .2 + .4 * dr); D('tai', k === 6 && I > .3, .3 * dr); D('tai', (k === 9 || k === 11) && I > .5 && bar % 2, .34 * gate(I, .45, .8), 2, -.2); D('tai', f && I > .55 && k % 2 === 0, .5 * gate(I, .5, .9), (k - 6) / 2, .2);
    const fg = gate(I, .28, .8); D('frm', k === 3 || k === 9, .3 * fg, 0, .3); D('frm', (k === 5 || k === 8 || k === 10) && I > .55, .18 * fg, 2, -.3); D('frm', f && I > .4, .26 * fg, (k - 6) * .6, .1); D('tik', k % 3 !== 0 && I > .4, .14 * gate(I, .35, .8), 0, k % 2 ? .5 : -.5); D('shk', k % 3 === 0 && I > .6, .2 * gate(I, .55, 1), 0, .45);
    // tune: sparse and lonely when quiet, horns when the field is burning
    const two = b8 >> 1, th = TH[two], hot = I > .62; if (hot ? ph % 2 === 0 || B : (ph + two) % 2 === 0) for (const [q, s, l] of th) if (q === n % 24) { const ins = hot ? 'hor' : C.lead[ph % 2]; const z = { hor: -12, cel: -12, flu: 12, cho: 0, bel: 0, dul: 0 }[ins]; note(ins, (l >= 5 ? fit(s, c) : s) + z, t, l * d * .92, H({ hor: .13 + .14 * gate(I, .55, 1), cel: .22, flu: .13, cho: .2, bel: .15, dul: .24 }[ins]), { a: ins === 'dul' || ins === 'bel' ? 0 : .06, r: .22, p: .1 }); }
    if (!hot && I < .4 && [0, 4, 7].includes(k) && Math.random() < .35) note('dul', c[k === 0 ? 0 : k === 4 ? 2 : 1] + 12, t, 3, H(.09), { p: .4 });
    if (B) {
      const v = S.o.v || 0, mask = [[0, 5, 8], [0, 3, 6, 9], [2, 6, 10], [0, 4, 7, 10], [0, 6]][v % 5]; D('anv', mask.includes(k) && bar % 2 === (v & 1), .13 + .12 * I, 0, .25); D('tai', mask.includes(k) && k, .34 * dr, -2);
      if (k === 0 && b8 % 4 === 0) { note('hor', lo, t, 7 * d, .26, { a: .02, r: .5 }); note('hor', c[2] - 24, t, 7 * d, .16, { a: .03, r: .5, p: .3 }); note('bel', b8 ? 1 - 12 : -12, t, 9, .14, { p: -.3 }); }
      if (I > .8) note('spi', c[(k + bar) % 3], t, .4, H(.13 * gate(I, .78, 1)), { p: k % 2 ? -.5 : .5 });
    }
  }
  function sting(win, t) {
    if (win) { for (const [b, c, l] of [[0, CH.VI, .62], [.62, CH.VII, .62], [1.24, [0, 7, 12], 2.4]]) { const last = b > 1; for (const s of c) { note('hor', s - 12, t + b, l * .9, .15, { a: .02, r: last ? 1.4 : .1, p: s / 20 }); note('cho', s, t + b, l * .95, .18, { a: .08, r: last ? 1.8 : .15, p: -s / 20 }); } note('cel', c[0] - 24, t + b, l, .4, { a: .03, r: last ? 1.5 : .12 }); note('tai', 0, t + b, 2, .7); note('tai', 2, t + b + .41, 2, last ? 0 : .4); } [[0, 0], [.31, 3], [.62, 5], [.93, 7], [1.24, 12]].forEach(([b, s]) => { note('dul', s, t + b, 3, .34); note('dul', s + 12, t + b + .01, 3, .2, { p: .4 }); }); note('bel', 0, t + 1.24, 9, .4); note('anv', 0, t + 1.24, 2, .16); return 4.6; }
    [[0, 0], [.7, -2], [1.4, -4], [2.2, -5], [3.2, -12]].forEach(([b, s], i) => { const l = i === 4 ? 2.2 : .75 + i * .08; note('cel', s, t + b, l, .3, { a: .12, r: i === 4 ? 2 : .4, p: -.2 }); note('cel', s - 12, t + b, l, .34, { a: .12, r: i === 4 ? 2 : .4, p: .2 }); note('cho', s, t + b, l, .16, { a: .3, r: i === 4 ? 2 : .5 }); }); note('bel', -12, t, 9, .34); note('bel', -11, t + 1.4, 9, .22); note('bel', -12, t + 3.2, 9, .4); note('tai', -5, t, 2, .7); note('tai', -5, t + 3.2, 2, .6); return 6.4;
  }
  // the motif opens the game: once, when the title screen first makes sound. The score waits for it, then comes in on the same key
  let greet = 0;
  function greeting(t) {
    if (!greet) greet = t; if (greet < 0) return; if (!SND || t - greet > 2.5 || !st || st.name !== 'town') { greet = -1; return; } if (!(bank.title && bank.title[0])) { want(['title'], 1); return; }
    greet = -1; play('title'); if (MUS && st.n < 12) { st.n = 0; st.nt = t + 2.1; }
  }
  const MIN = ['cel', 'dul', 'flu', 'tai'];
  function music(name, o) {
    if (!['town', 'map', 'boss', 'win', 'lose', 'off'].includes(name)) return; o = o || {};
    if (!AC || !G) { pendingState = [name, o]; return; } const t = AC.currentTime; if (name === 'town' && t < stingEnd && st) { pendingState = [name, o]; return; } if (st && st.name === name && (o.bio == null || o.bio === st.o.bio) && (name === 'town' || name === 'off' || name === 'map')) return; if (name === 'win' || name === 'lose') if (st && st.name === name) return;
    pendingState = null; if (o.bio == null && st && st.o.bio != null && name !== 'town') o = { ...o, bio: st.o.bio }; const cut = name === 'win' || name === 'lose' || name === 'boss'; if (st) { const s = st; s.g.gain.cancelScheduledValues(t); s.g.gain.setTargetAtTime(0, t, cut ? .16 : .6); const T = cut ? 1.2 : 3.6; for (const v of mv) try { v.q.stop(Math.min(v.e, t + T)); } catch (e) { } mv = []; if (!AU.force) setTimeout(() => { try { s.g.disconnect(); } catch (e) { } }, T * 1000 + 200); }
    const g = AC.createGain(); g.gain.value = 1; g.connect(G.mus); const cfg = name === 'boss' ? { ...SETS.boss, bpm: 94 + ((o.boss | 0) * 5) % 13 } : name === 'town' ? SETS.town : SETS['b' + (o.bio | 0)] || SETS.b0;
    st = { name, o: { ...o, v: o.boss | 0 }, g, cfg, n: 0, dt: 20 / cfg.bpm, nt: t + (cut ? .12 : st ? .9 : .3) }; stingEnd = 0; if (name === 'boss' || name === 'map' || name === 'town') { IT = -1; if (name !== 'boss') IN2 = .16; heat = 0; }
    if (name === 'town') { want(MIN.concat('cho', 'bel')); setAmb('town'); } else if (name === 'map' || name === 'boss') { want(['cel', 'spi', 'tai', 'frm', 'dul', ...cfg.lead, 'cho', 'tik', 'shk', 'hor', 'bel', 'anv']); setAmb(o.bio | 0); const b = typeof BOSSES !== 'undefined' && BOSSES[o.boss]; if (b) want(['boss_' + (BOSSV[b.art] || b.art), ...(BOSST[b.art]?.w || []).map(q => q[0])]); want(['boss', 'bossdie']); }
    else if (name === 'win' || name === 'lose') stingEnd = t + sting(name === 'win', t + .12); else setAmb(null); if (name === 'town') greeting(t);
  }
  const intensity = v => { IT = cl(+v || 0, 0, 1); };

  // ---------- ambience ----------
  const AMB = {
    town: { bed: { lap: .34, surf: .2, wind: .12 }, one: [['a_creak', 3, .7], ['a_bell', 1, .45], ['a_chain', 1, .5], ['a_drip', 2, .5]], ev: 5.5 },
    0: { bed: { wind: .3, lap: .3 }, one: [['a_drip', 3, .7], ['a_cry', 1, .6], ['a_creak', 1, .5], ['a_bell', .6, .4]], ev: 5 },
    1: { bed: { fire: .4, surf: .2, wind: .16 }, one: [['a_pop', 3, .8], ['a_thunder', 1, .7], ['a_chain', .7, .4]], ev: 4.5 },
    2: { bed: { lap: .2, wind: .2 }, one: [['a_bell', 2, .7], ['a_drip', 4, .9], ['a_chain', 1, .5], ['a_whisper', 1, .4]], ev: 4.5 },
    3: { bed: { wind: .34 }, one: [['a_creak', 3, .8], ['a_whisper', 3, .8], ['a_cry', 1, .5]], ev: 4.5 },
    4: { bed: { wind: .44, surf: .12 }, one: [['a_whale', 2, .8], ['a_creak', 1, .5], ['a_thunder', .7, .5]], ev: 6.5 },
    5: { bed: { surf: .28, lap: .16 }, one: [['a_chime', 4, .9], ['a_drip', 2, .6], ['a_whale', .6, .4]], ev: 5 },
  };
  function setAmb(k) { if (ambB && ambB.k === k) return; const t = AC.currentTime; if (ambB) for (const b of Object.values(ambB.on)) { b.g.gain.cancelScheduledValues(t); b.g.gain.setTargetAtTime(0, t, .7); try { b.s.stop(t + 4); } catch (e) { } } ambB = k == null ? null : { k, on: {}, c: AMB[k] || AMB[0] }; ambN = t + 2.5; if (ambB) { want(Object.keys(ambB.c.bed)); want(ambB.c.one.map(x => x[0])); } }
  function ambTick(t) {
    if (!ambB || !SND) return; for (const n in ambB.c.bed) { const v = ambB.c.bed[n]; let b = ambB.on[n]; if (!b) { const u = bank[n] && bank[n][0]; if (!u) continue; const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = u; s.loop = true; s.loopStart = IN[n].loop[0]; s.loopEnd = IN[n].loop[1]; f.type = 'lowpass'; f.frequency.value = 2600; g.gain.setValueAtTime(0, t); g.gain.setTargetAtTime(v, t, 1.2); s.connect(f).connect(g).connect(G.A); s.start(t, IN[n].loop[0] + Math.random() * 3); b = ambB.on[n] = { s, f, g, nx: t + 4 }; } if (t > b.nx) { b.nx = t + 2.5 + Math.random() * 3; b.g.gain.setTargetAtTime(v * (.6 + Math.random() * .7), t, 1.6); if (n !== 'lap') b.f.frequency.setTargetAtTime(900 + Math.random() * 3600, t, 1.8); } }
    if (t > ambN) { ambN = t + ambB.c.ev * (.5 + Math.random()); let r = Math.random() * ambB.c.one.reduce((a, x) => a + x[1], 0); for (const [n, w, v] of ambB.c.one) if ((r -= w) <= 0) { play(n, { v: v * (.6 + Math.random() * .4), pan: Math.random() * 1.5 - .75, rate: .85 + Math.random() * .3 }); break; } }
  }

  // ---------- heartbeat of the engine ----------
  let lt = 0;
  function tick() {
    if (!live()) return; const t = AC.currentTime, dt = Math.min(1, Math.max(0, t - lt)); lt = t; if (G.snd !== SND) { G.snd = SND; for (const g of [G.fx, G.fxv]) g.gain.setTargetAtTime(SND ? 1 : 0, t, .05); } if (G.mu !== MUS) { G.mu = MUS; G.mus.gain.setTargetAtTime(MUS ? 1 : 0, t, .15); }
    if (pendingState && t > stingEnd) music(...pendingState); heat = cl(heat * Math.exp(-dt * .28), 0, 1);
    if (st) { const B = st.name === 'boss', aim = cl((IT < 0 ? (B ? .7 : .3) : B ? .55 + IT * .45 : IT) + heat * .3, 0, 1); IN2 += (aim - IN2) * (1 - Math.exp(-dt / (aim > IN2 ? .9 : 3.5))); if (st.name === 'town' || st.name === 'map' || B) { if (st.nt < t - .2) { const m = Math.ceil((t - st.nt) / st.dt); st.n += m; st.nt += m * st.dt; } while (st.nt < t + (AU.look || .42)) { if (MUS) step(Math.max(t, st.nt)); st.n++; st.nt += st.dt; } } }
    if (greet > 0) greeting(t); ambTick(t);
  }
  // most used first, so the first taps already have a voice
  const FIRST = ['title', 'ui', 'card', 'draw', 'play', 'tab', 'open', 'close', 'dot_say', 'tide_up', 'tide_down', 'unlock', 'hit_phys', 'die', 'cel', 'dul', 'tai', 'flu', 'cast_phys', 'hit_fire', 'hit_cold', 'hit_light', 'hit_void', 'hit', 'crit', 'boom', 'mom', 'ouch', 'drop0', 'drop1', 'drop2', 'drop3', 'dropc', 'dropg', 'cast_fire', 'cast_cold', 'cast_light', 'cast_void', 'cast_rite', 'dot', 'chain', 'turn', 'spawn', 'step', 'cho', 'bel', 'lap', 'surf', 'enter', 'wave', 'slam', 'stagger', 'freeze', 'block', 'dodge', 'charge', 'craft', 'equip', 'die_big', 'summon', 'cascade', 'ouch_big', 'boss', 'bossdie', 'level', 'deny', 'flask', 'tonic', 'got', 'portal', 'boon', 'shrine'];
  let started = false, idle = 0; const begin = () => { if (started) return; started = true; want(FIRST); want(Object.keys(FX).filter(n => n[1] !== '_' && !n.startsWith('boss_'))); };
  function wake() {
    if (!AC) { AC = new (window.AudioContext || window.webkitAudioContext)(); } if (!G) { G = graph(AC); begin(); clearInterval(wake.t); if (!AU.force) wake.t = setInterval(() => { try { const on = SND || MUS; if (!on && AC.state === 'running' && ++idle > 15) AC.suspend(); else if (on && idle > 15 && !document.hidden) { idle = 0; AC.resume(); } tick(); } catch (e) { AU.err = String(e); } }, 100); if (pendingState) { const p = pendingState; pendingState = null; music(...p); } }
    if (AC.state !== 'running' && !AU.force && !document.hidden && (SND || MUS)) { const p = AC.resume(); if (p && p.catch) p.catch(() => { }); }
  }
  if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { try { if (!AC || AU.force) return; if (document.hidden) AC.suspend(); else if (SND || MUS) AC.resume(); } catch (e) { } });
  if (OAC) { const go = () => setTimeout(() => { try { begin(); } catch (e) { } }, 900); if (document.readyState === 'complete') go(); else { addEventListener('load', go, { once: true }); setTimeout(go, 5000); } } // bake before the first tap so sound is ready when it is allowed
  const AU = { FX, IN, bank, want, bake, play, fire, live, tick, wake, music, intensity, plays: 0, err: '', force: false, look: 0, info: () => ({ left: queue.length + (baking ? 1 : 0), ms: Math.round(bakeMs), mb: +(bytes / 1048576).toFixed(1), voices: voices.length, mus: mv.length, state: st && st.name, I: +IN2.toFixed(2), heat: +heat.toFixed(2), plays: AU.plays, err: AU.err }), reset() { G = null; st = null; voices = []; mv = []; ambB = null; lt = 0; stingEnd = 0; pendingState = null; heat = 0; IN2 = .2; for (const k in last) delete last[k]; densT = castT = momT = chT = drT = -9; dens = 0; greet = 0; } };
  return AU;
})();
function sfx(n, o) { if (!SND) return; try { if (AU.live()) AU.fire(n, o); } catch (e) { AU.err = String(e); } }
function wakeAudio() { try { AU.wake(); } catch (e) { AU.err = String(e); } }
function music(s, o) { try { AU.music(s, o); } catch (e) { AU.err = String(e); } }
function intensity(v) { AU.intensity(v); }
