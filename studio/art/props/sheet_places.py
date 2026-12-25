"""python3 sheet_places.py out.jpg name ... : new props beside old ones, at 256 and at 80 px, on dark wet ground"""
import sys,os
from PIL import Image,ImageDraw,ImageFilter
H=os.path.dirname(os.path.abspath(__file__)); A=H+'/../../../assets/'; O=os.environ.get('PROPS_OUT','/tmp/props/out')+'/props/'; out,N=sys.argv[1],sys.argv[2:]
def ld(n):
    f=O+n+'_g.png'; w=A+f'prop/{n}.webp'
    return Image.open(f if os.path.exists(f) and '--webp' not in sys.argv and os.environ.get('RAW') else w).convert('RGBA')
c=min(5,len(N)); q=256; r=-(-len(N)//c); S=Image.new('RGB',(c*q,r*(q+84)),'#0b1518'); d=ImageDraw.Draw(S)
for i in range(r): y=i*(q+84); [d.line([(0,y+k),(c*q,y+k)],fill=(11+int(14*max(0,k-150)/106),21+int(20*max(0,k-150)/106),24+int(22*max(0,k-150)/106))) for k in range(q)]; d.rectangle([0,y+q,c*q,y+q+84],fill='#16282c')
for i,n in enumerate(N):
    im=ld(n); x,y=i%c*q,i//c*(q+84); t=im.resize((q,q),3); S.paste(t,(x,y),t); s=im.resize((80,80),3); S.paste(s,(x+20,y+q+2),s); s=im.resize((60,60),3); S.paste(s,(x+130,y+q+20),s)
S.save(out,quality=92)
