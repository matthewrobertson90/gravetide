"""wet.py [ids] [outdir]: brings the eight battlefields into the light of the key art and lets the tide in.
Reads orig/N.webp, writes OUT/N.png and OUT/N.webp (never more than 1.08x the original's size). Numbers are 1600x1500 picture pixels."""
import cv2, sys, os, io, numpy as np
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__)); H,W=1500,1600; F=np.float32
yy,xx=np.mgrid[0:H,0:W].astype(F); INK=np.array([9,19,26],F)/255; SALT=np.array([226,231,226],F)/255; LAMP=np.array([255,176,92],F)/255
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)); lum=lambda c:c@np.array([.3,.58,.12],F); mix=lambda a,b,t:a+(b-a)*t
def blur(i,sx,sy=None):
    sy=sy or sx; k=max(1,int(min(sx,sy)/3)); s=cv2.resize(i,(W//k,H//k),interpolation=cv2.INTER_AREA) if k>1 else i; s=cv2.GaussianBlur(s,(0,0),sx/k,sigmaY=sy/k); return cv2.resize(s,(W,H),interpolation=cv2.INTER_CUBIC) if k>1 else s
rng=np.random.default_rng(5)
def tex(n=1024,o=6):
    t=np.zeros((n,n),F); a=1; s=0
    for i in range(o):
        g=rng.random((8<<i,8<<i)).astype(F); g=np.pad(g,2,mode='wrap'); q=n//(8<<i); t+=a*cv2.resize(g,None,fx=q,fy=q,interpolation=cv2.INTER_CUBIC)[2*q:2*q+n,2*q:2*q+n]; s+=a; a*=.55
    t/=s; return np.clip((t-t.mean())/(t.std()*4)+.5,0,1)
N1,N2=tex(),tex()
def noise(t,u,v): return cv2.remap(t,(u%1024).astype(F),(v%1024).astype(F),cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP)
def poly(p,at): p=np.array(p,F); return np.interp(at,p[:,0],p[:,1]).astype(F)
# hz level line; air the place's own colour; keep how much of it stays; foot where standing things meet the ground (x,y); L,R edges of the open ground (y,x)
# wet amount of water, bias where it lies; band strength and where it shows; tide height of the bright edge below the line; lights (x, y of flame, y of its foot, strength)
P={
0:dict(hz=503,air=(.60,.82,.76),keep=.74,haze=.72,foot=[(0,900),(200,800),(420,775),(620,690),(690,512),(980,512),(1040,650),(1190,690),(1260,900),(1600,1000)],L=[(500,0),(700,60),(800,170),(900,290),(1100,330),(1300,370),(1500,400)],R=[(500,1600),(620,1250),(700,1180),(800,1190),(900,1250),(1100,1290),(1250,1230),(1500,1290)],wet=1.0,bias=.06,band=.95,tide=62,lights=[(846,283,512,.8),(588,325,512,.0)],lit=(832,262,858,300)),
1:dict(hz=449,air=(.95,.55,.34),keep=.74,haze=.30,foot=[(0,1030),(140,1000),(360,745),(430,610),(740,605),(770,460),(1160,460),(1180,585),(1340,590),(1350,735),(1600,820)],L=[(450,0),(800,170),(1000,190),(1300,240),(1500,220)],R=[(450,1600),(750,1340),(850,1400),(1100,1330),(1500,1170)],wet=.86,bias=-.02,band=.62,tide=76,lights=[(975,165,455,.55),(362,520,745,.6),(1258,555,590,.6)]),
2:dict(hz=497,air=(.56,.72,.95),keep=.76,haze=.50,foot=[(0,1000),(230,900),(330,720),(600,610),(760,505),(880,505),(1010,590),(1120,640),(1300,780),(1400,850),(1600,1000)],L=[(500,740),(600,520),(850,330),(1000,180),(1500,0)],R=[(500,860),(600,1080),(850,1250),(950,1370),(1500,1500)],wet=.95,bias=.0,band=.9,xr=(560,1030),tide=108,lights=[(720,585,598,.5),(884,585,598,.5),(800,120,505,.0)]),
3:dict(hz=492,air=(.78,.64,.86),keep=.70,haze=.5,foot=[(0,1100),(250,900),(420,800),(560,640),(660,515),(960,515),(1060,600),(1200,760),(1350,850),(1600,900)],L=[(490,300),(600,440),(800,450),(950,350),(1200,300),(1500,270)],R=[(490,1300),(600,1060),(850,1200),(1000,1310),(1500,1280)],wet=.95,bias=.0,band=.72,tide=74,lights=[(1031,358,560,1.0)]),
4:dict(hz=500,air=(.93,.80,.60),keep=.62,haze=.78,foot=[(0,830),(150,745),(270,650),(420,625),(570,600),(680,530),(1200,530),(1370,600),(1450,720),(1600,720)],L=[(480,0),(800,90),(1000,140),(1500,140)],R=[(480,1600),(800,1450),(1100,1320),(1500,1300)],wet=.95,bias=.02,band=.85,tide=84,lights=[(664,206,560,1.2)],hang=(664,75,62)),
5:dict(hz=505,air=(.60,.84,.86),keep=.70,haze=.45,foot=[(0,900),(250,840),(340,760),(450,645),(560,640),(650,545),(960,520),(1000,610),(1130,655),(1250,785),(1400,880),(1600,950)],L=[(500,560),(650,500),(800,350),(1000,330),(1500,350)],R=[(500,1170),(650,1130),(850,1220),(1000,1270),(1200,1290),(1500,1200)],wet=.95,bias=.02,band=.85,tide=70,lights=[(655,218,560,1.2)],hang=(655,90,62),post=(622,566,78)),
6:dict(hz=505,air=(.66,.80,.80),keep=.55,gain=1.18,haze=.30,foot=[(0,870),(180,790),(400,650),(520,598),(700,592),(910,592),(1060,592),(1250,745),(1400,810),(1600,840)],L=[(590,560),(850,250),(1000,60),(1500,0)],R=[(590,1070),(800,1230),(1000,1400),(1500,1600)],wet=.95,bias=.0,band=.8,xr=(565,1035),tide=112,lights=[(800,300,592,.7),(603,335,592,.5),(962,365,592,.5)]),
7:dict(hz=499,air=(.58,.84,.79),keep=.66,haze=.42,foot=[(0,830),(230,800),(330,690),(540,680),(600,505),(930,505),(1120,770),(1200,720),(1600,780)],L=[(500,520),(700,330),(800,330),(1000,360),(1500,390)],R=[(500,1110),(750,1190),(1000,1270),(1300,1290),(1500,1270)],wet=1.0,bias=.02,band=.95,xr=(500,1130),tide=60,lights=[(572,522,680,.8),(1112,556,770,.9),(303,650,850,.5),(1004,249,520,1.0)],hang=(1004,118,62)),
}
def lantern(o,p):
    """hangs the game's own chain lantern (assets/fx/fore.webp, cell 5) in places that had no warm light"""
    a=np.array(Image.open(HERE+'/../../../assets/fx/fore.webp').convert('RGBA')).astype(F)/255; c=a[256:512,256:512]; ax=c[...,3].sum(0); x0,x1=np.where(ax>.5)[0][[0,-1]]; y0,y1=np.where(c[...,3].sum(1)>.5)[0][[0,-1]]; c=c[y0:y1+1,x0:x1+1].copy(); fl=ss(.62,.85,lum(c[...,:3]))[...,None]; c[...,:3]=mix(c[...,:3],np.array([1.12,.76,.36],F),fl)
    X,Y,w=p['hang']; k=w/c.shape[1]; c=cv2.resize(c,None,fx=k,fy=k,interpolation=cv2.INTER_AREA); h,wd=c.shape[:2]; X-=wd//2; al=c[...,3:]
    if 'post' in p:
        bx,by,ty=p['post']; m=np.zeros((H,W),np.uint8); pts=np.array([[bx+2*np.sin(t*7)+(6*t if t<1 else 6),mix(by,ty,t)] for t in np.linspace(0,1,24)]); 
        for (a0,b0),(a1,b1) in zip(pts,pts[1:]): cv2.line(m,(int(a0*8),int(b0*8)),(int(a1*8),int(b1*8)),255,11,cv2.LINE_AA,3)
        cv2.line(m,(int((bx-10)*8),int((ty+8)*8)),(int((p['hang'][0]+8)*8),int((ty+12)*8)),255,7,cv2.LINE_AA,3); cv2.line(m,(int((bx+8)*8),int((ty+46)*8)),(int((bx+28)*8),int((ty+12)*8)),255,5,cv2.LINE_AA,3)
        M=(m.astype(F)/255)[...,None]; g=np.array([.10,.085,.075],F)*(.7+.6*noise(N1,xx*9,yy*3))[...,None]; g=g+(LAMP*.30)*np.exp(-np.hypot(xx-p['hang'][0],yy-p['hang'][1]-120)/90)[...,None]; o=mix(o,g,M)
    R=o[Y:Y+h,X:X+wd]; o[Y:Y+h,X:X+wd]=R*(1-al)+c[...,:3]*np.array([.95,.85,.72],F)*al; return o
def make(i,out):
    p=P[i]; hz=p['hz']; o=np.array(Image.open(f'{HERE}/orig/{i}.webp').convert('RGB')); 
    # cleaner detail: smooth the compression and upscaling steps, keep the edges, then give the forms their bite back
    s=cv2.bilateralFilter(o,7,14 if i in(4,5,7) else 9,2.6).astype(F)/255
    if i in(4,5,7): # these three were painted up from half size: redraw their stepped edges as clean ones
        m=cv2.medianBlur(o,5).astype(F)/255; k9=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)); lo,hi=cv2.erode(m,k9),cv2.dilate(m,k9); g=cv2.GaussianBlur(m,(0,0),2.3); e=lo+(hi-lo)*ss(.24,.76,(g-lo)/(hi-lo+1e-3)); s=mix(s,cv2.GaussianBlur(e,(0,0),.7),ss(.07,.20,(hi-lo).max(-1))[...,None])
    o=s
    fine=(o-cv2.GaussianBlur(o,(0,0),1.6))*(.5 if i in(4,5,7) else 1); med=o-blur(o,14); o=o+fine*.55+med*.22
    # take the coloured haze out so far, middle and near come apart
    d=cv2.erode(np.clip(s.min(-1),0,1),np.ones((25,25))); d=blur(d,30)*p['haze']; d*=1-.45*np.exp(-np.abs(yy-hz)/70); o=(o-d[...,None])/(1-d[...,None]*.8); o=np.clip(o,0,1.2)
    if 'hang' in p: o=lantern(o,p)
    if 'lit' in p:
        x0,y0,x1,y1=p['lit']; q=(np.abs(xx-(x0+x1)/2)<(x1-x0)/2)&(np.abs(yy-(y0+y1)/2)<(y1-y0)/2); q=blur((q&(lum(s)>lum(s)[y0+4:y1-4,x0+4:x1-4].mean()-.03)).astype(F),1.2)[...,None]; o=mix(o,np.array([1.05,.78,.42],F),q)
    if i==4: o*=1+.9*ss(.08,.25,o[...,0]-1.5*o[...,1])[...,None]
    # colour: the place's own colour lives in the light, shadows fall to ink
    L=lum(o); C=o-L[...,None]; sa=o.max(-1)-o.min(-1); ax=np.array(p['air'],F); ax=ax-lum(ax); ax/=np.linalg.norm(ax); al=np.clip((C@ax)/(np.linalg.norm(C,axis=-1)+1e-4),0,1)
    warm=ss(.10,.40,o[...,0]-o[...,2])*ss(.02,.13,o[...,0]-o[...,1]); red=ss(.10,.30,o[...,0]-1.35*o[...,1]); hot=ss(.62,.92,o.max(-1))*ss(.25,.6,sa); sh=ss(.03,.42,L); k=mix(.80,p['keep'],al)*mix(.10,1,sh)
    if i not in(1,4): k=np.maximum(k,warm*ss(.25,.6,o.max(-1))*.92)
    green=ss(.02,.12,o[...,1]-np.maximum(o[...,0],o[...,2])); 
    if i in(0,7): k*=(1-.42*green)*(1-.55*ss(.02,.10,np.minimum(o[...,0],o[...,1])-o[...,2])*ss(hz-10,hz+60,yy)*(1-hot)*(1-ss(.10,.22,o[...,0]-o[...,1])))
    k=np.maximum(k,np.maximum(hot*.92,red*.85*(i==4))); o=L[...,None]+C*k[...,None]; q=ss(.25,.75,lum(o))*(1-np.maximum(hot,warm))*(.72 if i in(0,2,7) else .25); L=lum(o); C=o-L[...,None]; C=mix(C,ax*np.linalg.norm(C,axis=-1)[...,None],q[...,None]); o=L[...,None]+C
    # light: a filmic curve with a real black and a real white
    L=np.clip(lum(o),1e-3,2); T=np.clip(L,0,1); T2=mix(T,T*T*(3-2*T),.50); T2=np.where(L>1,L,T2)*mix(.94,1.08,ss(.1,.8,T))*(1+.16*ss(hz+60,hz+420,yy))*mix(p.get('gain',1),1,ss(.4,.8,T)); o=o*(T2/L)[...,None]
    sky=ss(hz+30,hz-430,yy); o*=(1-.50*sky*(1-ss(.62,.95,L)))[...,None]
    # the level band of pale light, behind whatever stands in front of it
    Ls=lum(s); ref=blur(cv2.dilate(blur(Ls,3),np.ones((9,61))),60,14); occ=ss(.60,.92,blur(Ls,1.2)/(ref+.02)); xr=p.get('xr'); side=1 if not xr else ss(xr[0]-40,xr[0]+30,xx)*ss(xr[1]+40,xr[1]-30,xx)
    t=yy-hz; pale=mix(SALT,ax*0+np.array(p['air'],F),.34); br=np.where(t<0,np.exp(t/34)*.62+np.exp(t/120)*.30,np.exp(-t/7)*.35)*occ*side*p['band']; br*=.80+.35*noise(N1,xx*.35,yy*5); o=o*(1-br*.62)[...,None]+pale*(br*.95)[...,None]
    foot=poly(p['foot'],np.arange(W)); foot=cv2.GaussianBlur(foot[None],(0,0),46,borderType=cv2.BORDER_REPLICATE)[0]; fd=yy-foot[None]
    # ---- the tide comes in ----
    z=1/(np.maximum(yy-hz+38,20)/H); gu=(xx-800)*z*.24; gv=z*150; big=noise(N1,gu*1.1+300,gv*1.0); mid=noise(N2,gu*3.1,gv*2.9)
    le=poly(p['L'],np.arange(H))[:,None]; re=poly(p['R'],np.arange(H))[:,None]; wob=(mid-.5)*120; area=ss(-50,110,xx-le+wob*1.6)*ss(-50,110,re-xx+wob*1.6)*ss(-6,34,fd)*ss(hz-2,hz+6,yy)
    Lg=lum(o); loc=np.clip((Lg-blur(Lg,26))/(blur(np.abs(Lg-blur(Lg,26)),40)*2.2+.02),-1,1); lava=hot*(1 if i==1 else .3); area*=1-lava
    far=np.exp(-np.maximum(yy-hz,0)/230); pud=big*.62+mid*.22+.10-loc*.16+p['bias']+far*.22; pool=ss(.50,.60,pud); film=.34+.26*far; cen=1-.35*ss(330,120,np.abs(xx-800))*ss(hz+190,hz+420,yy)
    wet=np.clip(mix(film,1,pool)*area*p['wet'],0,1); 
    # what the water sees: the picture turned over at the feet of things, broken by ripples that widen as they near
    n1=noise(N1,gu*2.2+91,gv*7.5)-.5; n2=noise(N2,gu*5+17,gv*19)-.5; amp=5+34*np.clip((yy-hz)/900,0,1); sx=xx+(n1*1.3+n2*.7)*amp; sy=foot[None]-fd*.80+(n1+n2*1.4)*amp*1.2
    top=o.copy(); m=np.clip(sy,1,H-1); soft=cv2.GaussianBlur(top,(0,0),1.6,sigmaY=5); softer=blur(top,6,20); r1=cv2.remap(soft,sx,m,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT); r2=cv2.remap(softer,sx,m,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT); r=mix(r1,r2,ss(30,330,fd)[...,None])
    air=np.array(p['air'],F)*.16+INK*.5; end=ss(0,90,sy)[...,None]; r=mix(air*.6,r,end)
    fr=mix(.98,.30,ss(0,620,yy-hz))*np.exp(-np.maximum(fd,0)/560); rl=lum(r)[...,None]; hid=ss(24,130,foot-hz)[None,:,None]; r=r*(1-hid*.72*ss(.16,.55,rl)); rl=lum(r)[...,None]; r=mix(rl,r,.82)*np.array([.90,1.0,1.05],F)*(1-.35*warm[...,None]*0)
    w=wet[...,None]; o=o*(1-w*mix(.30,.62,(pool*cen)[...,None]))+r*(w*fr[...,None]*mix(.42,.96,pool)[...,None]*cen[...,None])
    # thin light where a pool ends, long glints lying on the level
    ed=np.clip(cv2.Sobel(blur(pool,1.0),cv2.CV_32F,0,1,ksize=3)*.5,0,1)*area*np.exp(-np.maximum(yy-hz,0)/420); o+=pale*(ed*.30)[...,None]*np.clip(cv2.GaussianBlur(rl[...,0],(0,0),3)*1.8+.15,0,1)[...,None]
    gl=ss(.70,.86,noise(N2,gu*1.3+400,gv*24))*wet*pool*np.exp(-np.maximum(yy-hz,0)/330); o+=pale*(gl*.20)[...,None]
    # the tideline: one thin bright edge at the far side, wandering a little, gone here and there
    ty=hz+p['tide']+(noise(N1,xx*.55+60,xx*0+77)-.5)*34+(noise(N2,xx*2.2,xx*0+31)-.5)*7; q=yy-ty; brk=ss(.30,.52,noise(N2,xx*.8+500,xx*0+210)); th=1.5+1.2*noise(N1,xx*3,yy*0+9); on=ss(-4,24,fd)*ss(0,70,xx-le)*ss(0,70,re-xx)*(1-lava)
    o=o*(1-.30*np.exp(-np.maximum(q,0)/9)*(q>0)*on*brk)[...,None]+pale*((np.exp(-(q/th)**2)*.78+np.exp(-np.maximum(-q,0)/10)*(q<=0)*.13)*on*brk)[...,None]+pale*(np.exp(-((q-15-9*n1)/1.1)**2)*.22*on*ss(.45,.65,noise(N1,xx*1.7,xx*0+400)))[...,None]
    # lanterns: glow in the air, a long broken streak on the water
    for lx,ly,by,a in p['lights']:
        if not a: continue
        rr=np.hypot(xx-lx,yy-ly); o+=LAMP*(a*(.34*np.exp(-(rr/26)**1.2)+.14*np.exp(-(rr/95)**1.1)))[...,None]; RY=by+(by-ly)*.8; hh=max(70,(by-ly)*.75); ln=ss(by+4,by+40,yy)*np.where(yy<RY,np.exp(-((RY-yy)/(hh*1.3))**2),np.exp(-((yy-RY)/(hh*.95))**2)); wd=5+17*np.clip((yy-by)/500,0,1); xo=xx-lx+(n1*1.4+n2)*amp*.7; bk=.18+.82*ss(.42,.62,noise(N2,gu*1.2+lx,gv*26)); f=a*ln*bk*np.clip(area*1.4,0,1)*mix(.55,1,pool)
        o+=LAMP*(f*(.62*np.exp(-(xo/wd)**2)+.10*np.exp(-(xo/(wd*4.2))**2)))[...,None]+np.array([1,.86,.6],F)*(f*.30*np.exp(-(xo/(wd*.4))**2))[...,None]
    # bloom, quiet corners, ink in the blacks
    hi=np.clip(o-.62,0,1.2); o+=blur(hi,9)*.22+blur(hi,46)*.20; v=1-.36*np.clip(np.abs(xx-800)/800,0,1)**2.2; v*=1-.26*ss(1150,1500,yy); o*=v[...,None]
    o=np.maximum(o,0); o=np.where(o<.72,o,.72+.28*(1-np.exp(-(o-.72)/.28))); L=lum(o)[...,None]; dk=1-ss(.02,.26,L); g=L*(INK/lum(INK)); o=mix(o,g,dk*.66); o=INK*.55+(1-INK*.55)*o
    gn=cv2.GaussianBlur(rng.normal(0,1,(H,W)).astype(F),(0,0),.8)*.007; o=o+gn[...,None]*(1-ss(0,.7,L)); u=(np.clip(o,0,1)*255+.5).astype(np.uint8); im=Image.fromarray(u); im.save(f'{out}/{i}.png')
    cap=os.path.getsize(f'{HERE}/orig/{i}.webp')*1.08; 
    for q in range(92,40,-3):
        b=io.BytesIO(); im.save(b,'WEBP',quality=q,method=5)
        if b.tell()<=cap: break
    open(f'{out}/{i}.webp','wb').write(b.getvalue()); print(i,'q',q,b.tell()//1024,'k was',int(cap/1.08)//1024,'k',flush=True)
if __name__=='__main__':
    ids=[int(c) for c in (sys.argv[1] if len(sys.argv)>1 else '01234567')]; out=sys.argv[2] if len(sys.argv)>2 else HERE+'/out'; os.makedirs(out,exist_ok=True)
    for i in ids: make(i,out)
