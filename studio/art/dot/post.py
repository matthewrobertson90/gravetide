"""grade and cut both files from out/dot/<src>.png. python3 post.py final|prev [save]"""
import sys,numpy as np
from PIL import Image,ImageFilter,ImageDraw
src=sys.argv[1]; SAVE='save' in sys.argv; A='/home/claude/gravetide/assets/'; O='/home/claude/studio/out/dot/'
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def scr(a,b): return 1-(1-a)*(1-b)
def blob(w,h,cx,cy,r,sq=1): Y,X=np.mgrid[0:h,0:w].astype(np.float32); return np.exp(-((X/w-cx)**2+((Y/h-cy)*h/w/sq)**2)/r**2)[...,None]
def grade(im,small=False):
    a=np.asarray(im.convert('RGB')).astype(np.float32)/255; h,w=a.shape[:2]
    k=np.clip((a[...,0]-.7)/.25,0,1)*blob(w,h,.095,.285,.085)[...,0]; a[...,2]*=1-k*.55; a[...,1]*=1-k*.12           # flame back to amber
    a=a*.94; a=a+(a*a*(3-2*a)-a)*.55; l=a.mean(-1,keepdims=True); a=a+(1-ss(0,.35,l))*l*np.array([-.22,.02,.16])               # shade goes to ink blue
    a=scr(a,blob(w,h,.095,.285,.10)*np.array([.75,.42,.14])*(0 if small else .55)); a=scr(a,blob(w,h,.095,.30,.34)*np.array([.50,.27,.11])*(0 if small else .20))  # lantern bloom
    a=a*(1+.75*blob(w,h,.425,.365,.085)+.12*blob(w,h,.42,.44,.2))*(1-.30*ss(.66,.95,np.mgrid[0:h,0:w][1]/w)[...,None]*(1-ss(.60,.75,np.mgrid[0:h,0:w][0]/h))[...,None])                                                                                     # the eye goes to her face
    g=a.mean(-1,keepdims=True); a=g+(a-g)*.92
    Y,X=np.mgrid[0:h,0:w].astype(np.float32); v=np.hypot((X/w-.46)/.78,(Y/h-.46)/.80); a=a*(1-.72*ss(.55,1.15,v))[...,None]
    fl=np.array([10,20,23])/255; a=fl+np.clip(a,0,1)*(1-fl)
    return Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8))
im=Image.open(O+src+'.png'); g=grade(im); W,H=g.size
big=g.resize((640,720),Image.LANCZOS).filter(ImageFilter.UnsharpMask(12,10,0)).filter(ImageFilter.UnsharpMask(1,25,1))
# small one: tight on the face, lifted and simplified for 54 px
t=Image.open(O+'s_'+src+'.png').convert('RGBA').resize((160,160),Image.LANCZOS); q=np.asarray(t).astype(np.float32)/255; al=q[...,3:]; Y,X=np.mgrid[0:160,0:160]/160.; bg=np.array([13,25,29])/255*(1+1.3*np.exp(-((X-.75)**2+(Y-.35)**2)/.12))[...,None]
a=q[...,:3]**.80; a=a*(1+.22*blob(160,160,.45,.55,.3)+.45*blob(160,160,.46,.32,.13)); a=a+(a*a*(3-2*a)-a)*.45; l=a.mean(-1,keepdims=True); a=a+(1-ss(0,.35,l))*l*np.array([-.22,.02,.16]); a=l+(a-l)*.95; a=np.array([10,20,23])/255+a*.93; a=a*al+bg*(1-al); sm=Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8)).filter(ImageFilter.UnsharpMask(2,20,0))
D=A+'ui/' if SAVE else '/tmp/dot/'
for q in range(88,40,-2):
    big.save(D+'dot.webp',quality=q,method=6)
    import os
    if os.path.getsize(D+'dot.webp')<89000: break
for q in range(90,40,-2):
    sm.save(D+'dot_s.webp',quality=q,method=6)
    if os.path.getsize(D+'dot_s.webp')<13900: break
print(os.path.getsize(D+'dot.webp'),os.path.getsize(D+'dot_s.webp'))
# ---- she has to look like one of them
B=Image.new('RGB',(1500,900),(16,29,33)); x=10
def arch(i,w,h):
    i=i.convert('RGB'); r=w/h; W,H=i.size; nw=min(W,H*r); nh=nw/r; i=i.crop((int((W-nw)/2),0,int((W+nw)/2),int(nh))).resize((w,h),Image.LANCZOS); m=Image.new('L',(w*4,h*4),0); d=ImageDraw.Draw(m); d.ellipse((0,0,w*4,w*4),fill=255); d.rectangle((0,w*2,w*4,h*4),fill=255); return i,m.resize((w,h),Image.LANCZOS)
b2=Image.open(D+'dot.webp'); s2=Image.open(D+'dot_s.webp')
for f in (None,'ui/portrait_reaver','ui/portrait_pyre','ui/portrait_binder'):
    i,m=arch(b2 if f is None else Image.open(A+f+'.webp'),300,338); B.paste(i,(x,10),m); x+=315
x=10
for f in ('mon/r_ferryman','mon/r_diver','mon/r_boy','mon/b_harbour'): i=Image.open(A+f+'.webp').convert('RGBA').resize((400,400),Image.LANCZOS); B.paste(i,(x-40,360),i); x+=300
y=370
for z,i in ((108,b2),(108,s2),(54,s2),(54,b2)): q,m=arch(i,z,int(z*1.12)); B.paste(q,(1290,y),m); y+=int(z*1.12)+10
y=370
for f in ('reaver','pyre'):
    i=Image.open(A+f'ui/portrait_{f}.webp'); q,m=arch(i,108,121); B.paste(q,(1410-10,y),m); y+=131
    q,m=arch(i,54,60); B.paste(q,(1400,y+140),m)
B.save('/tmp/dot/cmp.png')
