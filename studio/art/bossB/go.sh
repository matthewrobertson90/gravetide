#!/bin/bash
# go.sh px samples script:pose ... : a fresh process per render so memory is returned each time; saves a posted webp to assets when SAVE=1
cd /home/claude/studio/bossB; : > log.txt; px=$1; smp=$2; shift 2
for j in "$@"; do echo "START $j" >> log.txt; python3 ${j%%:*}.py ${j##*:} $px $smp 2>&1 | grep --line-buffered -v -E "Fra:|Saved|Time:|^$|render  |Info|color_man" >> log.txt
if [ -n "$SAVE" ]; then python3 save.py ${j%%:*} ${j##*:} >> log.txt 2>&1; fi; done; echo BATCHDONE >> log.txt
