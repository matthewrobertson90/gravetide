"""v5 shelf: the unique workshop's materials and shapes, plus a card stage. python3 cards5.py name ... [-q]"""
import sys,os; S='/home/claude/studio'; sys.path[:0]=[S+'/art/uniqB',S]; sys.path.append(S+'/art/items')
from blib import *
import kit,lib as _l
from uniq1 import VO,allmesh
from uniq2 import strips,fwrap,plates,along,vial,loopbelt
from uniq3 import neck
from items3 import torso
kit.OUT='/tmp/v5/out'; HERO='/tmp/v5/hero/'; os.makedirs(HERO,exist_ok=True); os.makedirs(kit.OUT,exist_ok=True)
I4=Matrix.Identity(4)
def deg(*a): return tuple(math.radians(x) for x in a)
def T_(loc=(0,0,0),rot=(0,0,0),s=1): return Matrix.LocRotScale(V3(loc),Euler(deg(*rot)),V3((s,)*3 if isinstance(s,(int,float)) else s))
class group:
    """everything made in the block is moved by M afterwards"""
    def __init__(g,M_,bake=True): g.M=M_; g.bake=bake
    def __enter__(g): g.b=set(bpy.data.objects); return g
    def __exit__(g,*a):
        upd()
        for o in bpy.data.objects:
            if o in g.b: continue
            if o.type=='MESH' and g.bake: o.data.transform(g.M@o.matrix_world); o.matrix_world=I4
            else: o.matrix_world=g.M@o.matrix_world
            g.bake and o.type=='MESH' and g.M.determinant()<0 and o.data.flip_normals()
        g.o=[o for o in bpy.data.objects if o not in g.b]; upd()
def cam0(size=2.6,el=0,az=0,lens=85,at=(0,0,0),roll=0):
    r=bpy.context.scene.render; r.resolution_x=r.resolution_y=432; c=bpy.data.cameras.new('c'); c.lens=lens; o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); bpy.context.scene.camera=o; d=size/(2*math.tan(c.angle/2)); e,a=math.radians(el),math.radians(az); at=V3(at); o.location=at+V3((math.sin(a)*math.cos(e)*d,-math.cos(a)*math.cos(e)*d,math.sin(e)*d)); q=(at-o.location).to_track_quat('-Z','Y').to_matrix()@Matrix.Rotation(math.radians(roll),3,'Z'); o.rotation_euler=q.to_euler(); return o
def grain(m,sc):
    """which way the wood runs: stretch of the noise along local x, y, z"""
    for n in m.node_tree.nodes:
        if n.type=='MAPPING': k=max(n.inputs['Scale'].default_value)/3; n.inputs['Scale'].default_value=tuple(x*k for x in sc)
    return m
Q=dict(px=576,s=48)
def shootc(name,opaque=False):
    """linear plate for the card painter"""
    sc=bpy.context.scene; r=sc.render; sc.cycles.samples=Q['s']; r.resolution_x=r.resolution_y=Q['px']; r.resolution_percentage=100; r.film_transparent=not opaque; i=r.image_settings; i.file_format='OPEN_EXR'; i.color_mode='RGBA'; i.color_depth='16'; f=r.filepath=HERO+name+'.exr'; sc.cycles.max_bounces=8; import aaa; aaa._mats(2.2); sc.cycles.samples=min(Q['s'],int(os.environ.get('AAA_SMP',999))+8); sc.cycles.transmission_bounces=8
    from bpy_extras.object_utils import world_to_camera_view as w2c
    with open('/tmp/render.lock','w') as l: fcntl.flock(l,fcntl.LOCK_EX); t=time.time(); bpy.ops.render.render(write_still=True)
    a=bpy.data.images.load(f); w,h=a.size; b=np.empty(w*h*4,np.float32); a.pixels.foreach_get(b); np.save(HERO+name+'.npy',b.reshape(h,w,4)[::-1].astype(np.float16)); print('HERO',name,round(time.time()-t,1),flush=True)
def onscreen(p):
    upd()
    from bpy_extras.object_utils import world_to_camera_view as w2c
    w=w2c(bpy.context.scene,bpy.context.scene.camera,V3(p)); return round(w.x,3),round(1-w.y,3)
def three(key=('#ffe2b8',.72),rim=('#d6dde0',.5),kick=('#e0906a',.35),s=1.,at=(0,0,0)):
    at=V3(at); L=lambda p,e,c,z:lamp(at+V3(p)*s,e*s*s,c,z*s,at)
    if key: L((-2.6,-3,2.6),260*key[1],key[0],1.2)
    if rim: L((2.4,2.6,2),700*rim[1],rim[0],.9); L((-2.6,2.4,.4),300*rim[1],rim[0],.8)
    if kick: L((1.8,-2.2,-1.8),60*kick[1],kick[0],1)
import time
