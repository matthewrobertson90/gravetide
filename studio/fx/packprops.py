import numpy as np, os
from PIL import Image
a=np.fromfile('raw/sdf.raw',np.float32).reshape(12,512,512,4); o=Image.new('RGBA',(1024,1024))
for i in range(16):
    f=f'raw/props/{i:02d}.png'
    if os.path.exists(f) and (i<4): im=Image.open(f).convert('RGBA')
    else:
        t=a[i-4]; c=t[...,:3]; c=1-np.exp(-c*(.72 if i<8 and i!=5 else 1.1 if i<12 and i!=5 else 1.3)); c=np.clip(c,0,1)**(1/1.5); t=np.concatenate([c*t[...,3:],t[...,3:]],-1); t=t.reshape(256,2,256,2,4).mean((1,3)); t[...,:3]/=np.maximum(t[...,3:],1e-3); im=Image.fromarray((np.clip(t,0,1)*255).astype('uint8'),'RGBA')
    b=np.asarray(im).copy(); b[:2]=0;b[-2:]=0;b[:,:2]=0;b[:,-2:]=0; o.paste(Image.fromarray(b),(i%4*256,i//4*256))
o.save('/home/claude/gravetide/assets/fx/props.webp',quality=90,method=6); b=Image.new('RGBA',(1024,1024),(24,64,68,255)); b.alpha_composite(o); b.save('raw/props.png')
