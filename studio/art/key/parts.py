import bpy,sys,math,random
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; sc.render.engine='CYCLES'; c=sc.cycles; c.use_denoising=True; c.max_bounces=12; c.transparent_max_bounces=12; c.transmission_bounces=10; sc.render.film_transparent=True; c.film_transparent_glass=True; sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.02,.03,.035,1); w.node_tree.nodes['Background'].inputs[1].default_value=.5
def area(loc,size,sy,en,col):
    A=bpy.data.lights.new('a','AREA'); A.shape='RECTANGLE'; A.size=size; A.size_y=sy; A.energy=en; A.color=col; o=bpy.data.objects.new('a',A); o.location=loc; import mathutils; o.rotation_euler=(-mathutils.Vector(loc)).to_track_quat('-Z','Y').to_euler(); sc.collection.objects.link(o)
area((-2.6,-3,3.4),1.5,2.6,170,(1,.93,.84)); area((3.6,1.4,1.2),.5,4,190,(.55,.85,1)); area((0,-2,-4),3,1,26,(1,.6,.35))
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co; cam.lens=85; co.location=(0,-6.4,.55); import mathutils; co.rotation_euler=(mathutils.Vector((0,0,0))-co.location).to_track_quat('-Z','Y').to_euler(); cam.sensor_width=36
def nm(name): m=bpy.data.materials.new(name); m.use_nodes=True; return m,m.node_tree.nodes,m.node_tree.links,m.node_tree.nodes['Principled BSDF']
def glass(tint):
    m,n,l,b=nm('glass'); b.inputs['Base Color'].default_value=(*tint,1); b.inputs['Roughness'].default_value=.0; b.inputs['Transmission Weight'].default_value=1; b.inputs['IOR'].default_value=1.12; b.inputs['Coat Weight'].default_value=1; b.inputs['Coat Roughness'].default_value=.02; b.inputs['Coat IOR'].default_value=1.7; return m
def liquid(a,bc,em):
    m,n,l,b=nm('liq'); tc=n.new('ShaderNodeTexCoord'); w1=n.new('ShaderNodeTexNoise'); w1.inputs['Scale'].default_value=1.5; w1.inputs['Detail'].default_value=7; w1.inputs['Distortion'].default_value=1.7; l.new(tc.outputs['Object'],w1.inputs['Vector']); r=n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.36; r.color_ramp.elements[1].position=.70; r.color_ramp.elements[0].color=(*a,1); r.color_ramp.elements[1].color=(*bc,1); l.new(w1.outputs['Fac'],r.inputs[0]); l.new(r.outputs[0],b.inputs['Base Color']); l.new(r.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=em; b.inputs['Roughness'].default_value=.12; b.inputs['Subsurface Weight'].default_value=.4; b.inputs['Coat Weight'].default_value=.6; return m
def ball(r,mat,sub=5):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=128,ring_count=64,radius=r); o=bpy.context.object; bpy.ops.object.shade_smooth(); o.data.materials.append(mat); return o
def steel():
    m,n,l,b=nm('steel'); b.inputs['Metallic'].default_value=1; b.inputs['Base Color'].default_value=(.075,.072,.068,1); t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=9; t.inputs['Detail'].default_value=8; mr=n.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value=.22; mr.inputs['To Max'].default_value=.5; l.new(t.outputs['Fac'],mr.inputs['Value']); l.new(mr.outputs[0],b.inputs['Roughness']); bp=n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.25; bp.inputs['Distance'].default_value=.02; l.new(t.outputs['Fac'],bp.inputs['Height']); l.new(bp.outputs[0],b.inputs['Normal']); return m
kind=sys.argv[1]; out=sys.argv[2]; N=int(sys.argv[3]); c.samples=int(sys.argv[4]); sc.render.resolution_x=sc.render.resolution_y=N
if kind in('life','breath'):
    lv=float(sys.argv[5]); ball(1.0,glass((.93,.97,1)))
    L=liquid((.10,.003,.003),(.85,.045,.02),.55) if kind=='life' else liquid((.002,.055,.075),(.06,.55,.56),.55)
    o=ball(.93,L)
    if lv<1:
        import bmesh; bm=bmesh.new(); bm.from_mesh(o.data); z=-.93+1.86*lv; g=bm.verts[:]+bm.edges[:]+bm.faces[:]; r=bmesh.ops.bisect_plane(bm,geom=g,plane_co=(0,0,z),plane_no=(.05,0,1),clear_outer=True); ed=[e for e in r['geom_cut'] if isinstance(e,bmesh.types.BMEdge)]; bmesh.ops.holes_fill(bm,edges=ed); bm.to_mesh(o.data); bm.free()
    bpy.ops.mesh.primitive_torus_add(major_radius=1.035,minor_radius=.035,major_segments=160,rotation=(math.radians(90-5),0,0)); t=bpy.context.object; bpy.ops.object.shade_smooth(); t.data.materials.append(steel()); cam.lens=88
if kind in('off','on','key0','key1'):
    lit=kind in('on','key1'); ball(1.0,glass((.55,.85,.88) if not lit else (1,.86,.62)))
    if lit:
        m=bpy.data.materials.new('e'); m.use_nodes=True; n=m.node_tree.nodes; n.clear(); e=n.new('ShaderNodeEmission'); e.inputs[0].default_value=(1,.50,.13,1); e.inputs[1].default_value=9; o=n.new('ShaderNodeOutputMaterial'); m.node_tree.links.new(e.outputs[0],o.inputs[0]); b=ball(.42,m); b.scale=(1,1,1)
    else:
        m,n,l,b=nm('d'); b.inputs['Base Color'].default_value=(.012,.05,.055,1); b.inputs['Roughness'].default_value=.3; ball(.80,m)
    if 'key' in kind:
        for a in range(3): bpy.ops.mesh.primitive_torus_add(major_radius=1.28,minor_radius=.028,major_segments=160,rotation=(math.radians(90),0 if a==0 else 0,0) if a==0 else (math.radians(62),0,math.radians(60 if a==1 else -60))); t=bpy.context.object; bpy.ops.object.shade_smooth(); t.data.materials.append(steel())
        cam.lens=66
    else: cam.lens=92
sc.render.filepath=out; bpy.ops.render.render(write_still=True)
