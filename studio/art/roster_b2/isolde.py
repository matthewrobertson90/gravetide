"""Isolde Without Shore: the boat and the woman are one. The hull stands on its transom as her gown, the keel is her spine,
the bare ribs open behind her head and the stem curls over as a crown; oars for wings; Ansa's lantern, out."""
from b2 import *
def build(pose):
    start(); at=pose=='a'; R_=random.Random(41); C='#8fe6ff'
    red=M('red','#a8382a','#4c1713','#7a5f45',.62,.42,0,4,.5,streak=.3,streakc='#c9cdbd',edge=.7,edgec='#d8c3a0',wet=.35); red2=M('red2','#b83a28','#561813','#7a5f45',.36,.4,0,5,.5,streak=.25,streakc='#d8c3a0',edge=.8,edgec='#e0c8a0',wet=.4); wood=M('wood','#8a6c4c','#33241a','#4c5f48',.35,.55,0,3,.6,(1,1,.18),streak=.35,streakc='#b7bfae',edge=.7,wet=.25); pale=M('pale','#e4dcc4','#8f8a72','#7a5f45',.5,.5,0,5,.4,streak=.3,streakc='#7d8a6c',edge=.5,wet=.25); rib=M('rib','#a88b62','#3a2a1d','#40604f',.4,.5,0,4,.9,(9,.5,1),True,edge=.85,edgec='#f4e2bc',wet=.35)
    skin=M('skin','#dfe3d6','#9fb0ab','#8fa3a8',.12,.34,0,7,.2,wet=.7,sss=.12,grime=.7,edge=.4,edgec='#ffffff'); nail=M('nail','#6b7d80','#39494d',None,0,.25,0,9,.1,wet=1); lip=M('lip','#a85a58','#6f3438',None,0,.25,0,9,.1,wet=1,edge=.2); hairm=M('hair','#a5472a','#3a130d',None,0,.28,0,9,.4,wet=.9,edge=.8,edgec='#f0a070')
    gown=M('gown','#86a8ac','#2b4a54','#3f6a62',.35,.42,0,3.2,.35,streak=.4,streakc='#c4dcd8',edge=.75,edgec='#e8f6f2',wet=.7); shawl=M('shawl','#2f5663','#122a33','#4a6a58',.3,.6,0,7,.5,streak=.25,streakc='#a9c0bd',edge=.7,wet=.4); iron=M('iron','#4e565a','#1b2226','#8a4320',.5,.4,.75,7,.5,edge=.9,wet=.3); brass=M('brass','#c09448','#5f3f1a','#3f8a78',.55,.35,.8,8,.4,edge=.9,edgec='#ffe9b0'); gold=M('gold','#ffc860','#a86a1c',None,0,.2,1,9,.1); ropem=M('rope','#b39465','#4e3b25',None,0,.8,0,9,.5,edge=.7); netm=M('netm','#8d8a62','#3f4a38',None,0,.8,0,9,.3); cork=M('cork','#e07a4a','#7a2f1c',None,0,.6,0,9,.4,edge=.6); barn=M('barn','#dedac4','#7f8b80','#5b7268',.35,.7,0,16,.5); klp=M('klp','#58743a','#1f3820','#8a6a2a',.3,.2,0,5,.4,wet=1,edge=.7,edgec='#c0cf80'); fish=M('fish','#c9d6da','#4a6a7a',None,0,.15,.6,12,.3,wet=1); soot=M('soot','#1c2224','#07090a','#4c5558',.3,.12,0,7,.15,wet=1,edge=.3)
    UP=pivot((0,.2,1.7),27,-7,-6) if at else pivot((0,.1,1.8),2,-2.5,0); X=lambda p:UP@V(p)
    # ---- hull gown: a boat stood on its transom, open side to us
    Zs=[0,.45,.95,1.4,1.75,2.0]; RX=[1.0,1.0,.86,.64,.44,.34]; RY=[.86,.84,.7,.52,.36,.28]
    def H(a,z,k=1.): # a=0 behind her, +-pi in front
        z_=np.clip(z,0,2.0); rx=np.interp(z_,Zs,RX)*k; ry=np.interp(z_,Zs,RY)*k; bl=.5-.5*np.cos(np.clip(z_/2,0,1)*np.pi)
        s=np.sin(a); c=np.cos(a); return np.stack(np.broadcast_arrays(rx*np.sign(s)*np.abs(s)**.86,.1*bl+ry*c-(.0),z),-1)
    # smooth the profile
    zz=np.linspace(0,2,200); from scipy.ndimage import gaussian_filter1d as gf; RX_=gf(np.interp(zz,Zs,RX),16,mode='nearest'); RY_=gf(np.interp(zz,Zs,RY),16,mode='nearest'); Zs=zz; RX=RX_; RY=RY_
    amax=2.28 if not at else 2.12; n=8; hulls=[]
    for s in (-1,1):
        for k in range(n):
            a0,a1=k/n*amax,(k+1.18)/n*amax; r=random.Random(k*7+s); top=1.9-.05*(k%3)-r.random()*.1; low=.0; brk=[]
            if (s,k) in ((1,6),): brk=[(.62,1.12)]
            if (s,k) in ((-1,7),): low=.55
            if (s,k) in ((1,7),): top=1.2
            if (s,k) in ((-1,5),): brk=[(.98,1.3)]
            for lo,hi in ([(low,top)] if not brk else [(low,brk[0][0]),(brk[0][1],top)]):
                def fn(A,B,a0=a0,a1=a1,lo=lo,hi=hi,k=k,s=s):
                    z=hi+(lo-hi)*B; jag=.05*vn(np.stack([A*9,A*0,A*0+k*3+s+lo],-1),k); z=z+jag*np.where(B<.5,(hi<1.85)*1.,(lo>.02)*1.)*np.abs(B*2-1)**8; a=s*(a0+(a1-a0)*A); return H(a,z,1.03+.035*A+.012*np.sin(B*7+k))
                col=red if k>=2 else wood; o=sheet(fn,9,60,pale if k==4 and 0 else col,False,None,.032,'plank'); b=o.modifiers.new('b','BEVEL'); b.width=.008; b.segments=1; b.limit_method='ANGLE'; hulls.append(o)
            # copper nails down each lap
            for i in range(9): z=.12+i*.2; p=H(s*(a0+.06),z,1.075); (z<top and k>1) and ell(tuple(p),.014,brass,seg=8)
    # painted waterline band and gunwales
    for s in (-1,1):
        g=[tuple(H(s*(amax+.06),z,1.03)) for z in np.linspace(.0,1.85,12)]; sweep(g,[.05]*9+[.045,.04,.03],wood,n=60,k=10,flat=(1,1.5))
        rope([tuple(H(s*(amax+.05),z,1.12)+np.array([0,-.02+.03*math.sin(z*9),0])) for z in np.linspace(.1,1.7,10)],.02,ropem)
    # ribs: hoops from the keel round to the front, tips free like a ribcage
    for i,z in enumerate((.16,.46,.76,1.06,1.34,1.6)):
        for s in (-1,1):
            e=2.95-.03*i+(.0 if not at else .02-.09*i)+R_.uniform(-.06,.05); pts=[]
            for a in np.linspace(0,e,12): t=max(0,(a-1.9)/1.05); p=H(s*a,z+.02+.12*t*t,.97+.24*t*(1-.2*t)+(.3*t if at else 0)); pts.append(tuple(p))
            sweep(pts,[.05]*8+[.046,.04,.03,.012],rib,n=70,k=10,flat=(1.25,.8),lump=.12,seed=i)
    # transom foot and keel
    for a in np.linspace(-amax,amax,2): pass
    keel=[(0,.98,.0),(0,.95,.5),(0,.84,1.0),(0,.68,1.5),(0,.6,2.0)]+[tuple(X(p)) for p in ((0,.68,2.5),(0,.74,3.0),(0,.66,3.5),(0,.42,3.98),(0,.1,4.42),(.0,-.14,4.72),(0,-.24,4.8))]
    sweep(keel,[.1,.1,.1,.09,.085,.085,.085,.085,.085,.08,.065,.03],wood,n=110,k=12,flat=(.75,1.35),up=(1,0,0),lump=.1)
    stem=[tuple(X(p)) for p in ((0,.62,3.72),(0,.38,4.1),(0,.03,4.46),(0,-.14,4.7))]; sweep(stem,[.03,.045,.045,.03],iron,n=30,flat=(1,1))
    torus(X((0,-.2,4.62)),.055,.016,iron,(1,0,0))
    # ---- crown ribs, opening behind shoulders and head
    KP=lambda z:np.interp(z,[2.0,2.5,3.0,3.5,3.98,4.3],[.6,.68,.74,.66,.42,.02]); CR={}
    for i,(z,sp,h) in enumerate(((2.2,.74,.26),(2.5,.98,.33),(2.82,1.06,.38),(3.14,.96,.4),(3.46,.74,.38),(3.76,.48,.33))):
        for s in (-1,1):
            y=KP(z); w=sp*(1.13 if at else 1)*R_.uniform(.96,1.04); cutoff=(s,i) in ((1,3),(-1,1)); P=[(0,y,z),(s*w*.45,y+.02,z+h*.22),(s*w*.86,y-.12,z+h*.85),(s*w*1.05,y-.3,z+h*1.7),(s*w*1.06,y-.44,z+h*2.5)]
            if cutoff: P=P[:3]+[(s*w*.98,y-.2,z+h*1.2)]
            CR[s,i]=[X(p) for p in P]; hulls.append(sweep(CR[s,i],[.055,.046,.038,.026,.004] if not cutoff else [.052,.044,.038,.03],rib,n=46,k=10,flat=(1.35,.75),lump=.2,seed=i+9))
        torus(X((0,KP(z),z)),.1,.02,ropem,(0,0,1),s=(1,1.4))
    for j,(s,i,f,L) in enumerate(((-1,2,.62,.5),(-1,4,.55,.62),(1,3,.5,.55),(1,1,.75,.5),(-1,0,.7,.4),(1,5,.6,.45),(1,2,.45,.6))): # weed left by the tide on the ribs
        c=cr([tuple(q) for q in CR[s,i]],40)[int(f*39)]; [kelp(V(c)+V((.05*q-.05,-.03,.03)),L*(1-.25*q),klp,.026,j*3+q,.05) for q in range(3)]; torus(V(c),.052,.012,ropem,(1,0,.3))
    # planks still held by the crown ribs, on one side more than the other
    def pl(s,t,i0,i1,w,m,sd): 
        P=[]
        for i in range(i0,i1+1): c=cr([tuple(q) for q in CR[s,i]],40); P.append(V(c[int(t*39)])+UP.to_3x3()@V((s*.03,.05,0)))
        d0=(P[1]-P[0]).normalized(); P=[P[0]-d0*.22]+P+[P[-1]+(P[-1]-P[-2]).normalized()*.2]; o=sweep(P,[w*.3]+[w]*(len(P)-2)+[w*.25],m,n=40,k=8,flat=(.16,1),up=tuple(P[1]-X((0,-.5,3.2))),lump=.12,seed=sd); hulls.append(o)
    pl(1,.36,0,4,.085,red,1); pl(1,.55,0,2,.085,red,2); pl(-1,.34,1,5,.08,red,3); pl(-1,.52,2,4,.08,wood,4); pl(1,.18,2,5,.08,wood,5)
    # ---- the gown under the hull: wet sailcloth, spilling out at the front
    robe([(1.95,.27,.21,0,.04),(1.6,.36,.3,0,.03),(1.1,.5,.46,0,-.02),(.6,.64,.62,0,-.08),(.2,.74,.8,0,-.14),(.02,.8,.95,0,-.18)],gown,18,.055,5,.12 if not at else .3,.02,12,nu=520,nv=170,start=.7,gap=None if not at else (.4,1.5))
    def tr(A,B): x=(A-.5)*(.42+.42*B)+.1*np.sin(B*3); return np.stack([x,-.36-.62*B**1.1-.07*np.abs(np.sin(A*11+B*2))*ss(0,.5,B)-.04*np.sin(A*23),1.98-1.93*B**.85],-1)
    if not at: sheet(tr,120,90,gown,False,lambda A,B:B<1-.13*np.clip(fbm(np.stack([A*8,A*0,A*0],-1),3,5)+.6,0,1.3),.012)
    else:
        for s in (-1,1): # the gown blown apart: the hull is hollow and lit from below the waterline
            def tr2(A,B,s=s): x=s*(.1+.15*A+(.42+.4*A)*B**.9)+.05*np.sin(B*6+A*3); return np.stack([x,-.36-.55*B-.35*np.sin(B*2.6)*(1-A)-.06*np.abs(np.sin(A*8+B*2))*ss(0,.5,B),1.9-1.25*B**.9+.2*(1-A)*B**3],-1)
            sheet(tr2,60,90,gown,False,lambda A,B,s=s:B<1-.3*np.clip(fbm(np.stack([A*6,A*0,A*0+s],-1),3,5)+.6,0,1.3),.012)
    # what stands in the hull instead of water: threads of cold light, thick when she leans out
    core=fire_mat('#0a6ea8','#7fdcff',1.5 if at else 1.0,1.2,.0,2.0,1.0); rs2=random.Random(3)
    for i in range(70 if at else 26):
        a=rs2.uniform(-2.6,2.6); q=rs2.uniform(.15,.72); x,y=math.sin(a)*q,.12+math.cos(a)*q*.75; h=rs2.uniform(.6,1.8); w=rs2.uniform(-.09,.09); sweep([(x,y,-.02),(x*1.0+w,y,h*.3),(x*.86-w,y,h*.65),(x*.5+w*.5,y*.6,h)],[.008,rs2.uniform(.014,.036),rs2.uniform(.012,.028),.001],core,n=36,k=9,lump=.3,seed=i)
    # ---- body
    with grp(UP):
        q=fuse([ell((0,.03,2.02),(.2,.16,.2)),ell((0,.03,2.3),(.225,.165,.24)),ell((0,.05,2.52),(.27,.15,.12)),ell((-.095,-.09,2.36),(.095,.085,.09)),ell((.095,-.09,2.36),(.095,.085,.09)),sweep([(0,.05,2.55),(0,.03,2.76)],[.1,.078]),sweep([(-.24,.05,2.55),(0,.05,2.62),(.24,.05,2.55)],[.09,.09,.09])],None,.018,4); paint(q,skin)
        robe([(2.5,.235,.17,0,.02),(2.36,.255,.205,0,.0),(2.15,.205,.17,0,.02),(1.98,.225,.19,0,.03),(1.84,.29,.24,0,.03)],gown,14,.016,8,.0,0,14,nu=360,nv=70)
        for i in range(3): torus((0,.02,1.98+.035*i),.232-.004*i,.02,ropem,(0,.04*(i-1),1),s=(1,.84),n=40)
        # clinker bodice: three narrow strakes crossing the breast like a boat's planking
        for i in range(4): z=2.06+.075*i; sweep([(math.sin(a)*(.222+.012*i),-.0-math.cos(a)*(.185+.02*i),z+.05*abs(math.sin(a))) for a in np.linspace(-1.5,1.5,13)],.04,red if i%2==0 else wood,n=40,k=8,flat=(1,.3) if 0 else (.95,.35),up=(0,0,1))
        # shawl knotted at the breast, red thread mark
        robe([(2.68,.12,.11,0,.05),(2.6,.27,.18,0,.05),(2.46,.37,.235,0,.04),(2.28,.44,.29,0,.05),(2.12,.47,.33,0,.07)],shawl,13,.035,4,.3,.03,16,nu=400,nv=90,gap=(.35,.75))
        # keepsake: a small brass lamp key on a cord
        sweep([(-.1,-.09,2.66),(-.05,-.2,2.5),(0,-.225,2.4),(.05,-.2,2.5),(.1,-.09,2.66)],.007,ropem,k=6,n=30); torus((0,-.235,2.36),.026,.008,gold,(0,1,0)); sweep([(0,-.235,2.335),(0,-.24,2.25)],.009,gold,k=7); box((.018,-.24,2.262),(.03,.01,.03),gold,bev=.002,dmg=0,cuts=1)
    # ---- head, inclined, sorrowful
    hc=V((0,-.03,3.0)); HM=UP@pivot(V((0,.02,2.76)),(6 if not at else -30),(9 if not at else -5),(-10 if not at else 4))
    with grp(HM):
        head(hc,skin,1.6,.7,.45,1.0,.3,.0 if not at else .75,-.75,.0075,'#8fd8ee',(0 if not at else 6),(.72 if not at else .15),'#a9bfc2',(-.12,.0) if not at else (0,0),M('mth','#0c2a33','#061216',None,0,.3))
        s_=1.6; P=lambda x,y,z:hc+V((x,y,z))*s_
        oz=-.0 if not at else -.022
        sweep([P(-.032,-.113,-.081),P(-.012,-.1335,-.0755),P(0,-.1305,-.078),P(.012,-.1335,-.0755),P(.032,-.113,-.081)],[.001,.0062*s_,.0055*s_,.0062*s_,.001],lip,k=8); sweep([P(-.029,-.112,-.088+oz),P(0,-.1325,-.0935+oz),P(.029,-.112,-.088+oz)],[.001,.0078*s_,.001],lip,k=8)
        lash=M('lash','#2a1512','#120807',None,0,.4,0,9,.1)
        for k in (-1,1):
            l=.62 if not at else .15; sweep([P(k*.017,-.117,.006+.010*(1-l)),P(k*.043,-.1305,.0135-.012*l),P(k*.074,-.102,.009+.008*(1-l))],[.001,.0032*s_,.0015],lash,k=6); sweep([P(k*.014,-.126,.034),P(k*.042,-.134,.046+.004*(not at)),P(k*.078,-.104,.036-.004*(not at))],[.002,.0042*s_,.0015],hairm,k=6)
            if not at or 1: sweep([P(k*.048,-.124,-.012),P(k*.05,-.117,-.05),P(k*.046,-.106,-.09)],[.0015,.0025*s_,.004*s_],M('tear','#d8f4ff','#a8d8e8',None,0,.03,0,9,0,wet=1,edge=0,grime=0,emit='#8fdcff',es=.25 if not at else .9),k=7)
        cap=fuse([ell(P(0,.035,.062),(.124*s_,.137*s_,.112*s_)),ell(P(0,.08,-.05),(.112*s_,.09*s_,.12*s_))],None,.012,3); cut(cap,ell(P(0,-.125,-.03),(.092*s_,.12*s_,.142*s_))); disp(cap,.02,.05); paint(cap,hairm)
        # waves that frame the face
        for k in (-1,1):
            for j in range(9): f=j/8; sweep([P(k*.005,-.075+.13*f,.17-.01*f),P(k*(.075+.01*f),-.085+.13*f,.125),P(k*(.122+.012*f),-.05+.11*f,.03),P(k*(.118+.02*f),-.04+.1*f,-.07),P(k*(.13+.03*f),-.03+.09*f,-.17)],[.012,.026,.028,.026,.016],hairm,k=8,n=34,flat=(1,.6),lump=.15,seed=j)
        if at: [GL.append((P(k*.042,-.14,.004),.15,C,.9)) for k in (-1,1)]
        # small crown: thole pins and coral on a rope band
        torus(P(0,.02,.105),.128*s_,.014,ropem,(0,-.28,1),k=8,n=40)
        for j,a in enumerate(np.linspace(-1.15,1.15,7)): b=P(math.sin(a)*.128,.02-math.cos(a)*.128,.105-.035*math.cos(a)); d=V((math.sin(a)*.45,-math.cos(a)*.35,1)).normalized(); sweep([b-d*.03,b+d*.06,b+d*(.15+.08*(j%2==1)+.06*(j==3))],[.014,.013,.003],rib if j%2 else M('cor%d'%j,'#ff8066','#b8382a',None,0,.35,0,9,.3,wet=.6),k=7)
    # long drowned hair, floating to her left as if the water still held it
    rs=random.Random(6); roots=[]; cu=1 if not at else 1.5
    for i in range(120):
        side=rs.choice((-1,1,1)) ; a=rs.uniform(.55,3.0)*side; p=hc+V((math.sin(a)*.15,.05-math.cos(a)*.15,rs.uniform(-.12,.1))); p=HM@p; L=rs.uniform(.75,1.75)*(1.1 if side>0 else .85); dr=V((.55*cu+rs.uniform(-.2,.25),.25 if not at else .45,0)) if side>0 else V((-.24*cu+rs.uniform(-.2,.15),.12,0)); ph=rs.random()*6.28; Q=[p]
        for j in range(1,7): f=j/6; Q.append(p+V((math.sin(a)*.09,.05,0))*min(1,f*3)+dr*(f**1.5)*L*.72+V((0,0,-1))*L*(f-.32*f**2.6*cu)+V((math.sin(ph+f*7),math.cos(ph+f*6)*.6,.5*math.sin(ph*2+f*8)))*.075*f)
        r=rs.uniform(.011,.021); sweep(Q,[r*.8,r*1.1,r*1.1,r,r*.8,r*.5,.0015],hairm,k=7,n=44,flat=(1,.55))
    for i in range(4): p=HM@(hc+V((.16*(-1)**i,.02,-.1-.03*i))); kelp(p,.8+.15*i,klp,.03,i+3,.12,((.35 if i%2==0 else -.2),0,-1))
    # ---- arms
    S=lambda s:X((s*.27,.05,2.56))
    if not at: L_=((-.72,-.2,2.62),(-1.02,-.52,3.16)); Rg=((.8,-.2,2.2),(1.36,-.72,2.5))
    else: L_=((-1.0,-.55,2.62),(-1.45,-1.05,2.85)); Rg=((.7,-.9,2.42),(1.3,-1.6,2.62))
    for s,(e,w) in ((-1,L_),(1,Rg)):
        a=S(s); e,w=V(e),V(w); sweep([a,a.lerp(e,.5),e,e.lerp(w,.4),w],[.078,.062,.052,.055,.034],skin,k=16,n=40)
        sleeve([a+(a-e)*.1,a.lerp(e,.5),e,e.lerp(w,.3),e.lerp(w,.5)],[.1,.105,.12,.14,.17],gown,9,.03,.62 if s<0 else .4,11+s,.35,nu=220,nv=100,wind=(.1*s,.1,0))
        wrap(a.lerp(e,.55),e-a,.115,.013,ropem,3,seed=s+2)
    brass_=brass; brass=M('dead','#5c7068','#1a2524','#3f8a78',.5,.4,.6,7,.5,edge=.9,edgec='#dff0e4',wet=.4,streak=.3)
    # raised hand and the dead lantern
    e,w=[V(q) for q in L_]; lm=None
    if not at: hand(w,(.0,-.35,.75),(0,-.9,-.5),skin,1.2,.9,nail,.12,1,r=.78); hp=w+V((0,-.16,.1))
    else: hand(w,(-.2,-.6,.5),(.1,-.4,-.9),skin,1.2,.9,nail,.12,1,r=.78); hp=w+V((-.04,-.17,.04))
    ax=U((.06,.02,1) if not at else (.35,.3,1)); 
    with grp(frame(hp-ax*.02,ax,k=1.22)):
        torus((0,0,-.02),.1,.013,iron,(0,1,0),n=30); ell((0,0,-.45),(.15,.15,.19),soot,seg=24)
        sweep([(0,0,-.1),(0,0,-.15),(0,0,-.21),(0,0,-.24)],[.035,.075,.18,.21],brass,k=24,n=14); sweep([(0,0,-.67),(0,0,-.72),(0,0,-.78)],[.21,.21,.15],brass,k=24,n=10); torus((0,0,-.12),.05,.012,brass)
        for i in range(6): a=i*math.pi/3+.3; c,d=math.cos(a),math.sin(a); sweep([(c*.185,d*.185,-.23),(c*.212,d*.212,-.45),(c*.185,d*.185,-.68)],.014,brass,k=7)
        for z in (-.35,-.55): torus((0,0,z),.207,.011,brass)
        for i in range(5): sweep([(-.1+.05*i,-.142,-.3-.03*(i%2)),(-.06+.03*i,-.153,-.42),(-.02,-.153,-.47+.02*i)],.0035,M('crk%d'%i,'#e8f4f4','#b0c8cc',None,0,.2),k=5,n=10)
        barnacles(ell((0,0,-.79),(.13,.13,.05),brass),14,.03,barn,None,2); kelp((.12,-.1,-.7),.45,klp,.022,5,.05)
        ell((0,-.0,-.6),(.012,.012,.03),soot,seg=8)  # the last of the wick
    brass=brass_
    # reaching hand, palm open, a ring
    e,w=[V(q) for q in Rg]; d=U((w-e).normalized()+V((.0,-.25,.25))) if not at else U((.1,-.8,.35)); pn=V((-.25,-.3,1)) if not at else V((-.1,-.75,-.4)); tp=hand(w,d,pn,skin,1.35 if not at else 1.6,.16 if not at else .3,nail,.38,-1,r=.74); 
    pn=(pn-d*pn.dot(d)).normalized(); sd=d.cross(pn)*-1; b=w+d*.13*1.35+sd*(-.5*.031*1.35); torus(b+d*.05,.031,.007,gold,d)
    # ---- oars
    def oar(p,d,L,seed,face=(0,-1,0)):
        d=U(d); p=V(p); q=p+d*L; f=V(face); f=(f-d*f.dot(d)).normalized(); sweep([p-d*.55,p-d*.4,p-d*.36,p,p+d*L*.62],[.034,.038,.05,.05,.044],wood,k=12,n=50,lump=.08,seed=seed)
        a=p+d*L*.6; sweep([a,a+d*L*.1,a+d*L*.2,a+d*L*.32,a+d*L*.4],[.044,.075,.118,.124,.1],red2 if seed%3 else pale,k=16,n=40,flat=(.2,1),up=f,lump=.06,seed=seed); sweep([a+d*L*.335,a+d*L*.4,a+d*L*.408],[.128,.106,.08],pale if seed%3 else red2,k=16,n=12,flat=(.235,1),up=f); sweep([a-d*L*.02,a+d*L*.36],[.03,.014],wood,k=8,flat=(1.5,1),up=f)
        wrap(p+d*.02,d,.055,.014,ropem,5,seed=seed); torus(p+d*L*.3,.058,.018,iron,d)
        return p+d*L
    if not at: OA=[(-1,(-.3,.62,2.62),(-.52,.12,-1),2.7),(-1,(-.34,.7,2.42),(-.86,.1,-1),2.85),(1,(.3,.62,2.62),(.5,.1,-1),2.7),(1,(.34,.7,2.42),(.84,.12,-1),2.9),(-1,(-.28,.78,2.2),(-1.3,.12,-1),2.6),(1,(.28,.78,2.2),(1.32,.12,-1),2.65)]
    else: OA=[(-1,(-.3,.7,2.75),(-.62,-.05,1),2.0),(-1,(-.36,.72,2.55),(-1.15,-.1,.8),2.1),(-1,(-.36,.72,2.3),(-1.3,-.12,.3),1.95),(1,(.3,.7,2.75),(.62,-.05,1),1.95),(1,(.36,.72,2.55),(1.15,-.1,.8),2.1),(1,(.36,.72,2.3),(1.3,-.12,.3),1.95)]
    for i,(s,p,d,L) in enumerate(OA): q=oar(X(p),d,L,i+1); (i%2==0) and kelp(q-U(d)*.3,.55,klp,.028,i+20,.06)
    # net over one hip with floats and the catch
    def nf(A,B): a=1.35+1.15*A; z=1.62-1.05*B-.2*np.sin(A*3.14); return H(a,z,1.12+.05*np.sin(A*9)+.06*B)
    net(nf,15,15,netm,.009,False,lambda A,B:B<.98-.3*np.abs(A-.5)); 
    for i in range(6): p=H(1.35+1.15*i/5,1.62-.2*math.sin(i/5*3.14)+.02,1.16); ell(tuple(p),(.055,.055,.045),cork,seg=16)
    for i in range(5): p=V(H(1.5+.17*i,1.18-.13*(i%3),1.17)); d=V((.5*(-1)**i,-.2,-1)); sweep([p,p+U(d)*.07,p+U(d)*.17,p+U(d)*.24,p+U(d)*.3],[.01,.034,.036,.012,.03],fish,k=10,n=24,flat=(.45,1),up=(0,-1,0))
    # barnacles, weed, wet foot
    for i,o in enumerate(hulls): (i%2==0) and barnacles(o,16,.036,barn,lambda p,n:p[2]<.8 or p[2]>2.3,i,2.4,.0)
    for i in range(9): a=R_.uniform(-2.2,2.2); kelp(tuple(H(a,R_.uniform(.7,1.5),1.12)),R_.uniform(.4,.7),klp,.03,i+50)
    # the strand she cannot get up: wet shingle, shells, a little weed
    peb=M('peb','#4a5a5c','#141f24','#2f4a40',.4,.35,0,5,.6,edge=.5,edgec='#a8b8b0',wet=.8); shl=M('shl','#e8d8c0','#a88a78',None,0,.35,0,9,.3,wet=.6)
    for i in range(110): a=R_.uniform(-2.3,2.3); rr=.97+abs(R_.gauss(0,.12)); k=R_.uniform(.03,.1); o=ell((math.sin(a)*rr*1.04,-math.cos(a)*rr*.94,k*.2),(k*1.3,k,k*.5),peb if i%11 else shl,(R_.uniform(-.2,.2),R_.uniform(-.2,.2),R_.random()*3),16); disp(o,.05,.05)
    for i in range(7): a=R_.uniform(-1.7,1.7); p=V((math.sin(a)*1.02,-math.cos(a)*.93,.09)); kelp(p,R_.uniform(.25,.45),klp,.032,i+70,.05,(math.sin(a),-math.cos(a),-.12))
    # cold light in the hull
    g=2.4 if not at else 14; pt((0,-.75,.35),9*g,C,.25); pt((0,.35,1.25),6*g,C,.2); [pt((s*.62,-.1,.6),5*g,C,.2) for s in (-1,1)]; pt(X((0,.45,3.05)),2.5*g,C,.2)
    if at:
        MOT=glow('#5fd0ff',3); GL.append((V((0,-.5,.8)),1.5,C,.5)); 
        for i in range(26): a=R_.uniform(-.6,.6); p=V((a*1.6,-1.0-R_.random()*.3,R_.uniform(.1,2.0))); ell(p,R_.uniform(.006,.017),MOT,seg=8)
    else: GL.append((V((0,-.7,.7)),1.0,C,.24))
    finish('b_isolde',pose,5.4,2.38,16,cx=0,el=11,k=1.0)
if sys.argv[1]=='P': post('b_isolde')
else: build(sys.argv[1])
