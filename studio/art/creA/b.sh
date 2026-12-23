#!/bin/bash
cd /home/claude/studio/creA; OMP_NUM_THREADS=2 python3 batch.py "$@" 2>&1 | grep -vE "^[0-9][0-9]:|^Fra|^$" > q.log
