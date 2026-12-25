"""Letter illustrations: small lit sets, rendered linear with a depth pass, then painted over in numpy."""
import os; os.environ['OPENCV_IO_ENABLE_OPENEXR']='1'
from base import *; from base import _add,_mk
import cv2
sys.path.insert(3,'/home/claude/studio/cards')
W_,H_=528,396
RAW='/home/claude/studio/letters/raw/'; os.makedirs(RAW,exist_ok=True)
def sky(hor,top,k=1.,sun=None):
    """vertical gradient world, optional soft sun (dir,col,size,k)"""
    w=bpy.context.scene.world; N=w.node_tree.nodes; L=w.node_tree.links; N.clear(); o=N.new('ShaderNodeOutputWorld'); b=N.new('ShaderNodeBackground'); g=N.new('ShaderNodeTexCoord'); s=N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Generated'],s.inputs[0]); r=N.new('ShaderNodeValToRGB'); r.color_ramp.interpolation='EASE'; r.color_ramp.elements[0].color=rgb(hor); r.color_ramp.elements[1].color=rgb(top); r.color_ramp.elements[1].position=.55; L.new(s.outputs[2],r.inputs[0]); L.new(r.outputs[0],b.inputs[0]); b.inputs[1].default_value=k; L.new(b.outputs[0],o.inputs[0])
    if sun:
        d,c,sz,q=sun; e=N.new('ShaderNodeBackground'); e.inputs[0].default_value=rgb(c); dt=N.new('ShaderNodeVectorMath'); dt.operation='DOT_PRODUCT'; L.new(g.outputs['Generated'],dt.inputs[0]); dt.inputs[1].default_value=Vector(d).normalized(); m=N.new('ShaderNodeMapRange'); m.interpolation_type='SMOOTHERSTEP'; L.new(dt.outputs['Value'],m.inputs[0]); m.inputs[1].default_value=math.cos(sz); m.inputs[2].default_value=1; m.inputs[4].default_value=q; L.new(m.outputs[0],e.inputs[1]); a=N.new('ShaderNodeAddShader'); L.new(b.outputs[0],a.inputs[0]); L.new(e.outputs[0],a.inputs[1]); L.new(a.outputs[0],o.inputs[0])
def begin(hor='#12343a',top='#07181e',k=.6,sun=None):
    L=start(); sky(hor,top,k,sun); L['tin']=M('tin','#97a4a2','#56625f',1,.42,'#e6eeec',1,grime='#8a4a26',gamt=.6,bump=.3,scale=4); L['silver']=M('silver','#e6eef4','#8fa2b0',1,.22,'#ffffff',1,cav='#14222c',grime='#33505e',gamt=.2,bump=.08,scale=4); L['cork']=M('cork','#c79a62','#8a6038',0,.8,'#e6c694',.6,cav='#2a1808',bump=.8,scale=13); L['paper']=M('paper','#e8dab4','#b89c68',0,.8,'#fff6de',.5,cav='#4a3216',bump=.15,scale=3); L['wax']=M('wax','#d8402e','#7a1a14',0,.25,'#ffb09a',.6,bump=.2,scale=5,wet=1); L['red']=M('red','#c8322a','#6a1216',0,.8,'#ff8a78',.5,kind='cloth',bump=.6,scale=8); L['porc']=M('porc','#e6ebe4','#b8c4be',0,.2,None,0,camt=.5,bump=.05,scale=4,wet=.6); L['ink']=M('ink','#16252a','#0a1216',0,.8,bump=.1); L['wetst']=M('wetst','#4e6466','#1c2c30',0,.4,'#8aa4a4',.7,cav='#060e10',bump=.8,scale=4,wet=.6); L['tar']=M('tar','#33281f','#0e0b0a',0,.4,'#7a604a',.7,cav='#050404',kind='wood',bump=.8,scale=4,wet=.4); L['sand']=M('sand','#a89878','#5c5444',0,.7,None,0,cav='#1c1c1a',bump=.5,scale=9,wet=.2)
    return L
def view(p,at,lens=50,roll=0):
    c=bpy.data.cameras.new('c'); c.lens=lens; c.clip_end=500; o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); bpy.context.scene.camera=o; o.location=p; o.rotation_euler=((Vector(at)-Vector(p)).to_track_quat('-Z','Y').to_matrix()@Matrix.Rotation(math.radians(roll),3,'Z')).to_euler(); return o
def area(p,at,e,col,size=1.5): return lamp(p,e,col,size,at)
def water(z=0,size=60,deep='#0a2c30',clear=0.,amp=.25,sc=1.2,rough=.05,c=(0,0),sx=1,sy=1,ring=None,flat=False):
    """sea surface: dark body with fresnel reflections; clear lets the bottom show through. ring=(x,y,freq,k) adds circular ripples"""
    m=bpy.data.materials.new('water'); m.use_nodes=True; N=m.node_tree.nodes; K=m.node_tree.links; N.clear(); o=N.new('ShaderNodeOutputMaterial'); tc=N.new('ShaderNodeTexCoord'); mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(sc*.6,sc*1.5,1); K.new(tc.outputs['Object'],mp.inputs[0]); n=N.new('ShaderNodeTexNoise'); n.inputs['Detail'].default_value=5; n.inputs['Scale'].default_value=1; n.inputs['Distortion'].default_value=.6; K.new(mp.outputs[0],n.inputs['Vector']); h=n.outputs['Fac']
    if ring:
        vd=N.new('ShaderNodeVectorMath'); vd.operation='DISTANCE'; K.new(tc.outputs['Object'],vd.inputs[0]); vd.inputs[1].default_value=(ring[0],ring[1],0); s=N.new('ShaderNodeMath'); s.operation='MULTIPLY'; K.new(vd.outputs['Value'],s.inputs[0]); s.inputs[1].default_value=ring[2]; sn=N.new('ShaderNodeMath'); sn.operation='SINE'; K.new(s.outputs[0],sn.inputs[0]); f=N.new('ShaderNodeMapRange'); K.new(vd.outputs['Value'],f.inputs[0]); f.inputs[1].default_value=0; f.inputs[2].default_value=ring[4] if len(ring)>4 else 6; f.inputs[3].default_value=ring[3]; f.inputs[4].default_value=0; mm=N.new('ShaderNodeMath'); mm.operation='MULTIPLY_ADD'; K.new(sn.outputs[0],mm.inputs[0]); K.new(f.outputs[0],mm.inputs[1]); a2=N.new('ShaderNodeMath'); a2.operation='MULTIPLY'; a2.inputs[1].default_value=amp; K.new(h,a2.inputs[0]); K.new(a2.outputs[0],mm.inputs[2]); h=mm.outputs[0]
    bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=1; bp.inputs['Distance'].default_value=amp if not ring else 1; K.new(h,bp.inputs['Height'])
    g=N.new('ShaderNodeBsdfGlossy'); g.inputs['Roughness'].default_value=rough; g.inputs[0].default_value=(.9,1,1,1); K.new(bp.outputs[0],g.inputs['Normal']); d=N.new('ShaderNodeBsdfDiffuse'); d.inputs[0].default_value=rgb(deep); K.new(bp.outputs[0],d.inputs['Normal']); body=d
    if clear: t=N.new('ShaderNodeBsdfTransparent'); c0=rgb(deep); t.inputs[0].default_value=tuple(min(1,.55+x*2.2) for x in c0[:3])+(1,); x=N.new('ShaderNodeMixShader'); x.inputs[0].default_value=clear; K.new(d.outputs[0],x.inputs[1]); K.new(t.outputs[0],x.inputs[2]); body=x
    fr=N.new('ShaderNodeFresnel'); fr.inputs[0].default_value=1.36; K.new(bp.outputs[0],fr.inputs['Normal']); x=N.new('ShaderNodeMixShader'); K.new(fr.outputs[0],x.inputs[0]); K.new(body.outputs[0],x.inputs[1]); K.new(g.outputs[0],x.inputs[2]); K.new(x.outputs[0],o.inputs[0])
    s=size/2; return obj([(c[0]-s*sx,c[1]-s*sy,z),(c[0]+s*sx,c[1]-s*sy,z),(c[0]+s*sx,c[1]+s*sy,z),(c[0]-s*sx,c[1]+s*sy,z)],[(0,1,2,3)],m)
def sheet(f,nx,ny,x0,x1,y0,y1,m,ang=80):
    """height field z=f(x,y)"""
    V=[]; 
    for j in range(ny+1):
        for i in range(nx+1): x=x0+(x1-x0)*i/nx; y=y0+(y1-y0)*j/ny; r=f(x,y); V.append(r if isinstance(r,tuple) else (x,y,r))
    n=nx+1; return obj(V,[(j*n+i,j*n+i+1,(j+1)*n+i+1,(j+1)*n+i) for j in range(ny) for i in range(nx)],m,ang)
def nz(x,y,z=0,o=5): return noise.fractal(Vector((x,y,z)),1,2,o)
def boxes(B,m,bev=.02,seg=2,seed=0,jit=0.):
    """many boxes in one mesh: (centre,size[,rotz])"""
    V=[];F=[]; rn=random.Random(seed)
    for b in B:
        c,s=b[0],b[1]; q=b[2] if len(b)>2 else 0; k=len(V); cs,sn=math.cos(q),math.sin(q)
        for i in(-.5,.5):
            for j in(-.5,.5):
                for l in(-.5,.5): x,y,z=i*s[0]+rn.uniform(-jit,jit),j*s[1]+rn.uniform(-jit,jit),l*s[2]+rn.uniform(-jit,jit); V.append((c[0]+x*cs-y*sn,c[1]+x*sn+y*cs,c[2]+z))
        F+=[tuple(k+a for a in f) for f in((0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3))]
    o=obj(V,F,m)
    if bev: q=o.modifiers.new('b','BEVEL'); q.width=bev; q.segments=seg; act(o); bpy.ops.object.modifier_apply(modifier='b'); sharp(o,40)
    return o
def planks(x0,x1,y0,y1,z,m,w=.5,t=.12,along='y',gap=.02,seed=0,jz=.015):
    rn=random.Random(seed); B=[]; a0,a1,b0,b1=(x0,x1,y0,y1) if along=='y' else (y0,y1,x0,x1); p=a0
    while p<a1-1e-3:
        k=min(w*rn.uniform(.85,1.15),a1-p); c,l=p+k/2,b1-b0; q=(c,(b0+b1)/2+rn.uniform(-.03,.03),z-t/2+rn.uniform(-jz,jz)); s=(k-gap,l,t); 
        if along!='y': q=(q[1],q[0],q[2]); s=(s[1],s[0],s[2])
        B.append((q,s)); p+=k
    return boxes(B,m,.018,2,seed,.004)
def wallp(x0,x1,z0,z1,y,m,w=.5,seed=0,along='z'):
    """plank wall facing the camera"""
    rn=random.Random(seed); B=[]; a0,a1=(x0,x1) if along=='z' else (z0,z1); p=a0
    while p<a1-1e-3:
        k=min(w*rn.uniform(.8,1.2),a1-p); 
        B.append(((p+k/2,y+rn.uniform(-.02,.02),(z0+z1)/2),(k-.02,.12,z1-z0)) if along=='z' else (((x0+x1)/2,y+rn.uniform(-.02,.02),p+k/2),(x1-x0,.12,k-.02))); p+=k
    return boxes(B,m,.018,2,seed,.005)
def bricks(x0,x1,z0,z1,y,m,w=.7,h=.3,seed=0,d=.3,hole=None,bev=.035,jy=.04):
    rn=random.Random(seed); B=[]; z=z0; r=0
    while z<z1:
        hh=h*rn.uniform(.9,1.1); x=x0-(r%2)*w/2
        while x<x1:
            ww=w*rn.uniform(.75,1.25); c=(x+ww/2,z+hh/2)
            if not(hole and hole(*c)): B.append(((c[0],y+rn.uniform(-jy,jy),c[1]),(ww-.03,d,hh-.03)))
            x+=ww
        z+=hh; r+=1
    return boxes(B,m,bev,2,seed,.014)
def flags(x0,x1,y0,y1,z,m,w=.9,seed=0,t=.2,jz=.02): 
    """stone floor"""
    rn=random.Random(seed); B=[]; y=y0; r=0
    while y<y1:
        h=w*rn.uniform(.7,1.0); x=x0-(r%2)*w/2
        while x<x1: ww=w*rn.uniform(.8,1.3); B.append(((x+ww/2,y+h/2,z-t/2+rn.uniform(-jz,jz)),(ww-.03,h-.03,t))); x+=ww
        y+=h; r+=1
    return boxes(B,m,.04,2,seed,.012)
def coin(p,r=.12,m=None,rot=(0,0,0)): o=lathe([(0,.0),(r*.8,.0),(r*.84,r*.05),(r,r*.05),(r,-r*.08),(0,-r*.08)],m,32,ang=30); h=ball((0,0,r*.01),r*.4,m,s=(.8,1,.16),seg=16); return xf([o,h],p,rot)
def penny(L): return M('pen','#b8743e','#5a3018',1,.36,'#ffc890',1,grime='#3da893',gamt=.4,bump=.2,scale=12)
def fingers(spread=1.,curl=(.35,.5,.45),splay=.2,jit=0,seed=0,L=1.,each=None):
    rn=random.Random(seed); out=[]
    for i,(x,z,l) in enumerate(((-.27,.42,.95),(-.09,.5,1.08),(.1,.47,1.),(.27,.37,.8))):
        a=0; p=Vector((x,0,z)); q=[p.copy()]; sp=x*splay*2.6*spread; cu=each[i] if each else curl
        for k,sg in enumerate((.34,.24,.19)): a+=cu[k]*(1+rn.uniform(-jit,jit)); d=Vector((math.sin(sp),-math.sin(a)*math.cos(sp),math.cos(a)*math.cos(sp))); p=p+d*sg*l*L; q.append(p.copy())
        out.append(q)
    return out
def hand(m,curl=(.35,.5,.45),thumb=((-.75,-.35,.5),(-.5,-.45,.72),(-.2,-.5,.8)),splay=.2,seed=0,fat=1.,cuff=None,wrist=1.,voxel=.02,disp=.012,mitten=False,each=None,jit=.12,ds=6):
    """a hand or glove: palm in XZ facing -Y, fingers up +Z, wrist down"""
    B=[ball((0,0,.22),.34,s=(1.1,.42,1)),ball((0,.0,-.1),.27,s=(1.05,.5,1)),ball((-.2,-.05,.05),.17,s=(1,.8,1.2)),tube([(0,0,-.15),(0,.0,-.5),(0,0,-.5-.5*wrist)],[.25*fat,.21*fat,.22*fat])]
    F=fingers(1,curl,splay,jit,seed,1.,each)
    if mitten:
        for q in F: B.append(tube([tuple(p) for p in q],[.15,.16,.15,.12])); B.append(ball(tuple(q[-1]),.12))
        B+=[ball((0,-.05,.55),.36,s=(1.05,.5,1.1)),ball((0,-.13,.95),.33,s=(1.05,.48,1.25)),ball((0,-.10,.75),.36,s=(1.05,.48,1.1))]
    else:
        for i,q in enumerate(F): r=(.098,.102,.1,.086)[i]*fat; B+=[tube([tuple(p) for p in q],[r*1.05,r,r*.92,r*.78]),ball(tuple(q[-1]),r*.8,seg=16),ball(tuple(q[1]),r*1.06,seg=16)]
    p=Vector((-.27,-.04,-.02)); q=[p.copy()]
    for d,sg in zip(thumb,(.26,.24,.18)): p=p+Vector(d).normalized()*sg; q.append(p.copy())
    r=.115*fat*(1.2 if mitten else 1); B+=[tube([tuple(x) for x in q],[r*1.15,r*1.05,r,r*.8]),ball(tuple(q[-1]),r*.82,seg=16)]
    o=skin(B,m,voxel,5,disp,ds,seed); return o
def text(s,size,m,p=(0,0,0),rot=(pi/2,0,0),ex=.004,font=None,align='CENTER'):
    c=bpy.data.curves.new('t','FONT'); c.body=s; c.size=size; c.extrude=ex; c.align_x=align; c.align_y='CENTER'; 
    if font: c.font=bpy.data.fonts.load(font)
    o=bpy.data.objects.new('t',c); bpy.context.collection.objects.link(o); act(o); bpy.ops.object.convert(target='MESH'); o=bpy.context.object; o.data.materials.append(m); o.location=p; o.rotation_euler=rot; return o
def snap(name,px=(W_,H_),samples=20):
    """beauty and depth to raw/<name>.npz; the caller holds the lock"""
    for m in bpy.data.materials:
        if m.node_tree:
            for n in m.node_tree.nodes:
                if n.type in("BEVEL","AMBIENT_OCCLUSION"): n.samples=1
    import aaa; aaa._mats(2.6); sc=bpy.context.scene; r=sc.render; r.resolution_x,r.resolution_y=px; r.resolution_percentage=100; r.film_transparent=False; i=r.image_settings; i.file_format='OPEN_EXR'; i.color_mode='RGB'; i.color_depth='16'; sc.cycles.samples=samples; sc.cycles.max_bounces=4; sc.cycles.transparent_max_bounces=12; sc.cycles.adaptive_threshold=.05; vl=bpy.context.view_layer
    r.filepath=f'/tmp/{name}_c.exr'; d=bpy.data.materials.new('depth'); d.use_nodes=True; N=d.node_tree.nodes; N.clear(); o=N.new('ShaderNodeOutputMaterial'); e=N.new('ShaderNodeEmission'); c=N.new('ShaderNodeCameraData'); d.node_tree.links.new(c.outputs['View Distance'],e.inputs[0]); d.node_tree.links.new(e.outputs[0],o.inputs[0]); bpy.ops.render.render(write_still=True); vl.material_override=d; w=sc.world.node_tree.nodes
    for n in [n for n in w if n.type=='BACKGROUND']:
        for k in list(n.inputs[0].links)+list(n.inputs[1].links): sc.world.node_tree.links.remove(k)
        n.inputs[0].default_value=(500,500,500,1); n.inputs[1].default_value=1
    sc.cycles.use_denoising=False; sc.cycles.samples=2; sc.cycles.max_bounces=0; sc.cycles.transparent_max_bounces=0; r.image_settings.color_depth='32'; r.filepath=f'/tmp/{name}_d.exr'; bpy.ops.render.render(write_still=True)
def rd(f):
    i=bpy.data.images.load(f,check_existing=False); w,h=i.size; a=np.empty(w*h*4,np.float32); i.pixels.foreach_get(a); bpy.data.images.remove(i); os.remove(f); return a.reshape(h,w,4)[::-1]
def load(name):
    a=rd(f'/tmp/{name}_c.exr')[...,:3]; z=rd(f'/tmp/{name}_d.exr')[...,0]; np.savez(RAW+name+'.npz',c=np.minimum(a,6e4).astype(np.float16),d=np.minimum(z,500).astype(np.float16))
