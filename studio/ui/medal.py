"""Atlas medallions: a cast ring round a tiny scene. Uses the real battlefield art when it exists."""
from relief import *
from parts import rad, bd, finish
import os
BIO='/home/claude/gravetide/assets/bio/'
B=[('#1d5a5c','#9fd5b9','#2c6f69','#123c3c'),('#5a1f2a','#ff8a52','#7c2f33','#2b1014'),('#1c3566','#8fc0ec','#294c80','#101f3f'),('#3a2158','#c88cc2','#4d2f6e','#1c0f2c'),('#7b5b4a','#ffe0ae','#a07f62','#47332a'),('#0f4a6b','#9ffaf4','#1c6d86','#092b40')]
def scene(i,N):
    p=BIO+('title' if i==9 else str(i))+'.webp'
    if os.path.exists(p):
        im=Image.open(p).convert('RGB'); w,h=im.size; k=int(h*(.62 if i==9 else .5)); cx=int(w*{0:.27,9:.52}.get(i,.5)); im=im.crop((cx-k//2,int(h*.02),cx+k//2,int(h*.02)+k)).resize((N,N),Image.LANCZOS); a=(np.asarray(im)/255.).astype(np.float32); lo,hi=np.percentile(a.mean(-1),(3,97)); a=np.clip((a-lo)/(hi-lo+.02),0,1); g=a.mean(-1,keepdims=True); a=np.clip(g+(a-g)*.72,0,1); y,x=np.mgrid[0:N,0:N]/N; return a**1.9*1.05*lerp(1.1,.55,ss(.5,1,y))[...,None]
    x,y=grid(N,N); u,v=x/N,y/N; s0,s1,far,mid=[hexc(c)**2.2 for c in B[i]]; c=lerp(s0,s1,ss(0,.6,v)[...,None]); r=np.random.RandomState(i); n=fbm(N,N,N/3,5,i); c=c*(.7+.6*n[...,None]); mx,my=.62,.30; dm=np.hypot(u-mx,v-my); c+=np.array([1,.95,.85])*(ss(.12,.10,dm)*.9+np.exp(-dm*7)*.35)[...,None]
    def ridge(b,a,col,sc,sd): 
        nonlocal c; q=b-fbm(N,N,N*sc,4,sd)[N//2]*a; m=ss(-.004,.004,v-q[None,:]); c=lerp(c,col*(1.1-.5*np.clip((v-q[None,:])*3,0,1))[...,None],m[...,None])
    ridge(.60,.22,lerp(far,s1,.35),.5,i+3)
    im=Image.new('L',(N*2,N*2)); d=ImageDraw.Draw(im); X=lambda a,b:(a*N*2,b*N*2)
    if i==0:  # masts and reeds
        for a,t in ((.3,.2),(.42,.3)): d.line([X(a,.75),X(a+.03,t)],fill=255,width=9); d.line([X(a-.09,t+.12),X(a+.13,t+.08)],fill=255,width=5)
        for k in range(16): a=.05+k*.06; d.line([X(a,.85),X(a+.02*np.sin(k),.62-.05*(k%3))],fill=255,width=4)
    if i==1: [d.polygon([X(a,.8),X(a+.05,t),X(a+.10,t),X(a+.16,.8)],fill=255) for a,t in ((.16,.26),(.36,.42),(.66,.34))]
    if i==2:
        for a in (.12,.34,.56,.78): d.rectangle([*X(a,.3),*X(a+.05,.85)],fill=255)
        for a in (.12,.34,.56): d.arc([*X(a+.0,.2),*X(a+.27,.55)],180,360,fill=255,width=16)
    if i==3:
        for a,t,l in ((.24,.2,-1),(.52,.3,1),(.76,.22,-1)): d.line([X(a,.85),X(a+.03*l,.5),X(a,t)],fill=255,width=20); [d.line([X(a+.02*l,.5-k*.08),X(a+(.12*(-1)**k),.38-k*.08)],fill=255,width=8) for k in range(3)]
    if i==4: [d.arc([*X(a,.22+.05*k),*X(a+.42,1.05)],180,275,fill=255,width=17-2*k) for k,a in enumerate((.14,.3,.46,.6))]
    if i==5: [d.polygon([X(a,.85),X(a+l,t),X(a+.12,.85)],fill=255) for a,t,l in ((.12,.32,.02),(.24,.2,.1),(.42,.38,.02),(.62,.25,.08),(.74,.42,.1))]
    m=np.asarray(im.resize((N,N),Image.LANCZOS))/255.; c=lerp(c,mid*(1.2+.5*(1-v))[...,None],m[...,None]); c+=s1*(np.clip(m-np.roll(m,3,1),0,1)*.6)[...,None]
    ridge(.74,.06,mid*1.1,.6,i+8); w=ss(.76,.78,v)*np.clip(np.sin(v*N*.6+fbm(N,N,N/6,3,2)*9),0,1)**4*np.exp(-np.abs(u-mx)*4); c+=s1*w[...,None]*.7; return c
def medal(name,i,N0,S,kind,base,pat,size):
    N=N0*S; x,y,d,th=rad(N); R={'map':17,'gate':23,'tide':33}[kind]*S; H=dome(d-(R+3*S),3*S,3.6*S)+dome(d-(R+.2*S),1*S,1.6*S); a=ss(R-.8*S,R-.3*S,d)*(1-ss(R+6*S,R+6.3*S,d)); pt=np.zeros_like(H)
    def ray(a0,qs,rs,w=0.): nonlocal pt; pt=np.maximum(pt,stroke(x,y,[(N/2+np.cos(a0+w*k)*q*S,N/2+np.sin(a0+w*k)*q*S) for k,q in enumerate(qs)],[r*S for r in rs],1.1))
    Rr=R/S
    if kind=='map':
        for k in range(16): a0=k*np.pi/8; q=np.hypot(x-N/2-np.cos(a0)*(R+3*S),y-N/2-np.sin(a0)*(R+3*S)); pt=np.maximum(pt,np.where(q<1.*S,3.2*S+dome(q,1*S,1.2*S),0))
    if kind=='gate':
        for k in range(8): ray(k*np.pi/4,(Rr+3,Rr+7,Rr+12),(4,2.6,.3)); 
        for k in range(16): a0=(k+.5)*np.pi/8; q=np.hypot(x-N/2-np.cos(a0)*(R+3*S),y-N/2-np.sin(a0)*(R+3*S)); pt=np.maximum(pt,np.where(q<1.2*S,3.2*S+dome(q,1.2*S,1.4*S),0))
    if kind=='tide':
        for k in range(10): ray(k*np.pi/5-np.pi/2,(Rr+1,Rr+7,Rr+12,Rr+15),(5.5,4.6,2.6,.3),.13)
    H=np.maximum(H,pt); a=np.maximum(a,ss(.2*S,.6*S,pt)*(d>R-.6*S)); bm=np.zeros((N,N),bool); r=np.random.RandomState(i+3)
    for k in range({'map':5,'gate':8,'tide':16}[kind]): aa=.6+r.rand()*1.4; bm|=barnacle(H,x,y,N/2+np.cos(aa)*(R+3*S),N/2+np.sin(aa)*(R+3*S),(1+r.rand()*1.3)*S,1,k)
    c=metal(H,base,pat,i*3+1,noise_s=70); c=np.where((bm&(a>.5))[...,None],matte(H,np.array([.62,.64,.55]),seed=5),c)
    sc=scene(i,int(2*R+4)); q=np.zeros((N,N,3),np.float32); o=(N-sc.shape[0])//2; q[o:o+sc.shape[0],o:o+sc.shape[0]]=sc; rr=np.clip(d/R,0,1); q*=(1-.8*ss(.55,1,rr))[...,None]; X=(x-N/2)/R; Y=(y-N/2)/R; q+=np.array([1,.97,.9])*(np.exp(-(((X+.3)/.4)**2+((Y+.62)/.16)**2))*.35)[...,None]
    s=np.roll(gf(a,2*S)*.8,(int(S*.8),int(S*.5)),(0,1)); C,A=over(q,(d<R)*1.,np.zeros_like(c),s); C,A=over(C,A,c,a); save(name,C,A,size,q=88)
if __name__=='__main__':
    for i in range(6): medal(f'med_{i}',i,50,5,'map',GOLD,.45,(150,150))
    for i in range(6): medal(f'gate_{i}',i,78,4,'gate',GOLD*np.array([1.05,.85,.7]),.3,(234,234))
    medal('med_tide',9 if os.path.exists(BIO+'title.webp') else 3,100,4,'tide',SILVER*np.array([.85,.7,1.]),.3,(300,300))
