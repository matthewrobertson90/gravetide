"""The 6.0 look for pictures that have no scene to render again. python3 regrade6.py SRC_ASSETS DST_ASSETS dir/name[:size] ...
Cyan and orange edge light goes to neutral, colour comes down, mids deepen, highlights keep their lamp warmth."""
import sys,os,cv2,numpy as np
from PIL import Image
def ss(x,a,b): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def grade(rgb,al=None,sat=.86,con=.32,cy=.62,edge=.55,floor=1.):
    L_=cv2.cvtColor(rgb,cv2.COLOR_RGB2LAB); L,a,b=L_[...,0],L_[...,1],L_[...,2]; C=np.hypot(a,b); hue=np.degrees(np.arctan2(b,a))
    c=ss(-a,2,14)*ss(-b,-10,8)*ss(C,8,26); k=1-cy*c                                       # cyan and teal light
    if al is not None and edge:                                                         # painted rim just inside the silhouette
        s=max(1.2,rgb.shape[0]/110); e=np.clip(1-cv2.GaussianBlur(al,(0,0),s),0,1)*2*al; e=np.clip(e,0,1)*ss(L,42,75); L=L*(1-.42*edge*e); k=k*(1-.6*edge*e)
    o=ss(C,38,75)*(np.abs(hue-55)<35)*(1-ss(L,70,88)); k=k*(1-.12*o)
    a=a*k*sat; b=b*k*sat; x=np.clip(L/100,0,1); x=x**(1+.10*floor); x=x+(x*x*(3-2*x)-x)*con; L=x*100
    q=L-cv2.GaussianBlur(L,(0,0),rgb.shape[0]/45); L=np.clip(L+.12*q,0,100)
    return np.clip(cv2.cvtColor(np.dstack([L,a,b]).astype(np.float32),cv2.COLOR_LAB2RGB),0,1)
def run(S,D,n,**kw):
    n,_,z=n.partition(':'); i=Image.open(f'{S}/{n}.webp'); A=i.mode=='RGBA'; f=np.asarray(i.convert('RGBA')).astype(np.float32)/255; z=int(z or i.width)
    if z!=i.width: h=round(z*i.height/i.width); p=f.copy(); p[...,:3]*=p[...,3:]; p=np.clip(cv2.resize(p,(z,h),interpolation=cv2.INTER_CUBIC),0,1); p[...,:3]=np.clip(p[...,:3]/np.maximum(p[...,3:],1e-3),0,1); f=p
    r=grade(f[...,:3],f[...,3] if A else None,**kw); o=Image.fromarray((np.dstack([r,f[...,3]])*255+.5).astype(np.uint8)); o=o if A else o.convert('RGB'); o.save(f'{D}/{n}.webp',quality=88,method=6)
if __name__=='__main__':
    kw={k:float(v) for k,v in (x.split('=') for x in sys.argv[3:] if '=' in x)}
    for n in sys.argv[3:]:
        if '=' not in n: run(sys.argv[1],sys.argv[2],n,**kw)
