"""the husk raised on your side: turned to walk up the board, back torn open over a cold mint light. Built from creA/husk.py"""
import sys; sys.path[:0]=['/home/claude/studio','/home/claude/studio/art/creA']
import kit, os; os.makedirs('/tmp/p2out/creA',exist_ok=True); kit.OUT='/tmp/p2out'
from parts import *
MI='#78cfc4'
A=len(sys.argv)>1 and sys.argv[1]=='a'; FIN='final' in sys.argv; reset(); M=Mats(); rnd=random.Random(5)
SK=('#7fa79f','#3f6464','')
if not A: pel=V(.02,.1,.93); ch=V(.0,.02,1.36); nk=V(.02,-.17,1.6); hd=V(.03,-.36,1.68); hr=(.12,-.14,-.1); jaw=.42; shL=V(-.36,.0,1.5); shR=V(.37,.0,1.53); wL=V(-.66,-.3,.98); eL=(-1,.6,.2); wR=V(.56,-.42,.86); eR=(1,.7,0); fL=V(-.24,-.2,0); fR=V(.27,.12,0); hookd=(-.25,-.25,-1); hooko=(1,-.6,0); hdir=(.1,-.35,-1); hpalm=(-.5,-.6,.3); curl=.45
else: pel=V(.04,.12,.9); ch=V(-.04,-.08,1.3); nk=V(-.05,-.3,1.5); hd=V(-.06,-.5,1.53); hr=(-.12,.12,-.05); jaw=.95; shL=V(-.38,-.02,1.52); shR=V(.35,-.1,1.42); wL=V(-.72,-.3,1.26); eL=(-.6,.4,-1); wR=V(.6,-.62,1.08); eR=(1,.5,-.3); fL=V(-.3,-.42,0); fR=V(.3,.28,0); hookd=(.3,-.05,1); hooko=(-1,-.35,0); hdir=(.35,-1,.25); hpalm=(0,-.2,-1); curl=.5
F=SDF(); F.ell(ch,(.27,.2,.27)); F.ell(pel,(.19,.14,.13),k=.1); mid=(pel+ch)/2+V(0,.07,0); F.chain([pel,mid,ch],[.12,.095,.15],.08)
F.chain([shL,ch+V(-.15,.05,.17),ch+V(.15,.05,.18),shR],[.09,.12,.12,.09],.08); F.chain([ch+V(0,.02,.15),nk,hd+V(0,.1,-.05)],[.12,.085,.07],.07)
for a in (-1,1):
    F.chain([nk+V(a*.03,.0,.05),ch+V(a*.1,-.17,.19)],[.03,.02],.03); F.chain([ch+V(a*.03,-.2,.18),ch+V(a*.2,-.15,.2),(shL if a<0 else shR)+V(0,-.05,.05)],[.025,.022,.03],.02)
    for i in range(6):
        z=.12-i*.078; w=.235+.03*math.sin(i*.9)-.012*i; F.chain([ch+V(a*.02,-.205+.008*i,z-.02),ch+V(a*w*.7,-.19+.006*i,z-.06),ch+V(a*w*1.1,-.03,z+.0),ch+V(a*w*.9,.12,z+.05)],[.017,.022,.02,.02],.014)
        F.chain([ch+V(a*.05,-.2+.008*i,z-.058),ch+V(a*w*.75,-.2,z-.098),ch+V(a*w*1.1,-.03,z-.038)],[.019,.028,.024],.02,op='s')
F.ell(ch+V(0,-.16,-.36),(.13,.1,.12),k=.08,op='s')
claw=[]
for side,sh,w,b in ((-1,shL,wL,eL),(1,shR,wR,eR)):
    e=ik(sh,w,.4,.4,b); F.ell(sh,.1,k=.06); F.cap(sh,e,.075,.045,.05,fib=6,amp=.012); F.ell(e,.052,k=.03); m=e+(w-e)*.35; F.chain([e,m,w],[.045,.056,.034],.03); F.cap(e,w,.03,.022,.02)
    if side>0: claw+=hand(F,w,hdir,hpalm,1.35,curl,.5,side,seed=4)
for side,f in ((-1,fL),(1,fR)):
    hip=pel+V(side*.13,0,-.05); an=f+V(0,.05,.09); k=ik(hip,an,.44,.42,(side*.25,-1,0)); F.cap(hip,k,.105,.06,.06,fib=5,amp=.014); F.ell(k+V(0,-.02,0),(.062,.065,.07),k=.03); F.chain([k,k+(an-k)*.35+V(0,.03,0),an],[.05,.06,.034],.04); F.cap(k,an,.03,.026,.02); F.cap(an,f+V(0,.1,.045),.04,.045,.03)
    for i in range(4): t=(i-1.5)*.04; F.chain([an+V(t*.4,-.02,-.02),f+V(t*1.1,-.12,.045),f+V(t*1.6+side*.02,-.2,.022)],[.032,.026,.02],.02)
F.ell(ch+V(0,.21,-.04),(.185,.17,.23),k=.03,op='s'); F.chain([ch+V(0,.13,.24),ch+V(0,.235,.05),ch+V(0,.225,-.15),pel+V(0,.14,.1)],[.034,.036,.034,.036],.015)
for i in range(9): z=.2-i*.055; F.ell(ch+V(0,.245-.004*abs(i-3),z),(.036,.035,.018),k=.012)
for a in (-1,1):
    for i in range(5): z=.15-i*.082; F.chain([ch+V(a*.01,.225,z+.02),ch+V(a*.12,.215-.004*i,z+.005),ch+V(a*.225,.1,z-.05)],[.02,.021,.02],.014)
body=F.mesh(.0105); disp(body,lambda v:(fbm(v,5,5,2)-.5)*.045+(fbm(v,16,4,3)-.5)*.02-.012*ss(.25,.1,worley(v,16,3)[0])*ss(.5,.6,fbm(v,3,3,8)))
def pskin(v,n,C):
    q=np.abs(v[:,0]-ch[0]); rz=(ch[2]+.12-.25*q-v[:,2])/.078; g=ss(.3,.62,np.abs((rz%1)-.5)*2)*ss(.32,.2,q)*ss(ch[1]+.02,ch[1]-.08,v[:,1])*ss(-.4,-.3,v[:,2]-ch[2])*ss(.2,.1,v[:,2]-ch[2]); C=C*(1-.0*g)[:,None]; bn=(1-g)*ss(.32,.2,q)*ss(ch[1]+.02,ch[1]-.08,v[:,1])*ss(-.38,-.28,v[:,2]-ch[2])*ss(.2,.1,v[:,2]-ch[2])*.6; C=C*(1-bn)[:,None]+lin('#c9b98f')*bn[:,None]
    t=ss(.35,.0,np.abs(np.linalg.norm(v-ch,axis=1)-.0)-.28)*ss(.45,.62,fbm(v,12,3,5)); C=C*(1-.3*t[:,None]); h=ss(1.0,.2,v[:,2])[:,None]; return C*(1-.25*h)
dress(body,SK[0],SK[1],M.skin,c3='#3d5a62',scale=5,s=3,edge=.7,cav=.9,grime=.75,spots=.35,paint=pskin); col=body
cl=joinall(claw); dress(cl,'#c9bb94','#4b3b28',M.bone,scale=9,s=1)
L,W=skull(M,hd,hr,.46,jaw)
E=[]
for a in (-1,1): q=W((a*.16,-.27,0)); eyeball(M,q,.014,MI,3)
# lank kelp hair
hair=[]
soul=ball(tuple(ch+V(0,.07,-.04)),1,glow('#2fc8b4',2.6 if A else 1.7),(.14,.075,.19)); v_=co(soul)+np.array(soul.location); soul.location=(0,0,0); setco(soul,v_); pt(tuple(ch+V(0,.42,-.03)),1.5 if A else .9,MI,.08); E.append((ch+V(0,.2,-.04),MI,12 if A else 9)); pt(tuple(W((0,-.55,0))),.5,MI,.05)
for i in range(11):
    a=rnd.uniform(-1.9,1.9); r=V(math.sin(a)*.36,.16+.3*abs(math.cos(a)) if abs(a)<.8 else .1-math.cos(a)*.35,.33); q=W(r); hair.append(kelp(q,rnd.uniform(.25,.5),rnd.uniform(.016,.03),i,(rnd.uniform(-.1,.1)+.25*math.sin(a),.05,-1),.08))
hair=joinall(hair); dress(hair,'#5f7a45','#22392c',M.kelp,scale=9,s=2,edge=.5)
# sailcloth: torn mantle and skirt, both simulated on the body
def mant(u,w): th=u*2*math.pi; r=.13+w*(.6+.14*math.sin(th*2+1)); return (nk[0]*.6+math.cos(th)*r*1.05,ch[1]+.03+math.sin(th)*r,nk[2]+.16-r*.1)
m,uv=sheet(mant,150,56,True); pin=np.where(uv[:,1]<.02,1,0)
th=uv[:,0]*2*math.pi; p2=np.stack([np.cos(th)*3,np.sin(th)*3,uv[:,1]*2.4],1); fr=(np.sin(th)>.25)&(np.abs(np.cos(th)+.05)<.62); edge=.66+.42*fbm(np.stack([np.cos(th)*7,np.sin(th)*7,th*0],1),1.2,3,4)+.1*np.sin(th*17); keep=(uv[:,1]<edge)&(fbm(p2,1.6,4,9)<.66)&~(fr&(uv[:,1]>.12+.12*fbm(p2,4,2,2)))
drape(m,uv,150,56,True,[F],keep,pin); thicken(m,.012,1); disp(m,lambda v:(fbm(v,20,3,3)-.5)*.014)
def pcl(v,n,C):
    s=ss(.0,.25,np.abs(((v[:,0]*.7+v[:,2])*5)%1-.5)-.3); C=C*(1-.35*s[:,None]); return C
dress(m,'#b9c4b4','#5f7672',M.cloth,c3='#3f6a68',scale=4,s=6,edge=.35,cav=.75,paint=pcl,contrast=.2)
def sk(u,w): th=u*2*math.pi; r=1+w*.75; return (pel[0]+math.cos(th)*.215*r,pel[1]+math.sin(th)*.17*r,pel[2]+.1-w*(.6+.1*math.sin(th+.5)))
s,uv=sheet(sk,150,46,True); pin=np.where(uv[:,1]<.03,1,0); th=uv[:,0]*2*math.pi; edge=.45+.6*fbm(np.stack([np.cos(th)*8,np.sin(th)*8,th*0],1),1,3,3); slit=np.abs(((th*1.75+.25*np.sin(uv[:,1]*7+th*3))%1)-.5)<.09*uv[:,1]; p2=np.stack([np.cos(th)*3,np.sin(th)*3,uv[:,1]*2],1); drape(s,uv,150,46,True,[F],(uv[:,1]<edge)&~(slit&(uv[:,1]>.25))&(fbm(p2,2,4,5)<.68),pin,wind=(.0005,.001,0) if not A else (0,.006,0)); thicken(s,.012,1); disp(s,lambda v:(fbm(v,20,3,3)-.5)*.014)
dress(s,'#aeab92','#5c6458',M.cloth,c3='#2f5a58',scale=4,s=8,edge=.35,cav=.75,grime=.7,grz=.75,paint=pcl,contrast=.2)
# rope belt and hanging block
B=[pel+V(math.cos(t)*.235,math.sin(t)*.185,.085+.02*math.sin(t*2)-.03*math.cos(t)) for t in np.linspace(0,2*math.pi,14)]; ro=[rope(B,.024),rope([b+V(0,0,-.05) for b in B],.022),rope([pel+V(.08,-.2,.06),pel+V(.1,-.24,-.12),pel+V(.12,-.25,-.36)],.018)]
# pauldron: hull iron with cleats, crusted
n0=shR+V(.03,.0,.06); G=SDF(); G.ell(n0,(.25,.25,.18),(0,.35,0)); G.ell(n0+V(-.03,0,-.07),(.21,.21,.15),(0,.35,0),k=.02,op='s'); G.box(n0+V(-.05,0,-.23),(.4,.4,.12),(0,.35,0),op='s'); 
for i in range(3): a=-.9+i*.75; G.chain([n0+V(.23*math.cos(t)*1.02-.0,.235*math.sin(t),.0)+V(0,0,.02*i) for t in np.linspace(-2.2,1.2,8)],[.018]*3,.01) if i==0 else None
pa=G.mesh(.0125); disp(pa,lambda v:(fbm(v,6,5,7)-.5)*.05-.02*ss(.4,.5,fbm(v,10,3,2))); dress(pa,'#7d8584','#3f4a4a',M.iron,c3='#9c4c26',scale=7,s=4,edge=1,cav=.7,salt=.5)
sp=[]
for i,(a,b_,l) in enumerate(((.1,-.5,.26),(.55,.0,.32),(1.0,-.2,.2))): d=nz((math.sin(a),b_*.6,math.cos(a))); q=n0+V(*(d*V(.2,.2,.14))); sp.append(sweep([q,q+d*l*.6,q+d*l+V(.05,0,.03)],[.045,.03,.003],None,22,10,ridg=.05,rn=6))
sp=joinall(sp); dress(sp,'#cdbf9b','#54452f',M.bone,c3='#4b6e62',scale=8,s=9); bn=barnacles(pa,[(n0+V(.1,-.17,.05),.17),(n0+V(-.08,-.1,.14),.12)],34,(.026,.062),3); b2=barnacles(body,[(ch+V(-.2,-.1,-.05),.1),(ik(shR,wR,.4,.4,eR),.13),(fL+V(0,0,.3),.12)],9,(.012,.026),8); paint_barn(joinall([x for x in (bn,b2) if x]),M)
# hook arm
el=ik(shL,wL,.4,.4,eL); d=nz(wL-el); hk=ironhook(M,wL+d*.03,nz(V(*hookd)*.5+d) if not A else hookd,hooko,1.35,3); G=SDF(); G.cap(wL-d*.13,wL+d*.05,.062,.075,.02); G.cap(wL+d*.03,wL+d*.07,.085,.085,.01); cu=G.mesh(.01); disp(cu,lambda v:(fbm(v,12,4,7)-.5)*.02); dress(cu,'#777d7b','#3a4242',M.iron,c3='#9c4c26',scale=9,s=5,edge=1); 
u=nz(np.cross(d,(0,1,.2)));w_=np.cross(d,u); ro.append(rope([wL-d*(.13+.02*t)+.066*(u*math.cos(t*2*math.pi)+w_*math.sin(t*2*math.pi)) for t in np.linspace(0,4,34)],.015)); dress(joinall(ro),'#a58a5c','#4a3b26',M.rope,c3='#3d5a48',scale=9,s=4,edge=.4)
ke=[kelp(n0+V(.12,-.16,-.02),.55,.035,3,(.05,-.1,-1)),kelp(pel+V(-.12,-.18,.08),.5,.03,5),kelp(el+V(0,0,-.02),.35,.028,9),kelp(n0+V(.2,.02,-.02),.4,.03,12,(.15,0,-1))]; dress(joinall(ke),'#6d8a3f','#1f3a2c',M.kelp,scale=8,s=1,edge=.6)
n='m_husk'+('_a' if A else ''); shot(n,E,2.45,foot=.107 if not A else .152,samples=14 if FIN else 12,ss_=2 if FIN else 1,deg=157,dest=n if FIN else None,cx=.06 if not A else .1)
