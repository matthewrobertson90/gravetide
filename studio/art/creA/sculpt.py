"""SDF sculpting + numpy vertex painting on top of kit"""
import sys; sys.path.insert(0,'/home/claude/studio')
from kit import *
import kit, numpy as np, time
from skimage.measure import marching_cubes
from PIL import Image, ImageFilter
V=lambda *a: np.array(a,dtype=float)
def lin(h): return np.array(rgb(h)[:3])
def nz(v): v=np.asarray(v,float); return v/(np.linalg.norm(v)+1e-9)
# ---- vector noise
def _hash(ix,iy,iz,s):
    h=(ix*374761393+iy*668265263+iz*2147483647*3+s*1274126177)&0xffffffff; h=((h^(h>>13))*1274126177)&0xffffffff; h=((h^(h>>16))*2246822519)&0xffffffff; return ((h^(h>>15))&0xffffff)/0xffffff
def vn(P,s=0):
    i=np.floor(P).astype(np.int64); f=P-i; f=f*f*f*(f*(f*6-15)+10); r=0
    for a in (0,1):
        for b in (0,1):
            for c in (0,1): r=r+_hash(i[:,0]+a,i[:,1]+b,i[:,2]+c,s)*(f[:,0] if a else 1-f[:,0])*(f[:,1] if b else 1-f[:,1])*(f[:,2] if c else 1-f[:,2])
    return r
def fbm(P,scale=3,o=5,s=0,ridge=False,g=.5):
    P=np.asarray(P,float)*scale; a=1;t=0;r=0
    for k in range(o):
        n=vn(P+k*17.3,s+k); n=1-abs(n*2-1) if ridge else n; r=r+n*a; t+=a; a*=g; P=P*2.03
    return r/t
def worley(P,scale=8,s=0):
    P=np.asarray(P,float)*scale; i=np.floor(P).astype(np.int64); d1=np.full(len(P),9.); d2=d1.copy()
    for a in (-1,0,1):
        for b in (-1,0,1):
            for c in (-1,0,1):
                q=i+np.array([a,b,c]); o=np.stack([_hash(q[:,0],q[:,1],q[:,2],s+k) for k in range(3)],1); d=np.linalg.norm(q+o-P,axis=1); m=d<d1; d2=np.where(m,d1,np.minimum(d2,d)); d1=np.where(m,d,d1)
    return d1,d2
def ss(a,b,x): t=np.clip((x-a)/(b-a+1e-12),0,1); return t*t*(3-2*t)
def rotm(e): return np.array(Euler(e).to_matrix())
# ---- field
class SDF:
    def __init__(s): s.p=[]
    def _a(s,kind,lo,hi,fn,k,op): s.p.append((np.array(lo),np.array(hi),fn,k,op)); return s
    def ell(s,p,r,rot=(0,0,0),k=.05,op='u'):
        p=V(*p); r=np.array((r,)*3 if np.isscalar(r) else r,float); M=rotm(rot).T; R=r.max()
        def fn(X): q=(X-p)@M.T; k0=np.linalg.norm(q/r,axis=-1); k1=np.linalg.norm(q/(r*r),axis=-1); return np.where(k0<1e-4,-r.min(),k0*(k0-1)/(k1+1e-9))
        return s._a('e',p-R,p+R,fn,k,op)
    def cap(s,a,b,ra,rb=None,k=.04,op='u',fib=0,amp=0,flat=None):
        a=V(*a);b=V(*b); rb=ra if rb is None else rb; d=b-a; L=d@d+1e-12; R=max(ra,rb); w=nz(d); u=nz(np.cross(w,(0.31,.2,.93) if abs(w[2])<.9 else (1,.1,0))); v=np.cross(w,u)
        def fn(X):
            q=X-a; t=np.clip(q@d/L,0,1); e=q-t[...,None]*d; r=ra+(rb-ra)*t
            if fib: th=np.arctan2(e@v,e@u); r=r+amp*(np.abs(np.cos(th*fib/2+t*1.2))-.6)*np.sin(np.pi*t)**.5
            return np.linalg.norm(e,axis=-1)-r
        return s._a('c',np.minimum(a,b)-R-amp,np.maximum(a,b)+R+amp,fn,k,op)
    def chain(s,P,R,k=.04,op='u',n=None,fib=0,amp=0):
        P=curve(P,n or max(6,len(P)*4)); R=np.interp(np.linspace(0,1,len(P)),np.linspace(0,1,len(R)),R) if not np.isscalar(R) else [R]*len(P)
        for i in range(len(P)-1): s.cap(P[i],P[i+1],R[i],R[i+1],k if i==0 else min(k,.02),op)
        return s
    def box(s,p,h,rot=(0,0,0),r=.02,k=.02,op='u'):
        p=V(*p);h=V(*h);M=rotm(rot).T;R=np.linalg.norm(h)+r
        def fn(X): q=np.abs((X-p)@M.T)-h; return np.linalg.norm(np.maximum(q,0),axis=-1)+np.minimum(q.max(-1),0)-r
        return s._a('b',p-R,p+R,fn,k,op)
    def mesh(s,vox=.012,m=None):
        U=[q for q in s.p if q[4]=='u']; lo=np.min([q[0] for q in U],0)-.08; hi=np.max([q[1] for q in U],0)+.08; n=np.ceil((hi-lo)/vox).astype(int)+1; G=np.full(n,.5,np.float32)
        ax=[lo[i]+np.arange(n[i])*vox for i in range(3)]
        for a,b,fn,k,op in s.p:
            mg=k+3*vox; i0=np.clip(np.floor((a-mg-lo)/vox).astype(int),0,n-1); i1=np.clip(np.ceil((b+mg-lo)/vox).astype(int)+1,1,n)
            if (i1<=i0).any(): continue
            sl=tuple(slice(i0[j],i1[j]) for j in range(3)); X=np.stack(np.meshgrid(*[ax[j][sl[j]] for j in range(3)],indexing='ij'),-1); d=fn(X); g=G[sl]
            if op=='u': h=np.maximum(k-np.abs(g-d),0)/k; G[sl]=np.minimum(g,d)-h*h*k*.25
            else: d=-d; h=np.maximum(k-np.abs(g-d),0)/k; G[sl]=np.maximum(g,d)+h*h*k*.25
        s.G,s.lo,s.vx=G,lo,vox; v,f,nn,_=marching_cubes(G,0,spacing=(vox,)*3); return mk(v+lo,f,m)
def curve(P,n):
    P=np.array(P,float)
    if len(P)==2: t=np.linspace(0,1,n)[:,None]; return P[0]*(1-t)+P[1]*t
    Q=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]); out=[]
    for u in np.linspace(0,len(P)-1-1e-6,n): i=int(u); t=u-i; a,b,c,d=Q[i:i+4]; out.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return np.array(out)
def mk(v,f,m=None,smooth=True):
    v=np.asarray(v,np.float32); f=np.asarray(f); me=bpy.data.meshes.new('m'); w=f.shape[1]; me.vertices.add(len(v)); me.vertices.foreach_set('co',v.ravel()); me.loops.add(f.size); me.loops.foreach_set('vertex_index',f.ravel().astype(np.int32)); me.polygons.add(len(f)); me.polygons.foreach_set('loop_start',np.arange(0,f.size,w,dtype=np.int32)); me.update(calc_edges=True); me.validate()
    o=bpy.data.objects.new('m',me); bpy.context.collection.objects.link(o); me.polygons.foreach_set('use_smooth',np.full(len(me.polygons),smooth))
    if m: me.materials.append(m)
    return o
def co(o): v=np.empty(len(o.data.vertices)*3,np.float32); o.data.vertices.foreach_get('co',v); return v.reshape(-1,3).astype(float)
def nr(o): v=np.empty(len(o.data.vertices)*3,np.float32); o.data.vertices.foreach_get('normal',v); return v.reshape(-1,3).astype(float)
def setco(o,v): o.data.vertices.foreach_set('co',v.astype(np.float32).ravel()); o.data.update()
def disp(o,fn): v=co(o); setco(o,v+nr(o)*np.asarray(fn(v))[:,None]); return o
def curv(o,it=2):
    v=co(o); e=np.empty(len(o.data.edges)*2,np.int32); o.data.edges.foreach_get('vertices',e); e=e.reshape(-1,2); n=len(v); a=np.r_[e[:,0],e[:,1]]; b=np.r_[e[:,1],e[:,0]]; c=np.maximum(np.bincount(a,minlength=n),1); av=lambda x: np.stack([np.bincount(a,x[b,i],n)/c for i in range(x.shape[1])],1)
    w=v
    for _ in range(it): w=av(w)
    k=((v-w)*nr(o)).sum(1)[:,None]
    k=av(av(k))[:,0]; return k/(np.std(k)+1e-9)
# ---- paint
def dress(o,c1,c2,m,c3=None,scale=4,s=0,edge=.5,cav=.75,salt=0,saltc='#a9bdb0',grime=0,grz=.7,it=3,paint=None,spots=0,contrast=.16):
    """c1 lit colour, c2 mottling, c3 stain; edge wear, cavity dark, salt on upfacing, grime rising from the ground"""
    v=co(o); n=nr(o); f=fbm(v,scale,5,s); t=ss(.5-contrast,.5+contrast,f)[:,None]; C=lin(c1)*t+lin(c2)*(1-t)
    if c3: t=ss(.52,.68,fbm(v,scale*.55,4,s+9))[:,None]; C=C*(1-t)+lin(c3)*t
    if spots: d,_=worley(v+fbm(v,9,2,s)[:,None]*.05,scale*3.5,s); t=(ss(.33,.18,d)*spots)[:,None]; C=C*(1-t*.7)
    C=C*(.72+.56*fbm(v,38,3,s+5))[:,None]; d_=ss(.6,.7,fbm(v,13,4,s+21))[:,None]*.45; C=C*(1-d_*np.array([1,.85,.8]))
    if paint: C=paint(v,n,C)
    k=curv(o,it); C=C*(1+edge*ss(.3,2.2,k)[:,None])*(1-cav*ss(.2,2.0,-k)[:,None]*np.array([1,.88,.84]))
    if salt: t=(salt*ss(.25,.85,n[:,2])*ss(.42,.62,fbm(v,scale*2.5,5,s+3)))[:,None]; C=C*(1-t)+lin(saltc)*t
    if grime: t=(grime*ss(grz,0,v[:,2]+.25*(fbm(v,5,3,s)-.5)))[:,None]; C=C*(1-t)+lin('#0d2b2a')*t
    return setcol(o,np.clip(C,0,1.2),m)
def setcol(o,C,m): a=o.data.color_attributes.new('col','FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.c_[C,np.ones(len(C))].astype(np.float32).ravel()); o.data.materials.clear(); o.data.materials.append(m); return o
def pm(name,rough=.5,metal=0,coat=0,sss=0,bump=.3,bs=40,ao=.12,emit=0,spec=.5,sheen=0,radius=(.4,.15,.1)):
    m=bpy.data.materials.new(name); m.use_nodes=True; N=m.node_tree.nodes;L=m.node_tree.links;p=N['Principled BSDF']; at=N.new('ShaderNodeAttribute'); at.attribute_name='col'; A=N.new('ShaderNodeAmbientOcclusion'); A.samples=6; A.inputs['Distance'].default_value=ao; r=N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.15; r.color_ramp.elements[0].color=(.05,.11,.13,1); r.color_ramp.elements[1].position=.85; r.color_ramp.elements[1].color=(1,1,1,1); L.new(A.outputs['AO'],r.inputs[0])
    x=N.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type='MULTIPLY'; x.inputs[0].default_value=.92; L.new(at.outputs['Color'],x.inputs[6]); L.new(r.outputs[0],x.inputs[7]); L.new(x.outputs[2],p.inputs['Base Color'])
    tc=N.new('ShaderNodeTexCoord'); n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=bs; n.inputs['Detail'].default_value=5; L.new(tc.outputs['Object'],n.inputs['Vector']); b=N.new('ShaderNodeBump'); b.inputs['Strength'].default_value=bump; b.inputs['Distance'].default_value=.02; L.new(n.outputs['Fac'],b.inputs['Height']); L.new(b.outputs[0],p.inputs['Normal'])
    n3=N.new('ShaderNodeTexNoise'); n3.inputs['Scale'].default_value=7; n3.inputs['Detail'].default_value=4; L.new(tc.outputs['Object'],n3.inputs['Vector']); mr=N.new('ShaderNodeMapRange'); mr.inputs[1].default_value=.35; mr.inputs[2].default_value=.65; mr.inputs[3].default_value=max(.05,rough-.2); mr.inputs[4].default_value=min(1,rough+.15); L.new(n3.outputs['Fac'],mr.inputs[0]); L.new(mr.outputs[0],p.inputs['Roughness'])
    p.inputs['Metallic'].default_value=metal; p.inputs['Coat Weight'].default_value=coat; p.inputs['Coat Roughness'].default_value=.15; p.inputs['Specular IOR Level'].default_value=spec
    if sss: p.inputs['Subsurface Weight'].default_value=sss; p.inputs['Subsurface Radius'].default_value=radius; p.inputs['Subsurface Scale'].default_value=.12
    if emit: L.new(at.outputs['Color'],p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value=emit
    return m
class Mats:
    def __init__(s):
        s.skin=pm('skin',.46,coat=.28,sss=.1,bump=.6,bs=42); s.wet=pm('wet',.34,coat=.7,sss=.08,bump=.5,bs=48); s.bone=pm('bone',.5,coat=.25,sss=.05,bump=.5,bs=46); s.cloth=pm('cloth',.8,bump=.35,bs=120,coat=.12,ao=.2); s.iron=pm('iron',.42,metal=.75,bump=.5,bs=45); s.barn=pm('barn',.7,bump=.4,bs=90,ao=.06); s.kelp=pm('kelp',.3,coat=.8,bump=.2,bs=60); s.rope=pm('rope',.8,bump=.4,bs=150,ao=.05); s.wood=pm('wood',.65,bump=.5,bs=50); s.eye=None
# ---- props
def sweep(P,R,m=None,n=40,seg=14,flat=1,up=(0,0,1),cap=True,ridg=0,rn=0):
    """tapered tube through P; ridg/rn rings (horn growth), flat squashes one axis"""
    C=curve(P,n); R=np.interp(np.linspace(0,1,n),np.linspace(0,1,len(R)),R) if not np.isscalar(R) else np.full(n,R); T=np.gradient(C,axis=0); v=[]; u=nz(np.cross(T[0],up)+1e-6)
    for i in range(n):
        t=nz(T[i]); u=nz(u-t*(u@t)); w=np.cross(t,u); r=R[i]*(1+ridg*np.sin(i/n*rn*2*np.pi)); th=np.linspace(0,2*np.pi,seg,endpoint=False); v.append(C[i]+r*(np.cos(th)[:,None]*u+flat*np.sin(th)[:,None]*w))
    v=np.vstack(v+[C[:1],C[-1:]]); f=[(i*seg+j,i*seg+(j+1)%seg,(i+1)*seg+(j+1)%seg,(i+1)*seg+j) for i in range(n-1) for j in range(seg)]
    f=[(a,b,c) for a,b,c,d in f]+[(a,c,d) for a,b,c,d in f]+[(n*seg,(j+1)%seg,j) for j in range(seg)]+[(n*seg+1,(n-1)*seg+j,(n-1)*seg+(j+1)%seg) for j in range(seg)]; return mk(v,np.array(f),m)
def joinall(L):
    if len(L)==1: return L[0]
    V0=[];F0=[];b=0
    for o in L:
        v=co(o); o.data.calc_loop_triangles(); t=np.empty(len(o.data.loop_triangles)*3,np.int32); o.data.loop_triangles.foreach_get('vertices',t); V0.append(v);F0.append(t.reshape(-1,3)+b); b+=len(v); bpy.data.objects.remove(o)
    return mk(np.vstack(V0),np.vstack(F0))
def rope(P,r=.02,tw=14,n=None,closed=False):
    C0=curve(P,60); L=np.linalg.norm(np.diff(C0,axis=0),axis=1).sum(); n=n or int(max(24,L/r*1.6)); C=curve(P,n); T=np.gradient(C,axis=0); out=[]; u=nz(np.cross(T[0],(0.1,.3,1))); U=[]
    for i in range(n): t=nz(T[i]); u=nz(u-t*(u@t)); U.append((u,np.cross(t,u)))
    for k in range(3):
        a=np.linspace(0,L/r*.55,n)+k*2.094; out.append(sweep([C[i]+r*.55*(np.cos(a[i])*U[i][0]+np.sin(a[i])*U[i][1]) for i in range(n)],r*.62,None,n,7))
    return joinall(out)
def barn_mesh(rnd,seg=16):
    prof=[(1,0),(.93,.25),(.78,.6),(.62,.92),(.5,1.),(.4,.93),(.33,.6),(.15,.5)]; h=.7+rnd.random()*.6; ph=rnd.random()*6; nr_=rnd.choice([5,6,7]); v=[]
    for i,(r,z) in enumerate(prof):
        for j in range(seg): th=j/seg*2*math.pi; q=r*(1+.16*math.cos(th*nr_+ph)*(1-z*.3))*(1+.1*math.sin(th+ph)); v.append((q*math.cos(th),q*math.sin(th),z*h+.1*math.sin(th*2+ph)*(z>.8)))
    f=[(i*seg+j,i*seg+(j+1)%seg,(i+1)*seg+(j+1)%seg,(i+1)*seg+j) for i in range(len(prof)-1) for j in range(seg)]; return np.array(v),np.array(f)
def barnacles(o,spots,n,size=(.02,.05),seed=0,up=None):
    """clusters on o: spots [(point,radius)], sizes shrink outwards"""
    rnd=random.Random(seed); v=co(o); N=nr(o); V0=[];F0=[];b=0; put=[]
    for (p,R) in spots:
        d=np.linalg.norm(v-V(*p),axis=1); idx=np.where(d<R)[0]
        if len(idx)==0: continue
        c=0
        for _ in range(n*14):
            if c>=n: break
            i=rnd.choice(idx); q=d[i]/R; 
            if rnd.random()<q*q: continue
            s=(size[0]+(size[1]-size[0])*rnd.random()**1.6)*(1.15-.6*q)
            if any(np.linalg.norm(v[i]-a)<(s+t)*.72 for a,t in put): continue
            put.append((v[i],s)); c+=1; nn=nz(N[i]+np.array([rnd.uniform(-.3,.3) for _ in range(3)])); u=nz(np.cross(nn,(.3,.5,.8))); w=np.cross(nn,u); bv,bf=barn_mesh(rnd); V0.append(v[i]-nn*s*.12+s*(bv[:,:1]*u+bv[:,1:2]*w+bv[:,2:]*nn)); F0.append(bf+b); b+=len(bv)
    if not V0: return None
    return mk(np.vstack(V0),np.vstack(F0))
def paint_barn(o,M,s=0,c1='#e2dcc4',c2='#8fa39a'): return dress(o,c1,c2,M.barn,scale=16,s=s,edge=.5,cav=.8,it=1)
def kelp(p,L,w=.05,seed=0,d=(0,0,-1),sway=.12,thick=.004):
    """wavy ribbon with ruffled edges hanging from p"""
    r=random.Random(seed); n=int(L/.012)+8; m=9; d=nz(d); a=r.random()*6.3; side=nz(np.cross(d,(math.cos(a),math.sin(a),.05))); nn=np.cross(d,side); ph=[r.random()*6 for _ in range(4)]; v=[]
    for i in range(n):
        t=i/(n-1); ww=w*(math.sin(math.pi*min(1,t*1.02+.04))**.5*(1-.55*t)); c=V(*p)+d*L*t+side*sway*L*math.sin(t*5+ph[0])*t+nn*sway*L*math.sin(t*6.5+ph[1])*t
        tw=math.sin(t*4+ph[2])*1.1; s2=side*math.cos(tw)+nn*math.sin(tw); n2=nn*math.cos(tw)-side*math.sin(tw)
        for j in range(m): u=(j/(m-1)-.5)*2; e=abs(u)**2; v.append(c+s2*u*ww*(1+.18*math.sin(t*40*L/.4+ph[3]+u))+n2*(e*ww*.55*math.sin(t*55*L/.5+u*2+ph[3])-(1-abs(u))*ww*.12))
    v=np.array(v); f=[(i*m+j,i*m+j+1,(i+1)*m+j+1,(i+1)*m+j) for i in range(n-1) for j in range(m-1)]; return thicken(mk(v,np.array(f)),thick)
def bake(o): bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o; [bpy.ops.object.modifier_apply(modifier=q.name) for q in list(o.modifiers)]; return o
def cut(o,keep):
    """delete vertices where keep is False"""
    bm=bmesh.new(); bm.from_mesh(o.data); bm.verts.ensure_lookup_table(); bmesh.ops.delete(bm,geom=[bm.verts[i] for i in np.where(~keep)[0]],context='VERTS'); bm.to_mesh(o.data); bm.free(); o.data.update(); return o
def sample(F,X):
    q=(X-F.lo)/F.vx; n=np.array(F.G.shape); ok=((q>=1)&(q<n-2)).all(1); q=np.clip(q,1,n-2.001); i=q.astype(int); f=q-i; r=0
    for a in (0,1):
        for b in (0,1):
            for c in (0,1): r=r+F.G[i[:,0]+a,i[:,1]+b,i[:,2]+c]*(f[:,0] if a else 1-f[:,0])*(f[:,1] if b else 1-f[:,1])*(f[:,2] if c else 1-f[:,2])
    return np.where(ok,r,.5)
def drape(o,uv,nu,nv,wrap,fields,keep,pin,steps=70,it=14,g=.012,th=.014,wind=(0,0,0),damp=.96,shrink=1.,fric=.55,floor=.01):
    """position-based cloth against SDF fields. Torn-away cells carry no constraints, so strips hang free. Leaves only the kept cloth"""
    from scipy.ndimage import label
    K=keep.reshape(nv,nu); L_,_n=label(np.hstack([K,K]) if wrap else K); P_=(pin>.5).reshape(nv,nu); P_=np.hstack([P_,P_]) if wrap else P_; good=np.isin(L_,np.unique(L_[P_&(L_>0)])); keep=(good[:,:nu]|good[:,nu:] if wrap else good).ravel()&keep
    x=co(o); p=x.copy(); idx=np.arange(nu*nv).reshape(nv,nu); C=[]
    def add(a,b,k):
        a=a.ravel();b=b.ravel(); m=keep[a]&keep[b]; a=a[m];b=b[m]; C.append((a,b,np.linalg.norm(x[a]-x[b],axis=1)*shrink,k))
    def lines(du,dv,k):
        for par in (0,1):
            if dv==0:
                I=np.arange(nu) if wrap else np.arange(nu-du); I=I[(I//du)%2==par]; add(idx[:,I],idx[:,(I+du)%nu],k)
            else:
                J=np.arange(nv-dv); J=J[(J//dv)%2==par]; I=np.arange(nu) if wrap else np.arange(max(0,-du),nu-max(0,du)); add(idx[np.ix_(J,I)],idx[np.ix_(J+dv,(I+du)%nu)],k)
    lines(1,0,1);lines(0,1,1);lines(1,1,.5);lines(-1,1,.5);lines(2,0,.12);lines(0,2,.12); free=(pin<.5)&keep; w=free.astype(float); x0=x.copy(); W=np.array(wind,float)
    def collide(x,p):
        for F in fields:
            d=sample(F,x); h=np.where((d<th)&free)[0]
            if len(h)==0: continue
            e=F.vx; X=x[h]; gr=np.stack([sample(F,X+[e,0,0])-sample(F,X-[e,0,0]),sample(F,X+[0,e,0])-sample(F,X-[0,e,0]),sample(F,X+[0,0,e])-sample(F,X-[0,0,e])],1); gr/=np.linalg.norm(gr,axis=1)[:,None]+1e-9; x[h]=X+gr*np.minimum(th-d[h],.04)[:,None]; p[h]+=(x[h]-p[h])*fric
    for st in range(steps):
        v=(x-p)*damp; v=np.clip(v,-.05,.05); p=x.copy(); x=x+(v+(np.array([0,0,-g])+W*(.6+.4*math.sin(st*.3))))*w[:,None]
        for k in range(it):
            for a,b,L,s in C:
                d=x[b]-x[a]; l=np.linalg.norm(d,axis=1); q=(d*((l-L)/(l+1e-9)/np.maximum(w[a]+w[b],1e-6)*s)[:,None]); x[a]+=q*w[a][:,None]; x[b]-=q*w[b][:,None]
            if k%5==4 or k==it-1: collide(x,p)
        x[:,2]=np.maximum(x[:,2],floor)
    setco(o,x); return cut(o,keep)
def sheet(fn,nu,nv,wrap=False):
    U,W=np.meshgrid(np.linspace(0,1,nu,endpoint=not wrap),np.linspace(0,1,nv),indexing='xy'); uv=np.stack([U.ravel(),W.ravel()],1); v=np.array([fn(a,b) for a,b in uv]); f=[(j*nu+i,j*nu+(i+1)%nu,(j+1)*nu+(i+1)%nu,(j+1)*nu+i) for j in range(nv-1) for i in range(nu if wrap else nu-1)]; return mk(v,np.array(f)),uv
def thicken(o,t=.012,sub=0):
    if sub: q=o.modifiers.new('u','SUBSURF'); q.levels=q.render_levels=sub
    q=o.modifiers.new('s','SOLIDIFY'); q.thickness=t; q.offset=0; return bake(o)
def ik(a,c,l1,l2,bend):
    """middle joint for a two-bone limb"""
    a=V(*a);c=V(*c); d=c-a; D=min(np.linalg.norm(d),(l1+l2)*.999); d=nz(d); x=(l1*l1-l2*l2+D*D)/(2*D); h=math.sqrt(max(l1*l1-x*x,0)); b=V(*bend); b=nz(b-d*(b@d)); return a+d*x+b*h
def hand(F,w,d,palm,size=1,curl=.5,spread=.35,side=1,claws=True,seed=0,thumb=1):
    """bony clawed hand onto field F: w wrist, d direction of fingers, palm normal. returns claw meshes list"""
    r=random.Random(seed); w=V(*w); d=nz(d); p=nz(V(*palm)-d*(V(*palm)@d)); x=np.cross(d,p)*side; z=size; out=[]; F.cap(w-d*.03*z,w+d*.09*z,.042*z,.055*z,.03); F.cap(w+d*.08*z-x*.05*z,w+d*.09*z+x*.05*z,.035*z,.035*z,.03)
    def fin(b,dr,L,c0,rr):
        q=b; a=0
        for i,l in enumerate(L):
            a+=curl*(c0+.45*i)*(1+r.uniform(-.2,.2)); dd=nz(dr*math.cos(a)+p*math.sin(a)); e=q+dd*l*z; F.ell(q,rr*1.28*z,k=.012); F.cap(q,e,rr*.86*z,rr*.74*z,.012); q=e; rr*=.88
        if claws: a+=curl*.5; dd=nz(dr*math.cos(a)+p*math.sin(a)); e=q+dd*.035*z; dd2=nz(dr*math.cos(a+.7)+p*math.sin(a+.7)); out.append(sweep([q-dd*.012*z,q+dd*.03*z,e+dd2*.045*z],[rr*1.05*z,rr*.8*z,.002],None,12,8))
    for i in range(4): u=(i-1.5); fin(w+d*.12*z+x*u*.034*z,nz(d+x*u*spread*.5),[.075-.006*abs(u-.3),.055,.04],.25,.019)
    if thumb: fin(w+d*.03*z+x*(-.055)*z,nz(d*.55-x*.8+p*.25),[.06,.05],.2,.021)
    return out
# ---- shoot
def turn(objs,deg):
    M=np.array(Euler((0,0,math.radians(deg))).to_matrix())
    for o in objs: setco(o,co(o)@M.T)
T0=[time.time()]
def tick(l): print(f'[{l}] {time.time()-T0[0]:.1f}s',flush=True); T0[0]=time.time()
def shot(name,eyes=(),h=2.3,px=448,samples=20,deg=0,ss_=1,el=16,foot=.06,cx=0,gz=0,halo=1,dest=None,lamps=(),k=1,expo=0):
    """turns the whole creature, frames it with the ground on the 94% line, renders, blooms the eyes. eyes=[(p,colour,radius px at 448)]"""
    from bpy_extras.object_utils import world_to_camera_view as w2c
    sc=bpy.context.scene; M=np.array(Euler((0,0,math.radians(deg))).to_matrix())
    for o in [o for o in sc.objects if o.type=='MESH']: o.data.transform(Euler((0,0,math.radians(deg))).to_matrix().to_4x4()); o.data.update()
    for o in [o for o in sc.objects if o.type=='LIGHT']: o.location=Vector(M@np.array(o.location))
    sc.render.resolution_x=sc.render.resolution_y=px*ss_; rig(h*.95,k=k); c=cam(h,el=el,cx=cx); bpy.context.view_layer.update(); y=w2c(sc,c,Vector((0,0,gz))).y; c.data.shift_y=(y-foot); sc.view_settings.exposure=expo; bpy.context.view_layer.update()
    tick('build'); bpy.ops.wm.save_as_mainfile(filepath=f'{OUT}/creA/{name}.blend') if 'save' in sys.argv else None
    f=render('creA/'+name,px*ss_,samples=samples); tick('render'); im=Image.open(f).convert('RGBA'); E=[(w2c(sc,c,Vector(M@V(*p))),co_,r) for p,co_,r in eyes]; return finish(im,E,px,name,dest,halo)
def finish(im,E,px,name,dest,halo=1):
    a=np.asarray(im).astype(np.float32)/255; a[...,:3]*=a[...,3:]; im=a; s=im.shape[0]//px
    if s>1: im=im.reshape(px,s,px,s,4).mean((1,3))
    al=im[...,3:]; rgb_=im[...,:3]/np.maximum(al,1e-4)
    # local contrast then a gentle S curve
    q=Image.fromarray((np.clip(im,0,1)*255).astype(np.uint8)); bl=np.asarray(q.filter(ImageFilter.GaussianBlur(px*.02))).astype(np.float32)/255; lum=im[...,:3].mean(-1,keepdims=True); bm=bl[...,:3].mean(-1,keepdims=True)/np.maximum(bl[...,3:],.05); rgb_=rgb_*(1+.35*np.clip(lum/np.maximum(al,1e-3)-bm,-.3,.3)); bs=np.asarray(q.filter(ImageFilter.GaussianBlur(.9))).astype(np.float32)/255; rgb_=rgb_+.55*(im[...,:3]-bs[...,:3])*(al>.95); g=rgb_.mean(-1,keepdims=True); rgb_=np.clip(g+(rgb_-g)*1.12,0,1)
    out=np.concatenate([rgb_*al,al],-1); yy,xx=np.mgrid[0:px,0:px]
    for w,c,r in E:
        x=w.x*px; y=(1-w.y)*px; r=r*px/448; d=np.hypot(xx+.5-x,yy+.5-y); col=np.array([int(c[i:i+2],16)/255 for i in (1,3,5)]); g=np.clip(np.exp(-(d/r)**2)*.55+np.exp(-d/(r*2.2))*.32,0,1)*halo; g=np.where(d>r*8,0,g)[...,None]; out[...,:3]=out[...,:3]+col*g*(1-out[...,:3]*.6); out[...,3:]=np.maximum(out[...,3:],1-(1-out[...,3:])*(1-g*.9))
    A=out[...,3:]; R=np.clip(out[...,:3]/np.maximum(A,1e-4),0,1); im=Image.fromarray((np.concatenate([R,np.clip(A,0,1)],-1)*255+.5).astype(np.uint8),'RGBA'); im.save(f'{OUT}/creA/{name}_p.png')
    if dest: im.save(f'/home/claude/gravetide/assets/mon/{dest}.webp',quality=88,method=6)
    b=im.getchannel('A').point(lambda v:255*(v>40)).getbbox(); print(name,'bbox',[round(q/px,3) for q in b]); return im
def board(names,out):
    """review sheet: big over teal, plus 80 px sprites and pure silhouettes"""
    W=460*len(names); S=Image.new('RGB',(W,600),'#24565a')
    for i,n in enumerate(names):
        im=Image.open(f'{OUT}/creA/{n}_p.png'); im=im.resize((448,448),3) if im.width!=448 else im; S.paste(im,(i*460+6,4),im); t=im.resize((80,80),Image.LANCZOS); S.paste(t,(i*460+40,490),t); q=Image.new('RGBA',(80,80),'#081416'); S.paste(q,(i*460+160,490),t.getchannel('A')); t=t.resize((160,160),3); S.paste(t,(i*460+270,445),t)
    S.save(f'{OUT}/creA/{out}.png')
