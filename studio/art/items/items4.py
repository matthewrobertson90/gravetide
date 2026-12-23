from lib import *
from mathutils import Matrix
def place(o,q,p): m=(q.to_matrix() if hasattr(q,'to_matrix') else q).to_4x4(); m.translation=Vector(p); o.data.transform(m); return o
def glove():
    L=start(); st,go,le=L['steel'],L['gold'],L['dleather']
    # back of a gauntlet, fingers spread like a claw
    skin([ball((0,.05,.05),.42,s=(1,.55,1.05)),tube([(0,.05,-.2),(0,.05,-.7)],[.33,.3])],le,.03,5)
    hand=[(-.36,-.12),(-.4,.2),(-.3,.42),(0,.5),(.3,.44),(.4,.2),(.34,-.14),(0,-.22)]; o=plate(hand,st,.13,.1,smooth=6); xf(o,(0,-.17,0))
    for i in range(3): p=plate([(-.3+.03*i,-.05),(0,-.13),(.3-.03*i,-.05),(.32-.03*i,.08),(0,.02),(-.32+.03*i,.08)],st,.06,.04,smooth=4); xf(p,(0,-.29,.1+i*.12))
    for x,ang,l,z in((-.32,-.24,.92,.4),(-.11,-.07,1.06,.48),(.11,.09,1.02,.48),(.32,.27,.84,.4)):
        b=Vector((x,-.1,z)); d=Vector((math.sin(ang),-.12,math.cos(ang))); ln=l/3
        for j in range(3):
            d=(d+Vector((0,-.16*j,0))).normalized(); e=b+d*ln*(1.05-.12*j); w=.125-.016*j; tube([b,e],[w*.9,w*.8],le)
            s=shell([(-.02,w*1.15,w*1.05,0),(ln*.45,w*1.2,w*1.15,0),(ln*.95-.06*j,w*.98,w*.95,0),(ln*1.02-.06*j,w*.7,w*.7,0)],st,arc=(-pi*1.08,.08*pi),seg=20,th=.03,ang=50)
            Y=Vector((0,1,0)); Y=(Y-d*Y.dot(d)).normalized(); X=Y.cross(d); q=Matrix((X,Y,d)).transposed(); place(s,q,b); place(torus((0,0,0),w*1.12,.022,go,seg=24),q,b); b=e
        tube([b,b+d*.12+Vector((0,-.05,0)),b+d*.24+Vector((0,-.17,0))],[.085,.06,.006],L['bone'],10); lathe([(.1,0),(.08,.06),(.0,.2)],go,6,Vector((x*1.02,-.27,z-.01)),(pi/2-.4,0,0))
    b=Vector((-.36,-.1,-.02))
    for j in range(2):
        d=Vector((-.75+.35*j,-.35,.62+.2*j)).normalized(); e=b+d*.36; w=.14-.02*j; tube([b,e],[w,w*.85],st); place(torus((0,0,0),w*1.02,.024,go,seg=24),d.to_track_quat('Z','Y'),b); b=e
    tube([b,b+Vector((-.04,-.08,.12)),b+Vector((-.03,-.18,.2))],[.09,.06,.006],L['bone'],10)
    # flared cuff with a gold wave rim
    shell([(-1.3,.56,.5,.05),(-1.0,.5,.44,.05),(-.65,.4,.34,.05),(-.35,.36,.3,.05),(-.22,.4,.33,.04)],st,th=.045,seg=80); torus((0,.05,-1.3),.57,.05,go,s=(1,.9,1)); torus((0,.05,-.33),.385,.04,go,s=(1,.86,1)); ball((0,.05,-1.28),.5,L['void'],s=(1,.85,.2))
    for i in range(3): z=-.62-.2*i; tube([(-.44-.03*i,-.12,z+.13),(-.2,-.33-.03*i,z+.03),(0,-.38-.035*i,z-.08),(.2,-.33-.03*i,z+.03),(.44+.03*i,-.12,z+.13)],[.012,.026,.034,.026,.012],go,8)
    ball((0,-.36,.05),.12,gemmat('#ffe0d6','#ff6b57','#7a1420',g=2),s=(1,.5,1.25),seg=12); torus((0,-.34,.05),.14,.03,go,(pi/2,0,0),(1,1,1.2))
    barnacles((.27,-.3,-.95),.16,9,L['barn'],(.4,-1,.1),.06,3); salt((-.28,-.34,-1.1),.12,9,L['salt'],.034,2); weed([(.32,-.25,-.4),(.44,-.36,-.6),(.34,-.4,-.85),(.5,-.42,-1.1)],.07,L['kelp'],2)
    return (.06,.2,.32)
def oneboot(L,dy=0,dx=0,full=True):
    """side view boot, toe to the left (-X)"""
    le,ir,go=L['leather'],L['iron'],L['gold']; n0={o.name for o in bpy.context.scene.objects}
    skin([tube([(.28,0,.95),(.26,0,.4),(.22,0,-.1),(.2,0,-.55)],[.36,.31,.25,.27]),tube([(.3,0,-.6),(-.1,0,-.62),(-.5,0,-.72),(-.78,0,-.78)],[.25,.25,.22,.13]),ball((.34,0,-.66),.25)],le,.028,6)
    plate([(-1.0,.0),(-.95,.09),(-.6,.13),(-.1,.11),(.55,.13),(.62,.02),(.58,-.14),(.3,-.14),(.24,-.03),(-.2,-.01),(-.7,-.06)],L['dleather'],.25,.05,smooth=5,flat=.2,p=(0,0,-.92))
    toe=skin([tube([(-.32,0,-.62),(-.62,0,-.72),(-1.02,0,-.82)],[.3,.26,.05]),ball((-.45,0,-.8),.2,s=(1.5,1.2,.5))],None,.028,5); toe.data.materials.clear(); toe.data.materials.append(ir); [setattr(v.co,'z',max(v.co.z,-.86)) for v in toe.data.vertices]; sharp(toe,50)
    for i in range(3): tube([(-.3-.17*i,-.27+.03*i,-.8),(-.27-.17*i,-.24+.03*i,-.5-.06*i),(-.25-.17*i,0,-.33-.09*i),(-.27-.17*i,.24-.03*i,-.5-.06*i),(-.3-.17*i,.27-.03*i,-.8)],.03,go,8)
    g=shell([(-.42,.31,.31,0),(-.1,.33,.33,0),(.35,.38,.38,0),(.78,.43,.42,0),(1.0,.36,.36,0)],ir,arc=(pi*.62,pi*1.38),seg=40,th=.045); xf(g,(.24,0,.02))
    tube([(math.cos(a)*r+.24,math.sin(a)*r,z+.02) for z,r,a in((-.42,.35,1.38*pi),(-.1,.37,1.38*pi),(.35,.42,1.38*pi),(.78,.47,1.38*pi),(1.0,.4,1.36*pi),(1.1,.42,pi*1.2),(1.16,.42,pi))],.034,go,10)
    tube([(-.2,0,-.38),(-.13,0,-.08),(-.18,0,.4),(-.22,0,.85),(-.2,0,1.12)],[.03,.05,.055,.07,.02],go,8)
    ball((.0,-.4,.66),.1,gemmat('#eafff6','#5fe0b7','#0c5f58',g=2),s=(1,.6,1.2),seg=12); torus((.0,-.385,.66),.12,.028,go,(pi/2,0,.1),(1,1,1.2))
    for z,r in((.3,.36),(-.02,.32),(-.32,.3)):
        lathe([(r-.03,-.06),(r+.015,-.06),(r+.02,.06),(r-.03,.06)],L['dleather'],48,(.25,0,z),(0,.06,0)); b=plate([(-.09,-.1),(.09,-.1),(.09,.1),(-.09,.1)],go,.03,.022,holes=[[(-.05,-.055),(.05,-.055),(.05,.055),(-.05,.055)]]); xf(b,(.32,-r-.04,z),(0,.06,.2)); rivet((.5,-r*.72-.03,z-.01),.028,go,(.6,-.8,0))
    cl=M('cuff','#cdbf9c','#7a6b50',0,.8,'#fff3d8',.6,kind='cloth',bump=.7,scale=6); o=cloth([(1.2,.36),(1.24,.46),(1.08,.5),(.86,.48)],cl,11,.03,.3,3,sy=1,seg=90,rows=24); o.modifiers[0].thickness=.04; act(o); bpy.ops.object.modifier_apply(modifier=o.modifiers[0].name); xf(o,(.29,0,0)); ball((.29,0,1.2),.36,L['void'],s=(1,1,.18))
    f=plate([(0,-.3),(.12,-.2),(.42,.02),(.2,.02),(.5,.34),(.2,.24),(.42,.62),(.0,.35)],M('fin','#e0402f','#7e1a1c',0,.5,'#ff8a70',.4,bump=.6,scale=7,sss=.15,wet=.4),.03,.025); xf(f,(.5,0,-.3))
    if full: barnacles((-.6,-.22,-.7),.14,8,L['barn'],(-.2,-1,.4),.055,3); salt((.3,-.27,-.72),.14,10,L['salt'],.035,2); weed([(.12,-.4,.4),(.0,-.44,.1),(.12,-.36,-.2),(-.02,-.38,-.5)],.075,L['kelp'],2)
    return xf([o for o in bpy.context.scene.objects if o.name not in n0 and o.type=='MESH'],(dx,dy,0))
def boot():
    L=start(); oneboot(L,.62,.52,False); oneboot(L); return (.14,.0,.42)
def belt():
    L=start(); le=L['leather']
    lathe([(.93,-.24),(1.0,-.25),(1.03,-.2),(1.04,0),(1.03,.2),(1.0,.25),(.93,.24)],le,128,s=(1,.8,1))
    for z in(-.19,.19):
        for i in range(48): a=2*pi*i/48; tube([(math.cos(a-.022)*1.045,math.sin(a-.022)*.836,z),(math.cos(a+.022)*1.045,math.sin(a+.022)*.836,z)],.014,L['rope'],6)
        torus((0,0,z*1.3),1.02,.028,L['bronze'],s=(1,.8,1))
    for i in range(15):
        a=-pi/2+(i-7)*.4
        if abs(i-7)<1: continue
        o=lathe([(.13,0),(.14,.03),(.08,.07),(.0,.09)],L['gold'] if i%2 else L['iron'],8 if i%2 else 20); place(o,Vector((math.cos(a),math.sin(a)*1.25,0)).normalized().to_track_quat('Z','Y'),(math.cos(a)*1.03,math.sin(a)*.83,0))
    # great buckle: a drowned face in a ring of tentacles
    y=-.86; lathe([(.4,-.03),(.43,.0),(.42,.07),(.34,.1),(.3,.05),(.0,.04)],L['gold'],64,(0,y,0),(pi/2,0,0)); skull(L,(0,y-.13,.04),.24,L['bone'],lum('#35e0cf',3))
    for i in range(12): a=2*pi*i/12+.1; tube([(math.cos(a)*.38,y-.05,math.sin(a)*.38),(math.cos(a+.12)*.5,y-.07,math.sin(a+.12)*.5),(math.cos(a+.34)*.55,y-.06,math.sin(a+.34)*.55),(math.cos(a+.42)*.47,y-.08,math.sin(a+.42)*.47)],[.055,.045,.03,.01],L['gold'],8)
    chain([(-.42,y+.02,-.2),(-.62,y-.02,-.62),(-.85,y+.2,-.25)],.17,L['iron'],.03); chain([(.4,y+.02,-.2),(.66,y,-.7),(.92,y+.3,-.22)],.17,L['iron'],.03)
    for x,yy,c in((.52,-.86,'#ff6b57'),(.76,-.72,'#5fe0b7')): lathe([(.0,-.62),(.08,-.61),(.1,-.54),(.1,-.3),(.05,-.22),(.05,-.14)],lum(c,1.5),20,(x,yy,-.12)); lathe([(.045,-.14),(.06,-.13),(.05,-.03),(0,-.02)],L['wood'],14,(x,yy,-.12)); torus((x,yy,-.36),.05,.02,L['gold']); torus((x,yy,-.64),.105,.02,L['gold'])
    skin([ball((-.8,-.62,-.42),.21,s=(1,.7,1.05)),ball((-.8,-.62,-.25),.16,s=(1.1,.7,.6))],L['dleather'],.025,5,.02,6); torus((-.8,-.62,-.27),.17,.028,L['rope'],s=(1.05,.75,1))
    barnacles((-.35,-.86,.1),.1,6,L['barn'],(-.2,-1,.2),.05,3); salt((.36,-.88,.16),.1,8,L['salt'],.032,2)
    return (.42,.06,.22)
from items2 import skull
def amulet():
    L=start(); go=L['gold']
    chain([(-.12,0,.36),(-.5,.02,.42),(-.8,.1,.62),(-.62,.3,.92),(0,.36,1.02),(.62,.3,.92),(.8,.1,.62),(.5,.02,.42),(.12,0,.36)],.24,go,.044)
    for x,z in((-.72,.54),(.72,.54)): ball((x,-.02,z),.1,L['pearl'],seg=24); torus((x,-.02,z),.09,.025,go,(0,.6*(1 if x<0 else -1),0))
    for k in(-1,1): tube([(0,0,.3),(k*.42,0,.22),(k*.66,0,-.18),(k*.52,0,-.62),(k*.16,0,-.86)],[.05,.11,.13,.1,.02],go)
    torus((0,0,.33),.11,.05,go,(pi/2,0,0)); lathe([(.36,-.02),(.44,0),(.45,.08),(.38,.12)],go,48,(0,.03,-.26),(pi/2,0,0),(1,1,1.1))
    gemcut('round',gemmat('#ffd9cc','#ff4f3f','#6a0a1c',g=2.4),.42,.32,.55,8,p=(0,-.06,-.26),s=(1,1,1.1),rand=.55); light((0,-.6,-.26),1.2,'#ff6b57')
    for i in range(14): a=2*pi*i/14; ball((math.cos(a)*.45,-.05,-.26+math.sin(a)*.49),.04,go,seg=12)
    for k in(-1,1): tube([(k*.46,-.04,-.6),(k*.6,-.05,-.82),(k*.52,-.05,-1.1)],[.08,.06,.01],L['coral']); tube([(k*.56,-.04,-.78),(k*.78,-.03,-.86),(k*.84,-.03,-1.0)],[.05,.035,.01],L['coral'])
    for x,l in((0,.62),(-.24,.44),(.24,.44)): torus((x,-.02,-.84 if x==0 else -.78),.05,.02,go,(pi/2,0,0)); tube([(x,-.02,-.9),(x*1.1,-.05,-.9-l*.5),(x*1.15+.03,-.02,-.9-l)],[.075,.07,.008],L['bone']); torus((x,-.02,-.92),.075,.022,go)
    barnacles((-.6,-.1,-.1),.12,7,L['barn'],(-.3,-1,0),.055,3); salt((.46,-.1,.12),.1,9,L['salt'],.034,2)
    return (.12,.0,.3)
def gem():
    L=start(); m=gemmat('#d8fff8','#1a8f9c','#06283c',g=1.2)
    # opal fire: red, blue and green flashes inside one stone, since the red, blue and green jewels share it
    N=m.node_tree.nodes; K=m.node_tree.links; p=N.get('Principled BSDF'); tc=N.new('ShaderNodeTexCoord'); no=N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=1.0; no.inputs['Distortion'].default_value=1.0; K.new(tc.outputs['Object'],no.inputs[0]); a=N.new('ShaderNodeAttribute'); a.attribute_name='fv'; ad=N.new('ShaderNodeMath'); ad.operation='MULTIPLY_ADD'; K.new(a.outputs['Fac'],ad.inputs[0]); ad.inputs[1].default_value=.22; K.new(no.outputs['Fac'],ad.inputs[2]); r=N.new('ShaderNodeValToRGB'); E=r.color_ramp.elements; E[0].position=.42; E[0].color=rgb('#1230c8'); E[1].position=.78; E[1].color=rgb('#f0142c')
    for q,c in((.5,'#0f86e6'),(.57,'#10c878'),(.64,'#e23cc0'),(.71,'#ff4a5a')): e=E.new(q); e.color=rgb(c)
    K.new(ad.outputs[0],r.inputs[0]); mx=N.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=1; K.new(r.outputs[0],mx.inputs[6]); br=N.new('ShaderNodeMapRange'); K.new(a.outputs['Fac'],br.inputs[0]); br.inputs[3].default_value=-.02; br.inputs[4].default_value=.95; br.clamp=False; K.new(br.outputs[0],mx.inputs[7]); old=p.inputs['Base Color'].links[0].from_socket; m2=N.new('ShaderNodeMix'); m2.data_type='RGBA'; m2.inputs[0].default_value=.4; K.new(old,m2.inputs[6]); K.new(mx.outputs[2],m2.inputs[7]); K.new(m2.outputs[2],p.inputs['Base Color']); K.new(m2.outputs[2],p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value=.35; p.inputs['Coat Weight'].default_value=.45
    gemcut('cushion',m,.86,.62,.5,8,rand=.6,seed=3,s=(1.08,1,1.08))
    for i in range(4): a=pi/4+i*pi/2; c,s=math.cos(a),math.sin(a); tube([(c*.45,.72,s*.45),(c*.9,.45,s*.9),(c*1.09,.05,s*1.09),(c*1.02,-.24,s*1.02),(c*.82,-.36,s*.82)],[.1,.12,.12,.085,.02],L['bronze'])
    sq=lambda a:(abs(math.cos(a))**3.2+abs(math.sin(a))**3.2)**(-1/3.2)*.93; tube([(math.cos(a)*sq(a),.1,math.sin(a)*sq(a)) for a in np.linspace(0,2*pi,48)],.055,L['gold'],10)
    salt((-.62,-.06,-.8),.26,20,L['salt'],.075,2,(-.3,-1,-.4)); salt((.86,-.02,.4),.16,10,L['salt'],.055,4,(.5,-1,.2)); barnacles((.55,.0,-.92),.18,7,L['barn'],(.3,-1,-.6),.075,3)
    return (.16,.12,.3)
ALL=dict(glove=glove,boot=boot,belt=belt,amulet=amulet,gem=gem)
