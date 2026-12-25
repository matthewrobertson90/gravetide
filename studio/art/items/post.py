"""trim to a tight square, finish (local contrast, bright rim, bloom for lights) and write webp; also contact sheets on game-like tiles"""
import sys,os
from PIL import Image,ImageFilter,ImageDraw,ImageChops,ImageEnhance
import numpy as np
def finish(src,dst,px,fill=.96,bloom=.0,glowmin=.0,rim=0,q=88,sat=1.0):
    im=Image.open(src).convert('RGBA'); bb=im.getchannel('A').point(lambda v:255 if v>10 else 0).getbbox(); im=im.crop(bb); s=max(im.size); k=px*2*fill/s; im=im.resize((max(1,round(im.width*k)),max(1,round(im.height*k))),Image.LANCZOS); c=Image.new('RGBA',(px*2,px*2)); c.paste(im,((px*2-im.width)//2,(px*2-im.height)//2)); a=np.asarray(c).astype(np.float32)/255; al=a[...,3:]; rgb=a[...,:3]
    # light catches the silhouette, warm from upper left and cyan from lower right, so the item lifts off a dark tile
    A=c.getchannel('A'); b=np.asarray(A.filter(ImageFilter.GaussianBlur(px/85))).astype(np.float32)/255; gy,gx=np.gradient(b); inner=np.clip(1-b,0,1)*al[...,0]
    g=np.sqrt(gx*gx+gy*gy)+1e-6; d=(gx*.707+gy*.707)/g; w=np.clip(d,0,1)[...,None]*np.array([1,.9,.7]); cc=np.clip(-d,0,1)[...,None]*np.array([.35,.88,.95]); rgb=rgb+(w+cc)*(inner*2)[...,None]*rim*(1-rgb*.6)
    img=Image.fromarray((np.clip(np.concatenate([rgb,al],-1),0,1)*255).astype(np.uint8)); r=img.convert('RGB'); r=r.filter(ImageFilter.UnsharpMask(px/40,18,2)); r=ImageEnhance.Color(r).enhance(sat); r.putalpha(img.getchannel('A')); 
    bloom*=.5
    if bloom:
        a=np.asarray(r).astype(np.float32)/255; l=a[...,:3].max(-1); ch=l-a[...,:3].min(-1); m=np.clip((l-.72)*3.5,0,1)*np.clip(ch*2.2+.15,0,1)*a[...,3]; q4=Image.fromarray((np.clip(a[...,:3]*m[...,None],0,1)*255).astype(np.uint8)).resize((px//2,px//2),Image.BOX); f=sum(np.asarray(q4.filter(ImageFilter.GaussianBlur(z*px/512)).resize((px*2,px*2),Image.BICUBIC)).astype(np.float32)/255*y for z,y in ((5,.9),(16,1.1)))*bloom
        ga=np.clip(f.max(-1),0,1); al2=a[...,3]+ga*(1-a[...,3])*.85; pre=a[...,:3]*a[...,3:]+f*(.85 if 1 else 1); rgb=np.where(al2[...,None]>1e-3,pre/np.maximum(al2[...,None],1e-3),0); r=Image.fromarray((np.clip(np.concatenate([rgb,al2[...,None]],-1),0,1)*255).astype(np.uint8))
    o=r.convert('RGBa').resize((px,px),Image.LANCZOS).convert('RGBA'); os.makedirs(os.path.dirname(dst),exist_ok=True); o.save(dst,quality=q,method=6,alpha_quality=95); return dst
RAR=['#d9d2c0','#86b6ff','#ffe27a','#ff9d4d']
def tile(px,i):
    c=RAR[i%4]; rgb=tuple(int(c[j:j+2],16) for j in(1,3,5)); y,x=np.mgrid[0:px,0:px]/px-.5; d=np.clip(1-np.hypot(x,y)*1.5,0,1)[...,None]; a=np.array([10,26,30])+d*np.array(rgb)*.22; t=Image.fromarray(a.clip(0,255).astype(np.uint8)); ImageDraw.Draw(t).rectangle((0,0,px-1,px-1),outline=tuple(int(v*.6) for v in rgb)); return t
def sheet(files,out,big=256,cols=5,small=48):
    n=len(files); rows=-(-n//cols); W=cols*(big+6); S=Image.new('RGB',(W,rows*(big+6)+small+12),'#06181b')
    for i,f in enumerate(files):
        im=Image.open(f).convert('RGBA').resize((big,big),Image.LANCZOS); t=tile(big,i); t.paste(im,(0,0),im); S.paste(t,((i%cols)*(big+6),i//cols*(big+6)))
        im=Image.open(f).convert('RGBA').resize((small,small),Image.LANCZOS); t=tile(small,i); t.paste(im,(0,0),im); S.paste(t,(i*(small+6),rows*(big+6)+6))
    S.save(out)
