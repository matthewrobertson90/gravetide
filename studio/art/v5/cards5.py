"""plates for the new skill cards"""
from base5 import *
def barrel(L,m,ho,tar,hd):
    """cask about 2.1 long lying along X, radius about .85"""
    n=20; O=[]; rn=random.Random(3); prof=lambda x:.62+.24*math.sqrt(max(0,1-(x/1.12)**2*.82))
    for k in range(n):
        a0=2*pi*k/n; w=2*pi/n*.468; V=[];F=[]; xs=np.linspace(-1.04+rn.uniform(-.02,.02),1.04+rn.uniform(-.02,.02),16); dr=rn.uniform(-.012,.012)
        for x in xs:
            r=prof(x)+dr; V+=[(x,math.cos(a0-w)*r,math.sin(a0-w)*r),(x,math.cos(a0)*r*1.004,math.sin(a0)*r*1.004),(x,math.cos(a0+w)*r,math.sin(a0+w)*r),(x,math.cos(a0+w)*(r-.09),math.sin(a0+w)*(r-.09)),(x,math.cos(a0-w)*(r-.09),math.sin(a0-w)*(r-.09))]
        for i in range(15):
            for j in range(5): F.append((i*5+j,i*5+(j+1)%5,(i+1)*5+(j+1)%5,(i+1)*5+j))
        F+=[(0,1,2,3,4),tuple(75+j for j in range(5))]; o=obj(V,F,m,40); b=o.modifiers.new('b','BEVEL'); b.width=.02; b.segments=2; b.limit_method='ANGLE'; act(o); bpy.ops.object.modifier_apply(modifier='b'); O.append(o)
    for x,w in ((-.96,.075),(-.60,.07),(-.26,.055),(.26,.055),(.60,.07),(.96,.075)):
        r0,r1=prof(x-w),prof(x+w); lathe([(r0-.02,-w),(r0+.028,-w),(r1+.028,w),(r1-.02,w)],ho,72,(x,0,0),(0,pi/2,0)); [rivet((x,math.cos(a)*(prof(x)+.03),math.sin(a)*(prof(x)+.03)),.026,ho,(0,math.cos(a),math.sin(a))) for a in (3.5,3.62)]
    for s in (-1,1):
        for i in range(6): y=-.5+.2*i; h=math.sqrt(max(.01,.60**2-y*y)); plate([(y-.095,-h),(y+.095,-h),(y+.095,h),(y-.095,h)],hd,.03,.012,p=(s*.90,0,0),rot=(0,0,pi/2))
def tar():
    L=start(); R.seed(3); wo=grain(M('stv','#a86c3a','#3c2010',0,.40,'#f0c890',.9,cav='#0c0603',kind='wood',bump=.9,scale=5,wet=.6,aod=.10),(.3,3,3)); hd=grain(M('hd','#b07c48','#4c2c16',0,.45,'#f4d8a8',.9,cav='#0c0603',kind='wood',bump=.8,scale=5,wet=.4),(3,3,.3)); ho=M('hoop','#6c7a80','#2c383e',1,.34,'#e4f0f0',1,grime='#8a4420',gamt=.5,bump=.3,scale=7); ta=M('tar','#0b0a0c','#050506',0,.06,None,0,cav='#000000',bump=.06,scale=3,wet=1); bd=grain(M('bd','#55625f','#1a2529',0,.42,'#a8bcb8',.7,cav='#030708',kind='wood',bump=1,scale=4,wet=.35),(3,3,.25))
    yaw=36; Y_=Matrix.Rotation(math.radians(yaw),4,'Z'); c=V3((.30,-.42,0)); G=Matrix.Translation(c+V3((0,0,.90)))@Y_@Matrix.Rotation(math.radians(35),4,'X')
    with group(G,False):
        barrel(L,wo,ho,ta,hd); lathe([(0,0),(.15,0),(.17,.04),(.13,.06),(0,.06)],ta,24,(-.93,-.05,.22),(0,-pi/2,0))
        skin([ball((-.95,-.02,.22),.13,s=(.4,1,1)),*[tube([(-.95,y,.16),(-.97,y*1.2,-.12),(-.95,y*1.35,-.2-l)],[.09,.06,.08]) for y,l in((-.10,.30),(.08,.12),(-.26,.02))]],ta,.02,4); P=[]; rn=random.Random(11)
        for i in range(34): a=rn.uniform(-.9,3.2); x=rn.uniform(-.95,.95); r=.62+.24*math.sqrt(max(0,1-(x/1.12)**2*.82)); l=rn.uniform(.3,1.0); P.append(tube([(x+rn.uniform(-.03,.03),math.cos(a-l*t)*r*-1,math.sin(a-l*t)*r) for t in (0,.35,.7,1)],[.05,.10,.09,.13]))
        skin(P,ta,.022,3)
    for i in range(-9,12):
        o=plate([(-.215,-4),(.215,-4),(.215,8),(-.215,8)],bd,.06,.025); o.matrix_world=Matrix.Translation(V3((i*.46,0,-.06+R.uniform(-.015,.015))))@Matrix.Rotation(-pi/2+R.uniform(-.004,.004),4,'X'); 
        for q in (-3.1,-.9,1.4,3.6): [rivet((i*.46+k*.12,q,.01),.026,ho,(0,0,1)) for k in(-1,1)]
    d=Y_@V3((0,1,0)); s=Y_@V3((1,0,0)); B=[]; rn=random.Random(5)
    for i in range(56): t=-.15+i*.12; k=.66+.16*math.sin(i*.9)+rn.uniform(-.14,.14); [B.append(ball(c+d*t+s*(k*q),rn.uniform(.15,.26),None,s=(1.4,1.4,.20),seg=16)) for q in (-1,-.55,0,.5,1)]
    skin(B,ta,.035,6); [ball(c-d*rn.uniform(.75,1.5)+s*rn.uniform(-1.1,1.1),rn.uniform(.03,.10),ta,s=(1.3,1.3,.35),seg=20) for i in range(14)]
    e=c+d*4.2; pt(e+V3((0,0,.7)),330,'#ff7a20',.3); pt(c+d*2.3+V3((-.9,0,1.0)),60,'#ff8a30',.3); lamp((-3.4,-2.0,3.2),520,'#ffcf90',1.1,(.3,-.3,.7)); lamp((3.0,2.8,2.0),330,'#58c8e0',.9,(.3,-.3,1.0)); lamp((.4,-4,1.4),50,'#d8b8a0',2,(.3,0,.6)); cam0(4.55,el=30,at=(-.38,.25,.75)); print('fire',onscreen(e),onscreen(c+d*3),onscreen(c+d*5.5),'hor',onscreen((0,8,0))); shootc('tar')
def boathook():
    L=start(); L['kelp']=M('kelp2','#2f5a34','#0c2016',0,.25,'#8fbf6a',.6,cav='#04100a',bump=.4,scale=7,wet=1); ir=M('hook','#8c9aa0','#34424a',1,.30,'#ffffff',1,cav='#05090b',grime='#7a3c1c',gamt=.42,kind='hammer',bump=.4,scale=8,wet=.4); ash=M('ash','#dcc090','#8a6a42',0,.45,'#fff0cc',.9,cav='#1c1208',kind='wood',bump=.7,scale=4,wet=.5); rp=L['rope']
    # pole up +Z, spike on top, the hook curling back
    lathe([(.135,-3.4),(.14,-1.8),(.135,-.55),(.12,-.5)],ash,40)
    lathe([(.155,-.78),(.185,-.76),(.185,-.66),(.165,-.62),(.17,-.2),(.15,.0),(.13,.16)],ir,48); torus((0,0,-.71),.185,.03,ir); torus((0,0,-.02),.165,.03,ir)
    skin([tube([(0,0,.05),(0,0,.45),(0,0,.80),(.01,0,1.30)],[.145,.15,.13,.012]),ball((0,0,.42),.185,s=(1,.9,1.1)),tube([(0,0,.36),(-.30,0,.52),(-.70,0,.44),(-.98,0,.10),(-.96,0,-.34),(-.66,0,-.58),(-.38,0,-.46),(-.26,0,-.12)],[.15,.155,.16,.15,.135,.115,.085,.006])],ir,.02,4,.018,5,2)
    wrap([(0,0,-1.75),(0,0,-1.05)],[.145,.145],rp,9,.04); twist([(.10,-.14,-1.10),(.34,-.25,-.90),(.62,-.22,-1.25),(.50,-.10,-1.9),(.86,.05,-2.3),(1.3,.1,-1.9),(1.9,.1,-2.1)],.062,rp,26,3,16); twist([(-.12,-.13,-1.72),(-.36,-.2,-1.95),(-.30,-.1,-2.5),(-.5,0,-3.2)],.055,rp,14)
    barnacles((.06,-.17,-.38),.13,8,L['barn'],(.3,-1,0),.05,3); weed([(-.66,-.12,-.56),(-.72,-.18,-.95),(-.60,-.16,-1.30),(-.70,-.1,-1.62)],.08,L['kelp'],3); weed([(-.90,-.12,-.36),(-.96,-.2,-.70),(-.88,-.16,-.98)],.055,L['kelp'],5)
    w=water('#4fb0c0','#f4ffff',.18); [xf(ball((0,0,0),r,w,s=(1,1,1.7),seg=18),p) for p,r in(((-.66,-.02,-.78),.045),((-.98,0,.02),.05),((-.40,0,-.66),.035),((.01,-.0,.2),.04))]
    for o in allmesh(): o.data.transform(T_((.10,0,.18),(0,0,0))@Matrix.Rotation(math.radians(-14),4,'X')@Matrix.Rotation(math.radians(-38),4,'Y')@Matrix.Rotation(math.radians(-16),4,'Z'))
    three(('#ffdca8',1.7),('#7fd8ea',1.4),('#ff9a60',.8)); lamp((.5,-3.5,.4),50,'#e8f0ea',2.5); cam0(2.95,at=(-.10,0,.12)); shootc('boathook')
def gaunt(st,dk,br,lea,curls):
    P,J=hand(lea,curls=curls,spread=.55,wrist=1.0,r=1.12,tcurl=.05,thumb=(-.55,-.55,.75)); plates(J,st)
    for i in range(4): xf(plate([(-.42+.02*i,-.08),(.42-.02*i,-.08),(.44-.02*i,.11),(-.44+.02*i,.11)],st,.07,.05),(0,.25+.012*i,-.22+.18*i),(.10,0,0)); [ball((x,.30+.012*i,-.22+.18*i),.026,br,seg=10) for x in(-.3,.3)]
    [ball((x,.27,z),.085,st,seg=18) for x,z in((-.30,.42),(-.10,.50),(.11,.49),(.30,.40))]
    shell([(-1.75,.64,.60,.03),(-1.2,.52,.48,.03),(-.75,.38,.35,.03),(-.46,.35,.32,.03)],st,th=.05,seg=80); [torus((0,.03,z),r,.035,br,s=(1,.92,1)) for z,r in((-1.75,.66),(-1.0,.49),(-.48,.38))]; [rivet((math.cos(a)*.60,.03+math.sin(a)*.56,-1.58),.04,br,(math.cos(a),math.sin(a),0)) for a in np.linspace(0,2*pi,14)[:-1]]
def thunderclap():
    L=start(); st=M('gl','#aebcc4','#4c5c68',1,.26,'#ffffff',1,cav='#04070c',grime='#6a4028',gamt=.35,kind='hammer',bump=.3,scale=4); br=L['bronze']; 
    for k in (-1,1):
        with group(Matrix.Scale(k,4,(1,0,0))@T_((.70,-.0,.10),(0,0,0))@Matrix.Rotation(math.radians(-30),4,'Y')@Matrix.Rotation(math.radians(-58),4,'Z')): gaunt(st,L['dark'],br,L['dleather'],[.10,.06,.08,.14])
    e=lum('#fff2b0',3,'#ffffff'); pt((0,-.35,.38),95,'#fff0b0',.12); pt((0,.6,.5),60,'#ffe066',.2); lamp((-2.6,-3,2.6),170,'#ffe2b8',1.2); lamp((2.4,2.6,2),500,'#7a9aff',.9); lamp((-2.6,2.4,1.4),400,'#7a9aff',.8); cam0(3.7,el=4,at=(0,0,.12)); print('mid',onscreen((0,0,.35))); shootc('thunderclap')
def callin():
    L=start(); bpy.context.scene.world.node_tree.nodes['Background'].inputs[1].default_value=.35; sk=M('skin','#c98f6c','#7a4632',0,.38,'#f4cfae',.5,cav='#2a120c',camt=.7,bump=.25,scale=6,sss=.18,wet=.6); sl=clothm('sl','#33505a','#101e24','#a8d0d4',rough=.5,scale=5,wet=.5)
    # the hand comes down from the upper right and shuts
    with group(T_((.42,-.05,.58))@Matrix.Rotation(math.radians(30),4,'Y')@Matrix.Rotation(math.radians(180),4,'X')@Matrix.Rotation(math.radians(155),4,'Z')):
        hand(sk,curls=[.62,.70,.66,.58],spread=1.35,wrist=1.0,r=1.0,tcurl=.42,thumb=(-.62,-.50,.55),voxel=.018); [ball(j[3][0]+V3((0,.055,.0)),.06,M('nail','#e8c8b0','#c89880',0,.2,wet=.6),s=(1,.5,1.1),seg=14) for j in ()]
        cloth_=shell([(-.62,.33,.31,.03),(-.85,.42,.40,.03),(-1.3,.46,.44,.03),(-2.4,.56,.52,.03)],sl,th=.05,seg=90,warp=lambda P,a,t:P+V3((math.cos(a),math.sin(a),0))*(.03*math.sin(a*5+t*9)+.02*math.sin(t*26+a*2))); torus((0,.03,-.62),.34,.06,sl); 
    g=lum('#7dff4a',3,'#f0ffd0'); g2=lum('#46d83a',1.6,'#c8ff90')
    for i,(x,y,z,r) in enumerate(((0,0,-.42,.20),(-.24,.08,-.50,.13),(.20,-.14,-.46,.12),(.08,.20,-.55,.14),(-.12,-.20,-.52,.10),(-.42,-.12,-.66,.09),(.46,.12,-.62,.10),(-.62,.2,-.72,.07),(.70,-.18,-.70,.07),(.1,-.5,-.6,.06),(-.3,.5,-.7,.07))): ball((x,y,z),r,g if r>.1 else g2,seg=24)
    # the water: tinted sheet, ripples round the wrist
    n=200; V=[];rn=random.Random(2); c=(.05,-.02)
    for j in range(n):
        for i in range(n): x=(i/(n-1)-.5)*9; y=(j/(n-1)-.42)*9; d=math.hypot(x-c[0],(y-c[1])); V.append((x,y,.070*math.sin(d*10.5)*math.exp(-d*.75)*min(1,d*1.6)+.030*noise.fractal(V3((x*1.2,y*1.8,1)),1,2,3)))
    F=[(j*n+i,j*n+i+1,(j+1)*n+i+1,(j+1)*n+i) for j in range(n-1) for i in range(n-1)]; m=bpy.data.materials.new('w'); m.use_nodes=True; N,K,p=nodes(m); N.clear(); o=N.new('ShaderNodeOutputMaterial'); t=N.new('ShaderNodeBsdfRefraction'); t.inputs[0].default_value=(.55,.95,.80,1); t.inputs['IOR'].default_value=1.15; t.inputs['Roughness'].default_value=.03; gl=N.new('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value=.06; fr=N.new('ShaderNodeFresnel'); fr.inputs[0].default_value=1.45; x=N.new('ShaderNodeMixShader'); K.new(fr.outputs[0],x.inputs[0]); K.new(t.outputs[0],x.inputs[1]); K.new(gl.outputs[0],x.inputs[2]); K.new(x.outputs[0],o.inputs[0]); obj(V,F,m,180)
    ball((0,0,0),.01); plate([(-6,-4),(6,-4),(6,7),(-6,7)],M('bed','#2a7a78','#08302f',0,.8,scale=1.5,bump=.6),.05,.02,p=(0,0,-1.5),rot=(-pi/2,0,0))
    pt((0,-.05,-.30),26,'#8aff50',.25); pt((0,-.5,-.18),10,'#8aff50',.2); lamp((-2.4,-2.6,3.4),260,'#ffe2b8',1.,(0,0,.3)); lamp((2.8,2.6,2.4),420,'#58d6e6',1.,(0,0,.3)).visible_glossy=False; lamp((-1.6,5.5,2.6),150,'#7fd8d0',2.2,(0,.5,0)); cam0(3.0,el=32,at=(.08,.0,.20)); print('glow',onscreen((0,0,0))); shootc('callin',True)
def rod():
    L=start(); ir=M('rodi','#74848c','#2c383e',1,.34,'#e8f6f8',1,cav='#04080a',grime='#8a4420',gamt=.55,kind='hammer',bump=.4,scale=6,wet=.3); co=M('cop','#e08a4a','#7a3a18',1,.26,'#ffe0b0',1,cav='#1a0a04',grime='#3fae94',gamt=.35,bump=.2,scale=6); st=M('stone','#8a9ca0','#36474e',0,.45,'#d0e0e0',.9,cav='#060c0f',bump=.8,scale=4,wet=.8); po=M('por','#f2efe4','#c8c4b4',0,.15,None,0,wet=1,bump=.05)
    rodbody(L,ir,co,st,po); pt((0,-.4,3.3),50,'#ffe070',.1); pt((-.6,-1,2.0),16,'#ffe070',.3); three(('#ffe2b8',1.5),('#7aa4ff',1.6),None,1.6,(0,0,1.2)); cam0(4.25,el=-2,at=(.06,0,1.68)); print('tip',onscreen((0,0,3.46))); shootc('rod')
def rodbody(L,ir,co,st,po,bend=0,n=5,broke=0,fat=1):
    """bend: the lean at the top; broke cuts it off half way"""
    b0=set(allmesh()); f=lambda z:(bend*max(0,z-.9)**2*.34,0,z); top=1.62 if broke else 3.0; Z=np.linspace(-.3,top,11); tube([f(z) for z in Z],[.090-.034*i/10*(top/3) for i in range(11)],ir,20)
    if not broke:
        a,b=V3(f(2.96)),V3(f(3.08)); d=(b-a).normalized(); along(lathe([(.065,-.05),(.12,-.02),(.12,.03),(.075,.06),(.075,.10),(.012,.52)],co,32),d,a); 
        for k in range(4): q=2*pi*k/4+.5; e=d*.16+V3((math.cos(q),math.sin(q),0))*.27; tube([a+d*.03,a+e*.6+d*.0,a+e+d*.16],[.034,.030,.004],co,10)
    else: [tube([f(top-.04),V3(f(top))+V3((x,y,h))],[.035,.004],ir,8) for x,y,h in((-.05,0,.2),(.05,-.03,.13),(.0,.04,.26),(.02,-.05,.08))]
    for z in ((.95,2.05) if not broke else (.95,)): p=V3(f(z)); lathe([(.08,-.13),(.17,-.12),(.21,-.07),(.13,-.03),(.18,.01),(.19,.05),(.12,.08),(.15,.11),(.15,.14),(.08,.17)],po,36,p); torus(p+V3((0,0,.19)),.09,.02,co)
    # cable: up the rod and coiled at its foot
    q=[]; hi=2.80 if not broke else 1.35
    for i in range(int(90*hi)): t=i/(90*hi-1); z=.25+(hi-.25)*t; a=t*2*pi*2.1*hi; p=V3(f(z)); q.append(p+V3((math.cos(a),math.sin(a),0))*(.11+.12*max(0,1-min(abs(z-s) for s in(.97,2.07))/.24)))
    tube(q,.026,co,8)
    if fat!=1:
        for o in set(allmesh())-b0:
            for v in o.data.vertices: x0=f(v.co.z)[0]; v.co.x=x0+(v.co.x-x0)*fat; v.co.y*=fat
    for i in range(6): r=.50+.03*(i%3); torus((-.10+.02*i,-.40,.10+.062*i),r*(1-.03*i),.040,co,(.06*math.sin(i*2),.05*math.cos(i*3),0),(1,.62,1)); 
    tube([(-.58,-.40,.40),(-.62,-.1,.55),(-.30,.05,.48),(-.12,0,.32)],.035,co); tube([(.38,-.55,.12),(.72,-.72,.02),(1.05,-.60,-.02),(1.3,-.75,-.06)],.038,co)
    rn=random.Random(4)
    for i,(x,y,z,r,s) in enumerate(((-.46,.10,.16,.44,(1,.9,.9)),(.46,.05,.18,.46,(1,.9,1)),(.05,.42,.22,.46,(1.2,.8,1)),(.86,-.22,.02,.30,(1.2,1,.8)),(-.92,-.12,.02,.32,(1.1,1,.8)),(.30,-.52,-.02,.22,(1.2,1,.8)),(-1.24,.1,-.05,.20,(1,1,.8)),(1.22,.05,-.06,.22,(1,1,.8)),(-.62,-.72,-.08,.18,(1.3,1,.7)),(-.10,-.86,-.10,.14,(1.3,1,.7)))[:n+5]):
        V=[]; 
        for k in range(26): v=V3((rn.gauss(0,1),rn.gauss(0,1),rn.gauss(0,1))).normalized(); V.append((v.x*r*s[0]*1.15,v.y*r*s[1]*1.15,v.z*r*s[2]*1.15))
        o=hull(V,st); b=o.modifiers.new('b','BEVEL'); b.width=r*.09; b.segments=3; act(o); bpy.ops.object.modifier_apply(modifier='b'); sb=o.modifiers.new('s','SUBSURF'); sb.subdivision_type='SIMPLE'; sb.levels=3; bpy.ops.object.modifier_apply(modifier='s'); rough(o,.05*r/.4,4,i); xf(o,(x,y,z)); sharp(o,50)
    barnacles((.52,-.34,.22),.16,9,L['barn'],(.2,-1,.4),.05,3); barnacles((-.62,-.28,.10),.12,7,L['barn'],(-.2,-1,.3),.045,5); weed([(.60,-.40,.36),(.72,-.52,.12),(.64,-.60,-.12),(.80,-.62,-.22)],.08,L['kelp'],2)
def ground(m,fn,n=230,w=9,y0=-.36):
    """height field: fn(x,y) gives z"""
    V=[]
    for j in range(n):
        for i in range(n): x=(i/(n-1)-.5)*w; y=(j/(n-1)+y0)*w*1.5; V.append((x,y,fn(x,y)))
    return obj(V,[(j*n+i,j*n+i+1,(j+1)*n+i+1,(j+1)*n+i) for j in range(n-1) for i in range(n-1)],m,180)
fline=lambda t:(-.55+.30*t+.20*math.sin(t*1.25+.4),-1.9+t) # the way the fire runs
def fuse():
    L=start(); sd=M('sand','#8a7a62','#2c2a28',0,.30,'#e0d0b0',.4,cav='#05090b',bump=.8,scale=5,wet=.8); ta=M('char','#1c1412','#080506',0,.2,None,0,bump=.6,scale=8,wet=1); hot=coal('#ff6a1c',s=10,scale=5)
    P=[fline(t) for t in np.linspace(-1,9,120)]
    def h(x,y):
        t=min(max(y+1.9,-1),9); d=abs(x-fline(t)[0]); return .05*math.sin((y*3.1+math.sin(x*1.3)*1.4+x*.6)*2.2)*.7+.05*noise.fractal(V3((x,y,0))*2.4,1,2,4)-.12*math.exp(-(d/.16)**2)+.07*math.exp(-((d-.30)/.10)**2)
    ground(sd,h); tube([(x,y,-.06) for x,y in P[::3]],[.085+.03*math.sin(i*2.2) for i in range(len(P[::3]))],hot,12)
    rn=random.Random(2)
    for i in range(26): t=rn.uniform(-.6,6); x,y=fline(t); s=rn.choice((-1,1)); r=rn.uniform(.03,.09); o=hull([V3((rn.gauss(0,1),rn.gauss(0,1),rn.gauss(0,1))).normalized()*r for _ in range(16)],ta if i%3 else L['stone']); xf(o,(x+s*rn.uniform(.24,1.4),y,.05))
    for t in np.linspace(.1,6.5,13): x,y=fline(t); pt((x,y,.42),30,'#ff7a20',.12)
    lamp((-3,-3,3.4),120,'#ffd9a0',1.2,(0,0,0)); lamp((3,5,2.4),420,'#58c8e0',1.4,(0,1,0)); cam0(3.5,el=25,at=(.0,.35,.55)); print('LINE',[onscreen((*fline(t),.0)) for t in (0,.5,1,1.6,2.3,3.1,4,5,6.2,7.5)]); shootc('fuse')
def roundback():
    L=start(); R.seed(4); bd=grain(M('bd','#5a6a6a','#1a282c',0,.40,'#b0c8c4',.7,cav='#030708',kind='wood',bump=1,scale=4,wet=.3),(3,3,.25)); w=water('#3fae9c','#eafff4',.22,.03)
    for i in range(-10,12):
        o=plate([(-.215,-4),(.215,-4),(.215,9),(-.215,9)],bd,.06,.025); o.matrix_world=Matrix.Translation(V3((i*.46,0,-.06+R.uniform(-.012,.012))))@Matrix.Rotation(-pi/2,4,'X')
    # bare feet, come up out of the water and gone round behind him
    for k,(x,y,a,s) in enumerate(((-1.25,-1.35,-52,1.0),(-.42,-1.02,-66,1.0),(.42,-.55,-30,1.0),(.62,.62,16,1.0),(.30,1.55,24,1.0))):
        f=1 if k%2 else -1
        with group(T_((x,y,.02),(0,0,a),s*.62)): skin([ball((0,-.50,0),.21,s=(1,1.1,.16)),ball((.10*f,-.12,0),.15,s=(.75,1.5,.14)),ball((.01*f,.30,0),.27,s=(1,.8,.16)),*[ball((f*(-.20+.115*i),.62-.045*abs(i-.6)**1.5,0),.082-.010*i,s=(1,1.25,.32)) for i in range(5)]],w,.018,3); [ball((R.uniform(-.5,.5),R.uniform(-.8,.9),0),R.uniform(.02,.06),w,s=(1,1,.35),seg=14) for _ in range(7)]
    lamp((-3,-1.5,3.2),200,'#ffd9a0',1.2,(0,0,0)); lamp((2.8,3.6,2.2),420,'#58d6e6',1.2,(0,0,0)); pt((-.35,3.3,1.2),170,'#ffb050',.2); cam0(3.7,el=30,at=(-.05,.30,.55)); print('MAN',onscreen((-.35,1.8,0)),onscreen((-.35,1.8,1.9))); shootc('roundback')
if __name__=='__main__':
    a=sys.argv[1:]
    if '-q' in a: a.remove('-q'); Q.update(px=256,s=10)
    for n in a:
        t=time.time()
        try: globals()[n](); print('DONE',n,round(time.time()-t,1),flush=True)
        except Exception: import traceback; traceback.print_exc()
