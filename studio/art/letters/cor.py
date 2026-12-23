import sys; sys.path.insert(0,'/home/claude/studio/cards')
import numpy as np,cv2,math
from paint import fbm,warp,sm
N=768; yy,xx=np.mgrid[0:N,0:N].astype(np.float32); X=xx/N; Y=yy/N
n,qx,qy=warp(X,Y,3.0,.55,6,4); f=np.full((N,N),-9.,np.float32); r=np.random.default_rng(5)
def blob(x,y,R): 
    global f; d=np.hypot(X-x+.05*qx,Y-y+.05*qy); f=np.maximum(f,1-d/R)
for x,y,R in((.35,.64,.20),(.47,.58,.12),(.66,.32,.10),(.30,.48,.09),(.55,.70,.10),(.72,.43,.06),(.62,.56,.05)): blob(x,y,R)
# veins that feel their way across the paper
v=np.zeros((N,N),np.float32)
def vein(x,y,a,l,w,dep=0):
    for i in range(int(l*N/3)):
        a+=r.normal(0,.16); x2,y2=x+math.cos(a)*3/N,y+math.sin(a)*3/N; k=w*(1-i/(l*N/3))**.7; cv2.line(v,(int(x*N*8),int(y*N*8)),(int(x2*N*8),int(y2*N*8)),1.,max(1,int(k)),cv2.LINE_AA,3); x,y=x2,y2
        if dep<3 and r.random()<.022: vein(x,y,a+r.choice([-1,1])*r.uniform(.5,1.1),l*.5*(1-i/(l*N/3)),k*.6,dep+1)
        if not(.13<x<.87 and .13<y<.87): break
for a in np.linspace(-2.9,1.2,9): vein(.37+.1*math.cos(a),.62+.1*math.sin(a),a,r.uniform(.25,.5),r.uniform(6,10))
for a in np.linspace(1.4,4.2,5): vein(.66,.30,a,r.uniform(.15,.32),6)
f=f+1.0*n+.35*fbm(X*22,Y*22,1.,4,8); body=sm(.12,.30,f); halo=sm(-.35,.12,f)*.42; va=cv2.GaussianBlur(v,(0,0),1.2); vh=cv2.GaussianBlur(v,(0,0),9)
dm=1-sm(.36,.46,np.maximum(np.abs(X-.5),np.abs(Y-.5))+.03*n); A=np.clip(np.maximum(np.maximum(body*.93,halo),np.maximum(va*.9,np.clip(vh*1.3,0,.45)))*dm,0,1)
h=cv2.GaussianBlur(np.clip(f*1.4+.18*n,0,1).astype(np.float32),(0,0),5)*body+va*.05; gy,gx=np.gradient(h*26); nz=1/np.sqrt(gx**2+gy**2+1); L=(-gx*-.55-gy*-.6)*-1; l=np.clip((gx*.55+gy*.6)*nz,0,1); sp=np.clip((gx*.45+gy*.5+.75)*nz,0,1)**26
c=np.float32([.055,.03,.10])*np.ones((N,N,1),np.float32); c=c+np.float32([.36,.16,.66])*(.55*l+.28*sm(.0,.5,n)*body)[...,None]; edge=np.exp(-((f-.15)/.05)**2); c+=np.float32([.45,.2,.85])*(edge*.55)[...,None]; c+=np.float32([.75,.85,1.])*(sp*.30*body)[...,None]; c+=np.float32([.30,.12,.55])*(vh*.8)[...,None]
q=np.clip(np.concatenate([c[...,::-1],A[...,None]],-1),0,1); q[...,:3]*=q[...,3:]; q=cv2.resize(q,(384,384),interpolation=cv2.INTER_AREA); q[...,:3]/=np.maximum(q[...,3:],1e-4); cv2.imwrite('/home/claude/gravetide/assets/chart/cor.webp',(np.clip(q,0,1)*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,88])
