#!/bin/bash
cd /home/claude/studio/place
while pgrep -f "^python3 (all|inks|b6|b7).py" >/dev/null || pgrep -f "q.sh python3 inks" >/dev/null; do sleep 4; done
python3 b6.py .4 16 2>&1 | grep -E "waited|Error|line|DONE"; NOBPY=1 python3 b6.py .4 16 save
python3 b7.py .4 16 2>&1 | grep -E "waited|Error|line|DONE"; NOBPY=1 python3 b7.py .4 16 save
python3 all.py .8 28 slipway:p,locker:p,cardtable:p,charttable:p,treefloor:p,mirror:p,office:p,market:p,ledger:p now 2>&1 | grep --line-buffered -v -E '^(Fra|Saved|Time|$|Blender)|Saved:|^ Time'
python3 all.py .75 28 slipway:w,locker:w,cardtable:w,charttable:w,treefloor:w,mirror:w,office:w,market:w,ledger:w now 2>&1 | grep --line-buffered -v -E '^(Fra|Saved|Time|$|Blender)|Saved:|^ Time'
echo ALLDONE
