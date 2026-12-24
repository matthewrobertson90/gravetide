"""Night, haze, the level line and the lamp's halo: icon-512.png, icon-192.png and assets/ui/mark.webp. python3 icon_make.py [folder]"""
import sys,os; import numpy as np,cv2; from PIL import Image; import water as w
R=os.path.dirname(os.path.abspath(__file__))+'/../../../'; D=sys.argv[1]+'/' if len(sys.argv)>1 else None
im=np.asarray(Image.open('/home/claude/studio/out/logo/icon.png')).astype('f4')/255; n=im.shape[0]; F=3.62; s=n/F; zc=.56; row=int(round(n/2+(zc-.012)*s)); hz=int(n/2+(zc-.62)*s)
y,x=np.mgrid[0:n,0:n].astype('f4'); X=(x-n/2)/s; Z=zc-(y-n/2)/s; A=im[...,3]; L=w.lin(im[...,:3])
q=np.asarray(Image.open('/home/claude/studio/out/logo/icon_mask.png')).astype('f4')/255
# the stone's own coverage, from a render without the water
wall=q[...,3]*(Z>=0); qs=w.lin(q[...,:3]); edge=((wall<.995)&(Z>=0))[...,None]; L=np.where(edge,qs,L)
ink=w.hx('#0a1417'); air=w.hx('#1f4350'); r=np.sqrt((X/1.75)**2+((Z-.75)/1.6)**2); bg=ink*.75+(air-ink)*(np.exp(-(r*1.35)**2)*.85)[...,None]
# beyond the stone the water keeps only its sheen, so sky and sea meet in haze and not in a hard second horizon
far=np.clip((Z+.02)/.64,0,1)**.6*.62+.38; sea=L*A[...,None]+bg*(1-A[...,None]); W=np.where((Z<.62)[...,None],sea*(1-far[...,None])+bg*far[...,None],bg); full=L*wall[...,None]+W*(1-wall[...,None])
low=Z<0; lum=L@np.array([.3,.55,.15],'f4'); cool=np.array([.62,1.06,1.06],'f4'); warm=np.clip((L[...,0]-L[...,2]*1.6)*6,0,1); refl=L*cool*(1-warm[...,None])*1.25+(lum*warm)[...,None]*np.array([1.85,1.12,.34],'f4')+bg*.35; refl+=(1-warm[...,None])*w.hx('#78cfc4')*(lum*.55)[...,None]; hot=np.clip((lum-.45)*2.2,0,1)[...,None]; refl=refl*(1-hot)+hot*np.array([1.,.64,.22],'f4')*np.clip(lum,0,1.)[...,None]*1.35; full=np.where(low[...,None],refl,full)
fade=np.clip(1-np.clip((-Z-.25)/1.15,0,1),0,1)[...,None]; full=np.where(low[...,None],full*fade+bg*.55*(1-fade),full)
def bloom(P):
    h=np.clip(P-.8,0,None)*np.array([1,.72,.36],'f4'); g=sum(cv2.GaussianBlur(h,(0,0),k*s)*a for k,a in ((.03,.5),(.10,.7),(.30,.9))); return P+g
full=bloom(full)
def ln(P,rgba): return w.line(rgba,s,row,(-1.62+F/2),(1.62+F/2),(np.abs((np.arange(n)-n/2)/s)<.92),w=.011,fade=.75,glow=.12,hotk=.25)
ic=ln(full,np.dstack([full,np.ones((n,n),'f4')])); O=Image.fromarray((w.srgb(ic[...,:3])*255+.5).clip(0,255).astype('u1'))
# the mark alone: the same stone, on a pool of its own water that has no edge
e=np.sqrt((X/1.32)**2+(np.minimum(Z,0)/1.12)**2); pool=np.where(low,np.clip((1-e)/.62,0,1),0); pool=pool*pool*(3-2*pool); a=np.maximum(wall*(~low),pool*low); halo=np.exp(-((X/.5)**2+((Z-.5)/.5)**2))
m=ln(full,np.dstack([full*a[...,None],a])); M=Image.fromarray((w.straight(m)*255+.5).clip(0,255).astype('u1'),'RGBA')
def put(i,name,z,**k): p=(D+name) if D else R+('assets/ui/' if name[0]=='m' else '')+name; (i.resize((z,z),3) if i.width!=z else i).save(p,**k); print(p,os.path.getsize(p))
put(O,'icon-512.png',512,optimize=True); put(O,'icon-192.png',192,optimize=True); put(M,'mark.webp',512,quality=88,method=6)
if D:
    S=Image.new('RGB',(1130,790),(16,26,30)); S.paste(O.resize((512,512),3),(0,0)); q=M.resize((512,512),3); S.paste(q,(560,0),q); u=530
    for i,z in enumerate((192,96,72,48,32)): S.paste(O.resize((z,z),3),(sum((192,96,72,48,32)[:i])+20*i,u))
    S.paste(O.resize((48,48),3).resize((240,240),0),(600,u)); q=M.resize((96,96),3); S.paste(q,(900,u),q); S.save(D+'p2.png')
