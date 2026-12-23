import sys,os
from PIL import Image
sys.path.insert(0,'/home/claude/studio/items')
# sheet.py out big cols files...
out,big,cols=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); f=[x for x in sys.argv[4:] if os.path.exists(x)]; n=len(f); r=-(-n//cols); h=None
a=[Image.open(x).convert('RGBA') for x in f]; H=round(big*a[0].height/a[0].width); S=Image.new('RGB',(cols*big,r*H+64),(20,46,50))
for i,m in enumerate(a):
    q=m.resize((big,H),Image.LANCZOS); S.paste(q,(i%cols*big,i//cols*H),q); q=m.resize((60,round(60*H/big)),Image.LANCZOS); S.paste(q,(i*62%(cols*big),r*H+2),q) if i*62<cols*big-60 else 0
S.save(out,quality=88)
