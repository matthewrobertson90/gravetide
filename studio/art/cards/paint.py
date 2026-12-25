"""Card painter: linear HDR compositing tools. Canvas is W x W x 3 float32 linear light; coordinates are 0..1, y down."""
import os; os.environ['OPENCV_IO_ENABLE_OPENEXR']='1'
import numpy as np, cv2, math, scipy.fft as sf
from numba import njit, prange, set_num_threads
set_num_threads(2); cv2.setNumThreads(2)
W=384; K=W/768; HERO='/home/claude/studio/cards/hero/'
yy,xx=np.mgrid[0:W,0:W].astype(np.float32); X=(xx+.5)/W; Y=(yy+.5)/W
def lin(h,k=1):
    h=h.lstrip('#'); c=np.array([int(h[i:i+2],16)/255 for i in (0,2,4)],np.float32); return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4).astype(np.float32)*k
def sm(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def blur(a,s):
    """wide blurs run at reduced size"""
    s=s*K
    if s<=0: return a
    if s>10:
        k=2 if s<20 else 4 if s<60 else 8; h=a.shape[0]; b=cv2.resize(a,(h//k,h//k),interpolation=cv2.INTER_AREA); b=cv2.GaussianBlur(b,(0,0),s/k,borderType=cv2.BORDER_REPLICATE); return cv2.resize(b,(h,h),interpolation=cv2.INTER_CUBIC)
    return cv2.GaussianBlur(a,(0,0),s,borderType=cv2.BORDER_REPLICATE)
# ---------- noise ----------
@njit(cache=True,inline='always')
def _h(i,j,k,s):
    n=(i*374761393+j*668265263+k*2147483647+s*1274126177)&0xffffffff; n=((n^(n>>13))*1274126177)&0xffffffff; return n^(n>>16)
@njit(cache=True,inline='always')
def _g(h,x,y,z):
    a=(h&1023)*(6.283185/1024); c=((h>>10)&1023)/511.5-1; r=math.sqrt(max(0.,1-c*c)); return (math.cos(a)*x+math.sin(a)*y)*r+c*z
@njit(cache=True)
def _p(x,y,z,s):
    i=math.floor(x); j=math.floor(y); k=math.floor(z); x-=i; y-=j; z-=k; i=int(i); j=int(j); k=int(k)
    u=x*x*x*(x*(x*6-15)+10); v=y*y*y*(y*(y*6-15)+10); w=z*z*z*(z*(z*6-15)+10); r=0.
    for a in range(2):
        for b in range(2):
            for c in range(2): r+=_g(_h(i+a,j+b,k+c,s),x-a,y-b,z-c)*(u if a else 1-u)*(v if b else 1-v)*(w if c else 1-w)
    return r*1.5
@njit(cache=True,parallel=True)
def _fbm(x,y,z,octv,seed,ridge,gain):
    o=np.empty(x.size,np.float32); xr=x.ravel(); yr=y.ravel()
    for i in prange(xr.size):
        a=1.;f=1.;s=0.;t=0.
        for q in range(octv):
            n=_p(xr[i]*f+q*17.3,yr[i]*f-q*9.1,z+q*3.7,seed+q)
            if ridge: n=1-abs(n)*2; n=n*abs(n)
            s+=n*a; t+=a; a*=gain; f*=2.03
        o[i]=s/t
    return o
def fbm(x,y,z=0.,o=6,seed=0,ridge=False,gain=.5):
    return _fbm(np.ascontiguousarray(x.astype(np.float32)),np.ascontiguousarray(y.astype(np.float32)),float(z),o,seed,ridge,gain).reshape(x.shape)
def warp(x,y,s=3,amt=.6,o=6,seed=0,ridge=False,it=2):
    """domain-warped noise: billows, marbling, storm cloud"""
    a,b=x*s,y*s; qx=qy=0
    for i in range(it): qx,qy=fbm(a+qx*amt*2,b+qy*amt*2,1.3+i,4,seed+11*i),fbm(a+qx*amt*2+5.2,b+qy*amt*2+1.3,7.7+i,4,seed+11*i+5)
    return fbm(a+qx*amt*4,b+qy*amt*4,.5,o,seed+77,ridge),qx,qy
def rot(x,y,a,cx=.5,cy=.5): a=math.radians(a); c,s=math.cos(a),math.sin(a); u,v=x-cx,y-cy; return u*c+v*s,-u*s+v*c
def polar(cx=.5,cy=.5,sy=1): u,v=X-cx,(Y-cy)/sy; return np.hypot(u,v),np.arctan2(v,u)
# ---------- colour ramps (linear HDR) ----------
def ramp(t,stops):
    p=[s[0] for s in stops]; c=np.array([s[1] for s in stops]); t=np.clip(t,p[0],p[-1]); return np.stack([np.interp(t,p,c[:,i]) for i in range(3)],-1).astype(np.float32)
R=dict(
 fire=[(0,(0,0,0)),(.12,(.06,.004,.002)),(.3,(.5,.045,.008)),(.5,(1.9,.32,.03)),(.7,(4,1.35,.16)),(.88,(6.5,3.6,.8)),(1,(9,7,3.2))],
 cold=[(0,(0,0,0)),(.15,(.002,.02,.05)),(.35,(.01,.16,.34)),(.55,(.06,.6,1.05)),(.75,(.5,1.9,2.6)),(1,(4,6.5,7.5))],
 light=[(0,(0,0,0)),(.15,(.05,.02,.002)),(.35,(.38,.17,.015)),(.55,(1.5,.85,.1)),(.75,(3.6,2.6,.6)),(1,(8,7.2,4.4))],
 void=[(0,(0,0,0)),(.15,(.018,.003,.05)),(.35,(.13,.025,.36)),(.55,(.5,.13,1.3)),(.75,(1.5,.65,3)),(1,(5,3.6,7.5))],
 mint=[(0,(0,0,0)),(.15,(.002,.03,.025)),(.35,(.01,.2,.14)),(.55,(.08,.75,.5)),(.75,(.6,2.1,1.4)),(1,(4,7,5.4))],
 red=[(0,(0,0,0)),(.15,(.05,.002,.003)),(.35,(.34,.01,.015)),(.55,(1.2,.06,.05)),(.75,(3,.5,.3)),(1,(8,4,2.6))],
 bone=[(0,(0,0,0)),(.15,(.03,.024,.016)),(.35,(.2,.16,.1)),(.55,(.65,.52,.34)),(.75,(1.7,1.45,1)),(1,(5,4.6,3.7))])
def tint(m,name,k=1): return ramp(m,R[name])*k
# ---------- fluid: real 2D smoke and fire solver (FFT-exact projection, MacCormack advection, vorticity confinement) ----------
@njit(cache=True,parallel=True)
def _adv(f,u,v,dt):
    n=f.shape[0]; o=np.empty_like(f)
    for j in prange(n):
        for i in range(n):
            x=i-dt*u[j,i]; y=j-dt*v[j,i]; x=min(max(x,0.),n-1.001); y=min(max(y,0.),n-1.001); a=int(x); b=int(y); s=x-a; t=y-b
            o[j,i]=(f[b,a]*(1-s)+f[b,a+1]*s)*(1-t)+(f[b+1,a]*(1-s)+f[b+1,a+1]*s)*t
    return o
def adv(f,u,v,dt,sharp=True):
    a=_adv(f,u,v,dt)
    if not sharp: return a
    b=_adv(a,u,v,-dt); c=a+(f-b)*.5; lo=cv2.erode(a,np.ones((3,3),np.uint8)); hi=cv2.dilate(a,np.ones((3,3),np.uint8)); return np.clip(c,lo,hi)*.62+a*.38
N=384; _k=2*np.cos(np.pi*np.arange(N)/N)-2; _L=(_k[:,None]+_k[None,:]).astype(np.float32); _L[0,0]=1
def project(u,v):
    d=np.zeros_like(u); d[:,1:-1]=(u[:,2:]-u[:,:-2])*.5; d[1:-1,:]+=(v[2:,:]-v[:-2,:])*.5
    p=sf.dctn(d,type=2,workers=2); p/=_L; p[0,0]=0; p=sf.idctn(p,type=2,workers=2); u[:,1:-1]-=(p[:,2:]-p[:,:-2])*.5; v[1:-1,:]-=(p[2:,:]-p[:-2,:])*.5; return u,v
def sim(src,steps=110,buoy=(0,-1),lift=1.2,cool=.012,smoke=.0,vort=.35,wind=None,jit=.6,seed=0,dt=1.,init=None,kill=None,pulse=1,turb=.0,fade=.996):
    """src: heat emitter mask (W canvas). wind: optional (u,v) steady field added in grid px/step. init: (u,v) start velocity. Returns temperature and smoke at canvas size"""
    s=cv2.resize(src.astype(np.float32),(N,N),interpolation=cv2.INTER_AREA); T=np.zeros((N,N),np.float32); D=T.copy(); u=T.copy(); v=T.copy(); gx,gy=np.meshgrid(np.arange(N)/N,np.arange(N)/N)
    if init is not None: u+=cv2.resize(init[0].astype(np.float32),(N,N)); v+=cv2.resize(init[1].astype(np.float32),(N,N))
    if wind is not None: wu,wv=[cv2.resize(np.broadcast_to(np.float32(a),(W,W)).copy(),(N,N)) for a in wind]
    for k in range(steps):
        if k<steps*pulse:
            n=.55+jit*1.6*fbm(gx*9,gy*9,k*.13+seed*5,3,seed); T=np.maximum(T,s*np.clip(n,0,1.3))
            D+=s*smoke*np.clip(n,0,1)
        u+=buoy[0]*lift*T*.35; v+=buoy[1]*lift*T*.35
        w=np.zeros_like(u); w[1:-1,1:-1]=(v[1:-1,2:]-v[1:-1,:-2]-u[2:,1:-1]+u[:-2,1:-1])*.5
        a=np.abs(w); gx_=cv2.Sobel(a,cv2.CV_32F,1,0,scale=.125); gy_=cv2.Sobel(a,cv2.CV_32F,0,1,scale=.125); m=np.sqrt(gx_**2+gy_**2)+1e-4; u+=vort*gy_/m*w; v-=vort*gx_/m*w
        if turb: 
            if k%4==0: q=fbm(gx*5,gy*5,k*.05+seed,4,seed+50)*N; tu,tv=np.gradient(q)[0],-np.gradient(q)[1]
            u+=tu*turb; v+=tv*turb
        if wind is not None: u+=(wu-u)*.06; v+=(wv-v)*.06
        u,v=project(u,v); u*=fade; v*=fade
        u0,v0=u,v; u=adv(u0,u0,v0,dt); v=adv(v0,u0,v0,dt); T=adv(T,u0,v0,dt); D=adv(D,u0,v0,dt,False)
        T=np.maximum(0,T-cool*(.35+T*1.1)); D*=.997
    f=lambda a:np.maximum(0,cv2.resize(a,(W,W),interpolation=cv2.INTER_CUBIC)); return f(T),f(D)
# ---------- particles ----------
@njit(cache=True)
def _silk(img,px,py,u,v,steps,step,dec,wgt):
    n=img.shape[0]
    for i in range(px.size):
        x=px[i]; y=py[i]; w=wgt[i]
        for k in range(steps):
            if x<1 or y<1 or x>=n-2 or y>=n-2: break
            a=int(x); b=int(y); s=x-a; t=y-b; img[b,a]+=w*(1-s)*(1-t); img[b,a+1]+=w*s*(1-t); img[b+1,a]+=w*(1-s)*t; img[b+1,a+1]+=w*s*t
            uu=u[b,a]; vv=v[b,a]; l=math.sqrt(uu*uu+vv*vv)+1e-6; x+=uu/l*step*min(1.,l); y+=vv/l*step*min(1.,l); w*=dec
def curl(scale=3,seed=0,z=0.,o=4,sy=1):
    q=fbm(X*scale,Y*scale*sy,z,o,seed); gy,gx=np.gradient(q*W/scale); return gy*2.2,-gx*2.2
def silk(mask,u,v,n=60000,steps=160,step=.9,dec=.985,seed=0):
    """threads of light: particles born in mask (probability) and carried along a velocity field"""
    r=np.random.default_rng(seed); p=mask.ravel().astype(np.float64); p=np.maximum(p,0); p/=p.sum(); idx=r.choice(p.size,n,p=p); px=(idx%W+r.random(n)).astype(np.float64); py=(idx//W+r.random(n)).astype(np.float64); im=np.zeros((W,W),np.float32); wg=(r.random(n)**2*2).astype(np.float64)
    _silk(im,px,py,np.ascontiguousarray(u.astype(np.float32)),np.ascontiguousarray(v.astype(np.float32)),steps,step*K,dec,wg); return im/(np.percentile(im[im>0],98.5)+1e-9)
@njit(cache=True)
def _seg(im,x0,y0,x1,y1,r0,r1,i0,i1,soft):
    n=im.shape[0]; R=max(r0,r1)*soft+1.5; dx=x1-x0; dy=y1-y0; L=dx*dx+dy*dy+1e-9
    for j in range(max(0,int(min(y0,y1)-R)),min(n,int(max(y0,y1)+R)+2)):
        for i in range(max(0,int(min(x0,x1)-R)),min(n,int(max(x0,x1)+R)+2)):
            t=((i-x0)*dx+(j-y0)*dy)/L; t=min(max(t,0.),1.); ex=i-x0-t*dx; ey=j-y0-t*dy; d=math.sqrt(ex*ex+ey*ey); r=r0+(r1-r0)*t; a=d/max(r,.35); q=math.exp(-a*a*1.2)*(i0+(i1-i0)*t)*min(1.,r/.5+.15)
            if q>im[j,i]: im[j,i]=q
def line(im,p,q,r0,r1,i0=1,i1=1): _seg(im,p[0]*W,p[1]*W,q[0]*W,q[1]*W,r0*K,r1*K,i0,i1,2.4)
def _mid(p,q,rough,r,depth):
    pts=[np.array(p,float),np.array(q,float)]
    for k in range(depth):
        o=[pts[0]]
        for a,b in zip(pts[:-1],pts[1:]): d=b-a; m=(a+b)/2+np.array([-d[1],d[0]])*r.normal()*rough+d*r.uniform(-.12,.12); o+=[m,b]
        pts=o
    return pts
def bolt(p,q,width=5,seed=0,rough=.17,branch=.35,depth=7,im=None,k=1.,lvl=0,spread=.75):
    """branching lightning channel: returns an intensity mask, white core plus finer forks"""
    r=np.random.default_rng(seed); im=np.zeros((W,W),np.float32) if im is None else im; pts=_mid(p,q,rough,r,depth); n=len(pts)-1; L=np.linalg.norm(np.array(q,float)-np.array(p,float))
    for i in range(n):
        t=i/n; w0=width*(1-.55*t)*(1 if lvl==0 else (1-t)**.7+.05); fl=.75+.5*r.random(); line(im,pts[i],pts[i+1],w0*fl,w0*fl,k*(1-.5*t*(lvl>0)),k*(1-.5*t*(lvl>0)))
    if lvl<3:
        nb=r.poisson(branch*(11 if lvl==0 else 5))
        for b in range(nb):
            i=int(r.integers(int(n*.08),int(n*.9))); d=pts[min(n,i+6)]-pts[i]; d=d/(np.linalg.norm(d)+1e-9); a=r.choice([-1,1])*r.uniform(.35,1)*spread; c,s=math.cos(a),math.sin(a); e=np.array([d[0]*c-d[1]*s,d[0]*s+d[1]*c]); l=L*r.uniform(.12,.42)*(1-i/n*.5); bolt(pts[i],pts[i]+e*l,width*.42,int(r.integers(1e9)),rough*1.1,branch*.8,max(4,depth-1-lvl),im,k*.75,lvl+1,spread)
    return im
def glowbolt(im,name,core=5,halo=1.):
    m=im; g=blur(m,5)*1.6+blur(m,16)*1.3+blur(m,48)*1.2; return tint(np.clip(m**1.6,0,1),name)*core*.35+tint(np.clip(g*.5*halo,0,.62),name)*.8
def sparks(n,fn,seed=0,size=(.8,2.6),length=(4,26),pw=2.2):
    """fn(rng,n)->x,y,dx,dy (unit canvas; direction). Motion-streaked points with a hot head; returns intensity"""
    r=np.random.default_rng(seed); x,y,dx,dy=fn(r,n); im=np.zeros((W,W),np.float32); l=np.hypot(dx,dy)+1e-9; f=r.random(n)**pw; L=(length[0]+(length[1]-length[0])*f)/768; s=size[0]+(size[1]-size[0])*f
    for i in range(n): line(im,(x[i]-dx[i]/l[i]*L[i],y[i]-dy[i]/l[i]*L[i]),(x[i],y[i]),s[i]*.25,s[i],.12,.5+.7*r.random())
    return im
def radial(cx,cy,r0,r1,swirl=0,up=0,spread=6.283,a0=0):
    def f(r,n): a=a0+r.uniform(-.5,.5,n)*spread; d=r0+(r1-r0)*r.random(n)**1.3; dx,dy=np.cos(a+swirl),np.sin(a+swirl)+up; return cx+np.cos(a)*d,cy+np.sin(a)*d,dx,dy
    return f
def drift(dx=.2,dy=-1,box=(0,0,1,1)):
    def f(r,n): return box[0]+(box[2]-box[0])*r.random(n),box[1]+(box[3]-box[1])*r.random(n),dx+r.normal(0,.35,n),dy+r.normal(0,.35,n)
    return f
def _rays(im,cx,cy,k=.55,it=6,dec=.93):
    """light shafts: repeated zoom blur about a centre"""
    h=256; a=cv2.resize(im,(h,h),interpolation=cv2.INTER_AREA); z=k/2**it
    for i in range(it): M=np.float32([[1-z,0,cx*h*z],[0,1-z,cy*h*z]]); a=(a+cv2.warpAffine(a,M,(h,h),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE)*dec)/(1+dec); z*=2
    return cv2.resize(a,(W,W),interpolation=cv2.INTER_CUBIC)
# ---------- plates ----------
def rays(*a,**k): return _rays(*a,**k)*.25
def hero(name,tx=0,ty=0,sc=1,ang=0,flip=False):
    """Blender plate as premultiplied linear RGB + alpha, placed on the canvas"""
    a=np.minimum(np.nan_to_num(np.load(HERO+name+'.npy').astype(np.float32)),60)
    if flip: a=a[:,::-1].copy()
    h=a.shape[0]; M=cv2.getRotationMatrix2D((h/2,h/2),ang,sc*W/h); M[0,2]+=W/2-h/2+tx*W; M[1,2]+=W/2-h/2+ty*W; a=cv2.warpAffine(a,M,(W,W),flags=cv2.INTER_AREA if sc*W<h else cv2.INTER_CUBIC); a=np.maximum(a,0); return a[...,:3],np.clip(a[...,3],0,1)
def over(bg,c,a,k=1): return bg*(1-a[...,None])+c*k
def lay(bg,m,col): m=np.clip(m,0,1)[...,None]; return bg*(1-m)+col*m
def rim(a,dx,dy,s=5): return np.clip(a-np.roll(np.roll(blur(a,s),int(dx),1),int(dy),0),0,1)*a
def _murk(dark,mid,lit,cx=.5,cy=.45,r=.6,seed=0,sc=2.6,amt=.7,con=1.):
    """painted atmosphere: folded mist lit from a point"""
    n,qx,qy=warp(X,Y*1.25,sc*.8,amt*.5,6,seed); n=n*.6+.55*fbm(X*1.7,Y*2.1,.4,4,seed+31); d=np.hypot(X-cx,Y-cy)/r; g=np.exp(-d*d*1.3); f=np.clip(.5+n*1.5*con+qx*.5,0,1); c=lin(dark)*(1-f[...,None])*1+lin(mid)*f[...,None]; return c*(.35+.9*g[...,None])+lin(lit)*(g*np.clip(.25+f,0,1.3)*(.55+.6*f))[...,None]
def murk(*a,**k):
    """6.0: the air behind is dark and nearly without colour, so the one light is the event"""
    c=_murk(*a,**k); l=c.mean(-1,keepdims=True); return (l+(c-l)*.5)*.26
def fogbank(y0,h,seed=0,sc=3,k=1): n,_,_=warp(X,Y*2.2,sc,.6,5,seed); return np.clip((sm(y0-h,y0+h,Y+n*h*1.2))*(.55+.9*n)*k,0,1)
# ---------- finish ----------
@njit(cache=True,parallel=True)
def _kuw(im,A,phi,R,q):
    h,w,_=im.shape; o=np.empty_like(im)
    for j in prange(h):
        for i in range(w):
            an=A[j,i]; c=math.cos(phi[j,i]); s=math.sin(phi[j,i]); ra=R*(1+an); rb=R/(1+an); mx=int(math.ceil(ra)); m=np.zeros((8,3)); v=np.zeros(8); ws=np.zeros(8)
            for y in range(-mx,mx+1):
                for x in range(-mx,mx+1):
                    u=(x*c+y*s)/ra; t=(-x*s+y*c)/rb; d=u*u+t*t
                    if d>1: continue
                    g=math.exp(-d*2); J=min(max(j+y,0),h-1); I=min(max(i+x,0),w-1); a=math.atan2(t,u)/(math.pi/4)+8; k0=int(a)%8; f=a-math.floor(a); r_=im[J,I,0]; g_=im[J,I,1]; b_=im[J,I,2]; l=(r_+g_+b_)/3
                    for z in range(2):
                        k=(k0+z)%8; wt=g*(1-f if z==0 else f)+ (.02 if d<.02 else 0); m[k,0]+=wt*r_; m[k,1]+=wt*g_; m[k,2]+=wt*b_; v[k]+=wt*l*l; ws[k]+=wt
            tw=0.; a0=0.;a1=0.;a2=0.
            for k in range(8):
                if ws[k]<1e-6: continue
                r_=m[k,0]/ws[k]; g_=m[k,1]/ws[k]; b_=m[k,2]/ws[k]; l=(r_+g_+b_)/3; sg=math.sqrt(max(0.,v[k]/ws[k]-l*l)); w_=1/(1+(255*sg)**q*.02)**1.5; tw+=w_; a0+=w_*r_; a1+=w_*g_; a2+=w_*b_
            o[j,i,0]=a0/tw; o[j,i,1]=a1/tw; o[j,i,2]=a2/tw
    return o
def painterly(im,R=4.,q=2.6):
    """anisotropic Kuwahara: strokes follow the form, edges stay crisp"""
    g=im.mean(-1); gx=cv2.Sobel(g,cv2.CV_32F,1,0); gy=cv2.Sobel(g,cv2.CV_32F,0,1); E=blur(gx*gx,3); F=blur(gx*gy,3); G=blur(gy*gy,3); D=np.sqrt((E-G)**2+4*F*F); phi=.5*np.arctan2(2*F,E-G)+math.pi/2; A=D/(E+G+1e-7); return _kuw(im.astype(np.float32),(A*.9).astype(np.float32),phi.astype(np.float32),R,q)
def film(x):
    x=np.maximum(x,0); m=x.max(-1,keepdims=True); hot=sm(1.2,9,m)*.55; x=x*(1-hot)+m*hot; return np.clip((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0,1)**(1/2.2)
SCR='/home/claude/studio/cards/out/'; DST='/home/claude/gravetide/assets/skill/'
def finish(c,name,exp=1.,bloom=.5,thr=.9,shadow='#0a0d0f',vig=.6,vc=(.5,.48),paint=2.6,sat=1.12,con=1.08,seed=1,black=.018):
    shadow='#0a0d0f'; vig=max(vig,.5)   # near-black whatever the card asks for
    """bloom, vignette, film curve, split tone, brushwork, grain; writes full size and the 384 card"""
    c=np.maximum(c*exp,0).astype(np.float32); b=np.minimum(np.maximum(c-thr,0),12); g=sum(blur(b,s)*w for s,w in ((4,.32),(12,.26),(34,.24),(90,.2))); c=c+g*bloom*.42
    d=np.hypot((X-vc[0])*1.05,(Y-vc[1])*1.2); c*=(1-vig*sm(.3,.78,d))[...,None]; c=c+lin(shadow)*black/.02*.35*(1-sm(0,.25,c.mean(-1)))[...,None]
    s=film(c); l=s@np.float32([.3,.59,.11]); s=l[...,None]+(s-l[...,None])*sat*.86; s=np.clip(s,0,1); s=s+(s*s*(3-2*s)-s)*(con-1+.05)*4; 
    if paint: 
        p=painterly(np.clip(s,0,1),paint); s=p*.12+s*.88
        br=fbm(X*150,Y*150,.2,3,seed+9)*.5+fbm(X*22+Y*6,Y*95,.7,4,seed+3); s=s+(br*.015*(1-np.abs(l*2-1)))[...,None]
    s=np.clip(s+.16*(s-blur(s,1.6)),0,1); u=(s*255+.5).astype(np.uint8); cv2.imwrite(SCR+name+'.png',u[...,::-1]); name[0]!='_' and cv2.imwrite(DST+name+'.webp',u[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,88])
def sheet(names,f,px=256,cols=6,crop=False):
    ims=[]
    for n in names:
        a=cv2.imread(SCR+n+'.png'); a=np.zeros((W,W,3),np.uint8) if a is None else a
        if crop: a=a[W//8:-W//8]
        a=cv2.resize(a,(px,px*a.shape[0]//W),interpolation=cv2.INTER_AREA); ims.append(cv2.copyMakeBorder(a,3,3,3,3,cv2.BORDER_CONSTANT,value=(40,45,30)))
    while len(ims)%cols: ims.append(np.zeros_like(ims[0]))
    cv2.imwrite(f,np.vstack([np.hstack(ims[i:i+cols]) for i in range(0,len(ims),cols)]))
import hashlib
_sim=sim
def sim(src,**k):
    """cached by content so art direction passes stay quick"""
    h=hashlib.md5(np.ascontiguousarray(np.float16(src)).tobytes()+repr([(a,(hashlib.md5(b''.join(np.float16(x).tobytes() for x in v)).hexdigest() if a in('init','wind') and v is not None else v)) for a,v in sorted(k.items())]).encode()).hexdigest()[:16]; f=f'/tmp/cards_sim/{h}.npz'; os.makedirs('/tmp/cards_sim',exist_ok=True)
    if os.path.exists(f): z=np.load(f); return z['t'].astype(np.float32),z['d'].astype(np.float32)
    T,D=_sim(src,**k); np.savez(f,t=T.astype(np.float16),d=D.astype(np.float16)); return T,D
def flame(c,T,name='fire',k=1.,ab=.9,g=1.): 
    T=np.clip(T,0,1.2)**g; a=sm(.04,.42,T)*ab; return c*(1-a[...,None])+tint(T,name,k)
def halo(c,x,y,r,col,k=1.,sx=1,sy=1,p=1.): k=k*(.24 if r>.08 else .85); d=((X-x)/sx)**2+((Y-y)/sy)**2; return c+(np.exp(-(d/r**2)**p)*k)[...,None]*lin(col)
def disk(x,y,r,sx=1,sy=1,e=.25): return 1-sm(1-e,1+e,np.hypot((X-x)/sx,(Y-y)/sy)/r)
def add(c,m,name,k=1.): return c+tint(np.clip(m,0,1.2),name,k)
@njit(cache=True)
def _puffs(P,n):
    Z=np.full((n,n),np.float32(-1e9)); I=np.zeros((n,n,3),np.float32)
    for q in range(P.shape[0]):
        x,y,z,r=P[q]
        for j in range(max(0,int(y-r)),min(n,int(y+r)+1)):
            for i in range(max(0,int(x-r)),min(n,int(x+r)+1)):
                d=r*r-(i-x)**2-(j-y)**2
                if d>0:
                    h=z+math.sqrt(d)
                    if h>Z[j,i]: Z[j,i]=h; I[j,i,0]=(i-x)/r; I[j,i,1]=(j-y)/r; I[j,i,2]=math.sqrt(d)/r
    return Z,I
def puffs(P,wob=.018,seed=0,soft=2.):
    """cauliflower cloud from spheres (x,y,z,r in unit canvas): alpha, normal, depth"""
    Z,Nn=_puffs(np.array(P)*W,W); a=(Z>-1e8).astype(np.float32); Zm=np.where(a>0,Z,Z[a>0].min()).astype(np.float32); m1=X+wob*fbm(X*13,Y*13,0,5,seed); m2=Y+wob*fbm(X*13,Y*13,9,5,seed+1); f=lambda q:cv2.remap(q.astype(np.float32),(m1*W).astype(np.float32),(m2*W).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); a=blur(f(a),soft); N_=np.stack([blur(f(Nn[...,i]),soft) for i in range(3)],-1); N_+=.35*np.stack([fbm(X*26,Y*26,1,4,seed+3),fbm(X*26,Y*26,5,4,seed+4),X*0],-1); N_/=np.linalg.norm(N_,axis=-1,keepdims=True)+1e-4; return a,N_,blur(f(Zm),soft)
def pl(p,tx=0,ty=0,sc=1): return (.5+(p[0]-.5)*sc+tx,.5+(p[1]-.5)*sc+ty)
def swirl(cx,cy,rx,ry,a0,a1,w,k,im,n=40,taper=True):
    """one elliptical stroke, thick in the middle"""
    q=[(cx+rx*math.cos(a0+(a1-a0)*i/n),cy+ry*math.sin(a0+(a1-a0)*i/n)) for i in range(n+1)]
    for i in range(n): t=math.sin(math.pi*(i+.5)/n) if taper else 1; line(im,q[i],q[i+1],w*t+.15,w*t+.15,k*t,k*t)
def sea(c,h,seed=0,amp=1.,mix=.75,dark=.5,rip=1.):
    """mirrors everything above the horizon h into broken water"""
    d=np.maximum(Y-h,1e-4); p=.06/(d+.02); u=(X-.5)*p*22; v=p*26; n=fbm(u,v,0,5,seed); m1=((X+n*.05*amp*sm(0,.25,d)*2)*W); m2=((h-(Y-h)*1.05+n*.09*amp*rip*sm(0,.2,d)*2)*W); r=cv2.remap(c,m1.astype(np.float32),np.clip(m2,0,h*W-2).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); r=blur(r,1.2)*(1-dark*sm(0,.4,d))[...,None]*(.72+.9*n)[...,None]; m=sm(-.002,.003,Y-h)[...,None]; return c*(1-m)+m*(r*mix+lin('#06242b')*(1-mix))

@njit(cache=True)
def _den(x,y,z,B,seed,fr,er):
    d=-9.
    for b in range(B.shape[0]):
        q=((x-B[b,0])/B[b,3])**2+((y-B[b,1])/B[b,4])**2+((z-B[b,2])/B[b,5])**2; d=max(d,1-math.sqrt(q))
    if d<-er: return 0.
    n=0.;a=.5;f=fr
    for o in range(5): n+=a*abs(_p(x*f+3.1*o,y*f,z*f,seed+o)); a*=.52; f*=2.05
    return min(1.,max(0.,(d+er*(n*2.6-.62))*7))
@njit(cache=True,parallel=True)
def _cloud(n,B,L,E,seed,fr,er,dens,ns):
    o=np.zeros((n,n,4),np.float32); ds=1.1/ns
    for j in prange(n):
        for i in range(n):
            x=(i+.5)/n;y=(j+.5)/n; T=1.; k=0.; g=0.; z=-.55+ds*((i*7+j*13)%16)/16
            for s in range(ns):
                z+=ds; d=_den(x,y,z,B,seed,fr,er)
                if d>.004:
                    tau=0.
                    for q in range(1,6): h=.022*q; tau+=_den(x+L[0]*h,y+L[1]*h,z+L[2]*h,B,seed,fr,er)*.022*q**.5
                    a=1-math.exp(-d*dens*ds); lt=math.exp(-tau*dens*.42)*.85+.15*math.exp(-tau*dens*.08); k+=T*a*lt
                    for e in range(E.shape[0]): r2=(x-E[e,0])**2+(y-E[e,1])**2+(z-E[e,2])**2; g+=T*a*E[e,4]*math.exp(-r2/E[e,3]**2)
                    T*=1-a
                    if T<.02: break
            o[j,i,0]=1-T; o[j,i,1]=k; o[j,i,2]=g
    return o
def cloud(blobs,light=(-.55,-.65,-.52),emit=((.5,.5,0,.1,0),),seed=0,fr=5.,er=.55,dens=38.,ns=56):
    """raymarched cloud: blobs are ellipsoids (x,y,z,rx,ry,rz). Returns alpha, sunlight and inner glow"""
    o=_cloud(W,np.array(blobs,np.float64),np.array(light,np.float64),np.array(emit,np.float64),seed,fr,er,dens,ns); return o[...,0],o[...,1],o[...,2]
