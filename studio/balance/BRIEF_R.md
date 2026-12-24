# Brief for the refining engineers
Read studio/balance/BUILD5.md (how to work in the same tree as others: small exact edits, no git, no agents), ROUND2.md (what is already changed), your class's B_ paper (the criticism you answer), its C_ paper (what was built and why), and cls_<class>.js. The person who criticised will play it again and say whether it is better.
1. Go through the B paper line by line. For each criticism that is about your class or its items: fix it, or say in one line why not. Prefer the change a player feels over the change that is easy. Cut what is dull; a class with fewer, better things is better.
2. Your class's turn must not look alike by map 8. Make sure there are three moments in the first 15 maps when the class changes how it plays (a new rule, a new kind of card, a choice between two ways), not only bigger numbers. At least two really different builds from tier 4, each with a Named item that can be offered at the first tier 4 boss and at least one keystone or class point that makes it.
3. The opener should be a good start, not the end of the fight: nothing in your class may take more than about half a pack's whole life in the first turn on a typical character of the tier, and nothing more than a third of a boss in one turn.
4. Play by hand in the lab: maps 1 to 8 in order, really, then one map at 8 and one at 12.
5. Measure with /tmp/tune.js (`node /tmp/tune.js 5,8,12,16 6 1 1` runs all classes; copy it and cut it to yours) against ROUND2's targets, tuning your own numbers.
6. Update your class's test file, the texts in data.js, and the ART list.
Write studio/balance/R2_<CLASS>.md (under 700 words): criticism, answer, measurement. Reply in under 200 words.
