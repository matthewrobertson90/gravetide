from blib import *
from uniq1 import VO,allmesh
from uniq2 import grab,along
def neck(kind,L,m=None):
    if kind=='chain': chain(NECK,.24,m or L['gold'],.042)
    elif kind=='rope': twist(NECK,.06,m or L['rope'],22,3,14)
    elif kind=='cord': tube(NECK,.035,m or L['dleather'])
    elif kind=='pearl': beads(NECK,.085,m or L['pearl'],25)
    torus((0,0,.33),.10,.045,L['gold'],(pi/2,0,0))
def u27(): # Gull's Eye
    L=start(); go=L['gold']; fe=M('fea','#eef2ee','#8fa0a6',0,.5,'#ffffff',.8,cav='#26343c',kind='cloth',bump=.4,scale=5); fb=M('feb','#39464e','#12181c',0,.5,'#a8b8c0',.8,kind='cloth',bump=.4,scale=5); ir=lum('#ffcf1f',3,'#fff6b8'); neck('chain',L)
    tube([(0,0,.29),(0,-.02,.12),(0,-.03,.0)],[.05,.045,.07],go); [tube([(0,0,.26),(k*.22,-.03,.18),(k*.42,-.04,-.02)],[.03,.035,.02],go) for k in(-1,1)]
    # two grey wings folded round one open eye
    for k in(-1,1):
        for i in range(7):
            a=.95-.38*i; l=.72-.03*abs(i-2)*2; m=fb if i in(0,1) else fe; o=plate([(0,-.05),(.18,-.12),(l*.75,-.10),(l,.02),(l*.72,.09),(.2,.08)],m,.035,.025,smooth=4); xf(o,(k*.26,.03+.02*i,-.30),(0,-a if k>0 else a-pi if 0 else -a,0)); 
            if k<0: o.data.transform(Matrix.Translation(V3((-.26,0,0)))@Matrix.Scale(-1,4,(1,0,0))@Matrix.Translation(V3((.26,0,0)))@Matrix.Identity(4)); 
    c=(0,-.10,-.30); lathe([(.36,0),(.41,.02),(.40,.09),(.34,.11)],go,64,c,(pi/2,0,0)); ball((0,-.10,-.30),.34,M('eye','#fff0a0','#e8a800',0,.1,None,0,wet=1,bump=0,emit='#ffc81f',estr=.9,scale=3),s=(1,.62,1)); torus((0,-.27,-.30),.20,.02,lum('#ff8a00',1.5),(pi/2,0,0)); 
    for i in range(18): a=2*pi*i/18; tube([(math.cos(a)*.17,-.29,-.30+math.sin(a)*.17),(math.cos(a)*.27,-.25,-.30+math.sin(a)*.27)],[.012,.004],lum('#ff9a10',1.6),6)
    # its pupil is the lightning it saw
    plate([(.05,.24),(-.10,-.02),(-.01,-.02),(-.07,-.25),(.11,.05),(.01,.05),(.09,.24)],L['void'],.02,.008,p=(0,-.325,-.30)); ball((-.12,-.31,-.17),.035,lum('#ffffff',3),seg=10); light((0,-.9,-.3),1.8,'#ffd23f')
    tube([(-.44,-.12,-.10),(-.2,-.20,.10),(.12,-.21,.12),(.46,-.12,-.04)],[.02,.05,.05,.02],fb)
    for x,l in((0,.52),(-.2,.36),(.2,.36)): torus((x,-.06,-.78+.06*abs(x)*3),.05,.018,go,(pi/2,0,0)); tube([(x,-.06,-.83+.06*abs(x)*3),(x*1.1+.04,-.09,-.83-l*.5),(x*1.15-.02,-.04,-.83-l)],[.075,.065,.006],L['bone']); torus((x,-.06,-.86+.06*abs(x)*3),.075,.02,go)
    return (.1,0,.26)
def u28(): # The Hollow Pearl
    L=start(); go=L['gold']; pe=M('bigp','#f8eef2','#cfc0dc',0,.12,None,0,cav='#5a4a78',camt=.6,bump=.02,scale=2,sss=.3,wet=1); vi=lum('#a266ff',2.8,'#f4e4ff'); neck('pearl',L)
    # shell of a pearl with one side broken in
    b=ball((0,0,-.34),.62,None,seg=72); cut(b,ball((0,0,-.34),.55,seg=48)); rn=random.Random(6); hole=[(.10+math.cos(a)*(.30+rn.uniform(-.07,.08)),-.36+math.sin(a)*(.32+rn.uniform(-.08,.07))) for a in np.linspace(0,2*pi,15)[:-1]]; cut(b,plate(hole,None,.6,.004,p=(0,-.7,0))); b.data.materials.clear(); b.data.materials.append(pe); sharp(b,40)
    # and somebody's rooms inside: a stair, a chair, the lamp left on
    ball((0,.10,-.34),.50,M('inner','#4a2a78','#1a0c30',0,.8,emit='#5a2ab0',estr=.35),s=(1,.7,1)); 
    for i in range(6): a=2.6+.42*i; plate([(-.11,-.018),(.11,-.018),(.11,.018),(-.11,.018)],go,.09,.012,p=(.08+math.cos(a)*.22,-.30+.03*i,-.62+.09*i),rot=(0,0,a*.5))
    tube([(.27,-.32,-.58),(.27,-.32,-.18)],.014,go); ball((.27,-.33,-.12),.065,vi,seg=20); lathe([(.09,0),(.03,.08),(0,.08)],go,20,(.27,-.33,-.09)); light((.12,-.42,-.2),2.2,'#a266ff'); light((.1,-1.0,-.3),1.0,'#a266ff')
    for p,s_,r in(((.60,-.42,-.72),.09,1),((.70,-.35,-.50),.06,2),((.48,-.55,-.92),.055,3)): xf(plate([(-1,-.5),(.3,-1),(1,.2),(.1,.9)],pe,.3,.15),p,(r,.4,r*2),(s_,)*3)
    # claw setting, a crab long since moved out
    for k in(-1,1):
        tube([(0,.1,.30),(k*.46,.02,.20),(k*.72,-.05,-.22),(k*.60,-.22,-.62)],[.06,.075,.07,.015],go); tube([(k*.70,-.04,-.20),(k*.86,-.02,-.55),(k*.66,-.12,-.98)],[.05,.05,.01],go); torus((k*.71,-.05,-.22),.085,.02,go,(pi/2,0,0))
    lathe([(.20,0),(.22,.03),(.10,.12),(0,.13)],go,24,(0,0,.20)); ball((0,-.05,-1.08),.10,L['pearl']); torus((0,-.05,-.99),.05,.02,go,(pi/2,0,0)); tube([(0,-.05,-1.17),(0,-.05,-1.34)],[.03,.004],go)
    return (.08,0,.16)
def u29(): # Not Out
    L=start(); go,co=L['bronze'],L['coral']; neck('rope',L)
    # a coral cage grown round a flame that will not go out, though it is dripping wet
    for i in range(7):
        a=2*pi*i/7+.2; f=lambda r,z,t=0:(math.cos(a+t)*r,math.sin(a+t)*r,z); tube([f(.12,-.92),f(.40,-.78),f(.52,-.42,.1),f(.46,-.05,.2),f(.24,.18,.3),f(.05,.24)],[.09,.085,.07,.06,.05,.04],co); 
        tube([f(.52,-.42,.1),f(.70,-.24,.25),f(.74,.02,.2)],[.055,.04,.008],co); tube([f(.44,-.66),f(.66,-.70,-.2),f(.78,-.56,-.25)],[.055,.035,.008],co)
    lathe([(0,0),(.18,.0),(.22,.06),(.15,.12),(0,.13)],go,24,(0,0,-.98)); lathe([(.0,0),(.13,.0),(.16,.06),(.06,.13)],go,24,(0,0,.18)); lathe([(0,0),(.13,0),(.13,.18),(0,.2)],M('wax','#f4e6c8','#c8a870',0,.4,sss=.4,wet=.4),20,(0,0,-.86)); flame((0,0,-.68),.78,.19,'#ff7a22','#fff4c0',seed=2); light((0,-.5,-.3),2.6,'#ff8a3a'); light((0,-1.2,-.3),1.6,'#ff8a3a'); light((0,.4,-.2),2,'#ff8a3a')
    se=water('#1a8fb0','#e8ffff',.3); [tube([(x,-.40,z),(x,-.42,z-.12),(x,-.42,z-.18)],[.008,.03,.045],se) for x,z in((-.22,-.80),(.14,-.86),(.34,-.70))]; [ball((x,-.42,z),.035,se,s=(1,1,1.4),seg=12) for x,z in((-.21,-1.18),(.15,-1.30))]
    barnacles((-.20,-.30,-.88),.12,7,L['barn'],(-.3,-1,0),.05,3); lathe([(.06,-.02),(.075,0),(.0,-.26)],L['bone'],14,(0,0,-1.02)); return (.1,0,.2)
def u52(): # Mourning Tide
    L=start(); sv=M('sv','#c2ccd6','#4e5c6a',1,.28,'#ffffff',1,grime='#1a2430',gamt=.4,bump=.2); jet=M('jet','#1c2230','#080a12',0,.12,'#7f8cb0',.8,wet=1,bump=.05); li=lum('#9ab0ff',2.8,'#ffffff'); rb=clothm('rib','#2a3150','#0c1020','#8a9adf',rough=.4)
    neck('pearl',L,M('blkp','#5a6480','#1c2236',0,.14,None,0,wet=1,bump=0))
    # black ribbon bow, oval locket, a wave of hair behind glass, and what has been falling ever since
    for k in(-1,1): o=weed([(0,-.10,.26),(k*.24,-.16,.44),(k*.52,-.12,.40),(k*.50,-.10,.20),(k*.24,-.14,.16),(0,-.10,.24)],.10,rb,k); weed([(0,-.10,.24),(k*.20,-.14,.02),(k*.46,-.10,-.10),(k*.60,-.08,-.34)],.10,rb,k+3)
    ball((0,-.18,.25),.09,rb,s=(1,.8,1.1)); lathe([(.37,-.02),(.44,0),(.45,.07),(.38,.11)],sv,64,(0,.0,-.30),(pi/2,0,0),(1,1,1.28)); lathe([(0,0),(.38,0),(.38,.04),(0,.05)],jet,48,(0,.0,-.30),(pi/2,0,0),(1,1,1.28)); [ball((math.cos(a)*.41,-.10,-.30+math.sin(a)*.525),.035,L['pearl'],seg=12) for a in np.linspace(0,2*pi,25)[:-1]]
    for i in range(4): # tide of hair
        o=.055*i; tube([(-.30+o*.3,-.06,-.52+o),(-.12,-.08,-.50+o),(.04,-.09,-.34+o),(.16,-.09,-.14+o*.8),(.10,-.09,-.02+o*.4),(-.02,-.09,-.06+o*.3),(.02,-.09,-.14+o*.2)],[.008,.022,.026,.024,.02,.014,.004],li if i==1 else sv,8)
    for i in range(3): tube([(-.32+.05*i,-.06,-.58-.05*i),(-.1,-.08,-.62-.05*i),(.12,-.08,-.56-.05*i),(.30-.04*i,-.06,-.62-.04*i)],[.006,.016,.016,.006],sv,8)
    light((0,-.9,-.3),1.3,'#9ab0ff')
    for x,l,r in((0,.30,.115),(-.24,.18,.075),(.24,.18,.075)): z=-.86+.35*abs(x); chain([(x,-.04,z),(x,-.04,z-l)],.085,sv,.013); xf(lathe([(0,-r*1.0),(r*.7,-r*.75),(r,0),(r*.62,r*.8),(r*.2,r*1.7),(0,r*2.1)],lum('#9ab0ff',1.8,'#ffffff') if x==0 else L['pearl'],28),(x,-.04,z-l-r*2.0))
    return (.1,0,.24)
def u53(): # Needle and Thread
    L=start(); bo=L['bone']; tn=M('tanned','#c08a5a','#6e4226',0,.5,'#f0cc98',.7,kind='leather',scale=7,bump=.4,wet=.2); bk=M('gut','#e8c22e','#8c6a08',0,.4,wet=.4,bump=.3,scale=16); wd=lum('#d81226',1.5,'#ff4048'); neck('cord',L)
    # a little pad of hide that keeps being opened and closed
    o=skin([ball((0,.06,-.30),.52,s=(1.0,.34,1.18)),ball((0,.05,.04),.3,s=(1.1,.4,.8))],None,.022,5,.03,4); upd(); T=bvh(o); W=[(-.10,.12),(.03,-.10),(-.08,-.34),(.05,-.58),(-.02,-.78)]
    P=drape(T,W,.02,10); cut(o,skin([tube(P,[.02]+[.055]*(len(P)-2)+[.02],None)],None,.02,2)); o.data.materials.clear(); o.data.materials.append(tn); sharp(o,60); tube([p+V3((0,.05,0)) for p in P],[.01]+[.05]*(len(P)-2)+[.01],wd); light((0,-.9,-.3),1.6,'#ff3a4a')
    [tube([p+V3((k*.075,.0,0)) for p in P[1:-1]],.03,tn) for k in(-1,1)]; n=len(P)
    for i in range(3,n-10,4): p=P[i]; tube([p+V3((-.17,.02,.03)),p+V3((-.08,-.06,.01)),p+V3((.08,-.06,-.01)),p+V3((.17,.02,-.03))],.022,bk,8)
    # the needle, a filed tooth, halfway through the next stitch
    nd=[(-.62,-.10,-1.02),(-.30,-.28,-.84),(.10,-.34,-.62),(.52,-.24,-.38),(.80,-.10,-.10)]; tube(nd,[.008,.045,.062,.066,.05],bo,16); torus((.80,-.10,-.08),.075,.03,bo,(pi/2+.3,.5,0),(1,1,1.5))
    q=P[n-9]; tube([(.80,-.10,-.06),(.98,-.12,.16),(.92,-.16,.40),(.62,-.22,.38),(.50,-.28,.10),(.30,-.26,-.16),tuple(q+V3((.17,.0,.02)))],.022,bk,8); tube([(.80,-.08,-.06),(.96,-.05,-.22),(.90,-.05,-.50),(1.00,-.05,-.72)],.02,bk,8)
    for k in(-1,1): rivet((k*.32,-.12,.10),.05,L['gold']); tube([(0,.0,.30),(k*.18,-.05,.24),(k*.32,-.10,.12)],.026,L['gold'])
    [tube([(x,-.0,-.86+.2*abs(x)),(x*1.1,-.03,-1.0+.2*abs(x)),(x*1.1+.02,.0,-1.18+.3*abs(x))],[.05,.045,.005],bo) for x in(-.16,.06,.26)]
    tube([(-.02,-.14,-.82),(-.02,-.16,-.94)],[.012,.03],wd); return (.08,0,.18)
# ------------------------------------------------ rings
def u30(): # Band of the Second Tide
    L=start(); se=water('#1246a0','#cfe8ff',.20); sv=M('sv','#cfd8e0','#51626e',1,.24,'#ffffff',1,bump=.15); ye=lum('#ffe23a',3,'#ffffe8'); fo=M('foam','#ffffff','#c8e4f0',0,.5,None,0,cav='#4f88ba',bump=.8,scale=18,sss=.3)
    band(sv,.62,.115,1.4,.5)
    def wave(x0,h,k,r):
        P=[(x0-.55*k,0,.18),(x0-.38*k,0,.30+h*.35),(x0-.10*k,0,.32+h*.85),(x0+.22*k,0,.34+h),(x0+.44*k,0,.30+h*.80),(x0+.42*k,0,.28+h*.55),(x0+.28*k,0,.30+h*.50)]
        return [tube([(p[0],y*(1-.10*i),p[2]) for i,p in enumerate(P)],[r*1.5,r*1.4,r*1.1,r*.85,r*.6,r*.4,r*.12],None,14) for y in(-.17*k,0,.17*k)],P
    a,PA=wave(.10,.92,1.15,.155); b,PB=wave(-.42,.26,.62,.10); base=[tube([onband(t,.66,y=y) for t in np.linspace(.35,pi-.35,14)],[.06]+[.12]*12+[.06],None) for y in(-.12,.12)]
    skin(a+b+base,se,.020,7,.012,4,2); rn=random.Random(2)
    for P,k,n in((PA,1.15,9),(PB,.62,5)):
        for i,p in enumerate(spl([V3(q) for q in P[2:6]],4)):
            for y in np.linspace(-.24*k,.24*k,5): ball(p+V3((.02,y+rn.uniform(-.03,.03),.12*k+rn.uniform(-.03,.03))),rn.uniform(.025,.06)*k,fo,seg=10)
    # the storm that is carried between the first and the second
    bolt=[(.30,-.30,1.02),(.08,-.33,.86),(.20,-.34,.78),(-.10,-.34,.60),(.04,-.34,.52),(-.20,-.32,.36)]
    for p,q in zip(bolt,bolt[1:]): tube([p,q],[.034,.026],ye,8)
    tube([bolt[3],(-.30,-.34,.62),(-.40,-.32,.50)],[.022,.016,.004],ye,8); tube([bolt[1],(-.12,-.34,.92),(-.2,-.33,1.04)],[.02,.014,.004],ye,8); light((0,-.8,.6),2.4,'#ffe23a'); light((.1,.35,.6),1.5,'#ffe23a')
    for t in np.linspace(pi+.5,2*pi-.5,9): p=onband(t,.735); ball(p,.028,ye,seg=10)
    return (.14,.0,.5)
def u31(): # Gravedigger's Due
    L=start(); ir=L['dark']; go=M('coin','#ffca52','#8e5c14',1,.25,'#fff0b0',1,cav='#2a1804',bump=.15); vi=lum('#b06bff',2.8,'#f8ecff'); bo=L['bone']; band(ir,.62,.125,1.35,.5); torus((0,-.17,-.28),.62,.02,go,(pi/2,0,0)); [plate([(-.03,.05),(.03,.05),(.03,-.05),(-.03,-.05)],L['void'],.01,.005) if 0 else None]
    # a stack paid in advance, held down by three fingers of whoever paid it
    for i in range(6): rn=random.Random(i); xf(lathe([(0,-.04),(.38,-.04),(.40,-.025),(.40,.025),(.38,.04),(.32,.03),(0,.03)],go,40),(rn.uniform(-.05,.05),rn.uniform(-.04,.04),.46+.085*i),(rn.uniform(-.05,.05),rn.uniform(-.05,.05),i))
    top=.46+.085*5; c=lathe([(0,.0),(.40,.0),(.42,.02),(.42,.06),(.39,.08),(.34,.05),(0,.05)],go,48); xf(c,(.10,-.12,top+.24),(1.02,.10,0)); ce=V3((.10,-.12,top+.24)); q=Euler((1.02,.10,0)).to_matrix()
    skull(L,tuple(ce+q@V3((0,.0,.05))),.17,go,vi,False); light(tuple(ce+V3((0,-.6,.05))),1.6,'#b06bff')
    for k,(x,y) in enumerate(((-.42,-.18),(.44,-.16),(-.34,.30),(.38,.28))): s=1 if x>0 else -1; P=[(s*.42,y*.7,.22),(s*.58,y*1.2,.48),(s*.52,y*1.4,.80),(s*.30,y*1.15,.98)]; [pod(P[i],P[i+1],.06-.006*i,.05-.006*i,bo) for i in range(3)]; [ball(p,.066-.007*i,bo,seg=14) for i,p in enumerate(P[:3])]
    tube([(.70,-.10,-.50),(.82,-.12,.20),(.88,-.12,.62)],.03,L['wood']); xf(plate([(-.11,.10),(.11,.10),(.12,-.12),(0,-.24),(-.12,-.12)],L['steel'],.03,.02),(.69,-.10,-.66),(0,-.08,.2)); tube([(.80,-.12,.64),(.97,-.12,.62)],.03,L['wood'])
    [ball(onband(a,.62,y=-.18),.035,vi,seg=12) for a in(pi+.5,pi+.9,pi+1.3)]; salt(tuple(onband(pi+.75,.70,y=-.1)),.10,7,L['stone'],.035,3); return (.20,.0,.42)
def u32(): # King's Bad Luck
    L=start(); go=L['gold']; ru=gemmat('#ffd0a0','#ff3a18','#5a0808',g=2.6); st=L['steel']; fi=lum('#ff5a1f',3,'#ffe8a8'); band(go,.62,.12,1.35,.5)
    # his crown, upside down round the finger, with the reason still through it
    n=8
    for i in range(n): a=2*pi*i/n+.2; f=lambda r,z:(math.cos(a)*r,math.sin(a)*r,z); broken=i in(1,); tube([f(.40,.70),f(.44,.95),f(.52,1.08 if broken else 1.32)],[.075,.06,.05 if broken else .010],go); None if broken else ball(f(.53,1.36),.05,L['pearl'] if i%2 else ru,seg=14); ball(f(.43,.66),.05,ru if i%2 else L['pearl'],seg=12)
    lathe([(.36,.52),(.42,.50),(.45,.56),(.43,.74),(.39,.76)],go,64); torus((0,0,.52),.43,.03,go); torus((0,0,.76),.42,.026,go); lathe([(.16,.22),(.30,.36),(.40,.50),(.2,.5)],go,40)
    ball((0,0,.72),.33,ru,s=(1,1,.6),seg=14); light((0,-.1,1.15),2.2,'#ff5a1f'); light((0,-.9,.7),1.4,'#ff5a1f'); flame((.04,.05,.86),.60,.13,'#ff6a22',seed=3); flame((-.16,.05,.84),.42,.09,'#ff6a22',seed=2)
    M_=Matrix.LocRotScale(V3((-.06,-.36,.72)),Euler((.05,.88,0)),V3((.86,)*3)); n0=set(allmesh()); blade([(-1.15,-.02,.02,.01),(-.85,-.09,.09,.04),(0,-.12,.12,.05),(.6,-.13,.13,.05)],st,10,.6,.1,3,.4); tube([(-.34,0,.62),(-.12,-.02,.66),(.12,-.02,.66),(.34,0,.62)],[.04,.065,.065,.04],L['dark']); tube([(0,0,.66),(0,0,1.02)],.055,L['dleather']); ball((0,0,1.08),.085,go,seg=16); tube([(0,-.07,-1.0),(0,-.075,-.3)],.012,fi)
    [(o.data.transform(M_@o.matrix_world),setattr(o,'matrix_world',Matrix.Identity(4))) for o in set(allmesh())-n0]
    tube([(onband(a,.73,y=-.05)) for a in(-.5,-.62,-.72,-.85)],[.004,.022,.02,.004],fi,6); tube([(onband(a,.62,y=-.17-.0)) for a in(pi+.3,pi+.45,pi+.52,pi+.75)],[.004,.018,.02,.004],fi,6); return (.22,0,.36)
def u33(): # Slow River
    L=start(); st=L['stone']; se=water('#2a8fd8','#f2ffff',.30); ice=gemmat('#ffffff','#9fe0ff','#1f6aa8',g=2.8,cell=4); fo=lum('#bfeaff',2,'#ffffff')
    b=skin([torus((0,0,-.28),.62,.15,None,(pi/2,0,0),(1,1.45,1)),ball((-.18,.02,.48),.36,s=(1.2,.9,.75)),ball((.28,.05,.62),.27,s=(1.0,.9,1.0)),ball((.36,.08,.90),.16,s=(.9,.9,1.2))],st,.024,3,.09,3.2,3,True)
    upd(); T=bvh(b)
    # it comes down off the hill, goes once round the finger and takes its time
    P=[(.40,-.10,1.06),(.36,-.26,.88),(.18,-.34,.72),(-.10,-.40,.60),(-.30,-.38,.44),(-.46,-.34,.22),(-.62,-.26,.0),(-.72,-.20,-.28),(-.62,-.20,-.62),(-.34,-.20,-.86),(.02,-.20,-.95),(.38,-.20,-.84),(.64,-.18,-.56),(.72,-.16,-.22)]
    w=skin([tube(P,[.05,.08,.10,.12,.115,.11,.105,.10,.095,.09,.085,.075,.06,.02],None,14)],se,.018,3,.02,6,2); q=spl([V3(p) for p in P],6)
    for i,(o1) in enumerate((-.03,.035)): tube([p+V3((o1*1.4,-.095,o1)) for p in q[2:-10:3]],[.004]+[.012]*(len(q[2:-10:3])-2)+[.004],fo,6)
    rn=random.Random(3)
    for i in range(12): g=gemcut('kite',ice,1,.5,.4,8,rand=.7,seed=i); l=rn.uniform(.10,.26); xf(g,(0,0,0),(0,0,0),(l*.4,l*.4,l)); a=rn.uniform(-.9,.9); along(g,(math.sin(a),-.1,math.cos(a)),(.10+.52*math.sin(a),.02-.1*rn.random(),.62+.42*math.cos(a)))
    # a bridge, one lit house, no hurry
    tube([(-.44,-.50,.36),(-.34,-.56,.55),(-.16,-.56,.62),(.04,-.50,.56)],.028,L['wood']); tube([(-.40,-.30,.44),(-.30,-.36,.62),(-.12,-.38,.70),(.06,-.34,.66)],.028,L['wood']); [tube([(x,-.57,z),(x+.04,-.36,z+.07)],.022,L['wood'],6) for x,z in((-.36,.52),(-.27,.58),(-.18,.61),(-.09,.60),(0,.57))]
    plate([(-.09,-.08),(.09,-.08),(.09,.06),(0,.16),(-.09,.06)],L['wood'],.08,.012,p=(-.40,-.05,.82)); ball((-.40,-.15,.81),.034,lum('#ffd98a',3),seg=10); light((-.1,-1,.4),1.4,'#9fe0ff'); return (.18,0,.36)
def u54(): # Undertow Loop
    L=start(); sv=M('dsv','#7f9aa4','#22363e',1,.26,'#e8ffff',1,grime='#1f6a60',gamt=.4,bump=.25); se=water('#04485a','#48c8bc',.12); fo=lum('#8ffff0',2.2,'#ffffff'); bo=M('pale','#dcecea','#7fa6a8',0,.4,'#ffffff',.6,cav='#0e3a40',sss=.2,wet=.5)
    band(sv,.62,.115,1.35,.5)
    # a whirlpool where the stone should be
    prof=[(.10,-.02),(.18,.16),(.34,.32),(.54,.42),(.62,.44),(.60,.36),(.42,.22),(.26,.02),(.14,-.12)]; o=lathe(prof,M('deep','#12808c','#03262f',0,.12,'#9ff8ea',.6,cav='#010809',bump=.15,scale=4,wet=1,emit='#0a6a78',estr=.12),96,(0,0,.38)); rough(o,.05,3,2)
    for j in range(5):
        P=[]
        for t in np.linspace(0,1,34): r=.60-.52*t; a=2*pi*j/5+t*5.2; z=float(np.interp(r,[.10,.18,.34,.54,.62],[-.02,.16,.32,.42,.44])); P.append((math.cos(a)*r,math.sin(a)*r,.38+z+.012))
        tube(P,[.008]+[.022]*31+[.012,.004],fo,6)
    ball((0,0,.36),.12,L['void']); light((0,0,.85),1.6,'#5ffff0'); light((0,-.9,.7),1.0,'#5ffff0')
    # hands first
    for a,s,t in((-1.9,.27,.5),(-1.1,.33,.35),(-.2,.25,.5),(2.6,.27,.45),(1.4,.24,.4)): grab(lambda:hand(bo,curls=[.5,.35,.45,.6],spread=1.5,seg=True,wrist=.75),(math.cos(a)*.40,math.sin(a)*.40,.90),(-.30*math.sin(a)*-1,.42*math.cos(a),a+pi/2),s*1.25)
    for k in(-1,1): tube([onband(pi/2+k*1.5,.72),onband(pi/2+k*1.0,.80),(k*.62,-.02,.50),(k*.70,-.02,.78)],[.02,.06,.07,.02],sv); tube([onband(pi/2+k*1.2,.70,y=-.14),(k*.42,-.24,.44),(k*.40,-.46,.68)],[.03,.05,.012],sv)
    return (.42,0,.2)
def u55(): # Sea Wall Seal
    L=start(); st=L['stone']; ir=L['iron']; go=L['gold']; red=M('wet','#d8142c','#7a0416',0,.15,'#ff9a90',.5,wet=1,bump=.1,emit='#ff1a30',estr=.35); sl=L['salt']; band(ir,.62,.13,1.45,.55)
    # courses of dressed stone climbing the shank to a round tower head
    for r_ in range(3):
        n=12; R0=.40+.045*r_
        for i in range(n): a=2*pi*(i+.5*(r_%2))/n; bpy.ops.mesh.primitive_cube_add(size=1); o=bpy.context.object; o.scale=(.14,2*pi*R0/n*.93,.135); bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); b=o.modifiers.new('b','BEVEL'); b.width=.02; b.segments=2; bpy.ops.object.modifier_apply(modifier='b'); o.data.materials.append(st); xf(o,(math.cos(a)*R0,math.sin(a)*R0,.40+.15*r_),(0,0,a))
    for i in range(9): a=2*pi*i/9; bpy.ops.mesh.primitive_cube_add(size=1); o=bpy.context.object; o.scale=(.15,.20,.17); bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); b=o.modifiers.new('b','BEVEL'); b.width=.02; b.segments=2; bpy.ops.object.modifier_apply(modifier='b'); o.data.materials.append(st); xf(o,(math.cos(a)*.50,math.sin(a)*.50,.86),(0,0,a))
    lathe([(.18,.20),(.30,.28),(.36,.34),(.36,.72),(0,.72)],ir,40)
    # the seal: half blood, half salt, one wave cut across both
    wx=M('sealwax','#c8142a','#5a0410',0,.25,'#ff8a80',.6,wet=.8,bump=.15,scale=4,emit='#ff1a30',estr=.25); c=lathe([(0,.70),(.38,.70),(.40,.76),(.36,.82),(.30,.79),(0,.79)],wx,48); rough(c,.03,5,2)
    [tube([(x0+dx,-.0+dy,.80) for dx,dy in((-.26,-.10),(-.10,-.06),(.04,.08),(.16,.10),(.18,.0),(.08,-.02))],[.01,.03,.035,.03,.02,.006],red,8) for x0 in(0,)]; tube([(-.24,-.18,.80),(-.05,-.17,.81),(.10,-.12,.81),(.24,-.17,.80)],[.008,.026,.026,.008],red,8); light((0,-.2,1.2),1.4,'#ff3348')
    for a,l in((-1.9,.46),(-1.45,.72),(-1.05,.40)): tube([(math.cos(a)*.40,math.sin(a)*.40,.80),(math.cos(a)*.57,math.sin(a)*.57,.72),(math.cos(a)*.585,math.sin(a)*.585,.74-l*.6),(math.cos(a)*.57,math.sin(a)*.57,.74-l)],[.05,.045,.035,.055],red,12)
    salt((.34,-.30,.80),.16,16,sl,.06,2,(.2,-.5,1)); salt((.50,-.28,.50),.15,12,sl,.05,3,(.8,-1,.1)); salt((.56,-.18,.10),.12,9,sl,.04,4,(.6,-1,0)); barnacles((-.56,-.24,-.0),.12,8,L['barn'],(-.6,-1,.1),.05,3)
    for k in(-1,1): tube([onband(pi/2+k*1.25,.70,y=-.16),onband(pi/2+k*.9,.72,y=-.20),(k*.34,-.20,.34)],[.02,.05,.04],go)
    return (.42,0,.24)
ALL={k:v for k,v in list(globals().items()) if k[0]=='u' and k[1:].isdigit() and v.__module__=='uniq3'}
OPT={k:dict(bloom=.35,k=.9) for k in ALL}
