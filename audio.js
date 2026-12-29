'use strict';
// GRAVETIDE - sound engine. Every effect, voice and ambience is designed offline from public-domain recordings (studio/art/audio/, CREDITS there)
// and shipped as a few MP3 sprites in assets/snd. The score is in assets/mus, described by loops.json. This file only loads, plays and mixes.
// Public: sfx(name, opts), wakeAudio(), music(state, opts), intensity(0-1), and the flags SND (effects, ambience) and MUS (score).
// The score in layers: mood({ awake, danger, half }), scoreLift(). The bosses' own instruments: bossVoice(id, 'wake' | 'half' | 'wind'). Dot speaks through voice.js.
let AC = null, SND = true, MUS = true;
const AU = (() => {
  const T = /*SND-TABLE*/{"files":{"ui":"a944bb","brand":"d0da18","hit":"3c0f50","cast":"0e6e76","loot":"051ade","big":"2d990f","rare":"c7e0c8","boss_b_crab":"f2ee6a","boss_b_witch":"92f6ef","boss_b_saint":"71fcb8","boss_b_moth":"05e8a3","boss_b_brute":"58642b","boss_b_worm":"723e05","boss_b_isolde":"c450fc","boss_b_furnace":"6122a0","boss_b_council":"7001d6","boss_b_dredge":"26bb95","boss_b_wheel":"e159d4","boss_b_tide":"ab4c76","amb_title":"c83cec","amb_harbour":"ede3cb","amb_b0":"3afd34","amb_b1":"053dcd","amb_b2":"08d6d8","amb_b3":"43206b","amb_b4":"c36960","amb_b5":"1b67fa","amb_b6":"d66901","amb_b7":"744d33","amb_b8":"07b140"},"snd":{"ui":["ui",[[0.1512,0.14],[0.3612,0.14],[0.5712,0.14],[0.7812,0.14]]],"tab":["ui",[[0.9912,0.3],[1.3612,0.3],[1.7312,0.3]]],"open":["ui",[[2.1012,0.427],[2.5982,0.424],[3.0917,0.43]]],"close":["ui",[[3.5921,0.38],[4.0416,0.369],[4.481,0.351]]],"deny":["ui",[[4.9022,0.394],[5.3657,0.395]]],"draw":["ui",[[5.8309,0.215],[6.1163,0.207],[6.393,0.215],[6.678,0.21],[6.9581,0.206]]],"card":["ui",[[7.2339,0.181],[7.4849,0.22],[7.7749,0.22],[8.0649,0.22]]],"play":["ui",[[8.3549,0.424],[8.849,0.45],[9.3688,0.431],[9.8696,0.45]]],"shuffle":["ui",[[10.3892,0.566],[11.0256,0.575]]],"equip":["ui",[[11.6705,0.561],[12.3011,0.565],[12.9359,0.61]]],"craft":["ui",[[13.6156,1.092],[14.7777,1.123],[15.9711,1.098]]],"got":["ui",[[17.1389,0.294],[17.5031,0.343],[17.9161,0.303]]],"dot_say":["ui",[[18.2893,0.24],[18.5993,0.24],[18.9093,0.239],[19.2178,0.24]]],"title":["brand",[[0.1512,8.215]]],"tide_up":["brand",[[8.4358,3.147]]],"tide_down":["brand",[[11.6525,2.54]]],"unlock":["brand",[[14.2625,2.6]]],"hit":["hit",[[0.1512,0.5],[0.7212,0.5],[1.2912,0.5],[1.8612,0.5]]],"hit_phys":["hit",[[2.4312,0.55],[3.0512,0.55],[3.6712,0.55],[4.2912,0.55],[4.9112,0.55]]],"hit_fire":["hit",[[5.5312,0.7],[6.3012,0.7],[7.0712,0.7],[7.8412,0.7],[8.6112,0.7]]],"hit_cold":["hit",[[9.3812,0.6],[10.0512,0.6],[10.7212,0.6],[11.3912,0.6],[12.0612,0.6]]],"hit_light":["hit",[[12.7312,0.6],[13.4012,0.6],[14.0712,0.6],[14.7412,0.6],[15.4112,0.6]]],"hit_void":["hit",[[16.0812,0.8],[16.9512,0.8],[17.8212,0.8],[18.6912,0.8],[19.5612,0.8]]],"dot":["hit",[[20.4312,0.35],[20.8512,0.35],[21.2712,0.35],[21.6912,0.35],[22.1112,0.35]]],"crit":["hit",[[22.5312,1.1],[23.7012,1.1],[24.8712,1.1],[26.0412,1.1]]],"cull":["hit",[[27.2112,1.2],[28.4812,1.2],[29.7512,1.2]]],"boom":["hit",[[31.0212,2.0],[33.0912,2.0],[35.1612,2.0],[37.2312,2.0]]],"die":["hit",[[39.3012,0.9],[40.2712,0.9],[41.2412,0.9],[42.2112,0.9],[43.1812,0.9],[44.1512,0.9]]],"die_big":["hit",[[45.1212,2.2],[47.3912,2.2],[49.6612,2.2]]],"miss":["hit",[[51.9312,0.45],[52.4512,0.45],[52.9712,0.45]]],"ouch":["hit",[[53.4912,0.499],[54.0605,0.522],[54.6527,0.547],[55.2699,0.496]]],"block":["hit",[[55.8361,1.0],[56.9061,1.0],[57.9761,1.0],[59.0461,1.0]]],"dodge":["hit",[[60.1161,0.6],[60.7861,0.6],[61.4561,0.6]]],"shot":["hit",[[62.1261,0.6],[62.7961,0.6],[63.4661,0.6]]],"mom":["hit",[[64.1361,1.6],[65.8061,1.6]]],"chain":["hit",[[67.4761,0.6],[68.1461,0.6]]],"spawn":["hit",[[68.8161,0.6],[69.4861,0.6],[70.1561,0.6],[70.8261,0.6],[71.4961,0.6]]],"step":["hit",[[72.1661,0.42],[72.6561,0.42],[73.1461,0.42],[73.6361,0.42],[74.1261,0.42],[74.6161,0.42]]],"minion":["hit",[[75.1061,0.45],[75.6261,0.45],[76.1461,0.45],[76.6661,0.45]]],"cast_fire":["cast",[[0.1512,1.6],[1.8212,1.6],[3.4912,1.6]]],"cast_cold":["cast",[[5.1612,1.6],[6.8312,1.6],[8.5012,1.6]]],"cast_light":["cast",[[10.1712,2.2],[12.4412,2.2],[14.7112,2.2]]],"cast_void":["cast",[[16.9812,2.0],[19.0512,2.0],[21.1212,2.0]]],"cast_phys":["cast",[[23.1912,1.2],[24.4612,1.2],[25.7312,1.2],[27.0012,1.2]]],"cast_rite":["cast",[[28.2712,2.8],[31.1412,2.8],[34.0112,2.8]]],"summon":["cast",[[36.8812,2.4],[39.3512,2.4]]],"freeze":["cast",[[41.8212,1.4],[43.2912,1.4],[44.7612,1.4]]],"chill":["cast",[[46.2312,0.8],[47.1012,0.8],[47.9712,0.8]]],"burn":["cast",[[48.8412,0.9],[49.8112,0.9],[50.7812,0.9]]],"shock":["cast",[[51.7512,0.7],[52.5212,0.7],[53.2912,0.7]]],"poison":["cast",[[54.0612,0.9],[55.0312,0.9],[56.0012,0.9]]],"bleed":["cast",[[56.9712,0.6],[57.6412,0.6],[58.3112,0.6]]],"hex":["cast",[[58.9812,1.6],[60.6512,1.6]]],"mend":["cast",[[62.3212,1.3],[63.6912,1.3]]],"ward":["cast",[[65.0612,1.4],[66.5312,1.4],[68.0012,1.4]]],"flask":["cast",[[69.4712,1.496],[71.0373,1.496]]],"tonic":["cast",[[72.6034,1.474],[74.1474,1.473]]],"drop0":["loot",[[0.1512,0.4],[0.6212,0.4],[1.0912,0.4],[1.5612,0.4]]],"drop1":["loot",[[2.0312,0.9],[3.0012,0.9],[3.9712,0.9]]],"dropc":["loot",[[4.9412,0.9],[5.9112,0.9],[6.8812,0.9]]],"dropg":["loot",[[7.8512,2.4],[10.3212,2.4]]],"a_creak":["loot",[[12.7912,1.8],[14.6612,1.8],[16.5312,1.8],[18.4012,1.8]]],"a_bell":["loot",[[20.2712,5.6],[25.9412,5.6]]],"a_drip":["loot",[[31.6112,0.8],[32.4812,0.8],[33.3512,0.8],[34.2212,0.8]]],"a_chain":["loot",[[35.0912,1.5],[36.6612,1.459],[38.1907,1.5],[39.7607,1.5]]],"a_cry":["loot",[[41.3307,3.0],[44.4007,3.0],[47.4707,3.0]]],"a_whale":["loot",[[50.5407,5.0],[55.6107,5.0],[60.6807,5.0]]],"a_chime":["loot",[[65.7507,2.6],[68.4207,2.6],[71.0907,2.6]]],"a_thunder":["loot",[[73.7607,5.0],[78.8307,5.0]]],"a_whisper":["loot",[[83.9007,2.6],[86.5707,2.6],[89.2407,2.6],[91.9107,2.6]]],"a_pop":["loot",[[94.5807,0.7],[95.3507,0.7],[96.1207,0.7],[96.8907,0.7]]],"turn":["big",[[0.1512,3.198],[3.4191,3.224]]],"wave":["big",[[6.7128,3.4],[10.1828,3.4]]],"enter":["big",[[13.6528,5.427]]],"slam":["big",[[19.15,2.65],[21.87,2.239],[24.1786,2.644]]],"stagger":["big",[[26.8931,2.656],[29.6195,2.552],[32.2411,2.669]]],"ouch_big":["big",[[34.9801,3.307],[38.3576,3.308]]],"charge":["big",[[41.7351,3.4],[45.2051,3.4]]],"cascade":["big",[[48.6751,2.878],[51.6227,2.956]]],"drop2":["big",[[54.6488,4.6],[59.3188,4.6]]],"drop3":["rare",[[0.1512,8.358]]],"level":["rare",[[8.5791,5.4]]],"rift":["rare",[[14.0491,5.427]]],"vault":["rare",[[19.5465,4.6]]],"rival":["rare",[[24.2165,4.393]]],"shrine":["rare",[[28.6796,5.529]]],"boon":["rare",[[34.2783,4.8]]],"portal":["rare",[[39.1483,6.0]]],"boss":["rare",[[45.2183,5.464]]],"bossdie":["rare",[[50.7518,8.563]]],"boss_b_crab":["boss_b_crab",[[0.1512,4.464]]],"boss_b_witch":["boss_b_witch",[[0.1512,5.354]]],"boss_b_saint":["boss_b_saint",[[0.1512,6.716]]],"boss_b_moth":["boss_b_moth",[[0.1512,5.898]]],"boss_b_brute":["boss_b_brute",[[0.1512,6.654]]],"boss_b_worm":["boss_b_worm",[[0.1512,6.09]]],"boss_b_isolde":["boss_b_isolde",[[0.1512,8.0]]],"boss_b_furnace":["boss_b_furnace",[[0.1512,6.755]]],"boss_b_council":["boss_b_council",[[0.1512,6.2]]],"boss_b_dredge":["boss_b_dredge",[[0.1512,7.0]]],"boss_b_wheel":["boss_b_wheel",[[0.1512,6.216]]],"boss_b_tide":["boss_b_tide",[[0.1512,11.0]]]},"amb":{"title":[1.1512,56],"harbour":[1.1512,60],"b0":[1.1512,48],"b1":[1.1512,48],"b2":[1.1512,48],"b3":[1.1512,48],"b4":[1.1512,48],"b5":[1.1512,48],"b6":[1.1512,48],"b7":[1.1512,48],"b8":[1.1512,64]}}/*END*/;
  // the Din and the Listener (13.0): made by studio/art/audio/din.py. loop: the low sound that lies under a map, louder the louder it has been
  const DN_ = /*DIN*/{"h":"ec0a3c","snd":{"din_up":[[0.1512,1.932],[2.1534,1.943],[4.1665,1.949]],"din_find":[[6.1856,4.385]],"din_hush":[[10.6405,0.6]],"din_bite":[[11.3105,5.464]]},"loop":[16.8445,9.0]}/*DIN-END*/; T.files.din = DN_.h; for (const n in DN_.snd) T.snd[n] = ['din', DN_.snd[n]];
  // each main boss's own few notes: [mark of the file, [wake, half, wind]], made by studio/art/audio/boss.py
  const VOX = /*VOX*/{"brute":["4d74a1",[[0.1512,4.9],[5.1212,3.9],[9.0912,2.0]]],"saint":["cb08df",[[0.1512,4.9],[5.1212,3.9],[9.0912,2.0]]],"dredge":["56320e",[[0.1512,4.9],[5.1212,3.9],[9.0912,2.0]]],"witch":["e01031",[[0.1512,4.726],[4.9475,3.517],[8.534,2.0]]],"crab":["196f43",[[0.1512,4.9],[5.1212,3.9],[9.0912,2.0]]],"moth":["7c9470",[[0.1512,4.9],[5.1212,3.9],[9.0912,2.0]]],"worm":["ed28be",[[0.1512,4.9],[5.1212,3.9],[9.0912,2.0]]],"isolde":["7ebe9a",[[0.1512,4.9],[5.1212,3.9],[9.0912,2.0]]],"furnace":["cff857",[[0.1512,4.9],[5.1212,3.9],[9.0912,2.0]]],"tide":["ad8ddb",[[0.1512,4.9],[5.1212,3.9],[9.0912,2.0]]],"harbour":["61e287",[[0.1512,4.9],[5.1212,3.9],[9.0912,2.0]]],"council":["fee115",[[0.1512,4.9],[5.1212,3.9],[9.0912,2.0]]],"wheel":["d7df6e",[[0.1512,4.9],[5.1212,3.9],[9.0912,2.0]]]}/*VOX-END*/, CUES = ['wake', 'half', 'wind']; for (const n in VOX) { T.files['bv_' + n] = VOX[n][0]; CUES.forEach((k, i) => T.snd['bv_' + n + '_' + k] = ['bv_' + n, [VOX[n][1][i]]]); }
  const UA = navigator.userAgent, PHONE = /Android|iPhone|iPad/.test(UA) || navigator.maxTouchPoints > 1 && innerWidth < 1100, LOW = (navigator.deviceMemory || 8) <= 3 || PHONE && (navigator.hardwareConcurrency || 8) <= 2;
  const RATE = LOW ? 24000 : PHONE ? 32000 : 44100, cl = (v, a, b) => v < a ? a : v > b ? b : v, rate = s => Math.pow(2, s / 12), OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;

  // ---------- how each sound behaves. Level and room are in the recording. p priority, gap least seconds between plays, b bus (S small, M medium, L large),
  // vr pitch spread, late how long it may wait for its file, dk duck [depth, hold, release]
  const D = { p: 3, gap: .035, b: 'M', vr: .07, late: .15 }, FX = {}, def = (names, o) => { for (const n of names.split(' ')) FX[n] = { ...D, ...o, ...FX[n] }; };
  def('hit hit_phys hit_fire hit_cold hit_light hit_void', { gap: .038, b: 'S', vr: .1 }); def('crit', { p: 5, gap: .05, dk: [.18, .05, .22] }); def('cull', { p: 5, gap: .06 }); def('boom', { p: 5, gap: .055, dk: [.25, .06, .3] });
  def('die', { gap: .042, b: 'S', vr: .12 }); def('die_big', { p: 5, gap: .08 }); def('miss', { p: 2, gap: .08, b: 'S' }); def('dot', { p: 1, gap: .06, b: 'S' }); def('minion', { p: 2, gap: .05, b: 'S' }); def('shot', { gap: .06, b: 'S' });
  def('ouch', { p: 6, gap: .07, dk: [.2, .08, .3] }); def('ouch_big', { p: 8, b: 'L', dk: [.7, .45, 1], late: .4 }); def('block', { p: 5, gap: .06 }); def('dodge', { p: 4, gap: .06, b: 'S' }); def('ward', { p: 5, gap: .07 });
  def('ui tab open close draw got shuffle', { p: 2, b: 'S', gap: .02, vr: .05 }); def('card', { b: 'S', gap: .02, vr: .05 }); def('deny', { b: 'S', gap: .15, vr: .03 }); def('play equip craft', { p: 4, vr: .05 }); def('dot_say', { p: 1, b: 'S', gap: .09, vr: .05 });
  def('title', { p: 7, b: 'L', gap: 3, vr: 0, late: 2 }); def('tide_up tide_down unlock', { p: 7, gap: .3, vr: .02 }); def('level', { p: 8, b: 'L', vr: 0, dk: [.4, 1.4, 1.2], late: .5 });
  def('freeze', { p: 4, gap: .08 }); def('chill burn shock poison bleed hex', { p: 2, gap: .12, b: 'S' }); def('mend', { gap: .15 }); def('flask tonic', { p: 6, vr: .03 });
  def('cast_fire cast_cold cast_light cast_void cast_phys', { p: 5, gap: .05 }); def('cast_rite', { p: 5, gap: .08, vr: 0 }); def('summon', { p: 5 });
  def('spawn', { p: 1, gap: .08, b: 'S', vr: .14 }); def('step', { p: 1, gap: .1, b: 'S', vr: .14 }); def('slam', { p: 9, gap: .1, b: 'L', dk: [.6, .3, .9], late: .3 }); def('stagger', { p: 8, gap: .12, b: 'L', dk: [.5, .25, .7], late: .3 });
  def('charge', { p: 8, gap: .3, b: 'L', dk: [.35, .9, .6] }); def('turn', { p: 4, gap: .3, b: 'L' }); def('wave', { p: 4, gap: .4, b: 'L' }); def('mom', { p: 7, gap: .07, vr: 0 }); def('chain', { p: 4, gap: .05, b: 'S', vr: 0 }); def('cascade', { p: 7, gap: .2, b: 'L', vr: 0, dk: [.4, .4, .7] });
  def('rift', { p: 8, b: 'L', dk: [.5, .9, 1], late: .5 }); def('vault rival', { p: 7, b: 'L', vr: 0, dk: [.35, .8, .8], late: .5 }); def('shrine boon', { p: 6, b: 'L', vr: 0, dk: [.25, .6, .8], late: .5 }); def('enter', { p: 7, b: 'L', vr: 0, dk: [.4, 1, 1], late: .6 }); def('portal', { p: 9, b: 'L', vr: 0, dk: [.85, 1.8, 1.6], late: .5 });
  def('drop0', { p: 1, gap: .05, b: 'S' }); def('drop1', { p: 4, gap: .05, b: 'S', vr: 0 }); def('dropc', { p: 5, gap: .05, b: 'S', vr: 0 }); def('dropg', { p: 7, gap: .06, vr: 0, dk: [.12, .15, .4] }); def('drop2', { p: 7, gap: .1, b: 'L', vr: 0, dk: [.35, .7, .9], late: .4 }); def('drop3', { p: 10, gap: .4, b: 'L', vr: 0, dk: [.96, 3.2, 2.6], late: .6 });
  def('boss', { p: 9, gap: .3, b: 'L', vr: .02, dk: [.75, 1.6, 1.4], late: .8 }); def('bossdie', { p: 10, gap: .3, b: 'L', vr: 0, dk: [.9, 2.2, 2], late: .6 }); def('a_creak a_drip a_chain a_cry a_pop a_whisper a_whale a_thunder', { p: 2, gap: .06 }); def('a_bell a_chime', { p: 4, gap: .08, vr: 0 });
  def('din_up', { p: 5, gap: .1, b: 'M', vr: 0, late: .4 }); def('din_find', { p: 10, gap: 1, b: 'L', vr: 0, dk: [.6, 2.2, 1.6], late: 1.5 }); def('din_hush', { p: 11, gap: .3, b: 'L', vr: 0, dk: [.97, .9, .5], late: .1 }); def('din_bite', { p: 12, gap: .5, b: 'L', vr: 0, dk: [.95, 2.6, 2.6], late: .1 });
  for (const n in T.snd) if (n.startsWith('bv_')) def(n, n.endsWith('wind') ? { p: 7, gap: 1.5, b: 'L', vr: 0, dk: [.3, 1, .9], late: .5 } : { p: 10, gap: 1, b: 'L', vr: 0, dk: n.endsWith('wake') ? [.8, 3.4, 2] : [.7, 2.4, 1.8], late: 2.5 }); else if (n.startsWith('boss_')) def(n, { p: 10, gap: .3, b: 'L', vr: 0, dk: [.85, 2, 1.6], late: 1.2 }); else if (!FX[n]) def(n, {});
  const TUNED = { a_bell: [0, 7], mom: [0, 0], chain: [0, 0], drop1: [0, 0, 0], dropc: [7, 7, 7] }, KEY = [0, 3, 5, 7, 10]; // notes above D that each take sounds, and the ones allowed: nothing tuned leaves D minor
  const snap = (r, base) => { const s = 12 * Math.log2(r) + base; let b = 0, m = 99; for (let o = -24; o <= 24; o += 12) for (const k of KEY) if (Math.abs(o + k - s) < m) { m = Math.abs(o + k - s); b = o + k; } return rate(b - base); };

  // ---------- loading. Files are fetched one at a time in the order they are likely to be needed; decoding needs no tap
  const SDIR = 'assets/snd/', MDIR = 'assets/mus/', bank = {}, asked = {}, raw = {}; let bytes = 0;
  const bufBytes = b => b ? b.length * b.numberOfChannels * 4 : 0, get = u => fetch(u).then(r => r.ok ? r.arrayBuffer() : Promise.reject(u + ' ' + r.status));
  const decode = (a, ch, sr) => new Promise((ok, no) => { const c = new OAC(ch, 1, sr), p = c.decodeAudioData(a, ok, no); if (p && p.then) p.then(ok, no); });
  const lead = b => { const a = b.getChannelData(0), n = Math.min(a.length, b.sampleRate * .16 | 0); let k = 0, m = 0; for (let i = 0; i < n; i++) { const v = Math.abs(a[i]); if (v > m) { m = v; k = i; } } return m > .08 ? k / b.sampleRate - .0006 : .05; }; // the sync tick: whatever silence this decoder put in front
  let line = Promise.resolve();
  function want(names, front) { const go = n => () => asked[n] !== 1 || bank[n] || !(n in T.files) ? 0 : get(SDIR + n + '.mp3?h=' + T.files[n]).then(a => decode(a, 2, n.startsWith('amb') ? Math.min(RATE, 32000) : RATE)).then(b => { if (asked[n] !== 1) return; bank[n] = { b, t0: lead(b) }; bytes += bufBytes(b); }).catch(e => { AU.err = String(e); asked[n] = 2; setTimeout(() => { if (asked[n] === 2) asked[n] = 0; }, 15000); }); for (const n of names) if (!asked[n]) { asked[n] = 1; if (front) go(n)(); else line = line.then(go(n)); } }
  const drop = n => { if (bank[n]) { bytes -= bufBytes(bank[n].b); delete bank[n]; } asked[n] = 0; };

  // ---------- mixer: effects by size, ambience and score, a little glue, a limiter that is only touched by the big moments
  let G = null;
  function graph(c) {
    const g = (v, to) => { const n = c.createGain(); n.gain.value = v; if (to) n.connect(to); return n; }, comp = (th, kn, ra, at, re, to) => { const n = c.createDynamicsCompressor(); n.threshold.value = th; n.knee.value = kn; n.ratio.value = ra; n.attack.value = at; n.release.value = re; n.connect(to); return n; };
    const clip = c.createWaveShaper(), cv = new Float32Array(4097); for (let i = 0; i < 4097; i++) { const x = i / 2048 - 1, a = Math.abs(x); cv[i] = Math.sign(x) * (a < .72 ? a : .72 + .16 * Math.tanh((a - .72) / .16)); } clip.curve = cv; clip.connect(c.destination);
    const out = g(.84, clip), lim = comp(-7, 3, 14, .002, .12, out), hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 26; hp.connect(lim);
    const m = { c, hp, fx: g(SND ? 1 : 0, hp), snd: SND, mu: MUS }; m.V = g(1, m.fx); m.Vf = g(1, m.fx); m.Va = g(1, m.fx); m.Vm = g(1, hp); m.Sd = g(1, m.Vf); m.S = g(1, m.Sd); m.Md = g(1, m.Vf); m.M = g(1, m.Md); m.L = g(1, m.Vf); m.Ad = g(1, m.Va); m.Af = g(1, m.Ad); m.A = g(1, m.Af);
    m.mus = g(MUS ? 1 : 0, m.Vm); m.Pd = g(1, m.mus); m.hush = g(1, m.Pd); m.tone = c.createBiquadFilter(); m.tone.type = 'lowpass'; m.tone.Q.value = .3; m.tone.frequency.value = 20000; m.tone.connect(m.hush); m.lvl = g(.62, m.tone); return m;
  }
  const live = () => AC && G && (AU.force || AC.state === 'running');
  function duck(dk) { const t = AC.currentTime, [d, h, r] = dk, go = (p, v) => { if (p._u > t && p._v < v) return; p._u = t + h; p._v = v; p.cancelScheduledValues(t); p.setTargetAtTime(v, t, .02); p.setTargetAtTime(1, t + h, r / 3); }; go(G.Pd.gain, 1 - d); go(G.Ad.gain, 1 - d * .85); go(G.Sd.gain, 1 - d * .6); if (d > .8) go(G.Md.gain, 1 - d * .45); }
  // Dot. One recording at a time; everything else steps back while she speaks, on faders of its own so that a blow cannot lift them early
  let talk = null;
  const back = (t, m, a, f, tc) => { for (const [p, v] of [[G.Vm, m], [G.Va, a], [G.Vf, f]]) { p.gain.cancelScheduledValues(t); p.gain.setTargetAtTime(v, t, tc); } };
  function hushVoice() { const k = talk; talk = null; if (!k || !G) return; const t = AC.currentTime; try { k.g.gain.setTargetAtTime(0, t, .04); k.s.stop(t + .3); } catch (e) { } back(t, 1, 1, 1, .4); }
  function speak(a, len, ok) { return decode(a, 1, 24000).then(b => { if (!live() || ok && !ok()) return false; hushVoice(); const t = AC.currentTime + .12, s = AC.createBufferSource(), g = AC.createGain(), me = talk = { s, g }; s.buffer = b; s.connect(g); g.connect(G.V); s.start(t); back(AC.currentTime, .42, .5, .75, .09); s.onended = () => { if (talk === me) { talk = null; if (G) back(AC.currentTime, 1, 1, 1, .5); } }; return true; }); }

  // ---------- effects
  const last = {}, turnN = {}, CAP = LOW ? 14 : 24; let voices = [], dens = 0, densT = 0, castTy = null, castT = -9, momN = 0, momT = -9, chN = 0, chT = -9, drN = 0, drT = -9, heat = 0;
  const PENT = [0, 3, 5, 7, 10, 12];
  function play(n, o = {}) {
    const x = FX[n], q = T.snd[n]; if (!x || !q) return; const t = AC.currentTime, f = bank[q[0]];
    if (!f) { want([q[0]], 1); if (o.retry === undefined) o = { ...o, retry: t + x.late }; if (t < o.retry && !AU.force) setTimeout(() => { try { if (SND && live()) play(n, o); } catch (e) { } }, 60); return; }
    const w = t + (o.w || 0); if (w - (last[n] ?? -9) < x.gap) return; last[n] = w;
    dens *= Math.exp((densT - t) * 5); densT = t; let v = o.v ?? 1; if (n[1] === '_') v = Math.pow(v, .8); v *= .89 + Math.random() * .2; if (x.p < 6 && !o.amb) { dens += x.b === 'S' ? .7 : 1.6; v /= 1 + Math.max(0, dens - 2.2) * .13; }
    voices = voices.filter(k => k.e > t); if (voices.length >= CAP) { let l = null; for (const k of voices) if (!l || k.p < l.p || k.p === l.p && k.e < l.e) l = k; if (l.p > x.p) return; try { l.g.gain.setTargetAtTime(0, t, .008); l.s.stop(t + .05); } catch (e) { } voices.splice(voices.indexOf(l), 1); }
    const L = q[1], i = turnN[n] = o.i != null ? o.i % L.length : ((turnN[n] ?? Math.random() * L.length | 0) + 1 + (L.length > 3 ? Math.random() * 2 | 0 : 0)) % L.length, [off, dur] = L[i], tu = TUNED[n]; let r = (o.rate || 1) * (1 + (Math.random() - .5) * x.vr); if (tu) r = snap(r, tu[i]); r = cl(r, .45, 2.2);
    const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = f.b; s.playbackRate.value = r; g.gain.value = v; s.connect(g); let to = o.amb ? G.A : G[x.b];
    const p = o.x == null ? o.pan : (o.x - .5) * 1.1; if (p && AC.createStereoPanner) { const k = AC.createStereoPanner(); k.pan.value = cl(p, -.75, .75) * (f.b.numberOfChannels > 1 ? .5 : 1); if (f.b.numberOfChannels < 2) g.gain.value *= 1.4; g.connect(k); k.connect(to); } else g.connect(to);
    s.start(w, f.t0 + off, dur + .03); voices.push({ s, g, n, p: x.p, e: w + dur / r }); if (x.dk && !o.amb) duck(x.dk); AU.plays++;
  }
  function fire(n, o) {
    const t = AC.currentTime; o = o || {};
    if (n.startsWith('cast_')) { castTy = n.slice(5); castT = t; if (o.shape === 'summon') return play('summon', o); play(FX[n] ? n : 'cast_phys', o); if (o.big) play('boom', { v: .5, rate: .8 }); return; }
    const ty = o.ty && FX['hit_' + o.ty] ? o.ty : !o.ty && t - castT < 1.4 && FX['hit_' + castTy] ? castTy : null;
    switch (n) {
      case 'hit': heat += .008; return play(ty ? 'hit_' + ty : 'hit', o);
      case 'crit': heat += .02; play('crit', o); if (ty) play('hit_' + ty, { ...o, v: .75 }); return;
      case 'boom': heat += .03; play('boom', o); if (ty) play('hit_' + ty, { ...o, rate: .62, v: .85 }); return;
      // a run of kills is counted by a small iron note that climbs the scale and then stays where it is
      case 'die': { heat += .02; play(o.r >= 2 ? 'die_big' : 'die', o); chN = t - chT < 1.1 ? chN + 1 : 0; chT = t; if (chN >= 2) { const q = Math.min(chN - 2, 5); play('chain', { x: o.x, v: .7 + q * .06, rate: rate(PENT[q] - 5) }); } return; }
      case 'mom': { momN = t - momT < 7 ? momN + 1 : 0; momT = t; if (o.n != null) momN = o.n; const q = PENT[Math.min(momN, 5)]; heat += .08; return play('mom', { ...o, rate: rate(q - 5), v: Math.min(1.25, .85 + momN * .05) }); }
      case 'cascade': { const q = cl((o.n || 4) - 4, 0, 8); heat += .25; return play('cascade', { v: .8 + q * .04 }); }
      case 'drop1': case 'dropc': { drN = t - drT < 1.2 ? drN + 1 : 0; drT = t; return play(n, { ...o, rate: rate(PENT[Math.min(drN, 4)]) }); }
      case 'boss': { heat = 1; const id = 'boss_' + (o.id === 'b_harbour' ? 'b_council' : o.id); return play(FX[id] && bank[id] ? id : 'boss', o); }
      case 'ouch': heat += .08; return play(o.big ? 'ouch_big' : o.ward ? 'ward' : 'ouch', o);
      case 'slam': heat += .2; return play('slam', o);
      case 'turn': momN = -1; momT = t; chN = 0; return play('turn', o);
      case 'dot': return play(o.ty ? 'dot' : 'dot_say', o); // damage over time always names its type; the guide does not
      default: play(n, o);
    }
  }

  // a boss speaks on his own instrument. At 'wake' it follows his roar, which then steps back for it
  const boss = id => { if (typeof id === 'number') id = (typeof BOSSES !== 'undefined' && BOSSES[id] || {}).art; id = String(id || '').replace(/^b_/, ''); return VOX[id] ? id : null; };
  function bossVoice(id, cue) {
    id = boss(id); if (!id || !CUES.includes(cue)) return false; const f = 'bv_' + id, n = f + '_' + cue; for (const k in bank) if (k.startsWith('bv_') && k !== f) drop(k); want([f], 1); if (cue !== 'wake') { play(n); return true; }
    setTimeout(() => { try { if (!SND || !live() || !state || state[0] !== 'boss' && state[0] !== 'map') return; const t = AC.currentTime; for (const v of voices) if (v.n.startsWith('boss')) v.g.gain.setTargetAtTime(.3, t, .35); play(n); } catch (e) { AU.err = String(e); } }, AU.force ? 0 : 1100); return true;
  }

  // ---------- score. One track plays, one may be fading out; everything else stays packed
  const lost = {}; let TAB = null, tabP = null, st = null, old = null, token = 0, busy = null, pend = null, want0 = null, stingEnd = 0, IT = -1, IN = .2, ambOn = null, greet = 0;
  const tracks = () => tabP || (tabP = fetch(MDIR + 'loops.json').then(r => r.ok ? r.json() : {}).catch(() => ({})).then(j => { TAB = j; for (const k of ['win', 'lose']) if (Object.keys(j).length && !j[k]) j[k] = {}; return j; }));
  const shore = () => { const e = document.getElementById('start'); return !!e && !e.hidden; };
  const resolve = (name, o) => { const has = k => TAB && TAB[k] ? k : null; return name === 'town' ? shore() && has('title') || has('town') : name === 'map' ? has('map' + (o.bio | 0)) || has('map') || has('map0') : name === 'boss' ? has('boss' + (o.boss | 0)) || has('boss') : name === 'win' || name === 'lose' ? has(name) : null; };
  const file = k => (TAB[k].src || k), info = k => ({ ...TAB[file(k)], ...TAB[k] });
  const pack = k => { const f = file(k); return raw[f] || (raw[f] = get(MDIR + f + '.mp3').catch(e => { delete raw[f]; throw e; })); };
  const prefetch = k => { if (TAB && TAB[k] && !(navigator.connection && navigator.connection.saveData)) pack(k).catch(() => { }); };
  const curve = up => { const a = new Float32Array(33); for (let i = 0; i < 33; i++) a[i] = up ? Math.sin(i / 32 * Math.PI / 2) : Math.cos(i / 32 * Math.PI / 2); return a; }, UP = curve(1), DN = curve(0);
  // a cue may have layers (loops.json: layers { pulse, tension }): files as long as the cue itself, started with it and kept on its clock. Only their faders move
  function lane(S, b, to, t, from, fadeIn, e, late) { // one file of one pass. late: seconds of it that have already gone by
    const s = AC.createBufferSource(), g = AC.createGain(), x = S.xf; s.buffer = b; s.connect(g); g.connect(to); if (fadeIn > .01 && !late) g.gain.setValueCurveAtTime(UP, t, fadeIn); if (e != null) { const T0 = Math.max(e - x, t + (late || 0)); if (e - T0 > .05) g.gain.setValueCurveAtTime(DN, T0, e - T0); }
    s.start(t + (late || 0), from + (late || 0)); if (e != null) s.stop(e + .02); S.src.push(s); if (S.src.length > 9) S.src.shift();
  }
  function layer(S, k, b) { if (st !== S || S.dead) return; const g = AC.createGain(), now = AC.currentTime + .2; g.gain.value = 0; g.connect(S.g); S.L[k] = { b, g, v: 0 }; for (const p of S.P) if (p.e > now + .1) lane(S, b, g, p.t, p.from, p.fadeIn, p.e, Math.max(0, now - p.t)); }
  let coming = 0;
  function layers(S) { const L = S.i.layers; if (!L || LOW || !S.loop) return; coming++; let q = Promise.resolve(); for (const k of ['pulse', 'tension']) if (L[k]) q = q.then(() => st === S && (raw[L[k]] || (raw[L[k]] = get(MDIR + L[k] + '.mp3')))).then(a => a && st === S ? decode(a.slice(0), 2, 24000) : null).then(b => b && layer(S, k, b)).catch(() => { delete raw[L[k]]; }); q.then(() => coming--); }
  // one pass through the track, from position `from`, sounding at time t. The next pass is laid over its end while it plays, so timers never matter
  function pass(S, t, from, fadeIn) {
    const i = S.i, end = i.out || S.b.duration, x = S.xf, e = S.loop ? t + end - from : null; lane(S, S.b, S.g, t, from, fadeIn, e);
    if (S.loop) { S.P = [...S.P.slice(-1), { t, from, fadeIn, e }]; for (const k in S.L) lane(S, S.L[k].b, S.L[k].g, t, from, fadeIn, e); S.next = { t: e - x, from: Math.max(0, (i.in || 0) - x) }; } else { S.next = null; S.end = t + S.b.duration - from; }
  }
  function kill(S, sec) { if (!S) return; const t = AC.currentTime, g = S.g.gain; try { g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + sec); for (const s of S.src) s.stop(t + sec + .05); } catch (e) { } S.next = null; S.dead = t + sec; if (!AU.force) setTimeout(() => { try { S.g.disconnect(); } catch (e) { } S.b = null; S.src = []; S.L = {}; if (old === S) old = null; }, sec * 1000 + 150); }
  function start(key, name, o) {
    const id = ++token; busy = key; const cut = name === 'boss' || name === 'win' || name === 'lose', t0 = AC.currentTime;
    if (!AU.force) setTimeout(() => { if (token === id && busy === key && st) { kill(old, .3); old = st; st = null; kill(old, 2.5); } }, cut ? 900 : 4000); // slow line: let the old one go rather than play the wrong place
    return pack(key).then(a => token === id ? decode(a.slice(0), 2, Math.min(RATE, PHONE ? 32000 : 44100)) : null).then(b => {
      if (!b || token !== id) return; busy = null; const t = AC.currentTime + .03, xf = cut ? .5 : 2.5, i = info(key), S = { key, name, o, b, i, src: [], L: {}, P: [], loop: name !== 'win' && name !== 'lose', xf: Math.min(i.xf || 2.5, i.in || 9), g: AC.createGain() };
      if (!i.in) { S.xf = 2.5; i.in = 2.5; } S.g.connect(G.lvl); const v = i.gain || 1, had = !!st; if (had) { S.g.gain.setValueAtTime(0, t); S.g.gain.setValueCurveAtTime(UP.map(q => q * v), t, xf); } else S.g.gain.value = v;
      if (st) { kill(old, .15); old = st; const p = old.g.gain, V = old.i.gain || 1; try { p.cancelScheduledValues(t); p.setValueCurveAtTime(DN.map(q => q * V), t, xf); for (const s of old.src) s.stop(t + xf + .05); } catch (e) { } old.next = null; const O = old; if (!AU.force) setTimeout(() => { try { O.g.disconnect(); } catch (e) { } O.b = null; O.src = []; O.L = {}; if (old === O) old = null; }, xf * 1000 + 200); }
      st = S; const late = greet > t ? greet - t : 0; pass(S, t + late, 0, had || cut ? 0 : 1.2); if (!S.loop) stingEnd = t + b.duration - 1.6; layers(S);
    }).catch(e => { AU.err = String(e); lost[key] = Date.now() + 20000; if (token === id) busy = null; });
  }
  let state = null; // [name, opts] as last asked for
  function music(name, o) {
    o = o || {}; if (!['town', 'map', 'boss', 'win', 'lose', 'off', 'none'].includes(name)) return; if (!AC || !G) { pend = [name, o]; return; } const t = AC.currentTime;
    if (name === 'none') { G.hush.gain.setTargetAtTime(0, t, .25); G.Af.gain.setTargetAtTime(.12, t, .4); return; } G.hush.gain.setTargetAtTime(1, t, .5); G.Af.gain.setTargetAtTime(1, t, .8);
    if (name === 'town' && t < stingEnd && state && (state[0] === 'win' || state[0] === 'lose')) { pend = [name, o]; return; } pend = null;
    if (o.bio == null && state && state[1].bio != null && name !== 'town') o = { ...o, bio: state[1].bio }; const was = state; state = [name, o]; if (!was || was[0] !== name) { MO = {}; tenseT = 0; if (name !== 'boss') { IN = .16; heat = 0; } if (name !== 'win' && name !== 'lose') IT = -1; }
    if (name === 'map' || name === 'boss') { const b = typeof BOSSES !== 'undefined' && BOSSES[o.boss]; want(['hit', 'cast', 'big', 'loot', 'rare']); if (b) { const id = 'boss_' + (b.art === 'b_harbour' ? 'b_council' : b.art); if (id in T.files) want([id]); const v = 'bv_' + boss(o.boss); if (v in T.files) want([v]); for (const k in bank) if (k.startsWith('boss_') && k !== id || k.startsWith('bv_') && k !== v) drop(k); } }
    if (name === 'town' && !greet) { greet = shore() ? t + 4.4 : -1; if (greet > 0 && SND) play('title'); }
    tracks().then(() => sync()); 
  }
  function sync() { // bring what is sounding in line with what was asked for
    if (!state || !TAB) return; const [n, o] = state, k = resolve(n, o); if (n === 'off') { ++token; busy = null; if (st) { kill(old, .2); old = st; st = null; kill(old, 2.5); } return; }
    if (!k || lost[k] > Date.now() || busy === k || st && !busy && (st.key === k || st.loop && file(st.key) === file(k) && (st.key = k))) { if (n === 'map') { prefetch(resolve('boss', o)); prefetch('win'); prefetch('lose'); } return; } start(k, n, o).then(() => { if (n === 'map') { prefetch(resolve('boss', o)); prefetch('win'); prefetch('lose'); } });
  }
  // the Din: how loud it is, 0 to 1. A low D under the map, nothing below a quarter, plain to hear when it is nearly full. Gone with the map
  let dnV = 0, dnS = null;
  const din = v => { dnV = cl(+v || 0, 0, 1); if (dnV > 0) want(['din']); };
  function dinTick(t, n) {
    const v = SND && (n === 'map' || n === 'boss') && dnV > .25 ? .1 + 1.0 * Math.pow((dnV - .25) / .75, 1.5) : 0, f = bank.din; if (n !== 'map' && n !== 'boss') dnV = 0;
    if (v && !dnS && f) { const s = AC.createBufferSource(), g = AC.createGain(), a = f.t0 + DN_.loop[0]; s.buffer = f.b; s.loop = true; s.loopStart = a; s.loopEnd = a + DN_.loop[1]; g.gain.value = 0; s.connect(g); g.connect(G.Ad); s.start(t, a); dnS = { s, g, v: 0, t: 0 }; }
    if (dnS && Math.abs(v - dnS.v) > .01) { dnS.v = v; dnS.t = t; dnS.g.gain.cancelScheduledValues(t); dnS.g.gain.setTargetAtTime(v, t, v ? .7 : .25); } if (dnS && !dnS.v && t > dnS.t + 3) { try { dnS.s.stop(); } catch (e) { } dnS = null; }
  }
  const intensity = v => { IT = cl(+v || 0, 0, 1); };
  // what the layers follow. mood({ awake: somebody is up, danger: 0-1 how badly End turn would hurt, half: a boss is under half }); what is not told is read from intensity()
  let MO = {}, tenseT = 0, liftT = 0;
  const mood = o => { MO = { ...MO, ...o }; }, lift = () => { if (live()) { liftT = AC.currentTime + 3.6; heat = Math.max(heat, .5); } };
  function layerTick(t, n) { // returns 0 asleep, 1 awake
    const B = n === 'boss', up = MO.awake != null ? !!MO.awake : IT > .12 || B, L = t < liftT; let d = MO.danger != null || MO.half != null ? Math.max(cl(+MO.danger || 0, 0, 1), MO.half ? .85 : 0) : cl((IT - (B ? .42 : .52)) / .2, 0, 1); if (!up) d = tenseT = 0; else if (d > .3) tenseT = t + 6; else if (t < tenseT) d = .6; // it does not flicker: six seconds at least
    if (st) for (const k in st.L) { const q = st.L[k], v = k === 'pulse' ? up ? L ? 1.45 : 1.2 : 0 : Math.min(1.35, d * 1.2 + (L ? .5 : 0)); if (Math.abs(v - q.v) > .02) { q.g.gain.cancelScheduledValues(t); q.g.gain.setTargetAtTime(v, t, v > q.v ? k === 'pulse' ? .3 : .9 : L ? .5 : 2.2); q.v = v; } }
    return up ? 1 : 0;
  }

  // ---------- ambience: one long loop for each place, with a stray sound now and then so that it is never quite the same
  const ONE = { title: [['a_creak', .5], ['a_cry', .5]], harbour: [['a_creak', .55], ['a_chain', .35], ['a_drip', .6], ['a_cry', .5]], b0: [['a_drip', .7], ['a_cry', .7], ['a_creak', .4]], b1: [['a_pop', .9], ['a_thunder', .5], ['a_chain', .3]], b2: [['a_drip', .9], ['a_chain', .4], ['a_whisper', .4]], b3: [['a_creak', .6], ['a_whisper', .7], ['a_cry', .4]], b4: [['a_whale', .6], ['a_creak', .5], ['a_cry', .5]], b5: [['a_chime', .6], ['a_drip', .6], ['a_whale', .35]], b6: [['a_drip', .8], ['a_creak', .5], ['a_whisper', .4]], b7: [['a_whale', .6], ['a_drip', .7]] };
  let ambN = 0, ambT = 0;
  function place() { if (!state) return null; const [n, o] = state; if (n === 'off') return null; if (n === 'town') return shore() ? 'title' : 'harbour'; if (AC.currentTime < ambT) return ambOn ? ambOn.k : null; let s = o.bio | 0; try { if (F && C && F.C === C && F.scene != null) s = F.scene; } catch (e) { } return T.amb['b' + s] ? 'b' + s : 'b0'; }
  function ambTick(t) {
    const k = place(), f = k && 'amb_' + k; if (k && !bank[f]) want([f], 1);
    if (k !== (ambOn && ambOn.k) && (!k || bank[f])) { if (ambOn) { const a = ambOn; a.g.gain.setTargetAtTime(0, t, .8); try { a.s.stop(t + 5); } catch (e) { } if (a.k !== 'harbour') drop('amb_' + a.k); } ambOn = null; if (k) { const [t0, L] = T.amb[k], s = AC.createBufferSource(), g = AC.createGain(), a = bank[f].t0 + t0; s.buffer = bank[f].b; s.loop = true; s.loopStart = a; s.loopEnd = a + L; g.gain.setValueAtTime(0, t); g.gain.setTargetAtTime(1, t, 1.1); s.connect(g); g.connect(G.A); s.start(t, a + (k === 'title' ? 0 : Math.random() * L)); ambOn = { k, s, g }; ambN = t + 12; } }
    if (ambOn && t > ambN) { ambN = t + 9 + Math.random() * 14; const L = ONE[k] || [], x = L[Math.random() * L.length | 0]; if (x && bank.loot) play(x[0], { amb: 1, v: x[1], pan: Math.random() * 1.4 - .7, rate: .88 + Math.random() * .2 }); }
  }

  // ---------- heartbeat
  let lt = 0, lastI = -1;
  function tick() {
    if (!live()) return; const t = AC.currentTime, dt = Math.min(1, Math.max(0, t - lt)); lt = t; if (G.snd !== SND) { G.snd = SND; if (!SND) hushVoice(); G.fx.gain.setTargetAtTime(SND ? 1 : 0, t, .05); } if (G.mu !== MUS) { G.mu = MUS; G.mus.gain.setTargetAtTime(MUS ? 1 : 0, t, .15); }
    if (pend && t > stingEnd) { const p = pend; pend = null; music(...p); } heat = cl(heat * Math.exp(-dt * .28), 0, 1); if (state && state[0] === 'town' && TAB && !busy) sync();
    if (st && st.next && t > st.next.t - 8) { const q = st.next; st.next = null; pass(st, Math.max(q.t, t + .01), q.from, st.xf); } // laid down eight seconds early
    // danger opens the score up: quieter and darker while the field sleeps, everything when it burns
    const n = state && state[0], B = n === 'boss', aim = cl((IT < 0 ? .3 : IT) + heat * .3, 0, 1); IN += (aim - IN) * (1 - Math.exp(-dt / (aim > IN ? .9 : 3.5))); const up = layerTick(t, n), LF = t < liftT && (n === 'map' || B), I = LF ? 1 : n === 'map' ? cl(Math.max(IN * 1.5, up * .5), 0, 1) : 1, key = I + (LF ? 1 : 0); if (Math.abs(key - lastI) > .02) { lastI = key; G.tone.frequency.setTargetAtTime(I > .97 ? 20000 : 3200 * Math.pow(5.5, I), t, LF ? .15 : .6); G.lvl.gain.setTargetAtTime(.62 * (.74 + .26 * I) * (LF ? 1.16 : 1), t, LF ? .12 : .6); G.A.gain.setTargetAtTime(n === 'map' || B ? 1 - .4 * (B ? 1 : I) : 1, t, 1); }
    ambTick(t); dinTick(t, n);
  }
  let started = false, idle = 0; const begin = () => { if (started || !OAC || !window.fetch) return; started = true; want(['ui', 'brand']); tracks().then(() => { if (state || AC) return; prefetch('title'); }); want(['amb_title', 'hit']); };
  function wake() {
    if (!AC) { AC = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); } if (!G) { G = graph(AC); begin(); want(['loot', 'cast', 'big', 'rare']); clearInterval(wake.t); if (!AU.force) wake.t = setInterval(() => { try { const on = SND || MUS; if (!on && AC.state === 'running' && ++idle > 15) AC.suspend(); else if (on && idle > 15 && !document.hidden) { idle = 0; AC.resume(); } tick(); } catch (e) { AU.err = String(e); } }, 100); if (pend) { const p = pend; pend = null; music(...p); } }
    if (AC.state !== 'running' && !AU.force && !document.hidden && (SND || MUS)) { const p = AC.resume(); if (p && p.catch) p.catch(() => { }); }
  }
  if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { try { if (!AC || AU.force) return; if (document.hidden) AC.suspend(); else if (SND || MUS) AC.resume(); } catch (e) { } });
  { const go = () => setTimeout(() => { try { begin(); } catch (e) { } }, 900); if (document.readyState === 'complete') go(); else { addEventListener('load', go, { once: true }); setTimeout(go, 5000); } } // packed and decoded before the first tap; nothing sounds until it
  const AU = { T, FX, bank, want, din, play, fire, live, tick, wake, music, intensity, mood, lift, bossVoice, speak, hushVoice, faders: () => G && { score: +G.Vm.gain.value.toFixed(2), place: +G.Va.gain.value.toFixed(2), blows: +G.Vf.gain.value.toFixed(2), effects: +G.fx.gain.value.toFixed(2) }, place, plays: 0, err: '', force: false, info: () => ({ files: Object.keys(bank).join(), mb: +(bytes / 1048576).toFixed(1), voices: voices.length, asked: state && state[0], track: st && st.key, layers: st && Object.fromEntries(Object.entries(st.L).map(([k, q]) => [k, +q.g.gain.value.toFixed(2)])), coming, talk: !!talk, fading: old && old.key, busy, amb: ambOn && ambOn.k, I: +IN.toFixed(2), heat: +heat.toFixed(2), plays: AU.plays, err: AU.err }), reset() { G = null; dnS = null; dnV = 0; st = old = busy = state = pend = ambOn = null; voices = []; talk = null; MO = {}; tenseT = liftT = 0; lt = stingEnd = heat = dens = greet = ambN = 0; IN = .2; lastI = -1; IT = -1; token++; for (const k in last) delete last[k]; densT = castT = momT = chT = drT = -9; } };
  return AU;
})();
function sfx(n, o) { if (!SND) return; try { if (AU.live()) AU.fire(n, o); } catch (e) { AU.err = String(e); } }
function wakeAudio() { try { AU.wake(); } catch (e) { AU.err = String(e); } }
function music(s, o) { try { AU.music(s, o); } catch (e) { AU.err = String(e); } }
function intensity(v) { AU.intensity(v); }
function mood(o) { try { AU.mood(o || {}); } catch (e) { AU.err = String(e); } }
function scoreLift() { try { AU.lift(); } catch (e) { AU.err = String(e); } }
function bossVoice(id, cue) { try { return SND && AU.live() ? AU.bossVoice(id, cue) : false; } catch (e) { AU.err = String(e); return false; } }
