"""Overpainting for the letters: fog, light, brushwork and one shared grade."""
import sys; sys.path.insert(0,'/home/claude/studio/cards')
import numpy as np,cv2,math
from paint import fbm,film,lin,sm,_kuw,warp
from numba import set_num_threads
S='/home/claude/studio/letters/'; DST='/home/claude/gravetide/assets/letter/'
W,H=600,450
yy,xx=np.mgrid[0:H,0:W].astype(np.float32); X=(xx+.5)/W; Y=(yy+.5)/H
def blur(a,s):
    if s<=0: return a
    if s>8: k=2 if s<16 else 4 if s<40 else 8; b=cv2.resize(a,(a.shape[1]//k,a.shape[0]//k),interpolation=cv2.INTER_AREA); b=cv2.GaussianBlur(b,(0,0),s/k,borderType=cv2.BORDER_REPLICATE); return cv2.resize(b,(a.shape[1],a.shape[0]),interpolation=cv2.INTER_CUBIC)
    return cv2.GaussianBlur(a,(0,0),s,borderType=cv2.BORDER_REPLICATE)
def painterly(im,R=2.6,q=2.6):
    g=im.mean(-1); gx=cv2.Sobel(g,cv2.CV_32F,1,0); gy=cv2.Sobel(g,cv2.CV_32F,0,1); E=blur(gx*gx,1.6); F=blur(gx*gy,1.6); G=blur(gy*gy,1.6); D=np.sqrt((E-G)**2+4*F*F); phi=.5*np.arctan2(2*F,E-G)+math.pi/2; A=D/(E+G+1e-7); return _kuw(im.astype(np.float32),(A*.9).astype(np.float32),phi.astype(np.float32),R,q)
def glowat(c,x,y,r,col,k=1.,sx=1,sy=1): d=((X-x)/sx)**2+((Y-y)*.75/sy)**2; return c+(np.exp(-d/r**2)*k)[...,None]*lin(col)
def shafts(c,x,y,col,k=.5,n=9,seed=0,reach=1.2,wid=1.):
    """light falling from (x,y)"""
    a=np.arctan2(X-x,(Y-y)*.75+1e-3)*wid; s=sm(-.1,.55,fbm(a*n,a*0+seed*3.1,0,3,seed)+.12); r=np.hypot(X-x,(Y-y)*.75); return c+(s*np.exp(-(r/reach)**2*2)*sm(0,.1,Y-y)*k)[...,None]*lin(col)
def motes(c,n,col,k=1.,seed=0,box=(0,0,1,1),r=(.6,2.2)):
    q=np.random.default_rng(seed); m=np.zeros((H,W),np.float32)
    for i in range(n): cv2.circle(m,(int((box[0]+(box[2]-box[0])*q.random())*W*8),int((box[1]+(box[3]-box[1])*q.random())*H*8)),int(q.uniform(*r)*8*q.random()+4),float(q.uniform(.2,1)),-1,cv2.LINE_AA,3)
    return c+(m*k+blur(m,3)*k*.8)[...,None]*lin(col)
def paint(name,fog=None,exp=1.,bloom=.5,thr=.9,tint=None,sat=1.08,con=1.06,vig=.5,vc=(.5,.5),fx=None,R=2.6,seed=1,mist=None,dof=None,out=True,black=.5,clouds=None):
    """fog=(colour,start,end,amount[,noise]); dof=(focus,strength); tint=(shadow colour,light colour,amount)"""
    z=np.load(S+'raw/'+name+'.npz'); c=np.maximum(np.nan_to_num(z['c'].astype(np.float32)),0); d=z['d'].astype(np.float32)
    if c.shape[:2]!=(H,W): c=cv2.resize(c,(W,H),interpolation=cv2.INTER_CUBIC); d=cv2.resize(d,(W,H),interpolation=cv2.INTER_NEAREST); c=np.maximum(c,0)
    c=np.minimum(c,40)*exp*1.12; far=(d>400)
    if clouds: n,_,_=warp(X*1.0,Y*clouds[2] if len(clouds)>2 else Y*2.6,2.2,.6,6,seed+7); m=sm(-.15,.5,n)*blur(far.astype(np.float32),1); c=c*(1-m[...,None]*clouds[1])+lin(clouds[0])*(m*clouds[1])[...,None]
    if fog:
        n=1+(fog[4] if len(fog)>4 else .5)*warp(X,Y*2.0,2.2,.6,5,seed)[0]*1.6; f=np.clip((1-np.exp(-np.maximum(d-fog[1],0)/(fog[2]-fog[1])*2.2))*fog[3]*n,0,1); f=blur(f.astype(np.float32),.8)[...,None]; c=c*(1-f)+lin(fog[0])*f
    if dof: # painted softness away from the subject
        k=np.clip(np.abs(1/dof[0]-1/np.maximum(d,.1))*dof[0]*dof[1],0,1); k=blur(k.astype(np.float32),2)[...,None]; b1,b2=blur(c,2.2),blur(c,5); c=np.where(k<.5,c*(1-k*2)+b1*k*2,b1*(2-k*2)+b2*(k*2-1))
    if fx: c=np.float32(fx(c,d))
    b=np.minimum(np.maximum(c-thr,0),12); g=sum(blur(b,s)*w for s,w in((3,.32),(9,.26),(26,.24),(70,.2))); c=c+g*bloom*.6
    v=np.hypot((X-vc[0])*1.05,(Y-vc[1])*1.0); c=c*(1-vig*sm(.28,.78,v))[...,None]; l=c.mean(-1); c=c+lin('#0b2f33')*black*(1-sm(0,.12,l))[...,None]*.55
    s=film(c); l=(s@np.float32([.3,.59,.11]))[...,None]
    if tint: t=film(lin(tint[0]))*(1-l)+film(lin(tint[1])*1.6)*l; t=t/(t@np.float32([.3,.59,.11]))[...,None]*l; s=s*(1-tint[2])+t*tint[2]
    l=(s@np.float32([.3,.59,.11]))[...,None]; s=np.clip(l+(s-l)*sat*.9,0,1); s=s+(s*s*(3-2*s)-s)*(con-1+.04)*4
    p=painterly(np.clip(s,0,1),R); s=p*.35+s*.65; l=l[...,0]
    br=fbm(X*190,Y*142,.2,3,seed+9)*.45+fbm(X*26+Y*9,Y*92,.7,4,seed+3)*1.1; pap=fbm(X*85,Y*64,3.1,4,77); s=s+((br*.022+pap*.018)*(1-np.abs(l*2-1)*.7))[...,None]   # brush grain and the tooth of one shared paper
    s=np.clip(s+.2*(s-blur(s,1.4)),0,1); s=cv2.resize(s,(480,360),interpolation=cv2.INTER_AREA); s=np.clip(s+.12*(s-blur(s,1.)),0,1); u=(s*255+.5).astype(np.uint8)[...,::-1]; cv2.imwrite(S+'out/'+name+'.png',u); out and cv2.imwrite(DST+name+'.webp',u,[cv2.IMWRITE_WEBP_QUALITY,88]); return u
