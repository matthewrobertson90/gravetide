"""Blender: the nine letters as salt-worn stone under the house light. python3 word_render.py <width px> <samples>"""
import sys,os; H=os.path.dirname(os.path.abspath(__file__)); R=H+'/../../../'; sys.path[:0]=[R+'studio',R+'studio/ui/type',H]
import numpy as np; from shapely import affinity as A; import logo,stone
from kit import *
px=int(sys.argv[1]); sm=int(sys.argv[2]); WL=.431; VOX=.0068 if px>1200 else .013
def obj(v,q,m):
    me=bpy.data.meshes.new('s'); me.from_pydata(v.tolist(),[],q[:,::-1].tolist()); me.update(); me.polygons.foreach_set('use_smooth',np.ones(len(q),bool)); o=bpy.data.objects.new('s',me); bpy.context.collection.objects.link(o); me.materials.append(m); return o
def stonemat(wl=WL,k=1.,pale=('#e2e1d6','#a9aba2'),salt=1.):
    """pale stone; darker and slicker where the tide has been, with a dry salt line at the top of it"""
    m=bpy.data.materials.new('stone'); m.use_nodes=True; N=m.node_tree.nodes; L=m.node_tree.links; p=N['Principled BSDF']; g=N.new('ShaderNodeNewGeometry')
    def nz(sc,det=8,vec=None,r=.62): n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=sc/k; n.inputs['Detail'].default_value=det; n.inputs['Roughness'].default_value=r; L.new(vec or g.outputs['Position'],n.inputs['Vector']); return n.outputs['Fac']
    def ma(op,a,b=None,c=None,cl=False):
        n=N.new('ShaderNodeMath'); n.operation=op; n.use_clamp=cl
        for i,x in enumerate((a,b,c)):
            if x is None: continue
            if isinstance(x,(int,float)): n.inputs[i].default_value=x
            else: L.new(x,n.inputs[i])
        return n.outputs[0]
    def step(x,a,b): n=N.new('ShaderNodeMapRange'); n.interpolation_type='SMOOTHSTEP'; n.inputs[1].default_value=a; n.inputs[2].default_value=b; L.new(x,n.inputs[0]); return n.outputs[0]
    def mix(f,a,b,mode='MIX'):
        n=N.new('ShaderNodeMix'); n.data_type='RGBA'; n.blend_type=mode
        if isinstance(f,(int,float)): n.inputs[0].default_value=f
        else: L.new(f,n.inputs[0])
        for i,x in ((6,a),(7,b)):
            if isinstance(x,str): n.inputs[i].default_value=rgb(x)
            else: L.new(x,n.inputs[i])
        return n.outputs[2]
    sep=N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Position'],sep.inputs[0]); z=ma('MULTIPLY',ma('SUBTRACT',sep.outputs[2],wl),1/k)
    st=N.new('ShaderNodeMapping'); st.inputs['Scale'].default_value=(1,1,.16); L.new(g.outputs['Position'],st.inputs[0]); run=nz(9,6,st.outputs[0])
    col=mix(step(nz(3.2),.36,.66),pale[1],pale[0]); col=mix(ma('MULTIPLY',step(nz(26,5),.50,.72),.45),col,'#7e7a70'); col=mix(ma('MULTIPLY',step(run,.52,.72),.42),col,'#6d7371')
    pt_=step(g.outputs['Pointiness'],.49,.56); col=mix(ma('MULTIPLY',pt_,.55),col,'#efe7d6'); cv=step(g.outputs['Pointiness'],.49,.44); col=mix(ma('MULTIPLY',cv,.7),col,'#4c4b48')
    lev=ma('ADD',z,ma('MULTIPLY',ma('SUBTRACT',nz(5,6),.5),.22)); wetk=step(lev,.30,.04); col=mix(ma('MULTIPLY',wetk,.80),col,'#2f3b3b')
    band=ma('MULTIPLY',step(lev,.17,.23),step(lev,.33,.24)); sal=ma('MULTIPLY',ma('MULTIPLY',band,step(nz(44,5),.47,.60)),salt,cl=True); col=mix(ma('MULTIPLY',sal,.9),col,'#fbf7ee')
    L.new(col,p.inputs['Base Color']); L.new(ma('SUBTRACT',.78,ma('MULTIPLY',wetk,.46)),p.inputs['Roughness']); L.new(ma('MULTIPLY',wetk,.5),p.inputs['Coat Weight']); p.inputs['Coat Roughness'].default_value=.12
    h=ma('ADD',ma('MULTIPLY',nz(34,8),.7),ma('MULTIPLY',nz(110,4),.25)); h=ma('ADD',h,ma('MULTIPLY',sal,.5)); b=N.new('ShaderNodeBump'); b.inputs['Strength'].default_value=.55; b.inputs['Distance'].default_value=.018*k; L.new(h,b.inputs['Height']); L.new(b.outputs[0],p.inputs['Normal']); return m
def barnacle(p,r,seed,m,dark):
    """a small ribbed cone with an open top, facing the camera"""
    rnd=random.Random(seed); n=36; bm=bmesh.new(); prof=[(1,0),(.93,.22),(.78,.5),(.6,.74),(.42,.88),(.30,.84),(.22,.5)]; ph=rnd.random()*6; rows=[]
    for q,h in prof: rows.append([bm.verts.new((p[0]+r*q*math.cos(t)*(1+.09*abs(math.sin(t*3.5+ph))*(q>.45))*1.06,p[1]-h*r*.95,p[2]+r*q*math.sin(t)*(1+.09*abs(math.sin(t*3.5+ph))*(q>.45)))) for t in [i/n*math.tau for i in range(n)]])
    for a,b in zip(rows,rows[1:]):
        for j in range(n): bm.faces.new((a[j],a[(j+1)%n],b[(j+1)%n],b[j]))
    f=bm.faces.new(rows[-1]); me=bpy.data.meshes.new('b'); bm.normal_update(); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); o=bpy.data.objects.new('b',me); bpy.context.collection.objects.link(o); me.materials.append(m); me.materials.append(dark); me.polygons[len(me.polygons)-1].material_index=1
    for q in me.polygons: q.use_smooth=True
    return o
if __name__=='__main__':
    reset(); m=stonemat(); T=.13; X0=5.676
    for i,g in enumerate(logo.word('GRAVETIDE')): v,q=stone.solid(A.translate(A.scale(g,.001,.001,origin=(0,0)),-X0,0),VOX,T,.05,seed=i+3); obj(v,q,m)
    bm_=mat('barn','#d8d0bd','#8f8c80',rough=.7,scale=30,bump=.3,ao=False); dk=mat('dk','#1b2224',rough=.5,ao=False,bump=0)
    for x,z,r,s in ((.140,.520,.040,1),(.178,.462,.030,2),(.205,.505,.020,5),(9.985,.462,.034,4),(9.955,.500,.022,6)): barnacle((x-X0,-T+.004,z),r,s,bm_,dk)
    w=bpy.data.worlds['w'].node_tree.nodes['Background']; w.inputs[0].default_value=(.06,.12,.16,1); w.inputs[1].default_value=.32
    lamp((-7.5,-3.2,5.2),2100,'#ffdcb6',.9,(-1,0,.8)); lamp((-1,-5.5,4.5),60,'#f4efe4',3,(1,0,.7)); lamp((7.5,1.7,4.2),5200,'#9fd8e6',1.2,(1.5,0,.7)); lamp((9,-2.2,2.4),420,'#9fd8e6',1.2,(3,0,.7))
    # ortho keeps every letter square on, as a title should be
    c=bpy.data.cameras.new('c'); c.type='ORTHO'; W=12.6; c.ortho_scale=W; o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); o.location=(0,-20,.70); o.rotation_euler=(math.pi/2,0,0); bpy.context.scene.camera=o
    bpy.context.scene.view_settings.look='AgX - High Contrast'; bpy.context.scene.view_settings.exposure=.12; render('logo/word',px,int(px*1.7/W),sm)
