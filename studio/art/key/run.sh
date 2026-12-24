#!/bin/sh
# full rebuild, about 15 min on two cores
cd "$(dirname "$0")"; mkdir -p /tmp/key
python3 sky.py; python3 scene.py fig 100 32 figonly; python3 scene.py fa 150 32; python3 scene.py fb 150 32 nocrowd; python3 post.py fa fb final final; python3 save.py
