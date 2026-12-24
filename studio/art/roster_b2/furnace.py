"""The Furnace Below: the town-hall boiler, walking. Its spectacles are the clerk's, its mouth is full of the clerk's
ledgers, and in the tongs it holds the one page that will not burn as far from itself as it can."""
from b2 import *
def burnM(name,cut=.5,scale=5,es=5):
    """ledger paper charring inwards, with a live ember line between black and white"""
    m=pageM(name,'#e8d6a6','#a58d5c'); nt=m.node_tree; N=nt.nodes; L=nt.links; p=N['Principled BSDF']; src=p.inputs['Base Color'].links[0].from_socket
    tc=N.new('ShaderNodeNewGeometry'); n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=scale; n.inputs['Detail'].default_value=5; L.new(tc.outputs['Position'],n.inputs[0])
    r=N.new('ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].position=cut-.01; e[0].color=(0,0,0,1); e[1].position=cut+.1; e[1].color=(1,1,1,1); L.new(n.outputs[0],r.inputs[0]); mx=N.new('ShaderNodeMix'); mx.data_type='RGBA'; L.new(r.outputs[0],mx.inputs[0]); mx.inputs[6].default_value=(.012,.009,.008,1); L.new(src,mx.inputs[7]); L.new(mx.outputs[2],p.inputs['Base Color'])
    g=N.new('ShaderNodeValToRGB'); e=g.color_ramp.elements; e[0].position=cut-.022; e[0].color=(0,0,0,1); e[1].position=cut+.02; e[1].color=(0,0,0,1); q=e.new(cut); q.color=rgb('#ff6a14'); L.new(n.outputs[0],g.inputs[0]); L.new(g.outputs[0],p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value=es; return m
def build(pose):
    start(); at=pose=='a'; R_=random.Random(17); C='#ff8a34'
    iron=M('iron','#59636a','#171c20','#7a3a1c',.34,.42,.75,5,.6,edge=.95,edgec='#d6e4e6',wet=.3,streak=.2,streakc='#a8512a'); dark=M('dark','#343c42','#0c1013','#5a2c18',.25,.45,.7,6,.6,edge=.9,edgec='#9fb0b2',wet=.25); enam=M('enam','#2f7a62','#123a33','#6a3018',.3,.28,.1,3.2,.45,streak=.55,streakc='#0d1412',edge=.95,edgec='#c98a4a',wet=.8); brass=M('brass','#d09c4a','#5f3f1a','#3f8a78',.5,.32,.85,7,.4,edge=.95,edgec='#ffe9b0'); brick=M('brick','#9a4a30','#3a1810','#120c0a',.5,.8,0,6,.7,edge=.7); soot=M('soot','#22201e','#070605',None,0,.8,0,6,.6,edge=.3)
    cov=[M('cov0','#7a2f28','#2c100e','#1a0f0a',.4,.5,0,6,.4,edge=.9,edgec='#d8a070',wet=.3),M('cov1','#2c4a58','#0f1d25','#1a0f0a',.4,.5,0,6,.4,edge=.9,edgec='#c0a880',wet=.3),M('cov2','#6b5330','#271b0e','#1a0f0a',.4,.5,0,6,.4,edge=.9,edgec='#e0c090',wet=.3)]; pg=M('pg','#e3cd98','#8a7142','#2a1a10',.4,.8,0,9,.4,(1,1,8)); white=pageM('white','#f2f6f2','#c4ccc2'); burn=burnM('burn',.43,4,9); burn2=burnM('burn2',.5,5,9); barn=M('barn','#dedac4','#7f8b80','#5b7268',.35,.7,0,16,.5); klp=M('klp','#58743a','#1f3820','#8a6a2a',.3,.2,0,5,.4,wet=1,edge=.7,edgec='#c0cf80'); ropem=M('rope','#b39465','#4e3b25',None,0,.8,0,9,.5,edge=.7); dialm=M('dial','#f0e6c8','#b8a578','#6a5030',.3,.4,0,5,.15,wet=1,edge=.3)
    hotb=glow('#ff5a12',2.8); coal=burnM('coal',.47,7,8); lite=glow('#ff7a22',5); hotg=glow('#ff9a30',3.2)
    B=pivot((0,0,1.4),15 if at else 3,-5 if at else -2,0); X=lambda p:B@V(p)
    PR=[(.82,.42),(.9,.78),(1.12,1.06),(1.5,1.23),(1.95,1.27),(2.35,1.16),(2.66,.96),(2.86,.8),(2.95,.76)]; SY=.93
    from scipy.interpolate import PchipInterpolator as PC
    rz=PC([p[0] for p in PR],[p[1] for p in PR]); surfy=lambda x,z,o=0:-math.sqrt(max(.01,(float(rz(z))+o)**2-x*x))*SY
    # mouth: a wide furnace arch
    MW,MZ0,MZ1=.72,1.3,1.62 # half width, sill, spring of the arch
    def mouth(x,z,k=1.): return (np.abs(x)<MW*k)&(z>MZ0-.05*(k-1))&(z<MZ1+.5*k*np.sqrt(np.clip(1-(x/(MW*k))**2,0,1)))
    with grp(B):
        def shellf(U,W): z=.82+(2.95-.82)*W; r=rz(z); a=U*2*np.pi; pil=np.abs(np.sin(a*5+.0)); r=r+.028*(pil>.93)+.012*fbm(np.stack([np.sin(a)*2,np.cos(a)*2,z*2],-1),3,4); return np.stack([np.sin(a)*r,-np.cos(a)*r*SY,z],-1)
        def kp(U,W): P=shellf(U,W); return ~(mouth(P[...,0],P[...,2])&(P[...,1]<0))
        body=sheet(shellf,460,230,enam,True,kp,.05,'body')
        for z,r in ((.93,.04),(1.14,.03),(2.42,.032),(2.72,.03)): torus((0,0,z),float(rz(z))+.02,r,iron if r<.035 else brass,(0,0,1),s=(1,SY),k=10,n=110); [ell((math.sin(a)*(float(rz(z))+.05),-math.cos(a)*(float(rz(z))+.05)*SY,z),.026,brass if z==1.14 else iron,seg=10) for a in np.linspace(-1.9,1.9,26)]
        # arch frame, sill and brick throat
        fr=[(x,z) for x,z in [(-MW,MZ0),(-MW,MZ1-.12)]+[(-MW*math.cos(t),MZ1+.5*math.sin(t)) for t in np.linspace(0,math.pi,15)]+[(MW,MZ1-.12),(MW,MZ0)]]; sweep([(x*1.07,surfy(x*1.07,z,.045),z+(.03 if z>MZ1 else 0)) for x,z in fr],.085,iron,n=110,k=12,flat=(1,1.1),lump=.05); sweep([(x*1.0,surfy(x*1.0,z,.12),z) for x,z in fr],.026,brass,n=110,k=8)
        for x,z in fr[1:-1:2]: ell((x*1.12,surfy(x*1.12,z,.13),z*1.0+(.05 if z>MZ1 else 0)),.032,brass,seg=10)
        for i in range(15): t=i/14*math.pi; x,z=-MW*.93*math.cos(t),MZ1+.44*math.sin(t); box((x,surfy(x,z)+.2,z),(.15,.34,.12),brick,(0,t-math.pi/2,0),.012,.012,i,3)
        for s in (-1,1): [box((s*MW*.95,surfy(MW,1.4)+.2,1.33+.12*j),(.13,.34,.105),brick,(0,0,0),.012,.012,j+30,3) for j in range(3)]
        sweep([(x,surfy(x,1.27,.13),1.24) for x in np.linspace(-.92,.92,9)],.085,iron,n=50,k=10,flat=(.6,1.3),lump=.05)
        ell((0,.35,1.62),(1.0,.55,.62),brick); ell((0,-.22,1.62),(.8,.1,.5),hotb); 
    # the fire and the clerk's book
    with grp(B):
        for i in range(16): x=R_.uniform(-.62,.62); ell((x,-.72+R_.uniform(-.2,.25)+abs(x)*.3,1.3+R_.random()*.09),(R_.uniform(.06,.11),)*3,coal,seg=12)
        BK=[((-.4,-.8,1.47),(80,8,24)),((.36,-.8,1.47),(82,-6,-16)),((-.3,-.74,1.62),(78,-8,-12)),((.02,-.84,1.6),(28,10,-8)),((.42,-.68,1.72),(30,-26,-10)),((-.42,-.62,1.82),(22,24,14))]
        for i,(p,r) in enumerate(BK): book(rotM(p,*r),cov[i%3],pg,brass,.46,.58,.15,i,i%2==0)
        for i in range(6): page((-.5+.2*i,-.98+R_.uniform(-.04,.06),R_.uniform(1.56,1.74)),.26,.3,(R_.uniform(-.4,.4),-1,R_.uniform(.2,.7)),burn if i%2 else burn2,i,.5,(R_.uniform(-.5,.5),R_.uniform(-.5,.1),-.8),.4)
        k=1.35 if at else 1
        for i,(x,h) in enumerate(((-.45,.5),(-.15,.62),(.2,.58),(.48,.46),(.03,.42))): flame((x,-.62-.04*(i%2),1.42),h*k,.17,'#ff5a10',7,i+2,(.0,-.25 if at else 0),'#ffd070',4,0,.0)
        pt((0,-.75,1.75),55 if at else 30,'#ff7a2a',.2); pt((0,.0,1.6),30,'#ff6a1a',.2); pt((0,-1.75,1.5),26 if at else 11,'#ff7a2a',.25)
    GL.append((X((0,-1.1,1.68)),1.55 if at else 1.15,'#ff7a2a',.62 if at else .42))
    # barred door
    hx=MW*1.16; hy=surfy(MW,1.6,.1); DM=rotM((hx,hy,0),0,0,(0 if not at else 142))
    with grp(B@DM@Matrix.Translation((-hx,-hy,0))):
        yb=lambda x:-1.2*SY-.06+.0*x+.16*(x/MW)**2; dz=lambda x:MZ1+.46*math.sqrt(max(0,1-(x/MW/1.02)**2))
        rim=[(-MW*.97,yb(MW)-.04,MZ0+.05)]+[(-MW*.97*math.cos(t),yb(MW*math.cos(t))-.04,MZ1-.02+.47*math.sin(t)) for t in np.linspace(0,math.pi,13)]+[(MW*.97,yb(MW)-.04,MZ0+.05)]; sweep(rim,.05,dark,n=90,k=10,flat=(1,1.1)); sweep([(x,yb(x)-.04,MZ0+.05) for x in np.linspace(-MW*.97,MW*.97,7)],.055,dark,n=30)
        for i in range(7): x=(i-3)*.2; z1=dz(x)-.02; sweep([(x,yb(x)-.05,MZ0+.04),(x+.01,yb(x)-.09,(MZ0+z1)/2),(x,yb(x)-.05,z1)],[.044,.036,.044],dark,k=8,n=24,lump=.15,seed=i); ell((x,yb(x)-.08,MZ0+.06),.035,brass,seg=10)
        sweep([(x,yb(x)-.09,1.66) for x in np.linspace(-MW*.97,MW*.97,7)],.036,dark,n=30,flat=(1.3,.7))
        torus((-MW*.8,yb(MW*.8)-.14,1.66),.075,.018,brass,(0,1,.2)); [ell((hx-.06,hy-.06,z),(.06,.06,.075),brass,seg=14) for z in (1.42,1.82)]; [sweep([(hx-.04,hy-.08,z),(MW*.7,yb(MW*.7)-.1,z)],.035,brass,flat=(1.5,.6),n=10) for z in (1.42,1.82)]
    with grp(B):
        # spectacles: two sight-glasses, the clerk's wire frames bolted round them
        for s in (-1,1):
            c=V((s*.33,surfy(.33,2.5,.05),2.5)); n_=U((s*.26,-1,.42)); q=fuse([ell(c,(.2,.2,.2))],None,.03,1); paint(q,iron); torus(c+n_*.17,.165,.042,brass,n_,k=12,n=40); ell(c+n_*.14,(.15,.15,.15),hotg if not at else glow('#ffb04a',5.5),seg=24)
            ell(c+n_*.262+V((-.02,-.0,-.045)),(.05,.035,.05),soot,seg=16); lid=ell(c+n_*.145,(.172,.172,.172),dark,seg=28); q_=rotM(c+n_*.145+V((0,0,-.13 if not at else -.09)),0,(16 if not at else -20)*s,0); cb=box((0,0,-.13),(.6,.6,.46),None,cuts=1,bev=0,dmg=0); cb.matrix_basis=q_@cb.matrix_basis; cut(lid,cb); paint(lid,dark); sweep([c+n_*.2+V((-.19,0,.1 if s<0 else .16)),c+n_*.29+V((0,0,.165)),c+n_*.2+V((.19,0,.16 if s<0 else .1))],[.03,.05,.03],iron,flat=(.6,1.2)); [sweep([c+n_*.24+V((x,-.02,-.12)),c+n_*.24+V((x*1.3,-.02,-.26-.1*(j%2))),c+n_*.2+V((x*1.35,.02,-.42-.1*(j%2)))],[.012,.012,.002],soot,k=6) for j,x in enumerate((-.06,.03,.09))]
            sweep([c+n_*.17+V((s*.17,0,0)),(s*.78,-.72,2.56),(s*1.0,-.3,2.52)],.018,brass,k=8)
            GL.append((c+n_*.3,.42,'#ffb04a',.6 if at else .42)); pt(c+n_*.45,2.5,'#ffa040',.05)
        sweep([(-.17,surfy(.17,2.52,.2),2.53),(0,surfy(0,2.6,.26),2.6),(.17,surfy(.17,2.52,.2),2.53)],.022,brass,k=8)
        # the parish mark in brass: a drop over a level line
        y=lambda z:surfy(0,z,.05); sweep([(0,y(2.36),2.35),(-.05,y(2.26),2.255),(0,y(2.2),2.2),(.05,y(2.26),2.255),(0,y(2.36),2.35)],.013,brass,k=7,n=30); sweep([(-.13,y(2.17),2.165),(.13,y(2.17),2.165)],.013,brass,k=7)
        # gauges, valve wheels, side pipes
        for x,z,r in ((-.93,1.95,.13),(-.86,2.28,.09)): c=V((x,surfy(x,z,.06),z)); n_=U((x*1.1,surfy(x,z),.1)); torus(c+n_*.03,r,.026,brass,n_,k=10,n=30); ell(c,(r,r,r*.6),dialm); sweep([c+n_*r*.75,c+n_*r*.6+V((r*.5,0,r*.55))],.009,soot,k=6)
        c=V((.98,surfy(.98,1.95,.1),2.0)); n_=U((1,-.8,.1)); torus(c+n_*.1,.16,.024,cov[0],n_,k=9,n=32); u=n_.orthogonal().normalized(); w=n_.cross(u); [sweep([c+n_*.08,c+n_*.1+(u*math.cos(a)+w*math.sin(a))*.16],.018,cov[0],k=7) for a in np.arange(5)*1.257]; sweep([c-n_*.1,c+n_*.14],.035,brass)
    # ---- the town hall on its head: entablature, pediment, clock, cupola, flue
    TH=X((0,0,2.9)); TM=B@rotM((0,.02,2.93),0,0,0)
    with grp(TM):
        lathe(Matrix(),[(-.02,.8),(.05,.86),(.1,.86),(.13,.74)],iron,80,20,.03); box((0,0,.17),(1.32,.98,.12),enam,bev=.02,dmg=.012,seed=1); box((0,0,.25),(1.44,1.08,.07),brass,bev=.02,dmg=.01,seed=2); box((0,.05,.62),(1.0,.72,.72),dark,bev=.02,dmg=.012,seed=3)
        for i,x in enumerate((-.55,-.33,.33,.55)): lathe(rotM((x,-.42,.28)),[(0,.085),(.05,.085),(.07,.062),(.35,.058),(.62,.05),(.64,.075),(.69,.085)],iron if i!=3 else dark,30,40,.012,lambda Xx,z:.005*np.sin(Xx*6.28*9))
        for s in (-1,1): [box((s*(.52),.12+.28*j,.6),(.03,.13,.34),lite,bev=.005,dmg=0,cuts=2) for j in range(2)]
        box((0,-.02,1.0),(1.46,1.1,.09),enam,bev=.02,dmg=.012,seed=4)
        # pediment and roof
        for y0 in (-.55,): 
            for s in (-1,1): sweep([(s*.8,y0,1.05),(0,y0,1.47)],[.06,.06],brass,n=14,k=4,flat=(1,1.4),up=(0,1,0))
            mesh([(-.74,y0+.05,1.05),(.74,y0+.05,1.05),(0,y0+.05,1.44)],[(0,1,2)],enam,np.zeros((3,2)),False); ell((0,y0,1.2),(.1,.05,.1),brass); 
        for s in (-1,1): box((s*.39,.0,1.255),(.9,1.12,.05),dark,(0,s*.485,0),bev=.012,dmg=.018,seed=6+s)
        # clock, stopped at ten past three
        torus((0,-.4,.62),.255,.035,brass,(0,1,0),k=10,n=44); ell((0,-.34,.62),(.25,.09,.25),dialm); 
        for i in range(12): a=i*.5236; sweep([(math.sin(a)*.19,-.432,.62+math.cos(a)*.19),(math.sin(a)*.225,-.425,.62+math.cos(a)*.225)],.009,soot,k=5,n=4)
        sweep([(0,-.445,.62),(.11,-.44,.645)],.016,soot,k=6); sweep([(0,-.45,.62),(.1,-.44,.79)],.011,soot,k=6)
        # cupola flue, leaning
        with grp(rotM((.0,.12,1.3),0,6,0)): 
            lathe(Matrix(),[(0,.3),(.12,.3),(.14,.22),(.5,.21),(.52,.27),(.58,.27),(.6,.22),(.9,.2),(.92,.28),(1.0,.31),(1.03,.26),(.98,.18)],iron,48,80,.02); [sweep([(math.sin(a)*.27,-math.cos(a)*.27,1.0),(math.sin(a)*.27,-math.cos(a)*.27,1.2)],.018,dark,k=7) for a in np.arange(5)*1.257]; lathe(rotM((0,0,1.2)),[(0,.37),(.03,.36),(.16,.12),(.24,.02)],dark,40,20,.018); ell((0,0,1.02),(.2,.2,.08),coal)
            for i in range(4): torus((0,0,.2+.09*i),.222,.012,brass,(0,0,1))
            flame((0,0,1.0),.5 if not at else .8,.13,'#ff6a14',5,9,(.35,0),'#ffcc70',4,1.2,.5)
        # smaller flues
        for x,y,h,t in ((-.42,.35,.75,-8),(.45,.35,.55,10)):
            with grp(rotM((x,y,1.0),0,t,0)): lathe(Matrix(),[(0,.13),(h*.4,.12),(h*.43,.15),(h*.5,.12),(h,.115),(h+.02,.16),(h+.08,.16),(h+.05,.1)],iron if x<0 else brass,32,60,.016); ell((0,0,h+.02),(.1,.1,.05),coal)
    # ---- shoulders of bent pipe
    SH={}
    def flange(p,d,r,m=iron,b=True):
        d=U(d); sweep([V(p)-d*.035,V(p)+d*.035],[r*1.42,r*1.42],m,k=20,n=4); u=d.orthogonal().normalized(); w=d.cross(u)
        if b: [ell(V(p)+(u*math.cos(a)+w*math.sin(a))*r*1.2+d*.045,.022,brass,seg=8) for a in np.arange(7)*.8976]
    def pipe(P,r,m,fl=(0,1),seed=0,n=60):
        o=sweep(P,r,m,n=n,k=18,lump=.04,seed=seed); D=cr([tuple(p) for p in P],60)
        for t in fl: i=min(58,max(1,int(t*59))); flange(D[i],D[i+1]-D[i-1],r if not isinstance(r,list) else r[0],iron if m is not iron else dark)
        return o
    for s in (-1,1):
        up=.0 if not at else .12; e=V((s*1.62,-.12,2.42+up)); SH[s]=X(e)
        pipe([X((s*.55,.12,2.72)),X((s*.72,.1,3.08)),X((s*1.12,.0,3.2+up)),X((s*1.5,-.06,2.95+up)),X(e)],.17,enam,(.12,.42,.72,.97),s+3)
        pipe([X((s*.6,-.3,2.55)),X((s*.86,-.42,2.86)),X((s*1.18,-.4,2.9+up)),X((s*1.42,-.34,2.62+up)),X((s*1.52,-.2,2.36+up))],.1,brass,(.1,.5,.92),s+5)
        pipe([X((s*.62,.45,2.6)),X((s*.9,.48,3.25)),X((s*1.35,.34,3.42+up)),X((s*1.78,.14,3.0+up)),X((s*1.74,-.02,2.45+up))],.115,iron,(.15,.5,.85),s+7)
        ell(X(e),(.27,.25,.27),dark); [ell(X(e)+V((math.cos(a)*.2,-.17,math.sin(a)*.2)),.035,brass,seg=10) for a in np.arange(6)*1.047]
    def fore(a,e,w,seed):
        a,e,w=V(a),V(e),V(w); pipe([a,a.lerp(e,.5),e],.135,iron,(.3,.75),seed,30); ell(e,(.2,.2,.2),brass); torus(e,.2,.03,iron,(1,0,0)); pipe([e,e.lerp(w,.5),w],[.16,.14,.12],enam,(.25,.9),seed+1,30)
        k=(w-a).normalized().orthogonal(); sweep([a+k*.2,a.lerp(e,.5)+k*.27,e+k*.22,e.lerp(w,.6)+k*.17],.03,brass,k=8)
    # screen-left arm: the tongs, held as far off as it can reach
    if not at: e,w,ax=V((-1.98,-.35,1.72)),V((-2.0,-1.0,2.05)),U((-.3,-.1,1))
    else: e,w,ax=V((-2.15,.05,2.0)),V((-2.35,-.25,2.65)),U((-.2,.12,1))
    fore(SH[-1],e,w,11); gc=grip(w,U(ax*.25+V((-.25,-1,.15))),ax,iron,2.15,dark,1.15,1.15,1)
    tp=gc+ax*1.5; side=U(ax.cross(V((0,-1,0))))
    for s in (-1,1): sweep([gc-ax*.5+side*s*.13,gc-ax*.1+side*s*.075,gc+ax*.45+side*s*.015,gc+ax*.62-side*s*.03,gc+ax*.9-side*s*.12,gc+ax*1.22-side*s*.08,tp-side*s*.012],[.032,.034,.036,.044,.034,.03,.026],dark,n=60,k=10,lump=.08)
    ell(gc+ax*.56+V((0,-.05,0)),(.055,.035,.055),brass,seg=14)
    pw,ph=.62,.8; pn=U((.16,-1,.1)); sh=page(tp+V((0,-.03,-.09)),pw,ph,pn,white,5,.14,(-.16 if not at else -.4,-.05,1),.04,(0,0,0)); GL.append((tp+V((-.08,-.1,.36)),.8,'#e8f4f0',.26)); pt(tp+V((-.1,-.75,.3)),4,'#eef8ff',.15)
    # screen-right arm: feeds the fire, or reaches for us
    if not at: e,w=V((2.05,-.3,1.72)),V((1.95,-1.05,1.42)); fore(SH[1],e,w,21); hand(w,(-.12,-.85,.1),(-.05,.12,1),iron,2.2,.3,dark,.34,-1,r=1.25); book(rotM((1.9,-1.42,1.74),64,-8,14),cov[1],pg,brass,.42,.54,.13,3); [flame((1.9+x,-1.4,1.8),h,.08,'#ff5a10',6,i+30,(.1,0),'#ffd070',3,0,0) for i,(x,h) in enumerate(((-.15,.42),(.05,.62),(.18,.36)))]; pt((1.85,-1.8,2.1),5,'#ff8a3a',.1)
    else: e,w=V((2.05,-.55,2.35)),V((1.85,-1.35,2.75)); fore(SH[1],e,w,21); hand(w,(.05,-.7,.6),(-.2,-.75,-.5),iron,2.6,.4,dark,.5,-1,r=1.2)
    # ---- iron legs, cast as claw-and-ball stove feet, in stride
    LG=[(-1,-.45,(-1.12,-.98,.92),(-1.02,-1.12,.44),(-.98,-1.22,.13)),(1,-.45,(1.18,-.78,1.0),(1.14,-.78,.5),(1.05,-.86,.13)),(-1,.5,(-1.22,.55,1.0),(-1.3,.7,.5),(-1.22,.72,.13)),(1,.5,(1.2,.6,.95),(1.25,.72,.45),(1.18,.72,.13))]
    if at: LG[0]=(-1,-.45,(-1.15,-1.15,1.2),(-1.1,-1.5,.78),(-1.08,-1.62,.42))
    for i,(s,y,k_,a_,f) in enumerate(LG):
        h=X((s*.62,y,1.12)); k_,a_,f=V(k_),V(a_),V(f); o=fuse([sweep([h,h.lerp(k_,.6)+V((0,0,.1)),k_,k_.lerp(a_,.5),a_,f],[.24,.24,.2,.14,.1,.13]),ell(k_,(.2,.2,.22))],None,.024,4); disp(o,.03,.12); paint(o,iron); sweep([h+V((s*.05,-.1,.05)),k_+V((s*.12,-.15,.1)),a_+V((s*.07,-.1,0))],[.05,.055,.02],brass,k=8,flat=(1,.6)); torus(k_.lerp(a_,.35),.17,.032,brass,a_-k_); torus(a_,.115,.028,brass,f-a_)
        ell(f+V((0,-.06,-.0)),(.14,.14,.13),brass)
        for b in (-1.05,-.35,.35,1.05): d=V((math.sin(b),-math.cos(b),0)); sweep([f+V((0,0,.1)),f+d*.16+V((0,-.03,.12)),f+d*.25+V((0,-.05,.01)),f+d*.24+V((0,-.05,-.1))],[.06,.055,.045,.008],iron,k=9,n=22)
    # ash door, hanging chain, spilt ash
    with grp(B): box((0,surfy(0,1.02,.02),1.02),(.7,.06,.16),dark,bev=.015,dmg=.01,seed=9); [box((x,surfy(0,1.02,.07),1.02),(.05,.03,.1),lite,bev=.004,dmg=0,cuts=1) for x in (-.24,-.12,0,.12,.24)]
    chain([X((-.95,-.8,1.2)),X((-.55,-1.18,.92)),X((0,-1.25,.82)),X((.55,-1.18,.94)),X((.95,-.8,1.22))],.055,dark); 
    for x,z,r,j in ((-.55,.66,(4,10,14),2),(.62,.68,(3,-9,-12),0)): bp=X((x,-1.2,z)); chain([bp+V((0,.02,.3)),bp+V((0,0,.16))],.032,dark); book(rotM(bp-V((0,0,.1)),*r),cov[j],pg,brass,.3,.4,.11,j)
    for i in range(30): a=R_.uniform(-1.5,1.5); r=R_.random()**.6*.95; ell((math.sin(a)*r,-.25-math.cos(a)*r*.8,.035),(R_.uniform(.05,.12),R_.uniform(.05,.12),R_.uniform(.03,.07)),coal if R_.random()<.45 else soot,seg=10)
    for i in range(9): page((R_.uniform(-.95,.95),-.55-R_.random()*.6,.13+.03*i%.1),.24,.3,(R_.uniform(-.3,.3),-.35,1),burn if i%3 else burn2,i+60,.35,(R_.uniform(-.6,.6),-1,-.2),.3)
    pt((0,-.6,.45),9,'#ff6a1a',.3)
    # pages and sparks in the air
    if at:
        rs=random.Random(8)
        for i,(x,y,z,k) in enumerate(((-1.75,-1.9,2.05,1.1),(-2.35,-1.7,1.55,.95),(-1.25,-2.1,2.6,.9),(-1.9,-1.8,.75,1.),(-.85,-2.3,.7,1.1),(-2.5,-1.5,2.5,.75),(1.35,-1.7,.75,1.),(.55,-2.2,1.0,.8),(1.95,-1.4,1.35,.85),(-1.5,-1.6,3.25,.7),(1.3,-1.2,3.75,.65),(-.95,-1.2,4.1,.55))): page((x,y,z),.34*k,.44*k,(rs.uniform(-.7,.7),-1,rs.uniform(-.3,.6)),(burn,burn2)[i%2],i+80,.75,(rs.uniform(-1,1),-.3,rs.uniform(-1,.8)),.3)
        # the blast: a fan of tongues thrown out of the arch to our left and curling up as they cool
        o=X((-.05,-1.05,1.55)); fm=[fire_mat('#ff3c04','#ffb648',2.7,1.5,-2,6,.8),fire_mat('#e82c04','#ff7a1c',2.4,1.6,-2,6,.75)]
        for i in range(17):
            a=rs.uniform(-1,1); L=rs.uniform(1.1,2.5)*(1-.35*abs(a)); d=V((-.78+.35*a*(a>0),-.55,-.05+.75*a)).normalized(); b=o+V((rs.uniform(-.4,.4),rs.uniform(-.05,.05),rs.uniform(-.16,.2))); up=V((0,0,1)); w=rs.uniform(-.12,.12); sweep([b,b+d*L*.3+V((0,0,w)),b+d*L*.62+up*(.05*L-w),b+d*L*.85+up*.2*L,b+d*L*.95+up*.42*L],[.14,.19*rs.uniform(.7,1.2),.13,.06,.002],fm[i%3==2],n=46,k=18,lump=.22,seed=i)
        sweep([o+V((.1,.1,0)),o+V((-.35,-.3,0)),o+V((-.95,-.7,.02)),o+V((-1.45,-1.0,.16))],[.2,.2,.1,.004],fire_mat('#ff8418','#ffe89a',3.6,1.6,-2,6,.9),n=40,k=20,lump=.15)
        GL.append((X((-.7,-1.7,1.6)),1.9,'#ff7a1a',.42)); pt((-.7,-2.6,1.7),24,'#ff7a2a',.3)
    spark=glow('#ff9a3a',6)
    for i in range(30 if not at else 80): t=R_.random(); p=V((R_.gauss(.15,.35+t*.5),R_.uniform(-.5,.2),4.5+t*.6)) if i%3==0 else V((R_.gauss(0,.9+.4*at),-1.4-R_.random()*.8,R_.uniform(1.2,3.2))); ell(p,R_.uniform(.008,.02),spark,seg=6)
    barnacles(body,60,.05,barn,lambda p,n:p[2]<1.35 or p[0]>.75,4,2.2,.05); [kelp(X((s*(1.0+.1*i),-.45+.2*i,1.2)),.5,klp,.035,i+int(s)*3,.06) for s in (-1,1) for i in range(3)]
    finish('b_furnace',pose,6.5,2.72,14,cx=-.12,el=11,k=.95)
if sys.argv[1]=='P': post('b_furnace',warm=.12)
else: build(sys.argv[1])
