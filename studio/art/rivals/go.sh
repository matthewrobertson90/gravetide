#!/bin/bash
# go.sh name [final]  builds i and a, then posts a sheet
cd /home/claude/studio/rivals; n=$1; shift
for p in ${POSES:-i a}; do timeout 540 python3 $n.py $p "$@" 2>&1 | grep -v -E "^(Fra|Saved|Time|$)|render  *\|" | tail -12; done
python3 $n.py post "$@" 2>&1 | tail -4
