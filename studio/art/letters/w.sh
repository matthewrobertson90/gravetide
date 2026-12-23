# wait until N "ok" lines containing pattern exist after mark
cd /home/claude/studio/letters; for i in $(seq 56); do n=$(cat log log2 | grep -cE "^ok ($1)$"); [ $n -ge $2 ] && break; sleep 10; done; echo "$n ok"; grep -hE "FAIL" log log2 | tail -3; head -2 queue.txt; uptime
