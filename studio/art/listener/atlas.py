"""python3 atlas.py [cell=600] : the six openings side by side, two rows of three, and next to them how high and how near every point is. Reads $LIS_OUT (default /tmp/lis/f), writes assets/fx/listener.webp and listener_d.webp"""
import sys,os,numpy as np
from PIL import Image,ImageFilter
D=os.environ.get('LIS_OUT','/tmp/lis/f'); R=os.path.normpath(os.path.dirname(os.path.abspath(__file__))+'/../../..')+'/assets/fx/'; Q=int(sys.argv[1]) if len(sys.argv)>1 else 600; E=240
C=Image.new('RGBA',(Q*3,Q*2)); H=np.zeros((E*2,E*6),np.uint8)
def grow(v,a,n=26): # what lies outside the figure takes the value of its edge, so that nothing rings there when it is packed
    v=v*a; w=a.copy()
    for _ in range(n):
        k=lambda x:sum(np.roll(np.roll(x,i,0),j,1) for i in(-1,0,1) for j in(-1,0,1)); V,W=k(v*(w>0)),k((w>0).astype(np.float32)*1.0); m=(w<=0)&(W>0); v[m]=V[m]/W[m]; w[m]=1
    return np.where(w>0,v,0)
for i in range(6):
    x,y=i%3,i//3; c=Image.open(f'{D}/c{i}.png').convert('RGBA'); a=np.asarray(c).astype(np.float32)/255; al=a[...,3:]; rgb=a[...,:3]
    # calmer lights, deeper hollows: it is dressed for the board, where the game puts its own light on it
    l=rgb.mean(-1,keepdims=True); rgb=np.clip(l+(rgb-l)*1.06,0,1); rgb=np.where(rgb>.72,.72+(1-np.exp(-(rgb-.72)*2.4))*.2,rgb); c=Image.fromarray((np.concatenate([rgb,al],-1)*255+.5).astype(np.uint8)); pm=c.convert('RGBa').resize((Q,Q),Image.LANCZOS).convert('RGBA'); pm=Image.merge('RGBA',(*pm.convert('RGB').filter(ImageFilter.UnsharpMask(1,55,1)).split(),pm.getchannel('A'))); C.paste(pm,(x*Q,y*Q))
    d=np.asarray(Image.open(f'{D}/d{i}.png').convert('RGBA').resize((E,E),Image.NEAREST)).astype(np.float32); A=(d[...,3]>200).astype(np.float32)
    for k in (0,1): H[y*E:(y+1)*E,(x+k*3)*E:(x+k*3+1)*E]=np.clip(grow(d[...,k],A),0,255)
C.save(R+'listener.webp',quality=82,method=6,alpha_quality=88); Image.fromarray(H).save(R+'listener_d.webp',quality=92,method=6); print([os.path.getsize(R+f)//1024 for f in ('listener.webp','listener_d.webp')],'KB')
