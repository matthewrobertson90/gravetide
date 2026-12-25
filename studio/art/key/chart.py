"""The sea chart as a place: every chart point stands on its own coast. usage: chart.py PX out.png SAMPLES"""
import bpy,sys,math,json,numpy as np
sys.path.insert(0,'/tmp/gt/studio/ui'); from relief import fbm,gf
PX,out,SM=int(sys.argv[1]),sys.argv[2],int(sys.argv[3]); R0=860; TILT=math.radians(38); A=json.load(open('/tmp/v2/atlas.json')); G=1000
u=np.linspace(-R0*1.12,R0*1.12,G); X,Y=np.meshgrid(u,u) # chart units, y down
n=fbm(G,G,173,8,21,gain=.56)-.5; n2=fbm(G,G,60,7,5,gain=.58)-.5; rd=1-np.abs(fbm(G,G,80,7,33,gain=.56)*2-1)
f=np.full((G,G),-1.); rs=np.random.RandomState(4)
for a in A: # land lies just above (north of) each point so the point sits on a shore
    r=66+rs.rand()*26+(26 if a['g'] else 0); f=np.maximum(f,1-np.hypot((X-a['x']-rs.randn()*10)/(r*1.12),(Y-a['y']+22)/(r*.82)))
f=np.maximum(f,(np.hypot(X,Y)-R0*1.02)/150) # the rim of the world: a far coast all round
h=f*.95+n*1.7+n2*.7-.17; e=np.clip(h,-1,1.1); Z=np.where(e>0,(e**1.22)*(26+92*rd**2.3)+.8,e*26); Z=gf(Z,.7)
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; sc.render.engine='CYCLES'; c=sc.cycles; c.samples=SM; c.use_denoising=True; c.max_bounces=4; sc.render.threads_mode='FIXED'; sc.render.threads=1; sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.render.resolution_x=sc.render.resolution_y=PX; U=.01
st=1/math.cos(TILT); V=np.stack([X*U,-Y*U*st,Z*U],-1).reshape(-1,3); I=np.arange(G*G).reshape(G,G); F=np.stack([I[1:,:-1],I[1:,1:],I[:-1,1:],I[:-1,:-1]],-1).reshape(-1,4)
me=bpy.data.meshes.new('t'); me.vertices.add(len(V)); me.vertices.foreach_set('co',V.ravel()); me.loops.add(F.size); me.loops.foreach_set('vertex_index',F.ravel().astype(np.int32)); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start',np.arange(0,F.size,4,dtype=np.int32)); me.update(); me.polygons.foreach_set('use_smooth',np.ones(len(F),bool)); o=bpy.data.objects.new('t',me); sc.collection.objects.link(o)
m=bpy.data.materials.new('r'); m.use_nodes=True; N=m.node_tree.nodes; l=m.node_tree.links; b=N['Principled BSDF']; g=N.new('ShaderNodeNewGeometry'); sx=N.new('ShaderNodeSeparateXYZ'); l.new(g.outputs['Position'],sx.inputs[0]); r=N.new('ShaderNodeValToRGB'); E=r.color_ramp.elements; mr=N.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value=-.26; mr.inputs['From Max'].default_value=.9; l.new(sx.outputs['Z'],mr.inputs['Value']); l.new(mr.outputs[0],r.inputs[0])
E[0].position=0; E[0].color=(.004,.028,.036,1); E[1].position=1; E[1].color=(.42,.44,.43,1)
for p,cc in ((.13,(.008,.085,.095,1)),(.215,(.05,.40,.38,1)),(.228,(.13,.115,.085,1)),(.29,(.032,.036,.031,1)),(.55,(.05,.052,.05,1)),(.78,(.15,.155,.155,1))): q=E.new(p); q.color=cc
l.new(r.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.85; t=N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=11; t.inputs['Detail'].default_value=12; t.inputs['Roughness'].default_value=.7; bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.7; bp.inputs['Distance'].default_value=.04; l.new(g.outputs['Position'],t.inputs['Vector']); l.new(t.outputs['Fac'],bp.inputs['Height']); l.new(bp.outputs[0],b.inputs['Normal']); me.materials.append(m)
bpy.ops.mesh.primitive_plane_add(size=80); p=bpy.context.object; m=bpy.data.materials.new('w'); m.use_nodes=True; N=m.node_tree.nodes; l=m.node_tree.links; N.clear(); gl=N.new('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value=.16; tr=N.new('ShaderNodeBsdfTransparent'); tr.inputs[0].default_value=(.70,.93,.95,1); mx=N.new('ShaderNodeMixShader'); fr=N.new('ShaderNodeFresnel'); fr.inputs[0].default_value=1.4; l.new(fr.outputs[0],mx.inputs[0]); l.new(tr.outputs[0],mx.inputs[1]); l.new(gl.outputs[0],mx.inputs[2]); O=N.new('ShaderNodeOutputMaterial'); l.new(mx.outputs[0],O.inputs[0]); t=N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=16; t.inputs['Detail'].default_value=6; gg=N.new('ShaderNodeNewGeometry'); l.new(gg.outputs['Position'],t.inputs['Vector']); bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.6; bp.inputs['Distance'].default_value=.02; l.new(t.outputs['Fac'],bp.inputs['Height']); l.new(bp.outputs[0],gl.inputs['Normal']); p.data.materials.append(m)
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=w.node_tree.nodes['Background']; bg.inputs[0].default_value=(.10,.19,.24,1); bg.inputs[1].default_value=1.3
L=bpy.data.lights.new('s','SUN'); L.energy=4.6; L.angle=.03; L.color=(1,.80,.58); so=bpy.data.objects.new('s',L); so.rotation_euler=(math.radians(62),0,math.radians(-58)); sc.collection.objects.link(so)
em=bpy.data.materials.new('e'); em.use_nodes=True; n_=em.node_tree.nodes; n_.clear(); ee=n_.new('ShaderNodeEmission'); ee.inputs[0].default_value=(1,.55,.2,1); ee.inputs[1].default_value=26; oo=n_.new('ShaderNodeOutputMaterial'); em.node_tree.links.new(ee.outputs[0],oo.inputs[0])
vs=[];fs=[]
for a in A:
    k=0
    for i in range(160):
        x,y=a['x']+rs.randn()*34,a['y']-8+rs.randn()*20; ix,iy=int((x/(R0*1.12)+1)/2*G),int((y/(R0*1.12)+1)/2*G)
        if not(0<=ix<G and 0<=iy<G): continue
        z=Z[iy,ix]
        if 1<z<16 and k<11: k+=1; X_,Y_,Z_=x*U,-y*U*st,z*U; q=.012; j=len(vs); vs+=[(X_-q,Y_,Z_),(X_+q,Y_,Z_),(X_,Y_,Z_+.045),(X_,Y_-q,Z_+.01)]; fs+=[(j,j+1,j+2),(j,j+3,j+2),(j+1,j+3,j+2)]
me=bpy.data.meshes.new('v'); me.from_pydata(vs,[],fs); me.materials.append(em); sc.collection.objects.link(bpy.data.objects.new('v',me))
cam=bpy.data.cameras.new('c'); cam.type='ORTHO'; cam.ortho_scale=2*R0*U; co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co; co.location=(0,-math.sin(TILT)*40,math.cos(TILT)*40); co.rotation_euler=(TILT,0,0); cam.clip_end=200
sc.render.filepath=out; bpy.ops.render.render(write_still=True)
