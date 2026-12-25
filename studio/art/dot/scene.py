"""Dot at the winch-house window. python3 scene.py [preview|final]"""
import sys; sys.path.insert(0,'/home/claude/gravetide/studio/art/creB'); sys.path.insert(1,'/home/claude/gravetide/studio/art/dot'); from lib import *
start(); from parts import *
FIN='final' in sys.argv; A='/home/claude/gravetide/assets/'; R_=random.Random(2)
yel=M('oil','#e0a024','#b87718','#6b5a30',.16,.30,0,3.0,.38,wet=.8,streak=.3,streakc='#f2d48a',edge=.75,edgec='#fff0c0'); yel2=M('oil2','#c4841f','#7a4a14','#5a4a2a',.35,.42,0,6,.4,wet=.4,edge=.8,edgec='#ffe6a8'); thr=M('thr','#e8d3a0','#8a6a3a',None,0,.7,0,9,.2)
red=M('coat','#b03a26','#651a14','#3b2420',.35,.4,0,2.6,.5,wet=.55,streak=.35,streakc='#d9836a',edge=.7,edgec='#ffb79a'); red2=M('coat2','#8a2a1e','#45110f','#2b1c1c',.3,.5,0,4,.5,wet=.35,edge=.7,edgec='#ffb79a')
teal=M('scarf','#3f9c95','#1c5a5b','#2a5a50',.25,.9,0,3,.35,edge=.7,edgec='#c8f0e6',grime=.9); teal2=M('scarf2','#2f7f7c','#154547',None,0,.9,0,3,.35,edge=.6,edgec='#c8f0e6')
grey=M('hair','#c9c6bd','#7d7f7d','#8f8a80',.3,.5,0,7,.35,wet=.15,edge=.5); brass=M('brass','#c79a4a','#5a3b18','#3f8a78',.4,.35,.75,9,.5,edge=.9,edgec='#ffe9b0'); rp=M('rope','#c2a06a','#6d5733','#5b5a3a',.3,.85,0,9,.6,grime=.9); iron=M('iron','#4c575b','#1c2327','#7a4226',.5,.45,.8,8,.5,edge=.9)
wood=M('wood','#5a4636','#251b15','#33443a',.3,.7,0,3,.7,st=(3,3,.4),streak=.25,edge=.5); stone=M('stone','#5d6668','#262f33','#3c4a3e',.4,.75,0,1.6,.8,streak=.3,wet=.25,edge=.5); mitt=M('mitt','#6d7470','#363d3d',None,0,.9,0,6,.5); hskin=M('hskin','#8f5a3c','#5e3524','#a9483a',.25,.5,0,6,.45,wet=.2,sss=.14)
brow=M('brow','#a39d92','#5d5a56',None,0,.7,0,9,.3,edge=.3); water=bpy.data.materials.new('water'); water.use_nodes=True; q=water.node_tree.nodes['Principled BSDF']; q.inputs['Roughness'].default_value=.04; q.inputs['Transmission Weight'].default_value=1; q.inputs['IOR'].default_value=1.33
YAW=-19; HM=Matrix.Translation((0,0,-.02))@Euler((math.radians(3),math.radians(-4),math.radians(YAW))).to_matrix().to_4x4()
# her eyes come back to us
with grp(HM):
    face((math.sin(math.radians(-YAW*.45)),-math.cos(math.radians(YAW*.45)),.0))
    souwester(yel,yel2,(water,thr))
    rs=np.random.RandomState(3)
    for s in (-1,1):                                                                                  # hair drawn back from the temples under the hat to the nape
        for i in range(120):
            t=rs.rand(); y0=-.52+.62*t; x0=s*(.60+.19*min(1,t*1.8)); z0=.52+rs.uniform(-.03,.05); b=rs.uniform(-.03,.05)
            sweep([(x0,y0,z0),(s*(.77+b+.03*t),y0+.10,.18),(s*(.77+b),y0*.6+.22,-.2),(s*(.66+b),.32+rs.uniform(-.1,.1),-.62),(s*.5,.42,-1.0)],[.02,.026,.026,.022,.015],grey,n=18,k=6)
        for i in range(90):                                                                           # parted in the middle, swept over the brow to the temple
            t=rs.rand(); x0=s*(.03+.30*t); z0=.66-.02*t; y0=-.74+.10*t; e=rs.uniform(-.03,.03); q=rs.uniform(.02,.08)
            sweep([(x0,y0-.02,z0),(s*(.32+.30*t),-.80+.24*t-q*.5,.53-.02*t+e),(s*(.64+.12*t),-.50+.26*t-q,.27+e+.05*t),(s*(.80+q),-.20+.18*t,-.10+e),(s*(.76+q),.05+.1*t,-.52),(s*.5,.40,-1.0)],[.02,.026,.028,.026,.022,.015],grey,n=26,k=6)
        torus((s*.80,-.16,-.42),.075,.016,brass,(s*.9,-.5,0))
        for i in range(14):                                                                            # loose wisps
            y0=rs.uniform(-.70,-.4); a=rs.uniform(.4,1); sweep([(s*.63,y0,.5),(s*(.72+.05*a),y0-.06,.2),(s*(.75+.09*a),y0+.02,.05),(s*(.72+.22*a*rs.rand()),y0+.25-.3*rs.rand(),.02-.75*rs.rand())],[.008,.011,.008,.002],grey,n=20,k=5)
        for i in range(110):                                                                           # eyebrows
            t=i/109; x=s*(.13+.40*t); y=-.905+.02*math.sin(t*3)+.30*max(0,t-.35)**1.35; z=.40+.03*math.sin(t*2.8)-.12*t**1.5; d=V((s*rs.uniform(.08,.15),.02+.09*t,rs.uniform(-.01,.04)-.08*t)); sweep([(x,y,z-.03+rs.uniform(-.03,.025)),V((x,y-.02,z))+d*.5,V((x,y+.05*t,z))+d],[.008,.011,.002],brow,n=6,k=5)
# ---- scarf, two fat turns and one end
def ring(z,r,ry,tz,m,cy=.05,R=.27,seed=0,ph=0): knit([(math.sin(a)*r,cy-math.cos(a)*ry,z+tz*math.sin(a+ph)+.05*math.sin(a*2+seed)) for a in np.linspace(-3.3,3.3,26)],R,m,(.92,.72),(0,0,1),13,.1,.04,seed)
ring(-1.62,.80,.80,.07,teal,.08,.30,1); ring(-1.27,.60,.66,-.09,teal,.06,.25,4,.4)
knit([(.05,-.94,-1.42),(.22,-1.12,-1.75),(.28,-1.2,-2.2),(.25,-1.22,-2.75),(.24,-1.22,-3.2)],[.2,.25,.26,.27,.27],teal,(.42,1),(0,-1,0),13,.1,.035,9)
plait([(.52,.30,-.98),(.98,.10,-1.22),(1.12,-.62,-1.52),(1.02,-1.08,-1.95),(.98,-1.2,-2.35)],.20,grey,red2,2)
# ---- coat
coatbody(red,red2,brass,rp)
for s in (-1,1):                                                                                      # stand collar, thrown open
    def fn(X_,Y,s=s): a=.55+X_*2.2; r=1.0+.24*Y+.03*np.sin(a*5+Y*3); return np.stack([s*np.sin(a)*r*1.02,.14-np.cos(a)*r*.95,-1.92+.50*Y-.10*np.cos(a)*Y-.16*(1-X_)**6+.02*np.sin(a*7)],-1)
    sheet(fn,90,30,red,False,None,.075); sweep([V(fn(np.array(x),np.array(1.))) for x in np.linspace(0,1,24)],.05,red2,k=9,n=90)
for z in (-2.25,-2.75): 
    c=V((-.30,-.96,z)); sweep([c+V((-.02,0,0)),c+V((-.02,-.12,0))],.1,brass,k=20,n=6); torus(c+V((-.02,-.12,0)),.085,.02,brass,(0,1,0))
# ---- arm and fist on the rope
wr=V((-1.13,-1.38,-2.50)); hd=V((.66,-.12,.72)).normalized(); pn=V((.05,1,.12)).normalized(); sh,el_=V((-1.36,.1,-2.12)),V((-1.95,-.75,-3.45)); arm(sh,el_,wr,.42,red,red2,6,4,.05,0,.0,upto=.80,cuff=red2,cr_=.98)
rd=V((-.70,.22,.68)).normalized(); gA=wr+hd*.60+pn*.17
hand(wr,hd,pn,hskin,3.5,1.15,M('nail','#c08a72','#8a5a48',None,0,.35,0,8,.1),.05,-1,r=1.1)
knit([wr-hd*.42,wr-hd*.05,wr+hd*.18,wr+hd*.40],[.25,.22,.25,.245],mitt,(.72,1.05),tuple(pn),13,.085,.03,3)
rope([gA-rd*2.0,gA-rd*.9,gA,gA+rd*1.4,gA+rd*3.2],.135,rp)
BG0=set(bpy.data.objects)
# ---- room: stone wall with an arched window, sea and first light behind it
cx,wb,wt,hw=.95,-1.55,1.05,1.32
def ins(x,z,e=0): return ((np.abs(x-cx)<hw+e)&(z>wb-e)&(z<wt))|((np.hypot(x-cx,z-wt)<hw+e)&(z>=wt))
def wall(X_,Y): x=-4.6+9.2*X_; z=4.2-8.4*Y; row=np.floor(z/.55); bx=((x/1.05+row*.5)%1); bz=(z/.55)%1; m=np.minimum(np.minimum(bx,1-bx)*1.05,np.minimum(bz,1-bz)*.55); return np.stack([x,2.9-.12*ss(0,.07,m)-.06*fbm(np.stack([x*2,z*2,x*0],-1),4,3),z],-1)
sheet(wall,420,380,stone,False,lambda U,W:~ins(-4.6+9.2*U,4.2-8.4*W),0)
n=15
for i in range(n): a=math.pi*(i+.5)/n; box((cx+math.cos(a)*(hw+.17),2.74,wt+math.sin(a)*(hw+.17)),(.40,.5,.29),stone,(0,-a,0),.03,.03,i,5)
for s in (-1,1):
    for j in range(6): box((cx+s*(hw+.17),2.74,wb+.22+j*.43),(.40,.5,.41),stone,(0,0,0),.03,.03,30+j+s,5)
box((cx,2.6,wb-.1),(3.3,.8,.22),wood,(0,0,0),.03,.02,3)
sweep([(cx,2.8,wb),(cx,2.8,wt+hw)],.045,iron); [sweep([(cx-hw,2.8,z),(cx+hw,2.8,z)],.035,iron) for z in (-.55,.55)]
Image.open(A+'bio/title.webp').convert('RGB').resize((640,560)).filter(ImageFilter.GaussianBlur(3)).save('/tmp/dot/sea.png'); im=bpy.data.images.load('/tmp/dot/sea.png'); pm=bpy.data.materials.new('sea'); pm.use_nodes=True; nt=pm.node_tree; p=nt.nodes['Principled BSDF']; tx=nt.nodes.new('ShaderNodeTexImage'); tx.image=im; p.inputs['Base Color'].default_value=(0,0,0,1); nt.links.new(tx.outputs[0],p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value=2.0; p.inputs['Roughness'].default_value=1
w,h,zc,xc=8.6,7.6,-.15,-.05; mesh([(xc-w/2,7,zc-h/2),(xc+w/2,7,zc-h/2),(xc+w/2,7,zc+h/2),(xc-w/2,7,zc+h/2)],[(0,1,2,3)],pm,[(0,0),(1,0),(1,1),(0,1)])
# lantern on a hook, picture left
LP=V((-1.62,.75,1.05))
def lantern(p,s,metal,col='#ffae4a',e=8):
    G=bpy.data.materials.new('gl'); G.use_nodes=True; q=G.node_tree.nodes['Principled BSDF']; q.inputs['Base Color'].default_value=rgb('#ffb45a'); q.inputs['Emission Color'].default_value=rgb(col); q.inputs['Emission Strength'].default_value=e*.32
    with grp(Matrix.Translation(p)@Matrix.Scale(s,4)):
        ell((0,0,-.42),(.15,.15,.2),G,seg=20); ell((0,0,-.45),(.05,.05,.1),glow('#ffe7b0',e),seg=12); torus((0,0,0),.06,.016,metal,(0,1,0)); sweep([(0,0,-.05),(0,0,-.1),(0,0,-.17),(0,0,-.2)],[.03,.07,.17,.2],metal,k=20,n=12); sweep([(0,0,-.66),(0,0,-.7),(0,0,-.75)],[.2,.2,.14],metal,k=20,n=8)
        for i in range(6): a=i*math.pi/3+.3; c,d=math.cos(a),math.sin(a); sweep([(c*.18,d*.18,-.19),(c*.205,d*.205,-.42),(c*.18,d*.18,-.67)],.014,metal,k=7)
        for z in (-.32,-.52): torus((0,0,z),.2,.011,metal)
lantern(LP,1.55,brass); chain([LP+V((0,0,.02)),LP+V((0,0,1.6))],.07,iron); LC=LP+V((0,0,-.65)); pt(LC+V((0,-.42,0)),60,'#ffb052',.12)
BG=[o for o in bpy.data.objects if o not in BG0 and o.type!='LIGHT']
# ---- light: the lantern does the work, cold dawn from behind right
lamp((-3.1,-2.7,1.0),250,'#ffc682',1.3,(0,-.2,-.4)); lamp((2.7,1.9,1.9),1100,'#c4dce4',.8,(0,0,-.3)); lamp((3.1,-.55,.2),170,'#c4dce4',.6,(0,0,-.5)); lamp((1.8,-4,.4),26,'#7fa9bd',3,(0,0,-.6))
c=cam(4.3,el=3,cx=-.02,cz=-.62,lens=85); c.data.sensor_fit='VERTICAL'; c.data.angle_y; H=4.35; d=H/(2*math.tan(c.data.angle_y/2)); a=math.radians(3); t=V((-.02,0,-.55)); c.location=t+V((0,-math.cos(a)*d,math.sin(a)*d)); c.rotation_euler=(t-c.location).to_track_quat('-Z','Y').to_euler()
bpy.context.view_layer.update(); q=w2c(bpy.context.scene,c,LC); print('lantern',q.x,1-q.y)
bpy.context.scene.cycles.max_bounces=6
if 'zoom' in sys.argv: r=bpy.context.scene.render; r.use_border=r.use_crop_to_border=True; r.border_min_x,r.border_max_x,r.border_min_y,r.border_max_y=.20,.76,.42,.78
Z=1.8 if 'zoom' in sys.argv else 1
import aaa; aaa._mats(3.); bpy.context.scene['aaa']=1; bpy.context.scene.view_settings.look='AgX - High Contrast'
render('dot/final' if FIN else 'dot/prev',720 if FIN else int(320*Z),810 if FIN else int(360*Z),36 if FIN else 14,False)
if 'zoom' not in sys.argv:                                                                            # the small one: only her, tight, on plain dark
    for o in BG: o.hide_render=True
    w=(HM@V((0,-.95,-.27))); H=2.0; d=H/(2*math.tan(c.data.angle_y/2)); t=w+V((.10,0,.03)); c.location=t+V((0,-math.cos(a)*d,math.sin(a)*d)); render('dot/s_final' if FIN else 'dot/s_prev',280 if FIN else 180,280 if FIN else 180,48 if FIN else 16,True)
