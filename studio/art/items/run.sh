#!/bin/bash
# run.sh mode mod1,mod2 names sheet : four items per process so the Blender slot is given back often
cd /home/claude/studio/items; IFS=, read -ra A <<< "$3"
for ((i=0;i<${#A[@]};i+=${N:-16})); do n=$(IFS=,; echo "${A[*]:i:${N:-16}}"); python3 go.py $1 $2 $n 2>&1 | grep --line-buffered -v "Fra:\|Saved\|^$\|Time:\|Read blend\|WARN"; done
D=prev; [ $1 = f ] && D=final; python3 sh.py $D/${5:-item} sheets/$4.png ${3//,/ }; echo SHEETDONE
