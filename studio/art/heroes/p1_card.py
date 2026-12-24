"""p1_card.py deckhand ... [final]: the front render over painted harbour dusk, bloom and sparks, 384x384 opaque"""
import sys,numpy as np; from PIL import Image,ImageFilter
O='/tmp/p1out/'; D='/home/claude/gravetide/assets/skill/'; Z=768
AIR=dict(deckhand=('#2a6a66','#0a1417',.3),bell=('#2f7a86','#0a1618',.7),lamp=('#7a4a22','#0c1416',.72),net=('#3a6a4a','#0a1614',.28),captain=('#35507e','#0a1119',.7))
def hx(h): return np.array([int(h[i:i+2],16)/255 for i in (1,3,5)],np.float32)
def fog(seed,n=6,sx=1,sy=1):
    r=np.random.RandomState(seed); a=np.zeros((Z,Z),np.float32)
    for i in range(n): k=2**(i+1); im=Image.fromarray(r.rand(max(2,int(k*sy))+2,max(2,int(k*sx))+2).astype(np.float32)).resize((Z,Z),Image.BICUBIC); a+=np.asarray(im)*.5**i
    a-=a.min(); return a/a.max()
def bl(a,s): 
    q=Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8)).resize((Z//4,Z//4),Image.BILINEAR).filter(ImageFilter.GaussianBlur(s/4)).resize((Z,Z),Image.BICUBIC); return np.asarray(q).astype(np.float32)/255
def card(n,fin):
    air,ink,gx=AIR[n]; air,ink=hx(air),hx(ink); sd=sum(map(ord,n)); Y,X=np.mgrid[0:Z,0:Z].astype(np.float32)/Z; f=fog(sd,6,1.4,.8); d=np.exp(-(((X-gx)/.5)**2+((Y-.38)/.42)**2)); b=ink+(air*1.25-ink)*np.clip(d*(.35+.95*f),0,1)[...,None]
    r=np.random.RandomState(sd); hz=.6; b*=np.where(Y>hz,.72,1)[...,None]; b+=np.exp(-((Y-hz)/.006)**2)[...,None]*air*.35
    for i in range(11): # far harbour lamps and their reflections
        x=r.rand(); y=hz-.015-r.rand()*.08; s=r.uniform(.004,.011); g=np.exp(-((X-x)**2+(Y-y)**2)/s**2)*.9+np.exp(-((X-x)**2+(Y-y)**2)/(s*4)**2)*.25+np.exp(-((X-x)/(s*1.3))**2-((Y-(2*hz-y)-.05)/.06)**2)*.3*(Y>hz); b+=g[...,None]*hx('#ffb45a')*r.uniform(.5,1)
    st=fog(sd+3,5,.5,10); b+=((Y>hz)*np.clip(st-.55,0,1)*.45)[...,None]*air
    im=Image.open(f'{O}c_{n}_c.png').convert('RGBA').resize((Z,Z),Image.LANCZOS); A=np.asarray(im).astype(np.float32)/255; h=np.asarray(Image.fromarray(np.load(f'{O}c_{n}_c.npz')['h']).resize((Z,Z),Image.BICUBIC)).astype(np.float32)/255; a=A[...,3:]; c=A[...,:3]
    k=np.clip((c[...,0]-.74)/.2,0,1)*np.clip((c[...,0]-c[...,2])/.1-.3,0,1); c[...,2]*=1-k*.55; c[...,1]*=1-k*.12
    c=c**.82; c=c+(c*c*(3-2*c)-c)*.35; m=c.mean(-1,keepdims=True); c=np.clip(m+(c-m)*1.12,0,1); c=c*(1-.55*np.clip((Y-.78)/.22,0,1))[...,None]+ink*(.55*np.clip((Y-.78)/.22,0,1))[...,None]
    b=1-(1-np.clip(b,0,1))*(1-h*.95); o=b*(1-a)+(1-(1-c)*(1-h*.4))*a; br=np.clip(o-.68,0,1)*2.2; o=1-(1-np.clip(o,0,1))*(1-bl(br,14)*.4)*(1-bl(br,46)*.45)
    for i in range(34): # embers and spray
        x,y=r.rand(2); s=r.uniform(.0012,.0032); g=np.exp(-((X-x)**2+(Y-y)**2)/s**2)+.25*np.exp(-((X-x)**2+(Y-y)**2)/(s*4)**2); o=1-(1-o)*(1-g[...,None]*hx('#ffc27a')*r.uniform(.25,.9))
    v=1-.55*np.clip(np.hypot((X-.5)*1.1,(Y-.45))-.32,0,1)/.45; o=o*v[...,None]; o=.018+np.clip(o,0,1)*.982; out=Image.fromarray((np.clip(o,0,1)*255).astype(np.uint8)).resize((384,384),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1,60,1)); out.save(f'{O}card_{n}.png')
    if fin: out.save(f'{D}cr_{n}.webp',quality=88,method=6)
for n in sys.argv[1:]:
    if n!='final': card(n,'final' in sys.argv)
