from relief import *
from frames import rope
import sys, os
TYC=dict(fire='#ff6a3a',cold='#5fd0ff',light='#ffc22e',phys='#e2cba0',void='#a866ff',rite='#4fe0b0')
def rad(N): x,y=grid(N,N); return x,y,np.hypot(x-N/2,y-N/2),np.arctan2(y-N/2,x-N/2)
def bd(H,a,c,name,size=None,sh=6,q=88): 
    s=np.roll(gf(a,sh)*.6,(int(sh*.4),int(sh*.3)),(0,1)); C,A=over(np.zeros_like(c)+np.array([.004,.012,.014]),s,c,a); return save(name,C,A,size,q)
# ---------- textures
def textures():
    N=512
    for nm,col,var in (('slate','#2b5f66',.55),('slate_dark','#153a41',.55)):
        a,b,i=cells(N,N,46,3); n=fbm(N,N,190,6,2,gain=.6); f=fbm(N,N,20,5,5); lay=np.abs((fbm(N,N,256,5,9)*4)%1-.5)*2; cr=ss(.10,0,b-a); H=n*26+f*4.2+ss(0,.16,lay)*1.5-cr*1.6*ss(.45,.6,fbm(N,N,128,4,13))+fbm(N,N,7,2,41)*1.5; H=np.tile(H,(3,3)); s=np.s_[N:2*N,N:2*N]; nn=normals(gf(H,.7),.8)[s]; cv=cavity(H,8)[s]; d=diff(nn); col_=hexc(col)**2.2; wet=np.clip((nn*HALF).sum(-1),0,1)**70
        salt=ss(.66,.82,fbm(N,N,90,5,21))*ss(.4,.7,f); c=d*col_*(.72+var*n[...,None])*(1+.05*np.clip(cv,-4,4))[...,None]*.92+wet[...,None]*np.array([.6,.9,1])*.03; c=lerp(c,d*np.array([.32,.42,.39]),salt[...,None]*.07); save(nm,c,q=80,sharp=0)
    a,b,i=cells(N,N,2600,8); n=fbm(N,N,170,6,31); H=np.tile(ss(0,.5,b-a)*2.2+n*13+fbm(N,N,9,3,4)*1.2,(3,3)); s=np.s_[N:2*N,N:2*N]; nn=normals(gf(H,.6),.55)[s]; st=ss(.5,.85,fbm(N,N,140,5,77)); c=diff(nn)*lerp(hexc('#5d3c27')**2.2*1.35,hexc('#33332b')**2.2*1.2,st[...,None]*.8)*(.7+.6*n[...,None])+np.clip((nn*HALF).sum(-1),0,1)[...,None]**50*np.array([1,.85,.65])*.05; save('leather',c,q=80,sharp=0)
# ---------- orb housings
def tent(H,x,y,cx,cy,R,a0,a1,r0,S,wob,seed,h=1.):
    n=26; t=np.linspace(0,1,n); A=a0+(a1-a0)*t; rr=R+np.sin(t*np.pi*wob+seed)*4.6*S; pts=[(cx+np.cos(a)*q,cy+np.sin(a)*q) for a,q in zip(A,rr)]; rd=r0*(1-t*.82); T=stroke(x,y,pts,list(rd),h)
    m=T>.3*S; suck=np.zeros_like(H)
    for k in range(2,n-3): 
        a=A[k]; q=rr[k]-rd[k]*.42; px,py=cx+np.cos(a)*q,cy+np.sin(a)*q; d=np.hypot(x-px,y-py); w=rd[k]*.42; suck=np.maximum(suck,dome(d-w*.7,w*.36,w*.5))
    return T,suck,m
def orb(name,kind):
    S=3; N=348; x,y,d,th=rad(N); R=44*S; H=np.zeros((N,N),np.float32); e=d-R*.86   # hole radius .86R
    ring=(d>R*.83)&(d<R*1.17); H=np.where(ring,2*S,0.); H=np.maximum(H,2*S+dome(d-R*1.10,3.*S,3.4*S)*(ring)); H=np.maximum(H,2*S+dome(d-R*.875,1.7*S,2.6*S)*ring); 
    u=th/(2*np.pi)*2*np.pi*R; g=(d>R*.915)&(d<R*1.035); H=np.where(g,1.*S+rope(u,d-R*.975,2.5*S,2*np.pi*R/46,2.8*S),H)
    c0=N/2; T=np.zeros_like(H); sk=np.zeros_like(H); bm=np.zeros((N,N),bool); r=np.random.RandomState(5 if kind=='life' else 8)
    if kind=='life':
        for a0,a1,r0,w,s in ((1.62,4.35,7.0*S,2.4,.4),(1.52,-.95,7.2*S,2.6,1.2),(2.3,3.3,4*S,1.5,2.)):
            t,q,m=tent(H,x,y,c0,c0,R*1.02,a0,a1,r0,S,w,s,1.); T=np.maximum(T,t); sk=np.maximum(sk,q*m)
    else:
        for i in range(17):   # ribs of a drowned beast closing over the ring
            a=np.pi*.5+(i-8)*.2; k=1-abs(i-8)/11; x0,y0=c0+np.cos(a)*R*1.15,c0+np.sin(a)*R*1.15; x1,y1=c0+np.cos(a)*R*(.93-.05*k),c0+np.sin(a)*R*(.93-.05*k); mx,my=c0+np.cos(a+.06)*R*1.06,c0+np.sin(a+.06)*R*1.06; T=np.maximum(T,stroke(x,y,[(x0,y0),(mx,my),(x1,y1)],[2.9*S*(.6+.5*k),2.4*S*(.6+.5*k),.8*S],1.2))
        T=np.maximum(T,stroke(x,y,[(c0+np.cos(a)*R*1.15,c0+np.sin(a)*R*1.15) for a in np.linspace(np.pi*.5-1.7,np.pi*.5+1.7,30)],[3.4*S*(1-abs(k)/1.15) for k in np.linspace(-1,1,30)],1.1))
    org=T>.5*S; 
    if kind=='life': H=np.where(org,3*S+T+sk*.9,H)
    else: H=np.where(org,3*S+T,H)
    # crown stud
    ty=c0-R*1.05; ds=np.hypot(x-c0,y-ty); stud=ds<8.4*S; H=np.where(stud,5*S+dome(ds-6.9*S,1.7*S,2.2*S),H); gemm=ds<5.4*S
    bx=np.hypot((x-c0)*.62,(y-c0-R*1.06)); 
    if kind=='life': cap=bx<8*S; H=np.where(cap,8*S+dome(bx-6.6*S,1.6*S,2.2*S)+np.where(bx<4.8*S,np.abs(np.cos(np.arctan2(y-c0-R*1.06,(x-c0)*.62)*4))*(1-bx/(4.8*S))*2.6*S+S*.6,0),H); T=np.where(cap,0,T); org=org&~cap
    else: cap=bx<0
    for i in range(20): a=(2.1+r.rand()*1.6) if i%2 else (r.rand()*1.-.1); q=R*(1.0+r.rand()*.17); bm|=barnacle(H,x,y,c0+np.cos(a)*q,c0+np.sin(a)*q,(1.5+r.rand()*2.2)*S,1.,i)
    a=np.maximum(ss(R*.83,R*.845,d)*(1-ss(R*1.165,R*1.185,d)),np.maximum(np.maximum(ss(.2*S,.7*S,T),ss(8.5*S,8.*S,ds)),ss(8*S,7.6*S,bx)*cap)); a=np.maximum(a,bm*.99); a[H<.1]=0
    c=metal(H,GOLD if kind=='life' else BRONZE*1.15,.45 if kind=='life' else .62,3 if kind=='life' else 6,rough=.3,noise_s=70)
    if kind=='life': sks=matte(H,hexc('#7a2f2c')**2.2*1.5,gloss=.9,seed=9,grit=.3); sks=lerp(sks,matte(H,hexc('#d8a183')**2.2*1.1,gloss=.6),(ss(.6,2,sk)*.85)[...,None]); 
    else: sks=matte(H,hexc('#d9c9a4')**2.2*1.15,gloss=.35,seed=4,grit=.6)
    c=np.where((org&~stud&~bm)[...,None],sks,c); c=np.where(bm[...,None],matte(H,np.array([.6,.62,.54]),seed=5,gloss=.25),c); c=np.where(gemm[...,None],cabochon(ds,5.4*S,'#ff5a48' if kind=='life' else '#3fe0cc'),c)
    # glass: thick rim shade, warm window glint, cold bounce
    q=np.clip(d/(R*.86),0,1); ins=d<R*.86; gl=np.zeros_like(c); ga=(ss(.62,1,q)*.72)*ins; hx,hy=(x-c0)/(R*.86),(y-c0)/(R*.86); win=np.exp(-(((hx+.28)/.34)**2+((hy+.52)/.2)**2)**1.3)*.62; win=np.maximum(win,ss(.05,0,np.abs(np.hypot(hx,hy)-.86)-.03)*ss(.2,.9,-(hx*.6+hy*.75))*.8); bounce=ss(.09,0,np.abs(np.hypot(hx,hy)-.84)-.02)*ss(.55,.98,(hx*.7+hy*.7))*.6
    gl=np.array([.003,.012,.016])+0*c; gc,ga2=over(gl,ga,np.array([.3,.85,1.])*1.+0*c,bounce*ins); gc,ga2=over(gc,ga2,np.array([1,.96,.88])*1.2+0*c,win*ins*.75)
    s=np.roll(gf(a,3*S)*.7,(4,2),(0,1))*(1-ins)+gf(a,2.4*S)*ins*.9; C,A=over(gc,ga2,np.zeros_like(c),s); C,A=over(C,A,c,a); save(name,C,A,q=88)
def liquid():
    N=192
    for nm,lo,mid,hi in (('liq_life','#3a0510','#b81f2a','#ff8a5c'),('liq_mana','#04333c','#0f8f94','#9dfff0'),('liq_ward','#0d3f63','#4fb2dc','#e6fbff')):
        x,y=grid(N,N); a=fbm(N,N,96,5,4); b=fbm(N,N,96,5,8); wx=(x+a*90)%N; wy=(y+b*90)%N; n=map_coordinates(fbm(N,N,64,5,12),[wy,wx],order=1,mode='grid-wrap'); v=1-np.abs(n-.5)*4; v=np.clip(v,0,1)**2.6; m=fbm(N,N,64,5,44); c=lerp(hexc(lo)**2.2,hexc(mid)**2.2,ss(.15,.8,n*.55+m*.45)[...,None]); c=c+hexc(hi)**2.2*(v*.42*ss(.3,.7,m))[...,None]; save(nm,c,q=78,tm=False,sharp=0) if 0 else save(nm,np.clip(c*1.1,0,1)**(1/2.2),q=78,tm=False,sharp=0)
# ---------- cards
def card(t):
    S=3; W,Hh=312,444; x,y=grid(W,Hh); col=TYC[t]; base={'fire':GOLD*np.array([1,.86,.8]),'cold':SILVER*np.array([.8,.95,1]),'light':GOLD*1.08,'phys':SILVER*np.array([.86,.8,.72])*.85,'void':SILVER*np.array([.78,.66,.95])*.9,'rite':BRONZE*np.array([1.,1.05,1.])}[t]; pat={'fire':.28,'cold':.34,'light':.25,'phys':.42,'void':.25,'rite':.66}[t]
    sd=dict(fire=1,cold=2,light=3,phys=4,void=5,rite=6)[t]*11; d=-sd_rr(x,y,W/2,Hh/2,W/2-1.5,Hh/2-1.5,7*S); ax0,ax1,ay0,ay1=6*S,W-6*S,6*S,Hh*.565; aw=sd_rr(x,y,(ax0+ax1)/2,(ay0+ay1)/2,(ax1-ax0)/2,(ay1-ay0)/2,5*S); py0,py1=Hh*.535,Hh*.665; pl=sd_rr(x,y,W/2,(py0+py1)/2,W/2-2.2*S,(py1-py0)/2,3*S); tw=sd_rr(x,y,W/2,(py1+Hh-6*S)/2+2,W/2-6*S,(Hh-6*S-py1)/2,4*S)
    H=1.5*S+dome(d-1.7*S,1.7*S,2.1*S); H=np.maximum(H,1.4*S+dome(aw-1.*S,1.1*S,1.5*S)); H=np.maximum(H,1.4*S+dome(tw-.9*S,.9*S,1.2*S)); H=np.where((d>3.3*S)&(d<4.6*S)&(aw>1.6*S)&(tw>1.4*S),.7*S+rope(np.where(np.minimum(y,Hh-y)<5*S,x,y),d-4*S,.75*S,3*S,.9*S),H)
    # name plate: engraved lower strip with a rolled lip
    plate=pl<0; H=np.where(plate,3.4*S+dome(pl+1.1*S,1.1*S,1.4*S),H); face=pl<-2.2*S; H=np.where(face,2.6*S,H)
    # corner claws over the art, one motif per element
    r=np.random.RandomState(sd); T=np.zeros_like(H)
    def st(p,rd,h=1.):
        nonlocal T
        for m in (0,1): T=np.maximum(T,stroke(x,y,[((W-a*S) if m else a*S,b*S) for a,b in p],[q*S for q in rd],h))
    B=Hh/S; Pm=(py0+py1)/2/S
    if t=='fire': st([(3,20),(5,11),(12,5),(24,4),(30,9)],[1,2.4,3,2,.4]); st([(5,16),(10,12),(12,17)],[2,1.6,.4]); st([(14,5),(19,8),(18,13)],[2,1.4,.3]); st([(2,B-30),(4,B-12),(16,B-4),(30,B-7)],[.6,2.4,2.4,.4]); st([(6,B-10),(12,B-14),(10,B-20)],[1.8,1.3,.3])
    if t=='cold': 
        for i in range(7): st([(4+i*4.2,2.5),(4.6+i*4.2,8+9*np.abs(np.sin(i*2.1+1)))],[2.1,.2])
        for i in range(5): st([(2.5,8+i*5),(7+3*np.abs(np.sin(i*1.7)),10+i*5)],[2,.2]); st([(4+i*5,B-2.5),(4.5+i*5,B-7-3*np.abs(np.sin(i*2)))],[2,.2])
    if t=='light': st([(2,26),(7,18),(4,16),(11,8),(9,6),(26,3)],[.4,1.9,1.6,2.4,1.7,.5]); st([(10,4),(17,9),(16,6),(26,10)],[1.8,1.2,1,.2]); st([(2,B-24),(6,B-14),(4,B-13),(12,B-4),(28,B-3)],[.4,1.7,1.4,2.2,.4])
    if t=='phys': 
        for i in range(4): st([(3+i*7.5,2.4),(6+i*7.5,6),(5+i*7.5,9.5)],[2.2,1.7,.3]); st([(2.6,8+i*8),(6.4,11+i*8),(8.4,9.6+i*8)],[2.2,1.6,.3]); 
        st([(2,B-22),(3.4,B-4),(24,B-2.6)],[1.2,3,1.2])
    if t=='void': st([(3,30),(2.6,14),(10,4),(20,4.6),(20,11),(14.5,11.4),(15,8)],[.4,2,2.6,2,1.5,1.1,.7]); st([(5,10),(10,14),(8,20),(5,17)],[1.6,1.4,.9,.5]); st([(3,B-28),(3.6,B-10),(14,B-3.4),(24,B-6),(20,B-10)],[.4,2,2.4,1.5,.5])
    if t=='rite': st([(2.6,34),(4,22),(2.8,12),(9,4),(20,2.8),(32,4)],[.4,1.6,2.2,2.6,1.7,.4]); [st([(3.4+i*0,28-i*5.5),(8.6,26-i*5.5),(10.5,29-i*5.5)],[1.4,1.3,.2]) for i in range(4)]; [st([(10+i*5,4),(12+i*5,8.4),(16+i*5,9.6)],[1.4,1.2,.2]) for i in range(3)]; st([(2.6,B-26),(3.4,B-8),(14,B-3.2),(30,B-3)],[.4,1.8,2.2,.4])
    st([(3,Pm-8),(1.8,Pm),(3,Pm+8)],[.6,2.4,.6]); T_=T>.35*S; H=np.where(T_,np.maximum(H,2*S+T),H)
    gx,gy=W/2,Hh-4.4*S; gd=np.hypot((x-gx)*.8,y-gy); setg=gd<5.8*S; H=np.where(setg,3.4*S+dome(gd-4.8*S,1.1*S,1.5*S),H); gm=gd<3.9*S
    body=ss(0,1.2,d); a=np.maximum(body,0); hole=(aw<0)&~T_&~plate; a=np.where(hole,ss(-1.,.4,aw),a); a=np.where(setg&(y<Hh-1),np.maximum(a,ss(5.8*S,5.5*S,gd)),a)
    c=metal(H,base,pat,sd,rough=.3,noise_s=60)
    n=fbm(W,Hh,60,5,sd+3); f=fbm(W,Hh,6,3,sd+4); cc=hexc(col)**2.2; nn=normals(gf(n*8+f*1.6,.8)); tv=np.clip((y-py1)/(Hh-py1),0,1)
    txt=(diff(nn)*.55+.4)*lerp(np.array([.018,.045,.052]),cc*.14+np.array([.01,.02,.024]),.55)*(1.15-.5*np.abs(tv-.4)[...,None])*(.7+.6*n[...,None]); ins=np.clip(1-gf((tw>0).astype(np.float32),2.4*S)*1.3,.25,1)[...,None]; tm=ss(.5,-.8,tw)*(~plate)*(~T_)*(~setg); c=lerp(c,txt*ins,tm[...,None])
    pf=(diff(nn)*.7+.25)*lerp(np.array([.022,.035,.04]),cc*.32,.7)*(.8+.5*n[...,None])*lerp(1.25,.75,ss(0,1,(y-py0)/(py1-py0)))[...,None]; pi=np.clip(1-gf((pl>-2.2*S).astype(np.float32),1.2*S)*1.1,.3,1)[...,None]; c=lerp(c,pf*pi,(ss(-2.1*S,-2.5*S,pl)*(~T_))[...,None])
    c=np.where((gm)[...,None],cabochon(gd,3.9*S,col),c); sh=np.where(hole,gf((~hole).astype(np.float32),2.6*S)*.95,0); C,A=over(np.zeros_like(c)+np.array([.004,.01,.012]),sh,c,a); save('card_'+t,C,A,q=88)
def cardback():
    S=3; W,Hh=312,444; x,y=grid(W,Hh); d=-sd_rr(x,y,W/2,Hh/2,W/2-1.5,Hh/2-1.5,7*S); H=1.5*S+dome(d-1.9*S,1.9*S,2.4*S)+0*x; H=np.where((d>3.9*S)&(d<6*S),.8*S+rope(np.where(np.minimum(y,Hh-y)<7*S,x,y),d-4.9*S,1*S,3*S,1.4*S),H); inner=d>6.6*S; H=np.where(inner,.8*S,H); dx,dy=x-W/2,y-Hh/2; rr=np.hypot(dx,dy); th=np.arctan2(dy,dx)
    # the drowned moon: a wave curling round a ring, eight tide marks
    T=np.zeros_like(H)
    for k in range(3): A=np.linspace(-.5+k*2.094,2.2+k*2.094,26); q=np.linspace(40,9,26)*S; T=np.maximum(T,stroke(x,y,[(W/2+np.cos(a)*r,Hh/2+np.sin(a)*r) for a,r in zip(A,q)],list(np.interp(np.linspace(0,1,26),[0,.22,1],[1.,6.2,.8])*S),1.)); 
    T=np.maximum(T,dome(rr-45*S,1.8*S,2.6*S)); T=np.maximum(T,dome(rr-40*S,.6*S,1.*S))
    for k in range(4):
        sx=1 if k%2 else -1; sy=1 if k>1 else -1; T=np.maximum(T,stroke(x,y,[(W/2+sx*a*S,Hh/2+sy*b*S) for a,b in ((10,60),(26,55),(38,44),(42,58),(34,64),(31,58))],[1*S,2.2*S,2.6*S,2*S,1.5*S,.8*S],1.)); T=np.maximum(T,stroke(x,y,[(W/2+sx*a*S,Hh/2+sy*b*S) for a,b in ((0,50),(7,56),(5,64),(0,62))],[1.4*S,1.6*S,1.2*S,.5*S],1.))
    org=T>.3*S; H=np.where(org&inner,1.4*S+T,H); a=ss(0,1.2,d); c=metal(H,GOLD,.42,23,rough=.3,noise_s=70); n=fbm(W,Hh,70,6,3); f=fbm(W,Hh,7,3,5); nn=normals(gf(n*14+f*2,.8)); fc=(diff(nn)*.8+.2)*(hexc('#175057')**2.2)*(.6+.8*n[...,None])*np.clip(1.25-rr/(Hh*.62),.35,1.3)[...,None]*np.clip(1-gf(org.astype(np.float32),2*S)*.7,.3,1)[...,None]; c=np.where((inner&~org)[...,None],fc,c); c=np.where((rr<7*S)[...,None],cabochon(rr,7*S,'#ff5f4c'),c); save('card_back',c,a,q=86)
def mana():
    S=6; N=34*S; x,y,d,th=rad(N); R=15*S; hexa=np.maximum(np.abs((x-N/2)*.866+(y-N/2)*.5),np.maximum(np.abs(y-N/2),np.abs((x-N/2)*.866-(y-N/2)*.5))); e=R*.93-hexa; H=1*S+dome(e-1.4*S,1.5*S,2*S); H[e<0]=0; gm=e>2.8*S; a=ss(0,1.2,e); c=metal(H,GOLD,.3,8,noise_s=60); g=hexc('#18b9b4')**2.2; sec=np.floor((th+np.pi/6)/(np.pi/3)); ca=sec*np.pi/3; 
    ql=np.clip((e-2.8*S)/(R*.93-2.8*S),0,1); table=ql>.34; n=np.stack([np.cos(ca)*.62,np.sin(ca)*.62,np.full_like(ca,.78)],-1); n=np.where(table[...,None],np.array([0,0,1.]),n); k=np.clip((n*KEY).sum(-1),0,1); lo=np.clip(.35-(n*KEY).sum(-1),0,1); f=fbm(N,N,60,4,3); gc=g*(.28+.75*k+1.6*lo)[...,None]; gc=np.where(table[...,None],g*(.2+.42*ss(-.7,.9,(x+y-N)/N*1.5)+.25*f)[...,None],gc); gc+=np.array([.8,1,1])*(ss(.03,0,np.abs(ql-.34))*.35+(np.exp(-(((x-N*.38)/(N*.05))**2+((y-N*.34)/(N*.03))**2))*.9))[...,None]; c=np.where(gm[...,None],gc,c); bd(H,a,c,'mana',(136,136),5)
# ---------- item tiles
def tiles():
    S=3; N=192
    for i,(nm,base,pat,back,gl) in enumerate((('tile_0',IRON*.8,.5,'#1b3f45','#4d7378'),('tile_1',SILVER*np.array([.62,.78,1.05]),.25,'#1b3c66','#5a9cf0'),('tile_2',GOLD*1.02,.22,'#5c3f10','#f0b83a'),('tile_3',GOLD*np.array([1.05,.74,.6]),.12,'#6a2c0c','#ff8a3a'),('tile_e',IRON*.5,.85,'#0d2a2f','#1a4247'),('tile_u',GOLD*np.array([1.05,.74,.6]),.12,'#6a2c0c','#ff8a3a'))):
        S,N=(9,576) if i==5 else (3,192); x,y=grid(N,N); d=-sd_rr(x,y,N/2,N/2,N/2-2,N/2-2,8*S)
        H=1*S+dome(d-1.8*S,1.8*S,2.3*S)*(.5 if i==4 else 1); H=np.where((d>3.6*S)&(d<5.1*S),.5*S+dome(d-4.4*S,.7*S,.9*S),H); H=np.where(d>=5.1*S,0,H)
        if i in (2,3,5):
            for sx in (0,1):
                for sy in (0,1):
                    f=lambda p:(N-p[0]*S if sx else p[0]*S,N-p[1]*S if sy else p[1]*S); T=stroke(x,y,[f(p) for p in ((3,18),(3.4,8),(8,3.4),(18,3))],[.5*S,2.*S,2.*S,.5*S],1.3); H=np.maximum(H,np.where(T>.3*S,2*S+T,0)); 
                    if i in (3,5): T=stroke(x,y,[f(p) for p in ((5,5),(9,9.5),(14,9),(13.4,13),(9.6,13.8))],[2.6*S,1.8*S,1.3*S,.9*S,.3*S],1.1); H=np.maximum(H,np.where(T>.3*S,2.4*S+T,0))
        a=ss(0,1.2,d); c=metal(H,base,pat,i*7+2,rough=.35,noise_s=50*S/3); q=np.hypot(x-N/2,y-N*.46)/(N*.62); n=fbm(N,N,60,5,i); nn=normals(gf(n*10,.8)); fc=(diff(nn)*.5+.5)*lerp(hexc(back)**2.2,hexc(gl)**2.2,(np.clip(1-q,0,1)**1.7*(.2 if i==4 else .55))[...,None])*(.7+.5*n[...,None]); inn=np.clip(1-gf((d<5.1*S).astype(np.float32),3.*S)*1.15,.2,1)[...,None]
        c=np.where(((d>5*S)&(H<1))[...,None],fc*inn,c); save(nm,c,a,(512,512) if i==5 else (144,144),q=86)
# ---------- passive tree nodes: bezels with a hole for the sector-coloured stone
def nodes():
    def base(N): return rad(N)
    for on in (0,1):
        mb=GOLD if on else BRONZE*.8; pat=.18 if on else .8; sf='_on' if on else ''
        S=5; N=30*S; x,y,d,th=base(N); H=dome(d-9.4*S,2.6*S,3.2*S)+dome(d-6.4*S,.9*S,1.3*S); a=ss(5.6*S,6*S,d)*(1-ss(11.8*S,12.1*S,d)); c=metal(H,mb,pat,3+on,noise_s=50); finish(c,a,d,6*S,'node_small'+sf,(90,90),S,on)
        S=4; N=52*S; x,y,d,th=base(N); H=dome(d-14.5*S,2.7*S,3.4*S)+dome(d-11*S,1.1*S,1.6*S); a=ss(10.*S,10.4*S,d)*(1-ss(17*S,17.3*S,d)); pt=np.zeros_like(H)
        for k in range(8): a0=k*np.pi/4; L=22.5 if k%2==0 else 19; pt=np.maximum(pt,stroke(x,y,[(N/2+np.cos(a0)*q*S,N/2+np.sin(a0)*q*S) for q in (15,18,L)],[3.4*S if k%2==0 else 2.4*S,2.2*S,.3*S],1.1)); 
        H=np.maximum(H,pt); a=np.maximum(a,ss(.2*S,.6*S,pt)*(d>10.4*S)); c=metal(H,mb,pat,5+on,noise_s=60); finish(c,a,d,10.4*S,'node_notable'+sf,(156,156),S,on)
        S=4; N=76*S; x,y,d,th=base(N); H=dome(d-20*S,3.4*S,4.2*S)+dome(d-15.6*S,1.2*S,1.8*S); a=ss(14.4*S,14.9*S,d)*(1-ss(23.2*S,23.6*S,d)); pt=np.zeros_like(H)
        for k in range(4):
            a0=k*np.pi/2+np.pi/4
            pt=np.maximum(pt,stroke(x,y,[(N/2+np.cos(a0)*q*S,N/2+np.sin(a0)*q*S) for q in (20,27,36)],[6*S,4*S,.4*S],1.1)); 
            for s in (-1,1): pt=np.maximum(pt,stroke(x,y,[(N/2+np.cos(a0+s*w)*q*S,N/2+np.sin(a0+s*w)*q*S) for q,w in ((21,.32),(28,.42),(32,.30),(29,.2))],[3.4*S,2.4*S,1.6*S,.6*S],1.1))
            for w in (0,): a1=k*np.pi/2; pt=np.maximum(pt,stroke(x,y,[(N/2+np.cos(a1)*q*S,N/2+np.sin(a1)*q*S) for q in (21,25,29)],[3.4*S,2.2*S,.4*S],1.1))
        H=np.maximum(H,pt); a=np.maximum(a,ss(.2*S,.6*S,pt)*(d>14.9*S)); c=metal(H,mb,pat,7+on,noise_s=70); finish(c,a,d,14.9*S,'node_key'+sf,(228,228),S,on)
        S=4; N=52*S; x,y,d,th=base(N); q=np.maximum(np.abs(x-N/2),np.abs(y-N/2)); o=np.maximum(q,(np.abs(x-N/2)+np.abs(y-N/2))*.72); H=dome(o-14.4*S,2.8*S,3.4*S)+dome(o-10.8*S,1*S,1.6*S); a=ss(9.9*S,10.3*S,o)*(1-ss(17*S,17.3*S,o)); pt=np.zeros_like(H)
        for k in range(4): a0=k*np.pi/2; pt=np.maximum(pt,stroke(x,y,[(N/2+np.cos(a0)*r*S,N/2+np.sin(a0)*r*S) for r in (18.5,14,8.4)],[2.4*S,2.8*S,.8*S],1.2))
        H=np.where(pt>.3*S,3*S+pt,H); a=np.maximum(a,ss(.2*S,.6*S,pt)); c=metal(H,mb if on else BRONZE,pat*.9,9+on,noise_s=60); finish(c,a,o,10.3*S,'node_socket'+sf,(156,156),S,on)
def finish(c,a,d,R,name,size,S,on):
    N=c.shape[0]; x,y=grid(N,N); ins=d<R+1; q=np.clip(d/R,0,1); X=(x-N/2)/R; Y=(y-N/2)/R; sh=(ss(.45,1,q)*.8)*ins if on else (.35+.55*ss(.2,1,q))*ins; gl=np.exp(-(((X+.32)/.34)**2+((Y+.45)/.2)**2))*(.8 if on else .22)*ins; C,A=over(np.array([.003,.012,.015])+0*c,sh,np.array([1,.97,.9])*1.2+0*c,gl); s=np.roll(gf(a,1.6*S)*.7,(int(S*.6),int(S*.4)),(0,1)); C,A=over(C,A,np.zeros_like(c),s*(~ins)); C,A=over(C,A,c,a); save(name,C,A,size,q=88)
# ---------- divider, header crest, nav bar
def bars():
    S=3; W,Hh=780,66; x,y=grid(W,Hh); cx,cy=W/2,Hh/2; H=np.zeros((Hh,W),np.float32); T=np.zeros_like(H); L=np.abs(x-cx)/(W/2)
    T=np.maximum(T,np.where(np.abs(y-cy)<1.7*S*(1-L)+.2,1.8*S*np.sqrt(np.clip(1-((y-cy)/(1.7*S*(1-L)+.2))**2,0,1)),0))
    for s in (-1,1):
        f=lambda p:[(cx+s*a*S,cy+b*S) for a,b in p]
        for p,r in ((((8,0),(20,-6),(32,-4),(34,3),(27,4.6),(25,1)),(1.6,2.4,2.2,1.7,1.2,.5)),(((26,-3),(42,4),(56,3),(58,-3),(52,-4.4),(50,-1.4)),(1,2,1.8,1.4,1,.4)),(((50,2),(66,-3.4),(80,-1),(92,0)),(.8,1.6,1.1,.3))): T=np.maximum(T,stroke(x,y,f(p),[q*S for q in r],1.))
    d=np.hypot((x-cx)*.72,y-cy); H=np.maximum(H,T); st=d<8.6*S; H=np.where(st,2*S+dome(d-7*S,1.6*S,2.4*S),H); a=np.maximum(ss(.1*S,.45*S,T),ss(8.7*S,8.3*S,d)); c=metal(H,GOLD,.42,31,noise_s=60); c=np.where((d<5.4*S)[...,None],cabochon(d,5.4*S,'#ff5f4c'),c); bd(H,a,c,'divider',None,4)
    # tileable timber and bronze rail for the header and nav edge
    W,Hh=360,30; x,y=grid(W,Hh); H=np.where(y<8,1.5+dome(y-4,4,5),0); H=np.where((y>=8)&(y<21),2+rope(x,y-14.5,6,18,7),H); H=np.where((y>=21)&(y<27),1.5+dome(y-24,3,4),H); a=ss(0,1.5,y)*(1-ss(26.5,27.5,y)); c=metal(np.tile(H,(1,3)),GOLD,.55,14,noise_s=360/6)[:,W:2*W]
    n=np.linspace(0,1,40)[None,:,None]; c[:,-40:]=c[:,-40:]*(1-n)+metal(np.tile(H,(1,3)),GOLD,.55,14,noise_s=60)[:,W-40:W]*n; s=np.where(y>=27,.75*np.exp(-(y-27)/2.5),0); C,A=over(np.zeros_like(c),s,c,a); save('rail',C,A,q=88)
# ---------- tab icons, inactive verdigris and lit gold
def icons():
    S=4; N=48*S; x,y,d,th=rad(N); c0=N/2
    def st(p,r,h=1.): return stroke(x,y,[(c0+a*S,c0+b*S) for a,b in p],[q*S for q in (r if np.ndim(r) else [r]*len(p))],h)
    def poly(p): return sd_poly(N,N,[(c0+a*S,c0+b*S) for a,b in p])
    def rot(a,ox=0,oy=0): X,Y=x-c0-ox*S,y-c0-oy*S; return X*np.cos(a)+Y*np.sin(a),-X*np.sin(a)+Y*np.cos(a)
    I={}
    H=dome(d-17*S,2.2*S,3*S); 
    for k in range(8): L=22 if k%2==0 else 12.5; w=5.2 if k%2==0 else 3.4; a=k*np.pi/4; X,Y=(x-c0)*np.cos(a)+(y-c0)*np.sin(a),-(x-c0)*np.sin(a)+(y-c0)*np.cos(a); q=np.clip(X/(L*S),0,1); ww=w*S*(1-q); H=np.maximum(H,np.where((X>0)&(np.abs(Y)<ww),(3.5*S+(1-np.abs(Y)/np.maximum(ww,1e-3))*3.4*S)*(1-q*.5),0))
    H=np.maximum(H,np.where(d<4*S,8*S+dome(d,4*S,2.5*S),0)); I['atlas']=H
    sh=poly([(-15,-17),(0,-21),(15,-17),(15,2),(9,14),(0,21),(-9,14),(-15,2)]); H=np.where(sh<0,2*S+bevel(sh,3*S,3*S),0); H=np.where((sh<-4*S),2.4*S+bevel(sh+4*S,9*S,5*S),H); H=np.where((np.abs(x-c0)<1.4*S)&(sh<-3*S),H+1.6*S,H)
    X,Y=rot(-np.pi/4); bl=(np.abs(Y)<2.3*S)&(X>-10*S)&(X<25*S-np.abs(Y)); H=np.where(bl,9*S+(1-np.abs(Y)/(2.3*S))*2.4*S,H); gu=(np.abs(X+10*S)<1.7*S)&(np.abs(Y)<7.5*S); H=np.where(gu,11*S,H); H=np.where((X<-10*S)&(X>-19*S)&(np.abs(Y)<1.7*S),10*S+dome(Y,1.7*S,1.7*S),H); po=np.hypot(X+20*S,Y); H=np.maximum(H,np.where(po<3*S,9*S+dome(po,3*S,3*S),0)); I['gear']=H
    H=np.zeros_like(x)
    for i,(a,ox,oy) in enumerate(((-.36,-7.5,1.5),(.02,0,-1),(.4,7.5,1.5))): X,Y=rot(a,ox,oy); s=sd_rr(X,Y,0,0,9*S,13.5*S,2*S); z=i*3.2*S; H=np.where(s<0,z+2*S+bevel(s,1.6*S,1.8*S)-1.4*S*(s<-2.4*S),H)
    X,Y=rot(.4,7.5,1.5); r=np.hypot(X,Y); t=np.arctan2(Y,X); H=np.where(r<5.6*S*(.55+.45*np.abs(np.cos(t*2))),9.6*S+bevel(r-5.6*S*(.55+.45*np.abs(np.cos(t*2))),3*S,2.6*S),H); I['skills']=H
    H=st([(0,21),(-1,10),(.5,2),(0,-4)],[4.4,3,2.6,2]); 
    for s in (-1,1): H=np.maximum(H,np.maximum(st([(0,8),(s*6,1),(s*13,-1)],[2.6,2,1.4]),np.maximum(st([(0,1),(s*5,-6),(s*9,-13)],[2.3,1.8,1.3]),st([(0,20),(s*6,19),(s*12,21.5)],[2.6,2,.5]))))
    H=np.maximum(H,st([(0,-3),(0,-15)],[2,1.3])); 
    for a,b,r in ((-15,-2,4.4),(15,-2,4.4),(-10,-14.5,4.4),(10,-14.5,4.4),(0,-18.5,4.8),(0,-6.5,3.4)): q=np.hypot(x-c0-a*S,y-c0-b*S); H=np.maximum(H,np.where(q<r*S,2.4*S+dome(q,r*S,r*S),0))
    I['tree']=H
    hm=poly([(-15,20),(-16,-2),(-12,-14),(0,-20),(12,-14),(16,-2),(15,20),(5,20),(4.2,4),(-4.2,4),(-5,20)]); H=np.where(hm<0,2*S+bevel(hm,7*S,6*S),0); br=(np.abs(y-c0-0*S)<2.6*S)&(hm<0); H=np.where(br,H+1.8*S,H); 
    for s in (-1,1): e=np.hypot((x-c0-s*7.6*S)*.7,(y-c0-6*S)*1.7); H=np.where(e<3.6*S,1*S,H); H=np.maximum(H,np.maximum(st([(s*12,-9),(s*18,-15),(s*20,-23)],[2.6,2,.3],1.1),np.maximum(st([(s*13.5,-5),(s*20,-7),(s*23.4,-12)],[2.4,1.7,.3],1.1),st([(s*14.5,0),(s*19.5,1),(s*22.6,-2)],[2,1.4,.3],1.1))))
    H=np.maximum(H,st([(0,3),(0,-10),(0,-22)],[1.8,2.6,1.6],1.5)+np.where(hm<0,4*S,0)*(np.abs(x-c0)<2.4*S)); I['hero']=H
    for k,H in I.items():
        a=ss(.3,1.4,H); 
        for sf,b,p,g in (('',BRONZE*.85,.86,0),('_on',GOLD*1.05,.12,1)):
            c=metal(H,b,p,len(k)+3,rough=.3,noise_s=60); 
            if g: hal=gf(a,4*S)*ss(24*S,15*S,d); C,A=over(np.array([1.,.42,.2])*1.+0*c,hal*.55,c,a); save('tab_'+k+sf,C,A,(144,144))
            else: bd(H,a,c,'tab_'+k,(144,144),5)
def rings():
    S=5; N=60*S; x,y,d,th=rad(N); H=dome(d-25.4*S,2.4*S,3*S)+dome(d-22*S,.9*S,1.4*S); pt=np.zeros_like(H)
    for k in range(4):
        a0=k*np.pi/2+np.pi/4
        for s in (-1,1): pt=np.maximum(pt,stroke(x,y,[(N/2+np.cos(a0+s*w)*q*S,N/2+np.sin(a0+s*w)*q*S) for q,w in ((25,.0),(27.6,.16),(26.6,.34),(23.8,.4))],[2.6*S,2*S,1.4*S,.5*S],1.1))
    H=np.maximum(H,np.where(pt>.3*S,2*S+pt,0)); a=np.maximum(ss(20.9*S,21.3*S,d)*(1-ss(27.8*S,28.1*S,d)),ss(.2*S,.6*S,pt)); c=metal(H,GOLD,.4,41,noise_s=60); s=gf(a,1.6*S)*.8; C,A=over(np.zeros_like(c),s,c,a); save('ring',C,A,(180,180))
    N=60*S; x,y,d,th=rad(N); H=dome(d-24.5*S,3*S,3.6*S)+dome(d-20.4*S,1*S,1.5*S); H=np.where(d<19.6*S,-2*S*(1-(d/(19.6*S))**2),H); pt=np.zeros_like(H)
    for k in range(6): a0=k*np.pi/3+np.pi/6; pt=np.maximum(pt,stroke(x,y,[(N/2+np.cos(a0)*q*S,N/2+np.sin(a0)*q*S) for q in (27.4,23,17.6)],[2.2*S,2.4*S,.8*S],1.2))
    H=np.where(pt>.3*S,3*S+pt,H); a=np.maximum(1-ss(27.4*S,27.8*S,d),ss(.2*S,.6*S,pt)); c=metal(H,BRONZE*1.05,.6,43,noise_s=60); fc=(diff(normals(H))*.5+.1)*hexc('#0f3a40')**2.2*(1.4-1.1*np.clip(d/(19.6*S),0,1))[...,None]; c=np.where(((d<19.6*S)&(pt<.3*S))[...,None],fc,c); bd(H,a,c,'socket',(168,168),4)
if __name__=='__main__':
    for w in (sys.argv[1:] or ['textures','orbs','liquid','cards','cardback','mana','tiles','nodes','bars','icons','rings']):
        {'textures':textures,'orbs':lambda:(orb('orb_life','life'),orb('orb_mana','mana')),'liquid':liquid,'cards':lambda:[card(t) for t in TYC],'cardback':cardback,'mana':mana,'tiles':tiles,'nodes':nodes,'bars':bars,'icons':icons,'rings':rings}[w]()
        print(w,flush=True)
