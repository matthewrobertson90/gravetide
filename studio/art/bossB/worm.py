from bk import *
pose=sys.argv[1] if len(sys.argv)>1 else 'idle'; px=int(sys.argv[2]) if len(sys.argv)>2 else 480; smp=int(sys.argv[3]) if len(sys.argv)>3 else 14; name=sys.argv[4] if len(sys.argv)>4 else 'w_'+pose
A=1. if pose=='attack' else 0.; T0=time.time(); reset(); r=np.random.default_rng(5)
GOLD=pbr('gold','#b98a35','#3d2810','#f0c566',metal=.95,rough=.30,patch=('#2f7d6c','#69b79c'),patchp=(.62,.68),edge='#ffe8b0',scale=4); BARN=pbr('barn','#c4bda6','#6d6e5c','#ece5d0',rough=.8,scale=12,grime='#132a2c'); BONE=pbr('bone','#cbb58c','#6f5836','#efe3c4',rough=.5,scale=5,wet=.4,grime='#1a120c'); TOOTH=pbr('tooth','#e2cf9e','#7a4a22','#fff3d2',rough=.28,scale=9,bump=.2,wet=.8,sss=.2,grime='#3a0f0a',ao=.08)
IRON=pbr('iron','#3a464c','#141c20','#66757a',metal=.85,rough=.42,patch=('#8a4422','#34160c'),patchp=(.50,.60),edge='#c9d6d6',scale=3,ao=.14); ROPE=pbr('rope','#8a7350','#3b2c1a','#b8a077',rough=.9,scale=14); WOOD=pbr('wood','#5a4530','#1c130c','#97805d',rough=.65,scale=3,bump=.9,bd=.04,streakf=(16,16,1.2),streak='#0d0a08',edge='#b39a72',wet=.4,ao=.12); KELP=pbr('kelp','#3a5426','#111d0d','#76862f',rough=.3,wet=.8,sss=.2,scale=5); CLOTH=pbr('cloth','#5a1a24','#16060a','#8a3a3a',rough=.85,scale=4,bump=.7,grime='#12070a')
EYE=emis('#18c98e',1.5,'#8dffd0'); PUP=pbr('pup','#020504','#000000',None,rough=.05,wet=1,ao=0); GILL=emis('#ff5a3a',1.0); GEM=pbr('gem','#ff5a48','#7a1018',None,rough=.08,wet=1,bump=0,emit='#ff2010',estr=.15,ao=0)
def hide(name,flesh=False):
    """wet hide painted by vertex colour, with mottling, pores and slime"""
    g=G(name); p=g.p; c=g.attr('col','Color'); n=g.noise(5,9,.66); c=g.mix(1.,c,g.ramp(n,[(.30,'#3c4a4c'),(.55,'#c8c8c0'),(.75,'#ffffff')]),'MULTIPLY'); sp=g.step(g.math('ADD',g.voro(7),g.math('MULTIPLY',g.noise(12,4),.3)),.30,.48,1,0)
    if not flesh: c=g.mix(g.math('MULTIPLY',g.math('MULTIPLY',sp,g.attr('back')),.75),c,'#061014')
    a=g.step(g.ao(.14),.2,.85); c=g.mix(a,'#1a0508' if flesh else '#04161a',c); g.put(p.inputs['Base Color'],c); g.put(p.inputs['Roughness'],g.math('ADD',.16,g.math('MULTIPLY',g.noise(9,5),.28))); p.inputs['Coat Weight'].default_value=.9; p.inputs['Coat Roughness'].default_value=.06; p.inputs['Subsurface Weight'].default_value=.3 if flesh else .12; p.inputs['Subsurface Radius'].default_value=(.3,.08,.06); p.inputs['Subsurface Scale'].default_value=.12
    g.put(p.inputs['Normal'],g.bump(g.math('ADD',g.noise(18,7,.6),g.math('MULTIPLY',g.voro(34),.6)),.32,.018)); return g.m
HIDE=hide('hide'); FLESH=hide('flesh',True)
lin=lambda h:np.array(rgb(h)[:3]); mixc=lambda a,b,t:a+(b-a)*np.asarray(t)[...,None]; ss=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
# ---------- body: tail coil on the ground, then the rearing neck
f=np.array([-.36,-.90,-.16]) if not A else np.array([-.34,-.90,-.24]); f/=np.linalg.norm(f)
base=[(2.05,-.55,.55),(1.86,-.95,.16),(1.05,-1.22,.24),(-.10,-1.15,.36),(-1.15,-.72,.42),(-1.45,.10,.46),(-.75,.85,.52),(.35,.90,.68),(1.08,.52,1.15)]
up_=[(1.12,.38,1.85),(.78,.36,2.55),(.36,.20,3.05)] if not A else [(1.25,.55,1.80),(1.02,.50,2.50),(.50,.05,2.92)]
hc=np.array([-.20,-.62,3.12]) if not A else np.array([-.22,-1.25,2.62]); HS=1. if not A else 1.10
pts=base+up_+[tuple(hc-f*1.02*HS)]; rad=[.02,.09,.24,.38,.47,.52,.54,.55,.56,.56,.55,.53,.50*HS]
nl,nr_=1300,190; C,d=spl(pts,nl); t=np.linspace(0,1,nl); rr=PchipInterpolator(d,rad)(t); T=np.gradient(C,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]
bk0=np.array([0,0,1.])+ss(t,.55,.78)[:,None]*(np.array([.75,.62,-.55])); bk0=bk0+ss(t,.90,1.)[:,None]*np.array([-.8,-.3,1.4]); Bk=bk0-T*(bk0*T).sum(1)[:,None]; Bk/=np.linalg.norm(Bk,axis=1)[:,None]; Sd=np.cross(T,Bk)
th=np.linspace(0,2*np.pi,nr_,endpoint=False); TT,TH=np.meshgrid(t,th,indexing='ij'); Ls=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))]; LL=Ls[:,None]*np.ones(nr_); back=.5+.5*np.cos(TH)   # th=0 is the back
seg=np.abs(np.sin((LL*4.6+.55*np.abs(np.sin(TH/1))**1.5)*np.pi)); rib=seg**.45; m=1+.085*(rib-.6)*(.45+.55*(1-back)**.6)+.03*np.cos(2*TH); P=C[:,None]+rr[:,None,None]*m[...,None]*(np.cos(TH)[...,None]*Bk[:,None]*1.02+np.sin(TH)[...,None]*Sd[:,None]); P=P+(P-C[:,None])*(fbm(P,3.2,4,2)*.13+fbm(P,9,3,5,True)*.04)[...,None]; P[...,2]=np.maximum(P[...,2],.0+.0*P[...,2])
bl=ss(back+.10*fbm(P,4,4,7),.30,.55); col=mixc(lin('#c79a86'),lin('#1f4a50'),bl); col=mixc(col,lin('#0c1f27'),ss(back,.70,.98)*.9); col=mixc(col,lin('#7c3f45'),(1-seg)**3*(1-bl)*.8); col=mixc(col,lin('#5f8f78'),ss(fbm(P,1.7,4,11),.06,.25)*bl*.6)
body=grid(P,HIDE,True,at=dict(col=col,back=bl)); fixn(body); print('body',round(time.time()-T0,1),flush=True)
def bodyp(tt,a,k=1.): i=int(tt*(nl-1)); o=math.cos(a)*Bk[i]+math.sin(a)*Sd[i]; return C[i]+o*rr[i]*k,o,T[i]
# gill slits, seven a side, lit from inside
for s in (-1,1):
    for k in range(7):
        c,o,tn=bodyp(.955-.026*k,s*1.42); q=np.cross(o,tn); sweep([c+q*.15-tn*.03,c+o*.035,c-q*.15-tn*.03],[.012,.040,.012],GILL,24,12); sweep([c+q*.20-tn*.01+o*-.02,c+tn*.055+o*.045,c-q*.20-tn*.01-o*.02],[.02,.052,.02],HIDE,30,14,at=None); oo=bpy.context.scene.objects[-1] if 0 else None
        if k<4: pt(c+o*.16,.5,'#ff6b57',.03)
# ---------- head: local +Z runs out of the mouth, +Y is up
def hb(f): x=np.cross((0,0,1.),f); x/=np.linalg.norm(x); return np.stack([-x,np.cross(f,-x)*1,f],1)
HM=hb(f); 
if HM[2,1]<0: HM[:,1]*=-1; HM[:,0]*=-1
h2=lambda q:xf(np.asarray(q,float),HM,hc,HS); fl=1+.16*A
prof=np.array([(.47,-1.25),(.53,-.98),(.60,-.68),(.68,-.40),(.80*fl,-.16),(.90*fl,.00),(.93*fl,.08),(.88*fl,.13),(.80*fl,.08),(.71*fl,-.06),(.58*fl,-.26),(.44,-.50),(.30,-.78),(.21,-1.1),(.15,-1.5)]); d2=np.r_[0,np.cumsum(np.hypot(*np.diff(prof,axis=0).T))]; q=PchipInterpolator(d2/d2[-1],prof)(np.linspace(0,1,620)); na=420; ta=np.linspace(0,2*np.pi,na,endpoint=False); RQ=q[:,0][:,None]*np.ones(na); ZQ=q[:,1][:,None]*np.ones(na); iv=np.linspace(0,1,620)[:,None]*np.ones(na); TA=ta[None]*np.ones((620,1)); lipi=d2[6]/d2[-1]; inn=ss(iv,lipi,lipi+.05)
ov=1+.05*np.cos(2*TA)+.03*np.cos(3*TA+1)+.012*np.sin(TA*9); RQ=RQ*np.where(iv>.12,1+(ov-1)*ss(iv,.12,.35),1); fold=np.abs(np.sin(TA*17+.6*np.sin(ZQ*7))); RQ=RQ+inn*(fold-.6)*.035*np.clip(RQ*1.6,0,1)-(1-inn)*(np.abs(np.sin(ZQ*4.6*np.pi))**.5-.6)*-.04+.020*np.sin(TA*46)*np.exp(-((iv-lipi)/.03)**2); PH=np.stack([np.cos(TA)*RQ,np.sin(TA)*RQ,ZQ-.10*(RQ/.9)**2*np.sin(TA)*0+.05*np.sin(TA*2+.5)*(RQ/.9)**2],-1); PH=PH*(1+.05*fbm(PH,4,4,3))[...,None]; W=h2(PH)
topw=.5+.5*np.sin(TA); co=mixc(lin('#c79a86'),lin('#1f4a50'),ss(topw+.12*fbm(PH,4,4,2),.30,.55)); co=mixc(co,lin('#0c1f27'),ss(topw,.75,1)*.8); lipc=np.exp(-((iv-lipi)/.045)**2); co=mixc(co,lin('#5a4a55'),lipc*.8); ci=mixc(lin('#96343c'),lin('#22040a'),ss(-ZQ,.02,.50)); ci=mixc(ci,lin('#c8605a'),ss(fold,.75,1)*.35); co=mixc(co,ci,inn); jl=int(620*(lipi+.02))
o=grid(W[:jl+1],HIDE,True,at=dict(col=co[:jl+1],back=ss(topw,.3,.6)[:jl+1])); fixn(o); o2=grid(W[jl:],FLESH,True,at=dict(col=co[jl:],back=np.zeros_like(TA[jl:]))); o2.data.update()
for a,e_,z in ((.0,16+60*A,-1.0),): pt(h2((0,0,z)),e_,'#ff5a3a',.10)
pt(h2((0,0,.55)),5+10*A,'#ff8a60',.25)
# teeth: concentric rings of horn hooks leaning down the throat
def toothp():
    n,s=14,10; tt=np.linspace(0,1,n); cx=np.stack([.32*tt**2,0*tt,tt],-1); rd=.20*(1-tt**1.5)**.8+.004; th=np.linspace(0,2*np.pi,s,endpoint=False); V=np.stack([cx[:,None,0]+np.cos(th)*rd[:,None],np.sin(th)*rd[:,None]*.85,cx[:,None,2]*np.ones(s)],-1); F=quads(n,s,True); return pfix((V.reshape(-1,3),np.concatenate([F[:,[0,1,2]],F[:,[0,2,3]]])))
TP=toothp(); Ts=[]
for k,(vv,n,sz) in enumerate(((.05,34,.12),(.14,25,.20),(.25,18,.29),(.37,12,.36),(.50,8,.25),(.64,6,.18))):
    i=int((lipi+(1-lipi)*vv)*619); 
    for j in range(n):
        ja=int(((j+.5*(k%2))/n)*na)%na; c=W[i,ja]; e1=W[min(i+6,619),ja]-W[max(i-6,0),ja]; e1/=np.linalg.norm(e1); e2=W[i,(ja+5)%na]-W[i,(ja-5)%na]; e2/=np.linalg.norm(e2); no=np.cross(e1,e2); cen=h2((0,0,q[i,1]+.25)); 
        if no@(cen-c)<0: no=-no
        z=no+e1*(.25-.5*A)+r.normal(size=3)*.16; z/=np.linalg.norm(z); x=e1-z*(e1@z); x/=np.linalg.norm(x); Ts.append((np.stack([x,np.cross(z,x),z],1),c-no*.015,sz*HS*(.62+.62*r.random())*(1.25 if (k==3 and j%5==0) else 1)))
stamp(TP,Ts,TOOTH)
# gums round the teeth
GP=proto(ball((0,0,0),1,None,s=(1,1,.5),seg=10)); gm=stamp(GP,[(T_[0],T_[1],T_[2]*.27) for T_ in Ts],FLESH); n=len(gm.data.vertices); setat(gm.data,'col',np.tile(lin('#7e2630'),(n,1))); setat(gm.data,'back',np.zeros(n))
# tongue: a toothed piston
tl=.32+.75*A; tg=sweep([h2((0,0,-1.2)),h2((.02,-.03,-.75)),h2((.0,-.05,-.75+tl*.6)),h2((.03,.02,-.75+tl))],[.17,.15,.13,.10],None,120,40,mod=lambda t,th:1+.07*np.sin(t*70)); n=len(tg.data.vertices); setat(tg.data,'col',np.tile(lin('#b03a48'),(n,1))); setat(tg.data,'back',np.zeros(n)); tg.data.materials.append(FLESH); tipc=np.array([.03,.02,-.75+tl])
stamp(TP,[(HM@align((math.cos(a)*.55,math.sin(a)*.55,1),0),h2(tipc+[math.cos(a)*.07,math.sin(a)*.07,.02]),.20*HS) for a in np.arange(7)/7*2*np.pi],TOOTH)
# lip papillae and slime
pp=proto(sweep([(0,0,-.05),(0,0,.5),(.1,0,1)],[.30,.24,.06],None,14,10)); i=int((lipi+.004)*619); Ts=[]
for j in range(44): ja=int((j+r.random()*.8)/44*na)%na; c=W[i,ja]; o=HM@np.array([math.cos(ta[ja])*.8,math.sin(ta[ja])*.8,.75]); Ts.append((align(o+r.normal(size=3)*.15,r.random()*6),c,.05+.08*r.random()**2))
x=stamp(pp,Ts,FLESH); n=len(x.data.vertices); setat(x.data,'col',np.tile(lin('#3f5458'),(n,1))); setat(x.data,'back',np.zeros(n))
SL=G('slime'); SL.p.inputs['Base Color'].default_value=(.75,.85,.78,1); SL.p.inputs['Roughness'].default_value=.05; SL.p.inputs['Transmission Weight'].default_value=.75; SL.p.inputs['Coat Weight'].default_value=1
for j in range(17): a=-math.pi/2+r.normal()*.62; p0=h2((math.cos(a)*.86*fl,math.sin(a)*.86*fl,.10)); L=.12+.5*r.random()**1.5; sweep([p0+[0,0,.02],p0-[0,0,L*.35],p0-[0,0,L*.85],p0-[0,0,L]],[.024,.007,.008,.017],SL.m,30,8)
for (a,b) in ((.6,-1.2),(2.4,-1.9),(1.2,-.6)): p0,p1=h2((math.cos(a)*.62,math.sin(a)*.62,-.1)),h2((math.cos(b)*.62,math.sin(b)*.62,-.1)); sweep([p0,(p0+p1)/2-[0,0,.10],p1],[.016,.005,.016],SL.m,40,8)
# eyes on wet brows either side of the crown
for s,sz in ((-1,1.),(1,1.)):
    for a,z,k in ((.62,-.30,1.),(1.0,-.42,.62),(.28,-.44,.55)):
        c=np.array([s*math.cos(a)*.93,math.sin(a)*.93,z]); o=ball((0,0,0),1,None,seg=40); V=gv(o); F=gfaces(o); bpy.data.objects.remove(o); d=np.array([s*.35,.15,.95]); d/=np.linalg.norm(d); hood=V*[.16,.15,.17]*k; hood=hood*(1+.12*fbm(hood*8,2,3,int(k*9)))[:,None]; cut_=(V@d>.72); hood[cut_]*=.72; w=mk(h2(hood+c-d*.02),F,HIDE,at=dict(col=np.tile(lin('#2b5a5c'),(len(V),1)),back=np.ones(len(V)))); fixn(w); mk(h2(V*.098*k+c+d*.075*k),F,EYE); mk(h2(V*np.array([.020,.075,.075])*k+c+d*.120*k),F,PUP); pt(h2(c+d*.45),.5*k,'#7dffe0',.03)
        sweep([h2(c-d*.3*k-[s*.05,.1,0]),h2(c-d*.1)],[.15*k,.13*k],None,14,20).data.materials.append(IRON) if 0 else None
# ---------- the crown, driven into the skull behind the lip
def ringp(a,rr_,z): return h2((math.cos(a)*rr_,math.sin(a)*rr_,z))
aa=np.linspace(-.35,math.pi+.35,60); sweep([ringp(a,.80,-.34) for a in aa[::4]],.055,GOLD,240,16,mod=lambda t,th:1+.12*np.sin(t*220)); sweep([ringp(a,.76,-.48) for a in aa[::4]],.045,GOLD,200,14); 
def spike(a,L,w,seed):
    n1,n2=40,16; tt=np.linspace(0,1,n1); vv=np.linspace(-1,1,n2); e=np.random.default_rng(seed); wd=w*(1-tt)**.75*(1+.35*np.exp(-((tt-.42)/.09)**2))+.004; o=np.array([math.cos(a),math.sin(a),.0]); tn=np.array([-math.sin(a),math.cos(a),0]); PP=np.array([math.cos(a)*.76,math.sin(a)*.76,-.42])+tt[:,None,None]*L*(o+np.array([0,0,-.10]))+(vv[None,:]*wd[:,None])[...,None]*tn+((1-np.abs(vv))[None]*.05*(1-tt[:,None]*.6))[...,None]*np.array([0,0,1.])+np.array([0,0,1.])*(.10*np.sin(tt*2.6)*L)[:,None,None]+tn*(e.normal()*.10*tt**2)[:,None,None]; o_=grid(h2(PP),GOLD,thick=.03); disp(o_,.025,6,3,seed); return h2(PP[int(n1*.42),n2//2])
for k in range(11):
    a=-.22+(math.pi+.44)*k/10; big=math.sin(a); L=(.52+.56*max(0,big)**1.5)*(1 if k%2==0 else .66)*(.62 if k==7 else 1); g_=spike(a,L,.185 if k%2==0 else .13,k)
    if k%2==0: v,F=proto(ball((0,0,0),1,None,s=(.062,.062,.05),seg=20)); mk(xf(v,HM,g_+f*.05),F,GEM); v,F=torus(.068,.018,24,8,0); mk(xf(v,HM,g_+f*.035),F,GOLD)
    if k%2: c=ringp(a,.80,-.27); v,F=proto(ball((0,0,0),1,None,s=(.045,.045,.045),seg=16)); mk(xf(v,None,c),F,BONE)
for a in (.3,2.75): c=ringp(a,1.02,-.40); chain([c,c+[0,-.05,-.35],c+[0,-.02,-.7]],.030,GOLD); v,F=torus(.09,.03,24,10,0); mk(xf(v,look((0,-1,0))@euler(90,0,0),c+[0,-.02,-.84]),F,GOLD)
# ---------- dorsal fin: torn membrane on bone spines
def fin(t0,t1,hgt,n,seed,a=0.):
    i0,i1=int(t0*(nl-1)),int(t1*(nl-1)); ix=np.linspace(i0,i1,420).astype(int); w=np.linspace(0,1,420); v=np.linspace(0,1,34); W_,V_=np.meshgrid(w,v,indexing='ij'); sp=np.abs(np.sin(W_*n*np.pi)); H_=hgt*np.sin(np.clip(W_*.92+.06,0,1)*np.pi)**.6*(1-.36*sp**.7)*(1+.25*fbm(np.stack([W_*14,W_*0,W_*0+seed],-1),1,4)); Bv=Bk[ix]*math.cos(a)+Sd[ix]*math.sin(a); PP=C[ix][:,None]+Bv[:,None]*(rr[ix][:,None]*.94+V_*H_)[...,None]-T[ix][:,None]*(V_*H_*.55)[...,None]+Sd[ix][:,None]*(.05*np.sin(W_*n*np.pi*2)*V_)[...,None]; cc=mixc(lin('#2b6a68'),lin('#a8483f'),ss(V_,.35,1.)); cc=mixc(cc,lin('#0e2429'),np.clip(1-V_*3,0,1)); hole=(fbm(np.stack([W_*22,V_*3,W_*0+seed],-1),1,3)>.27)&(V_>.45); F=quads(420,34); F=F[~hole.reshape(-1)[F].any(1)]; o=mk(PP,F,FIN,at=dict(col=cc.reshape(-1,3),back=np.zeros(420*34))); o.modifiers.new('s','SOLIDIFY').thickness=.012
    for k in range(n+1):
        j=min(419,int(k/n*419)); h_=H_[j,-1]*1.16; p0=C[ix[j]]+Bv[j]*rr[ix[j]]*.92; d=Bv[j]-T[ix[j]]*.55; sweep([p0,p0+d*h_*.5+Bv[j]*.02,p0+d*h_],[.045,.030,.004],BONE,30,10)
FIN=hide('fin',True); FIN.node_tree.nodes['Principled BSDF'].inputs['Transmission Weight'].default_value=.0
fin(.40,.90,.62,17,1); fin(.10,.36,.34,12,2)
barnacles(body,260,BARN,lambda P_,N:np.clip(N[:,2],0,1)*(P_[:,2]>.35),(.018,.06),2,clump=.03)
# ---------- mantle, chains of office, harpoons
def ring_(tt,k,n=24,a0=0,a1=2*np.pi): return [bodyp(tt,a,k)[0] for a in np.linspace(a0,a1,n)]
i0=.915; SS,TT_=np.meshgrid(np.linspace(-1,1,150),np.linspace(0,1,110)); an=SS*2.0; ii=int(i0*(nl-1)); top=C[ii]+rr[ii]*1.10*(np.cos(an)[...,None]*Bk[ii]+np.sin(an)[...,None]*Sd[ii]); ln=1.35*(1+.75*fbm(np.stack([SS*7,SS*0,SS*0+3],-1),1,5)); ot=np.cos(an)[...,None]*np.array([.75,.6,0])+np.sin(an)[...,None]*Sd[ii]*.9; PM=top+ot*(.42*TT_**1.1+.17*np.sin(SS*23+TT_*2+np.sin(SS*5))*TT_**.5)[...,None]+np.stack([TT_*0+.25*TT_,.12*TT_,-ln*TT_+.10*np.sin(TT_*3)],-1); hole=fbm(np.stack([SS*5,TT_*5,SS*0],-1),1,3)>.30-.20*TT_; F=quads(110,150); mo=mk(PM,F[~hole.reshape(-1)[F].any(1)],CLOTH); mo.modifiers.new('s','SOLIDIFY').thickness=.022
sweep(ring_(i0,1.12,20),.085,GOLD,260,18,mod=lambda t,th:1+.18*np.sin(t*150)); chain(ring_(i0-.02,1.20,20),.06,GOLD,2); md=bodyp(i0-.03,math.pi,1.28)[0]; v,F=proto(lathe([(.001,.05),(.16,.05),(.20,.03),(.21,0),(.001,-.03)],None,48,20)); mk(xf(v,look((-.3,-1,.1))@euler(90,0,0),md+[0,-.05,-.10]),F,GOLD); mk(xf(proto(ball((0,0,0),1,None,seg=24))[0],None,md+[-.02,-.11,-.10],.085),proto(ball((0,0,0),1,None,seg=24))[1],GEM)
for (tt,a,dv,L) in ((.70,-1.0,(-.55,-.55,.75),1.05),(.50,.35,(-.35,-.2,1.),1.0),(.80,.9,(.95,-.2,.45),.95)):
    c,o,_=bodyp(tt,a,.9); d=np.array(dv,float); d/=np.linalg.norm(d); sweep([c,c+d*L*.5+[.01,0,.01],c+d*L],[.034,.032,.03],WOOD,50,12,jit=(.2,9)); v,F=torus(.045,.02,16,8,0); mk(xf(v,align(d),c+d*.32),F,IRON); e=c+d*L; rope([e-d*.05,e+[.08,-.06,-.35],e+[.02,-.02,-.72],e+[.16,-.05,-1.0]],.017,ROPE); lathe([(.02,-.12),(.055,-.05),(.055,.02),(.02,.10)],IRON,14,10,M=(align(d),c+d*.14,1))
for tt,a in ((.46,.7),(.60,-.5),(.55,-1.3),(.34,.5),(.40,-.9),(.90,-2.2),(.66,-1.6),(.28,.2)): kelp(bodyp(tt,a,1.02)[0],.35+.5*r.random(),KELP,.065,int(tt*100),out=bodyp(tt,a)[1])
# ---------- hoard and wreck under the coils
cp=proto(lathe([(.001,.10),(.8,.10),(.9,.16),(1,.12),(1,-.12),(.001,-.12)],None,18,14)); Ts=[]
for _ in range(620): a=r.uniform(-2.7,-.35); d=1.35+.42*r.random(); Ts.append((euler(r.normal()*28,r.normal()*28,0),(math.cos(a)*d*1.15,math.sin(a)*d+.0,.02+.10*r.random()*(1.8-d)*2),.055+.03*r.random()))
stamp(cp,Ts,pbr('coin','#c8963c','#5a3a12','#ffdf8a',metal=.95,rough=.28,edge='#ffe8b0',ao=.05)); sk=skull(.02); stamp(sk,[(euler(-10+r.normal()*8,r.normal()*14,a),(x,y,z),s) for x,y,z,s,a in ((-1.55,-1.12,.16,.27,-25),(.50,-1.66,.13,.24,15),(1.62,-1.30,.12,.21,40),(-.62,-1.62,.12,.20,-30))],BONE)
for x,y,a,b,L in ((-1.9,-.45,-.35,.1,.95),(-1.65,-.2,-.12,.2,1.2),(1.95,.1,.4,.1,1.1),(2.05,-.35,.65,-.1,.8),(1.2,-1.5,.9,-.3,.5)): sweep([(x,y,-.03),(x+math.sin(a)*L*.5+.04,y+b*L*.5,L*.55),(x+math.sin(a)*L,y+b*L,L*.95)],[.075,.065,.022],WOOD,70,14,flat=1,jit=(.25,8),seed=int(L*9))
import resource; print(resource.getrusage(resource.RUSAGE_SELF).ru_maxrss//1024,'MB'); print('built',round(time.time()-T0,1),flush=True)
rig(4.2,k=.95); lamp((-1.5,-5.5,2.0),80,'#8fc4c8',3,(0,0,1.8)); hidelamps(); camera(6.0,2.20,el=11,cx=.03); shoot(name,px,smp)
