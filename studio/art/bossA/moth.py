from lib import *
from lib import _nl,_rng,_math
from scipy.ndimage import gaussian_filter
def fbm(n,seed,s0=4,oct=6,ax=(1,1)):
    from scipy.ndimage import zoom
    r=np.random.default_rng(seed); o=np.zeros((n,n),np.float32); a=1
    for k in range(oct):
        q=(max(2,int(s0*2**k*ax[0])),max(2,int(s0*2**k*ax[1]))); q=tuple(min(n,x) for x in q); z=zoom(r.random(q).astype(np.float32),(n/q[0],n/q[1]),order=1 if min(q)>n//3 else 3)[:n,:n]; o+=a*(np.pad(z,((0,n-z.shape[0]),(0,n-z.shape[1])),mode='edge')-.5); a*=.55
    return o
def lin(h): return np.array(rgb(h)[:3],np.float32)
def paint(name,TH,LN,eyes,seed,n=1024):
    """wing pattern in (u root to edge, v leading to trailing) space; returns colour and glow images"""
    u=np.linspace(0,1,n,dtype=np.float32)[:,None]*np.ones((1,n),np.float32); v=u.T; th=np.radians(np.interp(v,np.linspace(0,1,len(TH)),TH)).astype(np.float32); L=np.interp(v,np.linspace(0,1,len(LN)),LN).astype(np.float32); X=np.cos(th)*L*u; Y=np.sin(th)*L*u
    n1=fbm(n,seed); n2=fbm(n,seed+1,10,5); n3=fbm(n,seed+2,3,3); str_=fbm(n,seed+3,3,5,(.7,14)); w=u+n3*.07+n1*.025
    stops=[(0,'#2a1a26'),(.16,'#5a3a48'),(.3,'#a8886c'),(.4,'#d6c094'),(.47,'#6a4348'),(.52,'#d2ae7a'),(.68,'#8e6a62'),(.78,'#4a2c46'),(.84,'#d8c8a4'),(.88,'#3a2238'),(1.02,'#1c1220')]; P=[s[0] for s in stops]; C=np.stack([np.interp(w,P,[lin(s[1])[k] for s in stops]) for k in range(3)],-1).astype(np.float32)
    C*=np.clip(1+str_*1.5+n2*.8,.3,1.9)[...,None]; G=np.zeros((n,n),np.float32)
    zz=np.abs(((v*9+n3*.6)%1)-.5)*2; band=np.exp(-((w-.8-.05*zz)/.012)**2)+np.exp(-((w-.43-.05*zz)/.012)**2); C*=(1-.8*np.clip(band,0,1))[...,None]
    def mix(m,col): C[:]=C*(1-m[...,None])+lin(col)*m[...,None]*np.clip(1+n2*1.2,.5,1.6)[...,None]
    S=lambda x,a,b:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
    for (t,q,r) in eyes:
        t=math.radians(t); d=np.hypot(X-math.cos(t)*q,(Y-math.sin(t)*q)*1.12)/r+n1*.07+np.abs(np.sin(np.arctan2(Y-math.sin(t)*q,X-math.cos(t)*q)*16))*.03
        mix(1-S(d,1.12,1.3),'#170d1a'); mix(1-S(d,.98,1.06),'#e8d6a4'); mix(1-S(d,.86,.92),'#7a2f3c'); mix(1-S(d,.74,.8),'#120a18'); mix((1-S(d,.6,.66))*(.75+.25*np.sin(np.arctan2(Y-math.sin(t)*q,X-math.cos(t)*q)*28)),'#8a4be0'); iris=(1-S(d,.52,.66))*S(d,.2,.42); G=np.maximum(G,iris); sl=np.hypot((X-math.cos(t)*q)*3.2,Y-math.sin(t)*q)/r; mix(1-S(sl,.36,.44),'#050308'); G*=S(sl,.36,.46); hl=np.hypot(X-math.cos(t)*q+r*.3,Y-math.sin(t)*q-r*.32)/r; mix(1-S(hl,.08,.13),'#fff4e0')
    mould=S(fbm(n,seed+7,5,6)+.12*u,.2,.42)*.85; mix(mould,'#7d9a78'); mix(S(fbm(n,seed+8,9,5),.32,.45)*.8*mould,'#d5e4c4'); mix(S(fbm(n,seed+9,4,6),.26,.4)*.75,'#1a1218')
    def img(nm,A):
        A=np.clip(A,0,1); A=np.where(A<=.0031308,A*12.92,1.055*A**(1/2.4)-.055); q=np.ones((n,n,4),np.float32); q[...,:3]=A if A.ndim==3 else A[...,None]; im=bpy.data.images.new(name+nm,n,n); im.pixels.foreach_set(q[::-1].ravel()); im.pack(); return im
    return img('c',C),img('g',G)
def wingmat(imc,img_,g):
    m=mat('wing','#ffffff','#b8b0a8',rough=.85,scale=9,bump=.3); N,L,p=_nl(m); t=N.new('ShaderNodeTexImage'); t.image=imc; uv=N.new('ShaderNodeTexCoord'); L.new(uv.outputs['UV'],t.inputs[0]); from lib import _mixin; _mixin(m,1.0,t.outputs[0],'MULTIPLY'); e=N.new('ShaderNodeTexImage'); e.image=img_; L.new(uv.outputs['UV'],e.inputs[0]); p.inputs['Emission Color'].default_value=rgb('#8a3cff'); L.new(_math(N,L,'MULTIPLY',e.outputs[0],g),p.inputs['Emission Strength']); return sheer(m,.035,'#7f8a50')
def build(at):
    rn=random.Random(11)
    furm=tint(mat('fur','#b9a68e','#6d5560',rough=.8,scale=3,bump=0),.45,1.4,.08); furd=tint(mat('furd','#5d4152','#2a1a28',rough=.8,scale=3,bump=0),.45,1.5,.05); chit=layer(mat('chit','#5a3344','#1d1019',rough=.3,scale=4,bump=.5,wet=.6),'#7d9a78','spots',.6,.72,4,.7,.8); leg=layer(mat('leg','#4a2c38','#170d14',rough=.35,scale=5,bump=.5,wet=.5),'#b9a68e','spots',.62,.74,7,.6); boneM=mat('boneM','#e2d6b8','#8f7a5c',rough=.42,scale=6,bump=.35,wet=.2); layer(boneM,'#4c5a48','spots',.58,.72,3.5,.65)
    g=2.0 if not at else 5; sac=mat('sac','#a86be8','#4a2080',rough=.2,scale=5,sss=.4,wet=1,emit='#8a3cff',estr=g*.7,ao=False); gl=mat('gl','#b57bff',emit='#a050ff',estr=5 if not at else 11,ao=False,bump=0); eye=mat('eye','#3a1250','#12061c',rough=.12,scale=14,bump=1,wet=1); fresglow(eye,'#a050ff',.5 if not at else 1.4); dark=mat('dark','#060308',ao=False,bump=0)
    shelf=layer(grain(mat('shelf','#c98d52','#54302a',rough=.6,scale=1.6,bump=.3,wet=.2),6,.6),'#e6dcc0','spots',.6,.7,7,.4); under=mat('under','#c9b6e0','#6b4a90',rough=.5,scale=8,emit='#8a3cff',estr=.35 if not at else 1.1); cap=layer(mat('cap','#8f4f9a','#3b1c4a',rough=.3,scale=5,wet=.7),'#efe4d0','spots',.63,.67,14,.9); stem=mat('stem','#ddd0b8','#8a7a70',rough=.5,scale=6,sss=.2); silk=mat('silk','#cfcabb','#8a8a80',rough=.7,scale=8,bump=.2); sheer(silk,.35,'#d8d0f0'); vein=mat('vein','#4a2f36','#1a0f16',rough=.4,scale=6,wet=.3); moss=tint(mat('moss','#7d9a68','#34503c',rough=.9,scale=6),.6,1.4)
    def bracket(M,r,th=.16):
        nr,na=9,26; v=[];uv=[]; se=rn.random()*9
        for layr in (0,1):
            for i in range(nr):
                q=i/(nr-1)
                for j in range(na): a=math.radians(-112+224*j/(na-1)); w=r*q*(1+.09*math.sin(a*5+se)+.05*math.sin(a*11+se)); v.append((w*math.sin(a),-w*math.cos(a)*.9,(th*r*(1.25-q*q*1.1)+.025*r*math.sin(q*22) if layr==0 else -th*r*(1-q**3)*.9)+.12*r*q*math.sin(a*3+se)*.6)); uv.append((q+se,j/na))
        n=nr*na; f=[(i*na+j,(i+1)*na+j,(i+1)*na+j+1,i*na+j+1) for i in range(nr-1) for j in range(na-1)]; f2=[(n+a,n+d,n+c,n+b) for a,b,c,d in f]; ed=[((nr-1)*na+j,n+(nr-1)*na+j,n+(nr-1)*na+j+1,(nr-1)*na+j+1) for j in range(na-1)]
        o=mesh(v,f+f2+ed,shelf,True,uv); o.data.materials.append(under); o.data.polygons.foreach_set('material_index',[0]*len(f)+[1]*len(f2)+[0]*len(ed)); o.matrix_basis=M@o.matrix_basis
    def shroom(p,d,h,m=None):
        p=Vector(p); d=Vector(d).normalized(); k=V(rn.uniform(-.25,.25),rn.uniform(-.25,.1),.35); e=p+(d+k*.4).normalized()*h; ax=(d*.5+V(0,-.15,.9)).normalized(); sweep([p-d*.03,p+d*h*.5,e],[h*.1,h*.07,h*.075],stem,seg=8,sub=4); r=h*rn.uniform(.36,.5)
        with grp(T(*e)@ax.to_track_quat('Z','Y').to_matrix().to_4x4()@S(r)): sweep([(0,0,-.12),(0,0,.05),(0,0,.4),(0,0,.72),(0,0,.86)],[1,1.0,.86,.5,.12],m or cap,seg=20,sub=4); sweep([(0,0,-.18),(0,0,-.1)],[.55,.95],under,seg=20,sub=2)
    # ---------- wings ----------
    TW=.0
    def wing(s,root,TH,LN,eyes,seed,tilt,cup,tear,nv,back):
        imc,ig=paint('w%d'%seed+('a' if s>0 else 'b'),TH,LN,eyes,seed); m=wingmat(imc,ig,g*1.1); nr,nc=44,62; root=Vector(root)
        def P(u,v,pr=0):
            th=np.interp(v,np.linspace(0,1,len(TH)),TH)+tilt; L=np.interp(v,np.linspace(0,1,len(LN)),LN); sc=1+.05*abs(math.sin(v*nv*math.pi))*u**4-.03; a=math.radians(th); x=math.cos(a)*L*u*sc; z=math.sin(a)*L*u*sc
            y=back*u-cup*(u*L/3)**2+.06*u*math.cos(v*nv*math.pi*2)*.7+.12*u*u*math.sin(v*5+seed)+.05*noise.noise(V(x*2,z*2,seed)); return root+V(s*x,y+pr,z)
        G=[[tuple(P(.03+.97*i/(nr-1),j/(nc-1))) for j in range(nc)] for i in range(nr)]; w=skin(G,m,2,.10,2.0,(0,.02,.03,tear),seed+(s>0)*5,.0)
        for k in range(nv+1):
            v=min(.995,max(.005,k/nv)); e=1 if k else 1.02; sweep([P(u*e,v+.012*math.sin(u*7+k)*(0<k<nv),-.018) for u in np.linspace(.02,.97-.12*rn.random()*(k>0),9)],[.075 if k==0 else .04,.05 if k==0 else .026,.03 if k==0 else .016,.006],vein,seg=8,sub=4)
            if k<nv and k%1==0:
                for q in (.36+.1*rn.random(),.62+.1*rn.random()): sweep([P(q,v,-.012),P(q+.03,v+.5/nv,-.02),P(q-.01,v+1/nv,-.012)],.009,vein,seg=6,sub=4)
        return P,w
    up=12 if at else 0; Pf={};Ph={}
    for s in (-1,1):
        j=1+.04*s
        Ph[s],wh=wing(s,(s*.22,.28,2.85),[2,-16,-36,-58,-80],[2.0*j,2.55*j,2.95,2.75,2.0],[(-42,1.72,.5)],21,up*.7,.16+(.2 if at else 0),.42,8,.18)
        Pf[s],wf=wing(s,(s*.2,.08,3.35),[45,36,24,8,-8,-16],[3.25*j,3.42*j,3.15,2.75,2.35,1.7],[(19,1.95,.56),(33,2.75,.2)],33,up,.22+(.25 if at else 0),.34,9,.12)
        # fungal shelves march along the leading edge, mushrooms and moss crowd the roots
        for i in range(9):
            u=.16+i*.085+rn.uniform(-.02,.02); p=Pf[s](u,.0,-.03); r=.24*(1-.5*u)*rn.uniform(.75,1.25)*(1.25 if s<0 else .9)
            for q in range(2 if i%3 else 3): bracket(T(*(p+V(s*q*.07,-.02*q,.03-q*.115*r/.2)))@R(rn.uniform(-6,14),-s*rn.uniform(0,16),s*rn.uniform(-25,35)),r*(1-.22*q))
        for i in range(7): u=rn.uniform(.15,.62); v=rn.uniform(.02,.12); shroom(Pf[s](u,v,-.03),(rn.uniform(-.2,.2),-.7,.6),rn.uniform(.16,.34))
        for i in range(5): u=rn.uniform(.25,.8); v=rn.uniform(.3,.95); p=Ph[s](u,v,-.03); bracket(T(*p)@R(10,rn.uniform(-15,15),rn.uniform(-20,20)),rn.uniform(.08,.16))
        for i in range(4): shroom(Ph[s](rn.uniform(.2,.5),rn.uniform(.1,.9),-.03),(rn.uniform(-.3,.3),-.8,.3),rn.uniform(.14,.24))
        fur(wf,2600,.13,.007,furd,s+3,lambda p,q:(p-Vector((s*.2,.08,3.35))).length<1.15,.3,lambda p:(s*.9,-.6,-.1)); fur(wh,1600,.13,.007,furd,s+6,lambda p,q:(p-Vector((s*.22,.28,2.85))).length<1.0,.3,lambda p:(s*.7,-.6,-.5))
        for i in range(26): # silk and mycelium hanging from the torn hems
            P_=Ph[s] if i%2 else Pf[s]; p=P_(rn.uniform(.6,.84),rn.uniform(.35,.98) if i%2 else rn.uniform(.55,.98)); l=rn.uniform(.3,1.0); sweep([p,p+V(rn.uniform(-.05,.05),-.03,-l*.5),p+V(rn.uniform(-.1,.1),0,-l)],[.012,.008,.003],silk,seg=5,sub=5); (rn.random()<.45) and ball(p+V(rn.uniform(-.05,.05),0,-l),.028,sac,s=(1,1,1.4),seg=10)
    # ---------- body ----------
    th=fuse([ball((0,.02,3.3),.62,s=(1.02,.82,1.05)),ball((0,-.05,2.85),.5,s=(1,.85,.9)),ball((0,-.12,3.75),.36)],furd,.04,4,.03,3)
    ab=[]; n=8; cv=[V(0,.02,2.72),V(0,.12,2.2),V(.05,.12,1.6),V(.02,-.02,1.0),V(-.06,-.28,.52),V(-.1,-.5,.3)] if not at else [V(0,.02,2.72),V(0,.12,2.25),V(.0,.05,1.65),V(-.02,-.25,1.1),V(-.08,-.65,.72),V(-.1,-1.0,.72)]
    C=spline(cv,20); Rr=lambda t:.56*(1-t)**.55*(1+.25*math.sin(t*3.1))+.05
    for i in range(n): # overlapping plates, split down the front over glowing brood sacs
        a=int(i/n*(len(C)-1)); b=min(len(C)-1,int((i+1.25)/n*(len(C)-1))); r=Rr(i/n); r2=Rr((i+1.1)/n); o=sweep([C[a],C[(a+b)//2],C[b]],[r*.9,r*1.1,r2*1.02],chit,seg=40,sub=8,flat=.88,up=(0,-1,0),prof=lambda th_,t:1+.03*math.sin(th_*9+i)-.0); ab.append(o)
        c=C[(a+b)//2]; fur(o,1100,.14*(1-i/n*.5),.007,furm,i,lambda p,q:p.z<c[2]-r*.05 and not(abs(p.x-c[0])<r*.42 and q.y<0),.7,lambda p:(0,0,-1.2))
        tn=C[b]-C[a]; tn/=np.linalg.norm(tn); f_=np.array((0,-1.0,0))-tn*(-tn[1]); f_/=np.linalg.norm(f_); q=V(*(c+f_*r*.86))
        for k in range(3 if i<6 else 1): x=(k-1)*r*.26 if i<6 else 0; ball(q+V(x,.03*abs(k-1),rn.uniform(-.03,.03)),r*rn.uniform(.17,.24),sac,s=(1,.8,1.15),seg=18)
        for s in (-1,1): sweep([q+V(s*r*.42,.09,.13*r),q+V(s*r*.5,-.02,-.05),q+V(s*r*.36,-.06,-.22*r)],[.02,.05,.012],boneM,seg=8,sub=5) # rib hooks
        if i%2==0: pt(q+V(0,-.35,0),3 if not at else 9,'#9a50ff',.1)
    fur(th,13000,.25,.0075,furm,2,lambda p,q:q.y<.55,.55,lambda p:(p.x*.4,-.1,-.5)); 
    # ruff: collar of long fur, shelves and little mushrooms round the neck
    for i in range(17): a=math.radians(-118+i*236/16); p=V(math.sin(a)*.5,-math.cos(a)*.42-.04,3.72+.1*(1-math.cos(a))); bracket(T(*p)@R(-14,0,math.degrees(a)),rn.uniform(.2,.3)*(1.1-.25*math.cos(a)))
    for i in range(10): a=rn.uniform(-2.2,2.2); shroom((math.sin(a)*.52,-math.cos(a)*.42,3.66),(math.sin(a),-math.cos(a),.35),rn.uniform(.18,.34))
    # ---------- head: widow's mask between compound eyes ----------
    HM=T(0,-.42,4.18 if not at else 4.26)@R(8 if not at else -8,3,5)@S(1.12)
    with grp(HM):
        hd=ball((0,.08,.08),.36,furd,s=(1.05,.95,.95)); fur(hd,4200,.2,.007,furm,4,lambda p,q:q.y<.7,.3,lambda p:(p.x*1.5,-.2,.4))
        mk=fuse([ball((0,-.24,.1),.3,s=(.82,.5,1.05)),ball((0,-.3,-.16),.17,s=(.85,.7,1.3)),sweep([(-.22,-.3,.17),(-.1,-.4,.2),(0,-.41,.14),(.1,-.4,.2),(.22,-.3,.17)],[.035,.045,.04,.045,.035],None),sweep([(0,-.38,.15),(0,-.44,-.02),(0,-.4,-.1)],[.03,.04,.02],None),sweep([(0,-.3,.36),(0,-.32,.48),(0,-.24,.62)],[.09,.07,.01],None)]+[sweep([(s*.13,-.3,.34),(s*.2,-.3,.44),(s*.27,-.22,.52)],[.06,.045,.008],None) for s in (-1,1)],boneM,.014,3,.006,8)
        for s in (-1,1):
            fast.cutball(mk,ball((s*.115,-.4,.075),.085,s=(1.05,1.3,.55),rot=(0,s*.35,0))); ball((s*.115,-.29,.07),.05,gl,s=(1.4,.5,.75),seg=16); sweep([(s*.115,-.36,.02),(s*.12,-.375,-.08),(s*.1,-.35,-.2)],[.014,.011,.003],gl,seg=6,sub=4)
            e=ball((s*.36,-.12,.1),.2,eye,s=(.75,.9,1.15),seg=40); torus(.19,.025,chit,T(s*.33,-.12,.1)@R(0,90,s*-12)@Matrix.Diagonal((1.15,.9,1,1)))
            o=0 if not at else .13; sweep([(s*.1,-.3,-.27),(s*(.2+o),-.42,-.36),(s*(.17+o),-.52,-.5),(s*(.05+o*.6),-.55,-.58)],[.06,.06,.04,.006],chit,seg=10,sub=6) # mandibles
            # antennae: feathered ferns
            Q=[V(s*.12,-.1,.42),V(s*.32,-.2,.8),V(s*.72,-.3,1.12),V(s*1.18,-.38,1.16),V(s*1.5,-.4,.95 if not at else 1.3)]; c=spline(Q,14); sweep(Q,[.04,.034,.026,.018,.008],leg,seg=8,sub=8)
            for i in range(4,len(c)): 
                t=i/len(c); d=Vector(c[i]-c[i-1]).normalized(); nn=d.cross(V(0,-1,0)).normalized(); l=.36*math.sin(min(1,t*1.15)*math.pi)**.7+.04; p=V(*c[i])
                for q in (-1,1): sweep([p,p+nn*q*l*.55+d*l*.25+V(0,-.03,0),p+nn*q*l+d*l*.62+V(0,.0,-.03)],[.014,.011,.003],furm,seg=5,sub=4)
        sweep([(0,-.36,-.27),(0,-.47,-.42),(0,-.55,-.62),(0,-.45,-.78),(0,-.33,-.68),(0,-.36,-.55),(0,-.44,-.6)] if not at else [(0,-.36,-.27),(0,-.6,-.4),(.05,-.85,-.62),(-.03,-1.0,-.95),(.06,-1.05,-1.25)],[.045,.04,.035,.03,.024,.018,.01],leg,seg=10,sub=7)
        if at: ball((0,-.3,-.3),.1,gl,seg=16)
        fuse([sweep([(.05,-.42,.36),(.02,-.44,.24),(.07,-.43,.16)],[.006,.009,.004],None,seg=6)],dark,.006,0)
    pt(HM@V(0,-.75,.1),2.5 if not at else 8,'#a868ff',.06)
    # ---------- limbs ----------
    def limb(P,r,hook=True):
        P=[Vector(p) for p in P]; pts=[];rad=[]
        for i in range(len(P)-1): pts+=[P[i],P[i].lerp(P[i+1],.5)]; k=1-.62*i/(len(P)-1); rad+=[r*k*1.25,r*k*.85]
        o=sweep(pts+[P[-1]],rad+[r*.22],leg,seg=12,sub=7); fur(o,420,.12,.01,furm,int(r*999),None,.5)
        for i in range(1,len(P)-1): 
            for t in (.3,.6): q=P[i].lerp(P[i+1],t); d=(P[i+1]-P[i]).normalized(); sweep([q,q+d*.06+V(0,-.1,-.03)],[.03,.004],leg,seg=6,sub=2)
        d=(P[-1]-P[-2]).normalized(); 
        for s in (-1,1): sweep([P[-1],P[-1]+d*.1+V(s*.06,0,0),P[-1]+d*.17+V(s*.05,-.07,0)],[.028,.02,.003],boneM,seg=8,sub=4)
    for s in (-1,1):
        if not at: limb([(s*.35,-.3,3.2),(s*1.0,-.75,2.95),(s*.82,-1.15,2.35),(s*.3,-1.28,2.3)],.1); limb([(s*.38,-.25,2.95),(s*1.12,-.6,2.5),(s*.75,-1.0,1.85),(s*.25,-1.15,1.72)],.095); limb([(s*.35,-.1,2.7),(s*1.05,-.4,1.9),(s*.95,-.55,1.05),(s*.62,-.65,.45)],.09)
        else: limb([(s*.35,-.3,3.3),(s*1.05,-.75,3.55),(s*1.45,-1.25,3.2),(s*1.75,-1.6,3.45)],.11); limb([(s*.38,-.25,3.0),(s*1.25,-.7,2.75),(s*1.55,-1.15,2.2),(s*1.35,-1.55,1.85)],.1); limb([(s*.35,-.1,2.7),(s*1.15,-.45,2.0),(s*1.15,-.7,1.1),(s*.85,-.95,.55)],.09)
    # the swaddled brood: held close, then burst
    c=V(0,-1.02,2.16)
    if not at:
        ball(c,.36,sac,s=(.85,.75,1.35),seg=40)
        for i in range(34): a=rn.random()*3.14; b=rn.uniform(-.9,.9); sweep([c+V(math.cos(a+t)*.33*math.sqrt(max(.05,1-(b+.35*math.sin(t+a))**2)),math.sin(a+t)*.29*math.sqrt(max(.05,1-(b+.35*math.sin(t+a))**2)),(b+.35*math.sin(t+a))*.5) for t in np.linspace(0,6.2,10)],rn.uniform(.01,.03),silk,seg=6,sub=4)
        pt(c+V(0,-.55,0),9,'#9a50ff',.12)
        for i in range(8): p=c+V(rn.uniform(-.2,.2),-.2,-.35); sweep([p,p+V(rn.uniform(-.1,.1),0,-.3),p+V(rn.uniform(-.15,.15),.05,-.4-.5*rn.random())],[.018,.014,.003],silk,seg=5)
    else:
        cc=c+V(0,-.25,.12); ball(cc,.26,gl,seg=32); flames(cc+V(0,.05,-.2),1.1,flamemat('#7a2cff','#e6c4ff',3,1.4),14,5,.4)
        for i in range(12): a=i/12*6.28+.2; d=V(math.cos(a),-.35,math.sin(a)); sweep([cc+d*.22,cc+d*.42+V(0,-.05,0),cc+d*.62+V(0,.05,-.05)],[.09,.06,.005],silk,seg=8,sub=5,flat=.3)
        pt(cc+V(0,-.7,0),45,'#9a50ff',.2); motes(cc,(2.7,1.4,2.5),130,.03,gl,6,1.3)
    motes((0,-.6,3.0),(3.8,1.4,3.4),60,.018,gl,2,1.2); motes((0,-.9,1.2),(3,1.4,2),40,.022,sac,3,1.2)
    turn(-9); rig(5.4,k=.8); lamp((-1.5,-8,4),230,'#e8dcd0',4,(0,0,2.8)); shot(6.9,8,85,0,.1)
    return dict(sat=1.02,bloom=0.375,violet=1.0)
go('b_moth',build)
