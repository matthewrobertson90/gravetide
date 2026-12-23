from kit import *
reset(); rnd=random.Random(3)
skin=mat('skin','flesh','rot',rough=.55,sss=.15,wet=.5,scale=5,bump=.5); bone=mat('bone','bone','#5b4a33',rough=.5,scale=7); cl=mat('cloth','cloth','#0e1519',rough=.9,scale=9,bump=.6); iron=mat('iron','iron','rust',rough=.45,metal=.8,scale=8); barn=mat('barn','barn','deep',rough=.8,scale=14)
# torso, hunched; ribs show through torn cloth
body=fuse([ball((0,.05,1.25),.33,s=(1.1,.75,1.15)),ball((0,-.02,.92),.24,s=(1,.8,1)),tube([(-.42,.02,1.45),(0,.12,1.55),(.42,.02,1.45)],[.14,.2,.14]),tube([(0,.05,1.5),(0,-.12,1.72)],[.12,.1])],skin,.025,8,.03,4)
for s in (-1,1):
    fuse([tube([(s*.42,.02,1.45),(s*.6,-.1,1.12),(s*(.52+.1*(s>0)),-.42,.9+.25*(s>0))],[.12,.075,.055]),ball((s*(.52+.1*(s>0)),-.44,.88+.25*(s>0)),.075)],skin,.018,5,.02,7,s+2)
    for k in range(4): a=(k-1.5)*.045; b=Vector((s*(.52+.1*(s>0))+a,-.47,.87+.25*(s>0))); tube([b,b+Vector((a*.5,-.1,-.04)),b+Vector((a*.7,-.14,-.15))],[.022,.018,.008],bone)
    for i in range(5): z=1.42-i*.095; tube([(0,-.27-.01*i,z),(s*.2,-.27,z+.01),(s*.34,-.08,z+.05)],[.018,.024,.02],bone)
    fuse([tube([(s*.15,.02,.85),(s*.2,-.08,.45),(s*.2,.02,.08)],[.13,.085,.06]),ball((s*.21,-.08,.05),.09,s=(.8,1.6,.55))],skin,.02,5,.02,6)
# skull
sk=fuse([ball((0,-.24,1.9),.215,s=(.92,1.05,1)),ball((0,-.36,1.75),.13,s=(.95,.8,.8)),ball((0,-.36,1.66),.09,s=(1.1,.8,.5))],None,.012,4,.012,9); 
def cut(o,p,r,s=(1,1,1)):
    b=ball(p,r,s=s); m=o.modifiers.new('b','BOOLEAN'); m.operation='DIFFERENCE'; m.object=b; m.solver='EXACT'; bpy.context.view_layer.objects.active=o; bpy.ops.object.modifier_apply(modifier='b'); bpy.data.objects.remove(b)
for s in (-1,1): cut(sk,(s*.085,-.46,1.86),.062,(1,1.2,.9))
cut(sk,(0,-.49,1.765),.03,(.8,1,1.3)); cut(sk,(0,-.47,1.685),.05,(1.8,1,.3)); _ = sk.data.materials.append(bone)
for f in sk.data.polygons: f.material_index=0; f.use_smooth=True
for s in (-1,1): ball((s*.085,-.42,1.86),.022,glow('#6ff0ff',30)); pt((s*.085,-.52,1.86),.6,'#6ff0ff')
for i in range(7): ball(((i-3)*.026,-.455,1.71),.013,bone,s=(.8,.7,1.5),seg=12)
cloth([(1.62,.2),(1.5,.46),(1.2,.42),(.95,.36)],cl,9,.05,.5,3,sy=.75); cloth([(.98,.27),(.7,.36),(.38,.44)],cl,12,.07,.6,5)
ball((-.45,.02,1.5),.17,iron,s=(1.1,1,.75)); 
for i in range(26): a=rnd.random()*6.3; p=(-.45+math.cos(a)*.16*rnd.random(),-.05+math.sin(a)*.16,1.56+rnd.random()*.08); ball(p,.02+rnd.random()*.028,barn,s=(1,1,.8),seg=10)
rig(2.1); cam(2.25); render('husk_test',512)
