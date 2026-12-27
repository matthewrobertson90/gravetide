"""The harbour seen from the water, at night: three ranks of houses on a hill, a quay, one lamp by the winch. Each person brought home lights one window (harbour.js, V.home).
PYTHONPATH=<bpy> python3 home.py p|l [scale] [samples]     renders by night (a) and with only the windows lit (l) to /tmp/art_home/out
NOBPY=1 python3 home.py put                  writes the places into harbour.js
NOBPY=1 python3 home.py p|l [scale] [save]                 puts them together. Writes assets/place/harbour_p|l.webp (dark), _lit.webp (what the windows add, for mix-blend-mode: screen) and windows.json (where each one is, and its reflection)"""
import sys,os; sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../down'))
from ek import *
import json
OUT_=os.environ.get('HOME_OUT','/tmp/art_home/out'); os.makedirs(OUT_,exist_ok=True); HM=os.path.dirname(os.path.abspath(__file__))
# picture size, lens in pixels, horizon line, middle; the eye is out on the water, a little above it
FR=dict(p=dict(W=1000,H=1600,f=1700,hz=900,cx=500),l=dict(W=1800,H=1000,f=1550,hz=600,cx=900))
EYE=3.4; D0=46.; QZ=1.5   # height of the eye, how far off the quay is, how high the quay stands
W_=[(3.05,.22+.85,1.04,1.5),(1.25,.22+2.95+.68,.92,1.45),(3.45,.22+2.95+.68,.92,1.45)]  # the three windows of a house, as town.py cuts them (slope 0)
# rank, where along it, how high, which house, size
def plan():
    R=random.Random(11); L=[]
    for r,(y,z,x0,n) in enumerate(((0,QZ,-31.2,13),(8.2,QZ+5.6,-33.8,14),(16.6,QZ+11.2,-36.0,15),(25,QZ+16.8,-38.2,16))):
        x=x0
        for i in range(n):
            s=R.uniform(.95,1.06); L.append(dict(r=r,x=x,y=y+R.uniform(-.35,.35),z=z+R.uniform(-.25,.45)*(r>0),h=(i*2+r*3+R.randrange(2))%6,s=s)); x+=4.8*s+(R.choice((0,0,.05,1.1)) if r else R.choice((0,.02,.04,.9)))
    return L
def windows(v):
    "those of this framing inside the part every screen shows. build() keeps the 24 that are seen whole and writes them to seen_<v>.json"
    F=FR[v]; C=[]; P=plan()
    for i,q in enumerate(P):
        for j,(x,z,a,h) in enumerate(W_):
            if q['r'] and j==0: continue
            X,Y,Z=q['x']+x*q['s'],q['y'],q['z']+(z+h/2)*q['s']; d=D0+Y; px=F['cx']+F['f']*X/d; py=F['hz']+F['f']*(EYE-Z)/d; k=F['f']/d*q['s']
            C.append(dict(i=i,j=j,X=X,Y=Y,Z=Z,s=q['s'],w=a,h=h,x=px,y=py,k=k,ry=F['hz']+F['f']*(EYE+Z)/d,r=q['r']))
    hw=F['W']*(.40 if v=='p' else .30); C=[c for c in C if abs(c['x']-F['cx'])<hw]; return C
def seen(v): D=json.load(open(f'{OUT_}/seen_{v}.json')); return [c for c in windows(v) if [c['i'],c['j']] in D]
if not NB:
    import kit; from town import *
    from mathutils import Matrix,Vector
    def build(v):
        reset(); t=mats_(); t.lampglass=lampglass(True,5.); t.flame_=emis('#ffd08a',26); t.flame_['lamp']=0; R=random.Random(4)
        P=[proto(house(t,s,slope=0,kind=k,storeys=2),'h%d'%s) for s,k in enumerate(('eaves','eaves','gable','eaves','gable','eaves'))]
        for q in plan(): put(P[q['h']],Matrix.Translation((q['x'],q['y'],q['z']))@Matrix.Scale(q['s'],4))
        # what the ranks stand on, the quay and its stones
        blocks([((0,14,QZ-1.6),(90,28,3)),((0,21,QZ+3.9),(90,24.4,3.2)),((0,29,QZ+9.4),(110,24.4,3.2)),((0,38,QZ+15),(120,24.4,3.2)),((0,5.2,QZ+1.5),(110,1.5,9)),((0,13.4,QZ+7),(110,1.5,9)),((0,21.8,QZ+12.6),(110,1.5,9)),((0,31,QZ+18),(120,1.5,9))],t.mort,.05,0,3,1)
        B=[]; z=-1.2
        while z<QZ-.3:
            x=-30+R.uniform(0,1)
            while x<30: l=R.uniform(.7,1.5); B.append(((x+l/2,-3.0+R.gauss(0,.02),z+.2),(l-.015,.5,.385),(0,0,R.gauss(0,.004)),None)); x+=l
            z+=.4
        blocks(B,t.st,.035,.008,.2,3); x=-30; B=[]
        while x<30: l=R.uniform(1.1,2.0); B.append(((x+l/2,-2.8,QZ-.12),(l-.015,1.3,.30),(R.gauss(0,.004),0,0),None)); x+=l
        blocks(B,t.trim,.04,.008,.2,4); blocks([((0,-1.2,QZ-.25),(62,2.6,.4))],t.step,.03,0,1.2,5)
        for y,z in ((8.2,QZ+5.6),(16.6,QZ+11.2),(25,QZ+16.8)): blocks([((x,y-1.7,z-.9),(1.2,.4,2.6)) for x in np.arange(-30,30,1.22)],t.st2,.04,.01,.3,int(y))
        for i in range(70): x=R.uniform(-26,26); kelp((x,-3.28,R.uniform(.35,QZ-.2)),R.uniform(.35,1.1),t.weed,i,.07,5)
        # mooring posts, a rope between them, the lamp by the winch
        xs=(-9.5,-5.9,-2.0,3.1,6.6,10.8); tubes([(np.array([[x,-3.5,-2],[x+.05,-3.5,QZ+.55]]),.15) for x in xs],t.sash,10); [rope([(a,-3.5,QZ+.3),(a+(b-a)*.3,-3.55,QZ-.15),(a+(b-a)*.65,-3.55,QZ-.18),(b,-3.5,QZ+.3)],.045,t.rope) for a,b in zip(xs,xs[1:])]
        lx=.55; post=proto(lamppost(t,True,4.2),'post'); put(post,Matrix.Translation((lx,-2.2,QZ))); pt((lx,-2.2,QZ+4.15),300,'#ffa64e',.09)
        # the church behind, only an outline
        blocks([((-8.6,35,QZ+24),(3.2,3.2,13))],t.st2,.05,.01,.5,8); tubes([(np.array([[-8.6,35,QZ+30.4],[-8.55,35,QZ+35],[-8.45,35,QZ+40.5]]),np.array([2.3,1.15,.03]))],t.slate,8)
        # the lit panes: a warm room behind each of the 24, brighter low down
        bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); E=Vector((0,-D0,EYE)); K=[]
        for c in windows(v):
            n=0
            for a in (-.42,0,.42):
                for b in (-.44,-.2,.1,.42):
                    p=Vector((c['X']+a*c['w']*c['s'],c['Y']+.05*c['s'],c['Z']+b*c['h']*c['s'])); hit,q,*_=bpy.context.scene.ray_cast(dg,E,(p-E).normalized(),distance=(p-E).length+.3); n+=not hit or (q-E).length>(p-E).length-.12
            c['n']=n; K.append(c)
        K=sorted([c for c in K if c['n']>=11],key=lambda c:(c['r'],abs(c['x']-FR[v]['cx']))); print('seen whole',len(K),[sum(c['r']==r for c in K) for r in range(4)],flush=True)
        # the nearest ranks first, but every rank has some
        Q=[c for r in range(4) for c in [k for k in K if k['r']==r][:3]]; K=(Q+[c for c in K if c not in Q])[:24]; json.dump([[c['i'],c['j']] for c in K],open(f'{OUT_}/seen_{v}.json','w'))
        lit=[]
        for c in seen(v):
            g=G('pane'); o=g.obj(); sp=g.N.new('ShaderNodeSeparateXYZ'); g.L.new(o,sp.inputs[0]); n=g.noise(g.map(o,(7,1,.8)),1.3,3,.5); k=g.math('MULTIPLY',g.rng(n,.3,.7,.55,1.1),g.rng(sp.outputs[2],-.7,.7,1.25,.45)); g.p.inputs['Base Color'].default_value=(.01,.01,.01,1); g.set(g.p.inputs['Emission Color'],g.scale(g.mix('#a8440f','#ffbb62',k),k)); g.p.inputs['Emission Strength'].default_value=2.6; g.m['lamp']=1
            a,h=c['w']/2*c['s'],c['h']/2*c['s']; o=mesh('pane',[(-a,0,-h),(a,0,-h),(a,0,h),(-a,0,h)],[(0,1,2,3)],g.m,{'e':('FLOAT',np.zeros(4)),'r':('FLOAT',np.full(4,.5))},smooth=False); o.location=(c['X'],c['Y']+.19*c['s'],c['Z']); lit.append(o)
            l=bpy.data.lights.new('w','AREA'); l.energy=16; l.size=.8; l.color=C('#ff9d45'); q=bpy.data.objects.new('w',l); q['win']=1; q.location=(c['X'],c['Y']-.35,c['Z']-.1); q.rotation_euler=(math.radians(62),0,0); bpy.context.collection.objects.link(q)
        g=G('sea'); w=g.map(g.pos(),(.55,1.6,1)); b=g.bump(g.math('ADD',g.noise(w,.8,4,.5,.4),g.math('MULTIPLY',g.noise(w,4.,3,.5),.2)),.30,.06); g.p.inputs['Base Color'].default_value=(*C('#04141a'),1); g.p.inputs['Roughness'].default_value=.05; g.p.inputs['IOR'].default_value=1.5; g.L.new(b,g.p.inputs['Normal']); mesh('water',[(-300,-60,0),(300,-60,0),(300,60,0),(-300,60,0)],[(0,1,2,3)],g.m)
        bpy.context.view_layer.update(); return lit
    def main(v,q,n):
        F=FR[v]; t0=time.time(); lit=build(v); c=bpy.data.cameras.new('c'); c.sensor_fit='HORIZONTAL'; c.sensor_width=36; c.lens=F['f']/F['W']*36; c.shift_x=(F['W']/2-F['cx'])/F['W']; c.shift_y=(F['hz']-F['H']/2)/F['W']; c.clip_end=2000; o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); S=bpy.context.scene; S.camera=o; o.location=(0,-D0,EYE); o.rotation_euler=(math.pi/2,0,0); r=S.render; r.resolution_x=round(F['W']*q); r.resolution_y=round(F['H']*q); r.resolution_percentage=100
        l=bpy.data.lights.new('moon','SUN'); l.energy=1.5; l.angle=.3; l.color=C('#a9d4e4'); m=bpy.data.objects.new('moon',l); m['sky']=1; bpy.context.collection.objects.link(m); m.rotation_euler=Vector((.8,1,-.9)).to_track_quat('-Z','Y').to_euler()
        w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; N=w.node_tree.nodes; L=w.node_tree.links; bg=N.get('Background') or N.new('ShaderNodeBackground'); tc=N.new('ShaderNodeTexCoord'); s=N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Generated'],s.inputs[0]); rr=N.new('ShaderNodeValToRGB'); e=rr.color_ramp.elements; e[0].color=(*C('#5f8088')*.8,1); e[1].color=(*C('#0d1c25')*.8,1); a=e.new(.18); a.color=(*C('#38555f')*.7,1); a=e.new(.45); a.color=(*C('#182d38')*.8,1); L.new(s.outputs['Z'],rr.inputs[0]); L.new(rr.outputs[0],bg.inputs[0]); print('build %.0fs'%(time.time()-t0),flush=True)
        r.film_transparent=True; S.view_settings.view_transform='Raw'; i=r.image_settings; i.file_format='OPEN_EXR'; i.color_mode='RGBA'; i.color_depth='32'; y=S.cycles; y.samples=n; y.max_bounces=4; y.diffuse_bounces=2; y.glossy_bounces=2; y.sample_clamp_indirect=3; y.use_denoising=True; y.use_adaptive_sampling=True; y.adaptive_threshold=.03
        for k in 'al':
            on=k=='l'; bg.inputs[1].default_value=0 if on else 1.25
            for o in bpy.data.objects:
                if o.type=='LIGHT': o.hide_render=bool(o.get('win'))!=on
            for o in lit: o.hide_render=not on

            for m in bpy.data.materials:
                if m.name.startswith('emis') or m.name.startswith('lampglass'): m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value*=0 if on else 1
            t0=time.time(); r.filepath=f'{OUT_}/{v}_{k}.exr'; bpy.ops.render.render(write_still=True); print(k,'%.0fs'%(time.time()-t0),flush=True)

def tone(c,q):
    w,h=c.shape[1],c.shape[0]; s=cv2.resize(c,(w//4,h//4),interpolation=cv2.INTER_AREA); b=sum(cv2.GaussianBlur(np.maximum(s-.35,0),(0,0),r*q/4)*k for r,k in ((8,.30),(30,.16),(90,.06))); c=(c+cv2.resize(b,(w,h),interpolation=cv2.INTER_CUBIC))*1.25; c=c*(c*2.51+.03)/(c*(c*2.43+.59)+.14); c=np.clip(c,0,1)**(1/2.2); return np.clip(.40+(c-.40)*1.10,0,1)
def comp(v,q,save):
    F=FR[v]; A,L=[np.nan_to_num(exr(f'{OUT_}/{v}_{k}.exr')) for k in 'al']; h,w=A.shape[:2]; q=w/F['W']; a1=np.clip(A[...,3:],0,1); A=np.clip(A[...,:3],0,20); L=np.clip(L[...,:3],0,20); U,V=np.meshgrid(np.arange(w,dtype=np.float32)+.5,np.arange(h,dtype=np.float32)+.5); dx=(U-F['cx']*q)/(F['f']*q); dz=-(V-F['hz']*q)/(F['f']*q); e=np.maximum(dz,0)*2.2
    sky=mixc(C('#7fa0a5')*.42,C('#0e1e27')*.7,ss(0,.6,e)**.6); cl=fbm(dx*3.2/(e+.2),1.3/(e+.14),6,s=21); cl2=fbm(dx*2,e*11+dx,5,s=4); sky=sky*(1-.6*ss(-.08,.42,cl*.7+cl2*.6)*ss(0,.1,e))[...,None]; A=A*a1+sky*(1-a1) if A.max()>0 else A
    def fin(c):
        c=tone(c,q); l=(c@np.array([.3,.59,.11],np.float32))[...,None]; sh=np.array([10,20,23],np.float32)/255; c=np.clip(c+sh*(1-l)**5*.95*(1-c),0,1); r=np.sqrt(((U/w-.5)*1.05)**2+((V/h-.5)*.9)**2); c=c*(1-.28*ss(.36,.80,r))[...,None]; u=(np.clip(c,0,1)*255).astype(np.uint8); return u*.66+kuwahara(u,2).astype(np.float32)*.34
    d,f=fin(A),fin(A+L); add=255*(1-(255-np.maximum(f,d))/np.maximum(255-d,1)); add=np.where(add<3,0,add); n=np.random.default_rng(1).normal(0,1.3,(h,w,1)); 
    J=[dict(x=round(c['x']/F['W'],4),y=round(c['y']/F['H'],4),w=round(c['w']*c['k']/F['W'],4),h=round(c['h']*c['k']/F['H'],4),ry=round(c['ry']/F['H'],4),r=c['r']) for c in seen(v)]
    for u,k in ((d+n,''),(add,'_lit')):
        im=Image.fromarray(np.clip(u,0,255).astype(np.uint8)); im.save(f'{OUT_}/harbour_{v}{k}.png')
        if save: im.resize((F['W'],F['H']),Image.LANCZOS).save(f'{GT}/assets/place/harbour_{v}{k}.webp',quality=84,method=6)
    Image.fromarray(np.clip(f,0,255).astype(np.uint8)).save(f'{OUT_}/full_{v}.png')
    if save: fn=HM+'/windows.json'; D=json.load(open(fn)) if os.path.exists(fn) else {}; D[v]=J; json.dump(D,open(fn,'w'))
    print(len(J))
def order(v,L):
    "spread out, and the window behind the quay lamp last"
    lx=.5+FR[v]['f']*.55/(D0-2.2)/FR[v]['W']; L=[L[i*7%24] for i in range(24)]; b=min((c for c in L if c['r']==0),key=lambda c:abs(c['x']-lx)+abs(c['y']-min(q['y'] for q in L if q['r']==0))); L.remove(b); return L+[b]
def put_():
    "the places into harbour.js (HOME_W), spread so that the first people do not all live side by side"
    import re; D=json.load(open(HM+'/windows.json')); f=GT+'/harbour.js'; s=open(f).read(); T='{ '+', '.join(f"{v}: ["+', '.join('['+', '.join(f'{c[k]:g}' for k in ('x','y','w','h','ry'))+f", {int(c['r']==0)}]" for c in order(v,D[v]))+']' for v in D)+' }'; s,n=re.subn(r'HOME_W = \{.*?\},\n    who',lambda m:f'HOME_W = {T},\n    who',s,flags=re.S); assert n==1; open(f,'w').write(s)
if __name__=='__main__':
    a=sys.argv[1:]; v=a[0]
    if v=='put': put_(); sys.exit()
    q=float(a[1]) if len(a)>1 else .4
    if NB: comp(v,q,'save' in a)
    else: main(v,q,int(a[2]) if len(a)>2 else 12)
