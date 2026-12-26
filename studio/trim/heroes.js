// node studio/trim/heroes.js > out.js : the fair heroes of the page, made by par() in tests/value.js, one for each class and depth. Level, gear, tree and gems are what a character usually has when that tier first feels fair
const R = __dirname + '/../../', V = require(R + 'tests/value.js'), T = require('./trim.js'), MAPS = require('./maps.js'), H = {};
for (const c of ['reaver', 'pyre']) { H[c] = {}; for (const t of Object.keys(MAPS)) { const h = JSON.parse(JSON.stringify(V.par(c, +t, 0, { v: 0 }))); h.bag = []; h.name = CLASSES[c].n; H[c][t] = h; } }
process.stdout.write('// made by studio/trim/heroes.js, do not edit\nconst TRIM_HEROES = ' + JSON.stringify(H) + ';\n');
