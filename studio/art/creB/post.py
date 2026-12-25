"""post.py name [final]: align both poses (same shift), grade, write webp; make a contact sheet"""
import sys,numpy as np
from PIL import Image,ImageFilter,ImageEnhance
O='/home/claude/studio/out/creB/'; D='/home/claude/gravetide/assets/mon/'
def go(n,fin):
    ims=[Image.open(f'{O}{n}_{p}.png') for p in 'ia']; al=[np.load(f'{O}{n}_{p}_al.npy') for p in 'ia']; px=ims[0].width; bb=[]
    for a in al: y=np.where((a>40).sum(1)>1)[0]; x=np.where((a>40).sum(0)>1)[0]; bb.append((x.min(),y.min(),x.max(),y.max())); print(n,'raw box',[round(float(v)/px,3) for v in bb[-1]],'CLIPPED' if min(bb[-1])<2 or max(bb[-1])>px-3 else '')
    # one scale and shift for both poses: idle feet at 94%, nothing nearer than 3% to an edge
    ft=np.where((al[0]>128).sum(1)>px*.004)[0].max(); L=min(b[0] for b in bb); R=max(b[2] for b in bb); T=min(b[1] for b in bb); B=max(b[3] for b in bb); S=min(.91*448/(ft-T),.94*448/(R-L),(.035*448/(B-ft) if B>ft else 9)); cx=(L+R)/2; ix=(bb[0][0]+bb[0][2])/2; half=.47*448/S; cx=min(max(ix,R-half),L+half); W=448/S; x0=cx-W/2; y0=ft-.94*W; print(n,'scale',round(S*px/448,3)); out=[]
    e1=np.clip(np.minimum(np.arange(448),447-np.arange(448))/36,0,1); e1=e1*e1*(3-2*e1); ed=np.minimum.outer(e1,e1)
    for im,a in zip(ims,al):
        r=np.asarray(im).astype(np.float32)/255; pm=np.concatenate([r[...,:3]*r[...,3:],r[...,3:],a[...,None].astype(np.float32)/255],-1); ch=[np.asarray(Image.fromarray(pm[...,i]).transform((448*3,448*3),Image.AFFINE,(W/1344,0,x0,0,W/1344,y0),Image.BICUBIC).resize((448,448),Image.LANCZOS)) for i in range(5)]; q=np.clip(np.stack(ch,-1),0,1); col=np.clip(q[...,:3]/np.maximum(q[...,3:4],1e-3),0,1); q[...,3]*=ed*(1-q[...,4])+q[...,4]
        # grade: gamma lift of mids, S curve, teal floor, saturation, local contrast
        col=col**.95; col=col+(col*col*(3-2*col)-col)*.22; g=col.mean(-1,keepdims=True); col=g+(col-g)*1.02; fl=np.array([.012,.014,.017],np.float32); col=fl+col*(1-fl); q8=Image.fromarray((np.clip(col,0,1)*255).astype(np.uint8)); q8=q8.filter(ImageFilter.UnsharpMask(12,14,0)).filter(ImageFilter.UnsharpMask(.9,40,1)); a8=Image.fromarray((q[...,3]*255+.5).astype(np.uint8)); q8.putalpha(a8); out.append(q8)
    if fin:
        for im,s in zip(out,('','_a')): im.save(f'{D}{n}{s}.webp',quality=88,method=6)
    W=Image.new('RGB',(448*2+180,448),'#2c5a5c')
    for i,im in enumerate(out):
        W.paste(im,(448*i,0),im); t=im.resize((80,80),Image.LANCZOS); W.paste(t,(916,20+i*100),t); s=Image.new('RGBA',(80,80),'#06181b'); W.paste(s,(916,230+i*100),t)
    W.save(f'{O}{n}_sheet.png')
for n in [a for a in sys.argv[1:] if a!='final']: go(n,'final' in sys.argv)
