"""unique-item workshop on top of the item prop shop: sea-white Kept shelf, hands, feet, bands, necklaces, stitches"""
import sys; sys.path.append('/home/claude/studio/items')
from lib import *
from items2 import skull
from items3 import torso
from mathutils import Matrix
from mathutils.bvhtree import BVHTree
V3=Vector
_lum=lum
def lum(col,s=2.2,core=None,edge=.5):
    """as the shop's lum, but the core keeps its colour so a light reads as a colour, not a white hole"""
    if core: a,b=[[int(c[i:i+2],16) for i in (1,3,5)] for c in (core,col)]; core='#%02x%02x%02x'%tuple(int(x*.55+y*.45) for x,y in zip(a,b))
    return _lum(col,s*.86,core,edge)
def engrave(m,scale=9,amt=.55,dark='#0a1214'):
    """fine cut scrollwork: contour lines of a noise field, sunk and blackened"""
    N,K,p=nodes(m); tc=N.new('ShaderNodeTexCoord'); n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=scale*.32; n.inputs['Detail'].default_value=1; K.new(tc.outputs['Object'],n.inputs[0])
    def ma(op,a,b): q=N.new('ShaderNodeMath'); q.operation=op; [K.new(x,q.inputs[i]) if not isinstance(x,(int,float)) else setattr(q.inputs[i],'default_value',x) for i,x in enumerate((a,b))]; return q.outputs[0]
    f=ma('ABSOLUTE',ma('SUBTRACT',ma('FRACT',ma('MULTIPLY',n.outputs['Fac'],scale*1.5),0),.5),0); r=N.new('ShaderNodeMapRange'); K.new(f,r.inputs[0]); r.inputs[1].default_value=.05; r.inputs[2].default_value=.13; r.inputs[3].default_value=1; r.inputs[4].default_value=0; k=ma('MULTIPLY',r.outputs[0],amt)
    old=p.inputs['Base Color'].links[0].from_socket; x=N.new('ShaderNodeMix'); x.data_type='RGBA'; K.new(k,x.inputs[0]); K.new(old,x.inputs[6]); x.inputs[7].default_value=rgb(dark); K.new(x.outputs[2],p.inputs['Base Color'])
    b=N.new('ShaderNodeBump'); b.inputs['Strength'].default_value=.6; b.inputs['Distance'].default_value=-.03; K.new(r.outputs[0],b.inputs['Height']); ln=p.inputs['Normal'].links; ln and K.new(ln[0].from_socket,b.inputs['Normal']); K.new(b.outputs[0],p.inputs['Normal']); return m
def nodes(m): return m.node_tree.nodes,m.node_tree.links,m.node_tree.nodes.get('Principled BSDF')
def kept(L):
    """the Kept shelf: moon silver, mother of pearl, standing light, the one red thread"""
    import lib as _l; _l.FILL=.22
    bpy.context.scene.world.node_tree.nodes['Background'].inputs[1].default_value=.62
    L['moon']=engrave(M('moon','#dde2dc','#7f8d8e',1,.27,'#fbf6e6',1,cav='#04090b',grime='#26393c',gamt=.55,bump=.35,kind='hammer',scale=5,camt=1,aod=.24))
    L['tarn']=M('tarn','#3f5b5c','#121f22',1,.40,'#d8e6da',1,cav='#020506',grime='#2f8f7c',gamt=.5,bump=.45,kind='hammer',scale=5)
    L['ogold']=engrave(M('ogold','#e0c488','#86683a',1,.32,'#fff0c4',1,cav='#0c0803',grime='#2c6a5c',gamt=.4,bump=.3,scale=5,camt=1))
    n=M('nacre','#f3eedf','#c9c0a6',0,.20,'#fffaf0',.9,cav='#0c2024',camt=1,bump=.10,scale=3.2,sss=.12,wet=.85,grime='#7f938c',gamt=.26,emit='#9fe6f4',estr=.05,aod=.22); N,K,p=nodes(n)
    try: p.inputs['Sheen Weight'].default_value=0; p.inputs['Thin Film Thickness'].default_value=420; p.inputs['Thin Film IOR'].default_value=1.5
    except Exception as e: print(e)
    # light moves under the shell: rose to sea-blue towards the edges, and hairline veins of it
    w=N.new('ShaderNodeLayerWeight'); w.inputs[0].default_value=.35; r=N.new('ShaderNodeValToRGB'); E=r.color_ramp.elements; E[0].position=.0; E[0].color=rgb('#020506'); E[1].position=.9; E[1].color=rgb('#6fcbd8'); e=E.new(.30); e.color=rgb('#3a2434'); e=E.new(.55); e.color=rgb('#2f7680'); K.new(w.outputs['Facing'],r.inputs[0])
    tc=N.new('ShaderNodeTexCoord'); no=N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=2.4; K.new(tc.outputs['Object'],no.inputs[0]); mx=N.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='LINEAR_LIGHT'; mx.inputs[0].default_value=.25; K.new(tc.outputs['Object'],mx.inputs[6]); K.new(no.outputs['Color'],mx.inputs[7]); v=N.new('ShaderNodeTexVoronoi'); v.feature='DISTANCE_TO_EDGE'; v.inputs['Scale'].default_value=2.1; K.new(mx.outputs[2],v.inputs['Vector']); g=N.new('ShaderNodeMapRange'); K.new(v.outputs['Distance'],g.inputs[0]); g.inputs[1].default_value=.006; g.inputs[2].default_value=.022; g.inputs[3].default_value=1; g.inputs[4].default_value=0; m2=N.new('ShaderNodeMix'); m2.data_type='RGBA'; K.new(g.outputs[0],m2.inputs[0]); K.new(r.outputs[0],m2.inputs[6]); m2.inputs[7].default_value=(1.1,2.6,2.8,1); K.new(m2.outputs[2],p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value=.42
    L['nacre']=n; L['lit']=lum('#6fdcee',2.3,'#e8fff8',.6); L['soft']=lum('#7fd6e2',1.0,'#d0f4f0',.5); L['red']=M('red','#e80c1e','#a00414',0,.45,None,0,cav='#40000a',camt=.6,bump=.3,scale=20,emit='#ff0018',estr=.16); L['sea']=water(); L['mist']=glass('#a8f0ff',.05)
    return L
def water(a='#1a94b4',b='#dcfbf8',s=.27,rough=.05):
    """standing sea: lit from within, bright skin, saturated depth, wet highlights"""
    m=bpy.data.materials.new('sea'); m.use_nodes=True; N,K,p=nodes(m); w=N.new('ShaderNodeLayerWeight'); w.inputs[0].default_value=.42; r=N.new('ShaderNodeValToRGB'); E=r.color_ramp.elements; E[0].color=rgb(a); E[0].position=.05; E[1].color=rgb(b); E[1].position=.75; K.new(w.outputs['Facing'],r.inputs[0]); K.new(r.outputs[0],p.inputs['Base Color']); K.new(r.outputs[0],p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value=s; p.inputs['Roughness'].default_value=rough; p.inputs['Coat Weight'].default_value=1; p.inputs['Coat Roughness'].default_value=.02
    tc=N.new('ShaderNodeTexCoord'); n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=5; n.inputs['Distortion'].default_value=.8; K.new(tc.outputs['Object'],n.inputs[0]); bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.35; bp.inputs['Distance'].default_value=.06; K.new(n.outputs['Fac'],bp.inputs['Height']); K.new(bp.outputs[0],p.inputs['Normal']); return m
def crownsplash(c,R_,h,n,m,out=.3,sx=1,sy=1,r=.07,seed=1,voxel=.024,base=True,curl=.12):
    """one body of thrown water: a wall that breaks into rounded, curling tongues with drops coming away"""
    rnd=random.Random(seed); c=V3(c); O=[]; D=[]
    if base: O.append(torus((0,0,0),R_,r*1.5,None,s=(sx,sy,1.3))); xf(O[0],tuple(c))
    for i in range(n):
        a=2*pi*(i+rnd.uniform(-.25,.25))/n; k=h*rnd.uniform(.5,1.1); w=rnd.uniform(-.2,.2); f=lambda q,z,t=0:c+V3((math.cos(a+t)*q*sx,math.sin(a+t)*q*sy,z)); e=f(R_+out*1.1,k*.94,w); O.append(tube([f(R_,-.04),f(R_+out*.12,k*.4),f(R_+out*.5,k*.85,w*.5),e,f(R_+out*1.1+curl,k*.8,w)],[r*1.9,r*1.35,r*.95,r*.8,r*.5],None,12)); O.append(ball(e,r*rnd.uniform(.8,1.15),None,seg=16))
        for j in range(2):
            if rnd.random()<.6: D.append(ball(f(R_+out*(1.3+.25*j),k*(1.12+.2*j),w),r*rnd.uniform(.3,.62),m,s=(1,1,1.25),seg=14))
    return [skin(O,m,voxel,5)]+D
def bvh(objs):
    P=[];F=[]
    for o in (objs if isinstance(objs,(list,tuple)) else [objs]):
        k=len(P); mw=o.matrix_world; P+=[mw@v.co for v in o.data.vertices]; F+=[[k+i for i in f.vertices] for f in o.data.polygons]
    return BVHTree.FromPolygons(P,F)
def crust(L,t,pts,k=1,seed=0):
    """salt and barnacles where the sea has had it longest: pts are (x,z,'s'|'b',radius)"""
    for i,(x,z,kd,r) in enumerate(pts):
        h=t.ray_cast(V3((x,-4,z)),V3((0,1,0)))
        if h[0]: (salt(h[0],r,int(12*k),L['salt'],r*.30,seed+i,h[1]) if kd=='s' else barnacles(h[0],r,int(8*k),L['barn'],h[1],r*.40,seed+i))
def upd(): bpy.context.view_layer.update()
def onf(t,x,z,off=.02,d=(0,1,0),y=-4,miss=None):
    """point on the front of t under (x,z)"""
    h=t.ray_cast(V3((x,y,z)),V3(d)); return h[0]+V3((0,-off,0)) if h[0] else miss
def drape(t,pts,off=.02,n=10):
    out=[]
    for q in spl([V3((x,0,z)) for x,z in pts],n):
        h=onf(t,q.x,q.z,off)
        if h: out.append(h)
    return out
def thread(pts,m,r=.024): return tube([tuple(p) for p in pts],r,m,8)
def stitches(P,m,l=.06,gap=.045,r=.014,cross=0):
    """dashes along a 3D path; cross draws sutures across it"""
    out=[]; acc=0; nxt=0
    for a,b in zip(P,P[1:]):
        L_=(b-a).length
        if L_<1e-6: continue
        while nxt<acc+L_:
            c=a.lerp(b,(nxt-acc)/L_); d=(b-a).normalized()
            if cross: u=d.cross(V3((0,1,0))).normalized()*cross; out.append(tube([c-u,c+V3((0,-r*1.6,0)),c+u],r,m,6))
            else: out.append(tube([c-d*l/2,c+V3((0,-r,0)),c+d*l/2],r,m,6))
            nxt+=l+gap
        acc+=L_
    return out
def girdle(t,c,nrm,off=.02,k=60,start=0):
    """closed loop hugging the outside of t in the plane through c with normal nrm"""
    n=V3(nrm).normalized(); u=n.orthogonal().normalized(); v=n.cross(u); c=V3(c); P=[]
    for i in range(k+1):
        a=2*pi*i/k+start; d=u*math.cos(a)+v*math.sin(a); h=t.ray_cast(c+d*4,-d)
        if h[0]: P.append(h[0]+d*off)
    return P
def pod(b,e,r0,r1,m,seg=24):
    """capsule from b to e"""
    b=V3(b);e=V3(e);l=(e-b).length; pr=[(r0*math.sin(t),-r0*.6*math.cos(t)) for t in np.linspace(0,pi/2,5)]+[((r0+r1)*.5*1.02,l*.5)]+[(r1*math.cos(t),l+r1*.6*math.sin(t)) for t in np.linspace(0,pi/2,5)]
    o=lathe(pr,m,seg,ang=60); q=(e-b).to_track_quat('Z','Y').to_matrix().to_4x4(); q.translation=b; o.data.transform(q); return o
FI=[(-.3,-.2,.92,.38),(-.1,-.06,1.06,.46),(.11,.08,1.0,.45),(.3,.24,.8,.36)]
def hand(m,curl=.2,spread=1.,seg=False,gap=0,r=1.,wrist=.9,fl=1.,curls=None,thumb=(-.72,-.3,.62),tcurl=.1,voxel=.024,disp=0,n=4,palm=True,fing=True):
    """poseable hand, wrist down, fingers up, thumb to the left; positive curl bends towards the viewer. returns pieces and joints[f][j]=(point,dir,radius)"""
    J=[];P=[]
    if palm: P+=[ball((0,.03,.08),.42,s=(1,.44,1.0)),tube([(0,.03,-.1),(0,.03,-.45),(0,.03,-wrist)],[.33,.27,.27])]
    for i,(x,a,l,z) in enumerate(FI[:n]):
        a*=spread; d0=V3((math.sin(a),0,math.cos(a))); c=(curls[i] if curls else curl); t=c*.5; b=V3((x,.0,z)); jj=[]
        for j in range(3):
            d=d0*math.cos(t)+V3((0,-1,0))*math.sin(t); ln=l*fl*(.42,.33,.25)[j]; w=(.128-.016*j)*r; e=b+d*ln; jj.append((b,d,w,ln)); 
            if fing: P.append(pod(b+d*gap,e-d*gap,w,w*.9,m))
            b=e; t+=c
        jj.append((b,d,w*.8,0)); J.append(jj)
    if thumb:
        d=V3(thumb).normalized(); b=V3((-.3,0,-.1)); jj=[]
        for j in range(3):
            ln=(.36,.3,.24)[j]*fl; w=(.15,.125,.105)[j]*r; e=b+d*ln; jj.append((b,d,w,ln)); 
            if fing: P.append(pod(b+d*gap,e-d*gap,w,w*.88,m))
            b=e; d=(d+V3((tcurl*.8,-tcurl,tcurl))).normalized()
        jj.append((b,d,w*.8,0)); J.append(jj)
    if not seg: P=[skin(P,m,voxel,4,disp,6)]
    elif palm: P=[skin(P[:3],m,voxel,4,disp,6)]+P[3:]
    return P,J
def foot(m,sole=None,top=.95,sh=(.36,.31,.25,.27),toe=(.25,.25,.22,.13),up=0,voxel=.028,slen=1,heel=.0,lean=0):
    """side view boot, toe to the left; sh shaft radii top to ankle, toe radii heel to tip, up lifts the toe"""
    P=[tube([(.3,0,-.6),(-.1,0,-.62),(-.5*slen,0,-.72+up*.15),(-.78*slen,0,-.78+up)],list(toe)),ball((.34,0,-.66),.25),ball((-.78*slen,0,-.76+up),toe[3]*1.0,s=(1.1,1.1,.85))]
    P.append(tube([(.28+lean,0,top),(.26+lean*.5,0,.4*top+.02),(.22,0,-.1),(.2,0,-.55)] if top>.3 else [(.27,0,top),(.24,0,-.2),(.2,0,-.55)],list(sh) if top>.3 else list(sh[:3])))
    o=skin(P,m,voxel,6)
    for v in o.data.vertices: v.co.z=max(v.co.z,-.88) if up==0 else v.co.z
    if sole: globals()['sole'](sole,-.96*slen,.6)
    return o
def sole(m,x0=-.92,x1=.6,w=.27,z=-.95,t=.07,heel=.16,hm=None,dz=0):
    """foot-shaped sole seen from the side: rounded toe, waist, block heel"""
    L_=x1-x0; o=plate([(x0,0),(x0+.05*L_,w*.72),(x0+.2*L_,w*1.05),(x0+.42*L_,w*.95),(x0+.65*L_,w*.74),(x0+.88*L_,w*.92),(x1,w*.5),(x1,-w*.5),(x0+.88*L_,-w*.92),(x0+.65*L_,-w*.74),(x0+.42*L_,-w*.95),(x0+.2*L_,-w*1.05),(x0+.05*L_,-w*.72)],m,t,.03,smooth=6,flat=.03,rot=(pi/2,0,0),p=(0,0,z))
    if heel: plate([(x1-.36*L_*.8,w*.7),(x1-.08,w*.86),(x1-.01,0),(x1-.08,-w*.86),(x1-.36*L_*.8,-w*.7)],hm or m,heel/2,.03,smooth=5,flat=.05,rot=(pi/2,0,0),p=(0,0,z-t*.6-heel/2))
    return o
def pair(dx=.55,dy=.62,only=None):
    out=[]
    for o in [o for o in bpy.context.scene.objects if o.type=='MESH' and (only is None or o in only)]: q=o.copy(); bpy.context.collection.objects.link(q); q.location=o.location+V3((dx,dy,0)); out.append(q)
    return out
def band(m,R_=.62,r=.12,wide=1.35,top=.5,z=-.28,rot=0):
    b=torus((0,0,z),R_,r,m,(pi/2,0,0),(1,1,1),96)
    for v in b.data.vertices: a=math.atan2(v.co.z-z,v.co.x); v.co.y*=wide+top*max(0,math.sin(a))**3
    return b
def onband(a,R_=.62,z=-.28,y=0): return V3((math.cos(a)*R_,y,z+math.sin(a)*R_))
NECK=[(-.1,0,.36),(-.46,.02,.44),(-.76,.1,.7),(-.58,.3,1.02),(0,.36,1.12),(.58,.3,1.02),(.76,.1,.7),(.46,.02,.44),(.1,0,.36)]
def beads(pts,r,m,n,alt=None,r2=None):
    q=spl(pts,30); d=[0]
    for a,b in zip(q,q[1:]): d.append(d[-1]+(b-a).length)
    for i in range(n):
        s=d[-1]*(i+.5)/n; j=max(k for k,x in enumerate(d) if x<=s); ball(q[j],(r2 or r) if alt and i%2 else r,alt if alt and i%2 else m,seg=20)
def patch(name,cols,scale=2.6,rough=.7,seam='#0c1a1c',bump=.4,metal=0,emit=0,wet=0,seamw=.03):
    """patchwork: every voronoi cell is a different cloth, seams sunk"""
    m=M(name,cols[0],cols[1],metal,rough,'#ffffff',.5,kind='cloth',bump=bump,scale=6,wet=wet); N,K,p=nodes(m); tc=N.new('ShaderNodeTexCoord'); v=N.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value=scale; e=N.new('ShaderNodeTexVoronoi'); e.feature='DISTANCE_TO_EDGE'; e.inputs['Scale'].default_value=scale
    K.new(tc.outputs['Object'],v.inputs['Vector']); K.new(tc.outputs['Object'],e.inputs['Vector']); s=N.new('ShaderNodeSeparateColor'); K.new(v.outputs['Color'],s.inputs[0]); r=N.new('ShaderNodeValToRGB'); r.color_ramp.interpolation='CONSTANT'; E=r.color_ramp.elements; E[0].color=rgb(cols[0]); E[1].position=1/len(cols); E[1].color=rgb(cols[1])
    for i,c in enumerate(cols[2:],2): x=E.new(i/len(cols)); x.color=rgb(c)
    K.new(s.outputs[0],r.inputs[0]); old=p.inputs['Base Color'].links[0].from_socket; mx=N.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=1; K.new(old,mx.inputs[6]); K.new(r.outputs[0],mx.inputs[7]); m2=N.new('ShaderNodeMix'); m2.data_type='RGBA'; g=N.new('ShaderNodeMapRange'); K.new(e.outputs['Distance'],g.inputs[0]); g.inputs[2].default_value=seamw; K.new(g.outputs[0],m2.inputs[0]); m2.inputs[6].default_value=rgb(seam); K.new(mx.outputs[2],m2.inputs[7]); K.new(m2.outputs[2],p.inputs['Base Color'])
    if emit: K.new(m2.outputs[2],p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value=emit
    return m
def script(m,ink='#2c5560',freq=9,axis=2,dens=.42,emit=0):
    """rows of handwriting laid over a material"""
    N,K,p=nodes(m); tc=N.new('ShaderNodeTexCoord'); s=N.new('ShaderNodeSeparateXYZ'); K.new(tc.outputs['Object'],s.inputs[0]); no=N.new('ShaderNodeTexNoise'); mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(14,14,3.2); K.new(tc.outputs['Object'],mp.inputs[0]); K.new(mp.outputs[0],no.inputs['Vector']); no.inputs['Detail'].default_value=3
    def ma(op,a,b): n=N.new('ShaderNodeMath'); n.operation=op; [K.new(x,n.inputs[i]) if not isinstance(x,(int,float)) else setattr(n.inputs[i],'default_value',x) for i,x in enumerate((a,b))]; return n.outputs[0]
    wob=ma('MULTIPLY',ma('SUBTRACT',no.outputs['Fac'],.5),.9); f=ma('FRACT',ma('ADD',ma('MULTIPLY',s.outputs[axis],freq),wob),0); row=ma('MULTIPLY',ma('GREATER_THAN',f,.36),ma('LESS_THAN',f,.62)); no2=N.new('ShaderNodeTexNoise'); mp2=N.new('ShaderNodeMapping'); mp2.inputs['Scale'].default_value=(5,5,freq); K.new(tc.outputs['Object'],mp2.inputs[0]); K.new(mp2.outputs[0],no2.inputs['Vector']); mk=ma('MULTIPLY',row,ma('GREATER_THAN',no2.outputs['Fac'],dens)); old=p.inputs['Base Color'].links[0].from_socket; x=N.new('ShaderNodeMix'); x.data_type='RGBA'; K.new(ma('MULTIPLY',mk,.85),x.inputs[0]); K.new(old,x.inputs[6]); x.inputs[7].default_value=rgb(ink); K.new(x.outputs[2],p.inputs['Base Color'])
    if emit: p.inputs['Emission Color'].default_value=rgb(ink); K.new(ma('MULTIPLY',mk,emit),p.inputs['Emission Strength'])
    return m
def decim(o,ratio):
    d=o.modifiers.new('d','DECIMATE'); d.ratio=ratio; act(o); bpy.ops.object.modifier_apply(modifier='d'); return o
def splash(c,R_,h,n,m,out=.3,sx=1,sy=1,r=.05,seed=1,a0=0,a1=2*pi):
    """a crown of thrown water: tapering tongues and loose drops"""
    rnd=random.Random(seed); c=V3(c); O=[]
    for i in range(n):
        a=a0+(a1-a0)*(i+rnd.uniform(-.25,.25))/n; k=h*rnd.uniform(.55,1.15); f=lambda q,z:c+V3((math.cos(a)*q*sx,math.sin(a)*q*sy,z)); O.append(tube([f(R_,-.05),f(R_*1.02+out*.15,k*.35),f(R_+out*.6,k*.8),f(R_+out*1.1,k*.98)],[r*1.5,r*1.1,r*.65,r*.16],m,10))
        if rnd.random()<.7: O.append(ball(f(R_+out*1.35,k*1.12),r*rnd.uniform(.3,.6),m,s=(1,1,1.3),seg=12))
    return O
def flame(c,h,r,col,core='#fff6d0',seed=0,s=2.4):
    c=V3(c); m=lum(col,s,core,.62); k=.18*(1 if seed%2 else -1); return [tube([c,c+V3((k*r,0,h*.25)),c+V3((-k*r*2,0,h*.6)),c+V3((k*r*2.5,0,h))],[r*.55,r,r*.6,r*.03],m,20),tube([c+V3((r*.5,-.02,h*.1)),c+V3((r*1.1,-.02,h*.35)),c+V3((r*.8,-.02,h*.62))],[r*.4,r*.4,.004],m),tube([c+V3((-r*.5,-.02,h*.05)),c+V3((-r*1.05,-.02,h*.28)),c+V3((-r*.95,-.02,h*.5))],[r*.35,r*.35,.004],m)]
def clothm(name,a,b,edge='#ffffff',**k): return M(name,a,b,0,k.pop('rough',.72),edge,.6,kind='cloth',bump=.6,scale=k.pop('scale',6),**k)
# the shared lock is scarce: smaller frames, more of them per hold
import __main__ as _mm, lib as _lib
def _flush(B):
    if len(B)>=7 or not _mm.W: _mm._oldflush(B)
def _shoot(nm,r,**o): o.update(px=544 if nm[0]=='k' else 352,samples=20 if nm[0]=='k' else 16); return _lib.shoot(nm,r,**o)
if hasattr(_mm,'flush'):
    if not hasattr(_mm,'_oldflush'): _mm._oldflush=_mm.flush
    _mm.flush=_flush; _mm.shoot=_shoot
if os.path.exists('/home/claude/studio/uniqB/clearW'): os.remove('/home/claude/studio/uniqB/clearW'); _mm.W=[]
