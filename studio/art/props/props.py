"""python3 props.py "0_rock1 chest ..." [final] : every standing thing on the shore. One function a piece; +X right, -Y towards us, z up, about 2.2 wide."""
from pk import *; import time as _t
P={}
def piece(**kw):
    def d(f): P[f.__name__.lstrip('_')]=(f,kw); return f
    return d
G=None
def g_(s): return [G[k] for k in s.split()]
# ---------- 0 Saltmarsh ----------
def hull(M_,L=1.05,W=.5,D=.48,paint_=None,band=None,inner=None,iron=None,hole=None,n=6,seed=1,ribs=True,cutx=None):
    """clinker dinghy, keel down along X, bow at +X; hole=(t,s,rt,rs) stove-in planks; cutx=(where it was snapped off)"""
    with grp(M_):
        prof=lambda t:np.clip(1-np.abs(np.where(t>0,t,t*.62))**2.5,0,1)
        def pos(t,s): # t -1..1 along, s -1..1 across (0 keel)
            w=W*prof(t)**.8; d=D*(.55+.45*prof(t)); sh=.17*t*t+.1*np.maximum(t,0)**3; a=np.abs(s); y=np.sign(s)*w*np.sin(np.clip(a,0,1)*1.45)**.9; z=-d*np.cos(np.clip(a,0,1)*1.5)**.75+sh*a; return np.stack([t*L+.1*np.maximum(t,0)**2*a,y,z],-1)
        for sd in (-1,1):
            for i in range(n):
                s0,s1=i/n,(i+1.12)/n
                def fn(U_,V_,s0=s0,s1=s1,i=i): t=U_*2-1; s=sd*(s0+(s1-s0)*V_); X=pos(t,s); o=.02*V_-.004; X[...,1]+=sd*o*1.3; X[...,2]-=o*.5; X[...,2]+=.006*vn(np.stack([U_*9,V_*0,U_*0+i+sd*7],-1),seed); return X
                def kp(U_,V_,i=i):
                    t=U_*2-1; s=sd*(s0+(s1-s0)*V_); k=np.ones_like(t,bool); j=.09*vn(np.stack([V_*3.,V_*0+i*3.3,V_*0+sd],-1),seed+i)+.05*((i%3)-1)
                    if hole: k&=~(((t-hole[0]+j)/hole[2])**2+((s-hole[1])/hole[3])**2<1)
                    if cutx is not None: k&=t>cutx+j*1.6
                    return k
                sheet(fn,90,4,band if i==n-1 else paint_,False,kp,.026)
        tt=[t for t in np.linspace(-1,1,26) if cutx is None or t>cutx+.03]; e=lambda t,s,o=0:V(pos(np.array([t]),np.array([s]))[0])+V((0,0,o))
        for sd in (-1,1): sweep([e(t,sd*1.0,.015) for t in tt],.03,inner,flat=(1,.8),k=8)
        kl=[t for t in tt if t<.93]; sweep([e(t,0,-.03) for t in kl]+[e(1,0,.1),e(1,1,.1)],.036,inner,k=8,flat=(1.3,.7),up=(0,1,0))
        if ribs:
            for t in np.linspace(-.85,.8,9):
                if cutx is not None and t<cutx-.1: continue
                sweep([e(t,s,.03)*1 for s in np.linspace(-.97,.97,13)],.019,inner,k=7,up=(1,0,0))
        for t in (-.35,.3):
            if cutx is None or t>cutx: y=W*float(prof(np.array(t)))**.8*.92; box((t*L,0,-.1),(.17,2*y,.035),inner,cuts=5,seed=seed+int(t*9))
        if cutx is None:
            def tr(U_,V_): s=U_*2-1; X=pos(np.full_like(s,-1.),s); X[...,2]=X[...,2]*(1-V_)+V_*(.17+.03); return X
            sheet(tr,24,8,paint_,False,None,.04)
        return pos
@piece(W=2.35,H=1.7,turn=16)
def _0_rock1():
    wood,wood2,rope_,iron,rust,barn,klp,sea,red,mst,mud=g_('wood wood2 rope iron rust barn klp sea red mst mud')
    # the bow half of a dinghy, heeled over against its own mooring post
    M_=rotM((.12,-.12,.44),58,-13,6); hull(M_,1.12,.55,.52,sea,red,wood,iron,hole=(.12,-.42,.24,.3),seed=3); rock((.02,-.3,.0),(.92,.32,.24),mud,9,10,.09)
    post_(.62,.42,.17,1.5,wood,2,(.08,.02),band=rust,broken=.16); post_(-.72,.5,.15,1.12,wood2,5,(-.1,.03),band=rust,broken=.2)
    wrap((.68,.43,1.13),(.06,0,1),.185,.034,rope_,4,seed=1); rope([(.66,.3,1.1),(.3,.1,.98),(-.2,.2,.72),(-.68,.42,.86)],.03,rope_); wrap((-.79,.5,.86),(-.08,0,1),.165,.03,rope_,3)
    rock((-.92,-.05,.14),(.34,.3,.28),mst,4); rock((.98,-.1,.12),(.26,.26,.24),mst,7,sub=5); rock((.2,.35,.1),(.6,.3,.36),mst,8)
    torus((-.86,-.42,.05),.13,.03,rope_,(0.1,-.3,1),n=30); torus((-.84,-.43,.1),.11,.03,rope_,(0,.1,1),n=30)
    pebbles(13,[mst,barn,mud],1.02,.66,.08,3); grass(9,klp,1.05,.45,.42,2,1.7)
    grass(5,klp,.6,.62,.3,12,1.2); weeds([(-.86+.02*i,-.34,1.0-.01*i) for i in range(3)]+[(.98,-.3,.86),(.9,-.36,.8)],klp,3,(.2,.4),.04)
    weeds([(.55,.25,1.3),(.72,.24,1.25),(-.82,.35,.9)],klp,8,(.3,.5),.04)
@piece(W=2.3,H=1.75,turn=18)
def _0_rock2():
    wood,wood2,rope_,iron,rust,barn,klp,mst,mud,red=g_('wood wood2 rope iron rust barn klp mst mud red')
    # stump of the old jetty: five piles, a cross beam and the last of the deck
    L=[post_(x,y,r,h,m,i,l,band=(rust if i in (0,3) else None),broken=.22) for i,(x,y,r,h,m,l) in enumerate(((-.78,-.12,.2,1.0,wood,(-.05,0)),(-.3,.36,.18,1.38,wood2,(.02,0)),(.24,-.2,.22,.8,wood2,(.03,0)),(.44,.4,.19,1.6,wood,(.09,0)),(.88,-.02,.18,1.12,wood,(.1,0))))]
    for o in (L[0],L[2],L[4]): barnacles(o,46,.055,barn,lambda p,n:p[2]<.62 and n[1]<.3,3,2.2,-.15)
    for i,(x,y,z,l,a,b) in enumerate(((-.2,-.36,.52,1.75,3,4),(.12,-.06,.98,1.5,-9,-3),(-.1,.12,1.04,1.2,7,2))): box((x,y,z),(l,.2,.075),(wood,wood2)[i==0],(math.radians(12*(i-1)),math.radians(a),math.radians(b)),.012,.02,i+3,cuts=9)
    rope([(-.95,-.3,.86),(-.5,-.5,.36),(-.1,-.5,.3),(.25,-.46,.7)],.032,rope_); wrap((.255,-.2,.66),(.03,0,1),.24,.034,rope_,3); wrap((-.82,-.12,.8),(-.05,0,1),.215,.034,rope_,3)
    chain([(.92,-.2,.95),(.8,-.42,.45),(.55,-.55,.12),(.25,-.62,.04),(-.1,-.62,.04)],.055,iron)
    rock((-.4,.02,.2),(.52,.4,.46),mst,14); rock((.62,.1,.16),(.42,.4,.42),mst,15); rock((.1,.45,.3),(.85,.34,.62),mst,16); box((.12,.12,.74),(1.35,.07,.2),wood2,(.05,.04,-.03),.012,.02,40,cuts=9)
    pebbles(12,[mst,mud,barn],1.02,.6,.08,5); grass(8,klp,1.05,.42,.4,4); weeds([(-.8+.17*i,-.45,.55) for i in range(8)],klp,5,(.2,.42),.036); weeds([(.44,.2,1.3),(-.3,.2,1.2),(.9,-.2,.95)],klp,9,(.3,.5),.04)
@piece(W=2.35,H=1.7,turn=18)
def _0_rock3():
    rope_,iron,rust,barn,klp,mst,mud=g_('rope iron rust barn klp mst mud'); cor=M('cor','#e8674a','#8a2a24',None,0,.5,0,9,.5,edge=.9)
    # tide-worn boulders and the anchor that did not hold
    R=[rock((-.5,.22,.36),(.6,.5,.52),mst,21,rot=(0,8,0)),rock((.5,.3,.42),(.58,.46,.62),mst,22,rot=(0,-10,20)),rock((.0,.0,.1),(.5,.34,.3),mst,23),rock((.98,-.05,.1),(.24,.24,.24),mst,24,sub=5),rock((-1.0,-.16,.1),(.24,.22,.22),mst,26,sub=5)]
    for i,o in enumerate(R[:3]): barnacles(o,44,.055,barn,lambda p,n:n[1]<.35 and p[2]<.8 and abs(p[0])>.3,i+3,1.8,.02)
    ank=M('ank','#c0683c','#4a2a22','#4a565a',.35,.45,.5,5,.6,edge=1,edgec='#ffd8a8',wet=.25)
    with grp(rotM((-.02,-.52,.72),-20,-24,8,1.12)):
        sweep([(0,0,-.55),(0,0,.62)],[.085,.065],ank,k=14,lump=.1,n=40); sweep([(-.6,.0,-.06),(-.5,.0,-.34),(-.26,0,-.55),(0,0,-.62),(.26,0,-.55),(.5,.0,-.34),(.6,.0,-.06)],[.04,.075,.095,.11,.095,.075,.04],ank,n=70,lump=.1,k=14)
        for s in (-1,1): sweep([(s*.36,-.02,-.2),(s*.56,-.03,-.13),(s*.66,-.02,.14)],[.15,.14,.01],ank,flat=(.35,1),up=(0,1,0),n=20)
        sweep([(-.42,.0,.42),(0,-.02,.45),(.42,.0,.42)],[.05,.085,.05],G['wood'],k=10,lump=.12); torus((0,0,.74),.13,.035,iron,(0,1,.2)); wrap((0,0,.45),(0,0,1),.1,.022,rope_,4)
        chain([(0,-.03,.62),(.2,-.1,.4),(.3,-.1,-.02),(.16,-.12,-.34)],.055,iron)
    for x,y,z,s in ((-.82,-.22,.5,1),(.78,-.12,.62,.9)):
        for j in range(7): r=Rn(j+int(x*9)); d=U((r.uniform(-.6,.6),-.6,r.uniform(.3,1))); q=V((x,y,z)); sweep([q,q+d*.11*s,q+d*.2*s+V((0,0,.03))],[.03,.024,.01],cor,k=7)
    pebbles(12,[mst,mud,barn],1.04,.6,.08,8); grass(8,klp,1.08,.42,.4,7); weeds([(-.85+.16*i,-.36+.02*(i%3),.62-.02*i) for i in range(7)],klp,12,(.25,.45),.04); weeds([(-.4,-.25,1.0),(-.2,-.2,1.02),(.5,-.1,.82)],klp,13,(.3,.5),.045)
# ---------- 1 Cinder Coast ----------
def embers(ps,seed=0,col='#ff7a24'):
    m=fireM(4,9)
    for i,(p,s) in enumerate(ps): rock(p,(s,s*.8,s*.7),m,seed+i,8,.1,3); GL.append((V(p),s*3+.08,'#ff8a34',.55))
@piece(W=2.35,H=1.7,turn=22)
def _1_rock1():
    iron,rust,brass,brick,slag=g_('iron rust brass brick slag'); hot=crackle(M('sl2','#4a3b3a','#141418','#6a3022',.3,.5,.1,3.4,.9,edge=.8,edgec='#e8b9a0'),s=3.4,cover=.55); plate=M('plate','#a5583a','#33221e','#3f4a4e',.45,.42,.75,3.2,.6,edge=1,edgec='#ffcf9f',wet=.25,streak=.3,streakc='#d8a070')
    # a ship's boiler rolled ashore, split along its belly, still warm
    M_=frame((.95,.02,.6),(-1,.05,.06),(0,0,1)); R=.6; dn=lambda X,z:.03*fbm(np.stack([np.sin(X*6.283)*1.6,np.cos(X*6.283)*1.6,z*2],-1),3,5)
    def kp(X,Y): z=Y*1.9; c=.1+.045*np.sin(z*7)+.03*np.sin(z*19); w=.052*np.clip(np.sin((z-.7)/.95*np.pi),0,1)*(z>.7)*(z<1.65); return np.abs(X-c)>w
    lathe(M_,[(0,R*.98),(.03,R),(.6,R),(1.2,R),(1.85,R),(1.9,R*.97)],plate,150,90,.03,dn,kp)
    fire=fireM(3.2)
    with grp(M_): sweep([(0,0,.12),(0,0,1.5)],.5,fire,k=24)
    with grp(M_):
        lathe(Matrix(),[(-.13,.02),(-.12,.25),(-.07,.45),(0,R*.99),(.02,R)],plate,100,30,.02); lathe(Matrix(),[(1.88,R),(1.96,.45),(2.0,.25),(2.01,.02)],plate,100,30,.02)
        for z in (.05,.62,1.25,1.84): torus((0,0,z),R+.012,.034,rust,k=8,n=90); rivets([(math.cos(a)*(R+.045),math.sin(a)*(R+.045),z) for a in np.linspace(0,6.283,33)[:-1]],.024,iron)
        # firebox door in the end plate
        torus((0,0,-.12),.27,.04,iron,k=8,n=44); sweep([(0,0,-.05),(0,0,-.12)],.24,fire,k=24)
        for k in (-2,-1,0,1,2): sweep([(-math.sqrt(.07-(k*.09)**2+.001),k*.09,-.15),(math.sqrt(.07-(k*.09)**2+.001),k*.09,-.15)],.021,iron,k=7)
        rivets([(math.cos(a)*.46,math.sin(a)*.46,-.075) for a in np.linspace(0,6.283,17)[:-1]],.026,iron)
        lathe(frame((R-.03,0,1.42),(1,0,0),(0,1,0)),[(0,.2),(.06,.17),(.3,.165),(.36,.2),(.4,.2)],rust,60,40,.03,lambda X,z:.01*np.sin(X*40)); torus((R-.0,0,.35),.14,.03,brass,(1,0,0),k=8); [sweep([(R,0,.35),(R,math.sin(a)*.13,.35+math.cos(a)*.13)],.015,brass,k=6) for a in range(0,6)]
        sweep([(R*.75,.3,.9),(R*1.05,.45,.9),(R*1.12,.5,1.1),(R*1.1,.5,1.6),(R*.8,.36,1.7)],.05,G['brass'],k=10)
    GL.append((V((1.1,-.02,.6)),.45,'#ff7a24',.6)); GL.append((V((-.25,-.55,.8)),.5,'#ff7a24',.45)); pt((1.35,-.35,.5),5,'#ff7020',.1); pt((-.25,-.95,.6),4,'#ff7020',.1)
    for i,(x,y,z,s) in enumerate(((-.7,-.5,.1,.26),(.15,-.66,.08,.22),(.72,-.5,.12,.3),(1.0,.0,.14,.3),(-.3,.2,.02,.5),(.5,.2,.02,.5))): rock((x,y,z),(s*1.25,s,s*.85),(hot,slag)[i%2],40+i)
    embers([((-.32,-.66,.04),.06),((.42,-.72,.04),.05),((-.95,-.52,.04),.05)],3); pebbles(12,[slag,hot],1.05,.66,.08,9)
@piece(W=2.35,H=1.65,turn=18)
def _1_rock2():
    slag,iron,rust=g_('slag iron rust'); hot=crackle(M('sl2','#54423f','#15151a','#6a3022',.3,.45,.1,3,1.0,edge=.9,edgec='#f0b89a',wet=.3),s=2.5,w=.03,es=4.5,cover=.5)
    for i,(x,y,z,a,b,c,r) in enumerate(((-.45,.12,.4,.62,.5,.66,12),(.42,.2,.36,.6,.48,.56,-14),(.0,-.24,.2,.5,.38,.36,0),(.88,-.1,.16,.34,.3,.32,20),(-.98,-.06,.14,.28,.28,.28,-10),(-.1,.35,.6,.4,.34,.62,6),(.5,-.42,.08,.24,.22,.2,0))): rock((x,y,z),(a,b,c),hot if i!=5 else slag,60+i,18,.1,rot=(0,r,i*40))
    # what the furnace gave back: a ladle hook, a wheel and a rail
    with grp(rotM((.5,-.2,.72),16,-24,-12)):
        torus((0,0,0),.33,.045,rust,(0,1,0),k=8,n=50); [sweep([(0,0,0),(math.cos(a)*.32,0,math.sin(a)*.32)],.026,rust,k=7) for a in np.linspace(0,6.283,7)[:-1]]; ell((0,0,0),(.08,.07,.08),iron)
    sweep([(-1.0,-.38,.05),(-.5,-.36,.52),(-.12,-.2,1.12)],.05,rust,flat=(1,.7),k=6); sweep([(-.12,-.2,1.12),(-.02,-.18,1.24),(.08,-.2,1.16),(.05,-.22,1.04)],[.05,.045,.04,.012],rust,k=8)
    embers([((-.2,-.62,.05),.07),((.22,-.64,.04),.05),((.95,-.45,.04),.05),((-.7,-.5,.05),.06)],5); pebbles(13,[slag,hot],1.06,.64,.085,12); pt((0,-.9,.4),4,'#ff7a30',.2); GL.append((V((-.4,-.4,.4)),.5,'#ff7a2a',.35)); GL.append((V((.4,-.3,.3)),.45,'#ff7a2a',.35))
@piece(W=2.3,H=1.75,turn=18)
def _1_rock3():
    brick,slag,iron,rust,wood,brass=g_('brick slag iron rust wood brass'); hot=crackle(M('sl2','#54423f','#15151a','#6a3022',.3,.45,.1,3,.9,edge=.9,edgec='#f0b89a'),s=3,cover=.5); bk2=M('bk2','#c07850','#5a2c22','#2a2426',.35,.7,0,7,.7,edge=.8,edgec='#f6c8a0'); sm=M('soot','#3a2a28','#141214',None,0,.9,0,5,.6)
    # the Kilnwife's bread oven, its dome fallen in
    r_=Rn(4); rx,ry=.92,.66
    ell((0,.08,.3),(.8,.54,.62),sm)
    for c in range(9):
        z=.07+c*.125; k=math.sqrt(max(0,1-(max(0,z-.32)/.98)**2)); n=int(24*k)+2
        for i in range(n):
            a=(i+.5*(c%2))/n*6.283-3.1416; x,y=math.sin(a)*rx*k,-math.cos(a)*ry*k+.08
            if abs(x-(-.02))<.36 and y<0 and z<.36+math.sqrt(max(0,.36**2-(x+.02)**2)): continue
            if z>.62 and x>.28-.3*(z-.62)+r_.uniform(-.05,.05): continue
            if c>7 and r_.random()<.5: continue
            box((x+r_.uniform(-.012,.012),y+r_.uniform(-.02,.02),z),(2*math.pi*(rx+ry)/2*k/n*.93,.17,.112),(brick,bk2)[r_.random()<.4],(-(z>.32)*(z-.3)*.7*math.cos(a),(z>.32)*0+r_.uniform(-.03,.03),a),.014,.012,c*40+i,cuts=2)
    for i in range(9): # voussoirs of the mouth
        a=math.pi*(i/8); box((-.02+math.cos(a)*.42,-.6-.02,.36+math.sin(a)*.42),(.14,.2,.21),bk2 if i%2 else brick,(0,math.pi/2-a,0),.016,.012,i+500,cuts=2)
    for s in (-1,1):
        for z in (.08,.24): box((-.02+s*.43,-.62,z),(.2,.2,.15),bk2,(0,0,0),.016,.012,int(600+z*50+s),cuts=2)
    ell((-.02,-.36,.28),(.31,.16,.36),fireM(3.4,5)); embers([((-.22,-.6,.1),.09),((-.02,-.64,.1),.1),((.17,-.6,.09),.08),((.02,-.72,.05),.05)],7)
    GL.append((V((-.02,-.7,.34)),.62,'#ff9038',.85)); pt((-.02,-.95,.35),7,'#ff8030',.12)
    lv=M('loaf','#c98a48','#6a3818',None,0,.7,0,6,.6,edge=.7); box((-.02,-.8,.05),(.98,.3,.1),brick,(0,0,0),.02,.02,71,cuts=6)
    sweep([(.62,-.72,.02),(.86,-.35,.9),(.96,-.2,1.3)],[.032,.03,.028],wood,k=9,lump=.1); 
    for i,(x,y,z,a) in enumerate(((.62,-.52,.09,20),(.86,-.38,.08,-30),(.78,-.02,.62,40),(.55,.1,.82,15),(-.98,-.42,.07,50),(.98,-.1,.12,10))): box((x,y,z),(.27,.17,.12),(brick,bk2)[i%2],(r_.uniform(-.4,.4),r_.uniform(-.3,.3),math.radians(a)),.016,.014,i+90,cuts=2)
    lathe(rotM((-.42,.12,1.02),6,-10,0),[(0,.17),(.12,.15),(.34,.14),(.42,.185),(.47,.18)],rust,60,40,.03)
    rock((1.02,.05,.1),(.26,.26,.24),hot,81,sub=5); rock((-1.02,.0,.12),(.22,.24,.24),hot,82,sub=5); rock((.72,.2,.25),(.42,.36,.45),slag,83); pebbles(10,[slag,hot,brick],1.05,.68,.075,15)
# ---------- 2 Sunken Nave ----------
def drum(M_,R,L,m,flutes=16,seed=0,broke=(0,0),base=False):
    """one length of a fluted column along local z"""
    def rel(X,z): f=np.abs(np.sin(X*np.pi*flutes)); return -.045*R/.4*(f**.6)*1.0+.012*fbm(np.stack([np.sin(X*6.283)*3,np.cos(X*6.283)*3,z*4+seed],-1),3,seed)
    with grp(M_):
        def fn(X,Y):
            a=X*2*np.pi; e0=broke[0]*(fbm(np.stack([np.sin(a)*1.6,np.cos(a)*1.6,a*0+seed],-1),3,seed)*.5+.35*np.sin(a+seed)); e1=broke[1]*(fbm(np.stack([np.sin(a)*1.6,np.cos(a)*1.6,a*0+seed+5],-1),3,seed)*.5+.35*np.sin(a+seed*2)); cp=.1
            t=np.clip((Y-cp)/(1-2*cp),0,1); q=np.where(Y<cp,(Y/cp),np.where(Y>1-cp,(1-Y)/cp,1)); r=(R+rel(X,t*L))*np.clip(q,0,1)**.55; z=e0*(1-t)+(L+e1)*t+.02*(q-1)*0; r=np.maximum(r,.002); return np.stack([np.sin(a)*r,-np.cos(a)*r,z],-1)
        return sheet(fn,flutes*8,60,m,True,None,0)
@piece(W=2.4,H=1.55,turn=16)
def _2_rock1():
    nst,nst2,barn,klp,rope_,wax=g_('nst nst2 barn klp rope wax'); R=.42
    # a pillar of the nave, down across the aisle in three lengths
    a=drum(frame((-1.02,.0,.42),(1,.02,.02),(0,0,1)),R,.95,nst,seed=2,broke=(.05,.25)); b=drum(frame((.12,.1,.38),(.95,-.12,-.05),(0,.3,1)),R*.96,.62,nst,seed=5,broke=(.25,.2)); drum(frame((.5,.42,.2),(-.3,.2,1),(1,0,0)),R*.95,.92,nst2,seed=8,broke=(.0,.34))
    # its capital, on one corner
    with grp(rotM((.84,-.22,.42),-10,30,-24)):
        box((0,0,.2),(.74,.74,.15),nst,(0,0,0),.03,.02,4,cuts=6); lathe(Matrix(),[(-.3,.3),(-.26,.35),(-.22,.3),(-.05,.3),(.06,.38),(.13,.45)],nst,80,50,.03)
        for i in range(8): t=i/8*6.283; c,s=math.cos(t),math.sin(t); sweep([(c*.31,s*.31,-.2),(c*.36,s*.36,-.02),(c*.47,s*.47,.09),(c*.52,s*.52,.02)],[.08,.09,.06,.02],nst2,flat=(.4,1),up=(c,s,0),k=8)
    torus((-.98,.0,.42),.445,.05,nst2,(1,.02,.02),k=8,n=60); torus((-.88,.0,.42),.425,.03,nst2,(1,.02,.02),k=8,n=60)
    barnacles(a,46,.05,barn,lambda p,n:p[2]<.4 and n[1]<.2,3,1.8,-.05); rock((-.35,.3,.12),(.55,.3,.42),nst2,91); rock((.2,-.42,.07),(.2,.18,.15),nst2,92,sub=5); rock((-.55,-.5,.06),(.17,.15,.13),nst,93,sub=5); rock((1.05,.25,.1),(.24,.24,.22),nst2,94,sub=5)
    for i,(x,y,z,h) in enumerate(((-.56,-.02,.85,.2),(-.43,.05,.85,.13),(-.67,.08,.84,.1))): candle((x,y,z),h,.045,wax,i,i<2,.6)
    pebbles(12,[nst,nst2],1.06,.6,.075,20); weeds([(-.75+.13*i,-.32,.7) for i in range(4)]+[(.25,-.22,.7),(.4,-.2,.68)],klp,14,(.25,.45),.036)
@piece(W=2.3,H=1.6,turn=20)
def _2_rock2():
    nst,nst2,barn,klp,wax,brass=g_('nst nst2 barn klp wax brass'); w=M('pew','#8f5d38','#2c1a16','#4b5a4a',.3,.45,0,6,.6,st=(6,.8,1),uv=True,edge=.95,edgec='#f0c896',wet=.45); w2=M('pew2','#6a4230','#22161a','#4b5a4a',.35,.5,0,6,.6,st=(6,.8,1),uv=True,edge=.95,edgec='#e0b088',wet=.4)
    def pew(M_,L,m,seed,gone=0):
        with grp(M_):
            for s in (-1,1):
                if s==gone: continue
                q=fuse([box((s*L/2,0,.33),(.09,.5,.66),None,(0,0,0),.02,.01,seed),box((s*L/2,.2,.68),(.09,.14,.7),None,(0,0,0),.02,.01,seed+1),ell((s*L/2,.2,1.06),(.055,.13,.13)),ell((s*L/2,-.2,.68),(.055,.1,.08))],None,.02,2); disp(q,.02,.08); paint(q,m); torus((s*(L/2+.045),.2,1.06),.075,.016,m,(1,0,0),k=7,n=24); torus((s*(L/2+.048),-.02,.36),.12,.018,m,(1,0,0),k=7,n=26)
            box((0,-.02,.42),(L,.42,.06),m,(0,0,0),.012,.015,seed+2,cuts=9); 
            for i in range(3): box((0,.2+.01*i,.6+.155*i),(L*(1 if i!=2 or not gone else .8),.045,.14),m,(-.08,0,(i-1)*.012),.01,.014,seed+3+i,cuts=9)
            box((0,.24,1.02),(L,.1,.05),m,(0,0,0),.014,.012,seed+7,cuts=9)
    pew(rotM((-.12,-.18,.0),6,-4,4),1.62,w,10); pew(rotM((.3,.36,.2),-16,9,-10),1.5,w2,30,1); pew(rotM((-.62,.46,.0),-10,-58,18),1.2,w2,50,-1)
    box((.62,-.5,.16),(1.0,.18,.05),w,(.1,-.22,.35),.012,.02,77); box((-.78,-.5,.05),(.6,.15,.05),w2,(0,.06,-.5),.012,.02,78)
    # hymn board and candles left on the seat
    rock((-.3,.4,.15),(.7,.3,.4),nst2,95); rock((.95,.0,.14),(.3,.3,.28),nst2,96); rock((-1.0,-.1,.12),(.24,.24,.22),nst,97,sub=5)
    for i,(x,y,h) in enumerate(((-.5,-.32,.2),(-.38,-.24,.12),(-.6,-.22,.1),(.32,-.32,.15))): candle((x,y,.44),h,.05,wax,i+3,i!=2,.6)
    pebbles(11,[nst,nst2],1.04,.66,.075,22); weeds([(-.75+.2*i,-.4,.46) for i in range(3)]+[(.45,-.38,.42),(.6,-.38,.42),(-.8,.1,1.),(.2,.1,1.2),(.5,.05,1.2)],klp,15,(.22,.42),.036)
def archplate(w,h,z=0,y=0,m=None,t=.05,r=None):
    """the brand's arch as a raised band"""
    r=r or w/2; pts=[(-w/2,y,z),(-w/2,y,z+h-r)]+[(-math.cos(a)*w/2,y,z+h-r+math.sin(a)*r) for a in np.linspace(.2,2.94,9)]+[(w/2,y,z+h-r),(w/2,y,z)]; return sweep(pts,t,m,n=70,k=8)
@piece(W=2.35,H=1.6,turn=22)
def _2_rock3():
    nst,nst2,barn,klp,wax,iron,bone=g_('nst nst2 barn klp wax iron bone'); dk=M('dk','#1c2730','#0b1216',None,0,.8,0,5,.3,edge=0); s_=skullmesh(0)
    # a founder's tomb: arched sides, the lid pushed off from inside
    box((0,0,.07),(2.1,1.0,.16),nst2,(0,0,0),.03,.01,1,cuts=9); box((0,0,.2),(1.94,.86,.12),nst,(0,0,0),.03,.008,2,cuts=9)
    for y in (-.36,.36): box((0,y,.55),(1.8,.1,.62),nst,(0,0,0),.02,.008,3,cuts=9)
    for x in (-.86,.86): box((x,0,.55),(.1,.74,.62),nst,(0,0,0),.02,.008,4,cuts=6)
    box((0,0,.36),(1.7,.66,.3),dk,(0,0,0),.02,.02,5)
    for i in range(5): x=-.72+i*.36; box((x,-.408,.52),(.24,.03,.42),dk,(0,0,0),.01,.0,6); archplate(.27,.5,.28,-.425,nst,.03).location.x=x
    for x in (-.9,.9): sweep([(x,-.42,.26),(x,-.42,.84)],[.07,.062],nst,k=14,lump=.06); 
    for x in (-.86,.86): torus((x*1.045,-.42,.83),.075,.02,nst2); 
    box((0,-.38,.87),(1.94,.16,.09),nst,(0,0,0),.02,.008,9,cuts=9); box((-.1,.38,.87),(1.7,.16,.09),nst,(0,0,0),.02,.008,10,cuts=9); [box((x,0,.87),(.16,.8,.09),nst,(0,0,0),.02,.02,11) for x in (-.89,.89)]
    # lid in two: one half skewed across, one leaning at the foot
    with grp(rotM((-.42,.14,1.0),-7,5,17)): box((0,0,0),(1.12,.92,.13),nst2,(0,0,0),.03,.018,12,cuts=9); box((-.02,-.02,.09),(.92,.7,.07),nst2,(0,0,0),.025,.03,13,cuts=8); sweep([(-.4,0,.14),(.42,0,.14)],.045,nst,k=8,lump=.2); sweep([(-.2,-.25,.14),(-.2,.25,.14)],.045,nst,k=8,lump=.2)
    with grp(rotM((.92,-.52,.34),-24,66,-24)): box((0,0,0),(.8,.8,.12),nst2,(0,0,0),.03,.018,14,cuts=8)
    put(s_,rotM((.36,-.12,.86),-8,6,12,.3),bone); hand(V((.62,-.3,.86)),(.1,-.75,.35),(0,-.3,-1),bone,1.15,.9); hand(V((.12,-.3,.86)),(-.1,-.75,.35),(0,-.3,-1),bone,1.15,.9,thumb=-1)
    pt((.4,.0,.7),3,'#8fe0ff',.1); GL.append((V((.38,-.1,.95)),.3,'#7fd0ff',.35))
    for i,(x,y,z,h) in enumerate(((-.8,-.12,1.12,.2),(-.68,-.2,1.12,.12),(-.9,-.64,.0,.24),(-.76,-.7,.0,.14),(-1.02,-.7,.0,.1))): candle((x,y,z),h,.05,wax,i+9,i!=4,.6)
    pebbles(9,[nst,nst2],1.08,.68,.075,26); weeds([(-.3,-.46,.9),(-.18,-.46,.9),(.78,-.46,.88),(-.5,-.4,1.02),(-.95,-.4,.9)],klp,19,(.25,.45),.036); rock((.2,.5,.1),(.6,.25,.3),nst2,99)
# ---------- 3 Blightwood ----------
def roots(cx,cy,R,m,n=9,L=.7,r=.12,seed=0,z=.35,sy=.7,arc=3.14):
    rs=Rn(seed)
    for i in range(n):
        a=-arc+2*arc*(i+rs.uniform(-.25,.25))/n+.2; d=V((math.sin(a),-math.cos(a)*sy,0)); q=V((cx,cy,0)); l=L*rs.uniform(.7,1.15); s=V((-d.y,d.x,0))*rs.uniform(-.18,.18); w=r*rs.uniform(.7,1.2)
        sweep([q+d*R*.55+V((0,0,z*1.35)),q+d*R*1.0+V((0,0,z*.72)),q+d*(R+l*.45)+s+V((0,0,.12)),q+d*(R+l*.75)+s*1.6+V((0,0,.05)),q+d*(R+l)+s*1.2+V((0,0,-.05))],[w*1.2,w,w*.75,w*.5,w*.2],m,n=44,k=12,lump=.28,seed=seed+i)
def fungM(name,a,b,edge,es):
    """wet skin grown in rings, darkest at the crown"""
    m=M(name,a,b,'#3a4a46' if name=='mint' else '#6a2a4a',.42,.32,0,5.5,.5,edge=.75,edgec=edge,wet=.7,sss=.12,streak=.3,streakc=b,emit=a,es=es*.5); N=m.node_tree.nodes; L=m.node_tree.links; p=N['Principled BSDF']; src=p.inputs['Base Color'].links[0].from_socket; tc=N.new('ShaderNodeTexCoord'); sx=N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['UV'],sx.inputs[0]); no=N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=7; L.new(tc.outputs['Object'],no.inputs[0]); ad=N.new('ShaderNodeMath'); ad.operation='MULTIPLY_ADD'; L.new(no.outputs[0],ad.inputs[0]); ad.inputs[1].default_value=.35; L.new(sx.outputs[1],ad.inputs[2]); r=N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.12; r.color_ramp.elements[0].color=(.2,.2,.26,1); r.color_ramp.elements[1].position=.99; r.color_ramp.elements[1].color=(1.15,1.15,1.1,1)
    for q,v in ((.32,.62),(.4,.3),(.5,.8),(.58,.42),(.68,.95),(.76,.6),(.84,1.0)): e=r.color_ramp.elements.new(q); e.color=(v,v,v*1.03,1)
    h=N.new('ShaderNodeMath'); h.operation='MULTIPLY'; h.inputs[1].default_value=.5; L.new(ad.outputs[0],h.inputs[0]); L.new(h.outputs[0],r.inputs[0]); mx=N.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=1; L.new(src,mx.inputs[6]); L.new(r.outputs[0],mx.inputs[7]); L.new(mx.outputs[2],p.inputs['Base Color']); return m
def shelf(p,out,r,top,under,seed=0,tilt=.1):
    """bracket fungus growing out of bark"""
    o=U(out); F=frame(V(p)+o*r*.25,(o*tilt+V((0,0,1))),o); q=cap_((0,0,0),r,r*.34,top,None,under,(0,0,1),seed); 
    for ob in list(bpy.data.objects)[-2:]: pass
    return F
def bracket(p,out,r,top,under,seed=0,tilt=.18):
    with grp(frame(V(p)+U(out)*r*.3,U(out)*tilt+V((0,0,1)),U(out))@Matrix.Diagonal((1,1.12,1,1))): cap_((0,0,0),r,r*.36,top,None,under,(0,0,1),seed)
@piece(W=2.3,H=1.75,turn=16)
def _3_rock1():
    bark,heart,klp,mud=g_('bark heart klp mud'); mint=fungM('mint','#6fe0be','#1d6a68','#e6fff2',.22); vio=fungM('vio','#b06ad8','#4a2470','#f4d8ff',.2); un=M('gill','#e8d8c8','#8a6a90',None,0,.6,0,9,.4,sss=.2,emit='#8fffd8',es=.12); rot=M('rotw','#8a6858','#2a1a26','#5fae8a',.35,.7,0,7,.9,st=(5,5,.7),edge=.9,edgec='#f0cdb0')
    # rotten stump, hollow, wider than it is tall
    def fn(X,Y):
        a=X*2*np.pi; b=np.stack([np.sin(a)*1.3,np.cos(a)*1.3,Y*0+3],-1); fl=fbm(b,3,4); top=.98+.36*fl+.2*np.sin(a*2+1)-.42*np.exp(-((a-6.0)/.5)**2)-.42*np.exp(-((a+.28)/.5)**2); z=top*(1-Y)-.05; r=.62+.36*Y**2.6+.07*np.abs(np.sin(a*4.5+fl*2))*(.4+Y)+.05*fbm(np.stack([np.sin(a)*4,np.cos(a)*4,z*1.6],-1),4,7); return np.stack([np.sin(a)*r,-np.cos(a)*r*.78,z],-1)
    o=sheet(fn,260,80,bark,True,None,.09); lathe(Matrix.Diagonal((1,.78,1,1)),[(.52,.02),(.5,.35),(.62,.58),(.9,.66)],rot,60,20,.02,lambda X,z:.04*fbm(np.stack([np.sin(X*6.28)*3,np.cos(X*6.28)*3,z*3],-1),3,3)); pt((0,-.05,.85),3.5,'#7fffd0',.1); GL.append((V((0,-.1,.95)),.55,'#7fffd0',.35))
    roots(0,0,.72,bark,9,.5,.13,3)
    B=[(-.62,-.42,.62,.3,mint),(-.42,-.6,.36,.24,mint),(-.82,-.28,.36,.22,mint),(.5,-.5,.66,.28,vio),(.74,-.36,.44,.22,vio),(.3,-.66,.34,.18,mint),(-.12,-.68,.72,.2,vio),(.08,-.7,.52,.14,mint)]
    for i,(x,y,z,r,m) in enumerate(B): bracket((x,y,z),(x,y*1.1,0),r,m,un,i)
    for i,(x,y,z,h,r,m) in enumerate(((.12,.05,.55,.62,.2,mint),(-.14,.12,.55,.78,.16,vio),(.3,.12,.55,.5,.13,vio))): sweep([(x,y,z-.1),(x+.02,y,z+h*.5),(x+.05*(i-1),y,z+h)],[.05,.035,.03],un,k=10); cap_((x+.05*(i-1),y,z+h),r,r*.75,m,None,un,(.1*(i-1),-.1,1),i,1)
    for i,(x,y,h,r) in enumerate(((-1.0,-.45,.2,.1),(-.88,-.55,.13,.075),(.95,-.42,.24,.11),(1.06,-.34,.14,.07))): sweep([(x,y,-.02),(x,y,h)],.025,un,k=8); cap_((x,y,h),r,r*.7,(vio,mint)[i%2],None,un,(0,-.05,1),i)
    weeds([(-.5,-.55,1.0),(.6,-.45,.95),(.85,-.3,.7),(-.8,-.35,.8)],klp,3,(.25,.45),.035); pebbles(9,[mud,bark],1.05,.68,.07,30)
@piece(W=2.4,H=1.5,turn=18)
def _3_rock2():
    bark,heart,klp,mud=g_('bark heart klp mud'); mint=fungM('mint','#6fe0be','#1d6a68','#e6fff2',.22); vio=fungM('vio','#b06ad8','#4a2470','#f4d8ff',.2); un=M('gill','#e8d8c8','#8a6a90',None,0,.6,0,9,.4,sss=.2,emit='#8fffd8',es=.12); dk=M('dk','#2a1c2c','#0f0a14',None,0,.9,0,5,.6)
    # hollow log, mouth towards us
    A=V((.95,-.34,.5)); D=U((-1,.3,-.03)); F=frame(A,D,(0,0,1))
    with grp(F):
        def fn(X,Y): a=X*2*np.pi; n=fbm(np.stack([np.sin(a)*1.4,np.cos(a)*1.4,Y*0+2],-1),3,8); z=-.12*n*(1-Y)-.1*np.sin(a*3)*(1-Y)+2.05*Y+.25*n*Y; r=.5-.06*Y+.05*np.abs(np.sin(a*5+n*2+Y*1.5))+.05*fbm(np.stack([np.sin(a)*4,np.cos(a)*4,z*1.4],-1),4,9)+.05*np.exp(-Y*9); return np.stack([np.sin(a)*r,-np.cos(a)*r,z],-1)
        o=sheet(fn,240,80,bark,True,None,.085); lathe(Matrix(),[(-.02,.47),(.2,.4),(.7,.34),(1.0,.02)],dk,80,30,.01,lambda X,z:.03*np.sin(X*6.283*9)); torus((0,0,-.02),.475,.045,heart,n=60,k=8); lathe(Matrix(),[(1.95,.44),(2.02,.3),(2.05,.01)],heart,60,16,.01)
        sweep([(.42,-.1,1.2),(.78,-.2,1.26),(1.0,-.12,1.42),(1.1,-.2,1.6)],[.15,.1,.075,.03],bark,k=14,lump=.25,n=40); sweep([(.78,-.2,1.26),(.98,-.36,1.2),(1.08,-.44,1.02)],[.07,.05,.012],bark,k=10,lump=.2)
    for s in (-1,1): p=A+D*.5+V((s*.0,0,0)); 
    for i,(x,y,z) in enumerate(((-.78,-.26,.42),(-.68,-.18,.42))): pass
    for k in (-.075,.075): p=A+D*.42+V((0,0,.02))+D.cross(V((0,0,1)))*k; ell(p,(.03,.03,.022),glow('#ffd24a',9),seg=12); GL.append((p-D*.1,.12,'#ffcf5a',.7))
    B=[(.38,-.62,.74,.24,mint),(.12,-.58,.44,.3,vio),(-.3,-.44,.74,.27,mint),(-.62,-.3,.42,.24,mint),(-.78,-.26,.78,.15,vio),(.42,-.64,.3,.15,mint),(-.16,-.5,.34,.13,vio)]
    for i,(x,y,z,r,m) in enumerate(B): bracket((x,y,z),(.1,-1,.0),r,m,un,i+4)
    for i,(x,y,z,h,r,m) in enumerate(((.2,-.08,.94,.3,.19,mint),(.0,-.02,.92,.2,.13,vio),(-.72,.16,.86,.24,.16,vio),(.42,-.12,.95,.14,.1,mint))): sweep([(x,y,z-.06),(x+.03,y,z+h*.5),(x,y,z+h)],[.05,.035,.03],un,k=10); cap_((x,y,z+h),r,r*.72,m,None,un,(.08*(i-1),-.1,1),i+9)
    for i,(a,b,c) in enumerate(((.6,.3,1.05),(.2,-.75,-.3),(-.6,-.55,-1.05),(-.85,.1,-1.2))): sweep([(a,-.1,.35),((a+c)/2,(b-.1)/2-.05,.2),(c,b,.02)],[.12,.09,.03],bark,lump=.3,k=12,n=34,seed=i)
    rock((-.3,.2,.05),(.7,.35,.3),mud,31); rock((.5,.0,.05),(.5,.35,.2),mud,33); weeds([(.75,-.6,.9),(.1,-.5,.9),(-.3,-.35,.9),(-.85,-.12,.85)],klp,6,(.3,.5),.036); pebbles(10,[mud,bark],1.08,.66,.07,33)
@piece(W=2.25,H=1.8,turn=18)
def _3_rock3():
    bark,klp,mud,nst,rust=g_('bark klp mud nst2 rust'); mint=fungM('mint','#6fe0be','#1d6a68','#e6fff2',.22); vio=fungM('vio','#b06ad8','#4a2470','#f4d8ff',.2); un=M('gill','#e8d8c8','#8a6a90',None,0,.6,0,9,.4,sss=.2,emit='#8fffd8',es=.12); gst=M('gst','#a7a3b0','#4c4660','#5a7a5a',.45,.55,0,3.2,.6,edge=.95,edgec='#f4eef4',wet=.3,streak=.35,streakc='#d8d8e0')
    # headstones of the sick house, taken back by the roots
    def stone(M_,w,h,t,seed):
        with grp(M_):
            def fn(X,Y): 
                a=X*2*np.pi; hh=h-w/2; s=np.sin(a)*w/2; z=np.where(np.cos(a)>0,hh+np.cos(a)*w/2,0); 
                q=np.stack([s,z],-1); return q
            n=80; ang=np.linspace(0,np.pi,n); out=[(-w/2,-.1)]+[(-math.cos(a)*w/2,h-w/2+math.sin(a)*w/2) for a in ang]+[(w/2,-.1)]; bm=bmesh.new(); f=[bm.verts.new((x,-t/2,z)) for x,z in out]; fc=bm.faces.new(f); ex=bmesh.ops.extrude_face_region(bm,geom=[fc]); [setattr(v,'co',v.co+V((0,t,0))) for v in ex['geom'] if isinstance(v,bmesh.types.BMVert)]; bmesh.ops.recalc_face_normals(bm,faces=bm.faces); me=bpy.data.meshes.new('st'); bm.to_mesh(me); o=bpy.data.objects.new('st',me); bpy.context.collection.objects.link(o); q=fuse([o],None,.022,2); disp(q,.04,.12,'CLOUDS',3); paint(q,gst); archplate(w*.76,h*.86,.06,-t/2-.005,gst,.022)
            sweep([(0,-t/2-.01,h*.74),(0,-t/2-.01,h*.4)],.026,gst,k=8); sweep([(-w*.17,-t/2-.01,h*.62),(w*.17,-t/2-.01,h*.62)],.026,gst,k=8)
            for j in range(3): box((0,-t/2-.004,h*(.3-.07*j)),(w*(.5-.1*j),.02,.022),mud,(0,0,0),.004,.004,j)
    stone(rotM((-.4,-.08,0),-8,-9,8),.86,1.3,.2,1); stone(rotM((.48,.16,0),-4,11,-8),.76,1.12,.2,2); stone(rotM((.05,.45,0),0,3,0),.7,1.42,.18,3)
    R_=[[(-1.02,.1,.0),(-.95,-.2,.4),(-.62,-.32,.72),(-.2,-.34,.62),(.12,-.36,.3),(.3,-.5,.0)],[(1.05,.1,0),(.98,-.08,.5),(.66,-.12,.86),(.3,-.1,.7),(.05,-.3,.28),(-.2,-.55,.0)],[(-.75,.5,.2),(-.85,.2,.9),(-.5,.0,1.38),(-.1,.1,1.12),(.15,.2,.7),(.2,.1,.2)],[(.7,-.55,0),(.6,-.3,.34),(.75,-.08,.62),(.9,.15,.95),(.6,.3,1.25),(.25,.4,1.3)],[(-1.0,-.5,0),(-.7,-.4,.24),(-.35,-.38,.32),(.0,-.45,.16),(.5,-.6,.02)]]
    for i,q in enumerate(R_): sweep(q,[.13,.13,.105,.09,.08,.035] if i!=4 else [.05,.09,.1,.09,.04],bark,n=90,k=14,lump=.3,seed=i)
    for i,(p,o_,r,m) in enumerate((((-.62,-.42,.68),(-.2,-1,0),.2,mint),((-.9,-.28,.42),(-.7,-1,0),.18,vio),((.7,-.2,.8),(.2,-1,0),.19,vio),((.92,-.12,.5),(.5,-1,0),.16,mint),((-.35,-.42,.36),(0,-1,0),.13,mint))): bracket(p,o_,r,m,un,i)
    for i,(x,y,h,r) in enumerate(((.1,-.58,.26,.13),(-.04,-.66,.16,.09),(-1.0,-.35,.2,.1),(.98,-.36,.3,.13),(1.08,-.22,.16,.08))): sweep([(x,y,-.02),(x,y,h)],.028,un,k=8); cap_((x,y,h),r,r*.72,(mint,vio)[i%2],None,un,(0,-.05,1),i)
    lantern((.72,-.32,.66),.42,rust,'#ffae4a',7,6,.75); rock((0,.2,.02),(.9,.45,.22),mud,37); weeds([(-.6,-.02,1.35),(-.35,-.1,1.3),(.35,.1,1.05),(.8,.05,.95)],klp,7,(.3,.5),.036); pebbles(10,[mud,bark],1.04,.68,.07,35)
# ---------- 4 Whalebone Flats ----------
@piece(W=2.4,H=1.5,turn=14)
def _4_rock1():
    bone,bone2,sand,sst,barn,rope_,iron,wood=g_('bone bone2 sand sst barn rope iron wood'); kb=M('kb','#ecd9ae','#957347','#6d6a48',.3,.5,0,4.5,.7,edge=.7,wet=.2,streak=.3,streakc='#6a5236')
    # a whale's skull, jaw to our left, half filled with sand
    o=fuse([ell((.5,.12,.66),(.55,.52,.5)),ell((.78,.18,.5),(.4,.46,.42)),sweep([(.5,.0,.72),(-.05,-.08,.62),(-.6,-.16,.42),(-1.12,-.24,.2)],[.36,.26,.17,.07],flat=(.8,1.15),up=(0,0,1)),sweep([(.12,-.36,.6),(.34,-.52,.5),(.62,-.52,.44),(.9,-.36,.42)],[.08,.12,.12,.12]),sweep([(.12,.5,.6),(.4,.62,.5),(.8,.5,.42)],[.08,.12,.12]),sweep([(.34,-.38,.92),(.5,-.46,.8),(.72,-.42,.84)],[.07,.1,.08])],None,.028,3)
    cut(o,ell((.4,-.52,.68),(.17,.2,.125),None,(0,.1,0)),ell((.06,-.02,1.0),(.2,.13,.24),None,(0,-.5,0)),ell((.84,-.46,.62),(.11,.2,.1)),sweep([(.0,-.33,.52),(-.5,-.36,.38),(-1.0,-.38,.2)],[.07,.06,.03])); disp(o,.05,.16); disp(o,.014,.03); paint(o,kb); ell((.42,-.2,.66),(.2,.2,.2),M('dk','#241a16','#0f0c0c',None,0,.9,0,5,.1,edge=0)); ell((.05,-.02,.84),(.15,.1,.1),M('dk','#241a16','#0f0c0c',None,0,.9,0,5,.1,edge=0))
    for i in range(9): t=i/8; x=.08-1.05*t; y=-.33-.0*t; z=.42-.26*t; sweep([(x,y+.04,z+.05),(x-.02,y-.02,z-.04),(x-.03,y-.0,z-.15+.05*t)],[.036,.034,.004],bone,k=9)
    for s in (-1,1): j=sweep([(.85,s*.42,.2),(.4,s*.6-.06,.1),(-.2,s*.56-.12,.1),(-.75,s*.36-.2,.12),(-1.12,s*.08-.28,.1)],[.12,.13,.1,.075,.05],kb,n=60,k=14,lump=.12,flat=(1.1,.8),seed=s+4)
    for i in range(6): x=-.15-.15*i; y=-.66+.052*i+.0; sweep([(x,y-.0,.17),(x,y-.02,.3)],[.032,.004],bone,k=8)
    barnacles(o,60,.05,barn,lambda p,n:p[0]>.3 and n[1]<.5 and n[2]>-.2,3,2.0,.05)
    sweep([(.62,-.02,1.0),(.86,-.24,1.36),(.98,-.34,1.56)],.03,wood,k=9,n=30); rope([(.65,-.05,1.06),(.7,-.35,.92),(.62,-.56,.6),(.7,-.62,.2),(.6,-.72,.03)],.024,rope_); sweep([(.58,.02,.94),(.68,-.07,1.09)],[.06,.045],iron,k=10); wrap((.7,-.09,1.12),(.24,-.22,.36),.04,.016,rope_,4)
    rock((.45,.1,.02),(.75,.6,.26),sand,41,10,.05); rock((-.55,-.12,.0),(.6,.34,.13),sand,42,10,.05); rock((1.02,-.28,.1),(.2,.2,.2),sst,43,sub=5); pebbles(12,[sst,bone2,sand],1.08,.68,.07,40)
def vert(M_,m,s=1,seed=0):
    """one vertebra, disc axis along local Y"""
    with grp(M_@Matrix.Scale(s,4)):
        o=fuse([sweep([(0,-.2,0),(0,-.16,0),(0,0,0),(0,.16,0),(0,.2,0)],[.35,.36,.25,.36,.35],k=28,cap=False),sweep([(0,.02,.2),(0,.06,.45),(0,.14,.82)],[.1,.085,.05],flat=(.6,1.5),up=(1,0,0))]+[sweep([(k*.2,0,.04),(k*.5,.03,.1),(k*.78,.1,.06)],[.11,.09,.045],flat=(.6,1.2),up=(0,0,1)) for k in (-1,1)],None,.026,2); cut(o,ell((0,-.22,0),(.21,.08,.21))); disp(o,.03,.1); paint(o,m); return o
@piece(W=2.35,H=1.6,turn=18)
def _4_rock2():
    bone,bone2,sand,sst,barn,rope_,iron,wood,rust=g_('bone bone2 sand sst barn rope iron wood rust'); kb=M('kb','#ecd9ae','#957347','#6d6a48',.3,.5,0,4.5,.7,edge=.7,wet=.2,streak=.3,streakc='#6a5236'); kb2=M('kb2','#cdb285','#6b4f35','#66663f',.4,.55,0,4.5,.7,edge=.8,wet=.2,streak=.3,streakc='#5a4630')
    # a length of a whale, back uppermost: spine, ribs, and the sand it is sinking into
    N=6; dk=M('dk','#4a382c','#1a1412',None,0,.9,0,4,.6,edge=.2); S_=[(-.92+.39*i,.1+.02*math.sin(i),1.22-.06*(i-2.3)**2) for i in range(N)]
    rock((0,.2,.2),(.98,.4,.72),dk,45,12,.06); rock((-.4,-.08,.0),(.7,.52,.32),sand,51,10,.05); rock((.55,-.08,.0),(.55,.5,.26),sand,52,10,.05)
    for i,(x,y,z) in enumerate(S_):
        a=math.degrees(math.atan2((S_[min(N-1,i+1)][2]-S_[max(0,i-1)][2]),(S_[min(N-1,i+1)][0]-S_[max(0,i-1)][0]))); k=1.12-.05*abs(i-3)
        vert(rotM((x,y,z),0,-a,-90+(i*37%9-4)),kb if i%2 else kb2,.56*k,i)
        for s_ in (-1,1):
            br=(i==3 and s_==-1); L=1.0-.05*abs(i-2.5); y0=y+s_*.12; P=[(x,y0,z-.02),(x-.03,y0+s_*.34*L,z-.04),(x-.02,y+s_*.74*L,z*.66),(x+.1,y+s_*.78*L,z*.3),(x+.26,y+s_*.6*L,-.08)]
            rb=sweep(P[:3] if br else P,[.05,.068,.066,.056,.03][:3 if br else 5],kb if (i+s_)%2 else kb2,n=60,k=14,lump=.12,flat=(1.3,.8),up=(1,0,0),seed=i*2+s_)
            if s_<0 and i in (1,2,5): barnacles(rb,12,.042,barn,lambda p,n:p[2]<.6 and n[1]<.2,i,2.4,-.2)
            if br: [shard(V(P[2])+V((.02*(k-1),0,.02)),(.1*(k-1),0,-1),.13,.03,bone,k) for k in range(3)]
    sweep([(.36,-.64,.05),(.7,-.72,.07),(.98,-.56,.06)],[.05,.08,.04],kb,lump=.15,k=12)
    a,b=V((-.52,-.1,.7)),V((-.86,-.36,1.62)); d=(a-b).normalized(); sweep([a,b],.034,wood,k=9,lump=.08,n=30); wrap(b+d*.1,d,.045,.016,rope_,4); rope([b+d*.1,(-.98,-.5,1.0),(-.9,-.62,.4),(-.72,-.72,.04),(-.4,-.74,.03)],.024,rope_)
    put(skullmesh(1),rotM((-.12,-.66,.16),-10,10,14,.32),bone); rock((-1.02,-.4,.08),(.2,.18,.17),sst,46,sub=5); pebbles(12,[sst,bone2,sand],1.08,.7,.07,44)
@piece(W=2.35,H=1.7,turn=20)
def _4_rock3():
    bone,bone2,sand,sst,barn,rope_,iron,wood,rust,brick=g_('bone bone2 sand sst barn rope iron wood rust brick'); kb=M('kb','#ecd9ae','#957347','#6d6a48',.3,.5,0,4.5,.7,edge=.7,wet=.2,streak=.3,streakc='#6a5236'); pot=M('pot','#5d666a','#1f2528','#9a4e2a',.5,.4,.7,4,.6,edge=1,edgec='#f0e0c8',wet=.3); oil=M('oil','#d8a040','#5a3410',None,0,.12,0,4,.2,wet=1,edge=0,emit='#ffa030',es=.35)
    # the try-works: a blubber pot on its hearth, ribs of the last whale for a windbreak
    for i in range(7): x=-.98+.33*i; y=.42-.0*abs(x); h=[1.1,1.45,1.62,1.7,1.62,1.4,1.0][i]; br=i in (2,); sweep([(x*.98,y,-.1),(x*1.1,y+.06,h*.4),(x*1.04,y-.0,h*.78),(x*.9,y-.3,h)][:3 if br else 4],[.12,.11,.085,.012] if not br else [.12,.11,.08],kb,n=50,k=14,lump=.14,flat=(.75,1.1),up=(1,0,0),seed=i)
    r_=Rn(3)
    for c in range(3):
        n=20
        for i in range(n):
            a=(i+.5*(c%2))/n*6.283; x,y=math.sin(a)*.66-.02,-math.cos(a)*.52-.08
            if abs(x+.02)<.2 and y<0 and c<2: continue
            rock((x,y,.1+c*.165),(.125,.13,.095),(sst,brick)[(i*7+c)%5==0],200+c*30+i,10,.06,4)
    ell((-.02,-.36,.12),(.22,.16,.2),fireM(3.4,6)); embers([((-.1,-.62,.06),.07),((.07,-.64,.05),.06),((-.02,-.56,.12),.08)],9); GL.append((V((-.02,-.66,.18)),.42,'#ff9038',.8)); pt((-.02,-.9,.2),4,'#ff8030',.1)
    P0=Matrix.Translation((-.02,-.08,.5)); lathe(P0,[(-.1,.4),(.05,.58),(.25,.67),(.45,.64),(.56,.61),(.6,.66),(.63,.7),(.61,.62),(.5,.56)],pot,120,80,.02,lambda X,z:.012*fbm(np.stack([np.sin(X*6.28)*2,np.cos(X*6.28)*2,z*3],-1),3,5)); torus((-.02,-.08,1.12),.665,.035,pot,k=8,n=80); disp(ell((-.02,-.08,1.0),(.585,.585,.05),oil,seg=64),.04,.12); [ell((-.02+.3*math.cos(a),-.1+.3*math.sin(a),1.04),(.05+.02*math.sin(a*3),)*2+(.03,),oil,seg=16) for a in (0.4,1.9,3.3,4.2,5.4)]
    for s in (-1,1): torus((-.02+s*.68,-.2,.86),.11,.026,iron,(0,1,.1),k=8)
    for i,(x,y,d) in enumerate(((.2,-.2,(.4,-.2,.9)),(-.3,.0,(-.5,.1,.9)))): d=U(d); p=V((x,y,.98)); sweep([p,p+d*.3,p+d*.44],[.05,.045,.05],kb,k=10); [ell(p+d*.46+V((k*.045,0,0)),.06,kb,seg=12) for k in (-1,1)]
    sweep([(.1,-.05,.98),(.45,-.2,1.32),(.8,-.3,1.6)],.024,wood,k=8); GL.append((V((-.02,-.1,1.05)),.5,'#ffb040',.4)); pt((-.02,-.1,1.3),2.5,'#ffa030',.1)
    chain([(.68,-.3,.8),(.78,-.5,.4),(.85,-.55,.05),(.6,-.68,.04)],.05,iron); vert(rotM((.92,-.32,.2),0,-68,-24),kb,.5); put(skullmesh(1),rotM((-.86,-.45,.17),-6,-10,20,.34),bone)
    rock((0,.15,.0),(1.05,.5,.16),sand,48,10,.05); pebbles(12,[sst,bone2,sand],1.06,.68,.07,48)
# ---------- 5 Glass Reef ----------
def glasses(): return glassM('#3fd0c4','#0d4a5c','#d8fff6',.3),glassM('#6a78d8','#232a6a','#dfe4ff',.3),glassM('#e2604c','#6a1a2a','#ffd8c8',.28)
def corals(ps,m,seed=0,L=.22,r=.035):
    rs=Rn(seed)
    def br(p,d,l,w,k):
        q=p+d*l; sweep([p,p+d*l*.5+V((rs.uniform(-.02,.02),0,0)),q],[w,w*.85,w*.75],m,k=8,n=10,lump=.2)
        if k: [br(q,U(d+V((rs.uniform(-.9,.9),rs.uniform(-.5,.3),rs.uniform(-.1,.5)))),l*.78,w*.75,k-1) for _ in range(2)]
        else: ell(q,w*.95,m,seg=8)
    for p,d in ps: br(V(p),U(d),L,r,3)
def brainM(name,a,b):
    m=M(name,a,b,None,0,.45,0,4,.4,edge=.5,wet=.5); return m
def brain(p,s,m,seed=0,f=9):
    o=rock(p,s,m,seed,8,.03,7,hard=.09); me=o.data; C=np.empty(len(me.vertices)*3); me.vertices.foreach_get('co',C); C=C.reshape(-1,3); me.update(); N=np.array([v.normal[:] for v in me.vertices]); g=np.abs(vn(C*f+fbm(C*2,2,seed)[:,None]*.8,seed)); C+=N*(np.minimum(g*3,1)**.6*.05)[:,None]; me.vertices.foreach_set('co',C.ravel()); me.update(); return o
@piece(W=2.35,H=1.75,turn=14,k=.95)
def _5_rock1():
    rst,barn,klp=g_('rst barn klp'); t,v,r=glasses(); cor=M('cor','#e8674a','#8a2a24',None,0,.45,0,9,.5,edge=.9,wet=.4)
    # glass coral, grown like a thicket of panes
    C=[(-.1,.1,(-.05,-.08,1),1.62,.3,t),(-.5,.05,(-.35,-.1,1),1.28,.26,v),(.34,.12,(.3,-.05,1),1.4,.27,t),(.72,.0,(.62,-.12,1),1.05,.22,v),(-.85,-.02,(-.8,-.15,1),.86,.19,t),(.12,-.2,(.12,-.3,1),.92,.2,v),(-.32,-.26,(-.25,-.45,1),.72,.17,t),(.5,-.28,(.4,-.5,1),.68,.16,t),(.98,-.1,(1,-.2,.8),.55,.12,t),(-1.0,-.18,(-1,-.3,.7),.5,.11,v),(-.1,-.42,(-.05,-.7,1),.48,.11,r),(.28,-.45,(.2,-.8,1),.42,.1,r),(-.62,-.36,(-.5,-.7,1),.46,.11,r)]
    for i,(x,y,d,L,w,m) in enumerate(C): crystal((x,y,.02),d,L,w,m,i+3)
    R=[rock((-.35,.0,.08),(.72,.5,.3),rst,61),rock((.5,.02,.08),(.6,.48,.28),rst,62),rock((.05,-.4,.05),(.5,.26,.2),rst,63)]; barnacles(R[2],30,.045,barn,lambda p,n:n[1]<.3,2,2,.0)
    corals([((-.8,-.42,.1),(-.3,-.4,1)),((.82,-.38,.1),(.3,-.4,1))],cor,4,.13,.032); GL.append((V((-.05,-.2,.9)),.7,'#6ff0e0',.28)); pebbles(12,[rst,barn],1.06,.64,.075,52); weeds([(-.2,-.62,.1),(.6,-.6,.12)],klp,9,(.1,.2),.03)
@piece(W=2.35,H=1.65,turn=16)
def _5_rock2():
    rst,barn,klp=g_('rst barn klp'); t,v,r=glasses(); cor=M('cor','#ec6a4c','#8a2a24',None,0,.45,0,9,.5,edge=.9,wet=.4); b1=brainM('br1','#c99a62','#4a2e26'); b2=brainM('br2','#4aa79c','#123844'); b3=brainM('br3','#a8687e','#3a1c34'); tb=M('tube','#a884a0','#3c2a4a','#5f8a78',.45,.4,0,7,.4,edge=.9,edgec='#ffe4ff',wet=.5); dk=M('dk','#241430','#0e0816',None,0,.9,0,5,.1,edge=0)
    # brain corals and table coral: a solid bank with panes growing through
    brain((-.45,-.02,.42),(.66,.5,.6),b1,3); brain((.48,.06,.34),(.56,.46,.5),b2,5); brain((.06,-.36,.16),(.36,.28,.27),b3,7,12); brain((.98,-.2,.12),(.24,.22,.2),b1,9,13)
    for i,(x,y,d,L,w,m) in enumerate(((.08,.3,(.1,0,1),1.55,.22,t),(.34,.36,(.35,0,1),1.35,.18,v),(-.2,.36,(-.2,0,1),1.3,.17,v),(.95,.2,(.7,0,1),.85,.14,t),(-1.0,.0,(-.8,-.2,1),.66,.13,t))): crystal((x,y,.05),d,L,w,m,i+20)
    for i,(x,y,h,q) in enumerate(((.62,-.42,.5,.1),(.78,-.36,.66,.11),(.48,-.48,.34,.085),(.92,-.42,.36,.08))): lathe(Matrix.Translation((x,y,0)),[(-.05,q*.8),(h*.5,q*.85),(h*.93,q*1.1),(h,q*1.12),(h*.98,q*.85)],tb,40,40,.02,lambda X,z:.008*np.sin(z*50)); sweep([(x,y,h*.7),(x,y,h*.93)],q*.86,dk,k=16)
    corals([((-.85,-.4,.08),(-.4,-.3,1)),((-.62,-.52,.05),(.0,-.5,1)),((.1,-.05,.62),(.0,-.3,1))],cor,6,.16,.036); rock((0,.1,.02),(1.0,.5,.22),rst,66); barnacles(rock((-.25,-.55,.03),(.2,.15,.12),rst,67,sub=5),16,.045,barn,None,3,2,-.3); pebbles(12,[rst,barn],1.06,.66,.075,55)
@piece(W=2.4,H=1.65,turn=18)
def _5_rock3():
    rst,barn,klp,iron,rust,brass,wood=g_('rst barn klp iron rust brass wood'); t,v,r=glasses(); cor=M('cor','#ec6a4c','#8a2a24',None,0,.45,0,9,.5,edge=.9,wet=.4); b1=brainM('br1','#c99a62','#4a2e26'); br=M('gun','#5fae98','#1b4644','#c08040',.55,.35,.6,3.4,.5,edge=1,edgec='#ffd8a0',streak=.35,streakc='#a9dcc6',wet=.35); dk=M('dk','#10181c','#06090b',None,0,.9,0,5,.1,edge=0)
    # the harbour gun, sunk with its battery and grown over with glass
    rock((.3,.12,.18),(.85,.5,.46),rst,71); rock((-.6,.05,.1),(.5,.4,.3),rst,72)
    F=frame((.92,.18,.5),(-1,-.24,.24),(0,0,1)); lathe(F,[(-.32,.02),(-.3,.08),(-.22,.1),(-.17,.07),(-.12,.2),(-.04,.3),(.05,.32),(.12,.31),(.5,.28),(1.0,.245),(1.5,.21),(1.66,.2),(1.74,.25),(1.84,.27),(1.9,.25),(1.89,.17),(1.6,.15)],br,110,160,.015,lambda X,z:.008*fbm(np.stack([np.sin(X*6.28)*3,np.cos(X*6.28)*3,z*3],-1),3,5))
    with grp(F): [torus((0,0,z),q,.026,br,k=8,n=60) for z,q in ((.13,.315),(.55,.285),(.62,.28),(1.2,.235),(1.66,.21))]; sweep([(0,0,1.7),(0,0,1.8)],.16,dk,k=20); sweep([(0,-.34,.62),(0,.34,.62)],.08,br,k=14); [sweep([(.28,k*.08,.7),(.42,k*.08,.76),(.42,k*.08,.94),(.26,k*.08,.98)],.028,br,k=8) for k in (-1,1)]
    for i,(x,y,d,L,w,m) in enumerate(((.5,.34,(.12,0,1),1.42,.23,t),(.2,.4,(-.15,0,1),1.2,.18,v),(.85,.3,(.5,0,1),1.12,.19,v),(1.0,-.1,(.8,-.3,.9),.72,.14,t),(-.25,-.3,(-.2,-.6,1),.62,.13,t),(.02,-.4,(.15,-.7,1),.52,.12,v),(-.05,-.3,(0,-.4,1),.78,.13,t),(.62,-.32,(.3,-.7,1),.5,.11,r),(-.85,.1,(-.6,0,1),.62,.12,v))): crystal((x,y,.06),d,L,w,m,i+40)
    brain((.42,-.4,.12),(.28,.22,.2),b1,12,12); corals([((-.72,-.36,.08),(-.3,-.4,1)),((.9,-.4,.06),(.4,-.4,1))],cor,8,.13,.032); box((-.55,-.42,.08),(.7,.16,.09),wood,(0,.08,.3),.012,.02,5); barnacles(rock((-.98,-.2,.08),(.22,.2,.18),rst,73,sub=5),16,.045,barn,None,3,2,-.3); pebbles(12,[rst,barn],1.08,.66,.075,58); weeds([(-.4,-.2,.86),(.0,-.18,.82),(.25,-.18,.78)],klp,11,(.3,.45),.034)
# ---------- what can be used ----------
def chest_(open_):
    wood,iron,rust,brass,salt,barn,klp,rope_=g_('wood iron rust brass salt barn klp rope'); w=M('cw','#7d5434','#2a1a14','#3f5a4e',.3,.5,0,6,.7,st=(6,.8,1),uv=True,edge=.95,edgec='#f0cc9a',wet=.4)
    X_,Y_,Z_=.72,.44,.56
    for c in range(3):
        z=.1+Z_*(c+.5)/3*.96
        for s in (-1,1): box((0,s*Y_,z),(2*X_,.07,Z_/3*.95),w,(0,0,0),.012,.014,c*3+s,cuts=8); box((s*X_,0,z),(.07,2*Y_,Z_/3*.95),w,(0,0,0),.012,.014,c*3+s+20,cuts=6)
    box((0,0,.1),(1.44,.88,.06),w)
    for x in (-.5,.5): box((x,-Y_-.045,.38),(.13,.03,.62),iron,(0,0,0),.008,.006,int(x*4)+3); rivets([(x+k*.035,-Y_-.07,z) for k in (-1,1) for z in (.14,.3,.46,.62)],.018,brass)
    for z in (.12,.64): box((0,-Y_-.04,z),(1.56,.035,.08),iron,(0,0,0),.008,.006,7,cuts=8); [box((s*(X_+.045),0,z),(.035,.96,.08),iron,(0,0,0),.008,.006,8) for s in (-1,1)]
    for s in (-1,1): [sweep([(s*X_,y,.06),(s*X_,y,.68)],.06,iron,k=10,lump=.06) for y in (-Y_,Y_)]; ell((s*(X_-.02),-Y_+.02,.05),(.11,.11,.08),rust,seg=16); torus((s*(X_+.09),0,.42),.12,.022,rope_,(1,0,.3),k=7)
    H0=V((0,Y_,.68)); A=-72 if open_ else 0
    with grp(pivot(H0,A,0,0)):
        n=7
        for i in range(n):
            a=math.pi*(i+.5)/n; y,z=-math.cos(a)*(Y_-.0),.69+math.sin(a)*.34; box((0,y,z),(1.46,.2,.07),w,(math.pi/2-a,0,0),.012,.012,i+30,cuts=8)
        for s in (-1,1):
            q=lathe(frame((s*X_*.96,0,.69),(s,0,0),(0,0,1)),[(0,.02),(.0,.4)],w,40,4,.05,None,None); q.scale=(1,1,1)
        for x in (-.5,.5,0): sweep([(x,-math.cos(a)*(Y_+.035),.69+math.sin(a)*.385) for a in np.linspace(0,math.pi,15)],.075,iron,flat=(.25,1),up=(0,0,1),k=10); rivets([(x,-math.cos(a)*(Y_+.055),.69+math.sin(a)*.41) for a in np.linspace(.25,2.9,7)],.022,brass)
        box((0,-Y_-.03,.72),(1.54,.05,.09),iron,(0,0,0),.01,.006,40,cuts=8); 
        # hasp
        box((0,-Y_-.07,.62 if not open_ else .66),(.16,.03,.3),brass,(0,0,0),.012,.004,41)
    if not open_:
        lk=box((0,-Y_-.12,.42),(.26,.1,.24),brass,(0,0,0),.03,.006,42); torus((0,-Y_-.12,.55),.085,.024,iron,(0,1,0)); ell((0,-Y_-.175,.44),(.028,.012,.028),iron,seg=10); box((0,-Y_-.17,.39),(.022,.02,.07),iron)
        GL.append((V((0,-Y_-.2,.44)),.22,'#ffc86a',.3))
    else:
        gm=M('gold','#f0c052','#8a5a1c',None,0,.3,.8,9,.3,edge=1,emit='#ffae4a',es=.35); r_=Rn(5); ell((0,.02,.42),(.62,.36,.2),gm)
        for i in range(90): a=r_.random()*6.28; q=math.sqrt(r_.random()); x,y=math.cos(a)*q*.62,math.sin(a)*q*.36; z=.42+.22*math.sqrt(max(0,1-q*q))+.01; sweep([(x,y,z),V((x,y,z))+U((r_.uniform(-.6,.6),r_.uniform(-.9,.2),1))*.018],.052,gm,k=12,n=4)
        t,v,r=glasses(); crystal((-.3,-.1,.5),(-.3,-.2,1),.36,.08,t,3); crystal((.34,-.02,.52),(.4,-.1,1),.32,.075,r,5); sweep([(.02,.05,.5),(.12,-.05,.95)],.026,brass,k=8); torus((.14,-.07,1.0),.07,.02,brass,(.1,1,.1)); ell((.08,-.2,.63),(.05,.05,.05),glow('#fff0c0',5),seg=12)
        pt((0,-.05,.95),14,'#ffb04a',.15); pt((0,-.5,1.0),4,'#ffb04a',.1); GL.append((V((0,-.1,.8)),.95,'#ffb84e',.9)); GL.append((V((0,-.1,.72)),.45,'#ffe2a0',.7)); torus((.0,-Y_-.12,.2),.07,.02,iron,(.2,1,0)); box((.02,-Y_-.14,.1),(.24,.1,.2),brass,(.3,.2,.1),.03,.006,42)
    # salt
    rs=np.random.RandomState(4)
    for i in range(120):
        s=1 if rs.rand()<.5 else -1; x=s*(X_-.02-abs(rs.normal())*.16); y=-Y_-.04-.03*rs.rand(); z=.04+abs(rs.normal())*.14; q=.02+.045*rs.rand()**1.6; rock((x,y,z),(q,q*.8,q),salt,300+i,6,.05,3)
    if not open_:
        for i in range(40): a=rs.uniform(.5,1.7); x=(-.62 if i%2 else .3)+rs.normal()*.13; q=.018+.035*rs.rand(); rock((x,-math.cos(a)*(Y_+.03),.69+math.sin(a)*.38),(q,q,q*.8),salt,400+i,7,.1,3)
    for i in range(9): kelp((-.62+.05*i if i<5 else .5+.05*i-.2,-Y_-.06,.66 if i<5 else .4),.35,klp,.032,i,.05)
    weeds([(-.3,-Y_-.1,.12)],klp,2,(.1,.1)); 
    pb=M('pb','#7f8d8c','#2f4148',None,0,.4,0,4,.7,wet=.6); pebbles(9,[pb,salt],.9,.56,.075,61); torus((.72,-.62,.04),.1,.03,rope_,(0,-.2,1),n=26)
@piece(W=2.0,H=1.7,turn=22,lockkey='chest_open',fill=6)
def _chest(): chest_(False)
@piece(W=2.0,H=1.7,turn=22,lockkey='chest_open')
def _chest_open(): chest_(True)
@piece(W=1.7,H=2.1,turn=16)
def _shrine():
    nst,nst2,klp,wax,barn,iron,brass,wood,red=g_('nst nst2 klp wax barn iron brass wood red')
    # an arch standing in water (the game's own mark) with a lamp kept in it for the drowned
    for i,(z,w,d,h) in enumerate(((.08,1.5,1.0,.18),(.24,1.22,.82,.16))): box((0,0,z),(w,d,h),(nst2,nst)[i],(0,0,.02*i),.03,.01,i,cuts=8)
    n=70; w,h,t=1.0,1.62,.52; out=[(-w/2,0)]+[(-math.cos(a)*w/2,h-w/2+math.sin(a)*w/2) for a in np.linspace(0,math.pi,n)]+[(w/2,0)]; bm=bmesh.new(); f=[bm.verts.new((x,-t/2,z+.3)) for x,z in out]; fc=bm.faces.new(f); ex=bmesh.ops.extrude_face_region(bm,geom=[fc]); [setattr(v,'co',v.co+V((0,t,0))) for v in ex['geom'] if isinstance(v,bmesh.types.BMVert)]; bmesh.ops.recalc_face_normals(bm,faces=bm.faces); me=bpy.data.meshes.new('st'); bm.to_mesh(me); o=bpy.data.objects.new('st',me); bpy.context.collection.objects.link(o); q=fuse([o],None,.024,2)
    cut(q,fuse([box((0,-.2,.85),(.6,.6,.72),None),sweep([(0,-.5,1.2),(0,.1,1.2)],.3,None,k=28)],None,.024,1)); disp(q,.045,.13); disp(q,.012,.03); paint(q,nst); torus_=archplate(.76,1.08,.44,-t/2-.01,nst,.055)
    archplate(1.02,1.66,.3,-t/2+.03,nst2,.05); sweep([(0,0,1.86),(0,0,1.95),(0,0,2.0)],[.17,.1,.07],nst,k=16,lump=.08); torus((0,0,2.1),.1,.035,iron,(.2,1,0))
    lantern((0,-.1,1.42),1.02,brass,'#ffae4a',9,16,1.0,hs=1.25); torus((0,-.1,1.45),.05,.015,iron,(0,1,0)); GL.append((V((0,-.3,.95)),.95,'#ffb050',.55)); pt((0,-.05,.7),5,'#ffa040',.1)
    # offerings
    for i,(x,y,z,h) in enumerate(((-.5,-.34,.32,.2),(-.38,-.4,.32,.12),(.5,-.36,.32,.16),(-.64,-.42,.17,.13),(.62,-.4,.17,.2),(.3,-.42,.32,.08))): candle((x,y,z),h,.05,wax,i,i not in (3,),.55)
    hull(rotM((.08,-.46,.29),0,-3,18,.2),1.0,.42,.42,red,G['wht'],wood,iron,n=4,ribs=False); boot(1,-.14,-.52,G['lea'],.2,.17,None,20,.75)
    lr=M('lr','#cf4a30','#7a2a1e','#8a5a34',.3,.45,0,5,.3,wet=.3,edge=.8,edgec='#ffc8a0'); L_=rotM((.62,-.42,.36),-14,0,-16)
    with grp(L_): torus((0,0,.12),.2,.07,lr,(0,1,0),k=14,n=60); [torus((math.cos(a)*.2,0,.12+math.sin(a)*.2),.074,.02,G['wht'],(-math.sin(a),0,math.cos(a)),k=6,n=24) for a in (.8,2.35,3.9,5.5)]
    barnacles(q,60,.05,barn,lambda p,n:p[2]<.8 and n[1]<.4,3,2.2,0)
    for i in range(6): a=-1.1+i*.44; ell((math.sin(a)*.53,-.33,1.1-0+math.cos(a)*.26-.0),(.035,.035,.03),(red,wax)[i%2],seg=12)
    weeds([(-.45,-.3,1.6),(-.52,-.28,1.35),(.5,-.28,1.45),(.42,-.3,1.65),(-.2,-.3,1.92)],klp,4,(.3,.55),.04); pebbles(9,[nst,nst2],.88,.62,.07,64)
@piece(W=2.2,H=1.0,turn=14,el=30)
def _vent():
    iron,barn,klp,mst=g_('iron barn klp mst'); rust=M('vr','#c26a3a','#4a261c','#5a6468',.35,.5,.35,7,.7,edge=1,edgec='#ffd0a0',wet=.2); st_=M('vst','#7f8c90','#26343c','#6a4a38',.4,.45,0,3.2,.9,edge=.85,wet=.55,streak=.2); dk=M('dk','#0c1518','#05090b',None,0,.9,0,5,.1,edge=0); hot=glow('#12a89c',.9); salt=G['salt']
    # split paving heaved up round an old drain; the sea breathes under it
    r_=Rn(8); n=11
    for i in range(n): a=i/n*6.283+.1; q=r_.uniform(.86,.98); rock((math.sin(a)*q,-math.cos(a)*q*.86,.09),(.3,.25,.19+.05*r_.random()),st_,i+300,9,.05,5,rot=(-16*math.cos(a)*-1,16*math.sin(a)*1,math.degrees(a)))
    torus((0,0,.2),.64,.11,rust,s=(1,.9),n=80,k=10); torus((0,0,.26),.6,.03,iron,s=(1,.9),n=80,k=8); ell((0,0,.02),(.62,.55,.05),dk); ell((0.04,-.02,.03),(.26,.2,.06),hot); pt((0,0,.1),1.6,'#4fe0d4',.2)
    for i in range(6):
        x=-.45+.18*i; l=math.sqrt(max(.01,.6**2-x*x))*.9
        if i==3: sweep([(x,-l,.24),(x-.03,-.1,.22),(x-.07,.05,.3),(x-.15,.12,.44)],[.056,.052,.05,.03],rust,k=8,lump=.2); sweep([(x,l,.24),(x+.02,l*.62,.24)],[.036,.024],rust,k=8,lump=.2)
        else: sweep([(x,-l,.24),(x,0,.23+r_.uniform(-.03,.03)),(x,l,.24)],.056,rust,k=9,lump=.22,seed=i,n=30)
    for y in (-.24,.24): sweep([(-.52,y,.27),(0,y,.265),(.52,y,.27)],.042,rust,k=8,lump=.2,n=30)
    for i in range(12): a=i/12*6.283; rivets([(math.sin(a)*.64,-math.cos(a)*.576,.285)],.035,iron)
    # cracks running away, lit from below
    for i,(a,l) in enumerate(((-1.2,.42),(.5,.36),(1.7,.4),(-2.5,.3))): d=V((math.sin(a),-math.cos(a)*.86,0)); s=V((-d.y,d.x,0)); q=[d*(.78+l*t)+s*(.05*(-1)**k)+V((0,0,.21*(1-t)**.7+.02)) for k,t in enumerate((0,.35,.7,1))]; sweep(q,[.045,.035,.022,.004],hot,k=8,n=20,flat=(.4,1),up=(0,0,1))
    # first breath of steam
    sm=fire_mat('#bfeee8','#ffffff',.5,1.3,.3,1.05,.3)
    for i,(x,y,h,w) in enumerate(((-.2,.05,.85,.13),(.12,0,1.0,.17),(.34,.08,.7,.1))): sweep([(x,y,.3),(x+.05,y,h*.45),(x-.06,y,h*.6),(x+.08,y,h)],[w*.5,w,w*1.25,w*.5],sm,k=20,n=40)
    GL.append((V((0,0,.2)),.6,'#4fe0d4',.35)); GL.append((V((.05,0,.75)),.5,'#a8f0ea',.25))
    rs=np.random.RandomState(4)
    for i in range(26): a=rs.uniform(-1.9,1.9); q=.72+.12*rs.normal(); s=.015+.03*rs.rand(); rock((math.sin(a)*q,-math.cos(a)*q*.88,.25-.14*(q-.7)),(s,s,s*.7),salt,500+i,7,.1,3)
    pebbles(10,[st_,mst],1.1,1.0,.07,66)
@piece(W=1.9,H=1.65,turn=14)
def _spore():
    bark,mud,klp=g_('bark mud klp'); vio=M('vcap','#8f4aac','#33174c','#b0506a',.4,.32,0,3.6,.5,edge=.6,edgec='#ffd8f4',wet=.7,sss=.15,emit='#a040c0',es=.12); un=M('gill','#e4c8c8','#7a5080',None,0,.6,0,9,.4,sss=.2,emit='#d8ff8a',es=.1); pus=M('pus','#d8f07a','#6aa040',None,0,.2,0,5,.15,wet=.9,sss=.3,edge=.3,emit='#c8f060',es=.42); stem=M('stem','#d8c6bc','#75586e','#7a9a5a',.3,.5,0,6,.6,st=(2,2,.5),edge=.7,wet=.4,sss=.1)
    # one cap swollen past what its skin will hold
    sweep([(0,.02,-.1),(.02,.02,.25),(-.02,0,.6),(0,0,.86)],[.42,.34,.3,.34],stem,n=60,k=40,lump=.12); 
    for i in range(16): a=i/16*6.283; sweep([(math.sin(a)*.36,-math.cos(a)*.36,.02),(math.sin(a+.1)*.335,-math.cos(a+.1)*.335,.3),(math.sin(a)*.3,-math.cos(a)*.3,.62)],[.05,.032,.03],stem,k=7,lump=.2)
    def bl(X,z): a=X*6.283; q=np.stack([np.sin(a)*1.3,np.cos(a)*1.3,z*1.6],-1); return .09*fbm(q,2,6)-.03*np.abs(np.sin(a*4+z*2))**6*0
    cap=lathe(Matrix.Translation((0,0,.68)),[(.92,.01),(.9,.24),(.78,.55),(.52,.78),(.2,.87),(-.04,.84),(-.16,.72),(-.14,.6)],vio,170,110,.03,bl); lathe(Matrix.Translation((0,0,.68)),[(-.14,.66),(-.02,.5),(.06,.3)],un,170,20,.01,lambda X,z:.02*np.sin(X*6.283*34)); torus((0,0,.5),.4,.05,un,k=8,n=50)
    # pustules in rings, biggest in front
    dg=bpy.context.evaluated_depsgraph_get(); r_=Rn(11); T=[]
    def at(a,z): # on the cap surface
        P_=cr([(.92,.01),(.9,.24),(.78,.55),(.52,.78),(.2,.87),(-.04,.84)],200); i=int(np.argmin(abs(P_[:,0]-z))); r=P_[i,1]; return V((math.sin(a)*r,-math.cos(a)*r,.68+z)),U((math.sin(a)*r*1.1,-math.cos(a)*r*1.1,z*.9+.1))
    for i,(a,z,s) in enumerate(((-.35,.5,.2),(.5,.62,.17),(.2,.2,.15),(-1.0,.3,.17),(1.15,.32,.18),(-.6,.1,.1),(.75,.08,.1),(-.1,.84,.13),(1.7,.6,.12),(-1.7,.6,.12),(-1.35,.62,.09),(.95,.68,.08),(-.05,.36,.07),(.5,.36,.06),(-.72,.68,.08),(0.05,.03,.07))): p,n=at(a,z); ell(p+n*.01,(s,s,s),pus,seg=28); torus(p+n*s*.12,s*1.0,s*.17,vio,n,k=8,n=30); ell(p+n*(s*.96),(s*.16,)*3,un,seg=10); GL.append((p+n*s*.6,s*2.2,'#d8f27a',.42))
    pt((0,-1.2,.9),2.5,'#c8f060',.2)
    for i in range(20): a=r_.uniform(-3.1,3.1); q=r_.uniform(.7,.84); p=V((math.sin(a)*q,-math.cos(a)*q,.56)); sweep([p,p+V((0,0,-.1)),p+V((0,0,-r_.uniform(.14,.3)))],[.02,.012,.02],pus,k=7)
    for i,(x,y,h,r) in enumerate(((-.72,-.42,.24,.15),(-.9,-.25,.16,.1),(.75,-.4,.3,.17),(.58,-.58,.14,.09),(.95,-.2,.15,.09))): sweep([(x,y,-.02),(x,y,h)],.035,stem,k=8); cap_((x,y,h),r,r*.8,vio,None,un,(0,-.05,1),i); ell((x,y-r*.6,h+r*.55),r*.2,pus,seg=12)
    roots(0,0,.34,stem,8,.4,.07,3,.1); rock((0,.05,0),(.8,.55,.1),mud,77); pebbles(9,[mud,bark],.92,.62,.065,68)
    for i in range(12): p=V((r_.uniform(-1,1),r_.uniform(-.5,0),r_.uniform(.9,1.75))); ell(p,.014,glow('#e0ff90',4),seg=6); GL.append((p,.07,'#e0ff90',.5))
@piece(W=1.3,H=2.5,turn=20)
def _signal():
    wood,wood2,iron,rust,brass,rope_,klp,barn,mst,red=g_('wood wood2 iron rust brass rope klp barn mst red'); bellm=M('bell','#e0ae52','#6a481c','#3f8f7c',.42,.3,.7,5,.4,edge=1,edgec='#ffefc0',wet=.2,streak=.3,streakc='#7fc8b0')
    # the watch bell: a stout post, an arm, and a rope anybody can reach
    a=post_(-.34,.05,.16,2.3,wood,3,(.03,0),band=rust,broken=.08); barnacles(a,50,.05,barn,lambda p,n:p[2]<.7 and n[1]<.4,3,2.2,-.1)
    box((.2,.05,2.02),(1.3,.17,.17),wood2,(0,-.03,0),.02,.02,4,cuts=9); sweep([(-.3,.05,1.42),(.05,.05,1.72),(.36,.05,1.94)],.062,wood2,k=8,lump=.15,n=24); wrap((-.31,.05,2.0),(0,0,1),.19,.03,rope_,4)
    box((.2,.05,2.16),(1.2,.44,.045),wood,(.0,-.03,0),.012,.02,6,cuts=9); box((.24,-.02,2.22),(1.02,.3,.04),wood2,(.12,-.03,0),.012,.02,7,cuts=9)
    c=V((.42,.05,1.9)); torus(c+V((0,0,.0)),.07,.024,iron,(0,1,0)); lathe(rotM(c,0,5,0),[(-.06,.03),(-.09,.12),(-.16,.2),(-.3,.235),(-.48,.26),(-.62,.33),(-.7,.41),(-.74,.425),(-.73,.38),(-.55,.27)],bellm,110,90,.02); 
    with grp(rotM(c,0,5,0)): [torus((0,0,z),r,.018,bellm,k=8,n=60) for z,r in ((-.2,.222),(-.5,.27),(-.66,.38))]; sweep([(0,0,-.3),(.02,0,-.76)],.02,iron,k=8); ell((.02,0,-.82),(.075,.075,.085),iron); rope([(.02,0,-.88),(.0,-.04,-1.15),(.05,-.06,-1.42)],.028,rope_); ell((.05,-.06,-1.46),(.06,.06,.07),rope_)
    GL.append((V((.3,-.35,1.45)),.3,'#ffd890',.35))
    for i in range(3): box((-.34+.0,-.13-.01*i,.98-.0*i),(.62,.04,.26),red,(0,.06,0),.012,.014,9,cuts=8) if i==0 else None
    [ell((-.34+k*.24,-.16,.98-k*.015),(.02,.015,.02),iron,seg=8) for k in (-1,1)]; archplate(.13,.17,.9,-.155,G['wht'],.012).location.x=-.34; box((-.34,-.158,.94),(.34,.012,.018),G['wht'],(0,.06,0),.002,.002,1)
    for i,(x,y,s) in enumerate(((-.62,-.1,.24),(-.1,-.22,.25),(-.36,.25,.32),(.2,.05,.2),(-.4,-.32,.17))): rock((x,y,s*.35),(s*1.15,s,s*.8),mst,110+i)
    weeds([(-.4,-.12,1.9),(-.28,-.12,1.85),(-.2,.0,1.95),(.75,-.04,2.0),(.65,-.03,2.0)],klp,6,(.25,.5),.036); pebbles(7,[mst,barn],.68,.45,.065,70); grass(4,klp,.6,.4,.35,3)
def barrel(M_,m,hoop,s=1,head=None,seed=0,mark=None):
    with grp(M_@Matrix.Scale(s,4)):
        n=16; rel=lambda X,z:-.018*(np.abs(np.sin(X*np.pi*n))<.13)+.006*fbm(np.stack([np.floor(X*n),z*3,z*0],-1),2,seed); lathe(Matrix(),[(0,.3),(.1,.345),(.27,.385),(.45,.4),(.63,.385),(.8,.345),(.9,.3)],m,192,50,.04,rel)
        for z in (.045,.86): lathe(Matrix(),[(z-.012,.005),(z,.29)],head or m,48,4,.03)
        for z,r in ((.09,.348),(.25,.39),(.65,.39),(.81,.348)): torus((0,0,z),r,.026,hoop,k=8,n=60)
        if mark: lathe(Matrix(),[(.3,.4),(.33,.412),(.45,.42),(.57,.412),(.6,.4)],mark,96,10,.012)
@piece(W=1.75,H=1.55,turn=18)
def _keg():
    wood,wood2,iron,rust,rope_,red,klp,barn,mst=g_('wood wood2 iron rust rope red klp barn mst'); w=M('kw','#94643c','#33201a','#4b5a44',.3,.5,0,6,.6,st=(5,.8,1),uv=False,edge=.95,edgec='#f2cc98',wet=.35); red=M('kred','#cf4a30','#5a1c1a','#8a5a34',.35,.45,0,5,.4,wet=.3,edge=.8,edgec='#ffc8a0')
    barrel(rotM((-.42,.02,0),0,0,10),w,rust,.92,seed=1,mark=red); barrel(rotM((.42,.08,0),0,0,40),w,rust,.9,seed=2,mark=red); barrel(rotM((-.38,-.02,1.12),0,84,-14,.86),w,rust,1,seed=3,mark=red); 
    rope([(-.8,-.12,.5),(-.4,-.44,.44),(.0,-.4,.46),(.42,-.34,.42),(.82,-.1,.5)],.03,rope_); rope([(-.02,-.1,.8),(-.05,-.42,.9),(-.02,-.46,1.2),(.0,-.2,1.5),(.0,.1,1.5)],.026,rope_)
    # powder and fuse
    pw=M('pw','#33383c','#101416',None,0,.8,0,14,.9); e=V((.3,-.55,.36)); rope([(.35,.0,.78),(.32,-.25,.85),(.42,-.42,.7),(.4,-.5,.5),e],.018,rope_); embers([(e,.035)],3,'#ffc060'); 
    for i in range(7): r_=Rn(i); d=U((r_.uniform(-1,1),-.4,r_.uniform(-.4,1))); sweep([e,e+d*r_.uniform(.07,.15)],[.009,.002],glow('#ffd070',9),k=5)
    GL.append((e,.36,'#ffb040',.95)); pt(e+V((0,-.12,.05)),2.6,'#ffa030',.04)
    M_=rotM((-.38,-.02,1.12),0,84,-14,.86)
    weeds([(-.75,-.15,.75),(.75,-.1,.72),(.6,-.2,.7)],klp,8,(.25,.4),.034); pebbles(9,[mst,barn],.9,.5,.07,72); grass(3,klp,.85,.4,.3,5)
@piece(W=1.15,H=2.6,turn=18)
def _lantern():
    wood,wood2,iron,rust,brass,rope_,klp,barn,mst,red=g_('wood wood2 iron rust brass rope klp barn mst red')
    # a lookout's light on a ship's spar
    sweep([(-.24,.05,-.1),(-.27,.05,.7),(-.22,.05,1.5),(-.2,.05,2.3)],[.1,.085,.08,.07],wood,n=70,k=20,lump=.14); sweep([(-.2,.05,2.2),(-.16,.05,2.48),(.08,.0,2.56),(.26,-.05,2.42),(.28,-.06,2.3)],[.045,.045,.04,.032,.022],iron,k=10,n=40); sweep([(-.22,.05,1.85),(-.02,.02,2.1),(.1,.0,2.52)],.024,iron,k=8,n=24); [wrap((-.2-.01*i,.05,2.12-.62*i),(0,0,1),.09,.022,rope_,5) for i in range(2)]
    lantern((.28,-.06,2.26),1.12,brass,'#ffae4a',9,18,1.0,hs=1.15); torus((.28,-.06,2.29),.05,.015,iron,(1,0,0))
    # pennant, ladder pegs and a stool of stones
    fl=M('flag','#c2452e','#5a1c1c',None,0,.75,0,5,.4,edge=.4)
    def fn(X,Y): return np.stack([-.3-.62*X,.02+.07*np.sin(X*7)*X,1.72-.16*Y*2*(1-.25*X)-.1*X**1.5+.03*np.sin(X*6)],-1)
    sheet(fn,50,16,fl,False,lambda X,Y:X<.94-.35*np.abs(np.sin(Y*7+.4))+.04*np.sin(Y*40),.012)
    for z,s in ((.62,1),(.98,-1),(1.3,1)): sweep([(-.26-s*.17,.02,z),(-.26+s*.2,.0,z+.02)],.032,wood2,k=8)
    for i,(x,y,s) in enumerate(((-.5,-.08,.24),(.04,-.14,.25),(-.22,.26,.3),(-.2,-.26,.2),(.3,.08,.17))): rock((x,y,s*.38),(s*1.15,s,s*.85),mst,130+i)
    for i in range(3): torus((.2,-.34+.0*i,.05+.045*i),.12-.008*i,.028,rope_,(.05*i,-.1,1),n=28)
    weeds([(-.25,-.06,.9),(-.2,-.05,1.4),(-.3,-.05,1.2)],klp,5,(.25,.45),.034); pebbles(7,[mst,barn],.6,.42,.06,74); grass(4,klp,.55,.35,.32,8)
if __name__=='__main__':
    import json
    lk_f=OP+'locks.json'
    for n in sys.argv[1].split():
        f,kw=P[n]; kw=dict(kw); key=kw.pop('lockkey',None); t0=_t.time(); start(); G=stones(); f(); shoot2(n,**kw); lock=None; D=json.load(open(lk_f)) if os.path.exists(lk_f) else {}
        if key and n!=key: lock=D.get(key)
        r=grade(n,lock=lock); print(n,'%.0fs'%(_t.time()-t0),[round(float(v),3) for v in r],flush=True)
        if n==key: D[key]=[float(v) for v in r]; json.dump(D,open(lk_f,'w'))
