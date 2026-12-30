'use strict';
// The fifteen signs of the crossings: single-colour silhouettes on 64 by 64, even-odd, like IC in art.js. node signs.js out.svg draws a sheet.
const SIGNS = {
  // the Tallyman: a balance / a gutted fish / two leaves of a lock gate, shut against each other
  x_wall_ledger: 'M29 6h6v6l19 5-2 5-1 0 10 20c-2 7-6 9-11 9s-9-2-11-9l9-19-7-2v31h8l5 6H17l5-6h7V21l-7 2 9 19c-2 7-6 9-11 9S5 49 3 42l10-20-1 0-2-5 19-5zM14 29L9 41h11zM50 29l-6 12h11z',
  x_ledger_yard: 'M2 32C6 22 14 17 23 17c4 0 7 2 8 5l-1 7h4l2-13h5l-2 13h4l2-10h5l-2 10h3L62 19v26L51 35h-3l2 10h-5l-2-10h-4l2 13h-5l-2-13h-4l1 7c-1 3-4 5-8 5C14 47 6 42 2 32zM15 26a4 4 0 100 8 4 4 0 000-8z',
  x_yard_wall: 'M4 6h8v6l17 9v35l-17-6v8H4zM60 6h-8v6l-17 9v35l17-6v8h8zM12 21v7l12 5v-6zM12 35v7l12 5v-7zM52 21v7l-12 5v-6zM52 35v7l-12 5v-7z',
  // the Wrecklight: a candle in its dish / a lantern on a hook / a boiler with fire in its door
  x_kiln_lamp: 'M32 2c5 7 8 10 8 15a8 8 0 01-16 0c0-5 3-8 8-15zM23 28c3 3 6 0 9 0s6 3 9 0v22h11c2 0 4 1 4 3 0 5-5 8-11 8H19c-6 0-11-3-11-8 0-2 2-3 4-3h11zM45 40c10-4 17 2 15 9l-5-1c1-4-3-5-8-3z',
  x_lamp_winch: 'M34 2c12 0 19 7 19 16h-6c0-6-5-10-13-10-6 0-10 2-10 6h4l3 7h8v6H9v-6h8l3-7h-2C18 6 25 2 34 2zM11 30h26l3 24H8zM17 35l-2 14h6V35zM27 35v14h6l-2-14zM6 56h36v6H6z',
  x_winch_kiln: 'M38 2h12v14h-3c7 4 11 11 11 20v18h4v8H2v-8h4V36c0-13 10-22 25-22h7zM32 22a6 6 0 100 12 6 6 0 000-12zM18 40v14h28V40zM32 40c4 5 6 7 6 14H26c0-4 1-6 3-8l1 2c2-2 2-5 2-8z',
  // the Steeplejack: a telegraph post with a spark on the wire / a skate / a fish on a hook with ice under it
  x_spire_count: 'M28 4h8v8h20v7H36v6h14v7H36v30h-8V32H14v-7h14v-6H8v-7h20zM8 4h6v7H8zM50 4h6v7h-6zM56 34l-9 14h6l-4 13 13-17h-7z',
  x_count_ice: 'M12 4h20v17c4 8 22 6 22 20v3H12zM16 47h6v6h20v-6h6v6h4c3 0 5-2 5-5h5c0 7-4 11-10 11H6v-6h10zM18 10v5h8v-5zM18 20v5h8v-5z',
  x_ice_spire: 'M4 22c8-13 26-17 40-6l14-10c-2 6-2 21 1 32L44 28C32 39 13 36 4 22zM15 17a4 4 0 100 8 4 4 0 000-8zM8 42l10 2 5 18H11zM26 42h12l-2 20h-8zM56 44l-10 0-5 18h12z',
  // the Smuggler: an eel going up steps / a flag of quarantine / a wall across the lane with a knife in it
  x_stairs_marsh: 'M2 62V50h15V38h15V26h15V14h15v48zM4 40C2 26 14 26 18 22s-2-12 8-17c8-4 16 0 17 6-6-3-11-2-13 1-3 5 1 10-5 16-5 4-14 3-14 12zM36 6a2 2 0 100 .1z',
  x_marsh_gate: 'M8 2h7v60H8zM19 7c10-6 18 5 27 1 5-2 9-3 14-1l-7 13 7 14c-7-4-12 1-18 1-9 0-14-6-23-1zM32 14l-5 7 5 7 5-7z',
  x_gate_stairs: 'M2 30h16v9H2zM22 30h7v9h-7zM35 30h7v9h-7zM46 30h16v9H46zM2 42h26v8H2zM36 42h26v8H36zM2 53h14v9H2zM20 53h24v9H20zM48 53h14v9H48zM29 2h6v12h7v5h-6v19l-4 12-4-12V19h-6v-5h7z',
  // the Wakekeeper: a roofed gate with a bell under it / a razor over a drop / a coffin with a lid mark
  x_parish_bell: 'M32 2l30 18-4 7-4-2v37h-8V24H18v38h-8V25l-4 2-4-7zM32 26c7 0 9 6 9 12l4 8H19l4-8c0-6 2-12 9-12zM28 48h8a4 4 0 01-8 0z',
  x_bell_infirm: 'M3 13L46 4c7 0 12 4 14 10l-19 4 5 5c8 7 14 15 13 27l-7 2c0-10-5-15-12-22l-9-8L5 27zM11 17l1 5 30-6v-5zM21 34c6 9 10 13 10 19a10 10 0 01-20 0c0-6 4-10 10-19z',
  x_infirm_parish: 'M22 2h20l12 18-9 42H19L10 20zM25 8l-8 13 7 35h16l7-35-8-13zM29 16h6v8h8v6h-8v17h-6V30h-8v-6h8z',
};
if (typeof module !== 'undefined') module.exports = SIGNS;
if (require.main === module) { const k = Object.keys(SIGNS), IC = eval(require('fs').readFileSync(__dirname + '/../../../art.js', 'utf8').match(/const IC = (\{[\s\S]*?\n\});/)[1].replace(/^/, '(') + ')'), old = ['shield', 'drop', 'flame', 'horn', 'boot', 'hound', 'eye', 'bolt', 'skull', 'quake'], all = [...k.map(i => [i, SIGNS[i]]), ...old.map(i => [i, IC[i]])];
  let s = ''; all.forEach(([n, d], i) => { const x = (i % 5) * 190, y = (i / 5 | 0) * 130; s += `<g transform="translate(${x + 10} ${y + 10})" fill="#ffe2a0"><path fill-rule="evenodd" transform="scale(1.4)" d="${d}"/><path fill-rule="evenodd" transform="translate(110 30) scale(.34)" d="${d}"/><text y="106" font-size="11" fill="#b3ad9c">${n}</text></g>`; });
  require('fs').writeFileSync(process.argv[2], `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="660"><rect width="960" height="660" fill="#0b1416"/>${s}</svg>`); }
