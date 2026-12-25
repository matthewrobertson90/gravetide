"""post.py name [final]: creB grade on both poses at one scale; writes webp under 60 KB when final; sheet + 70 px strip beside the first nine"""
import sys,io,numpy as np
from PIL import Image,ImageFilter
O='/home/claude/studio/out/roster3/'; D='/home/claude/gravetide/assets/mon/'; n=sys.argv[1]; fin='final' in sys.argv; Q=448
import os
R=[Image.open(f'{O}{n}_{p}.png').convert('RGBA') for p in 'ia' if os.path.exists(f'{O}{n}_{p}.png')]; px=max(r.width for r in R); G=[Image.open(f'{O}{n}_{p}_h.png').resize((px,px),3) for p in 'ia'[:len(R)]]; R=[r if r.width==px else r.resize((px,px),3) for r in R]; bb=[]
for r in R: a=np.asarray(r.getchannel('A')); y=np.where((a>60).sum(1)>1)[0]; x=np.where((a>60).sum(0)>1)[0]; bb.append((x.min(),y.min(),x.max(),y.max())); print('raw',[round(v/px,3) for v in bb[-1]],'CLIPPED' if min(bb[-1])<2 or max(bb[-1])>px-3 else '')
a0=np.asarray(R[0].getchannel('A')); ft=np.where((a0>128).sum(1)>px*.004)[0].max(); L=min(b[0] for b in bb); Rr=max(b[2] for b in bb); T=min(b[1] for b in bb); B=max(b[3] for b in bb)
S=min(.91*Q/(ft-T),.95*Q/(Rr-L),(.045*Q/(B-ft) if B>ft else 9)); ix=(bb[0][0]+bb[0][2])/2; half=.475*Q/S; cx=min(max(ix,Rr-half),L+half); W=Q/S; x0=cx-W/2; y0=ft-.94*W; out=[]; t=np.arange(Q); e=np.clip(np.minimum(t,Q-1-t)/36,0,1); e=e*e*(3-2*e); ed=np.minimum.outer(e,e)
for r,g in zip(R,G):
    A=np.asarray(r).astype(np.float32)/255; h=np.asarray(g.convert('RGB')).astype(np.float32)/255; pm=np.concatenate([A[...,:3]*A[...,3:],A[...,3:],h],-1); ch=[np.asarray(Image.fromarray(pm[...,i]).transform((Q*3,Q*3),Image.AFFINE,(W/Q/3,0,x0,0,W/Q/3,y0),Image.BICUBIC).resize((Q,Q),Image.LANCZOS)) for i in range(7)]; q=np.clip(np.stack(ch,-1),0,1); a=q[...,3:4]; col=np.clip(q[...,:3]/np.maximum(a,1e-3),0,1); h=q[...,4:]*ed[...,None]
    k=np.clip((col[...,0]-.74)/.2,0,1)*np.clip((col[...,0]-col[...,2])/.1-.3,0,1); col[...,2]*=1-k*.45; col[...,1]*=1-k*.1
    col=1-(1-col)*(1-h*.45); col=col**.95; col=col+(col*col*(3-2*col)-col)*.22; m=col.mean(-1,keepdims=True); col=np.clip(m+(col-m)*1.02,0,1); fl=np.array([.012,.014,.017],np.float32); col=fl+col*(1-fl); col=np.asarray(Image.fromarray((np.clip(col,0,1)*255).astype(np.uint8)).filter(ImageFilter.UnsharpMask(12,14,0)).filter(ImageFilter.UnsharpMask(.9,40,1))).astype(np.float32)/255
    ha=h.max(-1,keepdims=True)*.9*(1-a); na=1-(1-a)*(1-ha); c=np.clip((col*a+h*(1-a)*.95)/np.maximum(na,1e-3),0,1); c[na[...,0]<.004]=0; out.append(Image.fromarray((np.concatenate([c,na],-1)*255+.5).astype(np.uint8)))
if fin and len(out)==2:
    for im,s in zip(out,('','_a')):
        for ql in range(88,60,-3):
            b=io.BytesIO(); im.save(b,'WEBP',quality=ql,method=6,alpha_quality=90)
            if b.tell()<95000: break
        open(f'{D}{n}{s}.webp','wb').write(b.getvalue()); print(n+s,ql,b.tell())
N=['husk','hound','skitter','archer','acolyte','brute','wisp','crab','bloater']; K=2*Q; Wd=Image.new('RGB',(K,Q+86),'#566874')
for i,im in enumerate(out): Wd.paste(im,(Q*i,0),im)
st=[Image.open(D+m+'.webp').convert('RGBA') for m in N]+out
for i,im in enumerate(st): t=im.resize((70,70),Image.LANCZOS); Wd.paste(t,(6+i*80,Q+8),t)
Wd.save(f'{O}{n}_sheet.png'); print('scale',round(S*px/Q,3),[im.getchannel('A').point(lambda x:255*(x>40)).getbbox() for im in out])
