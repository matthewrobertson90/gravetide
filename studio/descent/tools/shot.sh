#!/bin/bash
# bash studio/descent/tools/shot.sh out.jpg WxH class steps...: pictures of the way down (steps as in studio/open/shot.py). The character is tier 5
cd "$(dirname "$0")/../../.."; o=$1; s=$2; c=$3; shift 3; rm -f $o
python3 studio/open/shot.py $o $s $c 5 "!js:(()=>{h.sea=5;h.maxTier=5;save()})()" "$@" 2>&1 | tail -8 | cut -c1-700
python3 -c "
from PIL import Image;import sys
a=Image.open('$o');k=min(1,1700/a.width);a.resize((int(a.width*k),int(a.height*k)),Image.LANCZOS).save('$o',quality=86)"
