# ls.sh cols px names...  contact sheet of letters
cd /home/claude/studio/letters/out; c=$1; p=$2; shift 2; python3 - $c $p "$@" <<'P'
import sys
from PIL import Image,ImageDraw
c,p=int(sys.argv[1]),int(sys.argv[2]); n=sys.argv[3:]; h=p*3//4; S=Image.new('RGB',(c*(p+4),-(-len(n)//c)*(h+4)))
for i,k in enumerate(n):
    try: S.paste(Image.open(k+'.png').convert('RGB').resize((p,h),Image.LANCZOS),(i%c*(p+4),i//c*(h+4))); ImageDraw.Draw(S).text((i%c*(p+4)+4,i//c*(h+4)+3),k,fill='white')
    except FileNotFoundError: pass
S.save('../a.png')
P
