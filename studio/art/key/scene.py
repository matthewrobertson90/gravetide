"""Gravetide key art. usage: scene.py <tag> <percent> <samples> [nocrowd] [nofig]
A real 3D flat: the crowd exists only for glossy rays, so it is in the mirror and nowhere else."""
import sys; sys.path.insert(0,'/home/claude/gravetide/studio')
from kit import *
import kit
tag,pct,spp=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); opt=sys.argv[4:]
W,H,HZ,F,CH=1600,1400,658,1600,.9
sc=reset(); sc.view_settings.view_transform='Standard'; sc.view_settings.look='None'; sc.render.film_transparent=False
sc.cycles.max_bounces=6; sc.cycles.sample_clamp_indirect=6; sc.cycles.adaptive_threshold=.02
w=sc.world; N=w.node_tree.nodes; L=w.node_tree.links; e=N.new('ShaderNodeTexEnvironment'); e.image=bpy.data.images.load('/tmp/key/sky.hdr'); L.new(e.outputs[0],N['Background'].inputs[0]); N['Background'].inputs[1].default_value=1
# Blender equirect centre column looks along +X by default rotation 0 => -Y edge; rotate so centre = +Y
tc=N.new('ShaderNodeTexCoord'); mp=N.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value=(0,0,math.radians(-90)); L.new(tc.outputs['Generated'],mp.inputs[0]); L.new(mp.outputs[0],e.inputs[0])
c=bpy.data.cameras.new('c'); c.sensor_width=36; c.lens=36*F/W; c.shift_y=-(H/2-HZ)/W; c.clip_end=20000; c.clip_start=.05; co=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(co); co.location=(0,0,CH); co.rotation_euler=(math.pi/2,0,0); sc.camera=co
def at(px,d): return (px-W/2)/F*d
class G:  # tiny node helper
    def __init__(s,m): m.use_nodes=True; s.N=m.node_tree.nodes; s.L=m.node_tree.links
    def n(s,t,**k):
        x=s.N.new('ShaderNode'+t)
        for a,v in k.items(): setattr(x,a,v)
        return x
    def v(s,sock,val):
        if hasattr(val,'node'): s.L.new(val,sock)
        else: sock.default_value=val
    def m(s,op,a,b=0,c=None,clamp=False):
        x=s.n('Math',operation=op,use_clamp=clamp); s.v(x.inputs[0],a); s.v(x.inputs[1],b)
        if c is not None: s.v(x.inputs[2],c)
        return x.outputs[0]
    def rng(s,x,a,b,c=0,d=1,smooth=True):
        r=s.n('MapRange',interpolation_type='SMOOTHSTEP' if smooth else 'LINEAR'); s.v(r.inputs[0],x)
        for i,q in enumerate((a,b,c,d)): r.inputs[i+1].default_value=q
        return r.outputs[0]
    def noise(s,vec,scale,detail=5,rough=.55,dist=0):
        x=s.n('TexNoise'); s.v(x.inputs['Vector'],vec); x.inputs['Scale'].default_value=scale; x.inputs['Detail'].default_value=detail; x.inputs['Roughness'].default_value=rough; x.inputs['Distortion'].default_value=dist; return x.outputs[0]
    def map(s,vec,scale,rot=0):
        x=s.n('Mapping'); s.v(x.inputs[0],vec); x.inputs['Scale'].default_value=scale; x.inputs['Rotation'].default_value=(0,0,rot); return x.outputs[0]
# ---------- the flat ----------
def ground():
    bpy.ops.mesh.primitive_plane_add(size=1,location=(0,4990,0)); o=bpy.context.object; o.scale=(16000,10000,1); bpy.ops.object.transform_apply(location=True,scale=True)
    m=bpy.data.materials.new('flat'); g=G(m); p=g.N['Principled BSDF']; P=g.n('NewGeometry').outputs['Position']; D=g.n('CameraData').outputs['View Distance']
    sx=g.n('SeparateXYZ'); g.v(sx.inputs[0],P); X,Y=sx.outputs[0],sx.outputs[1]
    big=g.noise(g.map(P,(.16,.42,1),.12),1,5,.6,.4)
    # calm glass where the dead stand, ribbed sand toward the sides and foreground
    calm=g.m('MULTIPLY',g.rng(g.m('ABSOLUTE',g.m('DIVIDE',X,g.m('MAXIMUM',Y,1))),.10,.42),1); near=g.rng(Y,2,6.5,1,0)
    lift=g.m('ADD',g.m('MULTIPLY',calm,.11),g.m('MULTIPLY',near,.05))
    sand=g.rng(g.m('ADD',big,lift),.60,.70)
    far=g.rng(D,30,140,1,0); sand=g.m('MULTIPLY',sand,g.rng(D,40,300,1,.25))
    wv=g.n('TexWave',wave_type='BANDS',bands_direction='Y'); g.v(wv.inputs['Vector'],g.map(P,(.35,1,1),.10)); wv.inputs['Scale'].default_value=2.6; wv.inputs['Distortion'].default_value=8; wv.inputs['Detail'].default_value=3; wv.inputs['Detail Scale'].default_value=.8
    brk=g.rng(g.noise(g.map(P,(.55,1.5,1),.3),1.3,4,.6),.36,.62)
    rib=g.m('ADD',g.m('MULTIPLY',g.m('MULTIPLY',wv.outputs[1],brk),.55),g.m('MULTIPLY',g.noise(P,7,6,.62),.55))
    swell=g.noise(g.map(P,(.5,1.6,1)),1.1,3,.5)
    bh=g.m('ADD',g.m('MULTIPLY',g.m('MULTIPLY',rib,sand),far),g.m('MULTIPLY',g.m('MULTIPLY',swell,far),.035)); bh=g.m('ADD',bh,g.m('MULTIPLY',sand,.35))
    b=g.n('Bump'); b.inputs['Strength'].default_value=1; b.inputs['Distance'].default_value=.018; g.v(b.inputs['Height'],bh); g.v(p.inputs['Normal'],b.outputs[0])
    mx=g.n('Mix',data_type='RGBA'); g.v(mx.inputs[0],sand); mx.inputs[6].default_value=(.0022,.0050,.0075,1); mx.inputs[7].default_value=(.016,.019,.021,1); g.v(p.inputs['Base Color'],mx.outputs[2])
    g.v(p.inputs['Roughness'],g.m('ADD',g.m('MULTIPLY',sand,.30),.018)); p.inputs['IOR'].default_value=1.45
    o.data.materials.append(m)
if 'figonly' not in opt: ground()
# ---------- unlit haze silhouettes ----------
def hazemat(name,top,bot,z0,z1,a=1.0,noise_=.12):
    m=bpy.data.materials.new(name); g=G(m); g.N.remove(g.N['Principled BSDF']); P=g.n('NewGeometry'); s=g.n('SeparateXYZ'); g.v(s.inputs[0],P.outputs['Position'])
    f=g.rng(s.outputs[2],z0,z1); mx=g.n('Mix',data_type='RGBA'); g.v(mx.inputs[0],f); mx.inputs[6].default_value=rgb(bot); mx.inputs[7].default_value=rgb(top)
    dt=g.n('VectorMath',operation='DOT_PRODUCT'); g.v(dt.inputs[0],P.outputs['Normal']); dt.inputs[1].default_value=(.70,.25,.62); sh=g.m('ADD',.80,g.m('MULTIPLY',dt.outputs['Value'],.75)); sh=g.m('ADD',sh,g.m('MULTIPLY',g.m('SUBTRACT',g.noise(P.outputs['Position'],.5,6),.5),noise_*4))
    em=g.n('Emission'); g.v(em.inputs[0],mx.outputs[2]); g.v(em.inputs[1],sh); tr=g.n('BsdfTransparent'); ms=g.n('MixShader'); g.v(ms.inputs[0],g.rng(s.outputs[2],-.5,min(z1*.3,2.2),a*.72,a)); g.v(ms.inputs[1],tr.outputs[0]); g.v(ms.inputs[2],em.outputs[0]); g.L.new(ms.outputs[0],g.N['Material Output'].inputs[0]); return m
def poly(vs,fs,m):
    me=bpy.data.meshes.new('p'); me.from_pydata(vs,[],fs); me.update(); bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free(); o=bpy.data.objects.new('p',me); bpy.context.collection.objects.link(o); o.data.materials.append(m); return o
def prism(r,z0,z1,n=4,r1=None,rot=math.pi/4,m=None):
    r1=r if r1 is None else r1; v=[(math.cos(rot+i*2*math.pi/n)*r,math.sin(rot+i*2*math.pi/n)*r,z0) for i in range(n)]+[(math.cos(rot+i*2*math.pi/n)*r1,math.sin(rot+i*2*math.pi/n)*r1,z1) for i in range(n)]; return poly(v,[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]+[tuple(range(n,2*n)),tuple(range(n-1,-1,-1))],m)
def box(p,s,m): 
    bpy.ops.mesh.primitive_cube_add(size=1,location=p); o=bpy.context.object; o.scale=s; o.data.materials.append(m); return o
def group(objs,loc,rot):
    e=bpy.data.objects.new('e',None); bpy.context.collection.objects.link(e)
    for o in objs: o.parent=e
    e.location=loc; e.rotation_euler=rot; return e
def village():
    d=300; mt=hazemat('st','#14212a','#52666d',-1,17); mr=hazemat('ro','#1d2d36','#53676d',-1,9); dk=hazemat('dk','#0b151b','#33464c',0,16)
    r2=math.sqrt(2)
    # tower 7.4m square, belfry, parapet, slim spire
    a=[prism(3.7*r2,-6,17.5,m=mt),prism(4.0*r2,17.5,18.2,m=mt),prism(4.05*r2,9.4,9.9,m=mt),prism(3.35*r2*.93,18.2,20,8,3.0,math.pi/8,mt),prism(3.05,20,37,8,.10,math.pi/8,mt)]
    for sx in(-1,1):
        for sy in(-1,1): q=prism(.55,18,20.6,4,.05,m=mt); q.location=(sx*3.5,sy*3.5,0); a.append(q); b=box((sx*3.8,sy*3.8,4),(1.3,1.3,17),mt); a.append(b)
    a+=[tubeo([(0,0,36.8),(0,0,40)],.10,mt),tubeo([(-.9,0,38.7),(.9,0,38.7)],.09,mt)]
    # belfry openings and the one lit window, on the camera face (-Y)
    def arch(x,z,w,h,m,y=-3.78): 
        n=10; v=[(x-w,y,z),(x+w,y,z)]+[(x+w*math.cos(t*math.pi/n),y,z+h+w*1.35*math.sin(t*math.pi/n)) for t in range(n+1)]; return poly(v,[tuple(range(len(v)))],m)
    a+=[arch(-1.45,12.2,.72,2.4,dk),arch(1.45,12.2,.72,2.4,dk)]
    gl=bpy.data.materials.new('win'); g=G(gl); p=g.N['Principled BSDF']; p.inputs['Emission Color'].default_value=rgb('#f5bd68'); p.inputs['Emission Strength'].default_value=2.6; a.append(arch(0,5.3,.62,1.7,gl))
    # nave roof running off to the right, broken-backed
    def roof(x0,x1,y,wd,eave,ridge,m,sag=.6,hip=0):
        n=8; vs=[]; 
        for i in range(n+1): t=i/n; x=x0+(x1-x0)*t; s=-math.sin(t*math.pi)*sag; vs+= [(x,y-wd,eave),(x+hip*(1 if t==0 else -1 if t==1 else 0),y,ridge+s),(x,y+wd,eave),(x,y-wd,-4),(x,y+wd,-4)]
        fs=[]
        for i in range(n): k=i*5; fs+=[(k,k+5,k+6,k+1),(k+1,k+6,k+7,k+2),(k+3,k+8,k+5,k)]
        return poly(vs,fs+[(0,1,2,4,3),(n*5,n*5+1,n*5+2,n*5+4,n*5+3)],m)
    a.append(roof(3,21,1,4.6,4.2,9.6,mt,.35))
    group(a,(at(938,d),d,0),(0,math.radians(-6.5),math.radians(14)))
    R=[]; 
    for px,dd,wd,ea,ri,ti,rz in((872,285,8,.8,5.6,4,-62),(838,310,7,1.2,5.6,-5,58),(1050,272,8,-.2,4.6,-7,66),(1102,325,8,1.0,6.4,3,-56),(1016,262,5,-.8,2.6,6,50),(796,335,8,-.6,3.6,-4,-64),(1160,340,9,-.8,3.4,5,62)):
        o=[roof(-wd/2,wd/2,0,3,ea,ri,mr,.15)]; 
        if ri>3.5: o.append(box((wd*.33,.2,ri+.4),(.9,.9,2.6),mr))
        group(o,(at(px,dd),dd,0),(0,math.radians(ti),math.radians(rz)))
    # a drowned lane of posts walking out from us to the village, and a lone mast far left
    pm=hazemat('po','#1a2a31','#4b5e64',0,3)
    rnd=random.Random(4)
    for i in range(9):
        t=i/8; dd=70*(1-t)+250*t; o=tubeo([(0,0,-1),(rnd.uniform(-.12,.12),0,2.2+rnd.uniform(-.5,.4))],.12,pm); o.location=(at(1085-150*t**.8,dd),dd,0)
    ms=[tubeo([(0,0,-2),(2.4,0,13)],.16,mr),tubeo([(.1,0,8.3),(3.0,0,9.6)],.09,mr)]; group(ms,(at(300,360),360,0),(0,0,0))
def tubeo(p,r,m): return tube(p,r,m,8)
if 'figonly' not in opt: village()
# ---------- the salvor, from behind ----------
def lantern(p,hand):
    iron=mat('iron','#20262a',rough=.4,metal=.8,scale=12); x,y,z=p; o=[]
    def cyl(z0,z1,r0,r1,m,n=20): q=prism(r0,z0,z1,n,r1,0,m); q.location=(x,y,0); return q
    cyl(z-.13,z-.10,.075,.075,iron); cyl(z+.09,z+.12,.08,.07,iron); cyl(z+.12,z+.19,.065,.02,iron)
    for i in range(4): t=i*math.pi/2+.6; tube([(x+.066*math.cos(t),y+.066*math.sin(t),z-.11),(x+.066*math.cos(t),y+.066*math.sin(t),z+.1)],.006,iron,6)
    tube([(x-.07,y,z+.1),(x-.06,y,z+.25),(x,y,z+.30),(x+.06,y,z+.25),(x+.07,y,z+.1)],.007,iron,6)
    gm=bpy.data.materials.new('flame'); g=G(gm); g.N.remove(g.N['Principled BSDF']); em=g.n('Emission'); em.inputs[0].default_value=rgb('#ffbf62'); em.inputs[1].default_value=30; g.L.new(em.outputs[0],g.N['Material Output'].inputs[0])
    f=ball((x,y,z-.02),.040,gm,s=(1,1,1.8),seg=24); f.visible_shadow=False; f.visible_diffuse=False
    l=pt((x,y,z),46,'#ffb45c',.045); l.visible_glossy=False; l.visible_camera=False
def salvor():
    base=len(bpy.data.objects); before=set(bpy.data.objects)
    oil=mat('oil','#3b4140','#1b2225',rough=.38,bump=.22,scale=5,wet=.6); dark=mat('dk2','#1a1f21','#0d1113',rough=.6,scale=8); rope=mat('rope','#8d7c5e','#3f3626',rough=.8,bump=.8,scale=30)
    # stride: right foot planted ahead, left heel lifting behind
    tube([(.12,.10,.75),(.15,.20,.42),(.155,.16,.10)],[.095,.085,.075],dark); ball((.155,.22,.055),.09,dark,s=(.8,1.6,.65))
    tube([(-.10,-.02,.75),(-.13,-.06,.42),(-.14,-.28,.17)],[.095,.085,.075],dark); ball((-.14,-.27,.10),.09,dark,s=(.8,1.45,.65),rot=(-.6,0,0))
    # long coat, hem swung by the walk and the wind
    c=cloth([(1.50,.13),(1.42,.235),(1.25,.255),(1.02,.225),(.92,.232),(.65,.31),(.40,.385),(.27,.42)],oil,folds=8,depth=.045,tatter=.10,seed=5,sx=1,sy=.78,rows=70)
    for v in c.data.vertices:
        k=max(0,(.95-v.co.z)/.68); v.co.x+=.10*k**1.6; v.co.y-=.12*k**1.5; v.co.z+=.05*k*math.sin(v.co.x*5+1)
        if v.co.y<0: # centre vent opens over the back leg
            q=math.exp(-((v.co.x+.03)/.06)**2)*k; v.co.y+=.16*q
    # shoulder cape and hood, one skin
    cp=cloth([(1.60,.10),(1.52,.17),(1.44,.262),(1.30,.315),(1.14,.335)],oil,folds=6,depth=.028,tatter=.06,seed=9,sx=1,sy=.78,rows=40)
    h=fuse([ball((0,.015,1.665),.142,s=(.94,1.08,1.14)),ball((0,-.05,1.60),.13,s=(1.0,.95,1.05)),ball((.0,-.06,1.735),.098,s=(.9,1,1.05)),ball((0,-.02,1.52),.15,s=(1.12,.95,.62))],oil,voxel=.014,smooth=7,disp=.02,dscale=7,seed=2)
    tube([(0,-.17,1.74),(0,-.19,1.62),(0,-.155,1.49)],.007,dark,6)
    # lantern arm
    sl=fuse([tube([(.20,.0,1.42),(.34,.05,1.30),(.40,.10,1.20)],[.095,.088,.078]),tube([(.40,.10,1.20),(.50,.20,1.23),(.60,.28,1.29)],[.08,.07,.062])],oil,voxel=.015,smooth=4,disp=.03,dscale=8,seed=3); hand=(.655,.31,1.315); ball(hand,.045,dark)
    # other arm hanging, holding a short boathook
    fuse([tube([(-.21,.0,1.42),(-.33,-.03,1.18),(-.36,.02,.95),(-.35,.07,.82)],[.095,.085,.072,.062])],oil,voxel=.015,smooth=4,disp=.03,dscale=8,seed=4); ball((-.35,.08,.77),.045,dark)
    # belt, coil of rope across the back, satchel
    tube([(.235*math.cos(t),.19*math.sin(t),.955) for t in [i*math.pi/10 for i in range(21)]],.022,dark,8)
    for k in range(4): r=.17+.012*k; tube([(-.02+r*math.cos(t)*1.02,-.225-.02*math.sin(k*2),1.12+.018*k-.02+r*math.sin(t)*1.05) for t in [i*math.pi/10 for i in range(21)]],.0135,rope,6)
    fuse([ball((-.27,-.10,.80),.11,s=(.7,.85,1.05))],dark,voxel=.015,smooth=2,disp=.02,dscale=9)
    lantern((hand[0],hand[1],hand[2]-.33),hand)
    obs=[o for o in bpy.data.objects if o not in before]; S=1.0; e=group(obs,(at(690,12.7),12.7,0),(math.radians(-3),0,math.radians(-9))); e.scale=(1.03,)*3
    # dawn on wet oilskin: two cold strips ahead of him, unseen by the mirror
    for q in(lamp((-4.6,14.6,2.9),420,'#b9d3dc',1.2,(-.8,12.7,1.2)),lamp((2.6,15.2,2.6),260,'#e6e4d8',1.0,(-.8,12.7,1.2))): q.visible_glossy=False; q.visible_camera=False
    # the line back to the winch
    bpy.context.view_layer.update(); b=e.matrix_world@Vector((.06,-.20,.95)); P=[tuple(b),(b.x+.05,b.y-.35,.62),(b.x+.18,b.y-.95,.20),(b.x+.36,b.y-1.7,.03),(b.x+.72,b.y-2.8,.012),(b.x+.80,b.y-4.0,.012),(b.x+1.22,b.y-5.4,.012),(.42,6.0,.012),(.44,5.0,.012),(.74,4.1,.012),(.80,3.3,.012),(.98,2.6,.012),(1.02,2.0,.012),(1.3,1.2,.012),(1.7,.4,.012)]
    r=tube(P,.0095,rope,10); 
    print('rope verts',len(r.data.vertices))
if 'nofig' not in opt: salvor()
# ---------- the ones in the water ----------
def deadmat(name,base,k):
    m=bpy.data.materials.new(name); g=G(m); g.N.remove(g.N['Principled BSDF']); P=g.n('NewGeometry'); D=g.n('CameraData').outputs['View Distance']
    dt=g.n('VectorMath',operation='DOT_PRODUCT'); g.v(dt.inputs[0],P.outputs['Normal']); dt.inputs[1].default_value=(-.55,-.62,.55); f=g.m('POWER',g.m('MAXIMUM',dt.outputs['Value'],0),1.5); sz=g.n('SeparateXYZ'); g.v(sz.inputs[0],P.outputs['Position']); st=g.m('MULTIPLY',g.m('ADD',.10,f),g.rng(sz.outputs[2],.1,1.45,.10,1))
    em=g.n('Emission'); em.inputs[0].default_value=rgb(base); g.v(em.inputs[1],g.m('MULTIPLY',st,k)); tr=g.n('BsdfTransparent'); ms=g.n('MixShader')
    sep=g.n('SeparateXYZ'); g.v(sep.inputs[0],P.outputs['Position']); dist=g.m('SQRT',g.m('ADD',g.m('POWER',sep.outputs[0],2),g.m('POWER',sep.outputs[1],2)))
    g.v(ms.inputs[0],g.m('MULTIPLY',g.m('ADD',.34,g.m('MULTIPLY',g.m('EXPONENT',g.m('DIVIDE',dist,-90)),.62)),g.rng(sep.outputs[2],.05,1.30,.16,1))); g.v(ms.inputs[1],tr.outputs[0]); g.v(ms.inputs[2],em.outputs[0]); g.L.new(ms.outputs[0],g.N['Material Output'].inputs[0]); return m
def person(i,mc,ms,md):
    r=random.Random(i*13+1); before=set(bpy.data.objects); kind=['coat','skirt','coat','child','skirt','coat','shawl','child','coat','shawl'][i%10]; sh=r.uniform(-.02,.02)
    if kind in('skirt','shawl'): prof=[(1.52,.055),(1.46,.10),(1.39,.18),(1.2,.19),(1.0,.135),(.8,.185),(.4,.225),(.02,.25)]
    else: prof=[(1.53,.055),(1.47,.11),(1.40,.205),(1.2,.205),(.95,.175),(.7,.225),(.48,.24)]
    b=cloth(prof,mc,folds=7,depth=.03,tatter=.08,seed=i,seg=64,sy=.66,rows=26)
    if kind in('coat','child'):
        for s in(-1,1): tube([(s*.09,0,.6),(s*.10,0,.3),(s*.10,0,.03)],[.085,.075,.06],md,8); ball((s*.10,-.06,.04),.07,md,s=(.8,1.6,.6),seg=16)
    for s in(-1,1):
        tube([(s*.17,0,1.38),(s*.275,-.01,1.12),(s*.285,-.05,.9),(s*.265,-.07,.76)],[.07,.06,.05,.04],mc,8); ball((s*.262,-.075,.71),.045,ms,s=(.8,.8,1.3),seg=16)
    tilt=r.uniform(-.03,.03); tube([(0,.01,1.38),(tilt*.5,0,1.52)],.052,ms,8)
    hd=ball((tilt,-.01,1.62),.10,ms,s=(.80,.95,1.18),seg=32); 
    for v in hd.data.vertices:
        x=v.co.x; z=v.co.z
        if v.co.y<0:
            for s in(-1,1): v.co.y+=.030*math.exp(-(((x-s*.034)/.020)**2+((z-.012)/.017)**2))
            v.co.y-=.018*math.exp(-((x/.014)**2+((z+.02)/.03)**2))
    for s in(-1,1): ball((tilt+s*.034,-.088,1.634),.0165,md,s=(1.15,.7,.75),seg=12)
    tube([(tilt-.022,-.098,1.572),(tilt+.022,-.098,1.572)],.0055,md,6)
    if kind=='shawl': fuse([ball((tilt,.035,1.63),.128,s=(.90,.9,1.15),seg=24),ball((0,.02,1.42),.19,s=(1.12,.72,.62),seg=24)],mc,voxel=.02,smooth=3)
    elif i%10 in(0,5): prism(.165,1.70,1.715,20,.165,0,md).location=(tilt,-.01,0); prism(.102,1.71,1.80,20,.088,0,md).location=(tilt,-.01,0)
    elif i%10==2: ball((tilt,-.02,1.715),.112,md,s=(1.0,1.15,.42),seg=24)
    else: ball((tilt,.03,1.655),.108,md,s=(.88,.9,1.1),seg=24)
    obs=[o for o in bpy.data.objects if o not in before]; bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in obs]; bpy.context.view_layer.objects.active=b; bpy.ops.object.convert(target='MESH'); bpy.ops.object.join(); o=bpy.context.object; o.data.transform(o.matrix_world); o.matrix_world.identity(); k=.66 if kind=='child' else 1
    if k!=1:
        for v in o.data.vertices: v.co*=k; 
    me=o.data; bpy.data.objects.remove(o); return me,kind
def crowd():
    mc=deadmat('dcoat','#7a9fa6',.115); ms=deadmat('dskin','#c4dedd',.42); md=deadmat('ddark','#5d8088',.09)
    V=[person(i,mc,ms,md) for i in range(10)]; r=random.Random(21); P=[]
    def ok(x,d):
        sx=800+x/d*F
        if d<40 and 590<sx<800: return False   # keep our own reflection clean
        return all((x-a)**2+((d-b)*.45)**2>(.62)**2 and (abs(x/d-a/b)*F>1500/max(d,b)*.33 or abs(d-b)>max(d,b)*.35) for a,b in P)
    # hand-placed front rank, then a crowd that thickens toward the steeple
    for sx,d in((548,16.4),(880,15.8),(968,17.6),(1066,16.6),(452,18.6),(1180,19.5),(320,20),(838,21.5),(1335,22)): P.append((at(sx,d),d))
    t=0
    while len(P)<120 and t<9000:
        t+=1; d=22*math.exp(r.random()**.85*2.45); cx=780+(938-780)*min(1,(d-20)/160); sp=270-170*min(1,(d-20)/160); sx=r.gauss(cx,sp); x=at(sx,d)
        if ok(x,d): P.append((x,d))
    for j,(x,d) in enumerate(P):
        me,k=V[(j*7+ (j//10))%10] if j>8 else V[[0,4,3,8,6,5,9,1,2][j]]; o=bpy.data.objects.new('dead',me); bpy.context.collection.objects.link(o); o.location=(x,d,0); o.rotation_euler=(0,0,math.atan2(-x,d)*-1*.8+r.uniform(-.12,.12)); q=r.uniform(.94,1.06); o.scale=(q,q,q*r.uniform(.97,1.04))
        o.visible_camera=False; o.visible_diffuse=False; o.visible_shadow=False; o.visible_transmission=False
    print('crowd',len(P))
if 'nocrowd' not in opt and 'figonly' not in opt: crowd()
im=sc.render.image_settings; sc.cycles.samples=spp; sc.render.resolution_x=W; sc.render.resolution_y=H; sc.render.resolution_percentage=pct; sc.render.use_persistent_data=False
im.file_format='HDR'; im.color_mode='RGB'; sc.render.filepath=f'/tmp/key/{tag}.hdr'
if 'figonly' in opt: im.file_format='PNG'; im.color_mode='RGBA'; im.color_depth='8'; sc.render.film_transparent=True; sc.render.filepath=f'/tmp/key/{tag}.png'
for q in opt:
    if q.startswith('crop='):
        x0,y0,x1,y1=map(float,q[5:].split(',')); sc.render.use_border=sc.render.use_crop_to_border=True; sc.render.border_min_x=x0/W; sc.render.border_max_x=x1/W; sc.render.border_min_y=1-y1/H; sc.render.border_max_y=1-y0/H
with open('/tmp/render.lock','w') as l: fcntl.flock(l,fcntl.LOCK_EX); bpy.ops.render.render(write_still=True)
