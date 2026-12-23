from parts import *
A=len(sys.argv)>1 and sys.argv[1]=='a'; FIN='final' in sys.argv; reset(); M=Mats(); rnd=random.Random(8)
if not A: be=V(0,-.14,.96); br=V(.6,.54,.56); ch=V(0,.08,1.42); hd=V(.0,-.27,1.69); hr=(.08,-.12,-.05); jaw=1.6; aL=(V(-.44,.05,1.5),V(-.86,.02,1.16),V(-.92,-.24,.82)); aR=(V(.44,.05,1.5),V(.88,.05,1.18),V(.9,-.24,.78)); fL=V(-.31,-.18,0); fR=V(.33,-.02,0)
else: be=V(0,-.24,1.02); br=V(.66,.62,.62); ch=V(0,.12,1.44); hd=V(.0,-.05,1.78); hr=(-.55,.1,.05); jaw=1.8; aL=(V(-.44,.1,1.52),V(-.82,.12,1.4),V(-.93,-.12,1.7)); aR=(V(.44,.1,1.52),V(.84,.12,1.32),V(.93,-.12,1.6)); fL=V(-.38,-.2,0); fR=V(.4,.04,0)
F=SDF(); F.ell(be,br); F.ell(be+V(0,-.04,-.26),(.5,.46,.36),k=.12); F.ell(ch,(.42,.33,.3),k=.12)
for a in (-1,1): F.ell(be+V(a*.25,-.28,.24),(.24,.2,.2),k=.08); F.ell(be+V(a*.42,.05,-.1),(.24,.3,.26),k=.08)
for (s,e,w),a in ((aL,-1),(aR,1)):
    F.ell(s,.17,k=.1); F.cap(s,e,.15,.125,.06); F.ell(s+(e-s)*.55+V(0,-.01,-.03),.15,k=.05); F.ell(e,.12,k=.03); F.ell(e+(w-e)*.5,(.13,.15,.14),k=.05); F.cap(e,w,.11,.065,.04)
for f,a in ((fL,-1),(fR,1)): F.cap(be+V(a*.24,.12,-.3),f+V(0,.05,.24),.22,.14,.08); F.ell(f+V(0,.03,.2),(.155,.16,.14),k=.04); F.cap(f+V(0,.05,.14),f+V(a*.02,-.1,.07),.1,.085,.04); [F.ell(f+V(a*.02+(i-1.5)*.05,-.2+.012*abs(i-1.5),.04),(.032,.05,.036),k=.02) for i in range(4)]
cl=[]
cl+=hand(F,aL[2],nz(aL[2]-aL[1])*.7+(V(0,-.2,-.5) if not A else V(-.1,-.2,.6)),(.7,-.3,.2) if not A else (0,-1,.2),1.35,.5 if not A else .22,.55 if A else .4,-1,seed=2); cl+=hand(F,aR[2],nz(aR[2]-aR[1])*.7+(V(0,-.2,-.5) if not A else V(.1,-.2,.6)),(-.7,-.3,.2) if not A else (0,-1,.2),1.35,.5 if not A else .22,.55 if A else .4,1,seed=5)
# bloated head: jowls, slack maw, sunk eyes
Hm=rotm(hr); h=lambda x,y,z: hd+Hm@V(x,y,z)*1.12
F.cap(ch+V(0,-.05,.14),h(0,.05,-.05),.24,.17,.08); F.ell(h(0,.02,.06),(.165,.185,.17),hr,k=.05); F.ell(h(0,-.06,-.07),(.18,.15,.11),hr,k=.05)
for a in (-1,1): F.ell(h(a*.12,-.08,-.09),(.09,.1,.11),k=.05); F.chain([h(a*.14,-.12,.1),h(a*.07,-.175,.095),h(a*.0,-.185,.075)],[.02,.026,.02],.03); F.ell(h(a*.07,-.2,.045),(.052,.07,.042),k=.025,op='s'); F.ell(h(a*.16,.02,.02),(.03,.045,.06),k=.02)
F.cap(h(-.015,-.215,.0),h(-.025,-.21,-.03),.012,.018,k=.02,op='s'); F.cap(h(.015,-.215,.0),h(.025,-.21,-.03),.012,.018,k=.02,op='s'); F.ell(h(0,-.21,-.095*(1+.18*(jaw-1))),(.095,.14,.05*jaw),hr,k=.025,op='s')
# net rope bites into the belly
def onb(u,v,lift=0): d=V(math.sin(u)*math.cos(v),-math.cos(u)*math.cos(v),math.sin(v)); return be+d*br*(1+lift)
rp=[]
for v0,v1,ph in ((.62,.2,0),(-.05,-.5,.6),(.3,-.55,2.2),(-.45,.45,.4)): rp.append([onb(u,(v0+v1)/2+(v0-v1)/2*math.sin(u+ph),-.03) for u in np.linspace(0,2*math.pi,26)])
for P in rp: F.chain(P,.045,.07,'s',n=60)
SL=[[onb(-.42,.42),onb(-.3,.12),onb(-.38,-.12),onb(-.22,-.4)],[onb(.62,.12),onb(.55,-.12),onb(.66,-.3)]]   # split seams where the glow leaks
for S_ in SL: F.chain([p+V(.02*math.sin(i*2.6),0,.02*math.cos(i*3.1)) for i,p in enumerate(curve(np.vstack(S_),9))],[.004,.022,.05*(1.4 if A else 1),.03,.05*(1.4 if A else 1),.02,.003],.03,'s',n=24)
sc_=[(onb(.42,.55),.115),(onb(.72,.42),.08),(onb(.3,.78),.07),(onb(-.75,-.12),.1),(onb(-.98,.08),.07),(onb(.12,-.3),.075),(onb(.95,-.32),.095),(aR[0]+V(.02,-.05,.15),.17),(aR[0]+V(.17,-.05,.07),.11),(aR[0]+V(-.13,-.08,.15),.09),(aR[0]+V(.06,.1,.24),.1),(aL[1]+V(-.05,-.08,.06),.085),(aL[0]+V(-.06,-.08,.13),.08),(ch+V(-.18,.2,.25),.13)]
if A: sc_=[(p,r*1.28) for p,r in sc_]
for p,r in sc_: q=nz(p-(ch*.5+be*.5)); F.ell(p-q*r*.42,r*1.13,k=.07)   # swollen skin lips around each sac
body=F.mesh(.0135)
def veins(v): q=v+(fbm(v,3,3,5)[:,None]-.5)*.35; a,b=worley(q,4.2,7); return ss(.09,.01,b-a)
disp(body,lambda v:(fbm(v,4,4,2)-.5)*.05+(fbm(v,15,3,3)-.5)*.016+.009*veins(v)-.012*ss(.22,.08,worley(v,13,3)[0])*ss(.5,.62,fbm(v,2.5,3,8)))
seam=np.vstack([curve(np.vstack(SL[0]),24),curve(np.vstack(SL[1]),16)])
def pb(v,n,C):
    b=ss(1.35,.95,np.linalg.norm((v-be)/br,axis=1))*ss(.2,-.6,n[:,1]); C=C*(1-.4*b)[:,None]+lin('#b9c48a')*(.4*b)[:,None]
    ve=veins(v)*.75; C=C*(1-ve)[:,None]+lin('#3c3a66')*ve[:,None]
    d=np.full(len(v),9.)
    for q in seam: d=np.minimum(d,np.linalg.norm(v-q,axis=1))
    t=ss(.13,.03,d)[:,None]*.75; C=C*(1-t)+lin('#7a2f4a')*t
    ex=ss(.6,.95,np.abs(v[:,0]))*.45; C=C*(1-ex)[:,None]+lin('#5d5a78')*ex[:,None]; q=(v-hd)@Hm/1.12; e=np.linalg.norm(np.stack([np.abs(q[:,0]),q[:,1],q[:,2]],1)-[.07,-.18,.045],axis=1); return C*(1-.8*ss(.055,.02,e))[:,None]
dress(body,'#a3c4a6','#5a8480',M.skin,c3='#6a5a86',scale=3.2,s=3,edge=.45,cav=.85,paint=pb,spots=.3,grime=.8,grz=.55); cl=joinall(cl); dress(cl,'#d6c79c','#4b3b28',M.bone,scale=9)
GL=pm('sac',.2,coat=.6,sss=.3,bump=.3,ao=.02,emit=.55 if not A else .95); GL2=glow('#d4c81e',1.0 if not A else 1.8)
for S_ in SL: q=curve(np.vstack(S_),20); q=be+(q-be)*.9; s=sweep(q,[.01,.04*(1.4 if A else 1),.04*(1.4 if A else 1),.008],GL2,30,10)
# sacs: clusters breaking through the skin
sa=[];E=[]; ctr=ch*.5+be*.5
for i,(p,r) in enumerate(sc_): o=ball((0,0,0),r,seg=36); v=co(o); v=v*(1+.12*(fbm(v/r,1.5,3,i)-.5)[:,None]); setco(o,v+p+nz(p-ctr)*r*.12); sa.append(o)
sa=joinall(sa); cen=np.array([p for p,r in sc_]); rad=np.array([r for p,r in sc_])
v=co(sa); i=(np.linalg.norm(v[:,None]-cen[None],axis=2)/rad).argmin(1); a,b=worley(v+(fbm(v,8,2,3)[:,None]-.5)*.08,11,3); ve=ss(.12,.02,b-a)[:,None]; od=(v-cen[i])/rad[i][:,None]; out=cen[i]-ctr; out/=np.linalg.norm(out,axis=1)[:,None]; t=ss(-.15,.85,(od*out).sum(1))[:,None]; C=lin('#6b4a1c')*(1-t)+lin('#c8ee48')*t; C=C*(1-ve*.8)+lin('#5a3a18')*ve*.4; setcol(sa,C,GL)
for (p,r) in sc_[:1]+sc_[3:4]+sc_[6:8]: E.append((p,'#c8f562',r*70))
for p,r in (sc_[0],sc_[7],sc_[3]): q=p+nz(p-ctr)*(r+.1); pt(tuple(q),.7 if not A else 1.5,'#c8f562',.05)
for a in (-1,1): q=h(a*.07,-.165,.042); eyeball(M,q,.017,'#efff9a',5); E.append((h(a*.07,-.2,.042),'#dcff80',3.6))
mg=ball((0,0,0),.05,GL2,seg=12); setco(mg,co(mg)*[1.4,1,.6]+h(0,-.09,-.1)); pt(tuple(h(0,-.2,-.1)),.05,'#d8ff70',.02)
te=[]
for i in (0,1,3,4,6): x=(i-3)*.024; te.append(sweep([h(x,-.2+abs(x)*.5,-.05),h(x,-.215+abs(x)*.5,-.095)],[.012,.007],None,5,7))
dress(joinall(te),'#d9c48c','#7a6236',M.bone,scale=20)
ro=[rope([be+(p-be)*1.03 for p in P],.026) for P in rp]; k0=onb(-.05,.18,.02); ro.append(rope([k0,k0+V(.02,-.05,-.2),k0+V(-.03,-.03,-.5)],.02)); ro=joinall(ro); dress(ro,'#c2a570','#5a4528',M.rope,c3='#4a6a50',scale=9,s=4,edge=.4)
fl=ball((0,0,0),.06,s=(1,1,1.25),seg=20); setco(fl,co(fl)+k0+V(.01,-.06,-.22)); disp(fl,lambda v:(fbm(v,14,4,3)-.5)*.02); dress(fl,'#c4694a','#7a3a2c',M.wood,c3='#d8c9a0',scale=9,edge=.8)
# brass diving collar, broken open at one side
cc=(ch+V(0,-.05,.16)+h(0,.05,-.05))/2+V(0,-.05,-.05); nx=nz(h(0,.05,-.05)-ch-V(0,-.05,.1)); u=nz(np.cross(nx,(1,0,0))); w=np.cross(nx,u); rr=.33; AN=np.linspace(-math.pi,.62*math.pi,30); ring=[cc+rr*(math.cos(t+2.4)*u*.98+math.sin(t+2.4)*w)+nx*.02*math.sin(t*3) for t in AN]; co_=[sweep(ring,.04,None,80,10,flat=1.1),sweep([q-nx*.055 for q in ring],.03,None,80,10)]
for q in ring[1::3]: b=ball((0,0,0),.02,seg=10); setco(b,co(b)+q+nz(q-cc)*.04); co_.append(b)
co_=joinall(co_); disp(co_,lambda v:(fbm(v,12,4,3)-.5)*.022); dress(co_,'#d6a552','#7a5526',M.iron,c3='#3f8f80',scale=8,s=6,edge=1,cav=.7)
bn=barnacles(body,[(aL[0]+V(-.05,-.05,.12),.2),(onb(-1.2,.45),.2),(fL+V(-.05,-.1,.3),.13),(aR[1]+V(.05,0,0),.13)],16,(.02,.042),3); paint_barn(bn,M)
k=[kelp(h(math.sin(t_)*.15,.02-math.cos(t_)*.1,.18),.3+.1*math.sin(t_*9),.022,20+i_,(.25*math.sin(t_),-.1,-1),.08) for i_,t_ in enumerate(np.linspace(-2.2,2.2,8)) if abs(t_)>.5]+[kelp(aL[0]+V(-.02,-.14,.08),.55,.045,3),kelp(aL[1]+V(-.04,-.02,-.06),.4,.035,5),kelp(aR[1]+V(.05,-.02,-.08),.42,.035,8),kelp(onb(1.1,.3),.5,.04,11),kelp(cc+w*-.28,.5,.035,14)]; dress(joinall(k),'#7d9a45','#1f3a2c',M.kelp,scale=8,s=1,edge=.6)
def sk(u,w): th=u*2*math.pi; r=1+w*.12; q=onb(th,-.58,.03); return (q[0]*r,(q[1]-be[1])*r+be[1],q[2]+.03-w*.42)
s,uv=sheet(sk,140,34,True); pin=np.where(uv[:,1]<.04,1,0); th=uv[:,0]*2*math.pi; ed=.42+.7*fbm(np.stack([np.cos(th)*7,np.sin(th)*7,th*0],1),1,3,3); p2=np.stack([np.cos(th)*3,np.sin(th)*3,uv[:,1]*2],1); drape(s,uv,140,34,True,[F],(uv[:,1]<ed*.8)&(np.abs(((th*1.1+.2*np.sin(uv[:,1]*6+th*2))%1)-.5)>.12+.25*uv[:,1])&(fbm(p2,2,4,5)<.66),pin,steps=45); thicken(s,.014,1); disp(s,lambda v:(fbm(v,18,3,3)-.5)*.018); dress(s,'#a89a7c','#5f5c4a',M.cloth,c3='#33544c',scale=4,s=8,edge=.35,cav=.75,grime=.7,grz=.4)
n='bloater'+('_a' if A else ''); shot(n,E,2.5,samples=14 if FIN else 12,ss_=2 if FIN else 1,deg=-20,dest=n if FIN else None,cx=-.03,foot=.125)
