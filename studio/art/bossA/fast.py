import bpy,bmesh,math,numpy as np,random
from mathutils import Vector,Matrix,Euler
_S={}
def scratch():
    if 's' not in _S or _S['s'] not in list(bpy.data.scenes): _S['s']=bpy.data.scenes.new('scratch')
    return _S['s']
def link(o): bpy.context.scene.collection.objects.link(o)
def evalmesh(o,extra=()):
    s=scratch(); s.collection.objects.link(o); [s.collection.objects.link(e) for e in extra]; vl=s.view_layers[0]; vl.update(); me=bpy.data.meshes.new_from_object(o.evaluated_get(vl.depsgraph)); s.collection.objects.unlink(o); [s.collection.objects.unlink(e) for e in extra]; return me
def grid2(nu,nv,fn,closeu=True):
    pass
_ballc={}
def ball(p,r,m=None,s=(1,1,1),rot=(0,0,0),seg=32,mesh=None):
    k=seg
    if k not in _ballc:
        n=max(5,k//2); v=[(0,0,1)]+[(math.sin(math.pi*i/n)*math.cos(2*math.pi*j/k),math.sin(math.pi*i/n)*math.sin(2*math.pi*j/k),math.cos(math.pi*i/n)) for i in range(1,n) for j in range(k)]+[(0,0,-1)]
        f=[(0,1+j,1+(j+1)%k) for j in range(k)]+[(1+i*k+j,1+(i+1)*k+j,1+(i+1)*k+(j+1)%k,1+i*k+(j+1)%k) for i in range(n-2) for j in range(k)]+[(len(v)-1,1+(n-2)*k+(j+1)%k,1+(n-2)*k+j) for j in range(k)]; _ballc[k]=(np.array(v),f)
    v,f=_ballc[k]; X=v*np.array(s)*r
    if any(rot): X=X@np.array(Euler(rot).to_matrix()).T
    o=mesh(X,f,m); o.matrix_basis=Matrix.Translation(p); return o
_tor={}
def torus(R,r,m,M=None,ns=36,nt=10,mesh=None):
    v=[((R+r*math.cos(b))*math.cos(a),(R+r*math.cos(b))*math.sin(a),r*math.sin(b)) for a in np.linspace(0,2*math.pi,ns,False) for b in np.linspace(0,2*math.pi,nt,False)]
    o=mesh(v,[(i*nt+j,((i+1)%ns)*nt+j,((i+1)%ns)*nt+(j+1)%nt,i*nt+(j+1)%nt) for i in range(ns) for j in range(nt)],m)
    if M is not None: o.matrix_basis=M
    return o
def fuse(objs,m=None,voxel=.03,smooth=6,disp=0,dscale=3,seed=0,ridge=False,mesh=None,rough=None):
    V=[];F=[];b=0
    for o in objs:
        me=o.data; n=len(me.vertices); c=np.empty(n*3); me.vertices.foreach_get('co',c); M=np.array(o.matrix_basis); V.append(c.reshape(-1,3)@M[:3,:3].T+M[:3,3]); F+=[tuple(b+i for i in p.vertices) for p in me.polygons]; b+=n; bpy.data.objects.remove(o)
    o=mesh(np.vstack(V),F,None); bpy.context.scene.collection.objects.unlink(o) if o.name in bpy.context.scene.collection.objects else [c.objects.unlink(o) for c in o.users_collection]
    r=o.modifiers.new('r','REMESH'); r.mode='VOXEL'; r.voxel_size=voxel
    if smooth: s=o.modifiers.new('s','SMOOTH'); s.factor=.5; s.iterations=smooth
    me=evalmesh(o); o.modifiers.clear(); o.data=me
    if disp: rough(o,disp,dscale,seed,ridge)
    me.materials.clear(); m and me.materials.append(m); me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); link(o); return o
def cutball(o,b):
    k=o.modifiers.new('b','BOOLEAN'); k.operation='DIFFERENCE'; k.object=b; k.solver='EXACT'
    for x in (o,b): [c.objects.unlink(x) for c in list(x.users_collection)]
    me=evalmesh(o,(b,)); o.modifiers.clear(); mt=list(o.data.materials); o.data=me; me.materials.clear(); [me.materials.append(q) for q in mt]; me.polygons.foreach_set('material_index',[0]*len(me.polygons)); me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); link(o); bpy.data.objects.remove(b)
