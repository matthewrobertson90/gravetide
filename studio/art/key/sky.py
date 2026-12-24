"""Pre-dawn sky as an equirect HDR (forward = +Y is the centre column). Linear light."""
import numpy as np,cv2
rng=np.random.default_rng(7)
def lin(h): c=np.array([int(h[i:i+2],16)/255 for i in (1,3,5)]); return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
def fbm(u,v,oct=6,seed=0,g=.5):
    r=np.random.default_rng(seed); T=r.random((256,256)).astype(np.float32); out=0; a=1; s=0
    for o in range(oct):
        f=2**o; x=((u*f+o*37.1)%256).astype(np.float32); y=((v*f+o*91.7)%256).astype(np.float32)
        xi=np.floor(x).astype(int); yi=np.floor(y).astype(int); fx=x-xi; fy=y-yi; fx=fx*fx*(3-2*fx); fy=fy*fy*(3-2*fy); xi%=256; yi%=256; x1=(xi+1)%256; y1=(yi+1)%256
        out=out+a*((T[yi,xi]*(1-fx)+T[yi,x1]*fx)*(1-fy)+(T[y1,xi]*(1-fx)+T[y1,x1]*fx)*fy); s+=a; a*=g
    return out/s
W,H=8192,4096
def main():
    R=1400; el=np.linspace(np.pi/2,0,H//2,endpoint=False)[-R:]; az=(np.arange(W)+.5)/W*2*np.pi-np.pi
    A,E=np.meshgrid(az,el); d=np.degrees(E); az0=np.radians(6.5)
    top,mid,low,salt=lin('#0b151d'),lin('#1b2d38'),lin('#647c84'),lin('#f4e8d2')
    def stp(a,b): t=np.clip((d-a)/(b-a),0,1); return (t*t*(3-2*t))[...,None]
    c=mid*(1-stp(4,19))+top*stp(4,19); c=low*.72*(1-stp(.2,8))+c*stp(.2,8)
    side=np.exp(-((A-az0)/np.radians(13))**2)*.85+.15*np.exp(-((A-az0)/np.radians(45))**2)
    band=np.exp(-(d/1.7)**1.25)*side; c=c+(salt*.82)*band[...,None]
    c=c+lin('#a9b9ba')*(.20*np.exp(-d/4.5)*side)[...,None]
    # cloud deck projected on a plane so it closes towards the horizon
    k=1/np.tan(E+.035); X=np.sin(A)*k; Y=np.cos(A)*k
    n=fbm(X*.62+20,Y*1.9+40,7,3); n2=fbm(X*.2+3,Y*.55+9,4,5)
    m=np.clip((n*.65+n2*.35-.47)/.2,0,1); m=m*m*(3-2*m)
    fade=np.clip(d/1.6,0,1)*np.clip((30-d)/14,.45,1); m=(m*fade)[...,None]
    cloud=c*.50+lin('#0c1822')*.35; c=c*(1-m*.80)+cloud*m*.80
    # lit undersides just above the dawn
    e=np.clip((n-.50)/.07,0,1)*np.clip((.63-n)/.07,0,1)*np.exp(-((d-4)/3.5)**2)*side; c+=lin('#cfcfc6')*(e*.10)[...,None]
    img=np.zeros((H,W,3),np.float32); img[H//2-R:H//2]=c; img[:H//2-R]=top; img[H//2:]=lin('#0a1417')*.5
    img=cv2.resize(img,(W,H)); cv2.imwrite('/tmp/key/sky.hdr',img[...,::-1].astype(np.float32))
if __name__=='__main__': main()
