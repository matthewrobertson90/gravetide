"""gives the chart faces their shore colours back after the 6.0 light: old picture in /tmp/gt/assets, new in /tmp/ga/assets"""
import sys; sys.path.insert(0,'/home/claude/studio/art'); import cv2,numpy as np; from PIL import Image; import regrade6 as G
for i in range(6):
    o=np.asarray(Image.open(f'/tmp/gt/assets/chart/{i}.webp').convert('RGBA')).astype(np.float32)/255; n=np.asarray(Image.open(f'/tmp/ga/assets/chart/{i}.webp').convert('RGBA')).astype(np.float32)/255
    g=G.grade(o[...,:3],o[...,3],sat=.95,con=.2,cy=.35); a=cv2.cvtColor(g,cv2.COLOR_RGB2LAB); b=cv2.cvtColor(n[...,:3],cv2.COLOR_RGB2LAB); k=cv2.GaussianBlur((np.minimum(o[...,3],n[...,3])>.9).astype(np.float32),(0,0),1.5)[...,None]
    q=np.dstack([b[...,0]*.6+a[...,0]*.4,b[...,1]*.25+a[...,1]*.75,b[...,2]*.25+a[...,2]*.75]); q=b*(1-k)+q*k; c=np.clip(cv2.cvtColor(q.astype(np.float32),cv2.COLOR_LAB2RGB),0,1); Image.fromarray((np.dstack([c,n[...,3]])*255+.5).astype(np.uint8)).save(f'/tmp/ga/assets/chart/{i}.webp',quality=90,method=6)
