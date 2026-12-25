from lib import *
def build(at):
    rn=random.Random(8); K=V(0,-.42,2.35) # kiln heart
    clay=cracks(mat('clay','#a8674a','#4a2c24',rough=.7,scale=3,bump=.6,wet=.12),col='#ff4508',hot='#ff8a2a',st=6 if at else 4,scale=2.5,w=.04,c=K,r0=.5,r1=1.35 if not at else 2.1); layer(clay,'#d8b190','up',.7,1.05,6,.5); layer(clay,'#27403e','spots',.56,.7,1.8,.6)
    face=layer(cracks(mat('face','#c98d68','#6a3f30',rough=.55,scale=4,bump=.45,wet=.25),col='#ff4508',hot='#ff8a2a',st=4,scale=3.2,w=.02,c=(0,-1.45,3.0),r0=.1,r1=.62 if not at else 1.0),'#3a2a28','spots',.6,.74,3,.5)
    brick=tint(layer(layer(mat('brick','#8a4630','#3c201a',rough=.85,scale=5,bump=.8),'#141110','spots',.5,.66,2.4,.85),'#b9a88c','up',.8,1.1,6,.5),.5,1.3,.1)
    wool=layer(layer(mat('wool','#2c3a3f','#11191c',rough=.9,scale=7,bump=.22),'#5d5742','spots',.58,.72,3,.45),'#3f5b4c','low',.1,.9,3,.6,.35); shaw=layer(mat('shaw','#5a2a2a','#200f12',rough=.9,scale=8,bump=.5),'#8a7a5c','spots',.6,.75,4,.4); scarf=layer(mat('scarf','#6b5a44','#2a211a',rough=.9,scale=8,bump=.5),'#2c2620','spots',.52,.7,3,.7)
    apron=layer(mat('apron','#6a4a32','#25180f',rough=.55,scale=4,bump=.28,wet=.2),'#0d0a08','low',.7,1.7,3,.85)
    iron=layer(mat('iron','#474d50','#191c1f',rough=.42,metal=.85,scale=8),'#8a4320','spots',.48,.62,6,.9,.85); wood=tint(grain(mat('wood','#7a5a3c','#2a1b12',rough=.7,scale=1.6,bump=.8),2,14),.7,1.2); bone=mat('bone','#d8c6a0','#7a5f40',rough=.5,scale=7); char=mat('char','#a08a68','#2a1c14',rough=.7,scale=5); crust=layer(mat('crust','#b87a3c','#5a3018',rough=.7,scale=5,bump=.8),'#e8cf9a','up',.6,1,7,.6)
    dark=mat('dark','#050303',ao=False,bump=0,rough=.9); eye=mat('eye','#ffb040',emit='#ffb040',estr=14 if at else 8,ao=False,bump=0); coals=lava('#ff3c06','#ffa83a',3 if at else 2.4,4.5); fl=flamemat('#ff4a0a','#ffc35a',2.4 if at else 2.2,1.3); em=mat('em','#ff8a30',emit='#ff6a18',estr=5,ao=False,bump=0); ropem=grain(mat('rope','#94794f','#40301f',rough=.9,scale=3),1,3); hairm=tint(mat('hair','#8f8672','#3a342a',rough=.6,scale=5),.5,1.4)
    # skirt: brick kiln dome showing through a torn wool robe
    rad=lambda z:1.12*(1-(z/2.35)**2.6*.42)
    for i in range(13):
        z=.08+i*.145; r=rad(z); n=int(r*2*math.pi/.31)
        for j in range(n):
            a=(j+(i%2)*.5)/n*360
            if abs((a+180)%360-180)<74 and rn.random()>.05: box(.285,.17,.125,R(0,0,a)@T(0,-r*.92-rn.uniform(0,.035),z)@R(rn.uniform(-4,4)-6-i,rn.uniform(-3,3),rn.uniform(-4,4)),brick,.02,i*40+j)
    fuse([ball((0,0,.2),1,s=(1.0,.92,.4)),sweep([(0,0,.1),(0,0,1.2),(0,0,1.9)],[1.0,.95,.75],None,seg=24)],coals,.05,2)
    robe([(2.55,.5,.42,.05),(2.1,.86,.74,.03),(1.3,1.28,1.12,.03),(.55,1.55,1.36,.06),(.0,1.78,1.6,.08)],wool,(38,322),13,.15,3,.5,.1,pinch=1.5,thick=.03,side=.09,hs=1.7)
    robe([(2.5,.62,.5,.05),(2.0,1.0,.86,.03),(1.35,1.32,1.16,.05),(.85,1.5,1.3,.06)],shaw,(48,312),11,.13,6,.62,.16,thick=.025,side=.1,hs=1.5)
    # apron, burnt, hung with bones
    robe([(1.86,.72,1.0,.0),(1.4,.95,1.16,.0),(.8,1.1,1.28,.0),(.42,1.16,1.34,0)],apron,(-30,24),7,.05,9,.55,.12,30,40,2,thick=.03,side=.12,hs=1.4)
    # torso
    tor=fuse([ball((0,.22,3.0),.8,s=(1.2,.86,.85)),ball((0,.35,3.35),.55,s=(1.35,.9,.7)),ball((0,.1,2.3),.72,s=(1.05,.86,.95)),ball((-.82,.05,3.18),.36,s=(1.1,1,.9)),ball((.82,.05,3.18),.36,s=(1.1,1,.9)),sweep([(0,.15,3.5),(0,-.25,3.62),(0,-.62,3.55)],[.4,.28,.22],None)],clay,.03,6,.05,3,2)
    fast.cutball(tor,ball(K+V(0,-.02,.08),.64,s=(.86,1.0,1.14))) 
    tor.data.materials.append(dark)
    # furnace: hearth, coals, baking bones, fire
    ball(K+V(0,.32,-.1),.5,coals,s=(1,.5,1.1)); 
    for i in range(34): a=rn.random()*6.3; q=rn.random()**.5; ball(K+V(math.cos(a)*q*.5,math.sin(a)*q*.3+.02,-.5+rn.random()*.12),.07+rn.random()*.05,coals if rn.random()<.6 else brick,s=(1,1,.8),seg=10)
    for p,r,k in ((V(-.2,-.2,-.24),(5,14,18),.36),(V(.22,-.13,-.27),(-6,-20,-20),.33),(V(.02,-.02,.05),(10,5,4),.3)): skull(T(*(K+p))@R(*r)@S(k),char,None,.035,3)
    for i in range(9): a=K+V(rn.uniform(-.42,.42),rn.uniform(-.28,.0),-.42+rn.random()*.2); d=V(rn.uniform(-1,1),rn.uniform(-.5,.2),rn.uniform(-.2,.6)).normalized()*.24; sweep([a-d,a-d*.7,a,a+d*.7,a+d],[.05,.026,.022,.026,.05],char,seg=10,sub=4)
    flames(K+V(0,.14,-.4),.85 if at else .7,fl,13,4,.55); pt(K+V(0,-.2,.12),60 if at else 32,'#ff6a1a',.2); pt(K+V(0,-1.0,-.2),26 if at else 14,'#ff7a24',.25)
    # brick arch around the mouth and curved clay ribs closing over it
    for i in range(17):
        a=math.radians(-28+i*236/16); r=.66; c=V(math.cos(a)*r*.98,-.26-.1*math.sin(max(0,a)),math.sin(a)*r*1.12+.02); M=T(*(K+c))@Matrix.Rotation(-a+math.pi/2,4,'Y'); box(.2,.3,.2,M@R(0,0,rn.uniform(-5,5)),brick,.02,i+300)
    beam(K+V(-.72,-.36,-.42),K+V(.72,-.36,-.42),.36,.11,iron,0,1); 
    for i in range(9): x=-.44+i*.11; sweep([K+V(x,-.5,-.62),K+V(x,-.53,-.45)],.018,iron,seg=8,sub=2)
    sweep([K+V(-.5,-.52,-.62),K+V(.5,-.52,-.62)],.026,iron,seg=8); 
    for i in range(4):
        z=.62-i*.235
        for s in (-1,1): w=.72-.03*i; sweep([K+V(s*w,.02,z+.1),K+V(s*(w-.05),-.42,z+.09),K+V(s*(.4+.05*(i==3)),-.62,z+.0),K+V(s*(.13+.05*i+rn.random()*.05),-.62,z-.07)],[.075,.075,.062,.03],clay,flat=.75,prof=lambda th,t:1+.09*math.sin(t*23+i))
    sweep([K+V(0,-.5,1.05),K+V(.01,-.62,.8),K+V(-.01,-.64,.58)],[.1,.09,.05],clay)
    with grp(T(*(K+V(.74,-.38,-.32)))@R(0,0,-62)): # door hanging open
        box(.72,.05,.86,T(.38,0,.33),iron); [beam((.04,-.045,z),(.72,-.045,z),.07,.03,iron) for z in (.08,.58)]; torus(.07,.016,iron,T(.6,-.07,.33)@R(90,0,0)); [ball((x,-.04,z),.022,iron,seg=8) for x in (.1,.38,.68) for z in (.08,.58)]
    # chimney pots on the hunch
    for x,y,h,r,l in ((-.5,.5,1.05,.17,-13),(.02,.62,1.5,.2,3),(.5,.52,.85,.16,15)):
        with grp(T(x,y,3.45)@R(-6,l,0)):
            sweep([(0,0,-.1),(0,0,h*.4),(0,0,h*.86)],[r*1.15,r,r*.85],brick,seg=24,sub=8,prof=lambda th,t:1+.02*math.sin(t*60),round_end=False); torus(r*.95,.045,brick,T(0,0,h*.86)); torus(r*1.15,.05,iron,T(0,0,h*.3)); ball((0,0,h*.86),r*.72,coals,s=(1,1,.3)); flames((0,0,h*.86),.34 if not at else .6,fl,5,int(h*10),.3)
        pt(R(-6,l,0)@V(0,0,h+.15)+V(x,y,3.45),4,'#ff7a24',.08)
    # shoulder mantle
    robe([(3.5,.5,.36,.2),(3.42,.95,.62,.2),(3.05,1.32,.82,.16),(2.6,1.42,.92,.16)],scarf,(66,294),9,.11,12,.6,.12,24,90,2,thick=.03,side=.12,hs=1.6,t0=.15)
    # head
    HM=T(-.04,-1.05,3.62 if not at else 3.7)@R(4 if not at else -12,-7,-8)@S(1.3)
    with grp(HM):
        L=[ball((0,.08,.2),.42,s=(.9,1,.98)),ball((0,-.12,-.05),.3,s=(1.0,.9,1.1)),sweep([(-.33,-.18,.17),(-.18,-.36,.24),(0,-.35,.2),(.18,-.36,.24),(.33,-.18,.17)],[.06,.085,.06,.085,.06],None),sweep([(0,-.34,.2),(0,-.52,.13),(.015,-.68,-.02),(.03,-.7,-.17),(.03,-.63,-.25)],[.06,.075,.09,.075,.02],None),sweep([(-.3,-.28,.27),(-.17,-.42,.2),(-.05,-.42,.1)],[.05,.075,.05],None),sweep([(.3,-.28,.27),(.17,-.42,.2),(.05,-.42,.1)],[.05,.075,.05],None),ball((0,-.5,-.07),.09,s=(1.35,1,.8)),sweep([(-.27,-.02,-.2),(-.19,-.26,-.42),(0,-.42,-.5),(.19,-.26,-.42),(.27,-.02,-.2)],[.07,.075,.1,.075,.07],None),sweep([(0,-.4,-.5),(0,-.55,-.52),(0,-.62,-.43)],[.1,.075,.02],None),ball((.07,-.67,-.02),.035)]
        L+=[ball((s*.24,-.24,.0),.12,s=(1,.8,.8)) for s in (-1,1)]+[sweep([(s*.12,-.42,-.04),(s*.24,-.36,-.16),(s*.23,-.3,-.33)],[.02,.035,.015],None,seg=8,sub=4) for s in (-1,1)]+[sweep([(s*.05,-.42,.33+z),(s*.17,-.38,.35+z),(s*.28,-.24,.31+z)],.018,None,seg=6,sub=4) for s in (-1,1) for z in (0,.07,.13)]
        h=fuse(L,face,.016,2,.016,7,4)
        for s in (-1,1): fast.cutball(h,ball((s*.155,-.42,.12),.092,s=(1.15,1.1,.72)))
        fast.cutball(h,ball((0,-.42,-.33 if not at else -.34),.14,s=(1.45,1.5,.42 if not at else .85))); ball((0,-.25,-.32),.15,coals if at else dark,s=(1.3,.7,.8 if at else .4))
        for s in (-1,1): ball((s*.155,-.335,.12),.036,eye,seg=16); sweep([(s*.19,-.06,.72)],.02) if 0 else None
        for i,(x,t) in enumerate(((-.16,0),(-.115,0),(-.075,0),(-.02,0),(.055,0),(.095,0),(.14,0),(-.13,1),(-.09,1),(-.03,1),(.02,1),(.075,1),(.125,1))): z=-.275 if t==0 else (-.385 if not at else -.44); sweep([(x,-.41+abs(x)*.3,z),(x+.005,-.44+abs(x)*.3,z+(.05+.05*rn.random())*(1 if t else -1))],[.02,.004],bone,seg=8,sub=2)
        for s in (-1,1): sweep([(s*.4,.02,.2),(s*.49,.04,.3),(s*.5,.06,.12),(s*.42,.04,-.02)],[.03,.045,.045,.03],face,flat=.6); torus(.06,.012,iron,T(s*.46,.03,-.09)@R(90,0,60))
        for i in range(40): s=rn.choice((-1,1)); a=V(s*rn.uniform(.33,.42),rn.uniform(-.14,.1),rn.uniform(.2,.5)); l=rn.uniform(.5,1.15); sweep([a,a+V(s*.12,-.08,-.12),a+V(s*rn.uniform(.05,.25),-.1+rn.uniform(-.1,.1),-l*.55),a+V(s*rn.uniform(.05,.35),rn.uniform(-.1,.1),-l*.9)],[.016,.02,.014,.004],hairm,seg=6,sub=6)
        robe([(.68,.05,.05,.08),(.62,.3,.34,.08),(.36,.5,.5,.1),(-.05,.5,.52,.14),(-.42,.62,.6,.2)],scarf,(48,312),8,.05,7,.5,.06,26,80,2,thick=.02,side=.05,t0=.25)
        sweep([(-.41,-.22,.4),(-.2,-.41,.52),(0,-.44,.55),(.2,-.41,.52),(.41,-.22,.4)],[.05,.065,.06,.065,.05],scarf,flat=.6)
        for x,l in ((-.24,-30),(-.08,-10),(.1,12),(.27,32)): d=R(0,l,0)@V(0,-.12,1); a=V(x,-.3,.5); sweep([a,a+d*.18,a+d*.36,a+d*.42],[.028,.02,.022,.04],bone,seg=8,sub=4) # bone pins
    pt(HM@V(0,-.75,.1),3.5 if not at else 9,'#ff9a40',.06)
    # arms
    def arm(a,b,c,sd):
        a,b,c=map(Vector,(a,b,c)); o=fuse([ball(a,.26),sweep([a,a.lerp(b,.5)+V(0,0,-.04),b],[.23,.17,.13],None),ball(b,.17),sweep([b,b.lerp(c,.35),c],[.14,.165,.085],None),sweep([b,b+(b-a).normalized()*.2+V(0,0,.02)],[.1,.02],None,sub=3)],clay,.026,5,.03,5,sd)
        X=(c-b).normalized()
        for t in (.55,.68,.8): q=b.lerp(c,t); torus(.12+.02*(1-t),.018,iron,T(*q)@X.to_track_quat('Z','Y').to_matrix().to_4x4()@R(8,0,0)) # bangles
        return X
    def sleeve(a,b,m,sd):
        a,b=Vector(a),Vector(b); X=(b-a); L=X.length; q=X.normalized().to_track_quat('-Z','Y').to_matrix().to_4x4()
        with grp(T(*a)@q): robe([(.12,.24,.24,0),(-L*.4,.3,.3,0),(-L*.85,.38,.42,0),(-L*1.05,.45,.5,0)],m,(-180,180),7,.08,sd,.6,.1,22,56,2,thick=.022,hs=1.3)
    # viewer-left arm holds the peel
    A,B,C=((-.92,.0,3.2),(-1.6,-.42,2.65),(-1.62,-.98,3.05)) if not at else ((-.92,.0,3.25),(-1.65,-.35,3.2),(-1.72,-.9,3.6))
    arm(A,B,C,2); sleeve(A,B,scarf,5); C=Vector(C); ax=(V(-.12,-.05,1) if not at else V(-.2,-.3,1)).normalized(); up=ax; G=C+V(.02,-.16,.12)
    M=Matrix((V(1,0,0)-up*up.x,(-up.cross(V(1,0,0)))*1,up)).transposed(); 
    with grp(T(*C)@R(28,-14,0)@S(.72)): hand(Matrix(),clay,mat('nail','#1d1512',rough=.3,wet=.6),(.85,.85,.85,.8,.9),.02,1,.026,.9,4,1.8)
    lo=G-ax*(2.85 if not at else 2.2); hi=G+ax*(1.25 if not at else .62); sweep([lo,G-ax*1.2+V(.02,0,0),G,hi],[.045,.05,.052,.05],wood,seg=12)
    X_=(V(1,-.25,0)-ax*ax.dot(V(1,-.25,0))).normalized(); PM=Matrix((X_,ax.cross(X_),ax)).transposed().to_4x4(); PM.translation=hi
    with grp(PM):
        sh=[(0,0,-.05),(0,0,.12),(0,0,.3),(0,0,.75),(0,0,1.0)]; sweep(sh,[.06,.2,.42,.45,.3],wood,seg=24,sub=6,flat=.09,up=(0,1,0)); sweep([(-.44,0,.62),(-.33,0,.95),(0,0,1.06),(.33,0,.95),(.44,0,.62)],.03,iron,seg=8); torus(.075,.025,iron,T(0,0,.02))
        for x,z,k in ((-.17,.42,.34),(.18,.5,.32),(0,.8,.3)): ball((x,-.06,z-.02),k*.55,crust,s=(1,.5,1)); skull(T(x,-.12,z)@S(k),crust,dark,.04,2)
        for i in range(3): sweep([(-.36+.3*i,-.07,.24),(-.28+.3*i,-.09,.36)],[.03,.03],bone,seg=8,sub=4)
    # viewer-right arm offers the ember
    A,B,C=((.92,.0,3.2),(1.62,-.5,2.62),(1.5,-1.35,2.72)) if not at else ((.92,.0,3.25),(1.65,-.6,3.1),(1.7,-1.4,3.1))
    arm(A,B,C,7); sleeve(A,B,scarf,8); C=Vector(C)
    HMx=T(*C)@(R(78,0,-6) if not at else R(20,14,0))
    with grp(HMx@S(.86)): hand(Matrix() if not at else Matrix(),clay,mat('nail','#1d1512',rough=.3,wet=.6),(.35,.28,.3,.4,.3) if not at else (.25,.15,.2,.35,.1),.3,-1,.024,.85,5,2.2)
    # palm up when idle: roll so the palm faces the sky, fire sits above it
    if not at: fc=C+V(.0,-.42,.32); ball(fc,.15,coals); flames(fc+V(0,0,-.05),.62,fl,11,3,.28); pt(fc+V(0,-.25,.2),14,'#ff7a24',.1)
    else: fc=C+V(.16,-.45,1.02); ball(fc,.2,coals); flames(fc+V(0,.05,-.2),.95,fl,18,3,.34,(.2,.05)); pt(fc+V(0,-.45,.1),34,'#ff6a1a',.2); motes(fc+V(0,0,.3),(1.6,.8,1.8),50,.022,em,3,2.5)
    # belt: rope, pots, ladle, garland of bones
    sweep([(math.sin(a)*.93,-math.cos(a)*.95-.02,1.83-.06*math.cos(a)) for a in np.linspace(-1.9,1.9,13)],.05,ropem,sub=14,prof=lambda th,t:.8+.3*abs(math.sin(1.5*(th+t*130))))
    for x,h,k in ((-.78,.5,.19),(-.5,.75,.15),(.72,.42,.2)):
        a=V(x,-math.sqrt(max(.1,.93-x*x))-.08,1.8); b=a+V(0,-.16-.12*h,-h); sweep([a,b],.014,ropem,seg=6)
        with grp(T(*b)@S(k)): sweep([(0,0,-1.5),(0,0,-1.2),(0,0,-.6),(0,0,-.15),(0,0,.05),(0,0,.12)],[.5,.9,1,.55,.5,.68],brick,seg=24); torus(.5,.07,ropem,T(0,0,-.1))
    for i in range(8): x=-.36+i*.105; a=V(x,-1.03+abs(x)*.15,1.76-.03*(i%2)); l=rn.uniform(.22,.42); b=a+V(0,-.1,-l); sweep([a,a+V(0,-.02,-.06)],.01,ropem,seg=6); sweep([a+V(0,-.02,-.05),a.lerp(b,.3),a.lerp(b,.7),b],[.035,.017,.017,.038],bone,seg=8,sub=4)
    skull(T(.14,-1.22,1.42)@R(6,-8,-8)@S(.36),bone,dark,.035,1)
    # spill at the foot: bricks, embers, loaves
    for i in range(13): a=rn.uniform(-1.3,1.3); r=rn.uniform(1.5,1.85); box(.28,.16,.13,T(math.sin(a)*r,-math.cos(a)*r*.75,.08)@R(rn.uniform(-15,15),rn.uniform(-15,15),rn.random()*180),brick,.03,i+700)
    for i in range(12): a=rn.uniform(-1.3,1.3); r=rn.uniform(1.35,1.8); ball((math.sin(a)*r,-math.cos(a)*r*.75,.06),.05+rn.random()*.04,coals,seg=8)
    motes((0,-.4,4.4),(2.6,.8,1.8),40 if not at else 90,.018,em,1,2.2); motes(K+V(0,-.7,.5),(1.1,.4,1.3),26,.014,em,2,2)
    turn(-12); rig(5,k=.85); lamp((-1.5,-8,3.5),260,'#bfe0dc',4,(0,0,2)); shot(6.2,12,80,.0,.1)
    return dict(sat=1.02,bloom=0.4,fire=1.0)
go('b_witch',build)
