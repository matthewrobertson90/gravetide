"""the five Named items of 15.0, u77 to u81, by the way of v5/uniq5.py. python3 finds.py u77 ... [-q] [final]"""
from shelf import *
from pyre import lantern
from stalker import poison
sys.path.append(base5.S+'/art/uniqA'); import post,traceback; import lib as _l; kit.OUT='/tmp/art/out'; ROOT=os.path.abspath(os.path.dirname(os.path.abspath(__file__))+'/../../..')
def u77(): # The Gutting Apron
    L=start(); le=M('apr','#8a5a3a','#3a2012',0,.35,'#d8a880',.8,cav='#0c0604',kind='leather',bump=.4,scale=4,wet=.6); bl=blood(e=.05); sa=L['salt']; dl=L['dleather']; ir=L['iron']; wo=L['drift']
    def P(x,z): return V3((x,-.10*(1-(x/.9)**2)-.05*math.cos(x*9)*max(0,(.4-z))*.5+.05*z,z))
    w=lambda z:float(np.interp(z,[-1.45,-1.2,.2,.42,.62,1.25],[.80,.84,.80,.66,.46,.38])); nx,nz=60,80; V=[P(w(z)*(i/(nx-1)*2-1),z-(.05*math.sin(i*.5) if j==0 else 0)) for j,z in enumerate(np.linspace(-1.45,1.25,nz)) for i in range(nx)]
    o=obj(V,[(j*nx+i,j*nx+i+1,(j+1)*nx+i+1,(j+1)*nx+i) for j in range(nz-1) for i in range(nx-1)],le,180); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=.05; act(o); bpy.ops.object.modifier_apply(modifier='s'); rough(o,.02,3,2)
    for k in (-1,1): tube([P(k*w(z),z)+V3((0,-.02,0)) for z in np.linspace(-1.45,1.25,30)],.030,dl,8)
    tube([P(x*.38,1.25)+V3((0,-.02,0)) for x in np.linspace(-1,1,8)],.034,dl,8)
    # the neck strap on its peg
    tube([(-.34,.02,1.20),(-.30,.05,1.55),(-.06,.02,1.84),(.06,.02,1.84),(.30,.05,1.55),(.34,.02,1.20)],.045,dl,10); tube([(0,.35,1.72),(0,.0,1.74),(0,-.22,1.76),(0,-.28,1.90)],[.06,.06,.05,.045],ir); [rivet(tuple(P(k*.33,1.16)+V3((0,-.04,0))),.05,L['bronze']) for k in(-1,1)]
    upd(); T=bvh([o]); on=lambda x,z,f=.012:onf(T,x,z,f)
    # what ran down it
    for x0,z0,l,r in ((-.12,.95,2.0,.13),(.10,.80,1.6,.10),(-.34,.30,1.3,.07),(.32,.45,1.7,.09),(.02,.2,1.55,.12),(.52,-.1,.9,.05),(-.55,-.2,.8,.05)):
        q=[on(x0+.03*math.sin(z*4+x0*9),z,-.005) for z in np.linspace(z0,z0-l,18)]; q=[p for p in q if p]; skin([ball(p,r*(.65+.5*abs(math.sin(i*.9+x0*7)))*(1.25-.6*i/len(q)),None,s=(1,.22,1.5),seg=12) for i,p in enumerate(q)],bl,.016,3)
    for i in range(34): 
        k=R.choice((-1,1)); z=R.uniform(-1.4,.35); p=on(k*(w(z)-.06),z,.0); p and salt(p,.10,7,sa,.034,i,(0,-1,0))
    for x in np.linspace(-.76,.76,14): p=on(x,-1.38,.0); p and salt(p,.08,7,sa,.034,int(x*50),(0,-1,0))
    # belt and knife
    q=[on(x,.16+.03*math.sin(x*3),.03) for x in np.linspace(-.78,.78,20)]; q=[p for p in q if p]; tube([p+V3((0,0,.05)) for p in q],.042,dl,8); tube([p-V3((0,0,.05)) for p in q],.042,dl,8); tube([p for p in q],.050,dl,8); [tube([q[i],q[i]+V3((k*.18,.05,-.10)),q[i]+V3((k*.26,.03,-.55))],[.05,.045,.03],dl) for i,k in((0,-1),(-1,1))]
    with group(T_((.36,-.32,.06),(0,28,8))): blade([(-.72,.10,.13,.004),(-.52,-.02,.16,.02),(-.25,-.10,.12,.03),(.05,-.09,.08,.03)],L['steel']); lathe([(.0,.02),(.10,.03),(.10,.09),(0,.10)],L['bronze'],24,s=(1.2,.7,1)); tube([(0,0,.08),(.01,0,.30),(-.02,0,.52)],[.065,.080,.060],L['bone'],14)
    barnacles(on(-.55,-1.15,.0),.12,7,L['barn'],(0,-1,0),.045,3); return (.06,0,-.22)
def u78(): # The Donkey's Lantern
    L=start(); ir=iron_('l',.45,'#a88058','#3c2a1c'); le=L['leather']; br=L['bronze']; lantern(ir,None,I4,1.05); ball((0,.05,-.10),.30,lum('#ff9a30',1.6,'#ffd890'),s=(.9,.7,1.5))
    # a halter strap buckled through the ring, and the bell that was on it
    S=[(.02,-.02,1.36),(-.50,.10,1.66),(-.62,.18,2.16),(-.10,.22,2.44),(.52,.18,2.18),(.44,.06,1.66),(.04,-.06,1.38)]
    for dz in (-.055,0,.055): tube([(x*(1+dz*.6),y,z+dz*.3) for x,y,z in S],.050,le,8)
    q=spl(S,10); [rivet(tuple(q[i]+V3((0,-.07,0))),.030,br) for i in(9,16,23,30,37,44)]; torus((-.60,.10,2.02),.13,.030,br,(pi/2,0,.2),(1,1,1.2)); tube([(-.66,.02,2.02),(-.50,.0,2.02)],.022,br,8)
    with group(T_((.62,-.26,1.28),(0,-10,0),.62)): lathe([(.0,-.02),(.12,-.02),(.20,-.08),(.26,-.22),(.29,-.45),(.35,-.68),(.47,-.86),(.52,-.92),(.52,-.98),(.46,-.98),(.40,-.88),(.30,-.68),(.24,-.45),(.20,-.2)],br,60); tube([(0,0,-.3),(.05,-.02,-.75),(.09,-.03,-1.06)],[.03,.035,.04],L['iron']); ball((.10,-.03,-1.12),.105,L['iron'],seg=20); torus((0,0,.08),.10,.035,br,(pi/2,0,0))
    tube([(.62,-.26,1.34),(.52,-.16,1.46),(.30,-.02,1.50)],.022,le,8); barnacles((-.40,-.50,-.74),.16,9,L['barn'],(-.2,-1,0),.05,3); weed([(.42,-.52,-.70),(.50,-.60,-1.0),(.42,-.58,-1.25)],.06,L['kelp'],2); light((0,-.9,0),2.2,'#ffb050'); light((0,0,.1),4,'#ffb050'); return (.08,0,.30)
def u79(): # The Night Operator
    L=start(); br=M('hb','#d8a850','#6e481a',1,.24,'#ffeab8',1,cav='#140a04',grime='#3da893',gamt=.35,bump=.2,scale=6); co=M('cw','#e08a4a','#7a3a18',1,.26,'#ffe0b0',1,bump=.2,scale=6); bk=M('ebon','#1a1614','#080606',0,.2,'#8a7a70',.6,bump=.1,wet=1); sp=lum('#58b8ff',2.6,'#c8ecff')
    # a band over the head seen a little from the front and side: two springs, an earpiece on the right, a pad on the left
    for y,r in ((-.13,.030),(.13,.030)): tube([(math.cos(a)*.98,y,.10+math.sin(a)*1.08) for a in np.linspace(-.12,pi+.12,40)],r,br,10)
    for a in np.linspace(.12,pi-.12,9): p=V3((math.cos(a)*.98,0,.10+math.sin(a)*1.08)); tube([p+V3((0,-.13,0)),p+V3((0,.13,0))],.022,br,8)
    for k in(-1,1): tube([(k*.98,-.13,.0),(k*.99,0,-.12),(k*.98,.13,.0)],.034,br,10); tube([(k*.99,0,-.06),(k*1.0,0,-.40)],.045,br,12); torus((k*.99,0,-.12),.065,.03,br,(0,pi/2,0))
    with group(T_((.93,-.03,-.62),(0,0,28))): lathe([(0,-.17),(.30,-.17),(.36,-.12),(.38,-.02),(.38,.06),(.33,.10),(.20,.12),(.18,.18),(0,.20)],br,72,rot=(0,-pi/2,0)); lathe([(.16,.10),(.34,.10),(.36,.16),(.30,.22),(.20,.20),(.12,.14)],bk,72,rot=(0,-pi/2,0)); torus((-.02,0,0),.385,.022,br,(0,pi/2,0)); [ball((.18,.22*math.cos(a),.22*math.sin(a)),.030,br,seg=14) for a in(.6,2.7,4.8)]
    with group(T_((-.96,0,-.52),(0,0,0))): block(L['dleather'],(0,0,0),(.12,.34,.40),(0,0,0),3,.02)
    W1=[(1.10,-.08,-.98),(1.05,-.15,-1.30),(.62,-.28,-1.52),(.05,-.35,-1.30),(-.30,-.35,-.92),(-.05,-.35,-.62),(.22,-.35,-.86),(-.05,-.38,-1.24),(-.55,-.38,-1.40),(-.86,-.38,-1.18)]; tube(W1,.036,co,10); wrap([(1.10,-.08,-.94),(1.07,-.14,-1.24)],[.045,.045],L['rope'],7,.018)
    e=V3((-.88,-.38,-1.14)); ball(e,.055,sp,seg=16); rn=random.Random(4)
    for a,l in((2.3,.42),(1.4,.36),(3.3,.34),(.5,.28),(4.3,.26)):
        P=[e]; 
        for i in range(5): P.append(e+V3((math.cos(a),0,math.sin(a)))*l*(i+1)/5+V3((rn.uniform(-1,1),0,rn.uniform(-1,1)))*.045)
        [tube([p,q],[.020*(1-i/6),.018*(1-i/6)],sp,6) for i,(p,q) in enumerate(zip(P,P[1:]))]
    light(tuple(e+V3((0,-.5,.1))),1.6,'#58b8ff'); barnacles((.98,-.36,-.86),.09,5,L['barn'],(.2,-1,-.2),.04,3); return (.20,0,.34)
def u80(): # Yellow Jack
    L=start(); fl_=M('flag','#f2b81c','#b57c0c',0,.6,'#ffe070',.6,cav='#3a2204',kind='cloth',bump=.5,scale=5,wet=.3,grime='#6a5216',gamt=.15); gl=glass('#c8ffd0'); po=poison('py',1.5); co=M('ck','#a87848','#4a2c14',0,.7,'#e0c090',.8,bump=.8,scale=9); rp=L['rope']
    # worn as a sash: a twisted loop, a knot in front, two torn tails
    n,m=150,26; V=[]
    for i in range(n):
        a=2*pi*i/n; c=V3((math.cos(a)*1.12,math.sin(a)*.70,.62+.10*math.cos(2*a)))
        for j in range(m): t=2*pi*j/m; f=.17*(1+.30*math.sin(t*4+a*7)+.12*math.sin(t*7-a*11)); V.append(c+V3((math.cos(a),math.sin(a)*.7,0)).normalized()*math.cos(t)*f*.75+V3((0,0,math.sin(t)*f*1.45)))
    obj(V,[(i*m+j,i*m+(j+1)%m,((i+1)%n)*m+(j+1)%m,((i+1)%n)*m+j) for i in range(n) for j in range(m)],fl_,180)
    skin([ball((.0,-.76,.46),.24,s=(1.1,.75,.9)),tube([(-.28,-.70,.66),(-.02,-.92,.52),(.26,-.78,.30)],[.10,.15,.10]),tube([(.26,-.70,.66),(.10,-.95,.46),(-.16,-.82,.26)],[.10,.12,.10])],fl_,.02,3,.02,7)
    def tail(x0,x1,z1,w0,w1,sd):
        nx,nz=40,60; V=[]
        for j in range(nz):
            t=j/(nz-1); c=x0+(x1-x0)*t; w=w0+(w1-w0)*t**.7
            for i in range(nx): u=i/(nx-1)*2-1; tear=.26*noise.noise(V3((u*4,sd,0)))+.16*noise.noise(V3((u*11,sd,3))); z=.34+(z1-.34)*t*(1+tear*t); V.append((c+u*w+.03*math.sin(t*9+sd),-.80-.10*t+.085*math.sin(u*6+t*2.5+sd)*(.4+t),z))
        o=obj(V,[(j*nx+i,j*nx+i+1,(j+1)*nx+i+1,(j+1)*nx+i) for j in range(nz-1) for i in range(nx-1)],fl_,180); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=.03; act(o); bpy.ops.object.modifier_apply(modifier='s')
    tail(-.08,-.42,-1.55,.14,.46,1); tail(.10,.46,-1.10,.14,.34,5)
    for x,z,s in((.30,-.18,1.),(-.20,-.42,1.1)):
        with group(T_((x,-1.12,z),(0,x*20,0),s)): lathe([(0,-.30),(.13,-.30),(.15,-.26),(.15,.06),(.12,.13),(.06,.17),(.06,.26),(.08,.28),(.05,.28),(.0,.28)],gl,36); lathe([(0,-.27),(.12,-.27),(.13,-.24),(.13,.02),(0,.03)],po,32); lathe([(0,.24),(.055,.24),(.065,.36),(0,.37)],co,18); torus((0,0,.20),.075,.018,rp)
        tube([(x,-1.12,z+.20*s),(x*.7,-1.10,z+.42),(x*.2,-1.0,.36)],.020,rp,8)
        light((x,-1.6,z),.8,'#6fff40')
    barnacles((.60,-.66,.62),.12,7,L['barn'],(.3,-1,0),.045,3); return (.16,0,.10)
def u81(): # The Barber's Basin
    L=start(); pw=M('pew','#b0bcc0','#4a565c',1,.27,'#ffffff',1,cav='#04080a',grime='#3f4a40',gamt=.5,kind='hammer',bump=.35,scale=4.5,wet=.2); le=L['leather']; br=L['bronze']; dk=M('tide','#3a2c1c','#140e08',0,.6,None,0,bump=.4,scale=8)
    # a barber's bowl turned over the head: a dome, a wide flat brim, the half moon that went round a neck cut out in front
    n,pr=160,[(0,1.02),(.30,.99),(.55,.86),(.70,.62),(.75,.34),(.76,.12),(.84,.02),(1.05,-.04),(1.36,-.10),(1.42,-.09),(1.43,-.13),(1.36,-.15),(1.04,-.09),(.80,-.04),(.70,.08),(.69,.34),(.64,.58),(.50,.79),(.28,.91),(0,.94)]
    b=lathe([(r,z) for r,z in pr],pw,n); cut(b,ball((.18,-1.50,-.08),.50,s=(1,1,1),seg=40)); b.data.materials.clear(); b.data.materials.append(pw); sharp(b,40)
    for v in b.data.vertices:
        for p,r,d in(((-.45,-.45,.70),.26,.15),((.52,-.42,.42),.20,.10),((.1,-.6,.82),.16,.07)): e=(v.co-V3(p)).length; v.co-=V3((v.co.x,v.co.y,v.co.z-.2)).normalized()*d*math.exp(-(e/r)**2)
    torus((0,0,.12),.775,.020,pw,seg=90); [torus((0,0,z),r,.030,dk,seg=90) for z,r in((.06,.70),)]
    P=[(math.cos(a)*1.40,math.sin(a)*1.40,-.11) for a in np.linspace(-pi/2+.50,1.5*pi-.24,80)]; tube(P,.034,pw,8)
    for k in(-1,1): 
        for d in(-.05,0,.05): tube([(k*(.72+d*.2),-.10+d,.05),(k*.76,-.20+d,-.35),(k*.62,-.32+d,-.85),(k*(.46+d),-.36+d,-1.30+.12*k)],.042,le,8)
        rivet((k*.79,-.24,.20),.05,br,(k*.9,-.5,.1))
    torus((-.46,-.42,-1.06),.12,.028,br,(pi/2,0,0),(1.1,1,.8)); [ball((.50+.02*i,-.41,-.80-.13*i),.022,L['void'],seg=10) for i in range(4)]
    with group(T_((-.02,-.0,0))): barnacles((-.98,-.80,-.05),.18,11,L['barn'],(-.1,-.5,1),.055,3); barnacles((.55,-.42,.52),.10,5,L['barn'],(.6,-.7,.4),.04,5)
    return (.34,0,.22)
# lib.shoot keeps a .blend beside the repository; here it goes to /tmp
import inspect; os.makedirs('/tmp/art/blend',exist_ok=True); exec(compile(inspect.getsource(_l.shoot).replace('/home/claude/studio/items/blend','/tmp/art/blend'),'shoot','exec'),vars(_l))
OPT=dict(u78=dict(bloom=.5),u79=dict(bloom=.5),u80=dict(bloom=.4))
if __name__=='__main__':
    a=sys.argv[1:]; q='-q' in a; os.makedirs('/tmp/art/item',exist_ok=True)
    for k in [x for x in a if x[0]=='u']:
        t=time.time()
        try:
            R.seed(5); _l.FILL=1; r=globals()[k](); o=dict(OPT.get(k,{})); b=o.pop('bloom',.32); o.setdefault('k',.95); _l.shoot(k,r,px=300 if q else 448,samples=12 if q else 28,**o)
            with open('/tmp/render.lock','w') as l: fcntl.flock(l,fcntl.LOCK_EX); __import__('aaa').go(); bpy.ops.render.render(write_still=True)
            post.finish(f'{kit.OUT}/{k}.png',f'{ROOT}/assets/item/{k}.webp' if 'final' in a else f'/tmp/art/item/{k}.webp',384,bloom=b,fill=.885 if b else .9,sat=1.0,rim=0); print('OK',k,round(time.time()-t),flush=True)
        except Exception: print('FAIL',k,traceback.format_exc()[-900:],flush=True)
