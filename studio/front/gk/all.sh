cd /home/claude/studio/front/gk
timeout 700 python3 -u play.py storm 1280x800,mouse,fast follow 500 > /tmp/gp_wide.txt 2>&1
timeout 800 python3 -u play.py stalker 390x780 follow 700 > /tmp/gp_full.txt 2>&1
