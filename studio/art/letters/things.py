from base import *
def gq(kind,hi,mid,lo,r,p,rot=(0,0,0),g=1.7,seed=1,d=.6): return xf(gemcut(kind,gemmat(hi,mid,lo,g=g),r,r*d,.55,8,seed=seed,rand=.5),p,rot)
def _tin(L): L['tin']=M('tin','#97a4a2','#56625f',1,.42,'#e6eeec',1,grime='#8a4a26',gamt=.6,bump=.3,scale=4); L['silver']=M('silver','#e6eef4','#8fa2b0',1,.2,'#ffffff',1,cav='#14222c',bump=.06)
def x_salt():
    L=start(); sk=M('sack','#b0925e','#5e4826',0,.9,'#e8d0a0',.6,cav='#1c1208',kind='cloth',bump=.8,scale=6); rn=random.Random(3); b=shell([(-.8,.55,.45,0),(-.72,.78,.62,0),(-.35,.92,.74,0),(.1,.86,.7,0),(.36,.74,.6,0),(.44,.78,.64,0),(.34,.92,.76,0),(.2,.98,.82,0)],sk,seg=130,th=.035,warp=lambda P,a,t:Vector((P.x*(1+.05*math.sin(a*7+t*3)+.03*math.sin(a*13)),P.y*(1+.05*math.sin(a*6)),P.z+.05*math.sin(a*5)*t+.05*math.sin(a*9)*t*t)),ang=80); ball((0,0,-.45),.7,sk,s=(1.15,.95,.6))
    cr=M('crs','#fbfdf8','#c4dce0',0,.16,'#ffffff',.6,cav='#6a9aa4',camt=.6,bump=.08,scale=6,sss=.35,wet=.7)
    def cube(p,s,r): o=box((0,0,0),(s,s,s),cr,s*.05); xf(o,p,r)
    for i in range(70): a=rn.random()*6.28; r=rn.random()**.5; q=rn.uniform(.10,.24)*(1.25-.5*r); cube((math.cos(a)*r*.68,math.sin(a)*r*.55,.34+.42*(1-r*r)+rn.uniform(-.05,.05)),q,(rn.random()*3,rn.random()*3,rn.random()*3))
    cube((.05,-.1,.92),.44,(.5,.3,.4)); cube((-.32,-.16,.74),.32,(.2,.9,.3)); cube((.38,-.2,.68),.34,(.9,.2,.7))
    [cube((x,y,-.76),s,(0,0,r)) for x,y,s,r in((.95,-.5,.2,.3),(1.12,-.2,.13,1),(.72,-.78,.14,.7),(-.9,-.6,.15,.5))]; twist([(math.cos(a)*.83,math.sin(a)*.68,.02+.04*math.sin(a*2)) for a in np.linspace(-pi*1.02,0.02,16)],.05,L['rope'],22); plate([(-.2,.13),(.2,.13),(.24,0),(.2,-.13),(-.2,-.13)],L['tin'] if 'tin' in L else L['bronze'],.03,.015,p=(-.1,-.86,-.28),rot=(.1,.12,0)); twist([(-.3,-.72,.0),(-.33,-.86,-.2)],.02,L['rope'],3); return (.24,.1,.02)
def shardo(m,pts,t=.09,seed=1): # knapped flat shard
    rn=random.Random(seed); V=[(x*.98,0,z*.98) for x,z in pts]+[(x*.72+rn.uniform(-.05,.05),-t,z*.76+rn.uniform(-.05,.05)) for x,z in pts]+[(x*.7,t,z*.74) for x,z in pts]; o=paint(hull(V,m),seed,.6); return o
def x_glass():
    L=start(); g=gemmat('#f0e0ff','#8a4cff','#1c0850',g=2.0,rough=.04,cell=2.2); g2=gemmat('#e0fbff','#4ab8ff','#0a1c60',g=1.8,cell=2.4); a=shardo(g,[(-.12,-1.05),(.28,-.62),(.42,.1),(.22,.62),(.08,1.12),(-.22,.55),(-.40,.02),(-.34,-.55)],.17,3); xf(a,(.02,0,.05),(0,.16,0)); b=shardo(g2,[(-.05,-.62),(.2,-.3),(.22,.25),(.02,.68),(-.2,.2),(-.2,-.3)],.12,5); xf(b,(-.58,-.12,-.35),(0,-.55,0)); c=shardo(g2,[(-.05,-.5),(.16,-.2),(.16,.2),(.0,.52),(-.16,.1),(-.14,-.3)],.10,7); xf(c,(.6,-.14,-.42),(0,.72,0)); [xf(shardo(g,[(-.05,-.14),(.09,-.03),(.03,.15),(-.08,.05)],.04,i),(x,-.2,z),(0,i,0)) for i,(x,z) in enumerate(((.62,.55),(-.6,.55),(.78,.12),(-.82,.18)))]
    cr=lum('#c08aff',3,'#ffffff'); tube([(.10,-.2,.86),(-.04,-.23,.46),(.10,-.24,.16),(-.08,-.24,-.18),(.04,-.22,-.62)],[.005,.022,.03,.022,.004],cr,6); [tube([(x,-.235,z),(x+dx,-.21,z+dz)],[.018,.003],cr,5) for x,z,dx,dz in((-.03,.45,-.18,.12),(.1,.16,.2,.08),(-.08,-.18,-.17,-.1),(.02,-.3,.18,-.12))]; light((0,-.7,.1),4,'#9a5cff',.05); salt((-.1,-.2,-.95),.2,9,L['salt'],.045,2); return (.06,.06,.05)
def x_ripkey():
    L=start(); ir=L['dark']; g=gemmat('#f4e4ff','#8a4cff','#1c0850',g=2.1,cell=2.4); o=group(lambda:(torus((0,0,.72),.36,.075,ir,(pi/2,0,0),(1,1,1.05)),[tube([(math.cos(a)*.38,0,.72+math.sin(a)*.4),(math.cos(a)*.58,-.02,.72+math.sin(a)*.6)],[.06,.005],ir,8) for a in(.3,1.05,1.8,2.55,pi-.0+.3)],torus((0,0,.30),.13,.055,ir),torus((0,0,.2),.1,.04,ir),tube([(0,0,.35),(0,0,-.35)],[.085,.075],ir),[wrap([(0,0,-.3),(0,0,.1)],.075,L['silver'] if 'silver' in L else L['steel'],4,.018)]))
    t=[(-.10,.42),(.05,.18),(-.05,.02),(.10,-.14),(0,-.44),(-.10,-.12),(.04,.0),(-.09,.18)]; plate([(x*1.05,z*.62) for x,z in t],lum('#a868ff',3,'#f0e0ff'),.03,.01,p=(0,-.02,.72)); light((0,-.4,.72),1.5,'#a35cff')
    xf(shardo(g,[(-.10,.34),(.12,.32),(.14,-.3),(.03,-.92),(-.10,-.4)],.10,3),(0,0,-.55)); [xf(shardo(g,p_,.075,i+4),(0,0,z)) for i,(z,p_) in enumerate(((-.72,[(.08,.12),(.46,.17),(.56,.02),(.42,-.10),(.08,-.09)]),(-.98,[(.06,.09),(.34,.12),(.42,.0),(.30,-.10),(.05,-.08)]),(-.62,[(-.05,.1),(-.24,.08),(-.28,-.03),(-.05,-.08)])))]; [torus((0,0,z),.115,.028,ir) for z in(-.30,-.40)]; light((.2,-.6,-.8),3,'#9a5cff',.04); xf(list(bpy.data.objects)[:0],(0,0,0)); return (.06,.72,.10)
def med(L,m,m2,seed=1,n=0):
    """gate seal blank: thick medallion with a raised rope rim"""
    P=[(math.cos(a)*(.96+.025*math.sin(a*7+seed)+.02*math.sin(a*13)),math.sin(a)*(.96+.025*math.sin(a*5+seed))) for a in np.linspace(0,2*pi,90,endpoint=False)]; plate(P,m,.15,.07); torus((0,-.13,0),.84,.055,m2,(pi/2,0,0)); [ball((math.cos(a)*.84,-.17,math.sin(a)*.84),.045,m2,seg=10) for a in np.linspace(0,2*pi,28,endpoint=False)]
    lathe([(0,0),(.76,0),(.76,.02),(0,.02)],M('fld','#142a30','#081418',.6,.5,bump=.5,scale=6),72,(0,-.13,0),(pi/2,0,0))
def x_seal0():
    L=start(); med(L,L['iron'],L['gold'],1); fl=M('flesh','#8a4a4a','#3a1420',0,.25,'#e0a090',.6,bump=.4,scale=7,wet=.9,cav='#14060a'); lathe([(.30,.02),(.5,.10),(.68,.06),(.72,-.02),(.3,-.06)],fl,72,(0,-.15,-.06),(pi/2,0,0)); ball((0,-.06,-.06),.3,L['void'],s=(1,.4,1))
    for r_,n,l in((.60,18,.17),(.47,14,.17),(.35,10,.15)):
        for i in range(n): a=2*pi*i/n+r_*3; c,s=math.cos(a),math.sin(a); tube([(c*r_,-.22,s*r_-.06),(c*(r_-.05),-.33,s*(r_-.05)-.06),(c*(r_-l),-.32,s*(r_-l)-.06)],[.04,.03,.003],L['bone'],8)
    lathe([(.27,-.06),(.31,-.06),(.32,0),(.31,.05),(.27,.05)],L['gold'],48,(0,-.2,.70),(.15,0,0)); [tube([(math.cos(a)*.3,-.2+math.sin(a)*.3,.72),(math.cos(a)*.36,-.2+math.sin(a)*.36,1.06)],[.06,.008],L['gold'],8) for a in np.linspace(0,2*pi,8,endpoint=False)+.2]; gq('round','#ffd0c0','#ff4a3a','#5a0810',.08,(0,-.53,.70)); light((0,-.4,-.06),1.5,'#ff5a4a'); return (.1,.08,.0)
def x_seal1():
    L=start(); ic=M('ice','#c8e8f4','#5a94b4',0,.15,'#ffffff',.8,cav='#1c4a6a',bump=.3,scale=5,sss=.3,wet=.9); sv=M('sv','#e6eef4','#8fa2b0',1,.2,'#ffffff',1,cav='#14222c',bump=.06); med(L,ic,sv,2)
    # a shoreless light: tower on nothing, its lamp lit
    plate([(-.15,-.42),(.15,-.42),(.10,.16),(-.10,.16)],L['porc'] if 'porc' in L else L['bone'],.09,.03,p=(0,-.18,0)); [box((0,-.28,z),(w,.03,.07),M('rd','#3a6aa0','#1a2c50',0,.4),.008) for z,w in((-.24,.25),(.0,.21))]; plate([(-.16,.16),(.16,.16),(.16,.21),(-.16,.21)],sv,.12,.02,p=(0,-.18,0)); ball((0,-.2,.32),.11,lum('#ffe09a',3,'#ffffff'),seg=20); plate([(-.15,.42),(.15,.42),(0,.58)],sv,.1,.03,p=(0,-.18,0)); light((0,-.6,.34),3,'#ffd890',.04)
    ry=lum('#ffe8b0',1.3,'#fff8e0'); [plate([(k*.14,.30),(k*.72,.44),(k*.76,.26),(k*.14,.33)],ry,.008,.002,p=(0,-.17,0)) for k in(-1,1)]
    for j,z in enumerate((-.42,-.54,-.65)): tube([(x,-.2,z+.028*math.sin(x*16+j*2)) for x in np.linspace(-.66+.12*j,.66-.12*j,24)],.024,sv,6)
    for a in(.5,1.3,2.1,3.5,4.3,5.4,6.0): V=[(math.cos(q)*.07,math.sin(q)*.07,0) for q in np.linspace(0,2*pi,6,endpoint=False)]+[(0,0,.36)]; xf(paint(hull(V,gemmat('#f4ffff','#8ad8ff','#1c5a8a',g=1.5)),int(a*9),.5),(math.cos(a)*.88,-.05,math.sin(a)*.88),(0,pi/2-a,0)); 
    return (.08,-.1,-.05)
def x_seal2():
    L=start(); med(L,L['dark'],L['bronze'],3); pp=M('pg','#e8d4a4','#a07c48',0,.8,'#fff0c0',.5,cav='#2a1408',bump=.2); ch=M('chr','#241814','#0c0806',0,.9,bump=.7,scale=9)
    # an open ledger with fire for a face
    for k in(-1,1):
        o=sheet2(lambda u,v:(k*u*.62,-.20-.16*math.sin(min(1,u*1.15)*pi)**.8+.02,(v-.5)*.82-.08*u),24,10,pp); plate([(k*.0,-.46),(k*.66,-.52),(k*.68,.38),(k*.0,.46)],L['leather'],.04,.02,p=(0,-.16,0)); [tube([(k*x,-.215-.16*math.sin(min(1,abs(x)/.62*1.15)*pi)**.8+.005,z-.08*x/.62) for x in np.linspace(.12,.52,6)],.009,L['void'],4) for z in np.linspace(-.28,-.02,5)]
    fo,fy,fh=[lum(a,2.6,b,.45) for a,b in(('#e83a08','#ff6a18'),('#ff7a14','#ffa838'),('#ffb838','#ffe48a'))]
    def lick(x,h,w,bend,m,y): tube([(x,y,-.06),(x+bend*.25,y-.03,h*.22),(x-bend*.55,y-.03,h*.48),(x+bend*.45,y-.01,h*.74),(x+bend*1.5,y+.02,h)],[w*.75,w,w*.72,w*.36,.004],m,14)
    for x,h,w,b in((-.46,.42,.08,-.07),(-.30,.66,.11,.08),(-.12,.86,.13,-.10),(.08,.98,.14,.11),(.27,.74,.12,-.09),(.45,.46,.09,.08)): lick(x,h,w,b,fo,-.30)
    for x,h,w,b in((-.24,.44,.085,.07),(-.02,.66,.11,-.08),(.18,.52,.09,.08)): lick(x,h,w,b,fy,-.40)
    for x,h,w,b in((-.10,.30,.06,-.05),(.08,.38,.07,.06)): lick(x,h,w,b,fh,-.49)
    light((0,-.8,.3),5,'#ff7a2a',.05); rn=random.Random(2); [ball((rn.uniform(-.6,.6),-.3,rn.uniform(.45,.75)),rn.uniform(.012,.028),lum('#ff8a2a',3),seg=8) for _ in range(14)]
    [tube([(math.cos(a)*.72,-.14,math.sin(a)*.72),(math.cos(a+.1)*.88,-.21,math.sin(a+.1)*.88),(math.cos(a-.04)*.99,-.15,math.sin(a-.04)*.99)],[.006,.018,.006],lum('#ff6a1c',2.6),5) for a in(.4,1.5,2.6,3.9,5.2)]; return (.12,.08,.06)
def sheet2(f,nx,ny,m):
    V=[f(i/nx,j/ny) for j in range(ny+1) for i in range(nx+1)]; n=nx+1; o=obj(V,[(j*n+i,j*n+i+1,(j+1)*n+i+1,(j+1)*n+i) for j in range(ny) for i in range(nx)],m,80); q=o.modifiers.new('s','SOLIDIFY'); q.thickness=.03; act(o); bpy.ops.object.modifier_apply(modifier='s'); return o
def flame2(p,s):
    for c,h,q,y in(('#ff5a14','#ff8a2a',1,0),('#ffb030','#ffe070',.62,-.07)): lathe([(0,-.02),(.1,.03),(.145,.13),(.12,.26),(.05,.42),(.015,.52),(0,.56)],lum(c,3,h,.45),24,(p[0],p[1]+y,p[2]),s=(s*q,s*q*.8,s*q))
def x_invite():
    L=start(); ink=M('blk','#1c2c34','#0a1418',0,.5,'#6a94a4',.6,bump=.12,scale=4,wet=.3); cd=M('card','#f2e6c4','#d0b880',0,.6,'#fffbe8',.6,cav='#4a3216',bump=.12,scale=3,sss=.1); g=L['gold']; wx=M('wx','#c8362a','#5a1210',0,.22,'#ffb09a',.7,bump=.15,scale=5,wet=1,cav='#3a0808')
    # the card, risen out of its envelope
    plate([(-.66,-.4),(.66,-.4),(.66,.86),(.56,.96),(-.56,.96),(-.66,.86)],cd,.02,.01,p=(0,0,.02)); [tube([(-.57,-.03,z0),(.57,-.03,z0)],.011,g,6) for z0 in(.88,)]; [tube([(k*.58,-.03,-.2),(k*.58,-.03,.80),(k*.50,-.03,.88)],.011,g,6) for k in(-1,1)]; an=lambda s,p:xf(group(lambda:(tube([(0,0,.2),(0,0,-.32)],.04,g),tube([(-.14,0,.10),(.14,0,.10)],.032,g),tube([(-.27,0,-.08),(-.21,0,-.24),(0,0,-.34),(.21,0,-.24),(.27,0,-.08)],[.012,.04,.05,.04,.012],g),torus((0,0,.27),.065,.024,g,(pi/2,0,0),seg=24))),p,s=(s,)*3); an(.78,(0,-.05,.58)); [tube([(-l,-.032,z),(l,-.032,z)],.010,L['void'],4) for z,l in((.24,.38),(.15,.44),(.06,.30))]
    plate([(-.86,-.72),(.86,-.72),(.86,.32),(-.86,.32)],ink,.03,.015,p=(0,.07,0)); plate([(-.86,-.72),(.86,-.72),(.86,.32),(0,-.30),(-.86,.32)],ink,.035,.015,p=(0,-.09,0)); tube([(-.85,-.13,.31),(0,-.13,-.31),(.85,-.13,.31)],.014,g,6); tube([(-.85,-.13,.31),(-.85,-.13,-.71),(.85,-.13,-.71),(.85,-.13,.31)],.014,g,6)
    P=[(math.cos(a)*(.27+.025*math.sin(a*5)),math.sin(a)*(.27+.025*math.sin(a*4+1))) for a in np.linspace(0,2*pi,50,endpoint=False)]; plate(P,wx,.07,.05,p=(0,-.18,-.30)); torus((0,-.245,-.30),.18,.02,wx,(pi/2,0,0)); xf(group(lambda:(torus((0,0,0),.10,.02,wx,(pi/2,0,0)),[tube([(math.cos(a)*.03,0,math.sin(a)*.03),(math.cos(a)*.15,0,math.sin(a)*.15)],.016,wx,6) for a in np.linspace(0,pi,4,endpoint=False)for a in(a,a+pi)])),(0,-.25,-.30)); rb=M('rb','#a82a24','#4a1010',0,.5,'#ff9a8a',.5,kind='cloth',bump=.4,scale=8); [weed([(k*.08,-.16,-.48),(k*.2,-.2,-.70),(k*.16,-.18,-.92),(k*.30,-.16,-1.08)],.075,rb,2+k,.02,.15) for k in(-1,1)]
    barnacles((.74,-.13,-.58),.13,8,L['barn'],size=.045,seed=3); tube([(-.62,-.13,-.7),(-.63,-.14,-.8),(-.62,-.13,-.92)],[.03,.018,.03],M('wdr','#a8dcd8','#5aa8ac',0,.03,wet=1,bump=0),8); return (.06,.12,.1)
def cur_tallow():
    L=start(); wx=M('tal','#ecd8a4','#b88a48',0,.35,'#fffbe8',.5,camt=.55,cav='#8a5020',bump=.15,scale=4,sss=.5,wet=.6); c=skin([ball((0,0,-.12),.62,s=(1,.92,.95)),ball((.2,-.1,.1),.4),ball((-.22,.05,-.3),.42),ball((.1,.1,-.4),.4)],coal('#ff9a30','#ffd890',3.2,2.9),.024,3,.09,2.2,5); light((0,-1.1,-.2),3,'#ffb860',.08)
    D=[tube([(0,0,.42),(math.cos(a)*.34,math.sin(a)*.34,.44),(math.cos(a)*.58,math.sin(a)*.54,.20),(math.cos(a)*.68,math.sin(a)*.62,-.05-l*.4),(math.cos(a)*.66,math.sin(a)*.60,-.12-l)],[.16,.15,.13,.10,.125]) for a,l in((-1.35,.34),(-2.05,.12),(-2.75,.46),(-.65,.16),(0,.4),(.8,.2),(1.7,.3),(2.7,.1))]; w=skin([ball((0,0,.36),.44,s=(1,.95,.5)),lathe([(0,.3),(.22,.3),(.20,.86),(.16,.92),(0,.88)],None,40)]+D,wx,.02,5,.008,5); tube([(0,0,.86),(.02,0,1.0),(-.01,0,1.08)],.022,L['void'],8)
    lathe([(0,.0),(.09,.04),(.13,.14),(.105,.28),(.05,.44),(.012,.56),(0,.6)],lum('#ff9a2a',2.6,'#ffd890',.45),28,(0,0,.98),s=(1.15,.95,1.1)); light((0,-.4,1.3),4,'#ffc060',.05)
    m=L['bronze']; lathe([(0,-.86),(.62,-.86),(.86,-.72),(.92,-.68),(.88,-.64),(.6,-.76),(0,-.78)],m,72); torus((.98,0,-.74),.15,.04,m,(pi/2,0,0)); [ball((x,y,-.68),r,wx,s=(1.3,1,.4),seg=16) for x,y,r in((.45,-.5,.14),(-.5,-.45,.11))]; salt((-.72,-.42,-.70),.13,9,L['salt'],.045,2); return (.16,.08,.0)
ALL={k:v for k,v in list(globals().items()) if k[:2]=='x_' or k=='cur_tallow'}
if __name__=='__main__': go(ALL,'item',256,{'cur_tallow':dict(bloom=.35,sat=1.4),'x_glass':dict(bloom=.4),'x_ripkey':dict(bloom=.4),'x_salt':dict(bloom=0),'x_invite':dict(bloom=0)})
