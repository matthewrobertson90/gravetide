cd /home/claude/studio/harbour
for a in "$@"; do set -- ${a//:/ }; timeout 1500 python3 props.py $1 $2 $3 > raw/log_$1.txt 2>&1; grep -E "^OK|Error|error" raw/log_$1.txt | tail -2; done
echo done
