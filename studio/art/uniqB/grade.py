"""Kept regrade: form shadow falling to the lower right, highlights rolled off below white, a little age in the mids"""
from PIL import Image
import numpy as np
def kept(f):
    a=np.asarray(Image.open(f).convert('RGBA')).astype(np.float32)/255; h,w=a.shape[:2]; y,x=np.mgrid[0:h,0:w].astype(np.float32); m=a[...,3]>.5; xs=np.where(m.any(0))[0]; ys=np.where(m.any(1))[0]; u=(x-xs[0])/np.ptp(xs)*.55+(y-ys[0])/np.ptp(ys)*.6; t=np.clip((u-.42)/.68,0,1); t=t*t*(3-2*t); c=a[...,:3]; l=c.max(-1); sat=l-c.min(-1); hold=np.clip((l-.80)/.15,0,1)*np.clip((c[...,2]-c[...,0])*5,0,1); red=np.clip((c[...,0]-c[...,1]-.35)*4,0,1); k=1-0.50*t*(1-.75*np.maximum(hold,red*.6)); c=c*k[...,None]; s=c**1.12; s=np.where(s>.78,.78+(.94-.78)*(1-np.exp(-(s-.78)/.16)),s); dk=np.clip(1-s.max(-1)*2.2,0,1)[...,None]; s=s+dk*np.array([.010,.030,.036]); Image.fromarray((np.clip(np.concatenate([s,a[...,3:]],-1),0,1)*255).astype(np.uint8)).save(f,quality=90,method=6,alpha_quality=95)
