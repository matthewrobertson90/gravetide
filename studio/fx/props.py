import sys; sys.path.insert(0,'/home/claude/studio')
import kit; from kit import *
kit.OUT='/home/claude/studio/fx/raw/props'; W=sys.argv[1:] 
def ice():
    m=mat('ice','#9fe4ff','#2b86b4',rough=.12,bump=.25,scale=3,ao=False,emit='#1d7fb8',estr=.35); p=m.node_tree.nodes['Principled BSDF']; p.inputs['Transmission Weight'].default_value=.55; p.inputs['IOR'].default_value=1.25; p.inputs['Subsurface Weight'].default_value=.4; return m
def spike(p,h,r,tilt,m,seed,sides=6,tip=.02):
    rnd=random.Random(seed); bm=bmesh.new(); L=[]
    for z,k in((0,.8),(.12,1),(.55,.78),(.83,.42),(1,tip)):
        L.append([bm.verts.new((math.cos(a:=i/sides*6.283+z*.25+rnd.uniform(-.14,.14))*r*k*rnd.uniform(.86,1.12),math.sin(a)*r*k*rnd.uniform(.86,1.12),h*z+rnd.uniform(-.06,.06)*h*(z>0)*(z<1))) for i in range(sides)])
    for a,b in zip(L,L[1:]):
        for i in range(sides): j=(i+1)%sides; bm.faces.new((a[i],a[j],b[j])); bm.faces.new((a[i],b[j],b[i]))
    bm.faces.new(L[-1]); bm.faces.new(L[0][::-1]); me=bpy.data.meshes.new('s'); bm.to_mesh(me); o=bpy.data.objects.new('s',me); bpy.context.collection.objects.link(o); o.location=p; o.rotation_euler=tilt; bv=o.modifiers.new('b','BEVEL'); bv.width=r*.05; bv.segments=1; return kit._add(o,m,smooth=False)
def rock(p,r,m,seed,s=(1,1,1)):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=5,radius=r,location=(0,0,0)); o=bpy.context.object; me=o.data; rnd=random.Random(seed); pl=[(Vector((rnd.gauss(0,1),rnd.gauss(0,1),rnd.gauss(0,1))).normalized(),r*rnd.uniform(.55,.85)) for _ in range(13)]
    for v in me.vertices:
        for n,d in pl:
            k=v.co.dot(n)-d
            if k>0: v.co-=n*k*.93
        v.co+=v.co.normalized()*noise.fractal(v.co*3/r+Vector((seed,0,0)),1,2,5)*r*.07
        v.co=Vector((v.co.x*s[0],v.co.y*s[1],v.co.z*s[2]))
    o.location=p; return kit._add(o,m,smooth=True)
def go(n,h,cz=None,el=10,f=lambda:0,smp=40,wd=None):
    if W and n not in W: return
    reset(); random.seed(4); f(); rig(h); cam(h,wd,el=el,cz=cz); render(n,256,samples=smp); print(n,flush=True)
stone=lambda: mat('st','#6d7674','#20292b',rough=.55,scale=4,bump=.7,wet=.5); bone=lambda: mat('bn','bone','#5b4a33',rough=.5,scale=6,bump=.4,wet=.2)
def A(): m=ice(); spike((0,0,-.05),2.0,.3,(.05,.1,0),m,1); spike((-.32,-.1,-.05),1.15,.2,(.1,-.38,0),m,2); spike((.34,-.05,-.05),1.3,.19,(.1,.36,.4),m,3); spike((.1,-.3,-.05),.62,.14,(.4,.1,0),m,4); spike((-.12,-.3,-.05),.45,.11,(.5,-.3,0),m,5)
def B():
    m=ice(); rnd=random.Random(6)
    for i in range(11): t=(i-5)/5; spike((t*.72,rnd.uniform(-.2,.2),-.05),1.25*(1.1-abs(t)*.75)*rnd.uniform(.7,1.15),rnd.uniform(.1,.2),(rnd.uniform(-.1,.25),t*.85+rnd.uniform(-.15,.15),i),m,i+20)
def Cc():
    m=ice(); rnd=random.Random(9)
    for i in range(14): t=(i-6.5)/6.5; spike((t*1.0,rnd.uniform(-.25,.2),-.04),.55*rnd.uniform(.6,1.35),rnd.uniform(.08,.17),(rnd.uniform(-.1,.4),t*.6+rnd.uniform(-.35,.35),i),m,i+50)
def Dd(): spike((-.62,0,.5),1.3,.17,(0,1.571,0),ice(),71,5)
go('00',2.15,f=A); go('01',1.75,f=B,wd=2.3); go('02',1.1,f=Cc,wd=2.5,cz=.45); go('03',1.5,cz=.5,f=Dd,el=0)
go('04',1.5,cz=0,f=lambda: rock((0,0,0),.62,stone(),3)); go('05',1.5,cz=0,f=lambda: rock((0,0,0),.62,stone(),8,(1.1,.8,.75)))
def slab():
    m=stone(); o=rock((0,0,.55),.75,m,12,(.75,.32,1.15)); o.rotation_euler=(.1,.28,.3); o=rock((-.5,-.1,.2),.42,m,14,(.8,.5,1)); o.rotation_euler=(.1,-.5,.3); rock((.5,-.2,.08),.25,m,15); rock((-.1,-.35,.03),.18,m,16)
go('06',1.7,f=slab)
def clus():
    m=stone(); rnd=random.Random(2)
    for i in range(12): rock((rnd.uniform(-.75,.75),rnd.uniform(-.3,.3),rnd.uniform(-.6,.6)),rnd.uniform(.06,.2),m,i+30)
go('07',1.7,cz=0,f=clus)
def long(): b=bone(); fuse([tube([(-.55,0,0),(-.2,0,.05),(.2,0,.03),(.55,0,0)],[.09,.065,.065,.09]),ball((-.6,0,.08),.12),ball((-.6,0,-.07),.11),ball((.6,0,.08),.11),ball((.6,0,-.07),.12)],b,.018,5,.025,5)
def rib(): b=bone(); fuse([tube([(-.6,0,-.25),(-.45,0,.2),(0,0,.42),(.45,0,.25),(.66,0,-.2)],[.075,.075,.07,.055,.012])],b,.016,3,.02,6)
def vert(): b=bone(); fuse([ball((0,0,0),.24,s=(1,.8,.8)),tube([(0,0,.1),(.02,0,.62)],[.1,.04]),tube([(.1,0,0),(.55,0,.18)],[.09,.035]),tube([(-.1,0,0),(-.55,0,.14)],[.09,.035]),ball((0,-.1,-.22),.17)],b,.018,5,.03,6)
def plank():
    m=mat('w','wood','#1a1410',rough=.6,scale=9,bump=.9,wet=.4); bpy.ops.mesh.primitive_cube_add(size=1); o=bpy.context.object; o.scale=(1.25,.1,.22); bpy.ops.object.transform_apply(scale=True); s=o.modifiers.new('s','SUBSURF'); s.subdivision_type='SIMPLE'; s.levels=6; bpy.ops.object.modifier_apply(modifier='s')
    for v in o.data.vertices: k=abs(v.co.x); n=noise.noise(Vector((v.co.z*22,v.co.y*9,3))); v.co.x*=1+(n*.32 if k>.35 else 0); v.co.z+=noise.noise(Vector((v.co.x*2,v.co.z*14,1)))*.03; v.co.y+=noise.noise(Vector((v.co.x*1.5,v.co.z*30,7)))*.03
    kit._add(o,m); [ball((x,-.06,.03),.035,mat('i','iron','rust',metal=.8),seg=12) for x in(-.35,.3)]
go('08',1.5,cz=0,f=long,el=0); go('09',1.5,cz=0,f=rib,el=0); go('10',1.5,cz=.1,f=vert,el=0); go('11',1.5,cz=0,f=plank,el=0)
def arrow():
    w=mat('w','wood','#1a1410',scale=9); tube([(-.62,0,0),(.45,0,0)],.028,w); ir=mat('i','#9fb0b4','#39454a',metal=.9,rough=.3); o=spike((.36,0,0),.36,.1,(0,1.571,0),ir,3,4); o.scale=(1,.35,1); f=mat('f','#c9d6cf','#31565a',rough=.8)
    for k in range(3):
        a=k*2.094+.5
        for i in range(7): x=-.64+i*.04; tube([(x,0,0),(x-.09,math.cos(a)*.1,math.sin(a)*.1)],[.012,.006],f)
    tube([(.32,0,0),(.4,0,0)],.04,mat('r','#c9a36a',scale=20))
def knife():
    ir=mat('i','#b7c4c0','#2c3b36',metal=.85,rough=.28,scale=5); o=spike((-.05,0,0),.72,.13,(0,1.571,0),ir,5,4); o.scale=(1,.22,1); tube([(-.62,0,0),(-.1,0,0)],.05,mat('l','leather',scale=20)); tube([(-.08,0,-.14),(-.06,0,.14)],.035,ir); ball((-.64,0,0),.07,ir); g=glow('#9be36b',3)
    for x,z,r in((.2,-.09,.03),(.32,.05,.025),(.1,.08,.022),(.42,-.03,.018)): ball((x,-.04,z),r,g,seg=12)
def coal():
    m=mat('c','#5a2a1c','#0c0807',rough=.8,scale=5,bump=.9); N=m.node_tree.nodes; K=m.node_tree.links; p=N['Principled BSDF']; v=N.new('ShaderNodeTexVoronoi'); v.feature='DISTANCE_TO_EDGE'; v.inputs['Scale'].default_value=3.4; tc=N.new('ShaderNodeTexCoord'); K.new(tc.outputs['Object'],v.inputs['Vector']); r=N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color=(1,.42,.06,1); r.color_ramp.elements[1].position=.11; r.color_ramp.elements[1].color=(0,0,0,1); K.new(v.outputs['Distance'],r.inputs[0]); K.new(r.outputs[0],p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value=9; rock((0,0,0),.6,m,4)
def lance():
    m=ice(); spike((-.78,0,0),1.62,.24,(0,1.571,0),m,81,6); spike((-.7,-.1,.08),.8,.13,(0,1.35,0),m,82,5); spike((-.7,-.1,-.08),.7,.12,(0,1.78,0),m,83,5); spike((-.72,.1,.14),.5,.09,(0,1.1,0),m,84,5); spike((-.72,.1,-.14),.45,.09,(0,2.05,0),m,85,5)
go('12',1.3,cz=0,f=arrow,el=0); go('13',1.5,cz=0,f=knife,el=0); go('14',1.5,cz=0,f=coal); go('15',1.8,cz=0,f=lance,el=0)
import numpy as np
from PIL import Image
d=kit.OUT+'/'; im=[Image.open(f'{d}{i:02d}.png').convert('RGBA') for i in range(16)]; o=Image.new('RGBA',(1024,1024))
for i,x in enumerate(im): 
    a=np.asarray(x).astype(np.float32); a[:2]=0;a[-2:]=0;a[:,:2]=0;a[:,-2:]=0; o.paste(Image.fromarray(a.astype('uint8')),(i%4*256,i//4*256))
o.save('/home/claude/gravetide/assets/fx/props.webp',quality=88,method=6); b=Image.new('RGBA',(1024,1024),(24,64,68,255)); b.alpha_composite(o); b.save('/home/claude/studio/fx/raw/props.png')
