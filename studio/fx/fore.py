# foreground pieces: two for each place, stood close to the eye. python3 fore.py [n ...]
import sys; sys.path.insert(0,'/home/claude/studio')
import kit; from kit import *
kit.OUT='/home/claude/studio/fx/raw/fore'; W=[int(x) for x in sys.argv[1:]]; pi=math.pi
def torus(p,R,r,m,rot=(0,0,0),s=(1,1,1)): bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,location=p,rotation=rot,major_segments=28,minor_segments=10); o=bpy.context.object; o.scale=s; return kit._add(o,m)
def spike(p,h,r,tilt,m,seed,sides=6,tip=.02):
    rnd=random.Random(seed); bm=bmesh.new(); L=[]
    for z,k in((0,.8),(.12,1),(.55,.78),(.83,.42),(1,tip)): L.append([bm.verts.new((math.cos(a:=i/sides*6.283+z*.25+rnd.uniform(-.14,.14))*r*k,math.sin(a)*r*k,h*z+rnd.uniform(-.05,.05)*h*(z>0)*(z<1))) for i in range(sides)])
    for a,b in zip(L,L[1:]):
        for i in range(sides): j=(i+1)%sides; bm.faces.new((a[i],a[j],b[j],b[i]))
    bm.faces.new(L[-1]); bm.faces.new(L[0][::-1]); me=bpy.data.meshes.new('s'); bm.to_mesh(me); o=bpy.data.objects.new('s',me); bpy.context.collection.objects.link(o); o.location=p; o.rotation_euler=tilt; return kit._add(o,m,smooth=False)
def chain(x,z0,z1,m,y=0,r=.085):
    z=z0; i=0
    while z>z1: torus((x+math.sin(z*1.4)*.05,y,z),r,.026,m,(pi/2,0,(i%2)*pi/2),(1,1.5,1)); z-=r*2.35; i+=1
    return z
R=random.Random(5)
def reeds():
    a=mat('r1','#5d7338','#16261a',rough=.5,scale=5,wet=.4); b=mat('r2','#8f8a4a','#2b2c18',rough=.6,scale=5); c=mat('r3','#4a3020','#1b100a',rough=.8,scale=14)
    for i in range(70):
        x=R.uniform(-.75,.75); l=R.uniform(.8,2.1)*(1.1-abs(x)*.5); t=R.uniform(-.5,.5)+x*.5; y=R.uniform(-.35,.35); tube([(x,y,-.1),(x+t*.12,y,l*.4),(x+t*.42,y,l*.78),(x+t*.95,y,l*R.uniform(.82,1))],[.028,.026,.018,.003],a if i%3 else b,6)
    for i in range(5): x=R.uniform(-.5,.5); t=R.uniform(-.2,.2)+x*.2; h=R.uniform(1.5,2); tube([(x,-.2,0),(x+t*.5,-.2,h*.6),(x+t,-.2,h)],[.018,.014,.01],b,6); tube([(x+t*.92,-.2,h*.86),(x+t*1.02,-.2,h*1.0)],[.05,.05],c,10)
def post():
    w=mat('w','#5a4330','#150e09',rough=.6,scale=9,bump=.9,wet=.5); rp=mat('rp','#a08a5c','#3a2c18',rough=.8,scale=12); bn=mat('b','barn','#3a4541',rough=.6,scale=9)
    o=fuse([tube([(0,0,-.1),(.05,0,.9),(.0,0,1.85)],[.23,.2,.19],w)],w,.03,2,.06,4); 
    for i in range(6): torus((.04,0,1.0+i*.075),.235,.042,rp,(R.uniform(-.1,.1),R.uniform(-.12,.12),0))
    tube([(.2,-.18,1.05),(.55,-.2,.55),(.75,-.2,.12),(1.05,-.2,.0)],[.04]*4,rp,8); tube([(-.18,-.2,1.3),(-.3,-.2,.9),(-.26,-.2,.6)],[.035,.035,.02],rp,8)
    for i in range(22): a=R.uniform(-2.6,-.5); z=R.uniform(0,.75); ball((math.cos(a)*.24,math.sin(a)*.24,z),R.uniform(.03,.07),bn,seg=10)
def stakes():
    c=mat('c','#2b2422','#080606',rough=.8,scale=8,bump=1); e=glow('#ff5a1a',9)
    for x,h,t in((-.45,1.75,-.12),(.05,2.0,.05),(.5,1.3,.22),(.28,.8,.4)): o=fuse([tube([(x,0,-.1),(x+t*.4,0,h*.55),(x+t,0,h)],[.13,.11,.02],c)],c,.028,1,.07,6,int(h*9))
    tube([(-.7,-.1,.75),(0,-.12,.9),(.75,-.1,.8)],[.05,.045,.05],c,8)
    for i in range(16): x=R.uniform(-.55,.6); ball((x,-.13,R.uniform(.05,1.1)),R.uniform(.012,.03),e,seg=8)
def hook():
    m=mat('i','#3f3a38','rust',rough=.45,metal=.8,scale=8,bump=.6); z=chain(0,2.35,.95,m,r=.12); tube([(0.05,0,z+.12),(.05,0,z-.12),(.22,0,z-.38),(.08,0,z-.58),(-.16,0,z-.46),(-.2,0,z-.26)],[.055,.06,.065,.06,.045,.006],m,12)
def candles():
    w=mat('wx','#d8c8a0','#6b5230',rough=.5,scale=5,sss=.4); s=mat('s','#4f5a66','#161c24',rough=.7,scale=4); g=glow('#ffb54a',26); fuse([ball((0,.1,.02),.85,s=(1.1,.6,.35))],s,.04,2,.08,3)
    for i in range(13): x=R.uniform(-.75,.75); y=R.uniform(-.3,.2); h=R.uniform(.2,.95); z=.2-abs(x)*.12; r=R.uniform(.06,.1); fuse([tube([(x,y,z-.1),(x,y,z+h)],[r*1.15,r],w),ball((x+r*.8,y-.03,z+h*.5),r*.4,w)],w,.022,2,.01,4); tube([(x,y,z+h),(x+.01,y,z+h+.09),(x,y,z+h+.2)],[.012,.035,.004],g,8)
    pt((0,-.6,1.2),40,'#ffb050',.2)
def lampch():
    m=mat('i','#7a6a45','#1e2a2c',rough=.4,metal=.85,scale=7,bump=.5); chain(0,2.35,1.0,m,r=.07); torus((0,0,.98),.12,.03,m,(pi/2,0,0)); torus((0,0,.85),.2,.03,m); torus((0,0,.35),.24,.035,m); [tube([(math.cos(a)*.2,math.sin(a)*.2,.85),(math.cos(a)*.27,math.sin(a)*.27,.6),(math.cos(a)*.24,math.sin(a)*.24,.35)],[.018]*3,m,8) for a in [i*pi/3 for i in range(6)]]; tube([(0,0,1.0),(0,0,.86)],[.03,.2],m); ball((0,0,.58),.12,glow('#ffc060',22),s=(1,1,1.4)); tube([(0,0,.36),(0,0,.2),(0,0,.1)],[.2,.08,.01],m)
def roots():
    b=mat('b','#4a3850','#120c1a',rough=.7,scale=6,bump=.9,wet=.3); c1=mat('m','#7de0b0','#2a7a66',rough=.4,sss=.5,scale=5,emit='#3fd6a0',estr=.7); c2=mat('m2','#b48ae8','#4a2a86',rough=.4,sss=.5,scale=5,emit='#8a4cf0',estr=.7); st=mat('st','#cbb8c8','#6a5670',rough=.6)
    fuse([tube([(-1.0,0,0),(-.5,0,.45),(.0,0,.7),(.45,0,1.2),(.5,0,1.9)],[.05,.12,.17,.13,.03],b),tube([(1.0,0,-.05),(.6,0,.35),(.2,0,.7)],[.05,.1,.14],b),tube([(.1,0,.75),(-.35,0,1.2),(-.75,0,1.45)],[.1,.06,.01],b),tube([(-.2,-.1,-.1),(-.1,-.1,.35),(.05,0,.7)],[.09,.1,.12],b)],b,.03,3,.06,5)
    for x,z,r,m in((-.6,.55,.24,c1),(-.42,.8,.17,c1),(.62,.5,.26,c2),(.42,.75,.15,c2),(-.15,.18,.2,c2),(.3,.15,.16,c1)): tube([(x,-.2,z-.25),(x+.02,-.25,z)],[.03,.03],st,8); o=ball((x+.02,-.26,z),r,m,s=(1,1,.42))
def moss():
    m=mat('m','#5a6248','#1a2018',rough=.8,scale=8); b=mat('b','#3a2c3c','#100a14',rough=.8,scale=6,bump=.9); fuse([tube([(-1.1,0,2.2),(-.4,0,2.12),(.3,0,2.2),(1.1,0,2.05)],[.1,.09,.07,.05],b)],b,.03,2,.05,5)
    for i in range(60): x=R.uniform(-1,1); l=R.uniform(.4,1.75)*(1-abs(x)*.35); y=R.uniform(-.1,.1); d=R.uniform(-.1,.1); tube([(x,y,2.15),(x+d*.5,y,2.15-l*.5),(x+d,y,2.15-l)],[.022,.028,.004],m,5)
def rib():
    b=mat('bn','#c8b088','#4e3a24',rough=.55,scale=6,bump=.6); fuse([tube([(-.5,0,-.15),(-.6,0,.6),(-.35,0,1.4),(.2,0,1.95),(.85,0,2.1)],[.2,.17,.14,.09,.02],b)],b,.03,3,.05,4); fuse([tube([(.45,-.1,-.1),(.35,-.1,.35),(.5,-.1,.75)],[.13,.1,.02],b),ball((-.1,-.25,.05),.17,b),ball((.12,-.3,.0),.12,b)],b,.025,3,.04,5)
def banner():
    w=mat('w','#4a3524','#140d08',rough=.7,scale=9,bump=.8); c=mat('c','#8a3a28','#2c0e0c',rough=.85,scale=6); tube([(-.45,0,-.1),(-.42,0,2.2)],[.06,.05],w,10); tube([(-.55,0,1.95),(.65,0,1.9)],[.04,.035],w,10); bpy.ops.mesh.primitive_grid_add(x_subdivisions=50,y_subdivisions=70,size=1); o=bpy.context.object
    for v in o.data.vertices: x,y=v.co.x,v.co.y; k=.5-y; t=noise.noise(Vector((x*9,1,2)))*.5+noise.noise(Vector((x*28,4,2)))*.25; v.co=Vector((.1+x*.95,math.sin(x*11+k*2)*.09*k-.03,1.9-k*(1.45+t*k*1.0)))
    kit._add(o,c); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=.02
def coral():
    m=mat('c','#e8604a','#8a2030',rough=.45,scale=9,bump=.7,wet=.4,sss=.2); P=[]
    def br(p,a,l,r,d):
        q=(p[0]+math.sin(a)*l,p[1]+R.uniform(-.06,.06),p[2]+math.cos(a)*l); P.append(tube([p,((p[0]+q[0])/2+R.uniform(-.03,.03),p[1],(p[2]+q[2])/2),q],[r,r*.9,r*.75],m,8)); 
        if d: [br(q,a+t+R.uniform(-.15,.15),l*R.uniform(.72,.88),r*.75,d-1) for t in ((-.42,.42) if d%2 else (-.5,0.05,.48))]
        else: P.append(ball(q,r*.95,m,seg=10))
    for x,a in((-.35,-.35),(.05,.05),(.4,.4)): br((x,0,-.05),a,.5,.085,3)
    fuse(P,m,.03,1,.015,9)
def gems():
    def ice(n,a,b,e): m=mat(n,a,b,rough=.12,bump=.2,scale=3,ao=False,emit=e,estr=.5); p=m.node_tree.nodes['Principled BSDF']; p.inputs['Transmission Weight'].default_value=.35; return m
    a=ice('a','#7ff0e0','#1f8f8a','#1aa89c'); b=ice('b','#7a86ff','#2a2f9a','#3a3ad0')
    for x,h,r,t,m,i in((0,2.0,.26,.02,a,1),(-.38,1.35,.2,-.3,b,2),(.4,1.5,.2,.3,b,3),(-.65,.75,.15,-.55,a,4),(.7,.8,.16,.55,a,5),(.15,.8,.15,.15,a,6),(-.18,.6,.13,-.2,b,7)): spike((x,-.05*i,-.05),h,r,(0,t,i),m,i)
def shield():
    w=mat('w','#5b4632','#1a120c',rough=.6,scale=8,bump=.9,wet=.4); i=mat('i','#59666a','rust',rough=.4,metal=.85,scale=7,bump=.6); bn=mat('b','#b9b8a4','#4c5852',rough=.6,scale=10)
    bpy.ops.mesh.primitive_cylinder_add(radius=.86,depth=.13,location=(0,0,1.1),rotation=(pi/2,0,0),vertices=72); o=bpy.context.object; kit._add(o,w)
    for x in (-.55,-.27,0,.27,.55): h=math.sqrt(max(0,.8**2-x*x)); tube([(x+.135,-.075,1.1-h),(x+.135,-.075,1.1+h)],[.014,.014],mat('g','#0e0a08',rough=.9),6)
    torus((0,-.03,1.1),.88,.085,i,(pi/2,0,0)); ball((0,-.12,1.1),.27,i,s=(1,.6,1)); torus((0,-.09,1.1),.29,.04,i,(pi/2,0,0)); tube([(-.8,-.1,1.1),(.8,-.1,1.1)],[.05,.05],i,8); [ball((math.cos(a)*.88,-.11,1.1+math.sin(a)*.88),.045,i,seg=10) for a in [k*pi/6 for k in range(12)]]
    for k in range(34): a=R.uniform(2.6,5.2); d=R.uniform(.45,.92); q=R.uniform(.035,.085); torus((math.cos(a)*d,-.12,1.1+math.sin(a)*d),q*.7,q*.45,bn,(pi/2+R.uniform(-.3,.3),0,R.uniform(-.3,.3)))
ALL=[reeds,post,stakes,hook,candles,lampch,roots,moss,rib,banner,coral,gems,shield]
for i,f in sorted(enumerate(ALL),key=lambda q:-q[0] if q[0]==12 else q[0]):
    if W and i not in W: continue
    reset(); R.seed(i+3); f(); rig(2.3); cam(2.35,2.35,el=4); render('%02d'%i,320,samples=32); print(i,flush=True)
