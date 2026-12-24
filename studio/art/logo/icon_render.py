"""Blender: the mark as a place. A stone arch in still water at night with a lamp left burning in its doorway. python3 icon_render.py <px> <samples>"""
import sys,os; H=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[H]
from word_render import *; from shapely.geometry import box,Point; from shapely.ops import unary_union as U
px=int(sys.argv[1]); sm=int(sys.argv[2]); vx=.012 if px>300 else .018
def arch(w,z0,z1): r=w/2; return U([box(-r,z0,r,z1-r),Point(0,z1-r).buffer(r,64)])
reset(); T=.30; YB=.0
st=stonemat(0,1.3,salt=.8); body=arch(1.84,-.35,2.06).difference(arch(.86,-.5,1.10)); v,q=stone.solid(body,vx,T,.085,seed=11,wear=.9,groove=(.19,.026,.016)); obj(v,q,st)
back=stonemat(0,1.7,pale=('#8d8a80','#6d6b64'),salt=0); v,q=stone.solid(arch(1.0,-.35,1.2),vx*1.4,.05,.02,seed=5,wear=1.); v[:,1]+=T-.03; obj(v,q,back)
iron=mat('iron','#23272a','#101314',rough=.45,metal=.7,scale=9); gl=glow('#ff9f38',8)
def cyl(z,r,h,m,r2=None,seg=40): bpy.ops.mesh.primitive_cone_add(vertices=seg,radius1=r,radius2=r if r2 is None else r2,depth=h,location=(0,-.02,z)); return _k(bpy.context.object,m)
def _k(o,m): o.data.materials.append(m); [setattr(f,'use_smooth',True) for f in o.data.polygons]; return o
# the lamp hangs from the crown of the door
LZ=.49; tube([(0,-.02,1.12),(0,-.02,LZ+.37)],.011,iron); ring=bpy.ops.mesh.primitive_torus_add(location=(0,-.02,LZ+.34),rotation=(math.pi/2,0,0),major_radius=.05,minor_radius=.014); _k(bpy.context.object,iron)
cyl(LZ+.235,.18,.12,iron,.05); cyl(LZ+.165,.19,.025,iron); cyl(LZ-.19,.18,.05,iron); ball((0,-.02,LZ-.01),.118,gl,(1,1,1.28))
for i in range(4): a=i*math.pi/2+.62; tube([(.158*math.cos(a),-.02+.158*math.sin(a),LZ-.18),(.158*math.cos(a),-.02+.158*math.sin(a),LZ+.17)],.012,iron)
pt((0,-.17,LZ),17,'#ffab4e',.09); pt((0,-.62,.30),2.2,'#ffb45c',.1)
# still water, the same swell as the key art
wm=bpy.data.materials.new('water'); wm.use_nodes=True; N=wm.node_tree.nodes; L=wm.node_tree.links; p=N['Principled BSDF']; p.inputs['Base Color'].default_value=(.004,.010,.014,1); p.inputs['Roughness'].default_value=.035; p.inputs['IOR'].default_value=1.6; p.inputs['Specular IOR Level'].default_value=.9
g=N.new('ShaderNodeNewGeometry'); mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(.55,2.6,1); L.new(g.outputs['Position'],mp.inputs[0]); n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=2.3; n.inputs['Detail'].default_value=3; n.inputs['Roughness'].default_value=.45; L.new(mp.outputs[0],n.inputs['Vector']); b=N.new('ShaderNodeBump'); b.inputs['Strength'].default_value=1; b.inputs['Distance'].default_value=.022; L.new(n.outputs['Fac'],b.inputs['Height']); L.new(b.outputs[0],p.inputs['Normal'])
bpy.ops.mesh.primitive_plane_add(size=60,location=(0,20,0)); bpy.context.object.data.materials.append(wm)
bm_=mat('barn','#d8d0bd','#8f8c80',rough=.7,scale=30,bump=.3,ao=False); dk=mat('dk','#1b2224',rough=.5,ao=False,bump=0)
for x,z,r,s in ((-.865,.10,.042,1),(-.81,.05,.030,2),(-.875,.175,.024,5),(.865,.055,.034,4)): barnacle((x,-T+.01,z),r,s,bm_,dk)
wd=bpy.data.worlds['w'].node_tree.nodes['Background']; wd.inputs[0].default_value=(.035,.085,.12,1); wd.inputs[1].default_value=.30
lamp((-3.1,-3.0,4.2),430,'#ffdcb6',.8,(0,0,1)); lamp((3.0,1.9,3.2),1300,'#9fd8e6',.8,(.2,0,1)); lamp((-2.6,2.6,2.6),260,'#9fd8e6',.8,(0,0,1.2)); lamp((3.4,-1.6,1.4),60,'#9fd8e6',.8,(.3,0,1))
for o in bpy.data.objects:
    if o.type=='LIGHT' and o.data.type=='AREA': o.visible_glossy=False
c=bpy.data.cameras.new('c'); c.lens=85; o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); bpy.context.scene.camera=o; o.location=(0,-9.6,.62); o.rotation_euler=(math.pi/2,0,0); c.shift_y=0; F=3.62; d=9.6; c.angle=2*math.atan(F/2/d); c.shift_y=(.56-.62)/F
bpy.context.scene.view_settings.look='AgX - High Contrast'; bpy.context.scene.view_settings.exposure=.1; render('logo/icon',px,px,sm)
# and once more without the water, only for its outline
bpy.data.objects['Plane'].hide_render=True; render('logo/icon_mask',px,px,8)
