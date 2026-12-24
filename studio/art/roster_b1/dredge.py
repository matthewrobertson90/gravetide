"""The Dredger: a harbour dredging machine grown over the man who drove it. A wheel of iron buckets brings the town back up a piece at a time; his own arm runs out into the boom."""
from rb import *
sn,cs=math.sin,math.cos; INNER=[None]
def bucket(M_,s,m,lip,tooth,seed=0,teeth=4,w=1.25,deep=1.0,rv=None,tl=.2):
    """dredge bucket: mouth along local +Z, digging lip on -Y. about 1 wide at s=1"""
    with grp(M_@Matrix.Scale(s,4)):
        def fn(A,B):
            a=A*6.28318; e=.62; c=np.sign(np.cos(a))*np.abs(np.cos(a))**e; q=np.sign(np.sin(a))*np.abs(np.sin(a))**e; z=np.interp(B,[0,.7,.9,1],[.3,-.32*deep,-.46*deep,-.48*deep]); r=np.interp(B,[0,.7,.9,1],[.5,.38,.24,.0]); y=-c*r*.86-.1*np.clip(c,0,1)*np.clip(1-B*2,0,1); d=.02*fbm(np.stack([c*2,q*2,B*3+seed],-1),3,seed); return np.stack([q*r*w,y,z+.16*np.clip(c,0,1)**2*np.clip(1-B*3,0,1)],-1)*(1+d[...,None])
        sheet(fn,90,40,m,True,None,.035,'bucket'); sheet(lambda A,B:fn(A,.04+B*.96)*np.array([.945,.945,.97]),60,24,INNER[0],True,None,.004,'inner'); E_=[tuple(fn(np.array([u]),np.array([0.]))[0]) for u in np.linspace(0,1,49)]; sweep(E_,.04,lip,n=110,k=8,cap=False)
        for B in (.3,.62): sweep([tuple(fn(np.array([u]),np.array([B]))[0]*1.012) for u in np.linspace(0,1,49)],.026,lip,n=110,k=6,cap=False,flat=(.6,1.3))
        for j in range(12): p=fn(np.array([(j+.5)/12]),np.array([.46]))[0]*1.03; ell(tuple(p),.028,rv or lip,seg=8)
        for j in range(teeth): x=(j-(teeth-1)/2)/(teeth/2); u=(x*.115)%1; p=V(fn(np.array([u]),np.array([.0]))[0]); sweep([p+V((0,.05,-.16)),p+V((0,-.04,-.0)),p+V((x*.03,-.07,tl*.6)),p+V((x*.05,-.02,tl))],[.05,.075,.055,.008],tooth,k=10,n=22,flat=(.7,1.15),lump=.12,seed=j+seed)
def chair(M_,m,red=None,sd=0,legs=4):
    with grp(M_): # seat centre at origin, about 1 tall
        box((0,0,0),(.42,.4,.045),red or m,(0,0,0),.012,.01,sd)
        for j,(x,y) in enumerate(((-1,-1),(1,-1),(-1,1),(1,1))): 
            if j<legs: sweep([(x*.17,y*.16,0),(x*.18,y*.17,-.2),(x*.2,y*.19,-.42)],[.028,.024,.018],m,k=8)
        for x in (-1,1): sweep([(x*.18,.17,0),(x*.185,.2,.3),(x*.19,.26,.62)],[.028,.025,.02],m,k=8); ell((x*.19,.265,.64),.032,m,seg=10)
        for z,y in ((.22,.195),(.38,.215),(.55,.245)): sweep([(-.18,y,z),(0,y+.03,z+.03),(.18,y,z)],.03,m,flat=(.4,1.3),up=(0,1,0),k=8)
def bellM(M_,m,gold,sd=0): # mouth at z 0, about .8 tall
    with grp(M_):
        lathe(None,[(.0,.4),(.03,.37),(.12,.31),(.3,.25),(.5,.225),(.62,.18),(.68,.09),(.69,.02)],m,60,50,.03,lambda X,z:.012*np.exp(-((z-.1)/.02)**4)+.01*np.exp(-((z-.52)/.015)**4)); torus((0,0,.74),.07,.024,m,(0,1,0)); ell((0,0,.02),.07,gold,seg=12)
def clock(M_,wood,face,ink,gold,h=(10,2),s=1,case=True): # face at origin looking -Y, radius .3
    with grp(M_@Matrix.Scale(s,4)):
        if case: box((0,.12,.02),(.72,.2,.78),wood,(0,0,0),.03,.012,3); sweep([(-.4,.1,.4),(-.15,.1,.52),(0,.1,.6),(.15,.1,.52),(.4,.1,.4)],.055,wood,k=10); box((0,.1,-.42),(.86,.28,.08),wood,(0,0,0),.02,.01,5)
        else: disc((0,.06,0),(0,-1,0),.33,.06,wood)
        disc((0,.01,0),(0,-1,0),.29,.02,face); torus((0,-.0,0),.3,.028,gold,(0,1,0),k=9,n=40)
        for j in range(12): a=j/12*6.283; box((sn(a)*.235,-.022,cs(a)*.235),(.02,.012,.06 if j%3 else .085),ink,(0,a,0),.002,0,0,2)
        for a,l,w_ in ((h[0]/12*6.283,.15,.018),(h[1]/12*6.283,.225,.012)): sweep([(-sn(a)*.05,-.035,-cs(a)*.05),(sn(a)*l*.6,-.035,cs(a)*l*.6),(sn(a)*l,-.035,cs(a)*l)],[w_,w_*1.3,.003],ink,k=7,n=10)
        ell((0,-.035,0),.025,gold,seg=10)
def wheel(p,ax,R,m,hub,n=10,r=.022,tyre=None):
    with grp(frame(p,ax)):
        torus((0,0,0),R,r*1.4,tyre or m,k=8,n=44); torus((0,0,0),R*.9,r*.7,m,k=6,n=40); ell((0,0,0),(R*.16,R*.16,R*.25),hub,seg=12)
        for j in range(n): a=j/n*6.283; sweep([(0,0,0),(cs(a)*R*.95,sn(a)*R*.95,0)],r*.6,m,k=6,n=4)
def pram(M_,body,metal,lin,gold): # hull centre at origin, length along x, ~1 long
    with grp(M_):
        def f(A,B): a=A*6.283; r=np.interp(B,[0,.25,.7,1],[1,.97,.6,.02]); x=np.cos(a); x=np.sign(x)*np.abs(x)**.75; return np.stack([x*.46*r,np.sin(a)*.24*r,.2-B*.42+.09*x*x*(1-B)],-1)
        sheet(f,70,30,body,True,None,.03); sweep([tuple(f(np.array([u]),np.array([0.]))[0]) for u in np.linspace(0,1,40)],.022,gold,n=80,k=7,cap=False)
        for j in range(6): # the hood, a fan of ribs with wet cloth between
            b=.15+j*.3; sweep([(.12+cs(b)*.0,-.24,.2),(.12+cs(b)*.36,-.2,.2+sn(b)*.36),(.12+cs(b)*.44,0,.2+sn(b)*.46),(.12+cs(b)*.36,.2,.2+sn(b)*.36),(.12,.24,.2)],.017,metal,k=6,n=30)
        def h(A,B): b=.15+B*1.5; a=(A-.5)*3.14; g=1-.05*np.abs(np.sin(B*5*3.14)); return np.stack([.12+np.cos(b)*.44*np.cos(a)**.5*g,np.sin(a)*.24,.2+np.sin(b)*.46*np.cos(a)**.5*g],-1)
        sheet(h,30,40,body,False,lambda A,B:~((np.abs(A-.4)<.05)&(B>.5)),.016)
        for x in (-.3,.3):
            for y in (-.24,.24): wheel((x,y,-.38),(0,1,0),.2 if x>0 else .17,metal,gold,8,.02)
            sweep([(x,-.24,-.38),(x,.24,-.38)],.016,metal,k=6); sweep([(x,0,-.38),(x*.7,0,-.18)],.022,metal,k=6)
        sweep([(-.4,-.18,.2),(-.62,-.18,.4),(-.68,0,.42),(-.62,.18,.4),(-.4,.18,.2)],.02,gold,k=7,n=30)
def lattice(a,b,w0,w1,m,m2,up=(0,0,1),n=6,r=.045,dp=.8):
    """riveted lattice boom from a to b"""
    a,b=V(a),V(b); d=(b-a).normalized(); s=d.cross(V(up)).normalized(); u=s.cross(d); C=lambda t,i,j:a.lerp(b,t)+(s*i+u*j*dp)*(w0+(w1-w0)*t)
    for i in (-1,1):
        for j in (-1,1): sweep([C(t,i,j) for t in (0,.33,.66,1)],r,m,k=6,flat=(1.25,.8),up=tuple(u),lump=.08)
    for q in range(n):
        t0,t1=q/n,(q+1)/n; k=1 if q%2 else -1
        for i in (-1,1): sweep([C(t0,i,-k),C(t1,i,k)],r*.62,m2,k=6,flat=(1.4,.6),up=tuple(s)); ell(C(t0,i,-k),r*1.25,m,seg=8)
        for j in (-1,1): sweep([C(t0,-k,j),C(t1,k,j)],r*.55,m2,k=6,flat=(1.4,.6),up=tuple(u))
        for j in (-1,1): sweep([C(t0,-1,j),C(t0,1,j)],r*.6,m,k=6)
def sheave(p,ax,R,m,g):
    p=V(p); ax=U(ax); u=ax.orthogonal().normalized(); w=ax.cross(u); [disc(p+ax*t,ax,R,.028,m) for t in (-.075,.075)]; disc(p,ax,R*.8,.06,g); [torus(p+ax*t,R*.94,.022,g,ax,k=6,n=36) for t in (-.1,.1)]; disc(p,ax,R*.32,.15,g,.02); disc(p,ax,R*.16,.19,m,.02)
    for b in np.linspace(0,5.24,6): [ell(p+ax*q*.105+(u*cs(b)+w*sn(b))*R*.63,R*.09,g,seg=8) for q in (-1,1)]
def pour(p,L,w,m,seed=0,spread=.25,fwd=(0,0),n=7):
    """sheet of falling water breaking into ropes and beads"""
    rs=random.Random(seed); p=V(p)
    def f(A,B): a=A-.5; x=a*w*(1+spread*B*2)+.03*np.sin(B*9+A*7+seed); y=-.1*np.sin(A*3.14)*(1-B)+.05*np.sin(A*17+B*6+seed)*(.4+B); z=-L*B**1.25; return np.stack([p.x+x+fwd[0]*B,p.y+y+fwd[1]*B,p.z+z],-1)
    sheet(f,70,60,m,False,lambda A,B:(fbm(np.stack([A*7,B*1.6,A*0+seed],-1),3,seed)>-.3+.85*ss(.2,1,B))&(np.abs(A-.5)<.5-.12*vn(np.stack([B*5,B*0,A*0+seed],-1),2)),.02,'pour')
    for i in range(n): x=rs.uniform(-.5,.5)*w; l=L*rs.uniform(.6,1.15); q=p+V((x,-.04,0)); sweep([q,q+V((x*spread*.5+fwd[0]*.3,fwd[1]*.3,-l*.35)),q+V((x*spread+fwd[0],fwd[1],-l))],[.022,.03,.008],m,k=8,n=24,lump=.4,seed=i+seed)
    for i in range(n*4): x=rs.uniform(-.65,.65)*w*(1+spread); q=p+V((x+fwd[0]*.7,rs.uniform(-.14,.1)+fwd[1]*.7,-L*rs.uniform(.45,1.2))); r=rs.uniform(.01,.028); ell(q,(r,r,r*rs.uniform(1.2,2.6)),m,seg=8)
def build(pose):
    start(); at=pose=='a'; D=lib(); R_=random.Random(11); GH='#a8ffe0'
    INNER[0]=M('innerm','#4d3b30','#120f0e','#33402a',.45,.35,0,5,.8,wet=.6); D.skin=M('skinc','#cfd6b8','#5f786c','#7a5a62',.42,.4,0,9,1.0,wet=.75,sss=.12,streak=.3,streakc='#6d8a72',grime=.85)
    paintr=M('boatred','#b23a2a','#5a1a14','#6a4630',.5,.5,.1,3.5,.6,streak=.55,streakc='#d8b89a',edge=1,edgec='#ffd9b0',wet=.25); paintb=M('boatblue','#3f7480','#143038','#8a4a2a',.5,.5,.1,3.5,.6,streak=.55,streakc='#b9c8bd',edge=1,edgec='#ffe0c0',wet=.25)
    boomr=M('boomr','#a63726','#4a1712','#4a3a30',.55,.5,.2,3.5,.7,streak=.5,streakc='#c9a088',edge=.32,edgec='#ffcf9f',wet=.35); rim_=M('rimr','#7a4630','#271a18','#46503a',.6,.48,.6,4.5,.8,edge=.35,streak=.4,streakc='#b9744a',edgec='#ffd2a0',wet=.35); D.iron=M('ironb','#66727a','#20272b','#8a4426',.6,.4,.8,6,.7,edge=.55,edgec='#e6f0f0',wet=.2)
    oil=M('oil','#c48e36','#4e3210','#4f5a34',.35,.42,0,4,.5,streak=.45,streakc='#e8d49a',edge=.8,wet=.5); mud=M('mud','#4a4236','#1a1712','#3a4a30',.4,.35,0,6,.7,wet=.6); face_=M('dial','#f4ead0','#c9b88e','#8a7a50',.15,.4,0,5,.2,edge=0); ink=M('ink','#1a1a1c','#0a0a0c',None,0,.4,0,9,.1,edge=0); W=waterM(tint='#5fa9b8',lo=.02,hi=.62,es=.07); swh=M('white','#e6dcc4','#9a8f74','#7a5a3a',.3,.6,0,6,.4,streak=.4)
    TB=(.12,.0,0); bod=pivot((0,0,1.0),-5 if at else 0,5 if at else -2,0)@Matrix.Translation((0,0,.1 if at else 0))
    # ---- iron legs with grab feet, sunk in the mud they have climbed out of
    for i,(x,y,s) in enumerate(((-1.0,-.62,-1),(1.05,-.55,1),(-1.05,.65,-1),(1.15,.7,1),(.1,-.75,0))):
        if s==0: continue
        h=bod@V((x*.8,y*.8,1.0)); lf=.0; kn=V((x*1.38,y*1.25,1.02)); ft=V((x*1.36,y*1.42,.18+lf)); sweep([h,kn],[.17,.15],D.rust,k=12,lump=.06); ell(kn,(.2,.2,.2),D.iron,seg=18); sheave(kn,(s*.4,-1,0),.19,D.rust,D.gold); sweep([kn,kn.lerp(ft,.5),ft+V((0,0,.05))],[.13,.17,.13],paintb,k=14,lump=.05); [torus(kn.lerp(ft,t),.17,.022,D.iron,(ft-kn)) for t in (.35,.7)]; sweep([kn+V((s*.12,-.1,-.05)),ft+V((s*.12,-.1,.2))],.045,D.steel,k=8)
        ell(ft,(.19,.19,.14),D.rust,seg=18)
        for b in (-2.2,-1.57,-.9,.4,2.7): d=V((cs(b),sn(b),0)); sweep([ft+d*.1,ft+d*.27+V((0,0,.09)),ft+d*.37-V((0,0,.06)),ft+d*.31-V((0,0,.175))],[.075,.085,.06,.01],D.iron,k=9,n=22,flat=(1,.8))
        [kelp(kn.lerp(ft,R_.random()*.6)+V((R_.uniform(-.12,.12),-.17,0)),R_.uniform(.25,.5),D.kelp,.035,i*5+j) for j in range(3)]
    with grp(bod):
        # ---- the scow: a blunt iron hull with a rubbing strake, fenders and a lifebelt
        def hf(A,B):
            a=A*6.28318; e=.5; c=np.sign(np.cos(a))*np.abs(np.cos(a))**e; q=np.sign(np.sin(a))*np.abs(np.sin(a))**e; r=np.interp(B,[0,.12,.3,.75,.93,1],[.0,.97,1.02,.93,.7,0]); z=np.interp(B,[0,.12,.3,.75,.93,1],[1.36,1.36,1.28,.86,.7,.68]); sh=.1*np.abs(q)**2.2*np.clip(1-B,0,1); return np.stack([q*1.28*r,-c*.84*r,z+sh+.012*fbm(np.stack([q*3,c*3,B*4],-1),3,2)],-1)
        hull=sheet(hf,200,70,paintr,True,None,.02,'hull')
        for B,r,m in ((.2,.055,D.wood),(.3,.03,D.iron),(.72,.03,D.iron)): sweep([tuple(hf(np.array([u]),np.array([B]))[0]*np.array([1.015,1.015,1])) for u in np.linspace(0,1,70)],r,m,n=170,k=8,cap=False)
        for j in range(34): u=j/34; [ell(tuple(hf(np.array([u]),np.array([B]))[0]*np.array([1.01,1.01,1])),.022,D.iron,seg=8) for B in (.4,.62)]
        for x in (-.85,-.28,.3): # rope fenders
            c=V((x,-.93,1.2)); rope([c+V((0,.05,.12)),c],.016,D.rope2); q=fuse([sweep([c,c-V((0,0,.18)),c-V((0,0,.36))],[.07,.1,.06])],D.rope,.016,2); disp(q,.03,.05); [torus(c-V((0,0,.03+.042*j)),.075+.03*sn((j+.5)*.39),.024,D.rope2,(.06*(-1)**j,0,1),k=6,n=18) for j in range(8)]
        c=V((.86,-.93,1.1)); torus(c,.2,.07,swh,(.25,-1,.1),k=12,n=40); [sweep([c+V((cs(b+t)*.2,-.0-.05*cs(b+t),sn(b+t)*.2)) for t in (-.22,0,.22)],.077,D.wax,k=12,n=10) for b in (.6,2.17,3.74,5.31)]
        # deck: coal of mud, winch drum with chain, boiler dome behind him
        ell((0,.1,1.36),(1.12,.7,.13),mud,seg=30)
        lathe(rotM((.05,.45,1.4)),[(0,.55),(.9,.54),(1.2,.45),(1.4,.25),(1.46,.02)],D.rust,60,60,.03); [torus((.05,.45,1.4+z),.555,.03,D.iron) for z in (.1,.5,.88)]; rivets([(.05+sn(b)*.56,.45-cs(b)*.56,1.4+z) for b in np.linspace(-1.6,1.6,14) for z in (.3,.7)],.022,D.iron)
        # gantry: two legs and a sheave over his shoulder
        GT=V((-.3,.55,4.15)); [sweep([V((x,y,1.35)),V((x,y,1.35)).lerp(GT,.5)+V((0,0,.0)),GT],[.075,.07,.055],paintb,k=8,lump=.05,flat=(1.2,.8)) for x,y in ((-1.05,.55),(.35,.75),(-.5,-.05) if 0 else (-.6,.8))]
        [sweep([V((-1.05,.55,1.35)).lerp(GT,t),V((.35,.75,1.35)).lerp(GT,t+.12)],.035,D.iron,k=6) for t in (.3,.52,.72)]; sheave(GT+V((0,-.08,0)),(.25,-1,0),.27,D.rust,D.gold)
        sweep([GT,GT+V((0,0,.38))],[.03,.02],D.iron,k=7); flag=page(GT+V((.16,0,.36)),.32,.3,(0,-1,0),D.wax,3,.5,(.15,0,-1),.35)
        # ---- the great wheel
        WC=V((1.2,.5,2.82)); ax=U((-.42,-1,.1)); RW=1.12; u=V((0,0,1)).cross(ax).normalized()*-1; u=(V((1,0,0))-ax*ax.x).normalized(); v=ax.cross(u)*-1; v=v if v.z>0 else -v; PH=.2 if at else 0
        ring=lambda th,r,o=0:WC+(u*cs(th)+v*sn(th))*r+ax*o
        for o in (-.2,.2): torus(WC+ax*o,RW,.06,rim_,ax,k=8,n=80); torus(WC+ax*o,RW*.8,.026,D.iron,ax,k=6,n=70)
        for j in range(8):
            th=j*.7854+PH+.39
            for o in (-.2,.2): sweep([ring(th,.16,o*1.2),ring(th,RW*.55,o),ring(th,RW,o)],[.055,.042,.05],paintb if o>0 else rim_,k=8,flat=(1.2,.7),up=tuple(ax)); ell(ring(th,RW,o*1.28),.05,D.gold,seg=10)
            sweep([ring(th,RW,-.2),ring(th,RW,.2)],.04,D.iron,k=7); sweep([ring(th,RW*.8,.21),ring(th+.39,RW*.98,.21)],.022,D.iron,k=6)
        disc(WC,ax,.2,.34,D.iron); torus(WC+ax*.3,.2,.035,D.gold,ax); ell(WC+ax*.36,.12,D.gold,seg=18)
        for j in range(16): b=j*.3927; ell(ring(b,.29,.25),.045,D.iron,seg=8)
        torus(WC+ax*.25,.27,.035,D.iron,ax)
        chain([WC+ax*.25+v*.32-u*.05,V((.2,-.35,2.5)) if 0 else WC+ax*.3-u*.6-v*.55,V((.25,-.2,1.6))],.045,D.iron)
        for x,y in ((1.02,1.0),(1.25,-.02)): sweep([V((x-.35,y,1.36)),WC+V((0,(.36 if y>.5 else -.36),0))],[.08,.06],paintb,k=8,lump=.05)
        CT=[]
        for j in range(8):
            th=j*.7854+PH; t=-u*sn(th)+v*cs(th); o=u*cs(th)+v*sn(th); c=ring(th,RW+.27); Mb=Matrix((ax*-1,o*-1,t)).transposed().to_4x4() ; Mb.translation=c
            if Mb.determinant()<0: Mb=Matrix((ax,o*-1,t)).transposed().to_4x4(); Mb.translation=c
            bucket(Mb,.7,D.rust if j%2 else paintr,D.iron,D.steel,j,3,1.2,rv=D.gold,tl=.22); CT.append((j,Mb,c,t,o)); sweep([ring(th,RW,0),c-o*.1],.07,D.iron,k=8)
        up=V((0,0,1))
        for j,Mb,c,t,o in CT: # the town's things, still in the buckets that are coming up
            m=t.lerp(up,.35).normalized()
            if j==0: pram(frame(c+t*.46+V((.02,-.1,.06)),up,(.9,-.35,.12),.98),M('pramc','#5a6fa0','#1c2744','#4d5a38',.3,.5,0,5,.5,streak=.4,edge=.8,wet=.3),D.steel,D.lace,D.gold)
            if j==1: chair(frame(c+t*.42+o*.05,(t*.7+up*.5),(.8,-.6,0),1.0),D.wood,D.wax if 0 else None,3); bellM(frame(c+t*.2-ax*-.12-o*.12,t,(1,0,0),.6),D.bell,D.gold)
            if j==2: clock(frame(c+t*.44+ax*.08,up*.9+t*.5,(.92,-.38,0),1.05),D.wood,face_,ink,D.gold,(10,2)); 
            if j==3: bellM(frame(c+t*.12+up*.02,t+up*.7,(1,0,0),.9),D.bell,D.gold)
            if j==7: bellM(frame(c+t*.14,t,(1,0,0),.62),D.gold,D.iron); chair(frame(c+t*.34-ax*-.1,t+V((.35,0,.1)),(.7,.7,0),.8),D.wood2,None,9)
            if j in (3,4,5): pour(c+t*.16,.8 if j==4 else .6,.34,W,j,.12,n=4)
            if j==6: clock(frame(c+t*.22+ax*.1,up,(.95,-.3,.25),.7),D.wood2,face_,ink,D.gold,(4,8),1,False)
            barnacles([o_ for o_ in bpy.data.objects if o_.name.startswith('bucket')][-1],14,.05,D.barn,None,j+3,3,-.1)
            for q in range(4): kelp(c+ax*.32+o*R_.uniform(-.2,.2)+u*R_.uniform(-.2,.2)-V((0,0,.05)),R_.uniform(.25,.6),D.kelp,.035,j*4+q)
            drips([c+ax*.25+u*R_.uniform(-.25,.25)-V((0,0,.25)) for q in range(3)],W,.4,.013,j,1)
    # ---- the driver: a man to the waist, then machine
    k=1.5; DP=bod@rotM((-.12,-.32,-.42 if not at else -.4),0,0,-6 if not at else 4,k)@pivot((0,0,1.3),4 if not at else -6,0 if not at else 4,0)
    with grp(DP):
        q=fuse([ell((0,.03,1.5),(.36,.28,.4)),ell((0,.05,1.95),(.4,.27,.24)),ell((0,.05,2.13),(.22,.18,.14))],None,.03,3); paint(q,oil)
        robe([(2.24,.18,.17,0,.03),(2.14,.38,.29,0,.03),(1.9,.44,.36,0,.0),(1.5,.45,.4,0,-.02),(1.16,.52,.47,0,-.02)],oil,9,.05,4,.12,.0,9,nu=360,nv=120)
        sweep([(0,-.36,2.1),(0,-.42,1.8),(0,-.45,1.5),(0,-.5,1.2)],.03,D.lea,flat=(.4,1.3),up=(0,-1,0)); 
        for z in (1.98,1.78,1.58,1.38): sweep([(-.08,-.43-.05*(2-z),z),(.08,-.43-.05*(2-z),z+.01)],[.024,.03],D.gold,k=9,flat=(.8,1)); torus((-.09,-.43-.05*(2-z),z),.035,.01,D.gold,(0,1,0))
        # machine ribs closing round his chest, bolted through the coat
        for s in (-1,1):
            for j,z in enumerate((1.34,1.6,1.86)):
                b=(.46,.5,.5)[j]; P=[(s*.25,.5,z+.05),(s*(b+.1),.2,z+.09),(s*(b+.08),-.2,z+.02),(s*(.32-.02*j),-.47,z-.05),(s*.15,-.53,z-.1)]; sweep(P,[.07,.075,.065,.055,.012],rim_,k=9,n=44,flat=(1.3,.75),up=(0,0,1),lump=.1,seed=j); [ell(V(cr(P,20)[i])+V((s*.02,-.05,.02)),.024,D.gold,seg=8) for i in (9,12,15)]
        # hoses from the boiler into his collar
        for s in (-1,1): 
            P=[(s*.12,.42,2.35),(s*.36,.2,2.44),(s*.3,-.12,2.24),(s*.16,-.22,2.12)]; sweep(P,.05,D.lea,k=12,n=50); C_=cr(P,14); [torus(tuple(C_[i]),.055,.013,D.gold,tuple(C_[min(13,i+1)]-C_[i-1])) for i in range(1,14,1)]
        hc=V((0,-.1,2.5)); HM=pivot(hc+V((0,0,-.18)),4 if not at else -8,3,-8 if not at else -6)@Matrix.Translation(hc)@Matrix.Scale(1.18,4)@Matrix.Translation(-hc)
        sweep([(0,.02,2.1),hc+V((0,.03,-.1))],[.12,.1],D.skin)
        with grp(HM):
            s=1.4; head(hc,D.skin,s,1.35,1.7,1.35,1.1,1.5 if at else .25,1.1,lid=.02 if at else .1,eye='#ffb84a',lit=12 if at else 8,mouthdark=glow('#ff9a3a',2.5) if at else None); [GL.append((hc+V((q*.06,-.18,.01)),.3 if at else .24,'#ffb04a',.85)) for q in (-1,1)]
            hair([(hc+V((q*.03,-.1+.02*abs(q)*.6,-.14-.07*at+.02*abs(q))),V((q*.12,-.8,0))) for q in range(-4,5)],D.kelp,40,.42,.02,5,(0,-.12,-1),.07,.03); [sweep([hc+V((q*.02,-.17,-.055)),hc+V((q*.08,-.17,-.09)),hc+V((q*.13,-.13,-.16))],[.018,.026,.005],D.fur,k=8,n=16,lump=.4,seed=q+3) for q in (-1,1)]
            # sou'wester with a miner's lamp
            with grp(pivot(hc+V((0,.05,.1)),-17,0,0)):
                def sw(A,B): a=A*6.2832; f=-np.cos(a); r=np.interp(B,[0,.25,.5,.62,.68,1],[.0,.11,.17,.19,.2,.34]); z=np.interp(B,[0,.25,.5,.62,.68,1],[.2,.18,.1,.0,-.01,-.02]); w=np.clip((B-.66)/.34,0,1); r=r*(1+.55*w*np.clip(f,0,1)); z=z-w*(.16*np.clip(f,0,1)-.05*np.clip(-f,0,1))+.012*np.sin(a*9)*w; return np.stack([hc.x+np.sin(a)*r*1.02,hc.y+.03-np.cos(a)*r,hc.z+.1+z*1.15],-1)
                sheet(sw,120,50,oil,True,None,.02,'sou'); a_=[tuple(sw(np.array([q]),np.array([1.]))[0]) for q in np.linspace(0,1,60)]; sweep(a_,.014,D.lea,n=120,k=6,cap=False); sweep([tuple(sw(np.array([q]),np.array([.6]))[0]*1.0) for q in np.linspace(0,1,40)],.022,D.lea,n=90,k=6,cap=False)
                c=hc+V((0,-.2,.2)); disc(c+V((0,.02,0)),(0,-1,0),.075,.05,D.gold); ell(c+V((0,-.035,0)),(.066,.035,.066),glow('#ffb95a',10),seg=18); torus(c+V((0,-.035,0)),.072,.012,D.gold,(0,1,0)); GL.append((c+V((0,-.08,0)),.42,'#ffb04a',.95)); pt(c+V((0,-.34,-.1)),16,'#ffb04a',.03)
        barnacles([o for o in bpy.data.objects if o.name.startswith('sou')][-1],34,.03,D.barn,lambda p,n:p[2]>hc.z+.1 and p[0]>hc.x-.02,2,4,-.1)
        with grp(HM): [kelp(hc+V((x,-.3+abs(x)*.5,.06)),R_.uniform(.2,.42),D.kelp,.022,int(x*60)+40) for x in (-.36,-.3,-.24,.27,.33,.38)]
        # his own right hand (our right) on the brake lever
        e,w=((.62,-.12,1.62),(.46,-.6,1.72)) if not at else ((.66,-.05,1.75),(.5,-.6,1.55)); arm((.38,.03,2.0),e,w,.115,oil,D.skin,7,5,.035,.0,.04,None,1.4,.86); g=grip(w,(-.1,-1,.1),(.15 if not at else .5,-.1,1),D.skin,1.55,D.nail,1.1,1.15,1); lv=U((.15 if not at else .5,-.1,1)); sweep([g-lv*.55,g,g+lv*.22],[.03,.028,.03],D.steel,k=10); ell(g+lv*.26,.055,D.wax,seg=14)
    X=lambda p:DP@V(p)
    # ---- the arm: his left shoulder becomes a boom
    S=X((-.4,.02,2.0))
    if not at: EL_,TP,BK,bz=V((-1.78,-.25,3.45)),V((-2.1,-1.0,2.2)),V((-1.96,-1.12,.84)),U((.25,-.45,.86))
    else: EL_,TP,BK,bz=V((-1.28,-.12,4.3)),V((-1.72,-.72,5.4)),V((-1.9,-1.08,4.72)),U((-.12,-.72,-.7))
    sleeve([S+V((.18,.0,-.02)),S.lerp(EL_,.12),S.lerp(EL_,.3),S.lerp(EL_,.42)],[.26,.25,.24,.27],oil,8,.05,.12,7,.45,nu=220,nv=80); sweep([S,S.lerp(EL_,.35)],[.19,.13],D.skin,lump=.15); [sweep([S.lerp(EL_,.12)+V((sn(b)*.18,-cs(b)*.18,0)),S.lerp(EL_,.32)+V((sn(b)*.2,-cs(b)*.2,.0)),S.lerp(EL_,.6)+V((sn(b)*.13,-cs(b)*.13,0))],[.012,.026,.02],D.wax if i%2 else D.lea,k=7) for i,b in enumerate(np.linspace(-1.2,1.6,6))]
    lattice(S.lerp(EL_,.16),EL_,.22,.2,boomr,rim_,(0,-1,.3),6,.062); sheave(EL_+V((0,-.06,0)),(.35,-1,.1),.33,D.rust,D.gold); lattice(EL_,TP,.19,.15,boomr,rim_,(0,-1,.3),4,.055); sheave(TP+V((0,-.05,0)),(.35,-1,.1),.27,D.iron,D.gold)
    # ram between boom and stick
    a_,b_=S.lerp(EL_,.45)+V((-.1,-.2,-.12)),EL_.lerp(TP,.5)+V((-.02,-.14,.0)); sweep([a_,a_.lerp(b_,.6)],.075,paintb,k=14); sweep([a_.lerp(b_,.55),b_],.04,D.steel,k=12)
    # the chain from the gantry: slack at rest, bar-tight in the swing
    g0=bod@(GT+V((-.12,-.12,.22))); E2=EL_+V((.0,-.16,.33)) if not at else TP+V((.1,-.05,.24)); mid=g0.lerp(E2,.5)+(V((0,-.05,-.5)) if not at else V((0,0,.01))); chain([g0,mid,E2],.08,D.iron); chain([EL_+V((-.12,-.14,.24)),EL_.lerp(TP,.5)+V((-.25 if not at else -.12,-.2,.12)),TP+V((-.1,-.12,.2))],.06,D.iron)
    dv=(BK-TP); bx=U((1,-.15,.2)) if not at else U((-1,.12,.05)); Mb=frame(BK,bz,bx,1.32 if not at else 1.4); pre=set(bpy.data.objects); bucket(Mb,1.,paintr,D.iron,D.steel,20,5,1.12,1.0,rv=D.gold,tl=.3); B=lambda p:Mb@V(p)
    for s in (-1,1): sweep([B((s*.6,.05,.1)),B((s*.62,.3,.05)).lerp(TP,.45),TP],[.045,.05,.05],D.iron,k=8,flat=(1.3,.7)); ell(B((s*.6,.02,.12)),.1,D.gold,seg=14); chain([B((s*.45,-.3,.34)),B((s*.4,-.25,.4)).lerp(TP,.5),TP+V((s*.06,-.1,-.1))],.04,D.iron)
    barnacles([o for o in bpy.data.objects if o.name.startswith('bucket')][-1],40,.055,D.barn,None,3,2,.05)
    q=ell(B((0,.06,-.12)),(.5,.4,.34),None); disp(q,.12,.2); paint(q,mud)
    if not at: # what it has already taken
        chair(Mb@rotM((-.15,.05,.42),24,-20,25,.75),D.wood,None,4); clock(Mb@rotM((.2,-.12,.42),-14,14,-8,.62),D.wood2,face_,ink,D.gold,(7,3)); bellM(Mb@rotM((.02,.2,.3),-20,30,0,.55),D.bell,D.gold); drips([B((x,-.5,.25)) for x in np.linspace(-.5,.5,9)],W,.35,.016,5,1); [kelp(B((x,-.52,.3)),R_.uniform(.3,.65),D.kelp,.04,int(x*20)+50) for x in np.linspace(-.38,.38,6)]
    else:
        c=B((.0,.4,.3)); pour(c+V((.0,-.03,.06)),3.7,.9,W,31,.12,(.1,-.2),16); pour(c+V((-.12,.05,.05)),2.4,.5,W,37,.2,(-.05,-.1),9); pour(c+V((.2,-.1,.05)),1.5,.3,W,41,.2,(.1,-.2),7)
        chair(rotM(c+V((-.15,-.5,-.75)),40,-35,20,1.0),D.wood,None,4); clock(rotM(c+V((.42,-.55,-1.25)),-14,28,-8,.8),D.wood2,face_,ink,D.gold,(7,3)); bellM(rotM(c+V((-.3,-.45,-1.7)),150,30,0,.7),D.bell,D.gold); [kelp(B((x,-.5,.3)),R_.uniform(.4,.8),D.kelp,.045,int(x*20)+50) for x in np.linspace(-.5,.5,8)]
        drips([bod@V((R_.uniform(-1.1,1.1),-.9,.95)) for _ in range(14)],W,.5,.016,8,2)
    for o in bpy.data.objects:
        if o not in pre: o['arm']=1
    for a1_,b1_,n_ in ((S.lerp(EL_,.3),EL_,6),(EL_,TP,5)):
        for j in range(n_): kelp(a1_.lerp(b1_,(j+.5)/n_)+V((R_.uniform(-.1,.1),-.2,-.1)),R_.uniform(.25,.75),D.kelp,.035,j*7+n_)
    [ell(S.lerp(EL_,R_.uniform(.35,1))+V((R_.uniform(-.22,.22),-.22,R_.uniform(-.2,.2))),R_.uniform(.025,.055),D.barn,seg=8) for _ in range(14)]
    # lantern on a bracket, the warm heart of it
    lp=bod@V((1.12,-1.0,2.3)); sweep([bod@V((1.05,-.62,1.35)),bod@V((1.06,-.68,2.3)),bod@V((1.08,-.85,2.42)),lp+V((0,0,.04))],[.03,.028,.026,.02],D.iron,k=8); lantern(lp,.85,D.gold,'#ffae4a',9,22,.8,(.1 if at else 0,0,1))
    barnacles(hull,240,.055,D.barn,lambda p,n:p[1]<.2 and p[2]<1.32 and n[2]<.6,4,2,-.12)
    rb_=[o for o in bpy.data.objects if o.name.startswith('robe')][-1]; barnacles(rb_,60,.05,D.barn,lambda p,n:p[1]<-.2 and p[2]<2.3,6,2.2,.05); [kelp(X((R_.uniform(-.42,.42),-.36,R_.uniform(1.6,2.05))),R_.uniform(.35,.8),D.kelp,.035,i+90) for i in range(9)]; hs=[tuple(bod@V(hf(np.array([q%1]),np.array([.25]))[0])) for q in np.linspace(-.24,.24,15)]; [kelp(V(p)+V((0,-.05,0)),R_.uniform(.25,.7),D.kelp,.04,i+70) for i,p in enumerate(hs)]; drips([V(p)-V((0,-.02,.4)) for p in hs],W,.4,.014,6)
    # spoil heap it stands in: mud, stones, a drowned step or two
    for i in range(0): pass
    def ex(root):
        if at: # the swung bucket must not black out the man under it
            col=bpy.data.collections.new('nb'); [col.objects.link(o) for o in bpy.data.objects if o.type=='MESH' and (o.matrix_world.translation.length>=0) and not o.get('arm')]
            for o in bpy.data.objects:
                if o.type=='LIGHT' and o.data.type=='AREA' and o.location.x<0 and o.location.y<0: o.light_linking.blocker_collection=col
        for o in bpy.data.objects:
            if o.type=='LIGHT' and o.data.type=='AREA' and o.location.z<1.2: o.data.energy*=.55; o.location.x*=1.2
    shoot('b_dredge',pose,7.0,2.85,12,cx=.05,el=12,k=1.12,extra=ex)
if __name__=='__main__': build(sys.argv[1])
