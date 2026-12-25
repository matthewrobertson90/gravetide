"""AgX washes flame and red glass towards pink; this returns the fire to amber and the red to red. python3 flame6.py item/u0 ... (run once per fresh render)"""
import sys,numpy as np; from PIL import Image
A='/home/claude/gravetide/assets/'
for n in sys.argv[1:]:
    i=Image.open(A+n+'.webp').convert('RGBA'); a=np.asarray(i).astype(np.float32)/255; r,g,b=a[...,0],a[...,1],a[...,2]
    k=np.clip((r-.55)/.25,0,1)*np.clip((r-b-.10)/.18,0,1); red=np.clip(1-(g-b)/.16,0,1)
    o=a.copy(); o[...,2]=b*(1-k*(.62-.25*red)); o[...,1]=g*(1-k*(.10+.42*red)); o[...,0]=np.clip(r*(1+.05*k),0,1)
    Image.fromarray((np.clip(o,0,1)*255+.5).astype(np.uint8)).save(A+n+'.webp',quality=90,method=6,alpha_quality=95)
