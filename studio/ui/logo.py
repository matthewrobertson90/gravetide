from relief import *
from PIL import ImageFont
W,Hh=1440,560; S=1; f=ImageFont.truetype('fonts/gg.ttf',372); im=Image.new('L',(W,Hh),0); dr=ImageDraw.Draw(im); t='Gravetide'; bb=dr.textbbox((0,0),t,font=f); dr.text(((W-(bb[2]-bb[0]))/2-bb[0],(Hh-(bb[3]-bb[1]))/2-bb[1]-34),t,font=f,fill=255)
m=np.asarray(im)/255.; x,y=grid(W,Hh); rough=(fbm(W,Hh,24,4,3)-.5)*5+(fbm(W,Hh,90,4,8)-.5)*4; d=sd_mask(m)+rough*.55
r=np.random.RandomState(4)
def P(pt,rd,h=1.): return stroke(x,y,pt,rd,h)
# carved letters: outer cast rim, sunk stone face with a chiselled ridge
H=np.where(d<0,6+bevel(d,9,15),0); face=d<-9; dd=np.clip(-(d+9),0,60); H=np.where(face,13+dd*.42,H)
n=fbm(W,Hh,120,6,5); g=fbm(W,Hh,9,3,6); H=np.where(face,H+(n-.5)*9+(g-.5)*2.4,H)
cr=np.abs((fbm(W,Hh,260,6,17)*5)%1-.5)*2; H=np.where(face&(cr<.05),H-3.5,H)
a=ss(.8,-.8,d); org=np.zeros_like(H)
# a breaker rolling along the foot of the word, and kelp hanging off it
base=Hh*.715
def add(p,rd,h=1.): 
    global org; org=np.maximum(org,P(p,rd,h))
xs=np.linspace(60,W-60,60); add([(q,base+9*np.sin(q/74.)+4*np.sin(q/31.+1)) for q in xs],list(np.interp(np.linspace(0,1,60),[0,.08,.5,.92,1],[1,8,13,8,1])))
for i,(px,s,k) in enumerate(((190,1,1.25),(470,1,.95),(1000,-1,.95),(1265,-1,1.25))):
    add([(px+s*60*k,base+6),(px+s*95*k,base+20*k),(px+s*128*k,base+14*k),(px+s*126*k,base-4*k)],[7,6,4.4,1.2]); add([(px-s*110*k,base+8),(px-s*50*k,base+16),(px+s*8*k,base+36*k),(px+s*50*k,base+30*k),(px+s*54*k,base+4*k),(px+s*30*k,base-2*k),(px+s*24*k,base+12*k)],[3,9,12,10.5,8,5.5,2.2])
wv=org.copy()
for i in range(22):
    px=130+i*56+r.rand()*30; L=(26+r.rand()*58)*(.5+.9*np.sin(np.pi*i/21)); w=r.rand()*20-10; add([(px,base+8),(px+w,base+8+L*.4),(px-w*.8,base+8+L*.75),(px+w*.5,base+8+L)],[3.4,4,3,.4])
bm=np.zeros_like(a,bool); H=np.where(org>1,np.maximum(H*.6,12+org),H); 
al=np.maximum(a,ss(.6,2.4,org))
for i in range(150):
    c=[(300,base-40,110),(1180,base-70,120),(700,base,300),(150,base-140,60)][i%4]; px=c[0]+r.randn()*c[2]*.55; py=c[1]+r.randn()*46; 
    if not(0<px<W-1 and 0<py<Hh-1) or al[int(py),int(px)]<.6: continue
    rr=5+r.rand()*10; bm|=barnacle(H,x,y,px,py,rr,1.2,i); 
al=np.maximum(al,bm*.99)
rim=metal(H,GOLD,.34,5,rough=.3,noise_s=110,grit=.9); up=y/Hh
stone=matte(H,lerp(hexc('#e9dcc0')**2.2*1.25,hexc('#2c8a88')**2.2*1.05,ss(.36,.80,up+(n-.5)*.35)[...,None]),seed=9,gloss=.5,grit=1.1)
wave=matte(H,lerp(hexc('#1f8f8c')**2.2,hexc('#c8fff0')**2.2,ss(8,15,org)[...,None])*1.2,seed=3,gloss=1.4,grit=.5); 
c=np.where(face[...,None],stone,rim); c=np.where(((org>1)&(H>=12))[...,None],np.where((wv>=org-1e-3)[...,None],metal(H,GOLD*np.array([.9,1,.95]),.7,12,noise_s=70),matte(H,hexc('#2f6b52')**2.2*1.2,gloss=.7)),c); c=np.where(bm[...,None],matte(H,np.array([.66,.68,.58]),seed=5,gloss=.3),c)
s=np.roll(gf(al,9)*.95,(9,5),(0,1)); s=np.maximum(s,gf(al,26)*.55); C,A=over(np.zeros_like(c)+np.array([.003,.014,.018]),s,c,al); im=save('logo',C[90:520],A[90:520],(1080,322),q=90); print(im.size)
