"""kit.py K1|K2|K3|K4 (K4: words cast in our own letters, the figures of a level and the names of the ascendancies; cut by `cut.py DIR K4`) : one atlas of interface parts in one material. heights and masks here (numpy/cv2), lit and shaded in Cycles"""
import sys,os,numpy as np,cv2,json,math
M=sys.argv[1]; Z=float(os.environ.get('Z',2)); SMP=int(os.environ.get('SMP',48)); R=np.random.default_rng(5)
# parts in css px: name,x,y,w,h
K=M; M='B'
if K=='K1': P=dict(panel=(10,10,300,300),thin=(320,10,150,150),go=(480,10,300,64),go_h=(480,84,300,64),quiet=(480,158,180,52),lit=(670,158,180,52),s0=(320,170,72,72),s1=(396,170,72,72),s2=(480,220,72,72),s3=(556,220,72,72),s4=(632,220,72,72),card=(10,320,150,210),nav=(170,320,300,62),div=(170,392,300,20),track=(170,422,200,18),tab=(380,422,100,16),head=(170,450,300,56),crest=(480,302,180,44),plate=(480,356,180,60),chip=(480,426,90,34),slot=(580,426,90,60),tog=(680,302,64,34)); SZ=(860,540)
elif K=='K3': P=dict(iron=(0,0,320,320)); SZ=(320,320)
elif K=='K5': P=dict(pin=(8,8,64,64),slate=(84,8,84,84),cuff=(8,100,330,46)); SZ=(346,154)   # what the fight adds: the pin through a card you hold back, the slate, the sleeve
elif K=='K4':
    from PIL import Image,ImageDraw,ImageFont; from fontTools.ttLib import TTFont; import re
    RT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..'); _f=TTFont(RT+'/assets/ui/bronze-700.woff2'); _f.flavor=None; _f.save('/tmp/kit/bronze700.ttf'); _s=open(RT+'/data.js').read(); _s=_s[_s.index('const ASC'):]; P={}; TX={}; _x=6
    def _w(t,px): b=ImageFont.truetype('/tmp/kit/bronze700.ttf',px*4).getbbox(t); return (b[2]-b[0])/4
    for c in '0123456789': w=int(_w(c,132)+14); P['d'+c]=(_x,6,w,124); TX['d'+c]=(c,132,96); _x+=w+4
    _k=[(c,n) for c in('pyre','storm','reaver','stalker','binder') for n in re.findall(r"\{ n: ['\"]([^'\"]+)",_s[_s.index(c+':'):])[:2]]
    for i,(c,n) in enumerate(_k): P[f'w_{c}{i%2}']=(6+i%2*430,136+i//2*78,int(_w(n,64)+14),74); TX[f'w_{c}{i%2}']=(n,64,50)
    SZ=(860,530); print(P,_k)
else: P=dict(orb=(10,10,150,150),k0=(170,10,120,120),k1=(300,10,120,120),n0=(430,10,84,84),n1=(524,10,84,84),j0=(430,104,84,84),j1=(524,104,84,84),a0=(618,10,46,46),a1=(674,10,46,46),cost=(618,66,56,56),cost1=(684,66,56,56),rnd=(618,132,56,56),bead=(684,132,34,34),med=(170,140,96,96),gate=(276,140,120,120),flask=(10,170,64,64),flask1=(84,170,64,64)); SZ=(750,270)
W,H=int(SZ[0]*Z),int(SZ[1]*Z)
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
def vn(sx,sy,seed=None):
    g=np.random.default_rng(seed if seed is not None else R.integers(1e9)); a=g.random((max(2,int(H/(sy*Z))+3),max(2,int(W/(sx*Z))+3)),np.float32); return cv2.resize(a,(W,H),interpolation=cv2.INTER_CUBIC)*2-1
def fbm(sx,sy=None,o=5,g=.5):
    sy=sy or sx; r=np.zeros((H,W),np.float32); a=1.;t=0.
    for i in range(o): r+=a*vn(max(1.2,sx/2**i),max(1.2,sy/2**i)); t+=a; a*=g
    return r/t*1.6
def ss(a,b,x): t=np.clip((x-a)/(b-a+1e-6),0,1); return t*t*(3-2*t)
wx,wy=fbm(26,o=4),fbm(26,o=4)
def shape(n,r=6,amp=0,inset=0,kind='rect'):
    x,y,w,h=[v*Z for v in P[n]]; m=np.zeros((H,W),np.uint8); i=(inset+3)*Z; x0,y0,x1,y1=x+i,y+i,x+w-i,y+h-i
    if kind=='rect': cv2.rectangle(m,(int(x0+r*Z),int(y0)),(int(x1-r*Z),int(y1)),255,-1); cv2.rectangle(m,(int(x0),int(y0+r*Z)),(int(x1),int(y1-r*Z)),255,-1); [cv2.circle(m,(int(a),int(b)),int(r*Z),255,-1,cv2.LINE_AA) for a in(x0+r*Z,x1-r*Z) for b in(y0+r*Z,y1-r*Z)]
    elif kind=='cut': c=r*Z; cv2.fillPoly(m,[np.int32([[x0+c,y0],[x1-c,y0],[x1,y0+c],[x1,y1-c],[x1-c,y1],[x0+c,y1],[x0,y1-c],[x0,y0+c]])],255)
    elif kind=='notch': c=r*Z; cv2.fillPoly(m,[np.int32([[x0+c,y0],[x1-c,y0],[x1-c,y0+c],[x1,y0+c],[x1,y1-c],[x1-c,y1-c],[x1-c,y1],[x0+c,y1],[x0+c,y1-c],[x0,y1-c],[x0,y0+c],[x0+c,y0+c]])],255)
    elif kind=='tusk':
        t=np.linspace(0,1,90); xs=x0+(x1-x0)*t; e=np.minimum(t,1-t); k=np.clip(e/.05,0,1)**.5*.5; cy=(y0+y1)/2; hh=(y1-y0); wob=np.interp(t,np.linspace(0,1,9),R.normal(0,.010,9)); wob2=np.interp(t,np.linspace(0,1,9),R.normal(0,.010,9))
        cv2.fillPoly(m,[np.int32(np.concatenate([np.stack([xs,cy-hh*(k+wob*(k>.4))],1),np.stack([xs,cy+hh*(k+wob2*(k>.4))],1)[::-1]]))],255)
    elif kind=='disc': cv2.circle(m,(int(x+w/2),int(y+h/2)),int(w/2-(inset+3)*Z),255,-1)
    if amp: m=cv2.remap(m,xx+wx*amp*Z,yy+wy*amp*Z,cv2.INTER_LINEAR)
    d=cv2.distanceTransform((m>127).astype(np.uint8),cv2.DIST_L2,5)/Z; d=np.where(d>0,cv2.GaussianBlur(d,(0,0),1.1*Z),cv2.GaussianBlur(d,(0,0),.6*Z)); return d
hgt=np.zeros((H,W),np.float32); alb=np.zeros((H,W,3),np.float32); rgh=np.full((H,W),.6,np.float32); met=np.zeros((H,W),np.float32); alp=np.zeros((H,W),np.float32); emi=np.zeros((H,W,3),np.float32)
def put(d,h,c,r,m=0.,soft=.8):
    a=ss(0,soft,d); 
    global hgt,alb,rgh,met,alp
    hgt=hgt*(1-a)+h*a; c=np.broadcast_to(np.asarray(c,np.float32),(H,W,3)); alb=alb*(1-a[...,None])+c*a[...,None]; rgh=rgh*(1-a)+r*a; met=met*(1-a)+m*a; alp=np.maximum(alp,a)
def mix(a,b,t): t=t[...,None] if np.ndim(t)==2 else t; return np.asarray(a,np.float32)*(1-t)+np.asarray(b,np.float32)*t
def lines(draw,w=1.2):   # engraved line art, 0..1
    m=np.zeros((H,W),np.uint8); draw(m); return cv2.GaussianBlur(m,(0,0),w*Z*.45).astype(np.float32)/255
def px(n): x,y,w,h=P[n]; return x*Z,y*Z,w*Z,h*Z
def poly(m,p,t): cv2.polylines(m,[np.int32(np.asarray(p)*16)],False,255,max(1,int(round(t*Z))),cv2.LINE_AA,4)
def bz(p0,p1,p2,p3,n=14): t=np.linspace(0,1,n)[:,None]; p0,p1,p2,p3=map(np.array,(p0,p1,p2,p3)); return (1-t)**3*p0+3*(1-t)**2*t*p1+3*(1-t)*t*t*p2+t**3*p3
WV=np.concatenate([bz((0,0),(.42,.02),(.40,1),(.80,1)),bz((.80,1),(1.06,1),(1.10,.62),(.90,.50)),bz((.90,.50),(.76,.43),(.62,.58),(.72,.72)),bz((.72,.72),(.78,.80),(.88,.74),(.84,.66))]); WB=np.concatenate([bz((.80,1),(.98,1),(1.02,.4),(1.0,0.))[4:]])
def swell(m,x0,x1,y,a,l,t):   # a line of curling waves, all rolling the same way
    n=max(1,int(round((x1-x0)/(l*Z)))); L=(x1-x0)/n
    for i in range(n): poly(m,np.stack([x0+(i+WV[:,0]*.92)*L,y-WV[:,1]*a*Z],1),t); poly(m,np.stack([x0+(i+.10+bz((0,.0),(.34,.02),(.36,.66),(.60,.74))[:,0])*L,y-bz((0,.0),(.34,.02),(.36,.66),(.60,.74))[:,1]*a*Z],1),t*.6)
    poly(m,[[x0,y],[x1,y]],t*.8)
def rope(m,p,q,wd,t):         # a twisted cord between two points
    p,q=np.array(p,float),np.array(q,float); L=np.linalg.norm(q-p); u=(q-p)/L; v=np.array([-u[1],u[0]]); s=wd*Z*1.05; k=0
    while k*s<L: a=p+u*k*s; b=p+u*min(L,(k+1.25)*s); g=np.linspace(0,1,8)[:,None]; c=a+(b-a)*g+v*(np.sin((g-.5)*np.pi)*.5*wd*Z); poly(m,c,t); k+=1
def barn(cx,cy,n,sp,rmax):    # barnacles grow in the corners, like the rest of the game
    global hgt,alb,rgh,met,alp
    for i in range(n):
        a=R.random()*6.28; q=abs(R.normal(0,sp)); X,Y=(cx+math.cos(a)*q)*Z,(cy+math.sin(a)*q*.8)*Z; r=R.uniform(.35,1)*rmax*math.exp(-q/sp/2.4)*Z
        if r<1.6*Z: continue
        x0,x1,y0,y1=[int(v) for v in(max(0,X-r-2),min(W,X+r+2),max(0,Y-r-2),min(H,Y+r+2))]
        if x1<=x0 or y1<=y0: continue
        gy,gx=np.mgrid[y0:y1,x0:x1]; dx,dy=(gx-X)/r,(gy-Y)/r; q2=np.hypot(dx,dy); th=np.arctan2(dy,dx); rib=np.cos(th*R.integers(7,11)+R.random()*6)*.07*q2; e=np.clip(1-q2-rib,0,1); h=np.where(q2<.32,.45+q2*.3,np.minimum(1,e*1.9))*r/Z*.42; ma=ss(0,.12,e)
        s=np.s_[y0:y1,x0:x1]; hgt[s]=hgt[s]*(1-ma)+np.maximum(hgt[s],hgt[s]+h)*ma; c=mix((.42,.39,.33),(.10,.09,.075),ss(.38,.2,q2)); c=mix(c,(.16,.22,.19),np.clip(.5-e*1.4,0,.5)); alb[s]=mix(alb[s],c,ma); rgh[s]=rgh[s]*(1-ma)+.7*ma; met[s]*=1-ma; alp[s]=np.maximum(alp[s],ma)
F1,F2,F3=fbm(60),fbm(14),fbm(3,o=2); GX=fbm(70,3.2,o=4); CLF=fbm(120,46,o=5)
def cell(s,seed):   # cracks between plates
    g=np.random.default_rng(seed); n=int(W*H/(s*Z)**2); pts=np.stack([g.random(n)*W,g.random(n)*H],1).astype(np.float32); k=np.full((H//2,W//2),255,np.uint8); k[np.minimum(H//2-1,(pts[:,1]/2).astype(int)),np.minimum(W//2-1,(pts[:,0]/2).astype(int))]=0; _,lb=cv2.distanceTransformWithLabels(k,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL); e=(cv2.morphologyEx(lb.astype(np.float32),cv2.MORPH_GRADIENT,np.ones((3,3)))>0).astype(np.uint8); d=cv2.distanceTransform(1-e,cv2.DIST_L2,5)*2/Z; return cv2.resize(d,(W,H))
RAR=[(.42,.44,.45),(.75,.52,.16),(.80,.27,.08),(.55,.78,.80)]

def bronze(d,h,pol=0.,wear=1.,extra=0):
    cav=cv2.GaussianBlur(h,(0,0),2.6*Z)-h; con=np.clip(-cav*.9,0,1); ver=np.clip(ss(-.05,.9,cav*.55+F1*.55+F2*.45+extra)-con*.9-pol,0,1)*wear; c=mix((.40,.235,.095),(.24,.13,.055),ss(-.4,.7,F2+F1*.5)); c=mix(c,(.72,.47,.20),np.clip(con*1.1+pol*.6,0,1)); c=mix(c,(.085,.235,.205),ver*.9); c=mix(c,(.21,.40,.35),ver*ss(.1,.9,F3+F2*.6)*.6); put(d,h,c,np.clip(.34+ver*.45-con*.12+F3*.05-pol*.06,.16,.9),np.clip(1-ver*.92,0,1))
def iron(d,h): c=mix((.012,.018,.021),(.030,.036,.038),ss(-.5,.8,F1+F2*.5)); c=mix(c,(.11,.05,.022),ss(.62,1.15,F1*.6+F2*.7)*.45); put(d,h,c,np.clip(.42+F2*.10+F3*.05,.2,.8),.55)
HAM=np.minimum(cell(15,4),7)/7
def rim(d,w=17,top=9):     # one heavy cast moulding: outer roll, hollow, inner bead
    t=d/w; return top*np.clip(np.where(t<.42,np.sqrt(np.clip(1-((t-.21)/.23)**2,0,1))*.95,np.where(t<.78,.48-.20*np.sin((t-.42)/.36*np.pi),.50+.36*np.sqrt(np.clip(1-((t-.89)/.11)**2,0,1)))),0,1)
def rivet(cx,cy,r=5):
    global hgt
    q=np.hypot(xx/Z-cx,yy/Z-cy)/r; h=np.sqrt(np.clip(1-q*q,0,1))*r*.62; return np.where(q<1,h,0)
def frame(n,w=17,r=16,kind='cut',riv=True,deco=True):
    global hgt
    d=shape(n,r,.5,0,kind); x,y,ww,hh=P[n]; iron(d,3+HAM*1.3+F2*.25+F3*.1); h=rim(d,w)+F2*.25+F3*.10
    if deco:
        def dr(m): 
            for a,b in(((x+r+8,y+w*.63+3),(x+ww-r-8,y+w*.63+3)),((x+r+8,y+hh-w*.63-3),(x+ww-r-8,y+hh-w*.63-3)),((x+w*.63+3,y+r+8),(x+w*.63+3,y+hh-r-8)),((x+ww-w*.63-3,y+r+8),(x+ww-w*.63-3,y+hh-r-8))): rope(m,np.array(a)*Z,np.array(b)*Z,w*.27,1.3)
        h+=lines(dr,.9)*2.1
    if riv:
        for a in(x+w+6,x+ww-w-6):
            for b in(y+w+6,y+hh-w-6): h=np.maximum(h,rivet(a,b,6.5)+7)
    k=np.where(d<w,d,0); k=np.maximum(k,np.where(h>9.2,3,0)*(d>0)); bronze(np.where((d<w)|(rv(x,y,ww,hh,w)&riv),np.maximum(d,0),0),h); return d
def rv(x,y,ww,hh,w):
    m=np.zeros((H,W),bool)
    for a in(x+w+6,x+ww-w-6):
        for b in(y+w+6,y+hh-w-6): m|=np.hypot(xx/Z-a,yy/Z-b)<6.5
    return m
def glass(n,d,at,c,e,k=1.):
    global hgt,alb,rgh,met,emi
    g=ss(0,1.6,d-at); hw=P[n][3]/2-at; dome=np.sqrt(np.clip(1-(1-np.clip((d-at)/(hw*.9),0,1))**2,0,1)); hgt=hgt*(1-g)+(3+dome*4.6+F1*.5+F2*.12)*g; alb=mix(alb,c,g); rgh=rgh*(1-g)+.10*g; met*=1-g; x,y,w,h=px(n); fx=np.abs((xx-x)/w-.5)*2; fy=(yy-y)/h; bub=ss(.55,.9,F2)*.25; emi+=(g*k*(1.08-.62*fx**2)*(.62+.55*fy+F1*.16-bub))[...,None]*np.array(e,np.float32)

METALS=dict(bronze=((.33,.19,.075),(.17,.092,.038),(.86,.58,.27),(.075,.225,.195)),iron=((.14,.145,.15),(.06,.064,.068),(.52,.54,.55),(.20,.085,.035)),pewter=((.20,.27,.36),(.09,.12,.17),(.62,.76,.92),(.07,.14,.20)),brass=((.62,.41,.10),(.32,.20,.045),(1.,.80,.36),(.10,.23,.17)),copper=((.56,.19,.075),(.27,.075,.03),(1.,.50,.28),(.08,.26,.22)),nacre=((.50,.66,.68),(.24,.36,.40),(.92,1.,1.),(.30,.22,.40)))
def cast(sel,h,metal='bronze',pol=0.,ver=1.):   # sel: 0..n distance, where to lay it. hollows go green, edges are worn bright
    a,b,c1,v=METALS[metal]; cav=cv2.GaussianBlur(h,(0,0),2.2*Z)-h; con=np.clip(-cav,0,2); g=np.clip(ss(.05,1.1,cav*.8+F1*.42+F2*.38)-con*.6-pol,0,1)*ver
    c=mix(a,b,ss(-.5,.7,F2+F1*.4)); c=mix(c,c1,np.clip(con*1.25+pol*.45,0,1)); c=mix(c,v,g*.9); c=mix(c,np.array(v)*1.9+.02,g*ss(.2,.9,F3+F2*.5)*.5)
    put(sel,h,c,np.clip(.30+g*.5-con*.10+F3*.04+F2*.05-pol*.05,.15,.9),np.clip(1-g*.95,0,1))
def dark(d,h): c=mix((.0085,.0125,.0145),(.020,.026,.028),ss(-.6,.8,F1+F2*.3)); c=mix(c,(.055,.026,.012),ss(.7,1.2,F1*.6+F2*.7)*.4); put(d,h,c,np.clip(.44+F2*.08+F3*.04,.25,.8),.4)
DM=np.zeros((H,W),np.uint8); GL=np.zeros((H,W),np.float32); GK=np.zeros((H,W),np.uint8)
def fr(n,w,top=9,r=14,kind='cut',metal='bronze',cord=False,riv=0,fill=None,pol=0.,prof=None):
    global hgt
    d=shape(n,r,.18,0,kind); x,y,ww,hh=P[n]; h=(prof or rim)(d,w,top)+F2*.16+F3*.05
    if fill=='iron': dark(d,2.4+HAM*.5+F2*.12)
    if cord:
        k=w*.63+3
        def dr(m):
            for a,b in(((x+r+9,y+k),(x+ww-r-9,y+k)),((x+r+9,y+hh-k),(x+ww-r-9,y+hh-k)),((x+k,y+r+9),(x+k,y+hh-r-9)),((x+ww-k,y+r+9),(x+ww-k,y+hh-r-9))): rope(m,np.array(a)*Z,np.array(b)*Z,w*.25,1.1)
        h+=lines(dr,.8)*1.9
    sel=np.where(d<w+.6,np.minimum(d,(w+.6-d)*1.6),0)
    if riv:
        for a in(x+3+w*.5+r*.42,x+ww-3-w*.5-r*.42):
            for b in(y+3+w*.5+r*.42,y+hh-3-w*.5-r*.42): q=np.hypot(xx/Z-a,yy/Z-b); h=np.maximum(h,np.where(q<riv,top*.55+np.sqrt(np.clip(1-(q/riv)**2,0,1))*riv*.75,0)); sel=np.maximum(sel,riv-q)
    cast(np.maximum(sel,0),h,metal,pol); return d
def bev(d,w,top): t=d/w; return top*np.clip(np.where(t<.3,(t/.3)**.6,np.where(t<.72,1-.10*np.sin((t-.3)/.42*np.pi),1-.75*((t-.72)/.28))),0,1)
def gl(d,at,kind,dome=3.4,hw=None):   # glass: shape from the render, colour laid in afterwards
    global hgt,alb,rgh,met,GL,GK,alp
    g=ss(0,1.3,d-at); q=np.clip((d-at)/(hw or 14),0,1); hgt=hgt*(1-g)+(1.6+dome*np.sqrt(1-(1-q)**2)+F1*.28+F2*.10)*g; alb=mix(alb,(.012,.012,.012),g); rgh=rgh*(1-g)+.09*g; met*=1-g; alp=np.maximum(alp,g); GL=np.maximum(GL,g); GK[g>.02]=kind
def wheel(n,rr,k,l,w):   # spokes and handles of a ship's wheel, for the great nodes
    x,y,ww,hh=P[n]; cx,cy=(x+ww/2),(y+hh/2); X,Y=xx/Z-cx,yy/Z-cy; q=np.hypot(X,Y); th=np.arctan2(Y,X); s=np.zeros((H,W),np.float32)
    for i in range(k): a=i*2*math.pi/k; u=X*math.cos(a)+Y*math.sin(a); v=np.abs(-X*math.sin(a)+Y*math.cos(a)); t=np.clip((u-rr)/l,0,1); wd=w*(.62+.38*np.sin(t*np.pi)); s=np.maximum(s,np.where((u>rr-2)&(u<rr+l),wd-v,0))
    return np.maximum(s,0)
if K=='K1':
    d=fr('panel',17,10,17,'cut','bronze',True,5.2); fr('thin',8,6,9,'cut','bronze',False,0)
    for n,k in(('go',1),('go_h',2)): d=fr(n,9.5,8.5,11,'cut','bronze',False,0,None,.10); gl(d,10.2,k,3.2,16)
    for n in('quiet','lit'): d=fr(n,6.5,6,9,'cut','bronze',False,0,'iron',.05 if n=='quiet' else .35)
    d=shape('lit',9,.18,0,'cut'); gl(d,7.4,3,2.2,12)
    for n,m in zip(('s0','s1','s2','s3','s4'),('iron','pewter','brass','copper','nacre')): fr(n,8.5,7.5,10,'cut',m,False,0,'iron',.08)
    fr('card',6.5,6,9,'cut','bronze',False,0); fr('nav',8,7,10,'cut','bronze',False,3.2,'iron'); 
    d=shape('div',7,.1,4,'cut'); x,y,w,h=P['div']; tp=np.clip(1-np.abs((xx/Z-x)/w-.5)*2,0,1); bd=np.maximum(0,(2.0*ss(0,.5,tp)+.25)-np.abs(yy/Z-y-h/2)); q=np.hypot((xx/Z-x-w/2)/1.5,yy/Z-y-h/2); bd=np.maximum(bd,np.where(q<6.5,6.5-q,0)); cast(bd,np.sqrt(np.clip(bd,0,9))*2.2+F3*.05,'bronze',.2)
    fr('track',4,4,6,'cut','bronze',False,0,'iron'); 
    x,y,w,h=P['tab']; tp=np.clip(1-np.abs((xx/Z-x)/w-.5)*2,0,1); bd=np.maximum(0,3.4*tp**.45-np.abs(yy/Z-y-h/2)); cast(bd,np.sqrt(bd)*2.4,'brass',.4,.4)
    fr('head',9,8,11,'cut','bronze',False,3.4,'iron'); fr('plate',8,7,9,'cut','bronze',False,0,'iron'); fr('chip',5,5,8,'cut','bronze',False,0,'iron',.1); fr('slot',5,5,7,'cut','iron',False,0,'iron')
    x,y,w,h=px('crest')
    def dr(m): swell(m,x+20*Z,x+w-20*Z,y+h*.74,19,28,3.4)
    a=cv2.GaussianBlur(np.clip(lines(dr,.9)*1.35,0,1),(0,0),.5*Z); cast(np.where(a>.25,(a-.25)*4,0),a*6.5+F3*.05,'bronze',.22)
    d=fr('tog',5,5,12,'cut','bronze',False,0,'iron')
elif K=='K4':   # letters: a worn bright edge, a shallow hollow where the green sits
    m=Image.new('L',(W,H),0); dr=ImageDraw.Draw(m)
    for n,(t,px_,base) in TX.items(): x,y,w,h=P[n]; f=ImageFont.truetype('/tmp/kit/bronze700.ttf',int(px_*Z)); dr.text(((x+7)*Z-f.getbbox(t)[0],(y+base+8)*Z),t,font=f,fill=255,anchor='ls')
    m=cv2.remap(np.array(m),xx+wx*.12*Z,yy+wy*.12*Z,cv2.INTER_LINEAR); d=cv2.distanceTransform((m>127).astype(np.uint8),cv2.DIST_L2,5)/Z; big=(yy<134*Z); e=np.where(big,4.2,2.3); top=np.where(big,8.2,4.6)
    t=np.clip(d/e,0,3); h=top*np.where(t<1,np.sqrt(np.clip(1-(1-t)**2,0,1)),1-np.where(big,.30,.13)*ss(1,2.1,t)); h=np.where(d>0,cv2.GaussianBlur(h.astype(np.float32),(0,0),.55*Z),0)+F2*.22+F3*.08; cast(np.where(d>0,d+.35,0),h.astype(np.float32),'bronze',np.where(big,.10,.42).astype(np.float32),np.where(big,1.15,.8).astype(np.float32)); os.environ.setdefault('EXP','.55')
elif K=='K5':
    X,Y=xx/Z,yy/Z
    # the pin: a tapered shank that goes in low on the left, and a head of lit glass in a brass collar
    x,y,w,h=P['pin']; ax,ay,bx,by=x+42,y+22,x+7,y+57; L=math.hypot(bx-ax,by-ay); u=((X-ax)*(bx-ax)+(Y-ay)*(by-ay))/L; v=np.abs((X-ax)*(by-ay)-(Y-ay)*(bx-ax))/L; r=3.6-2.3*np.clip(u/L,0,1)**1.4; dd=np.where((u>0)&(u<L),r-v,0); cast(np.maximum(dd,0),4*np.sqrt(np.clip(dd,0,9))*(1-.35*np.clip(u/L,0,1)),'brass',.35)
    q=np.hypot(X-ax,Y-ay); d=np.maximum(0,20-q); cast(np.where(d<8.6,np.minimum(d,(8.6-d)*1.8),0),6+rim(d,8,7)+F2*.1,'brass',.3); gl(d,7.2,2,7.5,11)
    # the slate: split stone, chipped along its edge
    d=shape('slate',22,.5,1,'cut'); lay=np.floor(fbm(46,30,o=4)*5)/5*1.5; sc_=lines(lambda m:[poly(m,np.array([[R.uniform(88,164),R.uniform(10,90)],[R.uniform(88,164),R.uniform(10,90)]])*Z,.35) for _ in range(9)],.5); hh_=3.2*np.sqrt(np.clip(1-(1-np.clip(d/3.2,0,1))**2,0,1))+lay+F3*.10+F2*.12-sc_*.4; c=mix((.022,.031,.040),(.050,.066,.080),ss(-.3,.8,F2*.6+F3*.4)); c=mix(c,(.12,.135,.14),np.clip(ss(2.4,.6,d)*.55+sc_*.25,0,1)); put(d,hh_,c,.62+F3*.1,0.)
    # the sleeve: heavy oilskin in folds, a turned and stitched hem along its mouth, two brass buttons
    x,y,w,h=P['cuff']; m=ss(0,1,Y-y-3-1.6*np.sin((X-x)/w*np.pi)-0); d=shape('cuff',7,.35,0,'cut'); t=(Y-y)/h; fo=fbm(34,150,o=3); fo2=fbm(11,60,o=3); hem=np.clip(1-np.abs(Y-y-9)/7.5,0,1); hh_=5+np.sqrt(np.clip(1-((t-.42)/.62)**2,0,1))*6+fo*4.2*ss(.18,.5,t)+fo2*1.5*ss(.2,.6,t)+np.sqrt(hem)*3.2+F3*.05
    st=lines(lambda m:[poly(m,np.array([[x+9+i*6.2,y+15.2],[x+12.4+i*6.2,y+15.2]])*Z,1.0) for i in range(int((w-16)/6.2))],.6); c=mix((.030,.044,.046),(.075,.100,.098),ss(-.2,.9,fo*.6+F2*.4)); c=mix(c,(.36,.27,.15),st*.8); put(d,hh_-ss(1.2,0,np.abs(Y-y-17.4))*1.2+st*.7,c,np.clip(.40+F2*.12+F3*.06,.2,.8),0.)
    for a in(x+20,x+w-20): q=np.hypot(X-a,Y-y-29); e=np.maximum(0,6.2-q); cast(e,16+np.sqrt(np.clip(1-(np.clip(q,0,6.2)/6.2)**2,0,1))*2.6+np.where(np.abs(q-3.6)<.8,-.9,0)-np.where((np.abs(np.abs(X-a)-1.3)<.55)&(np.abs(Y-y-29)<.55),2,0),'brass',.35)
elif K=='K3':
    d=np.full((H,W),50,np.float32); dark(d,2.4+HAM*.55+F2*.22+F3*.05)
else:
    d=fr('orb',16,12,0,'disc','bronze'); x,y,w,h=P['orb']; b=np.zeros((H,W),np.float32)
    for i in range(8): a=i*math.pi/4+math.pi/8; q=np.hypot(xx/Z-x-w/2-(w/2-11.5)*math.cos(a),yy/Z-y-h/2-(h/2-11.5)*math.sin(a)); b=np.maximum(b,np.where(q<4.6,4.6-q,0)); 
    cast(b,9+np.sqrt(np.clip(b,0,9))*2.1,'bronze',.3)
    for n,k in(('k0',4),('k1',1)):
        s=wheel(n,40,8,16,5.2); cast(s,4+np.sqrt(s)*2.6,'bronze',.05); x,y,w,h=P[n]; d=np.maximum(0,46-np.hypot(xx/Z-x-w/2,yy/Z-y-h/2)); hh_=rim(d,15,11)+F2*.16; cast(np.where(d<15.6,np.minimum(d,(15.6-d)*1.6),0),hh_,'brass' if k==1 else 'bronze',.15 if k==1 else 0); gl(d,14.5,k,5,18)
    for n,k in(('n0',4),('n1',1)):
        d=fr(n,11,9,0,'disc','brass' if k==1 else 'bronze'); x,y,w,h=P[n]; b=np.zeros((H,W),np.float32)
        for i in range(4): a=i*math.pi/2+math.pi/4; q=np.hypot(xx/Z-x-w/2-(w/2-8.4)*math.cos(a),yy/Z-y-h/2-(h/2-8.4)*math.sin(a)); b=np.maximum(b,np.where(q<3.3,3.3-q,0))
        cast(b,7.5+np.sqrt(np.clip(b,0,9))*1.9,'bronze',.3); gl(d,11.4,k,4.5,16)
    for n,k in(('j0',4),('j1',1)): d=fr(n,10,9,22,'cut','brass' if k==1 else 'bronze'); gl(d,10.6,k,4,16)
    for n,k in(('a0',4),('a1',1)): d=fr(n,8,7.5,0,'disc','brass' if k==1 else 'bronze'); gl(d,8.2,k,4,9)
    for n,k in(('cost',5),('cost1',4)): d=fr(n,7,7,0,'disc','bronze',False,0,None,.15); gl(d,7.3,k,4,14)
    d=fr('rnd',6.5,6.5,0,'disc','bronze',False,0,'iron'); d=shape('bead',0,.1,0,'disc'); fr('bead',4,4.5,0,'disc','brass'); gl(d,4,1,3,8)
    fr('med',9,8.5,0,'disc','bronze'); s=wheel('gate',44,12,8,4); cast(s,4+np.sqrt(s)*2.4,'bronze'); x,y,w,h=P['gate']; d=np.maximum(0,48-np.hypot(xx/Z-x-w/2,yy/Z-y-h/2)); cast(np.where(d<12,np.minimum(d,(12-d)*1.6),0),rim(d,11.5,10)+F2*.16,'bronze')
    fr('flask',7,7,0,'disc','bronze',False,0,'iron'); fr('flask1',7,7,0,'disc','iron',False,0,'iron')
np.savez_compressed(f'/tmp/kit/out/{K}.npz',GL=GL.astype(np.float16),GK=GK,h=hgt.astype(np.float16)); M=K
# ---- light it
import bpy
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; sc.render.engine='CYCLES'; cy=sc.cycles; cy.samples=SMP; cy.use_denoising=True; cy.max_bounces=5; sc.render.film_transparent=True; sc.render.resolution_x=W; sc.render.resolution_y=H; sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.view_settings.exposure=float(os.environ.get('EXP',.1))
S=100.; gw,gh=W//2,H//2; hs=cv2.resize(hgt,(gw,gh),interpolation=cv2.INTER_AREA); X,Y=np.meshgrid(np.linspace(0,W/Z,gw),np.linspace(0,H/Z,gh)); V=np.stack([X/S,-Y/S,hs/S],-1).reshape(-1,3).astype(np.float32); i=np.arange(gw*gh).reshape(gh,gw); Q=np.stack([i[1:,:-1],i[1:,1:],i[:-1,1:],i[:-1,:-1]],-1).reshape(-1,4)
me=bpy.data.meshes.new('k'); me.vertices.add(len(V)); me.vertices.foreach_set('co',V.ravel()); me.loops.add(Q.size); me.loops.foreach_set('vertex_index',Q.ravel()); me.polygons.add(len(Q)); me.polygons.foreach_set('loop_start',np.arange(0,Q.size,4)); me.update(calc_edges=True); me.polygons.foreach_set('use_smooth',np.ones(len(Q),bool)); ob=bpy.data.objects.new('k',me); sc.collection.objects.link(ob)
uv=me.uv_layers.new(name='u'); U=np.stack([X/(W/Z),1-Y/(H/Z)],-1).reshape(-1,2)[Q.ravel()]; uv.data.foreach_set('uv',U.astype(np.float32).ravel())
def img(n,a,col=False):
    if a.ndim==2: a=np.repeat(a[...,None],3,2)
    b=bpy.data.images.new(n,W,H,float_buffer=True); b.colorspace_settings.name='Non-Color' if not col else 'Linear Rec.709'; b.pixels.foreach_set(np.concatenate([a,np.ones((H,W,1),np.float32)],2)[::-1].astype(np.float32).ravel()); return b
m=bpy.data.materials.new('k'); m.use_nodes=True; nt=m.node_tree; N=nt.nodes; L=nt.links; b=next(n for n in N if n.type=='BSDF_PRINCIPLED')
def tex(n,a,c=False): t=N.new('ShaderNodeTexImage'); t.image=img(n,a,c); t.interpolation='Cubic'; return t.outputs[0]
L.new(tex('a',np.clip(alb,0,1),True),b.inputs['Base Color']); L.new(tex('r',np.clip(rgh,.05,1)),b.inputs['Roughness']); L.new(tex('m',met),b.inputs['Metallic']); L.new(tex('al',alp),b.inputs['Alpha'])
if emi.max()>0: L.new(tex('e',emi,True),b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=1.
bu=N.new('ShaderNodeBump'); bu.inputs['Distance'].default_value=1/S; bu.inputs['Strength'].default_value=.75; fine=hgt-cv2.GaussianBlur(hgt,(0,0),1.6*Z); L.new(tex('b',fine),bu.inputs['Height']); L.new(bu.outputs[0],b.inputs['Normal']); me.materials.append(m); m.cycles.emission_sampling='NONE'
cx,cyy=W/Z/S/2,-H/Z/S/2
cam=bpy.data.cameras.new('c'); cam.type='ORTHO'; cam.ortho_scale=W/Z/S; co=bpy.data.objects.new('c',cam); co.location=(cx,cyy,10); sc.collection.objects.link(co); sc.camera=co
def sun(e,az,el,c,ang): l=bpy.data.lights.new('s','SUN'); l.energy=e; l.color=c; l.angle=math.radians(ang); o=bpy.data.objects.new('s',l); from mathutils import Euler; o.rotation_euler=Euler((math.radians(90-el),0,math.radians(az))); sc.collection.objects.link(o)
# suns are even over the whole atlas, so parts lit apart sit together on one screen
sun(3.9,-140,24,(1.,.82,.60),5); sun(.75,42,16,(.45,.74,1.),10); sun(.22,0,84,(.9,.95,1.),40)
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; wn=w.node_tree; bg=wn.nodes['Background']; tc=wn.nodes.new('ShaderNodeTexCoord'); no=wn.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=2.2; ra=wn.nodes.new('ShaderNodeValToRGB'); ra.color_ramp.elements[0].position=.38; ra.color_ramp.elements[0].color=(.010,.016,.020,1); ra.color_ramp.elements[1].position=.72; ra.color_ramp.elements[1].color=(.50,.44,.36,1); wn.links.new(tc.outputs['Generated'],no.inputs[0]); wn.links.new(no.outputs[0],ra.inputs[0]); wn.links.new(ra.outputs[0],bg.inputs[0]); bg.inputs[1].default_value=.62
sc.render.filepath=f'/tmp/kit/out/{M}.png'; bpy.ops.render.render(write_still=True); json.dump(P,open(f'/tmp/kit/out/{M}.json','w')); print('done',M)
