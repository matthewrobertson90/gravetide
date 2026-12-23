#!/bin/bash
# run.sh script pose px samples
cd /home/claude/studio/bossB; timeout 540 python3 "$@" > /tmp/bossB_$1.log 2>&1; grep -v -E "Fra:|Saved|Time:|^$|render  |Info" /tmp/bossB_$1.log | tail -15
