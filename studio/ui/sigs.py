"""Five signature medallions: a cast disc with one bold object each, plus a crate stamp for hidden cards."""
from relief import *
from parts import rad, bd
S=5; N=52*S
def st(x,y,p,r,h=1.): return stroke(x,y,[(N/2+a*S,N/2+b*S) for a,b in p],[q*S for q in (r if np.ndim(r) else [r]*len(p))],h)
def poly(p): return sd_poly(N,N,[(N/2+a*S,N/2+b*S) for a,b in p])
def medal(name,draw,base,pat,back,seed):
    x,y,d,th=rad(N); H=dome(d-21.6*S,2.7*S,3.2*S)+dome(d-18*S,.9*S,1.3*S); 
    for k in range(20): a0=k*np.pi/10; q=np.hypot(x-N/2-np.cos(a0)*21.6*S,y-N/2-np.sin(a0)*21.6*S); H=np.maximum(H,np.where(q<1.1*S,3*S+dome(q,1.1*S,1.2*S),0))
    a=1-ss(24.2*S,24.5*S,d); inner=d<17.4*S; n=fbm(N,N,70,5,seed); nn=normals(gf(n*9,.8)); O,cols=draw(x,y,d); org=(O>.3*S)&inner; H=np.where(org,2*S+O,H); c=metal(H,base,pat,seed,rough=.3,noise_s=60)
    bk=(diff(nn)*.7+.25)*hexc(back)**2.2*(1.5-1.1*np.clip(d/(17.4*S),0,1))[...,None]*np.clip(1-gf(org.astype(np.float32),1.6*S)*.75,.2,1)[...,None]*np.clip(1-gf((~inner).astype(np.float32),2*S)*1.2,.2,1)[...,None]; c=np.where((inner&~org)[...,None],bk,c)
    for m,fn in cols: c=np.where((m&inner)[...,None],fn(H),c)
    bd(H,a,c,name,(156,156),4)
glow=lambda col,k=1.5:(lambda H:np.zeros(H.shape+(3,))+hexc(col)**2.2*k)
def lantern(x,y,d):
    H=st(x,y,[(0,-16),(0,-11)],1.4); H=np.maximum(H,st(x,y,[(-5,-9),(0,-13),(5,-9)],1.5)); cap=poly([(-7,-8),(7,-8),(9,-4),(-9,-4)]); H=np.where(cap<0,2*S+bevel(cap,2*S,2*S),H); base=poly([(-8,10),(8,10),(9.5,14),(-9.5,14)]); H=np.where(base<0,2*S+bevel(base,2*S,2*S),H)
    for q in (-7.4,7.4): H=np.maximum(H,st(x,y,[(q,-4),(q*1.06,3),(q,10)],1.4,1.4))
    X,Y=(x-N/2)/S,(y-N/2)/S; g=(np.abs(X)<6.6)&(Y>-4)&(Y<10); fl=((X/3.0)**2+((Y-4)/(6-(Y<4)*-.6))**2<1)&(Y>-3); H=np.where(g&(H<1*S),1*S,H); f2=((X/1.5)**2+((Y-5.4)/3.2)**2)<1
    return H,[(g&(H<=1.05*S),lambda H:(hexc('#ff8a2a')**2.2)*np.clip(1.5-np.hypot(X/9,(Y-4)/9),.1,2)[...,None]),(fl,glow('#ffc04a',1.8)),(f2,glow('#fff3c8',2.2))]
def thunder(x,y,d):
    H=np.zeros_like(x)
    for a,b,r in ((-7,-5,5.4),(0,-8.4,6.4),(7,-5,5.2),(-2,-3,5),(4,-3,5)): q=np.hypot(x-N/2-a*S,y-N/2-b*S); H=np.maximum(H,np.where(q<r*S,1.6*S+dome(q,r*S,r*.7*S),0))
    b=poly([(2,-3),(-6,7),(-1,7),(-4,16),(7,4),(1.6,4),(6,-3)]); H=np.where(b<0,6*S+bevel(b,2.4*S,2.6*S),H); return H,[(b<-.5*S,lambda H:matte(H,hexc('#ffd23a')**2.2*2.,gloss=.9))]
def slate(x,y,d):
    b=poly([(-13,-11),(13,-11),(13,11),(-13,11)]); H=np.where(b<0,2*S+bevel(b,2*S,2.4*S),0); f=b<-2.6*S; H=np.where(f,2.2*S,H); r=np.random.RandomState(3); C=np.zeros_like(x)
    for k in range(4): q=-7.4+4.4*k; C=np.maximum(C,st(x,y,[(q+r.rand(),-6.4),(q-.6+r.rand(),0),(q+r.rand(),6.4)],[.8,1.,.7]))
    C=np.maximum(C,st(x,y,[(-10,5),(0,-.6),(9.6,-5.6)],[.8,1.1,.8])); g=fbm(N,N,5*S,3,8); ch=(C>.25*S)&(g>.3); return H,[(f,lambda H:matte(H,hexc('#22343a')**2.2*1.1,gloss=.1)),(f&ch,lambda H:matte(H,np.array([.95,.95,.88]),gloss=.0))]
def crate(x,y,d):
    b=poly([(-12,-8),(12,-8),(12,12),(-12,12)]); H=np.where(b<0,2*S+bevel(b,1.4*S,1.4*S),0); Y=(y-N/2)/S; X=(x-N/2)/S; pl=(b<-1*S)&(np.abs(((Y+8)%5)-0)<.5); H=np.where(pl,1.8*S,H)
    for q in (-9.6,9.6): H=np.where((np.abs(X-q)<2)&(b<0),4.8*S,H)
    l=poly([(-13,-14),(12,-9.5),(12,-6.6),(-13,-11)]); H=np.where(l<0,5*S+bevel(l,1.4*S,1.6*S),H); gl=(b<0)&(Y<-6.4)&(H<4*S)&(l>0); q=np.hypot(X,Y-3); eye=((X/5.4)**2+((Y-3)/3)**2)<1; return H,[((b<0)&(H<4.9*S),lambda H:matte(H,hexc('#8a6238')**2.2*1.4,gloss=.3)),(l<0,lambda H:matte(H,hexc('#a2784a')**2.2*1.5,gloss=.3)),(gl,glow('#a8ff5a',1.6)),(eye&(q>1.7),glow('#9be36b',1.3))]
def candle(x,y,d):
    H=np.zeros_like(x); C=[]; X,Y=(x-N/2)/S,(y-N/2)/S; wax=np.zeros_like(x,bool); fl=np.zeros_like(wax); co=np.zeros_like(wax)
    for q,t,w in ((-8.4,3,3),(8.2,1,3),(0,-5,3.8)): m=(np.abs(X-q)<w)&(Y>t+np.sin(X*2)*.5)&(Y<13); H=np.where(m,2*S+w*S*np.sqrt(np.clip(1-((X-q)/w)**2,0,1)),H); wax|=m; f=(((X-q)/1.9)**2+((Y-(t-4))/3.8)**2)<1; fl|=f; co|=(((X-q)/.9)**2+((Y-(t-3.2))/2)**2)<1
    b=poly([(-13,12),(13,12),(11,15),(-11,15)]); H=np.where(b<0,3*S+bevel(b,1.4*S,1.6*S),H); H=np.where(fl,1.4*S,H); return H,[(wax&(b>0),lambda H:matte(H,hexc('#e9dfc4')**2.2*1.2,gloss=.4)),(fl,glow('#b48cff',1.7)),(co,glow('#f4ecff',2.2))]
for n,f,b,p,k,s in (('pyre',lantern,GOLD,.35,'#3a1810',3),('storm',thunder,SILVER*np.array([.95,.9,.75]),.35,'#1b2f4c',5),('reaver',slate,IRON*1.2,.4,'#3a1416',7),('stalker',crate,BRONZE*1.1,.55,'#16301c',9),('binder',candle,SILVER*np.array([.86,.78,.95]),.3,'#231a3e',11)): medal('sig_'+n,f,b,p,k,s)
