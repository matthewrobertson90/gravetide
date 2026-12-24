#!/bin/bash
for i in $(seq 260); do grep -q '^DONE' /tmp/qb_$1.log 2>/dev/null && break; sleep 2; done; grep -v "^Fra\|^Saved\|^ Time\|^$\|^Read" /tmp/qb_$1.log | tail -25
