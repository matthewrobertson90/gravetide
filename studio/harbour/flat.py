# paper, oilcloth, cyanotype soundings sheet, fog, sea chart sheet: numpy only
import numpy as np, sys
from PIL import Image, ImageFilter, ImageDraw
OUT='/home/claude/gravetide/assets/harbour/'; A='/home/claude/gravetide/assets/'
rng=np.random.default_rng(11)
def noise(h,w,sx,sy=None,oct=5,tile=False,seed=None):
    r=np.random.default_rng(seed) if seed is not None else rng; sy=sy or sx; out=np.zeros((h,w),np.float32); a=1; t=0
    for o in range(oct):
        gh,gw=max(2,int(round(h/sy*2**o))),max(2,int(round(w/sx*2**o)))
        if gh>h*1.5 or gw>w*1.5: break
        g=r.random((gh,gw)).astype(np.float32)
        if tile: g=np.pad(g,((2,3),(2,3)),mode='wrap'); im=Image.fromarray(g).resize((round((gw+5)*w/gw),round((gh+5)*h/gh)),3); x0,y0=round(2.5*w/gw),round(2.5*h/gh); g=np.asarray(im)[y0:y0+h,x0:x0+w]
        else: g=np.asarray(Image.fromarray(g).resize((w,h),3))
        out+=g*a; t+=a; a*=.55
    out/=t; return (out-out.min())/(out.max()-out.min())
def hexc(s): return np.array([int(s[i:i+2],16) for i in (1,3,5)],np.float32)
def ramp(t,*stops):
    t=np.clip(t,0,1); out=np.zeros(t.shape+(3,),np.float32)
    for (a,c),(b,d) in zip(stops,stops[1:]): m=((t>=a)&(t<=b))[...,None]; k=((t-a)/(b-a))[...,None]; out=np.where(m,hexc(c)*(1-k)+hexc(d)*k,out)
    return out
def blur(a,r): return np.asarray(Image.fromarray(np.clip(a*255,0,255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)),np.float32)/255
def relief(hm,k): gy,gx=np.gradient(hm); return np.clip(1+(gx+gy)*k,.4,1.7)   # lit from upper left when height rises to lower right is dark
def save(n,rgb,a=None,q=86):
    x=np.clip(rgb,0,255).astype(np.uint8); im=Image.fromarray(x) if a is None else Image.fromarray(np.dstack([x,np.clip(a*255,0,255).astype(np.uint8)])); im.save(OUT+n+'.webp',quality=q,method=6); print(n,im.size)
def edge(h,w,depth,seed,fine=26):
    y,x=np.mgrid[0:h,0:w].astype(np.float32); d=np.minimum(np.minimum(x,w-1-x),np.minimum(y,h-1-y)); n=noise(h,w,fine*3,oct=5,seed=seed); n2=noise(h,w,fine*9,oct=3,seed=seed+1); lim=depth*(.25+n*1.0+np.clip(n2-.62,0,1)*4); return np.clip((d-lim)/1.6,0,1),d-lim
def paper(h,w,seed,folds=(),light='#e8d7b0',mid='#cfb888',dark='#8d7146',dep=7,stain=.55):
    n=noise(h,w,260,oct=6,seed=seed); f=noise(h,w,7,3,oct=2,seed=seed+3); b=noise(h,w,520,oct=3,seed=seed+5); al,d=edge(h,w,dep,seed+7)
    t=.62+.42*(n-.5)+.035*(f-.5); ed=np.exp(-np.clip(d,0,None)/26); t=t-ed*.42
    for i in range(4): # tide rings
        cy,cx=rng.random()*h,rng.random()*w; r0=(.12+rng.random()*.22)*max(h,w); y,x=np.mgrid[0:h,0:w].astype(np.float32); rr=np.hypot(y-cy,x-cx)+ (noise(h,w,120,oct=4,seed=seed+20+i)-.5)*r0*.7; t-=stain*(.10*np.clip((r0-rr)/40,0,1)*np.clip(rr/r0,0,1)+.22*np.exp(-((rr-r0)/3.2)**2))*(.5+b)
    hm=blur(n,4)*2.4+blur(f,1.2)*.05
    sh=np.zeros((h,w),np.float32)
    for (ax,pos,s) in folds:
        y,x=np.mgrid[0:h,0:w].astype(np.float32); c=(x if ax=='v' else y)-pos*(w if ax=='v' else h)+(noise(h,w,300,oct=2,seed=seed+40)-.5)*9; sh=sh+s*.085*np.tanh(c/2.5)*np.exp(-np.abs(c)/30); t-=(.06+.10*b)*np.exp(-(c/1.6)**2)
    rgb=ramp(t,(0,'#4d3a22'),(.3,dark),(.62,mid),(1,light))*(relief(hm,4.4)+sh)[...,None]
    return rgb,al,d
W=sys.argv[1:]
def on(n): return not W or n in W
if on('sheet'):  # landscape chart sheet, lies on the cradle: 1080 x 620
    r,a,d=paper(620,1080,5,(('v',.333,1.2),('v',.667,-1.2),('h',.5,1))); r=np.clip(r*1.1+6,0,255); save('sheet',r,a)
if on('page'):   # a letter: portrait 900 x 1180, three folds
    r,a,d=paper(1180,900,31,(('h',.335,1.3),('h',.665,-1.3)),light='#efe4c6',mid='#dccba0',dark='#a08a5e',stain=.7); save('page',r,a)
if on('manifest'): # tall quiet paper for the odds, blue-grey ledger stock
    r,a,d=paper(1180,900,57,(),light='#e4dcc0',mid='#c9bf9c',dark='#8a8464',stain=.35,dep=5); save('manifest',r,a)
if on('oil'):  # waxed canvas tile
    n=512; y,x=np.mgrid[0:n,0:n]; weave=(np.sin(x*2*np.pi/4)*.5+np.sin(y*2*np.pi/4)*.5); c=noise(n,n,256,oct=6,tile=True,seed=3); f=noise(n,n,128,oct=4,tile=True,seed=4); cr=np.exp(-np.abs(f-.5)*46); hm=c*3+cr*1.1
    hm2=np.pad(hm,1,mode='wrap'); gy=(hm2[2:,1:-1]-hm2[:-2,1:-1])/2; gx=(hm2[1:-1,2:]-hm2[1:-1,:-2])/2; L=np.clip(1+(gx+gy)*4.5,.5,1.7)+weave*.035
    save('oil',ramp(.25+c*.5,(0,'#081a1d'),(.5,'#103036'),(1,'#1d4a4e'))*L[...,None],q=82)
if on('felt'):
    n=384; c=noise(n,n,192,oct=6,tile=True,seed=8); f=noise(n,n,6,oct=2,tile=True,seed=9); save('felt',ramp(.35+.3*c+.22*(f-.5),(0,'#06181b'),(.5,'#0e2b2f'),(1,'#1b4347')),q=80)
if on('fog'):
    n=512; c=noise(n,n,300,200,oct=6,tile=True,seed=14); c=np.clip((c-.34)*2.1,0,1); save('fog',np.ones((n,n,3))*hexc('#bfe0da'),c*c*(3-2*c),q=70)
if on('sound'):  # soundings: cyanotype of the sea bed with contour lines and depths
    n=1600; f=noise(n,n,620,oct=6,seed=77); y,x=np.mgrid[0:n,0:n].astype(np.float32); r=np.hypot(x-n/2,y-n/2)/(n/2); hgt=f*.62+.38*(1-np.clip(r,0,1.2)/1.2); s=blur(hgt,3)
    lv=s*26; ln=np.abs(lv-np.round(lv)); gy,gx=np.gradient(lv); g=np.hypot(gx,gy)+1e-4; line=np.clip(1.25-ln/g,0,1); big=(np.round(lv)%5==0); line=line*np.where(big,.75,.32)
    base=ramp(1-hgt,(0,'#1f6f86'),(.35,'#134f68'),(.65,'#0c354c'),(1,'#071f31')); g2=noise(n,n,5,oct=1,seed=79); base*=(.94+.12*g2)[...,None]; pap=noise(n,n,400,oct=5,seed=80); base*=(.86+.28*pap)[...,None]
    ink=hexc('#cdeef0'); rgb=base*(1-line[...,None]*.55)+ink*line[...,None]*.55
    im=Image.fromarray(np.clip(rgb,0,255).astype(np.uint8)).convert('RGBA'); ov=Image.new('RGBA',(n,n)); dr=ImageDraw.Draw(ov)
    for k in range(1,12): dr.ellipse([n/2-k*70,n/2-k*70,n/2+k*70,n/2+k*70],outline=(205,238,240,26 if k%2 else 44),width=1)
    for k in range(32): a=k*np.pi/16; dr.line([n/2+np.cos(a)*70,n/2+np.sin(a)*70,n/2+np.cos(a)*1100,n/2+np.sin(a)*1100],fill=(205,238,240,18 if k%4 else 40),width=1)
    from PIL import ImageFont
    try: ft=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerif-Italic.ttf',19)
    except Exception: ft=ImageFont.load_default()
    for i in range(210):
        px,py=rng.integers(40,n-40,2); dr.text((px,py),str(int(3+(1-hgt[py,px])*90)),font=ft,fill=(205,238,240,70))
    im=Image.alpha_composite(im,ov); a,d=edge(n,n,9,81); rgb=np.asarray(im.convert('RGB'),np.float32); hm=np.zeros((n,n),np.float32)
    for q in (.25,.5,.75):
        for c in (x,y): cc=c-q*n; hm+=np.exp(-np.abs(cc)/9)*np.sign(cc)*.5
    rgb=rgb*relief(hm+pap*2,4)[...,None]; ed=np.exp(-np.clip(d,0,None)/16)[...,None]; rgb=rgb*(1-ed*.5)+hexc('#9fc6c4')*ed*.22; save('sound',rgb,a,q=80)
if on('chart'): # the sea chart as an object: the painted chart, creased, worn through at the folds, torn at the rim
    n=1600; im=np.asarray(Image.open(A+'bio/atlas.webp').convert('RGB').resize((n,n)),np.float32); y,x=np.mgrid[0:n,0:n].astype(np.float32); hm=np.zeros((n,n),np.float32); wear=np.zeros((n,n),np.float32); wn=noise(n,n,40,oct=4,seed=90)
    for q,s in ((.25,1),(.5,-1),(.75,1)):
        for c in (x,y): cc=c-q*n+(noise(n,n,400,oct=2,seed=91)-.5)*4; hm+=s*np.exp(-np.abs(cc)/14)*np.sign(cc)*.6; wear+=np.exp(-(cc/2.0)**2)*np.clip(wn*1.8-.55,0,1)
    pn=noise(n,n,500,oct=6,seed=92); hm+=pn*2.6; rgb=im*1.12*relief(hm,4.6)[...,None]*(.84+.32*pn)[...,None]; w=np.clip(wear,0,1)[...,None]*.6; rgb=rgb*(1-w)+hexc('#b9a67c')*w
    a,d=edge(n,n,12,93,30); ed=np.exp(-np.clip(d,0,None)/9)[...,None]; rgb=rgb*(1-ed*.75)+hexc('#c9b484')*ed*.6; lum=rgb.mean(2,keepdims=True); rgb=rgb*(1-.34*np.clip((lum-105)/120,0,1)); save('seachart',rgb,a,q=80)

if on('envelope'):
    h,w=400,600; r,a,d=paper(h,w,103,(),light='#efe3c2',mid='#dac697',dark='#9c8354',dep=4,stain=.5); y,x=np.mgrid[0:h,0:w].astype(np.float32)
    # seams of the back flap pressing through, then a postmark and the ink of an address that ran
    for s in (1,-1): c=(y-(h*.02+ (x if s>0 else w-x)*.62)); r*=(1+.07*np.tanh(c/3)*np.exp(-np.abs(c)/26)*(y<h*.62))[...,None]
    ink=np.zeros((h,w),np.float32); sm=noise(h,w,60,oct=4,seed=104)
    for rr in (44,40,27): q=np.abs(np.hypot(x-w*.63,y-h*.27)-rr); ink=np.maximum(ink,np.clip(1.6-q,0,1)*(.35+.65*(sm>.45)))
    for k in range(5): q=np.abs(y-(h*.17+k*13)-5*np.sin(x/13)); ink=np.maximum(ink,np.clip(1.5-q,0,1)*((x>w*.69)&(x<w*.96))*(.3+.6*(sm>.45)))
    r=r*(1-.62*ink[...,None])+hexc('#3a2a3c')*.62*ink[...,None]
    save('envelope',r,a)
if on('stock'): # quiet ledger stock that tiles, for sheets of small print
    n=640; c=noise(n,n,320,oct=5,tile=True,seed=121); f=noise(n,n,5,oct=2,tile=True,seed=122); hm=np.pad(c*1.6,1,mode='wrap'); gy=(hm[2:,1:-1]-hm[:-2,1:-1])/2; gx=(hm[1:-1,2:]-hm[1:-1,:-2])/2
    save('stock',ramp(.55+.36*(c-.5)+.04*(f-.5),(0,'#8f7b52'),(.5,'#d6c594'),(1,'#efe5c4'))*np.clip(1+(gx+gy)*4,.8,1.2)[...,None],q=82)
