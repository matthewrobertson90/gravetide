"""p1_post.py name [final]: one scale and shift for both poses, house grade, webp out, and a test sheet beside a monster"""
import sys,numpy as np; from PIL import Image,ImageFilter
D='/home/claude/gravetide/assets/mon/'; O='/tmp/p1out/'; Z=448; WARM=dict(h_pyre=.24,h_storm=.2,h_binder=.24)
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
SZ=dict(c_deckhand=.71,c_bell=.62,c_lamp=.7,c_net=.69,c_captain=.76)
def post(name,fin,idleh=.86,sat=1.02,con=.22,gam=.92):
    idleh=SZ.get(name,idleh)
    A_=[np.asarray(Image.open(f'{O}{name}_{p}.png').convert('RGBA')).astype(np.float32)/255 for p in 'ia']; N=[np.load(f'{O}{name}_{p}.npz') for p in 'ia']; H_=[n['h'].astype(np.float32)/255 for n in N]; px=max(a.shape[0] for a in A_)
    up=lambda x:np.stack([np.asarray(Image.fromarray(x[...,i]).resize((px,px),Image.BICUBIC)) for i in range(x.shape[-1])],-1); A_=[a if len(a)==px else up(a) for a in A_]; H_=[h if len(h)==px else up(h) for h in H_]; bb=[]
    for A in A_: a=A[...,3]; y=np.where((a>.15).sum(1)>1)[0]; x=np.where((a>.15).sum(0)>1)[0]; bb.append((x.min(),y.min(),x.max(),y.max())); print('raw',[round(float(v)/px,3) for v in bb[-1]],'CLIPPED' if min(bb[-1])<2 or max(bb[-1])>px-3 else '')
    ft=max(np.where((A[...,3]>.5).sum(1)>px*.004)[0].max() for A in A_[:1]); T=min(b[1] for b in bb); L=min(b[0] for b in bb); R=max(b[2] for b in bb); B=max(b[3] for b in bb)
    cand=dict(idle=idleh*Z/(ft-bb[0][1]),atkh=.925*Z/(ft-T),low=.05*Z/(B-ft) if B>ft else 99); gx=float(N[0]['g'][0])*px; cand['wide']=.95*Z/(R-L); k=min(cand,key=cand.get); S=cand[k]; W=Z/S; half=.475*W; cx=min(max(gx,R-half),L+half); x0=cx-W/2; y0=ft-.94*W; print('scale by',k,{q:round(v,3) for q,v in cand.items()},'idle height',round((ft-bb[0][1])*S/Z,3),'body off centre',round((gx-cx)*S/Z,3)); out=[]; t=np.arange(Z); e=np.clip(np.minimum(t,Z-1-t)/(Z*.07),0,1); e=e*e*(3-2*e); ed=np.minimum.outer(e,e)
    for A,h in zip(A_,H_):
        a=A[...,3:]; pm=np.concatenate([A[...,:3]*a,a,h],-1); q=np.clip(np.stack([np.asarray(Image.fromarray(pm[...,i]).transform((Z*3,Z*3),Image.AFFINE,(W/Z/3,0,x0,0,W/Z/3,y0),Image.BICUBIC).resize((Z,Z),Image.LANCZOS)) for i in range(7)],-1),0,1); a=q[...,3:4]; col=np.clip(q[...,:3]/np.maximum(a,1e-3),0,1); h=q[...,4:]
        k=np.clip((col[...,0]-.74)/.2,0,1)*np.clip((col[...,0]-col[...,2])/.1-.3,0,1); col[...,2]*=1-k*(.8 if name=='h_pyre' else .55); col[...,1]*=1-k*WARM.get(name,.12)
        col=col**gam; col=col+(col*col*(3-2*col)-col)*con; g=col.mean(-1,keepdims=True); col=np.clip(g+(col-g)*sat,0,1); fl=np.array([.012,.014,.017],np.float32); col=fl+col*(1-fl); col=np.asarray(Image.fromarray((np.clip(col,0,1)*255).astype(np.uint8)).filter(ImageFilter.UnsharpMask(12,14,0)).filter(ImageFilter.UnsharpMask(1.0,40,1))).astype(np.float32)/255
        h=h*ed[...,None]; pm=1-(1-col*a)*(1-h*(.85-.5*a)); ha=h.max(-1,keepdims=True)*.85; na=1-(1-a)*(1-ha); out.append(Image.fromarray((np.concatenate([np.clip(pm/np.maximum(na,1e-3),0,1),na],-1)*255+.5).astype(np.uint8)))
    if fin:
        for im,s in zip(out,('','_a')): im.save(f'{D}{name}{s}.webp',quality=88,method=6)
    hu=Image.open(D+'husk.webp').convert('RGBA'); q=600; Wd=Image.new('RGB',(q*2+330,q),'#16262a')
    for i,im in enumerate(out):
        t=im.resize((q,q),Image.LANCZOS); Wd.paste(t,(q*i,0),t)
    for j,(im,z) in enumerate([(out[0],70),(out[1],70),(hu,70)]): t=im.resize((z,z),Image.LANCZOS); Wd.paste(t,(q*2+20+j*90,20),t); Wd.paste(t.resize((210,210),Image.NEAREST),(q*2+100,110),t.resize((210,210),Image.NEAREST)) if j==0 else 0
    t=hu.resize((270,270)); Wd.paste(t,(q*2+30,330),t); Wd.save(f'{O}{name}_sheet.png')
if __name__=='__main__': [post(n,'final' in sys.argv) for n in sys.argv[1:] if n!='final']
