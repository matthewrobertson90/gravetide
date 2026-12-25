#!/bin/bash
# prev.sh p|l scale samples : a small picture of one framing, lit beside dark, in /tmp/art_down/s_p.png
cd "$(dirname "$0")"; [ -z "$ONLY" ] && python3 down.py $1 $2 $3 2>&1 | grep -E "^(build|[pl]_)|Error|error"; NOBPY=1 python3 down.py $1 $2 >/dev/null
python3 -c "
from PIL import Image
v='$1'; a=[Image.open(f'/tmp/art_down/out/down_{v}{n}.png') for n in ('','_dark')];w,h=a[0].size; p=v=='p'
S=Image.new('RGB',(w*2+10,h) if p else (w,h*2+10));S.paste(a[0],(0,0));S.paste(a[1],(w+10,0) if p else (0,h+10));k=min(1.5,1500/max(S.size)) if max(S.size)<1500 else 1500/max(S.size);S.resize((int(S.width*k),int(S.height*k)),3).save(f'/tmp/art_down/s_{v}.png')"
