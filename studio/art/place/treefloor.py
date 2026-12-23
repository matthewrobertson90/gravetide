from pk import *
def frame(v): return Frame(v,90,11,16,-2.2) if v=='p' else Frame(v,90,8.6,14,-1.8)
def build(F,v):
    Pt=v=='p'; W,H=F.Wm,F.Hm; m=mats(); cy=(.5-(.49 if Pt else .5))*H; R0=3.05 if Pt else 3.35
    nu,nv=(700,1240) if Pt else (1240,780); X,Y=np.meshgrid(np.linspace(-.53,.53,nu)*W,np.linspace(.53,-.53,nv)*H); y=Y-cy; r=np.hypot(X,y); th=np.arctan2(X,y); w8=(th/(2*np.pi)*8)%1; as_=np.minimum(w8,1-w8)*2*np.pi/8*r # distance to nearest spoke
    # slab joints: rings cut into sectors, half-bond
    rings=np.array([0,.55,1.05,1.62,2.22,R0,R0+.62,R0+1.3,R0+2.05,R0+2.9,R0+3.8,R0+4.8,R0+5.9]); wob=.02*fbm(X*1.5,Y*1.5,3); rr=r+wob; k=np.clip(np.searchsorted(rings,rr)-1,0,len(rings)-2); jr=np.minimum(rr-rings[k],rings[k+1]-rr); nsec=np.array([1,8,16,16,24,32,32,40,48,48,56,64])[np.clip(k,0,11)]; a=(th/(2*np.pi)*nsec+.5*(k%2)*(nsec%16==0)); fa=a%1; ja=np.minimum(fa,1-fa)*2*np.pi*r/nsec; jo=np.minimum(jr,np.where(k==0,9,ja)); sid=((np.floor(a)%nsec)*12.9898+k*78.233); rnd=(np.sin(sid)*43758.5453)%1
    z=.05*ss(.0,.05,jo)+.030*(rnd-.5)+.018*fbm(X*2.2,Y*2.2,5,s=2)+.010*fbm(X*9,Y*9,4,s=4,ridge=True); z+=.018*(rnd-.5)*np.sin(th*3+sid)*1.0
    # carved channels: eight spokes, two rings, eight loops
    ch=np.minimum(np.where((r>1.05)&(r<R0+1.95),as_,9),np.minimum(abs(r-1.05),np.minimum(abs(r-R0),abs(r-(R0+1.95)))))
    for i in range(8): t=(i+.5)/8*2*np.pi; lx,ly=math.sin(t)*2.05,math.cos(t)*2.05+cy; ch=np.minimum(ch,abs(np.hypot(X-lx,Y-ly)-.46)); t=i/8*2*np.pi; lx,ly=math.sin(t)*(R0+1.0),math.cos(t)*(R0+1.0)+cy; ch=np.minimum(ch,abs(np.hypot(X-lx,Y-ly)-.34)+(0))
    ch=ch+.012*fbm(X*5,Y*5,3,s=8); cu=ss(.070,.028,ch); lip=np.exp(-((ch-.095)/.028)**2); z=z*(1-cu)-.13*cu+lip*.030
    # a carved tide-knot in the hub
    hub=ss(.95,.88,r); sp=.5+.5*np.sin(th*8+np.log(r+.06)*7); z=z*(1-hub*.6)+hub*(.035*sp*ss(.0,.25,r)+.02)
    br=ss(.5,.62,fbm(X*.5+7,Y*.5,5,s=30)+.0)*ss(R0+.6,R0+2.4,r); z-=br*.10*(1+fbm(X*4,Y*4,4))
    lvl=.012+.028*fbm(X*.35,Y*.35,4,s=12); dep=np.clip(lvl-z,0,.3); n=fbm(X*.8,Y*.8,6,s=20); c=mixc(C('#1b2c2e'),C('#50605c'),ss(-.45,.45,n)); c=c*(.72+.5*rnd)[...,None]; c=mixc(c,C('#1c3a2c'),ss(.05,.45,fbm(X*.7,Y*.7,5,s=24))*.55); c=mixc(c,C('#0a1516'),ss(.05,.0,jo)*.75); c=mixc(c,C('#7f8b82'),lip*.32*np.clip(.6+fbm(X*4,Y*4,4,s=31),0,1)); c=mixc(c,C('#07191c'),cu*.8); c=c*(1-.45*ss(0,.1,dep))[...,None]
    P=np.stack([X,Y,z],-1); cc=np.ones((nv,nu,4),np.float32); cc[...,:3]=c; mm=G('fl'); w=mm.pos(); q=mm.noise(w,9,8,.68); em=mm.attr('Em'); mt=mm.out(mm.scale(mm.attr('Col','Color'),mm.rng(q,.3,.7,.6,1.35)),mm.rng(mm.attr('Wet'),0,1,.62,.22),mm.bump(q,.5,.03)); mm.p.inputs['Emission Color'].default_value=rgb('#3fd6b4'); mm.L.new(em,mm.p.inputs['Emission Strength'])
    gl=cu*(.012+.075*np.clip(fbm(X*.8,Y*.8,5,s=40)*1.6+.25,0,1)**1.5); mesh('floor',P.reshape(-1,3),quads(nv,nu)[:,::-1],mt,attrs={'Col':('FLOAT_COLOR',cc),'Wet':('FLOAT',ss(-.02,.02,lvl+.02-z)),'Em':('FLOAT',gl)})
    # shallow standing water over the low slabs
    o=sheet(lambda u,q:((u-.5)*W*1.1,(.5-q)*H*1.1,.012+.028*fbm((u-.5)*W*1.1*.35,(.5-q)*H*1.1*.35,4,s=12)),120,160,water('w',rip=.22,sc=.9,rough=.02,clear=.55,dist=.12)) 
    F.mark('hub',.5,.49 if Pt else .5,.95*2/W,.95*2/H,'recess','carved hub; tree start sits here'); 
    for i in range(8):
        t=i/8*2*np.pi; F.markp(f'spoke{i+1}',(math.sin(t)*(R0+1.95),math.cos(t)*(R0+1.95)+cy,0),kind='carving',note='outer end of channel, clockwise from top')
    F.mark('floor',.5,.5,1,.72,'safe','whole floor is low contrast; nodes and links can lie anywhere')
    # pillar feet, rubble, weed at the margins
    st=stone('stn','#1c292b','#59655f',1.6,.6); R=np.random.default_rng(3); pil=((-.62,.60),(.62,.60),(-.62,-.60),(.62,-.60)) if Pt else ((-.60,.62),(.60,.62),(-.60,-.62),(.60,-.62),(-.62,.0),(.62,.0)); hs=(W*.5,H*.5)
    for i,(a,b) in enumerate(pil):
        p=(a/.62*hs[0]*1.02,b/.62*hs[1]*.98 if b else cy,0); s=.8 if Pt else .85; lathe([(1.0*s,-.1),(1.0*s,.25),(.93*s,.32),(.80*s,.36),(.86*s,.50),(.74*s,.62),(.66*s,.70),(.62*s,1.6),(.60*s,5)],st,56,p,wob=.05,seed=i,fine=4)
    wd=leafy('weed','#0d2a22','#3f8a68',.4)
    for _ in range(26 if Pt else 34):
        a=R.uniform(0,6.28); sx,sy=math.cos(a),math.sin(a); q=max(abs(sx)/hs[0],abs(sy)/hs[1]); p=np.array([sx/q,sy/q])*R.uniform(.84,1.0); o=tuft(wd,18,.75,.18,.035,1.1,int(R.integers(99))); inst(o,(p[0],p[1],0),R.uniform(.4,.9),(0,0,R.uniform(0,6)))
    rk=[rock(st,s,4,.4,.5) for s in range(4)]
    for _ in range(90): a=R.uniform(0,6.28); sx,sy=math.cos(a),math.sin(a); q=max(abs(sx)/hs[0],abs(sy)/hs[1]); p=np.array([sx/q,sy/q])*R.uniform(.80,1.02); inst(R.choice(rk),(p[0],p[1],.02),R.uniform(.03,.16),tuple(R.uniform(0,6,3)))
    # window light from the upper left through tall lights, lantern on a pillar foot
    sun=np.array([1.0,-.62,-1.05]); sunl(-nr(sun),1.6,'#7fd0dc',1.2); Z=7.5; gx,gy=-sun[0]/sun[2]*-Z,-sun[1]/sun[2]*-Z; gx,gy=Z*sun[0]/sun[2],Z*sun[1]/sun[2]; c0=np.array([gx-.2,gy+(.6 if Pt else .3),Z]); blk=mat('blk','#000000',ao=False); wins=[(-2.4,1.5),(0,1.5),(2.4,1.5)]; bars=[]
    def slab(x0,x1,y0,y1): bars.append(((c0[0]+(x0+x1)/2,c0[1]+(y0+y1)/2,Z),(x1-x0,y1-y0,.05)))
    ys=[-60]+[q for a,b in wins for q in (a-b/2,a+b/2)]+[60]; [slab(-60,60,ys[i],ys[i+1]) for i in range(0,len(ys),2)]; slab(-60,-3.4,-3.2,3.2); slab(3.4,60,-3.2,3.2)
    for x in np.arange(-3.4,3.5,.85): slab(x-.05,x+.05,-3.3,3.3)
    for a,b in wins: slab(-3.5,3.5,a-.04,a+.04)
    blocks(bars,blk,.001,0,80,0).visible_camera=False
    lp=F.hit(.10 if Pt else .05,.115 if Pt else .12,2,.4); F.light((lp[0]*1.02,lp[1]*1.0,1.3),60,'#ffa652',.08,1); lp2=F.hit(.95,.90,2,.4); F.light((lp2[0],lp2[1],1.2),30,'#ffa652',.08,1); lamp((-7,8,7),420,'#9fd4d8',5,(0,0,0)); lamp((6,-3,7),130,'#ffcf9a',4,(0,0,0))
def comp(F,k,out): s=PC(F,k); s.air(.0002); s.bloom(1.1,.14); s.calm((.12,.16,.88,.84),.2,.85); s.finish(out,1.15,vig=.45)
if __name__=='__main__': go('treefloor',build,comp,frame)
