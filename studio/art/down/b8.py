"""Fight backdrop 8: a street of the drowned town, at the bottom. Same camera as bio 0 to 7: eye 4.3 m up, level, horizon at .31 of the height.
python3 b8.py [scale] [samples]; NOBPY=1 python3 b8.py [scale] [save]"""
from ek import *
OUT_=os.environ.get('DOWN_OUT','/tmp/art_down/out'); os.makedirs(OUT_,exist_ok=True)
F=dict(W=1600,H=1500,f=1276,hz=468,cx=800); EYE=4.3; X0=6.6
LA=[(-4.7,11.5),(4.9,16.5),(-4.7,23.5),(4.9,32),(-4.7,42),(4.9,54),(-4.7,68),(4.9,86),(-4.7,108),(4.9,135)]; LH=4.3
def drop(y): "past the sixth house the street goes on down"; return -.15*np.maximum(np.asarray(y,float)-36,0)
def land(X,Y):
    "cobbles in running rows across the street, a kerb and flags along the houses, silt lying over all of it"
    pv=ss(4.05,4.12,abs(X)); r=np.floor(Y/.27); u=X/.40+(r%2)*.5+.13*np.sin(r*2.7); c=np.floor(u); hs=lambda k:((np.sin(c*127.1+r*311.7+k*74.7)*43758.5453)%1); fx=(u-c-.5)*2; fy=(Y/.27-r-.5)*2; d=np.maximum(abs(fx)**3.2,abs(fy)**2.6); cob=.075*(1-d)**.5*(.75+.5*hs(1))+(hs(2)-.5)*.035
    fu,fv=np.floor(X/1.1),np.floor(Y/1.35+(np.floor(X/1.1)%2)*.4); e=np.minimum(np.minimum(X/1.1-fu,1-X/1.1+fu)*1.1,.5); g=Y/1.35+(fu%2)*.4; e=np.minimum(e,np.minimum(g-fv,1-g+fv)*1.35); flag=.20+((np.sin(fu*91.7+fv*47.3)*4375.85)%1-.5)*.03-.05*ss(.035,.0,e)
    kerb=ss(4.05,4.08,abs(X))*ss(4.42,4.39,abs(X)); base=lerp(cob-.05*(abs(X)/4)**2,flag,pv); base=np.where(kerb>.5,.215-.05*ss(.03,0,abs((Y/1.6)%1-.5)*0+np.minimum((Y/1.6)%1,1-(Y/1.6)%1)*1.6),base)
    silt=.045+.12*fbm(X*.34,Y*.26,5,s=2)+.05*fbm(X*1.6,Y*1.0,4,s=3)+.10*ss(3.0,4.1,abs(X))*(1-pv)+pv*.13+pv*.16*ss(5.4,6.5,abs(X))+.010*np.sin(Y*9+4*fbm(X*.5,Y*.5,3,s=8)); z=np.maximum(base,silt); k=ss(-.012,.02,silt-base); n=fbm(X*.7,Y*.7,5,s=11); tone=(.70+.6*np.where(pv>.5,.5,hs(5)))
    col=mixc(C('#2a383b'),C('#66716c'),np.clip(tone*.6+n*.5,0,1)); col=mixc(col,C('#6b6f68')*.72,k*.82); col=col*(1-.45*ss(.8,1.,np.where(pv>.5,0,d))*(1-k))[...,None]; col=mixc(col,C('#22382f'),ss(.1,.5,fbm(X*.5,Y*.5,5,s=17))*.45); return z,col,lerp(.38,.85,k)
if not NB:
    from town import *
    def build(q):
        reset(); t=mats_(); t.lampglass=lampglass(True,5.); t.flame_=emis('#ffd08a',26); t.flame_['lamp']=1; R=random.Random(8)
        P=[proto(house(t,20+i,w=5.2,slope=0,lit=l,kind=k,storeys=n,below=.6),'h%d'%i) for i,(l,k,n) in enumerate((((1,),'eaves',2),((),'gable',3),((0,'fan'),'eaves',3),((3,),'gable',2),((),'eaves',2),((2,),'eaves',3),((),'eaves',2)))]
        od={-1:[4,0,1,2,6,3,5,4,1,0,6,2,3,4,1,5,0,6],1:[1,2,6,5,3,4,0,1,6,2,5,4,3,0,1,6,2,4]}
        for s in (-1,1):
            for i,k in enumerate(od[s]): put(P[k],side(s,4.2+5.2*i+(1.9 if s>0 else 0),.18+float(drop(4.2+5.2*i+2.6)),X0))
        nr_,nc=int(900*max(q,.5)),int(900*max(q,.5)); v=np.linspace(0,1,nr_); Y=4.6*(170/4.6)**v; u=np.linspace(-1,1,nc); X=u[None]*np.minimum(Y*.64+.6,X0+.3)[:,None]; YY=np.repeat(Y[:,None],nc,1); z,c,ro=land(X,YY); z=z+drop(YY); col=np.ones(c.shape[:2]+(4,),np.float32); col[...,:3]=c
        g=G('ground'); a=g.attr('Col','Color'); w=g.pos(); n=g.noise(w,14,7,.68); g.out(g.scale(a,g.rng(n,.3,.7,.65,1.3)),g.attr('Rgh'),g.bump(n,.5,.02)); mesh('ground',np.stack([X,YY,z],-1).reshape(-1,3),quads(nr_,nc),g.m,{'Col':('FLOAT_COLOR',col),'Rgh':('FLOAT',ro)})
        post=proto(lamppost(t,True,LH),'post')
        for x,y in LA: put(post,Matrix.Translation((x,y,.2+float(drop(y))))); pt((x,y,LH+.1+float(drop(y))),420,'#ffa64e',.1)
        # small orderly things: bottles set out on a step, a handcart by the kerb, bollards, a line of washing that floats the wrong way
        gl=plain('bot','#a9bdb4',.12,Specular_IOR_Level=.8)
        for s in (-1,1):
            for i in range(5): y=4.2+5.2*i+(1.9 if s>0 else 0)+1.55; [place_l([(0,0),(.05,0),(.055,.02),(.055,.17),(.028,.24),(.032,.29),(0,.29)],gl,(s*(X0-.38),y+d,.42),12) for d in ((0,.14) if (i+s)%2 else (0,))]
        for s in (-1,1):
            for y in (9.2,14,20.5,28,37,47): x=s*4.25; lathe(smoothp([(.0,0),(.13,0),(.12,.1),(.095,.16),(.085,.7),(.12,.76),(.12,.82),(.07,.9),(0,.95)],3),t.iron,18,(x,y+(1.3 if s>0 else 0),.2+float(drop(y+1.3))))
        CL=[]
        for k,(y,z0) in enumerate(((24.5,7.3),)):
            L=np.stack([np.linspace(-X0,X0,30),np.full(30,y),z0-.5*(1-(np.linspace(-1,1,30))**2)],1); tubes([(L,.014)],t.rope,5); x=-3.6
            for i in range(5 if k==0 else 4):
                w=R.uniform(.7,1.3); h=R.uniform(1.1,1.9); zb=z0-.5*(1-((x+w/2)/X0)**2); ph=R.uniform(0,6); sheet(lambda u,v,x=x,w=w,h=h,zb=zb,ph=ph,y=y:(x+u*w+.22*v*v+.13*np.sin(v*5+ph)*v,y+.20*np.sin(v*6+ph+u*2.4)*v+.05*np.sin(u*9+ph),zb+v*h*(.90+.10*np.sin(u*4+ph))+.03*np.sin(u*19+ph)*v),24,30,CLO(),.012); x+=w+R.uniform(.25,.7)
        Rk=[]; 
        for i in range(150): s=R.choice((-1,1)); y=7+R.random()**1.5*50; x=s*(X0-.12-abs(R.gauss(0,.25))); kelp((x,y,.2+float(drop(y))),R.uniform(.5,2.1),t.weed,i,.045,9,(R.gauss(0,.10),.05,1))
        for i in range(70): s=R.choice((-1,1)); y=6+R.random()**1.4*30; kelp((s*R.uniform(3.5,4.3),y,.05+float(drop(y))),R.uniform(.2,.55),t.weed,300+i,.03,10,(R.gauss(0,.3),R.gauss(0,.3),1))
    def CLO():
        g=G('cloth'); n=g.noise(g.pos(),3,6,.6); c=g.mix('#6d7b7c','#b9c2ba',g.rng(n,.3,.7)); return g.out(c,.9,Emission_Color=c,Emission_Strength=.035)
    import down as D
    def main(q,n):
        t0=time.time(); build(q); D.camera_(F,q); bpy.context.scene.camera.location=(0,0,EYE); lamp((0,20,26),5200,'#93c4d0',9,(0,24,0)); lamp((-3,60,30),9000,'#93c4d0',12,(0,60,0)); lamp((-7,-4,11),420,'#cfe0e0',4,(0,11,0)); print('build %.0fs'%(time.time()-t0),flush=True); k=OUT_+'/b8_'; D.lampmode(False,.16); 
        for o in bpy.data.objects:
            if o.type=='LIGHT' and o.data.type=='AREA': o.hide_render=False
        D.shot(k+'a.exr',n); D.lampmode(True,0.); D.shot(k+'l.exr',n)
        m=bpy.data.materials.new('aux'); m.use_nodes=True; N=m.node_tree.nodes; L=m.node_tree.links; N.clear(); g=N.new('ShaderNodeNewGeometry'); a=N.new('ShaderNodeVectorMath'); a.inputs[1].default_value=(500,500,500); L.new(g.outputs['Position'],a.inputs[0]); e=N.new('ShaderNodeEmission'); L.new(a.outputs[0],e.inputs[0]); L.new(e.outputs[0],N.new('ShaderNodeOutputMaterial').inputs[0]); bpy.context.view_layer.material_override=m; D.shot(k+'x.exr',4,0)
def comp(q,save=False):
    import down as D
    k=OUT_+'/b8_'; A,L,X=[np.nan_to_num(exr(k+n+'.exr')) for n in 'alx']; h,w=A.shape[:2]; q=w/F['W']; al=np.clip(A[...,3:],0,1); A=np.clip(A[...,:3],0,20); A=A*np.where((abs(X[...,1]/np.maximum(X[...,3],1e-4)-524.5)<.9)&(X[...,2]/np.maximum(X[...,3],1e-4)>506.6),.5,1.)[...,None].astype(np.float32) # the washing stays quiet
   ; L=np.clip(L[...,:3],0,30); xa=X[...,3]; P=X[...,:3]/np.maximum(xa,1e-4)[...,None]-500; f=F['f']*q
    U,V=np.meshgrid(np.arange(w,dtype=np.float32)+.5,np.arange(h,dtype=np.float32)+.5); dx=(U-F['cx']*q)/f; dz=-(V-F['hz']*q)/f; rl=np.sqrt(1+dx*dx+dz*dz); y=np.where(xa>.02,P[...,1],160).astype(np.float32); d=y*rl
    e3=lambda d,c:np.exp(-d[...,None]*np.array(c,np.float32))
    # overhead: the underside of the surface, a long way up, with a little daylight wandering in it
    up=np.maximum(dz,.02); sx,sy=dx/up*26,26/up; cell=1-np.abs(fbm(sx*.075+fbm(sx*.05,sy*.05,3,s=5)*1.2,sy*.075,4,s=6))*3.2; cell=np.clip(cell,0,1)**5; glow=np.exp(-((dx-.03)/.34)**2)*ss(-.02,.16,dz); cell=cv2.GaussianBlur(cell.astype(np.float32),(0,0),2.5*q+.3); wat=mixc(C('#123a46')*.55,C('#04131b')*.8,ss(.0,.32,dz)); sky=wat+(glow*(.10+.30*cell*ss(.10,.34,dz)))[...,None]*C('#7ab4bd')*.50
    ins=C('#113f4b')*.40*(1+1.1*np.exp(-(dx/.32)**2)*np.exp(-((dz-.05)/.20)**2))[...,None]
    fg=1-np.exp(-np.maximum(d-6,0)/34); a=(A*e3(np.maximum(d-8,0),(.060,.026,.024))*1.25)*al+(lerp(ins,sky,ss(.0,.13,dz)[...,None]))*(1-al); amb=a*(1-fg[...,None]*al)+ins*fg[...,None]*al
    # shafts of the same daylight, broken by the roofs
    s=cv2.resize((glow*(1-al[...,0])*(.4+cell)).astype(np.float32),(w//4,h//4)); acc=np.zeros_like(s); S=s.copy(); cx_,cy_=.52*(w//4),-.35*(h//4)
    for i in range(48): t=1+i*.022; M=np.array([[1/t,0,cx_*(1-1/t)],[0,1/t,cy_*(1-1/t)]],np.float32); acc+=cv2.warpAffine(S,M,(w//4,h//4),flags=cv2.INTER_LINEAR)*(1-i/48)
    amb=amb+cv2.resize(cv2.GaussianBlur(acc/24,(0,0),2.2*q+.5),(w,h),interpolation=cv2.INTER_CUBIC)[...,None]*C('#86c0c8')*.16
    lit=L*e3(np.maximum(d-8,0),(.011,.019,.032))*1.35*al; G_=np.zeros_like(lit); lm=[(x,yy,LH+.10+float(drop(yy))) for x,yy in LA]
    for i,(x,yy,z) in enumerate(lm):
        px=F['cx']*q+f*x/yy; py=F['hz']*q+f*(EYE-z)/yy; r=np.hypot(U-px,V-py); s=f/yy; a_=1/(1+yy/75)**1.3; occ=cv2.GaussianBlur((ss(yy-2,yy-.4,y)*.75+.25).astype(np.float32),(0,0),max(1,.05*s))[...,None]; warm=C('#ffb765')*math.exp(-i/6)+C('#f08a34')*(1-math.exp(-i/6)); G_+=((.42*np.exp(-(r/(s*.36+1.8*q))**1.35)+.10*np.exp(-(r/(s*1.3+5*q))**1.1))*a_)[...,None]*occ*warm+(np.exp(-(r/(s*.055+1.05*q))**2)*2.2*a_)[...,None]*C('#ffd79a')
    c=amb+lit*np.array([1,.93,.82],np.float32)+G_; Q=V/h
    # the board lies here: keep the ground even and low, the way the others do
    c=c*(1-.18*ss(.33,.45,Q)-.42*ss(.50,1.,Q))[...,None]*np.array([1.05,.93,.98],np.float32); rs=np.random.default_rng(6); mo=np.zeros((h,w),np.float32)
    for i in range(110): cv2.circle(mo,(int(rs.random()*w),int(rs.random()**1.1*h)),max(1,int(rs.uniform(.5,1.9)*q)),float(rs.uniform(.1,.7)),-1,cv2.LINE_AA)
    c=c+cv2.GaussianBlur(mo,(0,0),.7*q+.2)[...,None]*C('#a8ccd4')*.20; u=D.finish(c*1.12,q,U/w,Q,F,'b8'); im=Image.fromarray(u); im.save(OUT_+'/b8.png'); g=u.mean(-1)[int(h*.4):]/255; print('ground mean %.3f p95 %.3f'%(g.mean(),np.percentile(g,95)))
    if save: im.resize((1600,1500),Image.LANCZOS).save(GT+'/assets/bio/8.webp',quality=82,method=6)
if __name__=='__main__':
    a=sys.argv[1:]; q=float(a[0]) if a else .4
    if NB: comp(q,'save' in a)
    else: main(q,int(a[1]) if len(a)>1 else 10)
