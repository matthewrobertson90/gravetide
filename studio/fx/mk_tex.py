import numpy as np, math, random, sys
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import gaussian_filter as gf, distance_transform_edt as edt, zoom, map_coordinates
from scipy.spatial import cKDTree
OUT='/home/claude/gravetide/assets/fx/'
def save(a,n,q=90,**k): Image.fromarray((np.clip(a,0,1)*255+.5).astype('uint8')).save(OUT+n+'.webp',quality=q,method=6,**k); import os; print(n,a.shape,os.path.getsize(OUT+n+'.webp')//1024,'KB')
rng=np.random.default_rng(5); random.seed(5)
def fnoise(n,beta,seed,lo=0,hi=1e9):
    r=np.random.default_rng(seed); f=np.fft.fftfreq(n)*n; k=np.hypot(*np.meshgrid(f,f)); k[0,0]=1; s=k**(-beta/2)*((k>=lo)&(k<=hi)); s[0,0]=0; a=np.fft.ifft2(np.fft.fft2(r.standard_normal((n,n)))*s).real; return a
def norm(a,c=2.2): a=(a-a.mean())/a.std(); return np.clip(a/(2*c)+.5,0,1)
def worley(n,cnt,seed,k=2):
    r=np.random.default_rng(seed); p=r.random((cnt,2))*n; P=np.concatenate([p+[dx*n,dy*n] for dx in(-1,0,1) for dy in(-1,0,1)]); y,x=np.mgrid[:n,:n]; d,i=cKDTree(P).query(np.stack([y.ravel()+.5,x.ravel()+.5],1),k=k); return d.reshape(n,n,k),(i%cnt).reshape(n,n,k)
def books():
    def ld(n): return np.fromfile(f'raw/{n}.raw',np.float32).reshape(-1,192,192,4)
    def pack(a,cw,ch,n,q,gain):
        H=np.clip(a[...,0]*gain,0,1)**.6; A=np.clip(a[...,2],0,1); S=np.clip(a[...,1]/np.maximum(a[...,2],.02),0,1)
        o=np.stack([H,H,S,A],-1); fr=[np.stack([np.asarray(Image.fromarray(f[...,c]).resize((cw,ch),Image.LANCZOS)) for c in range(4)],-1) for f in o]
        e=np.minimum(1,np.minimum.outer(np.minimum(np.arange(ch),np.arange(ch)[::-1]),np.minimum(np.arange(cw),np.arange(cw)[::-1]))/6.)[...,None]; fr=[f*np.concatenate([e,e,e*0+1,e],-1) for f in fr]
        save(np.concatenate([np.concatenate(fr[r*6:r*6+6],1) for r in range(6)],0),n,q)
    a=ld('explosion'); pack(a[:,8:176,12:180],192,192,'boom',84,.95)
    a=ld('smoke'); pack(a[:,14:178,14:178],160,160,'smoke',84,2.2)
    a=ld('flame'); f=a[:36].copy(); m=min(8,len(a)-36)
    for i in range(m): k=(i+.5)/m; f[i]=a[36+i]*(1-k)+f[i]*k
    fade=np.clip(np.arange(192)/70.,0,1)[None,:,None,None]**1.2; f[...,:3]*=fade; pack(f[:,:,32:160],128,192,'flame',84,1.45)
def noises():
    n=512; a=norm(fnoise(n,2.6,1),2.4); d,_=worley(n,90,3); d2,_=worley(n,420,8); w=1-np.clip((d[...,1]-d[...,0])/26,0,1); w=np.maximum(w,(1-np.clip((d2[...,1]-d2[...,0])/10,0,1))*.55)
    r=1-np.abs(norm(fnoise(n,2.9,11),2.2)*2-1); r=np.clip(r,0,1)**2.2; save(np.stack([a,w,r],-1),'noise',93)
C=128
def cell(fn,ss=4):
    n=C*ss; y,x=np.mgrid[:n,:n]; x=(x+.5)/n*2-1; y=(y+.5)/n*2-1; a=np.clip(fn(x,y,np.hypot(x,y),np.arctan2(y,x)),0,1).astype(np.float32); return np.asarray(Image.fromarray(a).resize((C,C),Image.BOX))
def draw(fn,blur=.6,ss=4):
    n=C*ss; im=Image.new('L',(n,n)); fn(ImageDraw.Draw(im),n); a=np.asarray(im,np.float32)/255; a=np.maximum(a,gf(a,2.2*ss)*.0); return np.clip(gf(np.asarray(Image.fromarray(a).resize((C,C),Image.BOX)),blur),0,1)
def L(d,n,pts,w): 
    q=[(n/2+x*n/2,n/2+y*n/2) for x,y in pts]; d.line(q,fill=255,width=int(w*n/2),joint='curve'); r=w*n/4
    for x,y in q: d.ellipse([x-r,y-r,x+r,y+r],fill=255)
def arc(d,n,cx,cy,r,a0,a1,w): L(d,n,[(cx+math.cos(a)*r,cy+math.sin(a)*r) for a in np.linspace(a0,a1,40)],w)
def runes():
    R=[]
    def g1(d,n): L(d,n,[(0,-.8),(0,.8)],.12); arc(d,n,0,-.2,.42,-.3,3.45,.11); L(d,n,[(-.35,.62),(.35,.62)],.1)
    def g2(d,n): L(d,n,[(-.55,.7),(0,-.75),(.55,.7)],.12); L(d,n,[(-.3,.1),(.3,.1)],.1); L(d,n,[(0,.1),(0,.55)],.1)
    def g3(d,n): arc(d,n,0,0,.6,.6,5.6,.12); L(d,n,[(0,-.25),(0,.25)],.12); L(d,n,[(.3,-.7),(.62,-.2)],.1)
    def g4(d,n): L(d,n,[(-.5,-.7),(.5,-.1),(-.5,.35),(.45,.75)],.12); L(d,n,[(-.5,-.7),(-.5,.35)],.1)
    def g5(d,n): L(d,n,[(0,-.8),(.5,-.2),(0,.4),(-.5,-.2),(0,-.8)],.11); L(d,n,[(0,.4),(0,.82)],.12); L(d,n,[(-.3,.66),(.3,.66)],.1)
    def g6(d,n): [arc(d,n,-.36+.0*i,-.45+i*.45,.36,3.3,6.2,.11) or arc(d,n,.36,-.45+i*.45,.36,.15,3.0,.11) for i in range(3)]
    def g7(d,n): L(d,n,[(-.3,-.8),(-.3,.8)],.12); L(d,n,[(-.3,-.5),(.45,-.75)],.11); L(d,n,[(-.3,-.05),(.45,-.3)],.11); L(d,n,[(-.3,.4),(.3,.75)],.1)
    def g8(d,n): arc(d,n,0,-.3,.36,0,6.3,.11); L(d,n,[(0,.06),(0,.82)],.12); L(d,n,[(-.42,.3),(0,.55),(.42,.3)],.1); L(d,n,[(-.07,-.3),(.07,-.3)],.13)
    return [draw(g,.7) for g in (g1,g2,g3,g4,g5,g6,g7,g8)]
def atlas():
    N1=norm(fnoise(512,2.4,21)); N2=norm(fnoise(512,1.6,22)); d,_=worley(512,60,23)
    cs=[]; A=cs.append
    A(cell(lambda x,y,r,a:np.clip(np.exp(-r*r*5.2)-np.exp(-5.2),0,1)))
    A(cell(lambda x,y,r,a:np.clip(1.25*np.exp(-r*r*26)+.45*np.exp(-r*r*6)-.45*np.exp(-6),0,1)))
    A(cell(lambda x,y,r,a:np.exp(-(y/np.maximum(.012,.17*(1-np.abs(x))**1.0*(.35+.65*(x+1)/2)))**2)*np.clip((1-np.abs(x))*2.2,0,1)*np.clip((x+1)/1.4,0,1)))
    A(cell(lambda x,y,r,a:np.clip(np.exp(-r*r*34)*1.3+.95*np.exp(-np.abs(x*y)*130-r*2.1)*(1-r)+.4*np.exp(-np.abs((x-y)*(x+y))*110-r*4.4)*(1-r),0,1)*(r<1)))
    A(cell(lambda x,y,r,a:np.exp(-(y/.035)**2)*np.clip(1-np.abs(x),0,1)**2.2+np.exp(-r*r*60)*.8))
    A(cell(lambda x,y,r,a:np.clip((.62+.1*np.sin(a*3+1)+.08*np.sin(a*5)-r)*3.5,0,1)*(.55+.45*np.exp(-r*r*5))))
    A(cell(lambda x,y,r,a:np.clip(1-r,0,1)**1.1*np.clip(N1*1.8-.35,0,1)*1.1))
    A(cell(lambda x,y,r,a:np.clip((.62*(1-np.clip(y*-1,0,1))**.8*(y>-1)-np.hypot(x*1.35,np.where(y>.2,(y-.2),0)))*7,0,1)*np.clip((y+.95)*3,0,1)*(.55+.45*np.exp(-((x+.12)**2+(y-.3)**2)*14)+.25*(np.hypot(x,y-.25)>.4))))
    def flake(d,n):
        for i in range(6):
            t=i*math.pi/3; c,s=math.cos(t),math.sin(t); L(d,n,[(0,0),(c*.85,s*.85)],.055)
            for r,l in((.32,.2),(.52,.24),(.7,.14)):
                for e in(-1,1): L(d,n,[(c*r,s*r),(c*r+math.cos(t+e*1.05)*l,s*r+math.sin(t+e*1.05)*l)],.045)
    A(draw(flake,.5))
    A(cell(lambda x,y,r,a:np.clip((.34-r)*8,0,1)*.9+np.exp(-(r-.05)**2*9)*.4*(1-r)*(1+.7*np.sin(a*17))))
    A(cell(lambda x,y,r,a:(np.exp(-((r-.78)/.055)**2)*(.55+.45*np.sin(a-2.4))+np.exp(-((x+.32)**2+(y+.36)**2)*60)+.1*(r<.78))))
    A(cell(lambda x,y,r,a:np.clip((.5-np.abs(y+.25*np.sin(x*3))-.42*x*x*1.5)*5,0,1)*(np.abs(x)<.93)*(.5+.5*N1)))
    A(cell(lambda x,y,r,a:np.exp(-((r-.8)/.045)**2)+.35*np.exp(-((r-.74)/.12)**2)))
    A(cell(lambda x,y,r,a:np.exp(-((r-.68)/.13)**2)*np.clip(N2*2-.3,0,1)*(r<.99)))
    A(cell(lambda x,y,r,a:np.clip(np.minimum(np.minimum(x*1.7+y*.5+.62,-x*1.1+y*.42+.6),-y*1.2+.7+x*.15)*9,0,1)*(.45+.55*(x*.9+y*.2>-.1))))
    A(cell(lambda x,y,r,a:np.exp(-(x/.42)**2*(1.2+.5*y))*np.clip((1-np.abs(y))*1.4,0,1)**1.3*(1-np.abs(x))))
    cs+=runes()
    def eye(d,n):
        L(d,n,[(-.92,0)]+[(math.cos(t)*.92,-math.sin(t)*.5*abs(math.sin(t))**.3) for t in np.linspace(math.pi,0,30)],.08); L(d,n,[(math.cos(t)*.92,math.sin(t)*.5*abs(math.sin(t))**.3) for t in np.linspace(math.pi,0,30)],.08); arc(d,n,0,0,.32,0,6.3,.09); d.polygon([(n*.5,n*.37),(n*.545,n*.5),(n*.5,n*.63),(n*.455,n*.5)],fill=255)
        for i in range(7): t=math.pi*(1.15+i*.7/6); L(d,n,[(math.cos(t)*.72,math.sin(t)*.66),(math.cos(t)*.9,math.sin(t)*.92)],.06)
    A(draw(eye,.6))
    A(cell(lambda x,y,r,a:np.clip((1-r)*1.2,0,1)*np.maximum(np.abs(np.sin(a*5.5+.6*np.sin(a*4)))**26,.7*np.abs(np.sin(a*8+2+.5*np.sin(a*3)))**30*(r<.75))+np.exp(-r*r*26))) #25 impact star
    ry=np.random.default_rng(77); am=ry.random(40)**2.2; aw=ry.random(40)*60+90; at=ry.random(40)*2*np.pi-np.pi
    A(cell(lambda x,y,r,a:np.exp(-r*r*20)+sum(k*np.exp(-(np.angle(np.exp(1j*(a-t)))**2)*w*(.25+r*3))*np.clip(1-r/(.45+.55*k),0,1)**1.4 for k,w,t in zip(am,aw,at)),2)) #26 burst rays
    A(cell(lambda x,y,r,a:np.exp(-((r-(.25+.12*(a+np.pi)))/.07)**2)*np.clip((a+np.pi)/3,0,1)*np.clip((np.pi-a)*2,0,1))) #27 curl
    A(cell(lambda x,y,r,a:sum(np.exp(-((y+x*x*.35-.12-o)/(.05*np.clip(1-x*x,0.02,1)))**2)*np.clip(1-np.abs(x),0,1) for o in(-.42,0,.42)))) #28 claw
    A(cell(lambda x,y,r,a:np.exp(-(x/.05)**2)*np.clip(1-np.abs(y),0,1)*.9)) #29 rain
    A(cell(lambda x,y,r,a:np.clip((.8-np.hypot(x,y*1.05))*6,0,1)*(.35+.65*np.clip(-x*.6-y*.8+.35,0,1))*(.75+.4*(N1-.5)))) #30 bead (lit ball)
    A(cell(lambda x,y,r,a:np.clip(1-np.abs(y)*(1.3+x),0,1)**2*np.clip(1-np.abs(x),0,1)*np.clip(N1*1.6-.2,0,1))) #31 streak smoke
    for s in range(4): n=norm(fnoise(512,3.7,40+s)); A(cell(lambda x,y,r,a:np.clip(1-r*1.02,0,1)**1.2*np.clip(n*1.9-.35,0,1))) #32-35 fog
    while len(cs)<64: A(np.zeros((C,C)))
    a=np.concatenate([np.concatenate(cs[r*8:r*8+8],1) for r in range(8)],0)
    e=np.minimum(np.arange(C),np.arange(C)[::-1]); e=np.clip(e/3,0,1); e=np.tile(e,8); a=a*np.minimum.outer(e,e); print(a.max(),len(cs)); save(np.stack([a,a,a],-1),'atlas',92)
D=384; S2=2
def rings(p): return p
class Dec:
    def __init__(s): s.n=D*S2; s.m=Image.new('L',(s.n,s.n)); s.g=Image.new('L',(s.n,s.n)); s.dm=ImageDraw.Draw(s.m); s.dg=ImageDraw.Draw(s.g)
    def out(s,rev=None,bm=1.2,bg=.8,mask=None,glow=None):
        m=np.asarray(s.m,np.float32)/255 if mask is None else mask; g=np.asarray(s.g,np.float32)/255 if glow is None else glow; m=gf(m,bm);g=gf(g,bg)
        y,x=np.mgrid[:s.n,:s.n]; r=np.hypot(x-s.n/2,y-s.n/2)/(s.n/2); rev=r if rev is None else rev; e=np.clip((1-r)*8,0,1)
        return np.stack([np.asarray(Image.fromarray((c).astype(np.float32)).resize((D,D),Image.BOX)) for c in (m*e,g*e,np.clip(rev,0,1))],-1)
def decals():
    n=D*S2; y,x=np.mgrid[:n,:n]; X=(x+.5)/n*2-1; Y=(y+.5)/n*2-1; r=np.hypot(X,Y); th=np.arctan2(Y,X); Nz=[zoom(norm(fnoise(256,b,60+i)),n/256,order=1) for i,b in enumerate((2.4,1.8,2.8))]; o=[]
    # 0 crack
    c=Dec(); random.seed(3)
    def walk(px,py,a,w,l,dep):
        while l>0 and w>.6 and math.hypot(px-n/2,py-n/2)<n*.49:
            s=random.uniform(9,26); a+=random.gauss(0,.33); qx,qy=px+math.cos(a)*s,py+math.sin(a)*s; c.dm.line([px,py,qx,qy],fill=255,width=max(1,int(w*2.1))); c.dg.line([px,py,qx,qy],fill=255,width=max(1,int(w*.95))); c.dm.ellipse([qx-w,qy-w,qx+w,qy+w],fill=255); px,py=qx,qy; l-=s; w*=.966
            if random.random()<.2 and dep<4: walk(px,py,a+random.choice((-1,1))*random.uniform(.45,1.15),w*.66,l*.6,dep+1)
    for i in range(9): a=i/9*6.283+random.uniform(-.25,.25); walk(n/2,n/2,a,random.uniform(6,10.5),n*random.uniform(.36,.52),0)
    m=np.asarray(c.m,np.float32)/255; soft=np.clip(gf(m,11)*1.9,0,1)*.85; o.append(c.out(mask=np.maximum(m,soft*(Nz[1]*.8+.5)),glow=(np.asarray(c.g,np.float32)/255)*(.35+.9*Nz[1])*np.clip(1.15-r,0,1)))
    # 1 scorch
    f=np.clip((1.02-r-(Nz[0]-.5)*.9-(np.sin(th*7+Nz[2]*9)*.05))*2.4,0,1); d,_=worley(n//2,190,9); v=1-np.clip((d[...,1]-d[...,0])/7,0,1); v=zoom(v,2,order=1); o.append(Dec().out(mask=f*(.7+.3*Nz[1]),glow=v*np.clip(f*1.3-.2,0,1)*np.clip(Nz[1]*2.2-.6,0,1)))
    # 2 frost ferns
    c=Dec(); random.seed(8)
    def fern(px,py,a,l,w,dep):
        k=max(3,int(l/(13 if dep==0 else 10))); s=l/k
        for i in range(k):
            a+=random.gauss(0,.035); qx,qy=px+math.cos(a)*s,py+math.sin(a)*s; ww=w*(1-i/k*.75); c.dm.line([px,py,qx,qy],fill=235,width=max(1,int(ww*1.8))); c.dg.line([px,py,qx,qy],fill=255,width=max(1,int(ww*.8))); px,py=qx,qy
            if dep<2 and i>0:
                for e in(-1,1):
                    if random.random()<.92: fern(px,py,a+e*1.047,l*(.42 if dep==0 else .3)*(1-i/k*.8)*random.uniform(.7,1.1),w*.55,dep+1)
    for i in range(11): fern(n/2,n/2,i/11*6.283+random.uniform(-.15,.15),n*random.uniform(.33,.48),5,0)
    m=np.asarray(c.m,np.float32)/255; sheet=np.clip((.93-r-(Nz[0]-.5)*.6)*2.2,0,1)*(.28+.35*Nz[1]); o.append(c.out(mask=np.maximum(m*.9,sheet),bm=.8))
    # 3 rot pool
    d,i=worley(n,46,17); R=np.random.default_rng(4).random(46)*26+12; blob=np.clip((R[i[...,0]]-d[...,0])/4,0,1); rim=np.exp(-((d[...,0]-R[i[...,0]])/2.6)**2); f=np.clip((.9-r-(Nz[0]-.5)*.8)*3.2,0,1); edge=np.exp(-((f-.45)/.2)**2); o.append(Dec().out(mask=f,glow=np.clip(rim*f*.9+edge*.7+blob*.25*f,0,1)*(.4+.8*Nz[1])))
    # 4,5,6 sigils
    RU=[Image.fromarray((np.kron(g,np.ones((1,1)))*255).astype('uint8')) for g in runes()]
    def circ(c,rr,w,a0=0,a1=360): 
        R_=rr*n/2
        for D_,k in((c.dm,2.2),(c.dg,1)): D_.arc([n/2-R_,n/2-R_,n/2+R_,n/2+R_],a0,a1,fill=255,width=max(1,int(w*k)))
    def ln(c,p,w):
        q=[(n/2+a*n/2,n/2+b*n/2) for a,b in p]
        for D_,k in((c.dm,2.2),(c.dg,1)): D_.line(q,fill=255,width=max(1,int(w*k)),joint='curve')
    def ring_runes(c,rr,k,sz,off=0):
        for i in range(k):
            t=i/k*6.283+off; g=RU[(i*3+off_i)%8].resize((sz,sz),Image.LANCZOS).rotate(-math.degrees(t)-90,resample=Image.BICUBIC,expand=True); p=(int(n/2+math.cos(t)*rr*n/2-g.width/2),int(n/2+math.sin(t)*rr*n/2-g.height/2)); c.g.paste(255,p,g); c.m.paste(255,p,g)
    off_i=0; c=Dec(); circ(c,.94,5); circ(c,.9,2); circ(c,.68,4); circ(c,.3,3); ring_runes(c,.79,14,74)
    for i in range(7): t=i/7*6.283-1.571; u=(i+3)/7*6.283-1.571; ln(c,[(math.cos(t)*.67,math.sin(t)*.67),(math.cos(u)*.67,math.sin(u)*.67)],3)
    for i in range(56): t=i/56*6.283; ln(c,[(math.cos(t)*.9,math.sin(t)*.9),(math.cos(t)*(.93 if i%4 else .985),math.sin(t)*(.93 if i%4 else .985))],2)
    wear=.35+.75*np.clip(Nz[1]*1.8-.2,0,1); g=np.asarray(c.g,np.float32)/255*wear; o.append(c.out(rev=(th/6.283+.5),glow=g))
    off_i=2; c=Dec(); circ(c,.95,4); circ(c,.62,3); ring_runes(c,.79,9,96,.35); e=[(math.cos(t)*.6,-math.sin(t)*.34*abs(math.sin(t))**.25) for t in np.linspace(math.pi,0,50)]; ln(c,e,6); ln(c,[(a,-b) for a,b in e],6); circ(c,.23,6); circ(c,.14,3); ln(c,[(0,-.2),(.055,0),(0,.2),(-.055,0),(0,-.2)],5)
    for i in range(9): t=i/9*6.283+.0; ln(c,[(math.cos(t)*.62,math.sin(t)*.62),(math.cos(t+.35)*.9,math.sin(t+.35)*.9)],2.5)
    g=np.asarray(c.g,np.float32)/255*wear; o.append(c.out(rev=r,glow=g))
    off_i=5; c=Dec(); circ(c,.95,7); circ(c,.88,2); circ(c,.5,3); ring_runes(c,.7,8,104,.39)
    for k in range(3): 
        for q in range(3): ln(c,[(-.42+t*.84,-.2+q*.2+.07*math.sin(t*9.4+q*1.3)) for t in np.linspace(.06+.05*abs(q-1),.94-.05*abs(q-1),40)],5)
    for i in range(8): t=i/8*6.283; ln(c,[(math.cos(t)*.5,math.sin(t)*.5),(math.cos(t)*.88,math.sin(t)*.88)],3)
    g=np.asarray(c.g,np.float32)/255*wear; o.append(c.out(rev=r,glow=g))
    # 7 lichtenberg
    c=Dec(); random.seed(12)
    def li(px,py,a,w,l,dep):
        while l>0 and math.hypot(px-n/2,py-n/2)<n*.49:
            s=random.uniform(6,17); b=a+random.gauss(0,.62); a=a*.8+b*.2; qx,qy=px+math.cos(b)*s,py+math.sin(b)*s; c.dm.line([px,py,qx,qy],fill=int(120+90*min(1,w/3)),width=max(1,int(w*2.6))); c.dg.line([px,py,qx,qy],fill=255,width=max(1,int(w))); px,py=qx,qy; l-=s; w*=.975
            if random.random()<.3 and dep<5: li(px,py,a+random.choice((-1,1))*random.uniform(.3,1),w*.62,l*.65,dep+1)
    for i in range(8): li(n/2,n/2,i/8*6.283+random.uniform(-.3,.3),random.uniform(3,5),n*random.uniform(.32,.52),0)
    m=np.asarray(c.m,np.float32)/255; o.append(c.out(mask=np.maximum(m*.8,np.clip(gf(m,8),0,1)*.7)))
    # 8 foam ring
    d,_=worley(n,700,33); v=1-np.clip((d[...,1]-d[...,0])/6,0,1); f=np.exp(-((r-.72-(Nz[0]-.5)*.22)/.15)**2); o.append(Dec().out(mask=f*(.4+.6*v),glow=f*v))
    save(np.concatenate([np.concatenate(o[i*3:i*3+3],1) for i in range(3)],0),'decal',90)
if __name__=='__main__':
    for f in sys.argv[1:]: globals()[f]()
