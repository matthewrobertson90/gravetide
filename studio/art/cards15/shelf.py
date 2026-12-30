"""shapes shared by the cards of 15.0"""
from b15 import *
from items2 import skull
from cards5 import ground,barrel
def blood(name='blood',c='#8a0a10',e=.035): return M(name,c,'#3a0206',0,.08,None,0,cav='#200002',bump=.08,scale=3,wet=1,sss=.05,emit='#ff1020',estr=e)
def iron_(name='irw',rust=.45,c='#8c9aa0',d='#34424a'): return M(name,c,d,1,.30,'#ffffff',1,cav='#05090b',grime='#7a3c1c',gamt=rust,kind='hammer',bump=.4,scale=8,wet=.4)
def wetstone(name='wst',c='#76868a',d='#28353b',s=4): return M(name,c,d,0,.32,'#d0e0e0',.8,cav='#04090b',bump=.8,scale=s,wet=.8,aod=.2)
def woodm(name='wdm',c='#a8764a',d='#3c2412',dirn=(3,3,.3),wet=.6): return grain(M(name,c,d,0,.42,'#e8c898',.9,cav='#0c0603',kind='wood',bump=.9,scale=5,wet=wet),dirn)
def ribbon(P,W_,m,up=.02,seed=1,n=9):
    """a wet run lying on a surface: P are points on it, W_ half widths; edges wander"""
    V=[];q=[V3(p) for p in P];k=len(q)
    for i,p in enumerate(q):
        d=(q[min(i+1,k-1)]-q[max(i-1,0)]).normalized(); s=d.cross(V3((0,0,1))).normalized(); nn=s.cross(d)
        for j in range(n): t=j/(n-1)*2-1; e=W_[i]*(1+.45*noise.noise(V3((i*.35,t*2,seed)))+.35*noise.noise(V3((i*1.3,t*3,seed+4)))); V.append(p+s*t*e+nn*(up*(1-t**4)))
    return obj(V,[(i*n+j,i*n+j+1,(i+1)*n+j+1,(i+1)*n+j) for i in range(k-1) for j in range(n-1)],m,180)
def lights(key=240,rim=620,rim2=280,kick=40,s=1.,at=(0,0,0),kc='#ffcf90',rc='#9fd8e6'):
    """the house light: a warm lantern upper left, a cold edge from behind right"""
    at=V3(at); L=lambda p,e,c,z:lamp(at+V3(p)*s,e*s*s,c,z*s,at); L((-2.6,-2.7,2.9),key,kc,1.1); L((2.5,2.6,2.1),rim,rc,.9); L((-2.6,2.4,.8),rim2,rc,.8); kick and L((1.6,-2.8,-1.2),kick,'#ff9a60',1.2)
def fish_hook(m,s=1.,p=(0,0,0),r=.085,yaw=0,tilt=0):
    """eye at the origin, bend below, barb up on the right"""
    a=tube([(0,0,-.1),(0,0,-.5),(0,0,-1.15),(.02,0,-1.62),(.30,0,-1.98),(.68,0,-1.92),(.90,0,-1.55),(.90,0,-1.22),(.86,0,-.86)],[r,r,r*1.05,r*1.15,r*1.25,r*1.2,r*1.1,r*.95,.004],m,18); b=tube([(.90,0,-1.30),(.76,0,-1.36),(.62,0,-1.50)],[r*.85,r*.5,.004],m,12); c=torus((0,0,.02),r*1.9,r*.62,m,(pi/2,0,0),seg=36); M_=T_(p,(tilt,0,yaw),s)
    for o in (a,b,c): o.data.transform(M_)
    return a,b,c
def coin(m,p,r=.16,t=.028,rot=(0,0,0)):
    """struck disc with a rim and a hooked mark, thickness along its own Z"""
    o=lathe([(0,-t),(r*.94,-t),(r,-t*.6),(r,t*.6),(r*.94,t),(r*.82,t),(r*.78,t*.45),(r*.3,t*.45),(r*.22,t*.95),(0,t*1.05)],m,32,ang=30); o.data.transform(T_(p,rot)); return o
def anchor(m,s=1.,M_=None):
    """admiralty anchor, ring up, stock across Y"""
    O=[tube([(0,0,1.25),(0,0,.4),(0,0,-.5),(0,0,-1.15)],[.085,.10,.12,.15],m,14),tube([(-1.02,0,-.36),(-.86,0,-.78),(-.46,0,-1.12),(0,0,-1.24),(.46,0,-1.12),(.86,0,-.78),(1.02,0,-.36)],[.05,.11,.14,.16,.14,.11,.05],m,14),torus((0,0,1.46),.22,.05,m,(pi/2,0,.5)),tube([(-.95,0,1.02),(0,0,1.02),(.95,0,1.02)],[.055,.085,.055],m,12),ball((-.97,0,1.02),.10,m),ball((.97,0,1.02),.10,m)]
    for k in (-1,1): O.append(plate([(0,.36),(.24,.05),(.17,-.22),(-.17,-.22),(-.24,.05)],m,.05,.03,p=(k*.90,0,-.56),rot=(0,k*.52,0)))
    for o in O: o.data.transform((M_ or I4)@Matrix.Scale(s,4))
    return O
def block(m,p,size,rot=(0,0,0),seed=0,chip=.05):
    """a quarried block with worn edges"""
    rn=random.Random(seed); V=[(x*size[0]/2*(1+rn.uniform(-.05,.05)),y*size[1]/2*(1+rn.uniform(-.05,.05)),z*size[2]/2*(1+rn.uniform(-.05,.05))) for x in(-1,1) for y in(-1,1) for z in(-1,1)]; o=hull(V,m); k=min(size)
    b=o.modifiers.new('b','BEVEL'); b.width=k*.09; b.segments=3; act(o); bpy.ops.object.modifier_apply(modifier='b'); r=o.modifiers.new('r','REMESH'); r.mode='VOXEL'; r.voxel_size=k*.045; bpy.ops.object.modifier_apply(modifier='r'); rough(o,k*chip,3/k,seed); o.data.transform(T_(p,rot)); return sharp(o,50)
def chest(st,wo,open_=100,w=1.0,d=.66,h=.62):
    """strongbox about 2w wide, front at -Y; the lid stands open behind"""
    for z in (0,): [plate([(-w,0),(w,0),(w,h),(-w,h)],wo,.05,.02,p=(0,y,0)) for y in (-d,d)]; [plate([(-d,0),(d,0),(d,h),(-d,h)],wo,.05,.02,p=(x,0,0),rot=(0,0,pi/2)) for x in (-w,w)]
    plate([(-w,-d),(w,-d),(w,d),(-w,d)],wo,.05,.02,p=(0,0,.03),rot=(-pi/2,0,0))
    for x in (-w*.98,-w*.36,w*.36,w*.98): plate([(-.07,-.03),(.07,-.03),(.07,h+.03),(-.07,h+.03)],st,.03,.02,p=(x,-d-.055,0)); [rivet((x,-d-.10,z),.034,st) for z in (.08,.30,.52)]
    for z in (.05,h-.03): plate([(-w-.05,-.055),(w+.05,-.055),(w+.05,.055),(-w-.05,.055)],st,.035,.02,p=(0,-d-.05,z)); [plate([(-d-.05,-.055),(d+.05,-.055),(d+.05,.055),(-d-.05,.055)],st,.035,.02,p=(x*(w+.05),0,z),rot=(0,0,pi/2)) for x in(-1,1)]
    plate([(-.17,-.20),(.17,-.20),(.20,.12),(0,.20),(-.20,.12)],st,.05,.03,p=(0,-d-.10,h*.55)); ball((0,-d-.155,h*.55),.05,M('kh','#050505',None,0,.8,bump=0),s=(.8,.4,1.4),seg=16)
    with group(T_((0,d,h),(-open_,0,0))@Matrix.Translation(V3((0,d*0,0)))): # hinge along X at the back edge
        n=10; prof=[(-math.cos(pi*i/n)*d+ -d, math.sin(pi*i/n)*.34) for i in range(n+1)]
        V=[(x,y,z) for x in(-w,w) for y,z in prof]; F=[(i,i+1,n+2+i,n+1+i) for i in range(n)]; o=obj(V,F,wo,60); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=.07; act(o); bpy.ops.object.modifier_apply(modifier='s')
        for x in(-w,w): obj([(x,y,z) for y,z in prof]+[(x,-d,0)],[tuple(range(n+1))],wo)
        for x in (-w*.98,-w*.36,w*.36,w*.98): tube([(x,y,z*1.04+.02) for y,z in prof],.05,st,8)
        tube([(-w,0,0),(w,0,0)],.05,st,8); tube([(-w,-2*d,0),(w,-2*d,0)],.05,st,8)
def pool(m,r0=1.6,r1=3.4,at=(0,0)):
    """the ground is only there where the light is: it fades out round a point"""
    N,K,p=m.node_tree.nodes,m.node_tree.links,m.node_tree.nodes['Principled BSDF']; g=N.new('ShaderNodeNewGeometry'); d=N.new('ShaderNodeVectorMath'); d.operation='DISTANCE'; f=N.new('ShaderNodeVectorMath'); f.operation='MULTIPLY'; f.inputs[1].default_value=(1,1,0); K.new(g.outputs['Position'],f.inputs[0]); K.new(f.outputs[0],d.inputs[0]); d.inputs[1].default_value=(*at,0); r=N.new('ShaderNodeMapRange'); r.interpolation_type='SMOOTHERSTEP'; K.new(d.outputs['Value'],r.inputs[0]); r.inputs[1].default_value=r0; r.inputs[2].default_value=r1; r.inputs[3].default_value=1; r.inputs[4].default_value=0; K.new(r.outputs[0],p.inputs['Alpha']); return m
def quay(m,cob=2.6,h=.09,z=0,n=230,w=9,r0=1.5,r1=3.6):
    """wet cobbles"""
    m=pool(wetstone('qy','#3a464a','#10181b',4),r0,r1)
    def f(x,y):
        d,_=noise.voronoi(V3((x*cob,y*cob,0))); e=min(1,(d[1]-d[0])/.35); return z+h*(e**.5-1)+.03*noise.fractal(V3((x*2,y*2,3)),1,2,3)
    return ground(m,f,n,w)
def drops(P,m,r=.04,seed=1,n=1,sp=.0):
    rn=random.Random(seed)
    for p in P:
        for _ in range(n): ball(V3(p)+V3((rn.uniform(-sp,sp),rn.uniform(-sp,sp),rn.uniform(-sp,sp))),r*rn.uniform(.6,1.2),m,s=(1,1,1.5),seg=14)

def foamwater(a='#0f4a58',b='#eef8f6',scale=2.2,lo=.46,hi=.60,crest=None):
    """sea thrown into the air: dark green body with torn white lace on it"""
    m=M('fw',b,a,0,.12,None,0,cav='#03181e',camt=.5,bump=.35,scale=scale,wet=.9); N,K,q=m.node_tree.nodes,m.node_tree.links,m.node_tree.nodes['Principled BSDF']; tc=N.new('ShaderNodeTexCoord'); n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=scale*1.6; n.inputs['Detail'].default_value=9; n.inputs['Roughness'].default_value=.7; n.inputs['Distortion'].default_value=1.2; mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1,1,.35); K.new(tc.outputs['Object'],mp.inputs[0]); K.new(mp.outputs[0],n.inputs['Vector']); r=N.new('ShaderNodeValToRGB'); E=r.color_ramp.elements; E[0].position=lo; E[0].color=rgb(a); E[1].position=hi; E[1].color=rgb(b); src_=n.outputs['Fac']
    if crest: # white gathers towards the lip: crest is (z where it starts, z where it is full, how much)
        g=N.new('ShaderNodeNewGeometry'); se=N.new('ShaderNodeSeparateXYZ'); K.new(g.outputs['Position'],se.inputs[0]); mr=N.new('ShaderNodeMapRange'); K.new(se.outputs[2],mr.inputs[0]); mr.inputs[1].default_value=crest[0]; mr.inputs[2].default_value=crest[1]; mr.inputs[4].default_value=crest[2]; ad=N.new('ShaderNodeMath'); K.new(src_,ad.inputs[0]); K.new(mr.outputs[0],ad.inputs[1]); src_=ad.outputs[0]
    K.new(src_,r.inputs[0]); K.new(r.outputs[0],q.inputs['Base Color']); q.inputs['Emission Strength'].default_value=.10; K.new(r.outputs[0],q.inputs['Emission Color']); return m
def surge(prof,y0,y1,hy,m,ny=90,nt=70,seed=1,lip=.25,th=.07):
    """a wall of water: an XZ profile carried along Y, its height scaled by hy(y), its lip torn"""
    q=spl([V3((x,0,z)) for x,z in prof],12); q=[q[min(len(q)-1,int(i/(nt-1)*(len(q)-1)))] for i in range(nt)]; z0=prof[0][1]; V=[]
    for j in range(ny):
        y=y0+(y1-y0)*j/(ny-1); k=hy(y); tear=1+lip*(noise.noise(V3((y*5,seed,0)))+.6*noise.noise(V3((y*13,seed,4))))
        for i,c in enumerate(q): t=i/(nt-1); f=k*(1+(tear-1)*t**2); n_=.10*noise.fractal(V3((c.x*2,y*2,c.z*2+seed)),1,2,4)*min(1,t*3); V.append((q[0].x+(c.x-q[0].x)*(.55+.45*f)+n_,y+n_*.6,z0+(c.z-z0)*f+n_))
    o=obj(V,[(j*nt+i,j*nt+i+1,(j+1)*nt+i+1,(j+1)*nt+i) for j in range(ny-1) for i in range(nt-1)],m,180); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=th; act(o); bpy.ops.object.modifier_apply(modifier='s'); return sharp(o,180)
