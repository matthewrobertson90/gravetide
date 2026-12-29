"""python3 cut.py : the raw pictures of gear.py (/tmp/gear) into one sheet, assets/prop/gear.webp, and where each thing is on it, studio/fx/src/6_gear.js. Strips (rope, chain, the two chalks) can be laid end to end. What lies on the ground brings its shadow with it."""
import os,json,numpy as np
from PIL import Image,ImageFilter
G=os.environ.get('GEAR_OUT','/tmp/gear'); RT=os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..')); U=88 # points to a unit, two units to a square
S=dict(rope=(2.9,2,.5),chain=(2.6,2,.36)); LIE=('float','bead','skull','anchor','hooks','coals','spores','tally')
W=dict(rope=2.9,chain=2.6,float=.9,bead=.5,cab_burn=1.04,cab_poison=1.04,cab_bleed=1.04,cab_out=1.04,tally=1.66,red=1.66,held=1.66,sea=1.66,skull=1.06,anchor=1.06,hooks=1.5,coals=1.6,spores=1.6,harp=1.4,peg=.6)
def pm(i): a=np.asarray(i.convert('RGBA')).astype(np.float32)/255; a[...,:3]*=a[...,3:]; return a
def un(a): a=a.copy(); k=np.maximum(a[...,3:],1e-4); a[...,:3]=a[...,:3]/k; return Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8))
def size(a,w,h): return np.stack([np.asarray(Image.fromarray(a[...,i]).resize((w,h),Image.LANCZOS)) for i in range(4)],-1).clip(0,1)
O={}
for n,w in W.items():
    i=Image.open(f'{G}/{n}.png'); a=pm(i); k=U/(i.width/w); a=size(a,round(i.width*k),round(i.height*k))
    if n in S:   # the end fades into the beginning
        L=S[n][1]*U; f=int(.27*U); x0=int((a.shape[1]-L)/2); b=a[:,x0:x0+L].copy(); t=np.linspace(0,1,f)[None,:,None]; b[:,:f]=b[:,:f]*t+a[:,x0+L:x0+L+f]*(1-t); q=np.where(b[...,3].max(1)>.08)[0]; a=b[max(0,q[0]-1):q[-1]+2]
    if n in LIE: # its shadow, down and to the right, away from the lantern
        m=int(.12*U) if n!='bead' else 6; b=np.zeros((a.shape[0]+2*m,a.shape[1]+2*m,4),np.float32); b[m:-m,m:-m]=a; s=Image.fromarray((b[...,3]*255).astype(np.uint8)); d=max(2,m//2); q=np.asarray(s.filter(ImageFilter.GaussianBlur(m*.45))).astype(np.float32)/255; q=np.roll(np.roll(q,d,0),d//2,1); q=np.maximum(q,np.asarray(s.filter(ImageFilter.GaussianBlur(2))).astype(np.float32)/255)*.72; b[...,3]=b[...,3]+q*(1-b[...,3]); a=b
    O[n]=un(a)
# chalk and red lead, rubbed onto wet stone by hand
R=np.random.default_rng(3)
def grit(w,h,s): z=R.random((max(2,int(h/s)+1),max(2,int(w/s)))); z=np.concatenate([z,z[:,:1]],1); return np.asarray(Image.fromarray((z*255).astype(np.uint8)).resize((w,h),Image.BICUBIC)).astype(np.float32)/255
for n,c in (('chalk',(.93,.70,.47)),('lead',(1.,.42,.25))):
    w,h=256,22; y=np.linspace(-1,1,h)[:,None]; g=.55*grit(w,h,2.2)+.45*grit(w,h,7); e=.62+.20*(grit(w,h,16)-.5); a=np.clip((e-np.abs(y))/.22,0,1)*np.clip((g-.30)/.20,.25 if n=='lead' else .06,1); b=np.zeros((h,w,4),np.float32); b[...,:3]=np.array(c)*(.80+.35*grit(w,h,3))[...,None]*a[...,None]; b[...,3]=a; O[n]=un(b.clip(0,1))
# on one sheet, tallest first
P={}; x=y=m=0; SW=768; Z=Image.new('RGBA',(SW,900))
for n,i in sorted(O.items(),key=lambda q:-q[1].height):
    if x+i.width>SW: x=0; y+=m+4; m=0
    Z.paste(i,(x,y)); P[n]=[x,y,i.width,i.height]; x+=i.width+4; m=max(m,i.height)
Z=Z.crop((0,0,SW,y+m)); f=RT+'/assets/prop/gear.webp'; Z.save(f,quality=88,method=6,alpha_quality=95,exact=False)
open(RT+'/studio/fx/src/6_gear.js','w').write('// where each thing lies on assets/prop/gear.webp. Made by studio/art/ground/cut.py\nconst GEAR_AT = {\n'+',\n'.join(f"  {k}: [{', '.join(map(str,v))}]" for k,v in P.items())+'\n};\n'); print(Z.size,os.path.getsize(f),P)
