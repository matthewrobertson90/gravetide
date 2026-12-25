from paint import *
C={}
def card(f): C[f.__name__]=f; return f
rn=np.random.default_rng
# ---------------- FIRE ----------------
@card
def emberlob():
    c=murk('#03141c','#0b3440','#17606c',.2,.75,.7,3); t=(.13,.05,.86); h,a=hero('coal',*t); src=a*(.4+.6*sm(.2,1.2,h.mean(-1)))*(1-.0*X); T,D=sim(src,steps=120,buoy=(-.5,-.55),lift=.6,cool=.0085,smoke=.05,vort=.3,wind=(-3.4,-2.5),turb=.05,seed=2); T2,_=sim(sm(.3,1.5,h.mean(-1))*a*.7,steps=34,buoy=(-.5,-.8),lift=1.4,cool=.03,wind=(-2.4,-1.8),turb=.1,seed=5)
    c=halo(c,.55,.5,.42,'#ff5a20',.55); c=c*(1-np.clip(D,0,1)[...,None]*.5)+np.clip(D,0,1)[...,None]*lin('#3a1c1c')*.7; c=flame(c,T*1.05); c=over(c,h*1.1,a); c=flame(c,T2*.55*(1-.65*disk(.63,.55,.24)),ab=.4); s=sparks(230,radial(.6,.53,.1,.75,spread=2.2,a0=-2.5),3,(.7,3),(8,46)); c=add(c,s,'fire',1.2); finish(c,'emberlob',1.05,.55,vc=(.55,.5))
@card
def cindernova():
    c=murk('#04131b','#0c2f3a','#2a5a60',.5,.25,.6,8); g=sm(.42,.62,Y); n=fbm((X-.5)/(Y-.2)*7,3/(Y-.2),0,6,4); gr=lin('#3a2a24')*(.5+n*.9)[...,None]; c=c*(1-g[...,None])+gr*g[...,None]*.5; cx,cy=.5,.66; r,th=polar(cx,cy,.40); ring=np.exp(-((r-.36)/.028)**2)*(.75+.5*fbm(np.cos(th)*4,np.sin(th)*4,0,3,2)); c=c+(np.exp(-((r-.36)/.13)**2)*g*1.2*(.6+n))[...,None]*lin('#ff5a18'); u,v=np.cos(th)*2.4,np.sin(th)*.9
    T,D=sim(ring*1.2,steps=75,buoy=(0,-1),lift=1.9,cool=.0105,smoke=.03,vort=.4,wind=(u,v-.6),turb=.07,seed=4); inner=np.exp(-((r-.24)/.06)**2)*.35; bk=sm(cy+.03,cy-.03,Y); r2=ring*sm(cy-.01,cy+.03,Y); Tf,_=sim(r2*1.2,steps=62,buoy=(0,-1),lift=1.7,cool=.0125,vort=.4,wind=(u,v-.5),turb=.07,seed=9)
    c=halo(c,.5,.55,.35,'#ff6a20',.5); c=flame(c,T); h,a=hero('witch',0,-.03,.86); c=over(c,h*.75,a); c=flame(c,Tf); c=add(c,inner*fbm(np.cos(th)*9,np.sin(th)*9,r.mean(),4,7).clip(0,1),'fire',.6); s=sparks(260,radial(.5,.58,.15,.55,up=-.8),3,(.6,2.6),(5,30)); c=add(c,s,'fire',1.1); finish(c,'cindernova',1.05,.5,vc=(.5,.55))
@card
def starfall():
    n,q1,q2=warp(X*1.0,Y*1.9,2.3,.6,6,12); f=np.clip(.45+n*1.5,0,1); c=lin('#071a38')*(1-f[...,None])+lin('#24406e')*f[...,None]*.8; c=c*(.4+.8*sm(.0,.8,Y))[...,None]; S=[(.36,.50,.062),(.70,.36,.038),(.16,.28,.028),(.62,.66,.034),(.88,.58,.026),(.46,.21,.020)]; src=sum(disk(x,y,r) for x,y,r in S); T,D=sim(src,steps=120,buoy=(.3,-.4),lift=.35,cool=.0066,smoke=.05,vort=.22,wind=(3.4,-3.6),turb=.045,seed=7)
    for x,y,r in S: c=halo(c,x,y,max(.081,r*3.5),'#ff6a28',.45)
    c=c*(1-np.clip(D,0,1)[...,None]*.4); c=flame(c,T*.92,ab=.7,g=1.25)
    for x,y,r in S:
        u,v=rot(X,Y,-46,x,y); d=np.hypot(X-x,Y-y)/r; c=c+(np.exp(-(d/.6)**2)*6)[...,None]*lin('#fff0c8'); fl=np.exp(-np.abs(X-x)/(r*1.3))*np.exp(-(np.abs(Y-y)/(r*.07))**1.2)+np.exp(-np.abs(Y-y)/(r*1.3))*np.exp(-(np.abs(X-x)/(r*.07))**1.2); c=c+fl[...,None]*lin('#ffd890')*(1.6 if r>.05 else .5)
    s=sparks(200,lambda r,n:(r.random(n),r.random(n)*.8,-.7+r.normal(0,.2,n),.75+r.normal(0,.2,n)),5,(.5,2.2),(8,40)); c=add(c,s*.8,'fire',1.0); c=sea(c,.80,3,1.2,.9,.3); m=fogbank(.80,.05,3,4,.5)*sm(.9,.78,Y); c=lay(c,m*.4,lin('#c0623a')); finish(c,'starfall',1.0,.4,vig=.35,shadow='#0b1f3f')
@card
def cinderherald():
    c=murk('#03111a','#0b2c36','#24505a',.5,.5,.5,21); t=(0,.07,.86); h,a=hero('helm',*t); top=a*sm(.52,.3,Y); T,D=sim(np.maximum(top*.35,disk(.5,.42,.17,1,.6)),steps=100,buoy=(0,-1),lift=1.3,cool=.0085,smoke=.04,vort=.4,wind=(0,-1.8),turb=.07,seed=3); T2,_=sim(sm(1.5,5,h.max(-1))*a,steps=36,buoy=(0,-1),lift=1.2,cool=.03,turb=.1,seed=8); c=halo(c,.5,.35,.32,'#ff5a1c',.6); c=flame(c,T); c=over(c,h/(1+h*.35)*1.2,a); c=flame(c,T2*.8*sm(.42,.3,Y),ab=.3); s=sparks(220,drift(.1,-1,(.1,.0,.9,.95)),6,(.6,2.8),(5,28)); c=add(c,s,'fire',1.1); finish(c,'cinderherald',1.05,.5)
@card
def pyrehound():
    c=murk('#04141b','#0e3540','#1d5a66',.15,.6,.6,31); t=(-.01,.02,.97); h,a=hero('pyrehound',*t); src=a*sm(.42,.75,X+(.5-Y)*.35); T,D=sim(src,steps=110,buoy=(.45,-.9),lift=1.1,cool=.0085,smoke=.05,vort=.38,wind=(1.5,-1.9),turb=.07,seed=6); T2,_=sim(src*sm(.55,.8,X)*.8,steps=50,buoy=(.3,-1),lift=1.2,cool=.018,wind=(1.2,-1.4),turb=.1,seed=16); c=halo(c,.68,.4,.4,'#ff5218',.9); c=flame(c,T); c=over(c,h*1.05,a); c=flame(c,T2*.95,ab=.65); s=sparks(230,drift(.5,-1,(.05,.1,1,.95)),6,(.6,2.6),(6,32)); c=add(c,s,'fire',1.1); finish(c,'pyrehound',1.05,.5,vc=(.45,.5))
# ---------------- LIGHTNING ----------------
@card
def stormleash():
    c=murk('#070b20','#141f44','#33437a',.8,.3,.5,41,con=1.2); t=(-.16,.13,.95); h,a=hero('gauntlet',*t); tips=[pl(p,*t) for p in ((.53,.14),(.66,.15),(.86,.19),(.91,.35),(.86,.56))]; k=(.80,.30); im=np.zeros((W,W),np.float32)
    for i,p in enumerate(tips): bolt(p,k,3.2,20+i,.2,.12,6,im,.9)
    for i,(q,w) in enumerate((((1.05,-.02),6.5),((1.05,.42),6),((.66,-.05),5),((.94,.95),5.5),((1.05,.2),3))): bolt(k,q,w,60+i,.17,.45,7,im)
    c=halo(c,*k,.3,'#ffd84a',1.1); c=halo(c,*k,.6,'#8a90ff',.35); c=c+glowbolt(im*.6,'light',2,.6); c=over(c,h*1.25+a[...,None]*lin('#ffd84a')*(np.exp(-((X-k[0])**2+(Y-k[1])**2)/.05)*.25)[...,None],a); fr=np.zeros((W,W),np.float32); 
    for i,p in enumerate(tips): bolt(p,k,2.6,120+i,.22,.2,6,fr,.9)
    c=c+glowbolt(np.maximum(fr,im*(1-a*.85)),'light',6,.75); c=halo(c,*k,.03,'#fff6c0',5); s=sparks(150,radial(*k,.03,.45),3,(.6,2.4),(5,30)); c=add(c,s,'light',1.2); finish(c,'stormleash',1.0,.5,shadow='#101a44',vc=(.6,.42),vig=.45)
@card
def thunderhead():
    c=(lin('#070f28')*(1-Y[...,None])+lin('#2c3c60')*Y[...,None])*.6; a,k,g=cloud([(.5,.42,0,.30,.13,.2),(.38,.30,.0,.17,.13,.17),(.6,.27,.0,.2,.15,.18),(.5,.15,.05,.46,.075,.2),(.14,.17,.05,.2,.05,.15),(.87,.16,.05,.2,.05,.15),(.24,.45,0,.17,.075,.15),(.77,.45,0,.16,.075,.15)],emit=((.5,.47,-.05,.13,2.6),(.36,.33,-.08,.075,1.5),(.68,.42,-.05,.07,1.6)),seed=5)
    cl=lin('#141e40')*a[...,None]*.75+k[...,None]**1.6*lin('#c8b48c')*.62+tint(np.clip(g*.55,0,.92),'light',.9); c=c*(1-a[...,None])+cl; rain=fbm(X*70+Y*9,Y*2.4,0,4,3); c=c*(1-(sm(.5,.62,Y)*sm(.42,.1,np.abs(X-.5))*(.35+rain*.5))[...,None]*.5)
    im=np.zeros((W,W),np.float32); [bolt(p,q,w,s,.15,.5,7,im,spread=.6) for p,q,w,s in (((.52,.5),(.45,.83),6,3),((.34,.5),(.2,.84),3.6,8),((.68,.5),(.82,.83),4,13))]; c=halo(c,.5,.62,.3,'#ffd23a',.45); c=c+glowbolt(im,'light',6,.8); 
    c=sea(c,.83,3,1.1,.95,.2); 
    for x in (.45,.2,.82): c=halo(c,x,.835,.03,'#fff0a0',1.2,1.8,.3)
    finish(c,'thunderhead',1.1,.55,shadow='#101a38',vig=.3)
@card
def railshot():
    c=murk('#070d22','#1a2a4c','#3f5a86',.25,.5,.5,51); h,a=hero('railbolt',0,.02,1.08); u,v=rot(X,Y,0,.5,.5); beam=np.exp(-np.abs(Y-.52+.03*(X-.5))/.016)*sm(.62,.2,X); c=c+(np.exp(-np.abs(Y-.52)/.09)*sm(.7,0,X))[...,None]*lin('#ffcf40')*.8; c=add(c,beam*1.0,'light',1.5); c=over(c,h*1.15,a)
    im=np.zeros((W,W),np.float32); [bolt((.02,.5+.06*math.sin(i*2.1)),(.93,.5+.05*math.cos(i*1.7)),2.6,30+i,.10,.35,7,im,.8) for i in range(4)]; c=c+glowbolt(im*(1-.75*a*sm(.45,.55,X)),'light',4,.45)
    for i,x in enumerate((.66,.77,.88)): r=np.hypot((X-x)/.32,(Y-.52)); c=c+(np.exp(-((r-(.30-.09*i))/.006)**2)*(.6+.6*fbm(X*9,Y*9,i,3,4)))[...,None]*lin('#ffe890')*(1.4-.3*i)
    s=sparks(330,lambda r,n:((lambda t,e:(.45+t*.6,.52+e*(.08+t*.45),np.ones(n),e*.7))(r.random(n)**1.4,r.normal(0,.45,n))),4,(.6,3),(10,60)); c=add(c,s,'light',1.3); c=halo(c,.86,.55,.02,'#fff4c0',3); finish(c,'railshot',1.0,.5,shadow='#101a44',vc=(.55,.5))
@card
def stormherald():
    c=murk('#081028','#22345e','#5c6c98',.5,.25,.55,61,con=1.3); t=(0,.03,.86); h,a=hero('trident',*t); tip=(.57,.175); im=np.zeros((W,W),np.float32); [bolt(p,q,w,s,.16,.4,7,im) for p,q,w,s in (((.70,-.05),tip,8,5),((.28,-.05),(.39,.27),4.5,9),((1.0,.05),(.71,.24),4.5,14))]; c=halo(c,*tip,.33,'#ffd84a',.9); c=c+glowbolt(im,'light',5,.8); c=over(c,h*1.2,a); f=np.zeros((W,W),np.float32)
    for i in range(5): x0=.42+.02*i; bolt((.36+.04*i,.3+.02*i),(.62-.03*i,.42+.05*i),2.4,70+i,.25,.35,6,f,.8)
    for i in range(3): bolt((.44,.55+.1*i),(.55,.62+.1*i),2,90+i,.3,.3,6,f,.7)
    c=c+glowbolt(f,'light',5,.6); s=sparks(190,radial(*tip,.03,.6),3,(.6,2.6),(5,34)); c=add(c,s,'light',1.2); finish(c,'stormherald',1.0,.5,shadow='#101a44')
# ---------------- COLD ----------------
@card
def rimewave():
    c=murk('#041428','#0d3860','#3f86b0',.3,.35,.55,71); c=halo(c,.12,.2,.3,'#7fd0f0',.4); c=c*(1-.88*np.exp(-(((X-.36)/.24)**2+((Y-.52)/.22)**2)**1.5))[...,None]; h,a=hero('icewave',.045,.02,1.08); src=a*sm(.45,.2,Y)*.8+disk(.18,.78,.1,2,.5)*.6; T,D=sim(src,steps=90,buoy=(-.6,.05),lift=.5,cool=.006,smoke=.03,vort=.3,wind=(-1.9,-.25),turb=.08,seed=5); c=lay(c,np.clip(blur(D,3)*.6,0,.5),lin('#9fdcf5')); c=over(c,h*1.0,a); T2,D2=sim(disk(.3,.86,.16,2.4,.35)+a*sm(.3,.2,Y)*.5,steps=70,buoy=(-.5,-.4),lift=.6,cool=.01,smoke=.04,vort=.4,wind=(-1.3,-.4),turb=.1,seed=15); c=lay(c,np.clip(blur(D2,3)*.35*sm(.6,.85,Y),0,.5),lin('#bfe9fa')*.8); s=sparks(300,lambda r,n:(r.random(n)*.75,r.random(n),-1+r.normal(0,.3,n),.25+r.normal(0,.5,n)),4,(.5,2.6),(3,20)); c=add(c,s,'cold',1.1); finish(c,'rimewave',1.05,.4,shadow='#0a2440',vig=.45)
@card
def glacierspike():
    c=murk('#06122c','#143864','#2f78a8',.7,.75,.5,81); u,v=rot(X,Y,52,.5,.5); st=np.clip(fbm(v*26,u*1.6,0,4,3)*1.8,0,1)*np.exp(-(v/.26)**2)*sm(.5,-.3,u); c=c+(st*.14)[...,None]*lin('#7fdcff'); h,a=hero('icicle',.0,-.0,.9); ti=(.86,.88); c=halo(c,.8,.8,.24,'#8fe4ff',1.0); c=over(c,h*1.15,a); T,D=sim(disk(.8,.84,.09)*.9,steps=60,lift=.4,cool=.012,smoke=.06,vort=.4,init=((X-.8)*22,(Y-.84)*22),turb=.1,seed=3); c=lay(c,np.clip(blur(D,5)*.45,0,.5),lin('#9fd8f0')); s=sparks(260,radial(.82,.86,.02,.75,spread=3.4,a0=-2.4),4,(.6,3),(5,36)); c=add(c,s,'cold',1.2); finish(c,'glacierspike',1.0,.45,shadow='#0a2044',vc=(.55,.55))
@card
def bonechoir():
    c=murk('#04101c','#0e3448','#2a7a98',.5,.45,.5,91); r,th=polar(.5,.42); ry=np.clip(fbm(np.cos(th)*6,np.sin(th)*6,0,4,5)*1.4+.2,0,1); c=c+(ry*np.exp(-(r/.45)**2)*.03)[...,None]*lin('#4fc0e8'); h,a=hero('choir',0,.02,1.02); c=over(c,h*1.1,a); m=[(.5,.665,.05),(.215,.60,.035),(.79,.60,.035)]; src=sum(disk(x,y,q,1,1.2) for x,y,q in m); T,D=sim(src,steps=95,buoy=(0,-.35),lift=.7,cool=.0085,smoke=.04,vort=.42,wind=((X-.5)*3.2,-1.5+0*X),turb=.1,seed=4); c=flame(c,T*.72,'cold',.8,.35); 
    s=sparks(170,drift(0,-1,(.05,.05,.95,.95)),5,(.5,2.2),(2,9)); c=add(c,s,'cold',1); finish(c,'bonechoir',1.05,.5,shadow='#08263c')
@card
def frostherald():
    c=murk('#050f26','#12305c','#3f86b8',.5,.4,.5,101); r,th=polar(.5,.45); k=np.abs(((th/6.2832*18+fbm(np.cos(th)*2,np.sin(th)*2,0,2,3)*2)%1)-.5)*2; bu=sm(.55,.95,k)*sm(.1,.3,r)*sm(.62,.35,r); c=c+(blur(bu,5)*.02)[...,None]*lin('#7fd4ff'); c=halo(c,.5,.42,.25,'#a8ecff',.6); h,a=hero('stag',-.0,.0,.82); T,D=sim(a*sm(.6,.4,Y)*.6,steps=80,lift=.5,cool=.01,smoke=.03,vort=.4,wind=((X-.5)*4,(Y-.6)*3),turb=.1,seed=4); c=lay(c,np.clip(D*.7,0,.6),lin('#7fc4e4')); c=over(c,h*1.1,a); s=sparks(300,radial(.5,.42,.2,.7),4,(.6,3.4),(3,22)); c=add(c,s,'cold',1.1); finish(c,'frostherald',1.0,.45,shadow='#0a1c44')
# ---------------- VOID ----------------
@card
def plaguebloom():
    c=murk('#07140d','#1c3a1e','#5a7a2a',.5,.4,.55,111); h,a=hero('flower',0,.03,1.06); T,D=sim(disk(.5,.45,.13),steps=100,lift=.45,cool=.004,smoke=.05,vort=.4,wind=((X-.5)*3.4,-1.2+(Y-.4)*1.5),turb=.12,seed=4); c=lay(c,np.clip(D*.6,0,.7),lin('#8fae2c')*.7); c=over(c,h*1.15,a); T2,D2=sim(disk(.5,.42,.09),steps=70,lift=.7,cool=.012,smoke=.02,vort=.45,turb=.16,seed=14); c=c+(np.clip(T2,0,1)**1.3)[...,None]*lin('#c8ff4a')*.9; c=halo(c,.5,.4,.12,'#c8ff60',.6)
    r=rn(5); 
    for i in range(120): x,y=.5+r.normal(0,.27),.42+r.normal(0,.25); q=.0025+.012*r.random()**4; c=c+(disk(x,y,q,e=.5)*r.uniform(.4,2.2))[...,None]*lin('#d8ff70' if i%3 else '#d09aff')
    finish(c,'plaguebloom',.8,.4,shadow='#10240f',vig=.6)
@card
def soulrend():
    c=murk('#04140f','#0f3428','#1d5a48',.25,.5,.6,121); h,a=hero('deadhead',-.13,.0,.84); l=h.mean(-1); lum=np.clip(l*1.3,0,1)*a; gx,gy=curl(3,5); wu,wv=2.9+gx*.6,-.35+gy*.8+(Y-.5)*2.4; T,D=sim(np.clip(a*.75*sm(.12,.5,X),0,1),steps=130,buoy=(.6,-.1),lift=.5,cool=.0055,smoke=.04,vort=.42,wind=(wu,wv),turb=.08,seed=4); c=halo(c,.38,.5,.33,'#8a3cff',.7); c=flame(c,T*.80,'void',.9,.75); s=silk(a*sm(.2,.45,X),wu/3.4,wv/3.4,60000,330,1.4,.992,4); c=add(c,np.clip(s*.75,0,.85),'void',.7)
    g=tint(np.clip(l*.9,0,.85),'void',.8)*.6+h*.6; m1=a*(1-.85*sm(.42,.66,X)); c=c*(1-m1[...,None]*.93)+g*m1[...,None]; 
    s=sparks(120,lambda r,n:(r.random(n),.5+r.normal(0,.22,n),-1+0*r.random(n),r.normal(0,.2,n)),4,(.5,2.2),(8,44)); c=add(c,s*.8,'void',1); finish(c,'soulrend',1.05,.5,shadow='#0b2f28')
@card
def venomfang():
    c=murk('#0a1408','#22401c','#6a8a2a',.5,.6,.55,131); h,a=hero('knives',0,.02,1.03); T,D=sim(a*sm(.72,.5,Y)*.6,steps=100,lift=.8,cool=.0075,smoke=.05,vort=.42,turb=.1,seed=4); c=lay(c,np.clip(D*.5,0,.55),lin('#4a2a6a')); c=flame(c,T*.62,'void',.8,.5); c=over(c,h*1.15,a); s=sparks(130,drift(0,-1,(.1,.1,.9,.95)),5,(.6,2.8),(2,8)); c=add(c,s,'void',1.2); finish(c,'venomfang',1.0,.45,shadow='#14280f')
@card
def malice():
    c=murk('#040d10','#0f2a30','#2f4a5a',.5,.4,.5,141); h,a=hero('crown',0,.06,1.02); src=disk(.5,.62,.2,1.35,.5); T,D=sim(src,steps=115,lift=1.2,cool=.0075,smoke=.05,vort=.42,turb=.08,seed=4); r,th=polar(.5,.36); c=halo(c,.5,.4,.33,'#8a3cff',.45); c=flame(c,T*.88,'void',.95); c=over(c,h*1.2,a); T2,_=sim(disk(.5,.70,.1,3.0,.35)*.9,steps=50,lift=1.1,cool=.019,vort=.42,turb=.1,seed=24); c=flame(c,T2*.62*(1-.5*a),'void',.8,.35); s=sparks(180,drift(0,-1,(.1,.05,.9,.9)),5,(.6,2.6),(4,24)); c=add(c,s,'void',1.1); finish(c,'malice',1.05,.5,shadow='#0b2430')
# ---------------- PHYSICAL ----------------
@card
def reapersarc():
    c=murk('#04161c','#0f3a42','#3a6a68',.65,.4,.6,151); cx,cy=.72,.60; r=np.hypot(X-cx,Y-cy); th=np.arctan2(Y-cy,X-cx); t=np.clip((-th-.1)/3.2,0,1); t=np.where(th>0,np.where(th>2.3,1,0),t); w=.15*np.sin(np.pi*np.clip(t,0,1)**.8)+1e-3; e=(r-(.60-w*.5))/w; st=.55+.9*fbm(r*46,t*3.,0,5,3)+.3*fbm(r*130,t*2.,3,3,5); sl=1.25*sm(-.7,.4,e)*sm(.56,.47,e)*np.clip(st,0,1.4)*sm(0,.12,t)*sm(1.0,.72,t); h,a=hero('scythe',.04,.0,1.02); c=halo(c,.38,.35,.35,'#e8b070',.4); c=flame(c,np.clip(sl*.95,0,1),'bone',1.2,.6); c=over(c,h*1.2,a); c=c+(sl*sm(.2,.5,e)*(1-a*.6))[...,None]*lin('#ffd9a0')*.9; s=sparks(200,lambda q,n:((lambda A,R_:(cx+np.cos(A)*R_,cy+np.sin(A)*R_,-np.sin(A)*-1,np.cos(A)*-1))(-q.uniform(.3,3.2,n),.60+q.normal(0,.045,n))),4,(.6,2.6),(8,46)); c=add(c,s,'bone',1.2); finish(c,'reapersarc',1.0,.45)
@card
def gravequake():
    c=murk('#04161a','#113a40','#4a7a74',.5,.3,.6,161); t=(0,.03,1.06); h,a=hero('hammer',*t); T,D=sim(disk(.5,.70,.1,3.6,.5),steps=80,lift=.7,cool=.008,smoke=.07,vort=.42,init=((X-.5)*14,(Y-.72)*9),turb=.1,seed=4); c=lay(c,np.clip(D*.7,0,.8),lin('#b09468')*.8); c=halo(c,.5,.62,.3,'#ffb060',.7); c=over(c,h*1.3,a); T2,D2=sim(disk(.5,.80,.07,5.2,.5),steps=55,lift=.8,cool=.01,smoke=.06,vort=.42,init=((X-.5)*20,(Y-.84)*4),turb=.12,seed=14); c=lay(c,np.clip(D2*.5,0,.55),lin('#c2a274')*.8); c=halo(c,.44,.74,.09,'#ffc070',1.2,1.8,.5); s=sparks(240,radial(.5,.7,.05,.6,spread=3.4,a0=-1.57,up=-.2),4,(.6,3),(6,42)); c=add(c,s,'fire',1.0); finish(c,'gravequake',1.0,.45,vc=(.5,.55))
@card
def bonecyclone():
    c=murk('#04161c','#0e3a42','#4f8580',.5,.3,.6,171); r=rn(4); bk=np.zeros((W,W),np.float32); fr=bk.copy()
    for i in range(230):
        t=r.random()**.75; y=.92-.88*t; q=(.05+.44*t**1.3)*r.uniform(.75,1.18); a0=r.uniform(3.14,6.28); swirl(.5+.02*math.sin(t*7),y,q,q*.2,a0,a0+r.uniform(.6,2.4),r.uniform(1.2,7)*(.5+t),r.uniform(.3,.85),bk); a0=r.uniform(-.2,2.4); swirl(.5+.02*math.sin(t*7),y,q,q*.2,a0,a0+r.uniform(.5,1.7),r.uniform(.8,5)*(.5+t),r.uniform(.2,.75),fr)
    cone=np.exp(-((X-.5)/(.07+.46*np.clip((.92-Y)/.88,0,1)**1.3))**4)*sm(1,.85,Y); n,_,_=warp(X*1,Y*3.2,2.6,.5,6,5); c=lay(c,cone*np.clip(.4+n*1.1,0,1)*.7,lin('#8f8468')*.75); c=add(c,blur(bk,1)*1.0,'bone',.8); h,a=hero('cyclone',0,.0,1.12); c=over(c,h*1.25,a); c=add(c,fr*1.0,'bone',.9); T,D=sim(disk(.5,.93,.07,3,.6),steps=60,lift=.3,cool=.01,smoke=.06,vort=.42,init=((X-.5)*16,0*X),turb=.1,seed=4); c=lay(c,np.clip(D*.6,0,.7),lin('#b8a47c')*.7); finish(c,'bonecyclone',1.0,.4,vig=.45)
@card
def splitvolley():
    c=murk('#04161c','#0f3a44','#3f7a80',.1,.5,.7,181); vx,vy=-.15,.5; th=np.arctan2(Y-vy,X-vx); r=np.hypot(X-vx,Y-vy); st=np.clip(fbm(th*38,r*1.3,0,4,3)*2.2,0,1)*sm(.1,.6,r); c=c+(st*.07)[...,None]*lin('#d8c8a0'); c=halo(c,.0,.5,.35,'#ffd9a0',.6); h,a=hero('arrows',-.02,0,1.05); im=np.zeros((W,W),np.float32)
    for y in (.17,.39,.61,.83): line(im,(vx,vy),(.72,.5+(y-.5)*.82),1,9,.0,.75)
    c=add(c,blur(im,4)*.8,'bone',.9); c=over(c,h*1.25,a); s=sparks(150,lambda q,n:((lambda y,x:(x,y,x-vx,y-vy))(q.random(n),q.random(n))),4,(.5,2.4),(14,70)); c=add(c,s*.8,'bone',1); finish(c,'splitvolley',1.0,.4)
@card
def raisehusk():
    c=murk('#031114','#0a2c30','#1f6a60',.5,.42,.45,191); c=halo(c,.5,.4,.26,'#7fe8cc',.4); h,a=hero('bonehand',0,.0,1.04); T,D=sim(disk(.5,.80,.08,3.4,.5),steps=110,lift=.8,cool=.006,smoke=.04,vort=.42,wind=((X-.5)*1.5,-.6+0*X),turb=.1,seed=4); c=flame(c,T*.62*sm(.95,.7,Y),'mint',.8,.4); c=over(c,h*1.2,a); T2,D2=sim(disk(.5,.92,.08,5,.5),steps=70,lift=.4,cool=.008,smoke=.05,vort=.4,wind=(1.0+0*X,-.2+0*X),turb=.1,seed=14); c=lay(c,np.clip(D2*.5,0,.6),lin('#5fc4aa')*.6); s=sparks(140,drift(0,-1,(.15,.1,.85,.95)),5,(.6,2.6),(2,12)); c=add(c,s,'mint',1.1); finish(c,'raisehusk',1.0,.45)
# ---------------- RITES ----------------
@card
def warhorn():
    c=murk('#04161c','#15404a','#7a8a78',.8,.3,.6,201); h,a=hero('horn',-.06,.05,1.0); m=(.86,.27); d=np.hypot(X-.72,Y-.36); th=np.arctan2(Y-.36,X-.72); fan=np.exp(-((th+.62)/.75)**2); c=halo(c,*m,.3,'#ffd9a0',.7); a2,k2,_=cloud([(.80,.30,0,.10,.09,.12),(.90,.20,0,.15,.12,.12),(.72,.17,.05,.16,.09,.12),(.55,.12,.08,.20,.07,.12),(.98,.33,.03,.12,.09,.12)],light=(.2,-.5,-.8),seed=9,fr=6,er=.9,dens=17); c=c*(1-a2[...,None]*.9)+(k2[...,None]*lin('#fff0d0')*1.1+a2[...,None]*lin('#5f7a78')*.5)
    for i in range(4): c=c+(np.exp(-((d-(.16+.1*i))/(.006+.002*i))**2)*fan*(1.0-.18*i)*(.7+.8*fbm(X*7,Y*7,i,3,4)))[...,None]*lin('#ffe0a8')*1.5
    c=over(c,h*1.2,a); T2,D2=sim(disk(.78,.36,.08),steps=60,buoy=(.6,-.5),lift=.7,cool=.012,smoke=.04,vort=.42,wind=(1.3,-1.0),turb=.14,seed=14); c=lay(c,np.clip(D2*.45,0,.5),lin('#efe4c8')*.9); s=sparks(110,radial(.76,.34,.05,.5,spread=2.0,a0=-.6),4,(.6,2.4),(4,20)); c=add(c,s*.8,'bone',1.1); finish(c,'warhorn',1.0,.4,vc=(.55,.45))
@card
def hex():
    c=murk('#0a1216','#20343a','#5a2a2c',.5,.5,.6,211); h,a=hero('eyestone',0,0,1.06); T,D=sim(np.clip(a-blur(a,14),0,1)*2.5,steps=80,lift=.9,cool=.009,smoke=.03,vort=.42,turb=.08,seed=4); c=halo(c,.5,.5,.5,'#c02a28',.5); c=flame(c,T*.6,'red',.8,.5); c=over(c,h*1.1,a); em=h*sm(1.2,3,h.max(-1))[...,None]; ry=rays(np.minimum(em,6)*np.exp(-(((X-.5)/.35)**2+((Y-.5)/.2)**2))[...,None],.5,.5,.75); c=c+ry*.3; c=halo(c,.5,.5,.2,'#ff4a28',.35,1.6,.8); T2,_=sim(disk(.5,.47,.035,6.5,1)*.8,steps=50,lift=.9,cool=.017,vort=.42,turb=.1,seed=14); c=flame(c,T2*.55*sm(.52,.42,Y),'red',.9,.2); s=sparks(120,drift(0,-1,(.1,.05,.9,.95)),5,(.6,2.4),(3,14)); c=add(c,s,'red',1.1); finish(c,'hex',1.0,.45,shadow='#1a2a30')
@card
def slipstream():
    c=murk('#031316','#0b3036','#2f7a70',.45,.4,.5,221); q=.5+.13*np.sin(X*4.2+.4); gx,gy=curl(2.4,7,0,3); u=-1.0+gx*.10; v=-.16*np.cos(X*5+.5)*2+gy*.13+(Y-.5)*-.25*(X<.5); h,a=hero('petrel',.07,-.01,.98); s1=silk(np.exp(-((Y-.45)/.26)**2)*sm(.35,.6,X)+a*1.5,u,v,60000,420,1.6,.995,4); s2=silk(a*sm(.35,.1,blur(a,6))+a*.2,u,v,40000,330,1.7,.994,9); c=add(c,np.clip(blur(s1,1.5)*.85,0,.8),'mint',.8); c=c+(np.clip(blur(s1,14),0,1))[...,None]*lin('#5fe0b7')*.3
    P=np.dstack([h,a]); sm_=P*0; w=0
    for i in range(26): k=.93**i; M=np.float32([[1,0,-i*4.6*K],[0,1,i*i*.035*K]]); sm_+=cv2.warpAffine(P,M,(W,W))*k; w+=k
    sm_/=w; c=over(c,sm_[...,:3]*np.float32([.7,1.3,1.15])*1.3,np.clip(sm_[...,3],0,1)*.8); c=over(c,h*1.2,a); c=add(c,np.clip(s2*.8,0,.8)*(1-.5*a),'mint',.8); s=sparks(110,lambda r,n:(r.random(n),r.random(n),1+0*r.random(n),r.normal(0,.12,n)),4,(.5,2.),(14,80)); c=add(c,s*.7,'mint',1); finish(c,'slipstream',1.0,.45)
@card
def bastion():
    c=murk('#04181c','#14444a','#7a7a5a',.35,.3,.6,231); cx,cy,R_=.5,.62,.50; r=np.hypot(X-cx,(Y-cy)*1.05); n,_,_=warp(X,Y,3.2,.7,5,4); cau=np.clip(1-np.abs(n)*9,0,1)**2; dome=(np.exp(-((r-R_)/.007)**2)*1.4+sm(R_-.17,R_,r)*(r<R_)*.32+cau*(r<R_)*sm(.1,R_,r)*.35); c=c+dome[...,None]*lin('#7ff0cc')*1.1; h,a=hero('shield',0,.0,.80); c=halo(c,.36,.4,.33,'#ffd9a0',.35); c=over(c,h*1.2,a); hit=(.70,.26); im=np.zeros((W,W),np.float32)
    for i in range(3): k=np.exp(-((np.hypot(X-hit[0],Y-hit[1])-(.045+.04*i))/.004)**2)*(r<R_+.02); c=c+(k*(1-.25*i))[...,None]*lin('#c0ffe8')*1.4*(1-.6*a[...,None])
    c=halo(c,*hit,.03,'#fff0c8',4); c=halo(c,*hit,.14,'#ffb060',.9); s=sparks(170,radial(*hit,.02,.4,spread=4,a0=-.5),4,(.7,3),(8,52)); c=add(c,s,'fire',1.2); T,D=sim(disk(.5,.93,.07,4.5,.5),steps=60,lift=.3,cool=.01,smoke=.05,vort=.4,turb=.12,seed=4); c=lay(c,np.clip(D*.5,0,.6),lin('#7fae9a')*.6); finish(c,'bastion',1.0,.45)
@card
def bloodletting():
    c=murk('#030f12','#0b2c33','#2f4c50',.5,.4,.5,241); t=(0,0,1.0); h,a=hero('dagger',*t); y0=.885; r=np.hypot((X-.5),(Y-y0)*3.4); rp=(np.sin(r*95-1)*.5+.5)*np.exp(-r*3.2)*sm(.70,.80,Y); c=c*(1-sm(.72,.80,Y)[...,None]*.5)+(rp**2*1.1)[...,None]*lin('#ff4a4a')+(sm(.72,.80,Y)*np.exp(-r*2.5)*.3)[...,None]*lin('#c01020'); c=halo(c,.5,.76,.17,'#ff2030',.7); T,D=sim(disk(.5,.74,.07),steps=100,lift=.5,cool=.009,smoke=.04,vort=.42,turb=.12,seed=4); c=flame(c,T*.5,'red',.6,.3); c=over(c,h*1.3,a); c=halo(c,.465,.75,.011,'#ffffff',4,1,1.8); s=sparks(110,drift(0,-1,(.15,.1,.85,.9)),5,(.6,2.6),(2,10)); c=add(c,s,'red',1.1); finish(c,'bloodletting',1.0,.5,shadow='#1c1218')
@card
def detonate():
    c=murk('#04161c','#0f3a42','#2f6a6a',.5,.5,.6,251); r,th=polar(); u,v=np.cos(th),np.sin(th); n=fbm(u*5,v*5,0,5,4); T,D=sim(np.exp(-((r-.17)/.05)**2),steps=60,lift=.25,cool=.0125,smoke=.05,vort=.45,wind=(u*4.4*(1+n),v*4.4*(1+n)),init=(u*7,v*7),turb=.14,seed=4); c=halo(c,.5,.5,.42,'#ff6a30',1.0); sp=np.clip(fbm(u*11,v*11,0,3,9)*2.4,0,1)*np.exp(-(r/.42)**2); c=c+(sp*.12)[...,None]*lin('#ffc070'); c=flame(c,T*.9,g=1.2); h,a=hero('mine',0,0,.92); c=over(c,h*1.1,a); em=h*sm(1.5,4,h.max(-1))[...,None]; c=c+rays(np.minimum(em,6),.5,.5,.8)*.35; s=sparks(330,radial(.5,.5,.22,.7),4,(.7,3.6),(10,64)); c=add(c,s,'fire',1.2); q=rn(3)
    for i in range(60): A=q.uniform(0,6.28); R_=q.uniform(.25,.6); x,y=.5+math.cos(A)*R_,.5+math.sin(A)*R_; c=c+(disk(x,y,.003+.009*q.random()**3,e=.5)*2.5)[...,None]*lin('#9dff6a' if i%2 else '#c48aff')
    ri=np.exp(-((r-.47-.012*n)/.008)**2)*(.5+n); c=c+np.clip(ri,0,1)[...,None]*lin('#ffe0b0')*.5; finish(c,'detonate',1.0,.55,vig=.4)
@card
def undertow():
    h,a=hero('maelstrom',0,0,1.0); cx,cy=.53,.66; r0=np.hypot(X-cx,(Y-cy)*1.35); c=h*np.float32([.7,.9,.95])*.62; c=c*(1-.9*np.exp(-(r0/.13)**2))[...,None]*(.5+.6*sm(.05,.4,r0))[...,None]; c=np.where(c>0,c,0)**1.35; T,D=sim(disk(cx,cy,.05,2,.8),steps=70,lift=.3,cool=.008,smoke=.05,vort=.4,turb=.12,seed=4); c=lay(c,np.clip(D*.35,0,.4),lin('#7fe8d0')*.7); m=sm(.24,.02,Y+.05*fbm(X*4,Y*4,0,4,3)); c=lay(c,m*.75,lin('#3a7f86')*.7); c=halo(c,.2,.05,.5,'#ffe2b0',.18); r=np.hypot((X-cx),(Y-cy)*1.5); th=np.arctan2((Y-cy)*1.5,X-cx); s=sparks(200,radial(cx,cy,.15,.6,swirl=1.4),4,(.5,2.2),(4,22)); c=add(c,s*.6,'bone',.8); finish(c,'undertow',1.0,.35,vig=.6)
# ---------------- AURAS ----------------
@card
def ironskin():
    c=murk('#04161c','#13383f','#5a7a78',.3,.35,.6,261); c=halo(c,.5,.45,.45,'#ffb46a',.3); h,a=hero('cuirass',0,.0,.9); h=h/(1+h*.9)*1.5; h=h*(1-.5*disk(.60,.66,.14,.9,1.5,.5)[...,None]); c=over(c,h*1.15,a); hit=(.51,.43); c=halo(c,*hit,.022,'#fff4d8',6); c=halo(c,*hit,.1,'#ffb050',.8); fl=np.exp(-np.abs(Y-hit[1])/.0025)*np.exp(-np.abs(X-hit[0])/.13); c=c+fl[...,None]*lin('#ffe0a8')*1.5; s=sparks(300,radial(*hit,.02,.5,up=.25),4,(.7,3.2),(8,58)); c=add(c,s,'fire',1.25); finish(c,'ironskin',1.0,.45)
@card
def tidewall():
    h,a=hero('tidewall',0,0,1.0); c=h*np.float32([.62,.86,.9])*.62*(.45+.75*sm(.9,.3,np.hypot((X-.5)*1.1,Y-.55)))[...,None]; r=rn(6); B=[(x,.10+.035*math.sin(x*9)+.05*abs(x-.5),.0,.13+.03*math.sin(x*23),.075+.025*math.sin(x*17+1),.12) for x in np.linspace(-.03,1.03,10)]+[(x,.17+.03*math.sin(x*31),-.02,.05,.06+.05*abs(math.sin(x*13)),.08) for x in np.linspace(.02,.98,9)]; a3,k3,_=cloud(B,light=(-.5,-.75,-.45),seed=12,fr=11,er=.85,dens=60); c=c*(1-a3[...,None])+k3[...,None]*lin('#e4fff4')*.85+a3[...,None]*lin('#2a8a88')*.55; c=c*(1-.55*sm(.14,.26,Y)*sm(.42,.26,Y))[...,None]
    T,D=sim(disk(.5,.2,.05,8,.7)*.8,steps=70,lift=-.1,cool=.007,smoke=.05,vort=.45,wind=(.3+0*X,.7+0*X),turb=.16,seed=4); c=lay(c,np.clip(D*.45,0,.55),lin('#d8fff0')*.8); c=halo(c,.5,.58,.035,'#ffd070',2.2); c=halo(c,.5,.56,.2,'#ffb050',.55); s=sparks(260,lambda r,n:(r.random(n),.12+r.random(n)**2*.6,r.normal(0,.5,n),1+0*r.random(n)),4,(.5,2.2),(3,14)); c=add(c,s*.7,'mint',.9); finish(c,'tidewall',1.0,.5,vig=.45)
@card
def zeal():
    c=murk('#06181c','#1a3c3c','#8a6a30',.5,.5,.55,281); r,th=polar(.5,.5); ry=np.clip(fbm(np.cos(th)*7,np.sin(th)*7,0,4,5)*1.8+.25,0,1); c=c+(ry*np.exp(-(r/.42)**2)*.0)[...,None]*lin('#ffb840'); c=halo(c,.5,.5,.4,'#ffa030',.6); h,a=hero('lantern',0,.0,.86); hw=sm(.8,3,h.max(-1))[...,None]; h=h*(1-hw)+hw*h.max(-1,keepdims=True)*np.float32([1,.62,.2]); c=over(c,h*1.1,a); em=h*sm(2,6,h.max(-1))[...,None]*disk(.5,.52,.22)[...,None]; c=c+rays(np.minimum(em,8),.5,.5,.6)*.5; c=halo(c,.5,.5,.09,'#ffd880',1.2,1,1.3); q=rn(3)
    for i in range(70): A=q.uniform(0,6.28); R_=q.uniform(.2,.62); c=c+(disk(.5+math.cos(A)*R_,.5+math.sin(A)*R_,.002+.012*q.random()**4,e=.6)*q.uniform(.4,2))[...,None]*lin('#ffcf6a')
    finish(c,'zeal',1.0,.5)
@card
def packcall():
    c=murk('#031416','#0c3638','#1f6a62',.5,.4,.6,291); mx,my,mr=.5,.42,.30; d=np.hypot(X-mx,Y-my)/mr; n=fbm(X*6,Y*6,0,6,4); n2=fbm(X*15,Y*15,2,5,9); cr=np.clip(.86+.75*n+.35*n2,.2,1.3); m=sm(1.012,.985,d); mo=lin('#dff5d8')*1.05*(cr**2*(1-.25*d**4))[...,None]; c=halo(c,mx,my,mr*1.55,'#7fe8c8',.75); c=c*(1-m[...,None])+mo*m[...,None]; w,_,_=warp(X,Y*3.4,2.2,.6,5,14); cl=np.clip(w*1.8+.05,0,1)*sm(.12,.5,Y); c=lay(c,cl*.7,lin('#0f4a48')*.8); h,a=hero('howl',.01,.075,.86); fa=sm(.09,.2,X)*sm(.93,.83,X)*sm(.985,.88,Y); fa=np.where(Y<.76,1,fa); h=h*fa[...,None]; a=a*fa; c=over(c,h*.9,a); T,D=sim(disk(.5,.95,.07,6,.6),steps=80,lift=.3,cool=.006,smoke=.05,vort=.4,wind=(.9+0*X,-.35+0*X),turb=.12,seed=4); fb=fogbank(.93,.12,5,3,1.2); c=lay(c,np.clip(fb+D*.4,0,.85),lin('#2f7f72')*.55); s=sparks(90,drift(0,-1,(.05,.3,.95,.95)),5,(.6,2.4),(2,8)); c=add(c,s,'mint',1); finish(c,'packcall',1.0,.45,vig=.4)
if __name__=='__main__':
    import sys,traceback
    for n in (sys.argv[1:] or list(C)):
        try: C[n]()
        except Exception as e: print(n,type(e).__name__,e, traceback.extract_tb(e.__traceback__)[-1][1:3])
