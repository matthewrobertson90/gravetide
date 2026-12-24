"""roster1 toolkit: the rivals library (rl.py) with paths and preview size patched, plus wicker pots, claws, glass, wax and shared materials.
usage: python3 <id>.py [final] [i|a]   env PV = preview pixels, SP = samples. Scratch in /tmp/r1, finals in assets/mon."""
import sys,os; sys.path.insert(0,'/home/claude/studio'); HERE=os.path.dirname(os.path.abspath(__file__)); ART=os.path.dirname(HERE)
import kit; kit.OUT='/tmp/r1'; os.makedirs('/tmp/r1/rivals',exist_ok=True)
PV=int(os.environ.get('PV','240')); SP=int(os.environ.get('SP','12'))
s=open(ART+'/rivals/rl.py').read().replace('/home/claude/studio/creB/lib.py',ART+'/creB/lib.py').replace('560 if size>700 else 420',str(PV)).replace('else 14); root','else %d); root'%SP)
s=s.replace("for im,s in zip(out,('','_a')): im.save(f'{D}{name}{s}.webp',quality=88,method=6)","save(name,out,D)").replace("    q=560; Wd=","    look(name,out); return\n    q=560; Wd=")
exec(compile(s,'rl.py','exec'),globals())
def save(name,out,D):
    for im,s in zip(out,('','_a')):
        for q in range(90,60,-2):
            im.save(f'{D}{name}{s}.webp',quality=q,method=6)
            if os.path.getsize(f'{D}{name}{s}.webp')<59000: break
        print(name+s,q,os.path.getsize(f'{D}{name}{s}.webp'))
def look(name,out):
    """both poses at 448, and a 70 px strip beside the nine"""
    S=Image.new('RGB',(448*2+8,448+88),(78,98,114)); D='/home/claude/gravetide/assets/mon/'
    for i,im in enumerate(out): im.save(f'/tmp/r1/{name}{"_a"*i}.png'); S.paste(im,(i*456,0),im)
    ns=['husk','hound','skitter','archer']+[0,1]+['acolyte','brute','wisp','crab','bloater','r_ferryman']
    for i,n in enumerate(ns): t=(out[n] if isinstance(n,int) else Image.open(f'{D}{n}.webp').convert('RGBA')).resize((70,70),Image.LANCZOS); S.paste(t,(8+i*74,456),t)
    S.save(f'/tmp/r1/{name}_look.png')
def run(name,build,**kw):
    ps=[p for p in 'ia' if p in sys.argv] or ('' if 'post' in sys.argv else 'ia')
    for p in ps: build(p)
    if all(os.path.exists(f'{OD}{name}_{p}.png') for p in 'ia'): post(name,448,**kw)
# ---------- things ----------
def claw(p,d,up,s,m,open_=.5):
    """crab pincer reaching along d"""
    with grp(frame(p,d,V(d).cross(V(up)),s)):
        sweep([(0,0,-.9),(.1,.1,-.45),(0,0,0)],[.13,.16,.12],m,k=9,lump=.2); a=open_
        sweep([(0,0,-.05),(0,.02,.22),(0,.04,.45)],[.13,.27,.2],m,k=12,flat=(1,.62),up=(0,1,0),lump=.15)
        sweep([(0,.12,.38),(0,.26+.1*a,.7),(0,.1+.18*a,1.05)],[.14,.12,.01],m,k=9,flat=(1,.8),up=(0,1,0)); sweep([(0,-.08,.38),(0,-.2-.25*a,.66),(0,-.02-.24*a,.98)],[.11,.085,.01],m,k=9,flat=(1,.8),up=(0,1,0))
        for i in range(3): ell((.0,.16+.05*a,.55+.13*i),(.05,.05,.05),m,seg=8)
def m_maw(): return M('gob','#1a0c0c','#050303',None,0,1,0,6,.1,edge=0,grime=0)
def m_tar():
    return bpy.data.materials.get('tar') or M('tar','#4a3a2a','#120d0a',None,0,.35,0,12,.6,wet=.6,edge=1)
def pot(M_,R,h,wk,wk2,rp,dark,seed=0,ribs=19,claws=None,cm=None):
    """inkwell crab pot in woven withy: base at local z 0, funnel neck at the top. claws = [(angle, z 0..1, size)]"""
    rs=random.Random(seed); P=np.array([(0,.93),(.12,1.0),(.3,1.02),(.5,.99),(.7,.88),(.86,.68),(.97,.45),(1.04,.36),(1.12,.4)]); sq=[rs.uniform(-.05,.05) for _ in range(4)]
    def at(a,t): r=np.interp(t,P[:,0],P[:,1])*R*(1+sq[0]*math.sin(2*a+seed)+sq[1]*math.cos(a+1)); return V((math.sin(a)*r,-math.cos(a)*r,t*h))
    with grp(M_):
        for i in range(ribs):
            a=i/ribs*6.2832+rs.uniform(-.05,.05); sweep([at(a+rs.uniform(-.03,.03),t) for t in (-.02,.15,.35,.55,.74,.88,.98,1.06,1.15+rs.uniform(0,.12))],[R*.036]*7+[R*.03,R*.014],wk,k=7,n=34,lump=.15,seed=i)
        rows=[(.03,1),(.09,1),(.22,0),(.28,0),(.43,1),(.49,0),(.63,0),(.68,1),(.8,0),(.85,0),(.97,1),(1.02,1)]
        for j,(t,big) in enumerate(rows):
            n=ribs*2; pts=[]
            for i in range(n*2+1): a=i/(n*2)*6.2832; q=at(a,t+.012*math.sin(a*3+j)); o=V((math.sin(a),-math.cos(a),0)); pts.append(q+o*R*.036*math.cos(i*math.pi/2+j*math.pi))
            sweep(pts,R*(.052 if big else .036),wk2 if j%3==1 else wk,k=6,n=len(pts)*2,cap=False)
        torus((0,0,.0),R*.95,R*.075,dark if 0 else m_tar(),(0,0,1),k=9,n=50); torus((0,0,h*1.0),R*.42,R*.06,m_tar(),(0,0,1),k=8,n=30)
        ell((0,0,h*.45),(R*.8,R*.8,h*.42),dark,seg=20)
        for a,l in ((rs.uniform(0,6),.5),(rs.uniform(0,6),.35)): q=at(a,.98); sweep([q,q+V((math.sin(a),-math.cos(a),.6))*.1,q+V((math.sin(a),-math.cos(a),.9))*.16*l*2],[R*.03,R*.026,.003],wk,k=5)
        for a,t,z in claws or []:
            q=at(a,t); o=V((math.sin(a),-math.cos(a),.15)); claw(q+o*z*.35,o+V((rs.uniform(-.4,.4),0,rs.uniform(-.2,.5))),(0,.2,1),z,cm,rs.uniform(.4,1))
def glassM(name='glass',tint='#cfeee6',glowc=None,es=0):
    """thin blown glass: clear in the middle, bright at the edge"""
    m=bpy.data.materials.new(name); m.use_nodes=True; N=m.node_tree.nodes; L=m.node_tree.links; N.clear(); o=N.new('ShaderNodeOutputMaterial'); p=N.new('ShaderNodeBsdfPrincipled'); t=N.new('ShaderNodeBsdfTransparent'); x=N.new('ShaderNodeMixShader'); lw=N.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value=.45; r=N.new('ShaderNodeMapRange'); r.inputs['To Min'].default_value=.3; r.inputs['To Max'].default_value=.95
    p.inputs['Base Color'].default_value=rgb(tint); p.inputs['Roughness'].default_value=.08; p.inputs['Coat Weight'].default_value=1; L.new(lw.outputs['Facing'],r.inputs[0]); L.new(r.outputs[0],x.inputs[0]); L.new(t.outputs[0],x.inputs[1]); L.new(p.outputs[0],x.inputs[2]); L.new(x.outputs[0],o.inputs[0])
    if glowc: p.inputs['Emission Color'].default_value=rgb(glowc); p.inputs['Emission Strength'].default_value=es
    return m
def mats():
    d={}; a=lambda n,*x,**k:d.__setitem__(n,M(n,*x,**k))
    a('oil','#b58a3a','#4e3514','#5b6a3a',.35,.45,0,4,.5,streak=.4,streakc='#d8c890',edge=.8,wet=.4); a('oilg','#5a6a4a','#1b2a24','#6d7a45',.35,.42,0,4,.45,wet=.55,streak=.5,streakc='#a9b89a',edge=.7)
    a('knit','#c9bd9a','#6b6248','#5d6d4c',.35,.8,0,8,.6,st=(1,1,4),edge=.6,streak=.25,streakc='#5b5a42'); a('knitr','#8c3b34','#351412',None,0,.8,0,9,.6,st=(1,1,4),edge=.7)
    a('skin','#a8a690','#5d6358','#7a5a50',.3,.45,0,7,.5,wet=.5,sss=.12); a('nail','#4c4c3e','#22221c',None,0,.35,0,9,.2); a('lea','#5a3c28','#21150e',None,0,.45,0,8,.5,wet=.4,edge=.9)
    a('wood','#a07c50','#432e1c','#5b6a3a',.35,.6,0,5,.7,st=(3,3,.4),edge=.6,streak=.2,wet=.15); a('iron','#5c676b','#20272b','#8a4a2a',.55,.42,.8,8,.5,edge=.9); a('rust','#8a5232','#36231a','#a5572b',.55,.6,.5,6,.7,edge=.8,streak=.25,edgec='#e8c9a0')
    a('brass','#c79a4a','#5a3b18','#3f8a78',.4,.35,.75,9,.5,edge=.9,edgec='#ffe9b0'); a('rope','#b2945f','#57452c',None,0,.85,0,20,.6); a('kelp','#6d8a3a','#25371f',None,0,.35,0,7,.3,wet=.6); a('barn','#cfcdb8','#7f8b80','#5b7268',.35,.7,0,16,.5); a('trou','#3d4d54','#141d22',None,0,.7,0,6,.5,streak=.3,edge=.6)
    a('bone','#f1e4c4','#9a8258',None,0,.4,0,6,.5,streak=.35,streakc='#55503c',wet=.2,edge=.4); a('dark','#0f2226','#050c0f',None,0,.9,0,6,.2,edge=0); a('coral','#d8583f','#7a2018','#e0a070',.3,.35,0,9,.4,wet=.5,edge=.7,edgec='#ffd9b0')
    return d
