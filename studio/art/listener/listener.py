"""python3 listener.py [frames=0,1,2,3,4,5] [final] : the Listener (13.0), what the Din calls up. Same kit, light and material shelf as studio/art/props.
A blind thing as wide as five squares, seen from the camera of the board (EL above the ground), mouth up. Two jaws like the halves of a hull, boat ribs for teeth,
and where a throat should be a drowned bell, mouth upwards: that is what it hears with. One picture for each opening of the jaws (TH), nothing cut at the ground:
studio/fx/src/6_din.js lifts it through the water line itself, so each picture comes with a second one that says how high (red) and how near (green) every point is.
One unit is one square. Scratch goes to $LIS_OUT (default /tmp/lis). atlas.py puts them together into assets/fx/listener.webp and listener_d.webp."""
import sys,os
HERE=os.path.dirname(os.path.abspath(__file__)); _pl=os.path.normpath(HERE+'/../props/places.py'); __file__=_pl; os.environ.setdefault('PROPS_OUT','/tmp/props/out'); sys.dont_write_bytecode=True
exec(compile(open(_pl).read().split("if __name__=='__main__':")[0],_pl,'exec'),globals())
OUTD=os.environ.get('LIS_OUT','/tmp/lis'); os.makedirs(OUTD,exist_ok=True); FIN='final' in sys.argv
TH=[2,12,23,34,44,53]; EL=55; SPAN=7.6; CY=-.35; PX=600 if FIN else 300; SMP=28 if FIN else 8
R,H=2.28,3.25
ss_=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def prof(w,s):
    """how wide the jaw is at height w (0 hinge, 1 tip): broad, then drawn in to a blunt point"""
    w=np.clip(w,0,1); k=(1-w**(1.75 if s>0 else 2.1))**.74; return R*(k*(1.02 if s<0 else 1.)+.03)
def turn_(X,s,th):
    """opens the jaw about the hinge line, a little more towards the tip, so the halves bow like planks"""
    z=X[...,2]; a=np.radians(th)*(.80+.24*np.clip(z/H,0,1))*ss_(-.9,.25,z); c,q=np.cos(a),np.sin(a); y=X[...,1]; Y=X.copy(); Y[...,1]=y*c+s*np.maximum(z,-.2)*q; Y[...,2]=z*c-s*y*q*np.where(z>0,1,.5); return Y
def shell(s,th,mt,mi):
    """one jaw. s=1 the far one (upper), -1 the near one (lower). a runs over the hide, round the lip and back along the inside"""
    na,nw=760,430; a=np.linspace(0,1,na); w=np.linspace(-1.25,1,nw)**1; A,W=np.meshgrid(a,w,indexing='ij'); up=np.clip(W,0,1); zz=np.where(W>0,W*H,W*3.2)
    o=A<.5; f=np.where(o,A/.5,(1-A)/.5); ph=math.pi*f; r=prof(up,s)+np.where(W<0,-W*.42,0); T=.30*(1-.45*up)
    seam=np.minimum(f,1-f); lip=np.exp(-(seam/.035)**2)
    n1=fbm(np.stack([np.cos(ph)*r,np.sin(ph)*r,zz],-1)*.9+s*7,4,3); n2=fbm(np.stack([np.cos(ph)*r,np.sin(ph)*r,zz],-1)*3.1+s*3,4,5)
    rr=np.where(o,r+.075*n1+.016*n2,r-T+.03*n2)
    if s<0: rr=rr+np.where(o,-.13*(1-np.abs(np.sin(ph*13+.35*n1)))**2.2*ss_(.05,.16,seam)*(1-.6*up**4)+.04,0)                      # the pleats of the throat, as on a whale
    else: rr=rr+np.where(o,.10*np.exp(-((ph-math.pi/2)/.12)**2)-.07*np.exp(-((np.abs(ph-math.pi/2)-.26)/.09)**2),0)               # a keel along the upper jaw
    rr=rr+np.where(o,0,.032*np.sin(zz*9+1.2*n1)*ss_(.02,.2,seam)*(up>0)); rr=rr-T*.5*lip*np.where(o,1,-1)*.55                        # ridges of the palate; the two walls meet in the lip
    y=np.sin(ph)*rr; y=y+.05*lip*(1+n2)-.012; X=np.stack([np.cos(ph)*(rr+.05*lip),s*y,zz+.05*n2],-1)
    X[...,2]+=np.where(W>.8,-.10*seam*4*(W-.8)/.2,0); X=turn_(X,s,th); i,j=np.meshgrid(np.arange(na-1),np.arange(nw-1),indexing='ij'); q=lambda i,j:i*nw+j; F=np.stack([q(i,j),q(i+1,j),q(i+1,j+1),q(i,j+1)],-1)
    fo=F[a[:-1]<.5].reshape(-1,4); fi=F[a[:-1]>=.5].reshape(-1,4)
    if s<0: fo,fi=fo[:,::-1],fi[:,::-1]
    P=X.reshape(-1,3); return mesh(P,fo,mt,np.zeros((len(P),2)),name=f'jaw{s}'),mesh(P,fi,mi,np.zeros((len(P),2)),name=f'gum{s}')
def on(s,th,f,w,dr=0,dz=0):
    """a point of the jaw: f 0..1 from one hinge over the back to the other, w height, dr outwards"""
    ph=math.pi*f; r=float(prof(np.array(max(w,0)),s))+dr+(-w*.42 if w<0 else 0); return turn_(np.array([[math.cos(ph)*r,s*math.sin(ph)*r,w*H+dz]]),s,th)[0]
def teeth(s,th,m,m2):
    """the ribs of boats: long, bowed, set along the lip and leaning in over the mouth"""
    rs=Rn(5+s); n=13
    for sd in (0,1):
        for i in range(n):
            w=.03+.86*(i/(n-1))**.92; f=.035 if not sd else .965; k=(1-.55*w)*rs.uniform(.70,1.12); L=1.42*k
            if rs.random()<.12: L*=.45
            b=on(s,th,f,w,-.16); t=on(s,th,.5,max(.0,w-.16),-R*1.05); side=on(s,th,f,w,.2)-b; inn=t-b; inn/=np.linalg.norm(inn)+1e-6; ov=on(-s,th,f,w,-.16)-b; ov=ov/(np.linalg.norm(ov)+1e-6)
            d=np.array([-math.copysign(1,b[0])*.95,-s*.30,.10]); d/=np.linalg.norm(d); up=np.array([0,-s*math.sin(math.radians(th)),math.cos(math.radians(th))])*.55
            q=[b-d*.12-up*.1,b+d*L*.26+up*L*.42,b+d*L*.66+up*L*.62,b+d*L+up*L*.36]; sweep([V(p) for p in q],[.080*k+.02,.080*k+.012,.052*k+.01,.008],m if rs.random()<.8 else m2,n=26,k=9,flat=(1,.62),up=(0,0,1),lump=.12,seed=i+40*sd)
def bell_(m,mk,iron):
    """the drowned bell in the throat, mouth upwards, grown over at the rim"""
    Z=-.62; I=Matrix.Translation((0,0,Z)); k=1.06
    lathe(I,[(-1.2*k,.02),(-1.15*k,.45*k),(-.8*k,.62*k),(-.3*k,.76*k),(.02*k,1.0*k),(.12*k,1.05*k),(.17*k,1.02*k),(.13*k,.95*k)],m,160,110,.02); lathe(I,[(.13*k,.95*k),(-.02*k,.86*k),(-.35*k,.64*k),(-.9*k,.42*k),(-1.05*k,.02)],mk,160,90,.02)
    for z,r_ in ((.055,.965),(-.03,.885)): torus((0,0,Z+z*k),r_*k,.022,m,k=8,n=110)
    sweep([(0,.05,Z-1.0),(.10,-.02,Z-.4),(.16,-.06,Z-.02)],[.05,.05,.06],iron,k=12); ell((.17,-.07,Z+.10),(.17,.17,.19),iron,seg=30)
def gullet(m,th):
    """flesh round the bell: rings that close on it"""
    fn=lambda U_,W_:(lambda a,r,z:np.stack([np.cos(a)*r,np.sin(a)*r,z],-1))(U_*2*np.pi,2.05-1.0*W_**.8+.055*np.sin(W_*30+.6*np.sin(U_*2*np.pi*3))+.03*np.sin(U_*2*np.pi*23)*W_,.18-1.45*W_**1.25); o=sheet(fn,260,120,m,True,None,0); return o
def scene(i):
    global G; th=TH[i]; start(); G=stones(); mm(); bz,barn,iron,klp,rope_=g_('bz barn iron klp rope')
    hide=M('hide','#4a565b','#171f24','#41503f',.30,.46,0,1.3,.55,edge=.45,edgec='#aab4aa',wet=.6,streak=.10,streakc='#8d988c'); hide2=M('hide2','#59615f','#1a2225','#5d4a3c',.18,.46,0,1.5,.55,edge=.5,edgec='#b9baa8',wet=.6,streak=.10,streakc='#99a093')
    gum=M('gum','#3a2926','#0d090b','#26343a',.4,.34,0,2.4,.8,edge=.5,edgec='#a98a78',wet=.9); rib=M('rib','#c9b88f','#5e4d34','#4c5a42',.38,.45,0,4,.6,edge=.6,edgec='#f3e2b8',wet=.35,streak=.4,streakc='#5a5238'); rib2=M('rib2','#7a5b40','#2b1d16','#4d5e48',.35,.55,0,5,.7,edge=.95,edgec='#dcb887',wet=.4)
    bell=M('bellm','#d99c4a','#573614','#3f8f7c',.40,.26,.85,3.2,.45,edge=1,edgec='#ffe9b0',wet=.35)
    bin_=M('bin','#3a2c1a','#0a0b09','#1d4a42',.45,.4,.8,3,.5,edge=.5,edgec='#d9a65a',wet=.3); O=[]
    for s in (1,-1): o,g=shell(s,th,hide if s>0 else hide2,gum); O.append(o); teeth(s,th,rib,rib2)
    bell_(bell,bin_,iron); gullet(gum,th); brn=M('brn','#a9a792','#4f5a52','#5b7268',.4,.7,0,12,.5); barnacles(O[0],170,.085,brn,lambda p,n:p[2]>-1.2,3,.8,.14); barnacles(O[1],150,.080,brn,lambda p,n:p[2]>-1.2,5,.8,.14)
    # what was thrown at it, and what it took: a harpoon with its line
    p=on(1,th,.30,.55,.02); q=on(1,th,.30,.62,1.05); sweep([V(p),V(q)],[.028,.024],iron,k=8); rope([V(q),V(on(1,th,.27,.42,.75)),V(on(1,th,.24,.2,.32)),V(on(1,th,.22,-.1,.10))],.026,rope_)
def shoot3(i):
    """colour first, then height and nearness with every surface made to say where it is"""
    sc=bpy.context.scene; rig(2.2,k=1); e=math.radians(EL); D=20; cd=bpy.data.cameras.new('c'); cd.type='ORTHO'; cd.ortho_scale=SPAN; c=bpy.data.objects.new('c',cd); sc.collection.objects.link(c); sc.camera=c
    up=V((0,math.sin(e),math.cos(e))); c.location=V((0,-D*math.cos(e),D*math.sin(e)))+up*CY; c.rotation_euler=(math.pi/2-e,0,0); cd.clip_end=60; bpy.context.view_layer.update()
    aaa.go(target=V((0,0,.4)),H=5.2,key=112,fill=11,rim=70,rim2=34,top=30,low=1.4,sat=1.0,exp=.30,kpos=(-1.2,1.0,.75)); sc.render.engine='CYCLES'; sc.cycles.samples=SMP; sc.cycles.use_denoising=True; sc.render.film_transparent=True; sc.render.resolution_x=sc.render.resolution_y=PX; sc.render.resolution_percentage=100; sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'
    # a small warm light over the mouth: the lantern of whoever stands there
    pt((-.5,-1.0,2.6),150,'#ffb45a',.5); pt((-.2,-.3,.6),40,'#ffb45a',.3)
    sc.render.filepath=f'{OUTD}/c{i}.png'; bpy.ops.render.render(write_still=True)
    m=bpy.data.materials.new('pos'); m.use_nodes=True; N=m.node_tree.nodes; L=m.node_tree.links; N.clear(); g=N.new('ShaderNodeNewGeometry'); sx=N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Position'],sx.inputs[0]); cb=N.new('ShaderNodeCombineColor'); 
    for k,ax,a,b in ((0,2,-4.,4.),(1,1,-4.,4.)): r=N.new('ShaderNodeMapRange'); r.inputs[1].default_value=a; r.inputs[2].default_value=b; L.new(sx.outputs[ax],r.inputs[0]); L.new(r.outputs[0],cb.inputs[k])
    em=N.new('ShaderNodeEmission'); L.new(cb.outputs[0],em.inputs[0]); o=N.new('ShaderNodeOutputMaterial'); L.new(em.outputs[0],o.inputs[0]); 
    for ob in bpy.data.objects:
        if ob.type=='MESH': ob.data.materials.clear(); ob.data.materials.append(m)
    sc.view_settings.view_transform='Raw'; sc.view_settings.look='None'; sc.view_settings.exposure=0; sc.cycles.samples=6; sc.cycles.use_denoising=False; sc.cycles.max_bounces=0; sc.render.image_settings.color_depth='8'; sc.render.filepath=f'{OUTD}/d{i}.png'; bpy.ops.render.render(write_still=True)
if __name__=='__main__':
    import time as _t
    for n in (sys.argv[1] if len(sys.argv)>1 and sys.argv[1][0].isdigit() else '0,1,2,3,4,5').split(','): t0=_t.time(); scene(int(n)); shoot3(int(n)); print('frame',n,'%.0fs'%(_t.time()-t0),flush=True)
