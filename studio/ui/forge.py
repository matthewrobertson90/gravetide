"""Kit materials: quiet surfaces, recesses and the few physical controls. Same light as every other asset (key upper left)."""
from relief import *
import sys
def lin(h): return hexc(h)**2.2
def planks(w,h,rows,seed=3):
    """tileable tarred boards running across: returns height, albedo"""
    r=np.random.RandomState(seed); x,y=grid(w,h); H=np.zeros((h,w),np.float32); A=np.zeros((h,w,3),np.float32); ed=np.linspace(0,h,rows+1)
    big=fbm(w,h,170,5,seed+1); fine=fbm(w,h,9,3,seed+2)
    for i in range(rows):
        m=(y>=ed[i])&(y<ed[i+1]); t=(y-ed[i])/(ed[i+1]-ed[i]); jo=r.rand()*w; ph=r.rand()*99
        # grain: long stretched noise, warped
        g=fbm(w,h,10,4,seed*11+i,gain=.6); sx=np.mod(x*.06+ph,w); wy=np.mod(y*2.2+big*46+np.sin(x/w*2*np.pi*2+ph)*3,h); g=map_coordinates(g,[wy,sx],order=1,mode='grid-wrap'); rings=.5+.5*np.sin((y*.55+big*30+np.sin(x/w*2*np.pi+ph)*5)*1.0+g*3)
        e=np.minimum(t,1-t)*(ed[i+1]-ed[i]); bj=np.minimum(np.abs(x-jo),w-np.abs(x-jo)); prof=ss(0,5,e)*ss(0,3,bj)*4.5; Hh=prof+g*2.0+rings*.9+big*1.6; H[m]=Hh[m]
        tone_=lerp(lin('#2b211b'),lin('#4a3a2c'),(g*.6+rings*.25+big*.25)[...,None])*(.78+.4*r.rand()); salt=ss(.62,.9,fine*.5+big*.6)[...,None]*.18; c=lerp(tone_,lin('#8d8a78'),salt)*(.35+.65*ss(0,4,np.minimum(e,bj))[...,None]); A[m]=c[m]
        for sd in (-1,1):
            nx=(jo+sd*13)%w; ny=(ed[i]+ed[i+1])/2+r.rand()*14-7; dd=np.hypot(np.minimum(np.abs(x-nx),w-np.abs(x-nx)),y-ny); q=dd<4.6; H=np.where(q,H+np.sqrt(np.clip(1-(dd/4.6)**2,0,1))*2.6,H); A[q]=lin('#3a3b3a')
    return H,A
def wraps(f,w,h,p=64):
    """run a non tileable shader on a wrapped copy, then crop"""
    return f[p:-p,p:-p]
def surface(name,H,A,gloss=.25,k=1.,amb=1.,q=84,lift=1.):
    p=48; Hp=np.pad(H,p,mode='wrap'); Ap=np.pad(A,((p,p),(p,p),(0,0)),mode='wrap'); n=normals(Hp,k); d=diff(n); sp=np.clip((n*HALF).sum(-1),0,1)**46; cv=cavity(Hp,7); s=np.percentile(np.abs(cv),97)+1e-3
    c=(d*Ap*1.35*lift+sp[...,None]*np.array([.62,.8,.86])*gloss*.10)*(1-.55*np.clip(-cv/s,0,1)[...,None])*lerp(.55,1,shadow(Hp)[...,None]); save(name,c[p:-p,p:-p],q=q,sharp=.2)
def wood(): H,A=planks(640,640,5); surface('m_wood',H,A*np.array([1.18,1.0,.86]),gloss=1.1,k=.6,lift=1.75)
def cloth():
    w=512; x,y=grid(w,w); wv=np.sin(x*2*np.pi/4)*np.sin(y*2*np.pi/4)*.35; cr=fbm(w,w,150,5,4); cr2=fbm(w,w,60,4,8); rid=1-np.abs(cr2*2-1); H=wv*.6+gf(cr,7)*17+gf(rid**7,2.6)*2.2; n=fbm(w,w,90,5,9)[...,None]; A=lerp(lin('#16201f'),lin('#273431'),n); surface('m_cloth',H,A,gloss=1.1,k=.55,lift=1.35)
def felt():
    w=384; rr=np.random.RandomState(3); f=gf(rr.rand(w,w).astype(np.float32),.8,mode='wrap'); f=(f-f.min())/np.ptp(f); g=fbm(w,w,120,5,5); s=fbm(w,w,22,4,6); H=f*2.2+g*4; A=lerp(lin('#17403c'),lin('#2a655d'),(g*.6+s*.4)[...,None])*(.8+.4*f[...,None]); surface('m_felt',H,A,gloss=.0,k=.6)
def slate():
    w=640; g=fbm(w,w,210,6,5,gain=.52); s=fbm(w,w,40,5,8); r=1-np.abs(fbm(w,w,120,5,12)*2-1); H=g*26+s*4-(r**14)*5; A=lerp(lin('#1c2829'),lin('#2c3a3a'),s[...,None]); surface('m_stone',H,A,gloss=.6,k=.5)
def paper():
    w=640; g=fbm(w,w,200,6,5); rr=np.random.RandomState(6); f=gf(rr.rand(w,w).astype(np.float32),1.1,mode='wrap'); f=(f-f.min())/np.ptp(f); st=fbm(w,w,120,5,31); rg=np.exp(-((st-.62)/.02)**2); H=g*7+gf(f,1.2)*1.2; A=lerp(lin('#cbb88f'),lin('#e2d3ae'),g[...,None]); A=lerp(A,lin('#9c8154'),(.45*ss(.6,.75,st)+.25*rg)[...,None]); surface('m_paper',H,A,gloss=0,k=.45,lift=.82)
# ---- recesses: only the lip and the shadow it throws are in the file, the floor is whatever surface sits below
def tray(name='tray',N=264,S=3,lipw=8,r=12):
    x,y=grid(N,N); d=sd_rr(x,y,N/2,N/2,N/2-5*S,N/2-5*S,r*S); e=-d; w=lipw*S; prof=np.where(e<w,5*S*np.sin(np.clip(e/w,0,1)*np.pi)**.55,0); g=fbm(N,N,10,4,3); big=fbm(N,N,90,4,6); ang=np.where(np.abs(x-N/2)>np.abs(y-N/2),1,0)
    gx=map_coordinates(g,[np.mod(y*.08,N),x],order=1,mode='grid-wrap'); gy=map_coordinates(g,[y,np.mod(x*.08,N)],order=1,mode='grid-wrap'); gr=np.where(ang==1,gx,gy); H=prof+gr*1.1*(prof>0)+big*2; n=normals(gf(H,.7),.62)
    A=lerp(lin('#2a2019'),lin('#5a4633'),gr[...,None])*(.8+.4*big[...,None]); ed=np.clip(cavity(H,3)/3,0,1); A=lerp(A,lin('#a58c66'),(ed*.38)[...,None]); sp=np.clip((n*HALF).sum(-1),0,1)**40; c=diff(n)*A*1.35+sp[...,None]*np.array([.7,.85,.9])*.09
    lip=ss(0,1.4,e)*(1-ss(w-1.4,w,e)); inside=ss(w-1,w+1,e)
    # shadow the lip throws on the floor: long from upper left, thin elsewhere
    solid=(e<w).astype(np.float32); sh=gf(np.roll(solid,(int(4.5*S),int(3.5*S)),(0,1)),3.6*S)*.80+gf(solid,1.6*S)*.55; sh=np.clip(sh,0,.9)*inside; hi=gf(((e>w)&(e<w+1.6)).astype(np.float32),.6)*np.clip((x+y-N)/N*1.6,0,1)*.0
    drop=gf((e>0).astype(np.float32),2.2*S); drop=np.roll(drop,(int(2*S),int(1*S)),(0,1))*.75*(1-ss(0,1,e)); al=np.clip(sh+drop,0,1); C,Al=over(np.zeros_like(c)+np.array([.002,.006,.007]),al,c,lip); save(name,C,Al,q=90)
def well(name,N=220,S=2.75,r=9,round_=0):
    """a pocket worn into the surface: soft dished edge, no frame at all"""
    x,y=grid(N,N); R=N/2-4*S; d=sd_c(x,y,N/2,N/2,R) if round_ else sd_rr(x,y,N/2,N/2,R,R,r*S); e=-d; f=fbm(N,N,50,5,5); inside=ss(-1,1.5,e); solid=(e<0).astype(np.float32)
    sh=gf(np.roll(solid,(int(4*S),int(3*S)),(0,1)),3.6*S)*.85+gf(solid,1.2*S)*.42; al=np.clip(.40+f*.10+sh,0,.93)*inside; col=np.zeros((N,N,3))+np.array([.003,.009,.010])
    q=(x+y-N)/(N*1.); hi=np.exp(-((e+1.1*S)/(.75*S))**2); lt=hi*np.clip(q*1.5+.05,0,1)*.62; dk=hi*np.clip(-q*1.5,0,1)*.5
    C,A=over(col,al,np.zeros_like(col)+np.array([.62,.60,.50])*(.7+.5*f[...,None]),lt); C,A=over(C,A,np.zeros_like(col),dk*.7); save(name,C,A,q=90,sharp=0)
def slab(name,W,Hh,S,face,edge,seed=3,r=9,lum=1.,glow=None):
    """one thick enamelled casting: rolled edge, worn paint, no ornament. 9-slice"""
    x,y=grid(W,Hh); d=sd_rr(x,y,W/2,Hh/2,W/2-2,Hh/2-2,r*S); e=-d; n=fbm(W,Hh,60,5,seed); f=fbm(W,Hh,8,3,seed+2); H=8*S*np.sin(np.clip(e/(4.6*S),0,1)*np.pi/2)**.8; H=np.where(e>6.0*S,H-1.5*S*ss(6*S,7.4*S,e),H); H=H*.55+(f-.5)*.5+(n-.5)*2; nn=normals(gf(H,.9),.8); t=y/Hh
    wear=ss(.60,.86,f*.42+n*.38+np.clip(1-np.abs(e-4.2*S)/(2.4*S),0,1)*.32); base=lin(face); A=np.zeros((Hh,W,3))+base; A=A*(1.22-.62*t[...,None])*(.86+.28*n[...,None]); met=env(nn)*np.array(edge)*1.1; body=(diff(nn)*.95+.16)*A*lum; sp=np.clip((nn*HALF).sum(-1),0,1); body+=(sp**50*.16+ss(.965,.995,sp)*.05)[...,None]*np.array([1,.93,.8])*(1.1-t[...,None]); body+=env(nn)*.10
    c=lerp(body,met,(wear*.9)[...,None]); groove=np.exp(-((e-6.6*S)/(.8*S))**2)*.42; c=c*(1-groove[...,None])
    if glow: c+=lin(glow)*(np.exp(-((y-Hh)/(Hh*.42))**2)*.30*ss(6*S,9*S,e))[...,None]
    save(name,c,ss(0,1.6,e),q=90)

# ---- the fight console: two orb collars and the deck between them, one casting. 3-slice: caps 118 css px, middle stretches
def console():
    S=2.6; W,Hh=int(470*S),int(134*S); x,y=grid(W,Hh); u=x/S; v=y/S; cw=118.; cx,cy,R=55.,67.,61.
    um=np.minimum(u,470-u); dc=np.hypot(um-cx,v-cy)-R; top=20+3.5*np.cos(np.clip((um-60)/70,0,1)*np.pi); body=np.maximum(top-v,-(um+60)); k=9.; hh=np.clip(.5+.5*(body-dc)/k,0,1); d=lerp(body,dc,hh)-k*hh*(1-hh); e=-d*1.0
    n=fbm(W,Hh,150,6,3); f=fbm(W,Hh,11,4,8); fine=fbm(W,Hh,4,2,9); H=6.5*np.sin(np.clip(e/4.2,0,1)*np.pi/2)**.8; H=np.where(e>5,H-3.6*ss(5,6.6,e),H)           # rolled lip, then the sunken face
    hole=np.hypot(um-cx,v-cy); rr=44.; H=np.where(hole<R-4,np.maximum(H,3+4.6*np.sqrt(np.clip(1-((hole-(rr+6.2))/6.4)**2,0,1))),H); H=np.where(hole<rr,0,H)                              # collar bead round the glass
    groove=np.exp(-((hole-(rr+13.2))/.9)**2); H=H-groove*1.4
    for i in range(10):                                                                                        # rivets sit on the collar where a hand would have put them
        a=i/10*2*np.pi+.31; rx=cx+np.cos(a)*(rr+6.4); ry=cy+np.sin(a)*(rr+6.4); q=np.hypot(um-rx,v-ry)/1.9; H=H+np.where(q<1,1.5*np.sqrt(np.clip(1-q*q,0,1)),0)
    H=H*S*.55+(f-.5)*1.3+(fine-.5)*.55+(n-.5)*4; rim=((e<5.4)|((hole>rr)&(hole<rr+12.6))); mrim=gf(rim.astype(np.float32),1.2)[...,None]
    br=metal(H,np.array([.66,.47,.29]),.40,5,k=.85,rough=.42,noise_s=90,wear=1.1,grit=.2); nn=normals(gf(H,.8),.8); face=diff(nn)*lerp(lin('#182423'),lin('#2c3b38'),(n*.6+f*.4)[...,None])*1.25; sp=np.clip((nn*HALF).sum(-1),0,1)**38; face+=sp[...,None]*np.array([.55,.8,.85])*.07; face*=(1.12-.5*np.clip((v-20)/114,0,1))[...,None]*(.42+.58*ss(5,15,e))[...,None]
    c=lerp(face,br,mrim); r=np.random.RandomState(4); bm=np.zeros((Hh,W),bool)
    for i in range(26):
        s=r.rand()<.6; a=r.uniform(2.3,3.6) if s else r.uniform(-1.1,-.2); px=(cx+np.cos(a)*(R-3-r.rand()*5))*S; py=(cy-np.sin(a)*(R-3-r.rand()*5))*S; px=px if s else W-px; bm|=barnacle(H,x,y,px,py,(1.2+r.rand()*2)*S,1.,i)
    c=np.where(bm[...,None],matte(H,np.array([.58,.60,.52]),seed=5,gloss=.3),c); al=ss(0,.7,e)*(1-(1-ss(rr-.6,rr+.4,hole))); sh=gf(ss(0,1,e),7)*.75; sh=np.roll(sh,-6,0)*(1-ss(rr-1,rr+1,-hole+2*rr)); sh=np.where(hole<rr,0,sh)
    C,A=over(np.zeros_like(c)+np.array([.001,.005,.006]),sh*.9,c,al); save('console',C,A,q=90)
    # the glass over each orb: only light and its own shadow
    N=300; x,y=grid(N,N); q=np.hypot(x-N/2,y-N/2)/(N/2); up=((x*-.55+y*-.72)/N+.63); g=ss(.78,.99,q)*.75*(q<1); L=np.exp(-(((x-N*.36)/(N*.17))**2+((y-N*.2)/(N*.075))**2))*.62+np.exp(-((q-.9)/.035)**2)*np.clip((x+y)/N-1.25,0,1)*.9; C,A=over(np.zeros((N,N,3)),g*(1-ss(.985,1,q)),np.zeros((N,N,3))+np.array([.9,.97,1.]),L*(q<.98)); save('orbglass',C,A,q=90,sharp=0,tm=False)
def cards():
    S=3.4; W,Hh=int(110*S),int(156.5*S); x,y=grid(W,Hh); d=sd_rr(x,y,W/2,Hh/2,W/2-1.5,Hh/2-1.5,8*S); e=-d; w=4.4*S
    for nm,base,pat in (('phys',(.60,.63,.64),.36),('fire',(.82,.40,.22),.22),('cold',(.55,.78,.92),.28),('light',(1.,.78,.36),.22),('void',(.52,.38,.74),.2),('rite',(.34,.66,.56),.55)):
        seed=len(nm)*7+3; H=2.6*S*np.sin(np.clip(e/w,0,1)*np.pi)**.6*(e<w); H=np.nan_to_num(H); H=H-np.exp(-((e-w*.52)/(.55*S))**2)*.7*S; f=fbm(W,Hh,9,3,seed); H=H+(f-.5)*.9
        c=metal(H,np.array(base),pat,seed,k=.9,rough=.4,noise_s=70,wear=1.2,grit=.22); lip=ss(0,1.4,e)*(1-ss(w-1.2,w+.4,e)); solid=(e<w).astype(np.float32); sh=(gf(np.roll(solid,(int(2.2*S),int(1.6*S)),(0,1)),2*S)*.8+gf(solid,1.*S)*.4)*ss(w-1,w+1,e); C,A=over(np.zeros_like(c)+.002,np.clip(sh,0,.9),c,lip); save('rim_'+nm,C,A,q=88)
def socket():
    N=240; S=3.; x,y=grid(N,N); q=np.hypot(x-N/2,y-N/2)/S; r=30.; H=np.where((q>r)&(q<r+8),4.6*np.sqrt(np.clip(1-((q-r-4)/4.1)**2,0,1)),0); a=np.arctan2(y-N/2,x-N/2)
    for i in range(4): t=i*np.pi/2+np.pi/4; dd=np.hypot(x-N/2-np.cos(t)*(r+1.4)*S,y-N/2-np.sin(t)*(r+1.4)*S)/S; H=np.maximum(H,np.where(dd<4.4,6.2*np.sqrt(np.clip(1-(dd/4.4)**2,0,1)),0))
    solid=(H>.05).astype(np.float32); H=H*S*.62+(fbm(N,N,8,3,3)-.5)*1.; c=metal(H,np.array([.62,.46,.30]),.38,6,k=.9,rough=.4,noise_s=50); ins=(1-ss(r-.5,r+.5,q)); sh=np.clip(gf(np.roll(solid,(int(4*S),int(3*S)),(0,1)),3.4*S)*.9+.50,0,.94)*ins; dr=np.roll(gf(solid,2.2*S),(int(2.4*S),int(1.2*S)),(0,1))*.8*(q>r); C,A=over(np.zeros_like(c)+np.array([.002,.008,.009]),np.clip(sh+dr,0,.95),c,gf(solid,.7)); save('sock',C,A,q=90)
def ink():
    """ink soaked into a card from its top right corner: a mask. Dense at the source, dark coffee-ring at the drying edge, runs and flecks below"""
    W,Hh=330,470; x,y=grid(W,Hh)
    for k,sd in enumerate((3,11,27)):
        w1=fbm(W,Hh,120,5,sd)-.5; w2=fbm(W,Hh,34,5,sd+1)-.5; w3=fbm(W,Hh,9,3,sd+2)-.5; u=(W-x)/W; v=y/Hh; r=np.random.RandomState(sd)
        d=u*1.02+v*.62+w1*.62+w2*.24+w3*.05                                  # distance from the corner, warped by the paper
        for i in range(5):                                                   # runs down the right side
            cx=W*(1-.04-r.rand()*.42); L=.32+r.rand()*.42; ww=(5+r.rand()*9); run=np.exp(-((x-cx+w2*16)/ww)**2)*(1-ss(L-.05,L+.03,v)); d-=run*.42
        edge=.62; a=1-ss(edge-.012,edge+.012,d); ring=np.exp(-((d-edge+.028)/.026)**2)*a; deep=1-ss(.1,.56,d); vein=np.clip(1-np.abs(fbm(W,Hh,52,5,sd+5)*2-1)*7,0,1)*a
        al=a*(.50+.34*deep+.10*(w2+.5))+ring*.42+vein*.12
        for i in range(26): px,py=W*(1-r.rand()**1.4*.95),Hh*(r.rand()**1.3*.72); q=np.hypot(x-px,y-py)/(1+r.rand()**3*7); al=np.maximum(al,(1-ss(.8,1.1,q))*.8)
        rg=np.clip(ring*1.0+vein*.35+np.exp(-((d-edge+.10)/.05)**2)*a*.22,0,1); fl=np.zeros_like(al); r=np.random.RandomState(sd+9)
        for i in range(30): px,py=W*(1-r.rand()**1.3*.95),Hh*(r.rand()**1.3*.74); rr=1+r.rand()**3*6; q=np.hypot(x-px,y-py)/rr; fl=np.maximum(fl,(1-ss(.8,1.15,q))*(1-.45*(1-ss(.0,.7,q))*(rr>3)))
        rg=np.maximum(rg,fl*.95); wash=np.clip(np.maximum(a*(.86+.14*deep),fl),0,1)
        for nm,m in (('ink',wash),('inkr',rg)): im=np.zeros((Hh,W,4),np.uint8)+255; im[...,3]=(m*255).astype(np.uint8); Image.fromarray(im).save(AST+f'{nm}_{k}.webp',quality=60,alpha_quality=70,method=6)
def put(name,c,a,S):
    dr=np.roll(gf(a,3*S/2),(int(3*S),int(1.6*S)),(0,1))*.0; save(name,c,a,size=(256,256),q=88)
def keys():
    N=512; x,y=grid(N,N); u=(x-N/2)/N*2; v=(y-N/2)/N*2; ang=np.arctan2(v,u); rad=np.hypot(u,v)
    for i,(col,hi) in enumerate((('#8a1d14','#d8503a'),('#17504a','#3f9d8a'),('#40295f','#8a63c4'))):
        ed=.80+.045*np.sin(ang*5+i)+.03*np.sin(ang*9+i*2)+.012*np.sin(ang*17); d=rad-ed; n=fbm(N,N,120,5,i+3); f=fbm(N,N,14,4,i+8); H=54*np.sin(np.clip(-d/.24,0,1)*np.pi/2)**.8; H=np.where(rad<.58,H-26*(1-ss(.52,.58,rad)),H); g=np.zeros_like(H)
        if i==0: bell=np.where((v>-.34)&(v<.20),np.abs(u)-(.10+.22*ss(-.34,.2,v)**1.4),1); g=np.maximum(g,1-ss(-.012,.012,bell)); g=np.maximum(g,1-ss(.05,.07,np.hypot(u,v+.38))); g=np.maximum(g,((np.abs(v-.24)<.035)&(np.abs(u)<.36))*1.); g=np.maximum(g,1-ss(.065,.085,np.hypot(u,v-.34)))
        if i==1: g=np.maximum(g,((np.abs(u)<.075+.05*ss(-.1,.4,v))&(v>-.10)&(v<.38))*1.); g=np.maximum(g,((np.abs(v-.40)<.035)&(np.abs(u)<.24))*1.); fl=np.hypot(u/.13,(v+.24)/.20); g=np.maximum(g,1-ss(.9,1.05,fl)); 
        if i==1:
            for k in range(7): t=-np.pi/2+(k-3)*.42; r2=(u*np.cos(t)+(v+.22)*np.sin(t)); w2=np.abs(-u*np.sin(t)+(v+.22)*np.cos(t)); g=np.maximum(g,((r2>.25)&(r2<.36)&(w2<.022))*1.)
        if i==2: g=np.maximum(g,((np.abs(u)<.30)&(np.abs(v)<.36))*1.); g=np.where((np.abs(u)<.03)&(np.abs(v)<.31),0,g); [None for _ in ()]
        if i==2:
            for q in (-.20,-.07,.07,.20): g=np.where((np.abs(v-q)<.018)&(np.abs(np.abs(u)-.16)<.095),0,g)
        g=gf(g.astype(np.float32),2.2); H=H+g*17+(n-.5)*14+(f-.5)*2.2; nn=normals(gf(H,1.6),.95); A=lerp(lin(col),lin(hi),(n*.5+g*.55)[...,None]); sp=np.clip((nn*HALF).sum(-1),0,1); c=diff(nn)*A*1.5+sp[...,None]**42*np.array([1,.94,.84])*.5+env(nn)*.07; c*=lerp(.5,1,shadow(H)[...,None]); put(f'key_g{i}',c,1-ss(-.008,.004,d),2)
    # the rip key: an iron shank, a gold bow with rip glass in it, and teeth of the same glass
    a=np.pi/4; p=u*np.cos(a)+v*np.sin(a); q=-u*np.sin(a)+v*np.cos(a); H=np.zeros((N,N),np.float32); sh=np.abs(q)-.052; m=(p>-.20)&(p<.98); H=np.where(m&(sh<0),30*np.sqrt(np.clip(1-(q/.052)**2,0,1)),H); iron=(H>0)
    b=np.abs(np.hypot(p+.52,q)-.30); bow=b<.082; H=np.where(bow,38*np.sqrt(np.clip(1-(b/.082)**2,0,1)),H); co=np.abs(p+.18)<.05; co=co&(np.abs(q)<.11); H=np.where(co,36*np.sqrt(np.clip(1-(q/.11)**2,0,1)),H); gold=bow|co
    gem=np.hypot(p+.52,q)<.225; T=np.zeros_like(gem)
    for z,l in ((.50,.30),(.68,.20),(.86,.34)): T|=(np.abs(p-z)<.062)&(q>.03)&(q<.03+l)
    r=np.random.RandomState(5); pts=np.c_[r.uniform(-1,1,260),r.uniform(-1,1,260)]; from scipy.spatial import cKDTree; _,ix=cKDTree(pts).query(np.stack([p.ravel(),q.ravel()],1)); ix=ix.reshape(N,N); tone_=r.rand(260)**1.5; gl=lerp(lin('#24508f'),lin('#d8f4ff'),tone_[ix][...,None]); gl=gl*(1+1.2*np.exp(-((np.hypot(p+.52,q))/.16)**2))[...,None]
    H2=H+(fbm(N,N,12,4,4)-.5)*2.6; ci=metal(H2,IRON*.9,.42,4,k=.8,rough=.5,noise_s=60); cg=metal(H2,GOLD,.30,6,k=.8,rough=.35,noise_s=60); c=np.where(gold[...,None],cg,ci); gm=(gem|T)&~gold&~iron; c=np.where(gm[...,None],gl,c); al=gf(((H>0)|gm).astype(np.float32),1.1); put('key_rip',c,ss(.35,.65,al),2)
    # an invitation: thick paper, a red thread, one wax seal
    d=sd_rr(x,y,N/2,N/2,N*.43,N*.29,8); n=fbm(N,N,200,5,2); H=np.where(d<0,8.,0)+n*7; flap=(y-N*.21)-(N*.33)*(1-np.abs(u)/.86); H=H+np.where((flap<0)&(d<0),7,0); H=gf(H,1.6); wx=np.hypot(u,v-.06)-(.20+.015*np.sin(ang*6)); H=np.where(wx<0,H+34*np.sin(np.clip(-wx/.08,0,1)*np.pi/2)-12*(1-ss(.10,.12,np.hypot(u,v-.06))),H); nn=normals(H,.8); A=lerp(lin('#b59c6b'),lin('#ecdcb2'),n[...,None]); A=np.where((np.abs(v-.06-.02*np.sin(u*9))<.016)[...,None],lin('#c9281f'),A); A=np.where((wx<0)[...,None],lin('#a5231a'),A); sp=np.clip((nn*HALF).sum(-1),0,1)**40; c=diff(nn)*A*1.45+sp[...,None]*.35*(wx<0)[...,None]; c*=lerp(.5,1,shadow(H)[...,None]); put('key_inv',c,1-ss(-1.2,.8,d),2)
    # rip glass: three splinters
    c=np.zeros((N,N,3)); al=np.zeros((N,N)); 
    for (cx,cy,h,w,t,sd) in ((-.30,.20,.62,.17,-.42,3),(.34,.24,.56,.16,.45,5),(.02,-.02,.88,.21,.06,1)):
        U=(u-cx)*np.cos(t)+(v-cy)*np.sin(t); V=-(u-cx)*np.sin(t)+(v-cy)*np.cos(t); ww=w*np.clip((V+h)/(h*.75),0,1); e=np.maximum(np.abs(U)-ww,V-.42*1.); e=np.maximum(e,(U*.8+V-.44)); m=e<0; r=np.random.RandomState(sd); fac=np.floor((U/ww.clip(.02)+1)*1.7)+3*np.floor((V+h)*2.2+U*3); tt=(np.sin(fac*12.9+sd)*43758.5)%1; g=lerp(lin('#1f4f86'),lin('#e4fbff'),(tt**1.6)[...,None]); rim_=1-ss(0,.035,-e); g=g+rim_[...,None]*np.array([.7,.95,1.])*.7; g=g*(1.25-.6*ss(-.8,.5,V))[...,None]; mm=1-ss(-.008,.004,e); c=lerp(c,g,mm[...,None]); al=np.maximum(al,mm)
    put('glass',c,al*.96,2)
if __name__=='__main__':
    W=sys.argv[1:] or ['wood','cloth','felt','slate','paper','tray','well','btn']
    for k in W:
        if k=='well': well('well'); well('well_o',round_=1)
        elif k=='btn': slab('btn_prime',300,168,3,'#d9482f',(1.,.72,.42),glow='#ff9a5e'); slab('btn_plate',300,168,3,'#24403f',(.62,.78,.78),seed=9,lum=1.05)
        else: globals()[k]()
        print(k,flush=True)
