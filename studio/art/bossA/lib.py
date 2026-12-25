import sys; sys.path.insert(0,'/home/claude/studio')
from kit import *
import kit, numpy as np, time
from mathutils import Matrix
from bpy_extras.object_utils import world_to_camera_view
OUTD='/home/claude/gravetide/assets/mon/'
import fast; from fast import evalmesh,scratch
def ball(*a,**k): return fast.ball(*a,mesh=mesh,**k)
def torus(*a,**k): return fast.torus(*a,mesh=mesh,**k)
def fuse(*a,**k): return fast.fuse(*a,mesh=mesh,rough=rough,**k)
V=lambda *a: Vector(a)
def R(x=0,y=0,z=0): return Euler([math.radians(a) for a in (x,y,z)]).to_matrix().to_4x4()
def T(x,y,z): return Matrix.Translation((x,y,z))
def S(k): return Matrix.Scale(k,4)
def upd(): bpy.context.view_layer.update()
class grp:
    """collects everything built inside the block, then moves it by M"""
    def __init__(s,M=None): s.M=M
    def __enter__(s): s.b=set(bpy.data.objects); return s
    def __exit__(s,*a):
        s.o=[o for o in bpy.data.objects if o not in s.b]
        if s.M is not None: s.move(s.M)
    def move(s,M):
        for o in s.o: o.matrix_basis=M@o.matrix_basis
def mesh(v,f,m=None,smooth=True,uv=None):
    me=bpy.data.meshes.new('m'); me.from_pydata([tuple(map(float,q)) for q in v],[],[tuple(map(int,q)) for q in f]); me.update()
    if uv is not None:
        l=me.uv_layers.new(name='UVMap'); vi=np.empty(len(me.loops),int); me.loops.foreach_get('vertex_index',vi); l.data.foreach_set('uv',np.asarray(uv,float)[vi].ravel())
    o=bpy.data.objects.new('m',me); bpy.context.collection.objects.link(o)
    if m: me.materials.append(m)
    if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    return o
def spline(pts,sub=8):
    P=np.array([tuple(p) for p in pts],float)
    if len(P)<3: return np.array([P[0]+(P[-1]-P[0])*k/sub for k in range(sub+1)])
    P=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]); o=[]
    for i in range(1,len(P)-2):
        a,b,c,d=P[i-1:i+3]
        for k in range(sub): t=k/sub; o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    o.append(P[-2]); return np.array(o)
def sweep(pts,rad,m=None,seg=14,sub=8,flat=1,prof=None,up=None,smooth=True,round_end=True):
    """swept tube along a spline. rad per point; flat squashes along the frame's second axis; prof(theta,t) modulates radius"""
    C=spline(pts,sub); n=len(C); r=rad if isinstance(rad,(list,tuple)) else [rad]*len(pts); r=np.interp(np.linspace(0,1,n),np.linspace(0,1,len(r)),r)
    Tn=np.gradient(C,axis=0); Tn/=np.linalg.norm(Tn,axis=1)[:,None]+1e-9; a=np.array(up if up is not None else ((0,0,1) if abs(Tn[0][2])<.9 else (0,1,0)),float); v=[];uv=[]; L=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))]); fl=flat if isinstance(flat,(list,tuple)) else [flat,flat]; fl=np.interp(np.linspace(0,1,n),np.linspace(0,1,len(fl)),fl)
    for i in range(n):
        t=Tn[i]; w=np.array(up,float) if up is not None else a; x=np.cross(w,t); x/=np.linalg.norm(x)+1e-9; y=np.cross(t,x); 
        if up is None: a=y
        for j in range(seg):
            th=j/seg*2*math.pi; rr=r[i]*(prof(th,i/(n-1)) if prof else 1); v.append(C[i]+(x*math.cos(th)+y*math.sin(th)*fl[i])*rr); uv.append((L[i],j/seg*r.mean()*6))
    f=[(i*seg+j,i*seg+(j+1)%seg,(i+1)*seg+(j+1)%seg,(i+1)*seg+j) for i in range(n-1) for j in range(seg)]
    k=len(v); e=.5 if round_end else 0; v+=[C[0]-Tn[0]*r[0]*e,C[-1]+Tn[-1]*r[-1]*e]; uv+=[(0,0),(L[-1],0)]
    f+=[(k,(j+1)%seg,j) for j in range(seg)]+[(k+1,(n-1)*seg+j,(n-1)*seg+(j+1)%seg) for j in range(seg)]
    return mesh(v,f,m,smooth,uv)
def rope(a,b,sag,r,m,n=14,turns=None):
    a,b=Vector(a),Vector(b); P=[a.lerp(b,k/8)+V(0,0,-sag*4*(k/8)*(1-k/8)) for k in range(9)]; Ln=(b-a).length+sag; tw=turns or Ln/(r*9)
    return sweep(P,r,m,seg=12,sub=max(6,int(Ln/r/14)),prof=lambda th,t:.78+.3*abs(math.sin(1.5*(th+t*tw*2*math.pi))))
def box(sx,sy,sz,M,m,jag=0,seed=0,bev=.012):
    """bevelled block along local X with broken ends"""
    rn=random.Random(seed); nx=max(2,int(sx/.12)); v=[];uv=[];nw=7
    for i in range(nx+1):
        for s in (-1,1):
            for j in range(nw):
                y=(j/(nw-1)-.5)*sy; x=(i/nx-.5)*sx
                if jag and i in(0,nx): x+=(rn.random()-.6)*jag*(1 if i else -1)
                z=s*sz/2*(1 if 0<j<nw-1 else .7)+rn.uniform(-1,1)*sz*.06; v.append(M@V(x,y,z)); uv.append((x+seed*.37,y+s))
    f=[]; k=2*nw
    for i in range(nx):
        b=i*k
        for j in range(nw-1): f+=[(b+j,b+k+j,b+k+j+1,b+j+1),(b+nw+j,b+nw+j+1,b+k+nw+j+1,b+k+nw+j)]
        f+=[(b,b+nw,b+k+nw,b+k),(b+nw-1,b+k+nw-1,b+k+2*nw-1,b+2*nw-1)]
    for b in (0,nx*k):
        for j in range(nw-1): f.append((b+j,b+j+1,b+nw+j+1,b+nw+j))
    return mesh(v,f,m,False,uv)
def beam(a,b,w,t,m,jag=0,seed=0,up=(0,0,1)):
    a,b=Vector(a),Vector(b); x=(b-a); L=x.length; x.normalize(); y=Vector(up).cross(x); y=y.normalized() if y.length>1e-3 else V(0,1,0); z=x.cross(y); M=Matrix((x,y,z)).transposed().to_4x4(); M.translation=(a+b)/2; return box(L,w,t,M,m,jag,seed)
def ribbon(pts,w,m=None,ruf=.25,seed=0,sub=8,nw=7,up=(0,-1,0),freq=9):
    """kelp blade or strap with ruffled edges"""
    C=spline(pts,sub); n=len(C); w=w if isinstance(w,(list,tuple)) else [w]*len(pts); W=np.interp(np.linspace(0,1,n),np.linspace(0,1,len(w)),w); Tn=np.gradient(C,axis=0); Tn/=np.linalg.norm(Tn,axis=1)[:,None]+1e-9; v=[];uv=[]
    for i in range(n):
        x=np.cross(np.array(up,float),Tn[i]); x/=np.linalg.norm(x)+1e-9; u=np.cross(Tn[i],x)
        for j in range(nw): s=j/(nw-1)*2-1; v.append(C[i]+x*s*W[i]+u*W[i]*ruf*s*abs(s)*math.sin(i*freq/sub*1.3+seed+s*1.1)); uv.append((i/sub*.2+seed,s*W[i]))
    o=mesh(v,[(i*nw+j,i*nw+j+1,(i+1)*nw+j+1,(i+1)*nw+j) for i in range(n-1) for j in range(nw-1)],m,True,uv); so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.008; return o
# ---- scatter ----
def surf(o,n,seed=0,filt=None):
    """area-weighted surface samples in world space: [(pos,normal)]"""
    rn=np.random.default_rng(seed); me=o.data; A=np.empty(len(me.polygons)); me.polygons.foreach_get('area',A); c=np.empty(len(A)*3); me.polygons.foreach_get('center',c); c=c.reshape(-1,3); N=np.empty(len(A)*3); me.polygons.foreach_get('normal',N); N=N.reshape(-1,3); M=o.matrix_basis; Rm=M.to_3x3(); out=[]
    ids=rn.choice(len(A),size=min(n*12,60000),p=A/A.sum())
    for i in ids:
        p=M@Vector(c[i]); q=(Rm@Vector(N[i])).normalized()
        if filt is None or filt(p,q): out.append((p,q))
        if len(out)>=n: break
    return out
def _barn(seed):
    rn=random.Random(seed); seg=18; v=[];H=[(1,0),(.86,.35),(.66,.75),(.5,.95),(.4,.93),(.34,.6),(.3,.3)]; ph=[rn.random()*.5 for _ in range(6)]
    for i,(r,z) in enumerate(H):
        for j in range(seg): th=j/seg*2*math.pi; k=1+(.16*(abs(math.sin(th*3+ph[0]))-.5)+.05*math.sin(th*5+ph[1]))*(i<4); v.append((math.cos(th)*r*k,math.sin(th)*r*k,z*(1+.2*math.sin(th*3+ph[2])*(i in(2,3)))))
    f=[(i*seg+j,i*seg+(j+1)%seg,(i+1)*seg+(j+1)%seg,(i+1)*seg+j) for i in range(len(H)-1) for j in range(seg)]; f.append(tuple(range((len(H)-1)*seg,len(H)*seg))); return v,f
def inst(me,p,q,k,spin,flat=1):
    o=bpy.data.objects.new('i',me); bpy.context.collection.objects.link(o); M=q.to_track_quat('Z','Y').to_matrix().to_4x4()@Matrix.Rotation(spin,4,'Z')@Matrix.Diagonal((k,k,k*flat,1)); M.translation=p; o.matrix_basis=M; return o
def barnacles(o,n,r,m,seed=0,filt=None,clump=2.2,thr=0.0):
    rn=random.Random(seed); ms=[]
    for s in range(4): v,f=_barn(s+seed); b=mesh(v,f,m); ms.append(b.data); bpy.data.objects.remove(b)
    F=lambda p,q:(noise.noise(p*clump+V(seed,0,0))>thr) and (filt is None or filt(p,q))
    for p,q in surf(o,n,seed,F): inst(rn.choice(ms),p-q*r*.15,(q+V(rn.uniform(-.25,.25),rn.uniform(-.25,.25),rn.uniform(-.25,.25))).normalized(),r*rn.uniform(.35,1)**1.4*1.3,rn.random()*6,rn.uniform(.6,1.2))
def fur(o,n,L,w,m,seed=0,filt=None,grav=.4,comb=None,jit=.35):
    rn=np.random.default_rng(seed); v=[];f=[];uv=[]
    for p,q in surf(o,n,seed,filt):
        d=np.array(q)+rn.normal(0,jit,3)*.6+(np.array(comb(p)) if comb else 0); d/=np.linalg.norm(d); x=np.cross(d,rn.normal(0,1,3)); x/=np.linalg.norm(x); l=L*rn.uniform(.5,1.25); b=len(v); p=np.array(p)-np.array(q)*L*.1
        for k,wk in ((0,1),(.4,.85),(.75,.5)): c=p+d*l*k+np.array((0,0,-grav*l*k*k)); v+=[c-x*w*wk,c+x*w*wk]; uv+=[(k,0),(k,1)]
        v.append(p+d*l+np.array((0,0,-grav*l))); uv.append((1,.5)); f+=[(b,b+1,b+3,b+2),(b+2,b+3,b+5,b+4),(b+4,b+5,b+6)]
    return mesh(v,f,m,True,uv)
# ---- cloth ----
def drape(G,pin,m=None,col=(),frames=30,wind=(0,0,0),turb=0,mass=.25,bend=.4,sub=2,holes=0,hs=2.2,edge=(0,0,0,1),seed=0,thick=.012,closed=False,grav=1,collide=.02,pinf=None,shrink=0):
    """simulated cloth from a grid G[rows][cols]; pin(i,j)->weight; holes and edge(top,left,right,bottom) tear it"""
    G=np.array([[tuple(p) for p in r] for r in G],float); nr,nc=G.shape[:2]; J=nc if closed else nc-1
    ff=[(i*nc+j,i*nc+(j+1)%nc,(i+1)*nc+(j+1)%nc,(i+1)*nc+j) for i in range(nr-1) for j in range(J)]; o=mesh(G.reshape(-1,3),ff,m)
    g=o.vertex_groups.new(name='p')
    for i in range(nr):
        for j in range(nc):
            w=pin(i,j)
            if w>0: g.add([i*nc+j],w,'REPLACE')
    cm=[]
    for c in col: k=c.modifiers.new('c','COLLISION'); c.collision.thickness_outer=collide; c.collision.cloth_friction=8; cm.append((c,k))
    c=o.modifiers.new('cl','CLOTH'); s=c.settings; s.quality=5; s.mass=mass; s.tension_stiffness=s.compression_stiffness=25; s.shear_stiffness=12; s.bending_stiffness=bend; s.air_damping=1.5; s.vertex_group_mass='p'; s.pin_stiffness=1; s.effector_weights.gravity=grav; s.shrink_min=shrink
    c.collision_settings.use_collision=bool(col); c.collision_settings.distance_min=collide; c.collision_settings.collision_quality=2
    if any(wind) or turb:
        def eff(ty,st,rot=None):
            e=bpy.data.objects.new('w',None); bpy.context.collection.objects.link(e); bpy.context.view_layer.objects.active=e
            with bpy.context.temp_override(object=e,active_object=e): bpy.ops.object.forcefield_toggle()
            e.field.type=ty; e.field.strength=st; e.field.seed=seed+1
            if ty=='TURBULENCE': e.field.size=.6; e.field.flow=0
            if rot: e.rotation_euler=rot
            return e
        E=[]
        if any(wind): w=Vector(wind); E.append(eff('WIND',w.length,w.to_track_quat('Z','Y').to_euler()))
        if turb: E.append(eff('TURBULENCE',turb))
    else: E=[]
    sc=scratch(); C0=bpy.context.scene.collection.objects; mine=[o]+list(col)+E
    for x in mine: sc.collection.objects.link(x)
    vl=sc.view_layers[0]; vl.update(); sc.frame_start=1; sc.frame_end=frames+2; c.point_cache.frame_end=frames+2
    for fr in range(1,frames+1): sc.frame_set(fr)
    ev=o.evaluated_get(vl.depsgraph); X=np.empty(len(o.data.vertices)*3); ev.data.vertices.foreach_get('co',X); o.modifiers.remove(c)
    for e in E: bpy.data.objects.remove(e)
    for a,b in cm: a.modifiers.remove(b)
    for x in col: sc.collection.objects.unlink(x)
    sc.frame_set(1); X=X.reshape(nr,nc,3); bpy.data.objects.remove(o); return skin(X,m,sub,holes,hs,edge,seed,thick,closed)
def skin(X,m=None,sub=2,holes=0,hs=2.2,edge=(0,0,0,1),seed=0,thick=.012,closed=False):
    """refines a grid with splines then tears holes and ragged edges out of it"""
    from scipy.ndimage import zoom
    X=np.asarray(X,float); 
    if closed: X=np.concatenate([X,X[:,:1]],1)
    k=2**sub; nr,nc=X.shape[:2]; NR,NC=(nr-1)*k+1,(nc-1)*k+1
    Y=np.stack([zoom(X[...,d],(NR/nr,NC/nc),order=3 if sub else 1,mode='nearest') for d in range(3)],-1); f=[]; 
    if closed: Y[:,-1]=Y[:,0]
    asp=NR/NC*(1 if not closed else .5)
    for i in range(NR-1):
        a=i/(NR-1)
        for j in range(NC-1):
            b=j/(NC-1); q=V(b*hs*3,a*hs*3*asp,seed*3.7); n=noise.fractal(q,1,2,4); n2=noise.fractal(q*V(2.5,.35,1).length if 0 else V(q.x*3,q.y*.6,q.z+9),1,2,3)
            e=min((a if edge[0] else 9)/max(edge[0],.001),(b if edge[1] else 9)/max(edge[1],.001),((1-b) if edge[2] else 9)/max(edge[2],.001),((1-a) if edge[3] else 9)/max(edge[3],.001)) # distance to torn edges
            if holes and n*.9+n2*.35>1.05-holes: continue
            if e<.11+n*.12+n2*.16: continue
            f.append((i*NC+j,i*NC+j+1,(i+1)*NC+j+1,(i+1)*NC+j))
    uv=[(j/(NC-1),1-i/(NR-1)) for i in range(NR) for j in range(NC)]
    o=mesh(Y.reshape(-1,3),f,m,True,uv); bm=bmesh.new(); bm.from_mesh(o.data)
    if closed: bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5)
    bmesh.ops.delete(bm,geom=[v for v in bm.verts if not v.link_faces],context='VERTS'); bm.to_mesh(o.data); bm.free()
    if thick: s=o.modifiers.new('s','SOLIDIFY'); s.thickness=thick; s.offset=0
    return o
# ---- shader layers on kit.mat ----
def _nl(m): return m.node_tree.nodes,m.node_tree.links,m.node_tree.nodes.get('Principled BSDF')
def _mixin(m,fac,col,blend='MIX',sock='Base Color'):
    N,L,p=_nl(m); s=p.inputs[sock]; mx=N.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type=blend; L.new(fac,mx.inputs[0]) if not isinstance(fac,(int,float)) else setattr(mx.inputs[0],'default_value',fac)
    if s.links: L.new(s.links[0].from_socket,mx.inputs[6])
    else: mx.inputs[6].default_value=s.default_value
    if isinstance(col,(tuple,list)): mx.inputs[7].default_value=col
    else: L.new(col,mx.inputs[7])
    L.new(mx.outputs[2],s); return mx
def _rng(N,L,x,a,b,c=0,d=1): r=N.new('ShaderNodeMapRange'); r.inputs[1].default_value=a; r.inputs[2].default_value=b; r.inputs[3].default_value=c; r.inputs[4].default_value=d; r.interpolation_type='SMOOTHSTEP'; L.new(x,r.inputs[0]); return r.outputs[0]
def _math(N,L,op,a,b): n=N.new('ShaderNodeMath'); n.operation=op; [L.new(x,n.inputs[i]) if not isinstance(x,(int,float)) else setattr(n.inputs[i],'default_value',x) for i,x in enumerate((a,b))]; return n.outputs[0]
def grain(m,sx=2,sy=30):
    """re-aim the kit texture along the UVs: wood grain, chitin striation, rust streaks"""
    N,L,p=_nl(m); tc=[n for n in N if n.type=='TEX_COORD'][0]; mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(sx,sy,1); tos=[l.to_socket for l in L if l.from_node==tc]; L.new(tc.outputs['UV'],mp.inputs[0]); [L.new(mp.outputs[0],s) for s in tos]; return m
def tint(m,lo=.55,hi=1.3,warm=0):
    N,L,p=_nl(m); g=N.new('ShaderNodeNewGeometry'); r=N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color=(lo,lo,lo*(1+warm),1); r.color_ramp.elements[1].color=(hi,hi*(1-warm*.3),hi*(1-warm),1); L.new(g.outputs['Random Per Island'],r.inputs[0]); _mixin(m,1.0,r.outputs[0],'MULTIPLY'); return m
def layer(m,col,kind='up',lo=.2,hi=.6,scale=4,amt=1,nz=.5,rough_=None,blend='MIX'):
    """crust, moss, algae, stain: 'up' by facing, 'low'/'high' by world height lo..hi, 'spots' by noise alone"""
    N,L,p=_nl(m); g=N.new('ShaderNodeNewGeometry'); n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=scale; n.inputs['Detail'].default_value=9; n.inputs['Roughness'].default_value=.68; L.new(g.outputs['Position'],n.inputs['Vector']); nf=n.outputs['Fac']
    if kind=='spots': f=_rng(N,L,nf,lo,hi)
    else:
        sp=N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Normal' if kind=='up' else 'Position'],sp.inputs[0]); x=_math(N,L,'ADD',sp.outputs[2],_math(N,L,'MULTIPLY',_math(N,L,'SUBTRACT',nf,.5),nz*4)); f=_rng(N,L,x,lo,hi) if kind!='low' else _rng(N,L,x,lo,hi,1,0)
    f=_math(N,L,'MULTIPLY',f,amt); _mixin(m,f,rgb(col),blend)
    if rough_ is not None:
        mx=N.new('ShaderNodeMix'); s=p.inputs['Roughness']; mx.inputs[2].default_value=s.default_value
        if s.links: L.new(s.links[0].from_socket,mx.inputs[2])
        mx.inputs[3].default_value=rough_; L.new(f,mx.inputs[0]); L.new(mx.outputs[0],s)
    return m
def cracks(m,col='#ff6a1f',st=9,scale=3,w=.035,c=(0,0,0),r0=.3,r1=2,hot='#ffd27a',base=0):
    """glowing fissures, hottest near c and dying out by r1"""
    N,L,p=_nl(m); g=N.new('ShaderNodeNewGeometry'); n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=scale*1.3; n.inputs['Detail'].default_value=6; L.new(g.outputs['Position'],n.inputs['Vector'])
    ad=N.new('ShaderNodeVectorMath'); ad.operation='MULTIPLY_ADD'; L.new(n.outputs['Color'],ad.inputs[0]); ad.inputs[1].default_value=(.3,)*3; L.new(g.outputs['Position'],ad.inputs[2]); v=N.new('ShaderNodeTexVoronoi'); v.feature='DISTANCE_TO_EDGE'; v.inputs['Scale'].default_value=scale; L.new(ad.outputs[0],v.inputs['Vector'])
    ds=N.new('ShaderNodeVectorMath'); ds.operation='DISTANCE'; L.new(g.outputs['Position'],ds.inputs[0]); ds.inputs[1].default_value=c; fall=_rng(N,L,ds.outputs['Value'],r0,r1,1,0); wd=_math(N,L,'MULTIPLY',_math(N,L,'ADD',fall,.15),w); f=_math(N,L,'DIVIDE',v.outputs['Distance'],wd); f=_rng(N,L,f,.25,1,1,0)
    cr=N.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].color=rgb(col); cr.color_ramp.elements[1].color=rgb(hot); L.new(_math(N,L,'MULTIPLY',f,fall),cr.inputs[0]); L.new(cr.outputs[0],p.inputs['Emission Color']); L.new(_math(N,L,'ADD',_math(N,L,'MULTIPLY',_math(N,L,'MULTIPLY',f,fall),st),_math(N,L,'MULTIPLY',fall,base)),p.inputs['Emission Strength'])
    _mixin(m,_rng(N,L,v.outputs['Distance'],0,w*1.6,.85,0),(.012,.008,.006,1)); return m
def sheer(m,tr=.25,col=None):
    """thin wet cloth: lets back light through"""
    N,L,p=_nl(m); t=N.new('ShaderNodeBsdfTranslucent'); t.inputs[0].default_value=rgb(col or '#8fb8b0'); mx=N.new('ShaderNodeMixShader'); mx.inputs[0].default_value=tr; o=[n for n in N if n.type=='OUTPUT_MATERIAL'][0]; L.new(p.outputs[0],mx.inputs[1]); L.new(t.outputs[0],mx.inputs[2]); L.new(mx.outputs[0],o.inputs[0]); return m
def fresglow(m,col,s):
    N,L,p=_nl(m); lw=N.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value=.45; p.inputs['Emission Color'].default_value=rgb(col); L.new(_math(N,L,'MULTIPLY',lw.outputs['Facing'],s),p.inputs['Emission Strength']); return m
def lava(col='#ff5a14',hot='#fff0b0',s=14,scale=3): 
    m=mat('lava','#1a0a05',rough=.8,bump=0,ao=False); N,L,p=_nl(m); n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=scale; n.inputs['Detail'].default_value=7; tc=N.new('ShaderNodeTexCoord'); L.new(tc.outputs['Object'],n.inputs[0]); r=N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.33; r.color_ramp.elements[0].color=(.02,.004,.001,1); r.color_ramp.elements[1].position=.72; r.color_ramp.elements[1].color=rgb(hot); e=r.color_ramp.elements.new(.52); e.color=rgb(col); L.new(n.outputs[0],r.inputs[0]); L.new(r.outputs[0],p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value=s; return m
# ---- parts ----
def hand(M,m,nail,curl=(.2,.2,.2,.2,.3),spread=.12,side=1,vox=.022,slim=1,seed=0,claw=1):
    """wrist at origin, fingers up local +Z, palm faces -Y, thumb to side*X, about 1 unit long; curl 0 straight to 1 fist (index..little, thumb)"""
    with grp(M) as g:
        P=[sweep([(0,.0,-.12),(0,0,.05),(0,.0,.25),(0,0,.45)],[.1*slim,.12,.2,.19],None,flat=.42,up=(0,1,0)),ball((side*.12,-.05,.2),.09)]; nails=[]
        for k in range(4):
            x=side*(.15-.1*k); a=spread*(1.4-k)*side; ln=[.2,.225,.21,.165][k]*1.08; p=V(x,0,.42-.02*abs(k-1)); Q=[p]; ang=0
            for q,l in enumerate((ln,ln*.72,ln*.55)): ang+=curl[k]*(1.1,1.5,.9)[q]; d=V(math.sin(a),-math.sin(ang),math.cos(ang)*math.cos(a)).normalized(); p=p+d*l; Q.append(p)
            r=.047*slim; pts=[Q[0],Q[0].lerp(Q[1],.5),Q[1],Q[1].lerp(Q[2],.5),Q[2],Q[3]]; P.append(sweep(pts,[r*1.25,r*.92,r*1.18,r*.82,r*1.05,r*.6],None,seg=12,sub=4)); d=(Q[3]-Q[2]).normalized(); nails.append((Q[3],d))
        c=curl[4]; Q=[V(side*.14,-.02,.1),V(side*.27,-.07,.24),V(side*(.36-.12*c),-.09-.1*c,.39),V(side*(.4-.27*c),-.1-.17*c,.52)]; P.append(sweep(Q,[.08,.06*slim,.056*slim,.032],None,seg=12,sub=5)); nails.append((Q[3],(Q[3]-Q[2]).normalized()))
        for k in range(4): x=side*(.12-.085*k); P.append(sweep([(x*.4,.075,.1),(x,.085,.4)],[.014,.02],None,seg=8,sub=4))
        h=fuse(P,m,vox,4,.012,9,seed)
        for q,d in nails: n=d.cross(V(1,0,0)); sweep([q-d*.05+V(0,.02,0),q+d*.03+V(0,.012,0),q+d*.07*claw+V(0,-.012,0)],[.03*slim,.024*slim,.006],nail,seg=8,sub=4,flat=.6)
    return h
def lantern(p,k,iron,g,lit='#ffb35a',e=6):
    p=Vector(p)
    with grp(T(*p)@S(k)):
        ball((0,0,-.28),.13,g,s=(1,1,1.35),seg=20)
        for a in range(6): t=a/6*6.283; c,s=math.cos(t),math.sin(t); sweep([(c*.1,s*.1,-.05),(c*.2,s*.2,-.2),(c*.2,s*.2,-.4),(c*.12,s*.12,-.52)],.017,iron,seg=8,sub=5)
        sweep([(0,0,-.55),(0,0,-.5)],[.17,.14],iron,sub=2); sweep([(0,0,-.09),(0,0,-.03),(0,0,.05)],[.21,.13,.03],iron,sub=3); torus(.05,.013,iron,T(0,0,.1)@R(90,0,20))
        for z in (-.2,-.4): torus(.2,.014,iron,T(0,0,z))
    pt(p+V(0,-.32*k,-.25*k),e,lit,.08)
def chain(a,b,sag,r,m):
    a,b=Vector(a),Vector(b); L=(b-a).length+sag; n=max(3,int(L/(r*2.5))); P=[a.lerp(b,t/n)+V(0,0,-sag*4*(t/n)*(1-t/n)) for t in range(n+1)]; me=None
    for i in range(n):
        c=(P[i]+P[i+1])/2; d=(P[i+1]-P[i]).normalized()
        if me is None: o=torus(1,.27,m,None,20,8); me=o.data; [setattr(v,'co',V(v.co.x*1.45,v.co.y*.85,v.co.z)) for v in me.vertices]; bpy.data.objects.remove(o)
        o=bpy.data.objects.new('l',me); bpy.context.collection.objects.link(o); M=d.to_track_quat('X','Z').to_matrix().to_4x4()@Matrix.Rotation(math.pi/2*(i%2)+.3,4,'X')@S(r); M.translation=c; o.matrix_basis=M
def skull(M,m,dark=None,vox=.02,seed=0,jaw=True,socket=None):
    """human skull about 1 unit tall facing -Y, sitting on its centre"""
    with grp(M):
        L=[ball((0,.06,.12),.4,s=(.86,1.05,.92)),ball((0,-.26,-.16),.2,s=(1.05,.75,.95)),sweep([(-.31,-.12,.02),(-.2,-.36,.1),(0,-.39,.12),(.2,-.36,.1),(.31,-.12,.02)],[.06,.065,.06,.065,.06])]+[sweep([(s*.17,-.34,-.13),(s*.3,-.2,-.12),(s*.33,.02,-.08)],[.06,.055,.045]) for s in (-1,1)]
        if jaw: L.append(sweep([(-.28,.0,-.2),(-.23,-.16,-.42),(0,-.32,-.47),(.23,-.16,-.42),(.28,0,-.2)],[.05,.07,.075,.07,.05]))
        o=fuse(L,m,vox,4,.012,6,seed)
        def cut(p,r,s,rot=(0,0,0)):
            b=ball(p,r,s=s,rot=rot,seg=24); fast.cutball(o,b)
        for s in (-1,1): cut((s*.155,-.42,-.02),.115,(1.05,1.6,.95))
        cut((0,-.44,-.18),.06,(.8,1.6,1.4)); cut((0,-.1,-.32),.17,(.9,.8,.5)); 
        for f in o.data.polygons: f.use_smooth=True
        for i in range(8): x=(i-3.5)*.042; ball((x,-.385+abs(x)*.35,-.31),.026,m,s=(.75,.7,1.35),seg=10); ball((x,-.375+abs(x)*.35,-.385),.024,m,s=(.75,.7,1.1),seg=10) if jaw else 0
        if dark: 
            for s in (-1,1): ball((s*.15,-.27,-.02),.11,dark,seg=16)
    return o
def turn(deg):
    Rm=R(0,0,deg)
    for o in list(bpy.data.objects):
        if o.type in('MESH','LIGHT','CURVE') and o.parent is None: o.matrix_basis=Rm@o.matrix_basis
def shot(F,el=14,lens=75,cx=0,foot=.06):
    c=bpy.data.cameras.new('c'); c.lens=lens; o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); sc=bpy.context.scene; sc.camera=o; sc.render.resolution_x=sc.render.resolution_y=960; cz=F*.45; a=math.radians(el); d=F/(2*math.tan(c.angle/2))
    for _ in range(8): t=V(cx,0,cz); o.location=t+V(0,-math.cos(a)*d,math.sin(a)*d); o.rotation_euler=(t-o.location).to_track_quat('-Z','Y').to_euler(); upd(); y=world_to_camera_view(sc,o,V(cx,0,0)).y; cz+=(y-foot)*F
    return o
def finish(name,png,bloom=.4,sat=1.0,sharp=.35,gain=1.0,fire=0,violet=0,preview=False):
    """grade: saturation, micro contrast, bloom that also lifts alpha so glows bleed softly outside the silhouette"""
    from PIL import Image, ImageFilter
    im=Image.open(png).convert('RGBA'); a=np.asarray(im).astype(np.float32)/255; A=a[...,3:]; C=a[...,:3]*A; w=im.size[0]
    def blur(x,r): 
        from scipy.ndimage import gaussian_filter
        q=x[::4,::4] if r>8 else x; y=np.stack([gaussian_filter(q[...,i],r/(4 if r>8 else 1)) for i in range(x.shape[-1])],-1)
        return np.stack([np.asarray(Image.fromarray(y[...,i]).resize((w,w),Image.BICUBIC)) for i in range(x.shape[-1])],-1) if r>8 else y
    if fire: # AgX bleaches flame towards pink; pull warm highlights back to amber
        k=np.clip((C[...,0]-.6)/.3,0,1)*np.clip((C[...,0]-C[...,2])/.12,0,1)*fire; C=C.copy(); lum=np.clip((C[...,1]-.45)/.5,0,1); C[...,2]*=1-k*(.75-.3*lum); C[...,1]*=1-k*(.3-.2*lum)
    if violet:
        k=np.clip((C[...,2]-.55)/.35,0,1)*np.clip((C[...,2]-C[...,1])/.1,0,1)*violet; C=C.copy(); C[...,1]*=1-.42*k; C[...,0]*=1-.12*k
    s=w/960; mx=C.max(-1,keepdims=True); mn=C.min(-1,keepdims=True); hot=np.clip((mx-.62)/.3,0,1)*np.clip((mx-mn)/.35,0,1); G=blur(C*hot,9*s if 9*s>8 else 8.1)*.7+blur(C*hot,30*s)*1.0
    L=C.mean(-1,keepdims=True); C=np.clip(L+(C-L)*sat,0,1); C=C+(C-blur(C,1.4*s))*sharp+(C-blur(C,16*s))*.18; C=np.clip(C*gain,0,1); G=G*bloom; C=1-(1-C)*(1-np.clip(G,0,1)); A=np.clip(np.maximum(A,1-(1-A)*(1-np.clip(G.max(-1,keepdims=True)*1.05,0,1))),0,1); rgbo=np.where(A>.003,np.clip(C/np.maximum(A,.003),0,1),0); out=Image.fromarray((np.concatenate([rgbo,A],-1)*255+.5).astype(np.uint8),'RGBA')
    if preview: 
        sheet=Image.new('RGB',(w+w//2,w),(38,84,88)); sheet.paste(out,(0,0),out); y=10
        for q in (260,130,80): t=out.resize((q*w//960 if w>960 else q,)*2,Image.LANCZOS); sheet.paste(t,(w+20,y),t); y+=q+10
        sheet.save(png.replace('.png','_p.png')); return
    out.resize((960,960),Image.LANCZOS).save(OUTD+name+'.webp',quality=87,method=6)
def go(name,build,attack=False):
    """argv: pose(0/1) mode(p|f) [px samples]"""
    fl=[a for a in sys.argv if a in('-r','-g')]; sys.argv[:]=[a for a in sys.argv if a not in fl]; t=time.time(); at=int(sys.argv[1]); mode=sys.argv[2]; px=int(sys.argv[3]) if len(sys.argv)>3 else (512 if mode=='p' else 960); sm=int(sys.argv[4]) if len(sys.argv)>4 else (16 if mode=='p' else 80)
    id=name+('_a' if at else ''); B='/home/claude/studio/bossA/cache/'+id; os.makedirs('/home/claude/studio/bossA/cache',exist_ok=True); import json
    if '-r' in fl: bpy.ops.wm.open_mainfile(filepath=B+'.blend'); kw=json.load(open(B+'.json'))
    else: reset(); kw=build(at) or {}; ('s' in fast._S) and bpy.data.scenes.remove(fast._S.pop('s')); bpy.ops.wm.save_as_mainfile(filepath=B+'.blend'); json.dump(kw,open(B+'.json','w'))
    if '-g' in fl: print('built',round(time.time()-t)); return
    print('built',round(time.time()-t),'polys',sum(len(o.data.polygons) for o in bpy.data.objects if o.type=='MESH')); f=render('bossA/'+id+('' if mode=='f' else '_prev'),px,samples=sm); print('rendered',round(time.time()-t)); finish(id,f,preview=True,**kw)
    if mode=='f': finish(id,f,**kw)
def robe(prof,m,ph=(-180,180),folds=12,depth=.1,seed=1,tear=.2,holes=0,rows=36,cols=130,sub=2,hs=2,thick=.02,pinch=1.6,sway=None,t0=0.,side=0,drift=.5,top=0):
    """draped cloth of revolution. prof [(z,rx,ry,cy[,cx])] top to bottom; ph is the arc in degrees with 0 at the front (-Y), so a gap makes an open cloak"""
    P=np.array([tuple(p)+(0,)*(5-len(p)) for p in prof],float); C=spline(P[:,:3],10); C2=spline(np.c_[P[:,3:],P[:,0]],10); n=len(C); G=[]; closed=abs(ph[1]-ph[0])>=360; rn=random.Random(seed); a1,a2,a3=[rn.random()*6 for _ in range(3)]; f2=folds*1.63 if not closed else round(folds*1.63)
    for i in range(rows):
        t=i/(rows-1); k=t*(n-1); a=min(int(k),n-2); w=k-a; z,rx,ry=C[a]*(1-w)+C[a+1]*w; cy,cx,_=C2[a]*(1-w)+C2[a+1]*w; row=[]; am=depth*(t0+(1-t0)*t**.75)
        if sway: sx,sy=sway(t); cx+=sx; cy+=sy
        for j in range(cols):
            p=ph[0]+(ph[1]-ph[0])*j/(cols if closed else cols-1); th=math.radians(p); q=noise.noise(V(math.cos(th)*1.5,math.sin(th)*1.5,t*2.2*drift+seed*2.1)); q2=noise.noise(V(math.cos(th)*4,math.sin(th)*4,t*5+seed))
            s1=math.sin(th*folds+a1+q*3.2); s2=math.sin(th*f2+a2+q*4); fo=(abs(s1)**.7*math.copysign(1,s1))*.62+s2*.3+q2*.3; fo=1-abs(1-fo)**pinch if fo>0 else fo; r=1+0*t
            row.append(((rx+fo*am)*math.sin(th)+cx,-(ry+fo*am)*math.cos(th)+cy,z+q2*depth*.5*t))
        G.append(row)
    return skin(G,m,sub,holes,hs,(top,side,side,tear),seed,thick,closed)
def flamemat(col='#ff7a1e',hot='#ffe9a0',s=10,soft=1.6):
    m=bpy.data.materials.new('flame'); m.use_nodes=True; N,L,p=_nl(m); N.remove(p); o=[n for n in N if n.type=='OUTPUT_MATERIAL'][0]; lw=N.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value=.5; f=_math(N,L,'SUBTRACT',1,lw.outputs['Facing']); f=_math(N,L,'POWER',f,soft); tc=N.new('ShaderNodeNewGeometry'); n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=5; n.inputs['Detail'].default_value=5; L.new(tc.outputs['Position'],n.inputs[0]); f=_math(N,L,'MULTIPLY',f,_rng(N,L,n.outputs[0],.25,.6,.35,1)); e=N.new('ShaderNodeEmission'); r=N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color=rgb(col); r.color_ramp.elements[0].position=.35; r.color_ramp.elements[1].color=rgb(hot); L.new(f,r.inputs[0]); L.new(r.outputs[0],e.inputs[0]); e.inputs[1].default_value=s; t=N.new('ShaderNodeBsdfTransparent'); mx=N.new('ShaderNodeMixShader'); L.new(f,mx.inputs[0]); L.new(t.outputs[0],mx.inputs[1]); L.new(e.outputs[0],mx.inputs[2]); L.new(mx.outputs[0],o.inputs[0]); return m
def flames(p,k,m,n=9,seed=0,spread=.5,lean=(0,0)):
    r=random.Random(seed); p=Vector(p)
    for i in range(n):
        a=r.random()*6.3; d=spread*r.random()**.6*k; h=k*r.uniform(.5,1.25)*(1-.45*d/(spread*k+1e-6)); b=p+V(math.cos(a)*d,math.sin(a)*d*.7,0); w=lambda s:V(r.uniform(-.13,.13)*k+lean[0]*h*s,r.uniform(-.06,.06)*k+lean[1]*h*s,0); sweep([b+V(0,0,-.05*k),b+w(.25)+V(0,0,h*.3),b+w(.6)+V(0,0,h*.65),b+w(1)*1.4+V(0,0,h)],[.1*k,.17*k,.09*k,.004],m,seg=16,sub=7)
def motes(c,sz,n,r,m,seed=0,streak=1):
    rn=random.Random(seed); c=Vector(c)
    for i in range(n): ball(c+V(*(rn.gauss(0,1)*s*.5 for s in sz)),r*rn.uniform(.3,1)**1.5*1.4,m,s=(1,1,rn.uniform(1,streak)),seg=8)
def alpha(m,a):
    """edge-weighted transparency for wet gauze and water"""
    N,L,p=_nl(m); t=N.new('ShaderNodeBsdfTransparent'); mx=N.new('ShaderNodeMixShader'); lw=N.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value=.35; L.new(_rng(N,L,lw.outputs['Facing'],0,.9,a,1),mx.inputs[0]); o=[n for n in N if n.type=='OUTPUT_MATERIAL'][0]; s=o.inputs[0].links[0].from_socket; L.new(t.outputs[0],mx.inputs[1]); L.new(s,mx.inputs[2]); L.new(mx.outputs[0],o.inputs[0]); return m
