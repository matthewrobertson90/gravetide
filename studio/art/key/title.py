import bpy,sys,math,mathutils,random
W,H,out,S,font,mode=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3],int(sys.argv[4]),sys.argv[5],sys.argv[6]
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; sc.render.engine='CYCLES'; c=sc.cycles; c.samples=S; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.max_bounces=6; c.caustics_reflective=False; c.caustics_refractive=False
sc.render.resolution_x,sc.render.resolution_y=W,H; sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'
def mat(name,fn):
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; fn(n,l,n.get('Principled BSDF')); return m
def iron(n,l,b):
    tc=n.new('ShaderNodeTexCoord'); a=n.new('ShaderNodeTexNoise'); a.inputs['Scale'].default_value=4.6; a.inputs['Detail'].default_value=14; a.inputs['Roughness'].default_value=.68; l.new(tc.outputs['Object'],a.inputs['Vector'])
    f=n.new('ShaderNodeTexNoise'); f.inputs['Scale'].default_value=26; f.inputs['Detail'].default_value=8; l.new(tc.outputs['Object'],f.inputs['Vector'])
    r=n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.38; r.color_ramp.elements[1].position=.66; r.color_ramp.elements[0].color=(.010,.042,.038,1); r.color_ramp.elements[1].color=(.25,.125,.045,1); l.new(a.outputs['Fac'],r.inputs['Fac']); l.new(r.outputs['Color'],b.inputs['Base Color'])
    q=n.new('ShaderNodeMapRange'); q.inputs['From Min'].default_value=.35; q.inputs['From Max'].default_value=.7; q.inputs['To Min'].default_value=.16; q.inputs['To Max'].default_value=.62; l.new(a.outputs['Fac'],q.inputs['Value']); l.new(q.outputs['Result'],b.inputs['Roughness']); b.inputs['Metallic'].default_value=.86
    m1=n.new('ShaderNodeMath'); m1.operation='MULTIPLY_ADD'; m1.inputs[1].default_value=.25; l.new(f.outputs['Fac'],m1.inputs[0]); l.new(a.outputs['Fac'],m1.inputs[2]); bp=n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.55; bp.inputs['Distance'].default_value=.10; l.new(m1.outputs['Value'],bp.inputs['Height']); l.new(bp.outputs['Normal'],b.inputs['Normal'])
def water(n,l,b):
    b.inputs['Base Color'].default_value=(.004,.010,.013,1); b.inputs['Roughness'].default_value=.035; b.inputs['Metallic'].default_value=.0; b.inputs['IOR'].default_value=1.9; b.inputs['Specular IOR Level'].default_value=.9
    tc=n.new('ShaderNodeTexCoord'); mp=n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(.42,2.6,1); l.new(tc.outputs['Object'],mp.inputs['Vector']); a=n.new('ShaderNodeTexNoise'); a.inputs['Scale'].default_value=1.5; a.inputs['Detail'].default_value=5; a.inputs['Roughness'].default_value=.5; l.new(mp.outputs['Vector'],a.inputs['Vector']); bp=n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=1; bp.inputs['Distance'].default_value=.0075; l.new(a.outputs['Fac'],bp.inputs['Height']); l.new(bp.outputs['Normal'],b.inputs['Normal'])
IR=mat('iron',iron); WA=mat('water',water)
def emi(col,s):
    m=bpy.data.materials.new('e'); m.use_nodes=True; n=m.node_tree.nodes; n.clear(); e=n.new('ShaderNodeEmission'); e.inputs[0].default_value=(*col,1); e.inputs[1].default_value=s; o=n.new('ShaderNodeOutputMaterial'); m.node_tree.links.new(e.outputs[0],o.inputs[0]); return m
F=bpy.data.fonts.load(font)
def text(t,width,h,depth,flip=False,sp=1.04):
    cu=bpy.data.curves.new(t,'FONT'); cu.body=t; cu.font=F; cu.size=1; cu.space_character=sp; cu.extrude=depth/2; cu.bevel_depth=.006; cu.bevel_resolution=2; cu.resolution_u=24; ob=bpy.data.objects.new(t,cu); sc.collection.objects.link(ob); bpy.context.view_layer.update(); 
    me=bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(ob); o=bpy.data.objects.new(t,me); sc.collection.objects.link(o); xs=[v.co.x for v in me.vertices]; ys=[v.co.y for v in me.vertices]; x0,x1,y0,y1=min(xs),max(xs),min(ys),max(ys)
    for v in me.vertices: v.co=( (v.co.x-(x0+x1)/2)/(x1-x0)*width, v.co.z, (v.co.y-y0)/(y1-y0)*h )
    if flip:
        for v in me.vertices: v.co.z=h-v.co.z
    me.materials.append(IR); return o
def glow():
    m=bpy.data.materials.new('g'); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; n.clear(); g=n.new('ShaderNodeNewGeometry'); sx=n.new('ShaderNodeSeparateXYZ'); l.new(g.outputs['Position'],sx.inputs[0]); mr=n.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value=.1; mr.inputs['From Max'].default_value=2.8; l.new(sx.outputs['Z'],mr.inputs['Value']); r=n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color=(.95,.78,.52,1); r.color_ramp.elements[1].color=(.055,.24,.26,1); e2=r.color_ramp.elements.new(.45); e2.color=(.20,.50,.50,1); l.new(mr.outputs[0],r.inputs[0]); no=n.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=1.1; no.inputs['Detail'].default_value=6; l.new(g.outputs['Position'],no.inputs['Vector']); mu=n.new('ShaderNodeMapRange'); mu.inputs['From Min'].default_value=.3; mu.inputs['From Max'].default_value=.7; mu.inputs['To Min'].default_value=.45; mu.inputs['To Max'].default_value=1.25; l.new(no.outputs['Fac'],mu.inputs['Value']); e=n.new('ShaderNodeEmission'); l.new(r.outputs[0],e.inputs[0]); l.new(mu.outputs[0],e.inputs[1]); o=n.new('ShaderNodeOutputMaterial'); l.new(e.outputs[0],o.inputs[0]); return m
GL=glow()
WD=8.0; HT=2.35 # the letters are Gravetide Bronze Bold, cast in the interface's own bronze
g=text('GRAVE',WD,HT+.12,.16); g.location.z=-.12
t=text('TIDE',WD,HT*1.0,.55,flip=True,sp=1.10); t.location.z=.10; t.data.materials.clear(); t.data.materials.append(GL); t.visible_camera=False; t.visible_shadow=False; t.visible_diffuse=False
g.visible_glossy=False
bpy.ops.mesh.primitive_plane_add(size=400,location=(0,120,0)); p=bpy.context.object; p.data.materials.append(WA)
# sky: a low bright band, dark above
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; n=w.node_tree.nodes; l=w.node_tree.links; tc=n.new('ShaderNodeTexCoord'); sx=n.new('ShaderNodeSeparateXYZ'); l.new(tc.outputs['Generated'],sx.inputs[0]); ab=n.new('ShaderNodeMath'); ab.operation='ABSOLUTE'; l.new(sx.outputs['Z'],ab.inputs[0]); r=n.new('ShaderNodeValToRGB'); E=r.color_ramp.elements; E[0].position=0; E[0].color=(.62,.50,.34,1); E[1].position=1; E[1].color=(.003,.006,.010,1)
for pos,col in ((.035,(.34,.36,.34,1)),(.11,(.075,.125,.140,1)),(.27,(.016,.034,.044,1)),(.5,(.006,.012,.018,1))): e=E.new(pos); e.color=col
cl=n.new('ShaderNodeTexNoise'); mp=n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1.4,1.4,11); l.new(tc.outputs['Generated'],mp.inputs[0]); l.new(mp.outputs[0],cl.inputs['Vector']); cl.inputs['Scale'].default_value=2.4; cl.inputs['Detail'].default_value=9; ad=n.new('ShaderNodeMath'); ad.operation='MULTIPLY_ADD'; ad.inputs[1].default_value=.13; l.new(cl.outputs['Fac'],ad.inputs[0]); su=n.new('ShaderNodeMath'); su.operation='SUBTRACT'; su.inputs[1].default_value=.065; l.new(ab.outputs[0],ad.inputs[2]); l.new(ad.outputs[0],su.inputs[0]); l.new(su.outputs[0],r.inputs[0]); l.new(r.outputs[0],n['Background'].inputs[0]); n['Background'].inputs[1].default_value=.9 if W<H else .62
# the walker, with a lamp
def add(o,m): o.data.materials.append(m); return o
fx,fy,k=-.62,-2.2,.46
CL=mat('cloth',lambda n,l,b:(b.inputs['Base Color'].__setattr__('default_value',(.012,.012,.013,1)),b.inputs['Roughness'].__setattr__('default_value',.8)))
P=[(-.30,0),(-.27,.35),(-.24,.75),(-.25,1.10),(-.22,1.30),(-.13,1.41),(-.13,1.52),(-.10,1.66),(-.02,1.74),(.06,1.73),(.12,1.65),(.14,1.55),(.115,1.47),(.13,1.41),(.22,1.36),(.40,1.33),(.55,1.30),(.565,1.26),(.555,1.235),(.40,1.235),(.27,1.20),(.23,1.10),(.24,.80),(.27,.45),(.33,.03),(.24,.05),(.17,0),(.08,.05),(-.02,.01),(-.12,.05),(-.2,0)]
cu=bpy.data.curves.new('m','CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'; sp=cu.splines.new('BEZIER'); sp.bezier_points.add(len(P)-1)
for q,(x,z) in zip(sp.bezier_points,P): q.co=(x,z,0); q.handle_left_type=q.handle_right_type='AUTO'
sp.use_cyclic_u=True; cu.extrude=.05; cu.bevel_depth=.045; cu.bevel_resolution=4; mo=bpy.data.objects.new('m',cu); mo.scale=(k,k,k); mo.rotation_euler=(math.radians(90),0,0); mo.location=(fx,fy,0); sc.collection.objects.link(mo); cu.materials.append(CL)
bpy.ops.mesh.primitive_uv_sphere_add(radius=.062*k,location=(fx+.555*k,fy,1.10*k)); add(bpy.context.object,emi((1,.55,.18),34))
L=bpy.data.lights.new('l','POINT'); L.energy=26; L.color=(1,.56,.22); L.shadow_soft_size=.08; lo=bpy.data.objects.new('l',L); lo.location=(fx+.555*k,fy-.06,1.10*k); sc.collection.objects.link(lo)
# cold edge from behind right, faint face light
def area(loc,rot,size,en,col): A=bpy.data.lights.new('a','AREA'); A.size=size; A.energy=en; A.color=col; o=bpy.data.objects.new('a',A); o.location=loc; o.rotation_euler=[math.radians(x) for x in rot]; o.visible_glossy=False; sc.collection.objects.link(o)
area((7,5,6),(-55,0,125),5,900,(.55,.85,1)); area((-6,-8,5),(62,0,-35),6,95,(.6,.8,1))
area((-7,-7,1.6),(82,0,-45),3,420,(1,.62,.30)); area((0,-9,6),(58,0,0),8,150,(.70,.85,1))
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co
asp=W/H
if asp<1: cam.lens=50; cam.sensor_fit='HORIZONTAL'; cam.sensor_width=36; D=WD*1.13*cam.lens/36; co.location=(0,-D,1.02); tgt=mathutils.Vector((0,0,.12))
else: cam.lens=58; cam.sensor_width=36; D=WD*1.75*cam.lens/36; co.location=(0,-D,1.05); tgt=mathutils.Vector((0,0,-.35))
co.rotation_euler=(tgt-co.location).to_track_quat('-Z','Y').to_euler()
cam.dof.use_dof=True; cam.dof.focus_distance=D-.3; cam.dof.aperture_fstop=2.8
sc.render.filepath=out; sc.render.image_settings.file_format='PNG'; bpy.ops.render.render(write_still=True)
