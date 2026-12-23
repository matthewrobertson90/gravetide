from relief import *
import sys
def scrollwork(x,y,W,H0,S,corner=(0,0),seed=0,big=1.):
    """kelp scroll pair growing from a corner along both edges, authored for the top left and mirrored"""
    cx,cy=corner; fx=x if cx==0 else W-x; fy=y if cy==0 else H0-y; b=big*S
    def st(p,r,h): return stroke(fx,fy,[(a*b,c*b) for a,c in p],[q*b for q in r],h)
    H=np.zeros_like(x)
    return fx,fy,b
def corner_orn(shape,S,seed,rose=False):
    """returns height for a top-left corner ornament on an s x s patch; S = source px per css px"""
    s=shape; x,y=grid(s,s); r=np.random.RandomState(seed); b=S; H=np.zeros_like(x)
    def st(p,rad,h=1.): 
        nonlocal H; H=np.maximum(H,stroke(x,y,[(a*b,c*b) for a,c in p],[q*b for q in rad],h))
    for m in (0,1):
        f=(lambda p:[(c,a) for a,c in p]) if m else (lambda p:p); j=lambda v:v+r.rand()*.8-.4
        st(f([(5,5),(12,3.6),(19,5),(23.5,9),(21.5,13),(17.6,12.2),(18.4,9.4)]),[2.6,2.4,2.,1.7,1.4,1.1,.9])
        st(f([(8,7),(13,8.4),(j(15),12),(12,15)]),[1.8,1.5,1.1,.5]); st(f([(17,4),(22,3),(26.5,j(5.4))]),[1.5,1.2,.5]); st(f([(12,4),(16,8),(16.5,11)]),[1.2,1.,.4])
    st([(5,5),(9,9),(13,13),(16.5,16.5)],[2.6,2.2,1.4,.4]); 
    d=np.hypot(x-6.6*b,y-6.6*b); H=np.maximum(H,np.where(d<6.2*b,3.2*b+dome(d-5*b,1.3*b,1.6*b),0)); cab=d<3.9*b
    if rose: th=np.arctan2(y-6.6*b,x-6.6*b); q=d/(3.9*b); pet=np.abs(np.cos(th*4))*(1-q)*2.6*b+.9*b*(q<.22); H=np.where(cab,3.*b+pet,H)
    return H,cab,d
def rope(u,v,r,p,h):
    """twisted cord along u, across v"""
    q=np.clip(v/r,-1,1); tw=np.abs(np.sin((u/p+q*.33)*np.pi)); return np.where(np.abs(v)<r,h*np.sqrt(1-q*q)*(.62+.38*np.sqrt(tw)),0)
def frame(name,N=252,sl=84,S=3,base=GOLD,patina=.5,seed=4,orn=True,barn=True,gem='#ff6b57',prof='panel',out=None,noise=60,gem_all=False):
    x,y=grid(N,N); d=sd_rr(x,y,N/2,N/2,N/2-1.5,N/2-1.5,7*S); e=-d; H=np.zeros((N,N),np.float32); per=(N-2*sl)/6
    ang=np.arctan2(y-N/2,x-N/2); u=np.where(np.abs(x-N/2)>np.abs(y-N/2),y,x)-sl
    if prof=='panel':
        H=np.maximum(H,2.2*S*ss(0,1.2*S,e)*(e<8.6*S)); H=np.maximum(H,2.0*S+dome(e-2.4*S,1.7*S,1.8*S)*1); H[e<=0]=0
        gro=(e>4.2*S)&(e<7.2*S); H=np.where(gro,1.1*S+rope(u,e-5.7*S,1.45*S,per,1.9*S),H); H=np.where((e>7.2*S)&(e<8.8*S),1.6*S+dome(e-8*S,.8*S,1.*S),H); a=ss(0,1.2,e)*(1-ss(8.6*S,8.9*S,e))
    elif prof=='thin':
        H=1.2*S+dome(e-1.5*S,1.4*S,1.5*S); H=np.where((e>2.9*S)&(e<4.*S),.4*S,H); H=np.where((e>=4.*S),.9*S+dome(e-4.6*S,.6*S,.8*S),H); a=ss(0,1.2,e)*(1-ss(5.*S,5.3*S,e)); H*=a
    gems=np.zeros((N,N),bool); gd=np.full((N,N),1e6,np.float32)
    if orn:
        for cx in (0,1):
            for cy in (0,1):
                o,cab,dd_o=corner_orn(sl,S,seed+cx*3+cy*5,not (gem and (cy==0 or gem_all))); 
                if cx: o=o[:,::-1]; cab=cab[:,::-1]; dd_o=dd_o[:,::-1]
                if cy: o=o[::-1]; cab=cab[::-1]; dd_o=dd_o[::-1]
                s=np.s_[(N-sl if cy else 0):(N if cy else sl),(N-sl if cx else 0):(N if cx else sl)]; k=1.9*S*ss(.15*S,.9*S,o); H[s]=np.maximum(H[s],o+k); a[s]=np.maximum(a[s],ss(.12*S,.4*S,o)); gems[s]|=cab&bool(gem and (cy==0 or gem_all)); gd[s]=np.where(cab,dd_o,gd[s])
    bm=np.zeros((N,N),bool)
    if barn:
        r=np.random.RandomState(seed+9); 
        for cx,cy,n in ((0,1,9),(1,0,6),(1,1,3)):
            for i in range(n):
                t=r.rand()*20*S; ed=r.rand()*7*S+2*S; px,py=(t+4*S,ed) if r.rand()<.5 else (ed,t+4*S); px=N-px if cx else px; py=N-py if cy else py; bm|=barnacle(H,x,y,px,py,(1.2+r.rand()*1.7)*S,1.,i); a=np.where(np.hypot(x-px,y-py)<1.2*S,np.maximum(a,.98*(H>.5)),a)
    c=metal(H,base,patina,seed,rough=.3,noise_s=noise); 
    if bm.any(): c=np.where(bm[...,None],matte(H,np.array([.62,.64,.55]),seed=5,gloss=.25),c)
    if gems.any() and gem:
        gc=cabochon(gd,3.9*S,gem); c=np.where(gems[...,None],gc,c)
    # soft contact shadow outside and inside the metal
    sh=gf(a,2.2*S)*.55; sh=np.roll(sh,(int(.8*S),int(.6*S)),(0,1)); C,A=over(np.zeros_like(c)+np.array([.004,.012,.014]),sh,c,a); save(name,C,A,q=88); return C,A
def btn(name,W,Hh,S,face,seed,bez=GOLD,patina=.35,lum=1.,glow=None):
    """pressed enamel or slate plaque in a bevelled bezel, 9-slice"""
    x,y=grid(W,Hh); d=sd_rr(x,y,W/2,Hh/2,W/2-1.5,Hh/2-1.5,6*S); e=-d; H=1.*S+dome(e-1.7*S,1.6*S,1.9*S); H=np.where(e>3.2*S,.5*S+1.6*S*ss(3.2*S,8*S,e),H); a=ss(0,1.2,e); H*=a
    c=metal(H,bez,patina,seed,rough=.3,noise_s=40); face_m=ss(3.3*S,3.8*S,e); n=fbm(W,Hh,46,5,seed+2); f=fbm(W,Hh,7,3,seed+4); Hf=H+(f-.5)*.35+(n-.5)*1.0; nn=normals(gf(Hf,.8)); t=y/Hh
    col=hexc(face)**2.2; fc=(diff(nn)*.9+.2)*col*(1.25-.75*t[...,None])*(.92+.16*n[...,None])*lum; fc+=np.array([1,.9,.75])*(np.clip((nn*HALF).sum(-1),0,1)**40*.05+ss(3.5*S,5*S,e)*(1-ss(5*S,8*S,e))*(1-ss(.1,.35,t))*.10)[...,None]; ins=np.clip(1-gf((e<3.5*S).astype(np.float32),1.6*S)*lerp(1.1,.35,ss(.2,.8,t)),.2,1); fc*=ins[...,None]
    if glow: fc+=hexc(glow)**2.2*(np.exp(-((y-Hh*1.02)/(Hh*.32))**2)*.55*face_m)[...,None]
    c=lerp(c,fc,face_m[...,None]); save(name,c,a,q=88)
if __name__=='__main__':
    w=sys.argv[1:] or ['panel','thin','btn']
    if 'panel' in w: frame('panel',gem=None); frame('sheet',seed=11,base=GOLD,patina=.4,gem='#ff6b57')
    if 'thin' in w: frame('thin',N=96,sl=30,S=3,orn=False,barn=False,prof='thin',seed=3,patina=.62,noise=30); frame('thin_gold',N=96,sl=30,S=3,orn=False,barn=False,prof='thin',seed=6,patina=.25,noise=30)
    if 'btn' in w:
        btn('btn',240,144,3,'#1d5a5e',5,BRONZE*1.05,.62); btn('btn_go',240,144,3,'#e2533d',9,GOLD,.25,1.25,'#ffb06a'); btn('btn_on',240,144,3,'#7c4a22',12,GOLD,.25,1.2,'#ffb06a')
