#!/bin/bash
# wait.sh log : until ALLDONE or 9 minutes
for i in $(seq 1 105); do grep -q ALLDONE /home/claude/studio/uniqA/log_$1.txt && break; sleep 5; done; grep -E "done|FAIL|Error|ALLDONE" /home/claude/studio/uniqA/log_$1.txt
