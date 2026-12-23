from ulib import *
from ulib import _add
def skull(L,p=(0,0,0),r=.3,m=None,eye=None,jaw=True,s=1):
    """carved human skull facing -Y, height about 2.6 r"""
    m=m or L['bone']; o=skin([ball((0,.05,.12),.5,s=(.9,1.08,.92)),ball((0,-.2,-.18),.32,s=(1,.8,.8)),ball((0,-.27,-.4),.22,s=(1.1,.8,.75)),*[ball((k*.3,-.25,-.14),.14,s=(1,.8,.7)) for k in(-1,1)],*[tube([(k*.08,-.44,.12),(k*.24,-.46,.15),(k*.4,-.3,.08)],[.05,.07,.05]) for k in(-1,1)]],None,.03,4,.012,6)
    for k in(-1,1): cut(o,ball((k*.19,-.5,-.01),.135,s=(1.1,1.5,1),rot=(0,k*.25,0),seg=24))
    cut(o,ball((0,-.52,-.2),.07,s=(.8,1.4,1.35),seg=16)); o.data.materials.clear(); o.data.materials.append(m); sharp(o,60); out=[o]
    for i in range(7): a=(i-3)*.3; out.append(ball((math.sin(a)*.17,-.27-math.cos(a)*.17,-.55),.032,m,s=(.85,.8,1.5),seg=12))
    if jaw:
        out.append(skin([tube([(-.29,-.02,-.3),(-.27,-.1,-.62),(-.12,-.37,-.76),(.12,-.37,-.76),(.27,-.1,-.62),(.29,-.02,-.3)],[.05,.075,.085,.085,.075,.05])],m,.03,3,.01,6)); 
        for i in range(6): a=(i-2.5)*.32; out.append(ball((math.sin(a)*.17,-.25-math.cos(a)*.17,-.65),.03,m,s=(.85,.8,1.4),seg=12))
    if eye:
        for k in(-1,1): out.append(ball((k*.19,-.36,-.01),.085,eye,seg=20))
    k=r/.5; return xf(out,p,(0,0,0),(k,k,k))
def shade(name,stops,kind='noise',scale=2,dist=3,emit=.5,rough=.15,coat=1,center=(0,0,0),sq=(1,1,1),wob=.12):
    """liquid or light surface: ramp over swirling noise, or over distance from a centre (kind='radial')"""
    m=bpy.data.materials.new(name); m.use_nodes=True; N=m.node_tree.nodes; K=m.node_tree.links; p=N.get('Principled BSDF'); tc=N.new('ShaderNodeTexCoord').outputs['Object']; n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=scale; n.inputs['Detail'].default_value=5; n.inputs['Distortion'].default_value=dist; K.new(tc,n.inputs[0]); f=n.outputs['Fac']
    if kind=='radial':
        mp=N.new('ShaderNodeMapping'); mp.vector_type='TEXTURE'; mp.inputs['Location'].default_value=center; mp.inputs['Scale'].default_value=sq; K.new(tc,mp.inputs[0]); ln=N.new('ShaderNodeVectorMath'); ln.operation='LENGTH'; K.new(mp.outputs[0],ln.inputs[0]); a=N.new('ShaderNodeMath'); a.operation='MULTIPLY_ADD'; K.new(f,a.inputs[0]); a.inputs[1].default_value=wob; K.new(ln.outputs['Value'],a.inputs[2]); a2=N.new('ShaderNodeMath'); a2.operation='SUBTRACT'; K.new(a.outputs[0],a2.inputs[0]); a2.inputs[1].default_value=wob/2; f=a2.outputs[0]
    r=N.new('ShaderNodeValToRGB'); E=r.color_ramp.elements; E[0].position,c=stops[0]; E[0].color=rgb(c); E[1].position,c=stops[-1]; E[1].color=rgb(c)
    for q,c in stops[1:-1]: e=E.new(q); e.color=rgb(c)
    K.new(f,r.inputs[0]); K.new(r.outputs[0],p.inputs['Base Color']); K.new(r.outputs[0],p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value=emit; p.inputs['Roughness'].default_value=rough; p.inputs['Coat Weight'].default_value=coat; p.inputs['Coat Roughness'].default_value=.04; return m
def tint(m,col,z0,z1,wob=.35,scale=5,axis=2):
    """blend a painted material towards another colour between two heights (char, frost, waterline)"""
    N=m.node_tree.nodes; K=m.node_tree.links; p=N.get('Principled BSDF'); old=p.inputs['Base Color'].links[0].from_socket; tc=N.new('ShaderNodeTexCoord'); s=N.new('ShaderNodeSeparateXYZ'); K.new(tc.outputs['Object'],s.inputs[0]); n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=scale; K.new(tc.outputs['Object'],n.inputs[0]); a=N.new('ShaderNodeMath'); a.operation='MULTIPLY_ADD'; K.new(n.outputs['Fac'],a.inputs[0]); a.inputs[1].default_value=wob; K.new(s.outputs[axis],a.inputs[2]); r=N.new('ShaderNodeMapRange'); r.interpolation_type='SMOOTHSTEP'; K.new(a.outputs[0],r.inputs[0]); r.inputs[1].default_value=z0+wob/2; r.inputs[2].default_value=z1+wob/2; x=N.new('ShaderNodeMix'); x.data_type='RGBA'; K.new(r.outputs[0],x.inputs[0]); K.new(old,x.inputs[6]); x.inputs[7].default_value=rgb(col); K.new(x.outputs[2],p.inputs['Base Color']); return m
def firemat(z0,z1,core='#fff3b8',mid='#ffb02e',tip='#ff4a1c',s=1.7):
    """flame: white hot in the belly, saturated at the lip and the tip"""
    m=bpy.data.materials.new('fire'); m.use_nodes=True; N=m.node_tree.nodes; K=m.node_tree.links; N.clear(); o=N.new('ShaderNodeOutputMaterial'); e=N.new('ShaderNodeEmission'); w=N.new('ShaderNodeLayerWeight'); w.inputs[0].default_value=.42; tc=N.new('ShaderNodeTexCoord'); sp=N.new('ShaderNodeSeparateXYZ'); K.new(tc.outputs['Object'],sp.inputs[0]); r=N.new('ShaderNodeMapRange'); K.new(sp.outputs[2],r.inputs[0]); r.inputs[1].default_value=z0; r.inputs[2].default_value=z1; a=N.new('ShaderNodeMath'); a.operation='MULTIPLY_ADD'; K.new(w.outputs['Facing'],a.inputs[0]); a.inputs[1].default_value=.75; b=N.new('ShaderNodeMath'); b.operation='MULTIPLY'; K.new(r.outputs[0],b.inputs[0]); b.inputs[1].default_value=.62; K.new(b.outputs[0],a.inputs[2]); q=N.new('ShaderNodeValToRGB'); E=q.color_ramp.elements; E[0].position=.12; E[0].color=rgb(core); E[1].position=.8; E[1].color=rgb(tip); x=E.new(.42); x.color=rgb(mid); K.new(a.outputs[0],q.inputs[0]); K.new(q.outputs[0],e.inputs[0]); e.inputs[1].default_value=s; K.new(e.outputs[0],o.inputs[0]); return m
def flame(p,r,h,m=None,seed=0,n=4,lean=.15,voxel=.03):
    """one licked flame body with side tongues, base centre at p"""
    rn=random.Random(seed); P=Vector(p); m=m or firemat(p[2]-r*.4,p[2]+h); w=lambda z,k:(math.sin(z*5/h+k)*.16*r+lean*z)
    T=[tube([P+Vector((w(z*h,seed),0,z*h)) for z in (-.12,.12,.35,.6,.82,1)],[r*.45,r*.95,r*.85,r*.5,r*.22,.004])]
    for i in range(n):
        a=2*pi*i/n+rn.random(); hh=h*rn.uniform(.45,.75); d=Vector((math.cos(a),math.sin(a)*.6,0)); T.append(tube([P+d*r*.2,P+d*r*.6+Vector((0,0,hh*.3)),P+d*r*.85+Vector((lean*hh*.5,0,hh*.65)),P+d*r*rn.uniform(.6,1.0)+Vector((lean*hh+.02,0,hh))],[r*.45,r*.5,r*.26,.004]))
    return skin(T,m,voxel,3)
def zig(pts,r,m):
    c=bpy.data.curves.new('z','CURVE'); c.dimensions='3D'; c.bevel_depth=1; c.bevel_resolution=3; c.use_fill_caps=True; s=c.splines.new('POLY'); s.points.add(len(pts)-1); n=len(pts)
    for i,q in enumerate(pts): s.points[i].co=(*q,1); s.points[i].radius=r[i] if isinstance(r,(list,tuple)) else r
    o=bpy.data.objects.new('z',c); bpy.context.collection.objects.link(o); act(o); bpy.ops.object.convert(target='MESH'); return _add(bpy.context.object,m)
def bolt(a,b,m,r=.03,amp=.1,n=7,seed=0,taper=True):
    rn=random.Random(seed); a,b=Vector(a),Vector(b); d=b-a; u=d.cross(Vector((0,1,0))).normalized(); P=[a+d*(i/n)+(u*(amp*(1 if i%2 else -1)*rn.uniform(.5,1.1))+Vector((0,rn.uniform(-.4,.4)*amp,0)) if 0<i<n else Vector()) for i in range(n+1)]; return zig(P,[r*(1-.8*i/n) if taper else r for i in range(n+1)],m),P
def beam(pts,w,m,d=None,ch=.25,twist=0,n=10):
    """square-sawn timber following pts; w half width (number or list), d half depth"""
    q=spl(pts,n); V=[];F=[]; N_=len(q); ws=w if isinstance(w,(list,tuple)) else [w,w]; oc=[(-1,-1+ch),(-1+ch,-1),(1-ch,-1),(1,-1+ch),(1,1-ch),(1-ch,1),(-1+ch,1),(-1,1-ch)]
    for i,c in enumerate(q):
        t=i/(N_-1); f=t*(len(ws)-1); a=min(int(f),len(ws)-2); ww=ws[a]+(ws[a+1]-ws[a])*(f-a); tan=(q[min(i+1,N_-1)]-q[max(i-1,0)]).normalized(); u=Vector((0,1,0)).cross(tan).normalized(); v=tan.cross(u); th=twist*t
        for x,y in oc: X=x*math.cos(th)-y*math.sin(th); Y=x*math.sin(th)+y*math.cos(th); V.append(c+u*X*ww+v*Y*(d if d else ww))
    for i in range(N_-1):
        for j in range(8): k=(j+1)%8; F.append((i*8+j,i*8+k,i*8+8+k,i*8+8+j))
    F.append(tuple(range(8))); F.append(tuple((N_-1)*8+j for j in range(8))); return obj(V,F,m,25)
def crystal(p,d,l,r,m,seed=0,k=6):
    """hexagonal ice or gem spike grown along d"""
    rn=random.Random(seed); V=[]; ph=rn.random()
    for z,f in ((0,.75),(l*.12,1),(l*.7,.82)): V+=[(math.cos(2*pi*(i+ph)/k)*r*f*rn.uniform(.85,1.1),math.sin(2*pi*(i+ph)/k)*r*f,z+(rn.uniform(-.06,.06)*l if f==.82 else 0)) for i in range(k)]
    V.append((r*rn.uniform(-.3,.3),0,l)); o=hull(V,m); q=Vector(d).to_track_quat('Z','Y').to_matrix().to_4x4(); q.translation=Vector(p); o.data.transform(q); return paint(o,seed,.4)
def inst(objs,loc,rot=(0,0,0),s=1):
    """linked copies"""
    from mathutils import Matrix
    out=[]
    for o in objs: c=o.copy(); c.matrix_world=Matrix.LocRotScale(Vector(loc),rot if not isinstance(rot,tuple) else Euler(rot),Vector((s,)*3))@o.matrix_world; bpy.context.collection.objects.link(c); out.append(c)
    return out
def kill(objs): [bpy.data.objects.remove(o) for o in objs]
def sub(o,n=2,l=.12):
    bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.triangulate(bm,faces=bm.faces)
    for _ in range(n): bmesh.ops.subdivide_edges(bm,edges=[e for e in bm.edges if e.calc_length()>l],cuts=1); bmesh.ops.triangulate(bm,faces=[f for f in bm.faces if len(f.verts)>3])
    bm.to_mesh(o.data); bm.free(); return o
def box(x0,x1,z0,z1,m,t=.06,ch=.02,y=0,rot=0,r=0):
    cx,cz=(x0+x1)/2,(z0+z1)/2; w,h=(x1-x0)/2,(z1-z0)/2; o=plate([(-w,-h),(w,-h),(w,h),(-w,h)],m,t,ch,flat=t); return xf(o,(cx,y,cz),(0,rot,0))
def hand(m,s=1):
    """a small cast hand gripping downward over an edge at the origin: knuckles at the back, fingers to the front (-Y)"""
    T=[ball((0,.02,.1),.13,s=(1.15,.8,1)),tube([(0,.05,.1),(0,.1,.36)],[.1,.09])]
    for i in range(4): x=(i-1.5)*.075; T.append(tube([(x,.0,.14),(x*1.08,-.13,.12),(x*1.1,-.17,.0),(x*1.05,-.13,-.12+.02*abs(i-1.5))],[.05,.05,.045,.035]))
    T.append(tube([(.12,.02,.08),(.2,-.08,.03),(.17,-.15,-.04)],[.05,.045,.03])); return skin(T,m,.02,3)
SPR=[(math.cos(a)*r,math.sin(a)*r) for a,r in ((t*.35,.02+t*.0135) for t in range(0,48))]
def lum(col,s=2.2,core=None,edge=.5):
    """light with a colour: saturated body, only the heart of a thick form goes pale (AgX bleaches anything hotter)"""
    m=bpy.data.materials.new('lum'); m.use_nodes=True; N=m.node_tree.nodes; L=m.node_tree.links; N.clear(); o=N.new('ShaderNodeOutputMaterial'); e=N.new('ShaderNodeEmission'); w=N.new('ShaderNodeLayerWeight'); w.inputs[0].default_value=edge; r=N.new('ShaderNodeValToRGB'); E=r.color_ramp.elements; c=rgb(col); k=rgb(core or '#ffffff'); E[0].color=tuple(x*.62+y*.38 for x,y in zip(c,k)); E[0].position=0; E[1].color=tuple(x*.55 for x in c[:3])+(1,); E[1].position=.75; x=E.new(.22); x.color=c; L.new(w.outputs['Facing'],r.inputs[0]); L.new(r.outputs[0],e.inputs[0]); e.inputs[1].default_value=.55+min(s,3)*.22; L.new(e.outputs[0],o.inputs[0]); return m
def firemat(z0,z1,core='#ffdf78',mid='#ff9216',tip='#e0240a',s=1.1):
    m=bpy.data.materials.new('fire'); m.use_nodes=True; N=m.node_tree.nodes; K=m.node_tree.links; N.clear(); o=N.new('ShaderNodeOutputMaterial'); e=N.new('ShaderNodeEmission'); w=N.new('ShaderNodeLayerWeight'); w.inputs[0].default_value=.5; tc=N.new('ShaderNodeTexCoord'); sp=N.new('ShaderNodeSeparateXYZ'); K.new(tc.outputs['Object'],sp.inputs[0]); r=N.new('ShaderNodeMapRange'); K.new(sp.outputs[2],r.inputs[0]); r.inputs[1].default_value=z0; r.inputs[2].default_value=z1; a=N.new('ShaderNodeMath'); a.operation='MULTIPLY_ADD'; K.new(w.outputs['Facing'],a.inputs[0]); a.inputs[1].default_value=1.0; b=N.new('ShaderNodeMath'); b.operation='MULTIPLY'; K.new(r.outputs[0],b.inputs[0]); b.inputs[1].default_value=.55; K.new(b.outputs[0],a.inputs[2]); q=N.new('ShaderNodeValToRGB'); E=q.color_ramp.elements; E[0].position=.08; E[0].color=rgb(core); E[1].position=.78; E[1].color=rgb(tip); x=E.new(.4); x.color=rgb(mid); K.new(a.outputs[0],q.inputs[0]); K.new(q.outputs[0],e.inputs[0]); e.inputs[1].default_value=s; K.new(e.outputs[0],o.inputs[0]); return m
def flame(p,r,h,m=None,seed=0,n=5,lean=.12,voxel=.022,wide=.75):
    """fire as a painter would cut it: S-curved tongues of different heights peeling off one belly"""
    rn=random.Random(seed); P=Vector(p); m=m or firemat(p[2]-r*.2,p[2]+h); T=[]
    for i in range(n):
        x=0 if i==0 else (1 if i%2 else -1)*((i+1)//2)/((n)//2)*r*wide; hh=h*(1 if i==0 else rn.uniform(.5,.78)*(1.1-.35*abs(x)/r)); y=rn.uniform(-.25,.25)*r; b=(.62 if i==0 else .42)*r; sw=(.35 if i==0 else .5*(1 if x>0 else -1))*r
        T.append(tube([P+Vector((x*.2,y*.3,-.05*h)),P+Vector((x*.9,y,hh*.2)),P+Vector((x*1.1+sw*.5,y,hh*.45)),P+Vector((x*.9-sw*.15+lean*hh*.5,y*.7,hh*.72)),P+Vector((x*.95+sw*.45+lean*hh,y*.4,hh))],[b*.7,b*1.25,b*.95,b*.42,.003]))
    return skin(T,m,voxel,3)
