#!/bin/bash
# go2.sh "furnace ia" "wheel ia final" : jobs one after another, never two at once
cd "$(dirname "$0")"; for j in "$@"; do n=${j%% *}; rm -f /tmp/qb_$n.log; done
( for j in "$@"; do n=${j%% *}; python3 run.py $j > /tmp/qb_$n.log 2>&1; echo DONE >> /tmp/qb_$n.log; done ) > /dev/null 2>&1 &
