import sys
from PIL import Image
AST='/home/claude/gravetide/assets/ui/'; ns=sys.argv[2:]; z=float(sys.argv[1]); I=[Image.open(AST+n+'.webp').convert('RGBA') for n in ns]; I=[i.resize((int(i.width*z),int(i.height*z)),Image.LANCZOS) for i in I]; W=1400; x=y=mh=0; pos=[]
for i in I:
    if x+i.width>W: x=0; y+=mh+12; mh=0
    pos.append((x,y)); x+=i.width+12; mh=max(mh,i.height)
o=Image.new('RGBA',(W,y+mh),(22,66,72,255))
for i,p in zip(I,pos): o.alpha_composite(i,p)
o.convert('RGB').save('/tmp/prev.png')
