# run.sh name args... : one sitting in the background, output to /tmp/gp_name.txt
n=$1; shift; cd /home/claude/studio/front/gk; setsid nohup timeout 900 python3 -u play.py "$@" > /tmp/gp_$n.txt 2>&1 &
