#!/bin/bash
# go.sh name poses [px256 final save] : one job at a time, detached; log in /tmp/qb_<name>.log
cd "$(dirname "$0")"; ( python3 run.py "$@" > /tmp/qb_$1.log 2>&1; echo DONE >> /tmp/qb_$1.log ) &
