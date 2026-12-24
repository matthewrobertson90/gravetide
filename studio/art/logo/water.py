"""Stands a rendered object in still water: above the line untouched, below it the same object bent, chilled and dissolving, with its faint mirror image. Transparent throughout."""
import numpy as np,cv2; from scipy.ndimage import gaussian_filter1d as g1
def lin(a): return np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4).astype('f4')
def srgb(a): a=np.clip(a,0,1); return np.where(a<=.0031308,a*12.92,1.055*a**(1/2.4)-.055)
def hx(h): return lin(np.array([int(h[i:i+2],16)/255 for i in (1,3,5)],'f4'))
def waves(H,W,s,seed):
    """sideways slip in world units: tight close to the line, long and lazy further down, never the same twice along the wall"""
    r=np.random.default_rng(seed); z=np.arange(H,dtype='f4')[:,None]/s; x=np.arange(W,dtype='f4')[None]/s; t=np.log1p(z*7.5)/7.5*1.; o=np.zeros((H,W),'f4')
    for f,a in ((26,1.),(47,.5),(79,.18)): p=r.random(3)*6.28; o+=a*np.sin(t*f*6.28*.62+p[0]+.9*np.sin(x*1.1+p[1])+.5*np.sin(x*2.9+p[2]))
    return o/1.5
def streaks(H,W,s,seed,lx=.5,lz=.018):
    r=np.random.default_rng(seed); n=r.standard_normal((H,W)).astype('f4'); z=np.arange(H)/s; n=cv2.GaussianBlur(n,(0,0),sigmaX=lx*s,sigmaY=max(.6,lz*s)); return n/n.std()
def stand(im,s,row,out_h,amp=.022,slip=.016,seed=4,tint=('#0c4650','#6fc3bb','#dff6f0'),depth=.43,mirror=.34,reach=.62):
    """im: straight-alpha sRGB float image, row: pixel row of the water line, s: pixels per unit"""
    A=im[...,3:]; P=np.concatenate([lin(im[...,:3])*A,A],2).astype('f4'); h,W=P.shape[:2]; H=out_h; P=np.vstack([P,np.zeros((max(0,row+H+4-h),W,4),'f4')]); h=len(P)
    yy,xx=np.mgrid[0:H,0:W].astype('f4'); u=yy/s/depth; w=waves(H,W,s,seed)
    dx=(slip*np.minimum(u*6,1)+amp*(.35+.9*u)*w)*s; dy=.006*s*np.roll(w,5,0)*np.minimum(u*4,1)
    low=cv2.remap(P,xx+dx,yy+row+dy,cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT); b=cv2.GaussianBlur(low,(0,0),.012*s+.1); k=np.clip(u*.9+.1,0,1)[...,None]; low=low*(1-k)+b*k
    a=low[...,3]; l=(low[...,:3]@np.array([.3,.55,.15],'f4'))/np.maximum(a,.02); l=np.clip(l/np.percentile(l[a>.8],92),0,1.2)
    c0,c1,c2=[hx(t) for t in tint]; q=l[...,None]; col=np.where(q<.62,c0+(c1-c0)*q/.62,c1+(c2-c1)*np.clip((q-.62)/.9,0,1)); st=streaks(H,W,s,seed+1)
    fade=np.clip(1-.62*np.clip(u,0,1)**1.3,0,1); gap=1/(1+np.exp((st+2.9-3.1*u)*-4.5)); gap=1-(1-gap)*np.clip(u*1.2,0,1); col=col*(.62+.50*np.clip(1-u,0,1))[...,None]*(1+.16*np.clip(w,-1,1)[...,None]); al=a*fade*gap
    # the mirror: the dry part upside down, stretched by the swell and gone within half a unit
    m=cv2.remap(P,xx+dx*1.7,row-yy*1.0+dy,cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT); m=cv2.GaussianBlur(m,(0,0),sigmaX=.010*s,sigmaY=.026*s); v=yy/s/reach; mk=mirror*np.clip(1-v,0,1)**1.2/(1+np.exp(-(st*1.0+1.2-2.4*v)*3))
    ma=m[...,3]*mk; mc=np.array([.45,.80,.86],'f4')*(m[...,:3]@np.array([.3,.55,.15],'f4'))[...,None]*mk[...,None]*1.6
    oc=col*al[...,None]+mc*(1-al[...,None]*.6); oa=al+ma*(1-al); O=np.dstack([oc,np.maximum(oa,oc.max(2)*.9)]); full=np.vstack([P[:row],O]); return full
def line(full,s,row,x0,x1,obj,col='#a9e6dc',w=.0065,fade=1.5,glow=.10,hotk=.75):
    """one level bright line; it brightens where the water climbs the stone"""
    H,W=full.shape[:2]; x=np.arange(W)/s; y=(np.arange(H)-row)[:,None]/s; e=np.clip(np.minimum(x-x0,x1-x)/fade,0,1); e=e*e*(3-2*e); on=g1(obj.astype('f4'),.02*s); r=np.random.default_rng(3); n=g1(r.standard_normal(W),.25*s); n=1+.16*n/n.std()
    core=np.exp(-(y/w)**2)*e*np.clip(n*(.80+.35*on),0,1.15); g=np.exp(-np.abs(y)/.028)*e*glow*(1+1.2*on); men=np.exp(-((y+.013)/.008)**2)*on*e*.30
    out=full.copy(); d=1-.0*men; out[...,:3]*=(1-men*.7)[...,None]; c=hx(col); cc=np.clip(core,0,1)[...,None]; hot=c+(np.array([1,1,.96],'f4')-c)*np.clip(on*hotk+.1,0,1)[None,:,None]
    out[...,:3]=out[...,:3]*(1-cc)+hot*cc+c*g[...,None]; out[...,3]=1-(1-out[...,3])*(1-cc[...,0])*(1-np.clip(g,0,1)); return out
def straight(P): a=np.clip(P[...,3:],0,1); return np.concatenate([srgb(P[...,:3]/np.maximum(a,1e-4)),a],2)
