# Gravetide
The sea keeps what it takes, and you walk out at low tide to steal it back.

A single-player card game that plays like an action RPG endgame. No build step: open `index.html` through any web server, or turn on GitHub Pages for this repository (Settings, Pages, deploy from branch, root).

- `data.js`, `items_data.js`, `tree_data.js` and `endgame_data.js` hold content and numbers. `engine.js`, `items.js` and `endgame.js` hold the rules. `harbour.js` and `tree.js` are the endgame and passive tree screens, `battle.js` WebGL battlefield, `ui.js` interface, `audio.js` generated sound and music.
- `tests/` run with Node, for example `node tests/rules.js` and `node tests/fuzz.js`.
- Progress saves in the browser. Hero, Back up save gives a code that moves it to another device or to the Claude version.
- Credits are in `CREDITS.md`.
