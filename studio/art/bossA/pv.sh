#!/bin/bash
# pv.sh script name pose px samples flags
cd /home/claude/studio/bossA; timeout 550 python3 $1.py $3 p ${4:-512} ${5:-16} $6 2>&1 | grep -v "^Fra\|Saved" | tail -12
