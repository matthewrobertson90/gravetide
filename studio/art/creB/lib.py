import sys; sys.path.insert(0,'/home/claude/studio')
from kit import *
import numpy as np
from bpy_extras.object_utils import world_to_camera_view as w2c
from PIL import Image, ImageFilter
V=Vector
GL=[]   # halos (pos,radius,color,strength)
def start(): reset(); GL.clear(); bpy.context.scene.world.node_tree.nodes['Background'].inputs[1].default_value=.45
# ---------- numpy noise ----------
def _h(i,j,k,s):
    n=(i*374761393+j*668265263+k*2147483647+s*1274126177)&0xffffffff; n=((n^(n>>13))*1274126177)&0xffffffff; n=((n^(n>>16))*668265263)&0xffffffff; return ((n^(n>>15))&0xffff)/32767.5-1
def vn(P,s=0):
    P=np.asarray(P,float); I=np.floor(P).astype(np.int64); f=P-I; f=f*f*f*(f*(f*6-15)+10); r=0
    for a in (0,1):
        for b in (0,1):
            for c in (0,1): r=r+_h(I[...,0]+a,I[...,1]+b,I[...,2]+c,s)*(f[...,0] if a else 1-f[...,0])*(f[...,1] if b else 1-f[...,1])*(f[...,2] if c else 1-f[...,2])
    return r
def fbm(P,o=4,s=0): return sum(vn(np.asarray(P)*2**i+i*9.7,s+i)*.5**i for i in range(o))
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
# ---------- mesh ----------
def mesh(v,f,m=None,uv=None,smooth=True,name='m'):
    me=bpy.data.meshes.new(name); v=np.asarray(v,float); f=[tuple(int(q) for q in a) for a in f]; me.from_pydata([tuple(a) for a in v],[],f); 
    if uv is not None:
        l=me.uv_layers.new(name='UVMap'); idx=np.empty(len(me.loops),int); me.loops.foreach_get('vertex_index',idx); l.data.foreach_set('uv',np.asarray(uv,float)[idx].ravel())
    me.update(); o=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(o)
    if m: me.materials.append(m)
    if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    return o
def cr(pts,n):
    """catmull-rom resample through every point; pts any width"""
    P=np.asarray(pts,float); 
    if len(P)==2: t=np.linspace(0,1,n)[:,None]; return P[0]*(1-t)+P[1]*t
    Q=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]); x=np.linspace(0,len(P)-1-1e-9,n); i=x.astype(int); t=(x-i)[:,None]; a,b,c,d=Q[i],Q[i+1],Q[i+2],Q[i+3]; return .5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-3*c+d-a)*t**3)
def frames(C,up=None):
    T=np.gradient(C,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]+1e-9; u=np.array(up if up is not None else ((0,0,1) if abs(T[0][2])<.9 else (0,1,0)),float); N=[]; n=u-T[0]*u.dot(T[0]); n/=np.linalg.norm(n)+1e-9
    for t in T: n=n-t*n.dot(t); n/=np.linalg.norm(n)+1e-9; N.append(n.copy())
    N=np.array(N); return T,N,np.cross(T,N)
def sweep(pts,rad,m=None,n=None,k=14,flat=(1,1),up=None,twist=0,lump=0,seed=0,cap=True):
    """tapered tube THROUGH every point. rad: one or per point. flat: (along N, along B) scale"""
    P=np.asarray([tuple(p) for p in pts],float); R=np.asarray(rad if isinstance(rad,(list,tuple)) else [rad]*len(P),float)
    n=n or max(8,int(len(P)*9)); D=cr(np.c_[P,R],n); C,r=D[:,:3],np.maximum(D[:,3],.0008)
    T,N,B=frames(C,up); 
    if cap: # rounded ends
        C=np.vstack([C[0]-T[0]*r[0]*.6,C[0]-T[0]*r[0]*.35,C,C[-1]+T[-1]*r[-1]*.35,C[-1]+T[-1]*r[-1]*.6]); r=np.r_[r[0]*.3,r[0]*.8,r,r[-1]*.8,r[-1]*.3]; N=np.vstack([N[:1],N[:1],N,N[-1:],N[-1:]]); B=np.vstack([B[:1],B[:1],B,B[-1:],B[-1:]])
    n=len(C); a=np.linspace(0,2*np.pi,k,endpoint=False); tw=np.linspace(0,twist,n)[:,None]; ca,sa=np.cos(a+tw)*flat[0],np.sin(a+tw)*flat[1]
    X=C[:,None]+r[:,None,None]*(ca[...,None]*N[:,None]+sa[...,None]*B[:,None])
    if lump: d=X-C[:,None]; X=C[:,None]+d*(1+lump*fbm(X*7,3,seed))[...,None]
    L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))]; uv=np.stack(np.broadcast_arrays((a/(2*np.pi))[None],L[:,None]),-1).reshape(-1,2)
    i,j=np.meshgrid(np.arange(n-1),np.arange(k),indexing='ij'); j2=(j+1)%k; F=np.stack([i*k+j,i*k+j2,(i+1)*k+j2,(i+1)*k+j],-1).reshape(-1,4); F=[list(q) for q in F]+[list(range(k))[::-1],[(n-1)*k+q for q in range(k)]]
    return mesh(X.reshape(-1,3),F,m,uv)
def sheet(fn,nu,nv,m=None,closed=True,keep=None,thick=.014,name='sheet'):
    """fn(U,V)->(...,3); u around 0..1, v down 0..1; keep(U,V)->bool cuts tears"""
    u=np.linspace(0,1,nu,endpoint=not closed); v=np.linspace(0,1,nv); U,W=np.meshgrid(u,v); X=fn(U,W); nq=nu if closed else nu-1
    i,j=np.meshgrid(np.arange(nv-1),np.arange(nq),indexing='ij'); F=np.stack([i*nu+j,(i+1)*nu+j,(i+1)*nu+(j+1)%nu,i*nu+(j+1)%nu],-1)
    if keep is not None: K=keep(U[:-1,:nq]+.5/nu,W[:-1,:nq]+.5/nv); F=F[K]
    F=F.reshape(-1,4); used=np.unique(F); mp=np.zeros(nu*nv,int); mp[used]=np.arange(len(used)); o=mesh(X.reshape(-1,3)[used],mp[F],m,np.stack([U*3,W*2],-1).reshape(-1,2)[used],name=name)
    s=o.modifiers.new('s','SOLIDIFY'); s.thickness=thick; s.offset=0; return o
def tears(seed=1,tatter=.35,strips=9,holes=.0,start=.55):
    """keep mask: ragged hanging strips, slits and moth holes"""
    def k(U,W):
        a=U*2*np.pi; c=np.stack([np.cos(a)*strips/6.3*2,np.sin(a)*strips/6.3*2,np.zeros_like(a)+seed],-1); e=fbm(c,2,seed)*.5+.5; fine=vn(c*7,seed+5)*.05
        lim=1-tatter*np.clip(e*1.25,0,1)+fine
        w=c.copy(); w[...,2]=W*1.2; s=np.abs(fbm(w*1.5,2,seed+9)); slit=(s<.035*ss(start,1,W))
        q=np.stack([np.cos(a)*6,np.sin(a)*6,W*9],-1); h=fbm(q,3,seed+3)>(1.05-holes)
        return (W<lim)&~slit&~(h&(W>.12))
    return k
def robe(prof,m,folds=10,depth=.07,seed=1,tatter=.35,holes=0,strips=9,wind=(0,0,0),nu=420,nv=150,start=.55,gap=None,fold0=.12,thick=.014,sag=0,keep2=None):
    """prof: [(z,rx,ry,cx,cy)] top to bottom. folds: rounded crests with tight valleys that branch downward. gap=(a,b): front opening half-angles top,bottom (radians)"""
    P=np.array([(p+(0,0))[:5] for p in prof],float); rs=np.random.RandomState(seed); w=np.array(wind,float)
    def fn(U,W):
        D=cr(P,256); t=np.clip(W*255,0,254.999); i=t.astype(int); f=(t-i)[...,None]; D=D[i]*(1-f)+D[i+1]*f
        a=(U-.5)*2*np.pi if gap is None else np.sign(U-.5)*0+(U*2-1)
        if gap is not None: g=gap[0]*(1-W)+gap[1]*W; a=np.where(a>=0,g+a*(np.pi-g),-g+a*(np.pi-g)); a=np.where(U>=.5,np.pi-(U*2-1)*(np.pi-g),-(np.pi)+(1-U*2)*(np.pi-g))*1.
        c=np.stack([np.cos(a)*1.6,np.sin(a)*1.6,W*1.1+seed],-1); wa=fbm(c,3,seed)*2.2
        F1=np.abs(np.sin(a*folds/2+wa)); F2=np.abs(np.sin(a*folds+wa*1.9+seed)); dd=fold0+(1-fold0)*ss(0,.9,W)
        r=depth*dd*(F1*1.35+F2*.5*ss(.25,.8,W)-.9)+depth*.35*fbm(c*3,3,seed+2)
        x=D[...,3]+np.sin(a)*(D[...,1]+r); y=D[...,4]-np.cos(a)*(D[...,2]+r); z=D[...,0]+sag*np.abs(np.sin(a*3+seed))*W*0
        X=np.stack([x,y,z],-1); X=X+w*(W[...,None]**2)+ (np.linalg.norm(w)*.22*fbm(X*2.2,2,seed+4)*W*W)[...,None]*np.array([1,1,.6]); return X
    kp=tears(seed,tatter,strips,holes,start); K=kp if keep2 is None else (lambda U,W:kp(U,W)&keep2(U,W))
    return sheet(fn,nu,nv,m,gap is None,K,thick,'robe')
def disp(o,amt,size=.2,kind='CLOUDS',depth=3,mid=.5):
    t=bpy.data.textures.new('t',kind); t.noise_scale=size
    if kind=='CLOUDS': t.noise_depth=depth
    d=o.modifiers.new('d','DISPLACE'); d.texture=t; d.strength=amt; d.mid_level=mid; d.texture_coords='GLOBAL'; bpy.context.view_layer.objects.active=o; bpy.ops.object.modifier_apply(modifier='d'); return o
def ell(p,r,m=None,rot=(0,0,0),seg=32): return ball(p,1,m,r if isinstance(r,tuple) else (r,r,r),rot,seg)
def cut(o,*bs):
    for b in bs:
        q=o.modifiers.new('b','BOOLEAN'); q.operation='DIFFERENCE'; q.object=b; q.solver='EXACT'; bpy.context.view_layer.objects.active=o; bpy.ops.object.modifier_apply(modifier='b'); bpy.data.objects.remove(b)
    for f in o.data.polygons: f.material_index=0
    return o
def box(p,s,m=None,rot=(0,0,0),bev=.012,dmg=.012,seed=0,cuts=6):
    """weathered plank or plate; s = full sizes. grain runs along the longest side"""
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1); bmesh.ops.subdivide_edges(bm,edges=bm.edges[:],cuts=cuts,use_grid_fill=True); ax=int(np.argmax(s)); me=bpy.data.meshes.new('b'); uvl=bm.loops.layers.uv.new('UVMap'); o2=[i for i in (0,1,2) if i!=ax]
    for f in bm.faces:
        for l in f.loops: c=l.vert.co; l[uvl].uv=((c[o2[0]]*s[o2[0]]+c[o2[1]]*s[o2[1]])*1.6+seed*.37,c[ax]*s[ax]+seed*.71)
    for v in bm.verts:
        for i in range(3): v.co[i]*=s[i]
        n=noise.noise_vector(v.co*5+V((seed*3.1,seed*1.7,seed))); v.co+=n*dmg
        if abs(v.co[ax])>s[ax]*.42: v.co[ax]+=noise.noise(V((v.co[o2[0]]*22,v.co[o2[1]]*9,seed*4.4)))*dmg*5
    bm.to_mesh(me); o=bpy.data.objects.new('b',me); bpy.context.collection.objects.link(o); o.location=p; o.rotation_euler=rot
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=2; b.limit_method='ANGLE'; b.angle_limit=.7
    return paint(o,m)
def rope(pts,r,m,turns=None,n=None):
    P=np.asarray([tuple(p) for p in pts],float); L=np.linalg.norm(np.diff(P,axis=0),axis=1).sum(); n=n or int(max(16,min(260,L/r*1.6))); C=cr(P,n); T,N,B=frames(C); turns=turns or L/(r*9)
    for q in range(3): a=np.linspace(0,turns*2*np.pi,n)+q*2.094; sweep(C+r*.55*(np.cos(a)[:,None]*N+np.sin(a)[:,None]*B),r*.56,m,n=n,k=7)
def wrap(c,ax,R,r,m,turns=4,flat=(1,1),up=(1,0,0),jit=.1,seed=0):
    """rope lashing wound round an axis"""
    ax=V(ax).normalized(); u=V(up); u=(u-ax*u.dot(ax)).normalized(); w=ax.cross(u); c=V(c); pts=[]
    for i in range(turns*14+1): a=i/14*2*math.pi; pts.append(c+ax*((i/14-turns/2)*r*1.9)+(u*math.cos(a)*flat[0]+w*math.sin(a)*flat[1])*R*(1+jit*noise.noise(V((i*.3,seed,0)))))
    sweep(pts,r,m,n=len(pts)*2,k=8)
def torus(p,R,r,m,ax=(0,0,1),up=(1,0,0),s=(1,1),k=9,n=22):
    ax=V(ax).normalized(); u=V(up); u=(u-ax*u.dot(ax)); u=u.normalized() if u.length>1e-4 else ax.orthogonal().normalized(); w=ax.cross(u); a=np.linspace(0,2*np.pi,n,endpoint=False); b=np.linspace(0,2*np.pi,k,endpoint=False); c,u,w,ax=[np.array(q) for q in (V(p),u,w,ax)]
    d=np.cos(a)[:,None]*u*s[0]+np.sin(a)[:,None]*w*s[1]; X=c+d[:,None]*R+r*(np.cos(b)[None,:,None]*d[:,None]+np.sin(b)[None,:,None]*ax); i,j=np.meshgrid(np.arange(n),np.arange(k),indexing='ij'); F=np.stack([i*k+j,((i+1)%n)*k+j,((i+1)%n)*k+(j+1)%k,i*k+(j+1)%k],-1).reshape(-1,4); return mesh(X.reshape(-1,3),F,m,np.zeros((n*k,2)))
def chain(pts,r,m,wire=.3):
    P=cr([tuple(p) for p in pts],400); L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; st=r*2.15; n=max(2,int(L[-1]/st)); 
    for i in range(n+1):
        q=np.array([np.interp(i*L[-1]/n,L,P[:,k]) for k in range(3)]); e=np.array([np.interp(min(L[-1],i*L[-1]/n+.01),L,P[:,k])-np.interp(max(0,i*L[-1]/n-.01),L,P[:,k]) for k in range(3)]); T=V(e).normalized(); s=T.orthogonal().normalized() if abs(T.y)>.95 else (V((0,1,0))-T*T.y).normalized(); ax=s if i%2 else T.cross(s); torus(q,r,r*wire,m,ax,T,(1.45,.8),7,16)
def kelp(p,L,m,w=.03,seed=0,sway=.1,dirn=(0,0,-1),n=16):
    rs=random.Random(seed); pts=[V(p)]; d=V(dirn).normalized(); s=V((rs.uniform(-1,1),rs.uniform(-1,1),0))
    for i in range(1,6): pts.append(V(p)+d*(L*i/5)+s*(math.sin(i*1.5+seed)*sway*i/5))
    o=sweep(pts,[w*.5,w,w*1.1,w*.9,w*.6,.003],m,n=26,k=10,flat=(1,.13),up=(rs.uniform(-1,1),-1,rs.uniform(-.3,.3)),twist=rs.uniform(-3,3),lump=.35,seed=seed); return o
def _barnmesh(seed,k=12):
    rs=np.random.RandomState(seed); pr=[(1.05,-.1),(.95,.12),(.72,.5),(.5,.85),(.42,.92),(.3,.82),(.2,.45),(.02,.35)]; a=np.linspace(0,2*np.pi,k,endpoint=False); v=[]; tilt=rs.uniform(-.25,.25,2)
    for q,(r,z) in enumerate(pr): rr=r*(1+(.13*(np.arange(k)%2)-.06)*(q<5)+rs.uniform(-.05,.05,k)); v.append(np.stack([np.cos(a)*rr+tilt[0]*z,np.sin(a)*rr+tilt[1]*z,np.full(k,z)*(1+rs.uniform(-.1,.1,k)*(q in(3,4)))],-1))
    f=[(q*k+j,q*k+(j+1)%k,(q+1)*k+(j+1)%k,(q+1)*k+j) for q in range(len(pr)-1) for j in range(k)]; return np.vstack(v),np.array(f)
def barnacles(o,n,size,m,where=None,seed=0,clump=2.2,thr=.05,sink=.1):
    """clusters of real cratered barnacles on the surface of o. where(p,n)->bool"""
    dg=bpy.context.evaluated_depsgraph_get(); e=o.evaluated_get(dg); me=e.to_mesh(); nf=len(me.polygons); C=np.empty(nf*3); me.polygons.foreach_get('center',C); N=np.empty(nf*3); me.polygons.foreach_get('normal',N); A=np.empty(nf); me.polygons.foreach_get('area',A); C=C.reshape(-1,3); N=N.reshape(-1,3); M=np.array(o.matrix_world); C=C@M[:3,:3].T+M[:3,3]; N=N@M[:3,:3].T; N/=np.linalg.norm(N,axis=1)[:,None]+1e-9; e.to_mesh_clear()
    w=A*(fbm(C*clump,2,seed)>thr); 
    if where: w=w*np.array([bool(where(c,q)) for c,q in zip(C,N)])
    if w.sum()<=0: return
    rs=np.random.RandomState(seed); vs=[];fs=[];off=0; base=[_barnmesh(i) for i in range(6)]; got=[]
    for i in rs.choice(nf,n*5,p=w/w.sum()):
        r=size*(.35+rs.rand()**2.2*1.1); c=C[i]
        if any(np.linalg.norm(c-q)<(r+s)*.8 for q,s in got): continue
        got.append((c,r)); q=V(N[i]).to_track_quat('Z','Y').to_matrix(); v,f=base[rs.randint(6)]; vs.append((v*r*np.array([1,1,.75+rs.rand()*.5]))@np.array(q).T+c-N[i]*r*sink); fs.append(f+off); off+=len(v)
        if len(got)>=n: break
    v=np.vstack(vs); return mesh(v,np.vstack(fs),m,np.zeros((len(v),2)),name='barn')
def rivets(ps,r,m):
    for p in ps: ball(p,r,m,seg=10)
def hand(w,d,pn,m,size=1,curl=.5,claw=None,spread=.25,thumb=1,curls=None,r=1):
    """w wrist, d finger direction, pn palm normal (fingers curl towards it), thumb +-1 side"""
    w,d,pn=V(w),V(d).normalized(),V(pn); pn=(pn-d*pn.dot(d)).normalized(); s=d.cross(pn)*thumb; z=size; tips=[]
    sweep([w-d*.03*z,w+d*.06*z,w+d*.12*z],[.045*z*r,.062*z*r,.055*z*r],m,k=14,flat=(.62,1.05),up=pn)
    for i in range(4):
        o=(1.5-i); b=w+d*.13*z+s*(o*.031*z); a=spread*o*.45; dd=(d*math.cos(a)+s*math.sin(a)); L=[.085,.1,.095,.075][i]*z; c=(curls[i] if curls else curl); pts=[b]; q=0
        for j in range(3): q+=c*(.75 if j==0 else 1.05); pts.append(pts[-1]+(dd*math.cos(q)+pn*math.sin(q))*L*(1,.72,.6)[j])
        sweep(pts,[.022*z*r,.023*z*r,.02*z*r,.012*z*r],m,k=9,n=20); tips.append(pts[-1])
        if claw: e=(pts[-1]-pts[-2]).normalized(); sweep([pts[-1]-e*.02*z,pts[-1]+e*.03*z,pts[-1]+e*.07*z+pn*.02*z],[.014*z,.012*z,.002],claw,k=8)
    b=w+d*.045*z+s*.05*z; t1=b+(d*.55+s*.7+pn*.35*(1+curl*.4)).normalized()*.075*z; t2=t1+(d*.8+s*(.35-curl*.5)+pn*(.3+curl*.4)).normalized()*.065*z; sweep([b-s*.02*z,t1,t2],[.032*z*r,.024*z*r,.014*z*r],m,k=9)
    if claw: e=(t2-t1).normalized(); sweep([t2-e*.02*z,t2+e*.05*z],[.013*z,.002],claw,k=8)
    return tips
# ---------- materials ----------
def M(name,a,b,c=None,camt=.5,rough=.55,metal=0,scale=5,bump=.5,st=(1,1,1),uv=False,top=None,topamt=.5,edge=.6,grime=.8,wet=0,sss=0,streak=0,streakc='#b9c9bd',emit=None,es=0,fine=1,edgec='#fff0d8'):
    """a light tone, b dark tone, c patches (rust, algae), top = deposit on upward faces, streak = salt runs"""
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; N=nt.nodes; L=nt.links; p=N['Principled BSDF']
    def nd(t,**k):
        x=N.new('ShaderNode'+t)
        for q,v in k.items(): setattr(x,q,v)
        return x
    tc=nd('TexCoord'); mp=nd('Mapping'); mp.inputs['Scale'].default_value=st; L.new(tc.outputs['UV' if uv else 'Object'],mp.inputs[0]); co=mp.outputs[0]; obj=tc.outputs['Object']
    def noi(s,d=6,r=.6,src=co,dist=0): x=nd('TexNoise'); x.inputs['Scale'].default_value=s; x.inputs['Detail'].default_value=d; x.inputs['Roughness'].default_value=r; x.inputs['Distortion'].default_value=dist; L.new(src,x.inputs['Vector']); return x.outputs[0]
    def rmp(src,lo,hi,ca=(0,0,0,1),cb=(1,1,1,1)): x=nd('ValToRGB'); e=x.color_ramp.elements; e[0].position=max(0,min(lo,.99)); e[1].position=max(.001,min(1,hi)); e[0].color=ca; e[1].color=cb; L.new(src,x.inputs[0]); return x.outputs[0]
    def mix(f,x,y,mode='MIX'):
        q=nd('Mix',data_type='RGBA',blend_type=mode)
        if isinstance(f,(int,float)): q.inputs[0].default_value=f
        else: L.new(f,q.inputs[0])
        for i,s in ((6,x),(7,y)):
            if isinstance(s,tuple): q.inputs[i].default_value=s
            else: L.new(s,q.inputs[i])
        return q.outputs[2]
    def mul(x,y):
        q=nd('Math',operation='MULTIPLY'); L.new(x,q.inputs[0])
        if isinstance(y,(int,float)): q.inputs[1].default_value=y
        else: L.new(y,q.inputs[1])
        return q.outputs[0]
    n1=noi(scale,8,.62); col=rmp(n1,.36,.64,rgb(b),rgb(a)); geo=nd('NewGeometry')
    if c: col=mix(rmp(noi(scale*.55,7,.7,obj,.6),.62-camt*.3,.68-camt*.22),col,mix(rmp(n1,.35,.65),tuple(x*.45 for x in rgb(c)[:3])+(1,),rgb(c)))
    if streak:
        ms=nd('Mapping'); ms.inputs['Scale'].default_value=(9,9,.9); L.new(obj,ms.inputs[0]); col=mix(mul(rmp(noi(1.6,5,.65,ms.outputs[0]),.55,.72),streak),col,rgb(streakc))
    if top:
        sp=nd('SeparateXYZ'); L.new(geo.outputs['Normal'],sp.inputs[0]); ad=nd('Math',operation='ADD'); L.new(sp.outputs[2],ad.inputs[0]); s2=nd('Math',operation='MULTIPLY_ADD'); L.new(noi(scale*1.7,6,.7,obj),s2.inputs[0]); s2.inputs[1].default_value=1.6; s2.inputs[2].default_value=-.8; L.new(s2.outputs[0],ad.inputs[1]); col=mix(rmp(ad.outputs[0],1.05-topamt,1.3-topamt),col,rgb(top))
    pr=geo.outputs['Pointiness']; col=mix(mul(mul(rmp(pr,.52,.6),rmp(noi(scale*2.6,7,.68,obj),.44,.6)),edge*.8),col,mix(.5,col,rgb(edgec)),'MIX') if edge else col
    col=mix(grime,col,rmp(pr,.4,.5,(.12,.17,.19,1)),'MULTIPLY')
    ao=nd('AmbientOcclusion',samples=4); ao.inputs['Distance'].default_value=.22; col=mix(grime,col,rmp(ao.outputs['AO'],.25,.85,(.1,.17,.2,1)),'MULTIPLY')
    L.new(col,p.inputs['Base Color']); p.inputs['Metallic'].default_value=metal
    rr=nd('MapRange'); rr.inputs['To Min'].default_value=max(.08,rough-.22); rr.inputs['To Max'].default_value=min(1,rough+.2); rr.inputs['From Min'].default_value=.35; rr.inputs['From Max'].default_value=.65; L.new(noi(scale*1.3,5,.6,obj),rr.inputs[0]); L.new(rr.outputs[0],p.inputs['Roughness'])
    h=nd('Math',operation='ADD'); L.new(mul(n1,1.0),h.inputs[0]); L.new(mul(noi(scale*6,5,.65),.45*fine),h.inputs[1]); bp=nd('Bump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=.045; L.new(h.outputs[0],bp.inputs['Height']); L.new(bp.outputs[0],p.inputs['Normal'])
    if sss: p.inputs['Subsurface Weight'].default_value=sss; p.inputs['Subsurface Radius'].default_value=(.25,.14,.1); p.inputs['Subsurface Scale'].default_value=.12
    if wet: p.inputs['Coat Weight'].default_value=wet; p.inputs['Coat Roughness'].default_value=.1; L.new(bp.outputs[0],p.inputs['Coat Normal'])
    if emit: p.inputs['Emission Color'].default_value=rgb(emit); p.inputs['Emission Strength'].default_value=es
    return m
def fire_mat(col,core='#ffffff',s=8,pw=1.6,z0=0,z1=1,dens=1):
    """emission that is thick in the middle and transparent at the edges; world z fades it out"""
    m=bpy.data.materials.new('fire'); m.use_nodes=True; nt=m.node_tree; N=nt.nodes; L=nt.links; N.clear(); o=N.new('ShaderNodeOutputMaterial'); e=N.new('ShaderNodeEmission'); t=N.new('ShaderNodeBsdfTransparent'); mx=N.new('ShaderNodeMixShader'); lw=N.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value=.5
    iv=N.new('ShaderNodeMath'); iv.operation='SUBTRACT'; iv.inputs[0].default_value=1; L.new(lw.outputs['Facing'],iv.inputs[1]); pw_=N.new('ShaderNodeMath'); pw_.operation='POWER'; L.new(iv.outputs[0],pw_.inputs[0]); pw_.inputs[1].default_value=pw
    g=N.new('ShaderNodeNewGeometry'); sx=N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Position'],sx.inputs[0]); mr=N.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value=z0; mr.inputs['From Max'].default_value=z1; mr.inputs['To Min'].default_value=1; mr.inputs['To Max'].default_value=.0; L.new(sx.outputs[2],mr.inputs[0]); mu=N.new('ShaderNodeMath'); mu.operation='MULTIPLY'; L.new(pw_.outputs[0],mu.inputs[0]); L.new(mr.outputs[0],mu.inputs[1]); m2=N.new('ShaderNodeMath'); m2.operation='MULTIPLY'; m2.inputs[1].default_value=dens; m2.use_clamp=True; L.new(mu.outputs[0],m2.inputs[0])
    r=N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color=rgb(col); r.color_ramp.elements[1].color=rgb(core); r.color_ramp.elements[0].position=.3; r.color_ramp.elements[1].position=.95; L.new(mu.outputs[0],r.inputs[0]); L.new(r.outputs[0],e.inputs[0]); e.inputs[1].default_value=s; L.new(m2.outputs[0],mx.inputs[0]); L.new(t.outputs[0],mx.inputs[1]); L.new(e.outputs[0],mx.inputs[2]); L.new(mx.outputs[0],o.inputs[0]); return m
def flame(p,h,r,col='#3fd6ea',s=6,seed=0,lean=(0,0),core='#b4efff',n=5,light=1.5,halo=1,rot=0):
    """cluster of licking tongues"""
    rs=random.Random(seed); p=V(p); mt=fire_mat(col,core,s*.6,1.5,p.z-r,p.z+h*1.05,1.25)
    for i in range(n):
        a=rs.random()*6.28; q=r*.45*(i>0); b=p+V((math.cos(a)*q,math.sin(a)*q*.7,0)); H=h*(1 if i==0 else rs.uniform(.45,.85)); R=r*(1 if i==0 else rs.uniform(.4,.65)); w=rs.uniform(-1,1)
        sweep([b+V((0,0,-R*.7)),b+V((w*.1*R,0,R*.1)),b+V((lean[0]*.3*H+w*.35*R,lean[1]*.3*H,H*.4)),b+V((lean[0]*.7*H-w*.45*R,lean[1]*.7*H,H*.72)),b+V((lean[0]*H+w*.3*R,lean[1]*H,H))],[R*.45,R,R*.7,R*.32,.002],mt,n=30,k=18)
    if light: pt(p+V((0,0,h*.3)),light*6,col,r*.7)
    if halo: GL.append((p+V((lean[0]*h*.25,0,h*.3)),h*1.05,col,.55*halo))
def eyes(ps,r,col,s=25,halo=1,light=.4):
    h=col.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]; mx=max(c); dc='#'+''.join('%02x'%round(255*(q/mx)**2.4) for q in c)
    for p in ps:
        ball(p,r,glow(dc,s*.17),seg=16)
        if halo: GL.append((V(p),r*5.5,col,.5*halo))
        if light: pt(V(p)+V((0,-.06,.02)),light,col,.02)
def paint(o,m=None):
    if m: o.data.materials.clear(); o.data.materials.append(m)
    if o.type=='MESH':
        for f in o.data.polygons: f.use_smooth=True
    return o
# ---------- finishing ----------
def finish(name,pose,H,cz,turn=20,cx=0,el=14,px=None,samples=None,k=1.0,extra=None):
    """turns the model to our left, lights it with the house rig and renders raw + halo data"""
    fin='final' in sys.argv; H*=1.24; px=px or (1024 if fin else 400); samples=samples or (56 if fin else 14); a=math.radians(-turn); root=bpy.data.objects.new('root',None); bpy.context.collection.objects.link(root)
    for o in list(bpy.data.objects):
        if o is not root and o.parent is None: o.parent=root
    root.rotation_euler=(0,0,a); rig(2.2,k=k); lamp((-.5,-4,2.2),14*k,'#cfe6e8',3,(0,0,1.0)); 
    if extra: extra()
    c=cam(H,el=el,cx=cx,cz=cz); bpy.context.view_layer.update(); R=root.matrix_world; q=f'creB/{name}_{pose}'; f=render(q,px,samples=samples)
    im=Image.open(f).convert('RGBA'); px=im.width; A=np.asarray(im).astype(np.float32)/255; h=np.zeros(A.shape[:2]+(3,),np.float32); Y,X=np.mgrid[0:px,0:px].astype(np.float32); s=px/(H*1.06)
    for p,r,col,st in GL:
        w=w2c(bpy.context.scene,c,R@V(p)); d=np.hypot(X-w.x*px,Y-(1-w.y)*px)/(r*s); C=np.array([int(PAL.get(col,col).lstrip('#')[i:i+2],16)/255 for i in (0,2,4)]); g=np.exp(-(d*1.9)**2)*.7+np.exp(-(d*4.5)**2)*.2; h=1-(1-h)*(1-np.clip(g[...,None]*C*st,0,1))
    # screen the halo over the figure, and let it carry its own alpha outside it
    rgbv,al=A[...,:3],A[...,3:]; pm=rgbv*al; pm=1-(1-pm)*(1-h*(.9-.45*al)); ha=h.max(-1,keepdims=True)*.9; na=1-(1-al)*(1-ha); out=np.clip(pm/np.maximum(na,1e-4),0,1); Image.fromarray((np.concatenate([out,na],-1)*255+.5).astype(np.uint8)).save(f); np.save(f[:-4]+'_al.npy',(A[...,3]*255).astype(np.uint8)); print('ok',f,flush=True)
def sleeve(pts,rad,m,folds=7,depth=.05,drop=.1,seed=1,tatter=.35,nu=200,nv=90,wind=(0,0,0),holes=0):
    """cloth tube round an arm; the open end sags with gravity and is torn"""
    P=np.asarray([tuple(p) for p in pts],float); D=cr(np.c_[P,np.asarray(rad,float)],nv); C,R=D[:,:3],D[:,3]; T,N,B=frames(C,(0,0,1)); w=np.array(wind,float)
    def fn(U,W):
        a=U*2*np.pi; i=np.clip((W*(nv-1)).round().astype(int),0,nv-1); c=np.stack([np.cos(a)*1.4,np.sin(a)*1.4,W*1.5+seed],-1); wa=fbm(c,3,seed)*2; r=R[i]+depth*ss(0,.8,W)*(np.abs(np.sin(a*folds/2+wa))*1.4+.4*np.abs(np.sin(a*folds+wa*2))-.9)+.02*fbm(np.stack([np.cos(a)*2,np.sin(a)*2,W*14+seed],-1),2,seed+4)
        X=C[i]+r[...,None]*(np.cos(a)[...,None]*N[i]+np.sin(a)[...,None]*B[i]); low=(1-(np.cos(a)*N[i][...,2]+np.sin(a)*B[i][...,2]))/2; X[...,2]-=drop*W**1.7*low**1.3*(1+.5*fbm(c*2,2,seed)); return X+w*(W[...,None]**2)*low[...,None]
    return sheet(fn,nu,nv,m,True,tears(seed,tatter,10,holes,.6),.012,'sleeve')
def hood(c,m,s=1,tip=(.0,.34,.22),face=(0,-.3,-.03),open_=(.15,.3,.2),seed=0,peak=.0,inner=None):
    """deep cowl hollowed from the front, c = head centre"""
    c=V(c); t=V(tip)*s; o=fuse([ell(c,(.215*s,.24*s,.25*s)),sweep([c+V((0,.0,.06*s)),c+t*.55+V((0,0,.06*s)),c+t],[.2*s,.12*s,.03*s],k=18),ell(c+V((0,.03*s,-.22*s)),(.25*s,.21*s,.14*s)),ell(c+V((0,-.13*s,.12*s)),(.17*s,.13*s,.12*s+peak))],None,.014,5)
    cut(o,ell(c+V(face)*s,tuple(q*s for q in open_))); disp(o,.05*s,.13*s,'CLOUDS',2); disp(o,.012*s,.03*s); return paint(o,m)
def shard(p,d,L,w,m,seed=0): p,d=V(p),V(d).normalized(); return sweep([p,p+d*L*.5,p+d*L],[w,w*.7,.004],m,k=6,lump=.25,seed=seed)
def net(fn,nu,nv,m,r=.012,closed=True,keep=None): o=sheet(fn,nu,nv,m,closed,keep,0); o.modifiers.clear(); w=o.modifiers.new('w','WIREFRAME'); w.thickness=r*2; w.use_even_offset=False; return o
