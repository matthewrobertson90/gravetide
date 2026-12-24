"""Dot's head, sculpted as a smooth distance field and meshed with surface nets. No bpy here: writes face.npz (verts, quads, colour).
Units: head about 2.4 tall, faces -Y, +X is picture right. Every feature is a named volume, so a likeness note is a one-number change."""
import numpy as np, sys
H=float(sys.argv[1]) if len(sys.argv)>1 else .014
ax=[np.arange(a,b,H,dtype=np.float32) for a,b in ((-1.02,1.02),(-1.42,.95),(-1.75,1.25))]
X,Y,Z=np.meshgrid(*ax,indexing='ij'); S=np.abs(X)
def smin(a,b,k): h=np.maximum(k-np.abs(a-b),0)/k; return np.minimum(a,b)-h*h*k*.25
def smax(a,b,k): return -smin(-a,-b,k)
def ell(c,r,x=None):
    x=S if x is None else x; q=[(x-c[0])/r[0],(Y-c[1])/r[1],(Z-c[2])/r[2]]; k0=np.sqrt(sum(a*a for a in q)); k1=np.sqrt(sum((a/b)**2 for a,b in zip(q,r)))+1e-6; return k0*(k0-1)/k1
def cap(a,b,ra,rb,x=None):
    x=S if x is None else x; a=np.array(a,np.float32); b=np.array(b,np.float32); d=b-a; t=np.clip(((x-a[0])*d[0]+(Y-a[1])*d[1]+(Z-a[2])*d[2])/(d@d),0,1); return np.sqrt((x-a[0]-t*d[0])**2+(Y-a[1]-t*d[1])**2+(Z-a[2]-t*d[2])**2)-(ra+(rb-ra)*t)
def poly(P,R,x=None,k=.03):
    d=None
    for i in range(len(P)-1): q=cap(P[i],P[i+1],R[i],R[i+1],x); d=q if d is None else smin(d,q,k)
    return d
def cr(P,n=14):
    P=np.array(P,float); Q=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]); o=[]
    for t in np.linspace(0,len(P)-1-1e-6,n): i=int(t); f=t-i; a,b,c,d=Q[i:i+4]; o.append(.5*(2*b+(c-a)*f+(2*a-5*b+4*c-d)*f*f+(3*b-3*c+d-a)*f**3))
    return np.array(o)
def line(P,x=None,n=12):
    """front-view distance to a drawn stroke, and how far along it"""
    x=S if x is None else x; P=cr(P,n); D=np.full(X[:,0,:].shape,9,np.float32); T=np.zeros_like(D); x=x[:,0,:]; z=Z[:,0,:]
    for i in range(len(P)-1):
        a,b=P[i],P[i+1]; d=b-a; t=np.clip(((x-a[0])*d[0]+(z-a[1])*d[1])/(d@d),0,1); q=np.hypot(x-a[0]-t*d[0],z-a[1]-t*d[1]); m=q<D; D=np.where(m,q,D); T=np.where(m,(i+t)/(len(P)-1),T)
    return D[:,None,:],T[:,None,:]
FR=1/(1+np.exp((Y+.45)*18))
def groove(d,P,dep,w,x=None,taper=1):
    D,T=line(P,x); f=np.sin(np.pi*np.clip(T*.92+.06,0,1))**taper; return d+dep*f*np.exp(-(D/w)**2)*FR
def ridge(d,P,h,w,x=None): return groove(d,P,-h,w,x)
# ---- big forms
d=ell((0,.12,.3),(.8,.92,.88)); d=smin(d,ell((0,-.28,-.22),(.66,.58,.74)),.25)
d=smin(d,ell((0,-.32,-.68),(.43,.44,.36)),.25); d=smin(d,ell((0,-.68,-.91),(.15,.15,.13)),.22)     # jaw, chin
d=smin(d,ell((.36,-.34,-.68),(.2,.28,.2)),.22)                                                      # soft jowl
d=smin(d,cap((0,.12,-1.0),(0,.22,-1.9),.42,.46),.2)                                              # neck
d=smin(d,ell((.41,-.63,-.16),(.27,.22,.20)),.2)                                                     # cheek apples, pushed up by the smile
d=smin(d,poly([(0,-.82,.33),(.2,-.87,.36),(.42,-.8,.37),(.62,-.55,.26)],[.04,.04,.04,.04]),.16)    # brow
d=smax(d,-ell((.33,-.99,.12),(.21,.2,.13)),.16)                                                  # sockets
d=smin(d,ell((0,-.74,-.56),(.31,.2,.22)),.16)                                                    # muzzle
# ---- nose: strong, a bump on the bridge, broad soft tip
d=smin(d,poly([(0,-.83,.24),(0,-.98,.03),(0,-1.07,-.14),(0,-1.11,-.26)],[.06,.085,.088,.095],None,.08),.1)
d=smin(d,ell((0,-1.115,-.275),(.115,.115,.105)),.07); d=smin(d,ell((.12,-.97,-.30),(.085,.12,.08)),.05)
d=smax(d,-ell((.068,-1.04,-.39),(.04,.07,.032)),.035)
# ---- eyes
E=(.32,-.63,.1); R=.19
d=smin(d,ell(E,(R+.045,)*3),.05)
d=smin(d,poly([(.15,-.82,.255),(.33,-.865,.24),(.54,-.68,.11)],[.035,.065,.06]),.07)              # hooded upper lid
d=smin(d,poly([(.17,-.79,-.015),(.33,-.84,-.05),(.5,-.72,.01)],[.022,.03,.022]),.07)               # lower lid roll
u=(S-E[0]); w=.18; q=np.clip(1-(u/w)**2,-3,1); zc=E[2]+.0+u*.06-.012; zu=zc+.063*q; zl=zc+.012*q; f=np.maximum(zl-Z,Z-zu); f=np.maximum(f,Y+.5); d=smax(d,-f,.018)
LID=np.minimum(np.abs(Z-zu),9)
d=groove(d,[(.16,.17),(.3,.235),(.5,.14)],.02,.018); d=groove(d,[(.17,-.045),(.33,-.115),(.52,-.05)],.022,.022)
for a,b in (((.53,.13),(.68,.2)),((.545,.09),(.72,.09)),((.53,.045),(.69,-.03))): d=groove(d,[a,((a[0]+b[0])/2,(a[1]+b[1])/2+.012),b],.045,.018)
# ---- mouth: closed, corners up, a touch more on her right (picture left)
ms=lambda x:-.62+.125*np.clip(np.abs(x)/.29,0,1.15)**1.9-.006*x
mx=np.linspace(-.255,.255,9); up=[(x,-.93+.5*x*x,ms(x)+.036+.012*np.cos(x*9)) for x in mx]; lo=[(x,-.925+.55*x*x,ms(x)-.058+.03*abs(x)/.3) for x in mx]
rr=[.018+.034*(1-(x/.256)**2) for x in mx]; d=smin(d,poly(up,rr,X),.05); d=smin(d,poly(lo,[r*1.25 for r in rr],X),.05)
d=groove(d,[(x,ms(x)) for x in np.linspace(-.29,.29,9)],.05,.016,X,.5)
d=smin(d,ell((.40,-.64,-.50),(.1,.09,.12)),.1); d=groove(d,[(.315,-.42),(.345,-.50),(.33,-.58)],.03,.025)   # corner pinch
d=groove(d,[(.17,-.25),(.29,-.36),(.42,-.5),(.43,-.62)],.05,.034)                                # smile fold
d=groove(d,[(0,-.45),(0,-.55)],.018,.03,X); d=groove(d,[(-.18,-.79),(0,-.76),(.18,-.79)],.03,.05,X)  # philtrum, chin crease
for z0,k in ((.46,.02),(.56,.022),(.67,.02)): d=groove(d,[(-.45,z0-.03),(-.2,z0+.02),(0,z0),(.22,z0+.025),(.47,z0-.02)],k,.02,X)
d=groove(d,[(-.09,.2),(0,.17),(.09,.2)],.012,.02,X)
d=groove(d,[(.56,-.2),(.6,-.42),(.52,-.66)],.018,.03); d=groove(d,[(.62,-.12),(.7,-.3),(.68,-.5)],.008,.025)
# ---- surface nets
def nets(D):
    s=D<0; nx,ny,nz=D.shape; c=np.zeros((nx-1,ny-1,nz-1),np.int8); off=[(i,j,k) for i in (0,1) for j in (0,1) for k in (0,1)]
    g=lambda A,o:A[o[0]:nx-1+o[0],o[1]:ny-1+o[1],o[2]:nz-1+o[2]]
    for o in off: c+=g(s,o)
    I=np.argwhere((c>0)&(c<8)); V=np.zeros((len(I),3),np.float32); n=np.zeros(len(I),np.float32); val={o:D[I[:,0]+o[0],I[:,1]+o[1],I[:,2]+o[2]] for o in off}
    for a in off:
        for e in range(3):
            if a[e]: continue
            b=list(a); b[e]=1; b=tuple(b); va,vb=val[a],val[b]; m=(va<0)!=(vb<0); t=np.where(m,va/np.where(m,va-vb,1),0); p=np.array(a,np.float32)+np.zeros((len(I),3),np.float32); p[:,e]+=t; V+=p*m[:,None]; n+=m
    V=(I+V/n[:,None])*H+np.array([a[0] for a in ax]); id_=np.full(c.shape,-1,np.int32); id_[tuple(I.T)]=np.arange(len(I)); F=[]
    for e in range(3):
        o1,o2=[(1,2),(2,0),(0,1)][e]; sl=[slice(None)]*3; A=s[tuple(slice(0,-1) if i==e else slice(None) for i in range(3))]; B=s[tuple(slice(1,None) if i==e else slice(None) for i in range(3))]; J=np.argwhere(A!=B); J=J[(J[:,o1]>0)&(J[:,o2]>0)&(J[:,o1]<D.shape[o1]-1)&(J[:,o2]<D.shape[o2]-1)]; fl=A[tuple(J.T)]
        def at(p,q): K=J.copy(); K[:,o1]-=p; K[:,o2]-=q; return id_[tuple(K.T)]
        Q=np.stack([at(1,1),at(0,1),at(0,0),at(1,0)],1); Q[~fl]=Q[~fl][:,::-1]; F.append(Q)
    F=np.vstack(F); return V,F[(F>=0).all(1)]
nn=lambda sc,sd:sum(np.interp(((X*a+Y*b+Z*c)*sc+sd*i).ravel()%64,np.arange(65),np.random.RandomState(sd*31+i).rand(65)).reshape(X.shape).astype(np.float32) for i,(a,b,c) in enumerate(((.8,.3,.5),(-.6,.5,.7),(.3,-.7,.6),(.5,.6,-.8))))/4
d+=.016*(nn(7,3)-.5)+.010*(nn(17,5)-.5)                                                          # hand of the modeller, not a machine
V,F=nets(d)
# ---- skin colour, painted by place: warm brown, ruddy nose, cheeks and lips, dark lash line, weather spots
x,y,z=V.T; s=np.abs(x); g=lambda cx,cz,rx,rz:np.exp(-((s-cx)/rx)**2-((z-cz)/rz)**2)*(y<-.4)
def hx(h): c=np.array([int(h[i:i+2],16)/255 for i in (1,3,5)]); return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
C=np.tile(hx('#8c6147'),(len(V),1)); mixc=lambda C,h,a:C*(1-a[:,None])+hx(h)*a[:,None]
C=mixc(C,'#64412f',np.clip(g(.33,.14,.24,.13)*.55,0,1)); C=mixc(C,'#a05546',np.clip(g(.45,-.2,.2,.17)*.5+g(0,-.29,.15,.11)*.45,0,1)); C=mixc(C,'#b08763',np.clip(g(0,.6,.5,.2)*.35+g(0,-1,.18,.12)*.3+g(0,0,.06,.18)*.35,0,1))
zm=ms(x); lip=np.exp(-((z-zm+.01)/.062)**2)*(s<.255)*np.clip(1-(s/.26)**4,0,1)*(y<-.7); C=mixc(C,'#8c4540',np.clip(lip*.8,0,1)); C=mixc(C,'#4a1e18',np.exp(-((z-zm)/.014)**2)*(s<.29)*(y<-.6)*.75)
u=s-E[0]; q=np.clip(1-(u/w)**2,-3,1); zc=E[2]+u*.06-.012; zu=zc+.063*q; zl=zc+.012*q; fr=(y<-.62)*(np.abs(u)<w+.02); C=mixc(C,'#1c0f0c',np.clip(np.exp(-((z-zu-.006)/.016)**2)*fr*1.0,0,1)); C=mixc(C,'#8a4434',np.exp(-((z-zl)/.014)**2)*fr*.6)
rs=np.random.RandomState(8)                                                                      # freckles and weather spots
for i in range(130):
    cxx=rs.normal(0,.36); czz=rs.normal(-.12,.2); r=rs.uniform(.009,.021); C=mixc(C,'#4a2c1e',np.exp(-((x-cxx)**2+(z-czz)**2)/r**2)*(y<-.45)*rs.uniform(.25,.7))
np.savez_compressed('/tmp/dot/face.npz',v=V.astype(np.float32),f=F.astype(np.int32),c=C.astype(np.float32)); print(len(V),len(F),V.min(0),V.max(0))
