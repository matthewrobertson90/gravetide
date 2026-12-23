import numpy as np,sys
from PIL import Image
def load(n,px): a=np.fromfile(f'raw/{n}.raw',np.float32).reshape(-1,px,px,4); return a
if __name__=='__main__':
    n,px=sys.argv[1],int(sys.argv[2]); a=load(n,px); print(a.shape,[ (a[i,...,0].max().round(2),a[i,...,2].max().round(2)) for i in range(0,len(a),5)])
    c=6; f=a[:36]; H=f[...,0];G=f[...,1];A=f[...,2]
    ramp=lambda h:np.stack([np.clip(h*2.2,0,1),np.clip(h*1.6-.25,0,1)**1.3,np.clip(h*1.4-.7,0,1)],-1)
    img=ramp(H)+ (G/np.maximum(A,1e-3)*A)[...,None]*np.array([.35,.34,.36])+(1-A)[...,None]*np.array([.08,.2,.22])
    im=np.concatenate([np.concatenate(list(img[r*c:r*c+c]),1) for r in range(len(f)//c)],0); Image.fromarray((np.clip(im,0,1)*255).astype('uint8')).resize((1152,1152*im.shape[0]//im.shape[1])).save(f'raw/{n}_prev.png')
