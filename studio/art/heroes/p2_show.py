"""p2_show.py name ...: published pictures, both poses, big and at 70 px beside monsters"""
import sys; from PIL import Image
D='/home/claude/gravetide/assets/mon/'; N=sys.argv[1:]; s=460; W=Image.new('RGB',(s*4+20,(s+5)*((len(N)+1)//2)),'#16252a')
def put(n,x,y,z): i=Image.open(D+n+'.webp').convert('RGBA').resize((z,z),Image.LANCZOS); W.paste(i,(x,y),i)
for k,n in enumerate(N):
    x=(k%2)*2*s; y=(k//2)*(s+5); put(n,x,y,s); put(n+'_a',x+s,y,s)
    for j,m in enumerate((n,n+'_a','h_reaver','husk')): put(m,x+s-150+j*75,y+2,70)
W.save('/tmp/p2out/show.png')
