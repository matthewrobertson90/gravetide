"""boss sculpting layer on top of kit: SDF sculpting (numba), sweeps, lathes, stamping, layered PBR, post"""
import sys, os, math, time; sys.path.insert(0,'/home/claude/studio')
from kit import *
import numpy as np, numba as nb, cv2
from numba import njit, prange
from scipy.interpolate import CubicSpline, PchipInterpolator
from skimage.measure import marching_cubes
nb.set_num_threads(2)
def _mem(): return int([l for l in open('/proc/meminfo') if 'MemAvail' in l][0].split()[1])//1024
_t=time.time()
while _mem()<3000 and time.time()-_t<900: time.sleep(3)
R=np.random.default_rng(7)
def V3(*a): return np.array(a,float)
def euler(rx,ry,rz):
    rx,ry,rz=np.radians([rx,ry,rz]); c,s=np.cos,np.sin
    X=np.array([[1,0,0],[0,c(rx),-s(rx)],[0,s(rx),c(rx)]]);Y=np.array([[c(ry),0,s(ry)],[0,1,0],[-s(ry),0,c(ry)]]);Z=np.array([[c(rz),-s(rz),0],[s(rz),c(rz),0],[0,0,1]]); return Z@Y@X
# ---- noise
_p=np.random.default_rng(1).permutation(256); _p=np.concatenate([_p,_p]).astype(np.int64)
@njit(cache=True)
def _g(h,x,y,z):
    h&=15; u=x if h<8 else y; v=y if h<4 else (x if h in (12,14) else z); return (u if h&1==0 else -u)+(v if h&2==0 else -v)
@njit(cache=True)
def _pn(x,y,z,p):
    fx,fy,fz=math.floor(x),math.floor(y),math.floor(z); X,Y,Z=int(fx)&255,int(fy)&255,int(fz)&255; x-=fx;y-=fy;z-=fz
    u=x*x*x*(x*(x*6-15)+10);v=y*y*y*(y*(y*6-15)+10);w=z*z*z*(z*(z*6-15)+10)
    A=p[X]+Y;AA=p[A&511&255]+Z;AB=p[(A+1)&255]+Z;B=p[X+1]+Y;BA=p[B&255]+Z;BB=p[(B+1)&255]+Z
    l=lambda t,a,b:a+t*(b-a)
    return l(w,l(v,l(u,_g(p[AA],x,y,z),_g(p[BA],x-1,y,z)),l(u,_g(p[AB],x,y-1,z),_g(p[BB],x-1,y-1,z))),l(v,l(u,_g(p[AA+1],x,y,z-1),_g(p[BA+1],x-1,y,z-1)),l(u,_g(p[AB+1],x,y-1,z-1),_g(p[BB+1],x-1,y-1,z-1))))
@njit(parallel=True,cache=True)
def _fbm(P,oc,ridge,p):
    n=P.shape[0]; o=np.zeros(n)
    for i in prange(n):
        x,y,z=P[i,0],P[i,1],P[i,2]; a=.5; s=0.
        for k in range(oc):
            q=_pn(x,y,z,p); s+=a*((1-2*abs(q))-.5 if ridge else q); a*=.5; x=x*2.03+13.1; y=y*2.03+7.7; z=z*2.03+3.3
        o[i]=s
    return o
def fbm(P,scale=1,oc=4,seed=0,ridge=False):
    P=np.asarray(P,float); sh=P.shape[:-1]; q=P.reshape(-1,3)*np.asarray(scale,float)+seed*17.37+200; return _fbm(q,oc,ridge,_p).reshape(sh)
# ---- mesh creation
def mk(V,F,m=None,uv=None,at={},smooth=True,name='o'):
    V=np.asarray(V,np.float32).reshape(-1,3); F=np.asarray(F,np.int32); k=F.shape[1]; me=bpy.data.meshes.new(name); me.vertices.add(len(V)); me.vertices.foreach_set('co',V.ravel()); me.loops.add(F.size); me.loops.foreach_set('vertex_index',F.ravel()); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start',np.arange(0,F.size,k,dtype=np.int32))
    me.update(calc_edges=True)
    if smooth: me.polygons.foreach_set('use_smooth',np.ones(len(F),bool))
    if uv is not None: l=me.uv_layers.new(name='UV'); l.data.foreach_set('uv',np.asarray(uv,np.float32).reshape(-1,2)[F.ravel()].ravel())
    for a,x in at.items(): setat(me,a,x)
    o=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(o)
    if m: me.materials.append(m)
    return o
def setat(me,a,x):
    x=np.asarray(x,np.float32)
    if x.ndim==1: t=me.attributes.new(a,'FLOAT','POINT'); t.data.foreach_set('value',x)
    else: t=me.attributes.new(a,'FLOAT_COLOR','POINT'); t.data.foreach_set('color',np.concatenate([x[:,:3],np.ones((len(x),1),np.float32)],1).ravel())
def gv(o): n=len(o.data.vertices); a=np.empty(n*3,np.float32); o.data.vertices.foreach_get('co',a); return a.reshape(-1,3).astype(float)
def gn(o): n=len(o.data.vertices); a=np.empty(n*3,np.float32); o.data.vertex_normals.foreach_get('vector',a); return a.reshape(-1,3).astype(float)
def sv(o,V): o.data.vertices.foreach_set('co',np.asarray(V,np.float32).ravel()); o.data.update()
def gfaces(o): me=o.data; me.calc_loop_triangles(); a=np.empty(len(me.loop_triangles)*3,np.int32); me.loop_triangles.foreach_get('vertices',a); return a.reshape(-1,3)
def disp(o,amt,scale=3,oc=5,seed=0,ridge=False,mask=None,stretch=(1,1,1)):
    v=gv(o);n=gn(o); f=fbm(v*np.array(stretch),scale,oc,seed,ridge)*amt
    if mask is not None: f=f*mask(v,n)
    sv(o,v+n*f[:,None]); return o
def quads(ny,nx,cu=False,cv=False):
    j=np.arange(ny if cv else ny-1)[:,None]; i=np.arange(nx if cu else nx-1)[None]; a=j*nx+i; b=j*nx+(i+1)%nx; c=((j+1)%ny)*nx+(i+1)%nx; d=((j+1)%ny)*nx+i; return np.stack([a,b,c,d],-1).reshape(-1,4)
def grid(P,m=None,cu=False,at={},thick=0,uv=None,flip=False,bev=0):
    ny,nx=P.shape[:2]; F=quads(ny,nx,cu); 
    if flip: F=F[:,::-1]
    if uv is None: uv=np.stack(np.meshgrid(np.linspace(0,1,nx),np.linspace(0,1,ny)),-1)
    o=mk(P,F,m,uv,{k:np.asarray(x).reshape((-1,)+np.asarray(x).shape[2:]) for k,x in at.items()})
    if thick: s=o.modifiers.new('s','SOLIDIFY'); s.thickness=thick; s.offset=0
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=2; b.limit_method='ANGLE'
    return o
def spl(pts,n):
    p=np.asarray(pts,float); d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1)**.6+1e-6)]; d/=d[-1]
    t=np.linspace(0,1,n); return (CubicSpline(d,p,bc_type='natural')(t) if len(p)>2 else p[0]+(p[1]-p[0])*t[:,None]), d
def frames(C,up=(0,0,1)):
    T=np.gradient(C,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]+1e-9; u=np.asarray(up,float); 
    if abs(T[0]@u)>.95: u=np.array([1.,0,0]) if abs(T[0][0])<.9 else np.array([0,1.,0])
    N=np.zeros_like(C); n=u-T[0]*(T[0]@u); N[0]=n/np.linalg.norm(n)
    for i in range(1,len(C)): n=N[i-1]-T[i]*(N[i-1]@T[i]); N[i]=n/(np.linalg.norm(n)+1e-9)
    return T,N,np.cross(T,N)
def sweep(pts,rad,m=None,n=80,s=24,mod=None,flat=1,up=(0,0,1),twist=0,at=None,jit=0,seed=0):
    """tube through pts; rad per control point; mod(t,th)->radius multiplier; round-capped"""
    C,d=spl(pts,n); t=np.linspace(0,1,n); r=np.full(n,float(rad)) if np.isscalar(rad) else (PchipInterpolator(d,rad)(t) if len(rad)==len(pts) else np.interp(t,np.linspace(0,1,len(rad)),rad)); T,N,B=frames(C,up)
    th=np.linspace(0,2*np.pi,s,endpoint=False); TT,TH=np.meshgrid(t,th,indexing='ij'); RR=np.repeat(r[:,None],s,1)
    if mod: RR=RR*mod(TT,TH)
    a=TH+twist*TT; P=C[:,None]+N[:,None]*(np.cos(a)*RR)[...,None]*flat+B[:,None]*(np.sin(a)*RR)[...,None]
    if jit: P=P+(P-C[:,None])*fbm(P,jit[1] if isinstance(jit,tuple) else 6,4,seed)[...,None]*(jit[0] if isinstance(jit,tuple) else jit)*2
    # caps
    c0=C[0]-T[0]*r[0]*.5; c1=C[-1]+T[-1]*r[-1]*.5; k0=C[0][None]*.0+ (P[0]*.6+C[0]*.4-T[0]*r[0]*.38); k1=(P[-1]*.6+C[-1]*.4+T[-1]*r[-1]*.38)
    P=np.concatenate([np.repeat(c0[None],s,0)[None],k0[None],P,k1[None],np.repeat(c1[None],s,0)[None]]); tt=np.concatenate([[0,0],t,[1,1]]); uv=np.stack(np.broadcast_arrays(np.linspace(0,1,s)[None],tt[:,None]),-1)
    A={'t':np.repeat(tt[:,None],s,1)}
    return grid(P,m,True,A,uv=uv,flip=True)
def lathe(prof,m=None,s=96,n=120,mod=None,M=None,thick=0,smoothp=True,at={}):
    """prof [(r,z)..]"""
    p=np.asarray(prof,float); d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))]; t=np.linspace(0,d[-1],n); q=PchipInterpolator(d,p)(t) if smoothp else np.stack([np.interp(t,d,p[:,0]),np.interp(t,d,p[:,1])],1)
    th=np.linspace(0,2*np.pi,s,endpoint=False); r=q[:,0][:,None]*np.ones(s); z=q[:,1][:,None]*np.ones(s)
    P=np.stack([np.cos(th)*r,np.sin(th)*r,z],-1)
    if mod: P=mod(P,t/d[-1],th)
    if M is not None: P=xf(P,*M)
    return grid(P,m,True,at,thick)
def xf(P,rot=None,loc=(0,0,0),sc=1):
    P=np.asarray(P,float)*sc
    if rot is not None: P=P@np.asarray(rot).T
    return P+np.asarray(loc,float)
def stamp(proto,Ts,m,at={}):
    """merge copies of proto (V,F) with transforms (rot3x3,loc,scale)"""
    V,F=proto; n=len(V); W=np.concatenate([xf(V,*T) for T in Ts]); FF=np.concatenate([F+i*n for i in range(len(Ts))]); return mk(W,FF,m,at=at)
def align(n,spin=None,up=None):
    """rotation taking +Z to n"""
    n=np.asarray(n,float); n=n/np.linalg.norm(n); a=np.array([0,0,1.]) if up is None else np.asarray(up,float)
    if abs(n@a)>.97: a=np.array([1.,0,0])
    x=np.cross(a,n); x/=np.linalg.norm(x); y=np.cross(n,x); M=np.stack([x,y,n],1)
    if spin is not None: c,s=math.cos(spin),math.sin(spin); M=M@np.array([[c,-s,0],[s,c,0],[0,0,1]])
    return M
def look(f,up=(0,0,1)):
    """rotation taking -Y (front) to f, +Z near up"""
    f=np.asarray(f,float); f/=np.linalg.norm(f); y=-f; u=np.asarray(up,float); x=np.cross(y,u); x/=np.linalg.norm(x); return np.stack([x,y,np.cross(x,y)],1)
def proto(o,kill=True):
    v=gv(o); F=gfaces(o).copy()
    if kill: bpy.data.objects.remove(o)
    return v,F
def sample(o,n,rule=None,seed=0):
    r=np.random.default_rng(seed); W=np.array(o.matrix_world if o.matrix_world.is_identity is False else o.matrix_basis); v=gv(o)@W[:3,:3].T+W[:3,3]; F=gfaces(o); a,b,c=v[F[:,0]],v[F[:,1]],v[F[:,2]]; N=np.cross(b-a,c-a); A=np.linalg.norm(N,axis=1); N/=A[:,None]+1e-12; ce=(a+b+c)/3; w=A.copy()
    if rule is not None: w=w*np.clip(rule(ce,N),0,None)
    if w.sum()<=0: return np.zeros((0,3)),np.zeros((0,3))
    i=r.choice(len(F),n,p=w/w.sum()); u=r.random((n,2)); f=u.sum(1)>1; u[f]=1-u[f]; return a[i]+(b[i]-a[i])*u[:,:1]+(c[i]-a[i])*u[:,1:],N[i]
# ---- SDF
@njit(parallel=True,cache=True)
def _cap(F,lo,h,a,b,ra,rb,k,op,m):
    nx,ny,nz=F.shape; mr=max(ra,rb)+m; L=np.empty(3,np.int64);H=np.empty(3,np.int64)
    for c in range(3):
        L[c]=max(0,int((min(a[c],b[c])-mr-lo[c])/h)); H[c]=min(F.shape[c],int((max(a[c],b[c])+mr-lo[c])/h)+2)
    ab=b-a; l=ab[0]**2+ab[1]**2+ab[2]**2+1e-12
    for i in prange(L[0],H[0]):
        x=lo[0]+i*h-a[0]
        for j in range(L[1],H[1]):
            y=lo[1]+j*h-a[1]
            for q in range(L[2],H[2]):
                z=lo[2]+q*h-a[2]; t=min(1.,max(0.,(x*ab[0]+y*ab[1]+z*ab[2])/l)); d=math.sqrt((x-t*ab[0])**2+(y-t*ab[1])**2+(z-t*ab[2])**2)-(ra+(rb-ra)*t); f=F[i,j,q]
                if op==1: d=-d; e=max(k-abs(f-d),0.)/k; F[i,j,q]=max(f,d)+e*e*k*.25
                else: e=max(k-abs(f-d),0.)/k; F[i,j,q]=min(f,d)-e*e*k*.25
@njit(parallel=True,cache=True)
def _ell(F,lo,h,c,r,M,k,op,m,box):
    R=math.sqrt(r[0]**2+r[1]**2+r[2]**2)+m if box else max(r[0],r[1],r[2])+m; L=np.empty(3,np.int64);H=np.empty(3,np.int64)
    for a in range(3): L[a]=max(0,int((c[a]-R-lo[a])/h)); H[a]=min(F.shape[a],int((c[a]+R-lo[a])/h)+2)
    for i in prange(L[0],H[0]):
        X=lo[0]+i*h-c[0]
        for j in range(L[1],H[1]):
            Y=lo[1]+j*h-c[1]
            for q in range(L[2],H[2]):
                Z=lo[2]+q*h-c[2]; x=M[0,0]*X+M[1,0]*Y+M[2,0]*Z; y=M[0,1]*X+M[1,1]*Y+M[2,1]*Z; z=M[0,2]*X+M[1,2]*Y+M[2,2]*Z
                if box:
                    rr=min(r[0],r[1],r[2])*.35; ax=abs(x)-r[0]+rr; ay=abs(y)-r[1]+rr; az=abs(z)-r[2]+rr; d=math.sqrt(max(ax,0.)**2+max(ay,0.)**2+max(az,0.)**2)+min(max(ax,ay,az),0.)-rr
                else:
                    k0=math.sqrt((x/r[0])**2+(y/r[1])**2+(z/r[2])**2); k1=math.sqrt((x/r[0]**2)**2+(y/r[1]**2)**2+(z/r[2]**2)**2)+1e-9; d=k0*(k0-1)/k1 if k0>1e-6 else -min(r[0],r[1],r[2])
                f=F[i,j,q]
                if op==1: d=-d; e=max(k-abs(f-d),0.)/k; F[i,j,q]=max(f,d)+e*e*k*.25
                else: e=max(k-abs(f-d),0.)/k; F[i,j,q]=min(f,d)-e*e*k*.25
class Sdf:
    def __init__(s,lo,hi,vox): s.lo=np.array(lo,float); s.h=vox; s.F=np.full([int((b-a)/vox)+1 for a,b in zip(lo,hi)],1.,np.float32); s.k=.05
    def cap(s,pts,rad,k=None,op=0,n=0):
        k=k or s.k; p=np.asarray(pts,float); r=np.full(len(p),rad,float) if np.isscalar(rad) else np.asarray(rad,float)
        if n: q,d=spl(p,n); r=PchipInterpolator(d,r)(np.linspace(0,1,n)); p=q
        for i in range(len(p)-1): _cap(s.F,s.lo,s.h,p[i],p[i+1],r[i],r[i+1],k if i==0 or not n else max(k*.6,s.h),op,2*k+4*s.h)
        return s
    def ell(s,c,r,rot=(0,0,0),k=None,op=0,box=False):
        k=k or s.k; M=euler(*rot) if np.ndim(rot)==1 else np.asarray(rot,float); r=np.full(3,r,float) if np.isscalar(r) else np.asarray(r,float); _ell(s.F,s.lo,s.h,np.asarray(c,float),r,M,k,op,2*k+4*s.h,box); return s
    def box(s,c,r,rot=(0,0,0),k=None,op=0): return s.ell(c,r,rot,k,op,True)
    def mesh(s):
        F=s.F.copy(); 
        for a in range(3): 
            ix=[slice(None)]*3
            for e in (0,-1): ix[a]=e; F[tuple(ix)]=np.maximum(F[tuple(ix)],s.h)
        v,f,_,_=marching_cubes(F,0.); return v*s.h+s.lo,f[:,::-1].astype(np.int32)
    def obj(s,m=None): v,f=s.mesh(); return fixn(mk(v,f,m))
def fixn(o):
    v=gv(o); F=gfaces(o); a=v[F[:,0]]; vol=(a*np.cross(v[F[:,1]],v[F[:,2]])).sum()
    if vol<0: o.data.flip_normals()
    return o
def pfix(p):
    v,F=p; a=v[F[:,0]]; return (v,F[:,::-1].copy()) if (a*np.cross(v[F[:,1]],v[F[:,2]])).sum()<0 else p
# ---- anatomy
def skull(vox=.014,jaw=.12,teeth=True):
    """proto skull about 1 tall, centred, facing -Y; jaw drop"""
    S=Sdf((-.5,-.62,-.72),(.5,.62,.62),vox); S.k=.07
    S.ell((0,.09,.2),(.34,.43,.35)); S.ell((0,-.18,.2),(.27,.2,.24)); S.ell((0,-.22,-.08),(.17,.18,.2),k=.1); S.cap([(-.22,-.3,.12),(0,-.36,.14),(.22,-.3,.12)],[.07,.06,.07],n=8)
    for x in (-1,1):
        S.cap([(x*.1,-.33,-.07),(x*.25,-.26,-.07),(x*.33,-.05,-.03)],[.055,.06,.04],n=7); S.cap([(x*.27,-.25,.1),(x*.27,-.27,-.05)],.04)
        S.ell((x*.4,-.05,.12),(.1,.17,.17),k=.06,op=1)
    S.cap([(-.12,-.27,-.2),(0,-.35,-.2),(.12,-.27,-.2)],.07,n=7)
    for x in (-1,1): S.ell((x*.135,-.4,.03),(.095,.15,.085),(0,x*12,0),k=.03,op=1)
    S.cap([(0,-.44,-.02),(-.035,-.42,-.1)],[.025,.04],k=.02,op=1); S.cap([(0,-.44,-.02),(.035,-.42,-.1)],[.025,.04],k=.02,op=1)
    j=jaw
    S.cap([(-.26,.02,-.05),(-.25,-.06,-.34-j*.5),(-.13,-.27,-.42-j),(0,-.33,-.44-j),(.13,-.27,-.42-j),(.25,-.06,-.34-j*.5),(.26,.02,-.05)],[.05,.075,.075,.085,.075,.075,.05],k=.05,n=26)
    v,F=pfix(S.mesh()); v=v+ (fbm(v,5,4)*.02)[:,None]*np.sign(v)*.6
    if teeth:
        T=Sdf((-.25,-.5,-.6-j),(.25,-.1,-.15),vox*.8)
        for i in range(8): 
            a=(i-3.5)/3.5; x=a*.145; y=-.37+.1*a*a
            T.cap([(x,y,-.22),(x*.98,y-.01,-.3+.02*(i%3==0))],[.024,.014],k=.004)
            if i not in (2,): T.cap([(x,y+.03,-.41-j),(x,y+.02,-.33-j-.02*(i%2))],[.024,.014],k=.004)
        a,b=pfix(T.mesh()); F=np.concatenate([F,b+len(v)]); v=np.concatenate([v,a])
    return v,F
def face(vox=.014,gape=.5,seed=0,soul=True):
    """drowned face, about 1.1 tall, facing -Y"""
    S=Sdf((-.5,-.6,-.8),(.5,.6,.65),vox); S.k=.09; g=gape
    S.ell((0,.1,.15),(.35,.4,.42)); S.ell((0,-.06,-.12-g*.08),(.27,.27,.37+g*.12)); S.ell((0,-.13,-.36-g*.2),(.17,.17,.17),k=.12); S.cap([(-.24,-.27,.13),(-.1,-.34,.1),(.1,-.34,.1),(.24,-.27,.13)],[.05,.055,.055,.05],n=10)
    for x in (-1,1): S.ell((x*.23,-.2,-.06),(.1,.1,.07),(0,x*25,0)); S.ell((x*.31,-.24,-.24),(.09,.15,.15),k=.14,op=1); S.ell((x*.13,-.36,.01),(.085,.11,.075),(0,-x*14,0),k=.05,op=1)
    S.cap([(0,-.33,.08),(0,-.41,-.07)],[.035,.05],k=.05); S.cap([(-.045,-.37,-.09),(.045,-.37,-.09)],.03,k=.03)
    S.ell((0,-.36,-.29-g*.1),(.085+.03*g,.2,.05+.16*g),k=.05,op=1)
    n=20; S.cap([(math.cos(a)*(.1+.03*g),-.31+abs(math.cos(a))*.04,-.29-g*.1+math.sin(a)*(.06+.16*g)) for a in np.linspace(0,2*np.pi,n)],.022,k=.04)
    return pfix(S.mesh())
def hand(vox=.016,curl=.35,spread=1.,claw=0.,arm=.9,seed=0,thin=1.):
    """right hand reaching +Z, palm facing -Y, wrist at origin, about 1.05 long; forearm runs down to -arm"""
    r=np.random.default_rng(seed); S=Sdf((-.62,-.75,-arm-.15),(.62,.4,1.25),vox); S.k=.05; w=thin
    S.cap([(0,0,-arm),(0,.01,-arm*.5),(0,0,0)],[.15*w,.125*w,.09*w],n=8); S.ell((0,0,.03),(.12*w,.08*w,.09))
    B=[(-.13,.42),(-.045,.46),(.045,.44),(.13,.38)]; Ln=[(.19,.13,.1),(.215,.15,.105),(.2,.14,.1),(.155,.11,.09)]
    for (x,z),L,i in zip(B,Ln,range(4)):
        S.cap([(x*.55,.0,.08),(x,.02,z)],[.055*w,.052*w],k=.06); an=(i-1.5)*.14*spread+r.normal()*.05; c=curl*(1+r.normal()*.25); p=np.array([x,.02,z]); a=c*.55; pts=[p.copy()]
        for q,l in enumerate(L): p=p+l*np.array([math.sin(an)*math.cos(a),-math.sin(a),math.cos(an)*math.cos(a)]); pts.append(p.copy()); a+=c*(1.15 if q==0 else .8)
        S.cap(pts,[.048*w,.04*w,.034*w,.024*w],k=.02); [S.ell(pp,.05*w-.006*e,k=.02) for e,pp in enumerate(pts[:3])]
        if claw: d=pts[3]-pts[2]; d/=np.linalg.norm(d); S.cap([pts[3]-d*.02,pts[3]+d*claw*.5+(0,-.02,0),pts[3]+d*claw+(0,-.09*claw/.2*.5,0)],[.027*w,.018*w,.003],k=.012)
    t=[(-.07,-.02,.08),(-.2,-.08,.2),(-.29-.05*spread,-.13-.1*curl,.33),(-.31-.05*spread,-.19-.2*curl,.43)]; S.cap(t,[.07*w,.055*w,.044*w,.028*w],k=.05); 
    if claw: d=np.array(t[3])-np.array(t[2]); d/=np.linalg.norm(d); S.cap([t[3],np.array(t[3])+d*claw],[.028*w,.003],k=.012)
    return pfix(S.mesh())
def barnp(s=14,seed=0):
    th=np.linspace(0,2*np.pi,s*2,endpoint=False); p=[(1.02,-.15),(1,.02),(.82,.35),(.6,.7),(.5,.8),(.4,.74),(.33,.45),(.2,.38),(.1,.55),(0.001,.62)]; r=np.array([q[0] for q in p])[:,None]; z=np.array([q[1] for q in p])[:,None]; w=1+.13*np.sign(np.sin(th*7))*(r>.3)*np.abs(np.sin(th*7))**.5; w=w+.08*np.sin(th*2+seed)
    P=np.stack([np.cos(th)*r*w,np.sin(th)*r*w,z*np.ones(len(th))*(1+.12*np.sin(th*3+seed)*(z>.5))],-1); F=quads(len(p),len(th),True); return P.reshape(-1,3),np.concatenate([F[:,[0,1,2]],F[:,[0,2,3]]])
def barnacles(o,n,m,rule=None,size=(.02,.06),seed=0,clump=0,cseed=0):
    """clumped by noise: clump is the threshold"""
    f=(lambda P,N:(fbm(P,2.2,3,seed+9)>clump)*1.*(rule(P,N) if rule else 1.)) ; P,N=sample(o,n,f,seed); r=np.random.default_rng(seed)
    if len(P)==0: return
    s=size[0]+(size[1]-size[0])*r.random(n)**2.4; T=[(align(nn+r.normal(size=3)*.18,r.random()*6),p-nn*q*.1,q*np.array([1,1,.7+r.random()*.7])) for p,nn,q in zip(P,N,s)]; return [stamp(barnp(9,k),T[k::3],m) for k in range(3)]
def kelp(p,L,m,w=.06,seed=0,sway=(0,0,0),n=46,out=(0,-1,0),vel=.12):
    r=np.random.default_rng(seed); t=np.linspace(0,1,n); ph=r.random(4)*6; f=np.asarray(out,float); f/=np.linalg.norm(f); sd=np.cross(f,(0,0,1)); C=np.asarray(p,float)+np.outer(t,(0,0,-L))+np.outer(np.sin(t*5+ph[0])*t*vel*L+t*t*r.normal()*.12*L,sd)+np.outer(np.sin(t*4+ph[1])*t*.06*L+.03*np.sin(t*np.pi),f)+np.outer(t**1.6,sway)
    W=w*(np.sin(np.clip(t*1.15+.08,0,1)*np.pi)**.6*.9+.1)*(1-t**6); v=np.linspace(-1,1,9); ruff=np.sin(t[:,None]*L*38+ph[2]+v*1.5)*np.abs(v)**2*w*.45
    tw=np.sin(t*3+ph[3])*.7; sdv=np.cos(tw)[:,None]*sd+np.sin(tw)[:,None]*f; nr=-np.sin(tw)[:,None]*sd+np.cos(tw)[:,None]*f
    P=C[:,None]+sdv[:,None]*(W[:,None]*v)[...,None]+nr[:,None]*(ruff-np.abs(v)*w*.2)[...,None]; return grid(P,m,thick=.006)
def torus(R0=1,r=.3,s=20,q=10,ex=.55):
    a=np.linspace(0,2*np.pi,s,endpoint=False);b=np.linspace(0,2*np.pi,q,endpoint=False);A,B=np.meshgrid(a,b,indexing='ij'); P=np.stack([(R0+r*np.cos(B))*np.cos(A)+ex*np.sign(np.cos(A))*(np.abs(np.cos(A))**.5),(R0+r*np.cos(B))*np.sin(A),r*np.sin(B)],-1); F=quads(s,q,True,True); return pfix((P.reshape(-1,3),np.concatenate([F[:,[0,1,2]],F[:,[0,2,3]]])))
def chain(pts,size,m,seed=0,sp=2.15):
    C,_=spl(pts,600); L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))]; n=max(2,int(L[-1]/(size*sp))); T,N,B=frames(C); Ts=[]; r=np.random.default_rng(seed)
    for i in range(n): k=np.searchsorted(L,(i+.5)*L[-1]/n); k=min(k,599); a=(i%2)*math.pi/2+.4+r.normal()*.15; y=N[k]*math.cos(a)+B[k]*math.sin(a); Ts.append((np.stack([T[k],y,np.cross(T[k],y)],1),C[k],size))
    return stamp(torus(),Ts,m)
def rope(pts,r,m,n=None,strands=3):
    C,_=spl(pts,200); L=np.linalg.norm(np.diff(C,axis=0),axis=1).sum(); n=n or int(min(900,L/r*5)); return sweep(pts,r,m,n=n,s=24,mod=lambda t,th:.82+.22*np.abs(np.sin((th-t*L/r*.9)*strands/2)))
def rivets(Ps,Ns,r,m):
    b=ball((0,0,0),1,None,s=(1,1,.6),seg=12); p=proto(b); return stamp(p,[(align(n),q,r) for q,n in zip(Ps,Ns)],m)
# ---- layered material
class G:
    def __init__(s,name): s.m=bpy.data.materials.new(name); s.m.use_nodes=True; s.N=s.m.node_tree.nodes; s.L=s.m.node_tree.links; s.p=s.N.get('Principled BSDF'); s.tc=s.N.new('ShaderNodeTexCoord')
    def n(s,t,**k):
        x=s.N.new('ShaderNode'+t)
        for a,b in k.items(): setattr(x,a,b)
        return x
    def put(s,sock,v):
        if hasattr(v,'is_output'): s.L.new(v,sock)
        elif v is not None: sock.default_value=v
    def map(s,sc,src=None):
        m=s.n('Mapping'); s.put(m.inputs['Vector'],src or s.tc.outputs['Object']); m.inputs['Scale'].default_value=sc; return m.outputs[0]
    def noise(s,scale,det=8,ro=.6,vec=None,dist=0): x=s.n('TexNoise'); s.put(x.inputs['Vector'],vec or s.tc.outputs['Object']); x.inputs['Scale'].default_value=scale; x.inputs['Detail'].default_value=det; x.inputs['Roughness'].default_value=ro; x.inputs['Distortion'].default_value=dist; return x.outputs[0]
    def voro(s,scale,feat='F1',vec=None): x=s.n('TexVoronoi',feature=feat); s.put(x.inputs['Vector'],vec or s.tc.outputs['Object']); x.inputs['Scale'].default_value=scale; return x.outputs['Distance']
    def ramp(s,f,st):
        r=s.n('ValToRGB'); s.put(r.inputs[0],f); e=r.color_ramp.elements
        for i,(p,c) in enumerate(st):
            q=e[i] if i<2 else e.new(p); q.position=p; q.color=rgb(c) if isinstance(c,str) else (c,c,c,1)
        return r.outputs[0]
    def step(s,f,a,b,x=0,y=1): r=s.n('MapRange'); r.interpolation_type='SMOOTHSTEP'; s.put(r.inputs[0],f); r.inputs[1].default_value=a; r.inputs[2].default_value=b; r.inputs[3].default_value=x; r.inputs[4].default_value=y; return r.outputs[0]
    def math(s,op,a,b=None,c=None):
        x=s.n('Math',operation=op); s.put(x.inputs[0],a); s.put(x.inputs[1],b); s.put(x.inputs[2],c); return x.outputs[0]
    def mix(s,f,a,b,blend='MIX'):
        x=s.n('Mix',data_type='RGBA',blend_type=blend); s.put(x.inputs[0],f); 
        for i,q in ((6,a),(7,b)): s.put(x.inputs[i],rgb(q) if isinstance(q,str) else q)
        return x.outputs[2]
    def attr(s,a,out='Fac'): x=s.n('Attribute',attribute_name=a); return x.outputs[out]
    def ao(s,d=.2,smp=4): x=s.n('AmbientOcclusion',samples=smp); x.inputs['Distance'].default_value=d; return x.outputs['AO']
    def point(s): return s.n('NewGeometry').outputs['Pointiness']
    def bump(s,h,st=.4,d=.03,nrm=None): b=s.n('Bump'); b.inputs['Strength'].default_value=st; b.inputs['Distance'].default_value=d; s.put(b.inputs['Height'],h); s.put(b.inputs['Normal'],nrm) if nrm else 0; return b.outputs[0]
def pbr(name,base,dark,light=None,rough=.5,metal=0,scale=4,bump=.4,bd=.03,edge=None,edgew=(.52,.6),patch=None,patchp=(.52,.6),patchs=1.5,patchm=0.,streak=None,streakp=(.55,.75),streakf=(9,9,.7),grime='#07191c',ao=.18,wet=0,sss=0,sssr=(.3,.12,.08),up=None,tint=None,cells=0,paint=False,emit=None,estr=0,hi=None):
    """layers: tone noise > vertical streaks > corrosion patches > worn edges > cavity grime > growth on up faces; patches also change metal and roughness"""
    g=G(name); p=g.p; f=g.noise(scale,8,.62); c=g.ramp(f,[(.34,dark),(.6,base)]+([(.78,light)] if light else [])); me=metal; ro=g.math('ADD',g.math('MULTIPLY',g.noise(scale*2.3,5),.36),rough-.18)
    if paint: c=g.mix(1.,c,g.attr('col','Color'),'MULTIPLY')
    if tint: c=g.mix(g.step(g.noise(scale*.35,3),.42,.62,0,.8),c,tint)
    h=g.math('ADD',g.noise(scale*4,8,.65),g.math('MULTIPLY',g.noise(scale*16,4),.35))
    if cells: h=g.math('ADD',h,g.math('MULTIPLY',g.step(g.voro(cells,'DISTANCE_TO_EDGE'),0,.12),.9))
    if streak: s=g.step(g.noise(1,6,.6,g.map(streakf)),*streakp); c=g.mix(s,c,streak)
    if edge: e=g.math('MULTIPLY',g.step(g.point(),*edgew),g.step(g.noise(scale*3,5),.35,.55)); c=g.mix(e,c,edge); ro=g.math('SUBTRACT',ro,g.math('MULTIPLY',e,.15))
    if patch:
        q=g.step(g.math('ADD',g.noise(scale*patchs,9,.68),g.math('MULTIPLY',g.math('SUBTRACT',.5,g.point()),1.2)),*patchp); c=g.mix(q,c,g.mix(g.noise(scale*7,5),patch[0],patch[1])); ro=g.math("ADD",g.math("MULTIPLY",ro,g.math("SUBTRACT",1.,q)),g.math("MULTIPLY",q,.8)); me=g.math('MULTIPLY',g.math('SUBTRACT',1.,q),metal) if metal else 0; me=g.math('ADD',me,g.math('MULTIPLY',q,patchm)) if patchm else me; h=g.math('ADD',h,g.math('MULTIPLY',q,.7))
    if up:
        nz=g.n('SeparateXYZ'); g.L.new(g.n('NewGeometry').outputs['Normal'],nz.inputs[0]); q=g.step(g.math('ADD',nz.outputs[2],g.math('MULTIPLY',g.noise(scale*2,7),1.2)),*up[1:]); c=g.mix(q,c,up[0]); 
    if ao: a=g.step(g.ao(ao),.25,.85); c=g.mix(a,g.mix(.82,c,grime),c)
    g.put(p.inputs['Base Color'],c); g.put(p.inputs['Metallic'],me); g.put(p.inputs['Roughness'],ro); g.put(p.inputs['Normal'],g.bump(h,bump,bd))
    if wet: g.put(p.inputs['Coat Weight'],g.step(g.noise(scale*.8,4),.35,.6,wet*.25,wet)); p.inputs['Coat Roughness'].default_value=.1
    if sss: p.inputs['Subsurface Weight'].default_value=sss; p.inputs['Subsurface Radius'].default_value=sssr; p.inputs['Subsurface Scale'].default_value=.15
    if emit: p.inputs['Emission Color'].default_value=rgb(emit); p.inputs['Emission Strength'].default_value=estr
    return g.m
def emis(col,s,core=None):
    """glow with a hotter core where it faces the camera"""
    g=G('em'); lw=g.n('LayerWeight'); lw.inputs[0].default_value=.4; c=g.mix(lw.outputs['Facing'],core or col,col); g.put(g.p.inputs['Base Color'],(0,0,0,1)); g.put(g.p.inputs['Emission Color'],c); g.p.inputs['Emission Strength'].default_value=s; return g.m
def camera(top,cz,el=13,lens=80,cx=0,cy=0):
    """square frame covering height top about cz"""
    return cam(top/1.06,None,el,lens,cx,cz)
def shoot(name,px=480,s=14): t=time.time(); f=render('../bossB/r/'+name,px,samples=s); print('RENDERED',name,round(time.time()-t,1),flush=True); return f

def relief(p,n=256):
    """depth map of a proto seen from -Y: returns function (x,z)->height toward viewer, 0 outside"""
    V,F=p; lo=V.min(0); hi=V.max(0); S=max(hi[0]-lo[0],hi[2]-lo[2])*1.06; c=(lo+hi)/2; a=((V[:,0]-c[0])/S+.5)*(n-1); b=((V[:,2]-c[2])/S+.5)*(n-1); H=np.full((n,n),-9.,np.float32); d=-V[:,1]
    np.maximum.at(H,(b.round().astype(int),a.round().astype(int)),d); 
    H=cv2.morphologyEx(H,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8)); base=c[1]*-1; H=np.where(H<-8,0,np.clip(H-base,0,None)); H=cv2.GaussianBlur(H,(0,0),1.6)
    from scipy.ndimage import map_coordinates
    return lambda x,z:map_coordinates(H,[(np.asarray(z)/S+.5)*(n-1),(np.asarray(x)/S+.5)*(n-1)],order=1,cval=0.)
def hidelamps():
    for o in bpy.data.objects:
        if o.type=='LIGHT': o.visible_camera=False
def post(name,out,size=960,bloom=.9,sat=1.12,con=1.1,sharp=.5,gain=1.,dy=0,dx=0,sc=1.,thr=.8):
    """grade: gentle s-curve, saturation, unsharp, and glow that spills past the silhouette; saves webp"""
    im=cv2.imread(OUT+'/../bossB/r/'+name+'.png',cv2.IMREAD_UNCHANGED).astype(np.float32)/(65535. if False else 255.); 
    if sc!=1 or dx or dy or im.shape[0]!=size: n=im.shape[0]; k=size/n*sc; im[...,:3]*=im[...,3:]; im=cv2.warpAffine(im,np.float32([[k,0,size*(1-sc)/2+dx*size],[0,k,size*(1-sc)/2+dy*size]]),(size,size),flags=cv2.INTER_AREA if k<1 else cv2.INTER_CUBIC); im[...,:3]/=np.maximum(im[...,3:],1e-4); im=np.clip(im,0,1)
    a=im[...,3:]; c=im[...,:3]*gain; l=c@np.float32([.11,.59,.3]); c=l[...,None]+(c-l[...,None])*sat; c=np.clip(c,0,1); c=c+(con-1)*4*(c-.42)*c*(1-c); c=np.clip(c,0,1)
    if sharp: p=c*a; c=np.clip(c+sharp*(c-cv2.GaussianBlur(p,(0,0),1.4*size/960)/np.maximum(cv2.GaussianBlur(a[...,0],(0,0),1.4*size/960)[...,None],.02))*a,0,1)
    mx=im[...,:3].max(-1); mn=im[...,:3].min(-1); w=np.clip((mx-thr)/(1-thr),0,1)*a[...,0]; e=im[...,:3]*w[...,None]; g=np.zeros_like(e)
    for s,q in ((4,.35),(14,.4),(40,.45)): g+=cv2.GaussianBlur(e,(0,0),s*size/960)*q
    g*=bloom; pr=c*a; pr=1-(1-pr)*(1-np.clip(g,0,1)); A=np.maximum(a[...,0],np.clip(np.maximum(1-(1-a[...,0])*(1-np.clip(g.max(-1),0,1)),0),0,1)); r=np.clip(pr/np.maximum(A,1e-3)[...,None],0,1)
    from PIL import Image; I=Image.fromarray((np.dstack([r[...,::-1],A])*255+.5).astype(np.uint8),'RGBA'); I.save(out,quality=88,method=6); return I
def sheet(ims,out,bg=(58,104,106)):
    """critique sheet: large on teal plus 80 px thumbs"""
    from PIL import Image; n=len(ims); W=Image.new('RGB',(n*760,860),bg)
    for i,I in enumerate(ims): J=I.resize((760,760),1); W.paste(J,(i*760,0),J); 
    x=20
    for I in ims:
        for s in (80,130): J=I.resize((s,s),1); W.paste(J,(x,858-s if s<100 else 728),J); x+=s+20
    W.save(out)
