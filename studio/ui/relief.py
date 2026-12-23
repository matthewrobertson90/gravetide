"""Relief renderer: author a height field, get a lit, weathered, cast-metal picture. Matches the house light (warm key upper left, cyan rim lower right)."""
import numpy as np
from scipy.ndimage import gaussian_filter as gf, map_coordinates, zoom, distance_transform_edt as edt
from PIL import Image, ImageDraw
AST='/home/claude/gravetide/assets/ui/'
def grid(w,h): y,x=np.mgrid[0:h,0:w].astype(np.float32); return x+.5,y+.5
def ss(a,b,x): t=np.clip((x-a)/(b-a+1e-9),0,1); return t*t*(3-2*t)
def lerp(a,b,t): return a+(b-a)*t
def hexc(h): h=h.lstrip('#'); return np.array([int(h[i:i+2],16)/255 for i in (0,2,4)],np.float32)
def fbm(w,h,scale,oct=5,seed=0,tile=False,gain=.55):
    """value noise, optionally tileable"""
    r=np.random.RandomState(seed); out=np.zeros((h,w),np.float32); amp=1; tot=0; x,y=grid(w,h)
    for o in range(oct):
        nx=max(2,int(round(w/scale*2**o))); ny=max(2,int(round(h/scale*2**o)))
        if nx>w and ny>h: break
        g=r.rand(ny,nx).astype(np.float32); u=x/w*nx; v=y/h*ny
        out+=amp*map_coordinates(g,[v,u],order=1 if o>3 else 3,mode='grid-wrap'); tot+=amp; amp*=gain
    out/=tot; return (out-out.min())/(np.ptp(out)+1e-9)
def cells(w,h,n,seed=0):
    """tileable worley: nearest and second nearest distance in cell units"""
    r=np.random.RandomState(seed); p=r.rand(n,2)*[w,h]; q=np.concatenate([p+[i*w,j*h] for i in(-1,0,1) for j in(-1,0,1)]); from scipy.spatial import cKDTree
    x,y=grid(w,h); d,i=cKDTree(q).query(np.stack([x.ravel(),y.ravel()],1),k=2); s=np.sqrt(w*h/n); return (d[:,0]/s).reshape(h,w).astype(np.float32),(d[:,1]/s).reshape(h,w).astype(np.float32),(i[:,0]%n).reshape(h,w)
# ---- shapes: signed distance, negative inside
def sd_rr(x,y,cx,cy,hw,hh,r): qx=np.abs(x-cx)-hw+r; qy=np.abs(y-cy)-hh+r; return np.hypot(np.maximum(qx,0),np.maximum(qy,0))+np.minimum(np.maximum(qx,qy),0)-r
def sd_c(x,y,cx,cy,r): return np.hypot(x-cx,y-cy)-r
def sd_poly(w,h,pts):
    k=4; im=Image.new('L',(w*k,h*k)); ImageDraw.Draw(im).polygon([(a*k,b*k) for a,b in pts],fill=255); return sd_mask(np.asarray(im.resize((w,h),Image.LANCZOS))/255.)
def sd_mask(m): a=m>.5; d=edt(~a)-edt(a); return (d+np.where(a,.5,-.5)-(m-.5)*(np.abs(d)<1.5)).astype(np.float32)
def dome(d,r,h): """half-round bead of radius r centred on d=0""" ; return h*np.sqrt(np.clip(1-(d/r)**2,0,1))
def bevel(d,w,h): """raised plate: d<0 inside""" ; t=np.clip(-d/w,0,1); return h*np.sin(t*np.pi/2)
def stroke(x,y,pts,rad,h):
    """raised round tendril through points, radius per point; returns height and distance field"""
    P=np.array(pts,np.float32); n=len(P); t=np.linspace(0,n-1,max(24,n*14)); from scipy.interpolate import make_interp_spline
    k=min(3,n-1); C=make_interp_spline(np.arange(n),P,k=k)(t); R=np.interp(t,np.arange(n),rad if np.ndim(rad) else [rad]*n); H=np.zeros_like(x); 
    for (cx,cy),r in zip(C,R):
        x0,x1,y0,y1=[int(v) for v in (max(0,cx-r-2),min(x.shape[1],cx+r+2),max(0,cy-r-2),min(x.shape[0],cy+r+2))]
        if x1<=x0 or y1<=y0: continue
        s=np.s_[y0:y1,x0:x1]; d=np.hypot(x[s]-cx,y[s]-cy); H[s]=np.maximum(H[s],h*r*np.sqrt(np.clip(1-(d/r)**2,0,1)))
    return H
def barnacle(H,x,y,cx,cy,r,h,seed=0):
    d=np.hypot(x-cx,y-cy); a=np.arctan2(y-cy,x-cx); rr=r*(1+.1*np.sin(a*7+seed)+.05*np.sin(a*13+seed*2)); q=d/rr; c=h*r*np.clip(1-q,0,1)**.7*1.5*(1+.16*np.sin(a*11+seed)); cr=np.where(q<.42,h*r*.35*q/.42+h*r*.2,9e9); b=np.minimum(c,cr); m=q<1; H[m]=np.maximum(H[m]+b[m]*.9,H[m]); return m&(q<.98)
# ---- light
def normals(H,k=1.): gy,gx=np.gradient(H*k); n=np.stack([-gx,-gy,np.ones_like(H)],-1); return n/np.linalg.norm(n,axis=-1,keepdims=True)
def nz(v): v=np.array(v,np.float32); return v/np.linalg.norm(v)
KEY=nz((-.55,-.72,.62)); RIM=nz((.8,.62,.25)); KICK=nz((-.5,.85,.3)); HALF=nz((-.3,-.42,1))
def env(n):
    """studio reflection for metals: softbox, cold rim card, dark floor"""
    r=2*n[...,2:3]*n-np.array([0,0,1],np.float32); k=(r*KEY).sum(-1); c=(r*RIM).sum(-1); q=(r*KICK).sum(-1); up=-r[...,1]
    e=np.zeros(r.shape,np.float32); e+=np.array([.10,.17,.20])*(1+up[...,None]*.9)+.03
    e+=np.array([1.0,.86,.62])*(ss(.35,.95,k)*.85+ss(.88,.985,k)*1.5)[...,None]; e+=np.array([.25,.85,1.0])*(ss(.55,.95,c)*.6)[...,None]; e+=np.array([1.0,.42,.3])*(ss(.7,.98,q)*.25)[...,None]; return e
def diff(n): return np.array([1.0,.9,.74])*(np.clip((n*KEY).sum(-1),0,1)[...,None])*1.0+np.array([.2,.62,.78])*(np.clip((n*RIM).sum(-1),0,1)[...,None])*.42+np.array([.13,.2,.23])*(1.1-.3*n[...,1:2])
def ao(H,rs=(3,8,20),k=1.): o=np.zeros_like(H); 
def cavity(H,r): return H-gf(H,r)
def shadow(H,ang=(-.6,-.78),steps=14,step=1.6,slope=.75):
    """soft cast shadow marched toward the key light"""
    y,x=np.mgrid[0:H.shape[0],0:H.shape[1]].astype(np.float32); m=np.zeros_like(H)
    for i in range(1,steps+1): s=map_coordinates(H,[y+ang[1]*i*step,x+ang[0]*i*step],order=1,mode='nearest'); m=np.maximum(m,(s-H-i*step*slope)/(i*step*.7+1.5))
    return 1-np.clip(gf(m,1.),0,1)
GOLD=np.array([1.0,.76,.42]); BRONZE=np.array([.74,.5,.3]); IRON=np.array([.5,.57,.6]); SILVER=np.array([.86,.9,.9]); VERD=np.array([.20,.52,.46]); VERD2=np.array([.45,.76,.66]); RUST=np.array([.42,.2,.11])
def metal(H,base=GOLD,patina=.5,seed=1,k=1.,rough=.35,verd=VERD,verd2=VERD2,noise_s=60,wear=1.,grit=.35):
    """cast metal with corrosion in the low places and bright worn edges"""
    h,w=H.shape; n1=fbm(w,h,noise_s,5,seed); n2=fbm(w,h,max(4,noise_s/9),4,seed+7); fine=fbm(w,h,5,3,seed+3)
    Hd=H+(n2-.5)*grit*2.2+(fine-.5)*grit*1.3; n=normals(Hd,k); ns=normals(gf(Hd,1.2),k); e=lerp(env(n),env(ns),rough); cv=cavity(H,6); cv2=cavity(H,2.2); s=max(1e-3,np.percentile(np.abs(cv),97)); s2=max(1e-3,np.percentile(np.abs(cv2),97))
    pit=np.clip(-cv/s,0,1); edge=np.clip(cv2/s2,0,1)
    pm=ss(.42,.72,n1*.62+n2*.38+pit*.42-edge*.35*wear+(patina-.5)*.9)[...,None]
    met=e*base*(.8+.4*n1[...,None]); met=met*(1+edge[...,None]*.55*wear)
    vc=lerp(verd,verd2,ss(.35,.8,n2*.7+edge*.4)[...,None]); ver=diff(n)*vc*1.05+env(n)*.05
    c=lerp(met,ver,pm); A=1-.72*pit[...,None]*np.array([.92,.86,.82]); sh=shadow(H)[...,None]; return c*A*lerp(np.array([.34,.42,.46]),1,sh)
def matte(H,col,k=1.,grit=.4,seed=2,var=.35,gloss=.15,tile=False):
    h,w=H.shape; n1=fbm(w,h,70,5,seed); f=fbm(w,h,6,3,seed+1); n=normals(H+(f-.5)*grit*2,k); d=diff(n); sp=np.clip((n*HALF).sum(-1),0,1)**60; cv=cavity(H,6); s=max(1e-3,np.percentile(np.abs(cv),97)); return (d*col*(1-var/2+var*n1[...,None])+sp[...,None]*np.array([1,.93,.8])*gloss)*(1-.6*np.clip(-cv/s,0,1)[...,None])*lerp(.45,1,shadow(H)[...,None])
def tone(c): c=np.clip(c,0,None); c=c*(1+c/6.25)/(1+c*.72)*1.22; return np.clip(c,0,1)**(1/1.55)
def over(dst,da,src,a):
    a=np.clip(a,0,1)[...,None]; da=da[...,None]; oa=a+da*(1-a); return np.where(oa>0,(src*a+dst*da*(1-a))/np.maximum(oa,1e-6),0),oa[...,0]
def save(name,rgb,a=None,size=None,q=88,tm=True,sharp=.35):
    c=tone(rgb) if tm else np.clip(rgb,0,1); im=(c*255+.5).astype(np.uint8); 
    if a is not None: im=np.dstack([im,(np.clip(a,0,1)*255+.5).astype(np.uint8)])
    im=Image.fromarray(im)
    if size:
        if a is not None: p=np.asarray(im).astype(np.float32); p[...,:3]*=p[...,3:]/255; ims=[Image.fromarray(p[...,i]).resize(size,Image.LANCZOS) for i in range(4)]; p=np.stack([np.asarray(z) for z in ims],-1); al=np.clip(p[...,3:],1e-3,255); p[...,:3]=p[...,:3]/al*255; im=Image.fromarray(np.clip(p,0,255).astype(np.uint8),'RGBA')
        else: im=im.resize(size,Image.LANCZOS)
    if sharp:
        from PIL import ImageFilter; al=im.split()[-1] if im.mode=='RGBA' else None; b=im.convert('RGB').filter(ImageFilter.UnsharpMask(1.1,int(sharp*100),1)); im=b if al is None else Image.merge('RGBA',(*b.split(),al))
    im.save(AST+name+'.webp',quality=q,method=6,alpha_quality=92); return im

def cabochon(d,R,col,seed=0):
    """polished stone from a radial distance field"""
    g=hexc(col)**2.2; q=np.clip(d/R,0,1); h=np.sqrt(1-q*q*.96)*R*1.05; n=normals(h); sp=np.clip((n*KEY).sum(-1),0,1); low=np.clip(n[...,1]*.75+n[...,0]*.5+.12,0,1)
    return g*(.16+1.7*low[...,None]**1.3)+np.array([1,.95,.85])*(sp**30*1.6+ss(.8,.86,sp)*.25)[...,None]+np.array([.2,.7,.9])*(q**6*.25)[...,None]
