#!/bin/bash
# q.sh "name ia" "name2 a final" ...  one at a time (own lock), logs in /tmp/q_<name>.log ending in DONE
cd /home/claude/gravetide/studio/art/roster2; for j in "$@"; do echo queued > /tmp/q_${j%% *}.log; done
exec 9>/tmp/roster2a.lock; flock 9
for j in "$@"; do n=${j%% *}; ./run.sh $j > /tmp/q_$n.log 2>&1 9>&-; echo DONE >> /tmp/q_$n.log; done
