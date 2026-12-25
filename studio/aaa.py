"""The 6.0 look. Called once on a finished scene just before it renders: swaps the house light for a studio light
fixed to the camera, gives every surface fine grain and uneven gloss, calms painted edges and colour."""
import bpy,math,os,json
from mathutils import Vector,Matrix
P=dict(kpos=(-1.45,1.15,.62),key=92,fill=9,rim=92,rim2=46,top=44,low=2.4,world=.42,sat=.86,micro=.24,exp=.22)
# creatures and people stand at 60 to 90 px on a dark board: more fill, more edge, a third of a stop up
CREA=dict(key=94,fill=16,rim=112,rim2=56,top=42,sat=1.1,exp=.28)
# faces on cards: the light is behind them, one side of the face is lost, their own lamp does the rest
CARD=dict(key=20,kpos=(-1.75,.42,.10),fill=1.8,rim=190,rim2=105,top=22,low=.4,world=.22,sat=.95,exp=.15)
def _world(sc):
    w=bpy.data.worlds.new('aaa'); sc.world=w; w.use_nodes=True; N=w.node_tree.nodes; L=w.node_tree.links; bg=N.get('Background') or N.new('ShaderNodeBackground')
    tc=N.new('ShaderNodeTexCoord'); s=N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Generated'],s.inputs[0]); m=N.new('ShaderNodeMapRange'); m.inputs[1].default_value=-1; L.new(s.outputs['Z'],m.inputs[0]); r=N.new('ShaderNodeValToRGB'); E=r.color_ramp.elements; E[0].position=0; E[0].color=(.030,.022,.016,1); E[1].position=1; E[1].color=(.30,.40,.48,1); a=E.new(.46); a.color=(.05,.05,.05,1); a=E.new(.56); a.color=(.13,.16,.18,1); L.new(m.outputs[0],r.inputs[0]); L.new(r.outputs[0],bg.inputs[0]); bg.inputs[1].default_value=P['world']
def _mats(H):
    for m in bpy.data.materials:
        if not m.use_nodes or m.get('aaa'): continue
        m['aaa']=1; T=m.node_tree; N=T.nodes; L=T.links
        for n in list(N):
            if n.type=='VALTORGB':
                for e in n.color_ramp.elements:
                    if max(e.color[:3])>1.2 and max(e.color[:3])<1.6: e.color=(1.14,1.12,1.08,1)
        for p in [n for n in N if n.type=='BSDF_PRINCIPLED']:
            g=N.new('ShaderNodeNewGeometry'); emis=p.inputs['Emission Strength'].default_value>.3 and (p.inputs['Emission Color'].links or max(p.inputs['Emission Color'].default_value[:3])>.02)
            if p.inputs['Transmission Weight'].default_value>.3: continue
            b=p.inputs['Base Color']; h=N.new('ShaderNodeHueSaturation'); h.inputs['Saturation'].default_value=1 if emis else P['sat']; h.inputs['Value'].default_value=.96
            if b.links: L.new(b.links[0].from_socket,h.inputs['Color'])
            else: h.inputs['Color'].default_value=b.default_value
            L.new(h.outputs[0],b)
            def noi(s,d): n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=s/H; n.inputs['Detail'].default_value=d; n.inputs['Roughness'].default_value=.66; L.new(g.outputs['Position'],n.inputs['Vector']); return n.outputs['Fac']
            # uneven gloss: handled, wet and dry patches
            ro=p.inputs['Roughness']; mr=N.new('ShaderNodeMapRange'); L.new(noi(11,9),mr.inputs[0]); mr.inputs[1].default_value=.32; mr.inputs[2].default_value=.68; mr.inputs[3].default_value=-.14; mr.inputs[4].default_value=.20; ad=N.new('ShaderNodeMath'); ad.use_clamp=True; ad.operation='ADD'
            if ro.links: L.new(ro.links[0].from_socket,ad.inputs[0])
            else: ad.inputs[0].default_value=ro.default_value
            L.new(mr.outputs[0],ad.inputs[1]); L.new(ad.outputs[0],ro)
            # fine grain on top of the sculpted form
            bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=P['micro']; bp.inputs['Distance'].default_value=.006*H; L.new(noi(95,10),bp.inputs['Height']); nn=p.inputs['Normal']
            if nn.links: L.new(nn.links[0].from_socket,bp.inputs['Normal'])
            L.new(bp.outputs[0],nn); p.inputs['Coat Weight'].default_value*=.6
EYES=('ew','eyeb','ir','iris','pu','pup'); HARD=('skin','lea','rope','ls','lp','wood','iron','brass','steel','gold','cop','lead','shell','tooth','nose','hr','hr2','bd','bdh','br','dr','fu','glow','gl','G','mg','barn','inside','lit','flame','cork','duck','dg','water','pink')
def crew():
    """living people: wet dark eyes, lips that are skin, pores and grime, cloth that is woven"""
    skin=[m for m in bpy.data.materials if m.name.split('.')[0]=='skin']
    for o in bpy.data.objects:
        if o.type=='MESH' and skin:
            for i,m in enumerate(o.data.materials):
                if m and m.name.split('.')[0]=='lp': o.data.materials[i]=skin[0]
    for m in bpy.data.materials:
        if not m.use_nodes or m.get('crew'): continue
        m['crew']=1; k=m.name.split('.')[0]; T=m.node_tree; N=T.nodes; L=T.links; p=next((n for n in N if n.type=='BSDF_PRINCIPLED'),None)
        if p is None: continue
        def cut(s):
            for l in list(p.inputs[s].links): L.remove(l)
        def bump(src,st,d):
            b=N.new('ShaderNodeBump'); b.inputs['Strength'].default_value=st; b.inputs['Distance'].default_value=d; L.new(src,b.inputs['Height']); q=p.inputs['Normal']
            if q.links: L.new(q.links[0].from_socket,b.inputs['Normal'])
            L.new(b.outputs[0],q); return b
        if k in EYES:
            cut('Base Color'); cut('Roughness'); cut('Normal'); p.inputs['Base Color'].default_value=(.006,.005,.0045,1); p.inputs['Roughness'].default_value=.06; p.inputs['Emission Strength'].default_value=0; p.inputs['Coat Weight'].default_value=1; p.inputs['Subsurface Weight'].default_value=0; continue
        if p.inputs['Emission Strength'].default_value>.3 or p.inputs['Metallic'].default_value>.5: continue
        tc=N.new('ShaderNodeTexCoord').outputs['Object']; b=p.inputs['Base Color']
        def noi(s,d=8): n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=s; n.inputs['Detail'].default_value=d; n.inputs['Roughness'].default_value=.7; L.new(tc,n.inputs['Vector']); return n.outputs['Fac']
        if k=='skin':
            r=N.new('ShaderNodeMapRange'); L.new(noi(9),r.inputs[0]); r.inputs[1].default_value=.35; r.inputs[2].default_value=.68; r.inputs[3].default_value=.36; r.inputs[4].default_value=.84
            h=N.new('ShaderNodeHueSaturation'); h.inputs['Saturation'].default_value=.78; L.new(r.outputs[0],h.inputs['Value'])
            if b.links: L.new(b.links[0].from_socket,h.inputs['Color'])
            else: h.inputs['Color'].default_value=b.default_value
            L.new(h.outputs[0],b); cut('Roughness'); p.inputs['Roughness'].default_value=.56; p.inputs['Coat Weight'].default_value=.12; p.inputs['Subsurface Weight'].default_value*=.4
            v=N.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value=130; L.new(tc,v.inputs['Vector']); bump(v.outputs['Distance'],.55,.005); bump(noi(34),.6,.012)
        elif k not in HARD:
            W=[]
            for d in ('X','Z'): w=N.new('ShaderNodeTexWave'); w.bands_direction=d; w.inputs['Scale'].default_value=36; w.inputs['Distortion'].default_value=1.2; w.inputs['Detail'].default_value=2; L.new(tc,w.inputs['Vector']); W.append(w.outputs['Fac'])
            a=N.new('ShaderNodeMath'); a.operation='MULTIPLY'; L.new(W[0],a.inputs[0]); L.new(W[1],a.inputs[1]); bump(a.outputs[0],.4,.004); bump(noi(22),.45,.02); h=N.new('ShaderNodeHueSaturation'); h.inputs['Saturation'].default_value=.8; h.inputs['Value'].default_value=.92
            if b.links: L.new(b.links[0].from_socket,h.inputs['Color'])
            else: h.inputs['Color'].default_value=b.default_value
            L.new(h.outputs[0],b); p.inputs['Coat Weight'].default_value=.55; p.inputs['Coat Roughness'].default_value=.28
def light(p,e,col,sx,sy,M,at=(0,0,0)):
    l=bpy.data.lights.new('aaa','AREA'); l.shape='RECTANGLE'; l.size=sx; l.size_y=sy; l.energy=e; l.color=col; o=bpy.data.objects.new('aaa',l); bpy.context.scene.collection.objects.link(o); p=Vector(p); q=(Vector(at)-p).to_track_quat('-Z','Y').to_matrix().to_4x4(); q.translation=p; o.matrix_world=M@q
def go(target=None,H=None,**kw):
    P.update(kw); P.update(json.loads(os.environ.get("AAA_KW","{}"))); sc=bpy.context.scene; bpy.context.view_layer.update(); c=sc.camera; X=c.matrix_world.to_3x3().normalized()
    if target is None:
        lo=Vector((1e9,)*3); hi=-lo; 
        for o in sc.objects:
            if o.type=='MESH' and not o.hide_render:
                for b in o.bound_box: q=o.matrix_world@Vector(b); lo=Vector(map(min,lo,q)); hi=Vector(map(max,hi,q))
        target=(lo+hi)/2
    d=-(X.transposed()@(target-c.matrix_world.translation)).z; H=H or 2*math.tan(c.data.angle/2)*d
    if sc.get('aaa'): return
    sc['aaa']=1
    for o in list(sc.objects):
        if o.type=='LIGHT' and o.data.type in('AREA','SUN'): bpy.data.objects.remove(o)
        elif o.type=='LIGHT': o.data.energy*=.8
    if os.environ.get('AAA_FACE'): crew()
    M=X.to_4x4(); M.translation=c.matrix_world.translation-X.col[2]*d; h2=H*H; h=H
    light(tuple(v*h for v in P['kpos']),P['key']*h2,(1,.90,.76),.7*h,.9*h,M); light((1.9*h,.1*h,1.7*h),P['fill']*h2,(.60,.78,.92),2.4*h,2.4*h,M)
    light((1.30*h,.55*h,-.95*h),P['rim']*h2,(.74,.89,1),.35*h,1.7*h,M); light((-1.25*h,.35*h,-1.15*h),P['rim2']*h2,(.80,.92,1),.3*h,1.6*h,M)
    light((-.1*h,1.75*h,-.75*h),P['top']*h2,(.92,.96,1),1.0*h,.5*h,M); light((.2*h,-1.3*h,.6*h),P['low']*h2,(1,.55,.30),1.4*h,.8*h,M)
    _world(sc); _mats(H); sc.cycles.max_bounces=max(6,sc.cycles.max_bounces); sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - High Contrast'; sc.view_settings.exposure=P['exp']; sc.cycles.filter_width=1.2
