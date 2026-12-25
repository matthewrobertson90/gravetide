"""Hero sculpting helpers on top of kit.py. Objects sit around the origin; cam0 frames a square of the given size."""
import sys; sys.path.insert(0,'/home/claude/studio')
from kit import *
from mathutils import Matrix
import numpy as np
V=Vector; HERO='/home/claude/studio/cards/hero/'; Q=dict(px=576,s=48)
def begin(seed=1,world=('#171c20',.45)):
    sc=reset(); random.seed(seed); b=sc.world.node_tree.nodes.get('Background') or [n for n in sc.world.node_tree.nodes if n.type=='BACKGROUND'][0]; b.inputs[0].default_value=rgb(world[0]); b.inputs[1].default_value=world[1]; return random.Random(seed)
def cam0(size=2.6,el=0,az=0,lens=85,at=(0,0,0),roll=0):
    c=bpy.data.cameras.new('c'); c.lens=lens; o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); bpy.context.scene.camera=o; d=size/(2*math.tan(c.angle/2)); e,a=math.radians(el),math.radians(az); at=V(at); o.location=at+V((math.sin(a)*math.cos(e)*d,-math.cos(a)*math.cos(e)*d,math.sin(e)*d)); q=(at-o.location).to_track_quat('-Z','Y').to_matrix()@Matrix.Rotation(math.radians(roll),3,'Z'); o.rotation_euler=q.to_euler(); return o
def shoot(name,opaque=False):
    sc=bpy.context.scene; sc.cycles.samples=Q['s']; r=sc.render; r.resolution_x=r.resolution_y=Q['px']; r.film_transparent=not opaque; i=r.image_settings; i.file_format='OPEN_EXR'; i.color_mode='RGBA'; i.color_depth='16'; import aaa; aaa._mats(2.2); sc.cycles.samples=min(Q['s'],int(os.environ.get('AAA_SMP',999))+8); r.filepath=HERO+name+'.exr'; sc.cycles.adaptive_threshold=.03; sc.cycles.max_bounces=8; sc.cycles.transmission_bounces=8
    with open('/tmp/render.lock','w') as l: fcntl.flock(l,fcntl.LOCK_EX); bpy.ops.render.render(write_still=True)
    import exr2npy; exr2npy.conv(r.filepath)
def three(key=('#ffe2b8',.72),rim=('#d6dde0',.5),kick=('#e0906a',.35),s=1.):
    """house light around the origin for a subject about 2 units across"""
    if key: lamp((-2.6*s,-3*s,2.6*s),260*key[1]*s*s,key[0],1.2*s,(0,0,0))
    if rim: lamp((2.4*s,2.6*s,2*s),700*rim[1]*s*s,rim[0],.9*s,(0,0,0)); lamp((-2.6*s,2.4*s,.4*s),300*rim[1]*s*s,rim[0],.8*s,(0,0,0))
    if kick: lamp((1.8*s,-2.2*s,-1.8*s),60*kick[1]*s*s,kick[0],1*s,(0,0,0))
# ---------- materials ----------
def attrglow(m,col,strength,attr='glow',hot=None):
    """adds emission driven by a vertex attribute to an existing kit material"""
    N=m.node_tree.nodes; L=m.node_tree.links; p=N.get('Principled BSDF'); a=N.new('ShaderNodeAttribute'); a.attribute_name=attr; r=N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color=(0,0,0,1); r.color_ramp.elements[1].color=rgb(hot or col); e=r.color_ramp.elements.new(.45); e.color=tuple(x*.35 for x in rgb(col)[:3])+(1,); L.new(a.outputs['Fac'],r.inputs[0]); L.new(r.outputs[0],p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value=strength; return m
def ice(col='#a9e6ff',deep='#0f5f86',rough_=.12,trans=.75,frost=.5,scale=3):
    m=mat('ice',col,deep,rough=rough_,scale=scale,bump=.25,ao=False); N=m.node_tree.nodes; L=m.node_tree.links; p=N.get('Principled BSDF'); p.inputs['IOR'].default_value=1.32; p.inputs['Coat Weight'].default_value=.6; n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=scale*1.4; n.inputs['Detail'].default_value=9; n.inputs['Roughness'].default_value=.7; r=N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.42; r.color_ramp.elements[1].position=.62; r.color_ramp.elements[0].color=(trans,)*3+(1,); r.color_ramp.elements[1].color=(trans*(1-frost),)*3+(1,); L.new(n.outputs[0],r.inputs[0]); L.new(r.outputs[0],p.inputs['Transmission Weight']); p.inputs['Subsurface Weight'].default_value=.5; p.inputs['Subsurface Radius'].default_value=(.1,.3,.45); p.inputs['Subsurface Scale'].default_value=.4; return m
def polish(): return mat('polish','#c3ccd0','#59666e',rough=.24,metal=.95,scale=3,bump=.05,wet=.3)
def steel(rusty=.5,dark=False): return mat('steel','#aab4b4' if not dark else '#4c5a5e','#5b3524' if rusty>.4 else '#3a464a',rough=.33,metal=.92,scale=5,bump=.13,wet=.3)
# ---------- meshes ----------
def mesh(vs,fs,m=None,smooth=True):
    me=bpy.data.meshes.new('m'); me.from_pydata([tuple(v) for v in vs],[],fs); me.validate(); me.update(); o=bpy.data.objects.new('m',me); bpy.context.collection.objects.link(o); return _add(o,m,smooth)
def _add(o,m,smooth=True):
    if m: o.data.materials.clear(); o.data.materials.append(m)
    for f in o.data.polygons: f.use_smooth=smooth
    return o
def mod(o,t,**k):
    a=o.modifiers.new('x',t); [setattr(a,i,j) for i,j in k.items()]; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o; bpy.ops.object.modifier_apply(modifier='x'); return o
def chunk(p,r,m=None,n=16,seed=0,s=(1,1,1),bev=.04,sub=0):
    """angular broken rock, coal or ice: hull of random points, chipped edges"""
    rn=random.Random(seed*91+7); bm=bmesh.new()
    for i in range(n):
        v=V((rn.gauss(0,1),rn.gauss(0,1),rn.gauss(0,1))).normalized()*rn.uniform(.8,1.05); bm.verts.new((v.x*r*s[0],v.y*r*s[1],v.z*r*s[2]))
    h=bmesh.ops.convex_hull(bm,input=bm.verts); bmesh.ops.delete(bm,geom=[g for g in h['geom_interior'] if isinstance(g,bmesh.types.BMVert)],context='VERTS'); me=bpy.data.meshes.new('c'); bm.to_mesh(me); o=bpy.data.objects.new('c',me); bpy.context.collection.objects.link(o); o.location=p; bpy.context.view_layer.update()
    if bev: mod(o,'BEVEL',width=bev*r,segments=2,limit_method='ANGLE')
    return _add(o,m,False)
def crystal(p,d,r,l,m=None,seed=0,sides=6,tip=.35,base=.75):
    """hexagonal crystal from p along d, irregular facets, sheared point"""
    rn=random.Random(seed*13+1); d=V(d).normalized(); q=d.to_track_quat('Z','Y').to_matrix(); a0=rn.random()*6; vs=[]; rr=[rn.uniform(.75,1.15) for _ in range(sides)]
    for z,k in ((0,base),(l*(1-tip)*rn.uniform(.85,1),1)): vs+=[q@V((math.cos(a0+i/sides*6.2832)*r*rr[i]*k,math.sin(a0+i/sides*6.2832)*r*rr[i]*k,z+(rn.uniform(-.12,.12)*l*tip if z else 0)))+V(p) for i in range(sides)]
    vs.append(q@V((rn.uniform(-.3,.3)*r,rn.uniform(-.3,.3)*r,l))+V(p)); n=sides; fs=[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]+[(n+i,n+(i+1)%n,2*n) for i in range(n)]+[tuple(range(n))[::-1]]; o=mesh(vs,fs,m,False); mod(o,'BEVEL',width=r*.05,segments=2,limit_method='ANGLE'); return _add(o,m,False)
def lathe(prof,m=None,seg=64,at=(0,0,0),d=(0,0,1)):
    """profile [(radius,z)] spun about its axis and pointed along d"""
    q=V(d).normalized().to_track_quat('Z','Y').to_matrix(); vs=[]; k=len(prof)
    for r,z in prof: vs+=[q@V((math.cos(i/seg*6.28318)*r,math.sin(i/seg*6.28318)*r,z))+V(at) for i in range(seg)]
    return mesh(vs,[(a*seg+i,a*seg+(i+1)%seg,(a+1)*seg+(i+1)%seg,(a+1)*seg+i) for a in range(k-1) for i in range(seg)],m)
def interp(pts,n):
    """Catmull-Rom resample"""
    P=[V(p) for p in pts]; P=[P[0]*2-P[1]]+P+[P[-1]*2-P[-2]]; out=[]; k=len(P)-3
    for i in range(n):
        t=i/(n-1)*k; a=min(int(t),k-1); t-=a; p0,p1,p2,p3=P[a:a+4]; out.append(.5*((2*p1)+(p2-p0)*t+(2*p0-5*p1+4*p2-p3)*t*t+(3*p1-p0-3*p2+p3)*t**3))
    return out
def blade(spine,edge,t=.05,m=None,n=60,nick=.0,seed=0,both=False):
    """forged blade between a thick spine line and a keen edge line (in the XZ plane, thickness along Y)"""
    rn=random.Random(seed); S=interp([(x,0,z) for x,z in spine],n); E=interp([(x,0,z) for x,z in edge],n); vs=[]
    for a,b in zip(S,E):
        b=b+(a-b).normalized()*(rn.random()**4*nick) if (a-b).length>1e-5 else b
        for f,h in ((0,(.25 if both else 1)),(.12,1),(.55,.95),(.62,.6),(1,0)): q=a.lerp(b,f); vs+=[q+V((0,-t*h/2,0)),q+V((0,t*h/2,0))]
    w=10; fs=[]
    for i in range(n-1):
        for k in range(4):
            a=i*w+k*2; b=a+w; fs+=[(a,a+2,b+2,b),(a+1,b+1,b+3,a+3)]
        fs.append((i*w,i*w+w,i*w+w+1,i*w+1))
    o=mesh(vs,fs,m,False); mod(o,'BEVEL',width=.004,segments=1,limit_method='ANGLE',angle_limit=.6); return _add(o,m,False)
def turn(objs,M):
    for o in objs: o.data.transform(o.matrix_world); o.matrix_world=Matrix.Identity(4); o.data.transform(M); o.data.update()
def allobj(): bpy.context.view_layer.update(); return [o for o in bpy.context.scene.objects if o.type=='MESH']
def R(x=0,y=0,z=0): return Euler([math.radians(a) for a in (x,y,z)]).to_matrix().to_4x4()
def cut(o,p,r,s=(1,1,1),rot=(0,0,0)):
    b=ball(p,r,s=s,rot=rot); m=o.modifiers.new('b','BOOLEAN'); m.operation='DIFFERENCE'; m.object=b; m.solver='EXACT'; bpy.context.view_layer.objects.active=o; bpy.ops.object.modifier_apply(modifier='b'); bpy.data.objects.remove(b); return o
def crust(o,scale=2.5,depth=.06,width=.12,seed=0,power=1.):
    """breaks a surface into plates; the seams go into the 'glow' attribute"""
    me=o.data; bpy.context.view_layer.update(); a=me.attributes.new('glow','FLOAT','POINT'); off=V((seed*3.7,seed*1.9,seed*5.1)); g=[]; mv=[]
    for v in me.vertices:
        q=(o.matrix_world@v.co)*scale+off; q=q+V((noise.noise(q*2),noise.noise(q*2+V((9,0,0))),noise.noise(q*2+V((0,9,0)))))*.35; d,_=noise.voronoi(q); e=d[1]-d[0]; k=max(0,1-e/width); g.append(k**power); mv.append(v.normal*((min(e/width/1.6,1)-.5)*depth+noise.fractal(q*2.5,1,2,5)*depth*.4))
    for v,d in zip(me.vertices,mv): v.co+=d
    a.data.foreach_set('value',g); me.update(); return o
def barnacles(o,n,m,seed=0,size=(.02,.05),where=None,cluster=5):
    """clustered volcano-shaped barnacles standing on the surface"""
    rn=random.Random(seed); me=o.data; bpy.context.view_layer.update(); M=o.matrix_world; N=M.to_3x3(); vs=[(M@v.co,(N@v.normal).normalized()) for v in me.vertices]; vs=[a for a in vs if where is None or where(a[0],a[1])]
    if not vs: return
    C=[rn.choice(vs) for _ in range(max(1,n//cluster))]; out=[]; rad=size[1]*4
    for c,cn in C:
        near=[a for a in rn.sample(vs,min(len(vs),4000)) if (a[0]-c).length<rad] or [(c,cn)]
        for _ in range(cluster): p,nn=rn.choice(near); r=rn.uniform(*size); out.append(lathe([(r*1.1,-r*.3),(r,r*.1),(r*.62,r*.85),(r*.45,r*.9),(r*.36,r*.75),(r*.3,r*.2),(0,r*.1)],m,10,p,nn+V((rn.uniform(-.2,.2),rn.uniform(-.2,.2),rn.uniform(-.2,.2)))))
    bpy.ops.object.select_all(action='DESELECT'); [x.select_set(True) for x in out]; bpy.context.view_layer.objects.active=out[0]; bpy.ops.object.join(); return bpy.context.object
def bone(a,b,r,m,knob=1.6):
    """long bone with knuckled ends"""
    a,b=V(a),V(b); d=(b-a); l=d.length; d.normalize(); s=d.orthogonal().normalized(); q=[a.lerp(b,t) for t in (0,.12,.35,.65,.88,1)]; o=[tube([tuple(x) for x in q],[r*1.25,r*1.05,r*.72,r*.7,r*1.02,r*1.2])]
    for e in (a,b): o+=[ball(tuple(e+s*r*.55),r*knob*.72,seg=20),ball(tuple(e-s*r*.55),r*knob*.72,seg=20)]
    return fuse(o,m,max(r*.22,.006),3,r*.18,3/r*.12)
def skull(m,teeth=None,jaw=0.,at=(0,0,0),M=None,voxel=.014,eye=1.,sock=None):
    """human skull facing -Y about 1.3 units tall; jaw opens in units. M orients it"""
    B=[ball((0,.12,.26),.5,s=(.86,1.05,.9)),ball((0,-.1,.3),.42,s=(.92,.9,.86)),ball((0,-.27,-.02),.27,s=(1.05,.8,.95)),ball((0,-.36,-.22),.17,s=(1.15,.8,.75))]
    for s in (-1,1): B+=[tube([(s*.1,-.5,.17),(s*.24,-.47,.21),(s*.38,-.3,.16)],[.06,.075,.06]),tube([(s*.16,-.42,-.1),(s*.33,-.34,-.06),(s*.42,-.1,.0),(s*.4,.12,.04)],[.06,.085,.055,.04]),ball((s*.3,-.02,.2),.2,s=(.75,1,1))]
    o=fuse(B,None,voxel,5,.016,5,3)
    for s in (-1,1): cut(o,(s*.185,-.5,.055),.135*eye,(1.02,1.3,.9),(0,0,0)); cut(o,(s*.46,-.12,.13),.13,(.55,1.4,1.2))
    cut(o,(0,-.55,-.12),.062,(.85,1.5,1.35)); cut(o,(0,-.16,-.42),.2,(1,1.2,.7)); _add(o,m); out=[o]
    j=[tube([(-.36,.02,-.12-jaw*.2),(-.34,-.06,-.36-jaw*.7),(-.17,-.36,-.5-jaw),(0,-.43,-.52-jaw),(.17,-.36,-.5-jaw),(.34,-.06,-.36-jaw*.7),(.36,.02,-.12-jaw*.2)],[.045,.07,.075,.085,.075,.07,.045]),ball((0,-.42,-.55-jaw),.085,s=(1.3,.8,.8))]; out.append(fuse(j,m,voxel,4,.012,6,5))
    for up in (0,1):
        for i in range(12):
            a=(i-5.5)*.2; x=math.sin(a)*.235; y=-.19-math.cos(a)*.3; z=-.335 if up else -.42-jaw; h=.058*(1.1-abs(a)*.25); out.append(ball((x,y,z),.03,teeth or m,s=(.85,.7,h/.03),seg=12))
    if M is not None: turn(out,M)
    if any(at): turn(out,Matrix.Translation(at))
    return out
def fingers(spread=1.,curl=(.35,.5,.45),splay=.2,jit=0,seed=0,L=1.):
    """joint chains of a right hand: palm in XZ, fingers up, palm toward -Y. Returns five lists of points"""
    rn=random.Random(seed); out=[]
    for i,(x,z,l) in enumerate(((-.27,.42,.95),(-.09,.5,1.08),(.1,.47,1.),(.27,.37,.8))):
        a=0; p=V((x,0,z)); q=[p.copy()]; sp=(x)*splay*2.6*spread
        for k,sg in enumerate((.34,.24,.19)):
            a+=curl[k]*(1+rn.uniform(-jit,jit)); d=V((math.sin(sp),-math.sin(a)*math.cos(sp),math.cos(a)*math.cos(sp))); p=p+d*sg*l*L; q.append(p.copy())
        out.append(q)
    p=V((-.3,-.04,-.02)); q=[p.copy()]; 
    for k,(d,sg) in enumerate((((-.75,-.35,.5),.26),((-.5,-.45,.72),.24),((-.2,-.5,.8),.19))): p=p+V(d).normalized()*sg*L; q.append(p.copy())
    out.append(q); return out
