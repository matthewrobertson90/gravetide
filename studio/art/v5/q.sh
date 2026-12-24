#!/bin/bash
# one Blender job at a time: lines of /tmp/v5/queue are run in order, output to /tmp/v5/q.log
cd /tmp/v5; exec 9>/tmp/v5/q.lock; flock -n 9 || exit
while pgrep -f "v5/cards5.py" >/dev/null; do sleep 2; done
while true; do L=$(head -1 queue 2>/dev/null); [ -z "$L" ] && { sleep 3; continue; }; sed -i 1d queue; echo "> $L $(date +%T)" >> q.log; (cd /home/claude/gravetide/studio/art/v5; timeout 1500 bash -c "$L" 2>&1 | grep --line-buffered -v "^Fra\|Saved\|Time:\|^$\|Deprecat\|Warning" >> /tmp/v5/q.log); done
