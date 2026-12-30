from shelf import *
def longline():
    L=start(); ir=iron_('hk',.35); bl=blood(); rp=L['rope']
    f=lambda t:V3((-2.3+4.6*t,-1.0+3.6*t,1.02-.05*math.sin(pi*t)+.28*t)) # the line runs away to the right
    twist([f(t) for t in (-.1,.25,.5,.75,1.2)],.075,rp,34,3,20)
    for i,(t,s,y) in enumerate(((.17,1.18,-8),(.45,1.12,6),(.69,1.1,-4),(.90,1.1,8))):
        p=f(t); wrap([p-(f(1)-f(0)).normalized()*.12,p+(f(1)-f(0)).normalized()*.12],[.085,.085],rp,4,.03); torus(p+V3((0,0,-.13)),.10,.035,ir,(0,pi/2,0)); fish_hook(ir,s,p+V3((0,0,-.24)),.10,y); q=p+V3((.34*s,0,-.24-2.05*s)); tube([p+V3((.90*s,-.09,-.24-1.3*s)),p+V3((.86*s,-.12,-.24-1.7*s)),q+V3((.18,-.12,-.02)),q+V3((.0,-.10,-.1))],[.02,.045,.05,.03],bl,8)
        for k,(x,l) in enumerate(((.30,.34),(.55,.16))): b=p+V3((x*s,-.05,-.24-2.06*s+.05*k)); tube([b,b+V3((0,0,-l*.5)),b+V3((0,0,-l))],[.035,.014,.012],bl,8); ball(b+V3((0,0,-l-.04)),.045,bl,s=(1,1,1.5),seg=16); ball(b+V3((.01,0,-l-.36-.1*k)),.032,bl,s=(1,1,1.6),seg=14)
    lights(330,720,300,30,1,(-.6,0,-.2)); pt((-2.2,-1.8,.9),40,'#ffb050',.2); cam0(3.65,el=2,at=(.06,0,-.30)); shootc('longline')
def haulin():
    L=start(); ro=M('tarrope','#c09a64','#5c3e20',0,.5,'#f0d8a8',.5,cav='#120a05',bump=.7,scale=12,wet=.5); ir=iron_('rg',.5); wd=woodm(); cr=M('crab','#e0603a','#7a2414',0,.3,'#ffc8a0',.8,cav='#200806',bump=.5,scale=8,wet=.7); st=wetstone()
    prof=[(1.05,.10),(.86,.17),(.62,.34),(.30,.66),(-.10,.98),(-.52,1.16),(-.92,1.12),(-1.18,.84),(-1.26,.3)]; Pz=np.linspace(0,1,len(prof)); zz=lambda t:float(np.interp(t,Pz,[a for a,_ in prof])); q=spl([V3((r,0,z)) for z,r in prof],12)
    def at_(t,a,k=1): c=q[min(int(t*(len(q)-1)),len(q)-1)]; w=1+.05*math.sin(a*3+t*7); return V3((math.cos(a)*c.x*k*w,math.sin(a)*c.x*k*w,c.z))
    N_=15
    for d in (1,-1):
        for i in range(N_): tube([at_(t,2*pi*i/N_+d*1.25*t**1.1) for t in np.linspace(0,1,26)],.036,ro,8)
    # knots where they cross
    for i in range(N_):
        for j in range(1,12):
            t=((j*pi/N_)/1.25)**(1/1.1)
            if t<.95: ball(at_(t,2*pi*i/N_+1.25*t**1.1 if j%1==0 else 0),.062,ro,seg=12)
    twist([(math.cos(a)*.15,math.sin(a)*.15,1.03) for a in np.linspace(0,6.3,9)],.05,ro,8,3,6); torus((0,0,1.34),.27,.075,ir,(pi/2,0,.25)); twist([(0,.02,1.55),(.02,.0,2.1),(.10,.02,3.2)],.085,ro,9)
    for a,s in ((.4,1),(2.2,1),(3.9,1),(5.2,1)): tube([(math.cos(a)*.12,math.sin(a)*.12,1.02),(math.cos(a)*.10,math.sin(a)*.06,1.16),(math.cos(a)*.06,0,1.26)],.045,ro,8)
    rn=random.Random(4)
    for p,r,l in (((.30,-.50,-.45),(20,62,10),1.25),((-.35,-.35,-.75),(5,-35,-10),1.2),((.1,.2,.0),(-10,20,0),1.1)): o=plate([(-.17,-l),(.16,-l*.94),(.18,l),(-.05,l*.9),(-.17,l*.97)],wd,.05,.02); o.data.transform(T_(p,r))
    def claw(p,r,s):
        with group(T_(p,r,s)): skin([ball((0,0,0),.30,s=(.8,.55,1.15)),tube([(-.10,0,.15),(-.24,0,.50),(-.14,0,.80),(.06,0,.98)],[.17,.15,.10,.01]),tube([(.12,0,.1),(.30,0,.42),(.28,0,.66),(.14,0,.86)],[.12,.10,.06,.01]),tube([(0,0,-.2),(.03,0,-.5),(-.1,0,-.8)],[.15,.12,.13])],cr,.022,3,.02,6)
    claw((-.72,-.78,.02),(35,-50,0),.72); claw((.62,-.92,-.10),(30,40,10),.80); claw((-.12,-1.02,-.72),(60,-100,0),.6)
    for i in range(9): a=rn.uniform(0,6.28); ball((math.cos(a)*.5,math.sin(a)*.5,-.8+rn.uniform(0,.9)),rn.uniform(.22,.4),L['kelp'] if i%2 else st,s=(1,1,.8),seg=24)
    weed([(.75,-.72,-.65),(.95,-.95,-1.0),(.85,-1.0,-1.35),(1.0,-1.0,-1.7)],.09,L['kelp'],3); quay(st,2.2,.12,-1.36)
    lights(330,760,340,40,1.05); pt((-1.7,-1.9,.4),30,'#ffb050',.2); cam0(3.5,el=12,at=(0,0,.12)); shootc('haulin')
SL=.42
def slipway():
    L=start(); st=wetstone('sl','#6c7c80','#222e34',3); ir=iron_('an',.6); bl=blood(); wa=M('bw','#0a1a20','#050c10',0,.06,None,0,bump=.25,scale=2.5,wet=1); w=water('#6fb8c8','#f4ffff',.25)
    def h(x,y):
        row=y/.62; k=math.floor(row); fx=(x+.45*(k%2))/.95; e=min(abs(row-round(row))*.62,abs(fx-round(fx))*.95); s=min(1,e/.06); return -SL*y-.06*(1-s)**2+.025*noise.fractal(V3((x*2,y*2,k*.7)),1,2,4)+.02*math.sin(k*7.1+math.floor(fx)*3.3)
    ground(st,h,260,7,-.30); S=lambda x,y,z=0:V3((x,y,-SL*y+z)); rn=random.Random(3); g=lambda y:.10*math.sin(y*1.3+.4)
    ys=np.arange(-3.2,2.6,.06); ribbon([S(g(y),y,.0) for y in ys],[.20+.06*math.sin(y*2.1) for y in ys],bl,.05)
    for x0,y0,l,w_ in ((.42,-2.2,1.9,.035),(-.40,-1.2,2.2,.045),(.55,.1,1.4,.03),(-.62,-2.4,1.0,.03)): yy_=np.arange(y0,y0+l,.06); ribbon([S(x0+.3*g(y),y,.0) for y in yy_],[w_*math.sin(pi*min(1,max(.02,(y-y0)/l))) for y in yy_],bl,.03,int(x0*50))
    # side walls of the slip
    for k in (-1,1):
        for j in range(8): y=-1.9+j*.95; block(st,S(k*2.05,y,.18),(.62,.92,.62),(-math.degrees(math.atan(SL)),0,0),j+20*(k>0))
    anchor(ir,1.18,Matrix.Translation(S(.02,1.55,1.40))@Matrix.Rotation(math.radians(-12),4,'X')@Matrix.Rotation(math.radians(20),4,'Y')@Matrix.Rotation(math.radians(8),4,'Z')); 
    chain([S(.62,1.7,3.05),S(1.2,1.5,2.0),S(1.1,.5,.15),S(.75,-.8,.12),S(1.25,-2.6,.12)],.30,ir,.042); plate([(-9,-9),(9,-9),(9,9),(-9,9)],wa,.02,.01,p=(0,11.2,-SL*2.75),rot=(-pi/2,0,0))
    crownsplash(S(.05,1.95,.0),1.0,.55,34,foamwater(),.35,1.15,.7,.075,4,.024); lamp((-3.2,-2.4,3.4),420,'#ffcf90',1.1,S(0,1,0)); lamp((3.0,5.6,2.4),900,'#9fd8e6',1.,S(0,2,.3)); lamp((-3.0,5.2,1.6),380,'#9fd8e6',1.,S(0,2,.3)); pt(S(-1.2,.7,1.3),45,'#ffb050',.2); cam0(4.5,el=34,at=S(0,1.55,.35)); print('splash',onscreen(S(.05,2.85,.05)),'hor',onscreen((0,16,-SL*2.75))); shootc('slipway')
def breakwater():
    L=start(); st=wetstone('bk','#5c6a6e','#1c262b',2.4); rn=random.Random(6); K_=0
    for z,row,sx in ((-1.05,4,1.02),(-.42,3,1.05),(.20,2,1.06)):
        for i in range(row):
            for y in (0,.95): K_+=1; block(st,((i-(row-1)/2)*sx+.55+rn.uniform(-.05,.05)-.10*(z+1),y+rn.uniform(-.1,.1)-.35*(-z*.5),z),(1.0,.95,.62),(rn.uniform(-3,3),rn.uniform(-4,4),rn.uniform(-7,7)),K_)
    for i,(x,y,z,s) in enumerate(((-1.15,-1.05,-1.32,.55),(-.2,-1.2,-1.38,.5),(1.4,-1.1,-1.32,.6),(2.3,-.8,-1.2,.62),(.6,-1.35,-1.42,.42))): block(st,(x,y,z),(s*1.3,s,s*.8),(20*i,15*i,33*i),40+i)
    barnacles((.6,-.52,-.72),.32,16,L['barn'],(0,-1,.1),.055,3); barnacles((1.55,-.60,-.95),.25,10,L['barn'],(0,-1,.1),.05,8); weed([(-.10,-.55,-.10),(-.14,-.72,-.5),(-.06,-.74,-.9)],.12,L['kelp'],2); weed([(1.1,-.55,-.15),(1.18,-.70,-.5),(1.08,-.72,-.8)],.10,L['kelp'],4)
    w=foamwater(); surge([(-3.4,-1.75),(-2.0,-1.45),(-1.35,-.7),(-1.18,.2),(-1.25,1.0),(-1.60,1.55),(-2.15,1.60),(-2.5,1.25)],-1.9,2.4,lambda y:.35+.65*math.exp(-((y-.05)/.95)**2),w); rs=random.Random(2)
    for i in range(150): t=rs.random(); a=rs.uniform(-.5,2.6); r=.3+1.5*t; ball((-1.5-math.cos(a)*r*.8,rs.uniform(-1,.9),.9+math.sin(a)*r*.75),rs.uniform(.012,.05)*(1.2-.5*t),w,seg=10)
    ir=iron_('rr',.7); torus((.55,-.42,.12),.17,.035,ir,(pi/2+.2,0,0))
    lights(420,900,260,30,1.2,(.4,0,-.3)); cam0(4.5,el=8,az=-24,at=(-.55,0,.0)); print('top',onscreen((-.1,0,.55)),'left',onscreen((-1.2,0,-.6))); shootc('breakwater')
def bloodmoney():
    L=start(); st=iron_('bx',.5,'#7c8a90','#2c383e'); wo=woodm('cw','#7a5232','#2a1709',(.3,3,3)); co=M('coin','#d8ac58','#6e4a1c',1,.30,'#fff0c0',1,cav='#160c04',grime='#2f7f6c',gamt=.35,bump=.25,scale=9); bl=blood(); tb=woodm('tb','#33261c','#0e0906',(.3,3,3),.35); rn=random.Random(8)
    with group(T_((.12,.35,0),(0,0,-16))):
        chest(st,wo,82); n=60; V=[(( i/(n-1)-.5)*1.92,(j/(n-1)-.5)*1.24,.50+.010*math.sin(i*.5+j*.3)+.008*math.sin(j*.9)) for j in range(n) for i in range(n)]; obj(V,[(j*n+i,j*n+i+1,(j+1)*n+i+1,(j+1)*n+i) for j in range(n-1) for i in range(n-1)],bl,180)
        for i in range(60): x=rn.gauss(0,.40); y=rn.gauss(-.05,.26); x=max(-.8,min(.8,x)); y=max(-.48,min(.5,y)); z=.52+.30*math.exp(-((x/.42)**2+(y/.3)**2))*rn.uniform(.75,1.1); coin(co,(x,y,z),.155,.026,(rn.uniform(-38,38),rn.uniform(-38,38),0))
        for x in (-.62,-.22,.3,.7): tube([(x,-.62,.61),(x,-.80,.60),(x+.01,-.80,.34),(x+.02,-.79,.12+.1*rn.random())],[.045,.055,.04,.045],bl,10)
    for i in range(7):
        x=-1.12+i*.36; k=(5,6,5,7,6,5,4)[i]
        for j in range(k): coin(co,(x+rn.uniform(-.02,.02),-.98-.16*math.sin(i*.5)+rn.uniform(-.02,.02),.03+j*.058),.17,.027,(rn.uniform(-2,2),rn.uniform(-2,2),0))
    coin(co,(1.42,-.95,.03),.17,.027); coin(co,(.98,-1.32,.03),.17,.027); coin(co,(-1.52,-.80,.12),.17,.027,(0,55,20))
    skin([ball((rn.gauss(.1,.7),-.62+rn.gauss(0,.22),0),rn.uniform(.12,.3),s=(1.3,1,.12),seg=12) for _ in range(30)],bl,.03,4)
    for j in range(-4,8): plate([(-4,-.23),(4,-.23),(4,.23),(-4,.23)],tb,.05,.02,p=(0,j*.47,-.055),rot=(-pi/2,0,0))
    lights(250,520,220,30,1.1,(0,0,.4)); pt((-1.7,-1.6,1.5),24,'#ffb050',.2); cam0(3.45,el=27,at=(.03,-.05,.45)); shootc('bloodmoney')
if __name__=='__main__': go(vars())
