"""The two interface materials (BRAND.md): wet slate (a see-through seamless grain for any panel colour) and red boat paint (9-slice).
Writes assets/ui/m_slate.webp and assets/ui/btn_buoy.webp"""
import numpy as np,cv2,os
from PIL import Image,ImageDraw
U='/home/claude/gravetide/assets/ui/'; R=np.random.default_rng(7)
def noise(h,w,sx,sy,ang=0):
    "periodic noise; sx, sy = feature size in px along and across the grain"
    fy,fx=np.meshgrid(np.fft.fftfreq(h),np.fft.fftfreq(w),indexing='ij'); c,s=np.cos(ang),np.sin(ang); u=fx*c+fy*s; v=-fx*s+fy*c
    n=np.fft.ifft2(np.fft.fft2(R.standard_normal((h,w)))*np.exp(-2*np.pi**2*((u*sx)**2+(v*sy)**2)/2)).real; return (n-n.mean())/n.std()
ss=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
# ---- slate: soft cleavage terraces, lit from the upper left
N=256; H=noise(N,N,30,13,-.42)+.5*noise(N,N,11,4,-.42); st=H*1.6; T=np.floor(st)+ss(st%1,.80,1.0)+.18*noise(N,N,3,1.6,-.42)
lit=(T-np.roll(T,(1,1),(0,1)))*-1; lit=lit/lit.std(); v=np.clip(4+1.45*np.clip(-lit,-2,2.6)+.8*noise(N,N,40,40)+.45*noise(N,N,1.2,1.2),0,9)
im=np.zeros((N,N,4),np.uint8); im[...,:3]=(207,233,238); im[...,3]=np.round(v); Image.fromarray(im).save(U+'m_slate.webp',lossless=True,method=6,exact=True)
# ---- paint, 2x: 24 px corners, a 432 px middle that repeats
h,m,c=112,432,24; w=m+2*c; per=lambda a:np.concatenate([a[:,-c:],a,a[:,:c]],1)
yy,xx=np.mgrid[0:h,0:w].astype(np.float32); g=per(noise(h,m,70,1.1)); g2=per(noise(h,m,24,2.2)); bl=per(noise(h,m,60,26)); ch=per(noise(h,m,5,4)); fine=per(noise(h,m,2.2,1.4))
rad=16; qx=np.abs(xx-(w-1)/2)-(w/2-rad); qy=np.abs(yy-(h-1)/2)-(h/2-rad); sd=np.hypot(np.maximum(qx,0),np.maximum(qy,0))+np.minimum(np.maximum(qx,qy),0)-rad; d=-sd
base=np.float32([195,63,42]); col=np.repeat(base[None,None],h,0).repeat(w,1)*(1+.007*g+.004*g2+.022*bl+.007*fine)[...,None]
line=int(h*.67); col*=(1.045-.05*yy/line)[...,None].clip(.97,1.05)
und=(yy>line+1)[...,None]; col=np.where(und,col*np.float32([.80,.73,.86])+np.float32([0,3,7]),col)
col=np.where((np.abs(yy-line)<1.01)[...,None],col*.62+np.float32([244,214,196])*.38,col)
# edge: old primer where hands and rope have rubbed, metal in the deepest chips, a soft roll of light on the top lip
edge=np.exp(-np.maximum(d,0)/2.6); wear=ss(ch*.62+fine*.25+edge*2.5-(yy/h)*.15,2.35,2.9)*ss(d,-1,.6)*(1-ss(d,8,14)); deep=ss(ch*.7+fine*.3+edge*2.2,3.0,3.5)*(1-ss(d,8,14))
col=col*(1-wear[...,None]*.72)+np.float32([222,190,166])*wear[...,None]*.72; col=col*(1-deep[...,None]*.8)+np.float32([44,36,36])*deep[...,None]*.8
top=np.exp(-np.maximum(yy-1.5,0)/1.6)*ss(d,-.5,1); col+=top[...,None]*np.float32([54,44,38]); bot=np.exp(-np.maximum(h-1-yy,0)/2.2); col*=(1-.42*bot)[...,None]; rt=np.exp(-np.maximum(w-1-xx,0)/2.); col*=(1-.25*rt)[...,None]
A=np.clip(.5+d,0,1)*255; Image.fromarray(np.dstack([np.clip(col,0,255),A]).astype(np.uint8)).save(U+'btn_buoy.webp',quality=86,method=6)
for f in ('m_slate','btn_buoy'): print(f,os.path.getsize(U+f+'.webp'))
L=lambda c:sum(k*(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4) for k,x in zip((.2126,.7152,.0722),np.array(c)/255)); t=col[28:84,60:420].reshape(-1,3); q=np.percentile([L(x) for x in t[::7]],[50,95]); print('contrast median, p95',(L((255,248,236))+.05)/(q+.05))
