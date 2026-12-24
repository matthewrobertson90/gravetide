#!/bin/bash
# all.sh "council i" "dredge a" ...  final build then 4 bands, each step under 9 minutes; log /tmp/b1/all.log ends in END
cd /home/claude/gravetide/studio/art/roster_b1; L=/tmp/b1/all.log; : > $L
for j in "$@"; do set -- $j; ./go.sh $1 $2 final >> $L 2>&1; for b in $(echo ${3:-1,0,2,3} | tr , ' '); do timeout 530 python3 bands.py b_$1 $2 $b s40 2>&1 | grep -E "^band|Err" >> $L; done; done; echo END >> $L
