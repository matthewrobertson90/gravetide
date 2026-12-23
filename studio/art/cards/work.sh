#!/bin/bash
# drains queue.txt from the top, three heroes per process, never more than one Blender of ours alive
cd /home/claude/studio/cards; exec 9>/tmp/cards_work.lock; flock -n 9 || exit
while pgrep -f "python3 run.py" >/dev/null; do sleep 2; done
while [ -s queue.txt ]; do L=$(head -3 queue.txt | tr '\n' ' '); sed -i 1,3d queue.txt; timeout 2400 python3 run.py $L 2>&1 | grep --line-buffered -v "^Fra\|Saved\|Time:\|^$" >> wip/work.log; done; echo "QUEUE EMPTY" >> wip/work.log
