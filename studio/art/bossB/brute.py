from bk import *
pose=sys.argv[1] if len(sys.argv)>1 else 'idle'; px=int(sys.argv[2]) if len(sys.argv)>2 else 480; smp=int(sys.argv[3]) if len(sys.argv)>3 else 14; name=sys.argv[4] if len(sys.argv)>4 else 'b_'+pose
A=1. if pose=='attack' else 0.; T0=time.time(); reset(); r=np.random.default_rng(5); X=lambda i,a:np.array(a if A else i,float)
IRON=pbr('iron','#3a464c','#141c20','#66757a',metal=.85,rough=.42,patch=('#8a4422','#34160c'),patchp=(.50,.60),edge='#c9d6d6',edgew=(.515,.57),scale=2.6,bump=.45,streak='#5a2a16',streakp=(.58,.74),wet=.35,ao=.16)
DARK=pbr('dark','#262e33','#0b1013','#48545a',metal=.85,rough=.45,patch=('#6a331b','#24100a'),edge='#9fb0b2',edgew=(.52,.58),scale=3.5,bump=.5,ao=.14)
GOLD=pbr('gold','#a87b32','#3d2810','#e0b45c',metal=.95,rough=.34,patch=('#2f7d6c','#69b79c'),patchp=(.55,.62),edge='#ffe0a0',scale=4); BARN=pbr('barn','#c4bda6','#6d6e5c','#ece5d0',rough=.8,scale=12,grime='#132a2c'); HORN=pbr('horn','#a08a66','#2a1e14','#dcc9a0',rough=.45,scale=3,bump=.7,streak='#1a120b',streakf=(3,3,14),wet=.4,ao=.12); ROPE=pbr('rope','#8a7350','#3b2c1a','#b8a077',rough=.9,scale=14); SKIN=pbr('skin','#5d6f6a','#26352f','#93a39a',rough=.45,scale=4,wet=.7,sss=.15,bump=.6)
KELP=pbr('kelp','#3a5426','#111d0d','#76862f',rough=.3,wet=.8,sss=.2,scale=5); CLOTH=pbr('cloth','#4a2a2c','#180d10','#73484a',rough=.9,scale=4,bump=.7,grime='#0a0f12'); SAIL=pbr('sail','#5d5f55','#23292a','#8b8a78',rough=.9,scale=3,bump=.7,streak='#1a2524'); EYE=emis('#ffb04a',14,'#fff3c8'); BONE=pbr('bone','#cbb58c','#6f5836','#efe3c4',rough=.5,scale=5,wet=.4,grime='#1a120c')
def bronze():
    """bell bronze, verdigris running from the bands, edges of the crack heated to orange"""
    g=G('bronze'); p=g.p; n=g.noise(2.2,9,.65); c=g.ramp(n,[(.32,'#3a2410'),(.55,'#8a5f28'),(.76,'#c99449')]); pat=g.step(g.math('ADD',g.noise(1.5,10,.7,g.map((1.3,1.3,.55))),g.math('MULTIPLY',g.math('SUBTRACT',.5,g.point()),1.6)),.50,.62); run=g.step(g.noise(1,7,.6,g.map((7,7,.5))),.56,.70); v=g.math('MAXIMUM',pat,g.math('MULTIPLY',run,.75)); vc=g.mix(g.noise(9,6),'#1f5a50','#79c0a4'); c=g.mix(v,c,vc)
    e=g.math('MULTIPLY',g.step(g.point(),.515,.57),.9); c=g.mix(e,c,'#ffcf86'); a=g.step(g.ao(.12),.2,.85); c=g.mix(a,'#0c1512',c); h=g.attr('hot'); soot=g.step(h,.05,.5); c=g.mix(g.math('MULTIPLY',soot,.85),c,'#120a07'); g.put(p.inputs['Base Color'],c); g.put(p.inputs['Metallic'],g.math('SUBTRACT',.95,g.math('MULTIPLY',v,.9))); g.put(p.inputs['Roughness'],g.math('ADD',.3,g.math('ADD',g.math('MULTIPLY',v,.4),g.math('MULTIPLY',g.noise(8,5),.15))))
    hh=g.math('ADD',g.noise(9,8,.65),g.math('MULTIPLY',v,.35)); g.put(p.inputs['Normal'],g.bump(hh,.35,.025)); g.put(p.inputs['Emission Color'],g.ramp(h,[(.45,'#000000'),(.75,'#6a1002'),(1.,'#d23a06')])); p.inputs['Emission Strength'].default_value=1.1; p.inputs['Coat Weight'].default_value=.35; p.inputs['Coat Roughness'].default_value=.15; return g.m
BR=bronze()
def lava():
    g=G('lava'); n=g.noise(3.2,8,.65,dist=1.2); v=g.step(g.voro(5,'DISTANCE_TO_EDGE'),0,.16,1,0); f=g.math('ADD',g.math('MULTIPLY',v,.5),g.math('MULTIPLY',n,.9)); g.put(g.p.inputs['Base Color'],(.01,.005,.004,1)); g.put(g.p.inputs['Emission Color'],g.ramp(f,[(.34,'#2a0500'),(.46,'#b82a02'),(.58,'#ff7a08'),(.74,'#ffc238'),(.95,'#fff2a8')])); g.p.inputs['Emission Strength'].default_value=3.6 if A else 2.6; return g.m
LAVA=lava()
# ---------- bell torso
nz,ns=520,900; prof=np.array([(.02,3.02),(.30,3.0),(.54,2.90),(.68,2.70),(.75,2.42),(.81,2.10),(.89,1.78),(1.02,1.50),(1.17,1.33),(1.24,1.24),(1.21,1.17),(1.10,1.20)]); d=np.r_[0,np.cumsum(np.hypot(*np.diff(prof,axis=0).T))]; q=PchipInterpolator(d/d[-1],prof)(np.linspace(0,1,nz)); th=np.linspace(-np.pi,np.pi,ns,endpoint=False)  # th=0 faces the camera
def frieze():
    W,HH=4096,1040; I=np.zeros((HH,W),np.float32); y=lambda z:int(np.interp(-z,-q[::-1,1][::-1],np.arange(nz))*HH/nz); e=np.random.default_rng(3)
    for z,t in ((2.80,10),(2.74,5),(2.36,5),(2.30,12),(1.70,12),(1.64,5),(1.36,9)): cv2.line(I,(0,y(z)),(W,y(z)),1,t)
    for i in range(40):   # rune band
        x=int((i+.5)*W/40); a,b=y(2.66),y(2.44); m=(a+b)//2; pts=[(x-26,a),(x+26,a),(x-26,b),(x+26,b),(x,a),(x,b),(x-26,m),(x+26,m)]
        for k in range(4): p,q2=e.choice(8,2,replace=False); cv2.line(I,pts[p],pts[q2],.8,9,cv2.LINE_AA)
    for i in range(20):   # scalloped waves and drowned coins
        x=int((i+.5)*W/20); c=y(1.86); 
        for R0 in (95,68,40): cv2.ellipse(I,(x,c+20),(R0,int(R0*.62)),0,180,360,.85,8,cv2.LINE_AA)
        cv2.circle(I,(x+W//40,y(1.53)),24,.9,-1,cv2.LINE_AA); cv2.circle(I,(x+W//40,y(1.53)),36,.6,5,cv2.LINE_AA)
    for i in range(10):   # tall niche with a hooded mourner
        x=int((i+.5)*W/10); t,b=y(2.26),y(1.98); cv2.ellipse(I,(x,t+40),(70,40),0,180,360,.8,7); cv2.line(I,(x-70,t+40),(x-70,b),.8,7); cv2.line(I,(x+70,t+40),(x+70,b),.8,7); cv2.ellipse(I,(x,t+46),(20,24),0,0,360,1.,-1); cv2.fillPoly(I,[np.array([(x-16,t+60),(x+16,t+60),(x+42,b),(x-42,b)])],.75); cv2.line(I,(x,t+66),(x,b),.2,6)
    I=cv2.GaussianBlur(I,(0,0),2.2); return cv2.resize(I,(ns,nz),interpolation=cv2.INTER_AREA)
FR=frieze(); TH,ZZ=np.meshgrid(th,q[:,1]); RR=q[:,0][:,None]*np.ones(ns); al=np.linspace(0,1,nz)[:,None]
n1=lambda z,s:fbm(np.stack([z*0+s,z*4.2,z*0],-1),1,5,s); cen=-.16+.42*n1(ZZ,3)+.16*np.sign(np.sin(ZZ*19))*np.abs(np.sin(ZZ*19)); hw=np.interp(ZZ,[1.1,1.35,1.75,2.2,2.62,2.80],[.40,.30,.21,.13,.045,0])*(1+.5*n1(ZZ,8)); D=np.abs(TH-cen)-hw
for z0,sl,L,w in ((1.62,.85,.62,.055),(2.02,-1.1,.5,.045),(2.32,.7,.42,.035)):  # branch cracks
    x=(TH-(-.16+.42*n1(ZZ*0+z0,3))); s_=np.sign(sl); t=x*s_; lin=z0+abs(sl)*t*.55+.07*np.sin(t*26)+.03*np.sin(t*61); w2=w*np.clip(1-t/L,0,1)*(t>0); D=np.minimum(D,np.where((t>0)&(t<L),(np.abs(ZZ-lin)-w2)*1.1,9))
D=np.where(ZZ>2.84,1.,D); inside=D<0; dent=fbm(np.stack([np.cos(TH)*2,np.sin(TH)*2,ZZ*1.6],-1),1,3,4)*.055; RR=RR+FR*.030*np.clip(D*12,0,1)+dent+np.exp(-(D/.05)**2)*.03*(D>0)
Pb=np.stack([np.sin(TH)*RR,-np.cos(TH)*RR*.92,ZZ+.02*np.sin(TH*5)*(al>.8)],-1); hot=np.clip(1.05-np.clip(D,0,1)/.085,0,1)*(ZZ<2.9); F=quads(nz,ns,True); keep=~inside.reshape(-1)[F].any(1); F=F[keep][:,::-1]; bell=mk(Pb,F,BR,at=dict(hot=hot.reshape(-1))); s=bell.modifiers.new('s','SOLIDIFY'); s.thickness=.085; s.offset=1 if False else -1
fc=ball((0,.10,1.92),.70,LAVA,s=(1,.8,1.25),seg=96); disp(fc,.34,2.6,5,3); pt((-.15,-.62,1.75),30+50*A,'#ff7a2a',.12); pt((0,-.1,1.15),70+60*A,'#ff6a20',.2); pt((-.22,-1.25,1.45),9+20*A,'#ff8a3a',.2)
# crown loops of the bell become the gorget
lathe([(.62,2.86),(.60,3.02),(.52,3.12),(.40,3.16)],DARK,64,30,thick=.05); 
for k in range(9): a=k/9*2*math.pi; c=np.array([math.sin(a)*.60,-math.cos(a)*.56,2.97]); v,f=torus(.085,.032,16,10,0); mk(xf(v,look((math.cos(a),math.sin(a),0)),c),f,GOLD)
# ---------- helpers for plate
def lame(p0,p1,r0,r1,m=IRON,ov=.0,sq=.9,n=1,flare=.10,seed=0,spin=0,riv=6):
    """n overlapping rolled lames from p0 to p1"""
    p0,p1=np.asarray(p0,float),np.asarray(p1,float); ax=p1-p0; L=np.linalg.norm(ax); M=align(ax/L,spin)
    for i in range(n):
        a=i/n*L; b=(i+1)/n*L*(1+ov)+.03; ra=r0+(r1-r0)*i/n; rb=r0+(r1-r0)*(i+1)/n; R1=rb*(1+flare); o=lathe([(ra*.86,a-.01),(ra*.97,a+.01),(ra*1.02,a+(b-a)*.3),(rb*1.02,a+(b-a)*.8),(R1,b-.03),(R1+.022,b-.012),(R1+.02,b+.012),(R1-.02,b+.014)],m,72,34,mod=lambda P,t,th:P*[1,sq,1],M=(M,p0,1),thick=.022); disp(o,.035,3.2,4,seed+i)
        if riv: th_=np.arange(riv)/riv*2*math.pi+i*.4; z=a+(b-a)*.28; rr=ra*1.02+(rb-ra)*.28+.012; rivets([xf([math.cos(t)*rr,math.sin(t)*rr*sq,z],M,p0) for t in th_],[M@np.array([math.cos(t),math.sin(t)/sq,0]) for t in th_],.026,GOLD)
def pauldron(c,s,R0,seed,spike=True):
    ax=np.array([s*.78,-.30,.62]); ax/=np.linalg.norm(ax); M=align(ax,0,(0,-1,0))
    for k in (3,2,1,0):
        a0,a1=k*.42-.06,(k+1)*.42+.10; a0=max(a0,.001); na,nb=40,150; aa=np.linspace(a0,a1,na); bb=np.linspace(-np.pi,np.pi,nb,endpoint=False); AA,BB=np.meshgrid(aa,bb,indexing='ij'); t=(AA-a0)/(a1-a0); Rk=R0*(1-.012*k)+.055*t**7+(.016*(t>.93)); Rk=Rk+.02*np.cos(BB*6)*t; P=np.stack([np.sin(AA)*np.cos(BB)*Rk,np.sin(AA)*np.sin(BB)*Rk*1.04,np.cos(AA)*Rk*.86],-1); o=grid(xf(P,M,c),IRON if k%2==0 else DARK,True,thick=.03); disp(o,.05,2.6,4,seed+k); 
        n=14; bbv=np.arange(n)/n*2*np.pi; am=a0+(a1-a0)*.72; rivets([xf([math.sin(am)*math.cos(b)*R0*1.02,math.sin(am)*math.sin(b)*R0*1.06,math.cos(am)*R0*.88],M,c) for b in bbv],[M@np.array([math.sin(am)*math.cos(b),math.sin(am)*math.sin(b),math.cos(am)]) for b in bbv],.030,GOLD)
        if k==1: barnacles(o,150,BARN,lambda P,N:np.clip(N[:,2]*1.2-N[:,1]*.6,0,1),(.018,.062),seed,clump=-.02)
        if k==0: barnacles(o,70,BARN,lambda P,N:(N[:,2]>.1)*1.,(.02,.075),seed+3,clump=.0)
    if spike:
        for (x,y,L) in ((.0,.0,.62),(.36,.30,.42),(-.34,.32,.44)): d=M@np.array([x,y,1]); d/=np.linalg.norm(d); b=np.asarray(c)+d*R0*.86; sweep([b-d*.05,b+d*L*.4,b+d*L*.75+[0,0,.05],b+d*L+[0,0,.14]],[.125,.095,.055,.006],HORN,70,24,mod=lambda t,th:1+.06*np.sin(t*60)*(1-t)); v,f=torus(.13,.035,24,10,0); mk(xf(v,align(d),b+d*.03),f,GOLD)
def gaunt(p,M,sz,mir,grip=True,seed=0):
    """armoured fist; local +Z along forearm to knuckles, -Y palm"""
    S=Sdf((-.5,-.6,-.35),(.5,.4,.8),.014); S.k=.03; S.cap([(0,0,-.3),(0,0,.05)],[.15,.17]); S.box((0,.02,.20),(.21,.13,.19),k=.05)
    for i in range(4):
        x=(i-1.5)*.108; c=(1.45 if grip else .55)+r.normal()*.06; q_=np.array([x,.04,.36]); a=.35 if grip else .1; an=0 if grip else (i-1.5)*.16
        for L,w in ((.17,.072),(.15,.064),(.13,.055)):
            e=q_+L*np.array([math.sin(an),-math.sin(a),math.cos(a)]); mid=(q_+e)/2; Mx=look(np.cross((e-q_)/L,(1,0,0))*-1 if False else (0,-math.cos(a),-math.sin(a)),(math.sin(an),-math.sin(a),math.cos(a))); S.box(mid,(w*.82,w*.86,L*.55),Mx,k=.012); S.ell(q_,(w*1.0,w*1.12,w*.95),k=.015); q_=e; a+=c
        if not grip: S.cap([q_,q_+.16*np.array([math.sin(an),-math.sin(a-c*.6),math.cos(a-c*.6)])],[.045,.006],k=.02)
    t=[(-.18,-.02,.10),(-.30,-.14,.24),(-.22,-.30,.36) if grip else (-.38,-.2,.42)]; S.cap(t,[.09,.075,.06],k=.03); S.ell(t[1],.085,k=.02)
    v,F=pfix(S.mesh()); v=v*[mir,1,1]; F=F if mir>0 else F[:,::-1]; o=mk(xf(v,M,p,sz),F,DARK); disp(o,.02,7,3,seed); 
    o=lathe([(.17,-.42),(.20,-.36),(.21,-.14),(.29,-.02),(.31,.01),(.28,.02)],IRON,64,30,mod=lambda P,t,th:P*[1.05,.82,1],M=(M,p,sz),thick=.022); 
    v,f=proto(ball((0,0,0),1,None,s=(.075,.05,.075),seg=16)); [mk(xf(v,M,xf([(i-1.5)*.108*mir,.13,.33],M,p,sz),sz),f,GOLD) for i in range(4)]; return lambda q:xf(q,M,p,sz)
def limb(sh,el,ha,s,seed):
    sh,el,ha=map(lambda a:np.asarray(a,float),(sh,el,ha)); b=fuse2([(sh,.26),((sh+el)/2+[0,.02,0],.27),(el,.20)],[(el,.20),((el*.6+ha*.4),.25),(ha,.13)],seed); u=el-sh; lame(sh+u*.30,sh+u*.92,.33,.29,DARK,.25,.95,3,.09,seed); f=ha-el
    lathe([(.0,-.16),(.14,-.15),(.24,-.06),(.27,.02),(.22,.10),(.12,.13)],IRON,48,24,M=(align(np.cross(np.cross(u,f),u+f)*-1 if np.linalg.norm(np.cross(u,f))>.05 else (0,1,0)),el+np.array([0,.06,0]),1.05),thick=.02); lame(el+f*.16,el+f*.60,.29,.36,IRON,.12,.92,2,.10,seed+5); lame(el+f*.56,el+f*.90,.33,.20,IRON,.05,.92,1,-.05,seed+9,riv=8); v,F=torus(.345,.032,48,10,0); mk(xf(v*[1,.93,1],align(f),el+f*.60),F,GOLD)
    k=f/np.linalg.norm(f); 
    for j in range(3): c=el+f*(.26+.14*j); sd=np.cross(k,(0,0,1.)); sd/=np.linalg.norm(sd); o=np.array([s*.8,-.2,.35]); o=o-k*(o@k); o/=np.linalg.norm(o); sweep([c+o*.26,c+o*.42-k*.02,c+o*(.60-.05*j)-k*.10],[.085,.055,.006],HORN,40,16)
def fuse2(a,b,seed):
    al_=[p for p,_ in a+b]; lo=np.min(al_,0)-.4; hi=np.max(al_,0)+.4; S=Sdf(lo,hi,.03); S.k=.1; S.cap([p for p,_ in a],[w for _,w in a],n=8); S.cap([p for p,_ in b],[w for _,w in b],n=8); o=S.obj(SKIN); disp(o,.05,5,4,seed); return o
# ---------- arms
ShL,ElL,HaL=X((-1.02,.02,2.62),(-1.04,-.10,2.60)),X((-1.62,-.05,2.02),(-1.72,-.45,2.22)),X((-1.60,-.52,1.42),(-1.62,-1.15,1.95))
ShR,ElR,HaR=X((1.02,.02,2.62),(1.04,.08,2.74)),X((1.64,-.02,2.06),(1.72,.02,3.10)),X((1.56,-.62,1.66),(1.28,-.30,3.86))
limb(ShL,ElL,HaL,-1,10); limb(ShR,ElR,HaR,1,20); pauldron(ShL+[-.06,.0,.12],-1,.56,1); pauldron(ShR+[.06,.0,.12],1,.56,2)
def hbasis(z,y): z=np.asarray(z,float)/np.linalg.norm(z); y=np.asarray(y,float); y=y-z*(y@z); y/=np.linalg.norm(y); return np.stack([np.cross(y,z),y,z],1)
fL=HaL-ElL; gaunt(HaL+fL*.10,hbasis(fL,X((-1,-.1,.25),(-.2,.25,1))),1.12,-1 if not A else 1,grip=not A,seed=1)
fR=HaR-ElR; 
if A: sd=np.array([-.93,-.12,.36]); MR=hbasis(fR,(.7,.75,.4))
else: sd=np.array([.02,-.16,-1.]); MR=hbasis(fR,(.3,.6,.8))
sd/=np.linalg.norm(sd); g=gaunt(HaR+fR*.10,MR,1.12,1,seed=2); gc=g(np.array([0,-.20,.36]))
# ---------- the clapper, torn out of the bell and swung as a maul
LL=.68 if not A else 1.10; hd=gc+sd*LL; bk_=gc-sd*(.62 if not A else .85); sweep([bk_,gc,gc+sd*LL*.6,hd],[.062,.066,.08,.12],DARK,120,20,jit=(.12,8)); rope([gc-sd*.26,gc+sd*.0,gc+sd*.28],.082,ROPE); v,F=torus(.15,.045,32,12,0); mk(xf(v,look(np.cross(sd,(0.3,1,0))),bk_-sd*.16),F,DARK); M=align(sd)
cl=lathe([(.10,-.42),(.14,-.38),(.13,-.30),(.20,-.24),(.36,-.05),(.44,.16),(.42,.34),(.30,.50),(.14,.58),(.001,.60)],IRON,96,90,M=(M,hd,1)); disp(cl,.07,3,4,8); 
for z,R0 in ((-.27,.19),(.16,.455)): v,F=torus(R0,.038,64,10,0); mk(xf(v,M,xf([0,0,z],M,hd)),F,GOLD)
for k in range(8): a=k/8*2*math.pi+.2; dv=M@np.array([math.cos(a),math.sin(a),.1]); b=xf([0,0,.16],M,hd)+dv*.42; sweep([b,b+dv*.10,b+dv*.24],[.075,.06,.008],DARK,24,14)
barnacles(cl,90,BARN,lambda P,N:(((P-hd)@sd)<.35)*1.,(.02,.06),4,clump=.0); chain([bk_-sd*.3,bk_-sd*.3+[.15,-.1,-.35],bk_-sd*.3+[.05,-.05,-.75]] if not A else [bk_-sd*.3,bk_-sd*.35+[.12,-.12,-.40],bk_-sd*.3+[.2,-.1,-.85]],.055,DARK)
if A:
    e=ball(tuple(xf([0,0,.24],M,hd)),.30,LAVA,s=(1,1,1),seg=48); pt(hd+sd*.2+[0,-.7,-.1],25,'#ff7a2a',.2)
# ---------- helm and horns
hc=X((-.05,-.38,3.38),(-.10,-.62,3.20)); HM=look((-.28,-1,-.22-.22*A)); S=Sdf((-.55,-.6,-.62),(.55,.6,.62),.0125); S.k=.05
S.ell((0,.03,.10),(.335,.40,.40)); S.cap([(0,-.03,.08),(0,-.05,-.32)],[.33,.27],k=.08); S.cap([(0,-.38,.20),(0,-.43,-.10),(0,-.33,-.46)],[.045,.06,.04],k=.05); S.cap([(-.34,-.12,.10),(-.17,-.36,.09),(0,-.44,.05),(.17,-.36,.09),(.34,-.12,.10)],[.06,.07,.075,.07,.06],k=.03,n=20); S.cap([(0,-.42,.12),(0,-.30,.44),(0,.08,.55),(0,.38,.34)],[.045,.055,.06,.04],k=.02,n=16)
S.ell((0,.05,-.62),(.30,.30,.20),k=.04,op=1)
for x in (-1,1): S.box((x*.155,-.40,-.035),(.112,.20,.036),(0,-x*13,x*-20),k=.012,op=1); [S.box((x*(.08+.06*k),-.36,-.24-.035*k),(.018,.2,.075),(0,x*-8,x*-16),k=.01,op=1) for k in range(3)]
v,F=pfix(S.mesh()); helm=mk(xf(v,HM,hc),F,IRON); disp(helm,.03,5,4,3); mk(xf(proto(ball((0,-.02,-.02),.27,None))[0]*[1,1,.95],HM,hc),proto(ball((0,0,0),.27,None))[1],pbr('void','#050607','#010101',None,ao=0))
for x in (-1,1): b=proto(ball((0,0,0),1,None,s=(.105,.06,.034),seg=20)); mk(xf(b[0],HM@euler(0,-x*13,0),xf([x*.15,-.29,-.035],HM,hc)),b[1],EYE); pt(xf([x*.14,-.46,-.03],HM,hc),4+4*A,'#ffa040',.03)
pt(xf([0,-.30,-.32],HM,hc),6,'#ff6a20',.03)
for x in (-1,1):
    f=lambda *a:xf(np.array(a)*[x,1,1],HM,hc)
    pts=[f(.27,.02,.22),f(.56,.02,.30),f(.86,-.08,.52),f(.92,-.22,.88),f(.74,-.30,1.16)] if x<0 else [f(.27,.02,.22),f(.56,.02,.30),f(.84,-.08,.48),f(.93,-.18,.74)]
    sweep(pts,[.155,.150,.115,.07,.008] if x<0 else [.155,.15,.12,.092],HORN,240,40,mod=lambda t,th:1+.075*np.abs(np.sin(t*46+.5*np.sin(th)))**.5*(1-.6*t)+.03*np.sin(th*5),jit=(.05,7)); 
    if x>0: 
        for k in range(6): e=np.random.default_rng(k).normal(size=3)*.045; p=f(.93,-.18,.74)+e; sweep([p-[0,0,.05],p+[e[0],e[1],.07+.10*abs(e[2])/.05*.5]],[.034,.003],HORN,8,8)
    for t_ in (.0,.045): v,F=torus(.165-.3*t_,.032,40,10,0); d=pts[1]-pts[0]; d/=np.linalg.norm(d); mk(xf(v,align(d),pts[0]+d*(.05+t_*2)),F,GOLD)
    c=[f(.74,.02,.28),f(.76,-.04,-.05),f(.72,-.1,-.2)]; chain(c,.028,DARK)
    v,F=proto(lathe([(.01,.12),(.05,.11),(.07,.04),(.085,-.05),(.12,-.11),(.10,-.115)],None,32,20,thick=.012)); mk(xf(v,None,c[-1]-[0,0,.10],1.15),F,GOLD)
# ---------- belts, chains, small bells
for z,rr,a0 in ((2.55,.88,.3),(1.98,1.03,-.35)): C=[(math.sin(a)*rr,-math.cos(a)*rr*.94,z+a0*math.sin(a)*.55+.02) for a in np.linspace(-2.4,2.4,11)]; chain(C,.062,DARK,3)
for a,L,s_ in ((.62,.34,1.),(.95,.50,.8),(1.22,.30,.9),(-1.05,.42,.95),(-.72,.26,.7)):
    b=np.array([math.sin(a)*1.20,-math.cos(a)*1.12,1.24]); chain([b,b+[0,-.02,-L*.5],b+[0,0,-L]],.03,DARK); v,F=proto(lathe([(.01,.20),(.09,.18),(.12,.06),(.14,-.06),(.20,-.16),(.17,-.17)],None,40,24,thick=.016)); o=mk(xf(v,euler(r.normal()*8,r.normal()*10,0),b-[0,0,L+.14],s_),F,GOLD); ball(tuple(b-[0,0,L+.33*s_]),.05*s_,DARK,seg=14)
barnacles(bell,420,BARN,lambda P,N:(((P[:,2]<1.42)|((P[:,2]>2.5)&(P[:,2]<2.86)))&(P[:,1]<.2)&(np.abs(np.arctan2(P[:,0],-P[:,1])+.16)>.42))*1.,(.018,.062),6,clump=.02)
for i in range(13): a=r.uniform(-1.5,1.5); 
for i,a in enumerate((-1.4,-1.15,-.86,.55,.84,1.1,1.45,.35)): kelp((math.sin(a)*1.23,-math.cos(a)*1.15,1.26),.45+.5*r.random(),KELP,.07,i)
kelp(ShL+[-.35,-.42,.25],1.0,KELP,.08,31); kelp(ShR+[.25,-.45,.2],.85,KELP,.075,32); kelp(ShL+[-.1,-.52,.12],.62,KELP,.06,33)
# ---------- hips and legs
S=Sdf((-.9,-.6,.4),(.9,.7,1.6),.03); S.k=.15; S.ell((0,.05,1.12),(.62,.42,.34)); disp(S.obj(DARK),.04,4,4)
for x in (-1,1):
    hp=np.array([x*.36,.05,1.05]); kn=X((x*.58,-.22,.66),(x*(.62+.06*(x<0)),-.22-.22*(x<0),.68)); an=X((x*.66,.02,.16),(x*(.72+.08*(x<0)),.05-.35*(x<0)+.2*(x>0),.16)); lame(hp,kn+[0,0,.02],.34,.30,IRON,.25,1.,3,.10,40+x); lame(kn+(an-kn)*.05,an,.28,.27,IRON,.2,1.,2,.14,50+x); k_=lathe([(.0,-.15),(.12,-.14),(.22,-.05),(.24,.03),(.17,.09)],DARK,40,24,M=(align((x*.15,-1,.15)),kn+[0,-.20,.02],1.1),thick=.02); sweep([kn+[0,-.34,.02],kn+[x*.02,-.50,.08],kn+[x*.03,-.58,.22]],[.08,.05,.005],HORN,30,14)
    for j in range(5): c=an+np.array([x*.02*j,.10-.125*j,-.02-.018*j]); o=ball((0,0,0),1,DARK if j%2 else IRON,s=(.25-.018*j,.15,.17-.018*j),seg=40); V=gv(o); V[:,2]=np.maximum(V[:,2],-.05); sv(o,V*1.02+c)
    for j in (-1,0,1): c=an+np.array([x*.10+j*.12,-.50,-.10]); sweep([c,c+[j*.02,-.10,.02],c+[j*.04,-.20,-.05]],[.06,.045,.005],HORN,20,12)
def flap(cx,cy,z,w,L,m,seed,out=(0,-1)):
    s=np.linspace(-1,1,70); t=np.linspace(0,1,80); SS,TT=np.meshgrid(s,t); ln=L*(1+.55*fbm(np.stack([SS*4,SS*0,SS*0+seed],-1),1,5)); fo=np.sin(SS*7+seed+TT)*.05*TT**.6+np.sin(SS*15+seed)*.02*TT; P=np.stack([cx+SS*w*(1-.12*TT)+.03*np.sin(TT*5+seed),cy+out[1]*(fo+.10*np.sin(TT*2.2)),z-ln*TT],-1); 
    hole=fbm(np.stack([SS*5,TT*5,SS*0+seed],-1),1,3)>.30-.10*TT; F=quads(80,70); F=F[~hole.reshape(-1)[F].any(1)]; o=mk(P,F,m); q_=o.modifiers.new('s','SOLIDIFY'); q_.thickness=.018
flap(0,-.62,1.26,.34,1.02,CLOTH,1); flap(-.62,-.45,1.24,.26,.80,SAIL,2); flap(.62,-.45,1.24,.26,.78,SAIL,3); flap(0,-.72,1.24,.17,.70,SAIL,4)
nu_=140; SS,TT=np.meshgrid(np.linspace(-1,1,nu_),np.linspace(0,1,120)); ln=2.35*(1+.30*fbm(np.stack([SS*4,SS*0,SS*0+9],-1),1,5)); P=np.stack([SS*(.95+.62*TT)+.05*np.sin(TT*6),.42+.45*TT-.20*SS**2+.10*np.sin(SS*13+TT*2)*TT**.5+.05*np.sin(SS*29)*TT,2.85-ln*TT],-1); hole=fbm(np.stack([SS*5,TT*5,SS*0],-1),1,3)>.36-.14*TT; F=quads(120,nu_); o=mk(P,F[~hole.reshape(-1)[F].any(1)],CLOTH); o.modifiers.new('s','SOLIDIFY').thickness=.02
# embers lifting from the crack
b=proto(ball((0,0,0),1,None,seg=8)); stamp(b,[(None,(-.15+r.normal()*.38,-1.0-.35*r.random(),1.2+2.3*r.random()**1.3),.006+.014*r.random()**2) for _ in range(46+50*int(A))],emis('#ff7a20',3.2,'#ffb050'))
# skulls hung as clappers from the belt
sk=skull(.02); stamp(sk,[(euler(8,0,-28),(-.62,-1.20,1.02),.27),(euler(5,8,14),(.30,-1.22,.98),.24)],BONE)
# whole figure turns a little to our left
from mathutils import Matrix
Y=Matrix.Translation((0,.0,0))@Matrix.Rotation(math.radians(-9),4,'Z')@(Matrix.Rotation(math.radians(0),4,'X'))
bpy.context.view_layer.update()
for o in list(bpy.data.objects): o.matrix_world=Y@o.matrix_world
import resource; print(resource.getrusage(resource.RUSAGE_SELF).ru_maxrss//1024,'MB'); print('built',round(time.time()-T0,1),flush=True)
bpy.context.scene.world.node_tree.nodes['Background'].inputs[1].default_value=1.0; rig(4.2,k=1.2); lamp((-1.5,-5.5,2.2),130,'#7fb8c0',3,(0,0,1.8)); hidelamps(); camera(5.9,2.38,el=11,cx=.0); shoot(name,px,smp); print('total',round(time.time()-T0,1))
