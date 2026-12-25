"""GRAVETIDE studio kit: one lighting rig, camera, palette and material set for every asset.
Usage: from kit import *; reset(); ...build...; render('husk', 512)"""
# --- memory gate: this machine has 7 GB, so at most two Blender scripts live at once. Held until your process exits. ---
import fcntl as _f, time as _t
def _gate():
    while True:
        for i in (0,1,2,3):
            h=open(f'/tmp/blender.slot{i}','w')
            try: _f.flock(h,_f.LOCK_EX|_f.LOCK_NB); return h
            except OSError: h.close()
        _t.sleep(.5)
_SLOT=_gate()
import bpy, bmesh, math, os, fcntl, random, sys
from mathutils import Vector, Euler, noise
OUT='/home/claude/studio/out'
# palette (linear-ish hex): drowned, cold teal shadows, warm bone, coral and ember accents
PAL=dict(bone='#cdbb98',flesh='#6f7f78',rot='#4d5a4a',deep='#12343a',teal='#1f6a70',barn='#8d9a90',iron='#3b444a',rust='#7a3c22',leather='#3a251a',cloth='#26343c',cloth2='#4a2530',coral='#e8553f',gold='#b98a3c',blood='#5e0f12',wood='#4a3524')
def rgb(h,a=1):
    h=PAL.get(h,h).lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]; return tuple(((x/12.92) if x<=.04045 else ((x+.055)/1.055)**2.4) for x in c)+(a,)
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; sc.render.engine='CYCLES'; c=sc.cycles; c.device='CPU'; c.samples=48; c.use_denoising=True; c.use_adaptive_sampling=True; c.adaptive_threshold=.05; c.max_bounces=5; c.caustics_reflective=c.caustics_refractive=False
    sc.render.film_transparent=True; sc.render.threads_mode='FIXED'; sc.render.threads=2; sc.view_settings.view_transform='AgX'; 
    try: sc.view_settings.look='AgX - Medium High Contrast'
    except Exception: pass
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; b=w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground'); b.inputs[0].default_value=(.05,.11,.14,1); b.inputs[1].default_value=.55
    return sc
# ---------- materials ----------
def mat(name,col,col2=None,rough=.6,metal=0,bump=.35,scale=6,sss=0,emit=None,estr=0,wet=0,ao=True):
    """procedural painted PBR: two-tone noise, cavity darkening, worn light edges, fine bump, optional wet coat, sss or emission"""
    m=bpy.data.materials.new(name); m.use_nodes=True; N=m.node_tree.nodes; L=m.node_tree.links; p=N.get('Principled BSDF')
    tc=N.new('ShaderNodeTexCoord'); n1=N.new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value=scale; n1.inputs['Detail'].default_value=8; n1.inputs['Roughness'].default_value=.62; L.new(tc.outputs['Object'],n1.inputs['Vector'])
    r=N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.36; r.color_ramp.elements[1].position=.66; r.color_ramp.elements[0].color=rgb(col2) if col2 else tuple(x*.38 for x in rgb(col)[:3])+(1,); r.color_ramp.elements[1].color=rgb(col); L.new(n1.outputs['Fac'],r.inputs[0]); last=r.outputs[0]
    if ao:
        g=N.new('ShaderNodeNewGeometry'); cr=N.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].position=.43; cr.color_ramp.elements[0].color=(.1,.13,.16,1); cr.color_ramp.elements[1].position=.52; cr.color_ramp.elements[1].color=(1,1,1,1); e=cr.color_ramp.elements.new(.62); e.color=(1.45,1.36,1.22,1); L.new(g.outputs['Pointiness'],cr.inputs[0])
        mx=N.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=.85; L.new(last,mx.inputs[6]); L.new(cr.outputs[0],mx.inputs[7]); last=mx.outputs[2]
    L.new(last,p.inputs['Base Color']); p.inputs['Metallic'].default_value=metal; p.inputs['Roughness'].default_value=rough
    n2=N.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value=scale*5; n2.inputs['Detail'].default_value=6; L.new(tc.outputs['Object'],n2.inputs['Vector']); v=N.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value=scale*3; L.new(tc.outputs['Object'],v.inputs['Vector']); ad=N.new('ShaderNodeMath'); ad.operation='ADD'; L.new(n2.outputs['Fac'],ad.inputs[0]); L.new(v.outputs['Distance'],ad.inputs[1]); bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=.05; L.new(ad.outputs[0],bp.inputs['Height']); L.new(bp.outputs[0],p.inputs['Normal'])
    if sss: p.inputs['Subsurface Weight'].default_value=sss; p.inputs['Subsurface Radius'].default_value=(.3,.12,.08); p.inputs['Subsurface Scale'].default_value=.25
    if wet: p.inputs['Coat Weight'].default_value=wet; p.inputs['Coat Roughness'].default_value=.12
    if emit: p.inputs['Emission Color'].default_value=rgb(emit); p.inputs['Emission Strength'].default_value=estr
    return m
def glow(col,s=12): return mat('glow',col,rough=.4,emit=col,estr=s,ao=False,bump=0)
# ---------- modelling: +X right, -Y towards camera, +Z up, feet at z=0, a man is about 2 units tall ----------
def _add(o,m=None,smooth=True):
    if m: o.data.materials.clear(); o.data.materials.append(m)
    if smooth and o.type=='MESH':
        for f in o.data.polygons: f.use_smooth=True
    return o
def ball(p,r,m=None,s=(1,1,1),rot=(0,0,0),seg=48): bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=seg//2,location=p,radius=r,rotation=rot); o=bpy.context.object; o.scale=s; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); return _add(o,m)
def tube(pts,rad,m=None,res=16):
    """smooth tapered limb, horn, tentacle or strap through pts; rad is one radius or one per point"""
    c=bpy.data.curves.new('t','CURVE'); c.dimensions='3D'; c.bevel_depth=1; c.bevel_resolution=res//2; c.resolution_u=12; c.use_fill_caps=True; s=c.splines.new('NURBS' if len(pts)>3 else 'POLY'); s.points.add(len(pts)-1); s.use_endpoint_u=True; s.order_u=min(4,len(pts))
    for i,q in enumerate(pts): s.points[i].co=(*q,1); s.points[i].radius=rad[i] if isinstance(rad,(list,tuple)) else rad
    o=bpy.data.objects.new('t',c); bpy.context.collection.objects.link(o); bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o; bpy.ops.object.convert(target='MESH'); return _add(bpy.context.object,m)
def fuse(objs,m=None,voxel=.03,smooth=6,disp=.0,dscale=3,seed=0,ridge=False):
    """boolean-free sculpting: join, voxel remesh into one skin, relax the seams, then displace with fractal noise"""
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in objs]; bpy.context.view_layer.objects.active=objs[0]; bpy.ops.object.join(); o=bpy.context.object; bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    r=o.modifiers.new('r','REMESH'); r.mode='VOXEL'; r.voxel_size=voxel; bpy.ops.object.modifier_apply(modifier='r')
    if smooth: s=o.modifiers.new('s','SMOOTH'); s.factor=.5; s.iterations=smooth; bpy.ops.object.modifier_apply(modifier='s')
    if disp: rough(o,disp,dscale,seed,ridge)
    return _add(o,m)
def rough(o,amt,scale=3,seed=0,ridge=False):
    me=o.data; me.update(); off=Vector((seed*7.3,seed*3.1,seed*5.7)); N=[v.normal.copy() for v in me.vertices]
    for v,n in zip(me.vertices,N): q=(o.matrix_world@v.co)*scale+off; f=noise.ridged_multi_fractal(q,1,2,4,1,2)*.5-.6 if ridge else noise.fractal(q,1,2,5); v.co+=n*f*amt
    me.update()
def cloth(profile,m=None,folds=11,depth=.08,tatter=.25,seed=1,seg=160,sx=1,sy=.8,rows=50):
    """robe, skirt or cloak: profile is [(z,radius),...] top to bottom; folds deepen downward and the hem is torn"""
    rnd=random.Random(seed); zs=[p[0] for p in profile]; bm=bmesh.new(); grid=[]; ph=rnd.random()*6
    for i in range(rows+1):
        t=i/rows; f=t*(len(profile)-1); a=min(int(f),len(profile)-2); k=f-a; k=k*k*(3-2*k) if 0 else k; z=profile[a][0]*(1-k)+profile[a+1][0]*k; r=profile[a][1]*(1-k)+profile[a+1][1]*k; row=[]
        for j in range(seg):
            th=j/seg*2*math.pi; w=math.sin(th*folds+ph+math.sin(th*3)*1.3)*.6+math.sin(th*folds*1.7+ph*2)*.4; rr=r+w*depth*t**.8; zz=z+(noise.noise(Vector((math.cos(th)*3,math.sin(th)*3,seed)))-.1)*tatter*max(0,t-.72)/.28*2+(abs(math.sin(th*folds*2.3))*.12*tatter*(t>.97)); row.append(bm.verts.new((math.cos(th)*rr*sx,math.sin(th)*rr*sy,zz)))
        grid.append(row)
    for i in range(rows):
        for j in range(seg): bm.faces.new((grid[i][j],grid[i][(j+1)%seg],grid[i+1][(j+1)%seg],grid[i+1][j]))
    me=bpy.data.meshes.new('cloth'); bm.to_mesh(me); o=bpy.data.objects.new('cloth',me); bpy.context.collection.objects.link(o); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=.02; return _add(o,m)
def lamp(p,e,col,size=1.5,at=(0,0,1)): l=bpy.data.lights.new('l','AREA'); l.energy=e; l.color=rgb(col)[:3]; l.size=size; o=bpy.data.objects.new('l',l); bpy.context.collection.objects.link(o); o.location=p; o.rotation_euler=(Vector(at)-Vector(p)).to_track_quat('-Z','Y').to_euler(); return o
def pt(p,e,col,r=.05): l=bpy.data.lights.new('p','POINT'); l.energy=e; l.color=rgb(col)[:3]; l.shadow_soft_size=r; o=bpy.data.objects.new('p',l); o.location=p; bpy.context.collection.objects.link(o); return o
def rig(h=2.2,key='#ffe2b8',rim='#a9cfdc',kick='#e0906a',k=1):
    """house lighting: warm key from upper left, hard cold rim from behind right, low coral kick. Keep it for every creature and item"""
    s=h/2.2; q=s*s*k; lamp((-2.6*s,-3*s,3.6*s),300*q,key,1.4*s,(0,0,h*.55)); lamp((2.4*s,2.6*s,3*s),900*q,rim,.9*s,(0,0,h*.6)); lamp((-2.6*s,2.2*s,1.6*s),380*q,rim,.8*s,(0,0,h*.5)); lamp((1.8*s,-2.2*s,.3*s),45*q,kick,1*s,(0,0,h*.4))
def cam(h=2.4,w=None,el=16,lens=70,cx=0,cz=None):
    """frames height h with feet near the bottom edge; el is the downward tilt in degrees, matching the battlefield"""
    c=bpy.data.cameras.new('c'); c.lens=lens; o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); bpy.context.scene.camera=o; cz=h*.47 if cz is None else cz; H=max(h,w or 0)*1.06; d=H/(2*math.tan(c.angle/2)); a=math.radians(el); t=Vector((cx,0,cz)); o.location=t+Vector((0,-math.cos(a)*d,math.sin(a)*d)); o.rotation_euler=(t-o.location).to_track_quat('-Z','Y').to_euler(); return o
def render(name,px=512,py=None,samples=48,transparent=True,ext='PNG'):
    """serialised through a lock because the machine has two cores; wait your turn, never bypass it"""
    sc=bpy.context.scene; q=min(1,int(os.environ.get('AAA_PX',9999))/px); px,py=round(px*q),round((py or px)*q); sc.cycles.samples=min(samples,int(os.environ.get('AAA_SMP',9999))); sc.render.resolution_x=px; sc.render.resolution_y=py; sc.render.resolution_percentage=100; sc.render.film_transparent=transparent; sc.render.image_settings.file_format=ext; sc.render.image_settings.color_mode='RGBA' if transparent else 'RGB'; f=f'{OUT}/{name}.png'; sc.render.filepath=f; os.makedirs(os.path.dirname(f),exist_ok=True)
    if os.environ.get('AAA','1')=='1' and transparent: import aaa; aaa.go(**getattr(aaa,os.environ.get('AAA_SET','CREA')))
    with open('/tmp/render.lock','w') as l: fcntl.flock(l,fcntl.LOCK_EX); bpy.ops.render.render(write_still=True)
    return f
