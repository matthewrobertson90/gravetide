#!/bin/bash
# wait for my other Blender job, then run
while pgrep -f "^python3 (all|inks|b6|b7).py" >/dev/null; do sleep 3; done; "$@"
