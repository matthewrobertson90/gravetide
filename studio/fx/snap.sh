#!/bin/bash
# a still copy of the game to test against while others are editing; drafts of unfinished creatures stand in until the real files land
G=/home/claude/gravetide; S=/home/claude/studio/fx/site; mkdir -p $S/assets/mon; for f in $G/*.js; do node --check $f 2>/dev/null && cp $f $S/ || echo skip $f; done; cp $G/*.css $S/ 2>/dev/null; cp $G/index.html $S/
for d in $G/assets/*/; do n=$(basename $d); [ $n = mon ] || ln -sfn $d $S/assets/$n; done; cp -u $G/assets/mon/*.webp $S/assets/mon/; cp $G/assets/mon/r_*.webp $G/assets/mon/b_harbour*.webp $S/assets/mon/ 2>/dev/null; true
