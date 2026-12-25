"""Harbour people the player puts on the board, from behind (i, a) and from the front for their card (c).
python3 p2_crew.py gunner i a post [final]   |   python3 p2_crew.py gunner c card [final]"""
from p2_lib import *
HOT='#ffb04a'
import p2_lib
def _whole(seed=1,tatter=.35,strips=9,holes=.0,start=.55): return lambda U,W:W<1-tatter*np.clip(fbm(np.stack([np.cos(U*6.283)*2,np.sin(U*6.283)*2,U*0+seed],-1),2,seed)*.6+.5,0,1)
p2_lib._m.tears=_whole   # their clothes are worn, not rotten: no slits or holes
def mats():
    g=dict(
      lea=M('lea','#7a4e30','#28170e',None,0,.45,0,8,.5,wet=.3,edge=.8), brass=M('brass','#d3a04a','#5a3b18','#3f8a78',.25,.32,.75,9,.5,edge=.9,edgec='#ffe9b0'), iron=M('iron','#66727a','#20272b','#8a4a2a',.35,.38,.8,8,.5,edge=1), steel=M('steel','#a9b4b4','#3d484c','#8a4a2a',.15,.3,.85,7,.4,edge=1,edgec='#ffffff'), wood=M('wood','#a5763f','#3f2714',None,0,.55,0,5,.7,st=(3,3,.4),edge=.7,wet=.15), rp=M('rope','#c9a96c','#64502f',None,0,.85,0,20,.6), skin=M('skin','#e3ae84','#ad7450','#c97a5c',.2,.45,0,6,.25,sss=.15,edge=.3,wet=.12), dark=M('dk','#39434a','#12191d',None,0,.65,0,6,.5,streak=.2))
    return type('G',(),g)
def legs(UP,F,m,lea,trim,hz=1.02,hw=.15,r=.16,k=1.2,top=.6,kn=None):
    for s in (-1,1):
        x,y=F[s]; hp=UP@V((s*hw,0,hz)); kk=V(kn[s]) if kn else V((x*.95,y*.6-.08,.62)); q=fuse([sweep([hp,hp.lerp(kk,.5),kk],[r,r*.88,r*.72]),sweep([kk,V((x,y+.02,.34))],[r*.72,r*.55])],None,.024,3); disp(q,.05,.12); paint(q,m); tallboot(s,x,y,lea,trim,10,k,top)
def body(m,w=1.,z=0,d=1.):
    q=fuse([ell((0,.0,1.4+z),(.33*w,.23*d,.34)),ell((0,.03,1.7+z),(.38*w,.21*d,.18)),ell((0,0,1.08+z),(.29*w,.22*d,.2))],None,.028,3); disp(q,.04,.12); return paint(q,m)
def armz(s,sh,e,w,r,cl,G,d,pn=None,ax=None,c=None,size=1.35,curl=1.2,cuffm=None,spread=.2,hm=None):
    """sleeve plus either an open/curled hand (d,pn) or a fist round a shaft at c along ax"""
    if c is not None: w=shaft(c,d,ax,hm or G.skin,size,s*-1 if True else 1)
    arm(sh,e,w,r,cl,G.dark,5,4+s,.02,.06,.04,upto=.76); 
    if cuffm: cuff(e,w,.56,.86,r*.92,r*1.0,cuffm)
    if c is None: hand(w,d,pn,hm or G.skin,size,curl,None,spread,-s,r=1.1)
    return w
def lampy(p,s=.45,ax=(0,0,1),e=5,light=5,halo=.6,metal=None): lantern(p,s,metal,HOT,e,light,halo,ax)
def sparks(p,n,r,seed,m,up=.6):
    rs=random.Random(seed)
    for i in range(n): d=V((rs.gauss(0,1),rs.gauss(0,1),rs.gauss(0,1)+up)).normalized(); q=V(p)+d*r*rs.uniform(.35,1); sweep([q,q+d*r*rs.uniform(.08,.3)],[.008,.002],m,k=5,n=4)
def fur(o,n,L,r,m,dirn,seed=0,lift=.35,keep=None):
    """wet clumped coat as one mesh: tapered locks lying along dirn(p,n)"""
    me=o.data; nf=len(me.polygons); C=np.empty(nf*3); me.polygons.foreach_get('center',C); N=np.empty(nf*3); me.polygons.foreach_get('normal',N); A=np.empty(nf); me.polygons.foreach_get('area',A); C=C.reshape(-1,3); N=N.reshape(-1,3)
    if keep: A=A*np.array([bool(keep(c)) for c in C])
    rs=np.random.RandomState(seed); I=rs.choice(nf,n,p=A/A.sum()); c,nn=C[I],N[I]; D=np.array([dirn(p,q) for p,q in zip(c,nn)],float); D-=nn*(D*nn).sum(1)[:,None]*.9; D/=np.linalg.norm(D,axis=1)[:,None]+1e-9; D+=rs.normal(0,.16,D.shape); l=(L*rs.uniform(.6,1.3,n))[:,None]; T=np.array([0,.25,.55,.8,1.]); S=np.cross(D,nn); S/=np.linalg.norm(S,axis=1)[:,None]+1e-9; k=5; a=np.linspace(0,2*np.pi,k,endpoint=False); wv=rs.normal(0,.10,(n,1)); R=np.array([.7,1.,.85,.5,.05])*r; V_=[]
    for t,rr in zip(T,R):
        p=c+D*l*t+nn*(l*lift*np.sin(t*2.6)*.5-np.minimum(.01,l*.1)-.1*l*t*t)+S*wv*l*np.sin(t*5); V_.append(p[:,None]+rr*(np.cos(a)[None,:,None]*S[:,None]*1.35+np.sin(a)[None,:,None]*nn[:,None]*.6))
    X=np.stack(V_,1).reshape(-1,3); q,j=np.meshgrid(np.arange(4),np.arange(k),indexing='ij'); f=np.stack([q*k+j,q*k+(j+1)%k,(q+1)*k+(j+1)%k,(q+1)*k+j],-1).reshape(-1,4); F=(f[None]+(np.arange(n)*5*k)[:,None,None]).reshape(-1,4); return mesh(X,F,m,np.zeros((len(X),2)),name='fur')
def swester(hc,m,s=1.):
    """sou'wester: ribbed crown, brim short in front and long down the neck"""
    def ht(X_,Y):
        a=X_*2*np.pi; r=np.interp(Y,[0,.12,.3,.5,.56,.8,1],[.005,.09,.17,.2,.21,.3,.37])*s; z=np.interp(Y,[0,.12,.3,.5,.56,.8,1],[.27,.262,.21,.09,.07,.02,-.04])*s; q=ss(.52,1,Y); bk=ss(-.2,1,-np.cos(a)); r=r*(1+q*(.42*bk-.22*(1-bk)))+.006*np.cos(a*6)*(Y<.55); z=z-q*bk*.17*s+q*(1-bk)*.09*s+.02*q*fbm(np.stack([np.cos(a)*2,np.sin(a)*2,Y*2],-1),3,7); return np.stack([hc.x+np.sin(a)*r,hc.y+.02-np.cos(a)*r*1.08,hc.z+.06+z],-1)
    o=sheet(ht,150,70,m,True,None,.022); a=np.linspace(0,1,60); sweep(ht(a,np.full(60,1.)),.014,m,n=120,k=8); sweep(ht(a,np.full(60,.52)),.013,m,n=120,k=8); return o
def gunner(pose):
    """thickset woman in a yellow oilskin with a deck harpoon gun braced on her hip"""
    G=mats(); at=pose=='a'; oil=M('oil','#dcb440','#6e5a1e','#8a7a3a',.2,.42,0,4,.35,wet=.45,streak=.25,streakc='#e8cf90',edge=.5); red=M('red','#a8442e','#4a1a16',None,0,.75,0,7,.4); wool=M('wool','#3f5663','#18252d',None,0,.8,0,8,.5)
    UP=Matrix.Translation((.16,0,0))@pivot((0,0,1.0),-9,-5,-14) if at else Matrix.Translation((.08,0,0))@pivot((0,0,1.0),5,-3,-6); X=lambda p:UP@V(p); F={-1:(-.34,-.26),1:(.36,.26)} if at else {-1:(-.24,-.12),1:(.25,.1)}
    legs(UP,F,wool,G.lea,G.brass,k=1.28,r=.18)
    with grp(UP):
        body(wool,1.12,0,1.15); robe([(1.93,.19,.18,0,.0),(1.84,.38,.27,0,.03),(1.6,.44,.32,0,.03),(1.15,.43,.33,0,.03),(.86,.52,.41,0,.05),(.64,.57,.46,0,.07)],oil,7,.045,3,.03,0,9,nu=360,nv=140,gap=(.12,.35),thick=.026,wind=(.06,.1,.04) if at else (0,0,0))
        sweep([(math.sin(a)*.46,.03-math.cos(a)*.35,1.16) for a in np.linspace(0,6.28,40)],.05,G.lea,flat=(.3,1),up=(0,0,1),k=10); sweep([(.33,.0,1.9),(.2,.31,1.78),(-.1,.38,1.5),(-.4,.22,1.22)],.05,G.lea,flat=(.25,1),up=(0,1,0),n=50)
        a=np.linspace(0,25,200); rope([(.2+math.cos(q)*(.15+.004*q),.44+.02*math.sin(q*.5),1.0+math.sin(q)*(.17+.004*q)) for q in a],.02,G.rp,n=420); sweep([(.2,.38,1.2),(.2,.47,1.17),(.2,.5,1.1)],.022,G.lea,flat=(.4,1.5))
        torus((0,-.02,1.93),.15,.06,red,(0,-.12,1),k=12,n=30); sweep([(.0,.12,1.93),(.03,.2,1.84),(.05,.24,1.72)],[.05,.07,.02],red,flat=(.35,1),up=(0,1,0))
        hc=V((0,-.05,2.12)); 
        with grp(pivot((0,0,1.95),4,0,-14)): head(hc,G.skin,1.12,1.1,1.0,1.1,1.0,.5 if at else 0,.4,lid=.35,eye='#3a2a18'); hair([(hc+V((math.sin(a)*.12,.03+.1*math.cos(a),-.0)),V((math.sin(a),math.cos(a),0))) for a in np.linspace(-2,2,14)],M('hr','#7a3a1c','#2f140a',None,0,.5,0,9,.3),44,.2,.012,3,(0,.1,-1),.03,.02); swester(hc,oil,1.12); ell(hc+V((0,.0,.09)),(.125,.14,.1),M('hr2','#5a2a16','#2f140a',None,0,.6,0,9,.3))
    # the gun
    ax=U((-.36,-.86,.3)) if at else U((-.5,-.68,.48)); c=V((-.4,.02,1.26)) if at else V((-.44,-.08,1.16)); u=U(V((0,0,1))-ax*ax.z)
    with grp(frame(c,ax,tuple(u),1.02)):
        sweep([(-.04,0,-.62),(-.03,0,-.4),(0,0,-.15)],[.09,.06,.075],G.wood,k=14,flat=(1.25,.8),up=(1,0,0)); lathe(Matrix.Identity(4),[(-.2,.03),(-.18,.11),(-.08,.135),(.08,.13),(.12,.1),(.5,.085),(.82,.08),(.85,.12),(.93,.125),(.94,.07)],G.iron,50,80,.02); [torus((0,0,z),r,.018,G.brass,(0,0,1)) for z,r in ((-.05,.135),(.13,.115),(.45,.09),(.7,.086))]
        sweep([(.1,0,-.12),(.2,0,-.16),(.22,0,-.05)],[.022,.02,.014],G.brass,k=8); sweep([(-.1,0,.02),(-.2,0,.0),(-.27,0,-.05)],[.03,.028,.03],G.wood,k=10); sweep([(-.09,0,.5),(-.2,0,.5)],.028,G.wood,k=10)
        z0=.42 if not at else 1.2; sweep([(0,0,z0),(0,0,z0+.75)],.024,G.wood if 0 else G.steel,k=10,n=8); [sweep([(0,0,z0+.98),(s*.035,0,z0+.9),(s*.1,0,z0+.72)],[.006,.03,.006],G.steel,k=8,flat=(1,.5)) for s in (-1,1)]; sweep([(0,0,z0+.7),(0,0,z0+.9),(0,0,z0+1.06)],[.026,.03,.003],G.steel,k=8)
        if at:
            rope([(0,.02,.95),(-.1,.05,1.15),(.06,.05,1.2),(0,0,1.32)],.013,G.rp); fm=fire_mat('#ff7a20','#fff0c0',5,1.3,-9,9,.9)
            for i in range(9): q=i*2.4; r=0 if i==0 else .22; sweep([(0,0,.93),(math.cos(q)*r*.5,math.sin(q)*r*.5,1.1),(math.cos(q)*r,math.sin(q)*r,1.22+.22*(i==0)+.06*(i%3))],[.07,.075,.003],fm,k=10,n=12)
            GL.append((V((0,0,1.08)),.6,'#ff9a3c',.8)); pt((.1,0,1.1),9,'#ffa040',.1); sparks((0,0,1.2),16,.42,2,ember_('spk','#ff9a30',5),0)
    b=V(c); armz(-1,X((-.4,.02,1.76)),b+V((-.12,.34,.12)) if not at else b+V((-.2,.28,.16)),None,.15,oil,G,U((-.35,-.85,-.1)),ax=u*1,c=b-ax*.16+u*.17,cuffm=oil); armz(1,X((.4,.02,1.76)),X((.46,-.22,1.35)),None,.15,oil,G,U((-.8,-.5,-.1)),ax=u*1,c=b+ax*.56-u*.2,cuffm=oil)
    p=X((.62,.3,1.08)); sweep([X((.42,.2,1.16)),p],.014,G.iron); lampy(p,.42,metal=G.brass)
    return dict(h=.72)
def diver(pose):
    """old hand in a patched canvas dress, copper helmet with the lamp lit, hose looped to his hip"""
    G=mats(); at=pose=='a'; can=M('can','#cbc2a4','#5f6456','#8a7a58',.25,.7,0,4,.4,streak=.3,streakc='#dcc79a',edge=.5); cop=M('cop','#c87a42','#5a2c16','#4a8a7a',.22,.32,.6,4,.4,edge=1,edgec='#ffdca8',wet=.2); rub=M('rub','#5a3428','#22130f',None,0,.5,0,8,.4,wet=.2,edge=.6); lead=M('lead','#7d8a90','#2d363b',None,0,.5,.5,6,.5,edge=.9); patch=M('patch','#4f6f80','#22343f',None,0,.8,0,7,.5)
    UP=Matrix.Translation((.16,0,-.06))@pivot((0,0,1.0),20,-10,-22) if at else pivot((0,0,1.0),4,0,0); X=lambda p:UP@V(p); F={-1:(-.26,-.36),1:(.5,.24)} if at else {-1:(-.25,-.06),1:(.25,.06)}
    for s in (-1,1):
        x,y=F[s]; hp=X((s*.17,0,1.05)); kk=V((x*.95,y*.6-.06,.62)); q=fuse([sweep([hp,hp.lerp(kk,.5),kk],[.22,.21,.185]),sweep([kk,V((x,y+.02,.26))],[.185,.15])],None,.026,3); disp(q,.08,.16); disp(q,.03,.06); paint(q,can)
        for z in (.36,.47): sweep([(x+math.sin(a)*.17,y-math.cos(a)*.17,z+.01*math.sin(a)) for a in np.linspace(0,6.28,24)],.024,G.lea,flat=(1.1,.35),up=(0,0,1),k=8)
        with grp(rotM((x,y,0),0,0,12*s)):
            q=fuse([sweep([(0,.0,.3),(0,.0,.16)],[.15,.15]),ell((0,-.1,.11),(.14,.2,.1))],None,.018,3); paint(q,G.lea); box((0,-.06,.035),(.31,.5,.08),lead,bev=.02,dmg=.01,seed=s+4); ell((0,-.21,.1),(.148,.125,.105),G.brass); sweep([(-.16,.02,.14),(0,.17,.13),(.16,.02,.14)],.03,lead,flat=(.4,1.3),up=(0,1,0))
    with grp(UP):
        q=fuse([ell((0,.03,1.45),(.42,.32,.4)),ell((0,.03,1.1),(.38,.31,.25)),ell((-.28,.03,1.7),(.22,.21,.19)),ell((.28,.03,1.7),(.22,.21,.19))],None,.03,3); disp(q,.08,.2); disp(q,.03,.07); paint(q,can)
        def pc(A,B): x=-.12+(A-.5)*.26; z=1.32-(B-.5)*.24; return np.stack([x,np.full_like(x,.37)-.5*(x*x)-.05*(z-1.4)**2,z],-1)
        if pose=='c': box((0,-.4,1.42),(.32,.09,.25),lead,(-.05,0,.02),.025,.012,3); [ell((x,-.455,1.42+z),.018,G.brass,seg=8) for x in (-.12,.12) for z in (-.085,.085)]; torus((0,-.455,1.44),.05,.013,G.brass,(0,1,0)); [sweep([(s*.13,-.36,1.55),(s*.2,-.36,1.66),(s*.27,-.28,1.8)],.028,G.lea,flat=(.35,1.3),up=(0,-1,0),k=8) for s in (-1,1)]; [sweep([(s*.13,-.36,1.3),(s*.16,-.36,1.2),(s*.16,-.33,1.1)],.028,G.lea,flat=(.35,1.3),up=(0,-1,0),k=8) for s in (-1,1)]
        sheet(pc,20,20,patch,False,None,.02); [sweep([(x,.375,z),(x+.0,.385,z-.03)],.006,G.rp,k=5,n=4) for x in np.linspace(-.24,0,6) for z in (1.45,1.22)]
        for z in (1.08,): sweep([(math.sin(a)*.42,.03-math.cos(a)*.35,z) for a in np.linspace(0,6.28,30)],.055,G.lea,flat=(.3,1),up=(0,0,1),k=10)
        for i in range(5): a=1.9+i*.6; box((math.sin(a)*.43,.03-math.cos(a)*.37,1.07),(.13,.07,.16),lead,(0,0,a),.012,.008,i+5)
        for s in (-1,1): sweep([(s*.3,.0,1.86),(s*.2,.3,1.7),(-s*.02,.38,1.45),(-s*.18,.36,1.12)],.032,G.lea,flat=(.3,1.2),up=(0,1,0),k=8)
        def cf(A,B): a=A*2*np.pi; r=np.interp(B,[0,.2,.5,.8,1],[.25,.26,.37,.46,.48]); z=np.interp(B,[0,.2,.5,.8,1],[1.99,1.93,1.85,1.71,1.62]); f=np.abs(np.cos(a)); return np.stack([np.sin(a)*r,.02-np.cos(a)*r*.82,z-.07*f*ss(.4,1,B)],-1)
        sheet(cf,120,50,cop,True,None,.03); sweep([tuple(q) for q in cf(np.linspace(0,1,60),np.ones(60))],.024,G.brass,k=10,n=120)
        for i in range(12): c=V(cf(np.array([i/12+.02]),np.array([.86]))[0]); n=V((c.x,(c.y-.02)*1.2,.25)).normalized(); ell(c+n*.02,(.024,.024,.024),G.brass,seg=8)
        hc=V((0,-.03,2.22)); 
        with grp(pivot((0,0,1.97),-6 if at else 3,0,-4)):
            sweep([(0,0,1.93),(0,0,1.99),(0,0,2.04)],[.27,.295,.27],G.brass,k=40,n=14); h=ell(hc,(.33,.34,.33),None,seg=64); cut(h,ell(hc+V((0,-.31,0)),(.17,.2,.17)),ell(hc+V((0,0,-.02)),(.295,.3,.295))); disp(h,.02,.14); disp(h,.005,.03); paint(h,cop)
            for s in (-1,1): n=V((s*.92,-.38,.05)).normalized(); c=hc+n*.325; torus(c,.1,.024,G.brass,n,k=10,n=30); ell(c-n*.02,(.08,.08,.08),glow('#e8a040',1.0),seg=16); w_=n.orthogonal().normalized(); v=n.cross(w_); [sweep([c+w_*.09*math.cos(b)+v*.09*math.sin(b),c+n*.03,c-w_*.09*math.cos(b)-v*.09*math.sin(b)],.009,G.brass,k=6) for b in (.6,2.2)]
            c=hc+V((0,-.3,0)); torus(c,.175,.035,G.brass,(0,-1,0),k=12,n=44); [ell(c+V((math.cos(b)*.18,-.035,math.sin(b)*.18)),(.018,.015,.018),G.brass,seg=8) for b in np.linspace(0,6.28,11)[:-1]]
            bk=ember_('inside','#b05a14',.7); ell(hc+V((0,.13,0)),(.25,.14,.25),bk,seg=24); head(hc+V((0,-.06,-.02)),G.skin,1.1,1.1,1.1,1.1,1.2,.5 if at else 0,.8,lid=.45,eye='#3a2a18'); hair([(hc+V((math.sin(a)*.085,-.16-.03*math.cos(a),-.12)),V((math.sin(a),-1,0))) for a in np.linspace(-1.3,1.3,9)],M('bd','#d9cdb4','#8a7a5c',None,0,.5,0,9,.3),40,.15,.009,3,(0,-.2,-1),.03,.02); pt(hc+V((0,-.25,.16)),3.2 if pose=='c' else 1.4,HOT,.04)
            sweep([hc+V((0,math.sin(t)*.34,math.cos(t)*.335)) for t in np.linspace(-.7,2.2,20)],.016,G.brass,k=8,flat=(1,1.8)); torus(hc+V((0,.02,0)),.337,.014,G.brass,(0,0,1),k=8,n=50)
            # lamp on the crown, turned to spill back too; air elbow and hose
            sweep([hc+V((0,.02,.32)),hc+V((0,.02,.38))],[.06,.045],G.brass,k=14,n=6); ell(hc+V((0,.02,.46)),(.085,.085,.095),ember_('lampg','#ff9c30',3),seg=20); [torus(hc+V((0,.02,.46)),.09,.01,G.brass,ax) for ax in ((1,0,0),(0,1,0))]; ell(hc+V((0,.02,.56)),(.045,.045,.02),G.brass); pt(hc+V((0,.3,.55)),2.4,HOT,.05); GL.append((hc+V((0,.02,.46)),.42,HOT,.7))
            b=hc+V((.1,.3,.1)); sweep([b,b+V((.02,.1,.05)),b+V((.05,.14,.02))],[.06,.055,.065],G.brass,k=14,n=12)
    a=X((.15,.42,2.33)); e=X((.36,.38,1.12)); P=[a,a+V((.12,.12,-.0)),X((.52,.55,2.0)),X((.62,.5,1.5)),X((.52,.5,1.12)),e]; C=cr([tuple(p) for p in P],90); sweep(C,[.044*(1+.09*(i%2)) for i in range(90)],rub,n=360,k=14); torus(e,.06,.02,G.brass,(1,.3,0))
    if at: AR=((-1,V((-.78,-.3,1.72)),V((-.86,-.72,1.72)),V((-.55,-1,.15))),(1,X((.3,-.45,1.75)),V((-.5,-.78,2.05)),V((-.6,-1,.2))))
    else: AR=((-1,V((-.7,.1,1.36)),V((-.72,-.12,1.02)),V((.02,-.25,-1))),(1,V((.72,.1,1.36)),V((.74,-.12,1.02)),V((-.02,-.25,-1))))
    for s,e,w,d in AR:
        sh=X((s*.42,.03,1.72)); q=fuse([sweep([sh,e,e.lerp(w,.75)],[.185,.165,.14])],None,.022,2); disp(q,.07,.14); disp(q,.03,.06); paint(q,can); cuff(e,w,.55,1.0,.12,.145,G.lea,G.brass); hand(w,d,V((-s,-.1,0)) if not at else V((0,0,-1)),rub,1.75,1.15,None,.12,-s,r=1.2)
    return dict(h=.72)
def powder(pose):
    """the powder boy: cut-down blue smock, red neckerchief, flat cap and a keg nearly his own size"""
    G=mats(); at=pose in 'ac' and pose=='a'; blue=M('blue','#4f7f96','#1f3a49',None,0,.75,0,6,.4,streak=.25,streakc='#a9c0c4',edge=.5); trou=M('tr','#8a6a48','#3a2a1c',None,0,.8,0,7,.5); red=M('red','#c0452e','#5a1a16',None,0,.7,0,7,.4); cap=M('cap','#6a5440','#2a1f17',None,0,.85,0,9,.5); spk=ember_('spk','#ffa030',5)
    with grp(rotM((0,0,0),k=.86)):
        UP=Matrix.Translation((.1,0,-.02))@pivot((0,0,.85),12,-10,-24) if at else pivot((0,0,.85),12,0,4); X=lambda p:UP@V(p); F={-1:(-.24,-.34),1:(.36,.26)} if at else {-1:(-.17,-.08),1:(.19,.08)}
        legs(UP,F,trou,G.lea,G.brass,.86,.12,.135,1.12,.5,kn={s:(F[s][0]*.95,F[s][1]*.6-.08,.52) for s in (-1,1)})
        with grp(UP):
            with grp(Matrix.Translation((0,0,-.3))): body(blue,.8,-.0,.85)
            robe([(1.56,.13,.12,0,0),(1.48,.27,.18,0,.02),(1.2,.29,.23,0,.02),(.95,.3,.25,0,.02),(.72,.38,.32,0,.03)],blue,8,.04,6,.05,0,9,nu=300,nv=110,thick=.02,wind=(.06,.08,.03) if at else (0,0,0))
            rope([(math.sin(a)*.32,.02-math.cos(a)*.27,.97) for a in np.linspace(0,6.4,34)],.022,G.rp); torus((0,-.01,1.58),.12,.045,red,(0,-.15,1),k=10,n=26); sweep([(.0,-.13,1.56),(.03,-.24,1.47),(.05,-.25,1.34)],[.03,.055,.01],red,flat=(.35,1),up=(0,1,0))
            hc=V((0,-.06,1.82)); 
            with grp(pivot((0,0,1.65),-8,0,-12)):
                head(hc,G.skin,1.16,.8,.72,1.3,.45,.4 if pose!='i' else 0,0,lid=.2,eye='#3a5a68'); hair([(hc+V((math.sin(a)*.12,.03+.1*math.cos(a),.03)),V((math.sin(a),math.cos(a),0))) for a in np.linspace(-2.1,2.1,16)],M('hr','#b0793a','#54331a',None,0,.5,0,9,.3),60,.085,.013,3,(0,.15,-1),.04,.02)
                q=fuse([ell(hc+V((0,.05,.13)),(.215,.23,.085)),ell(hc+V((.03,.1,.16)),(.19,.17,.08)),ell(hc+V((0,-.02,.1)),(.165,.18,.06))],None,.013,3); disp(q,.03,.09); paint(q,cap); ell(hc+V((0,-.19,.085)),(.12,.1,.018),cap,rot=(.25,0,0)); ell(hc+V((0,.06,.225)),(.022,.022,.014),red)
            # the keg, stood upright in a rope harness, fuse alight
            with grp(rotM((0,.46,1.2),-6,-7 if not at else -2,0)):
                lathe(Matrix.Identity(4),[(-.34,.002),(-.335,.19),(-.32,.215),(-.17,.25),(0,.265),(.17,.25),(.32,.215),(.325,.19),(.29,.185),(.285,.002)],G.wood,72,80,.014,lambda A,B:-.009*(np.abs(((A*13)%1)-.5)>.45)); [torus((0,0,z),r,.017,G.iron,(0,0,1),k=8,n=40) for z,r in ((-.26,.235),(-.12,.262),(.12,.262),(.26,.235))]
                rm=red; sheet(lambda A,B:np.stack([(A-.5)*.26,np.sqrt(.272**2-((A-.5)*.26)**2),.075-B*.15],-1),16,8,rm,False,lambda A,B:np.abs(A-.5)*.26+np.abs(B-.5)*.15<.1,.008)
                for s in (-1,1): rope([(s*.17,-.2,.3),(s*.16,.2,.34),(s*.16,.27,.0),(s*.15,.2,-.34),(s*.15,-.18,-.32)],.02,G.rp)
                f=[(.08,.05,.28),(.14,.08,.38),(.21,.12,.42),(.27,.12,.5)]; rope(f,.013,G.rp); p=V(f[-1]); ell(p,(.03,.03,.03),spk); flame(p,.17,.04,'#ff7a20',4,3,(.1,.1),core='#ffe0a0',n=3,light=2.2,halo=1.2); sparks(p,14,.2,5,spk)
        sL,sR=X((.27,.02,1.44)),X((-.27,.02,1.44))
        def bomb(p,seed,trail=None):
            ell(p,(.085,.085,.085),G.iron,seg=20); sweep([p+V((0,0,.08)),p+V((.01,.0,.12)),p+V((.05,.02,.16))],[.022,.012,.009],G.rp); q=p+V((.05,.02,.17)); ell(q,(.022,.022,.022),spk); sparks(q,10,.13,seed,spk); GL.append((q,.26,HOT,.7)); pt(q+V((0,.15,.08)),1.2,HOT,.04)
            if trail: sweep([p+V(trail)*t for t in (.12,.5,1)],[.03,.018,.002],fire_mat('#ff7a20','#ffd9a0',1.4,1.2,-9,9,.45),k=8,n=14)
        if at: armz(-1,sR,V((-.36,-.32,1.58)),V((-.56,-.6,1.72)),.115,blue,G,V((-1,-.5,.35)),V((0,-.5,-1)),size=1.15,curl=.3,spread=.4); armz(1,sL,V((.56,.26,1.3)),V((.74,.2,1.14)),.115,blue,G,V((.8,-.1,-.4)),V((0,0,-1)),size=1.15,curl=.5); bomb(V((-1.12,-.85,2.12)),4,(.42,.2,-.3))
        else: armz(-1,sR,V((-.5,.06,1.16)),V((-.52,-.28,1.3)),.115,blue,G,V((-.1,-.7,.5)),V((0,0,1)),size=1.15,curl=.6); bomb(V((-.54,-.42,1.5)),4); armz(1,sL,V((.42,-.0,1.16)),V((.26,-.27,1.32)),.115,blue,G,V((-.35,-.2,.6)),V((-.2,1,0)),size=1.15,curl=1.1)
    return dict(h=.61)
def dog(pose):
    """a big wet ship's dog, rope collar, brass tag, a lamp no bigger than a fist at his throat"""
    fur=(lambda o,n,L,r,*a,**k:globals()['fur'](o,int(n*2.6),L*.85,r*.55,*a,**k)) if pose=='c' else globals()['fur']; G=mats(); at=pose=='a'; fu=M('fu','#c0905c','#5f3d24','#dcb27c',.3,.5,0,3,.3,wet=.2,edge=.5,edgec='#ffe0b0',grime=.35); pale=M('pale','#f0e2c8','#b89c78',None,0,.55,0,6,.3,wet=.15,edge=.4,grime=.35); nose=M('nose','#241a18','#0c0808',None,0,.25,0,9,.2,wet=.8); pink=M('pink','#c05a50','#7a2a28',None,0,.3,0,8,.2,wet=.8,sss=.1); tooth=M('tooth','#f4ead0','#c0a878',None,0,.3,0,8,.1)
    if not at: SP=[V((0,-.52,1.02)),V((0,-.25,.98)),V((0,.12,.93)),V((0,.48,.92))]; hd=V((0,-.84,1.27)); L=[[(-.17,-.42,.85),(-.19,-.36,.5),(-.19,-.42,.26),(-.19,-.45,.05)],[(.17,-.42,.85),(.19,-.4,.5),(.19,-.48,.26),(.19,-.53,.05)],[(-.16,.48,.82),(-.2,.36,.52),(-.2,.6,.3),(-.2,.54,.05)],[(.16,.48,.82),(.2,.44,.5),(.2,.72,.3),(.2,.68,.05)]]; tl=[V((0,.6,.95)),V((0,.85,1.05)),V((.0,1.02,1.25)),V((.02,1.0,1.46))]; jaw=.18; pit=0
    else: SP=[V((0,-.55,1.42)),V((0,-.3,1.3)),V((0,.08,1.08)),V((0,.42,.88))]; hd=V((0,-.9,1.68)); L=[[(-.17,-.5,1.25),(-.22,-.72,1.0),(-.22,-.98,1.08),(-.22,-1.14,1.0)],[(.17,-.5,1.25),(.22,-.8,1.05),(.22,-1.08,1.2),(.22,-1.24,1.14)],[(-.16,.4,.78),(-.2,.3,.48),(-.2,.58,.28),(-.2,.55,.05)],[(.16,.4,.78),(.2,.46,.46),(.2,.76,.28),(.2,.76,.05)]]; tl=[V((0,.52,.88)),V((0,.8,.86)),V((.0,1.05,.98)),V((.02,1.2,1.18))]; jaw=.62; pit=6
    q=[sweep(SP,[.27,.31,.26,.25],k=20),ell(SP[0]+V((0,.08,-.16)),(.25,.28,.3)),sweep([SP[0]+V((0,.0,.02)),(SP[0]+hd)*.5+V((0,.05,.0)),hd+V((0,.1,-.04))],[.25,.21,.16],k=18)]
    for i,l in enumerate(L):
        q.append(sweep(l,[.17,.1,.07,.065] if i<2 else [.2,.15,.075,.065])); p=V(l[-1]); q.append(ell(p+V((0,-.06,-.0)),(.085,.12,.05)))
    b=fuse(q,None,.022,4); paint(b,fu); down=lambda p,n:(n[0]*.2,.75,-.75)
    fur(b,2600,.17,.017,fu,lambda p,n:(n[0]*.3,.9,-.55 if p[2]>.55 else -.9),1,.5,lambda c:c[2]>.3); fur(b,500,.22,.018,pale,lambda p,n:(0,.2,-1),2,.4,lambda c:c[1]<-.55 and c[2]<(1.2 if not at else 1.5) and abs(c[0])<.17 and c[2]>.65); fur(b,500,.09,.013,fu,lambda p,n:(0,.4,-1),3,.3,lambda c:c[2]<.4)
    for l in L: p=V(l[-1]); [ell(p+V(((j-1.5)*.04,-.15,-.012)),(.022,.04,.028),pale,seg=10) for j in range(4)]
    t=sweep(tl,[.075,.07,.06,.03]); paint(t,fu); fur(t,420,.2,.017,fu,lambda p,n:(0,.75,-.35) if not at else (0,1,-.1),5,.6); tz=tl[-2].lerp(tl[-1],.1); fur(t,200,.2,.02,pale,lambda p,n:(0,.75,-.2),9,.7,lambda c:(V(c)-tl[-1]).length<(tz-tl[-1]).length)
    with grp(rotM(hd,-pit,0,0)):
        h=fuse([ell((0,.03,.03),(.175,.2,.17)),ell((0,-.1,.07),(.13,.1,.09)),sweep([(0,-.12,.0),(0,-.25,-.02),(0,-.36,-.02)],[.12,.095,.08],flat=(.85,1.1),up=(0,0,1)),*[ell((s*.1,-.06,-.03),(.08,.1,.09)) for s in (-1,1)]],None,.013,3); paint(h,fu); fur(h,700,.09,.011,fu,lambda p,n:(n[0]*.4,1,-.25),6,.35,lambda c:c[1]>-.13 or c[2]>.125); fur(h,1900,.055,.0075,fu,lambda p,n:(n[0]*.7,.8,-.1),16,.9,lambda c:c[1]<-.08 and c[1]>-.38 and min((V(c)-V((s_*.072,-.172,.078))).length for s_ in (-1,1))>.042); fur(h,260,.05,.009,pale,lambda p,n:(n[0]*.4,.7,-.6),7,.2,lambda c:c[1]<-.17 and c[2]<.06)
        ell((0,-.435,.025),(.045,.032,.034),nose); [sweep([(s*.02,-.42,-.0),(s*.055,-.36,-.055),(s*.085,-.22,-.05)],[.01,.018,.012],nose,k=8) for s in (-1,1)]
        with grp(rotM((0,-.08,-.07),math.degrees(jaw)*1,0,0)): j=fuse([sweep([(0,.02,-.02),(0,-.14,-.03),(0,-.26,-.02)],[.075,.065,.045],flat=(.6,1.1),up=(0,0,1))],None,.012,3); paint(j,pale); sweep([(0,-.02,.03),(0,-.16,.035),(0,-.27,.01),(0,-.31,-.06)] if pose!='i' or 1 else 0,[.04,.05,.045,.03],pink,flat=(.3,1),up=(0,0,1)); [sweep([(s*.045,-.24,.0),(s*.047,-.25,.05)],[.012,.002],tooth,k=6,n=5) for s in (-1,1)]
        [sweep([(s*.05,-.375,-.05),(s*.05,-.38,-.115)],[.015,.002],tooth,k=6,n=5) for s in (-1,1)]
        for s in (-1,1):
            ell((s*.072,-.172,.078),(.023,.02,.021),nose,seg=20); ell((s*.072-.007,-.1905,.087),(.0035,.0025,.0035),glow('#ffe8c8',1.2),seg=8); sweep([(s*.03,-.18,.092),(s*.07,-.188,.107),(s*.108,-.16,.085)],[.006,.01,.005],fu,k=8); sweep([(s*.045,-.185,.062),(s*.075,-.186,.053),(s*.1,-.165,.064)],[.006,.009,.005],fu,k=8)
            e=sweep([(s*.12,.04,.14),(s*.2,.03,.1),(s*.225,-.0,-.04),(s*.2,-.04,-.16)] if not at else [(s*.12,.04,.14),(s*.22,.1,.15),(s*.27,.2,.1),(s*.27,.29,.02)],[.05,.085,.09,.03],flat=(.3,1),up=(s,0,.3)); paint(e,fu); fur(e,200,.1,.011,fu,lambda p,n:(0,.2,-1) if not at else (0,1,-.2),8,.3)
    cn=SP[0].lerp(hd,.42)+V((0,.04,0)); ax=U(hd-SP[0]+V((0,.05,0))); R=.245; u=ax.cross(V((1,0,0))).normalized()
    for o in (-.045,.03): rope([cn+ax*o+V((1,0,0))*math.cos(a)*R+u*math.sin(a)*R for a in np.linspace(0,6.4,34)],.032,G.rp)
    lo=cn-u*R if (cn-u*R).z<(cn+u*R).z else cn+u*R; f=U(lo-cn); tg=cn+V((-R*1.0,0,0))+f*.12+V((-.045,0,-.06)); torus(tg+V((0,0,.06)),.03,.01,G.brass,(0,1,0)); sweep([tg+V((-.008,0,0)),tg+V((.008,0,0))],.065,G.brass,k=24,n=4); lampy(lo+f*.05+V((-.12,0,.0)),.4,metal=G.brass,light=6)
    return dict(h=.5 if 1 else 0,face=128,H=3.0,cz=1.0)
def echo(pose):
    """the Caller: tall, thin, a long fringed shawl, a braid to her waist and a horn shell lit from inside"""
    G=mats(); at=pose=='a'; sh=M('sh','#b4553a','#54201a','#c98a4a',.25,.75,0,5,.4,streak=.15,edge=.5); dr=M('dr','#46586a','#18222c',None,0,.75,0,6,.4,streak=.2); cream=M('cream','#e6d6ae','#9a8258',None,0,.8,0,9,.4); hm=M('hm','#5a4c44','#1f1815','#a09488',.3,.45,0,9,.4,st=(3,3,.6),wet=.1); shell=M('shell','#f0d4b0','#a86a4a','#d98a6a',.35,.3,0,5,.4,wet=.4,sss=.15,edge=.6)
    UP=pivot((0,0,1.1),-10,0,4) if at else pivot((0,0,1.1),3,-3,-8); X=lambda p:UP@V(p); wd=(.03,.16,.03) if at else (0,.02,0)
    for s in (-1,1): boot(s,s*.12,-.08+.06*s,G.lea,.3,0,None,10,1.15,1)
    robe([(1.4,.19,.15,0,0),(1.15,.22,.18,0,0),(.6,.33,.28,0,.02),(.07,.5,.44,0,.05)],dr,11,.055,2,.05,0,9,nu=420,nv=150,wind=wd)
    with grp(UP):
        body(dr,.72,.17,.8)
        bk=lambda A,B:B<.56+.44*np.clip(1-np.abs(A-.5)/.24,0,1)**.8
        o=robe([(2.12,.12,.12,0,.0),(2.03,.26,.18,0,.02),(1.85,.33,.24,0,.04),(1.5,.35,.28,0,.05),(1.1,.38,.32,0,.08),(.66,.42,.38,0,.12)],sh,6,.045,5,.02,0,8,nu=480,nv=180,gap=(.12,.5),thick=.022,wind=wd,keep2=bk)
        # cream bands and a knotted fringe follow the shawl's cut edge
        me=o.data; uv=np.empty(len(me.loops)*2); me.uv_layers[0].data.foreach_get('uv',uv); vi=np.empty(len(me.loops),int); me.loops.foreach_get('vertex_index',vi); uv=uv.reshape(-1,2)/np.array([3,2]); T_={}
        for (a,b),v in zip(uv,vi): T_[(round(a*480),round(b*179))]=v
        lim=lambda A:.56+.44*max(0,1-abs(A-.5)/.24)**.8
        for off,w in ((.035,.013),(.1,.02),(.135,.009)):
            P=[]
            for i in range(4,476,3):
                j=round((min(lim(i/480),.99)-off)*179)
                for dj in range(0,9):
                    if (i,j-dj) in T_: v=me.vertices[T_[(i,j-dj)]]; n=v.normal*(1 if v.normal.x*v.co.x+v.normal.y*(v.co.y-.05)>0 else -1); P.append(v.co+n*.012); break
            if len(P)>10: sweep(P,w,cream,n=len(P)*2,k=6,flat=(.5,1),up=(0,0,1))
        for i in range(6,476,6):
            j=round((min(lim(i/480),.99)-.012)*179)
            for dj in range(0,12):
                if (i,j-dj) in T_: p=me.vertices[T_[(i,j-dj)]].co.copy(); sweep([p,p+V((0,.01,-.06)),p+V((.008*math.sin(i),.02,-.15-.03*(i%4==0)))],[.012,.013,.005],cream,k=5,n=7); break
        hc=V((0,-.03,2.38)); sweep([(0,.02,2.05),(0,0,2.25)],[.075,.065],G.skin)
        with grp(pivot((0,0,2.2),-16 if at else 2,0,-8)):
            head(hc,G.skin,1.04,.85,1.05,1.15,.8,1. if at else 0,.5,lid=.75 if at else .4,eye='#3a4a48'); q=fuse([ell(hc+V((0,.045,.06)),(.13,.135,.125)),ell(hc+V((0,.17,.06)),(.085,.08,.085)),ell(hc+V((0,.03,-.0)),(.122,.1,.1))],None,.012,3); cut(q,ell(hc+V((0,-.17,-.055)),(.095,.115,.102))); disp(q,.025,.05); paint(q,hm); torus(hc+V((0,.13,.06)),.085,.016,cream,(0,1,0)); 
            for q_ in range(3): sweep([hc+V((math.sin(t*9+q_*2.09)*.03,.2+.03*math.cos(t*9+q_*2.09)+.05*t,.02-t*1.0)) for t in np.linspace(0,1,24)],[.034]*20+[.03,.025,.02,.01],hm,k=8,n=90)
            torus(hc+V((0,.25,-.93)),.03,.014,cream,(0,0,1)); [torus(hc+V((s*.118,.01,-.075)),.022,.006,G.brass,(1,0,0)) for s in (-1,1)]
    def conch(M_,k=1):
        with grp(M_@Matrix.Scale(k,4)):
            P=[];R=[]
            for t in np.linspace(0,1,60): a=t*6.28*3; r=.012+.085*t**1.3; P.append((math.cos(a)*r,math.sin(a)*r,.3*(1-t)**.9)); R.append(.012+.07*t**1.4)
            sweep(P,R,shell,n=150,k=14); e=V(P[-1]); sweep([e,e+V((-.02,.09,-.03)),e+V((-.06,.17,-.09))],[.082,.115,.165],shell,k=20,n=16); q=e+V((-.07,.185,-.1)); torus(q,.15,.02,cream,(-.35,.75,-.5)); ell(q,(.13,.08,.13),ember_('shl','#ff9a38',1.8),seg=20); [sweep([V(p)*1.0+V((0,0,.02)),V((p[0]*1.6,p[1]*1.6,p[2]+.03))],[.02,.003],shell,k=6,n=5) for p in P[34:58:4]]
            pt(q+V((-.1,.25,-.1)),2.2,HOT,.05); GL.append((q,.4,HOT,.7))
    sL,sR=X((.25,.02,1.94)),X((-.25,.02,1.94)); wl=M('sl','#46586a','#18222c',None,0,.75,0,6,.4)
    if at:
        armz(-1,sR,V((-.56,-.1,1.92)),V((-.82,-.22,2.2)),.095,wl,G,V((-.6,-.2,.8)),V((.4,-1,0)),size=1.15,curl=.2,spread=.5); armz(1,sL,V((.56,.0,1.9)),V((.84,-.08,2.16)),.095,wl,G,V((.6,-.2,.8)),V((-.4,-1,0)),size=1.15,curl=.2,spread=.5); conch(frame(X((-.34,.0,1.2)),(-.2,.1,1),(0,1,0)),.8); sweep([X((-.3,.1,1.42)),X((-.37,.04,1.25))],.012,G.rp)
    else:
        c=X((-.28,-.36,2.27)); armz(-1,sR,V((-.6,-.0,1.8)),c+V((-.1,.1,-.18)),.095,wl,G,V((.0,-.25,1)),V((.6,-.3,0)),size=1.15,curl=.7); armz(1,sL,X((.3,-.3,1.72)),X((-.05,-.42,2.05)),.095,wl,G,V((-.7,-.2,.6)),V((0,-.2,1)),size=1.15,curl=.6); conch(frame(c,(.75,.12,.1),(0,0,1)),.84)
        p=X((.3,.24,1.32)); 
    return dict(h=.75)
CARD=dict(gunner=(1.95,1.66,2,'#3a2410','#ff9a3c'),diver=(1.95,1.8,-16,'#0d3038','#ffb45a'),powder=(1.2,1.28,-22,'#3a1810','#ff8a30'),dog=(1.2,1.19,-9,'#0f2c33','#ffb45a'),echo=(1.42,2.08,-20,'#102a3a','#ffc078'))
def cardcam(name,h,cz,face):
    px=800 if FIN else 420; root=bpy.data.objects.new('root',None); bpy.context.collection.objects.link(root)
    for o in list(bpy.data.objects):
        if o is not root and o.parent is None: o.parent=root
    root.rotation_euler=(0,0,math.radians(face)); root.location=(0,0,0); lamp((-2.2,-2.6,cz+1.4),190,'#ffd9a0',1.2,(0,0,cz)); lamp((2.2,2.2,cz+1.2),700,'#a9cfdc',.9,(0,0,cz)); lamp((-2.2,2.0,cz+.4),330,'#a9cfdc',.8,(0,0,cz)); lamp((1.6,-2.6,cz-.4),22,'#ff9a60',1.4,(0,0,cz))
    pt((-.52*h,-.44*h,cz-(.12 if name in ('dog','diver') else .40)*h),dict(diver=20,powder=32,echo=60,dog=190).get(name,44)*(h/1.95)**2,'#ff9a48',.1)   # a lamp or a match just out of the picture
    c=cam(h,el=4,cz=cz,cx=dict(gunner=-.26,dog=-.1,echo=-.2,powder=-.1).get(name,0)); bpy.context.view_layer.update(); R=root.matrix_world; f=render('cr_'+name,px,samples=60 if FIN else 14); L=[]
    for p,r,col,st in GL: w=w2c(bpy.context.scene,c,R@V(p)); L.append((w.x,1-w.y,r/(h*1.06),*[int(col[i:i+2],16)/255 for i in (1,3,5)],st))
    np.savez(f[:-4]+'.npz',L=np.array(L).reshape(-1,7))
def card(name):
    """the figure over a lit harbour night: haze, light shafts, far lamps, spray and sparks, then the same grade as the skill pictures"""
    n=768; im=Image.open(f'{OUT_}/cr_{name}.png').convert('RGBA').resize((n,n),Image.LANCZOS); L=np.load(f'{OUT_}/cr_{name}.npz')['L']; h,cz,face,bgc,hot=CARD[name]; H=lambda c:np.array([int(c[i:i+2],16)/255 for i in (1,3,5)],np.float32); rs=np.random.RandomState(len(name)*7+3); Y,X=(np.mgrid[0:n,0:n]/n).astype(np.float32); A=np.asarray(im).astype(np.float32)/255; a=A[...,3:]
    fg=fbm(np.stack([X*3,Y*4.5,X*0+len(name)],-1),5,3).astype(np.float32); lx,ly=(L[0][0],L[0][1]) if len(L) else (.3,.3); lx=min(max(lx,.15),.85); ly=min(max(ly,.1),.8); cool=H('#1d6a78')
    d=np.hypot(X-.56,Y-.42); bg=H('#071417')[None,None]+cool*np.exp(-(d/.42)**2)[...,None]*.85*(1+.5*fg)[...,None]; th=np.arctan2(Y-ly,X-lx); ray=(vn(np.stack([np.cos(th)*7,np.sin(th)*7,th*0+2],-1),5).astype(np.float32)*.5+.5)**2; dl=np.hypot(X-lx,Y-ly); bg=bg+H(hot)*(np.exp(-(dl/.3)**2)*.55+ray*np.exp(-dl/.33)*.5)[...,None]*(1+.6*fg)[...,None]
    for i in range(9): # lamps along the far quay, and the level line that mirrors them
        x=rs.rand(); s=rs.uniform(.004,.009); q=np.exp(-(((X-x)**2+(Y-.63-rs.uniform(-.02,.0))**2)/s**2)); bg+=H('#ffb860')*(q*.9+np.exp(-((X-x)/(s*1.1))**2)*np.exp(-np.maximum(Y-.66,0)/.09)*(Y>.66)*.35*(.6+.4*np.sin(Y*190+i)))[...,None]
    bg*=(1-.35*ss(.66,.655,Y)*ss(.62,.655,Y))[...,None]; bg=np.clip(bg,0,1)
    col=A[...,:3]; g=col.mean(-1,keepdims=True); col=np.clip(g+(col-g)*1.0,0,1); out=bg*(1-a)+col*a; hz=np.zeros((n,n,3),np.float32)
    for x,y,r,R,G_,B,st in L: dd=np.hypot(X-x,Y-y)/r; hz=1-(1-hz)*(1-np.clip((np.exp(-(dd*1.7)**2)*.75+np.exp(-(dd*5)**2)*.3)[...,None]*np.array([R,G_,B],np.float32)*st*.75,0,1))
    out=1-(1-out)*(1-hz); im=Image.fromarray((np.clip(out,0,1)*255).astype(np.uint8)); from PIL import ImageDraw; sp=Image.new('RGB',(n,n)); D=ImageDraw.Draw(sp)
    for i in range(46): x=(lx+rs.normal(0,.3))*n; y=(ly+rs.normal(-.05,.28))*n; l=rs.uniform(1,9); c=tuple((H(hot)*255*rs.uniform(.5,1)).astype(int)); D.line([x,y,x+l*rs.uniform(-.6,.6),y-l],fill=c,width=int(rs.choice([1,2,2,3])))
    for i in range(60): x,y=rs.rand(2)*n; l=rs.uniform(8,22); D.line([x,y,x-l*.25,y+l],fill=(38,58,66),width=1)
    s=np.asarray(sp).astype(np.float32)/255; sb=np.asarray(sp.filter(ImageFilter.GaussianBlur(5))).astype(np.float32)/255; out=np.asarray(im).astype(np.float32)/255; out=1-(1-out)*(1-s)*(1-np.clip(sb*1.6,0,1)); br=np.clip(out-.72,0,1); b=np.asarray(Image.fromarray((br*255).astype(np.uint8)).resize((192,192)).filter(ImageFilter.GaussianBlur(7)).resize((n,n),Image.BICUBIC)).astype(np.float32)/255; out=1-(1-out)*(1-np.clip(b*1.5,0,1)); out*=(1-.5*np.clip(np.hypot(X-.5,Y-.47)-.38,0,1)/.35)[...,None]; out=np.clip(out,0,1); out=out+(out*out*(3-2*out)-out)*.35
    im=Image.fromarray((np.clip(out,0,1)*255).astype(np.uint8)).resize((384,384),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1,60,1)); im.save(f'/home/claude/gravetide/assets/skill/cr_{name}.webp',quality=88,method=6); im.save(f'{OUT_}/cr_{name}_p.png')
if __name__=='__main__':
    n=sys.argv[1]; R={}
    HGT=dict(gunner=.72,diver=.72,powder=.61,dog=.5,echo=.75)
    for p in 'iac':
        if p in sys.argv[2:]:
            start(); k=globals()[n](p)
            if p=='c': cardcam(n,*CARD[n][:3])
            else: finish2('c_'+n,p,k.get('H',3.6),k.get('cz',1.5),k.get('face',157),k=.92)
    if 'post' in sys.argv: post2('c_'+n,h=HGT[n])
    if 'card' in sys.argv: card(n)
