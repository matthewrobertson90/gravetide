from pk import *
def frame(v): return Frame(v,0,3.3,3.9,.10) if v=='p' else Frame(v,0,2.75,3.9,.05)
def picture(m,p,w,h,seed,face,gm,cm):
    "framed portrait on a side wall; face=+1 looks right"
    with grp(p,(0,0,face*math.pi/2)):
        R=np.random.default_rng(seed); t=.055; blocks([((0,.0,h/2+t/2),(w+2*t,.05,t)),((0,.0,-h/2-t/2),(w+2*t,.05,t)),((-w/2-t/2,0,0),(t,.05,h)),((w/2+t/2,0,0),(t,.05,h))],gm,.012,.003,.03,seed)
        blocks([((0,.0,h/2+.008),(w,.06,.016)),((0,.0,-h/2-.008),(w,.06,.016))],m.brassc,.004,.001,.05,seed)
        nu,nv=70,100; u,q=np.meshgrid(np.linspace(-1,1,nu),np.linspace(1,-1,nv)); y=q*h/w; g=np.ones((nv,nu,4),np.float32); c=mixc(C('#2c2a1c'),C('#0b1110'),ss(0,1.5,np.hypot(u+.3,y-.5))); hd=np.hypot(u/.27,(y-.42)/.36); sh=ss(1.05,.95,np.maximum(abs(u)/(.78-.25*np.clip((y+.1),-1,.3)),(y+.02)/.16+.0)); c=mixc(c,C('#0a0d0e'),sh); c=mixc(c,C('#8b7a5c'),ss(1.05,.85,hd)*(.35+.65*ss(.5,-.6,u))); c=mixc(c,C('#8f8a76'),ss(.25,.1,abs(u)+abs(y+.08)*1.2)*.6)
        # the water got at the faces: every one is washed out
        c=mixc(c,C('#11201f'),ss(.95,.35,hd+.4*fbm(u*3+seed,y*3,4,s=seed))*.85); c=mixc(c,C('#39483e'),ss(.1,.5,fbm(u*2+seed,y*2-3,5,s=seed+2))*.4); g[...,:3]=np.clip(c*4.2,0,1); mesh('cv',np.stack([u*w/2,u*0+.0,q*h/2],-1).reshape(-1,3),quads(nv,nu)[:,::-1],cm,attrs={'Col':('FLOAT_COLOR',g)})
def build(F,v):
    m=mats(); Pt=v=='p'; R=np.random.default_rng(2); W,H=F.Wm,F.Hm; mr=(.5,.375,.60,.47) if Pt else (.5,.445,.235,.66); fz=F.at(0,.785 if Pt else .90)[2]; cw=1.12 if Pt else 1.65; ceil=F.at(0,.0)[2]+.30
    st=stone('pl','#10201f','#33473f',2.2,.45,'#1a3228',.5); flo=wood('flo','#0b0e0e','#33291f','#75664a',.95,dirt=.7); pan=wood('pan','#0a0d0d','#2b221a','#6b5c42',.6)
    # floorboards run away from us; wainscot, plaster, cornice
    n=int(2*cw/.17); bw=2*cw/n; blocks([((-cw+(i+.5)*bw,j*2.4-2.4+R.uniform(-.5,.5)*0+(i%3)*.6,fz-.03+R.normal(0,.003)),(bw-.008,2.39,.06)) for i in range(n) for j in range(7)],flo,.006,.003,.2,1)
    for s in(-1,1):
        sheet(lambda u,q:(s*(cw+.02+.012*fbm(u*30,q*6,4,s=3+s)),-4+u*18,fz+q*(ceil-fz+.4)),260,50,st); k=0
        blocks([((s*(cw-.012),-4+.45*i,fz+.42),(.03,.36,.62)) for i in range(40)]+[((s*(cw-.02),5,fz+.80),(.06,18,.05)),((s*(cw-.02),5,fz+.08),(.05,18,.16)),((s*(cw-.02),5,ceil-.05),(.10,18,.12))],pan,.010,.002,.25,5+s)
    # ribs of the ceiling and doorframe arches down the passage
    for i in range(8): y=.7+i*1.5; blocks([((0,y,ceil+.03),(2*cw+.1,.16,.16))]+[((s*(cw-.03),y,(fz+ceil)/2),(.10,.13,ceil-fz)) for s in(-1,1)],pan,.012,.003,.2,20+i)
    blocks([((0,5,ceil+.16),(2*cw+.2,18,.04))],pan)
    # far end: a tall drowned window
    ye=12.6; w2,h2=(.62,1.9) if Pt else (.95,2.0); z0=fz+.7; blocks([((s*(w2/2+(cw+.3-w2/2)/2),ye,(fz+ceil)/2+.2),(cw+.3-w2/2,.15,ceil-fz+1)) for s in(-1,1)]+[((0,ye,fz+.3),(w2+.02,.15,.85))]+[((x,ye,z0+h2/2),(.035,.05,h2+1)) for x in(-w2/4,0,w2/4)]+[((0,ye,z0+z),(w2,.05,.035)) for z in np.arange(.4,2.4,.42)],pan,.01,.003,.3,9); q=emis('#8fd0cc',1.3); blocks([((0,ye+.4,fz+2),(3,.02,5))],q); lamp((0,ye-.4,z0+h2*.6),40,'#8fd6d8',1.0,(0,0,fz+.5)); F.beam((0,ye,z0+h2/2),(w2/2,0,0),(0,0,h2/2),(0,-1,-.20),'#8fd6d8',.012,4,5,.05)
    cm=G('cv'); w=cm.pos(); cm=cm.out(cm.scale(cm.attr('Col','Color'),cm.rng(cm.noise(w,30,5,.6),.3,.7,.8,1.5)),.6,cm.bump(cm.noise(w,120,4,.6),.35,.004)); gm=brass('gilt',.35)
    pw,ph=(.62,.86); zc=F.at(0,.36 if Pt else .38)[2]; ys=(.95,2.35,3.85,5.4,7.0) if Pt else (-.75,.55,1.9,3.3,4.8,6.4)
    for i,y in enumerate(ys):
        for s in(-1,1): picture(m,(s*(cw-.03),y+(.1 if s>0 else 0),zc+R.normal(0,.03)),pw*R.uniform(.85,1.1),ph*R.uniform(.9,1.15),10+i*2+(s>0),-s,gm,cm); 
        if i%2==0:
            for s in(-1,1): p=np.array([s*(cw-.17),y+.72,zc-.02]); tubes([(bez(p+[s*.15,0,-.10],p+[s*.02,0,-.16],p,None,10),.011)],m.brass,8); lathe([(0,-.004),(.04,-.002),(.045,.008),(0,.006)],m.brass,18,tuple(p)); candle(tuple(p+[0,0,.005]),m,.10,.018,F,5 if y>0 else 3,i*3+s,1.2)
    # ---- the mirror ----
    X0=(mr[0]-.5)*W; Z0=(.5-mr[1])*H; mw,mh=mr[2]*W,mr[3]*H; ox=mw/2+.0; r=mw/2; 
    def outline(off,n=140):
        a=np.linspace(math.pi,0,60); hw=mw/2+off; top=Z0+mh/2-r*.62; arc=np.stack([X0+np.cos(a)*hw,0*a,top+np.sin(a)*(r*.62+off)],1); bz=Z0-mh/2-off; L=np.stack([np.full(30,X0-hw),np.zeros(30),np.linspace(bz,top,30,endpoint=False)],1); Rr=np.stack([np.full(30,X0+hw),np.zeros(30),np.linspace(top,bz,31)[1:]],1); B=np.stack([np.linspace(X0+hw,X0-hw,30)[1:],np.zeros(29),np.full(29,bz)],1); return np.vstack([L,arc,Rr,B])
    fr=[]; 
    for off,y,rad in ((.012,-.030,.012),(.045,-.050,.030),(.082,-.030,.016),(.104,-.015,.012)): fr.append((outline(off)+[0,y,0],rad*(1+.06*np.sin(np.arange(149)*2.1)*(rad>.02))))
    fk=metal('sil','#a09c86','#2b5248',.55,.34,wear='#e6dcc0'); tubes(fr,fk,12,wob=.02)
    pts=outline(.045); d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pts,axis=0),axis=1))]
    P=[]
    for t in np.arange(.05,d[-1],.085): # rope-like leaf turns along the main moulding
        i=np.searchsorted(d,t); i=min(i,len(pts)-2); T=nr(pts[i+1]-pts[i]); Nn=np.array([T[2],0,-T[0]]); a=np.linspace(-1,1,7)[:,None]; P.append((pts[i]+[0,-.052,0]+T*a*.035+Nn*a*.026+np.array([0,-1,0])*(1-a**2)*.024,np.array([.003,.008,.011,.012,.011,.008,.003])))
    tubes(P,fk,8)
    # crown: shell and two curling weeds; feet
    top=Z0+mh/2+.055; sh=[]
    for a in np.linspace(-1.25,1.25,11): L=.20*(1-.25*abs(a)); sh.append((bez((X0,-.07,top-.02),(X0+math.sin(a)*L*.5,-.13,top+math.cos(a)*L*.5),(X0+math.sin(a)*L,-.06,top-.02+math.cos(a)*L),None,10),np.linspace(.006,.022,10)))
    for s in(-1,1):
        for k,(x1,z1,sc) in enumerate(((.10,.02,1.),(.26,-.10,.8))):
            a=np.linspace(0,4.6,34); rr=.085*sc*(1-a/6.0); cx,cz=X0+s*(x1+.10),top+z1+.02; sh.append((np.stack([cx-s*np.cos(a)*rr,-.06-.01*a*0+0*a,cz+np.sin(a)*rr],1),np.linspace(.020,.008,34)*sc))
    tubes(sh,fk,10); lathe(smoothp([(0,0),(.028,.004),(.034,.022),(.020,.040),(0,.044)]),plain('pearl','#d8ded0',.18,Coat_Weight=.6),24); o=bpy.context.collection.objects[-1]; o.rotation_euler=(math.pi/2,0,0); o.location=(X0,-.10,top+.0)
    bz=Z0-mh/2-.10; yb=.05
    for s in(-1,1):
        x=X0+s*(mw/2+.20); lathe(smoothp([(.030,fz+.06),(.034,fz+.16),(.022,fz+.22),(.030,fz+.36),(.021,fz+.55),(.026,Z0-.12),(.034,Z0-.03),(.030,Z0+.05),(.018,Z0+.12),(.022,Z0+mh*.26),(.034,Z0+mh*.27),(.026,Z0+mh*.31),(.008,Z0+mh*.36),(0,Z0+mh*.365)],6),fk,26,(x,yb,0)); tubes([(np.array([[x-s*.02,yb,Z0],[X0+s*(mw/2+.10),yb-.04,Z0]]),.018)],fk,12)
        for q in(-1,1): tubes([(bez((x,yb,fz+.20),(x,yb+q*.16,fz+.19),(x+s*.03,yb+q*.30,fz+.10),(x+s*.03,yb+q*.33,fz+.022),12),np.linspace(.028,.018,12))],fk,12); ball((x+s*.03,yb+q*.33,fz+.025),.032,fk,seg=20)
    tubes([(np.array([[X0-mw/2-.20,yb,fz+.17],[X0-.0,yb,fz+.13],[X0+mw/2+.20,yb,fz+.17]]),np.array([.020,.028,.020]))],fk,12)
    # glass: nearly black, silver lifting at the edges
    g=G('mir'); e=g.attr('d'); w=g.pos(); n=g.noise(w,5,9,.7); n2=g.noise(w,26,6,.7); k=g.rng(g.math('ADD',e,g.math('MULTIPLY',g.math('ADD',n,-.5),.34)),.13,.0); sp=g.math('MULTIPLY',g.rng(n2,.60,.70),g.rng(e,.34,.05)); k=g.math('MAXIMUM',k,sp); c=g.mix('#04100f','#26342d',g.math('MULTIPLY',k,g.rng(n2,.3,.7,.35,1))); mg=g.out(c,g.math('ADD',.10,g.math('MULTIPLY',k,.5)),g.bump(g.noise(w,1.3,2,.5),.05,.03),Specular_IOR_Level=.55)
    nu,nv=160,240; u,q=np.meshgrid(np.linspace(-1,1,nu),np.linspace(1,-1,nv)); x=u*mw/2; z=q*mh/2; tp=mh/2-r*.62; zz=np.where(z>tp,0,0); lim=np.where(z>tp,np.sqrt(np.clip(1-((z-tp)/(r*.62))**2,0,1))*mw/2,mw/2); x=np.clip(x,-lim,lim); dd=np.minimum(lim-abs(x),z+mh/2); dd=np.minimum(dd,np.where(z>tp-.3,mh/2-(1-np.sqrt(np.clip(1-(x/(mw/2))**2,0,1)))*r*.62-z,9)); mesh('glass',np.stack([X0+x,x*0,Z0+z],-1).reshape(-1,3),quads(nv,nu)[:,::-1],mg,attrs={'d':('FLOAT',np.maximum(dd,0))}); blocks([((X0,.05,Z0-.1),(mw+.1,.03,mh-.1))],m.dark)
    F.mark('glass',*mr,'recess','dark glass, arched top; stand the hero here (arch takes the corners of the top 20%)'); F.mark('foot',.5,.82 if Pt else .92,.8,.16 if Pt else .12,'safe','wet boards; signature and trade text')
    # puddle, drowned things on the floor
    o=sheet(lambda u,q:((u-.5)*2*cw,-3.5+q*13,fz-.008+.018*fbm((u-.5)*2*cw*.9,(-3.5+q*13)*.55,4,s=5)),90,200,water('pud','#02090b',.25,3,.03,dist=.04))
    p=np.array([-cw+.28 if Pt else -1.05,-.72 if Pt else -.55,fz]); candle(tuple(p),m,.15,.030,F,5,5); candle(tuple(p+[.10,.07,0]),m,.09,.026,F,3,6); candle(tuple(p+[-.05,.13,0]),m,.21,.028,F,3,7)
    lamp((-1.0,-2.6,1.9),95,'#ffc386',.6,(0,0,.2)); lamp((1.0,2.4,1.5),13,'#6fd0e0',.6,(X0,0,.3)); o=lamp((.9,-2.8,-.6),2.5,'#ff7a55',.6,(0,0,0)); o.visible_glossy=False
def comp(F,k,out): s=PC(F,k); s.fog(.045,'#1c4a4c',1.4); s.air(.0005); s.beams(1.,fall=.02); s.bloom(1.,.18); s.motes(12,'#ffdca8',(.3,1.),(0,1,.1,.9),.8,k=.35); s.finish(out,1.3)
if __name__=='__main__': go('mirror',build,comp,frame)
