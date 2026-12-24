"""the Decoy Boy, built with the crew's own tailor. decoy.py decoy i|a|c [final]; then post5.py"""
import sys
_s=open('/home/claude/studio/art/heroes/p1_crew.py').read(); _a=_s.index("if who=='deckhand':"); sys.path.insert(0,'/home/claude/studio/art/heroes')
_h=_s[:_a].replace("k=dict(deckhand=","k=dict(decoy=dict(s=1.42,kid=1,wide=1.02,iris='#4a7a4a',brow='#a08040',lip='#c0604e',nose=.7,smile=1.0,look=(-.10,.12)),deckhand=").replace("SK=dict(","SK=dict(decoy=('#e6ae8a','#90523e'),")
exec(compile(_h,'crew_head','exec')); import kit; kit.OUT='/tmp/p1out'; os.makedirs('/tmp/p1out',exist_ok=True)
# a man's pea coat, cut down badly, on a boy who had to stand still in the dark
coat=cl('coat','#5a7484','#1a2830',wet=.35,scale=5,edgec='#d8ecf4'); und=cl('und','#7c6248','#2c2018'); knit=cl('knit','#4f9a6c','#16402c',scale=10,bump=.8,wet=.1); scf=stripes(cl('scf','#eadfc0','#9a8a68',scale=10,bump=.7),'#b8402c',9,.45); bt=cl('bt','#5a4436','#1c1410',wet=.6); W=.80; Z=-.42
UP=pivot((0,0,.75),12,5,-8) if at else pivot((0,0,.75),2,0,0); wd=(.08,.08,.02) if at else (0,0,0)
for s in (-1,1): x=s*(.12+.07*at); y=(-.18 if s<0 else .18)*at; sweep([(s*.09,0,.76),(x,y*.7-.03,.44),(x,y,.22)],[.12,.1,.085],und); boot(s,x,y,bt,.34,0,iron,14,1.12,1.22)
robe([(1.04,.25,.21,0,0),(.78,.29,.26,0,0),(.36,.38,.34,0,.02)],coat,7,.035,4,.06,0,9,nu=340,nv=110,wind=wd,thick=.022)
with grp(UP):
    torso(coat,W,Z); robe([(1.62,.13,.13,0,.02),(1.54,.27,.21,0,.03),(1.38,.32,.25,0,.03),(1.04,.30,.25,0,.02)],coat,6,.02,9,.0,0,9,nu=280,nv=60,thick=.02)
    sweep([(math.sin(a)*.30,.01-math.cos(a)*.255,1.02) for a in np.linspace(0,6.283,30)],.03,lea,flat=(1.2,.4),up=(0,0,1),n=80); [ell((s*.09,.26,1.12),(.024,.014,.024),brass,seg=12) for s in(-1,1)]; [ell((s*.09,-.25,1.34-.13*i),(.022,.014,.022),brass,seg=12) for s in(-1,1) for i in range(3)]
    box((.12,.255,1.30),(.15,.02,.15),cl('pat','#c8984a','#6a441c'),rot=(0,0,.2),bev=.005,dmg=.01); 
    # the scarf goes round three times and still hangs to his knees
    for z,r in((1.60,.165),(1.665,.150)): torus((0,.01,z),r,.055,scf,(0,-.12,1),k=12,n=40)
    sheet(lambda A,B_:np.stack([.10+(A-.5)*.15+.03*np.sin(B_*5),.235+.05*np.sin(B_*3.2)+.012*np.sin(A*9),1.62-B_*.74],-1),16,40,scf,False,lambda A,B_:(B_<.93)|(np.sin(A*45)>0),.03)
    # a wooden duck on a string at his belt: where the name comes from
    dk=V((.30,.17,.92)); wd_=cl('duck','#8a6a44','#3c2616'); fuse([ell(dk,(.075,.13,.07)),sweep([dk+V((0,.08,.03)),dk+V((0,.12,.09)),dk+V((0,.13,.12))],[.05,.035,.045])],wd_,.012,3); ell(dk+V((0,.14,.135)),(.05,.055,.048),cl('dg','#2f7a5a','#0f3424')); sweep([dk+V((0,.17,.13)),dk+V((0,.225,.12))],[.024,.012],brass,flat=(1,.5)); rope([dk+V((0,0,.06)),(.27,.12,1.03)],.012,rp)
    hc=V((0,-.05,1.83))
    with grp(face(hc,tilt=-7 if not card else -3)):
        (lambda *a,**k: FACE(hc) if card else head(*a,**k))(hc,skin,1.24,.8,.8,1.1,.5,.4 if at else 0,0,lid=.1,eye='#4a7a4a',eyecol='#f4eee2'); hm=cl('hr','#e2c274','#8a6428',wet=.3,edgec='#fff4d0'); mop(hc,hm,1.22,130,.16,5)
        # knitted cap, too big, with ear flaps and a float for a bobble
        def ct(A,B): a=A*2*np.pi; r=np.interp(B,[0,.2,.5,.8,1],[.004,.09,.165,.192,.196]); z=np.interp(B,[0,.2,.5,.8,1],[.31,.295,.225,.12,.055]); rb=.006*np.sin(a*26); return np.stack([hc.x+np.sin(a)*(r+rb)+.015,hc.y+.02-np.cos(a)*(r+rb)*1.05+.05*np.clip(.6-B,0,1),hc.z+z],-1)
        sheet(ct,200,50,knit,True,None,.02); sweep([hc+V((math.sin(a)*.2+.012,.02-math.cos(a)*.21,.07+.015*math.sin(a*3))) for a in np.linspace(0,6.283,30)],.036,knit,n=90,lump=.12); ell(hc+V((.02,.05,.345)),.058,cl('bob','#e07a34','#7a3414'),seg=20)
        for s in(-1,1): sweep([hc+V((s*.18,.03,.07)),hc+V((s*.195,.01,-.05)),hc+V((s*.18,-.0,-.14))],[.06,.065,.03],knit,flat=(.35,1.1),up=(1,0,0),lump=.1); rope([hc+V((s*.18,0,-.14)),hc+V((s*.17,-.02,-.30))],.009,rp)
# the lantern: a glass net float with a candle in it, on a pole twice his height
if at: lo=V((-.10,-.10,.86)); hi=V((-.72,-.55,2.18))
elif card: lo=V((-.37,-.44,.4)); hi=V((-.41,-.46,1.92))
else: lo=V((-.48,-.15,.1)); hi=V((-.54,-.17,2.16))
d=U(hi-lo); L_=(hi-lo).length; gR=lo.lerp(hi,.60 if not card else .62); gL=lo.lerp(hi,.24 if at else .42); sweep([lo,lo.lerp(hi,.5),hi],.028,wood,k=12,lump=.1); wrap(gR+d*.2,d,.032,.012,rp,5)
hk=hi+V((-.02,0,.0)); out=V((-.24,-.10,.10)) if not card else V((-.02,-.14,.10)); sweep([hi-d*.08,hi+V((0,0,.08)),hi+out,hi+out*1.15+V((0,0,-.10))],[.022,.02,.018,.014],iron); fc=hi+out*1.15+V((0,0,-.34)); fr=.185 if not card else .19
gm=bpy.data.materials.new('gl'); gm.use_nodes=True; N=gm.node_tree.nodes; K_=gm.node_tree.links; p=N['Principled BSDF']; p.inputs['Base Color'].default_value=rgb('#ffb060'); p.inputs['Roughness'].default_value=.08; p.inputs['Coat Weight'].default_value=1; lw=N.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value=.4; r_=N.new('ShaderNodeValToRGB'); r_.color_ramp.elements[0].color=rgb('#ffcf6a'); r_.color_ramp.elements[1].color=rgb('#d8480c'); r_.color_ramp.elements[1].position=.85; K_.new(lw.outputs['Facing'],r_.inputs[0]); K_.new(r_.outputs[0],p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value=1.5
ell(fc,fr,gm,seg=48); torus(fc+V((0,0,fr*1.02)),.045,.022,brass,(0,0,1)); rope([fc+V((0,0,fr)),hi+out*1.15+V((0,0,-.10))],.012,rp)
for i in range(4): a=i*math.pi/4+.2; torus(fc,fr*1.03,.010,rp,(math.cos(a),math.sin(a),0),k=7,n=48)
for z in(-.5,.05,.55): torus(fc+V((0,0,z*fr)),fr*math.sqrt(1-z*z)*1.03,.010,rp,k=7,n=48)
for i in range(3): rope([fc+V((0,0,-fr)),fc+V((.02*(i-1),.01,-fr-.16-.02*i))],.010,rp)
pt(fc+V((0,-.34,.0)),13 if card else 20,'#ffa850',.1); pt(fc+V((0,.42,0)),22,'#ffa850',.1); GL.append((fc,1.0 if at else .75,'#ffa24e',.42))
eR=V((-.46,.03,1.22)) if not at else V((-.44,.0,1.30)); dr=U(gR-eR); wR=gR-dr*.16; limb(-1,eR,wR,coat,.80,.095,sh=(.33,.02,1.42),wd=W); grip(wR,dr,d,skin,1.12,None,1.05,1.15,1)
eL=V((.36,-.2,1.12)) if (at or card) else V((.42,.02,1.06)); 
if at or card: dr=U(gL-eL); wL=gL-dr*.16; limb(1,eL,wL,coat,.80,.095,sh=(.33,.0,1.42),wd=W); grip(wL,dr,d,skin,1.12,None,1.05,1.15,-1)
else: wL=V((.44,-.10,.84)); limb(1,eL,wL,coat,.84,.095,sh=(.33,.02,1.42),wd=W); hand(wL,(-.05,-.2,-1),(-1,0,0),skin,1.12,.45,None,.2,-1,r=1.05)
H=3.0; CZ=1.65; CH=1.46
_t=_s[_s.rindex("if card: pt("):].replace("lamp=.25","lamp=.25,decoy=.22")
exec(compile(_t,'crew_tail','exec'))
