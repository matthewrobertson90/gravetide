from sculpt import *
def xf(o,p,rot,s): v=co(o); setco(o,v*s@rotm(rot).T+V(*p)); return o
def skull(M,p,rot,s,jaw=.35,twist=.06,c1='#e6d9b6',c2='#a8966c',c3='#6d7a5c',vox=.0125,seed=2,hole=True,lower=True,kfrag=None):
    """human skull, local height about 1, face to -Y. returns objects and a local->world function"""
    F=SDF(); F.ell((0,.12,.27),(.35,.45,.34)); F.ell((0,-.14,.24),(.285,.25,.25),k=.12)
    for a in (-1,1):
        F.ell((a*.43,-.08,.1),(.12,.22,.2),k=.1,op='s'); F.chain([(a*.33,-.2,.14),(a*.2,-.36,.13),(a*.05,-.385,.06)],[.05,.07,.055],.05)
    F.ell((0,-.26,-.1),(.19,.16,.22),k=.08); F.ell((0,-.32,-.25),(.165,.13,.1),k=.06)
    for a in (-1,1):
        F.chain([(a*.13,-.38,-.13),(a*.27,-.33,-.12),(a*.35,-.14,-.07),(a*.355,.08,-.04)],[.05,.065,.045,.035],.05); F.chain([(a*.27,-.33,-.12),(a*.31,-.27,.03),(a*.31,-.24,.14)],[.045,.035,.04],.04); F.ell((a*.29,-.33,-.27),(.1,.17,.095),k=.06,op='s')
        F.ell((a*.165,-.42,-.0),(.118,.2,.1),(0,a*.28,0),k=.035,op='s'); F.cap((a*.018,-.47,-.03),(a*.04,-.47,-.16),.02,.036,k=.02,op='s')
    F.ell((0,.12,.25),(.28,.38,.27),k=.02,op='s')
    if hole: F.ell((.2,-.2,.5),(.13,.12,.14),k=.015,op='s'); F.cap((.2,-.2,.5),(.02,-.36,.3),.03,.006,k=.01,op='s')
    rnd=random.Random(seed); miss={2,9} 
    for i in range(12):
        t=(i-5.5)/5.5; a=t*1.25; q=V(math.sin(a)*.155,-.27-math.cos(a)*.155,-.3)
        if i in miss: continue
        L=.1+.03*(i in (3,8))+rnd.uniform(-.02,.02); F.cap(q,q+V(rnd.uniform(-.012,.012),-.005,-L),.021,.015,k=.012)
    o=F.mesh(vox); 
    def crack(v,n,C):
        d1,d2=worley(v+fbm(v,6,3,4)[:,None]*.25,1.9,seed); t=ss(.03,.0,d2-d1)*ss(.05,.2,v[:,2]+.0)*.8; w=ss(-.18,-.42,v[:,2])
        C=C*(1-.8*t)[:,None]; C=C*1.12*(1-w[:,None]*.35)+lin('#8a6a34')*w[:,None]*.35; dk=ss(.22,.1,np.linalg.norm((np.abs(v)*[1,1,1]-[.165,-.3,0])*[1,.7,1],axis=1))[:,None]; C=C*(1-.88*dk); inn=(np.linalg.norm((v-[0,.12,.25])/[.33,.43,.32],axis=1)<1)[:,None]; C=np.where(inn,C*.08,C); return C
    disp(o,lambda v:(fbm(v,5,5,seed)-.5)*.05+(fbm(v,17,3,seed+1)-.5)*.014-.012*ss(.03,0,np.subtract(*worley(v+fbm(v,6,3,4)[:,None]*.25,1.9,seed)[::-1]))*(v[:,2]>0)); dress(o,c1,c2,M.bone,c3=c3,scale=4,s=seed,edge=.45,cav=.85,paint=crack,contrast=.2); L=[o]
    if lower:
        G=SDF()
        for a in (-1,1): G.chain([(a*.33,.07,-.1),(a*.315,-.0,-.36),(a*.21,-.22,-.47),(a*.07,-.37,-.52),(0,-.385,-.525)],[.04,.06,.05,.055,.065],.03)
        G.ell((0,-.39,-.55),(.09,.06,.06),k=.05)
        for i in range(10):
            t=(i-4.5)/4.5; a=t*1.15; q=V(math.sin(a)*.15,-.235-math.cos(a)*.15,-.47)
            if i in (1,6): continue
            G.cap(q,q+V(rnd.uniform(-.015,.015),0,.09+.03*(i in (2,7))),.02,.013,k=.012)
        j=G.mesh(vox); disp(j,lambda v:(fbm(v,6,5,seed+3)-.5)*.05); dress(j,c1,c2,M.bone,c3=c3,scale=5,s=seed+1,edge=.45,cav=.85,contrast=.2); v=co(j)-V(0,.07,-.1); setco(j,v@rotm((jaw,twist,twist*.6)).T+V(0,.07,-.1)); L.append(j)
    for q in L: xf(q,p,rot,s)
    return L,(lambda a: V(*a)*s@rotm(rot).T+V(*p))
def eyeball(M,p,r,col,e=8): o=ball(tuple(p),r,glow(col,e),seg=16); v=co(o)+np.array(o.location); o.location=(0,0,0); setco(o,v); return o
def ironhook(M,p,d,out,size=1,seed=0):
    """cargo hook: ring, shank and barbed crescent. d points down the shank, out is where the point curls"""
    p=V(*p);d=nz(d);x=nz(V(*out)-d*(V(*out)@d)); z=size; P=[p]; P.append(p+d*.16*z)
    c=p+d*.26*z+x*.17*z
    for a in np.linspace(math.pi*.98,-.16*math.pi,11): P.append(c+x*math.cos(a)*.19*z+d*math.sin(a)*.2*z)
    n=len(P); R=[.034]*2+list(np.interp(np.linspace(0,1,n-2),[0,.45,.85,1],[.036,.05,.03,.004])); o=sweep(P,[r*z for r in R],None,90,14,flat=.8); tip=P[-1]; tg=nz(P[-1]-P[-2]); b=P[-3]; bar=sweep([b,b+nz(P[-3]-P[-4])*(-.04*z)+nz(c-b)*.07*z],[.022*z,.002],None,10,8); o=joinall([o,bar]); disp(o,lambda v:(fbm(v,14,4,seed)-.55)*.02*z); return dress(o,'#8f9695','#4a4a48',M.iron,c3='#a3532a',scale=9,s=seed,edge=1.1,cav=.7,contrast=.2)
