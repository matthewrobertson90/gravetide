"""roster_b2 toolkit: the roster2/rivals sculpting library at boss size (960), a final render taken in several
short seeded passes (so the shared render lock is never held long), and one aligned finish for both poses"""
import sys,os,time as _t
A_='/home/claude/gravetide/studio/art/'
_s=open(A_+'roster2/r2.py').read().replace("studio/art/rivals/rl.py').read()","studio/art/rivals/rl.py').read().replace('(560 if size>700 else 420)','PX')").replace('roster2','roster_b2').replace("448,k,extra,820,sm or (56 if FIN else 12)","960,k,extra,PXF,sm or (56 if FIN else 10)").replace("'px')),224)","'px')),320)")
PXF=int(os.environ.get('AAA_PX',1120)); PX=int(next((a[2:] for a in sys.argv if a.startswith('px')),320))
exec(compile(_s,'r2.py','exec'),globals())
def render(name,px=512,py=None,samples=48,**k):
    """samples come in seeded passes of 14; the shared lock is given back after every second pass"""
    sc=bpy.context.scene; f=f'{OUT}/{name}.png'; os.makedirs(os.path.dirname(f),exist_ok=True); samples=min(samples,int(os.environ.get('AAA_SMP',9999))); n=max(1,round(samples/14)); sc.render.resolution_x=sc.render.resolution_y=px; sc.render.resolution_percentage=100; sc.render.film_transparent=True; sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'; sc.cycles.samples=samples//n; sc.cycles.adaptive_threshold=.03 if n>1 else .08; acc=None; l=None; (os.environ.get('AAA','1')=='1' and __import__('aaa').go(**__import__('aaa').CREA)); sc.cycles.samples=min(sc.cycles.samples,int(os.environ.get('AAA_SMP',99)))
    def take():
        t=_t.time(); h=open('/tmp/render.lock','w'); fcntl.flock(h,fcntl.LOCK_EX); print('waited',round(_t.time()-t),flush=True); return h
    for i in range(n):
        if l is None: l=take()
        sc.cycles.seed=i*17+1; g=f'{OUT}/{name}_t.png'; sc.render.filepath=g; t1=_t.time(); bpy.ops.render.render(write_still=True)
        a=np.asarray(Image.open(g).convert('RGBA')).astype(np.float32)/255; a=a.copy(); a[...,:3]*=a[...,3:]; acc=a if acc is None else acc+a; print('pass',i,'render',round(_t.time()-t1),flush=True)
        if i%2 and i<n-1: l.close(); l=None; _t.sleep(1)
    q=acc/n; q[...,:3]/=np.maximum(q[...,3:],1e-3); Image.fromarray((np.clip(q,0,1)*255+.5).astype(np.uint8)).save(f); os.remove(g)
    for j,q in enumerate([a[4:] for a in sys.argv if a.startswith('crop')]): # cropx0,y0,x1,y1 : close look at full resolution (fractions, y down)
        x0,y0,x1,y1=[float(v) for v in q.split(',')]; sc.render.use_border=sc.render.use_crop_to_border=True; sc.render.border_min_x,sc.render.border_max_x,sc.render.border_min_y,sc.render.border_max_y=x0,x1,1-y1,1-y0; sc.render.resolution_x=sc.render.resolution_y=1120; sc.cycles.samples=12; sc.render.filepath=f[:-4]+f'_crop{j}.png'; bpy.ops.render.render(write_still=True)
        z=Image.open(sc.render.filepath).convert('RGBA'); b=Image.new('RGB',z.size,(46,66,74)); b.paste(z,(0,0),z); b.save(f[:-4]+f'_crop{j}.jpg',quality=92)
    l and l.close(); return f
def post(name,maxh=.9,maxw=.95,con=.22,sat=1.02,warm=.12,gam=.95,cap=330000,rimx=1.0):
    S0=960; D='/home/claude/gravetide/assets/mon/'; ims=[];H_=[]
    for p in 'ia':
        f=f'{OD}{name}_{p}.png'
        if not os.path.exists(f) or ('i' in ONLY and p=='a'): p='i'; f=f'{OD}{name}_i.png'
        if 'a' in ONLY: f=f'{OD}{name}_a.png'
        ims.append(np.asarray(Image.open(f).convert('RGBA')).astype(np.float32)/255); H_.append(np.load(f[:-4]+'.npz')['h'].astype(np.float32)/255)
    px=max(a.shape[0] for a in ims); up=lambda x:x if x.shape[0]==px else np.stack([np.asarray(Image.fromarray(x[...,i]).resize((px,px),Image.BICUBIC)) for i in range(x.shape[-1])],-1); ims=[up(a) for a in ims]; H_=[up(a) for a in H_]; bb=[]
    for A in ims: a=A[...,3]; y=np.where((a>.5).sum(1)>px*.004)[0]; x=np.where((a>.5).sum(0)>1)[0]; bb.append((x.min(),y.min(),x.max(),y.max())); print(name,'raw',[round(float(v)/px,3) for v in bb[-1]],'CLIPPED' if min(bb[-1])<2 or max(bb[-1])>px-3 else '')
    ft=bb[0][3]; Lx=min(b[0] for b in bb); Rx=max(b[2] for b in bb); T=min(b[1] for b in bb); B=max(b[3] for b in bb); S=min(maxh*S0/(ft-T),maxw*S0/(Rx-Lx),.05*S0/(B-ft) if B>ft else 99); W=S0/S; half=maxw/2*W; ix=(bb[0][0]+bb[0][2])/2; cx=min(max(ix,Rx-half),Lx+half); x0=cx-W/2; y0=ft-.94*W; out=[]; t=np.arange(S0); e1=np.clip(np.minimum(t,S0-1-t)/(S0*.08),0,1); e1=e1*e1*(3-2*e1); ed=np.minimum.outer(e1,e1)
    for A,h in zip(ims,H_):
        a=A[...,3:]; pm=np.concatenate([A[...,:3]*a,a,h],-1); ch=[np.asarray(Image.fromarray(pm[...,i]).transform((S0*2,S0*2),Image.AFFINE,(W/S0/2,0,x0,0,W/S0/2,y0),Image.BICUBIC).resize((S0,S0),Image.LANCZOS)) for i in range(7)]; z=np.clip(np.stack(ch,-1),0,1); a=z[...,3:4]; col=np.clip(z[...,:3]/np.maximum(a,1e-3),0,1); h=z[...,4:]
        k=np.clip((col[...,0]-.74)/.2,0,1)*np.clip((col[...,0]-col[...,2])/.1-.3,0,1); col[...,2]*=1-k*.5; col[...,1]*=1-k*warm
        col=col**gam; col=col+(col*col*(3-2*col)-col)*con; g=col.mean(-1,keepdims=True); col=np.clip(g+(col-g)*sat,0,1); fl=np.array([.012,.014,.017],np.float32); col=fl+col*(1-fl); q8=Image.fromarray((np.clip(col,0,1)*255).astype(np.uint8)).filter(ImageFilter.UnsharpMask(26,14,0)).filter(ImageFilter.UnsharpMask(1.0,40,1)); col=np.asarray(q8).astype(np.float32)/255
        h=h*ed[...,None]; pm=1-(1-col*a)*(1-h*(.92-.45*a)); ha=h.max(-1,keepdims=True)*.85; na=1-(1-a)*(1-ha); c=np.clip(pm/np.maximum(na,1e-3),0,1); na=na*np.clip(ed[...,None]*4,0,1) if 0 else na; na[na<.012]=0; c=np.where(na>0,c,0); out.append(Image.fromarray((np.concatenate([c,na],-1)*255+.5).astype(np.uint8)))
    if FIN or 'save' in sys.argv:
        for im,s in zip(out,('','_a')):
            for qq in (88,85,82,78,74,70,65,60):
                im.save(f'{D}{name}{s}.webp',quality=qq,method=6)
                if os.path.getsize(f'{D}{name}{s}.webp')<cap: break
            print('saved',name+s,qq,os.path.getsize(f'{D}{name}{s}.webp'))
    G=(46,66,74); Z=760 if max(a.shape[0] for a in ims)<700 else 960; sh=Image.new('RGB',(Z*2,Z+180),G)
    for i,im in enumerate(out): t=im.resize((Z,Z),Image.LANCZOS); sh.paste(t,(Z*i,0),t); im.save(f'{OD}{name}_{"ia"[i]}_out.png')
    x=4
    for n in [name,name+'_a']+[q for q in 'b_saint b_brute b_witch b_tide b_worm b_crab b_isolde b_furnace b_wheel'.split() if q!=name]:
        im=out[0] if n==name else out[1] if n==name+'_a' else (Image.open(f'{D}{n}.webp').convert('RGBA') if os.path.exists(f'{D}{n}.webp') else None)
        if im: t=im.resize((170,170),Image.LANCZOS); sh.paste(t,(x,Z+6),t)
        x+=172
    for im,y in ((out[0],4),(out[1],90)): t=im.resize((80,80),Image.LANCZOS); sh.paste(t,(min(x,Z*2-84),Z+y),t)
    sh.save(f'{OD}{name}_sheet.jpg',quality=92); print(name,'scale',round(S*px/S0,3),[[round(v/S0,3) for v in o.getchannel('A').point(lambda x:255*(x>25)).getbbox()] for o in out])
ONLY=next((a[4:] for a in sys.argv if a.startswith('only')),'')
