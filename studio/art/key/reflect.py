"""the broken reflection from the title, as small pictures the interface can use: python3 reflect.py OUTDIR
btn.webp under the one solid button, tab.webp under whatever is chosen, mask.webp for the reflection of names (alpha only)"""
import sys,numpy as np
from PIL import Image
O=sys.argv[1]+'/'; R=np.random.default_rng(7)
def slices(w,h,edge,depth,gap):
    a=np.zeros((h,w),np.float32); x=np.arange(w)
    y=0.; q=h/56
    while y<h:
        p=y/h; t=(1.3+1.9*p+R.random()*1.3)*q; m=.94-gap*p*R.random()                    # one ripple: its thickness and strength
        c=w/2+R.normal(0,edge*.35*(.3+p)); half=w/2-edge*(.35+p*1.5)+R.normal(0,edge*.5*(.25+p))
        s=np.clip((half-np.abs(x-c))/(edge*(.25+p*.8)),0,1); u=np.interp(x,np.linspace(0,w,max(7,w//26)),R.random(max(7,w//26))); n=np.clip((u-(.05+p*.62))/(.16+.1*p)+.45*(1-p),0,1)*(.75+.25*np.interp(x,np.linspace(0,w,9),R.random(9)))
        row=s*n*m*(1-p)**depth
        for k in range(int(np.floor(y)),min(h,int(np.ceil(y+t)))): a[k]=np.maximum(a[k],row*np.clip(min(k+1,y+t)-max(k,y),0,1))
        y+=t+(.9+p*3.4*R.random()+.6)*q
    return a
def paint(a,top,low,name,q=90):
    h,w=a.shape; p=np.linspace(0,1,h)[:,None,None]**.7; c=np.array(top)*(1-p)+np.array(low)*p; im=np.concatenate([np.broadcast_to(c,(h,w,3)),a[...,None]*255],2)
    Image.fromarray(np.clip(im,0,255).astype(np.uint8),'RGBA').save(O+name,quality=q,method=6)
paint(slices(1440,112,60,.95,.5),(246,226,190),(58,158,156),'btn.webp')
paint(slices(88,48,12,.9,.35),(245,226,190),(80,160,155),'tab.webp')
a=slices(512,128,2,.9,.6); im=np.zeros((128,512,4),np.uint8); im[...,3]=(a*255).astype(np.uint8); Image.fromarray(im,'RGBA').save(O+'mask.webp',quality=90)
