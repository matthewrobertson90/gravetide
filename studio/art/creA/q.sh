#!/bin/bash
# q.sh "husk.py a" "hound.py" ... runs one after another, detached
cd /home/claude/studio/creA; for j in "$@"; do echo "== $j" >>q.log; OMP_NUM_THREADS=2 python3 $j 2>&1 | grep -E "^\[|bbox|Error|error|Trace|File" >>q.log; done; echo ALLDONE >>q.log
