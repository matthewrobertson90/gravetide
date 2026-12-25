"""The way down: one street, two framings, lamps lit and dark.
python3 down.py p|l [scale] [samples]      renders light by light (sky only, lamps only, and what the water mirrors of each) to /tmp/art_down/out
NOBPY=1 python3 down.py p|l [scale] [save]  puts them together: the water, its depth, the glow of every lamp. Writes assets/bio and lamps.json"""
from ek import *
import json
OUT_=os.environ.get('DOWN_OUT','/tmp/art_down/out'); os.makedirs(OUT_,exist_ok=True)
# picture size, lens in pixels, horizon line and the line of sight across, all in final pixels
FR=dict(p=dict(W=936,H=2026,f=1120,hz=535,cx=468),l=dict(W=1920,H=1080,f=1000,hz=170,cx=1120))
EYE=1.70; SL=.5; ZW=-3.05   # the street falls one in two; the water lies six metres on
LY=[6.8,11.6,17.0,23.2,30.6,40,52,68,90,121,166,232]; LX=2.12; LH=4.2
LAMPS=[((-LX if i%2==0 else LX),y,-SL*y+LH-.10) for i,y in enumerate(LY)]
if not NB:
    import kit; from town import *
    def build(q):
        reset(); t=mats_(); t.lampglass=lampglass(True,5.); t.flame_=emis('#ffd08a',26); t.flame_['lamp']=1; R=random.Random(5)
        P=[proto(house(t,s,lit=l,kind=k,storeys=n),'h%d'%s) for s,l,k,n in ((0,(),'eaves',2),(1,(1,),'eaves',2),(2,(),'gable',2),(3,(2,'fan'),'gable',2),(4,(0,),'eaves',2),(5,(),'eaves',3))]; far=proto(house(t,9,detail=0,lit=(1,)),'far')
        order={-1:[0,2,1,5,3,0,4,2,1,0,3,5,4,2,0,1],1:[2,4,0,3,1,5,2,0,4,1,0,2,3,0,1,4]}
        for s in (-1,1):
            for i in range(44): y0=-1.6+4.8*i+(1.7 if s>0 else 0); put(P[order[s][i]] if i<15 else far,side(s,y0,-SL*y0))
        # the steps: long stones, hollowed in the middle by feet
        S=[]; tr=.36
        for i in range(int(.4/tr),int(66/tr)):
            y=i*tr; x=-3.15
            while x<3.12:
                l=min(R.uniform(.8,1.7),3.15-x); l=3.15-x if 3.15-x-l<.4 else l; c=x+l/2; near=y<24; S.append(((c,y+tr/2-.02+R.gauss(0,.008),-SL*y-.17-.05*math.exp(-(c/1.1)**2)+R.gauss(0,.007)),(l-.014,tr+.05,.30),(R.gauss(0,.008),.03*math.tanh(-c)*math.exp(-abs(c)/1.5)+R.gauss(0,.005),R.gauss(0,.006)),None)); x+=l
        n=[s for s in S if s[0][1]<9]; blocks(n,t.step,.035,.009,.06,3,skip=((2,-1),(1,1))); blocks([s for s in S if s[0][1]>=9],t.step,.035,.008,.22,4,skip=((2,-1),(1,1)))
        blocks([((0,y,-SL*y-.2),(6.3,.72*1.02,.4)) for y in np.arange(66,235,.72)],t.step,.04,0,3,5)
        # lamps
        post=proto(lamppost(t,True,LH),'post')
        for i,(x,y,z) in enumerate(LAMPS): put(post,Matrix.Translation((x,y,-SL*y))@Euler((0,0,.0)).to_matrix().to_4x4()); pt((x,y,z+.05),260,'#ffa64e',.09); blocks([((x,y,-SL*y-.12),(.74,.74,.5))],t.trim,.04,.006,.12,i)
        # a rope for a rail, on short iron posts
        rx=1.42; ys=np.arange(.6,64,2.6); Q=[]
        for y in ys: b=-SL*y; Q+=[(np.array([[rx,y,b-.3],[rx,y,b+.98]]),.024),(np.array([[rx+math.cos(a)*.055,y,b+1.02+math.sin(a)*.055] for a in np.linspace(0,6.283,14)]),.013)]
        tubes(Q,t.iron,8); [rope([(rx,a,-SL*a+1.02),(rx,a+(b-a)*.28,-SL*(a+(b-a)*.28)+.86),(rx,a+(b-a)*.6,-SL*(a+(b-a)*.6)+.80),(rx,b,-SL*b+1.02)],.030 if a<20 else .034,t.rope) for a,b in zip(ys,ys[1:])]
        # weed on the treads near the tide line, silt further down
        for i in range(90): y=R.uniform(4.6,16); x=R.choice((-1,1))*R.uniform(1.9,3.0); kelp((x,y,-SL*y+.05),R.uniform(.15,.45),t.weed,i,.05,5,(R.gauss(0,.4),1,-.5))
        bpy.context.view_layer.update()
    def camera_(F,q):
        c=bpy.data.cameras.new('c'); c.sensor_fit='HORIZONTAL'; c.sensor_width=36; c.lens=F['f']/F['W']*36; c.shift_x=(F['W']/2-F['cx'])/F['W']; c.shift_y=(F['hz']-F['H']/2)/F['W']; c.clip_start=.05; c.clip_end=2000; o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); bpy.context.scene.camera=o; o.location=(0,0,EYE); o.rotation_euler=(math.pi/2,0,0); r=bpy.context.scene.render; r.resolution_x=round(F['W']*q); r.resolution_y=round(F['H']*q); r.resolution_percentage=100
    def world_(k):
        w=bpy.data.worlds.new('w'); bpy.context.scene.world=w; w.use_nodes=True; N=w.node_tree.nodes; L=w.node_tree.links; bg=N.get('Background') or N.new('ShaderNodeBackground'); tc=N.new('ShaderNodeTexCoord'); s=N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Generated'],s.inputs[0]); r=N.new('ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].position=0; e[0].color=(*C('#7f9fa6')*.75,1); e[1].position=1; e[1].color=(*C('#152a35')*.8,1); a=e.new(.12); a.color=(*C('#3f5e69')*.7,1); a=e.new(.35); a.color=(*C('#1c3541')*.8,1); L.new(s.outputs['Z'],r.inputs[0]); L.new(r.outputs[0],bg.inputs[0]); bg.inputs[1].default_value=k
    def shot(f,n,b=4):
        s=bpy.context.scene; r=s.render; r.film_transparent=True; s.view_settings.view_transform='Raw'; s.view_settings.look='None'; i=r.image_settings; i.file_format='OPEN_EXR'; i.color_mode='RGBA'; i.color_depth='32'; c=s.cycles; c.samples=n; c.max_bounces=b; c.diffuse_bounces=2; c.glossy_bounces=2; c.sample_clamp_indirect=3; c.use_denoising=n>4; c.use_adaptive_sampling=n>4; c.adaptive_threshold=.03; r.filepath=f; t0=time.time()
        if os.environ.get('ONLY') and os.path.basename(f)[:-4].split('_')[1] not in os.environ['ONLY'].split(','): return # ONLY=l,x renders just those passes
        bpy.ops.render.render(write_still=True); print(os.path.basename(f),'%.0fs'%(time.time()-t0),flush=True)
    def lampmode(on,sky):
        for o in bpy.data.objects:
            if o.type=='LIGHT': o.hide_render=(o.data.type=='POINT')!=on
        for m in bpy.data.materials:
            if m.get('lamp'): p=m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength']; m['s0']=m.get('s0',p.default_value); p.default_value=m['s0'] if on else 0
        world_(sky)
    SUN=[]
    def mirror():
        "still water seen alone: what it mirrors, already weighted by how much a surface mirrors at that slant"
        for o in bpy.data.objects:
            if o.type!='LIGHT': o.visible_camera=False
        g=G('mir'); w=g.map(g.pos(),(.45,1.5,1)); b=g.bump(g.math('ADD',g.noise(w,.9,4,.5,.4),g.math('MULTIPLY',g.noise(w,5.,3,.5),.16)),.24,.05); gl=g.N.new('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value=.02; gl.inputs[0].default_value=(1,1,1,1); g.L.new(b,gl.inputs['Normal']); f=g.N.new('ShaderNodeFresnel'); f.inputs[0].default_value=1.33; g.L.new(b,f.inputs['Normal']); tr=g.N.new('ShaderNodeEmission'); tr.inputs[0].default_value=(0,0,0,1); x=g.N.new('ShaderNodeMixShader'); g.L.new(f.outputs[0],x.inputs[0]); g.L.new(tr.outputs[0],x.inputs[1]); g.L.new(gl.outputs[0],x.inputs[2]); g.L.new(x.outputs[0],g.N.get('Material Output').inputs[0]); mesh('water',[(-900,-5,ZW),(900,-5,ZW),(900,1900,ZW),(-900,1900,ZW)],[(0,1,2,3)],g.m)
    def main(v,q,n):
        F=FR[v]; t0=time.time(); build(q); camera_(F,q); l=bpy.data.lights.new('sun','SUN'); l.energy=1.0; l.angle=.35; l.color=C('#a9d4e4'); o=bpy.data.objects.new('sun',l); bpy.context.collection.objects.link(o); SUN.append(o); o.rotation_euler=Vector((-.42,-1,-.75)).to_track_quat('-Z','Y').to_euler(); l=l.copy(); l.energy=.34; o=bpy.data.objects.new('sun2',l); bpy.context.collection.objects.link(o); SUN.append(o); o.rotation_euler=Vector((.75,-.8,-.6)).to_track_quat('-Z','Y').to_euler(); print('build %.0fs'%(time.time()-t0),flush=True); k=f'{OUT_}/{v}_'
        lampmode(False,.55); shot(k+'a.exr',n); lampmode(True,0.); shot(k+'l.exr',n)
        m=bpy.data.materials.new('aux'); m.use_nodes=True; N=m.node_tree.nodes; L=m.node_tree.links; N.clear(); g=N.new('ShaderNodeNewGeometry'); a=N.new('ShaderNodeVectorMath'); a.inputs[1].default_value=(500,500,500); L.new(g.outputs['Position'],a.inputs[0]); e=N.new('ShaderNodeEmission'); L.new(a.outputs[0],e.inputs[0]); L.new(e.outputs[0],N.new('ShaderNodeOutputMaterial').inputs[0]); vl=bpy.context.view_layer; vl.material_override=m; shot(k+'x.exr',4,0); vl.material_override=None
        [setattr(o,'visible_glossy',False) for o in SUN]; mirror(); s=bpy.context.scene.render; s.resolution_x=round(F['W']*q*.7); s.resolution_y=round(F['H']*q*.7); shot(k+'rl.exr',max(8,n//2)); lampmode(False,.55); shot(k+'ra.exr',max(8,n//2))
# ---------------- the water, by hand ----------------
def comp(v,q,save=False):
    F=FR[v]; k=f'{OUT_}/{v}_'; A,L,X=[np.nan_to_num(exr(k+n+'.exr')) for n in 'alx']; h,w=A.shape[:2]; q=w/F['W']; up=lambda a:cv2.resize(a.astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC); RA,RL=[np.maximum(up(np.nan_to_num(exr(k+n+'.exr'))[...,:3]),0) for n in ('ra','rl')]
    al=np.clip(A[...,3],0,1); A=np.clip(A[...,:3],0,20); L=np.clip(L[...,:3],0,30); xa=X[...,3]; P=X[...,:3]/np.maximum(xa,1e-4)[...,None]-500; f=F['f']*q
    U,V=np.meshgrid(np.arange(w,dtype=np.float32)+.5,np.arange(h,dtype=np.float32)+.5); dx=(U-F['cx']*q)/f; dz=-(V-F['hz']*q)/f; rl=np.sqrt(1+dx*dx+dz*dz); y=np.where(xa>.02,P[...,1],2000).astype(np.float32); yw=np.where(dz<-1e-4,(EYE-ZW)/np.maximum(-dz,1e-4),1e5); under=(y>yw+.002); m=cv2.GaussianBlur(under.astype(np.float32),(0,0),.6*max(q,.5))[...,None]
    # bend the view under the surface a little: slow swell, finer near the shore
    Xw,Yw=dx*yw,yw; am=np.clip(5.5/np.maximum(yw,1),0.10,1)*7*q; n1=fbm(Xw*.9,Yw*.45,3,s=3); n2=fbm(Xw*.9+9,Yw*.45,3,s=8); mx=(U-.5+n1*am*under).astype(np.float32); my=(V-.5+n2*am*.6*under).astype(np.float32); rm=lambda a:cv2.remap(a.astype(np.float32),mx,my,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    A2,L2,y2=rm(A),rm(L),rm(np.minimum(y,400)); z2=rm(np.where(xa>.02,P[...,2],-200)); path=np.maximum(y2-yw,0)*rl; dep=np.maximum(ZW-z2,0)
    e3=lambda d,c:np.exp(-d[...,None]*np.array(c,np.float32)); wat=C('#0b3b46')
    ua=A2*e3(dep,(.34,.15,.12))*e3(path,(.20,.080,.065))*np.array([.75,1.05,1.05],np.float32); ins=wat*(.30*(1-np.exp(-path/7))*np.exp(-np.maximum(-dz,0)*yw*0-dep*.0-np.minimum(path,60)*.055))[...,None]
    ul=L2*e3(path,(.010,.016,.028))*lerp(np.array([.95,1.25,1.2],np.float32),4.2,ss(1.,15,path)[...,None])
    mirA,mirL=RA*1.0,cv2.GaussianBlur(np.minimum(RL,4),(0,0),sigmaX=5.0*q,sigmaY=30*q)*.95*ss(-.02,.22,fbm(Xw*.9,Yw*9,3,s=71)+.10*fbm(Xw*3,Yw*3,2,s=72))[...,None]
    sky=sky_(F,q,U,V,dx,dz); a1=al[...,None]
    hr=int(F['hz']*q); k5=max(2,round(6*q)); RA[hr-1:hr+k5]=RA[hr+k5]; mirA=RA*1.0
    # the skin of the water: it mirrors more than it should, in long flat streaks; a film of silt and weed drifts at the edges; a bright line where it meets stone
    sl=np.clip(-dz/rl,0,1); st_=np.clip(1+1.0*fbm(Xw*.30,Yw*1.3,4,s=31),.35,1.9); mirA=mirA*(.92+1.5*ss(.05,.4,sl))[...,None]*st_[...,None]; gl=(np.exp(-((fbm(Xw*.22,Yw*1.9,5,s=41)-.16)/.035)**2)*ss(3.2,.5,abs(Xw))+1.1*np.exp(-((fbm(Xw*.5,Yw*1.1,4,s=43)-.10)/.022)**2)*np.exp(-np.maximum(yw-6,0)/7))*np.exp(-yw/38); mirA=mirA+gl[...,None]*C('#a9c6c8')*.026
    ed=np.maximum(ss(1.5,3.0,abs(Xw)),ss(9.5,6.2,Yw)); film=ss(.02,.26,fbm(Xw*.8,Yw*.62,6,s=51)+.20*ed+.16*fbm(Xw*3.1,Yw*2.4,4,s=53)-.20)*np.exp(-yw/26)*.58; film=film*(.75+.5*fbm(Xw*6,Yw*4,3,s=52)); fc=C('#6f8a7e')*.15; dl=np.maximum(y-yw,0)*rl; men=np.exp(-dl/.055)*under*(cv2.dilate(y,np.ones((3,3)))-cv2.erode(y,np.ones((3,3)))<.5+.02*y)*np.exp(-yw/30)*ss(-.3,.2,fbm(Xw*2.2,Yw*2.2,3,s=61)); film=np.clip(film,0,.8)[...,None]
    wetz=np.where(xa>.02,P[...,2]-ZW,9)*(~under)+9*under; A=A*(1-.62*ss(.42,.05,wetz)*(~under))[...,None]; A=A*lerp(1,np.array([.62,.86,.70],np.float32),(ss(1.5,.3,wetz)*.7*(~under))[...,None])
    far_=ins+mirA; bg=np.where((dz<0)[...,None],far_,sky)
    wv=(ua+ins)*(1-film)+fc*film+mirA*np.array([.72,.86,.92],np.float32)+men[...,None]*C('#b9d2d0')*.11; amb=(A*a1+bg*(1-a1))*(1-m)+wv*m; lit=(L*a1)*(1-m)+(ul*(1-film*.7)+mirL)*m
    # every lamp and what the water makes of it: a hard small light, a near halo, a wide one that grows with the distance
    G_=np.zeros((h,w,3),np.float32); J=[]
    for i,(x,yy,z) in enumerate(LAMPS):
        px=F['cx']*q+f*x/yy; py=F['hz']*q+f*(EYE-z)/yy; wet=z<ZW; r=np.hypot(U-px,V-py); s=f/yy; pth=yy-(EYE-ZW)/max((EYE-z)/yy,1e-3) if wet else 0; a=1/(1+max(pth,0)/70)**1.1; warm=mixc(C('#ff9a3c'),C('#ffb765'),np.exp(-i/5.))[None,None] if 0 else (C('#ffb765')*math.exp(-i/6)+C('#f08a34')*(1-math.exp(-i/6)))
        occ=ss(yy-2.,yy-.4,y)[...,None]*.75+.25; occ=cv2.GaussianBlur(occ.astype(np.float32),(0,0),max(1.,.05*s))[...,None]
        g=(.50*np.exp(-(r/(s*.36+1.8*q))**1.35)+(.085*math.exp(-i/5) if wet else .05)*np.exp(-(r/(s*1.0+5*q))**1.15))*a; core=np.exp(-(r/(s*.055+1.05*q))**2)*2.4*a**.95; G_+=(g[...,None]*occ)*warm+core[...,None]*C('#ffd79a'); J.append(dict(x=round(px/w,4),y=round(py/h,4),r=round((s*2.1+16*q)/w,4),wide=round((s*2.1+16*q)/w,4)))
    lit=lit*np.array([1,.93,.82],np.float32)*1.0+G_
    base=finish(amb,q,U/w,V/h,F,v); full=finish(amb+lit,q,U/w,V/h,F,v)
    for u,n in ((full,''),(base,'_dark')):
        im=Image.fromarray(u); im.save(f'{OUT_}/down_{v}{n}.png')
        if save: im.resize((F['W'],F['H']),Image.LANCZOS).save(f'{GT}/assets/bio/down_{v}{n}.webp',quality=82,method=6)
    for i,j in enumerate(J): # a circle never reaches a lamp further down, so lighting one leaves the next one dark
        for k_ in J[i+1:]: j['r']=round(min(j['r'],.88*math.hypot(j['x']-k_['x'],(j['y']-k_['y'])*h/w)),4)
    if save: fn=HERE+'/lamps.json'; D=json.load(open(fn)) if os.path.exists(fn) else {}; D['down_'+v]=J; json.dump(D,open(fn,'w'),indent=1)
    return J
def sky_(F,q,U,V,dx,dz):
    e=np.maximum(dz,0); g=mixc(C('#8fb0b4')*.62,C('#12242e')*.75,ss(0,.42,e)**.55); cl=fbm(dx*1.7/(e+.16),1.2/(e+.13),6,s=21); cl2=fbm(dx*.9,e*11+dx*.6,5,s=4); d=ss(-.08,.42,cl*.7+cl2*.6)*ss(0,.10,e); g=g*(1-.62*d)[...,None]; g=g+(np.exp(-e*16)*np.exp(-(dx/.55)**2)*.16)[...,None]*C('#dfeee6'); return (g*.86).astype(np.float32)
def finish(c,q,U,Q,F,v):
    w,h=c.shape[1],c.shape[0]; s=cv2.resize(c,(w//4,h//4),interpolation=cv2.INTER_AREA); b=sum(cv2.GaussianBlur(np.maximum(s-.45,0),(0,0),r*q/4)*k for r,k in ((10,.22),(36,.14),(110,.07))); c=c+cv2.resize(b,(w,h),interpolation=cv2.INTER_CUBIC); c=np.maximum(c,0)*1.25
    # words lie low down (portrait) or low on the left (landscape), a title over the sky
    if v=='b8': pass
    elif v=='p': c=c*(1-.50*ss(.66,.86,Q)-.10*ss(.10,.0,Q))[...,None]
    else: c=c*(1-.55*ss(.62,.12,U+.25*(1-Q))*ss(.25,.75,Q))[...,None]
    c=c*(c*2.51+.03)/(c*(c*2.43+.59)+.14); c=np.clip(c,0,1)**(1/2.2); c=np.clip(.40+(c-.40)*1.14,0,1); l=(c@np.array([.3,.59,.11],np.float32))[...,None]; c=l+(c-l)*1.04; sh=np.array([10,20,23],np.float32)/255; c=np.clip(c+sh*(1-l)**5*.95*(1-c),0,1); r=np.sqrt(((U-.5)*1.05)**2+((Q-.5)*.9)**2); c=c*(1-.28*ss(.36,.80,r))[...,None]
    u=(np.clip(c,0,1)*255).astype(np.uint8); p=.36; d=u*(1-p)+kuwahara(u,max(1,round(2.*q)))*p; d=d+(d-cv2.GaussianBlur(d.astype(np.float32),(0,0),1.1*q+.3))*.5; d+=np.random.default_rng(1).normal(0,1.5,(h,w,1)); return np.clip(d,0,255).astype(np.uint8)
if __name__=='__main__':
    a=sys.argv[1:]; v=a[0]; q=float(a[1]) if len(a)>1 else .4
    if NB: print(comp(v,q,'save' in a))
    else: main(v,q,int(a[2]) if len(a)>2 else 12)
