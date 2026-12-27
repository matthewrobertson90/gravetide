"""lay colour into the glass, then cut the atlases into the game's files"""
import numpy as np,json,sys,os
from PIL import Image
import cv2
O=sys.argv[1]; os.makedirs(O,exist_ok=True); SH=[]
AM=[(0,(44,12,3)),(.24,(150,54,10)),(.48,(226,126,34)),(.74,(252,186,88)),(1,(255,232,172))]; HOT=[(0,(70,22,5)),(.22,(190,82,18)),(.44,(246,160,56)),(.7,(255,216,132)),(1,(255,248,218))]; DIM=[(0,(12,6,4)),(.5,(58,26,10)),(1,(150,82,30))]; OFF=[(0,(5,10,13)),(.5,(13,30,34)),(1,(42,84,86))]; SEA=[(0,(4,22,26)),(.5,(20,84,88)),(1,(130,220,208))]
if sys.argv[2:]==['K4']:   # the cast words: no glass in them, each cut to its own edges
    im=Image.open('/tmp/kit/out/K4.png').convert('RGBA'); P=json.load(open('/tmp/kit/out/K4.json')); Z=im.width/860
    T={n:im.crop([round(v*Z) for v in(x,y,x+w,y+h)]) for n,(x,y,w,h) in P.items()}
    for n,t in T.items(): V=[q.getbbox() for m,q in T.items() if m[0]==n[0]]; b=t.getbbox(); t=t.crop((b[0],min(v[1] for v in V),b[2],max(v[3] for v in V))); t.save(f'{O}/{n}.webp',quality=90,method=6); print(n,t.size)
    sys.exit()
RMP={1:AM,2:HOT,3:DIM,4:OFF,5:SEA}
def ramp(t,k): p=[a for a,_ in RMP[k]]; return np.stack([np.interp(t,p,[c[i] for _,c in RMP[k]]) for i in range(3)],-1)
for A in(sys.argv[2:] or('K1','K2')):   # cut.py DIR K5: the parts of the fight
    im=np.array(Image.open(f'/tmp/kit/out/{A}.png').convert('RGBA')).astype(np.float32); z=np.load(f'/tmp/kit/out/{A}.npz'); P=json.load(open(f'/tmp/kit/out/{A}.json')); G=z['GL'].astype(np.float32); K=z['GK']; Z=im.shape[1]/dict(K1=860,K2=750,K5=346)[A]
    rng=np.random.default_rng(4); n=cv2.GaussianBlur(cv2.resize(rng.random((im.shape[0]//14,im.shape[1]//26)).astype(np.float32),(im.shape[1],im.shape[0]),interpolation=cv2.INTER_CUBIC),(0,0),3)
    for name,(x,y,w,h) in P.items():
        s=np.s_[round(y*Z):round((y+h)*Z),round(x*Z):round((x+w)*Z)]; t=im[s].copy(); g=G[s]; k=int(K[s].max()) if g.max()>.02 else 0
        if k:
            H,W=g.shape; d=cv2.distanceTransform((g>.5).astype(np.uint8),cv2.DIST_L2,5)/Z; m=d.max(); yy=np.mgrid[0:H,0:W][0]/H; xx=np.mgrid[0:H,0:W][1]/W
            if W>H*2: hot=np.exp(-((yy-.66)/.36)**2)*(.60+.40*np.exp(-((xx-.5)/.42)**2))
            else: hot=np.exp(-(((yy-.62)/.27)**2+((xx-.46)/.27)**2))
            q=.16+.74*hot*np.clip(d/(m*.8),0,1)**.55+(n[s]-.5)*.07+ (d<1.6)*-.10; c=ramp(np.clip(q,0,1),k); spec=np.clip(t[...,:3]-26,0,255)*(.75 if k in(4,5) else .55)
            top=np.exp(-((yy-(.30 if W>H*2 else .27))/.045)**2)*np.clip(d/3,0,1)*np.clip(1-d/(m*1.0)+.35,0,1)*np.exp(-((xx-.40)/.30)**4)*(54 if k!=4 else 40); c=np.clip(c+spec+top[...,None]*np.array([1,.95,.85]),0,255); t[...,:3]=t[...,:3]*(1-g[...,None])+c*g[...,None]; t[...,3]=np.maximum(t[...,3],g*255)
        Image.fromarray(np.clip(t,0,255).astype(np.uint8),'RGBA').save(f'{O}/{name}.webp',quality=92,method=6)
