"""painted sea-chart sheets, one per biome (cv2 only)"""
import sys; sys.path.insert(0,'/home/claude/studio/cards')
import numpy as np,cv2,math
from paint import fbm,warp,sm,lin
W,H=980,920; yy,xx=np.mgrid[0:H,0:W].astype(np.float32); X=xx/W; Y=yy/H
def hx(h): return np.float32([int(h[i:i+2],16) for i in(1,3,5)])/255
P=[dict(paper='#d9cda0',ink='#23423c',wash='#4f8f80',crop=(.10,.12,.8,.72)),dict(paper='#d9b98a',ink='#4a1f18',wash='#c05a38',crop=(.1,.08,.8,.75)),dict(paper='#cfd0bd',ink='#1e2c52',wash='#4a72a8',crop=(.1,.05,.8,.75)),dict(paper='#cdbcae',ink='#38224e',wash='#7a559a',crop=(.1,.08,.8,.75)),dict(paper='#e6cf9f',ink='#4e3826',wash='#a88458',crop=(.1,.08,.8,.75)),dict(paper='#cfe0cc',ink='#0f3e52',wash='#3a9aa4',crop=(.1,.08,.8,.75))]
def make(i):
    p=P[i]; r=np.random.default_rng(i*7+3); pa,ink,wa=hx(p['paper']),hx(p['ink']),hx(p['wash']); n=fbm(X*5,Y*4,i,6,i); f=fbm(X*60,Y*45,i,4,i+5); c=np.ones((H,W,3),np.float32)*pa; c*=(1+.22*n+.10*f)[...,None]
    e=np.minimum(np.minimum(X,1-X)*W/H,np.minimum(Y,1-Y)); c*=(1-.5*(1-sm(0,.16,e+.05*n)))[...,None]   # handled edges
    # the glimpse: a vignette of the place itself, watercolour over ink
    b=cv2.cvtColor(cv2.imread(f'/home/claude/gravetide/assets/bio/{i}.webp'),cv2.COLOR_BGR2RGB).astype(np.float32)/255; bh,bw=b.shape[:2]; x0,y0,w,h=p['crop']; b=b[int(y0*bh):int((y0+h*.72)*bh),int(x0*bw):int((x0+w)*bw)]; cx,cy,rx,ry=.5,.46,.325,.335
    q=np.zeros_like(c); X0,X1,Y0,Y1=int((cx-rx)*W),int((cx+rx)*W),int((cy-ry)*H),int((cy+ry)*H); s=cv2.resize(b,(X1-X0,Y1-Y0),interpolation=cv2.INTER_AREA); s=cv2.bilateralFilter(s,9,.12,7); l=s@np.float32([.3,.59,.11]); s=np.clip(((s/ max(np.percentile(l,96),.2))*.86),0,1)**.88; l=s@np.float32([.3,.59,.11]); ed=np.abs(l-cv2.GaussianBlur(l,(0,0),2.2)); s=s*(1-np.clip(ed*5,0,.75))[...,None]; q[Y0:Y1,X0:X1]=s
    d=np.hypot((X-cx)/rx,(Y-cy)/ry)+.16*fbm(X*7,Y*6,9,5,i+20); m=(1-sm(.80,.94,d))[...,None]; c=c*(1-m)+(q*.88+c*q*.28)*m
    layer=np.zeros((H,W),np.float32)
    def pl(P,w=1,k=1.,cl=False): cv2.polylines(layer,[np.int32(np.array(P)*[W*8,H*8])],cl,k,w,cv2.LINE_AA,3)
    rr=.955+.004*np.sin(np.linspace(0,60,200)); 
    # rhumb lines from the rose, and a second station
    m2=1-m[...,0]
    for (sx,sy),nn in(((.875,.78),32),((.12,.2),16)):
        for a in np.linspace(0,2*pi_,nn,endpoint=False): pl([(sx,sy),(sx+math.cos(a)*1.4,sy+math.sin(a)*1.4*W/H)],1,.35 if a%(pi_/4)>.01 else .55)
    # coastline by contour, hatched
    g=fbm(X*3.1+i*3,Y*2.6,2.2,6,i+40); la=((g>.10)&(d>1.0)).astype(np.uint8); cs,_=cv2.findContours(la,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); land=cv2.GaussianBlur(la.astype(np.float32),(0,0),2); sh=cv2.GaussianBlur(la.astype(np.float32),(0,0),16)*(1-land); c=c*(1-(sh*.55)[...,None])+wa*(sh*.55)[...,None]; c=c*(1-(land*.22*m2)[...,None])+hx('#8a6a3a')*(land*.22*m2)[...,None]
    for k in cs:
        if len(k)>60: cv2.drawContours(layer,[k],-1,.95,2,cv2.LINE_AA); z=k[::9,0]; [cv2.line(layer,(int(a),int(b_)),(int(a+r.uniform(6,13)),int(b_)),.45,1,cv2.LINE_AA) for a,b_ in z]
    num=np.zeros((H,W),np.uint8)
    for _ in range(80):  # soundings
        x,y=r.random()*.9+.05,r.random()*.9+.05
        if d[int(y*H),int(x*W)]>1.05: cv2.putText(num,str(r.integers(2,49)),(int(x*W),int(y*H)),cv2.FONT_HERSHEY_COMPLEX_SMALL,.55,150,1,cv2.LINE_AA)
    layer=np.maximum(layer,num.astype(np.float32)/255)
    # border of ticks
    for o,w in((.022,2),(.036,1),(.046,1)): cv2.rectangle(layer,(int(o*W),int(o*W)),(int(W-o*W),int(H-o*W)),.8,w,cv2.LINE_AA)
    for k in range(44): x=int((.036+k*(1-.072)/44)*W); x2=int((.036+(k+1)*(1-.072)/44)*W); (k%2==0) and [cv2.rectangle(layer,(x,int(y-W*.005)),(x2,int(y+W*.005)),.85,-1) for y in(.041*W,H-.041*W)]
    for k in range(32): y=int(.036*W+k*(H-.072*W)/32); y2=int(.036*W+(k+1)*(H-.072*W)/32); (k%2==0) and [cv2.rectangle(layer,(int(x-W*.005),y),(int(x+W*.005),y2),.85,-1) for x in(.041*W,W-.041*W)]
    # rose
    rx_,ry_=.875*W,.78*H
    for a0,R,wd in((pi_/8,38,.12),(pi_/4,54,.16),(0,78,.17)):
        for a in np.arange(0,2*pi_,pi_/2 if R!=38 else pi_/4)+a0:
            t=(rx_+math.cos(a)*R,ry_+math.sin(a)*R)
            for s_ in(-1,1): u=(rx_+math.cos(a+s_*pi_/4)*R*wd*1.5,ry_+math.sin(a+s_*pi_/4)*R*wd*1.5); T=np.int32([[rx_,ry_],t,u]); cv2.fillPoly(c,[T],tuple(float(v) for v in(ink if s_>0 else pa*1.08)),cv2.LINE_AA); cv2.polylines(layer,[T],True,.9,1,cv2.LINE_AA)
    for R in(44,48,86): cv2.circle(layer,(int(rx_),int(ry_)),R,.75,1,cv2.LINE_AA)
    k=np.clip(layer,0,1)*(.80+.35*f)*(m2*.97+.03); c=c*(1-k[...,None])+ink*k[...,None]
    # the route, in red, stopping at a cross
    red=hx('#b8281e'); lay=np.zeros((H,W),np.float32); Q=[(.10,.88),(.18,.72),(.15,.52),(.24,.38)]; Q=[Q,[(.92,.12),(.80,.16),(.86,.34),(.77,.42)],[(.30,.92),(.12,.86),(.05,.60),(.17,.55)],[(.93,.40),(.88,.22),(.70,.05),(.60,.10)],[(.08,.60),(.05,.30),(.12,.12),(.30,.13)],[(.55,.93),(.40,.96),(.30,.80),(.22,.84)]][i]; T=np.linspace(0,1,60); B_=np.array([[(1-t)**3*Q[0][z]+3*(1-t)**2*t*Q[1][z]+3*(1-t)*t*t*Q[2][z]+t**3*Q[3][z] for z in(0,1)] for t in T])*[W,H]; [cv2.line(lay,tuple(np.int32(B_[j])),tuple(np.int32(B_[j+1])),1,5,cv2.LINE_AA) for j in range(0,58,4)]; [cv2.line(lay,(int(Q[3][0]*W-s_*15),int(Q[3][1]*H-15)),(int(Q[3][0]*W+s_*15),int(Q[3][1]*H+15)),1,7,cv2.LINE_AA) for s_ in(-1,1)]; c=c*(1-lay[...,None]*.88)+red*lay[...,None]*.88
    # stains: rings, tide lines, drips
    for _ in range(3): x,y,R=r.random(),r.random(),r.uniform(.07,.16); q_=np.hypot((X-x)*W/H,Y-y)/R+.05*fbm(X*9,Y*9,_,4,i+60); c*=(1-.24*np.exp(-((q_-1)/.05)**2)*np.clip(.6+1.6*fbm(X*5,Y*5,_+3,3,i+90),0,1)*np.clip(d*2-1,.15,1)-.05*(q_<1))[...,None]
    t=Y-.86+.09*fbm(X*4,Y*0+i,.3,5,i+70); c=c*(1-(.30*sm(-.01,.01,t))[...,None]*(1-hx('#5a8078')))*(1-.35*np.exp(-(t/.006)**2))[...,None]
    if i==1:
        z=e+.05*fbm(X*7,Y*6,4,6,99)-.012; bu=1-sm(.02,.075,z); c=c*(1-bu[...,None]*.93)+hx('#140a08')*bu[...,None]*.93
    if i==3:
        mo=sm(.18,.42,fbm(X*9,Y*8,5,6,31))*(1-sm(.1,.42,e)); c=c*(1-mo[...,None]*.7)+hx('#5a4a78')*(.7+.8*f)[...,None]*mo[...,None]*.7
    for a in(1/3,2/3): c*=(1-.16*np.exp(-((X-a)*W/2.2)**2)+.08*np.exp(-((X-a)*W/2.2-2)**2))[...,None]
    c*=(1-.16*np.exp(-((Y-.5)*H/2.2)**2)+.08*np.exp(-((Y-.5)*H/2.2-2)**2))[...,None]
    cv2.imwrite(f'/home/claude/studio/letters/tex/{i}.png',(np.clip(c,0,1)*255).astype(np.uint8)[...,::-1])
pi_=math.pi
if __name__=='__main__': [make(i) for i in range(6)]
