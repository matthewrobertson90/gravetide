"""the nineteen uniques of 5.0. python3 uniq5.py u58 ... [-q] [final]"""
from base5 import *
sys.path.append(S+"/art/uniqA"); import post,traceback; import lib as _l; from kit import tube,ball,cloth,rough
from lib import plate as pl_
def sheetm(name='paper',a='#efe2be',b='#b49a66',ink='#2a2a38',freq=9): return script(M(name,a,b,0,.7,'#fff8e0',.6,cav='#4a3418',camt=.5,bump=.25,scale=4,kind='cloth'),ink,freq,2,.42)
def clapbell(L,m,p,s,rot=(0,0,0),swing=0,handle=None):
    """hand bell, mouth down, hung from p; swing throws the clapper sideways"""
    with group(T_(p,rot,s)):
        lathe([(.0,-.02),(.12,-.02),(.20,-.08),(.26,-.22),(.29,-.45),(.35,-.68),(.47,-.86),(.52,-.92),(.52,-.98),(.46,-.98),(.40,-.88),(.30,-.68),(.24,-.45),(.20,-.2)],m,72); [torus((0,0,z),r,.018,m) for z,r in((-.24,.27),(-.29,.275),(-.74,.385),(-.94,.525))]
        tube([(0,0,-.3),(swing*.5,-.02,-.75),(swing,-.03,-1.06)],[.03,.035,.04],L['iron']); ball((swing*1.05,-.03,-1.12),.105,L['iron'],seg=24)
        if handle: lathe([(.05,-.03),(.09,.02),(.075,.08),(.10,.16),(.12,.30),(.10,.46),(.13,.56),(.09,.64),(.0,.66)],handle,40)
        else: torus((0,0,.08),.10,.035,m,(pi/2,0,0))
def arcs(c,rs,a0,a1,m,y=-.05,r=.018): [tube([(c[0]+math.cos(a)*q,y,c[1]+math.sin(a)*q) for a in np.linspace(a0,a1,14)],[.004]+[r]*12+[.004],m,8) for q in rs]
def zig(a,b,m,r=.024,amp=.13,n=7,seed=0):
    rn=random.Random(seed); a,b=V3(a),V3(b); L_=(b-a).length; P=[a]+[a.lerp(b,i/n)+V3((rn.uniform(-1,1),rn.uniform(-.4,.4),rn.uniform(-1,1)))*amp*L_ for i in range(1,n)]+[b]; [tube([p,q],[r,r],m,8) for p,q in zip(P,P[1:])]; return P
def lapel(L,m,x0,z0,k,w=.24,h=.62): return None
def u56(): # Best Foot
    L=start(); le=M('best','#8a2a34','#36080f',0,.16,'#ffb0a0',.8,cav='#0a0204',kind='leather',bump=.18,scale=4,wet=.9); cu=M('cuff','#e8d4a4','#9a7c48',0,.4,'#fff4d8',.8,kind='leather',bump=.3,wet=.4); go=L['gold']; dl=L['dleather']; se=water('#3aa6d0','#f0ffff',.35)
    foot(le,None,top=1.05,sh=(.37,.32,.25,.27),toe=(.25,.25,.23,.15)); sole(dl,-1.0,.62,.25,-.95,.06,.20); shell([(.62,.40,.40,0),(.80,.47,.46,0),(1.06,.52,.50,0),(1.10,.44,.43,0)],cu,th=.05,seg=70); [o.data.transform(Matrix.Translation(V3((.29,0,0)))) for o in [allmesh()[-1]]]; torus((.29,0,.63),.41,.028,go); VO(L,(.28,0,1.08),.36,(1,1,.2)); lathe([(.28,-.05),(.31,-.05),(.31,.05),(.28,.05)],dl,48,(.22,0,-.22)); lathe([(0,0),(.13,0),(.15,.03),(.11,.07),(0,.08)],go,32,(.04,-.33,-.22),(pi/2,0,0)); ball((.04,-.42,-.22),.055,lum('#ffc208',1.6,'#ffe04a'),s=(1,.6,1),seg=16)
    upd(); T=bvh(allmesh()); [tube(drape(T,p,.008,8),.018,go,8) for p in([(-.86,-.70),(-.70,-.58),(-.52,-.62),(-.40,-.52),(-.24,-.56)],[(.10,.44),(.24,.20),(.40,.42)],[(.06,.30),(.24,.02),(.44,.30)])]; stitches(drape(T,[(-.30,-.74),(-.10,-.50),(.0,-.30)],.008),go,.05,.035,.011); lathe([(.04,-.02),(.075,-.01),(.075,.05),(.04,.06)],go,20,(-.93,0,-.72),(0,-pi/2,0))
    # the water it has just walked across, and the other one's prints going off by themselves
    for x,r in((-.45,.62),(.42,.40)): [torus((x,0,-1.14),r*q,.016,se,s=(1,.62,1)) for q in(.7,1.0)]
    crownsplash((-.40,.0,-1.12),.52,.30,12,se,.20,sy=.7,r=.032,voxel=.017,seed=3); barnacles((.42,-.26,-.62),.11,6,L['barn'],(.2,-1,0),.045,3); return (.18,0,.34)
def u58(): # The Tuning Fork
    L=start(); st=M('fork','#cfd8dc','#6f7f8a',1,.2,'#ffffff',1,cav='#04080c',grime='#2f6a74',gamt=.2,kind='hammer',bump=.12,scale=4); go=L['bronze']; wo=L['wood']; ye=lum('#ffc208',2.6,'#ffe04a')
    U_=[(-.34,0,1.42),(-.35,0,.7),(-.34,0,.10),(-.24,0,-.16),(0,0,-.27),(.24,0,-.16),(.34,0,.10),(.35,0,.7),(.34,0,1.42)]; o=tube(U_,[.115,.115,.12,.13,.14,.13,.12,.115,.115],st,8)
    for k in(-1,1): lathe([(.0,-.02),(.13,-.02),(.14,.03),(.12,.07),(0,.08)],st,8,(k*.34,0,1.42)); [torus((k*.348,0,z),.125,.016,go) for z in(1.18,1.10)]
    lathe([(.0,-.86),(.09,-.86),(.085,-.4),(.13,-.32),(.08,-.22),(0,-.2)],st,32); lathe([(0,-1.20),(.52,-1.20),(.54,-1.14),(.50,-1.06),(.34,-1.02),(.30,-.96),(.16,-.92),(.13,-.80),(.10,-.78),(0,-.78)],go,64); torus((0,0,-1.12),.53,.025,L['gold']); 
    # a sounding box under it, salt-crusted, and what jumps between the prongs
    plate([(-.72,-.17),(.72,-.17),(.72,.17),(-.72,.17)],wo,.40,.04,p=(0,0,-1.40)); ball((0,-.40,-1.40),.10,L['void'],s=(1,.3,1)); torus((0,-.405,-1.40),.105,.022,go,(pi/2,0,0)); [rivet((x,-.42,z),.03,go) for x in(-.62,.62) for z in(-1.5,-1.3)]
    zig((-.23,-.05,1.30),(.23,-.05,1.16),ye,.026,.16,6,2); zig((-.23,-.05,.92),(.23,-.05,.78),ye,.022,.16,6,5); zig((-.22,-.05,.50),(.22,-.05,.44),ye,.018,.16,5,9)
    arcs((.36,1.05),(.36,.52,.68),-.75,.75,ye,0,.022); arcs((-.36,1.05),(.36,.52,.68),pi-.75,pi+.75,ye,0,.022); light((0,-.5,.95),2.4,'#ffe23a'); light((0,.5,.95),2,'#ffe23a'); barnacles((.50,-.42,-1.30),.14,7,L['barn'],(.1,-1,0),.05,3); salt((-.55,-.40,-1.22),.16,12,L['salt'],.05,2,(0,-.7,1)); return (.08,-.04,.26)
def u59(): # The Late Bell
    L=start(); br=M('belm','#e0a040','#7a4614',1,.24,'#fff0b8',1,cav='#140a02',grime='#2f9c88',gamt=.35,bump=.25,scale=5); neck('cord',L); wo=M('hw','#7a3a24','#34140c',0,.3,'#e0a880',.8,kind='wood',bump=.5,wet=.6); ye=lum('#ffc208',2.4,'#ffe04a'); 
    clapbell(L,br,(0,-.05,-.14),1.12,(0,-16,0),.42,wo); torus((.10,-.05,.60),.07,.025,L['gold'],(pi/2,0,0)); tube([(.0,0,.33),(.08,-.04,.45),(.10,-.05,.54)],.03,L['dleather']); 
    # a small clock face let into the brass, a minute slow
    with group(T_((-.17,-.42,-.72),(-8,-16,-8))): lathe([(0,0),(.17,0),(.185,.02),(.19,.05),(.0,.05)],M('dial','#f8f0d8','#d8c89a',0,.4,bump=.05),40,(0,0,0),(pi/2,0,0)); torus((0,-.05,0),.185,.022,L['gold'],(pi/2,0,0)); tube([(0,-.062,0),(-.035,-.062,.125)],[.016,.006],L['void']); tube([(0,-.062,0),(.055,-.062,.075)],[.018,.008],L['void']); [ball((math.sin(a)*.145,-.055,math.cos(a)*.145),.012,L['void'],seg=8) for a in np.linspace(0,2*pi,13)[:-1]]
    arcs((-.50,-1.25),(.36,.52),pi+.15,pi+1.25,ye,-.1,.022); arcs((.60,-1.15),(.30,.46),-1.05,.05,ye,-.1,.022); barnacles((.12,-.44,-.92),.12,6,L['barn'],(.2,-1,0),.045,3); light((-.3,-1,-.8),1.4,'#ffd860'); return (.08,0,.16)
def u60(): # Struck Every Year
    L=start(); wo=M('ch','#6a5a4a','#1c1614',0,.55,'#c8a880',.7,cav='#080504',kind='wood',bump=.9,scale=6,wet=.3); co=M('cop','#f09450','#8a3a14',1,.2,'#ffe8c0',1,cav='#200a02',grime='#38b098',gamt=.35,bump=.15,scale=6,wet=.4); hot=lum('#ff8a2a',2.6,'#fff0b0'); ye=lum('#ffc208',2.6,'#ffe04a'); f=lambda z:(.05*math.sin(z*2.2),0,z)
    tube([f(z) for z in np.linspace(-1.35,1.05,12)],[.125,.14,.135,.145,.145,.14,.15,.15,.155,.17,.18,.15],wo,20); 
    # the tip was a point once: it has run, and set, and run again
    skin([ball((.06,0,1.16),.24,s=(1,.95,1.1)),tube([(.05,0,1.2),(.02,0,1.55),(-.16,0,1.82),(-.34,0,1.78)],[.20,.13,.07,.03]),*[tube([(.06+math.cos(a)*.19,math.sin(a)*.19,1.10),(.06+math.cos(a)*.20,math.sin(a)*.20,1.0-l*.6),(.06+math.cos(a)*.17,math.sin(a)*.17,1.0-l)],[.08,.052,.07]) for a,l in((-1.9,.34),(-1.1,.60),(-.35,.26),(-2.7,.52),(.5,.4),(1.6,.5),(2.4,.3))],tube([(.20,-.05,1.35),(.42,-.05,1.30),(.50,-.05,1.05)],[.09,.05,.06])],co,.02,4)
    [ball((x,-.05,z),r,co,s=(1,1,1.35),seg=18) for x,z,r in((.505,.84,.05),(-.36,1.58,.04))]; ball((-.355,0,1.79),.05,hot,seg=16); [tube([f(z+.0) if 0 else (f(z)[0]-.10,-.115,z+.02),(f(z)[0]+.02,-.170,z),(f(z)[0]+.12,-.11,z-.03)],[.014,.024,.014],co,8) for z in np.linspace(-.34,-1.02,9)]
    P=[(f(z)[0]+.05*math.sin(z*9),-.160,z) for z in np.linspace(.72,-.15,9)]; tube(P,[.01]+[.022]*7+[.004],hot,8); tube([P[3],(.13,-.14,.28),(.15,-.10,.12)],[.018,.014,.003],hot,8)
    for z in(-.22,-1.14): torus(f(z),.158,.040,L['bronze'])
    lathe([(.0,-1.56),(.08,-1.52),(.165,-1.38),(.16,-1.24),(.13,-1.20)],L['iron'],32,(f(-1.35)[0],0,0)); q=zig((.55,-.05,2.15),(.10,-.12,1.50),ye,.045,.15,6,4); zig(q[3],(.62,-.05,1.62),ye,.022,.18,5,6); zig((.0,-.24,1.20),(-.46,-.2,.86),ye,.02,.2,5,8); light((.1,-.7,1.5),3,'#ffe23a'); light((.2,-.8,.4),1.0,'#ff8a2a'); return (.10,.36,.2)
def sleeves(m,lo=-.46,x=.96,r=.20,cuff=None,z0=.62,hang=.0):
    for k in(-1,1): tube([(k*.48,.05,z0),(k*.80,.0,.34),(k*x,-.10,-.06),(k*(x-.02+hang),-.20,lo)],[r*1.05,r,r*.92,r*.98],m,20); (cuff and lathe([(r*.98,-.10),(r*1.10,-.09),(r*1.14,.10),(r*1.0,.12)],cuff,40,(k*(x-.02+hang),-.19,lo+.05),(.25,0,0)))
def drip(p,m,l=.16,r=.045): x,y,z=p; tube([(x,y,z+.05),(x,y,z-l*.6),(x,y,z-l)],[r*.8,r*.45,r],m,12); ball((x,y,z-l),r*1.05,m,s=(1,1,1.2),seg=14)
def u61(): # The Wet Coat
    L=start(); oc=M('oil','#4f86a8','#143248',0,.2,'#e8fbff',.8,cav='#040a10',bump=.15,scale=4,wet=1,kind='cloth'); se=water('#3aa6d0','#f0ffff',.35); li=lum('#ffc208',2.4,'#ffe04a'); torso(L,oc,.96); s=cloth([(-.35,.52),(-.7,.60),(-1.1,.76),(-1.45,.92)],oc,6,.08,.05,5,sy=.72); s.modifiers[0].thickness=.05; sleeves(oc,-.62,.96,.21,oc)
    shell([(.74,.44,.34,.06),(.86,.42,.34,.08),(.97,.37,.31,.10)],oc,arc=(-pi/2+.30,1.5*pi-.30),th=.05,seg=60); tube([(math.cos(a)*.40,.09+math.sin(a)*.33,.97) for a in np.linspace(-pi/2+.3,1.5*pi-.3,40)],.035,oc,8); VO(L,(0,.08,.84),.30,(1.05,.85,.35)); torus((0,.42,1.12),.10,.028,L['iron'],(pi/2,0,0)); tube([(0,.42,1.20),(0,.40,1.42),(-.16,.36,1.50),(-.24,.30,1.36)],[.04,.045,.04,.015],L['iron'])
    upd(); T=bvh(allmesh()); P=drape(T,[(.05,.62),(.06,.1),(.04,-.5),(.07,-1.35)],.02,12); tube(P,.032,oc,8); [(lambda p:p and (lathe([(0,-.02),(.07,-.02),(.075,.02),(.0,.04)],L['bronze'],24,p,(pi/2,0,0)),))(onf(T,-.06,z,.02)) for z in(.40,.05,-.30,-.68)]
    # it has never stopped running off him
    rn=random.Random(4)
    for x,z,l in((-.36,.52,.9),(.32,.48,1.2),(-.20,.05,.9),(.42,-.1,1.0),(-.48,-.5,.8),(.20,-.6,.7),(-.62,-1.0,.4),(.66,-1.0,.4)): q=drape(T,[(x+.03*math.sin(i*2),z-l*i/5) for i in range(6)],.012,6); len(q)>3 and tube(q,[.012]+[.03]*(len(q)-2)+[.045],se,10)
    [drip((k*.94,-.22,-.72),se,.30,.055) for k in(-1,1)]; [drip((x,-.45-.1*(1-abs(x)),-1.46),se,l,.05) for x,l in((-.66,.16),(-.34,.32),(.0,.20),(.36,.36),(.70,.14))]
    o=skin([ball((x,y,-1.98),r,None,s=(1.5,1,.16)) for x,y,r in((0,0,.70),(-.6,.1,.34),(.62,-.05,.38),(.1,-.3,.4))],se,.026,4); [torus((x,-.3,-1.90),r,.016,se,s=(1,.6,1)) for x,r in((-.34,.18),(.36,.20),(.36,.34))]; crownsplash((.36,-.30,-1.90),.10,.22,7,se,.10,r=.028,voxel=.014,seed=3)
    zig((-.98,-.42,-.95),(-.62,-.45,-1.75),li,.016,.16,6,3); light((0,-1.2,-1.4),1.2,'#ffe23a'); return (.08,0,.22)
def u62(): # The Thirteenth Stroke
    L=start(); wr=clothm('w','#d8ccb0','#6e6044'); w2=clothm('w2','#4a5a9a','#161e44'); sk=M('sk','#4a4a62','#1c1c30',0,.6); ye=lum('#ffc208',2.6,'#ffe04a'); go=L['gold']; P,J=hand(sk,curls=[.20,.14,.18,.26],spread=1.25,wrist=1.35); strips([(0,.03,-1.30),(0,.03,-.45),(0,.03,-.05),(0,.03,.40)],([.33,.31,.40,.43],[.32,.30,.24,.20]),wr,11,.085,skew=.03); strips([(0,.03,-1.16),(0,.03,-.72)],([.36,.34],[.35,.33]),w2,4,.055,1); fwrap(J,wr,1.14,(),3)
    # a clock face stitched on, with one mark more than it should have
    c=V3((0,-.33,.04)); lathe([(0,0),(.40,0),(.42,.03),(.40,.055),(0,.055)],M('dial','#f6ecd0','#cdb988',0,.5,bump=.15,scale=6,kind='cloth'),64,c,(pi/2,0,0)); torus(c+V3((0,-.05,0)),.41,.032,go,(pi/2,0,0),seg=80)
    for i in range(13):
        a=2*pi*i/13; m=ye if i==0 else L['void']; p=c+V3((math.sin(a)*.32,-.065,math.cos(a)*.32)); q=c+V3((math.sin(a)*(.24 if i==0 else .27),-.065,math.cos(a)*(.24 if i==0 else .27))); tube([p+V3((0,0,.02)),q],[.045,.030] if i==0 else [.014,.012],m,8)
    tube([c+V3((0,-.08,-.05)),c+V3((.0,-.08,.23))],[.034,.012],ye,8); tube([c+V3((0,-.075,0)),c+V3((-.10,-.075,.13))],[.026,.012],L['dark'],8); ball(c+V3((0,-.08,0)),.04,go,seg=16); [tube([c+V3((math.cos(a)*.37,-.06,math.sin(a)*.37)),c+V3((math.cos(a)*.44,-.07,math.sin(a)*.44)),c+V3((math.cos(a)*.50,-.01,math.sin(a)*.50))],.014,w2,6) for a in np.linspace(.12,2*pi+.12,17)[:-1]]
    for k,x in((1,.32),(-1,.18)): weed([(x,-.15,-1.15),(x+.20,-.22,-1.32),(x+.12*k,-.2,-1.55),(x+.26,-.2,-1.78-.1*k)],.08,wr if k>0 else w2,k)
    zig(c+V3((0,-.08,.42)),J[1][3][0]+V3((-.05,-.12,.24)),ye,.020,.15,6,3); light(tuple(c+V3((0,-.6,.3))),1.8,'#ffe23a'); return (.06,-.05,.22)
def u63(): # The Harbour Wall
    L=start(); st=M('blk','#a8b4ae','#4f6064',0,.6,'#e4ece4',.9,cav='#050c0e',bump=.8,scale=5,wet=.5); mo=M('mort','#26363a','#101a1c',0,.9,bump=.6); ir=L['iron']; se=water('#1a94b4','#e8ffff',.3); O=lambda z:.92*(1 if z>.35 else max(0,1-((.35-z)/2.0)**2.1)); fy=lambda x:.26*(x/.9)**2
    Z=[1.18,.80,.40,0,-.40,-.80,-1.18,-1.62]; rn=random.Random(3); out=[(-.92,1.18),(.92,1.18),(.92,.35)]+[(O(z),z) for z in np.linspace(.2,-1.64,12)]+[(-O(z),z) for z in np.linspace(-1.64,.2,12)]+[(-.92,.35)]; b=plate(out,mo,.09,.03); 
    for v in b.data.vertices: v.co.y+=fy(v.co.x)+.05
    for i,(a,c) in enumerate(zip(Z,Z[1:])):
        w=min(O(a),O(c))*.5+max(O(a),O(c))*.5; X=[-w]+[q for q in ([-.42,.34] if i%2 else [-.62,-.02,.58]) if abs(q)<w-.16]+[w]
        for x0,x1 in zip(X,X[1:]):
            g=.022; e0=(lambda z,x:math.copysign(min(abs(x),O(z)),x)); o=plate([(e0(c+g,x0)+g,c+g),(e0(c+g,x1)-g,c+g),(e0(a-g,x1)-g,a-g),(e0(a-g,x0)+g,a-g)],None,.13,.05); sb=o.modifiers.new('s','SUBSURF'); sb.subdivision_type='SIMPLE'; sb.levels=3; act(o); bpy.ops.object.modifier_apply(modifier='s'); rough(o,.035,4,i*7+int(x0*10)); o.data.materials.clear(); o.data.materials.append(st); d=rn.uniform(-.03,.03)
            for v in o.data.vertices: v.co.y+=fy(v.co.x)-.06+d
            sharp(o,50)
    q=out+[out[0]]; rimP=[V3((x*1.02,fy(x)-.02,z)) for x,z in [(-.94,1.24),(0,1.27),(.94,1.24),(.96,.35)]+[(O(z)+.03,z) for z in np.linspace(.1,-1.55,9)]+[(0,-1.74)]+[(-O(z)-.03,z) for z in np.linspace(-1.55,.1,9)]+[(-.96,.35),(-.94,1.24)]]; tube(rimP,.055,ir,12); [rivet(p+V3((0,-.05,0)),.05,ir) for p in rimP[::2]]
    # the ring forty ropes were tied to
    lathe([(0,0),(.20,0),(.21,.04),(.14,.09),(0,.10)],ir,32,(0,-.24,.22),(pi/2,0,0)); torus((0,-.40,-.02),.25,.055,ir,(pi/2-.18,0,0)); torus((0,-.36,.22),.07,.035,ir,(0,pi/2,0)); twist([(-.02,-.50,-.24),(.16,-.46,-.55),(.02,-.42,-.95),(.12,-.36,-1.35),(.02,-.30,-1.85)],.055,L['rope'],16)
    barnacles((-.45,-.22,-.62),.24,14,L['barn'],(-.2,-1,0),.06,3); barnacles((.40,-.22,-.95),.16,8,L['barn'],(.2,-1,0),.05,5); [weed([(x,-.22+fy(x),z),(x+.04,-.32,z-.3),(x-.05,-.30,z-.62),(x+.03,-.28,z-.95)],.09,L['kelp'],i) for i,(x,z) in enumerate(((-.66,.02),(.55,-.05),(-.30,-.40)))]
    for k,h in((-1,.62),(1,.5)): crownsplash((k*.86,.02,-.30-.1*k),.10,h,7,se,.22,r=.045,voxel=.02,seed=4+k)
    return (.06,0,.30)
def u64(): # Tow Rope
    L=start(); rp=M('haw','#d4b67c','#7a5a30',0,.75,'#fff0c8',.8,cav='#1c1006',bump=.7,scale=12); ir=L['iron']; red=M('redp','#d8432e','#6a160e',0,.45,'#ffc0a0',.8,bump=.4,wet=.3); P=lambda a,z=0:(math.cos(a)*1.05,math.sin(a)*.82,z); 
    for z,s in((.15,0),(-.15,1)): twist([P(a,z+.02*math.sin(a*3+s)) for a in np.linspace(0,2*pi,30)],.135,rp,17,3,6)
    # one knot for every boat it brought home, each with the boat's name board
    for i,(a,nm) in enumerate(((-2.45,'#2f7fa8'),(-1.98,'#e8e0c8'),(-1.12,'#d8432e'),(-.68,'#3f8f5a'))):
        p=V3(P(a)); o=p*1.10; 
        with group(Matrix.Translation(o)@Matrix.Rotation(a+pi/2,4,'Z')):
            twist([(-.20,-.02,.16),(-.02,-.16,.20),(.16,-.06,.02),(.02,-.16,-.18),(-.18,-.04,-.10),(-.10,-.18,.08),(.14,-.10,.18)],.075,rp,5,3,8); tube([(.0,-.12,-.18),(.01,-.14,-.36)],.018,L['rope'],8); pm=M('nb%d'%i,nm,None,0,.4,'#ffffff',.8,bump=.3,wet=.3); plate([(-.19,-.08),(.19,-.08),(.23,0),(.19,.08),(-.19,.08),(-.17,0)],pm,.03,.015,p=(0,-.15,-.44)); tube([(-.12,-.19,-.44),(.12,-.19,-.44)],.012,L['void'],6)
    # tow hook for a buckle
    y=-.95; lathe([(.20,-.06),(.25,-.05),(.25,.05),(.20,.06)],ir,48,(-.10,y,0),(pi/2,0,0),(1,1,1.3)); skin([tube([(-.36,y-.05,.0),(-.1,y-.12,.0),(.12,y-.13,.02),(.34,y-.10,-.10),(.36,y-.10,-.36),(.16,y-.10,-.50),(-.04,y-.10,-.42),(-.08,y-.10,-.26)],[.09,.095,.10,.10,.095,.08,.06,.012])],ir,.016,3); torus((-.36,y-.04,0),.12,.045,ir,(pi/2,0,0)); barnacles((.34,y-.20,-.20),.07,5,L['barn'],(0,-1,0),.035,3)
    twist([(.14,y,-.22),(.05,y-.05,-.60),(.16,y-.04,-.95),(.08,y,-1.30)],.085,rp,7,3,10); [tube([(.08,y,-1.30),(.08+.10*math.cos(a),y+.06*math.sin(a),-1.52-.03*(i%3))],[.03,.012],rp,6) for i,a in enumerate(np.linspace(0,2*pi,10)[:-1])]; torus((.08,y,-1.27),.09,.03,red); return (.42,0,.18)
def u65(): # Receipt
    L=start(); pa=sheetm('rc','#f2e6c4','#b89c66','#243040',8); wx=M('wax','#d81e2a','#6a0610',0,.18,'#ff9a90',.7,cav='#2a0204',bump=.2,scale=5,wet=.8,sss=.15); neck('cord',L)
    V=[];F=[]; n=24; 
    for i in range(n+1):
        for j in range(17): u=j/16-.5; t=i/n; w=.98-.06*t+.02*math.sin(i*1.9)*(abs(u)>.49); V.append((u*w+.03*math.sin(t*5),-.06-.10*math.cos(u*4)-.16*math.exp(-((t-1.02)/.10)**2)+.035*math.sin(t*11+u*3),.22-1.42*t+(.035*math.sin(j*2.3) if i==n else 0)))
    F=[(i*17+j,i*17+j+1,(i+1)*17+j+1,(i+1)*17+j) for i in range(n) for j in range(16)]; o=obj(V,F,pa,80); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=.035; act(o); bpy.ops.object.modifier_apply(modifier='s')
    upd(); T=bvh(o); ink=M('ink','#1c2c44','#101828',0,.6); [tube(drape(T,[(-.36,z),(.0,z+.01),(.36,z)],.008,5),.012,ink,6) for z in(.02,-.52)]; tube(drape(T,[(-.34,-.30),(-.18,-.38),(-.06,-.24),(.06,-.40),(.18,-.28),(.34,-.36)],.012,8),[.008]+[.02]*39+[.008] if 0 else .018,ink,8)
    # PAID, pressed deep in red
    p=onf(T,.12,-.78,.0); q=skin([ball((p.x,p.y-.02,p.z),.34,s=(1,.24,.96)),*[ball((p.x+math.cos(a)*.30,p.y-.01,p.z+math.sin(a)*.29),r,s=(1,.35,1)) for a,r in((.3,.10),(1.4,.13),(2.4,.09),(3.4,.14),(4.3,.10),(5.3,.13))],tube([(p.x+.10,p.y,p.z-.25),(p.x+.14,p.y-.02,p.z-.52)],[.09,.07])],wx,.016,4); torus((p.x,p.y-.10,p.z),.225,.026,wx,(pi/2,0,0)); [tube([(p.x-.12+.075*i,p.y-.125,p.z+.11),(p.x-.13+.075*i,p.y-.13,p.z-.11)],.022,wx,8) for i in range(4)]; tube([(p.x-.18,p.y-.13,p.z-.08),(p.x+.17,p.y-.135,p.z+.09)],.022,wx,8)
    se=water('#3aa6d0','#f0ffff',.3); [drip((x,-.20,-1.22),se,l,.04) for x,l in((-.36,.14),(-.12,.24),(.40,.12))]; lathe([(.0,-.05),(.09,-.05),(.10,.0),(.09,.05),(0,.05)],L['gold'],24,(0,-.05,.28),(pi/2,0,0)); return (.06,0,.14)
def shiplamp(L,p,s,lit,br):
    with group(T_(p,(0,0,0),s)):
        lathe([(0,-.95),(.40,-.95),(.44,-.90),(.44,-.80),(.38,-.76),(.0,-.76)],br,48); lathe([(.38,-.0),(.44,.02),(.42,.10),(.26,.24),(.16,.30),(.17,.38),(.10,.44),(0,.46)],br,48); torus((0,0,.54),.11,.03,br,(pi/2,0,0)); [tube([(math.cos(a)*.40,math.sin(a)*.40,-.80),(math.cos(a)*.43,math.sin(a)*.43,-.4),(math.cos(a)*.40,math.sin(a)*.40,.03)],.026,br,10) for a in np.linspace(.26,2*pi+.26,7)[:-1]]; [torus((0,0,z),.425,.018,br) for z in(-.26,-.54)]
        g=glass('#ffb850' if lit else '#a8d8e0'); lathe([(.30,-.76),(.35,-.55),(.35,-.3),(.29,.0)],g,40); lathe([(0,-.78),(.10,-.78),(.10,-.62),(.03,-.58),(0,-.58)],L['bone'],20)
        if lit: flame((0,-.10,-.66),.60,.17,'#ff7a12','#ffe88a',seed=2,s=2.8); ball((0,.20,-.40),.30,M('bgl','#ffa030','#c85a10',0,.6,emit='#ff8a1c',estr=.45),s=(1,.3,1.25)); 
        else: tube([(0,0,-.58),(.01,0,-.50)],.012,L['void']); ball((0,.12,-.4),.28,M('soot','#1a262c','#0a1014',0,.6),s=(1,.4,1.2)); salt((.0,-.36,-.76),.18,10,L['salt'],.045,2,(0,-1,.5)); weed([(-.30,-.34,-.0),(-.34,-.46,-.32),(-.26,-.44,-.62)],.06,L['kelp'],2)
def u66(): # The Second Lamp
    L=start(); br=M('br','#d8983e','#6e4416',1,.28,'#fff0b8',1,cav='#120802',grime='#2f9c88',gamt=.35,bump=.25,scale=5); vd=M('vd','#6f9a90','#28463f',1,.42,'#c8f0e0',1,cav='#04100e',grime='#7a4a28',gamt=.4,bump=.4,scale=5); ir=L['iron']
    tube([(0,.10,1.62),(0,.06,1.30),(0,.0,1.10)],[.07,.075,.08],ir); torus((0,.10,1.70),.13,.05,ir,(pi/2,0,0)); [skin([tube([(0,0,1.16),(k*.30,-.02,1.18),(k*.60,-.02,1.02),(k*.66,-.02,.76),(k*.54,-.02,.62),(k*.44,-.02,.70)],[.09,.075,.065,.06,.05,.02])],ir,.02,2) for k in(-1,1)]; torus((0,0,1.14),.10,.04,ir)
    shiplamp(L,(-.56,-.05,.05),1.02,True,br); shiplamp(L,(.58,.0,-.02),1.0,False,vd); light((-.56,-.75,-.32),3.2,'#ff9a30'); light((-.56,.5,-.32),2.5,'#ff9a30'); light((.02,-.3,-.35),1.6,'#ff9a30'); arcs((-.56,-.36),(.62,.76),pi-.7,pi+.7,lum('#ff9a1c',2.0,'#ffc050'),.02,.016); return (.04,0,.10)
def u67(): # Tar Coat
    L=start(); ta=M('tar','#26262e','#0a0a0e',0,.12,'#9ab4c8',.6,cav='#000000',camt=.5,bump=.12,scale=4,wet=1); li=M('lin','#c8622a','#5a2010',0,.6,'#ffc890',.7,kind='cloth',bump=.5,scale=6); hot=lum('#ff6a1c',2.6,'#ffe08a'); torso(L,ta,1.0); s=cloth([(-.35,.54),(-.75,.64),(-1.2,.84),(-1.6,1.02)],ta,7,.10,.02,8,sy=.70); s.modifiers[0].thickness=.09; sleeves(ta,-.60,1.04,.225,li,hang=.04)
    for k in(-1,1): plate([(0,.10),(k*.20,.34),(k*.46,.30),(k*.40,-.06),(k*.10,-.44)] if k>0 else [(0,.10),(-.10,-.44),(-.40,-.06),(-.46,.30),(-.20,.34)],li,.04,.02,p=(k*.02,-.50,.36),rot=(-.12,0,k*.10))
    shell([(.72,.46,.36,.06),(.86,.45,.37,.09),(1.02,.47,.40,.13)],ta,arc=(-pi/2+.42,1.5*pi-.42),th=.07,seg=60); tube([(math.cos(a)*.50,.12+math.sin(a)*.43,1.03+.03*math.sin(a*3)) for a in np.linspace(-pi/2+.42,1.5*pi-.42,40)],.05,ta,10); VO(L,(0,.08,.84),.31,(1.05,.85,.35)); upd(); T=bvh(allmesh()); [(lambda p:p and lathe([(0,-.02),(.075,-.02),(.08,.02),(0,.05)],L['bronze'],24,p,(pi/2,0,0)))(onf(T,k*.16,z,.01)) for k in(-1,1) for z in(-.16,-.44)]
    # it never dries
    rn=random.Random(7); P=[]
    for i in range(17): x=-.86+1.72*i/16; y=-.70*math.sqrt(max(0,1-(x/1.03)**2))*.98; l=rn.uniform(.14,.50); P+=[tube([(x,y,-1.50),(x,y,-1.62-l*.4),(x,y,-1.62-l)],[.09,.045,.06]),ball((x,y,-1.64-l),.068,s=(1,1,1.2))]
    skin(P,ta,.022,3); [tube([(x,-.66*math.sqrt(max(0,1-(x/1.03)**2))-.02,-1.42+.04*math.sin(x*9)) for x in np.linspace(a,b,8)],[.006]+[.026]*6+[.006],hot,8) for a,b in((-.72,-.22),(.06,.62))]
    for x in(-.52,.30): flame((x,-.72*math.sqrt(1-(x/1.03)**2),-1.50),.46,.13,'#ff5a0c','#ffc040',seed=int(x>0),s=2.8); light((x,-1.0,-1.2),1.4,'#ff7a2a')
    skin([ball((x,y,-2.24),r,None,s=(1.5,1,.14)) for x,y,r in((0,-.3,.56),(-.5,-.2,.30),(.55,-.35,.30))],ta,.026,3); return (.08,0,.22)
def u68(): # One Eel
    L=start(); le=M('ql','#6a4a38','#2a1812',0,.42,'#c89a74',.9,cav='#0a0504',kind='leather',bump=.4,scale=5,wet=.35); br=L['bronze']; st=L['steel']; ee=M('eel','#2a7068','#08201e',0,.14,'#a8ffe4',.7,cav='#020808',bump=.12,scale=8,wet=1); li=lum('#b8ff4a',2.6,'#f8ffd8')
    lathe([(0,-1.40),(.24,-1.38),(.27,-1.30),(.32,-.4),(.37,.38),(.34,.38),(.29,-.4),(.0,-.5)],le,64,s=(1,.8,1)); [lathe([(r-.02,-.05),(r+.03,-.05),(r+.03,.05),(r-.02,.05)],br,64,(0,0,z),s=(1,.8,1)) for z,r in((.34,.37),(-1.22,.275),(-.35,.325))]
    # forty empty loops
    for z in(.10,-.10,-.58,-.80): [torus((math.cos(a)*(.345+.05*(z+.3)*.3),math.sin(a)*(.30+.03*z),z),.055,.016,L['dleather'],(0,0,a),(1,1,1.3)) for a in np.linspace(-pi+.25,-.25,7)]
    V=[(z+.30,-.075-.02*math.sin(z*3),.075-.0*z,.022) for z in(0,)]; bl=blade([(.10,-.13,.13,.034),(.75,-.15,.13,.036),(1.45,-.12,.17,.034),(1.95,-.03,.165,.024),(2.30,.12,.13,.004)],st,14,.5,.0); 
    # its grip is the eel, wound twice round and looking at you
    hz=.32; lathe([(.05,-.2),(.06,.14)],L['dleather'],20,(0,0,.0)); E=[(.10*math.cos(t),-.10*math.sin(t)-.0,-.02+.055*t) for t in np.linspace(-pi/2,3.2*pi,26)]; 
    with group(T_((.0,-.0,.42))): pass
    E=[(.42,-.42,-.10),(.50,-.30,.20),(.30,-.36,.46),(.02,-.24,.50),(-.24,-.05,.56),(-.02,.16,.64),(.24,.0,.72),(.04,-.18,.80),(-.22,-.12,.92),(-.26,-.16,1.06),(-.16,-.22,1.16),(.0,-.28,1.18)]; tube(E,[.008,.05,.07,.08,.085,.085,.085,.085,.085,.085,.085,.085,.09],ee,16); skin([ball((.06,-.30,1.18),.125,s=(1.2,1.1,.8)),ball((.20,-.34,1.15),.095,s=(1.3,.9,.6))],ee,.014,3); [ball((x,-.42,z),.032,li,seg=12) for x,z in((.04,1.235),(.15,1.225))]
    # the card that took the rest
    with group(T_((-.40,-.30,-.86),(8,-16,-14))): plate([(-.20,-.28),(.20,-.28),(.20,.28),(-.20,.28)],M('crd','#f4ecd6','#d0c09a',0,.5,bump=.1),.015,.008); plate([(0,.13),(.09,0),(0,-.13),(-.09,0)],M('dia','#d8202c','#8a0a14',0,.4),.01,.004,p=(0,-.02,0)); [plate([(0,.04),(.03,0),(0,-.04),(-.03,0)],M('dia2','#d8202c','#8a0a14',0,.4),.01,.003,p=(k*.14,-.02,k*.21)) for k in(-1,1)]
    tube([(-.33,.05,.30),(-.70,.10,.10),(-.74,.10,-.60),(-.30,.05,-1.15)],[.045,.04,.04,.045],le,10); torus((-.735,.1,-.2),.08,.022,br,(pi/2,0,0)); light((0,-1,1.1),1.2,'#b8ff4a'); return (.06,.28,.18)
def u69(): # The Long Cellar
    L=start(); sa=clothm('sash','#7a3440','#30101a','#f0a8a8'); wo=grain(M('td','#a87848','#4a2c16',0,.5,'#f0cc98',.9,cav='#0c0603',kind='wood',bump=.8,scale=5,wet=.3),(3,3,.35)); ir=L['iron']; st=M('stn','#8a9a98','#3a4a4c',0,.65,'#d0dcd8',.9,bump=.7,scale=6,wet=.3); glo=lum('#ffb340',2.2,'#ffe8a0')
    for z,r in((.13,.105),(0,.12),(-.13,.105)): tube([(math.cos(a)*1.05,math.sin(a)*.84,z+.035*math.sin(a*5+z*9)) for a in np.linspace(-pi/2+.46,1.5*pi-.46,56)],r,sa)
    y=-.95; W_=.44; 
    # a stone frame let into the front, the hatch up, steps going down and a light at the bottom
    for i in range(12):
        a=i; side=i//3; t=(i%3-1)*.31; p={0:(t,.50),1:(.50,-t),2:(-t,-.50),3:(-.50,t)}[side]; o=plate([(-.145,-.09),(.145,-.09),(.145,.09),(-.145,.09)],st,.14,.03); rough(o,.02,5,i); xf(o,(p[0],y,p[1]),(0,0 if side%2==0 else pi/2,0))
    [xf(plate([(-.10,-.10),(.10,-.10),(.10,.10),(-.10,.10)],st,.15,.03),(x,y,z)) for x in(-.5,.5) for z in(-.5,.5)]; plate([(-.42,-.42),(.42,-.42),(.42,.42),(-.42,.42)],M('hole','#3a2410','#0a0604',0,.9,emit='#ff9a30',estr=.10),.02,.01,p=(0,y+.34,0))
    for i in range(5): k=1-.13*i; plate([(-.36*k,-.045),(.36*k,-.045),(.36*k,.045),(-.36*k,.045)],wo,.07,.015,p=(0,y-.02+.075*i,-.32+.135*i),rot=(.0,0,0))
    ball((.0,y+.26,.30),.09,glo,s=(1,.5,1.2)); light((0,y+.02,.28),1.6,'#ffb340'); light((0,y-.5,.0),1.0,'#ffb340')
    with group(Matrix.Translation(V3((-.44,y-.10,0)))@Matrix.Rotation(math.radians(-118),4,'Z')@Matrix.Translation(V3((.44,0,0)))):
        for i in range(4): plate([(-.40+.205*i,-.42),(-.21+.205*i,-.42),(-.21+.205*i,.42),(-.40+.205*i,.42)],wo,.045,.015)
        [plate([(-.42,-.06),(.40,-.06),(.40,.06),(-.42,.06)],ir,.065,.015,p=(0,0,z)) for z in(-.24,.24)]; [rivet((x,s*.08,z),.026,ir,(0,s,0)) for x in(-.3,-.1,.1,.3) for z in(-.24,.24) for s in(-1,1)]; torus((.28,.11,0),.09,.022,ir,(pi/2,0,0)); torus((.28,-.11,0),.09,.022,ir,(pi/2,0,0))
    for i,(a,c) in enumerate(((-.62,'#5fe0b7'),(-.28,'#9be36b'),(-2.75,'#ffb347'))): q=vial((0,0,0),c,.60,.115,L,(0,0,0),1.6,0); mm=Matrix.Translation(V3((math.cos(a)*1.20,math.sin(a)*1.0,.18))); [o.data.transform(mm) for o in q]; torus((math.cos(a)*1.17,math.sin(a)*.97,.0),.15,.032,L['leather'],(0,0,a))
    [weed([(.72,-.74,-.08),(.80+.1*k,-.86,-.42),(.74+.1*k,-.84,-.78),(.84+.14*k,-.84,-1.10)],.13,sa,k) for k in(-1,1)]; ball((.72,-.74,.0),.16,sa,s=(1,.8,1)); return (.30,0,.10)
def u70(): # Bill of Lading
    L=start(); pa=sheetm('bl','#e8d8b0','#a08450','#2a3a34',10); gr=M('gwax','#2f9a5a','#0c3a20',0,.18,'#a8ffc0',.7,cav='#02140a',bump=.2,scale=5,wet=.8,sss=.1); wo=grain(M('bar','#b07c48','#5a3418',0,.45,'#f0d0a0',.9,kind='wood',bump=.7,scale=9,wet=.4),(3,3,.35)); ir=L['iron']; neck('rope',L)
    # rolled tight, tied and sealed twice
    with group(T_((0,-.06,-.42),(0,-22,0))):
        lathe([(0,-.80),(.21,-.80),(.235,-.78),(.235,.78),(.21,.80),(0,.80)],pa,64,(0,0,0),(0,pi/2,0)); [lathe([(r,-.02),(r+.018,-.02),(r+.018,.02),(r,.02)],pa,48,(s*.80,0,0),(0,pi/2,0)) for s in(-1,1) for r in(.05,.10,.15,.20)]; plate([(-.78,0),(.78,0),(.80,.12),(.4,.16),(-.1,.13),(-.76,.15)],pa,.012,.006,p=(0,-.24,-.02),rot=(.35,0,0))
        [torus((x,0,0),.25,.026,M('rib%d'%i,'#b82c34','#5a0c14',0,.5),(0,pi/2,0)) for i,x in enumerate((-.36,-.30,.30,.36))]
        for x in(-.33,.33): skin([ball((x,-.27,-.02),.17,s=(1,.35,1)),*[ball((x+math.cos(a)*.15,-.26,-.02+math.sin(a)*.15),.06,s=(1,.5,1)) for a in(.4,1.9,3.2,4.6,5.5)]],gr,.012,3); torus((x,-.33,-.02),.105,.016,gr,(pi/2,0,0)); [tube([(x-.05,-.34,-.02+q),(x+.05,-.34,-.02-q)],.016,gr,8) for q in(-.05,.05)]
    tube([(0,0,.30),(-.04,-.1,.12),(-.06,-.18,-.16)],.03,L['dleather'])
    # and two of the two hundred
    for x,z,s,l in((-.30,-1.24,.27,.30),(.26,-1.08,.23,.2)):
        chain([(x*.8,-.10,z+s*1.1+l),(x,-.08,z+s*1.1)],.12,L['gold'],.018); lathe([(0,-1.0),(.62,-1.0),(.80,-.45),(.85,0),(.80,.45),(.62,1.0),(0,1.0)],wo,24,(x,-.08,z),(0,0,0),(s,s,s)); [lathe([(r*s-.004,-.07*s),(r*s+.014,-.07*s),(r*s+.014,.07*s),(r*s-.004,.07*s)],ir,40,(x,-.08,z+q*s)) for q,r in((-.80,.70),(-.34,.84),(.34,.84),(.80,.70))]; ball((x,-.08-.86*s,z),.045,L['void'],s=(1,.4,1),seg=12)
    light((0,-1.2,-.4),.9,'#9be36b'); return (.06,0,.14)
def u71(): # The Back Stairs
    L=start(); le=M('sof','#5a6a78','#1e2832',0,.7,'#c0d0dc',.7,cav='#060a0e',bump=.5,scale=6,kind='cloth'); fe=M('felt','#d8cfc0','#8a7e6c',0,1,None,0,cav='#3a3024',bump=1,scale=18); fu=M('rab','#c8b8a0','#7a6a54',0,.95,None,0,bump=1,scale=20); wo=grain(M('stp','#8a5c36','#38200f',0,.45,'#e0b888',.9,cav='#0a0502',kind='wood',bump=.8,scale=5,wet=.3),(.35,3,3)); br=L['bronze']; b0=set(allmesh())
    foot(le,None,top=.62,sh=(.34,.30,.26,.27),toe=(.27,.28,.28,.22)); [xf(o,(0,0,0)) for o in[plate([(-.96,0),(-.86,.20),(-.62,.29),(-.30,.26),(.1,.21),(.5,.25),(.62,.13),(.62,-.13),(.5,-.25),(.1,-.21),(-.30,-.26),(-.62,-.29),(-.86,-.20)],fe,.11,.05,smooth=6,flat=.05,rot=(pi/2,0,0),p=(0,0,-.98))]]
    tube([(.27+math.cos(a)*.32,math.sin(a)*.32,.62+.02*math.sin(a*5)) for a in np.linspace(0,2*pi,30)],.085,fu); VO(L,(.27,0,.63),.25,(1,1,.2)); lathe([(.285,-.035),(.31,-.035),(.31,.035),(.285,.035)],L['dleather'],48,(.23,0,.02)); lathe([(.27,-.035),(.295,-.035),(.295,.035),(.27,.035)],L['dleather'],48,(.21,0,-.30)); [xf(plate([(-.06,-.055),(.06,-.055),(.06,.055),(-.06,.055)],br,.03,.015,holes=[[(-.03,-.028),(.03,-.028),(.03,.028),(-.03,.028)]]),(.12,-.31,z)) for z in(.02,-.30)]
    upd(); T=bvh([o for o in allmesh() if o not in b0]); stitches(drape(T,[(-.62,-.78),(-.50,-.60),(-.34,-.52)],.01),L['rope'],.05,.035,.012); boot_=[o for o in allmesh() if o not in b0]; far=[]
    for o in boot_: q=o.copy(); bpy.context.collection.objects.link(q); q.matrix_world=Matrix.Translation(V3((.62,.62,.46)))@o.matrix_world
    # three treads, worn hollow in the middle, and not one of them creaks
    for i in range(3):
        x0=-1.05+.62*i; z=-1.18+.46*(i-0)-.02; 
        for s_,p,h in((0,(x0+.55,.18,-1.14+.46*i-(.0)),.055),): o=plate([(-.40 if i else -.50,-.9),(.62,-.9),(.62,.9),(-.40 if i else -.50,.9)],wo,.055,.025,p=(x0+.45,.30 if i else .22,-1.16+.46*i),rot=(pi/2,0,0))
        if i: plate([(-.9,-.22),(.9,-.22),(.9,.18),(-.9,.18)],wo,.03,.012,p=(x0+.10,.30,-1.36+.46*i),rot=(0,0,pi/2))
    return (.16,0,.46)
def u72(): # Moth's Coat
    L=start(); cl_=M('mc','#a4aebc','#4c525e',0,.95,'#f4f0e4',.8,cav='#1c1a20',kind='cloth',bump=.7,scale=8); fu=M('mf','#e4dcc8','#988c78',0,1,None,0,cav='#3a342c',bump=1,scale=22); w1=wingm('#c8bca0','#6a5a48','#2a2220','#f0a040'); torso(L,cl_,.92); s=cloth([(-.35,.50),(-.7,.56),(-1.1,.72),(-1.5,.90)],cl_,8,.07,.30,5,sy=.70); s.modifiers[0].thickness=.045; sleeves(cl_,-.50,.88,.185,None); [torus((k*.86,-.20,-.52),.17,.055,fu,(.3,0,0)) for k in(-1,1)]
    # a ruff of moth fur
    rn=random.Random(5)
    for i in range(120): a=rn.uniform(0,2*pi); q=rn.uniform(0,1); r=.36+.14*q; p=V3((math.cos(a)*r*1.12,.05+math.sin(a)*r*.86,.86-.22*q)); d=V3((math.cos(a),math.sin(a)-.2,.35-.9*q)); tube([p,p+d*.10,p+d*.20+V3((0,0,-.04))],[.035,.03,.004],fu,6)
    VO(L,(0,.07,.86),.29,(1.05,.85,.35))
    # and it kept the wings
    for k in(-1,1):
        for (pts,rz,y) in (([(0,0),(.35,.30),(.95,.62),(1.42,.66),(1.40,.36),(1.12,-.10),(.70,-.32),(.25,-.22)],0,.42),([(0,.0),(.40,-.06),(.92,-.22),(1.12,-.58),(.92,-.98),(.52,-1.06),(.20,-.70),(.05,-.30)],0,.36)):
            P=[(k*x*1.0,z) for x,z in pts]; P=P if k>0 else P[::-1]; o=plate(P,w1,.022,.012,smooth=8,p=(k*.30,y,.36),rot=(0,0,k*-.28)); 
            for x,z in pts[2:6]: tube([(k*(.30+.05),y-.03,.36),(k*(.30+x*.45),y-.05+x*.0-.12*abs(x)*.0,.36+z*.45),(k*(.30+x*.92*.96),y-.03-.27*x*.96,.36+z*.95)],[.022,.014,.004],fu,6)
    for k in(-1,1):
        q=[(k*.12,-.10,1.00),(k*.26,-.18,1.22),(k*.46,-.24,1.38),(k*.66,-.24,1.36)]; tube(q,[.022,.018,.014,.006],fu,8); S_=spl([V3(p) for p in q],8); [tube([p,p+V3((k*.03,-.02,h*(.13-.004*i)))],[.010,.003],fu,5) for i,p in enumerate(S_[4:]) for h in(-1,1)]
    upd(); T=bvh([o for o in allmesh()]); [(lambda p:p and ball(p,.055,L['bone'],s=(1,.6,1),seg=18))(onf(T,.02,z,.02)) for z in(.42,.10,-.24)]; P=drape(T,[(.10,.56),(.12,.0),(.10,-.6),(.14,-1.42)],.015,12); tube(P,.022,fu,8); du=lum('#e8dcc0',1.2); [ball((rn.uniform(-1.4,1.4),-.3,rn.uniform(-1.6,-.6)),rn.uniform(.010,.022),du,seg=8) for i in range(16)]; light((0,-1.3,.2),.8,'#f0d8a0'); return (.06,0,.16)
def wingm(a,b,dk,eye):
    """powdery wing: bands across, an eye on each"""
    m=M('wing',a,b,0,.9,'#fff4dc',.6,cav=dk,bump=.4,scale=6,kind='cloth'); N,K,p=nodes(m); tc=N.new('ShaderNodeTexCoord'); sp=N.new('ShaderNodeSeparateXYZ'); K.new(tc.outputs['Object'],sp.inputs[0])
    def ma(op,x,y=0): n=N.new('ShaderNodeMath'); n.operation=op; [K.new(v,n.inputs[i]) if not isinstance(v,(int,float)) else setattr(n.inputs[i],'default_value',v) for i,v in enumerate((x,y))]; return n.outputs[0]
    def mx(f,c0,c1): n=N.new('ShaderNodeMix'); n.data_type='RGBA'; K.new(f,n.inputs[0]); K.new(c0,n.inputs[6]); n.inputs[7].default_value=rgb(c1); return n.outputs[2]
    ax=ma('ABSOLUTE',sp.outputs[0]); no=N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=5; K.new(tc.outputs['Object'],no.inputs[0]); r=ma('SQRT',ma('ADD',ma('POWER',ax,2),ma('POWER',ma('SUBTRACT',sp.outputs[2],.3),2))); w=ma('SINE',ma('ADD',ma('MULTIPLY',r,15),ma('MULTIPLY',no.outputs['Fac'],5))); col=p.inputs['Base Color'].links[0].from_socket; col=mx(ma('MULTIPLY',ma('GREATER_THAN',w,.55),.55),col,dk)
    for ex,ez,q in((1.12,.68,.13),(.98,-.28,.15)):
        d=ma('SQRT',ma('ADD',ma('POWER',ma('SUBTRACT',ax,ex),2),ma('POWER',ma('SUBTRACT',sp.outputs[2],ez),2))); col=mx(ma('LESS_THAN',d,q*1.35),col,dk); col=mx(ma('LESS_THAN',d,q),col,eye); col=mx(ma('LESS_THAN',d,q*.55),col,'#0c0a10'); col=mx(ma('LESS_THAN',d,q*.2),col,'#fff8e0')
    K.new(col,p.inputs['Base Color']); return m
def u73(): # Sexton's Spade
    L=start(); ir=M('spd','#8a989e','#3a464c',1,.32,'#ffffff',1,cav='#04080a',grime='#7a4a2a',gamt=.45,kind='hammer',bump=.35,scale=5); wo=L['wood']; br=M('bell','#e8a83e','#80501a',1,.22,'#fff0b8',1,cav='#140a02',grime='#2f9c88',gamt=.25,bump=.2,scale=5); ea=M('ea','#5a4230','#241710',0,.95,None,0,bump=1,scale=9); vi=lum('#8a3cff',2.4,'#c08cff')
    tube([(0,0,-.55),(.02,0,.2),(-.01,0,.95),(0,0,1.42)],[.085,.078,.08,.085],wo,20); lathe([(.095,0),(.12,.02),(.115,.42),(.10,.50)],ir,40,(0,0,-.72)); tube([(-.34,0,1.50),(-.12,0,1.50),(.12,0,1.50),(.34,0,1.50)],[.085,.075,.075,.085],wo,20); torus((0,0,1.40),.10,.035,ir); [torus((k*.34,0,1.50),.085,.02,ir,(0,pi/2,0)) for k in(-1,1)]
    # blade worn to a curve on one side by fifty years of the same foot
    o=plate([(-.46,.56),(-.20,.62),(.20,.62),(.46,.56),(.47,.10),(.42,-.34),(.24,-.62),(-.04,-.74),(-.26,-.60),(-.40,-.26),(-.46,.12)],None,.045,.04,smooth=5,p=(0,0,-1.12)); sb=o.modifiers.new('s','SUBSURF'); sb.subdivision_type='SIMPLE'; sb.levels=3; act(o); bpy.ops.object.modifier_apply(modifier='s'); 
    for v in o.data.vertices: v.co.y+=.30*(v.co.x/.46)**2*-.5+.06*math.exp(-(v.co.x/.10)**2)*-(v.co.z>-1.0)
    o.data.materials.clear(); o.data.materials.append(ir); sharp(o,40); [tube([(k*.10,-.06,-.52),(k*.45,-.13,-.55)],.035,ir,8) for k in(-1,1)]; [rivet((0,-.12,z),.032,L['bronze']) for z in(-.34,-.56)]
    skin([ball((-.10+.13*i,-.10-.03*(i%2),-1.72+.05*(i-1.5)**2),.12,s=(1,.6,.7)) for i in range(4)]+[ball((.0,-.08,-1.60),.12,s=(1.3,.5,.8))],ea,.02,2,.03,8)
    # so they would hear it if he had buried one too early
    twist([(.30,-.04,1.44),(.36,-.10,1.20),(.42,-.14,1.02)],.028,L['rope'],6); clapbell(L,br,(.42,-.14,.92),.50,(0,-14,0),.26); arcs((.56,.50),(.42,.56),-.75,.55,vi,-.14,.018); wrap([(0,0,.85),(0,0,1.18)],[.085,.085],L['rope'],8,.028); light((.5,-.8,.5),1.2,'#b57bff'); light((-.2,-.9,-1.1),.8,'#b57bff'); return (.06,.34,.24)
def u74(): # Sunday Best
    L=start(); wo_=M('wool','#3a3a4c','#14141e',0,.75,'#9a9ac0',.7,cav='#020206',kind='cloth',bump=.6,scale=8); sh=clothm('shirt','#f4f0e4','#c0b8a4'); pu=clothm('tie','#7a4ab8','#2e1656','#d8b8ff'); go=L['gold']; hw=L['wood']; wf=M('lily','#fffaf0','#e0e0c8',0,.4,sss=.2,bump=.1); gr=M('stem','#4f8a4a','#1c3c1c',0,.5)
    torso(L,wo_,.98); [tube([(k*.24,.06,-.6),(k*.27,.04,-1.1),(k*.29,.02,-1.6),(k*.30,.0,-2.02)],[.27,.25,.225,.235],wo_,20) for k in(-1,1)]; [tube([(k*.24,-.20,-.95),(k*.275,-.205,-1.5),(k*.29,-.235,-2.0)],.014,clothm('cr','#6a6a88','#2a2a3a'),6) for k in(-1,1)]; s=cloth([(-.35,.52),(-.62,.55),(-.90,.60),(-1.06,.63)],wo_,5,.035,.0,5,sy=.72); s.modifiers[0].thickness=.05; sleeves(wo_,-.66,.86,.20,sh,hang=-.04)
    plate([(-.20,.42),(.20,.42),(.10,-.10),(0,-.34),(-.10,-.10)],sh,.05,.02,p=(0,-.47,.34),rot=(-.10,0,0)); [plate([(k*.02,-.44),(k*.36,.02),(k*.44,.18),(k*.34,.20),(k*.40,.34),(k*.20,.46)][::k],wo_,.045,.022,p=(0,-.53,.34),rot=(-.08,0,k*.12)) for k in(-1,1)]
    [plate([(0,.10),(k*.20,.16),(k*.18,-.02),(k*.04,-.06)][::k],sh,.03,.012,p=(0,-.50,.74),rot=(-.3,0,0)) for k in(-1,1)]; ball((0,-.58,.64),.075,pu,s=(1,.7,1)); [plate([(0,.02),(k*.19,.11),(k*.20,-.11)][::k],pu,.035,.018,p=(0,-.58,.64)) for k in(-1,1)]
    shell([(.70,.44,.34,.06),(.86,.36,.30,.08),(.98,.33,.28,.10)],sh,arc=(-pi/2+.35,1.5*pi-.35),th=.035,seg=50); VO(L,(0,.08,.90),.27,(1,.85,.3)); upd(); T=bvh(allmesh()); [(lambda p:p and lathe([(0,-.02),(.055,-.02),(.06,.02),(0,.03)],go,20,p,(pi/2,0,0)))(onf(T,.03,z,.02)) for z in(-.12,-.38)]
    # still on its hanger, with the flower for it, and the label with somebody else's hour on it
    tube([(-.60,.10,.76),(-.3,.12,.92),(0,.12,1.02),(.3,.12,.92),(.60,.10,.76)],.05,hw,10); tube([(0,.12,1.02),(0,.12,1.26),(.13,.12,1.38),(.05,.12,1.54),(-.12,.12,1.46)],.026,L['steel'],8); f=V3((.36,-.62,.42)); [xf(plate([(0,0),(.055,.09),(0,.22),(-.055,.09)],wf,.015,.008,smooth=4),tuple(f),(-.5,a,0)) for a in np.linspace(0,2*pi,7)[:-1]]; ball(f+V3((0,-.05,0)),.045,lum('#ffd860',1.4),s=(1,.6,1),seg=14); tube([f,f+V3((-.02,-.02,-.16)),f+V3((.03,-.02,-.30))],.016,gr,8)
    p=onf(T,-.30,.22,.02); plate([(-.12,-.02),(.12,-.02),(.10,.10),(.03,.05),(-.02,.13),(-.08,.05)],pu,.025,.01,p=p); tube([(.80,-.30,-.80),(.86,-.36,-.95)],.012,L['rope'],6); plate([(-.12,-.18),(.12,-.18),(.12,.12),(0,.20),(-.12,.12)],sheetm('tag','#f0e2bc','#b89c66','#2a2a38',14),.018,.008,p=(.88,-.38,-1.12),rot=(0,.16,0)); light((0,-1.2,.3),.8,'#c8a0ff'); return (.08,0,.20)
def u75(): # Ferryman's Coin
    L=start(); bk=M('blkc','#4a5260','#14181f',1,.26,'#d8e8f8',1,cav='#010204',grime='#2f6a64',gamt=.25,bump=.3,scale=5); sv=M('sv','#c2ccd6','#4e5c6a',1,.28,'#ffffff',1,grime='#1a2430',gamt=.4,bump=.2); vi=lum('#8a3cff',2.4,'#c08cff'); neck('chain',L,sv); c=V3((0,-.06,-.52))
    with group(Matrix.Translation(c)@Matrix.Rotation(math.radians(10),4,'Z')):
        lathe([(0,-.075),(.70,-.075),(.76,-.05),(.77,0),(.76,.05),(.70,.075),(.64,.075),(.62,.045),(.0,.045)],bk,96,(0,0,0),(pi/2,0,0)); torus((0,-.075,0),.70,.028,bk,(pi/2,0,0),seg=90); [ball((math.cos(a)*.645,-.06,math.sin(a)*.645),.020,sv,seg=8) for a in np.linspace(0,2*pi,49)[:-1]]
        # the boat, the man, his pole, and the far lamp
        skin([tube([(-.40,-.08,.02),(-.30,-.09,-.12),(0,-.10,-.17),(.30,-.09,-.12),(.42,-.08,.06)],[.02,.07,.085,.07,.02])],sv,.012,2); tube([(-.42,-.09,.04),(-.28,-.12,-.07),(0,-.14,-.10),(.28,-.12,-.07),(.44,-.09,.08)],.018,bk,8); skin([tube([(-.06,-.10,-.10),(-.07,-.12,.10),(-.05,-.11,.24)],[.10,.075,.04]),ball((-.045,-.11,.29),.060)],sv,.011,2); tube([(-.02,-.13,.14),(.10,-.14,.17)],.022,sv,8); tube([(.16,-.14,.44),(.08,-.14,.10),(-.02,-.13,-.34)],.013,sv,8); tube([(.34,-.08,.0),(.34,-.10,.17)],.010,sv,6); ball((.34,-.11,.21),.036,vi,seg=14)
        for i in range(4): z=-.25-.085*i; w=.50*math.sqrt(1-((-z)/.62)**2); tube([(x,-.06,z+.018*math.sin(x*22+i*2)) for x in np.linspace(-w,w,26)],.013,sv if i%2 else vi,6)
        [ball((x,-.055,z),.014,vi,seg=8) for x,z in((-.34,.34),(-.18,.46),(.24,.44),(-.46,.16),(.44,.32))]
        # somebody bit it, to be sure
        cut_=[ball((.70+.05*math.cos(q),-.0,.44+q*.12),.075) for q in(-.8,.2)]; b=[o for o in bpy.data.objects if o.type=='MESH' and len(o.data.vertices)==96*9]; [cut(b[0],q) for q in cut_] if b else [bpy.data.objects.remove(q) for q in cut_]
    torus((0,-.02,.29),.085,.03,sv,(0,pi/2,0)); light((.3,-.8,-.3),1.6,'#a87cff'); weed([(-.46,-.18,-1.02),(-.52,-.24,-1.26),(-.42,-.22,-1.48)],.06,L['kelp'],2); barnacles((-.44,-.16,-.98),.11,7,L['barn'],(-.2,-1,0),.045,3); return (.05,0,.10)
def u76(): # The Parish Register
    L=start(); cv=M('cov','#3c3444','#120e18',0,.38,'#a898c0',.9,cav='#020104',kind='leather',bump=.6,scale=5,wet=.5,grime='#4a6a60',gamt=.25); pg=script(M('pg','#e6d6ac','#8a7448',0,.8,'#fff4d0',.6,cav='#3a2a14',bump=.5,scale=5,kind='cloth'),'#2a2434',12,2,.40); br=L['bronze']; vi=lum('#8a3cff',2.4,'#c08cff')
    # drowned and dried so often it will not shut
    n=30; V=[];F=[]
    for i in range(n+1):
        t=i/n-.5
        for j in range(29): u=j/28; y=-.34+.68*u; b=(1-(2*u-1)**2); V.append((.60+.08*b+.022*math.sin(j*2.7+i*.35)+.02*math.sin(i*.8+j*.5),y*(1+.14*math.sin(i*.5)*.5+.18*math.cos(t*3)*1.0),t*1.86+.05*b*(1 if t>0 else -1)*(abs(t)>.42)))
    for i in range(n+1):
        for j in range(29): x,y,z=V[i*29+j]; V.append((-.62,y,z))
    k=(n+1)*29; F=[(i*29+j,i*29+j+1,(i+1)*29+j+1,(i+1)*29+j) for i in range(n) for j in range(28)]+[(k+i*29+j,k+(i+1)*29+j,k+(i+1)*29+j+1,k+i*29+j+1) for i in range(n) for j in range(28)]+[(i*29+q,(i+1)*29+q,k+(i+1)*29+q,k+i*29+q) for i in range(n) for q in(0,28)]+[(q*29+j,q*29+j+1,k+q*29+j+1,k+q*29+j) for j in range(28) for q in(0,n)]; obj(V,F,pg,50)
    for s in(-1,1):
        o=plate([(-.70,-1.02),(.74,-1.02),(.74,1.02),(-.70,1.02)],cv,.05,.03,p=(0,s*.44,0)); sb=o.modifiers.new('s','SUBSURF'); sb.subdivision_type='SIMPLE'; sb.levels=3; act(o); bpy.ops.object.modifier_apply(modifier='s')
        for v in o.data.vertices: v.co.y+=s*(.09*math.cos(v.co.z*1.4)-.05)+.03*noise.noise(v.co*2.2)
        sharp(o,40)
    lathe([(.42,-1.02),(.47,-1.0),(.47,1.0),(.42,1.02)],cv,40,(-.66,0,0),(0,0,0),(.42,1.12,1)); [torus((-.67,0,z),.50,.035,cv,s=(.42,1.10,1)) for z in(-.66,-.22,.22,.66)]
    F0=-.56; [plate([(0,0),(kx*.26,0),(0,kz*.26)][::kx*kz],br,.035,.015,p=(x,F0-.0,z)) for x,z,kx,kz in((.76,1.04,-1,-1),(.76,-1.04,-1,1),(-.70,1.04,1,-1),(-.70,-1.04,1,1))]; upd(); T=bvh(allmesh())
    # an arch and a line under it, pressed in the leather
    tube(drape(T,[(-.20,.06),(-.20,.42),(-.12,.60),(.03,.68),(.18,.60),(.26,.42),(.26,.06)],.012,8),.026,br,8); tube(drape(T,[(-.30,.04),(.36,.04)],.012,10),.026,br,8); tube(drape(T,[(-.12,-.05),(-.12,-.16)],.012,4),.02,br,8); tube(drape(T,[(.34,-.05),(.34,-.16)],.012,4),.02,br,8); light((.03,-.9,.35),.6,'#a87cff')
    # rope both ways, and the knot nobody has undone
    for z in(-.42,): twist([V3(p) for p in girdle(T,(0,0,z),(0.06,0,1),.055,40)],.062,L['rope'],22,3,3)
    twist([V3(p) for p in girdle(T,(-.34,0,0),(1,0,.0),.055,44)],.062,L['rope'],28,3,3); q=onf(T,-.34,-.42,.13); twist([q+V3(p) for p in((-.14,.02,.10),(.04,-.06,.13),(.13,-.02,-.02),(-.02,-.08,-.12),(-.14,0,-.02),(.02,-.10,.06),(.16,-.04,.10))],.055,L['rope'],6,3,8); twist([q+V3((.08,-.04,-.06)),q+V3((.20,-.10,-.36)),q+V3((.14,-.06,-.66))],.045,L['rope'],6)
    # still writing: one line of it is lit, and a ribbon keeps the place
    [tube([(.70+.02,-.20+.40*a,z+.01*math.sin(a*30)) for a in np.linspace(.0,1,12)],.012,vi,6) for z in(.30,.24)]; weed([(.10,-.30,-.98),(.16,-.42,-1.18),(.08,-.40,-1.40),(.18,-.38,-1.58)],.07,M('rb','#7a4ab8','#2e1656',0,.4,'#d8b8ff',.8),2); light((1.2,-.3,.3),1.0,'#a87cff'); barnacles((.50,-.58,-.80),.14,8,L['barn'],(0,-1,0),.045,3); salt((-.55,-.55,.86),.15,10,L['salt'],.045,4); return (.12,0,-.55)
OPT=dict(u58=dict(bloom=.5),u60=dict(bloom=.5),u66=dict(bloom=.5),u67=dict(bloom=.45),u74=dict(k=1.15),u72=dict(k=.9),u71=dict(k=1.1))
if __name__=='__main__':
    a=sys.argv[1:]; q='-q' in a; fin='final' in a; os.makedirs('/tmp/v5/item',exist_ok=True); A='/home/claude/gravetide/assets/item'
    for k in [x for x in a if x[0]=='u']:
        t=time.time()
        try:
            R.seed(5); _l.FILL=1; r=globals()[k](); o=dict(OPT.get(k,{})); b=o.pop('bloom',.32); sat=o.pop('sat',1.12); o.setdefault('k',.95); _l.shoot(k,r,px=300 if q else 448,samples=12 if q else 32,**o)
            with open('/tmp/render.lock','w') as l: fcntl.flock(l,fcntl.LOCK_EX); (os.environ.get('AAA','1')=='1' and __import__('aaa').go()); bpy.ops.render.render(write_still=True)
            post.finish(f'{kit.OUT}/{k}.png',f'/tmp/v5/item/{k}.webp',384,bloom=b,fill=.885 if b else .9,sat=1.0,rim=0)
            if fin: import shutil; shutil.copy(f'/tmp/v5/item/{k}.webp',f'{A}/{k}.webp')
            print('OK',k,round(time.time()-t),flush=True)
        except Exception: print('FAIL',k,traceback.format_exc()[-700:],flush=True)
