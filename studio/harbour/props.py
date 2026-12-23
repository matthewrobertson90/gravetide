import sys; sys.path.insert(0,'/home/claude/studio')
from kit import *
import kit
R=random.Random(4)
WHAT=sys.argv[1]; PX=int(sys.argv[2]) if len(sys.argv)>2 else 400; SM=int(sys.argv[3]) if len(sys.argv)>3 else 14
def wood(name,c='#6b4a30',c2='#23160f',ax=0,sc=1.6,wet=.5,rough=.55):
    m=bpy.data.materials.new(name); m.use_nodes=True; N=m.node_tree.nodes; L=m.node_tree.links; p=N.get('Principled BSDF'); tc=N.new('ShaderNodeTexCoord'); mp=N.new('ShaderNodeMapping')
    s=[14*sc,14*sc,14*sc]; s[ax]=.9*sc; mp.inputs['Scale'].default_value=s; oi=N.new('ShaderNodeObjectInfo'); mul=N.new('ShaderNodeVectorMath'); mul.operation='ADD'; cb=N.new('ShaderNodeCombineXYZ'); ml=N.new('ShaderNodeMath'); ml.operation='MULTIPLY'; ml.inputs[1].default_value=37; L.new(oi.outputs['Random'],ml.inputs[0]); [L.new(ml.outputs[0],cb.inputs[i]) for i in range(3)]; L.new(tc.outputs['Object'],mul.inputs[0]); L.new(cb.outputs[0],mul.inputs[1]); L.new(mul.outputs[0],mp.inputs[0])
    n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=1; n.inputs['Detail'].default_value=9; n.inputs['Roughness'].default_value=.68; n.inputs['Distortion'].default_value=.7; L.new(mp.outputs[0],n.inputs['Vector'])
    r=N.new('ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].position=.3; e[0].color=rgb(c2); e[1].position=.72; e[1].color=rgb(c); L.new(n.outputs['Fac'],r.inputs[0])
    b=N.new('ShaderNodeTexNoise'); b.inputs['Scale'].default_value=1.7; b.inputs['Detail'].default_value=5; L.new(tc.outputs['Object'],b.inputs['Vector']); r2=N.new('ShaderNodeValToRGB'); e=r2.color_ramp.elements; e[0].position=.38; e[0].color=(.35,.42,.42,1); e[1].position=.66; e[1].color=(1.15,1.1,1,1); L.new(b.outputs['Fac'],r2.inputs[0])
    g=N.new('ShaderNodeNewGeometry'); cr=N.new('ShaderNodeValToRGB'); e=cr.color_ramp.elements; e[0].position=.44; e[0].color=(.12,.12,.12,1); e[1].position=.5; e[1].color=(1,1,1,1); q=e.new(.58); q.color=(1.7,1.55,1.3,1); L.new(g.outputs['Pointiness'],cr.inputs[0])
    def mx(a,bb,f): x=N.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type='MULTIPLY'; x.inputs[0].default_value=f; L.new(a,x.inputs[6]); L.new(bb,x.inputs[7]); return x.outputs[2]
    L.new(mx(mx(r.outputs[0],r2.outputs[0],.85),cr.outputs[0],.8),p.inputs['Base Color']); p.inputs['Roughness'].default_value=rough; p.inputs['Coat Weight'].default_value=wet; p.inputs['Coat Roughness'].default_value=.22
    bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.75; bp.inputs['Distance'].default_value=.02; L.new(n.outputs['Fac'],bp.inputs['Height']); L.new(bp.outputs[0],p.inputs['Normal']); return m
def box(x,y,z,w,h,t,m,rot=0,bev=.03,amt=.02,seed=None,cut=14):
    """beam or plate with worn corners; w along x, h along y, t thick, z is its centre"""
    bpy.ops.mesh.primitive_cube_add(size=1,location=(0,0,0)); o=bpy.context.object; o.scale=(w,h,t); bpy.ops.object.transform_apply(scale=True); b=o.modifiers.new('b','BEVEL'); b.width=min(bev,t*.45,w*.45,h*.45); b.segments=3; bpy.ops.object.modifier_apply(modifier='b')
    if amt:
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.subdivide(number_cuts=cut); bpy.ops.object.mode_set(mode='OBJECT'); sd=R.random()*99 if seed is None else seed; long=0 if w>h else 1
        for v in o.data.vertices:
            c=v.co; q=Vector((c.x*(.9 if long==0 else 5)+sd,c.y*(.9 if long else 5),c.z*5)); f=noise.fractal(q,1,2,4); k=amt*f; v.co+=Vector((k*.4 if long else k*.2,k*.4,k))
    o.location=(x,y,z); o.rotation_euler=(0,0,rot); return _s(o,m)
def _s(o,m):
    o.data.materials.clear(); o.data.materials.append(m)
    for f in o.data.polygons: f.use_smooth=True
    return o
def bolt(x,y,z,r,m): return ball((x,y,z),r,m,(1,1,.62),seg=20)
def ropeline(pts,r,m,tw=9):
    """three-strand rope through pts"""
    P=[Vector(p) for p in pts]; L=[0]
    for a,b in zip(P,P[1:]): L.append(L[-1]+(b-a).length)
    n=max(24,int(L[-1]/r*2.2)); C=[]
    for i in range(n+1):
        d=L[-1]*i/n; k=max(j for j in range(len(L)) if L[j]<=d+1e-9); k=min(k,len(P)-2); f=(d-L[k])/max(1e-6,L[k+1]-L[k]); a=P[max(0,k-1)];b=P[k];c=P[k+1];e=P[min(len(P)-1,k+2)]
        C.append(.5*((2*b)+(-a+c)*f+(2*a-5*b+4*c-e)*f*f+(-a+3*b-3*c+e)*f**3))
    for s in range(3):
        Q=[]
        for i,c in enumerate(C):
            t=(C[min(i+1,n)]-C[max(i-1,0)]).normalized(); u=t.cross(Vector((0,0,1))); u=u.normalized() if u.length>1e-3 else Vector((1,0,0)); v=u.cross(t); th=s*2.094+L[-1]*i/n/r/tw*6.283; Q.append(tuple(c+(u*math.cos(th)+v*math.sin(th))*r*.55))
        cu=bpy.data.curves.new('r','CURVE'); cu.dimensions='3D'; cu.bevel_depth=r*.62; cu.bevel_resolution=3; sp=cu.splines.new('POLY'); sp.points.add(len(Q)-1)
        for i,q in enumerate(Q): sp.points[i].co=(*q,1)
        o=bpy.data.objects.new('r',cu); bpy.context.collection.objects.link(o); cu.materials.append(m)
def torus(x,y,z,R1,r,m,rot=(0,0,0),s=(1,1,1)): bpy.ops.mesh.primitive_torus_add(location=(x,y,z),major_radius=R1,minor_radius=r,major_segments=64,minor_segments=18,rotation=rot); o=bpy.context.object; o.scale=s; return _s(o,m)
def lathe(prof,m,seg=96,loc=(0,0,0),amt=0,seed=0):
    bm=bmesh.new(); G=[[bm.verts.new((math.cos(j/seg*6.28318)*r,math.sin(j/seg*6.28318)*r,z)) for j in range(seg)] for r,z in prof]
    for a,b in zip(G,G[1:]):
        for j in range(seg): bm.faces.new((a[j],a[(j+1)%seg],b[(j+1)%seg],b[j]))
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces); me=bpy.data.meshes.new('l'); bm.to_mesh(me); o=bpy.data.objects.new('l',me); bpy.context.collection.objects.link(o); o.location=loc
    if amt: kit.rough(o,amt,3,seed)
    return _s(o,m)
def smoothprof(P,n=8):
    out=[]
    for i in range(len(P)-1):
        a=P[max(0,i-1)];b=P[i];c=P[i+1];d=P[min(len(P)-1,i+2)]
        for k in range(n):
            f=k/n; out.append(tuple(.5*((2*b[j])+(-a[j]+c[j])*f+(2*a[j]-5*b[j]+4*c[j]-d[j])*f*f+(-a[j]+3*b[j]-3*c[j]+d[j])*f**3) for j in (0,1)))
    return out+[P[-1]]
def barn(pts,m,r=.05):
    for p in pts:
        q=r*(.6+R.random()*.8); o=lathe([(q,0),(q*.82,q*.5),(q*.5,q*.85),(q*.36,q*.8),(q*.2,q*.35)],m,14,p,q*.1,R.random()*9)
def topcam(w,asp):
    c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=w if asp<=1 else w; o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); o.location=(0,0,12); bpy.context.scene.camera=o
def toprig(k=1):
    lamp((-5,5,4.2),1500*k,'#ffdcae',1.3,(0,0,0)); lamp((6,-4,3.2),420*k,'#58d6e6',2.5,(0,0,0)); lamp((0,0,9),130*k,'#bfe8e6',6,(0,0,0)); lamp((-1,-6,2),120*k,'#ff7a55',1.5,(0,0,0))
def out(name,w,h,transparent=True):
    f=render('hb_'+name,w,h,SM,transparent); import shutil; shutil.move(f,f'/home/claude/studio/harbour/raw/{name}.png'); print('OK',name)
reset(); Wd=wood('w'); Wy=wood('wy',ax=1); Wg=wood('wg','#7d6a50','#2a211a'); Dk=wood('dk','#3d2a1e','#120b08'); iron=mat('i','#59646a','#1f1612',rough=.5,metal=.85,bump=.5,scale=5,wet=.35); rust=mat('ru','#8a4a2a','#2a1a14',rough=.75,metal=.4,bump=.6,scale=7); brass=mat('b','#d6a24a','#3d5a4a',rough=.32,metal=.95,bump=.25,scale=4,wet=.3); hemp=mat('h','#c5a878','#5d4527',rough=.9,bump=.5,scale=20); shell=mat('s','#c9c3ad','#6c7a72',rough=.8,bump=.5,scale=14); oil=mat('o','#17383c','#0a1d21',rough=.42,bump=.3,scale=8,wet=.6)
if WHAT=='cradle': # 4 x 2.36: the launch bed, chart lies in the middle on oilcloth
    for i in range(5): box(-1.6+i*.8,0,-.32,.5,2.1,.16,Wy,amt=.02)
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=160,y_subdivisions=90,size=1,location=(0,0,-.14)); o=bpy.context.object; o.scale=(3.5,1.86,1); bpy.ops.object.transform_apply(scale=True)
    for v in o.data.vertices: q=v.co; v.co.z+=noise.fractal(Vector((q.x*1.3+q.y*.8,q.y*2.1,3)),1,2,4)*.05-.05*max(0,1-abs(q.x*.7+q.y-.4)*9)
    _s(o,oil)
    box(0,1.02,.02,3.92,.27,.34,Wd,amt=.05); box(0,-1.02,.02,3.92,.27,.34,Wd,amt=.05); box(-1.8,0,.0,.26,1.95,.26,Wy,amt=.04); box(1.8,0,.0,.26,1.95,.26,Wy,amt=.04)
    for sx in (-1,1):
        for sy in (-1,1):
            box(sx*1.8,sy*1.02,.205,.34,.31,.045,iron,amt=.012,bev=.02); box(sx*1.45,sy*1.02,.2,.09,.31,.04,rust,amt=.01,bev=.015)
            for a,b in ((-.11,.09),(.11,.09),(-.11,-.09),(.11,-.09)): bolt(sx*1.8+a,sy*1.02+b,.24,.032,brass)
    for sx in (-1,1):
        for k in range(4): ropeline([(sx*(.98+k*.07),1.17,-.05),(sx*(.98+k*.07),1.13,.17),(sx*(.98+k*.07)+.02,1.02,.23),(sx*(.98+k*.07)+.03,.91,.17),(sx*(.98+k*.07)+.03,.87,-.05)],.035,hemp)
    ropeline([(-1.2,.93,.2),(-1.35,.8,.08),(-1.62,.55,.16),(-1.8,.35,.19),(-1.93,.1,.12)],.035,hemp); ropeline([(1.2,-1.1,.2),(1.4,-1.0,.24),(1.62,-.84,.2),(1.8,-.55,.18),(1.9,-.3,.16)],.035,hemp)
    barn([(-1.95+R.random()*.3,-1.0+R.random()*.6,.13) for _ in range(9)]+[(-.6+R.random()*.5,-1.1+R.random()*.1,.18) for _ in range(6)]+[(1.72+R.random()*.18,.3+R.random()*.4,.12) for _ in range(6)],shell,.042)
    toprig(1.35); topcam(4.02,1.7); out('cradle',PX,round(PX*.58))
if WHAT=='cup': # a lure well: brass lip, dark felt, iron hook above
    lathe(smoothprof([(.98,-.2),(1.0,0),(.95,.12),(.86,.13),(.79,.02),(.76,-.18),(.6,-.3),(.3,-.34),(.02,-.35)]),brass,120,amt=.015); 
    lathe([(.8,-.12),(.74,-.22),(.5,-.29),(.02,-.31)],mat('f','#1b4247','#0c2226',rough=.95,bump=.6,scale=20),90)
    for i in range(12): a=i/12*6.283; bolt(math.cos(a)*.905,math.sin(a)*.905,.13,.035,iron if i%3 else shell)
    barn([(math.cos(a)*.92,math.sin(a)*.92,.12) for a in (3.6,3.8,3.95,4.1,.4)],shell,.07); toprig(.6); topcam(2.06,1); out('cup',PX,PX)
if WHAT=='track': # the hauling rail: iron channel with a rope along it. 6 x 1
    box(0,0,-.1,5.9,.9,.2,Dk,amt=.03,bev=.1); 
    for y in (-.36,.36): box(0,y,.04,5.8,.12,.16,iron,amt=.015,bev=.04)
    for x in (-2.8,2.8): box(x,0,.06,.24,.94,.18,brass,amt=.012,bev=.05); [bolt(x,y,.17,.045,iron) for y in (-.32,0,.32)]
    ropeline([(-2.75,0,.03),(-1,.012,.03),(1,-.012,.03),(2.75,0,.03)],.075,hemp,8)
    toprig(.9); topcam(6,6); out('track',PX,round(PX/5.9))
if WHAT=='handle': # the grab: a coral painted capstan knob with four spokes of brass
    red=mat('red','#e2503a','#6a160f',rough=.3,bump=.35,scale=5,wet=.8)
    lathe(smoothprof([(.96,-.1),(.99,.05),(.9,.16),(.78,.16),(.72,.08)]),brass,110,amt=.012); lathe(smoothprof([(.74,.06),(.7,.2),(.56,.36),(.3,.45),(.02,.47)]),red,100,amt=.025)
    for i in range(8): a=i/8*6.283+.39; bolt(math.cos(a)*.85,math.sin(a)*.85,.17,.05,iron)
    for y in (-.2,0,.2): # three raised chevrons
        pass
    for x in (-.2,.12): box(x+.09,.12,.47,.38,.1,.09,brass,rot=-.85,amt=.004,bev=.04); box(x+.09,-.12,.47,.38,.1,.09,brass,rot=.85,amt=.004,bev=.04)
    toprig(.6); topcam(2.06,1); out('handle',PX,PX)
if WHAT=='tray': # nine-slice: worn oak lip round a dark felt floor. corners 25%
    felt=mat('felt','#143236','#0a1c20',rough=.97,bump=.7,scale=26); box(0,0,-.3,2,2,.1,felt,amt=0)
    for y in (-.91,.91): box(0,y,-.05,2,.17,.4,Wd,amt=.02,bev=.05)
    for x in (-.91,.91): box(x,0,-.05,.17,1.98,.4,Wy,amt=.02,bev=.05)
    for sx in (-1,1):
        for sy in (-1,1): box(sx*.89,sy*.89,.155,.2,.2,.03,brass,amt=.006,bev=.015); bolt(sx*.89,sy*.89,.18,.035,iron)
    toprig(.8); topcam(2,1); out('tray',PX,PX)
if WHAT=='table': # planks, horizontal, for tiling: 4 x 4
    for i in range(7):
        y=-2+(i+.5)*4/7; j=R.uniform(-.8,.8)
        box(j-2.6,y,-.1+R.uniform(-.02,.02),5.18,.555,.2,Dk,amt=.035,bev=.025,cut=20); box(j+2.6,y,-.1+R.uniform(-.02,.02),5.18,.555,.2,Dk,amt=.035,bev=.025,cut=20)
        for s in (-.08,.08): bolt(j+s,y+.14,.0,.028,iron); bolt(j+s,y-.14,.0,.028,iron)
    box(0,0,-.4,9,9,.2,oil,amt=0); toprig(1.1); topcam(4,1); out('table',PX,PX,False)
if WHAT=='seal':
    wax=mat('wx','#b8261c','#4f0a0a',rough=.28,bump=.25,scale=6,sss=.2,wet=.6); o=lathe(smoothprof([(.98,-.05),(1.0,.05),(.92,.17),(.78,.2),(.7,.13),(.66,.1),(.3,.1),(.02,.1)]),wax,120,amt=.0)
    for v in o.data.vertices: a=math.atan2(v.co.y,v.co.x); r=math.hypot(v.co.x,v.co.y); f=1+(.09*math.sin(a*3+1)+.06*math.sin(a*7+2)+.03*math.sin(a*11))*max(0,(r-.6)/.4); v.co.x*=f*.9; v.co.y*=f*.9; v.co.z+=noise.fractal(v.co*2.5,1,2,3)*.03
    # bell sigil: a flat raised bell
    P=[(-.36,-.24),(-.27,-.16),(-.22,.08),(-.15,.24),(0,.31),(.15,.24),(.22,.08),(.27,-.16),(.36,-.24)]
    bm=bmesh.new(); vs=[bm.verts.new((x,y,.1)) for x,y in smoothprof(P,6)]; f=bm.faces.new(vs); e=bmesh.ops.extrude_face_region(bm,geom=[f]); bmesh.ops.translate(bm,vec=(0,0,.09),verts=[v for v in e['geom'] if isinstance(v,bmesh.types.BMVert)]); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); me=bpy.data.meshes.new('b'); bm.to_mesh(me); q=bpy.data.objects.new('b',me); bpy.context.collection.objects.link(q); me.materials.append(wax); b=q.modifiers.new('b','BEVEL'); b.width=.04; b.segments=3
    ball((0,-.33,.13),.075,wax); torus(0,.38,.13,.07,.028,wax); toprig(.6); topcam(2.1,1); out('seal',PX,PX)
if WHAT=='bell':
    br=mat('br','#c58a3a','#2f6a5a',rough=.38,metal=.9,bump=.45,scale=2.6,wet=.5)
    P=[(1.0,0),(1.03,.05),(.97,.13),(.86,.3),(.74,.6),(.66,.95),(.6,1.25),(.5,1.45),(.3,1.56),(.02,1.6)]; lathe(smoothprof(P,10),br,140,amt=.035,seed=3); lathe(smoothprof([(.98,.0),(.86,.1),(.78,.3),(.66,.6),(.5,1.2),(.02,1.4)]),mat('in','#0b2024','#050d10',rough=.8),90)
    for z,r in ((.2,.945),(.27,.9),(1.12,.64),(1.2,.625)): torus(0,0,z,r,.022,brass)
    for i in range(3): torus((i-1)*.17,0,1.72,.13,.05,brass,(math.pi/2,0,0),(1,1.2,1))
    torus(0,0,1.72,.16,.055,brass,(math.pi/2,0,math.pi/2),(1,1.2,1)); ropeline([(0,0,1.8),(.03,0,2.1),(-.02,0,2.5),(0,0,3.0)],.075,hemp); ropeline([(-.16,.1,1.86),(.0,-.16,1.95),(.16,.05,1.86),(0,.16,1.95),(-.16,.02,1.9)],.06,hemp)
    ball((0,-.1,-.12),.2,iron); tube([(0,-.05,.5),(0,-.1,-.1)],.05,iron)
    for i in range(34): a=R.uniform(3.4,6.1); z=abs(R.gauss(0,.35)); r=(1.0-.36*min(1,z)); o=lathe([(.07,0),(.055,.04),(.035,.065),(.024,.06),(.012,.03)],shell,12,(math.cos(a)*r,math.sin(a)*r,z)); s=R.uniform(.5,1.5); o.scale=(s,s,s); o.rotation_euler=(0,math.pi/2,a) if 0 else (Vector((math.cos(a),math.sin(a),.25)).to_track_quat('Z','Y').to_euler())
    for i in range(5): a=3.7+i*.45; x,y=math.cos(a)*.99,math.sin(a)*.99; tube([(x,y,.1),(x*1.03,y*1.03,-.1),(x*1.0+.05,y,-.16),(x+.02,y,-.2-R.random()*.14)],[.03,.045,.03,.008],mat('k%d'%i,'#4c6a3a','#1a2b1a',rough=.35,wet=.8))
    rig(2.6,k=.8); cam(3.1,el=9,lens=80,cz=1.06); out('bell',PX,round(PX*1.18))
if WHAT=='flag': # cloth pennant on a rope, neutral, tinted in css
    cl=mat('cl','#d8d2c2','#8f8a7c',rough=.9,bump=.6,scale=10); bpy.ops.mesh.primitive_grid_add(x_subdivisions=120,y_subdivisions=110,size=1); o=bpy.context.object
    for v in o.data.vertices:
        x,y=v.co.x,v.co.y; t=.5-y; n=noise.fractal(Vector((x*9,y*9,1)),1,2,4); v.co=Vector((x*(1.72-.1*t)+.03*math.sin(t*7+x*3)*t, y*1.6-(.14*t*t*(1-abs(x)*2))+ (n*.05 if t>.96 else 0), .1*math.sin(x*13+t*1.5)*(.3+t*.9)+.05*math.sin(x*27)*t+n*.015))
    _s(o,cl); ropeline([(-1.1,.8,.06),(-.5,.77,.08),(.5,.77,.08),(1.1,.8,.06)],.06,hemp)
    for x in (-.7,.7): ropeline([(x,.9,0),(x+.02,.8,.17),(x,.66,.08)],.035,hemp)
    toprig(.8); topcam(1.86,1); out('flag',PX,PX)
if WHAT=='shrine': # nine niches in a wet stone wall: 3 x 3.5
    st=mat('st','#5f7674','#1d3234',rough=.72,bump=.9,scale=3,wet=.55); st2=mat('st2','#8aa09a','#33494a',rough=.65,bump=.7,scale=5,wet=.5); dk=mat('dkk','#16323a','#071417',rough=.8,bump=.6,scale=6,wet=.4); wx=mat('wx','#e9dcc0','#a08f6c',rough=.4,sss=.3,bump=.2); fl=glow('#ffb560',26)
    W,H=3.0,3.5; cw,ch=1.0,H/3
    # wall blocks around the arches
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=330,y_subdivisions=385,size=1); o=bpy.context.object; o.scale=(3.2,3.7,1); bpy.ops.object.transform_apply(scale=True)
    for v in o.data.vertices:
        x,y=v.co.x,v.co.y; ix=max(-1,min(1,round(x))); iy=max(-1,min(1,round(y/ch))); u=x-ix; w=y-iy*ch+.02; hw=.335; top=.12
        d=max(abs(u)-hw,-.44-w) if w<top else math.hypot(u,(w-top)*1.0)-hw  # <0 inside the niche
        f=noise.fractal(Vector((x*2.2,y*2.2,1)),1,2,6); row=math.floor((y+5)/.29); jx=((x+5+(row%2)*.27)%.54); jy=((y+5)%.29); joint=max(0,1-min(jx,.54-jx,jy,.29-jy)/.018)
        z=f*.06-joint*.045*(1 if d>.09 else 0); k=max(0,min(1,(.0-d)/.05)); k=k*k*(3-2*k); z=z*(1-k)+(-.62+f*.05)*k
        rim=max(0,1-abs(d-.05)/.05); z+=.085*min(1,rim*1.6)*(1 if d>-.02 else 0); v.co.z=z
    _s(o,st)
    for ix in (-1,0,1):
        for iy in (-1,0,1):
            X,Y=ix,iy*ch-.02; box(X,Y-.43,.0,.8,.085,.3,st2,amt=.03,bev=.03)
            for s in (-1,1):
                if R.random()<.8:
                    hgt=R.uniform(.09,.2); q=(X+s*R.uniform(.25,.31),Y-.385,.1); tube([q,(q[0],q[1]+hgt,q[2])],[.034,.028],wx); ball((q[0],q[1]+hgt+.035,q[2]),.016,fl,(1,2,1)); pt((q[0],q[1]+hgt+.06,q[2]+.12),3.2,'#ffa250',.03); tube([(q[0]+.02,q[1],q[2]+.03),(q[0]+.03,q[1]-.07,q[2]+.08),(q[0]+.03,q[1]-.13,q[2]+.07)],[.018,.014,.004],wx)
    barn([p for p in [(R.uniform(-1.5,1.5),-1.74+abs(R.gauss(0,.4)),.05) for _ in range(90)] if min(abs(p[0]+1),abs(p[0]),abs(p[0]-1))>.4 or p[1]<-1.66],shell,.032)
    for x in (-1.45,-.5,.52,1.46): 
        n=R.randint(2,3)
        for i in range(n): y=1.75; xx=x+R.uniform(-.07,.07); l=R.uniform(.35,1.1); tube([(xx,y,.1),(xx+.03,y-l*.4,.13),(xx-.03,y-l*.8,.12),(xx+.02,y-l,.1)],[.02,.03,.022,.004],mat('kk','#4b6e42','#152a1c',rough=.3,wet=.9,ao=False))
    toprig(.95); topcam(3.5,1); out('shrine',PX,round(PX*3.5/3),False)

if WHAT=='case': # an open box of rolled charts seen from the front
    for y in (-.5,.5): box(0,y,.36,2.0,.1,.72,Wd,amt=.02,bev=.03)
    for x in (-.98,.98): box(x,0,.36,.1,1.1,.72,Wy,amt=.02,bev=.03)
    box(0,0,.03,2,1.1,.08,Dk); pp=mat('pp','#e6d3a0','#9c8250',rough=.8,bump=.25,scale=5); rb=mat('rb','#b8261c','#4f0a0a',rough=.7)
    for i,(x,y,l,ax,ay) in enumerate([(-.68,.1,1.5,-.16,.05),(-.36,-.18,1.7,-.05,-.1),(-.08,.14,1.95,.02,.1),(.24,-.12,1.6,.08,-.08),(.5,.16,1.8,.15,.06),(.76,-.08,1.45,.24,-.05)]):
        a=Vector((x,y,.1)); d=Vector((ax,ay,1)).normalized(); r=.15; pr=[(r,0),(r,l*.5),(r*1.02,l),(r*.86,l+.0),(r*.8,l-.12),(r*.5,l-.1),(r*.46,l+.01),(r*.3,l-.02),(.01,l-.16)]
        o=lathe(pr,pp,40,a,amt=.008,seed=i); o.rotation_euler=d.to_track_quat('Z','Y').to_euler()
        if i%2==0: t=torus(0,0,0,.155,.026,rb); t.location=a+d*(l*.68); t.rotation_euler=d.to_track_quat('Z','Y').to_euler()
    for x in (-.86,.86): box(x,-.56,.36,.16,.04,.74,iron,amt=.006); bolt(x,-.59,.56,.035,brass); bolt(x,-.59,.16,.035,brass)
    box(0,-.56,.36,.34,.03,.24,brass,amt=.004); rig(2.2,k=.85); cam(2.15,el=20,lens=80,cz=.98); out('case',PX,PX)
if WHAT=='book':
    lt=mat('lt','#7a3324','#2c0f0c',rough=.5,bump=.4,scale=9,wet=.3); pg=mat('pg','#e6d9b4','#a8935e',rough=.8,bump=.3,scale=3)
    R0=.18; box(0,0,.05,1.9,1.4,.09,lt,amt=.012,bev=.03); box(.03,0,.25,1.78,1.3,.32,pg,amt=.006,bev=.02); box(0,0,.45,1.9,1.4,.09,lt,amt=.012,bev=.03); box(-.95,0,.25,.1,1.4,.48,lt,amt=.01,bev=.045)
    for sx in (-.84,.84):
        for sy in (-.6,.6): box(sx,sy,.5,.24,.22,.03,brass,amt=.004); bolt(sx,sy,.53,.03,iron)
    torus(0,0,.5,.3,.03,brass); torus(0,0,.5,.2,.014,brass); box(0,0,.51,.05,.5,.02,brass,amt=0); box(0,0,.51,.5,.05,.02,brass,amt=0); tube([(.55,-.62,.3),(.6,-.85,.2),(.52,-1.05,.04),(.6,-1.2,.02)],[.05,.05,.045,.02],mat('rb','#c5352a','#5f1210',rough=.7)); ropeline([(-.98,-.3,.3),(-.3,-.34,.54),(.4,-.3,.54),(.99,-.33,.3)],.03,hemp)
    for o in bpy.data.objects:
        if o.type in('MESH','CURVE'): o.select_set(True)
    bpy.ops.object.select_all(action='SELECT'); e=bpy.data.objects.new('e',None); bpy.context.collection.objects.link(e)
    for o in list(bpy.data.objects):
        if o is not e and o.type in('MESH','CURVE'): o.parent=e
    e.rotation_euler=(.95,0,-.25); e.location=(0,0,.85); rig(2,k=.8); cam(2.2,el=12,lens=80,cz=.95); out('book',PX,PX)
