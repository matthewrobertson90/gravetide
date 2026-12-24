"""One light for every room, portrait and chart (BRAND.md, One world). Reads studio/art/orig, writes assets.
python3 regrade.py rooms|faces|charts [name]"""
import cv2,sys,os,numpy as np
from PIL import Image
G='/home/claude/gravetide/'; O=G+'studio/art/orig/'
lab=lambda hexs:cv2.cvtColor(np.float32([[[int(hexs[i:i+2],16)/255 for i in (1,3,5)]]]),cv2.COLOR_RGB2LAB)[0,0]
INK,SALT,SHAL,LAMP,EMB,RIM=map(lab,('#0a1417','#f4ecdc','#78cfc4','#f3c677','#e08a3c','#9fd8e6'))
def rd(n):
    i=Image.open(O+n+'.webp'); return np.asarray(i.convert('RGB')).astype(np.float32)/255,(i.getchannel('A') if i.mode=='RGBA' else None)
def wr(rgb,p,q,alpha=None):
    i=Image.fromarray((np.clip(rgb+(np.random.default_rng(1).random(rgb.shape[:2])[...,None]-.5)/255,0,1)*255+.5).astype(np.uint8))
    if alpha is not None: i.putalpha(alpha)
    i.save(G+'assets/'+p+'.webp',quality=q,method=6); print(p,os.path.getsize(G+'assets/'+p+'.webp')//1024,'KB')
ss=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def soft(m,s):
    h,w=m.shape[:2]; q=cv2.resize(m,(w//4,h//4),interpolation=cv2.INTER_AREA); return cv2.resize(cv2.GaussianBlur(q,(0,0),s/4),(w,h),interpolation=cv2.INTER_LINEAR)
def split(rgb): L=cv2.cvtColor(rgb,cv2.COLOR_RGB2LAB); return L[...,0],L[...,1],L[...,2]
def join(L,a,b): return np.clip(cv2.cvtColor(np.dstack([L,a,b]).astype(np.float32),cv2.COLOR_LAB2RGB),0,1)
mix=lambda a,b,t:a+(b-a)*t
def floor(L,a,b,hi=26):
    "shadows fall to ink: darkest value is ink's, and the darker it is the more it takes ink's colour"
    t=1-ss(L,4,hi); L2=np.maximum(L,0)*(1-INK[0]*.9/100)+INK[0]*.9*np.exp(-L/9); return L2,mix(a,INK[1],t),mix(b,INK[2],t)

def room(n):
    f,_=rd('place_'+n); h,w=f.shape[:2]; L,a,b=split(f); tree='tree' in n
    if n=='treewindow':
        L,a,b=floor(L*.97,a*.7,b*.7-3.5*(1-ss(np.hypot(a,b),6,22)),24); return wr(join(L,a,b),'place/'+n,82)
    hot=ss(L,58,82)*ss(b,8,30); g=np.clip(soft(hot,w*.035)*2.2+soft(hot,w*.12)*2.6,0,1)
    if tree: g=np.maximum(g,.35*ss(b,8,26))
    warm=ss(b,2,12); cool=1-warm
    # wood and brass lose their orange unless the lantern is on them
    k=.5+.55*g; a1=a*k*.86; b1=b*k
    # what the lantern does light is one amber, never yellow-green
    t=g*warm; C=np.hypot(a1,b1); hue=np.arctan2(LAMP[2]*.45+EMB[2]*.55,LAMP[1]*.45+EMB[1]*.55); a1=mix(a1,C*np.cos(hue),t*.8); b1=mix(b1,C*np.sin(hue),t*.8)
    # green and teal turn to the cold blue before dawn
    C=np.hypot(a,b); ca,cb=-.34,-.94
    if tree: ca,cb=-.72,-.69
    a1=mix(a1,C*ca*.62,cool); b1=mix(b1,C*cb*.62,cool)
    # faint sky light from the upper right, on everything the lantern does not reach
    yy,xx=np.mgrid[0:h,0:w].astype(np.float32); sky=np.exp(-(((xx/w-.95)/.7)**2+((yy/h)/.6)**2))*(1-g)*ss(L,8,40)
    b1-=5.5*sky; a1-=1.2*sky; L1=L*(1.04-.06*(1-g)*warm)+2.2*sky
    wr(join(*floor(L1,a1,b1,30)),'place/'+n,80)

ACC={'pyre':'#ff5a34','storm':'#ffd24a','reaver':'#ff3a2c','binder':'#a184ff','stalker':'#7dff5a'}
def face(n):
    f,_=rd('ui_portrait_'+n); h,w=f.shape[:2]; L,a,b=split(f); C=np.hypot(a,b)
    # figure: where there is sculpted detail, filled and tidied by grabCut
    d=L-cv2.GaussianBlur(L,(0,0),3); e=np.sqrt(cv2.GaussianBlur(d*d,(0,0),5))
    m=np.full((h,w),cv2.GC_PR_BGD,np.uint8); m[e>2.6]=cv2.GC_PR_FGD; m[e<.9]=cv2.GC_PR_BGD
    m[int(h*.45):int(h*.95),int(w*.36):int(w*.64)]=cv2.GC_FGD; m[int(h*.86):,int(w*.1):int(w*.9)]=cv2.GC_FGD; m[:8]=cv2.GC_PR_BGD
    cv2.setRNGSeed(3); cv2.grabCut((f[...,::-1]*255).astype(np.uint8).copy(),m,None,np.zeros((1,65)),np.zeros((1,65)),4,cv2.GC_INIT_WITH_MASK)
    fg=((m==1)|(m==3)).astype(np.uint8); k=np.ones((5,5),np.uint8); fg=cv2.morphologyEx(cv2.morphologyEx(fg,cv2.MORPH_OPEN,np.ones((3,3),np.uint8)),cv2.MORPH_CLOSE,k); cn,cl,cs,_=cv2.connectedComponentsWithStats(fg); fg=(np.where(cs[:,4]>1500,1,0)[cl]*(cl>0)).astype(np.float32); F=cv2.GaussianBlur(fg,(0,0),2)
    # sky trapped between horns, spokes and claws is still sky
    yy,xx=np.mgrid[0:h,0:w]; core=(yy>h*.66)|((np.abs(xx/w-.5)<.17)&(yy>h*.34)); trap=(1-ss(e,1.0,2.4))*(~core)*(1-ss(L,46,60)); F*=1-cv2.GaussianBlur(trap.astype(np.float32),(0,0),3)
    if n=='stalker': F*=1-ss(xx/w,.70,.80)*(1-ss(yy/h,.62,.76))
    acc=lab(ACC[n]); u=acc[1:]/np.hypot(*acc[1:]); al=np.clip((a*u[0]+b*u[1])/np.maximum(C,1),0,1)
    lit=ss(L,48,70)*ss(C,30,55)*ss(al,.75,.95); spark=ss(L-cv2.GaussianBlur(L,(0,0),12),7,22)*ss(al,.55,.85)*ss(C,5,14)*(1-F); gl=np.clip(soft(lit,34)*1.5,0,1)
    if '-m' in sys.argv: cv2.imwrite(f'/tmp/w/m_{n}.png',np.hstack([F,lit,gl])*255)
    keep=np.clip(F*.8+lit+gl*.75,0,1)
    # haze behind: blue-black air, a little of the class colour only near its light
    La=L*mix(.72,1.09,keep); air=np.array([-3,-9]); aa=mix(air[0]*ss(L,3,30)+a*.24,a,keep); bb=mix(air[1]*ss(L,3,30)+b*.24,b,keep)
    # unlit metal, cloth and bone share one patina; the accent stays pure
    q=F*(1-lit)*(1-gl*.6); aa=mix(aa,aa*.95,q); bb=mix(bb,bb*.95-1.5,q)
    # the cold rim: every blue-green highlight on the figure becomes the same blue-white
    aa=mix(aa,acc[1]*.8,spark*.85); bb=mix(bb,acc[2]*.8,spark*.85); r=F*(1-lit)*ss(L,30,58)*ss(-b,-6,6)*(1 if n!='binder' else ss(-a,-3,4)); 
    if n=='stalker': r=np.maximum(r,F*(1-lit)*ss(L,30,58)*ss(-a,6,16)*(1-gl))
    # and a thin new one along the right hand edges, where the art has little
    S=cv2.GaussianBlur(fg,(0,0),2.2); gx=cv2.Sobel(S,cv2.CV_32F,1,0); gy=cv2.Sobel(S,cv2.CV_32F,0,1); ed=np.clip((-gx*.85+gy*.5)*2.2,0,1)*F*(1-lit); ed*=.35+.65*ss(L,6,30)
    La=La+5*r+15*ed; t=np.clip(r*.85+ed*.7,0,1); aa=mix(aa,RIM[1]*.95,t); bb=mix(bb,RIM[2]*1.15,t)
    wr(join(*floor(La,aa,bb,20)),'ui/portrait_'+n,86)

def chart(n,p,q):
    f,al=rd(n); L,a,b=split(f); h,w=L.shape
    land=ss(cv2.GaussianBlur(b,(0,0),3.5),4,14); pap=ss(b,4,18); line=ss(L-cv2.GaussianBlur(L,(0,0),7),6,20)
    big=(cv2.GaussianBlur(b,(0,0),9)>9).astype(np.uint8); nn,lb,st,_=cv2.connectedComponentsWithStats(big); ok=np.zeros(nn,np.uint8); ok[1:]=(st[1:,4]>2600); 
    M=ok[lb]; cx=w*np.array([.5,.635,.29,.80]); cy=h*np.array([.5,.235,.735,.80]); yy,xx=np.mgrid[0:h,0:w]
    for x,y,rr in zip(cx,cy,(.11,.09,.05,.045)): M[np.hypot(xx-x,yy-y)<rr*w]=0
    k=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(23,23)); band=cv2.GaussianBlur((cv2.dilate(M,k)-cv2.erode(M,k)).astype(np.float32),(0,0),3)
    e=int(w*.055); band[:e]=band[-e:]=0; band[:,:e]=band[:,-e:]=0
    # sea to blue-black, paper and its lines to salt, coasts to shallows
    s1=1-pap; Ls=5+L*.50; La=mix(L*.80+2,Ls,s1); La+=line*pap*9
    aa=mix(SALT[1]+a*.14,-3.2+a*.12,s1); bb=mix(SALT[2]*.75+b*.15,-7.5+b*.18,s1)
    c=np.clip(band*line*1.25,0,1); La=mix(La,np.maximum(La,58+L*.12),c); aa=mix(aa,SHAL[1]*.8,c); bb=mix(bb,SHAL[2]*1.0,c)
    # shoals: a breath of the same colour in the water beside the land
    sh=soft(M.astype(np.float32),26)*s1; La+=6*sh; aa-=6*sh; bb-=1*sh
    wr(join(*floor(La,aa,bb,18)),p,q,al)

if __name__=='__main__':
    k=sys.argv[1]; only=[x for x in sys.argv[2:] if x[0]!='-']
    if k=='rooms':
        for n in only or [r+s for r in 'locker cardtable market office ledger mirror treefloor'.split() for s in ('','_w')]+['treewindow']: room(n)
    if k=='faces':
        for n in only or ACC: face(n)
    if k=='charts': chart('harbour_seachart','harbour/seachart',84); chart('bio_atlas','bio/atlas',84)
