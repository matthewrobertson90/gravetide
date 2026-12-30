from shelf import *
def crab(m,M_,s=1.,up=.6,seed=0):
    """shore crab facing -Y, claws raised by up"""
    rn=random.Random(seed)
    with group(M_@Matrix.Scale(s,4)):
        o=skin([ball((0,0,.32),.42,s=(1.25,.92,.48)),*[ball((k*.34,-.18,.36),.14,s=(1,1,.7)) for k in(-1,1)],ball((0,-.30,.30),.18,s=(1.6,.8,.7))],m,.022,3,.03,7,seed)
        for k in (-1,1):
            for i in range(4): a=-.35+.42*i; d=V3((k*math.cos(a),math.sin(a),0)); b=V3((k*.38,.02+.10*i-.10,.28)); tube([b,b+d*.32+V3((0,0,.22)),b+d*.62+V3((0,0,.02)),b+d*.78+V3((0,0,-.28))],[.075,.065,.045,.008],m,10)
            e=V3((k*(.62+.10*(1-up)),-.42,.30+.62*up)); skin([tube([(k*.42,-.18,.30),(k*.66,-.30,.34),e],[.10,.10,.10]),ball(e+V3((0,-.02,.12)),.17,s=(.8,.6,1.1)),tube([e+V3((-.06,0,.18)),e+V3((-.13,-.02,.38)),e+V3((-.06,-.03,.56)),e+V3((.03,-.03,.62))],[.10,.085,.055,.006]),tube([e+V3((.09,0,.18)),e+V3((.17,-.02,.34)),e+V3((.13,-.03,.50)),e+V3((.07,-.03,.58))],[.075,.06,.035,.006])],m,.018,2,.012,8,seed)
            tube([(k*.10,-.40,.40),(k*.12,-.46,.52)],[.028,.024],m,8); ball((k*.12,-.47,.55),.045,M('eyeb','#050505',None,0,.05,bump=0,wet=1),seg=14)
def lantern(ir,gl,M_,s=1.,door=0):
    """square ship's lantern, 1.7 tall, ring on top; door swings the front pane open"""
    with group(M_@Matrix.Scale(s,4)):
        lathe([(0,-.86),(.60,-.86),(.64,-.80),(.60,-.72),(.52,-.70),(.0,-.70)],ir,4,rot=(0,0,pi/4)); lathe([(.0,.52),(.62,.50),(.66,.56),(.60,.62),(.34,.84),(.26,.86),(.26,.96),(.32,.98),(.30,1.04),(.10,1.12),(0,1.12)],ir,4,rot=(0,0,pi/4)); torus((0,0,1.26),.17,.035,ir,(pi/2,0,.3))
        for x in(-1,1):
            for y in(-1,1): tube([(x*.40,y*.40,-.72),(x*.40,y*.40,.54)],.045,ir,8)
        for z in(-.30,.14):
            for q in((-1,0),(1,0),(0,1)): tube([(q[0]*.40-(.40 if q[1] else 0),q[1]*.40-(.40 if q[0] else 0),z),(q[0]*.40+(.40 if q[1] else 0),q[1]*.40+(.40 if q[0] else 0),z)],.022,ir,8)
        with group(T_((-.40,-.41,0),(0,0,-door))): [tube([(x,0,-.68),(x,0,.50)],.036,ir,8) for x in(.03,.77)]; [tube([(.03,0,z),(.77,0,z)],.034,ir,8) for z in(-.66,-.08,.48)]
        ball((0,0,-.60),.20,M('wax','#e8d8b0','#a88858',0,.4,sss=.4),s=(1,1,.8)); return flame((0,0,-.45),.85,.20,'#ffa030','#fff4d0',1,3.)
def itwas():
    L=start(); br=L['bronze']; ir=iron_('br',.6); st=wetstone('cb','#6a7478','#20292e',4); cr=M('crb','#e0643a','#6a2010',0,.28,'#ffd0a8',.8,cav='#1c0604',bump=.5,scale=6,wet=.7); dk=M('crd','#31454c','#0e181c',0,.28,'#7aa0a8',.8,cav='#020506',bump=.5,scale=6,wet=.8)
    quay(st,2.0,.10,-.02,230,9); crab(cr,T_((.12,-.05,.02),(16,0,8)),1.75,.55,1)
    for x,y,r,s,u in((-1.95,-.75,60,1.0,1),(2.05,-.75,-60,1.0,1),(-1.75,1.25,130,.8,1),(1.85,1.25,-130,.8,1)): crab(dk,T_((x,y,.0),(0,0,r)),s,u,int(s*30+x*9))
    with group(T_((-1.0,.75,2.10),(34,38,0))): lathe([(.0,.52),(.20,.50),(.30,.36),(.34,.05),(.40,-.02),(.40,-.10),(.30,-.12),(.28,.0),(0,.02)],br,40); [torus((0,0,z),r,.03,br) for z,r in((.36,.30),(.08,.345),(-.07,.40))]; lathe([(0,-.03),(.27,-.03),(.27,.0),(0,.0)],lum('#ffc060',3,'#fff8e0'),32); torus((0,0,.62),.12,.03,br,(pi/2,0,0))
    tube([(-1.25,.8,2.55),(-1.9,1.0,2.85),(-2.6,1.1,2.85),(-3.2,1.2,2.8)],.07,ir); 
    l=bpy.data.lights.new('s','SPOT'); l.energy=1500; l.color=rgb('#ffd690')[:3]; l.spot_size=.80; l.spot_blend=.22; l.shadow_soft_size=.05; o=bpy.data.objects.new('s',l); bpy.context.collection.objects.link(o); o.location=(-.85,.60,1.98); o.rotation_euler=(V3((.12,-.05,.1))-o.location).to_track_quat('-Z','Y').to_euler()
    lamp((3,3.4,2.2),420,'#9fd8e6',1.,(0,0,.3)); lamp((-3,3.4,1.4),200,'#9fd8e6',1.,(0,0,.3)); cam0(4.3,el=30,at=(-.05,.10,.72)); print('LAMP',onscreen((-.91,.66,2.0)),'CRAB',onscreen((.12,-.05,.35))); shootc('itwas')
def keg():
    L=start(); wo=grain(M('kv','#b0713c','#3c2010',0,.40,'#f0c890',.9,cav='#0c0603',kind='wood',bump=.9,scale=5,wet=.6,aod=.10),(.3,3,3)); hd=woodm('kh','#b07c48','#4c2c16',(3,3,.3)); ho=iron_('ko',.5,'#7c8a90','#2c383e'); rp=L['rope']; st=wetstone('cb','#5a686c','#1a2328',4)
    with group(T_((0,0,.98),(0,0,20))@Matrix.Rotation(-pi/2,4,'Y'),False): barrel(L,wo,ho,L['dark'],hd)
    for a in (1.0,2.6,4.2,5.4): pass
    lathe([(0,0),(.13,0),(.15,.05),(.10,.09),(0,.09)],ho,24,(.0,-.05,1.90)); twist([(0,-.05,1.90),(.02,-.10,2.10),(.18,-.18,2.30),(.36,-.14,2.42),(.44,-.08,2.62)],.052,rp,8)
    barnacles((-.55,-.66,.45),.2,10,L['barn'],(-.5,-1,0),.05,4); quay(st,1.9,.10,-.02,230,9); pt((.46,-.10,2.72),75,'#ffd890',.05); pt((.46,-.6,2.6),20,'#ffb050',.2); lights(330,760,340,30,1.15,(0,0,1)); cam0(4.0,el=17,at=(-.02,0,1.34)); print('FUSE',onscreen((.44,-.08,2.64))); shootc('keg')
def hullhalf(m,M_,x0,x1,L_=2.3,seed=0):
    """part of a clinker boat, bow at +X, broken where it stops"""
    rn=random.Random(seed)
    with group(M_):
        W_=lambda x:.62*(1-abs(x/L_)**2.6)**.7 if abs(x)<L_ else 0; keel=lambda x:-.55+.45*abs(x/L_)**3.5; top=lambda x:.10+.42*abs(x/L_)**2.4; nst=7
        for k in(-1,1):
            for s in range(nst):
                e0=x0+(rn.uniform(-.28,.28) if x0>-L_+.1 else 0); e1=x1+(rn.uniform(-.28,.28) if x1<L_-.1 else 0); V=[];n=26
                for i in range(n):
                    x=e0+(e1-e0)*i/(n-1); w=max(.012,W_(max(-L_+.01,min(L_-.01,x))))
                    for t,o_ in ((s/nst-.02,.035),((s+1)/nst+.03,.0)): a=t*pi/2; V.append((x,k*(w*math.sin(min(a,1.6))**.75 if a>0 else 0)+k*o_,keel(x)+(top(x)-keel(x))*(1-math.cos(max(0,min(a,pi/2))))+.0))
                o=obj(V,[(2*i,2*i+1,2*i+3,2*i+2) for i in range(n-1)],m,40); q=o.modifiers.new('s','SOLIDIFY'); q.thickness=.045; act(o); bpy.ops.object.modifier_apply(modifier='s')
            xs=np.linspace(x0,x1,16); tube([(x,k*(max(.02,W_(max(-L_+.01,min(L_-.01,x))))+.03),top(x)+.02) for x in xs],.05,m,8)
            for x in np.arange(x0+.2,x1,.42): 
                if abs(x)<L_-.4: tube([(x,0,keel(x)+.04),(x,k*W_(x)*.7,keel(x)+.22),(x,k*(W_(x)-.03),top(x))],.035,m,8)
        tube([(x,0,keel(x)-.05) for x in np.linspace(x0,x1,16)],.06,m,8)
        for x in(-1.0,0,1.0):
            if x0+.1<x<x1-.1: plate([(x-.13,-W_(x)),(x+.13,-W_(x)),(x+.13,W_(x)),(x-.13,W_(x))],m,.03,.015,p=(0,0,-.05),rot=(-pi/2,0,0))
def rocks():
    L=start(); bt=woodm('bt','#3f8a94','#1d4048',(.4,3,3),.6); wo=woodm(); rk=M('rk','#4a585e','#11191d',0,.30,'#a8c0c4',.8,cav='#020506',bump=1,scale=3,wet=.9,aod=.2); ir=iron_('l',.5); w=foamwater()
    r=skin([tube([(0,.1,-1.5),(-.05,.1,-.5),(.02,.1,.35),(.10,.12,1.05)],[1.05,.66,.38,.03]),tube([(-.7,.3,-1.5),(-.65,.3,-.7),(-.55,.3,-.35)],[.6,.32,.04]),tube([(.75,.2,-1.5),(.72,.2,-.8),(.66,.2,-.30)],[.6,.34,.04])],rk,.035,1,.20,2.2,3,True)
    hullhalf(bt,T_((.0,-.62,.10),(24,-24,6),1.05),-2.0,-.28,2.1,3); hullhalf(bt,T_((.0,-.62,.10),(24,27,-6),1.05),.28,2.0,2.1,5)
    rn=random.Random(4)
    for i in range(16): a=rn.uniform(.2,2.9); d=rn.uniform(.5,1.5); o=plate([(-.05,-.26),(.05,-.22),(.03,.30),(-.02,.22)],wo,.025,.012); o.data.transform(T_((math.cos(a)*d,-.7,.0+math.sin(a)*d*.8),(rn.uniform(0,360),rn.uniform(0,360),rn.uniform(0,360)),rn.uniform(.5,1.3)))
    tube([(.12,.10,.70),(.16,.10,1.4),(.10,.08,2.25)],[.055,.05,.04],wo); tube([(.10,.08,2.18),(-.20,.0,2.30),(-.50,-.05,2.24)],.035,wo); tube([(-.48,-.05,2.24),(-.48,-.05,2.08)],.012,ir); lantern(ir,None,T_((-.48,-.06,1.70),(0,0,25)),.30); pt((-.48,-.35,1.7),60,'#ffb050',.1)
    crownsplash((-.1,-.35,-1.35),1.35,.6,30,w,.4,1.5,.6,.08,3,.028); lights(260,820,380,20,1.2,(0,0,.2)); cam0(4.25,el=6,at=(.02,0,.52)); print('LAN',onscreen((-.48,-.06,1.66)),'SEA',onscreen((0,0,-1.1))); shootc('rocks')
def moth(m,gl,M_,s=1.,op=30,seed=0):
    """thick-bodied moth seen from its back, wings in XZ, head up"""
    with group(M_@Matrix.Scale(s,4)):
        skin([ball((0,-.02,.18),.12,s=(.9,.9,1.1)),tube([(0,0,.12),(0,0,-.2),(0,0,-.52)],[.11,.13,.02])],m,.02,2,.02,12); [tube([(k*.03,-.02,.28),(k*.14,-.05,.46),(k*.30,-.06,.54)],[.014,.012,.022],m,6) for k in(-1,1)]
        for k in (-1,1):
            with group(T_((0,0,0),(0,0,k*op))):
                for P in ([(.03,.20),(.40,.52),(.86,.66),(.98,.52),(.84,.16),(.46,-.04),(.05,.0)],[(.05,.04),(.46,-.04),(.66,-.26),(.52,-.56),(.30,-.60),(.05,-.22)]):
                    Q_=[(k*x,z) for x,z in P]; plate(Q_,m,.012,.01,smooth=5); q=spl([V3((x,0,z)) for x,z in Q_],5,True); tube([p for p in q[len(q)//7:int(len(q)*.72)]],[.008+.012*abs(math.sin(i*1.7+seed)) for i in range(len(q[len(q)//7:int(len(q)*.72)]))],gl,6)
def come():
    L=start(); ir=iron_('l',.35,'#a0785a','#3c2a1c'); st=wetstone('sp','#66747a','#20292e',3); mo=M('mo','#a08a66','#3a2c1e',0,.7,'#e8d8b0',.5,cav='#100a06',bump=.7,scale=9,kind='cloth'); gl=lum('#ff7a20',3,'#ffe090')
    lantern(ir,None,T_((0,0,.90),(0,0,-24)),1.05,112); pt((-.05,-.30,.75),150,'#ff9a38',.12); pt((0,-1.0,.8),40,'#ff9a38',.2)
    block(st,(0,.4,-.30),(5.2,2.6,.52),(0,0,0),3,.03); block(st,(.2,-1.1,-.72),(6,1.3,.5),(0,0,1),4,.03)
    for i,(x,y,z,r,op,s,yw) in enumerate(((-1.22,-.55,1.55,-58,28,.80,30),(1.20,-.60,1.72,62,35,.86,-30),(-.95,-.75,.42,-82,50,.58,35),(1.18,-.70,.62,86,20,.66,-25),(-.62,-.45,2.55,-150,40,.55,0),(.72,-.35,2.62,150,30,.60,0),(1.75,-.2,1.12,95,50,.46,-20),(-1.80,-.2,.92,-88,45,.44,20),(-1.72,-.1,2.15,-120,30,.42,0),(1.70,0,2.35,120,30,.40,0))): moth(mo,gl,T_((x,y,z),(0,0,yw))@Matrix.Rotation(math.radians(-r),4,'Y')@Matrix.Rotation(math.radians(-18),4,'X'),s,op,i)
    lights(150,560,300,12,1.15,(0,0,.9)); cam0(4.1,el=9,at=(0,0,1.10)); print('FL',onscreen((0,0,.75))); shootc('come')
def quay_():
    L=start(); wo=woodm('pr','#8a6440','#2c1a0e',(.3,3,3)); pl=woodm('pl','#7a5a3c','#22150c'); ir=iron_('b',.6); rn=random.Random(5); B=(-1.7,-.55,.60,1.75)
    lift=lambda x:sum(.34*math.exp(-((x-b)/.30)**2) for b in B)
    for x in np.arange(-3.2,3.2,.165): z=lift(x); o=plate([(-.072,-.62),(.072,-.62),(.072,.62),(-.072,.62)],wo,.035,.012); o.data.transform(T_((x,0,z+rn.uniform(-.02,.02)),(-90+rn.uniform(-14,14)*z*2,rn.uniform(-60,60)*z,rn.uniform(-20,20)*z)))
    for x in np.arange(-3.0,3.2,.86): [tube([(x,y,-1.6),(x+.02,y,-.6),(x,y,.12)],[.105,.10,.095],pl) for y in(-.52,.52)]; tube([(x,-.52,-.3),(x,.52,-.9)],.045,pl)
    tube([(-3.3,-.56,-.12),(3.3,-.56,-.12)],.075,pl)
    for i in range(34):
        b=B[i%4]; d=rn.uniform(.5,2.3); x=b+rn.gauss(0,.22)*(1+d*.5); o=plate([(-.07,-.5),(.07,-.45),(.05,.5),(-.03,.42)],wo,.03,.012); o.data.transform(T_((x,rn.uniform(-.7,.4),d),(rn.uniform(0,360),rn.uniform(-50,50),rn.uniform(0,360)),rn.uniform(.35,.9)))
    wv=grain(M('kv','#b0713c','#3c2010',0,.40,'#f0c890',.9,cav='#0c0603',kind='wood',bump=.9,scale=5,wet=.6),(.3,3,3))
    for p,r,s in(((-1.12,-.7,1.45),(20,-35,20),.30),((1.18,-.7,1.95),(60,40,-10),.27),((.05,-.7,2.1),(-20,70,30),.22)):
        with group(T_(p,r,s),True): barrel(L,wv,ir,L['dark'],pl)
    for b in B: pt((b,-.35,.45),130,'#ff8a30',.15); pt((b,-.9,-.5),18,'#ff7a20',.3); pt((b,.2,1.5),60,'#ff9a40',.2)
    lights(120,760,400,0,1.3,(0,0,.4)); cam0(4.7,el=5,at=(0,0,.62)); print('B',[onscreen((b,0,.15)) for b in B],'SEA',onscreen((0,-.5,-1.15))); shootc('quay')
if __name__=='__main__': go({**globals(),'quay':quay_})
