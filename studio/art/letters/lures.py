from base import *
def metals(L):
    L['tin']=M('tin','#97a4a2','#56625f',1,.42,'#e6eeec',1,grime='#8a4a26',gamt=.75,kind='hammer',bump=.5,scale=4)
    L['silver']=M('silver','#e6eef4','#8fa2b0',1,.2,'#ffffff',1,cav='#14222c',grime='#33505e',gamt=.12,bump=.08,scale=4)
    L['cork']=M('cork','#c79a62','#8a6038',0,.8,'#e6c694',.6,cav='#2a1808',bump=.8,scale=13)
    L['paper']=M('paper','#ecdcb4','#c3a76f',0,.7,'#fff6de',.6,cav='#4a3216',bump=.25,scale=5,sss=.1)
    L['wax']=M('wax','#d8402e','#7a1a14',0,.25,'#ffb09a',.6,bump=.2,scale=5,wet=1,sss=.2)
    return L
def begin(g):
    L=metals(start()); L['m']=L[('tin','silver','gold')[g-1]]; L['t']=L[('iron','silver','gold')[g-1]]; L['h']=L[('iron','steel','gold')[g-1]]; return L
def dress(L,g,cols,zt=.72,zb=-.62,spread=None,fz=-.35,fl=1.12):
    """what every lure shares: swivel and line above, hook and feathers below, richer by grade"""
    m=L['h']; torus((0,0,zt+.1),.1,.032,m,(pi/2,0,0),seg=32)
    if g==1:
        twist([(0,0,zt+.2),(.05,.0,zt+.28),(.2,.03,zt+.33),(.34,.05,zt+.25)],.035,L["rope"],4); [torus((0,0,zt-.02+i*.05),.07,.028,L['rope'],seg=24) for i in range(2)]; hook((0,0,zb),1.05,m,a=.25)
        feather((-.05,.12,fz),222,fl*.72,.16,fmat(*cols[0]),L['bone'],-.35,1); feather((.0,.14,fz),142,fl*.62,.14,fmat(*cols[1]),L['bone'],.3,2)
    else:
        ball((0,0,zt+.26),.07,m,seg=20); torus((0,0,zt+.4),.085,.026,m,(pi/2,.0,.5),seg=28)
        F=[fmat(*c) for c in cols]; n=3 if g==2 else 5
        for k in(-1,1):
            for i in range(n):
                a=(118+i*24) if g==2 else (74+i*25); feather((k*.1,.2+.03*i,fz+.0),k*a,fl*(1-.10*i)*(1 if g==2 else 1.08),.18,F[i%len(F)],L['t'] if g==3 else L['bone'],k*(-.45 if g==2 else -.6),i*3+(k>0))
        treble((0,-.05,zb),.95 if g==2 else 1.05,m); lathe([(.05,.1),(.1,.05),(.1,-.03),(.05,-.09)],m,24,(0,-.03,zb+.04))
        if g==3:
            for k in(-1,1): chain([(k*.12,-.12,zb+.1),(k*.32,-.2,zb-.12),(k*.52,-.16,zb+.06)],.1,m,.017); ball((k*.54,-.18,zb+.0),.062,L['pearl'],seg=20)
            torus((0,0,zt+.02),.12,.04,m,seg=32)
def gemq(kind,hi,mid,lo,r,p,rot=(0,0,0),g=1.7,seed=1,d=.6,rand=.5): return xf(gemcut(kind,gemmat(hi,mid,lo,g=g),r,r*d,.55,8,seed=seed,rand=rand),p,rot)
def flame(p,s,col,core=None):
    lathe([(0,-.02),(.1,.03),(.135,.12),(.11,.24),(.05,.38),(0,.5)],lum(col,2.4,core,.55),24,p,s=(s,s*.8,s)); light((p[0],p[1]-.25,p[2]+.2*s),3,col,.03)
# ------------------------------------------------------------ the twelve
def rip(g):
    L=begin(g); T=[(-.05,.62),(.1,.36),(.0,.2),(.2,.02),(.07,-.1),(.16,-.32),(.0,-.6),(-.06,-.3),(-.2,-.2),(-.08,.02),(-.22,.14),(-.07,.34)]; k=(.8,.95,1.05)[g-1]; T=[(x*k*1.15,z*k*.9) for x,z in T]
    pts=[(math.cos(a)*.56,math.sin(a)*.66) for a in np.linspace(0,2*pi,24,endpoint=False)]; plate(pts,L['m'],.07,.05,holes=[T]); plate([(x*1.5,z*1.03) for x,z in T],lum('#8a3cff',2.6,'#b98aff',.3),.01,.004,p=(0,.05,0)); light((0,-.4,0),4,'#a35cff',.04)
    for i in range(7): x,z=T[(i*5+1)%12]; s=1 if x>=0 else -1; tube([(x,-.03,z),(x+s*.06,-.13,z+.02),(x+s*.13,-.16,z+.07*(i%3-1))],[.035,.028,.004],L['m'],6)   # peeled edge
    if g>1: torus((0,0,0),.62,.045,L['t'],(pi/2,0,0),(1,1,1.14)); [tube([(math.cos(a)*.62,0,math.sin(a)*.71),(math.cos(a+.25)*.8,-.03,math.sin(a+.25)*.88),(math.cos(a+.6)*.86,-.05,math.sin(a+.6)*.95)],[.05,.04,.006],L['t']) for a in np.linspace(.35,2*pi+.35,6 if g==2 else 9,endpoint=False)]
    if g==3: [gemq('lozenge','#f0e0ff','#9a55ff','#250a5a',.1,(math.cos(a)*.62,-.07,math.sin(a)*.7),(0,-a+pi/2,0)) for a in np.linspace(0,2*pi,6,endpoint=False)]
    dress(L,g,[('#8a5cff','#2e1470'),('#6fe0ff','#0f5a80')],.72,-.7); return (.08,.06,.22)
def hold(g):
    L=begin(g); w,h=(.98,.5); body=L['wood'] if g>1 else L['tin']
    box((0,0,-.22),(w,.62,h),body,.05); lid=group(lambda:lathe([(.3,-w/2),(.32,-w/2),(.32,w/2),(.3,w/2)],body,48,rot=(0,pi/2,0),s=(1,1,1))); op=0 if g==1 else (-.25 if g==2 else -.62)
    caps=[lathe([(0,-.02),(.32,-.02),(.32,.02),(0,.02)],body,48,(k*(w/2-.02),0,0),(0,pi/2,0)) for k in(-1,1)]; bands=[torus((x,0,0),.325,.035,L['t'],(0,pi/2,0),(1.6,1,1)) for x in(-.4,0,.4)[::(1 if g>1 else 2)]]; xf(lid+caps+bands,(0,-.3,0),(0,0,0)); xf(lid+caps+bands,(0,.0,0)); xf(lid+caps+bands,(0,.6,0)); xf(lid+caps+bands,(0,-.3+.3*0,.03),(op*.9,0,0)) if g>1 else xf(lid+caps+bands,(0,-.3,.03))
    for x in(-.4,.4) if g==1 else(-.4,0,.4): box((x,0,-.22),(.09,.68,h+.05),L['t'],.02)
    for z in(-.45,.0): box((0,0,z),(w+.05,.67,.07),L['t'],.02)
    if g>1: box((0,-.02,.06),(w*.9,.5,.02),lum('#ffd46a',3,'#fff2c0'),0); light((0,-.6,.18),7,'#ffc84a',.05)
    if g==3: [ball((r_*.09-.36,-.24-.03*(r_%2),.08+.03*(r_%3)),.07,L['gold'] if r_%3 else L['pearl'],seg=14) for r_ in range(9)]
    lz=-.18 if g<3 else -.2; s=(1,1.05,1.25)[g-1]; box((0,-.4,lz),(.28*s,.12,.26*s),L['iron'] if g==1 else L['t'],.04); torus((0,-.4,lz+.13*s),.09*s,.032,L['steel'],(pi/2,0,0),(1,1,1.3)); ball((0,-.465,lz+.02),.035*s,L['void'],seg=12); box((0,-.465,lz-.04*s),(.03,.02,.09),L['void'],0)
    if g==3: gemq('round','#ffd0c0','#ff4a3a','#5a0810',.075,(0,-.48,lz+.09))
    if g==1: salt((.38,-.34,-.4),.13,8,L['salt'],.04,2); barnacles((-.36,-.36,-.32),.13,6,L['barn'],size=.05,seed=3)
    tube([(-.32,-.1,.33),(-.2,-.1,.6),(0,-.05,.7),(.2,-.1,.6),(.32,-.1,.33)],.035,L['t'],8) if g<2 else tube([(-.4,.1,.42),(-.25,.05,.7),(0,-.0,.76),(.25,.05,.7),(.4,.1,.42)],.035,L['t'],8)
    dress(L,g,[('#c98a4a','#5a2c12'),('#e8d8b0','#8a6a3a')],(.68,.44,.74)[g-1],-.55,fz=-.3); return (.22,.3,.06)
def rival(g):
    L=begin(g); hatm=M('hat','#5a3a30','#2a1814',0,.6,'#a87860',.8,kind='leather',bump=.4,scale=5,cav='#0a0504'); hm=(L['tin'],hatm,hatm)[g-1]
    ball((0,.02,-.05),.36,L['cork'] if g==1 else L['bone'] if g==2 else L['gold'],s=(.95,.9,1.15)); rs='#ff3a2a'
    for k in(-1,1): ball((k*.14,-.29,.0),.085,L['void'],s=(1.15,.6,.7),seg=20); ball((k*.14,-.33,.0),.045 if g>1 or k>0 else .001,lum(rs,3,'#ffd0a0'),s=(1.2,.6,.8),seg=14)
    light((0,-.6,.0),1.2,rs,.03)
    def warpb(o):
        for v in o.data.vertices: r=math.hypot(v.co.x,v.co.y); v.co.z+=.5*max(0,abs(v.co.x)-.32)**1.2-.12*max(0,-v.co.y-.2)
        return o
    warpb(lathe([(.3,.16),(.82,.12),(.86,.155),(.82,.19),(.3,.24)],hm,72)); xf(lathe([(.36,.18),(.35,.4),(.29,.6),(.18,.62),(0,.56)],hm,48)); torus((0,0,.27),.36,.05,L['rope'] if g==1 else L['t'],s=(1,1,1.1))
    sc=M('scarf','#c4322a','#5a1014',0,.8,'#ff9a80',.5,kind='cloth',bump=.6,scale=6); [torus((0,0,-.33-.08*i),.3+.035*i,.085,sc,(.08*(-1)**i,.1*(-1)**i,0)) for i in range(3)]; weed([(.2,-.33,-.45),(.45,-.42,-.5),(.66,-.35,-.42),(.9,-.4,-.56)],.13,sc,3,.03)
    if g>1:
        for k in(-1,1): 
            o=group(lambda:(blade([(0,-.06,.06,.03),(.5,-.075,.075,.035),(.85,-.05,.05,.025),(1.08,-.003,.003,.005)],L['steel'],10),tube([(-.2,0,0),(0,0,-.03),(.2,0,0)],[.03,.045,.03],L['t']),tube([(0,0,0),(0,0,-.3)],.05,L['dleather']),ball((0,0,-.34),.07,L['t'],seg=16))); xf(o,(k*-.42,.34,-.5),(0,k*.72,0),1.15)
    if g==3: feather((.3,-.1,.3),20,.95,.17,fmat('#ff5a48','#8a1420'),L['gold'],.9,3); gemq('round','#ffd0c0','#ff4a3a','#5a0810',.09,(0,-.42,.28))
    dress(L,g,[('#e04a3a','#5a0f14'),('#3a4448','#12181a')],.66,-.62,fz=-.45); return (.05,.08,.2)
def shrine(g):
    L=begin(g); mc='#5fe0b7'
    if g==1:
        o=lathe([(.42,-.5),(.44,-.5),(.44,.5),(.42,.5)],L['tin'],64); 
        cut(o,box((0,-.45,.02),(.62,.6,.72),None,0)); [torus((0,0,z),.44,.03,L['tin']) for z in(-.5,.5)]; lathe([(0,-.5),(.43,-.5),(.43,-.46),(0,-.46)],L['tin'],48); lathe([(0,.5),(.43,.5),(.43,.53),(0,.53)],L['tin'],48)
        for z in np.linspace(-.3,.34,6):
            for k in(-1,1): tube([(k*.31,-.31,z),(k*.42,-.4,z+.02),(k*.5,-.38,z+.05)],[.03,.02,.005],L['tin'],6)
    else:
        ar=[(math.cos(a)*.44,.12+math.sin(a)*.52) for a in np.linspace(0,pi,16)]; out=ar+[(-.44,-.5),(.44,-.5)]; ins=[(x*.72,(z+.5)*.8-.42) for x,z in out]; plate(out,L['t'],.14,.05,holes=[ins],p=(0,-.05,0)); plate([(x*.95,z*.95) for x,z in out],M('back','#123a3a','#081c20',0,.7,bump=.5),.03,.02,p=(0,.16,0))
        for k in(-1,1): lathe([(.08,-.5),(.1,-.44),(.06,-.38),(.055,.1),(.09,.16),(.09,.2),(0,.2)],L['t'],20,(k*.46,-.12,0)); ball((k*.46,-.12,.27),.075,L['pearl'] if g==3 else L['silver'],seg=18)
        box((0,-.08,-.54),(1.1,.5,.1),L['t'],.03); lathe([(.09,0),(.03,.12),(0,.22)],L['t'],20,(0,-.05,.62))
        if g==3:
            for k in(-1,1):   # triptych wings
                w=[(0,-.48),(.4,-.48),(.4,.1),(.26,.36),(0,.56)]; o=[plate(w,L['gold'],.04,.03),plate([(x*.68+.05,z*.74) for x,z in w],M('en','#1f7a72','#0c3a40',0,.2,None,0,wet=1,bump=.1),.045,.004,p=(0,-.012,0)),gemq('marquise','#d8fff0','#38d8a8','#04483a',.1,(.2,-.06,-.02))]; 
                if k<0: [q.data.transform(Matrix.Scale(-1,4,(1,0,0))) for q in o]; [q.data.flip_normals() for q in o]
                xf(o,(k*.5,-.1,0),(0,0,-k*.42))
            for a in np.linspace(.35,pi-.35,7): tube([(math.cos(a)*.42,.1,.16+math.sin(a)*.5),(math.cos(a)*.78,.1,.16+math.sin(a)*.82)],[.045,.004],L['gold'],8)
    wx=M('cw','#f4ead0','#cdb890',0,.4,bump=.15,sss=.4,wet=.4,camt=.4); H=(.34,.36,.4)[g-1]; lathe([(.13,-.48),(.125,-.48+H*.8),(.1,-.48+H),(.0,-.5+H)],wx,32); [tube([(math.cos(a)*.125,math.sin(a)*.125,-.5+H),(math.cos(a)*.14,math.sin(a)*.14,-.5+H-l)],[.03,.035],wx,8) for a,l in((-1.2,.2),(-2.1,.12),(-.3,.15),(-2.8,.22))]; flame((0,-.02,-.48+H),1.05,mc,'#9affd8'); light((0,-.5,0),3,mc,.05)
    if g>1: [(lathe([(.06,-.48),(.055,-.48+h),(0,-.48+h)],wx,20,(x,-.1,0)),flame((x,-.1,-.48+h),.5,mc,'#9affd8')) for x,h in((-.2,.18),(.21,.12))]
    dress(L,g,[('#5fe0b7','#10584a'),('#f0e6c8','#9a8450')],.72 if g>1 else .56,-.62,fz=-.4); return (.1,.05,.2)
def bell(g):
    L=begin(g); s=(.92,1,1.05)[g-1]
    if g==1:
        o=lathe([(.2,.42),(.3,.4),(.36,.1),(.44,-.35),(.47,-.38),(.41,-.36),(.3,.1),(.1,.36)][::-1],L['tin'],4,ang=20); q=o.modifiers.new('b','BEVEL'); q.width=.09; q.segments=4; act(o); bpy.ops.object.modifier_apply(modifier='b'); xf(o,rot=(0,0,pi/4+.35),s=(1.35,1.0,1.1)); sharp(o,50); [rivet((x,-.42,.2),.035,L['iron']) for x in(-.2,.16)]
        for z in(.3,.36): torus((0,0,z),.36,.035,L['rope'],s=(1,.75,1))
    else:
        lathe([(0,.5),(.16,.52),(.28,.46),(.33,.3),(.35,.05),(.42,-.2),(.56,-.4),(.58,-.46),(.52,-.47),(.4,-.24),(.3,.0),(.25,.3),(0,.36)],L['m'],96,s=(s,s,s),ang=50)
        for z,r in((.26,.345),(.2,.35),(-.2,.435),(-.28,.475),(-.44,.585)): torus((0,0,z*s),r*s,.022*(1.4 if g==3 else 1),L['t'])
        n=9 if g==2 else 7
        for i in range(n):
            a=2*pi*i/n-pi/2; q=(math.cos(a)*.375*s,math.sin(a)*.375*s,.0)
            if g==2: rivet(q,.05,L['silver'],(math.cos(a),math.sin(a),0))
            else: gemq('pear','#fff6c8','#ffb52a','#6a3000',.09,q,(0,0,a+pi/2))
        [torus((math.cos(a)*.1,math.sin(a)*.1,.58*s),.085,.03,L['t'],(pi/2,0,a+pi/2)) for a in((0,pi) if g==2 else(0,pi/2,pi,-pi/2))]
        if g==3: 
            for k in(-1,1): lathe([(0,.14),(.07,.13),(.085,.0),(.14,-.1),(.12,-.1),(0,.0)],L['gold'],32,(k*.68,-.05,.12)); tube([(k*.1,0,.56),(k*.45,0,.62),(k*.68,-.05,.42),(k*.68,-.05,.26)],[.04,.035,.03,.02],L['gold']); ball((k*.68,-.05,.0),.04,L['pearl'],seg=12)
    ball((0,0,-.5),.13,L['t'] if g>1 else L['iron'],seg=24); tube([(0,0,.1),(0,0,-.5)],.03,L['iron'])
    dress(L,g,[('#ffcf4a','#8a5210'),('#f2e6c4','#8a744a')],.62 if g>1 else .5,-.62,fz=-.3); return (-.12,.1,.2)
def fog(g):
    L=begin(g); fm=M('fogm','#eaf8ff','#9cc8e0',0,.9,None,0,camt=.25,cav='#5a90b0',bump=.2,scale=3,sss=.6,emit='#a8dcff',estr=.28); z0=0
    gl=glass('#dff6ff'); r=.5
    if g==1: lathe([(0,-.5),(.36,-.5),(.42,-.44),(.42,.18),(.36,.32),(.28,.36),(.28,.46)],gl,64,ang=80); lathe([(0,.56),(.3,.56),(.33,.52),(.33,.42),(.3,.4)],L['tin'],48); [torus((0,0,.34+.04*i),.31,.028,L['rope']) for i in range(2)]; r=.4; z0=-.1
    else: ball((0,0,0),.54,gl,seg=64)
    rn=random.Random(3); P=[]
    for i in range(16): a=rn.random()*2*pi; q=r*.62*rn.random()**.5; P.append(ball((math.cos(a)*q,math.sin(a)*q*.8,z0-.18*r+rn.uniform(-.45,.35)*r),r*rn.uniform(.2,.36),seg=20))
    for t0 in(0,2.1,4.2): P.append(tube([(math.cos(t0+t*4)*r*(.75-.45*t),math.sin(t0+t*4)*r*(.75-.45*t),z0-.3*r+t*r*1.15) for t in np.linspace(0,1,9)],[.05,.08,.1,.1,.09,.075,.055,.035,.01],None))
    fuse(P,fm,.03,4,.05,5,2); light((0,-.45,.1),2.5,'#a8e4ff',.1)
    if g==1:
        o=fuse([tube([(.18,-.1,.52),(.42,-.2,.62),(.58,-.2,.46),(.78,-.22,.5)],[.03,.09,.07,.005]),ball((.42,-.2,.62),.11,seg=20)],fm,.02,3,.03,6)
    else:
        nr=L['rope'] if g==2 else L['gold']; th=.026 if g==2 else .032; n=8
        for i in range(n):
            for d in(-1,1): tube([((.565)*math.cos(e)*math.cos(2*pi*i/n+d*(e+1.3)*.62),.565*math.cos(e)*math.sin(2*pi*i/n+d*(e+1.3)*.62),.565*math.sin(e)) for e in np.linspace(-1.35,1.35,9)],th,nr,8)
        [lathe([(.2,-.05),(.24,0),(.2,.06),(.08,.1),(0,.1)],L['t'],40,(0,0,k*.52),(0 if k>0 else pi,0,0)) for k in(-1,1)]; torus((0,0,0),.58,.035,L['t']) if g==3 else None
        if g==3:
            for k in(-1,1): fuse([tube([(k*.4,-.3,-.35),(k*.7,-.35,-.3),(k*.85,-.3,-.05),(k*.7,-.32,.1),(k*.62,-.3,-.05)],[.06,.13,.11,.07,.015]),ball((k*.62,-.32,-.34),.15,seg=20),ball((k*.8,-.3,-.18),.12,seg=20)],fm,.022,3,.04,6,k+3)
            [gemq('oval','#ffffff','#9adfff','#1c5a86',.085,(math.cos(a)*.6,math.sin(a)*.6,0),(0,0,a+pi/2)) for a in np.linspace(-pi*.9,-pi*.1,5)]
    dress(L,g,[('#c4e6f4','#4a86a4'),('#f4fbff','#9ab8c8')],.62,-.64,fz=-.35); return (.12,.1,.16)
def post(g):
    L=begin(g); gc=('#7fd0a0','#bff0e0','#e8fff4')[g-1]; gl=glass(gc)
    lathe([(0,-.62),(.3,-.62),(.35,-.56),(.35,.08),(.3,.24),(.14,.36),(.13,.62),(.17,.64),(.17,.7),(.12,.7)],gl,64,ang=70)
    sc=[lathe([(.2-.035*i+.02,-.42),(.2-.035*i,-.42),(.2-.035*i,.2+.06*i),(.2-.035*i+.02,.2+.06*i)],L['paper'],40,(0,0,-.08)) for i in range(4)]; [torus((0,0,-.12+i*.04),.23,.022,M('rib','#d8402e','#7a1a14',0,.5)) for i in range(2)]; lathe([(0,-.03),(.09,-.03),(.1,0),(.08,.03),(0,.02)],L['wax'],20,(0,-.25,-.1),(pi/2,0,0)); light((0,-.5,.0),1.2,'#ffd8a0',.05)
    lathe([(.11,-.08),(.12,.05),(.14,.08),(.13,.2),(0,.21)],L['cork'],24,(0,0,.66))
    if g==1: [torus((0,0,.42+i*.045),.16,.028,L['rope']) for i in range(4)]; barnacles((-.24,-.26,-.45),.13,7,L['barn'],(-.6,-1,0),.05,3); weed([(.3,-.1,.3),(.42,-.25,.0),(.3,-.36,-.3),(.42,-.32,-.6)],.08,L['kelp'],2)
    else:
        for z,r in((-.58,.35),(.2,.32),(.4,.155)): lathe([(r-.03,-.05),(r+.02,-.05),(r+.035,0),(r+.02,.05),(r-.03,.05)],L['t'],64,(0,0,z))
        for i in range(4): a=-pi/2+(i+.5)*pi/2; tube([(math.cos(a)*r,math.sin(a)*r,z) for r,z in((.36,-.6),(.38,-.2),(.36,.1),(.27,.28),(.16,.4))],.026,L['t'],8)
        lathe([(.16,0),(.18,.03),(.15,.1),(0,.12)],L['wax'],32,(0,0,.84)); [tube([(math.cos(a)*.17,math.sin(a)*.17,.86),(math.cos(a)*.175,math.sin(a)*.175,.86-l)],[.035,.045],L['wax'],8) for a,l in((-1,.2),(-1.9,.3),(-2.7,.18),(-.2,.26))]
    if g==3:   # the bottle has grown wings of folded letters
        for k in(-1,1):
            for i in range(4): o=plate([(0,-.09),(.62-.07*i,-.05),(.72-.08*i,.05),(.55-.07*i,.12),(0,.1)],L['paper'],.012,.008); 
            o=[plate([(0,-.09),(.6-.07*i,-.06),(.72-.09*i,.04),(.52-.07*i,.11),(0,.09)],L['paper'],.014,.008,p=(0,.02*i,0),rot=(0,-.75+.36*i,0)) for i in range(4)]
            if k<0: [q.data.transform(Matrix.Scale(-1,4,(1,0,0))) for q in o]; [q.data.flip_normals() for q in o]
            xf(o,(k*.32,.1,.18)); ball((k*.34,.04,.18),.09,L['gold'],seg=20)
        for o in [o for o in bpy.data.objects if o.type=='MESH' and o.data.materials and o.data.materials[0]==L['paper'] and abs(o.matrix_world.translation.x)<1e-6 and len(o.data.vertices)<60 and max(abs(v.co.x) for v in o.data.vertices)<.75 and min(v.co.x for v in o.data.vertices)>-.01]: bpy.data.objects.remove(o)
        gemq('shield','#ffd8cc','#ff5a48','#6a0c14',.12,(0,-.4,-.58))
    dress(L,g,[('#f2e4c0','#a88850'),('#e0493a','#6a1416')],.84,-.66,fz=-.45); return (.08,.1,.24)
def chart(g):
    L=begin(g); zc=.02
    o=group(lambda:([lathe([(.17-.03*i+.012,-.8),(.17-.03*i,-.8),(.17-.03*i,.8),(.17-.03*i+.012,.8)],L['paper'],40,(.0,0,0)) for i in range(4)],[torus((0,0,z),.185,.03,M('rb','#1f8a8a','#0c3a44',0,.6)) for z in(-.62,.62)])); xf(o,(0,.2,.02),(0,.95 if g==1 else 1.15,0),1.12)
    if g>1: o=group(lambda:([lathe([(.17-.03*i+.012,-.8),(.17-.03*i,-.8),(.17-.03*i,.8),(.17-.03*i+.012,.8)],L['paper'],40) for i in range(4)],[torus((0,0,z),.185,.03,L['t']) for z in(-.62,.62)])); xf(o,(0,.26,.02),(0,-1.15,0),1.12)
    r=(.38,.46,.5)[g-1]; lathe([(0,.1),(r-.06,.1),(r,.06),(r,-.08),(r-.05,-.1),(r-.07,-.04),(0,-.04)],L['m'],72,(0,-.1,zc),(pi/2,0,0)) ; xf(lathe([(0,0),(r-.06,0),(r-.06,.02),(0,.02)],L['paper'] if g<3 else M('enam','#0f5a66','#07303c',0,.2,wet=1,bump=.05),64),(0,-.15,zc),(pi/2,0,0))
    st=lambda n,R1,R2,m,y,ph=0: plate([(math.cos(pi*i/n+ph+pi/2)*(R1 if i%2==0 else R2),math.sin(pi*i/n+ph+pi/2)*(R1 if i%2==0 else R2)) for i in range(2*n)],m,.02,.015,p=(0,y,zc))
    st(4,r*.62,r*.16,L['iron'] if g<3 else L['gold'],-.19,pi/4); st(4,r*.82,r*.17,L['m'] if g!=1 else L['iron'],-.21)
    xf([plate([(-.05,0),(0,r*.8),(.05,0)],M('nd','#e8402e','#a01c14',0,.3,'#ffb0a0'),.02,.012),plate([(-.05,0),(0,-r*.8),(.05,0)],L['bone'],.02,.012)],(0,-.26,zc),(0,.6,0)); ball((0,-.28,zc),.045,L['t'],seg=16)
    for a in np.linspace(0,2*pi,8 if g<3 else 16,endpoint=False): rivet((math.cos(a)*(r-.02),-.21,zc+math.sin(a)*(r-.02)),.024,L['t'])
    if g==3:
        for rt in((pi/2,.5,0),(pi/2,-.5,0)): torus((0,-.1,zc),.68,.028,L['gold'],rt)
        for a in range(4): t=a*pi/2; tube([(math.cos(t)*.5,-.1,math.sin(t)*.5+zc),(math.cos(t)*.68,-.1,math.sin(t)*.68+zc)],[.07,.004],L['gold'],8)
        gemq('round','#e0fffa','#38c8c0','#043c44',.08,(0,-.3,zc))
    dress(L,g,[('#3ab0b0','#0c4450'),('#ecdcb4','#9a7a40')],.44 if g<3 else .66,-.5,fz=-.3); return (.1,.12,.16)
def chandler(g):
    L=begin(g); cz=.0; c=skin([ball((0,0,cz),.36,s=(1,.95,1.05)),ball((.12,-.08,.14),.22),ball((-.14,.03,-.12),.24)],coal('#ff6a1a','#ffd070',4.5,3.0),.02,3,.06,2.4,3); light((0,-.55,0),4,'#ff7a2a',.08)
    if g==1:  # the bowl of a spoon and a wire
        o=ball((0,.1,-.03),.47,L['tin'],s=(1,.55,1.12)); cut(o,ball((0,-.12,-.03),.45,None,s=(1,.62,1.1))); tube([(0,.1,.44),(0,.06,.58),(0,0,.7)],[.09,.07,.06],L['tin']); [wrap([(-.5,-.05,z),(0,-.36,z+.05),(.5,-.05,z)],.012,L['iron'],14,.012) for z in(-.12,.16)]
    else:
        n=5 if g==2 else 7
        for i in range(n):
            a=2*pi*i/n-pi/2+pi/n; c_,s_=math.cos(a),math.sin(a); tube([(c_*.1,s_*.1,-.62),(c_*.4,s_*.4,-.5),(c_*.52,s_*.52,-.12),(c_*.44,s_*.44,.2),(c_*.24,s_*.24,.38)],[.06,.075,.06,.045,.005],L['t'])
        lathe([(0,-.7),(.12,-.7),(.18,-.62),(.14,-.52),(0,-.5)],L['t'],40); [tube([(math.cos(a)*.42,math.sin(a)*.42,.1),(math.cos(a)*.3,math.sin(a)*.3,.42),(0,0,.62)],.03,L['t']) for a in(0,2.1,4.2)]
        lathe([(.0,.7),(.09,.68),(.14,.6),(.2,.56),(0,.54)],L['t'],40)
    if g==3:
        for i in range(12): a=2*pi*i/12+.13; l=.92 if i%2 else .74; plate([(-.055,0),(0,l-.5),(.055,0)],L['gold'],.03,.025,p=(math.cos(a)*.5,.2,math.sin(a)*.5+cz),rot=(0,pi/2-a,0))
        torus((0,.2,cz),.52,.05,L['gold'],(pi/2,0,0)); flame((0,-.05,.28),.8,'#ff9a2a','#fff4d0')
        for k in(-1,1): flame((k*.24,-.1,.2),.5,'#ff8a2a','#fff0c0')
    else: flame((.05,-.12,.28),.62 if g==2 else .5,'#ff8a2a','#fff0c0')
    dress(L,g,[('#ff8a3a','#8a2410'),('#ffd06a','#a8560e')],.68,-.7,fz=-.4); return (.08,.1,.18)
def magpie(g):
    L=begin(g); bk=M('blk','#26333c','#0c1216',0,.35,'#6fa0c8',.7,camt=.4,kind='wood',bump=.4,scale=8,wet=.5); wh=M('wht','#f0ece0','#b8b6a8',0,.55,'#ffffff',.5,kind='wood',bump=.4,scale=8); ir=fmat('#2f86c8','#101c48'); iv=fmat('#2a3640','#0a0e12')
    b=skin([ball((0,0,-.02),.34,s=(1.25,.85,.9)),ball((.38,0,.26),.23),ball((-.3,0,-.1),.24,s=(1.3,.8,.8)),tube([(.1,0,.1),(.3,0,.2)],.22)],bk,.02,5,.012,8); ball((.08,-.1,-.12),.29,wh,s=(1.15,.85,.85))
    tube([(.55,0,.27),(.74,-.02,.24),(.9,-.02,.16)],[.085,.055,.008],L['t'] if g>1 else L['iron']); ball((.45,-.19,.31),.06,L['bone'],seg=16); ball((.46,-.235,.31),.04,L['void'] if g<3 else lum('#ffcf4a',3),seg=14)
    for i in range(4 if g==1 else 6): feather((-.42,.03*i,-.1),-108+i*(10 if g==1 else 13),(.95 if g>1 else .8)-.05*i,.12,ir if i%2 else iv,None,-.15,i)
    for i in range(4): feather((.08-.05*i,-.33+.03*i,.12-.04*i),-126+i*9,.62-.05*i,.11,(iv,ir,iv,fmat('#f4f0e4','#b4b0a0'))[i],None,.2,i+9)
    if g>1: [feather((.02,.3,.18),-40+i*22,.8-.07*i,.13,(iv,ir,fmat('#f4f0e4','#b4b0a0'),ir)[i],None,-.3,i+20) for i in range(4)]
    torus((.9,-.02,.0),.13,.032,L['gold'],(pi/2,0,.5)); gemq('round','#ffe0e0','#ff4a5a','#5a0818',.075,(.9,-.06,-.14)) if g>1 else None
    if g>1: torus((.27,0,.14),.24,.035,L['t'],(0,.95,0))
    if g==3: [(tube([(x,-.05,-.3),(x,-.08,z+.1)],.012,L['gold'],6),lathe([(0,-.015),(.1,-.015),(.1,.015),(0,.015)],L['gold'],28,(x,-.1,z),(pi/2,0,.4))) for x,z in((-.28,-.62),(.3,-.56),(.48,-.42),(-.5,-.48))]; lathe([(.14,0),(.16,.03),(.13,.06)],L['gold'],32,(.36,0,.46),(0,.2,0)); [tube([(.36+math.cos(a)*.14,math.sin(a)*.14,.48),(.36+math.cos(a)*.18,math.sin(a)*.18,.66)],[.03,.004],L['gold'],6) for a in np.linspace(0,2*pi,6,endpoint=False)]
    [torus((0,0,.33+i*.04),.09,.025,L['rope']) for i in range(3)] if g==1 else None
    torus((0,0,.42),.09,.03,L['h'],(pi/2,0,0),seg=28); twist([(0,0,.5),(-.05,.0,.7),(.12,.02,.84)],.03,L['rope'],4) if g==1 else (ball((0,0,.55),.06,L['h'],seg=18),torus((0,0,.68),.08,.025,L['h'],(pi/2,0,.4),seg=28)); 
    (hook if g==1 else treble)((0,0,-.36),.95,L['h']); return (.05,.08,-.12)
def crown(g):
    L=begin(g); r=.56; n=(5,6,8)[g-1]; m=L['m']; tz=.18
    lathe([(r-.03,-.3),(r+.03,-.32),(r+.05,-.27),(r+.03,-.2),(r+.03,-.02),(r+.05,.04),(r+.02,.08),(r-.03,.06)],m,96,ang=30)
    for i in range(n):
        a=2*pi*i/n-pi/2+(.15 if g==1 else 0); h=(.5,.56,.66)[g-1]*(1.25 if i==0 and g>1 else 1); w=.24 if g==1 else .2
        o=plate([(-w,0),(-w*.35,h*.45),(0,h),(w*.35,h*.45),(w,0)],m,.03,.025,p=(0,0,0)); 
        if g==1 and i in(1,3): xf(o,rot=(.5,0,.2))
        xf(o,(math.cos(a)*(r+.0),math.sin(a)*(r+.0),.04),(.12,0,a+pi/2)); tip=(math.cos(a)*(r+h*.12),math.sin(a)*(r+h*.12),.06+h)
        if g>1: ball(tip,.065,L['pearl'] if g==3 or i%2==0 else L['silver'],seg=20); (gemq('oval' if i else 'pear','#ecd8ff','#9a4cff','#2a0a66',.1 if i else .15,(math.cos(a)*(r+.05),math.sin(a)*(r+.05),-.12 if i else -.08),(0,0,a+pi/2)))
        else: rivet((math.cos(a+.5)*(r+.03),math.sin(a+.5)*(r+.03),-.12),.035,L['iron'],(math.cos(a),math.sin(a),0))
    if g>1: ball((0,0,.0),.5,M('velv','#6a2a9a','#2a0c4a',0,.95,'#c890ff',.4,bump=.5,scale=7),s=(1,1,.85))
    if g==3:
        for i in range(4): a=i*pi/2+pi/4; tube([(math.cos(a)*.55,math.sin(a)*.55,.05),(math.cos(a)*.62,math.sin(a)*.62,.45),(math.cos(a)*.34,math.sin(a)*.34,.76),(0,0,.76)],[.045,.045,.04,.04],L['gold'])
        ball((0,0,.84),.12,L['coral'],seg=24); light((0,-.9,-.05),1.5,'#b57bff',.05); [torus((0,0,z),r+.05,.025,L['gold']) for z in(-.24,.0)]; tz=.9
    if g==1: barnacles((-.3,-.52,-.12),.13,7,L['barn'],(-.4,-1,0),.05,2); tube([(-.5,0,.0),(0,0,.66),(.5,0,.0)],.02,L['iron'],6); tz=.6
    if g==2: tz=.55; tube([(0,0,.3),(0,0,.6)],.04,L['t'])
    lathe([(0,0),(.12,-.02),(.08,-.14),(0,-.16)],L['h'],24,(0,0,-.34)); [tube([(math.cos(a)*.54,math.sin(a)*.54,-.28),(math.cos(a)*.3,math.sin(a)*.3,-.4),(0,0,-.42)],.025,L['h'],8) for a in(pi*.25,pi*.75,-pi*.25,-pi*.75)]
    dress(L,g,[('#a868ff','#3a1070'),('#f0e6d0','#8a7a5a')],tz,-.46,fz=-.25); return (.26,.12,.14)
def gem(g):
    L=begin(g); C=('#e0fff0','#2fd88a','#04402e')
    if g==1:
        xf(gemcut('raw',gemmat(*C,g=1.4),.5,.42,seed=4,rand=.6),(0,0,-.02)); wr=M('wire','#c88a5a','#6a3a1c',1,.35,'#ffd0a0',grime='#3da893',gamt=.4,bump=.1)
        for i,(a,b) in enumerate(((.3,.2),(-.5,.1),(1.2,-.2),(.9,.35))): torus((0,0,-.02),.5,.026,wr,(pi/2+b,a,0),(1,.9,1.05))
        tube([(0,0,.5),(.08,-.05,.6),(-.05,0,.68),(.04,0,.6)],.026,wr,8)
    elif g==2:
        gemq('kite','#e0fff0','#2fd88a','#04402e',.56,(0,-.06,-.02),g=1.5,d=.55,rand=.55); k=[(0,1.1),(.55,.62),(.82,.2),(.4,-.55),(0,-1.15),(-.4,-.55),(-.82,.2),(-.55,.62)]; q=[(x*.6,.0,z*.6-.02) for x,z in k]; tube(q+[q[0]],.045,L['silver'],10); [tube([(x*1.0,.03,z),(x*1.06,-.12,z*1.05),(x*.86,-.24,z*.86)],[.06,.05,.02],L['silver']) for x,_,z in q[::1]]
    else:
        gemq('round','#e8fff4','#2fe090','#03402c',.5,(0,-.12,0),g=1.8,d=.55,rand=.55,seed=3); lathe([(.46,-.08),(.5,-.12),(.58,-.08),(.6,.0),(.56,.06),(.46,.04)],L['gold'],80,(0,-.02,0),(pi/2,0,0))
        for i in range(8): a=2*pi*i/8+pi/8; c_,s_=math.cos(a),math.sin(a); tube([(c_*.6,.0,s_*.6),(c_*.58,-.16,s_*.58),(c_*.42,-.25,s_*.42)],[.055,.05,.02],L['gold'])
        for i in range(8):
            a=2*pi*i/8; c_,s_=math.cos(a),math.sin(a); big=i%2==0; col=('#ffe0e8','#ff4a78','#5a0824') if big else ('#fff0c8','#ffb030','#6a3000'); gemq('marquise' if big else 'round',*col,.16 if big else .1,(c_*.76,-.05,s_*.76),(0,pi/2-a,0)); torus((c_*.76,0,s_*.76),.14 if big else .12,.03,L['gold'],(pi/2,pi/2-a,0),(.85 if big else 1,1,1.35 if big else 1))
    light((0,-.8,.1),1.5,'#6fffb8',.05); dress(L,g,[('#5fe0a0','#0c5a3a'),('#ffd8e0','#a84a60')],.66 if g<3 else .9,-.62 if g<3 else -.86,fz=-.35 if g<3 else -.5); return (.08,.1,.2)
K=dict(rip=rip,hold=hold,rival=rival,shrine=shrine,bell=bell,fog=fog,post=post,chart=chart,chandler=chandler,magpie=magpie,crown=crown,gem=gem)
KIND=list(K)
ALL={k+str(g):(lambda k=k,g=g:K[k](g)) for g in(1,2,3) for k in K}
if __name__=='__main__': 
    go(ALL,'lure',224,{k:dict(bloom=.4) for k in ALL})
