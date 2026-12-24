"""Grade: post.py <with-crowd tag> <no-crowd tag> <out name> [final]"""
import cv2,sys,numpy as np
from sky import fbm,lin
a,b,out=sys.argv[1:4]; rd=lambda t: cv2.imread(f'/tmp/key/{t}.hdr',-1)[...,::-1].astype(np.float32)
A,B=rd(a),rd(b); H,W=A.shape[:2]; k=W/1600; yy,xx=np.mgrid[0:H,0:W].astype(np.float32); X=xx/k; Y=yy/k; HZ=658
blur=lambda i,s: cv2.resize(cv2.GaussianBlur(cv2.resize(i,None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA),(0,0),max(.6,s*k/4)),(W,H),interpolation=cv2.INTER_CUBIC)
ss=lambda a,b,x: (lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
# the dead: how strongly the mirror remembers them. Slightly soft, slightly colder, gone before the buttons
D=A-B; D=np.where(np.abs(D).max(-1,keepdims=True)<.0015,0,D); D=D*.6+cv2.GaussianBlur(D,(0,0),1.3*k)*.4
neg=np.minimum(D,0); pos=np.maximum(D,0)*np.array([.93,1.05,1.05],np.float32)
f=(1-.75*ss(900,1010,Y))[...,None]
c=B+(neg*.95+pos*1.2)*f*(Y>HZ+1)[...,None]
# sea haze lying on the line, thicker round the village
n=fbm(X/210+5,Y/26+9,5,11)
hz=np.exp(-np.abs(Y-HZ+6)/np.where(Y<HZ,26,13))*(.30+.55*ss(.38,.66,n))*(.45+.55*np.exp(-((X-950)/420)**2)); fg=cv2.resize(cv2.imread('/tmp/key/fig.png',-1)[...,3],(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)/255; hz*=.55*(1-fg)*np.where(Y<HZ,1,.7)
c=c*(1-hz[...,None])+lin('#c9cdc6').astype(np.float32)*(hz*.62)[...,None]
# the tideline itself: the mirror is a stop darker than the air, and the edge is ruled
c*=np.where(Y<HZ,1,.70+.12*ss(HZ,HZ+120,Y))[...,None]**(1-fg)[...,None]; c*=(1-.35*np.exp(-((Y-HZ-1)/1.3)**2)*(1-fg))[...,None]
# lantern: bloom, air glow and the long broken streak on the wet
LX,LY=float(sys.argv[5]) if len(sys.argv)>5 else 783,float(sys.argv[6]) if len(sys.argv)>6 else 630
warm=lin('#ffb75e').astype(np.float32)
r=np.hypot(X-LX,Y-LY); c+=warm*(.20*np.exp(-(r/34)**1.1)+.050*np.exp(-(r/120)**1.1))[...,None]*(1-.6*fg)[...,None]
RY=LY+2*(HZ-LY)+199; s=ss(705,800,Y)*np.where(Y<RY,np.exp(-((RY-Y)/150)**2),np.exp(-((Y-RY)/105)**2)); s*=1-.9*fg; wob=(fbm(X/500+1,Y/9+3,3,5)-.5)*16*ss(720,1000,Y)
br=.25+.75*ss(.40,.60,fbm(X/140+8,Y/5.5+2,4,6)); wd=6+9*ss(730,1050,Y)
c+=lin('#ffc777').astype(np.float32)*(.42*s*br*np.exp(-((X-LX+wob)/(wd*.45))**2))[...,None]; c+=warm*(.80*s*br*np.exp(-((X-LX+wob)/wd)**2)+.055*s*np.exp(-((X-LX)/(wd*4.5))**2))[...,None]
# bloom
hi=np.maximum(c-.45,0); hi=np.minimum(hi,3); c+=(blur(hi,10)*.22+blur(hi,42)*.20)*(1-.72*fg)[...,None]
# keep the two quiet zones quiet
q=1-.55*ss(400,0,Y)-.50*ss(960,1330,Y); c*=q[...,None]
v=1-.38*np.clip(np.abs(X-800)/800,0,1)**2.4; c*=v[...,None]
# exposure + filmic shoulder, toe lifted to ink
c=np.maximum(c*1.55,0); c=np.where(c<.55,c,.55+(1-.55)*(1-np.exp(-(c-.55)/(1-.55))))
o=np.where(c<.0031308,c*12.92,1.055*np.maximum(c,1e-6)**(1/2.4)-.055)
L=(o@np.array([.3,.59,.11],np.float32))[...,None]; sat=o.max(-1,keepdims=True)-o.min(-1,keepdims=True)
ink=np.array([8,17,23],np.float32)/255; o=np.clip(o,0,1); o=o*.62+.38*(o*o*(3-2*o)); o=ink*.8+(1-ink*.8)*o
# split tone: salt in the lights, blue-black in the darks; leave the warm things alone
warmmask=np.clip((o[...,0:1]-o[...,2:3])*5,0,1); salt=np.array([244,236,220],np.float32)/244
o=o*(1-(ss(.45,.95,L)*(1-warmmask))*(1-salt*np.array([1.0,1.0,1.0],np.float32)))
# painterly: edge-preserving smoothing, then a breath of grain
u8=(np.clip(o,0,1)*255+np.random.default_rng(1).random(o.shape)).clip(0,255).astype(np.uint8)
if 'final' in sys.argv:
    p=cv2.bilateralFilter(u8,7,14,3); g=np.random.default_rng(2).normal(0,1,(H,W)).astype(np.float32); g=cv2.GaussianBlur(g,(0,0),.8*max(k,1))*2.4; m=p.astype(np.float32)+g[...,None]*(.35+.65*(1-ss(.0,.6,L))); u8=np.clip(m+.5,0,255).astype(np.uint8)
im=u8[...,::-1]; cv2.imwrite(f'/tmp/key/{out}.png',im)
t=cv2.resize(im,(1600,1400),interpolation=cv2.INTER_AREA) if W!=1600 else im
ph=cv2.resize(t[:,432:1168],(368,700),interpolation=cv2.INTER_AREA); sm=cv2.resize(t,(200,175),interpolation=cv2.INTER_AREA); sh=np.full((700,1180,3),40,np.uint8); sh[:,:800]=cv2.resize(t,(800,700),interpolation=cv2.INTER_AREA); sh[:,810:1178]=ph; cv2.imwrite(f'/tmp/key/{out}_sheet.png',sh); cv2.imwrite(f'/tmp/key/{out}_200.png',sm)
