from bk import *
pose=sys.argv[1] if len(sys.argv)>1 else 'idle'; px=int(sys.argv[2]) if len(sys.argv)>2 else 480; smp=int(sys.argv[3]) if len(sys.argv)>3 else 14; name=sys.argv[4] if len(sys.argv)>4 else 't_'+pose
A=1. if pose=='attack' else 0.; T0=time.time(); reset(); r=np.random.default_rng(11)
# ---------- materials
def water(name,deep='#020c10',mid='#08303a',thin='#0f5a62',foam='#b9d8cf',foams=1.,rough=.1,stretch=(5,5,1.2),uvs=None,te=.12):
    """black water: near-black body, teal where thin, foam torn along the flow; attrs foam, thin"""
    g=G(name); p=g.p; src=g.map((*uvs,1),g.tc.outputs['UV']) if uvs else g.map(stretch); n=g.noise(1,9,.66,src,.6); f2=g.noise(2.6,9,.7,src,1.2)
    c=g.mix(g.step(n,.35,.7),deep,mid); th=g.attr('thin'); c=g.mix(th,c,thin); fa=g.attr('foam'); lace=g.math('ABSOLUTE',g.math('SUBTRACT',f2,.5)); lace=g.step(lace,.0,.085,1,0)
    k=g.math('MULTIPLY',fa,g.math('ADD',g.math('MULTIPLY',lace,.75),g.math('MULTIPLY',fa,.55))); k=g.math('MINIMUM',g.math('MULTIPLY',k,foams),1.); c=g.mix(k,c,foam); g.put(p.inputs['Base Color'],c)
    g.put(p.inputs['Roughness'],g.math('ADD',g.math('MULTIPLY',k,.55),rough)); p.inputs['Coat Weight'].default_value=.6; p.inputs['Coat Roughness'].default_value=.05; p.inputs['Specular IOR Level'].default_value=.6
    g.put(p.inputs['Emission Color'],g.mix(th,'#000000',thin)); p.inputs['Emission Strength'].default_value=te
    g.put(p.inputs['Normal'],g.bump(g.math('ADD',g.math('ADD',n,g.math('MULTIPLY',f2,.5)),g.math('MULTIPLY',k,.5)),.3,.03)); return g.m
W1=water('wave',mid='#05242b',uvs=(26,5)); W2=water('body',stretch=(4,4,1.1),deep='#04181d',mid='#0f4650'); W3=water('king',stretch=(5,5,1.3),deep='#0f363c',mid='#4a8480',thin='#2f8f8c',foam='#e6f3e6',rough=.2,te=.10); WB=water('base',stretch=(3,3,3),deep='#02090d',mid='#0a3640',foam='#d6ebe2',te=.12)
for _m in (WB,):
    _g=_m.node_tree; _a=_g.nodes.new('ShaderNodeAttribute'); _a.attribute_name='fade'; _g.links.new(_a.outputs['Fac'],_g.nodes['Principled BSDF'].inputs['Alpha'])
 
FO=pbr('foamhand','#a9c9c1','#3d7176','#eaf5ee',rough=.35,scale=6,bump=.3,wet=.6,sss=.25,sssr=(.1,.3,.3),grime='#0a3338',ao=.12)
WOOD=pbr('wood','#4d3a28','#17100b','#8d7455',rough=.65,scale=3,bump=.9,bd=.04,streak='#0d0a08',streakf=(16,16,1.2),edge='#b39a72',up=('#5c6d5c',.95,1.5),wet=.5,ao=.12)
SAIL=pbr('sail','#7d7a68','#33382f','#b5ae95',rough=.85,scale=2.5,bump=.5,streak='#23302e',grime='#0c1c1f'); IRON=pbr('iron','#38424a','#10171b','#6b7a80',metal=.8,rough=.4,patch=('#8a4526','#3b1a10'),edge='#b8c6c8',scale=5)
GOLD=pbr('gold','#a87b32','#3d2810','#e0b45c',metal=.95,rough=.32,patch=('#2f7d6c','#69b79c'),patchp=(.56,.62),edge='#ffe0a0',scale=4); BARN=pbr('barn','#c4bda6','#6d6e5c','#ece5d0',rough=.8,scale=12,grime='#132a2c'); BONE=pbr('bone','#cbb58c','#6f5836','#efe3c4',rough=.5,scale=5,wet=.5,grime='#1a120c'); ROPE=pbr('rope','#8a7350','#3b2c1a','#b8a077',rough=.9,scale=14)
GEM=pbr('gem','#ff5a48','#7a1018',None,rough=.08,wet=1,bump=0,emit='#ff4030',estr=.8,ao=0)
KELP=pbr('kelp','#3a5426','#111d0d','#76862f',rough=.3,wet=.8,sss=.2,scale=5); LAN=emis('#ffb14a',9,'#fff0b0'); EYE=emis('#6fffd8',8,'#eafff8'); SOUL=emis('#5fe0b7',1.6,'#8ff0d0'); EMB=emis('#ff8a3a',2.2,'#ffc070'); LAN2=emis('#ffa53c',5,'#ffe0a0'); SOUL2=emis('#5fffd0',4,'#c8ffee')
# ---------- the wave: a cowl of water. u across, v from front apron up the concave wall, over the crest and down the back
nu,nv=1100,820; u=np.linspace(-1,1,nu); v=np.linspace(0,1,nv); U,Vv=np.meshgrid(u,v); ss=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
pk=.06; pu=np.linspace(-1,1,9)
bx=CubicSpline(pu,[-2.02,-1.72,-1.10,-.30,.52,1.18,1.62,1.86,2.02])(u); by=CubicSpline(pu,[-.10,.42,.80,.98,.98,.72,.22,-.42,-1.05])(u)
H=PchipInterpolator(pu,[.22,.42,.75,1.75,3.52,3.42,2.55,1.35,.30])(u)*(1+.03*A)+.06*np.sin(u*11+1)+.04*np.sin(u*27)
tx,ty=np.gradient(bx,u),np.gradient(by,u); dn=np.hypot(tx,ty); dx,dy=ty/dn,-tx/dn   # inward normal in plan
crl=np.where(u<.12,  .30+1.50*np.exp(-np.abs((u-.14)/.27)**2.2),.40+1.40*np.exp(-np.abs((u-.14)/.40)**2.4))*(1+.14*A)
# section: apron, wall, ceiling of the barrel, hooked lip, crest, back. s forward, z as a fraction of the height
KS=np.array([(1.25,0.0),(.90,.025),(.50,.09),(.20,.26),(.04,.46),(.03,.64),(.17,.79),(.46,.885),(.80,.905),(1.10,.85),(1.28,.74),(1.30,.63),(1.23,.55),(1.36,.62),(1.42,.75),(1.28,.92),(.90,1.005),(.42,1.0),(.03,.88),(-.26,.62),(-.44,.3),(-.60,0)],float)
d=np.r_[0,np.cumsum(np.hypot(*np.diff(KS*[1,3.2],axis=0).T))]; d/=d[-1]; q=PchipInterpolator(d,KS)(v); vl=d[12]
sg=q[:,0][:,None]*np.ones(nu); zf=q[:,1][:,None]*np.ones(nu); up_=ss(zf,.45,.85); S=sg*(1-up_)*np.clip(H/2.6,.45,1.)[None]+sg*up_*crl[None]
finger=fbm(np.stack([u*13,u*0,u*0],-1),1,3,4); tipw=np.exp(-((Vv-vl)/.085)**2); S=S+tipw*finger[None]*.55*crl[None]; zf=zf-tipw*np.abs(finger)[None]*.10
gx,gy=-.96,-.36; ex=dx[None]*(1-up_)+gx*up_; ey=dy[None]*(1-up_)+gy*up_; en=np.hypot(ex,ey)+1e-6; X=bx[None]+ex/en*S; Y=by[None]+ey/en*S; Z=zf*H[None]; Y=Y-A*.35*np.clip(Z/3.6,0,1.1)**2; X=X-A*.12*np.clip(Z/3.6,0,1.1)**2
P=np.stack([X,Y,Z],-1)
def nrm(P): a=np.gradient(P,axis=1); b=np.gradient(P,axis=0); n=np.cross(a,b); return n/(np.linalg.norm(n,axis=-1,keepdims=True)+1e-9)
N=nrm(P); fl=U+.10*np.sin(Vv*8+U*4)
ridge=fbm(np.stack([fl*8,Vv*2.4,U*0],-1),1,2,2,True); swell=fbm(np.stack([U*3.0,Vv*4,U*0],-1),1,2,5); fine=fbm(np.stack([fl*30,Vv*6,U*0],-1),1,3,3,True); rip=fbm(np.stack([fl*70,Vv*15,U*0],-1),1,3,7)
edge=np.clip((1-np.abs(U))/.05,0,1)*np.clip(Vv/.02,0,1)*np.clip((1-Vv)/.02,0,1); P=P+N*((swell*.12)*edge)[...,None]
RF=[relief(face(.016,g)) for g in (.35,.8,1.15)]; facem=np.zeros_like(U)
def press(cu,cv,sz,k,rot=0,amt=1.):
    global P,facem
    j=int(cv*(nv-1)); i=int((cu+1)/2*(nu-1)); c=P[j,i]; N0=nrm(P[max(0,j-60):j+60:6,max(0,i-60):i+60:6]).mean((0,1)); n=N0/np.linalg.norm(N0); n=n+np.array([-.1,-.35,.05]); n/=np.linalg.norm(n); x=np.cross((0,0,1.),n); x/=np.linalg.norm(x)+1e-9; z=np.cross(n,x); rel=P-c; a=rel@x; b=rel@z; o=np.abs(rel@n); ca,sa=math.cos(rot),math.sin(rot); a,b=a*ca-b*sa,a*sa+b*ca; h=RF[k](a/sz,b/sz)*sz*amt; w=(o<sz*.9)*np.clip(1.6-np.hypot(a,b)/sz*1.3,0,1)
    base=np.exp(-((a/sz/.5)**2+(b/sz/.75)**2)*1.2)*.12*sz; h=(h+base)*np.clip(w*2.2,0,1); P=P+n*h[...,None]; facem=np.maximum(facem,np.clip(h/(sz*.45),0,1))
FA=[(.42,.235,.74,1,-.18),(.58,.19,.62,2,.2),(.30,.33,.55,0,.12),(.50,.33,.50,2,-.3),(.72,.15,.44,0,-.2),(.20,.40,.44,1,.3),(.40,.42,.40,0,.1),(-.70,.17,.50,1,.2),(-.84,.12,.36,2,-.2),(-.52,.26,.44,0,-.1),(.10,.085,.40,2,.1),(-.25,.08,.36,1,-.35),(.86,.10,.34,1,0.),(.66,.27,.36,1,.1)]
for f in FA: press(*f,1.25)
calm=1-.88*np.clip(facem*2.2,0,1); P=P+N*((ridge*.17+fine*.035+rip*.012)*(1-.55*tipw)*edge*calm)[...,None]
rel=np.clip(zf,0,1.1); lace=np.clip(fine*2.4+.12,0,1)
foam=np.clip(np.exp(-((Vv-vl)/.018)**2)*1.2+np.exp(-((Vv-vl-.03)/.035)**2)*.5*lace*2*(Vv>vl)+lace*.20*ss(rel,.25,.9)*(Vv<vl)+lace*.08*calm+ss(.075-Vv,0,.06)*.5+ss(facem,.45,1.)*.5,0,1); thin=np.clip(np.exp(-((Vv-vl+.01)/.045)**2)*.7+np.clip(swell,0,1)*.4*ss(rel,.45,.95),0,1)
wave=grid(P,W1,at=dict(foam=foam,thin=thin),flip=False); fixn(wave)
print('wave',round(time.time()-T0,1),flush=True)
Nw=nrm(P); 
if Nw[int(.35*nv),nu//2,1]>0: Nw=-Nw
co_=camera(5.85,2.28,el=11,cx=-.10); bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); _R=np.array(co_.matrix_world)[:3,:3]; _o=np.array(co_.location); hf=math.tan(co_.data.angle/2)
def see(x,y):
    d_=_R@np.array([(x-.5)*2*hf,(.5-y)*2*hf,-1.]); d_/=np.linalg.norm(d_); ok,l_,n_,*_=bpy.context.scene.ray_cast(dg,_o.tolist(),d_.tolist()); return (np.array(l_),np.array(n_)*(-1 if np.array(n_)@d_>0 else 1),-d_) if ok else None
FP=[face(.02,g_) for g_ in (.4,.9,1.4)]
for n_,(x,y,s_,k,ro) in enumerate(((.655,.50,.60,1,.2),(.745,.625,.66,2,-.15),(.665,.665,.50,0,.3),(.80,.79,.52,1,-.3),(.655,.355,.44,2,.25),(.83,.68,.40,2,.1),(.735,.80,.42,0,.2),(.24,.76,.44,1,-.3))):
    h_=see(x,y)
    if h_ is None: continue
    c_,nn_,to=h_; f_=nn_*.45+to*.75; f_/=np.linalg.norm(f_); V_,F_=FP[k]; V_=V_*[1,1,1.05]; cr_=fbm(V_*np.array([1,1,.5]),6,3,n_,True); mk(xf(V_+(V_*cr_[:,None]*.10),look(f_)@euler(0,math.degrees(ro),0),c_-f_*.13*s_,s_),F_,W2,at=dict(foam=np.clip(cr_*2.2+.06,0,.6)*(V_[:,1]<-.1),thin=np.full(len(V_),.12)))
    for sx in (-1,1): e_=c_-f_*.13*s_+look(f_)@euler(0,math.degrees(ro),0)@np.array([sx*.13,-.27,.01])*s_; mk(xf(proto(ball((0,0,0),1,None,seg=12))[0],None,e_,.032*s_),proto(ball((0,0,0),1,None,seg=12))[1],SOUL if k else EMB)
for k in range(46):
    x_=r.uniform(.2,.86); h_=see(x_,r.uniform(.28,.86))
    if h_ is None or .36<x_<.60: continue
    s_=.016+.03*r.random()**2; w_=r.random()<.62; c_=h_[0]+h_[1]*s_*.4; ball(tuple(c_),s_,LAN2 if w_ else SOUL2,seg=12); pt(c_+h_[1]*.12,.6*(s_/.025),'#ffb050' if w_ else '#6fffd8',.02)
bpy.data.objects.remove(co_)
# ---------- foam that breaks into hands along the lip
HP=[hand(.024,c,s,claw=.12,arm=.55,seed=k,thin=.82) for k,(c,s) in enumerate([(.25,1.3),(.6,1.),(.9,.8),(.4,1.6)])]; Ts=[[] for _ in HP]; jl=int(vl*(nv-1))
for e in range(150):
    i=int(np.clip((r.beta(1.6,1.6)*1.5+.32)/2*(nu-1),30,nu-31)); j=jl+int(r.normal()*14+4); c=P[j,i]; h=H[i]; o=P[jl,i]-P[jl-60,i]; o/=np.linalg.norm(o); dirv=o*.75+np.array([r.normal()*.45,-.35,-.15+r.normal()*.4+(.5 if j>jl+10 else 0)]); dirv/=np.linalg.norm(dirv); sz=(.15+.30*r.random()**2)*(.6+.4*h/3.8); Ts[e%4].append((align(dirv,r.normal()*.8+math.pi,(0,-1,.3)),c-dirv*sz*.2,sz*np.array([r.choice([-1,1])*1.,1,1])))
for p,t in zip(HP,Ts):
    for sgn in (1,-1):
        q=[x for x in t if x[2][0]*sgn>0]
        if q: stamp(p if sgn>0 else (p[0],p[1][:,::-1]),q,FO)
# spray
b=proto(ball((0,0,0),1,None,seg=10)); Ts=[]
for e in range(900): i=r.integers(60,nu-60); j=jl+r.integers(-10,60); c=P[j,i]; k=r.random()**2; Ts.append((None,c+np.array([r.normal()*.10,-.12*r.random()-.3*k,r.normal()*.05+.32*k-.05])*(.5+H[i]/3.8),.005+.02*r.random()**4))
stamp(b,Ts,FO)
# ---------- the drowned king within: great face, throat, chest of ship ribs
fy=-.42-.35*A; fc=np.array([-.10-.14*A,fy,2.18+.02*A]); fr=look((-.22,-1,-.10-.12*A)); gp=.95+.45*A; fs=1.42
V,F=face(.0095,gp); 
crease=fbm(V*np.array([1,1,.45]),6,3,1,True)*.05+fbm(V*np.array([1,1,.25]),13,3,2,True)*.018; dirn=V/np.linalg.norm(V,axis=1)[:,None]; V=V+dirn*crease[:,None]
fo=np.clip(crease*7+.05,0,.55)*np.clip(-V[:,1]*3,0,1); W=xf(V,fr,fc,fs); king=mk(W,F,W3,at=dict(foam=fo,thin=np.clip(-V[:,1]*1.5-.1,0,.55)))
def onface(x,y,z): return fr@np.array([x,y,z])*fs+fc
for s in (-1,1):
    e=onface(s*.135,-.262,.008); mk(xf(proto(ball((0,0,0),1,None,seg=24))[0],fr,e,(.068,.045,.050)),proto(ball((0,0,0),1,None,seg=24))[1],EYE); pt(onface(s*.135,-.46,.01),2.2+4*A,'#7dffe0',.04)
pt(onface(0,-.12,-.36),14+60*A,'#ff8a3a' ,.08)
VO=pbr('void','#02080a','#010304',None,rough=.5,ao=0); _b=proto(ball((0,0,0),1,None,seg=24))
for c_,q_ in (((-.135,-.215,.01),(.092,.055,.078)),((.135,-.215,.01),(.092,.055,.078)),((0,-.20,-.29-gp*.1),(.085+.03*gp,.06,.05+.155*gp))): mk(xf(_b[0]*np.array(q_),fr,onface(*c_),fs),_b[1],VO)
mk(xf(_b[0]*[.07,.02,.07+.10*gp],fr,onface(0,-.222,-.36-gp*.12),fs),_b[1],emis('#b83208',.9+1.6*A,'#ff8a20'))
for i in range(11):   # teeth of broken timber in the great mouth
    a=i/11*2*math.pi+.2; mw=.1+.03*gp; mh=.06+.16*gp; c=np.array([math.cos(a)*mw,-.27,-.29-gp*.1+math.sin(a)*mh]); k=np.array([math.cos(a)*mw*.45,-.36,-.29-gp*.1+math.sin(a)*mh*.62]); sweep([onface(*c),onface(*(c*.5+k*.5+[0,-.02,0])),onface(*k)],[.034,.026,.004],BONE,20,10)
for i in range(13):  # strands of water and weed from cheek and jaw: a beard
    a=(i-6)/6; p0=onface(a*.26,-.18-.10*(1-a*a),-.38-gp*.24*(1-a*a)-.02*abs(a)); L=.25+.3*r.random()+.35*abs(a); pts=[p0,p0+(a*.06,-.06,-L*.35),p0+(a*.12+r.normal()*.05,-.02,-L*.7),p0+(a*.1+r.normal()*.08,.02,-L)]
    if i%3==1: kelp(p0,L*1.05,KELP,.05,i)
    else: o=sweep(pts,[.05,.045,.03,.006],None,60,12,jit=(.3,9),seed=i); n=len(o.data.vertices); setat(o.data,'foam',.25+.4*r.random(n)); setat(o.data,'thin',np.full(n,.35)); o.data.materials.append(W2)
B=Sdf((-1.7,-1.3,-.05),(1.5,1.1,2.4),.026); B.k=.22; n0=fc+np.array([.06,.24,-.42])
B.cap([(0,.05,0),(.02,.12,.6),(0,.15,1.2),n0],[.78,.55,.42,.24],n=12); sh=1.42; B.cap([(-1.02,.02,sh-.02),(-.5,.10,sh+.12),(0,.16,sh+.1),(.5,.10,sh+.10),(.98,.02,sh-.05)],[.2,.25,.28,.25,.2],n=14); B.ell((0,-.36,1.0),(.42,.46,.50),k=.14,op=1)
v0,f0=pfix(B.mesh()); body=mk(v0,f0,W2); nn=gn(body); rg=fbm(v0*np.array([1,1,.28]),3.6,2,3,True); v1=v0+nn*(rg*.17+fbm(v0,2,3,8)*.1)[:,None]; sv(body,v1); setat(body.data,'foam',np.clip(rg*1.2-.1,0,.4)); setat(body.data,'thin',np.clip(rg*.8,0,.4))
for i in range(6):   # ship ribs as the ribcage
    z=1.38-i*.165; w=.60-.028*abs(i-1.5)-.02*i
    for s in (-1,1): j=r.normal(size=3)*.02; o=sweep([(s*w*.95,.02,z+.10),(s*w*1.04,-.26,z+.02),(s*w*.72,-.52,z-.08)+j,(s*w*(.20+.12*A),-.60,z-.16-.02*i)+j],[.045,.055,.048,.022],WOOD,70,14,flat=np.array([1,1,1]),jit=(.18,12),seed=i)
sweep([(0,-.60,1.42),(.01,-.63,1.05),(0,-.58,.62)],[.05,.06,.03],WOOD,60,12,jit=(.2,9)); pt((0,-.25,1.0),26+30*A,'#ffa040',.12)
lan=lambda c,s:lantern(np.asarray(c,float),s)
def lantern(c,s,sw=0):
    M=euler(r.normal()*8,r.normal()*10+sw,r.random()*90); q=lambda P:xf(np.asarray(P,float),M,c,s)
    lathe([(.001,-.5),(.42,-.5),(.46,-.42),(.4,-.36)],IRON,16,16,M=(M,c,s)); lathe([(.42,.36),(.5,.40),(.3,.62),(.12,.72),(.1,.82),(.001,.84)],IRON,16,24,M=(M,c,s)); 
    for k in range(6): a=k/6*2*math.pi; sweep([q((math.cos(a)*.42,math.sin(a)*.42,-.42)),q((math.cos(a)*.42,math.sin(a)*.42,.4))],.035*s,IRON,4,6)
    lathe([(.001,-.36),(.28,-.34),(.34,0),(.28,.34),(.001,.36)],LAN,16,16,M=(M,c,s)); v,f=torus(.16,.04,12,6,0); mk(xf(v,M@euler(90,0,0),q([0,0,.96]),s),f,IRON); pt(c+np.array([0,-s*.75,0]),2.2*(s/.12)**2,'#ffb050',.04)
for c,s in (((-.14,-.34,1.16),.20),((.20,-.28,.92),.17),((-.16,-.22,.72),.13),((.16,-.24,1.36),.12)): lantern(np.array(c),s)
# ---------- arms of black water with timber claws
BH=hand(.018,.55-.15*A,1.5+.3*A,claw=.30,arm=.35,seed=3,thin=1.05)
def arm(pts,rad,hd,up,sz,mir,seed):
    pts=[np.array(p,float) for p in pts]; o=sweep(pts,rad,None,220,72,mod=lambda t,th:1+.13*np.sin(th*3+t*13+seed)+.09*np.sin(th*7-t*22),jit=(.34,3.2),seed=seed); V=gv(o); n=len(V); f=fbm(V*np.array([1,1,1]),7,4,2,True); setat(o.data,'foam',np.clip(f*1.3-.05,0,.45)); setat(o.data,'thin',np.clip(f+.15,0,.5)); o.data.materials.append(W2)
    v,F=BH; e=v+0; cr=fbm(v*np.array([1,1,.4]),9,4,4,True); m=v/(np.linalg.norm(v*np.array([1,1,0])+1e-6,axis=1)[:,None]+.1); e=e+m*np.array([1,1,0])*(cr*.022)[:,None]; e=e*np.array([mir,1,1]); M=np.stack([np.cross(np.asarray(up,float)/np.linalg.norm(up)*-1,hd/np.linalg.norm(hd)),-np.asarray(up,float)/np.linalg.norm(up),hd/np.linalg.norm(hd)],1); u_,_,w_=np.linalg.svd(M); M=u_@w_
    if np.linalg.det(M)<0: M[:,0]*=-1
    F2=F if mir>0 else F[:,::-1]; tip=np.clip((v[:,2]-.45)/.6,0,1); W=xf(e,M,pts[-1],sz); mk(W,F2,W3,at=dict(foam=np.clip(tip*1.1+cr*1.2,0,1),thin=np.clip(.15+tip*.5,0,.8))); return W
def fringe(pts,n,L,seed):
    q=np.random.default_rng(seed); C,_=spl(pts,60)
    for i in range(n): c=C[int(q.uniform(8,56))]+q.normal(size=3)*[.05,.06,.0]; l=L*(.4+q.random()); o=sweep([c+[0,0,-.05],c+[q.normal()*.03,-.02,-l*.5],c+[q.normal()*.05,0,-l]],[.06,.035,.004],None,40,10,jit=(.3,9),seed=i); k=len(o.data.vertices); setat(o.data,'foam',np.full(k,.45)); setat(o.data,'thin',np.full(k,.5)); o.data.materials.append(W2)
if A: L1=[(-.85,.05,1.50),(-1.45,-.25,1.72),(-1.95,-.75,2.20),(-1.98,-1.05,2.72)]; R1=[(.8,.05,1.45),(1.40,-.35,1.50),(1.62,-1.0,1.62),(1.30,-1.45,1.85)]; h1=((.02,-.35,.95),(.3,-.95,-.25)); h2=((-.35,-.55,.75),(-.3,-.95,-.3))
else: L1=[(-.85,.05,1.46),(-1.50,-.20,1.40),(-1.98,-.70,1.12),(-2.00,-1.10,1.12)]; R1=[(.8,.05,1.42),(1.35,-.30,1.36),(1.50,-.95,1.02),(1.12,-1.35,.92)]; h1=((-.05,-.62,.78),(.25,-.8,-.65)); h2=((-.62,-.62,-.30),(-.1,.4,-1.))
arm(L1,[.28,.23,.18,.14],np.array(h1[0]),np.array(h1[1])*-1,1.08,1,1); arm(R1,[.27,.23,.17,.13],np.array(h2[0]),np.array(h2[1])*-1 if A else np.array([0,-.35,1.]),1.02,-1,2); fringe(L1,9,.42,1); fringe(R1,9,.32,2)
# ---------- crown of wreckage
def cr(i_u,s=0): i=int((i_u+1)/2*(nu-1)); j=int((d[16]+.02)*(nv-1)); return P[j,i]
cc=cr(pk)+np.array([.05,-.12,.0])
def spar(a,L,rad,m=WOOD,bend=.0,br=True,base=None,yb=0.,seed=0,flat=1):
    p0=cc+np.array([math.sin(a)*.62,.10+yb,-.42+(math.cos(a)-1)*.55]) if base is None else base; d=np.array([math.sin(a),-.12,math.cos(a)]); sd=np.array([math.cos(a),0,-math.sin(a)]); pts=[p0,p0+d*L*.4+sd*bend*.6,p0+d*L*.75+sd*bend,p0+d*L+sd*bend*.7]; o=sweep(pts,[rad,rad*.95,rad*.8,rad*(.55 if br else .15)],m,90,16,jit=(.2,8),seed=seed)
    if br:
        for k in range(5): e=np.random.default_rng(seed*9+k); q=pts[3]+e.normal(size=3)*rad*.45; sweep([q-d*.08,q+d*(.08+.16*e.random())+e.normal(size=3)*.012],[rad*.42,.002],WOOD,8,5)
    return pts
sp=[spar(-1.02,.95,.06,bend=-.16,br=False,seed=1),spar(-.70,1.12,.055,bend=-.12,br=True,seed=2),spar(-.40,1.22,.075,bend=.02,seed=3),spar(-.10,1.42,.085,bend=.03,seed=4,yb=.05),spar(.20,1.12,.06,bend=.02,seed=5),spar(.46,1.30,.07,bend=.06,seed=6),spar(.78,1.02,.06,bend=.14,br=False,seed=7),spar(1.10,.90,.055,bend=.18,br=False,seed=8)]
# band of the crown: a bent keel strapped with iron and gold
band=[cc+np.array([math.sin(a)*.80,-.30*math.cos(a)-.02,-.36+(math.cos(a)-1)*.62]) for a in np.linspace(-1.25,1.25,9)]; sweep(band,[.05]+[.095]*7+[.05],WOOD,140,16,jit=(.16,8)); band=[b+np.array([0,-.075,.03]) for b in band]; sweep(band,.045,GOLD,120,12,mod=lambda t,th:1+.25*np.sin(t*130)**2); CB,_=spl(band,60)
_sk=skull(.022); stamp(_sk,[(look((-.15+.02*(k-30),-1,-.1)),CB[k]+[0,-.07,.02],.21 if k!=30 else .27) for k in range(6,58,12)],BONE)
for k in range(12,54,12): c=CB[k]; v,f=proto(ball((0,0,0),1,None,seg=16)); mk(xf(v,None,c+[0,-.05,0],.05),f,GEM); v,f=torus(.062,.02,24,8,0); mk(xf(v,euler(90,0,0),c+[0,-.05,0]),f,GOLD)
# ship wheel set in the centre as the jewel of the crown
wc=sp[3][1]+np.array([-.02,-.24,.06]); WM=euler(78,0,-8)@euler(0,0,11); v,f=torus(.42,.042,64,12,0); mk(xf(v,WM,wc),f,WOOD); v,f=torus(.42,.016,64,8,0); mk(xf(v,WM,wc+np.array([0,-.035,0])),f,GOLD); lathe([(.001,.06),(.07,.055),(.09,0),(.07,-.05),(.001,-.05)],GOLD,24,16,M=(WM,wc,1))
for k in range(8):
    a=k/8*2*math.pi; d=WM@np.array([math.cos(a),math.sin(a),0]); 
    if k!=2: sweep([wc,wc+d*.26,wc+d*.42,wc+d*.60],[.026,.034,.024,.032],WOOD,40,10)
def sail(p,q,L,seed,m=SAIL):
    e=np.random.default_rng(seed); n1,n2=60,60; s=np.linspace(0,1,n1); t=np.linspace(0,1,n2); SS,TT=np.meshgrid(s,t); p=np.asarray(p,float);q=np.asarray(q,float); X0=p+(q-p)*SS[...,None]; ln=L*(1-.5*SS)*(1+.45*fbm(np.stack([SS*7,SS*0,SS*0+seed],-1),1,4)*1.6); Q=X0+np.stack([.10*np.sin(TT*3+seed)*TT+.05*TT*np.sin(SS*16),-.10*np.sin(TT*2.8)+.05*np.sin(SS*11+TT*3),-ln*TT],-1); grid(Q,m,thick=.012)
yd=lambda c,a,L:(c+np.array([-L*math.cos(a),0,-L*math.sin(a)]),c+np.array([L*math.cos(a),0,L*math.sin(a)]))
for pp,a,L,ls,sd in ((sp[2][2],.25,.34,.42,1),(sp[5][2],-.35,.40,.55,2)): p,q=yd(pp+np.array([0,-.09,0]),a,L); sweep([p,q],.03,WOOD,30,10,jit=(.2,9)); sail(p,q,ls,sd); 
rope([sp[2][3],sp[3][2]+[0,-.08,-.35],sp[5][3]],.014,ROPE); rope([sp[0][3],sp[1][2]+[0,-.1,-.25],sp[2][2]],.012,ROPE); rope([sp[5][2],sp[6][2]+[0,-.1,-.2],sp[7][3]],.012,ROPE); chain([sp[1][3],sp[1][3]+[-.02,-.1,-.3],sp[0][2]],.02,IRON)
lantern(sp[1][3]+np.array([-.02,-.10,-.22]),.13); lantern(sp[6][3]+np.array([.05,-.10,-.2]),.14); lantern(sp[4][3]+np.array([0,-.12,-.18]),.10)
# ---------- churning base: dark water and torn foam, feathered to nothing inside the frame
nr,nt=300,900; rq=np.linspace(0,1,nr); tq=np.linspace(0,2*np.pi,nt,endpoint=False); RQ,TQ=np.meshgrid(rq,tq,indexing='ij'); wob=1+.10*fbm(np.stack([np.cos(tq)*2.2,np.sin(tq)*2.2,tq*0],-1),1,4,3)[None]*2; BX=np.cos(TQ)*RQ*2.72*wob-.05; BY=np.sin(TQ)*RQ*1.62*wob-.12; q0=np.stack([BX,BY*1.25,BX*0],-1); sw=RQ*13+3*fbm(q0,.9,3,5)+TQ*2; chop=fbm(q0,1.9,5,6,True); hz=(.10*np.sin(sw)*np.clip(RQ*1.6,0,1)+.22*chop+.08)*np.clip((1-RQ)/.45,0,1)**.8+.02; BY=BY-.06*np.cos(sw)*(1-RQ)
fb=np.clip(np.clip(np.sin(sw)-.25,0,1)*.6+np.clip(chop*2.4,0,1)*.55+.05+.30*np.exp(-((RQ-.76)/.07)**2),0,.8); lc=np.abs(fbm(q0,3.4,6,9)); ed=ss(1-RQ+.30*(.12-lc)*2.2,.02,.34); fd=ed*np.clip(.45+.55*ss(1-RQ,.22,.50)+.9*(lc<.045),0,1)
grid(np.stack([BX,BY,hz],-1),WB,True,at=dict(foam=fb,thin=np.clip(np.sin(sw)*.5,0,.5),fade=fd)); BZ=lambda a,rr_:np.array([math.cos(a)*rr_*2.5-.05,math.sin(a)*rr_*1.5-.12,.10])
Ts=[]
for e in range(700): a=r.uniform(-3.3,.15); rr_=r.uniform(.55,.93); Ts.append((None,BZ(a,rr_)+[0,0,.35*r.random()**3],.006+.022*r.random()**4))
stamp(b,Ts,FO)
for k in range(2): stamp(HP[k],[(align((r.normal()*.25,-.35,.9),math.pi+r.normal()*.6,(0,-1,.3)),BZ(a,.62+.12*r.random())-[0,0,.06],.24+.14*r.random()) for a in r.uniform(-2.9,-.25,6)],FO)
# ---------- lights drowned in the wave, skulls, weed, wreck at the foot
for k in range(34):
    i=int(r.uniform(.1,.9)*(nu-1)); j=int(r.uniform(.12,.5)*(nv-1)); 
    if facem[j,i]>.05: continue
    c=P[j,i]+Nw[j,i]*.01; s=.012+.024*r.random()**2; ball(tuple(c),s,LAN if r.random()<.6 else SOUL,seg=12); pt(c+Nw[j,i]*.09,.35*(s/.02),'#ffb050' if r.random()<.6 else '#6fffd8',.02)
SK=skull(.02); Ts=[]
for (x,y,z,s,a) in ((-.95,-.95,.16,.26,-15),(.55,-1.02,.13,.24,20),(-.30,-1.12,.10,.20,-35),(1.22,-.72,.14,.22,30)): Ts.append((euler(-12+r.normal()*8,r.normal()*14,a),(x,y,z),s))
stamp(SK,Ts,BONE)
for i in range(7): x=-1.35+i*.44+r.normal()*.05; a=r.normal()*.35; b0=np.array([x,-.75-.25*math.cos(x),-.02]); L=.42+.4*r.random(); sweep([b0,b0+[math.sin(a)*L*.5+.05,-.08,L*.6],b0+[math.sin(a)*L,-.2,L]],[.05,.042,.016],WOOD,50,12,jit=(.25,9),seed=i)
for i in range(12): k=int(r.uniform(.08,.92)*(nu-1)); j=jl-int(r.uniform(4,60)); kelp(P[j,k]+[0,-.02,0],.25+.6*r.random(),KELP,.03+.03*r.random(),i)
hs=[]
for e in range(26):  # hands reaching out of the apron
    i=int(r.uniform(.06,.94)*(nu-1)); j=int(r.uniform(.015,.24)*(nv-1)); 
    if facem[j,i]>.02: continue
    c=P[j,i]; dv=np.array([r.normal()*.3,-.55,.8]); s=.18+.14*r.random(); hs.append((align(dv/np.linalg.norm(dv),math.pi+r.normal()*.5,(0,-1,.3)),c-[0,-.02,s*.1],s))
for k in range(2): stamp(HP[k],hs[k::2],FO)
barnacles(king,120,BARN,lambda P,N:(P[:,2]>fc[2]+.22)*1.,(.012,.035),3,clump=.02)
import resource; print(resource.getrusage(resource.RUSAGE_SELF).ru_maxrss//1024,'MB'); print('built',round(time.time()-T0,1),flush=True)
pt((.25,.35,2.55),34+40*A,'#25c9c0',.3); pt((-.55,.25,1.9),14,'#25b5c0',.3)   # glow of the barrel behind the head
for q_ in (sp[1][2],sp[3][2],sp[5][2]): pt(np.array(q_)+[0,-.55,-.05],14,'#ffb45e',.12)
lamp((-1.6,-3.6,3.3),45,'#ffe6c4',.7,tuple(fc)); bpy.context.scene.world.node_tree.nodes['Background'].inputs[1].default_value=.75
rig(4.6,k=1.15,kick='#4fa0a8'); lamp((-1.2,-5,1.2),110,'#5fb0b8',3,(0,0,1.8)); hidelamps(); camera(5.85,2.28,el=11,cx=-.10); shoot(name,px,smp); print('total',round(time.time()-T0,1))
