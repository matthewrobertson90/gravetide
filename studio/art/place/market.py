from pk import *
def frame(v): return Frame(v,0,2.7,3.6,.15) if v=='p' else Frame(v,0,2.2,3.5,.15)
WZ=-1.05
def sky(dx,dy,dz,s):
    X=dx/np.maximum(dy,.1); Z=dz/np.maximum(dy,.1); g=mixc(C('#2f7070')*.42,C('#071d26')*.6,ss(0,.4,Z)**.7); g=g*(.6+.8*np.clip(.5+1.1*fbm(X*2.4,Z*8,6,s=11),0,1))[...,None]; u=X*20; h=np.zeros_like(X)
    for sc,am,sd in ((1.,.075,3),(2.1,.045,8),(.6,.05,5)): i=np.floor(u*sc); q=(np.sin(i*12.9898+sd)*43758.5453)%1; f=u*sc-i; h=np.maximum(h,am*(.35+q)+(q>.4)*am*.5*(1-abs(f-.5)*2)+(q>.8)*(abs(f-.7)<.06)*am*.35)
    m=ss(-.002,.002,h-Z); g=g*(1-m[...,None])+mixc(C('#3f9490')*.42,C('#0d343b')*.8,ss(.0,.13,Z))*m[...,None]; i=np.floor(X*230); j=np.floor(Z*170); q=(np.sin(i*12.9898+j*78.233)*43758.5453)%1; fx,fz=(X*230)%1-.5,(Z*170)%1-.5; w=(q>.982)*(Z<h*.85)*(Z>.006)*ss(.45,.2,np.maximum(abs(fx),abs(fz))); return g+w[...,None]*C('#ffb45a')*1.8
def build(F,v):
    m=mats(); Pt=v=='p'; R=np.random.default_rng(11); W,H=F.Wm,F.Hm; e=.5; net=plain('net','#5f5b44',.8); wd=leafy('weed','#0d2a22','#3f8a68',.4); fish=plain('fish','#7f8f88',.28,.35,var=.3,sc=40)
    sheet(lambda u,q:((u-.5)*200,.75+q**2.6*200,WZ+0*u),50,100,water('sea','#02161a',.55,2.2,.035,(1,.5,1),dist=.06))
    # quiet central counter: three shallow steps of dark boards under wet cloth
    c0,c1=(.075,.925) if Pt else (.17,.83); t0,t1=(.425,.875) if Pt else (.43,.90); n=3; x0,x1=(c0-.5)*W,(c1-.5)*W; dark=wood('dk','#0a1010','#26231c','#5f5440',.75); cl=fabric('cl','#0a2022','#17393a',7,180,.7,.35,.5,.4)
    for k in range(n):
        va=t0+(t1-t0)*k/n; vb=t0+(t1-t0)*(k+1)/n; za,zb=F.at(0,va)[2],F.at(0,vb)[2]; yb=(n-1-k)*.16*0+.0; a=k*-.0
        # each step: a board leaning back a little, and a ledge at its foot
        carved(F,(c0,va,c1,vb-.012),lambda X,Y:np.full(X.shape,9.),cl,cl,0,0,.01,.01,2.2,face=lambda X,Y,d:.006*fbm(X*2.5,Y*8,4,s=k)+.007*np.sin(X*16+fbm(X*2,Y*2,3,s=k+4)*5)*ss(za,zb,Y)*.8)
        blocks([(((x0+x1)/2,-.055,zb+.008),(x1-x0+.05,.13,.022))],m.oak,.006,.002,.04,k); blocks([(((x0+x1)/2,-.122,zb+.022),(x1-x0+.05,.012,.022))],m.brass if k==9 else dark,.004,.001,.05,k)
        F.mark(f'row{k+1}',.5,(va+vb)/2-.005,c1-c0,(vb-va)*.86,'row',f'step {k+1}; goods stand on the ledge at its lower edge'); 
    blocks([(((x0+x1)/2,.03,F.at(0,(t0+t1)/2)[2]),(x1-x0+.1,.03,(t1-t0)*H+.1))],dark)
    F.mark('counter',.5,(t0+t1)/2,c1-c0,t1-t0,'safe','dark cloth on three steps; offers grid')
    blocks([((s*( (x1-x0)/2+.045),-.02,F.at(0,(t0+t1)/2)[2]-.1),(.09,.16,(t1-t0)*H+.35)) for s in(-1,1)],m.oak,.012,.003,.06,4); zt=F.at(0,t0)[2]; blocks([((0,.12,zt+.018),(W*1.5,.42,.045))],m.oak,.012,.003,.05,5); zb=F.at(0,t1)[2]
    nn=9 if Pt else 15; pw=W*1.4/nn; blocks([((-W*.7+(i+.5)*pw,-.03,zb-.35),(pw-.008,.06,.62)) for i in range(nn)],m.oak,.009,.003,.07,6); blocks([((0,-.075,zb-.03),(W*1.5,.06,.08))],m.oak,.012,.004,.06,7); barnacles([(R.uniform(-W*.6,W*.6),-.065,zb-.14-abs(R.normal(0,.12))) for _ in range(150)],(0,-1,.0),plain('barn','#8d978a',.7),.016,2)
    # posts, pole and torn awning
    px=W*.5*(.985 if Pt else .93); zp=F.at(0,.155 if Pt else .15)[2]; blocks([((s*px,.10,(zp+zb)/2+.1),(.085,.085,zp-zb+.5)) for s in(-1,1)],m.grey,.012,.004,.06,8); tubes([(np.array([[-W,.02,zp],[0,.02,zp-.012],[W,.02,zp]]),.024)],m.oak,14)
    st=G('awn'); a=st.attr('s'); w=st.pos(); n_=st.noise(w,6,8,.66); c=st.mix('#16383a','#6a2a26',st.rng(a,.45,.55)); c=st.scale(c,st.rng(n_,.3,.7,.45,1.2)); aw=st.out(c,.75,st.bump(st.noise(w,160,3,.6),.35,.004)); tr=st.N.new('ShaderNodeBsdfTranslucent'); st.L.new(c,tr.inputs[0]); mx=st.N.new('ShaderNodeMixShader'); mx.inputs[0].default_value=.45; st.L.new(st.p.outputs[0],mx.inputs[1]); st.L.new(tr.outputs[0],mx.inputs[2]); st.L.new(mx.outputs[0],st.N['Material Output'].inputs[0])
    nu,nv=360,90; u,q=np.meshgrid(np.linspace(0,1,nu),np.linspace(0,1,nv)); X=(u-.5)*W*1.5; tat=.10*np.clip(fbm(u*22,u*0,4,s=6)+.25,0,1)+.03*abs(np.sin(u*46)); Y=.75-1.15*q*(1-.0*tat); Z=zp+.46-.36*q-.05*np.sin(q*math.pi)*np.sin(u*31)**2; dr=ss(.72,1,q); Z=Z-dr*(.13-tat)*1.0; Y=np.where(q>.72,.75-1.15*.72-(q-.72)*.12,Y); sheet_=mesh('awn',np.stack([X,Y,Z],-1).reshape(-1,3),quads(nv,nu),aw,attrs={'s':('FLOAT',((X/.36)%1>.5).astype(np.float32))})
    # goods along the pole, thick at the sides, thin in the middle
    def hang(x,dz,fn):
        p=np.array([x,.0,zp-dz]); tubes([(np.array([[x,.02,zp+.022],[x,-.022,zp],[x,0,zp-.03],p]),.0042)],m.rope,6)
        with grp(tuple(p),(0,0,R.uniform(-.6,.6)),1.,F): fn()
    def f_fish():
        t=np.linspace(0,1,24); tubes([(np.stack([.01*np.sin(t*5),0*t,-t*.27],1),np.interp(t,[0,.05,.2,.4,.75,.86,1],[.004,.016,.030,.033,.012,.009,.003]))],fish,14,flat=.45); tubes([(np.array([[0,0,-.24],[s*.022,0,-.285],[s*.036,0,-.315]]),np.array([.006,.010,.002])) for s in(-1,1)],fish,8,flat=.3)
    def f_bot(): 
        with grp((0,0,-.20)): bottle(m,pane('b','#7fc0a0' if R.random()<.5 else '#d09a58',.3,.05,.2),.20,.040,seed=int(R.integers(99)))
    def f_rope(): rope([(math.cos(t)*(.055+.006*math.sin(t*3.7)),math.sin(t*2.3)*.018,-.12+math.sin(t)*.115) for t in np.linspace(0,31,150)],.010,m.rope)
    def f_float():
        ball((0,0,-.09),.068,pane('fl','#4fae98',.4,.03,.15),seg=32); P=[]; 
        for k in range(6): a=np.linspace(0,math.pi,18); r_=.071; P.append((np.stack([np.sin(a)*math.cos(k*1.047)*r_,np.sin(a)*math.sin(k*1.047)*r_,-.09+np.cos(a)*r_],1),.0028))
        for z in(-.045,.0,.045): a=np.linspace(0,6.283,30); r_=math.sqrt(.071**2-z*z); P.append((np.stack([np.cos(a)*r_,np.sin(a)*r_,0*a-.09+z],1),.0026))
        tubes(P,m.rope,6)
    def f_hook(): hook(m,m.iron,.17,.011)
    def f_lan():
        with grp((0,0,-.40)): lantern(m,F,16,1.)
    def f_weed(): kelp((0,0,.0),.42,wd,int(R.integers(99)),.03,6)
    def f_pan(): lathe(smoothp([(0,0),(.06,.004),(.085,.03),(.088,.05),(.083,.05),(.078,.03),(0,.010)],3),m.copper,30); o=bpy.context.collection.objects[-1]; o.rotation_euler=(math.pi/2-.2,0,0); o.location=(0,0,-.11)
    if Pt: L=[(-.62,.10,f_weed),(-.52,.10,f_lan),(-.40,.05,f_fish),(-.33,.07,f_fish),(-.23,.05,f_rope),(-.08,.06,f_hook),(.10,.05,f_float),(.24,.05,f_bot),(.33,.08,f_bot),(.43,.05,f_rope),(.54,.06,f_pan),(.62,.06,f_weed)]
    else: L=[(-1.52,.05,f_weed),(-1.36,.09,f_lan),(-1.18,.05,f_rope),(-1.04,.06,f_fish),(-.95,.09,f_fish),(-.86,.05,f_fish),(-.68,.05,f_pan),(-.45,.05,f_hook),(-.2,.05,f_float),(.22,.05,f_hook),(.48,.05,f_bot),(.58,.09,f_bot),(.76,.05,f_rope),(.94,.05,f_float),(1.10,.08,f_fish),(1.19,.05,f_fish),(1.36,.12,f_lan),(1.52,.05,f_weed)]
    for x,d,f in L: hang(x,d,f)
    # the salt scales
    sx=F.at(.66 if Pt else .60,0)[0]; zc=zt+.04; k=.78 if Pt else .82
    with grp((sx,.06,zc),(0,0,.0),k):
        lathe(smoothp([(0,0),(.085,0),(.09,.012),(.055,.024),(.020,.040),(.013,.075),(.018,.095),(.011,.12),(.011,.33),(.018,.345),(.012,.36),(.020,.378),(.0,.40)],5),m.brass,32); tl=.09; a=np.array([-.21,0,.352+.21*tl]); b=np.array([.21,0,.352-.21*tl]); tubes([(bez(a,(0,0,.385),b,None,20),np.interp(np.linspace(0,1,20),[0,.5,1],[.004,.010,.004]))],m.brassc,10)
        for p in(a,b):
            zz=p[2]-.215; [tubes([(np.array([p,[p[0]+math.cos(t)*.072,math.sin(t)*.072,zz+.018]]),.0018)],m.brass,5) for t in(.4,2.5,4.6)]; lathe(smoothp([(0,-.012),(.045,-.006),(.075,.018),(.078,.020),(.072,.019),(.043,-.001),(0,-.007)],3),m.brassc,30,(p[0],0,zz))
        lathe([(.052,-.003),(.030,.022),(.010,.036),(0,.038)],plain('salt','#dfe6da',.6),24,(a[0],0,a[2]-.215),wob=.12,fine=3)
    F.mark('scales',.66 if Pt else .60,F.proj((sx,.06,zc+.17))[1],.30 if Pt else .16,.11 if Pt else .15,'prop','salt scales, left pan holds salt; purse total can sit beside them')
    # crates and jars on the back counter
    jx=F.at(.17 if Pt else .30,0)[0]
    for i,(dx,h,r_) in enumerate(((0,.17,.055),(.13,.12,.045),(-.11,.13,.04))): lathe(smoothp([(0,0),(r_*.8,0),(r_,h*.25),(r_,h*.7),(r_*.6,h*.88),(r_*.68,h),(r_*.55,h),(r_*.45,h*.85)],4),stone('jar'+str(i),'#2a3430','#7a7a62',14,.5,mk=.2),30,(jx+dx,.10+.03*i,zt+.04))
    # other barges out on slack water
    for x,y,s in ((-1.5,5.5,1),(1.9,7.5,1),(.35,12,1),(-4.2,10,1),(4.8,12,1)):
        with grp((x,y,WZ),(0,0,R.uniform(-.2,.2)),s,F): blocks([((0,0,.12),(1.7,.7,.30)),((0,.1,.95),(1.8,.8,.05),(.12,0,0)),((-.8,-.2,.55),(.05,.05,.85)),((.8,-.2,.55),(.05,.05,.85))],m.dark,.02,.01,.2,3); F.light((.35,-.3,.72),20,'#ffa64e',.05,1.3); ball((.35,-.3,.72),.05,m.flame,seg=12)
    lamp((-1.6,-2.4,1.7),42,'#ffc78c',.7,(0,0,-.2)); lamp((1.6,2.6,1.6),60,'#6fd0e0',.9,(0,0,.3)); lamp((1.4,-2.2,-.5),4,'#ff7a55',.6,(0,0,-.2))
def comp(F,k,out): s=PC(F,k,sky); s.mist('#2c6e70',.8,3.5,22,WZ+.3,WZ+3.6,.6); s.air(.00026); s.bloom(1.,.18); s.motes(12,'#cfe8d8',(.3,1.),(0,1,.05,.5),.8,k=.35); s.finish(out,1.3)
if __name__=='__main__': go('market',build,comp,frame)
