s=open('tide.py').read()
a=s.index("nu,nv=1000,760"); b=s.index("wave=grid(")
new='''nu,nv=1100,820; u=np.linspace(-1,1,nu); v=np.linspace(0,1,nv); U,Vv=np.meshgrid(u,v); ss=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
pk=.06; pu=np.linspace(-1,1,9)
bx=CubicSpline(pu,[-2.02,-1.72,-1.10,-.30,.52,1.18,1.62,1.86,2.02])(u); by=CubicSpline(pu,[-.10,.42,.80,.98,.98,.72,.22,-.42,-1.05])(u)
H=PchipInterpolator(pu,[.30,.80,1.55,2.95,3.62,3.30,2.35,1.25,.30])(u)*(1+.03*A)+.06*np.sin(u*11+1)+.04*np.sin(u*27)
tx,ty=np.gradient(bx,u),np.gradient(by,u); dn=np.hypot(tx,ty); dx,dy=ty/dn,-tx/dn   # inward normal in plan
crl=(.42+1.02*np.exp(-np.abs((u-.05)/.42)**2.4))*(1+.14*A)
# section: apron, wall, ceiling of the barrel, hooked lip, crest, back. s forward, z as a fraction of the height
KS=np.array([(1.25,0.0),(.90,.025),(.50,.09),(.20,.26),(.04,.46),(.03,.64),(.17,.79),(.46,.885),(.80,.905),(1.10,.85),(1.28,.74),(1.30,.63),(1.23,.55),(1.36,.62),(1.42,.75),(1.28,.92),(.90,1.005),(.42,1.0),(.03,.88),(-.26,.62),(-.44,.3),(-.60,0)],float)
d=np.r_[0,np.cumsum(np.hypot(*np.diff(KS*[1,3.2],axis=0).T))]; d/=d[-1]; q=PchipInterpolator(d,KS)(v); vl=d[12]
sg=q[:,0][:,None]*np.ones(nu); zf=q[:,1][:,None]*np.ones(nu); up_=ss(zf,.45,.85); S=sg*(1-up_)*np.clip(H/2.6,.45,1.)[None]+sg*up_*crl[None]
finger=fbm(np.stack([u*13,u*0,u*0],-1),1,3,4); tipw=np.exp(-((Vv-vl)/.085)**2); S=S+tipw*finger[None]*.55*crl[None]; zf=zf-tipw*np.abs(finger)[None]*.10
gx,gy=-.90,-.44; ex=dx[None]*(1-up_)+gx*up_; ey=dy[None]*(1-up_)+gy*up_; en=np.hypot(ex,ey)+1e-6; X=bx[None]+ex/en*S; Y=by[None]+ey/en*S; Z=zf*H[None]; Y=Y-A*.35*np.clip(Z/3.6,0,1.1)**2; X=X-A*.12*np.clip(Z/3.6,0,1.1)**2
P=np.stack([X,Y,Z],-1)
def nrm(P): a=np.gradient(P,axis=1); b=np.gradient(P,axis=0); n=np.cross(a,b); return n/(np.linalg.norm(n,axis=-1,keepdims=True)+1e-9)
N=nrm(P); fl=U+.10*np.sin(Vv*8+U*4)
ridge=fbm(np.stack([fl*8,Vv*2.4,U*0],-1),1,2,2,True); swell=fbm(np.stack([U*3.0,Vv*4,U*0],-1),1,2,5); fine=fbm(np.stack([fl*30,Vv*6,U*0],-1),1,3,3,True); rip=fbm(np.stack([fl*70,Vv*15,U*0],-1),1,3,7)
edge=np.clip((1-np.abs(U))/.05,0,1)*np.clip(Vv/.02,0,1)*np.clip((1-Vv)/.02,0,1); P=P+N*((ridge*.17+swell*.12+fine*.035+rip*.012)*(1-.55*tipw)*edge)[...,None]
RF=[relief(face(.016,g)) for g in (.35,.8,1.15)]; facem=np.zeros_like(U)
def press(cu,cv,sz,k,rot=0,amt=1.):
    global P,facem
    j=int(cv*(nv-1)); i=int((cu+1)/2*(nu-1)); c=P[j,i]; N0=nrm(P[max(0,j-60):j+60:6,max(0,i-60):i+60:6]).mean((0,1)); n=N0/np.linalg.norm(N0); n=n+np.array([-.1,-.35,.05]); n/=np.linalg.norm(n); x=np.cross((0,0,1.),n); x/=np.linalg.norm(x)+1e-9; z=np.cross(n,x); rel=P-c; a=rel@x; b=rel@z; o=np.abs(rel@n); ca,sa=math.cos(rot),math.sin(rot); a,b=a*ca-b*sa,a*sa+b*ca; h=RF[k](a/sz,b/sz)*sz*amt; w=(o<sz*.9)*np.clip(1.6-np.hypot(a,b)/sz*1.3,0,1)
    base=np.exp(-((a/sz/.5)**2+(b/sz/.75)**2)*1.2)*.12*sz; h=(h+base)*np.clip(w*2.2,0,1); P=P+n*h[...,None]; facem=np.maximum(facem,np.clip(h/(sz*.45),0,1))
FA=[(.42,.235,.74,1,-.18),(.58,.19,.62,2,.2),(.30,.33,.55,0,.12),(.50,.33,.50,2,-.3),(.72,.15,.44,0,-.2),(.20,.40,.44,1,.3),(.40,.42,.40,0,.1),(-.70,.17,.50,1,.2),(-.84,.12,.36,2,-.2),(-.52,.26,.44,0,-.1),(.10,.085,.40,2,.1),(-.25,.08,.36,1,-.35),(.86,.10,.34,1,0.),(.66,.27,.36,1,.1)]
for f in FA: press(*f)
rel=np.clip(zf,0,1.1); lace=np.clip(fine*2.4+.12,0,1)
foam=np.clip(np.exp(-((Vv-vl)/.028)**2)*1.2+np.exp(-((Vv-vl-.05)/.05)**2)*.5*(Vv>vl)+lace*.30*ss(rel,.25,.9)*(Vv<vl)+lace*.18+ss(.075-Vv,0,.06)*.5+facem**3*.22,0,1); thin=np.clip(np.exp(-((Vv-vl+.02)/.085)**2)*.9+np.clip(swell+.05,0,1)*.5*ss(rel,.45,.95),0,1)
'''
s=s[:a]+new+s[b:]
s=s.replace("if Nw[int(.2*nv),nu//2,1]>0: Nw=-Nw","if Nw[int(.35*nv),nu//2,1]>0: Nw=-Nw")
# lip hands follow hook
s=s.replace("r.beta(1.25,1.25)*1.8+.10","r.beta(1.6,1.6)*1.5+.32").replace("o=P[jl,i]-P[jl-120,i]","o=P[jl,i]-P[jl-60,i]").replace("-.35+r.normal()*.5+(.9 if j>jl+10 else 0)","-.15+r.normal()*.4+(.5 if j>jl+10 else 0)").replace("sz=(.13+.22*r.random()**2)","sz=(.15+.30*r.random()**2)")
s=s.replace("(ridge*.16","(ridge*.16")
# king
s=s.replace("fy=-.30-.42*A; fc=np.array([-.24-.10*A,fy,2.10+.02*A])","fy=-.42-.35*A; fc=np.array([-.10-.14*A,fy,2.18+.02*A])").replace("fs=1.18","fs=1.42").replace("face(.0105,gp)","face(.0095,gp)")
s=s.replace("7,5,1,True)*.035","6,3,1,True)*.05").replace("14,4,2,True)*.016","13,3,2,True)*.018").replace("crease*9+.22,0,.8","crease*7+.05,0,.55")
s=s.replace("(.062,.04,.05)","(.075,.05,.055)").replace("for i in range(16):  # strands","for i in range(13):  # strands").replace("a=(i-7.5)/7.5","a=(i-6)/6").replace("L=.5+.5*r.random()+.3*(1-abs(a))","L=.25+.3*r.random()+.35*abs(a)")
s=s.replace("n0=fc+np.array([.06,.22,-.35])","n0=fc+np.array([.06,.24,-.42])").replace("B.k=.22","B.k=.22")
s=s.replace("z=1.40-i*.155; w=.50","z=1.38-i*.165; w=.60").replace("(0,-.36,1.0),(.34,.42,.44)","(0,-.36,1.0),(.42,.46,.50)")
s=s.replace(",4.2,5,3,True); v1",",3.6,2,3,True); v1").replace("setat(body.data,'foam',np.clip(rg*1.6,0,.6))","setat(body.data,'foam',np.clip(rg*1.2-.1,0,.4))")
s=s.replace("(((-.10,-.32,1.18),.17),((.16,-.26,.92),.14),((-.15,-.20,.78),.12),((.10,-.22,1.36),.11))","(((-.14,-.34,1.16),.20),((.20,-.28,.92),.17),((-.16,-.22,.72),.13),((.16,-.24,1.36),.12))")
# arms
s=s.replace("jit=(.38,4.5)","jit=(.34,3.2)").replace("f*1.8+.05,0,.65","f*1.3-.05,0,.45")
i=s.index("if A: L1="); j=s.index("arm(L1,")
s=s[:i]+'''if A: L1=[(-.85,.05,1.50),(-1.45,-.25,1.72),(-1.95,-.75,2.20),(-1.98,-1.05,2.72)]; R1=[(.8,.05,1.45),(1.40,-.35,1.50),(1.62,-1.0,1.62),(1.30,-1.45,1.85)]; h1=((.02,-.35,.95),(.3,-.95,-.25)); h2=((-.35,-.55,.75),(-.3,-.95,-.3))
else: L1=[(-.85,.05,1.46),(-1.45,-.20,1.36),(-1.95,-.65,1.42),(-2.02,-.95,1.82)]; R1=[(.8,.05,1.42),(1.35,-.30,1.36),(1.50,-.95,1.02),(1.12,-1.35,.92)]; h1=((.05,-.30,.95),(.35,-.95,-.2)); h2=((-.62,-.62,-.30),(-.1,.4,-1.))
'''+s[j:]
s=s.replace("*-1,.86,1,1)","*-1,1.08,1,1)").replace("np.array([0,-.2,1.]),.86,-1,2)","np.array([0,-.35,1.]),1.02,-1,2)").replace("[.27,.22,.17,.13]","[.28,.23,.18,.14]").replace("fringe(L1,13,.5,1); fringe(R1,13,.4,2)","fringe(L1,9,.42,1); fringe(R1,9,.32,2)")
# crown on the crest
s=s.replace("j=int((vl+.13)*(nv-1)); return P[j,i]","j=int((d[16]+.02)*(nv-1)); return P[j,i]").replace("cc=cr(pk)","cc=cr(pk)+np.array([.05,-.12,.0])").replace("c+[0,-.05,0],.062)","c+[0,-.05,0],.036)").replace("torus(.075,.02,24,8,0)","torus(.052,.018,24,8,0)").replace("LAN); v,f=torus","EMB); v,f=torus")
s=s.replace("torus(.33,.036","torus(.42,.042").replace("torus(.33,.014","torus(.42,.016").replace("wc+d*.2,wc+d*.33,wc+d*.47],[.02,.026,.018,.024]","wc+d*.26,wc+d*.42,wc+d*.60],[.026,.034,.024,.032]").replace("sp[3][1]+np.array([-.02,-.18,.12])","sp[3][1]+np.array([-.02,-.24,.06])")
s=s.replace("SOUL=emis('#5fe0b7',3.,'#d8fff0')","SOUL=emis('#5fe0b7',1.6,'#8ff0d0'); EMB=emis('#ff8a3a',2.2,'#ffc070')")
s=s.replace(",.55,.05)); return g.m",",.3,.03)); return g.m").replace("def water(name,deep='#010709',mid='#04161b'","def water(name,deep='#010507',mid='#03141a'")
s=s.replace("seed=i)\nfor i in range(26): k=","seed=i)\nfor i in range(12): k=")
open('tide.py','w').write(s)
