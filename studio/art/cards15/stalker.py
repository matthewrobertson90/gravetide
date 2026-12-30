from shelf import *
def poison(name='po',e=1.2): 
    m=M(name,'#5fd83a','#1c6a14',0,.06,None,0,bump=.08,scale=4,wet=1,emit='#58ff30',estr=e*.35); return m
def cup(m,liq,M_,seed=0,full=1):
    """small beaten pewter cup, .5 tall"""
    with group(M_):
        lathe([(0,0),(.155,0),(.165,.02),(.16,.05),(.17,.06),(.20,.30),(.235,.50),(.225,.515),(.21,.50),(.18,.30),(.14,.07),(0,.06)],m,44); torus((0,0,.12),.178,.012,m); [torus((0,0,z),.212+.0*z,.010,m) for z in(.36,.40)]
        if full: lathe([(0,.445),(.10,.445),(.207,.45),(.207,.42),(0,.42)],liq,40)
def drinks():
    L=start(); pw=M('pew','#a8b4b8','#48565c',1,.27,'#ffffff',1,cav='#04080a',grime='#4a4636',gamt=.5,kind='hammer',bump=.3,scale=5,wet=.3); po=poison(); G=T_((0,0,0),(0,0,12))
    with group(G):
        lathe([(0,0),(1.42,0),(1.50,.02),(1.66,.13),(1.74,.14),(1.76,.17),(1.72,.20),(1.62,.18),(1.46,.07),(0,.055)],pw,96); torus((0,0,.17),1.74,.035,pw); [torus((0,0,.058),r,.012,pw) for r in(1.30,.42)]
        for k in(-1,1): tube([(k*1.70,-.32,.15),(k*1.95,-.28,.26),(k*2.0,0,.30),(k*1.95,.28,.26),(k*1.70,.32,.15)],.055,pw)
        for i in range(5):
            a=-pi/2+.55+2*pi*i/5; x,y=.92*math.cos(a),.92*math.sin(a)
            if i==0: x,y=1.0,-.95; cup(pw,po,T_((x-.30,y+.22,.24),(0,82,-42),1.45),i,0)
            else: cup(pw,po,T_((x,y,.06),(0,0,i*50),1.45),i); pt((x,y,.95),9,'#6fff40',.08)
    c=G@V3((1.0,-.95,.07)); skin([ball(c+V3(p),r,s=(1.2,1,.16),seg=16) for p,r in(((0,0,0),.30),((.15,-.15,0),.24),((-.25,-.10,.0),.20),((.28,-.30,.05),.16),((.36,-.44,.11),.10))],po,.02,3); e=c+V3((.40,-.52,.13)); tube([e+V3((-.10,.12,.0)),e,e+V3((.05,-.07,-.14)),e+V3((.05,-.07,-.42)),e+V3((.05,-.07,-.60))],[.10,.09,.06,.035,.06],po); ball(e+V3((.05,-.07,-.80)),.055,po,s=(1,1,1.5)); tube([e+V3((-.35,-.0,-.02)),e+V3((-.35,-.05,-.2)),e+V3((-.35,-.05,-.36))],[.05,.035,.045],po); pt(c+V3((.1,-.2,.4)),14,'#6fff40',.1)
    lights(330,860,360,20,1.15); cam0(4.15,el=33,at=(.02,-.05,-.06)); shootc('drinks')
def duckgun():
    L=start(); ir=iron_('gb',.3,'#8a98a0','#2c383e'); wo=grain(M('gs','#a8642e','#3a1c0c',0,.30,'#f0c088',.9,cav='#0c0603',kind='wood',bump=.6,scale=5,wet=.8),(.3,3,3)); br=L['bronze']; pn=woodm('pn','#34464a','#0e1719',(.3,3,3),.7); re=M('reed','#8a9a5a','#3a4420',0,.5,'#d8e0a0',.7,cav='#0a0e04',bump=.4,scale=6,wet=.5); rn=random.Random(4)
    G=T_((-1.02,-.60,.52),(0,-13,14),(1.12,1.55,1.55))
    with group(G): # muzzle to the right
        lathe([(.105,-1.0),(.125,-.98),(.13,-.6),(.115,.2),(.085,2.7),(.08,2.88),(.105,2.92),(.105,3.0),(.062,3.0),(.06,2.6)],ir,8,rot=(0,pi/2,0),ang=20); ball((2.9,0,.12),.03,br); [torus((x,0,0),.125-.012*x,.022,br,(0,pi/2,0)) for x in(-.55,.5,1.35)]
        skin([tube([(1.30,0,-.10),(.4,0,-.12),(-.7,0,-.12),(-1.05,0,-.14),(-1.35,0,-.30)],[.05,.095,.12,.12,.10]),tube([(-1.25,0,-.24),(-1.6,0,-.40),(-2.05,0,-.58),(-2.45,0,-.74)],[.10,.13,.20,.25])],wo,.022,5); plate([(-2.62,-1.02),(-2.52,-1.0),(-2.40,-.45),(-2.50,-.45)],br,.16,.03)
        plate([(-1.18,-.10),(-.62,-.10),(-.58,.06),(-1.10,.08)],ir,.15,.02); tube([(-.95,-.17,.06),(-1.02,-.20,.22),(-1.14,-.20,.33),(-1.26,-.18,.32)],[.045,.045,.04,.03],ir); tube([(-.70,-.15,.10),(-.72,-.15,.22)],.05,ir); torus((-1.02,0,-.32),.13,.02,br,(pi/2,0,0),(1.3,1,.9)); tube([(-1.02,0,-.22),(-1.05,0,-.36)],.018,ir)
    # the bow of the punt it rests on
    for k,y in((1,-.95),(-1,.15)):
        for r in range(3): V=[]; F=[]; n=30; [V.extend([(x,y+(.45*(max(0,x-.4)/2.4)**1.6)*(1 if k>0 else -1),z0+(.34*(max(0,x)/2.8)**2)),(x,y+(.45*(max(0,x-.4)/2.4)**1.6)*(1 if k>0 else -1)-k*.02,z0+.235+(.34*(max(0,x)/2.8)**2))]) for x in np.linspace(-3.4,2.55,n) for z0 in (-.95+r*.225,)]; o=obj(V,[(2*i,2*i+1,2*i+3,2*i+2) for i in range(n-1)],pn,40); q=o.modifiers.new('s','SOLIDIFY'); q.thickness=.05; act(o); bpy.ops.object.modifier_apply(modifier='s')
        tube([(x,y+(.45*(max(0,x-.4)/2.4)**1.6)*(1 if k>0 else -1),-.24+.34*(max(0,x)/2.8)**2) for x in np.linspace(-3.4,2.55,14)],.055,pn)
    block(pn,(2.55,-.42,-.25),(.20,.40,.85),(0,14,0),3,.02)
    with group(G): twist([(.98,-.2,-.42),(.95,-.13,-.05),(.95,.0,.13),(.95,.13,.0),(.97,.2,-.4)],.045,L['rope'],7,3,8)
    for i in range(46):
        x=rn.uniform(-3.3,3.4); f=i%4==0; y=-1.75 if f else rn.uniform(.8,2.4); h=rn.uniform(.5,1.1) if f else rn.uniform(1.6,3.0); 
        if f and abs(x)<1.5: h*=.6
        
        if f: continue
        b=rn.gauss(0,.18); tube([(x,y,-1.5),(x+b*.3,y,-1.4+h*.5),(x+b,y,-1.4+h)],[.026,.022,.008],re,6)
        if i%3==0: tube([(x+b*.86,y,-1.4+h*.90),(x+b*1.02,y,-1.4+h+.16)],[.052,.05],M('cat','#5a3418','#241008',0,.8,bump=.6,scale=20) if 'cat' not in bpy.data.materials else bpy.data.materials['cat'],8)
        for q in range(2): z=-1.4+h*rn.uniform(.2,.6); d=rn.choice((-1,1)); weed([(x+b*.4,y,z),(x+b*.4+d*.16,y,z+.35),(x+b*.4+d*.42,y,z+.42),(x+b*.4+d*.62,y,z+.22)],.035,re,i,.006,.05)
    lights(380,900,400,20,1.2); cam0(4.7,el=5,at=(.12,0,.28)); print('MUZ',onscreen(G@V3((3.02,0,0))),'WL',onscreen((0,-.95,-1.0))); shootc('duckgun')
def eeltrap():
    L=start(); wk=M('wk','#b08a50','#4a3016',0,.45,'#f0d8a0',.8,cav='#0c0602',kind='wood',bump=.7,scale=8,wet=.5); po=poison('sl',.9); st=wetstone(); rn=random.Random(3); G=T_((0,.1,1.02),(-10,0,-20))@Matrix.Rotation(pi/2,4,'X') # the axis points at us
    R_=lambda z:np.interp(z,[-2.4,-1.8,-1.0,-.2,.5,.8],[.30,.62,.92,1.02,1.0,1.06])
    with group(G):
        n=27; zz=np.linspace(-2.4,.8,20)
        for i in range(n): a=2*pi*i/n; tube([(math.cos(a)*R_(z),math.sin(a)*R_(z),z) for z in zz[::2]],.030,wk,8)
        for j,z in enumerate(np.arange(-2.3,.76,.105)): tube([(math.cos(a)*(R_(z)+.035*(1 if (i+j)%2 else -1)),math.sin(a)*(R_(z)+.035*(1 if (i+j)%2 else -1)),z) for i,a in enumerate(np.linspace(0,2*pi,n+1))],.026,wk,6)
        for q in range(2): twist([(math.cos(a)*(1.05+.02*q),math.sin(a)*(1.05+.02*q),.82-.09*q) for a in np.linspace(0,2*pi,26)],.072,wk,24,3,4)
        # the funnel: rods lean in from the rim to a narrow throat
        m=30; F_=lambda t:(1.02*max(0,1-t)**1.15+.27*(1-max(0,1-t)**1.15),.80-1.35*t)
        for i in range(m): a=2*pi*i/m; tube([(math.cos(a+.25*t)*F_(t)[0],math.sin(a+.25*t)*F_(t)[0],F_(t)[1]) for t in np.linspace(0,1.12,8)],[.034]*6+[.026,.004],wk,8)
        for t in (.10,.17,.42,.49,.74,.81): r,z=F_(t); tube([(math.cos(a)*(r+.03*(1 if i%2 else -1)),math.sin(a)*(r+.03*(1 if i%2 else -1)),z) for i,a in enumerate(np.linspace(0,2*pi,m+1))],.026,wk,6)
    c=G@V3((0,0,-.9)); pt(c,170,'#6fff40',.2); pt(G@V3((0,0,-.1)),22,'#6fff40',.2)
    S=[]; 
    for a,l in((-pi/2,.55),(-pi/2+.35,.4),(-pi/2-.42,.32),(-pi/2+.8,.22),(-pi/2-.9,.2)): 
        P=[G@V3((math.cos(a)*F_(t)[0],math.sin(a)*F_(t)[0]+.03,F_(t)[1])) for t in(1.,.7,.4,.12,-.02)]; S.append(tube(P+[P[-1]+V3((0,-.05,-l*.5)),P[-1]+V3((0,-.06,-l))],[.05,.07,.075,.09,.08,.04,.06],None,10))
    skin(S+[ball((x,-1.02+rn.uniform(-.3,.1),.0),rn.uniform(.10,.26),s=(1.3,1,.2),seg=14) for x in np.arange(-.6,.8,.13)],po,.024,3)
    weed([(.9,-.7,1.6),(1.12,-.95,1.2),(1.02,-1.0,.7),(1.2,-1.0,.25)],.10,L['kelp'],2); barnacles(G@V3((-.78,-.74,.90)),.16,8,L['barn'],(-.3,-1,0),.05,2); quay(st,2.0,.10,-.05)
    lights(380,860,360,20,1.1,(0,0,.9)); cam0(3.35,el=10,at=(0,0,.90)); print('THR',onscreen(G@V3((0,0,-.55)))); shootc('eeltrap')
def nosaw():
    L=start(); oc=M('oil','#8a6a2a','#3a280c',0,.28,'#e8c888',.8,cav='#120a02',bump=.35,scale=3.5,wet=.9); kn=M('kn','#5a6870','#12181c',1,.22,'#ffffff',1,cav='#020304',bump=.15,scale=5,wet=.4); gr=M('gr','#100e0e','#040404',0,.35,'#6a5a50',.8,kind='leather',bump=.4,scale=8,wet=.5); br=L['bronze']; ir=iron_('pg',.6); bd=woodm('bd','#0f1719','#05090a',(3,3,.3),.5); wd=lambda P,a,t:P+V3((math.cos(a),math.sin(a),0))*((.055*math.sin(a*7+1.3*math.sin(t*3))+.03*math.sin(a*13+2))*(.25+t))
    shell([(1.22,.20,.16,.05),(1.12,.36,.24,.04),(.98,.74,.34,.02),(.70,.86,.40,.0),(.0,.80,.42,.0),(-.8,.90,.46,.0),(-1.7,1.08,.52,.0),(-2.4,1.16,.55,0)],oc,seg=170,th=.035,warp=wd); shell([(1.16,.26,.22,.03),(1.24,.31,.26,.02),(1.30,.30,.25,.05),(1.12,.40,.31,-.01)],oc,seg=90,th=.04)
    shell([(1.10,.36,.28,.0),(1.0,.74,.41,-.02),(.62,.92,.49,-.03),(.42,.93,.50,-.03)],oc,seg=150,th=.035,warp=lambda P,a,t:P+V3((math.cos(a),math.sin(a),0))*.03*math.sin(a*6+t)*t) # cape
    for k in (-1,1): shell([(0,.27,.25,0),(-.5,.27,.25,0),(-1.2,.25,.23,0),(-1.85,.27,.25,0)],oc,seg=70,th=.035,warp=lambda P,a,t:P+V3((math.cos(a),math.sin(a),0))*(.025*math.sin(P.z*14+a*2))).data.transform(T_((k*.80,.0,.80),(0,-k*13,0)))
    tube([(0,.3,1.85),(0,.05,1.80),(0,-.08,1.62),(0,.02,1.48),(0,.10,1.52)],.045,ir); torus((0,.02,1.42),.10,.02,oc,(pi/2,0,0))
    for i in range(-7,8): block(bd,(i*.52,.85,0),(.50,.16,6),(0,0,0),i+9,.01)
    from mathutils.bvhtree import BVHTree; t=bvh([o for o in allmesh() if o.data.materials and o.data.materials[0]==oc])
    for i in range(5):
        x=-.60+.30*i; z=.22+.05*(i%2)-.03*i; p=onf(t,x,z,.0); d=(V3((-.10+.05*i,-.62,.95-.06*(i%2)))).normalized()
        with group(Matrix.Translation(p)@d.to_track_quat('Z','Y').to_matrix().to_4x4()@Matrix.Scale(1.18,4)): lathe([(0,-.2),(.055,-.05),(.075,.12),(.075,.34)],kn,4,ang=10,s=(1.5,.35,1)); lathe([(0,.33),(.15,.33),(.16,.37),(.15,.41),(0,.41)],kn,20,s=(1.3,.7,1)); tube([(0,0,.40),(0,0,.62),(0,0,.86)],[.055,.068,.055],gr,12); [torus((0,0,z_),.066,.010,br,seg=20) for z_ in(.48,.62,.76)]; ball((0,0,.90),.075,kn,seg=20)
    lamp((-3.0,-2.4,2.6),170,'#ffcf90',.9); l=lamp((-3.4,-3.6,.9),46,'#ffc070',.35,(0,0,.32)); l.data.shape='RECTANGLE'; l.data.size=2.0; l.data.size_y=.05; l.data.spread=math.radians(22); lamp((2.8,.6,2.6),620,'#9fd8e6',.9,(0,0,.3)); lamp((-2.6,.6,2.6),160,'#9fd8e6',.8,(0,0,.6)); cam0(3.45,el=4,at=(0,0,.36)); shootc('nosaw')
def drop():
    L=start(); gb=M('bg','#1f4a34','#0a2016',0,.05,'#a8e8b8',.7,cav='#010402',bump=.12,scale=3,wet=1); co=M('ck','#a87848','#4a2c14',0,.7,'#e0c090',.8,bump=.8,scale=9); po=poison('dr',1.5); po2=poison('th',1.8); rp=L['rope']; wx=M('wx','#7a1c1c','#2c0808',0,.3,'#e08070',.7,bump=.3,scale=6,wet=.6)
    with group(T_((.0,0,.0),(0,-7,0))): # neck down
        lathe([(.02,2.42),(.10,2.30),(.42,2.24),(.70,2.30),(.78,2.20),(.80,2.0),(.80,1.15),(.74,.92),(.50,.70),(.27,.50),(.205,.30),(.20,-.02),(.26,-.04),(.265,-.13),(.20,-.16),(.13,-.15)],gb,80); wrap([(0,0,.05),(0,0,.30)],[.205,.215],rp,4,.028); tube([(.20,-.1,.18),(.36,-.16,.0),(.42,-.12,-.25)],.026,rp); barnacles((-.35,-.72,1.75),.26,15,L['barn'],(-.4,-1,0),.06,4); torus((0,0,1.02),.785,.022,gb)
        plate([(-.42,-.28),(.40,-.30),(.42,.26),(.10,.30),(-.40,.27)],M('lab','#b8a67c','#5a4a2c',0,.7,'#e8dcb8',.6,bump=.5,scale=7),.012,.008,p=(0,-.80,1.58)).data.transform(I4)
    t=V3((.02,0,-.16)); lathe([(.13,.14),(.15,.02),(.10,-.12),(.085,-.24),(.13,-.40),(.27,-.62),(.40,-.86),(.43,-1.04),(.39,-1.22),(.26,-1.37),(.10,-1.43),(0,-1.435)],po,64,t)
    pt((.0,-1.2,-1.0),30,'#7aff50',.15); pt((0,.9,-1.0),70,'#7aff50',.2)
    rn=random.Random(5)
    for i,(x,z,b) in enumerate(((-2.6,.9,.5),(-2.6,-.55,.25),(2.6,1.15,.5),(2.6,-.35,.25))):
        e=V3((math.copysign(.16,x),-.12,-.08)); P=[V3((x,.2,z)),V3((x*.75,-.1,z*.80+b*.2)),V3((x*.52,-.2,z*.62-b*.35)),V3((x*.30,-.25,z*.34+b*.2)),V3((x*.14,-.2,z*.05-.05)),e]; tube(P,[.006,.008,.011,.014,.018,.030],po2,8); q=spl(P,10); [ball(q[rn.randrange(2,46)],rn.uniform(.026,.060),po2,s=(1.3,1,1),seg=12) for _ in range(9)]
    lights(330,900,420,0,1.1,(0,0,.3)); cam0(4.1,el=0,at=(0,0,-.12)); print('DROP',onscreen((.02,0,-1.1)),'NECK',onscreen((0,0,-.1))); shootc('drop')
if __name__=='__main__': go(vars())
