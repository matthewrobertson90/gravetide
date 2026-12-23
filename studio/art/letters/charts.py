from base import *
def tmat(i,back):
    m=bpy.data.materials.new('chart'); m.use_nodes=True; N=m.node_tree.nodes; K=m.node_tree.links; p=N['Principled BSDF']; t=N.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(f'/home/claude/studio/letters/tex/{i}.png'); a=N.new('ShaderNodeAttribute'); a.attribute_name='st'; K.new(a.outputs['Vector'],t.inputs[0]); g=N.new('ShaderNodeNewGeometry'); tc=N.new('ShaderNodeTexCoord'); n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=4; n.inputs['Detail'].default_value=9; K.new(tc.outputs['Object'],n.inputs[0]); r=N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.32; r.color_ramp.elements[1].position=.68; r.color_ramp.elements[0].color=tuple(x*.42 for x in rgb(back)[:3])+(1,); r.color_ramp.elements[1].color=rgb(back); K.new(n.outputs[0],r.inputs[0]); s=N.new('ShaderNodeAttribute'); s.attribute_name='face'; x=N.new('ShaderNodeMix'); x.data_type='RGBA'; K.new(s.outputs['Fac'],x.inputs[0]); K.new(r.outputs[0],x.inputs[6]); K.new(t.outputs[0],x.inputs[7]); K.new(x.outputs[2],p.inputs['Base Color']); p.inputs['Roughness'].default_value=.75; p.inputs['Specular IOR Level'].default_value=.25; b=N.new('ShaderNodeBump'); b.inputs['Strength'].default_value=.35; b.inputs['Distance'].default_value=.03; K.new(n.outputs[0],b.inputs['Height']); K.new(b.outputs[0],p.inputs['Normal']); return m
def scroll(i,flat=2.0,h=1.62,l=(1.9,.17),r=(1.9,.17),back='#c8ac78',tear=.05,wave=.05,seed=1,vert=False,bow=.10):
    """paper with a drawn face and rolled ends; l and r are (turns, radius)"""
    nu=230; P=[]
    def spiral(turns,R0,sgn):
        k=int(turns*34); q=[]; 
        for a in np.linspace(0,turns*2*pi,k+1)[1:]: rr=R0*(1-.42*a/(turns*2*pi)); q.append((math.sin(a)*rr,-R0+math.cos(a)*rr,a*R0*.8))   # x out, y toward viewer
        return q
    F=[(x,bow*(1-(2*x/flat)**2)*.6-wave*math.sin(x*3.1+seed)*.5) for x in np.linspace(-flat/2,flat/2,70)]; L_=[(-flat/2-x,F[0][1]+y*1.0) for x,y,_ in spiral(*l,1)][::-1] if l else []; R_=[(flat/2+x,F[-1][1]+y) for x,y,_ in spiral(*r,1)] if r else []
    A=[(x,y,-1) for x,y in L_]+[(x,y,0) for x,y in F]+[(x,y,1) for x,y in R_]; nv=64; rn=random.Random(seed); V=[];S=[];Fc=[]; 
    for j in range(nv+1):
        v=j/nv
        for a,(x,y,k) in enumerate(A):
            u=(x/flat+.5) if k==0 else (0 if k<0 else 1); e=0
            if v<.06 or v>.94: s=a/len(A)*26; e=(noise.noise(Vector((s,seed,v>.5)))-.15+.5*max(0,noise.noise(Vector((s*2.7,seed+4,v>.5)))))*tear*(1 if v>.94 else -1)*(1-min(v,1-v)/.06)
            z=(v-.5)*h-e*(1.6); y2=y+(wave*.7*math.sin(v*5+x*1.7+seed)*(k==0))+.0; V.append((x,y2,z)); S+=[u,v,0]; Fc.append(1.0 if k==0 else 0.)
    n=len(A); FF=[(j*n+a,j*n+a+1,(j+1)*n+a+1,(j+1)*n+a) for j in range(nv) for a in range(n-1)]
    me=bpy.data.meshes.new('scroll'); me.from_pydata(V,[],FF); o=bpy.data.objects.new('scroll',me); bpy.context.collection.objects.link(o); me.attributes.new('st','FLOAT_VECTOR','POINT').data.foreach_set('vector',S); me.attributes.new('face','FLOAT','POINT').data.foreach_set('value',Fc); me.materials.append(tmat(i,back)); [setattr(f,'use_smooth',True) for f in me.polygons]
    q=o.modifiers.new('s','SOLIDIFY'); q.thickness=.012; act(o); bpy.ops.object.modifier_apply(modifier='s')
    if vert: o.data.transform(Matrix.Rotation(-pi/2,4,'Y')); 
    return o,F
def rib(pts,w,m,seed=0): return weed(pts,w,m,seed,.02,.18)
def fleck(L,p,c='#7a2a22',r=.13):
    """a plain spot of closing wax where the cord was"""
    w=M('fw',c,'#30100c',0,.25,'#ffb09a',.5,bump=.2,wet=1); P=[(math.cos(a)*r*(1+.14*math.sin(a*4+1)),math.sin(a)*r*(1+.12*math.sin(a*3))) for a in np.linspace(0,2*pi,28,endpoint=False)]; plate(P,w,.045,.03,p=p); return torus((p[0],p[1]-.045,p[2]),r*.6,.014,w,(pi/2,0,0))
def c0():
    L=start(); scroll(0,2.0,1.92,(1.8,.17),(1.8,.17),'#b8ad7c',.07,.05,1); weed([(-1.18,-.32,.95),(-1.05,-.42,.5),(-1.22,-.42,0),(-1.05,-.42,-.45),(-1.2,-.35,-.95)],.11,L['kelp'],2); weed([(-1.12,-.36,.4),(-.8,-.2,.55),(-.62,-.15,.42)],.06,L['kelp'],4); barnacles((1.2,-.36,-.5),.17,11,L['barn'],(.3,-1,0),.05,3)
    [tube([(1.05+.05*i,-.1,-.7),(1.12+.07*i,-.38,.2),(1.2+.13*i,-.36,1.02+.06*i)],[.018,.014,.004],M('reed','#8aa060','#3a4a2c',0,.6),6) for i in range(3)]; [lathe([(0,0),(.035,.02),(.035,.2),(0,.24)],L['leather'],14,(1.17+.09*i,-.37,.8+.05*i),(0,.12,0)) for i in range(2)]; twist([(-1.0,-.1,.12),(-.92,-.02,.2),(-.8,.0,.1)],.03,L['rope'],3); fleck(L,(.72,-.10,.70),'#2f6a5a',.11); return (-.12,.10,.16)
def c1():
    L=start(); scroll(1,1.95,1.95,(2.0,.19),(1.6,.14),'#a87a4c',.12,.07,2); rn=random.Random(2); em=lum('#ff6a1c',3,'#ffd070')
    for k in(-1,1):
        for j in range(26): x=rn.uniform(-.95,.95); z=k*(.955-.02*rn.random()); ball((x,-.02-.03*rn.random(),z),rn.uniform(.007,.02),em,s=(1.6,.6,.8),seg=8)
    [light((x,-.15,z),1.2,'#ff7a2a',.03) for x,z in((-.5,1.0),(.55,-1.0),(.6,1.0))]; c=skin([ball((1.1,-.32,-.72),.17),ball((1.22,-.36,-.62),.11),ball((.95,-.36,-.78),.1)],coal('#ff6a1a','#ffd070',4.5,5),.014,2,.03,5); light((1.0,-.6,-.6),2,'#ff7a2a'); ir=L['iron']; [torus((-1.14,-.2,z),.215,.03,ir) for z in(.42,-.42)]; [rivet((-1.14,-.42,z),.035,L['bronze']) for z in(.42,-.42)]; fleck(L,(-.74,-.10,.70),'#2a2624',.11); return (-.10,-.10,.14)
def c2():
    L=start(); scroll(2,1.9,1.9,(1.8,.17),(1.8,.17),'#b4b8a8',.04,.04,3); sv=M('sv','#e6eef4','#8fa2b0',1,.2,'#ffffff',1,cav='#14222c',bump=.06); 
    for k in(-1,1):
        for z in(1.06,-1.06): lathe([(0,.22),(.05,.2),(.08,.13),(.05,.08),(.13,.05),(.2,0),(.18,-.05),(0,-.05)],sv,32,(k*1.1,-.17,z),(0 if z>0 else pi,0,0))
        [plate([(math.cos(a)*r_,math.sin(a)*r_) for a in np.linspace(0,2*pi,4,endpoint=False) for r_ in(.09,)],sv,.02,.01,p=(k*1.1,-.36,z)) for z in(.3,-.3)]
    bl=M('rb','#2a4a9a','#101c4a',0,.5,'#9ab8ff',.5,kind='cloth',bump=.4,scale=8); torus((-1.1,-.17,0),.21,.035,bl,s=(1,1,2.2)); rib([(-1.1,-.4,0),(-.85,-.32,-.22),(-.95,-.36,-.5),(-.72,-.26,-.78)],.09,bl,1); rib([(-1.1,-.4,0),(-1.3,-.36,-.3),(-1.18,-.4,-.62),(-1.36,-.32,-.92)],.09,bl,3); gemq2(L,(-1.1,-.42,0)); return (-.10,.12,-.10)
def gemq2(L,p): L['silver']=L['steel']; xf(gemcut('round',gemmat('#e4f2ff','#4a8aff','#0a1a5a',g=1.7),.11,.07,.55,8,rand=.5),p); torus(p,.12,.026,L['silver'],(pi/2,0,0))
def c3():
    L=start(); scroll(3,1.9,1.95,(2.1,.18),(1.5,.15),'#9a8a90',.13,.09,4); pu=M('fun','#b07ae0','#4a2478',0,.4,'#e8d0ff',.7,cav='#1c0c30',bump=.3,scale=8,sss=.3,wet=.5,emit='#8a4ad8',estr=.12); st=M('ste','#e0d4e8','#8a7a9a',0,.6,bump=.3,sss=.2)
    for x,y,z,s,t in((-1.12,-.36,-.62,1.1,-.3),(-.9,-.34,-.72,.75,.25),(-1.3,-.3,-.4,.7,-.6),(1.08,-.3,.66,.8,.4),(1.2,-.32,.46,.55,.7)): o=group(lambda:(lathe([(.03,-.1),(.028,.1),(.035,.16)],st,14),lathe([(.0,.26),(.08,.24),(.15,.17),(.17,.12),(.15,.12),(.03,.15)],pu,32),[ball((math.cos(a)*.09,math.sin(a)*.09-.0,.215),.018,M('sp','#5fe0b7','#1c6a50',0,.4,emit='#5fe0b7',estr=.8),seg=8) for a in np.linspace(3.4,6,3)])); xf(o,(x,y,z),(.25,t,0),s*1.15)
    rt=M('root','#5a4458','#241828',0,.7,'#a890a8',.6,kind='wood',bump=.6); [tube(P,[.05,.045,.035,.02,.006],rt,8) for P in([(-1.2,-.1,.95),(-1.32,-.38,.5),(-1.05,-.42,.1),(-.7,-.16,.0),(-.5,-.12,.16)],[(1.25,-.1,-.95),(1.3,-.36,-.4),(1.05,-.36,-.1),(.72,-.14,-.14),(.6,-.1,-.36)],[(-1.0,-.36,.62),(-.75,-.2,.72),(-.5,-.14,.62),(-.4,-.1,.7),(-.3,-.1,.68)])]; fleck(L,(.7,-.12,.68),'#4a2470',.11); return (-.12,.08,.18)
def c4():
    L=start(); scroll(4,1.95,1.88,(1.9,.19),(1.9,.19),'#c4a474',.05,.04,5)
    for k in(-1,1): o=group(lambda:(tube([(0,0,-1.12),(0,0,1.12)],.075,L['bone']),[ball((s*.055,0,z*1.14),.085,L['bone'],seg=20) for s in(-1,1) for z in(-1,1)])); xf(o,(k*1.13,-.17,0))
    [torus((1.13,-.17,z),.215,.022,L['rope']) for z in(-.06,-.02,.02,.06)]; twist([(1.15,-.4,.0),(1.0,-.45,-.3),(1.1,-.42,-.6)],.028,L['rope'],5); lathe([(.0,.2),(.03,.17),(.06,0),(.05,-.05),(0,-.06)],L['bone'],16,(1.1,-.42,-.78),(pi,0,0)); [tube([(-1.16+.06*i,-.38,.2-.3*i),(-1.1+.05*i,-.44,.05-.3*i),(-1.13+.04*i,-.42,-.12-.3*i)],[.03,.035,.006],L['bone'],10) for i in range(3)]; salt((-.95,-.2,-.72),.16,14,L['salt'],.045,2); fleck(L,(-.72,-.12,.68),'#8a5a2a',.11); return (-.10,-.12,-.12)
def c5():
    L=start(); scroll(5,1.95,1.92,(1.8,.17),(1.8,.17),'#a4c4b4',.05,.06,6); g=gemmat('#e8fffa','#3ad0d8','#06405a',g=1.6); co=L['coral']
    for x,z,a,r,l in((1.1,-.62,.35,.13,.62),(1.28,-.5,.8,.10,.5),(.92,-.72,-.1,.09,.42),(1.2,-.75,1.4,.08,.36),(-1.14,.62,-.4+pi*0,.11,.5),(-1.3,.52,-.9,.08,.4)):
        V=[(math.cos(q)*r,math.sin(q)*r,0) for q in np.linspace(0,2*pi,6,endpoint=False)]+[(math.cos(q)*r*1.05,math.sin(q)*r*1.05,l*.68) for q in np.linspace(0,2*pi,6,endpoint=False)]+[(.02,0,l)]; o=paint(hull(V,g),int(x*10),.5); xf(o,(x,-.38,z),(.35,a,0))
    [tube([(-1.12,-.36,-.95+.0),(-1.15+.08*k,-.42,-.68),(-1.12+.2*k,-.4,-.42+.05*k)],[.05,.04,.012],co,10) for k in(-1,0,1)]; [tube([(-1.12+.1*k,-.42,-.62),(-1.2+.26*k,-.42,-.5)],[.03,.008],co,8) for k in(0,1)]; light((1.0,-.7,-.4),1.5,'#5ae0e8',.04); fleck(L,(.72,-.12,.68),'#1c6a7a',.11); return (-.12,.12,.12)
def seal(g):
    L=start(); c=[('#3a72d8','#122a6a','#bcd8ff'),('#e0a82c','#7a4c0c','#fff0b0')][g-1]; w=M('sw',c[0],c[1],0,.22,c[2],.7,bump=.12,scale=5,wet=1,sss=.15,cav=c[1]); rn=random.Random(g); P=[(math.cos(a)*(.92+.09*math.sin(a*5+g)+.05*math.sin(a*9)),math.sin(a)*(.92+.08*math.sin(a*4+2*g)+.05*math.sin(a*7))) for a in np.linspace(0,2*pi,90,endpoint=False)]; B_=[plate(P,None,.14,.1),ball((.72,0,-.72),.16,s=(1,.7,1)),ball((-.86,0,-.34),.12,s=(1,.7,1))]; b=skin(B_,w,.022,5,.012,4); torus((0,-.14,0),.70,.055,w,(pi/2,0,0)); cut(b,xf(lathe([(0,-.05),(.66,-.05),(.66,.2),(0,.2)],None,72),(0,-.10,0),(pi/2,0,0))) ; lathe([(0,.0),(.67,.0),(.67,.02),(0,.02)],w,64,(0,-.06,0),(pi/2,0,0))
    if g==1: # a fish hook
        tube([(.08,-.10,.44),(.08,-.10,.0),(.06,-.10,-.24),(-.10,-.10,-.38),(-.28,-.10,-.26),(-.30,-.10,-.04)],[.05,.055,.06,.06,.055,.03],w); tube([(-.30,-.1,-.06),(-.18,-.1,-.12)],[.04,.01],w); torus((.08,-.10,.5),.075,.03,w,(pi/2,0,0))
    else:    # a crowned anchor
        tube([(0,-.1,.24),(0,-.1,-.42)],.055,w); tube([(-.2,-.1,.12),(.2,-.1,.12)],.045,w); tube([(-.36,-.1,-.12),(-.28,-.1,-.32),(0,-.1,-.44),(.28,-.1,-.32),(.36,-.1,-.12)],[.02,.055,.065,.055,.02],w); [plate([(k*.25,-.14),(k*.47,-.18),(k*.38,.02)],w,.05,.02,p=(0,-.1,0)) for k in(-1,1)]; plate([(-.22,.28),(.22,.28),(.28,.56),(.12,.42),(0,.6),(-.12,.42),(-.28,.56)],w,.05,.02,p=(0,-.1,0))
    return (.06,.05,-.1 if g==1 else .12)
ALL={'0':c0,'1':c1,'2':c2,'3':c3,'4':c4,'5':c5,'seal_1':lambda:seal(1),'seal_2':lambda:seal(2)}
if __name__=='__main__':
    n=sys.argv[2].split(',') if len(sys.argv)>2 and sys.argv[2] else list(ALL); s=[x for x in n if x[0]=='s']; c=[x for x in n if x[0]!='s']; a0=sys.argv[:2]
    # chart file names are bare numbers; previews are kept apart as c0..c5
    if c: sys.argv=a0+[','.join(c)]; go(ALL,'chart',384,{k:dict(bloom=.25 if k=='1' else .12,sat=1.1) for k in ALL})
    if s: sys.argv=a0+[','.join(s)]; go(ALL,'chart',192,{k:dict(bloom=0,sat=1.15) for k in ALL})
