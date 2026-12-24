# Brief for a class engineer
You build one class of Gravetide 5.0 from its expert's paper. Read studio/balance/BUILD5.md first (rules of working together, targets), then studio/fight/WORLD.md, DECISION5.md, your class's A_ and R1_ papers, and crew.js as the model of how rules are written here.
1. Build the whole of section 3 of the A paper ("My class") and its items (section 4), except where BUILD5 or DECISION5 says otherwise, or where playing shows it is wrong: you may change numbers and drop or improve ideas, and you say so. The aim is a class whose play is a set-up, a pay-off and a place to stand, that comes online in clear steps (section 5), and that is a joy.
2. Starting kit and first ten levels: one new thing at a time. The first map must be playable with 2 kinds of card and no reading.
3. Every signature number the player needs must be readable by the interface: extend `C.sig()` for your class (keep it a small plain object), and emit events for what should be seen, `{t:'fx', k:'<name>', y, c, ...}`; list them at the top of your cls file so that the graphics engineer can draw them.
4. Descriptions in data.js say exactly what happens, in plain words, short enough for a card or a small sheet, numbers from the data.
5. New skills, crew, items need pictures: list what is needed at the end of your cls file as comments `// ART: id, what it shows`. Until they exist reuse an existing picture's name.
6. The bots must be able to play it: teach V.think (tests/value.js) or BOARD.tactics the one or two decisions that matter to your class, in a function `X.botHint` in your file if you can.
7. Play it by hand in the lab: levels 1 to 10 in order, then tiers 5, 8, 12, 16 with two builds. Then measure against the targets with the bots and tune your class's own numbers (not the monsters).
Write what you built, what you dropped and why, and the measurements into studio/balance/C_<CLASS>.md (under 900 words), and reply in under 250 words.
