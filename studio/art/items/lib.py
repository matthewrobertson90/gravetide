"""Prop workshop: items are modelled upright in the XZ plane facing -Y, about 2 units tall, then tilted, auto-framed and lit for a dark tile."""
import sys; sys.path.insert(0,'/home/claude/studio')
from kit import *
from kit import _add
import kit
kit.OUT='/home/claude/studio/items/out'
import numpy as np
R=random.Random(5)
pi=math.pi
# ---------------------------------------------------------------- materials
def M(name,col,col2=None,metal=0,rough=.5,edge=None,eamt=1,cav='#0a1a1c',camt=.8,scale=5,bump=.3,kind='pit',wet=0,sss=0,emit=None,estr=0,radius=.03,aod=.16,spec=.5,grime=None,gamt=.5,clear=0,aniso=0):
    """painted PBR with real edge wear (bevel node) and cavity grime (AO node), so it works on any topology.
    grime: a second substance (rust, verdigris, salt) that collects in cavities and noise patches"""
    m=bpy.data.materials.new(name); m.use_nodes=True; T=m.node_tree; N=T.nodes; L=T.links; p=N.get('Principled BSDF')
    def nd(t,**k):
        n=N.new('ShaderNode'+t)
        for a,b in k.items():
            if a.startswith('_'): setattr(n,a[1:],b)
            else: n.inputs[a.replace('0x','')].default_value=b
        return n
    def ma(op,a,b=None,c=None,cl=False):
        n=N.new('ShaderNodeMath'); n.operation=op; n.use_clamp=cl
        for i,x in enumerate((a,b,c)):
            if x is None: continue
            if isinstance(x,(int,float)): n.inputs[i].default_value=x
            else: L.new(x,n.inputs[i])
        return n.outputs[0]
    def ramp(x,a,b): n=N.new('ShaderNodeMapRange'); n.interpolation_type='SMOOTHSTEP'; L.new(x,n.inputs[0]); n.inputs[1].default_value=a; n.inputs[2].default_value=b; return n.outputs[0]
    def mix(f,a,b,mode='MIX'):
        n=N.new('ShaderNodeMix'); n.data_type='RGBA'; n.blend_type=mode
        for i,x in ((0,f),(6,a),(7,b)):
            if isinstance(x,str): n.inputs[i].default_value=rgb(x)
            elif isinstance(x,(int,float,tuple)): n.inputs[i].default_value=x
            else: L.new(x,n.inputs[i])
        return n.outputs[2]
    tc=N.new('ShaderNodeTexCoord').outputs['Object']
    def noi(s,d=6,stretch=None):
        n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=s; n.inputs['Detail'].default_value=d; n.inputs['Roughness'].default_value=.62; v=tc
        if stretch: mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=stretch; L.new(tc,mp.inputs[0]); v=mp.outputs[0]
        L.new(v,n.inputs['Vector']); return n.outputs['Fac']
    def vor(s,feat='F1'):
        n=N.new('ShaderNodeTexVoronoi'); n.feature=feat; n.inputs['Scale'].default_value=s; L.new(tc,n.inputs['Vector']); return n.outputs['Distance']
    big=noi(scale); fine=noi(scale*5)
    if kind=='wood': big=noi(scale,6,(3,3,.35)); fine=noi(scale*4,6,(4,4,.22))
    c=mix(ramp(big,.36,.66),col2 or tuple(x*.4 for x in rgb(col)[:3])+(1,),col)
    # edge and cavity masks
    bv=N.new('ShaderNodeBevel'); bv.samples=4; bv.inputs['Radius'].default_value=radius
    g=N.new('ShaderNodeNewGeometry'); dt=N.new('ShaderNodeVectorMath'); dt.operation='DOT_PRODUCT'; L.new(bv.outputs[0],dt.inputs[0]); L.new(g.outputs['Normal'],dt.inputs[1])
    ao=N.new('ShaderNodeAmbientOcclusion'); ao.samples=6; ao.inputs['Distance'].default_value=aod
    cavm=ramp(ao.outputs['AO'],.75,.25)
    ed=ma('MULTIPLY',ramp(ma('SUBTRACT',1,dt.outputs['Value']),.015,.09),ma('SUBTRACT',1,cavm)); ed=ma('MULTIPLY',ed,ramp(fine,.3,.55)); ed=ma('MULTIPLY',ed,eamt*.7,cl=True)
    ro=ma('ADD',rough,ma('MULTIPLY',ma('SUBTRACT',fine,.5),.35)); me=metal
    if grime:
        gm=ma('MULTIPLY',ma('ADD',ramp(big,.52,.40),ma('MULTIPLY',cavm,.9),cl=True),gamt); gm=ma('MULTIPLY',gm,ramp(fine,.35,.5)); c=mix(gm,c,grime); me=ma('MULTIPLY',metal,ma('SUBTRACT',1,gm)); ro=mixf=ma('ADD',ro,ma('MULTIPLY',gm,.3),cl=True)
    c=mix(ma('MULTIPLY',cavm,camt),c,cav)
    if edge: c=mix(ed,c,edge); ro=ma('SUBTRACT',ro,ma('MULTIPLY',ed,.12),cl=True)
    L.new(c,p.inputs['Base Color'])
    if isinstance(me,(int,float)): p.inputs['Metallic'].default_value=me
    else: L.new(me,p.inputs['Metallic'])
    L.new(ro,p.inputs['Roughness']); p.inputs['Specular IOR Level'].default_value=spec
    if kind=='leather': h=ma('ADD',ma('MULTIPLY',vor(scale*7,'DISTANCE_TO_EDGE'),1.2),fine)
    elif kind=='hammer': h=ma('ADD',ma('MULTIPLY',vor(scale*2.4,'SMOOTH_F1'),1.6),ma('MULTIPLY',fine,.45))
    elif kind=='wood': h=ma('ADD',big,fine)
    elif kind=='cloth':
        w=N.new('ShaderNodeTexWave'); w.inputs['Scale'].default_value=scale*5; w.bands_direction='DIAGONAL'; L.new(tc,w.inputs['Vector']); h=ma('ADD',ma('MULTIPLY',w.outputs['Fac'],.35),fine)
    else: h=ma('ADD',fine,ma('MULTIPLY',ramp(vor(scale*3),.0,.18),.5))
    if bump:
        bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=.04; L.new(h,bp.inputs['Height']); L.new(bv.outputs[0] if edge else g.outputs['Normal'],bp.inputs['Normal']); L.new(bp.outputs[0],p.inputs['Normal'])
    if sss: p.inputs['Subsurface Weight'].default_value=sss; p.inputs['Subsurface Radius'].default_value=(.3,.15,.1); p.inputs['Subsurface Scale'].default_value=.2
    if wet: p.inputs['Coat Weight'].default_value=wet; p.inputs['Coat Roughness'].default_value=.1
    if emit: p.inputs['Emission Color'].default_value=rgb(emit); p.inputs['Emission Strength'].default_value=estr
    return m
def lib():
    """the shared substance shelf"""
    return dict(
     steel=M('steel','#c3ced0','#7f8d92',1,.28,'#ffffff',1,grime='#6e4a34',gamt=.3,kind='hammer',bump=.12,scale=4),
     iron=M('iron','#66757b','#2f3b40',1,.42,'#cfe0e2',1,grime='#7a3a1c',gamt=.8,kind='hammer',bump=.4,scale=5),
     dark=M('dark','#33454a','#182428',1,.4,'#a8c6c9',1,grime='#5e3420',gamt=.6,kind='hammer',bump=.4,scale=5),
     gold=M('gold','#d9a441','#7a4f18',1,.3,'#ffe9ae',1,cav='#1b1408',grime='#2f8f7c',gamt=.16,bump=.22,scale=5),
     bronze=M('bronze','#b27a3e','#5b3a1c',1,.38,'#ffd59a',1,grime='#3da893',gamt=.6,bump=.35,scale=5),
     bone=M('bone','#e6d8b6','#a8895a',0,.45,'#fff6dc',.8,cav='#3a2614',bump=.3,scale=6,sss=.12,wet=.25),
     wood=M('wood','#8b6746','#3a2716',0,.6,'#c8a67a',.9,cav='#140d08',kind='wood',bump=.7,scale=5,wet=.15),
     drift=M('drift','#a89a80','#55493a',0,.65,'#e0d6bd',.9,cav='#1a1712',kind='wood',bump=.8,scale=5,wet=.1),
     leather=M('leather','#7d4a2b','#3b2013',0,.45,'#c58f5e',.9,cav='#120a06',kind='leather',bump=.4,scale=5,wet=.25,grime='#c9c4ae',gamt=.12),
     dleather=M('dleather','#4a3a32','#241a18',0,.45,'#98806c',.9,cav='#0a0808',kind='leather',bump=.4,scale=5,wet=.3),
     rope=M('rope','#c2a877','#7c6238',0,.8,None,0,cav='#2a1c0e',bump=.6,scale=14),
     barn=M('barn','#d8d6c4','#7d8f86',0,.75,'#ffffff',.7,cav='#132224',bump=.6,scale=14),
     salt=M('salt','#f4f6ee','#bcd2d2',0,.35,'#ffffff',.6,cav='#5a7a7c',bump=.3,scale=16,sss=.3,wet=.4),
     kelp=M('kelp','#4f7a3a','#1f3a22',0,.35,'#a4c46a',.7,cav='#08140e',bump=.4,scale=7,wet=.9,sss=.1),
     coral=M('coral','#ff6b57','#a82c28',0,.5,'#ffc0ac',.9,cav='#3a0c10',bump=.6,scale=12,sss=.25,wet=.4),
     stone=M('stone','#a9bab2','#5c7070',0,.75,'#c6d4cc',.9,cav='#0c1a1c',bump=.7,scale=6,wet=.35),
     void=M('voidm','#0c2024','#050d10',0,.9,bump=0),
     pearl=M('pearl','#fff4e6','#dcd2e6',0,.18,None,0,camt=.3,bump=0,scale=3,sss=.4,wet=1))
def lum(col,s=2.2,core=None,edge=.5):
    """glowing substance: hot core, saturated rim, so it reads as light with a colour rather than a flat patch"""
    s=min(s,3)*.62; core=core or '#%02x%02x%02x'%tuple(int(int(col[i:i+2],16)*.72+255*.28) for i in (1,3,5))
    m=bpy.data.materials.new('lum'); m.use_nodes=True; N=m.node_tree.nodes; L=m.node_tree.links; N.clear(); o=N.new('ShaderNodeOutputMaterial'); e=N.new('ShaderNodeEmission'); w=N.new('ShaderNodeLayerWeight'); w.inputs[0].default_value=edge; r=N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color=rgb(core); r.color_ramp.elements[0].position=.02; r.color_ramp.elements[1].color=rgb(col); r.color_ramp.elements[1].position=.45; L.new(w.outputs['Facing'],r.inputs[0]); L.new(r.outputs[0],e.inputs[0]); e.inputs[1].default_value=s; L.new(e.outputs[0],o.inputs[0]); return m
def coal(col,hot='#fff3c8',s=9,scale=3.4,dark='#1a1414',lo=.42,hi=.75):
    """a burning coal: char crust split by glowing cracks of the given colour"""
    m=bpy.data.materials.new('coal'); m.use_nodes=True; N=m.node_tree.nodes; L=m.node_tree.links; p=N.get('Principled BSDF'); tc=N.new('ShaderNodeTexCoord'); no=N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=scale*1.4; no.inputs['Detail'].default_value=5
    L.new(tc.outputs['Object'],no.inputs[0]); mx=N.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='LINEAR_LIGHT'; mx.inputs[0].default_value=.22; L.new(tc.outputs['Object'],mx.inputs[6]); L.new(no.outputs['Color'],mx.inputs[7])
    v=N.new('ShaderNodeTexVoronoi'); v.feature='DISTANCE_TO_EDGE'; v.inputs['Scale'].default_value=scale; L.new(mx.outputs[2],v.inputs['Vector'])
    r=N.new('ShaderNodeValToRGB'); E=r.color_ramp.elements; E[0].position=0; E[0].color=rgb(hot); E[1].position=.2; E[1].color=tuple(x*.012 for x in rgb(col)[:3])+(1,); a=E.new(.022); a.color=tuple(.35*x+.65*y for x,y in zip(rgb(hot)[:3],rgb(col)[:3]))+(1,); a=E.new(.055); a.color=rgb(col); a=E.new(.1); a.color=tuple(x*.35 for x in rgb(col)[:3])+(1,); a=E.new(.15); a.color=tuple(x*.07 for x in rgb(col)[:3])+(1,)
    L.new(v.outputs['Distance'],r.inputs[0]); L.new(r.outputs[0],p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value=s*.42; p.inputs['Base Color'].default_value=rgb(dark); p.inputs['Roughness'].default_value=.55
    b=N.new('ShaderNodeBump'); b.inputs['Strength'].default_value=1; b.inputs['Distance'].default_value=.12; L.new(v.outputs['Distance'],b.inputs['Height']); L.new(b.outputs[0],p.inputs['Normal']); return m
def gemmat(hi,mid,lo,glowc=None,g=1.0,rough=.06,cell=3.2):
    """cut stone: every facet carries its own value (attribute fv, painted by gemcut) from deep to bright, plus a hard glossy coat. Reads as a gem at any size"""
    m=bpy.data.materials.new('gem'); m.use_nodes=True; N=m.node_tree.nodes; L=m.node_tree.links; p=N.get('Principled BSDF'); a=N.new('ShaderNodeAttribute'); a.attribute_name='fv'; tc=N.new('ShaderNodeTexCoord'); n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=2.2; n.inputs['Detail'].default_value=5; n.inputs['Distortion'].default_value=1.2; L.new(tc.outputs['Object'],n.inputs[0]); ad=N.new('ShaderNodeMath'); ad.operation='MULTIPLY_ADD'; L.new(n.outputs['Fac'],ad.inputs[0]); ad.inputs[1].default_value=.55; L.new(a.outputs['Fac'],ad.inputs[2]); vo=N.new('ShaderNodeTexVoronoi'); vo.distance='CHEBYCHEV'; vo.inputs['Scale'].default_value=cell; mpv=N.new('ShaderNodeMapping'); mpv.inputs['Rotation'].default_value=(.3,.5,.6); L.new(tc.outputs['Object'],mpv.inputs[0]); L.new(mpv.outputs[0],vo.inputs['Vector']); sc3=N.new('ShaderNodeSeparateColor'); L.new(vo.outputs['Color'],sc3.inputs[0]); a2=N.new('ShaderNodeMath'); a2.operation='MULTIPLY_ADD'; L.new(sc3.outputs[0],a2.inputs[0]); a2.inputs[1].default_value=.46; L.new(ad.outputs[0],a2.inputs[2]); a3=N.new('ShaderNodeMath'); a3.operation='SUBTRACT'; L.new(a2.outputs[0],a3.inputs[0]); a3.inputs[1].default_value=.25; ad=a3
    sb=N.new('ShaderNodeMath'); sb.operation='SUBTRACT'; L.new(ad.outputs[0],sb.inputs[0]); sb.inputs[1].default_value=.27
    r=N.new('ShaderNodeValToRGB'); E=r.color_ramp.elements; E[0].position=.05; E[0].color=rgb(lo); E[1].position=.95; E[1].color=rgb(hi); x=E.new(.5); x.color=rgb(mid); L.new(sb.outputs[0],r.inputs[0]); L.new(r.outputs[0],p.inputs['Base Color']); L.new(r.outputs[0],p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value=.17*g; p.inputs['Roughness'].default_value=.2; p.inputs['Coat Weight'].default_value=.8; p.inputs['Coat Roughness'].default_value=rough; p.inputs['Specular IOR Level'].default_value=.4; p.inputs['Transmission Weight'].default_value=.0; return m
def glass(col='#dff6f2',rough=.03):
    """thin blown glass that stays see-through on alpha: mostly transparent, bright fresnel edges and reflections"""
    m=bpy.data.materials.new('glass'); m.use_nodes=True; N=m.node_tree.nodes; L=m.node_tree.links; N.clear(); o=N.new('ShaderNodeOutputMaterial'); t=N.new('ShaderNodeBsdfTransparent'); t.inputs[0].default_value=(.93,.98,.98,1); g=N.new('ShaderNodeBsdfGlossy'); g.inputs[0].default_value=(1,1,1,1); g.inputs['Roughness'].default_value=rough; e=N.new('ShaderNodeEmission'); e.inputs[0].default_value=rgb(col); e.inputs[1].default_value=.55; ad=N.new('ShaderNodeAddShader'); L.new(g.outputs[0],ad.inputs[0]); L.new(e.outputs[0],ad.inputs[1]); w=N.new('ShaderNodeLayerWeight'); w.inputs[0].default_value=.28; r=N.new('ShaderNodeMapRange'); L.new(w.outputs['Facing'],r.inputs[0]); r.inputs[1].default_value=.0; r.inputs[2].default_value=.9; r.inputs[3].default_value=.06; r.inputs[4].default_value=.75; x=N.new('ShaderNodeMixShader'); L.new(r.outputs[0],x.inputs[0]); L.new(t.outputs[0],x.inputs[1]); L.new(ad.outputs[0],x.inputs[2]); L.new(x.outputs[0],o.inputs[0]); return m
# ---------------------------------------------------------------- shapes
def obj(verts,faces,m=None,ang=30,name='o'):
    me=bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in verts],[],faces); me.validate(); o=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(o)
    bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free()
    if m: me.materials.append(m)
    return sharp(o,ang)
def act(o): bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o; return o
def sharp(o,ang=30): act(o); bpy.ops.object.shade_smooth_by_angle(angle=math.radians(ang)); return o
def apply(o): act(o); bpy.ops.object.transform_apply(location=True,rotation=True,scale=True); return o
def xf(o,loc=(0,0,0),rot=(0,0,0),s=(1,1,1)):
    """move, spin and scale geometry about the world origin, leaving object space equal to item space"""
    from mathutils import Matrix
    if isinstance(s,(int,float)): s=(s,)*3
    mw=Matrix.LocRotScale(Vector(loc),Euler(rot),Vector(s)); 
    for q in (o if isinstance(o,(list,tuple)) else [o]): apply(q); q.data.transform(mw); q.data.update()
    return o
def lathe(prof,m=None,seg=64,p=(0,0,0),rot=(0,0,0),s=(1,1,1),ang=35):
    """turned form: prof is [(radius,z)]"""
    V=[];F=[];n=len(prof)
    for r,z in prof:
        for j in range(seg): a=2*pi*j/seg; V.append((max(r,1e-4)*math.cos(a),max(r,1e-4)*math.sin(a),z))
    for i in range(n-1):
        for j in range(seg): k=(j+1)%seg; F.append((i*seg+j,i*seg+k,(i+1)*seg+k,(i+1)*seg+j))
    if min(prof[0][0],prof[-1][0])>.01:   # a band: close the loop so rings stay hollow
        for j in range(seg): k=(j+1)%seg; F.append(((n-1)*seg+j,(n-1)*seg+k,k,j))
    else: F.append(tuple(range(seg))); F.append(tuple((n-1)*seg+j for j in range(seg)))
    o=obj(V,F,m,ang); return xf(o,p,rot,s)
def spl(pts,n=10,closed=False):
    """catmull-rom through 2D or 3D points"""
    P=[Vector(q) for q in pts]; out=[]; k=len(P); rng=range(k if closed else k-1)
    for i in rng:
        a,b,c,d=(P[(i-1)%k],P[i],P[(i+1)%k],P[(i+2)%k]) if closed else (P[max(i-1,0)],P[i],P[i+1],P[min(i+2,k-1)])
        for j in range(n): t=j/n; out.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    if not closed: out.append(P[-1])
    return out
def plate(pts,m=None,t=.06,ch=.05,p=(0,0,0),rot=(0,0,0),s=(1,1,1),smooth=0,flat=.0,holes=(),res=0,ang=25):
    """plate cut to an XZ outline with chamfered or sharpened rim. ch is the bevel width, t half thickness, flat the straight part of the side"""
    loops=[pts,*holes]; loops=[spl(l,smooth,True) if smooth else [Vector(q) for q in l] for l in loops]
    c=bpy.data.curves.new('p','CURVE'); c.dimensions='2D'; c.fill_mode='BOTH'
    for l in loops: sp=c.splines.new('POLY'); sp.points.add(len(l)-1); sp.use_cyclic_u=True; [setattr(sp.points[i],'co',(q[0],q[1],0,1)) for i,q in enumerate(l)]
    c.extrude=max(flat,1e-4); c.bevel_depth=ch; c.offset=-ch; c.bevel_resolution=res; o=bpy.data.objects.new('p',c); bpy.context.collection.objects.link(o); act(o); bpy.ops.object.convert(target='MESH'); o=bpy.context.object
    zmax=max(flat,1e-4)+ch; 
    for v in o.data.vertices: v.co=Vector((v.co.x,-v.co.z*t/zmax,v.co.y))
    bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-4); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(o.data); bm.free(); o.data.materials.clear()
    if m: o.data.materials.append(m)
    sharp(o,ang); return xf(o,p,rot,s)
def blade(secs,m=None,n=14,bev=.3,nick=.0,seed=0,fuller=0):
    """forged blade from sections (z, x left, x right, half thickness): ground edges, central ridge or fuller, nicked edge"""
    S=[]; rnd=random.Random(seed); q=spl([Vector((*a,)) if len(a)<=4 else a for a in secs],n); V=[];F=[]; k=10
    for i,(z,a,b,t) in enumerate(q):
        w=b-a; na=nick*max(0,rnd.random()-.72)*3*w; nb=nick*max(0,rnd.random()-.72)*3*w; a+=na; b-=nb; w=b-a; c=(a+b)/2; e=w*bev*.5; f=w*.16; tf=t*(1-fuller); V+=[(a,0,z),(a+e,-t,z),(c-f,-t*1.05,z),(c,-tf*1.15,z),(c+f,-t*1.05,z),(b-e,-t,z),(b,0,z),(b-e,t,z),(c,t*1.1,z),(a+e,t,z)]
    for i in range(len(q)-1):
        for j in range(k): l=(j+1)%k; F.append((i*k+j,i*k+l,(i+1)*k+l,(i+1)*k+j))
    F.append(tuple(range(k))); F.append(tuple((len(q)-1)*k+j for j in range(k))); return obj(V,F,m,14)
def torus(p,R_,r,m=None,rot=(0,0,0),s=(1,1,1),seg=64): bpy.ops.mesh.primitive_torus_add(major_radius=R_,minor_radius=r,major_segments=seg,minor_segments=16); o=bpy.context.object; _add(o,m); return xf(o,p,rot,s)
def rivet(p,r,m,d=(0,-1,0)): o=ball((0,0,0),r,m,s=(1,1,.7),seg=16); return xf(o,p,Vector(d).to_track_quat('Z','Y').to_euler())
def wrap(pts,r,m,turns=8,th=.022,strands=2,cross=False):
    """rope or cord wound round a shaft that follows pts with radius r (number or list)"""
    q=spl(pts,24); n=len(q); out=[]; rr=r if isinstance(r,(list,tuple)) else [r]*2
    for d in ((1,-1) if cross else (1,)):
        P=[]; N_=int(turns*18)
        for i in range(N_+1):
            t=i/N_; f=t*(n-1); a=min(int(f),n-2); c=q[a].lerp(q[a+1],f-a); tan=(q[a+1]-q[a]).normalized(); u=tan.orthogonal().normalized() if abs(tan.y)>.9 else tan.cross(Vector((0,1,0))).normalized(); v=tan.cross(u); th_=t*turns*2*pi*d; rad=rr[0]+(rr[-1]-rr[0])*t; P.append(c+(u*math.cos(th_)+v*math.sin(th_))*(rad+th*.5))
        out.append(tube(P,th,m,8))
    return out
def twist(pts,r,m,turns=10,strands=3,n=16):
    """a laid rope through pts"""
    q=spl(pts,n); out=[]
    for s in range(strands):
        P=[]
        for i,c in enumerate(q):
            tan=(q[min(i+1,len(q)-1)]-q[max(i-1,0)]).normalized(); u=tan.orthogonal().normalized() if abs(tan.y)>.95 else tan.cross(Vector((0,1,0))).normalized(); v=tan.cross(u); a=i/len(q)*turns*2*pi+s*2*pi/strands; P.append(c+(u*math.cos(a)+v*math.sin(a))*r*.55)
        out.append(tube(P,r*.62,m,8))
    return out
def chain(pts,L_,m,r=.022,wid=.62):
    """interlocking links along pts, link length L_"""
    q=spl(pts,40); d=[0]
    for a,b in zip(q,q[1:]): d.append(d[-1]+(b-a).length)
    st=L_*.68; k=int(d[-1]/st); out=[]; j=0
    for i in range(k+1):
        s=i*d[-1]/max(k,1)
        while j<len(d)-2 and d[j+1]<s: j+=1
        f=(s-d[j])/max(d[j+1]-d[j],1e-6); c=q[j].lerp(q[j+1],min(f,1)); tan=(q[j+1]-q[j]).normalized()
        o=torus((0,0,0),L_*.5-r,r,m,s=(wid,1,1),seg=20); xf(o,(0,0,0),(pi/2,0,0)) # link stands in XZ? major axis Z
        qz=tan.to_track_quat('Z','Y'); from mathutils import Quaternion; qz=qz@Quaternion((0,0,1),(pi/2)*(i%2)+.25); mw=qz.to_matrix().to_4x4(); mw.translation=c; o.data.transform(mw); out.append(o)
    return out
def hull(V,m=None,ang=1): 
    bm=bmesh.new(); [bm.verts.new(v) for v in V]; bmesh.ops.convex_hull(bm,input=bm.verts); bmesh.ops.dissolve_limit(bm,angle_limit=.02,verts=bm.verts,edges=bm.edges); me=bpy.data.meshes.new('h'); bm.to_mesh(me); bm.free(); o=bpy.data.objects.new('h',me); bpy.context.collection.objects.link(o)
    if m: me.materials.append(m)
    return o
def paint(o,seed=0,rand=.35,light=Vector((-.55,-.35,.75))):
    """facet values for gemmat: lit facets bright, plus internal sparkle; the far lower side glows as light leaves a real stone"""
    me=o.data; rnd=random.Random(seed); at=me.attributes.new('fv','FLOAT','FACE'); l=light.normalized()
    for f in me.polygons: n=f.normal; d=n.dot(l); f.use_smooth=False; at.data[f.index].value=max(0,min(1,.34+.44*d+.34*max(0,-d)**2*(n.y<.2)+(rnd.random()-.5)*rand))
    return o
def gemcut(kind,m,r=.5,d=.5,table=.6,n=8,p=(0,0,0),rot=(0,0,0),s=(1,1,1),seed=1,rand=.35):
    """faceted stones facing -Y. round, emerald, marquise, pear, shield, kite, raw, hex, oval, cushion, trillion, star8"""
    V=[]
    def ring(f,y,k,off=0): 
        for i in range(k): a=2*pi*(i+off)/k; x,z=f(a); V.append((x,y,z))
    pol=lambda k,ph=0: (lambda a,k=k: 1)
    def outl(a):
        c,s_=math.cos(a),math.sin(a)
        if kind in('round','hex'): return c,s_
        if kind=='oval': return c*.82,s_*1.08
        if kind=='marquise': return c*abs(c)**.35*.72,s_*1.18
        if kind=='pear': return c*(.92-.42*max(0,s_)**1.1)*.92,(s_*1.25-.18 if s_>0 else s_*.95-.18)
        if kind=='cushion': k=(abs(c)**3.2+abs(s_)**3.2)**(-1/3.2); return c*k*.9,s_*k*.9
        if kind=='trillion': k=1/(1+.24*math.cos(3*(a-pi/2)+pi))*.92; return c*k,s_*k-.06
        return c,s_
    if kind=='raw':
        rnd=random.Random(seed)
        for i in range(26): v=Vector((rnd.gauss(0,1),rnd.gauss(0,1),rnd.gauss(0,1))).normalized(); V.append((v.x*r*.85,v.y*d,v.z*r*1.1))
        o=hull(V,m)
    else:
        if kind in('emerald','kite','shield','lozenge'):
            P={'emerald':[(-.5,1),(.5,1),(.8,.7),(.8,-.7),(.5,-1),(-.5,-1),(-.8,-.7),(-.8,.7)],'kite':[(0,1.1),(.55,.62),(.82,.2),(.4,-.55),(0,-1.15),(-.4,-.55),(-.82,.2),(-.55,.62)],'shield':[(-.72,.92),(0,1.02),(.72,.92),(.86,.35),(.62,-.4),(0,-1.1),(-.62,-.4),(-.86,.35)],'lozenge':[(0,1.15),(.45,.55),(.9,0),(.45,-.55),(0,-1.15),(-.45,-.55),(-.9,0),(-.45,.55)]}[kind]
            for f,y in ((table,-d*.55),(table+(1-table)*.55,-d*.36),(1,0),(1,d*.06),(.6,d*.5),(.15,d*.85)): V+=[(x*r*f,y,z*r*f) for x,z in P]
        else:
            k=n*2; ring(lambda a:tuple(q*r*table for q in outl(a)),-d*.55,n,.5); ring(lambda a:tuple(q*r*(table+(1-table)*.55) for q in outl(a)),-d*.4,n,0); ring(lambda a:tuple(q*r for q in outl(a)),-d*.05,k,.5); ring(lambda a:tuple(q*r for q in outl(a)),d*.03,k,.5); ring(lambda a:tuple(q*r*.55 for q in outl(a)),d*.55,n,.5); V.append((0,d*.95,0))
        o=hull(V,m)
    paint(o,seed,rand); return xf(o,p,rot,s)
def skin(objs,m=None,voxel=.02,smooth=5,disp=0,dscale=4,seed=0,ridge=False): return sharp(fuse(objs,m,voxel,smooth,disp,dscale,seed,ridge),70)
def barnacle(p,r,m,d=(0,-1,0),seed=0):
    rnd=random.Random(seed); prof=[(r,-.1*r),(r*.95,.1*r),(r*.72,r*.55),(r*.5,r*.85),(r*.38,r*.82),(r*.3,r*.45),(0,r*.35)]; o=lathe(prof,m,14,ang=50)
    for v in o.data.vertices: a=math.atan2(v.co.y,v.co.x); k=1+.13*math.sin(a*7+seed)+rnd.uniform(-.05,.05); v.co.x*=k; v.co.y*=k
    q=Vector(d).to_track_quat('Z','Y').to_matrix().to_4x4(); q.translation=Vector(p); o.data.transform(q); return o
def barnacles(c,rad,n,m,d=(0,-1,0),size=.05,seed=0):
    """a crusted cluster on a plane through c with normal d, biggest in the middle"""
    rnd=random.Random(seed); q=Vector(d).to_track_quat('Z','Y'); out=[]
    for i in range(n): a=rnd.random()*2*pi; r=rad*rnd.random()**.6; out.append(barnacle(Vector(c)+q@Vector((math.cos(a)*r,math.sin(a)*r,0)),size*(1.15-.6*r/rad)*rnd.uniform(.7,1.2),m,(q@Vector((rnd.uniform(-.35,.35),rnd.uniform(-.35,.35),1))),seed+i))
    return out
def salt(c,rad,n,m,size=.05,seed=0,d=(0,-1,0)):
    """cubic salt crystals grown in a crust"""
    rnd=random.Random(seed); q=Vector(d).to_track_quat('Z','Y'); out=[]
    for i in range(n):
        a=rnd.random()*2*pi; r=rad*rnd.random()**.6; k=size*rnd.uniform(.5,1.3)*(1.2-.6*r/max(rad,1e-3)); bpy.ops.mesh.primitive_cube_add(size=k*1.5); o=bpy.context.object; b=o.modifiers.new('b','BEVEL'); b.width=k*.12; b.segments=1; bpy.ops.object.modifier_apply(modifier='b'); o.data.materials.append(m); xf(o,Vector(c)+q@Vector((math.cos(a)*r,math.sin(a)*r,0)),(rnd.random()*3,rnd.random()*3,rnd.random()*3)); out.append(o)
    return out
def weed(pts,w,m,seed=0,thick=.012,ruffle=.35):
    """ribbon of kelp through pts, ruffled edges"""
    q=spl(pts,12); V=[];F=[]; n=len(q)
    for i,c in enumerate(q):
        t=i/(n-1); tan=(q[min(i+1,n-1)]-q[max(i-1,0)]).normalized(); u=tan.cross(Vector((0,1,0))); u=u.normalized() if u.length>.05 else Vector((1,0,0)); v=tan.cross(u); ww=w*(math.sin(pi*(.12+.86*t))**.6); 
        for j,k in enumerate((-1,-.5,0,.5,1)): V.append(c+u*k*ww+v*(ruffle*ww*math.sin(i*.9+k*2+seed)*abs(k)))
    for i in range(n-1):
        for j in range(4): F.append((i*5+j,i*5+j+1,i*5+6+j,i*5+5+j))
    o=obj(V,F,m,80); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=thick; act(o); bpy.ops.object.modifier_apply(modifier='s'); return o
def shell(prof,m,arc=(0,2*pi),seg=72,th=.03,sx=1,sy=1,warp=None,ang=40):
    """thin sheet body from (z,rx,ry,cy) sections over an arc of angles, optionally warped; for cuirass, hood, boots, sleeves"""
    q=spl([Vector(a) for a in prof],8); V=[];F=[]; full=abs(arc[1]-arc[0]-2*pi)<1e-3; k=seg if full else seg+1
    for i,(z,rx,ry,cy) in enumerate(q):
        for j in range(k):
            a=arc[0]+(arc[1]-arc[0])*j/seg; P=Vector((math.cos(a)*rx*sx,cy+math.sin(a)*ry*sy,z)); V.append(warp(P,a,i/(len(q)-1)) if warp else P)
    for i in range(len(q)-1):
        for j in range(seg): l=(j+1)%k if full else j+1; F.append((i*k+j,i*k+l,(i+1)*k+l,(i+1)*k+j))
    o=obj(V,F,m,ang); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=th; s.offset=1; act(o); bpy.ops.object.modifier_apply(modifier='s'); return sharp(o,ang)
def cut(o,b):
    m=o.modifiers.new('b','BOOLEAN'); m.operation='DIFFERENCE'; m.object=b; m.solver='EXACT'; act(o); bpy.ops.object.modifier_apply(modifier='b'); bpy.data.objects.remove(b); return o
def light(p,e,col,r=.05): return pt(p,e,col,r)
# ---------------------------------------------------------------- studio
def world():
    """a softbox sky so metal has something to reflect: warm window upper left, cyan strip right, deep teal floor"""
    w=bpy.context.scene.world; N=w.node_tree.nodes; L=w.node_tree.links; N.clear(); o=N.new('ShaderNodeOutputWorld'); b=N.new('ShaderNodeBackground'); g=N.new('ShaderNodeTexCoord'); L.new(b.outputs[0],o.inputs[0]); acc=None
    base=rgb('#16343c')
    for d,c,lo,hi,k in (((-.62,-.55,.56),'#ffdfb4',.86,.97,3.6),((.95,.15,.25),'#5fdcee',.80,.96,3.0),((-.9,.35,-.1),'#4fc6dc',.88,.98,1.6),((.25,-.75,-.62),'#ff7a5c',.90,.99,.8),((0,-.25,1),'#bfe4e8',.80,.98,.4)):
        dt=N.new('ShaderNodeVectorMath'); dt.operation='DOT_PRODUCT'; L.new(g.outputs['Generated'],dt.inputs[0]); dt.inputs[1].default_value=Vector(d).normalized(); r=N.new('ShaderNodeMapRange'); r.interpolation_type='SMOOTHSTEP'; L.new(dt.outputs['Value'],r.inputs[0]); r.inputs[1].default_value=lo; r.inputs[2].default_value=hi; s=N.new('ShaderNodeVectorMath'); s.operation='SCALE'; s.inputs[0].default_value=tuple(x*k for x in rgb(c)[:3]); L.new(r.outputs[0],s.inputs['Scale']); a=N.new('ShaderNodeVectorMath'); a.operation='ADD'; L.new(s.outputs[0],a.inputs[0])
        if acc is None: a.inputs[1].default_value=base[:3]
        else: L.new(acc,a.inputs[1])
        acc=a.outputs[0]
    L.new(acc,b.inputs[0]); b.inputs[1].default_value=1
def start(): reset(); world(); return lib()
def shoot(name,tilt=(0,0,0),px=384,samples=48,pad=1.05,k=1.0,rimk=1.0,skip=(),exp=0.0):
    """pose the finished item, fit the lens to its true projected bounds, light it, render"""
    sc=bpy.context.scene; bpy.context.view_layer.update(); R3=(Euler((0,tilt[1],0)).to_matrix(),Euler((tilt[0],0,0)).to_matrix(),Euler((0,0,tilt[2])).to_matrix()); mw=(R3[1]@R3[2]@R3[0]).to_4x4()
    for o in list(sc.objects):
        if o.type in('MESH','LIGHT'): o.matrix_world=mw@o.matrix_world
    bpy.context.view_layer.update(); co=[]
    for o in sc.objects:
        if o.type=='MESH' and o.name not in skip: a=np.empty(len(o.data.vertices)*3,np.float32); o.data.vertices.foreach_get('co',a); m=np.array(o.matrix_world); co.append(a.reshape(-1,3)@m[:3,:3].T+m[:3,3])
    co=np.concatenate(co); c=(co.min(0)+co.max(0))/2; ext=float((co.max(0)-co.min(0)).max())
    cd=bpy.data.cameras.new('c'); cd.lens=95; cam_=bpy.data.objects.new('c',cd); sc.collection.objects.link(cam_); sc.camera=cam_; D=ext*5; half=math.tan(cd.angle/2); cx,cz=c[0],c[2]; cam_.rotation_euler=(pi/2,0,0)
    for _ in range(4):
        dep=co[:,1]-(c[1]-D); u=(co[:,0]-cx)/dep; v=(co[:,2]-cz)/dep; cx+=(u.min()+u.max())/2*D; cz+=(v.min()+v.max())/2*D; D*=max(np.ptp(u),np.ptp(v))/2*pad/half
    cam_.location=(cx,c[1]-D,cz); s=ext/2; C=Vector((cx,c[1],cz)); at=C
    def L(p,e,col,size): lamp(C+Vector(p)*s,e*s*s*k,col,size*s,at)
    L((-2.6,-3.2,3.0),330,'#ffe0b4',1.5); L((2.9,2.0,2.2),900*rimk,'#58d6e6',1.0); L((-2.9,2.0,.6),420*rimk,'#58d6e6',.9); L((1.9,-2.2,-2.2),50,'#ff7a55',1.1); L((.4,-4,.3),45,'#cfe9ee',2.5)
    sc.view_settings.exposure=exp; sc.cycles.samples=samples; sc.render.resolution_x=sc.render.resolution_y=px; sc.render.resolution_percentage=100; sc.render.film_transparent=True; sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'; sc.render.filepath=f'{kit.OUT}/{name}.png'; os.makedirs('/home/claude/studio/items/blend',exist_ok=True); bpy.ops.wm.save_as_mainfile(filepath=f'/home/claude/studio/items/blend/{name}.blend',compress=False)
