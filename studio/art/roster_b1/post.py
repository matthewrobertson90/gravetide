"""post.py <id> [save] [bands N]  aligns, grades (the numbers of rl.post) and saves the pair; writes review pictures to /tmp/b1"""
import sys,os,json,numpy as np; from PIL import Image,ImageFilter
n=sys.argv[1]; SAVE='save' in sys.argv; N=int(next((a[5:] for a in sys.argv if a.startswith('bands')),0) or 0); O='/tmp/b1/out/'; D='/home/claude/gravetide/assets/mon/'; size=960; WARM={'b_council':.16,'b_dredge':.14}.get(n,.14); CON,SAT=.22,1.02
def load(p):
    if not N: return np.asarray(Image.open(f'{O}{n}_{p}.png').convert('RGBA')).astype(np.float32)/255
    B=[np.asarray(Image.open(f'{O}{n}_{p}_band{b}.png').convert('RGBA')).astype(np.float32)/255 for b in range(N)]; px=B[0].shape[0]; out=np.zeros_like(B[0]); w=np.zeros((px,1,1),np.float32); y=(np.arange(px)+.5)/px
    for b,a in enumerate(B): k=np.clip(np.minimum(y-b/N,(b+1)/N-y)/.02+.5,0,1); k=np.ones(px) if N==1 else np.where((b==0)&(y<.5/N),1,np.where((b==N-1)&(y>1-.5/N),1,k)); k=k[:,None,None].astype(np.float32); out+=a*k; w+=k
    return out/w
ims=[load(p) if os.path.exists(f'{O}{n}_{p}.png') or N else None for p in 'ia']; ims=[a if a is not None else ims[0] for a in ims]; px=max(a.shape[0] for a in ims)
def up(x): return x if x.shape[0]==px else np.stack([np.asarray(Image.fromarray(x[...,i]).resize((px,px),Image.BICUBIC)) for i in range(x.shape[-1])],-1)
ims=[up(a) for a in ims]; H=[]
for p in 'ia':
    f=f'{O}{n}_{p}.json'; f=f if os.path.exists(f) else f'{O}{n}_i.json'; h=np.zeros((px,px,3),np.float32); Y,X=np.mgrid[0:px,0:px].astype(np.float32)
    for x,y,r,c,s in json.load(open(f)): d=np.hypot(X-x*px,Y-y*px)/(r*px); C=np.array([int(c.lstrip('#')[i:i+2],16)/255 for i in (0,2,4)],np.float32); g=np.exp(-(d*1.9)**2)*.7+np.exp(-(d*4.5)**2)*.2; h=1-(1-h)*(1-np.clip(g[...,None]*C*s,0,1))
    H.append(h)
bb=[]
for a in ims: a=a[...,3]; y=np.where((a>.3).sum(1)>2)[0]; x=np.where((a>.3).sum(0)>2)[0]; bb.append([int(v) for v in (x.min(),y.min(),x.max(),y.max())]); print('raw',[round(v/px,3) for v in bb[-1]],'CLIPPED' if min(bb[-1])<2 or max(bb[-1])>px-3 else '')
ft=np.where((ims[0][...,3]>.5).sum(1)>px*.012)[0].max(); L=min(b[0] for b in bb); R=max(b[2] for b in bb); T=min(b[1] for b in bb); B=max(b[3] for b in bb); S=min(.925*size/(ft-T),.965*size/(R-L),.05*size/(B-ft) if B>ft else 99); W=size/S; half=.965/2*W; cx=min(max((bb[0][0]+bb[0][2])/2,R-half),L+half); x0=cx-W/2; y0=ft-.94*W; out=[]; t=np.arange(size); e=np.clip(np.minimum(t,size-1-t)/(size*.05),0,1); e=e*e*(3-2*e); ed=np.minimum.outer(e,e).astype(np.float32)
for A,h in zip(ims,H):
    a=A[...,3:]; pm=np.concatenate([A[...,:3]*a,a,h],-1); q=np.clip(np.stack([np.asarray(Image.fromarray(pm[...,i]).transform((size*2,size*2),Image.AFFINE,(W/size/2,0,x0,0,W/size/2,y0),Image.BICUBIC).resize((size,size),Image.LANCZOS)) for i in range(7)],-1),0,1); a=q[...,3:4]; col=np.clip(q[...,:3]/np.maximum(a,1e-3),0,1); h=q[...,4:]
    k=np.clip((col[...,0]-.74)/.2,0,1)*np.clip((col[...,0]-col[...,2])/.1-.3,0,1); col[...,2]*=1-k*.5; col[...,1]*=1-k*WARM
    col=col**.93; col=col+(col*col*(3-2*col)-col)*CON; g=col.mean(-1,keepdims=True); col=np.clip(g+(col-g)*SAT,0,1); fl=np.array([.012,.014,.017],np.float32); col=fl+col*(1-fl); q8=Image.fromarray((np.clip(col,0,1)*255).astype(np.uint8)).filter(ImageFilter.UnsharpMask(size/37,14,0)).filter(ImageFilter.UnsharpMask(1.0,40,1)); col=np.asarray(q8).astype(np.float32)/255
    h=h*ed[...,None]; pm=1-(1-col*a)*(1-h*(.85-.5*a)); ha=h.max(-1,keepdims=True)*.85; na=1-(1-a)*(1-ha); out.append(Image.fromarray((np.concatenate([np.clip(pm/np.maximum(na,1e-3),0,1),na],-1)*255+.5).astype(np.uint8)))
if SAVE:
    for im,s in zip(out,('','_a')):
        for q in range(88,56,-3):
            im.save(f'{D}{n}{s}.webp',quality=q,method=6)
            if os.path.getsize(f'{D}{n}{s}.webp')<330000: break
        print(n+s,'q',q,os.path.getsize(f'{D}{n}{s}.webp'))
G=(38,40,44)
for im,s in zip(out,'ia'): b=Image.new('RGB',(size,size),G); b.paste(im,(0,0),im); b.save(f'/tmp/b1/{n}_{s}.png')
sh=Image.new('RGB',(174*8,174),(44,62,70))
for i,k in enumerate([0,1,'b_crab','b_harbour','b_brute','b_witch','r_magistrate','b_saint']): im=out[k] if isinstance(k,int) else Image.open(f'{D}{k}.webp').convert('RGBA'); im=im.resize((170,170),Image.LANCZOS); sh.paste(im,(i*174,2),im)
q=Image.new('RGB',(1392,696+174),G)
for i,im in enumerate(out): t=im.resize((696,696),Image.LANCZOS); q.paste(t,(i*696,0),t)
q.paste(sh,(0,696)); q.save(f'/tmp/b1/{n}_sheet.png'); print('scale',round(S*px/size,2),[[round(v/size,3) for v in o.getchannel('A').point(lambda x:255*(x>25)).getbbox()] for o in out])
