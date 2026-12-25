"""crew cards, 6.0: the figure out of the dark, a little haze behind it, its own lamp. No Blender. card6.py name ... [final]
Pictures: AAA_SET=CARD python3 p1_crew.py <name> c final | p2_crew.py <name> c final | v5/decoy.py decoy c final"""
import sys,os,numpy as np,cv2; from PIL import Image,ImageFilter
Z=768; D='/home/claude/gravetide/assets/skill/'; Y,X=np.mgrid[0:Z,0:Z].astype(np.float32)/Z
def hx(h): return np.array([int(h[i:i+2],16)/255 for i in (1,3,5)],np.float32)
def bl(a,s): return cv2.resize(cv2.GaussianBlur(cv2.resize(a,(Z//4,Z//4),interpolation=cv2.INTER_AREA),(0,0),s/4),(Z,Z),interpolation=cv2.INTER_CUBIC)
def fog(seed,n=6,sx=1.5,sy=.7):
    r=np.random.RandomState(seed); a=np.zeros((Z,Z),np.float32)
    for i in range(n): k=2**(i+1); a+=cv2.resize(r.rand(int(k*sy)+3,int(k*sx)+3).astype(np.float32),(Z,Z),interpolation=cv2.INTER_CUBIC)*.55**i
    a-=a.min(); return a/a.max()
KEYC=dict(gunner=1.2,deckhand=1.45,net=1.4,echo=1.4,powder=1.25,bell=1.2,lamp=1.1,decoy=1.1)
def load(n):
    f1,f2=f'/tmp/p1out/c_{n}_c.png',f'/tmp/p2out/cr_{n}.png'; f=f1 if os.path.exists(f1) else f2
    A=np.asarray(Image.open(f).convert('RGBA').resize((Z,Z),Image.LANCZOS)).astype(np.float32)/255; z=np.load(f[:-4]+'.npz')
    if 'h' in z: h=cv2.resize(z['h'].astype(np.float32)/255,(Z,Z),interpolation=cv2.INTER_CUBIC)
    else:
        h=np.zeros((Z,Z,3),np.float32)
        for x,y,r,R,G,B,st in z['L']: d=np.hypot(X-x,Y-y)/r; h=1-(1-h)*(1-np.clip((np.exp(-(d*1.9)**2)*.7+np.exp(-(d*4.5)**2)*.2)[...,None]*np.array([R,G,B],np.float32)*st,0,1))
    return A,np.clip(h,0,1)
def card(n,fin):
    A,h=load(n); a=A[...,3:]; c=A[...,:3]; sd=sum(map(ord,n)); f=fog(sd); f2=fog(sd+5,5,1,1)
    b=np.ones((Z,Z,3),np.float32)*hx('#07090b'); d=np.exp(-(((X-.72)/.42)**2+((Y-.26)/.40)**2)); b+=(hx('#4a525a')*.95)*(d*(.22+.95*f**1.5))[...,None]; b+=hx('#2a2d30')*(np.exp(-((X-.2)/.4)**2-((Y-.75)/.35)**2)*f2*.35)[...,None]+hx('#6a3a18')*(np.exp(-((X-.02)/.34)**2-((Y-.62)/.36)**2)*(.25+.6*f2)*.55)[...,None]
    w=h.max(-1,keepdims=True); b=b+h*(.30+.55*f[...,None])*.8                                     # their lamp in the haze
    k=np.clip((c[...,0]-.74)/.2,0,1)*np.clip((c[...,0]-c[...,2])/.1-.3,0,1); c[...,2]*=1-k*.5; c[...,1]*=1-k*.12
    c=1-(1-np.clip(c,0,1))**KEYC.get(n,1); c=c+(c*c*(3-2*c)-c)*.18; m=c.mean(-1,keepdims=True); c=np.clip(m+(c-m)*.96,0,1); foot=np.clip((Y-.70)/.30,0,1)[...,None]; c=c*(1-.72*foot)
    c=1-(1-c)*(1-h*.16); o=b*(1-a)+c*a; o=o+bl(np.clip(o-.75,0,1)*1.6,16)*.35
    r=np.random.RandomState(sd)
    for i in range(16): x,y=r.rand(2); s=r.uniform(.0009,.002); o+=np.exp(-((X-x)**2+(Y-y)**2)/s**2)[...,None]*hx('#ffd8a8')*r.uniform(.1,.45)
    v=1-.6*np.clip(np.hypot((X-.5)*1.05,Y-.44)-.34,0,1)/.45; o=np.clip(o*v[...,None],0,1); o=.012+o*.988
    im=Image.fromarray((o*255+r.rand(Z,Z,1)*1).clip(0,255).astype(np.uint8)).resize((384,384),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1,45,1)); im.save(f'/tmp/art/crew_{n}.png')
    if fin: im.save(f'{D}cr_{n}.webp',quality=90,method=6)
if __name__=='__main__': [card(n,'final' in sys.argv) for n in sys.argv[1:] if n!='final']
