#!/bin/bash
# w.sh name : wait for that job, show its log
until grep -q DONE /tmp/q_$1.log 2>/dev/null; do sleep 2; done; cat /tmp/q_$1.log
