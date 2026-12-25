"""paints the new cards from their plates: python3 comp5.py tar ... [final]"""
import sys,os; sys.path.insert(0,'/home/claude/studio/art/cards')
import paint
from paint import *
FIN='final' in sys.argv; paint.HERO='/tmp/v5/hero/'; paint.SCR='/tmp/v5/out/'; paint.DST='/home/claude/gravetide/assets/skill/' if FIN else '/tmp/v5/out/'
from PIL import Image
C={}
def card(f): C[f.__name__]=f; return f
rn=np.random.default_rng
def mon(name,x,y,sc,ang,dark=1.,rimc='#fff0b0',flip=False,src=(0,0)):
    """one of the game's own creatures, thrown about in the light of the card: premultiplied linear and alpha"""
    a=np.asarray(Image.open(f'/home/claude/gravetide/assets/mon/{name}.webp').convert('RGBA')).astype(np.float32)/255; a=a[:,::-1].copy() if flip else a; al=a[...,3]; c=np.where(a[...,:3]<=.04045,a[...,:3]/12.92,((a[...,:3]+.055)/1.055)**2.4)*al[...,None]; h=a.shape[0]; M=cv2.getRotationMatrix2D((h/2,h/2),ang,sc*W/h); M[0,2]+=x*W-h/2; M[1,2]+=y*W-h/2; q=cv2.warpAffine(np.dstack([c,al]),M,(W,W),flags=cv2.INTER_AREA); c,al=np.maximum(q[...,:3],0),np.clip(q[...,3],0,1)
    dx,dy=src[0]-x,src[1]-y; l=math.hypot(dx,dy)+1e-6; e=np.clip(al-cv2.warpAffine(blur(al,3),np.float32([[1,0,-dx/l*5],[0,1,-dy/l*5]]),(W,W)),0,1); return c*dark+e[...,None]*lin(rimc)*1.1,al
@card
def tar():
    c=murk('#050d12','#163038','#5a4a3a',.30,.16,.5,303); c=halo(c,.14,.20,.34,'#ff7a2a',1.1); h,a=hero('tar'); fa=sm(-.06,.24,Y+X*.12); c=over(c,h*fa[...,None]*1.05,a*fa)
    fx,fy=.18,.375; src=(disk(fx,fy,.040,1.5,.5)+disk(.245,.43,.022,1.4,.6)*.7+disk(.09,.30,.045,1.6,.5)*.9).clip(0,1); T,D=sim(src,steps=90,buoy=(.1,-1),lift=1.25,cool=.012,smoke=.05,vort=.4,wind=(.5+0*X,-1.2+0*X),turb=.07,seed=4); c=lay(c,np.clip(blur(D,3)*.35,0,.4),lin('#2a1c18')*.6); c=flame(c,T*.9); c=halo(c,fx,fy,.06,'#ffc060',.6,1.5,.7)
    c=c+(np.exp(-((X-fx-(Y-fy)*.36)/.10)**2)*sm(fy,fy+.10,Y)*np.exp(-(Y-fy)*5)*(.6+fbm(X*18,Y*46,0,4,3)))[...,None]*lin('#ff8a3a')*.45
    s=sparks(170,drift(.3,-1,(.05,.0,.7,.55)),6,(.6,2.6),(5,26)); c=add(c,s,'fire',1.1); finish(c,'tar',1.18,.5,vc=(.5,.52),vig=.5)
@card
def boathook():
    c=murk('#04161a','#13424a','#4f8a86',.35,.35,.6,311); u,v=rot(X,Y,-38,.5,.5); st=np.clip(fbm(v*20,u*1.2,0,4,3)*1.9,0,1)*np.exp(-(v/.34)**2); c=c+(st*.10)[...,None]*lin('#bfe6dc'); c=halo(c,.32,.34,.36,'#ffb870',.35); h,a=hero('boathook',0,0,1.04)
    T,D=sim(disk(.50,.93,.09,3.6,.4),steps=70,lift=.8,cool=.008,smoke=.06,vort=.42,init=((X-.5)*12,-9*disk(.45,.9,.2)),turb=.12,seed=14); c=lay(c,np.clip(blur(D,2)*.55,0,.7),lin('#cfeeea')*.75); c=over(c,h*1.12,a)
    s=sparks(300,lambda r,n:((lambda t,e:(.18+t*.8,.95-t*.75+e*.22,-.62+r.normal(0,.35,n),-.78+r.normal(0,.35,n)))(r.random(n),r.normal(0,1,n))),4,(.6,3),(3,26)); c=c+tint(np.clip(s,0,1.2),'bone',.8)*np.float32([.75,1,1.05]); finish(c,'boathook',1.05,.45,vc=(.45,.45))
@card
def callin():
    h,a=hero('callin'); c=h*1.05; g=(.485,.60); r=np.hypot(X-g[0],(Y-g[1])/.62); T,D=sim(disk(*g,.10,1.4,.7)*.7,steps=80,lift=.25,cool=.007,smoke=.03,vort=.42,wind=((X-g[0])*5,(Y-g[1])*4),turb=.14,seed=4); m=sm(.42,.05,r); c=c+(np.clip(T,0,1)**1.3*.9)[...,None]*lin('#8aff4a')*.55*(1-.75*sm(.55,.40,Y))[...,None]; c=halo(c,*g,.30,'#5aff6a',.25,1.5,1); 
    for i,R_ in enumerate((.20,.31,.43)): c=c+(np.exp(-((r-R_-.008*fbm(X*7,Y*7,i,3,4))/.007)**2)*(.65-.17*i)*(.5+fbm(X*12,Y*12,i,3,9)).clip(0,1)*sm(.42,.55,Y))[...,None]*lin('#d8ffb0')
    s=sparks(130,radial(*g,.03,.42,up=-.9),4,(.6,2.8),(2,12)); c=c+tint(np.clip(s,0,1.2),'mint',1.)*np.float32([1.1,1.1,.4]); finish(c,'callin',1.05,.45,vc=(.5,.52),shadow='#0a2c28',vig=.55)
@card
def thunderclap():
    c=murk('#070b20','#16244c','#4a5a94',.5,.42,.55,321,con=1.2); k=MID; r=np.hypot(X-k[0],(Y-k[1])/.86); th=np.arctan2(Y-k[1],X-k[0]); im=np.zeros((W,W),np.float32)
    ry=np.clip(fbm(np.cos(th)*8,np.sin(th)*8,0,4,5)*1.9+.2,0,1); c=c+(ry*np.exp(-(r/.34)**2)*.08)[...,None]*lin('#ffe07a'); c=halo(c,*k,.30,'#ffd84a',.8)
    for R_,w,q in ((.375,.009,2.6),(.33,.05,.40),(.24,.006,.5)): c=c+(np.exp(-((r-R_-.010*fbm(X*9,Y*9,0,4,5))/w)**2)*q*(.6+.8*fbm(X*13,Y*13,2,4,7)).clip(.1,1.6)*sm(1.,.62,Y))[...,None]*lin('#fff4d0')
    [bolt(k,(k[0]+math.cos(A)*.46,k[1]+math.sin(A)*.40),3.2,40+i,.2,.3,6,im,.8) for i,A in enumerate((-2.5,-1.95,-1.15,-.5))]; c=c+glowbolt(im,'light',3,.5)
    for m_,x,y,s,g,f in (('husk_a',.125,.235,.44,52,False),('archer_a',.88,.21,.42,-50,True),('hound_a',.50,.10,.34,178,False)):
        p,al=mon(m_,x,y,s,g,.16,'#fff0b8',f,k); c=over(c,p,al)
    h,a=hero('thunderclap'); c=over(c,h*1.1,a); c=halo(c,*k,.045,'#fff8dc',5,.8,1.5); fl=np.exp(-np.abs(Y-k[1])/.003)*np.exp(-np.abs(X-k[0])/.16); c=c+fl[...,None]*lin('#fff0b0')*1.6
    s=sparks(280,radial(*k,.03,.55),3,(.6,2.8),(6,44)); c=add(c,s,'light',1.2); finish(c,'thunderclap',1.0,.45,shadow='#101a44',vc=(.5,.45),vig=.45)
MID=(.5,.43)
@card
def rod():
    c=(lin('#070f28')*(1-Y[...,None])+lin('#2c4466')*Y[...,None])*.75; w,_,_=warp(X,Y*2.0,2.2,.6,6,14); cl=np.clip(w*1.6+.42,0,1)*sm(.62,.0,Y); c=lay(c,cl*.85,lin('#46587e')*(.35+.9*np.clip(w+.3,0,1))[...,None]); tip=TIP; c=halo(c,*tip,.24,'#ffd84a',.8); c=sea(c,.66,3,1.1,.85,.25); im=np.zeros((W,W),np.float32); [bolt(p,q,wd,s,.13,.4,7,im) for p,q,wd,s in (((.63,-.04),tip,6,5),((.27,-.04),(.40,.24),2.6,9))]; c=c+glowbolt(im,'light',5,.75); h,a=hero('rod'); c=over(c,h*1.15,a); f=np.zeros((W,W),np.float32); [bolt(tip,(tip[0]+dx,tip[1]+dy),1.9,70+i,.24,.3,6,f,.8) for i,(dx,dy) in enumerate(((-.12,.09),(.13,.06),(-.06,.20),(.05,.26),(.10,-.08)))]; c=c+glowbolt(f,'light',4,.5); c=halo(c,*tip,.016,'#fff8d0',5); fl=np.exp(-np.abs(Y-tip[1])/.003)*np.exp(-np.abs(X-tip[0])/.12); c=c+fl[...,None]*lin('#ffe9a0')*1.6; m=fogbank(.90,.10,3,4,.7); c=lay(c,m*.35,lin('#5a7a9a')); s=sparks(150,radial(*tip,.02,.45),3,(.6,2.6),(4,28)); c=add(c,s,'light',1.2); finish(c,'cr_rod',1.05,.5,shadow='#101a44',vc=(.5,.45),vig=.4)
@card
def fuse():
    c=murk('#050d12','#17323c','#6a3a20',.45,.12,.5,331); h,a=hero('fuse'); fa=sm(-.02,.18,Y); c=over(c,h*fa[...,None]*1.05,a*fa); L_=LINE; src=np.zeros((W,W),np.float32)
    for i,((x0,y0),(x1,y1)) in enumerate(zip(L_,L_[1:])):
        for q in np.linspace(0,1,7,endpoint=False): x=x0+(x1-x0)*q; y=y0+(y1-y0)*q; k=.008+.046*max(0,(y-.08))**1.1*1.35; src=np.maximum(src,disk(x,y-k*.4,k,1,.75))
    T,D=sim(src,steps=70,buoy=(.05,-1),lift=1.25,cool=.017,smoke=.05,vort=.42,wind=(.35+0*X,-1.1*sm(0,.8,Y)-.2),turb=.09,seed=4); c=lay(c,np.clip(blur(D,3)*.3,0,.35),lin('#2a1c18')*.6); c=c+blur(np.clip(T,0,1),30)[...,None]*lin('#ff6a20')*.8; c=flame(c,T*1.0); e=L_[-1]; c=halo(c,*e,.10,'#ffb050',1.0); c=halo(c,*e,.014,'#fff4d0',5); fl=np.exp(-np.abs(Y-e[1])/.0025)*np.exp(-np.abs(X-e[0])/.09); c=c+fl[...,None]*lin('#ffd890')*1.4
    s=sparks(200,lambda r,n:((lambda i:(np.array([L_[j][0] for j in i])+r.normal(0,.05,n),np.array([L_[j][1] for j in i])-r.random(n)*.25,r.normal(.1,.35,n),-1+0*r.random(n)))(r.integers(0,len(L_),n))),5,(.6,2.6),(5,26)); c=add(c,s,'fire',1.1); finish(c,'fuse',1.1,.5,vc=(.45,.45),vig=.5)
LINE=[(.41,1.02),(.45,.80),(.50,.60),(.60,.44),(.72,.34),(.79,.16)]
@card
def roundback():
    c=murk('#05120f','#16403c','#8a6a34',.44,.22,.45,341); h,a=hero('roundback'); fa=sm(-.02,.22,Y); c=over(c,h*fa[...,None]*1.05,a*fa); c=halo(c,.46,.22,.26,'#ffb050',.9); sh=np.exp(-(((X-.445)/.10)**2+((Y-.545)/.022)**2)); c=c*(1-.7*sh)[...,None]
    p,al=mon('c_captain',.445,.30,.62,0,.42,'#ffc070',False,(.40,.10)); c=over(c,p,al); c=halo(c,.36,.30,.10,'#ffb050',.35); m=fogbank(.42,.16,5,3,.8)*sm(.72,.5,Y); c=lay(c,m*.28,lin('#4a8a80')); s=sparks(90,drift(.2,-1,(.05,.05,.95,.9)),5,(.5,2.2),(2,9)); c=c+tint(np.clip(s,0,1.2),'mint',.8); finish(c,'roundback',1.1,.45,shadow='#0a2c28',vc=(.48,.5),vig=.5)
TIP=(.476,.03)
if __name__=='__main__':
    for n in sys.argv[1:]:
        if n in C: C[n](); print('painted',n)
