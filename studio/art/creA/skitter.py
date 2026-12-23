from parts import *
A=len(sys.argv)>1 and sys.argv[1]=='a'; FIN='final' in sys.argv; reset(); M=Mats(); rnd=random.Random(8)
bc=V(0,-.16,.36) if not A else V(0,-.1,.52); pt_=.0 if not A else -.55   # body centre, pitch (nose up in attack)
B=rotm((pt_,0,0)); bl=lambda x,y,z: bc+B@V(x,y,z)
F=SDF(); F.ell(bc,(.19,.21,.13),(pt_,0,0)); F.ell(bl(0,-.12,.03),(.14,.13,.1),(pt_,0,0),k=.05); F.ell(bl(0,.2,.06),(.17,.2,.15),(pt_,0,0),k=.06)
F.chain([bl(-.13,-.14,.08),bl(0,-.23,.1),bl(.13,-.14,.08)],[.03,.035,.03],.03)   # brow shelf
for a in (-1,1): F.chain([bl(a*.06,-.2,-.03),bl(a*.085,-.3,-.05),bl(a*.07,-.33,-.12)],[.05,.045,.03],.02)
legs=[]
AZ=[-50,-16,18,50]   # degrees from sideways, negative is forwards
for a in (-1,1):
    for i,z in enumerate(AZ):
        t=math.radians(z+rnd.uniform(-6,6)); d=V(a*math.cos(t),math.sin(t),0); root=bl(a*.13,-.13+i*.085,-.01); R=(.8,.86,.84,.74)[i]*(1+rnd.uniform(-.05,.05)); kn=(.62,.72,.74,.62)[i]+rnd.uniform(-.03,.05)
        if A and i<2:
            t=math.radians((-22,-8)[i]); d=V(a*math.cos(t),math.sin(t),0);             k1=root+d*(.28+.1*i)+V(a*.04,.0,.4-.08*i); k2=k1+d*(.13+.12*i)+V(a*.03,-.05,.32-.14*i); tip=k2+d*(.08+.1*i)+V(0,-.16,.12-.3*i)
        else:
            tip=V(root[0],root[1],0)*V(.4,.6,0)+d*R; k1=V(root[0],root[1],0)+d*R*.42+V(0,0,kn); k2=V(root[0],root[1],0)+d*R*.78+V(0,0,kn*.52)
        cx_=root+(k1-root)*.22+V(0,0,-.015); F.cap(root,cx_,.05,.044,.03); F.cap(cx_,k1,.034,.043,.015,fib=5,amp=.006); F.ell(k1,.05,k=.02); F.cap(k1,k2,.041,.026,.012,fib=5,amp=.006); F.ell(k2,.034,k=.012); F.chain([k2,k2+(tip-k2)*.5+d*.03,tip],[.027,.018,.006],.01,n=7); legs.append((root,cx_,k1,k2,tip,d))
def legring(v):   # chitin rings along every leg segment
    h=np.zeros(len(v))
    for r,c,k1,k2,t,d in legs:
        for p,q in ((c,k1),(k1,k2),(k2,t)): L=np.linalg.norm(q-p); a=nz(q-p); s=(v-p)@a; e=np.linalg.norm(v-p-s[:,None]*a,axis=1); m=(e<.07)&(s>.03)&(s<L-.02); h=np.where(m,-.006*ss(.6,1,np.abs(((s/.045)%1)-.5)*2),h)
    return h
body=F.mesh(.0085); disp(body,lambda v:(fbm(v,9,5,2)-.5)*.022+(fbm(v,26,3,3)-.5)*.014+legring(v))
def band(v,n,C):
    w=np.zeros(len(v))
    for r,c,k1,k2,t,d in legs:
        for p,s in ((k1,.075),(k2,.055),(c,.05)): w=np.maximum(w,ss(s,s*.55,np.linalg.norm(v-p,axis=1)))
        w=np.maximum(w,ss(.14,.05,np.linalg.norm(v-t,axis=1))*.9)
    return C*(1-w[:,None]*.85)+lin('#2c1c2e')*w[:,None]*.85
dress(body,'#d8694e','#6e2634',M.wet,c3='#c9a27c',scale=9,s=3,edge=.9,cav=.9,paint=band,spots=.35)
br=[]
for r,c,k1,k2,t,d in legs:
    for p,q,n in ((c,k1,4),(k1,k2,5),(k2,t,5)):
        ax=nz(q-p)
        for i in range(n): b=p+(q-p)*((i+.6)/n); o_=nz(np.cross(ax,V(rnd.uniform(-1,1),rnd.uniform(-1,1),rnd.uniform(-1,1)))+V(0,0,.5)); br.append(sweep([b,b+o_*.05+ax*.03,b+o_*.075+ax*.06],[.011,.006,.001],None,7,5))
br=joinall(br); dress(br,'#e9d6b0','#6a4a3a',M.bone,scale=9)
fg=[]
for a in (-1,1): q=bl(a*.07,-.33,-.11); o=.05 if A else 0; fg.append(sweep([q,q+B@V(a*(.05+o),-.05,-.08),q+B@V(a*(.01+o),-.04,-.2)],[.032,.022,.001],None,20,10))
fg=joinall(fg); dress(fg,'#40303a','#1c161e',M.bone,c3='#7a4038',scale=14,edge=1.4)
P=SDF()
for a,s in ((-1,1.25),(1,.85)):
    if A: el=bl(a*.3,-.28,.0); w=el+V(a*.06,-.17,.2)
    else: el=bl(a*.27,-.3,-.05); w=el+V(-a*.05,-.2,.04)
    P.cap(bl(a*.11,-.16,-.02),el,.034,.045,.02); d=nz(w-el); c=w+d*.06*s; P.cap(el,w,.036,.045,.015); P.ell(c,(.075*s,.085*s,.065*s),k=.03); x=nz(np.cross(d,V(0,0,1)))*a; P.chain([c+d*.05*s+x*.03*s,c+d*.15*s+x*.065*s,c+d*.24*s+x*.02*s],[.04*s,.03*s,.004],.02); P.chain([c+d*.04*s-x*.035*s,c+d*.13*s-x*(.09 if A else .06)*s,c+d*.2*s-x*(.05 if A else .015)*s],[.03*s,.022*s,.003],.02)
pn=P.mesh(.0085); disp(pn,lambda v:(fbm(v,12,5,4)-.5)*.02+(worley(v,22,3)[0]<.25)*.004); dress(pn,'#e0704f','#6e2634',M.wet,c3='#d9b080',scale=8,s=5,edge=1,cav=.9)
# the urn: mouth towards the face, foot up and back, one side smashed open
ut=-.95 if not A else -1.25; U=rotm((ut,.16,.12)); uo=bl(0,.13,.1); prof=np.array([(0,.2),(.03,.225),(.07,.2),(.14,.165),(.22,.2),(.32,.3),(.44,.355),(.56,.35),(.68,.28),(.8,.18),(.86,.135),(.88,.15),(.92,.155),(.93,.0)])
Cp=curve(np.c_[prof,np.zeros(len(prof))],400)
def ur(u,w): th=u*2*math.pi; q=Cp[min(399,int(w*399))]; r=q[1]; return uo+U@V(math.cos(th)*r,math.sin(th)*r,q[0]-.06)
u,uv=sheet(ur,220,150,True); th=uv[:,0]*2*math.pi; hz=Cp[np.minimum(399,(uv[:,1]*399).astype(int))][:,0]; q=np.stack([np.cos(th)*.33,np.sin(th)*.33,hz],1); W=lambda p: uo+U@(V(*p)-V(0,0,.06))
def _h(q): i=np.floor(q*9+.3*fbm(q,5,2,1)[:,None]).astype(np.int64); return (np.sin(i@np.array([12.9,78.2,37.7]))*43758.5)%1
def jag(c,r): return np.linalg.norm(q-V(*c),axis=1)+(fbm(q,9,3,2)-.5)*.12+(_h(q)-.5)*.16>r
hole=(.33*math.cos(-2.3),.33*math.sin(-2.3),.5); keep=jag(hole,.2)&jag((.33*math.cos(-.2),.33*math.sin(-.2),.74),.1)&(hz>.0+.05*(fbm(q,14,2,8)>.55)); crackd=np.subtract(*worley(q+(fbm(q,6,3,3)[:,None]-.5)*.12,4.2,6)[::-1])
v0=co(u); nn=nr(u); setco(u,v0+nn*(-.008*ss(.05,0,crackd)+.006*(np.abs(hz-.3)<.012)+.006*(np.abs(hz-.6)<.012)-.006*(np.abs(hz-.45-.045*np.sign(np.sin(th*9))*np.abs(np.sin(th*9))**.4)<.013)*(np.abs(hz-.45)<.1)+(fbm(q,7,4,2)-.5)*.012)[:,None]); cut(u,keep); thicken(u,.026)
iU=lambda v:(v-uo)@U+V(0,0,.06)
def up(v,n,C):
    l=iU(v); z=l[:,2]; r=np.hypot(l[:,0],l[:,1]); t=np.arctan2(l[:,1],l[:,0]); inside=(((l[:,:2]/np.maximum(r,1e-5)[:,None])*(n@U)[:,:2]).sum(1)<-.2); q=np.stack([np.cos(t)*.33,np.sin(t)*.33,z],1); g=np.abs(z-.45)<.115; wv=np.abs(z-.45-.045*np.sign(np.sin(t*9))*np.abs(np.sin(t*9))**.4)<.016
    gz=ss(.3,.62,z+.3*(fbm(v,5,4,4)-.5))[:,None]*.6; C=C*(1-gz)+(lin('#5fb8a0')*(.55+.75*fbm(v,10,4,6))[:,None])*gz    # verdigris glaze runs from the foot
    C=np.where((g&~wv)[:,None],C*.0+lin('#23566a')*(.6+.8*fbm(v,9,3,2))[:,None],C); C=np.where((g&wv)[:,None],lin('#f0c25e')*(.6+.7*fbm(v,18,3,2))[:,None],C); c=np.subtract(*worley(q+(fbm(q,6,3,3)[:,None]-.5)*.12,4.2,6)[::-1]); C=C*(1-.85*ss(.04,.0,c))[:,None]; return np.where(inside[:,None],C*.35,C)
dress(u,'#e6dabd','#a8916a',M.wet,c3='#c48a5c',scale=6,s=4,edge=.8,cav=.8,paint=up,it=3)
hd=[]
for t in (.35,math.pi+.35): e=V(math.cos(t),math.sin(t),0); hd.append(sweep([W(e*.19+V(0,0,.13)),W(e*.36+V(0,0,.06)),W(e*.5+V(0,0,.2)),W(e*.45+V(0,0,.36)),W(e*.33+V(0,0,.42))],[.038,.03,.03,.032,.045],None,40,12,flat=1.3))
h2=joinall(hd); disp(h2,lambda v:(fbm(v,14,4,4)-.5)*.02); dress(h2,'#e0d2b0','#8f7a55',M.wet,c3='#49a294',scale=6,s=4,edge=.8)
gl=ball((0,0,0),.17,glow('#ff4a28',1.3),seg=24); setco(gl,co(gl)+W((0,0,.42))); disp(gl,lambda v:(fbm(v,9,3,3)-.5)*.12); pt(tuple(W((.2*math.cos(-2.3),.2*math.sin(-2.3),.5))),2.2,'#ff6b45',.03)
bn=barnacles(u,[(W((.1,-.33,.68)),.17),(W((-.2,.2,.72)),.2),(W((.33,-.1,.4)),.12)],22,(.02,.05),3); paint_barn(bn,M)
k=[kelp(W((.2,-.2,.7)),.35,.03,3),kelp(W((-.3,.1,.55)),.4,.03,4),kelp(W((.3,.1,.5)),.34,.026,8)]; dress(joinall(k),'#7d9a45','#1f3a2c',M.kelp,scale=8,s=1,edge=.6)
E=[]
for x,y,z,r in ((-.055,-.265,.06,.028),(.055,-.265,.06,.028),(-.115,-.225,.055,.017),(.115,-.225,.055,.017),(-.035,-.262,.115,.013),(.035,-.262,.115,.013)):
    q=bl(x,y,z); eyeball(M,q,r,'#ffd36a',1.5 if r>.02 else 1.2); E.append((bl(x,y-.03,z),'#ffb04a',r*95))
E.append((W((.36*math.cos(-2.3),.36*math.sin(-2.3),.5)),'#ff5a35',11))
n='skitter'+('_a' if A else ''); shot(n,E,2.0,samples=14 if FIN else 12,ss_=2 if FIN else 1,deg=-24,dest=n if FIN else None,cx=0 if not A else -.09,foot=.33 if not A else .125)
