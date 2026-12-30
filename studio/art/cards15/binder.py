from shelf import *
def bonefinger(m,a,b,r,k=1):
    """one finger bone from a to b: waisted shaft, knuckled ends"""
    a,b=V3(a),V3(b); d=b-a; u=d.cross(V3((0,1,0))); u=(u.normalized() if u.length>1e-3 else V3((1,0,0)))*r*.42
    return [tube([a,a+d*.18,a+d*.5,a+d*.82,b],[r*1.0,r*.72,r*.55,r*.68,r*.9],None,12),ball(a+u,r*.72,seg=14),ball(a-u,r*.72,seg=14),ball(b+u*.8,r*.60,seg=14),ball(b-u*.8,r*.60,seg=14)]
def handbell():
    L=start(); br=M('bb','#c88a44','#5a3818',1,.28,'#ffe0a8',1,cav='#0c0603',grime='#2f9a84',gamt=.6,kind='hammer',bump=.35,scale=4.5,wet=.3); ir=iron_('cl',.4); wo=L['wood']; rp=L['rope']
    with group(T_((-.22,0,.62),(-34,34,0))): # mouth down and to the right... the handle leans up left
        b=lathe([(1.02,-1.52),(1.06,-1.44),(1.00,-1.30),(.84,-1.02),(.70,-.55),(.63,-.12),(.52,.14),(.32,.27),(.10,.30),(.10,.22),(.30,.18),(.44,.06),(.55,-.18),(.61,-.55),(.74,-1.0),(.90,-1.30),(.96,-1.50)],br,110)
        cut(b,ball((-.55,-.92,-1.58),.26,s=(1,1.2,1.1),seg=10)); b.data.materials.clear(); b.data.materials.append(br); sharp(b,40)
        for z,r in((-1.22,.965),(-1.12,.905),(-.10,.625),(-.02,.605)): torus((0,0,z),r,.022,br,seg=96)
        lathe([(0,.28),(.17,.28),(.19,.34),(.13,.42),(.15,.50),(.10,.54),(0,.54)],br,40); tube([(0,0,.5),(0,0,.8),(0,0,1.25),(0,0,1.62)],[.12,.155,.165,.13],wo); wrap([(0,0,.66),(0,0,1.40)],[.155,.17],rp,11,.036); lathe([(0,1.55),(.15,1.55),(.19,1.62),(.19,1.70),(.12,1.78),(0,1.79)],br,36)
        tube([(0,0,-.1),(.10,-.05,-.7),(.42,-.12,-1.35),(.70,-.18,-1.82)],[.045,.05,.06,.075],ir); ball((.76,-.19,-1.93),.185,ir,s=(1,1,1.1)); barnacles((-.55,-.72,-1.0),.22,12,L['barn'],(-.5,-.9,.2),.055,3)
    lights(380,920,420,60,1.1); pt((.1,-.9,-1.4),14,'#ffb050',.3); cam0(4.0,el=0,at=(.02,0,.16)); shootc('handbell')
def stitch():
    L=start(); oc=M('oil','#46585c','#131c20',0,.26,'#a8c0c4',.25,cav='#030708',bump=.35,scale=3.2,wet=.7); rd=M('thr','#d01822','#5a0408',0,.35,'#ff9080',.7,cav='#200002',bump=.5,scale=22,wet=.4,emit='#ff1020',estr=.05); st=M('ndl','#d8e0e4','#6a787e',1,.16,'#ffffff',1,cav='#050a0c',grime='#8a4a20',gamt=.2,bump=.06,scale=5); dk=M('dk','#020304',None,0,.9,bump=0)
    # the cloth is a sheet in X/Y with a long tear along X: shut on the left, gaping on the right
    line_=lambda x:.10*math.sin(x*1.1+.5); gap=lambda x:.40*max(0,min(1,(x-.10)/1.7))**.8
    for k in (-1,1):
        n,m_=150,70; V=[]
        for i in range(n):
            x=-3.4+6.8*i/(n-1); g=gap(x)*(1+.12*noise.noise(V3((x*4,k,0))))
            for j in range(m_):
                t=j/(m_-1); y=line_(x)+k*(g+.015+3.2*t**1.35); d=abs(y-line_(x)); curl_=.20*math.exp(-((d-g)/.16)**2)*(.35+g*2.0); puck=0
                for s_ in range(5): puck+=.10*math.exp(-((x-(-1.62+s_*.40))/.10)**2)*math.exp(-d/.5)
                V.append((x,y,.05*math.sin(x*2.1+y*1.5)+.09*noise.fractal(V3((x*.8,y*.8,2)),1,2,3)+curl_-puck+.05*math.exp(-d/.3)*math.sin(x*7.8)))
        o=obj(V,[(i*m_+j,i*m_+j+1,(i+1)*m_+j+1,(i+1)*m_+j) for i in range(n-1) for j in range(m_-1)],oc,180); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=.045; act(o); bpy.ops.object.modifier_apply(modifier='s')
    plate([(-4,-4),(4,-4),(4,4),(-4,4)],dk,.02,.01,p=(0,0,-.5),rot=(-pi/2,0,0))
    for i in range(5): x=-1.62+i*.40; y=line_(x); tube([(x-.13,y-.36,.0),(x-.09,y-.30,.16),(x,y,.24),(x+.09,y+.30,.16),(x+.13,y+.36,.0)],.048,rd,12); i<4 and tube([(x+.13,y+.36,.02),(x+.2,y+.1,.0),(x+.27,y-.36,.02)],.03,rd,8)
    # the needle, half through, standing up; its thread runs back to the last stitch
    P=[(.62,.62,-.25),(.52,.42,.15),(.46,.20,.85),(.66,.10,1.65),(1.12,.20,2.25)]; tube(P,[.004,.066,.082,.078,.070],st,16); q=V3(P[-1]); dq=(q-V3(P[-2])).normalized(); torus((0,0,0),.12,.036,st,(pi/2,0,0),(.62,1,1.5)).data.transform(Matrix.Translation(q+dq*.12)@dq.to_track_quat('Z','Y').to_matrix().to_4x4())
    e=q+dq*.13; y=line_(-.02); tube([(.11,y+.36,.02),(.0,y+.7,.5),(.05,y+.95,1.4),(.65,.75,2.25),e+V3((0,.10,.0)),e+V3((0,-.10,-.02)),e+V3((.15,-.35,-.25)),e+V3((.10,-.5,-.75))],.032,rd,10)
    lights(230,560,260,0,1.1,(0,0,.3)); cam0(3.5,el=40,at=(-.05,.15,.68)); shootc('stitch')
def broth():
    L=start(); tn=M('tin','#b4bec0','#4c585c',1,.26,'#ffffff',1,cav='#04080a',grime='#7a4a28',gamt=.4,kind='hammer',bump=.35,scale=5,wet=.3); bo=M('bo','#dccba0','#7c6440',0,.38,'#fff6dc',.8,cav='#20140a',bump=.4,scale=7,wet=.6,sss=.08); so=M('so','#8a1a10','#3a0604',0,.06,None,0,bump=.12,scale=5,wet=1,emit='#ff3a10',estr=.10); rn=random.Random(3)
    b=lathe([(0,-.92),(.66,-.92),(.72,-.88),(.70,-.80),(.71,.50),(.71,.74),(.76,.78),(.76,.84),(.70,.85),(.66,.78),(.66,.40),(.66,-.8),(0,-.8)],tn,100)
    for v in b.data.vertices: # dents
        for p,r,d in(((-.5,-.55,.05),.38,.13),((.35,-.65,-.45),.30,.10),((.62,-.35,.45),.25,.08)): e=(v.co-V3(p)).length; v.co-=V3((v.co.x,v.co.y,0)).normalized()*d*math.exp(-(e/r)**2)
    [torus((0,0,z),.718,.020,tn,seg=90) for z in(-.70,.60)]; lathe([(0,.62),(.30,.625),(.66,.63),(.66,.55),(0,.55)],so,60); [ball((rn.uniform(-.45,.45),rn.uniform(-.45,.45),.63),rn.uniform(.04,.10),so,s=(1,1,.4),seg=16) for _ in range(9)]
    # bone fingers come round the front from the right, the thumb over the rim on the left of them
    B=[]; W_=V3((1.62,-.25,-.75))
    for i in range(4):
        z=.36-.33*i; q=[(1.28,-.25,z*.75-.12),(1.0,-.80,z+.02),(.42,-1.02,z+.02),(-.06,-.98,z-.02),(-.36,-.86,z-.05)]; r=.125-.008*i
        for j in range(4): B+=bonefinger(None,q[j],q[j+1],r*(1-.08*j))
        B+=bonefinger(None,(1.72,-.10,-.62-.09*i),(1.28,-.25,z*.75-.12),.12)
    for a,b_ in(((1.70,-.05,-.45),(1.22,-.10,.28)),((1.22,-.10,.28),(.92,-.42,.72)),((.92,-.42,.72),(.55,-.55,.98))): B+=bonefinger(None,a,b_,.135)
    B+=[ball((1.72+.13*(i%3),-.1+.1*(i%2),-.72-.12*(i//3)),.15,seg=14) for i in range(6)]
    B+=[tube([(1.82,-.12,-.85),(2.15,-.10,-1.3),(2.6,-.1,-2.0)],[.17,.12,.17]),tube([(2.0,.08,-.78),(2.4,.10,-1.15),(3.0,.1,-1.7)],[.13,.09,.13])]
    skin(B,bo,.019,2,.014,9); 
    t=bvh([o for o in allmesh() if o.data.materials and o.data.materials[0]==bo])
    for x,z,n,r in((1.55,-.55,9,.22),(1.05,-.62,7,.14),(.75,.02,5,.10),(1.85,-1.0,8,.16),(.30,-.62,4,.08)):
        p=onf(t,x,z,0); p and barnacles(p,r,n,L['barn'],(0,-1,.2),.058,int(x*20))
    weed([(1.35,-.55,-.62),(1.32,-.72,-1.0),(1.42,-.66,-1.45),(1.35,-.6,-1.9)],.09,L['kelp'],2)
    lights(400,900,420,40,1.1); pt((-.1,-.1,1.5),26,'#ffb060',.3); cam0(4.1,el=19,at=(.38,0,-.02)); print('TOP',onscreen((0,0,.65))); shootc('broth')
def reckon():
    L=start(); br=M('db','#c89046','#5a3a18',1,.26,'#ffe6b0',1,cav='#0c0603',grime='#2f9a84',gamt=.55,bump=.3,scale=6,wet=.3); bo=M('bo','#eadbb4','#94784e',0,.35,'#fffaec',.8,cav='#20140a',bump=.35,scale=7,wet=.6,sss=.1); st=pool(wetstone('sl','#20292e','#090e11',3),1.3,3.0); rp=M('ll','#c0a06a','#5c421f',0,.55,'#f0deb0',.5,cav='#140a04',bump=.7,scale=14,wet=.4); top=V3((0,0,2.35)); T=[V3((-.92,-.10,.06)),V3((.88,-.28,.06))]
    for k,e in zip((-1,1),T):
        d=(e-top); m=top+d*.50; s=V3((k*.12,0,0)); tube([top+V3((k*.06,0,.0)),top+d*.12+s,top+d*.32+s*1.1,m+s*.2],[.13,.115,.085,.075],br,16); a=m-d*.02; along(lathe([(0,-.10),(.10,-.10),(.125,-.05),(.09,0),(.125,.05),(.105,.12),(.0,.12)],br,28),d.normalized(),a)
        J=[m+d*.02,m+d*.20,m+d*.355,m+d*.44]; B=[]; r=(.105,.092,.078)
        for i in range(3): B+=bonefinger(None,J[i],J[i+1],r[i])
        B.append(tube([J[3]-d*.02,J[3]+d*.03,e+V3((0,0,-.06))],[.07,.052,.004])); skin(B,bo,.016,2,.008,10); 
    torus(top,.20,.075,br,(pi/2,0,0)); [lathe([(0,0),(.15,0),(.17,.03),(.15,.09),(0,.10)],br,30,tuple(top+V3((0,s*.08,0))),(-s*pi/2,0,0)) for s in(-1,1)]; torus(top+V3((0,0,.34)),.135,.035,br,(pi/2,0,0)); tube([top+V3((-.45,-.02,-.85)),top+V3((0,-.05,-.80)),top+V3((.45,-.02,-.85))],.028,br); barnacles(top+V3((-.20,-.12,-.45)),.12,7,L['barn'],(-.3,-1,0),.045,3)
    q=[(-3.2,.5,.08),(-2.0,.15,.08),(-.92,-.08,.08),(0,.12,.08),(.88,-.28,.08),(1.9,-.55,.08),(3.2,-.2,.08)]; twist(q,.088,rp,32,3,16); S=spl(q,16)
    for i in range(7,96,9): c=S[i]; skin([ball(c,.15,s=(.9,1,.9),seg=14)],rp,.03,1); torus((0,0,0),.12,.05,rp,seg=20).data.transform(Matrix.Translation(c+V3((0,0,.03)))@Matrix.Rotation(pi/2,4,'Y')@Matrix.Rotation(.4,4,'X')); [tube([c+V3((.02*k,.05,.08)),c+V3((.10*k,-.14,.10)),c+V3((.16*k,-.30,-.04))],[.03,.026,.018],rp,8) for k in(-1,1)]
    def h(x,y): d,_=noise.voronoi(V3((x*.55,y*.8,3))); return -.035+.05*math.floor(noise.noise(V3((x*.7,y*.9,1)))*4)/4*.6-.05*(1-min(1,(d[1]-d[0])/.05))+.012*noise.fractal(V3((x*4,y*4,0)),1,2,4)
    ground(st,h,260,8); lights(360,900,420,20,1.15,(0,0,1)); cam0(3.95,el=14,at=(0,0,1.18)); shootc('reckon')
def highwater():
    L=start(); w=foamwater('#0a3f4a','#eef8f6',3.4,.60,.76,(-.50,.42,.24)); wo=grain(M('po','#7a5a3c','#22140b',0,.40,'#d8b888',.8,cav='#060302',kind='wood',bump=1,scale=4,wet=.8),(3,3,.25)); wh=M('wh','#e8e0cc','#9a8f78',0,.5,'#ffffff',.6,cav='#141008',bump=.5,scale=8,wet=.4); rd=M('rd','#c0281c','#5a0c08',0,.45,'#ff9a80',.6,cav='#140402',bump=.5,scale=8,wet=.4); ir=iron_('cp',.6); rn=random.Random(4)
    # the ring: a wall of water going round, its lip curling outward
    pr=[(2.9,-.62),(2.3,-.55),(1.75,-.38),(1.36,.05),(1.22,.55),(1.30,.92),(1.52,1.10),(1.78,1.06),(1.93,.86)]; n=220; q=spl([V3((r,0,z)) for r,z in pr],9); m_=len(q); V=[]
    for i in range(n):
        a=2*pi*i/n; c_,s_=math.cos(a),math.sin(a); hh=(1.0+.12*math.sin(a*3+1)+.12*noise.noise(V3((c_*2,s_*2,1))))*(.72+.28*s_ if s_<0 else 1); tr=.30*noise.noise(V3((c_*6,s_*6,2)))+.22*noise.noise(V3((c_*15,s_*15,5)))
        for j,c in enumerate(q): t=j/(m_-1); z=-.6+(c.z+.6)*hh*(1+tr*t**2); r=c.x+tr*.5*t**2+.07*noise.fractal(V3((c_*c.x*2,s_*c.x*2,c.z*2)),1,2,4); V.append((c_*r,s_*r,z))
    o=obj(V,[(i*m_+j,i*m_+j+1,((i+1)%n)*m_+j+1,((i+1)%n)*m_+j) for i in range(n) for j in range(m_-1)],w,180); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=.07; act(o); bpy.ops.object.modifier_apply(modifier='s')
    for i in range(150): a=rn.uniform(0,6.28); d=rn.uniform(1.4,2.7); ball((math.cos(a)*d,math.sin(a)*d,rn.uniform(.5,1.7)-.35*abs(d-1.9)),rn.uniform(.012,.05),w,seg=10)
    obj([(math.cos(a)*r,math.sin(a)*r,-.12+.05*math.sin(r*13)+.03*math.sin(a*5+r*6)) for r in np.linspace(.02,1.42,40) for a in np.linspace(0,2*pi,97)[:-1]],[(i*96+j,i*96+(j+1)%96,(i+1)*96+(j+1)%96,(i+1)*96+j) for i in range(39) for j in range(96)],M('iw','#1c7f8a','#07323c',0,.07,None,0,bump=.3,scale=4,wet=1,emit='#1f9aa0',estr=.12),180); pt((0,-.75,.55),16,'#7fe0e8',.3)
    block(wo,(0,0,.65),(.62,.62,3.7),(0,0,8),4,.03)
    with group(T_((0,0,0),(0,0,8))):
        for i in range(9): z=.05+i*.24; plate([(-.312,-.055),(.0 if i%2 else .20,-.055),(.0 if i%2 else .20,.055),(-.312,.055)],wh if i%3 else rd,.02,.01,p=(0,-.325,z)); plate([(-.312,-.055),(.10,-.055),(.10,.055),(-.312,.055)],wh if i%3 else rd,.02,.01,p=(-.325,0,z),rot=(0,0,-pi/2))
        plate([(-.38,-.38),(.38,-.38),(.38,.38),(-.38,.38)],ir,.07,.03,p=(0,0,2.52),rot=(-pi/2,0,0)); lathe([(.44,2.40),(.46,2.40),(.46,2.48),(.44,2.48)],ir,4,rot=(0,0,pi/4)); torus((0,-.40,2.10),.16,.035,ir,(pi/2,0,0))
    barnacles((-.10,-.34,.42),.24,16,L['barn'],(0,-1,0),.05,3); 
    n=150; V=[(x,y,-.60+.05*math.sin(math.hypot(x,y)*7)*math.exp(-abs(math.hypot(x,y)-2.6)*.5)+.05*noise.fractal(V3((x,y,1)),1,2,4)) for y in np.linspace(-4.5,8,n) for x in np.linspace(-6,6,n)]; obj(V,[(j*n+i,j*n+i+1,(j+1)*n+i+1,(j+1)*n+i) for j in range(n-1) for i in range(n-1)],pool(M('bw','#07222a','#030e12',0,.22,None,0,bump=.3,scale=2.5,wet=.3),2.2,4.2),180)
    lights(420,640,300,0,1.35,(0,0,.6)); cam0(4.7,el=17,at=(0,0,.92)); print('BASE',onscreen((0,0,-.2))); shootc('highwater')
if __name__=='__main__': go(vars())
