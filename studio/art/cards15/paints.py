# ---- the Tallyman
@card
def longline():
    c=murk('#050d12','#183238','#5a4a30',.25,.18,.55,401); c=halo(c,.10,.18,.34,'#ff9a40',.9); c=mist(c,.86,.2,5,.5,'#4a7884'); h,a=hero('longline'); c=over(c,h*1.12,a); c=c+rain(3,-70,150,.45)
    s=sparks(60,drift(.0,1,(.1,.45,.9,.95)),6,(.6,2.2),(3,12)); c=add(c,s,'red',.9); finish(c,'longline',1.12,.5,vc=(.45,.42),vig=.5)
@card
def haulin():
    c=murk('#050d12','#183238','#5a4a30',.3,.25,.55,403); c=halo(c,.12,.2,.34,'#ff9a40',.6); c=floor(c,'haulin',1.1,-.5,-.4); c=c+rain(4,-70,120,.35)
    finish(c,'haulin',1.12,.5,vc=(.5,.45),vig=.5)
def spume(c,src,init,seed,k=.8,steps=60,col='#dcecf0',lift=.5):
    """wind-torn spray from a solved flow"""
    T,D=sim(src,steps=steps,lift=lift,cool=.006,smoke=.10,vort=.45,init=init,turb=.16,seed=seed); m=np.clip(blur(D,1.2),0,1); sh=np.clip(.55+(m-np.roll(np.roll(blur(m,8),5,0),5,1))*1.6,.15,1.5); return lay(c,np.clip(m*k,0,.92),lin(col)*sh[...,None]*.9)
@card
def slipway():
    c=murk('#050d12','#183238','#38626c',.55,.14,.5,405); x,y=SPL; c=floor(c,'slipway',1.05,-.02,.16); c=spume(c,disk(x,y,.12,2.0,.4)*.6,((X-x)*50,-14*disk(x,y,.3)),7,.55,44)
    h,a=hero('slipway'); m=sm(.02,.12,Y)*0; s=sparks(260,radial(x,y+.03,.05,.36,up=-.8),4,(.6,2.6),(3,18)); c=c+tint(np.clip(s,0,1.2),'bone',.9)*np.float32([.8,1,1.05]); finish(c,'slipway',1.0,.5,vc=(.5,.45),vig=.6)
SPL=(.5,.36)
@card
def breakwater():
    c=murk('#050d12','#1b3a44','#3a6a78',.35,.3,.6,407,con=1.2); w,_,_=warp(X,Y*2,2.2,.6,6,14); c=lay(c,np.clip(w*1.5+.35,0,1)*sm(.55,.0,Y)*.5,lin('#31505c')*.5); c=sea(c,.66,3,1.4,.8,.35)
    h,a=hero('breakwater'); c=over(c,h*1.1,a); c=mist(c,.95,.10,9,.6,'#8fb4bc')
    s=sparks(420,radial(.30,.52,.05,.62,up=-.6,a0=-1.6,spread=3.2),4,(.6,3.0),(3,24)); c=c+tint(np.clip(s,0,1.2),'bone',.95)*np.float32([.85,1,1.05]); finish(c,'breakwater',1.05,.45,vc=(.45,.45),vig=.5)
@card
def bloodmoney():
    c=murk('#050d12','#183238','#5a4a30',.3,.2,.5,409); c=halo(c,.14,.16,.32,'#ff9a40',.35); c=floor(c,'bloodmoney',1.05,.0,.22); c=halo(c,.52,.46,.13,'#ff2a20',.25); c=c*(1-.55*sm(.72,1.,Y))[...,None]
    finish(c,'bloodmoney',1.05,.5,vc=(.5,.42),vig=.65)
# ---- the Wrecklight
def smokeup(c,src,seed,steps=80,k=.6,col='#8a8480',wind=.3): T,D=sim(src,steps=steps,buoy=(.05,-1),lift=1.0,cool=.010,smoke=.06,vort=.42,wind=(wind+0*X,-1.0+0*X),turb=.10,seed=seed); return lay(c,np.clip(blur(D,2)*k,0,.75),lin(col)*.5)
@card
def itwas():
    c=murk('#050d12','#183238','#5a4a30',.3,.2,.5,411); c=floor(c,'itwas',1.25,-.5,-.4); l=LAMP; m=(.545,.60); d=(m[0]-l[0],m[1]-l[1]); L_=math.hypot(*d); u=((X-l[0])*d[0]+(Y-l[1])*d[1])/L_; v=np.abs((X-l[0])*d[1]-(Y-l[1])*d[0])/L_; w=.030+.265*u
    b=np.exp(-(v/(w*.80))**4)*sm(-.005,.02,u)*np.exp(-u*2.3)*sm(.80,.45,u)*(.75+.5*fbm(X*6,Y*6,0,5,3)); c=c+b[...,None]*lin('#ffcf80')*.55; c=halo(c,*l,.035,'#fff0c8',3.2); c=halo(c,*l,.13,'#ffb050',1.5); c=fl(c,*l,.12,1.0,'#ffe0a0'); c=c*(1-.5*sm(.80,1,Y))[...,None]
    s=sparks(80,lambda r,n:((lambda t:(l[0]+d[0]*t+r.normal(0,.10,n)*t,l[1]+d[1]*t+r.normal(0,.08,n)*t,r.normal(0,1,n),r.normal(0,1,n)))(r.random(n))),5,(.4,1.3),(1,3)); c=add(c,s,'light',.7); finish(c,'itwas',1.12,.5,vc=(.5,.5),vig=.55)
LAMP=(.30,.17)
@card
def keg():
    f=(.621,.170); c=murk('#050d12','#183238','#5a4a30',.6,.2,.5,413); c=halo(c,*f,.34,'#ffb050',.8); c=smokeup(c,disk(*f,.030,1.2,1.2),4,80,.7); c=floor(c,'keg',1.12,-.5,-.4); c=halo(c,*f,.020,'#fff6d8',8); c=halo(c,*f,.11,'#ffc060',1.6); c=fl(c,*f,.16,1.8)
    s=sparks(230,radial(*f,.012,.24,up=-.2),4,(.6,2.4),(5,34)); c=add(c,s,'light',1.3); c=c*(1-.45*sm(.80,1,Y))[...,None]; finish(c,'keg',1.1,.5,vc=(.5,.45),vig=.5)
@card
def rocks():
    c=murk('#050d12','#1b3a44','#3a6a78',.4,.3,.6,415,con=1.2); w,_,_=warp(X,Y*2,2.2,.6,6,16); c=lay(c,np.clip(w*1.5+.35,0,1)*sm(.55,.0,Y)*.45,lin('#31505c')*.45); l=(.38,.225); c=halo(c,*l,.30,'#ffa040',1.2); c=sea(c,.72,3,1.4,.8,.3); h,a=hero('rocks'); c=over(c,h*1.12,a); c=halo(c,*l,.12,'#ffb050',1.5); c=halo(c,*l,.022,'#fff0c8',4)
    s=sparks(300,radial(.5,.72,.05,.55,up=-.7,a0=-1.57,spread=3.0),4,(.6,2.6),(3,20)); c=c+tint(np.clip(s,0,1.2),'bone',.9)*np.float32([.85,1,1.05]); c=mist(c,.97,.08,9,.5,'#8fb4bc'); c=c+rain(8,-66,130,.4); finish(c,'rocks',1.08,.45,vc=(.48,.45),vig=.5)
@card
def come():
    f=(.5,.55); c=murk('#050d12','#183238','#5a4a30',.5,.5,.55,417); c=halo(c,*f,.40,'#ff9a40',1.1); h,a=hero('come'); c=over(c,h*1.08,a); src=disk(.5,.62,.040,1.2,.5); T,D=sim(src,steps=46,lift=1.1,cool=.026,smoke=.0,vort=.35,seed=3); c=flame(c,T*.9); c=halo(c,*f,.16,'#ffb050',1.5)
    s=sparks(150,radial(*f,.10,.50,up=-.5),4,(.5,2.2),(3,16)); c=add(c,s,'fire',1.2); finish(c,'come',1.1,.55,vc=(.5,.48),vig=.5)
@card
def quay():
    B=(.14,.383,.627,.871); y=.585; c=murk('#050d12','#2a2420','#8a4a20',.5,.5,.6,419); c=halo(c,.5,.55,.35,'#ff7a28',.45); src=np.zeros((W,W),np.float32)
    for i,b in enumerate(B): src=np.maximum(src,disk(b,y-.02,.044,1.1,1.6))
    v0=sum(np.exp(-((X-b)/.035)**2) for b in B); T,D=sim(src,steps=90,lift=1.2,cool=.0085,smoke=.05,vort=.40,wind=(0*X,-4.2*v0*sm(.0,.25,Y)),turb=.05,seed=4); c=lay(c,np.clip(blur(D,3)*.35,0,.4),lin('#2a1c18')*.6); c=flame(c,T*1.0); c=sea(c,.835,3,1.1,.9,.35); h,a=hero('quay'); c=over(c,h*1.1,a); c=flame(c,T*sm(.60,.40,Y)*.8); 
    for b in B: c=halo(c,b,y-.02,.05,'#ffe0a0',1.4)
    s=sparks(380,lambda r,n:((lambda i,t:(np.array(B)[i]+r.normal(0,.05,n)*(1+t*2),y-t*.6,r.normal(0,.5,n),-1+0*t))(r.integers(0,4,n),r.random(n)**1.3)),5,(.6,2.6),(5,28)); c=add(c,s,'fire',1.2); finish(c,'quay',1.0,.45,vc=(.5,.48),vig=.5)
