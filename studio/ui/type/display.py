"""Gravetide Display. Drawn for the game: flared capitals after boat names and headstones. One rule makes it ours: every waist sits on one low line (WL), the tideline.
python3 display.py  writes assets/ui/gt-display.woff2 and .otf-like ttf beside it for the art tools. Shapes are built from a pen whose width depends on direction, with flared ends."""
import math,os,sys
import numpy as np
from shapely.geometry import Polygon,box,Point,MultiPolygon
from shapely.ops import unary_union
from shapely import affinity
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
D=os.path.dirname(os.path.abspath(__file__))+'/'; WL=.36
class Cut:
    """one size of letter: H height, S thick stem, T thin stroke, F how far an end flares, k width scale"""
    def __init__(s,H,S,T,F,k): s.H,s.S,s.T,s.F,s.k=H,S,T,F,k; s.w=H*WL
    def pen(s,P,w=None,f0=1,f1=1,thick=None,thin=None,n=90):
        """stroke along points; w overrides the direction-made width; f0,f1 flare at start and end"""
        P=np.asarray(P,float); d=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))]; L=d[-1]; t=np.linspace(0,L,n); X=np.interp(t,d,P[:,0]); Y=np.interp(t,d,P[:,1]); dx=np.gradient(X,t); dy=np.gradient(Y,t); m=np.hypot(dx,dy); dx/=m; dy/=m
        W=(thin or s.T)+((thick or s.S)-(thin or s.T))*np.abs(dy)**1.5 if w is None else np.full(n,float(w))
        r=s.H*.30; e=lambda q:np.clip(1-q/r,0,1)**2.6
        W=W+s.F*2*(f0*e(t)+f1*e(L-t)); return Polygon(np.r_[np.c_[X-dy*W/2,Y+dx*W/2],np.c_[X+dy*W/2,Y-dx*W/2][::-1]]).buffer(0)
    def v(s,x,y0=0,y1=None,w=None,f0=1,f1=1):  # upright; x is its left edge
        y1=s.H if y1 is None else y1; w=w or s.S; return s.pen([(x+w/2,y0),(x+w/2,y1)],w,f0,f1)
    def h(s,x0,x1,y,f0=0,f1=1,t=None): # bar; y is its centre
        t=t or s.T
        if y>s.H*.9: return s.pen([(x0,y),(x1,y)],t,f0*1.7,f1*1.7).intersection(box(-3000,0,4000,s.H))   # top and foot bars flare inwards only, so the lines they sit on stay true
        if y<s.H*.1: return s.pen([(x0,y),(x1,y)],t,f0*1.7,f1*1.7).intersection(box(-3000,0,4000,s.H))
        return s.pen([(x0,y),(x1,y)],t,f0,f1)
    def g(s,a,b,w,f0=1,f1=1): # diagonal, ends cut level
        a,b=np.array(a,float),np.array(b,float); u=(b-a)/np.hypot(*(b-a)); lo,hi=min(a[1],b[1]),max(a[1],b[1]); e=w*.9
        q=s.pen([a-u*e,b+u*e],w,f0,f1); return q.intersection(box(-3000,lo,4000,hi)) 
    def arc(s,cx,cy,rx,ry,a0,a1,n=70,p=2.25): # superellipse, degrees, anticlockwise from east
        t=np.radians(np.linspace(a0,a1,n)); c,q=np.cos(t),np.sin(t); return np.c_[cx+rx*np.sign(c)*np.abs(c)**(2/p),cy+ry*np.sign(q)*np.abs(q)**(2/p)]
    def ring(s,x0,x1,y0,y1,S=None,T=None,p=2.25):
        S=S or s.S*1.06; T=T or s.T*.94; o=Polygon(s.arc((x0+x1)/2,(y0+y1)/2,(x1-x0)/2,(y1-y0)/2,0,360,160,p)); return o.difference(Polygon(s.arc((x0+x1)/2,(y0+y1)/2,(x1-x0)/2-S,(y1-y0)/2-T,0,360,160,p*.94)))
    def bowl(s,x,xr,y0,y1,S=None): # a D shape open on the left, from x to xr
        S=S or s.S*1.02; T=s.T*.95; h=(y1-y0)/2; r=min(xr-x,h*1.22); k=xr-r
        o=unary_union([Polygon(s.arc(k,y0+h,r,h,-90,90,90,2.15)),box(x,y0,k+.5,y1)]); i=unary_union([Polygon(s.arc(k,y0+h,r-S,h-T,-90,90,90,2.05)),box(x-5,y0+T,k+.5,y1-T)]); return o.difference(i)
U=unary_union; OV=.014
def letters(c):
    H,S,T,F,k,w=c.H,c.S,c.T,c.F,c.k,c.w; o=H*OV; G={}; W=lambda f:f*H*k; f=F
    def A():
        a=W(.98); th=S*1.02; tn=T*1.12; x=a*.5; r=c.g((S*.55,0),(x+S*.03,H*1.0),tn,1,0); r2=c.g((a-S*.68,0),(x-S*.06,H*1.0),th,1,0); y=w*.80
        lx=S*.55+(x-S*.55)*y/H; rx=a-S*.68-(a-S*.68-x)*y/H; return U([r,r2,box(lx,y-T*.46,rx,y+T*.46)])
    G['A']=A()
    def B():
        m=w*1.22; return U([c.v(0),c.bowl(S*.5,W(.60),m-T*.45,H),c.bowl(S*.5,W(.66),0,m+T*.45)])
    G['B']=B()
    def C(end=48,s0=52):
        a=W(.88); P=c.arc(a*.52,H/2,a*.52-S*.53,H/2+o-T*.47,s0,360-end); return c.pen(P,None,.85,.75,S*1.06,T*.94,150)
    G['C']=C()
    G['D']=U([c.v(0),c.bowl(S*.5,W(.84),0,H,S*1.05)])
    G['E']=U([c.v(0),c.h(S*.5,W(.60),H-T/2),c.h(S*.5,W(.53),w),c.h(S*.5,W(.63),T/2)])
    G['F']=U([c.v(0),c.h(S*.5,W(.59),H-T/2),c.h(S*.5,W(.52),w)])
    def Gg():
        a=W(.92); P=c.arc(a*.51,H/2,a*.51-S*.53,H/2+o-T*.47,52,338); x=a-S*1.04; return U([c.pen(P,None,.85,0,S*1.06,T*.94,150).intersection(U([box(-99,-99,x+S*.5,H+99),box(x,-99,x+S*.98,w*.4),box(x,H*.6,a+400,H+99)])),c.v(x,H*.11,w+T*.5,S*.98,0,0),box(x-S*.02,H*.06,x+S*.5,H*.2).intersection(Polygon(c.arc(a*.51,H/2,a*.51,H/2+o,0,360))),c.h(a*.54,x+S*.98,w,1,0)])
    G['G']=Gg()
    G['H']=U([c.v(0),c.v(W(.80)-S),c.h(S*.5,W(.80)-S*.5,w,0,0)])
    G['I']=c.v(0)
    def J():
        x=W(.36); P=np.r_[[(x,H)],[(x,H*.30)],c.arc(x-H*.21,H*.22,H*.21,H*.22+o-T*.5,0,-105,40)]; return c.pen(P,None,1,1.1,S,T,140)
    G['J']=J()
    G['K']=U([c.v(0),c.g((S*.62,w*.72),(W(.70),H),T*1.15,0,1),c.g((S*1.38,w*1.36),(W(.74)-S*.25,0),S*1.0,0,1)])
    G['L']=U([c.v(0),c.h(S*.5,W(.58),T/2)])
    def M():
        a=W(1.06); return U([c.g((S*.36,0),(S*.98,H),T*1.05,1,.0),c.v(a-S*1.02,0,H,S,1,.6),c.g((S*.98,H),(a*.50,w*.42),S*.98,0,0),c.g((a-S*.72,H),(a*.50,w*.42),T*1.05,0,0)])
    G['M']=M()
    def N():
        a=W(.84); return U([c.v(0,0,H,T*1.12),c.v(a-T*1.12,0,H,T*1.12),c.g((T*.35,H),(a-T*.42,0),S*1.05,0,0)]).intersection(box(-99,0,2000,H))
    G['N']=N()
    G['O']=c.ring(0,W(.98),-o,H+o)
    G['P']=U([c.v(0),c.bowl(S*.5,W(.64),w*.86-T*.4,H)])
    G['Q']=U([c.ring(0,W(.98),-o,H+o),c.g((W(.54),H*.17),(W(1.0),-H*.15),S*.92,0,1)])
    G['R']=U([c.v(0),c.bowl(S*.5,W(.64),w*.94-T*.45,H),c.g((W(.30),w*1.08),(W(.72)-S*.3,0),S*1.02,0,1)])
    def Ss(hh=H,aw=.58):
        a=W(aw); T2=T*.95; y1=hh+o-T2/2; y0=-o+T2/2; ym=hh*.47; ru=(y1-ym)/2; rl=(ym-y0)/2; cx=a/2; R=a/2-S*.46
        top=c.arc(cx+a*.0,ym+ru,R*.93,ru,38,180,50); bot=c.arc(cx,y0+rl,R,rl,0,-146,55)
        A_,B_=top[-1],bot[0]; q=np.linspace(0,1,40)[1:-1]; P1=np.array([A_[0],ym-ru*.0]); P2=np.array([B_[0],ym+rl*.0]); z=q[:,None]; mid=(1-z)**3*A_+3*(1-z)**2*z*P1+3*(1-z)*z*z*P2+z**3*B_
        P=np.r_[top,mid,bot]; n=220; d=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))]; t=np.linspace(0,d[-1],n); X=np.interp(t,d,P[:,0]); Y=np.interp(t,d,P[:,1]); ker=np.ones(9)/9; 
        Xs=np.convolve(np.pad(X,4,'edge'),ker,'valid'); Ys=np.convolve(np.pad(Y,4,'edge'),ker,'valid'); u=t/d[-1]; dx=np.gradient(Xs,t); dy=np.gradient(Ys,t); m=np.hypot(dx,dy); dx/=m; dy/=m
        wd=T2+(S*1.04-T2)*np.exp(-((u-.5)/.17)**2)*1.0+(S*.80-T2)*(np.exp(-((u-.24)/.075)**2)+np.exp(-((u-.78)/.075)**2))*.55; r=H*.26; e=lambda q:np.clip(1-q/r,0,1)**2.4; wd+=2*F*(.95*e(t)+1.05*e(t[-1]-t)); return Polygon(np.r_[np.c_[Xs-dy*wd/2,Ys+dx*wd/2],np.c_[Xs+dy*wd/2,Ys-dx*wd/2][::-1]]).buffer(0)
    G['S']=Ss()
    a=W(.76); G['T']=U([c.v(a/2-S/2,0,H,S,1,0),c.h(0,a,H-T/2,1,1)])
    def Uu():
        a=W(.80); r=a/2; P=np.r_[[(S*.5,H)],[(S*.5,H*.42)],c.arc((a)/2-T*.0,H*.36,a/2-S*.5,H*.36+o-T*.47,180,360,60),[(a-S*.5,H*.42)],[(a-S*.5,H)]]; P[-2:,0]=P[-3,0]
        return U([c.pen(P,None,1,0,S,T*.95,160).difference(box(a*.55,H*.5,a+200,H+50)),c.v(P[-1,0]-T*.6+S*.5-T*.6,H*.0+H*.46,H,T*1.2,0,1)]) if 0 else c.pen(P,None,1,1,S,T*.95,170)
    G['U']=Uu()
    a=W(.94); G['V']=U([c.g((S*.68,H),(a*.5+S*.05,0),S*1.02,1,0),c.g((a-S*.55,H),(a*.5-S*.02,0),T*1.12,1,0)])
    def Ww():
        a=W(1.36); b=a*.5; return U([c.g((S*.68,H),(a*.29,0),S*.98,1,0),c.g((b+S*.02,H*.92),(a*.27,0),T*1.08,0,0),c.g((b-S*.10,H*.92),(a*.73,0),S*.98,0,0),c.g((a-S*.55,H),(a*.715,0),T*1.08,1,0)])
    G['W']=Ww()
    a=W(.86); G['X']=U([c.g((S*.72,H),(a-S*.62,0),S*1.02,1,1),c.g((a-S*.66,H),(S*.50,0),T*1.12,1,1)])
    a=W(.88); yy=U([c.g((S*.66,H),(a/2+S*.04,w*.80),S*1.0,1,0),c.g((a-S*.55,H),(a/2+S*.10,w*.80),T*1.15,1,0)]); G['Y']=U([c.v(a/2-S/2,0,w*1.12,S,1,0),yy.intersection(U([box(-99,w*1.10,2000,H),box(a/2-S/2,0,a/2+S/2,H)]))])
    a=W(.72); G['Z']=U([c.h(S*.1,a,H-T/2,1,0),c.h(0,a*1.02,T/2,0,1),c.g((a-S*.62,H-T*.3),(S*.62,T*.3),S*1.05,0,0)])
    G['Z']=U([G['Z'],box(a-S*.9,H-T,a,H),box(0,0,S*.9,T)]).intersection(box(-50,-F,2000,H+F))
    # figures
    G['zero']=c.ring(0,W(.72),-o,H+o,S*1.0,T)
    G['one']=U([c.v(W(.20),0,H,S,1,0),c.g((W(.02),H*.80),(W(.20)+S*.5,H),T*1.0,0,0)]); G['one']=U([c.v(W(.18),0,H,S,1,0),Polygon([(W(.18)+S*.5,H),(W(.02)-S*.1,H*.83),(W(.02),H*.76),(W(.18)+S*.2,H*.84)])])
    def two():
        a=W(.62); q=c.arc(a*.49,H-H*.29,a*.49-S*.46,H*.29+o-T*.47,158,-8,50); e=q[-1]; z=np.linspace(0,1,40)[1:,None]; P2=np.array([S*.45,T*.45]); m=(1-z)**2*e+2*(1-z)*z*np.array([e[0]*.96,H*.44])+z*z*P2; return U([c.pen(np.r_[q,m],None,1,0,S,T,150),c.h(S*.1,a*1.04,T/2,0,1)]).intersection(box(-50,0,2999,H+99))
    G['two']=two()
    def three():
        a=W(.60); m=H*.545; q=c.arc(a*.44,(H+m)/2,a*.44-S*.42,(H-m)/2+o-T*.47,150,-80,50); r=c.arc(a*.46,m/2+T*.1,a*.50-S*.46,m/2+o-T*.42,88,-150,60); return U([c.pen(q,None,1,0,S*.92,T,110),c.pen(r,None,0,1,S*1.02,T,130),c.h(a*.24,a*.60,m,0,0,T*1.1)])
    G['three']=three()
    a=W(.72); G['four']=U([c.v(a*.60,0,H,S,1,0),c.h(0,a*1.02,w*.72,0,1),c.g((T*.55,w*.72-T/2),(a*.60+S*.42,H),T*1.12,0,0)]).intersection(box(0,-9,3000,H))
    def five():
        a=W(.60); m=H*.58; r=c.arc(a*.46,m/2,a*.52-S*.46,m/2+o-T*.47,122,-150,70); x=r[0][0]; return U([c.pen(r,None,0,1,S*1.02,T,140),c.g((x-T*.18,r[0][1]-T*.62),(x+T*.30,H-T*.4),T*1.15,0,0),c.h(x-T*.15,a*.98,H-T/2-S*.03,0,1,S*.70)]).intersection(box(-99,-99,999,H+F*.2))
    G['five']=five()
    def six(rot=0):
        a=W(.68); m=H*.60; L=c.ring(0,a,-o,m,S*1.0,T); z=np.linspace(0,1,60)[:,None]; p0,p1,p2,p3=[np.array(q) for q in ((S*.5,m*.46),(S*.5,H*.78),(a*.50,H*.97),(a*.90,H*.985))]; P=(1-z)**3*p0+3*(1-z)**2*z*p1+3*(1-z)*z*z*p2+z**3*p3; r=U([L,c.pen(P,None,0,.7,S,T*.95)]); return affinity.rotate(r,180,origin=(a/2,H/2)) if rot else r
    G['six']=six(); G['nine']=six(1)
    a=W(.64); G['seven']=U([c.h(0,a,H-T/2,1,0),c.g((a-S*.52,H-T*.4),(a*.34,0),S*1.02,0,1),box(a-S*.8,H-T,a,H)])
    a=W(.66); m=H*.53; G['eight']=U([c.ring(a*.05,a*.95,m-T*.5,H+o,S*.86,T),c.ring(0,a,-o,m+T*.5,S*1.0,T)])
    d=S*1.06; dot=lambda x,y,q=d:Point(x,y).buffer(q/2,24)
    G['period']=dot(d/2,d/2); com=lambda x,y:U([dot(x,y),Polygon([(x+d*.5,y),(x+d*.46,y-d*.55),(x-d*.05,y-d*1.18),(x-d*.22,y-d*1.02),(x+d*.06,y-d*.4),(x,y)])])
    G['comma']=com(d/2,d/2); G['colon']=U([dot(d/2,d/2),dot(d/2,H*.58)]); G['semicolon']=U([com(d/2,d/2),dot(d/2,H*.58)]); G['periodcentered']=dot(d/2,H*.42)
    q=com(d/2,H-d*.5); G['quoteright']=q; G['quoteleft']=affinity.rotate(q,180,origin=(d/2,H-d*.8)); G['quotedblright']=U([q,affinity.translate(q,d*1.3)]); G['quotedblleft']=U([G['quoteleft'],affinity.translate(G['quoteleft'],d*1.3)])
    G['quotesingle']=Polygon([(0,H),(d*.8,H),(d*.55,H*.68),(d*.25,H*.68)]); G['quotedbl']=U([G['quotesingle'],affinity.translate(G['quotesingle'],d*1.2)])
    G['hyphen']=c.h(0,W(.34),H*.40,.5,.5); G['endash']=c.h(0,W(.55),H*.40,.5,.5); G['emdash']=c.h(0,W(.95),H*.40,.5,.5); G['plus']=U([c.h(0,W(.52),H*.44,.4,.4),c.pen([(W(.26),H*.44-W(.26)),(W(.26),H*.44+W(.26))],T,.4,.4)]); G['multiply']=affinity.rotate(affinity.scale(G['plus'],.8,.8),45); G['slash']=c.g((0,-H*.06),(W(.44),H*1.04),T*1.0,0,0)
    G['exclam']=U([dot(d/2,d/2),Polygon([(d*.0,H),(d*1.0,H),(d*.68,H*.30),(d*.32,H*.30)])])
    def ques():
        a=W(.50); q=c.arc(a*.47,H*.73,a*.47-S*.42,H*.27+o-T*.47,155,-40,50); e=q[-1]; m=np.array([[a*.50,H*.42],[a*.46,H*.28]]); return U([c.pen(np.r_[q,m],None,1,.3,S*.95,T,130),dot(a*.46,d/2)])
    G['question']=ques()
    p=c.pen(c.arc(H*.30,H*.45,H*.30-T*.5,H*.66,118,242),None,.3,.3,S*.72,T*.7); G['parenleft']=p; G['parenright']=affinity.scale(p,-1,1)
    r=H*.42; z=c.ring(0,r*.86,H-r,H+o,S*.62,T*.72); G['percent']=U([z,affinity.translate(z,W(.62),-(H-r)-o),c.g((W(.22),-o),(W(.76),H+o),T*.9,0,0)])
    G['numbersign']=U([c.g((W(.12),0),(W(.26),H),T,0,0),c.g((W(.38),0),(W(.52),H),T,0,0),c.h(0,W(.66),H*.34,0,0),c.h(0,W(.66),H*.66,0,0)])
    def amp():
        a=W(.80); up=c.ring(a*.17,a*.62,H*.52,H+o,S*.78,T*.9); lo=c.arc(a*.40,H*.28,a*.40-S*.5,H*.28+o-T*.47,125,350,70); return U([up,c.pen(np.r_[lo,[(a*.90,H*.50)]],None,0,1,S*1.02,T,150),c.g((a*.17+S*.5,H*.70),(a*.94,0),S*.90,0,1)])
    G['ampersand']=amp()
    return G
def accents(c):
    H,S,T=c.H,c.S,c.T; d=S*.92; y=H*1.12; ac=Polygon([(-S*.35,y),(-S*.02,y),(S*.95,y+S*1.25),(S*.15,y+S*1.45)]); dd=lambda x:Point(x,y+d*.55).buffer(d/2,20)
    return dict(acute=ac,grave=affinity.scale(ac,-1,1,origin=(0,0)),dieresis=U([dd(-S*.95),dd(S*.95)]),circumflex=Polygon([(-S*1.2,y),(-S*.75,y),(0,y+S*.72),(S*.75,y),(S*1.2,y),(S*.3,y+S*1.4),(-S*.3,y+S*1.4)]),tilde=c.pen([(-S*1.35,y+S*.35),(-S*.7,y+S*.85),(0,y+S*.6),(S*.7,y+S*.35),(S*1.35,y+S*.9)],T*.9,0,0),ring=Point(0,y+S*.5).buffer(S*.72,24).difference(Point(0,y+S*.5).buffer(S*.36,24)),cedilla=c.pen([(0,T*.2),(S*.1,-S*.35),(S*.62,-S*.72),(S*.3,-S*1.25),(-S*.55,-S*1.2)],T*.75,0,0))
ACC={'acute':'ÁÉÍÓÚÝ','grave':'ÀÈÌÒÙ','dieresis':'ÄËÏÖÜ','circumflex':'ÂÊÎÔÛ','tilde':'ÃÑÕ','ring':'Å','cedilla':'Ç'}; import unicodedata
def tidy(p,r=5): # nicks where strokes meet are filled, then the chisel softens every corner a little
    p=p.buffer(24,join_style=2,mitre_limit=2.2).buffer(-24,join_style=2,mitre_limit=2.2)
    p=p.buffer(-r*.55,8).buffer(r*1.1,8).buffer(-r*.55,8); return p.simplify(.42)
def draw(p):
    pen=TTGlyphPen(None)
    for q in (p.geoms if isinstance(p,MultiPolygon) else [p]):
        if q.area<30: continue
        for ring,cw in [(q.exterior,1)]+[(i,0) for i in q.interiors]:
            P=list(ring.coords)[:-1]; ar=sum(P[i][0]*P[(i+1)%len(P)][1]-P[(i+1)%len(P)][0]*P[i][1] for i in range(len(P))); P=P if (ar<0)==bool(cw) else P[::-1]; P=[(round(x),round(y)) for x,y in P]; P=[a for a,b in zip(P,P[1:]+P[:1]) if a!=b]
            if len(P)<3: continue
            pen.moveTo(P[0]); [pen.lineTo(a) for a in P[1:]]; pen.closePath()
    return pen.glyph()
def build():
    big=Cut(1400,262,134,40,1.0); sm=Cut(1110,234,126,34,1.07); shapes={}; cmap={}; H0=big.H
    L=letters(big); l=letters(sm); names={**{chr(i):chr(i) for i in range(65,91)}}
    for n,g in L.items(): shapes[n]=g
    for i in range(65,91): shapes[chr(i).lower()+'.sc']=l[chr(i)]; cmap[ord(chr(i).lower())]=chr(i).lower()+'.sc'; cmap[i]=chr(i)
    for n,u in dict(zero='0',one='1',two='2',three='3',four='4',five='5',six='6',seven='7',eight='8',nine='9',period='.',comma=',',colon=':',semicolon=';',periodcentered='·',quoteright='’',quoteleft='‘',quotedblright='”',quotedblleft='“',quotesingle="'",quotedbl='"',hyphen='-',endash='–',emdash='—',plus='+',multiply='×',slash='/',exclam='!',question='?',parenleft='(',parenright=')',percent='%',numbersign='#',ampersand='&').items(): cmap[ord(u)]=n
    for a,s in ACC.items():
        for ch in s:
            b=unicodedata.normalize('NFD',ch)[0]
            for up in (1,0):
                C=big if up else sm; g=shapes[b if up else b.lower()+'.sc']; ac=accents(C)[a]; x0,_,x1,_=g.bounds; n=f'u{ord(ch if up else ch.lower()):04X}'; shapes[n]=U([g,affinity.translate(ac,(x0+x1)/2)]); cmap[ord(ch if up else ch.lower())]=n
    glyphs={'.notdef':draw(box(100,0,600,H0).difference(box(180,80,520,H0-80))),'space':TTGlyphPen(None).glyph()}; adv={'.notdef':700,'space':520}; prof={}; ys=np.linspace(20,H0-20,28)
    for n,g in shapes.items():
        g=tidy(g); x0,_,x1,_=g.bounds; g=affinity.translate(g,-x0); shapes[n]=g; wd=x1-x0; lp,rp=[],[]
        for y in ys:
            s=g.intersection(box(-9,y-14,wd+9,y+14)); lp.append(np.nan if s.is_empty else s.bounds[0]); rp.append(np.nan if s.is_empty else wd-s.bounds[2])
        prof[n]=(np.array(lp),np.array(rp),wd)
    # sidebearings: from how much air each side already holds. Then kerning evens out each pair to the same average gap
    CAP=230; TARGET=300; side=lambda p:float(np.nanmean(np.minimum(np.nan_to_num(p,nan=CAP) if 0 else p[~np.isnan(p)],CAP)))
    sb={}
    for n,(lp,rp,wd) in prof.items(): sb[n]=(max(46,TARGET/2-side(lp)*.60),max(46,TARGET/2-side(rp)*.60))
    fig=['zero','one','two','three','four','five','six','seven','eight','nine']; fw=max(prof[n][2]+sum(sb[n]) for n in fig if n!='one')
    for n,g in shapes.items():
        a,b=sb[n]; wd=prof[n][2]
        glyphs[n]=draw(affinity.translate(g,a)); adv[n]=round(wd+a+b)
    K=[]; al=[n for n in shapes if (len(n)==1 or n.endswith('.sc'))]+['quoteright','comma','period','hyphen']
    for a in al:
        for b in al:
            A,B=prof[a][1]+sb[a][1],prof[b][0]+sb[b][0]; g=np.minimum(np.nan_to_num(A,nan=CAP+90),CAP+90)+np.minimum(np.nan_to_num(B,nan=CAP+90),CAP+90); ok=~(np.isnan(prof[a][1])&np.isnan(prof[b][0])); m=np.nanmean(np.minimum(g[ok],420)); mn=np.nanmin(A+B) if np.isfinite(np.nanmin(A+B)) else 200
            t=(TARGET*1.10-m)*.70; near=np.min(g[ok]); t=max(t,112-near); t=min(t,34)
            if abs(t)>12: K.append((a,b,round(t)))
    order=list(glyphs); fb=FontBuilder(2000,isTTF=True); fb.setupGlyphOrder(order); cmap[32]='space'; cmap[160]='space'; fb.setupCharacterMap(cmap); fb.setupGlyf(glyphs); fb.setupHorizontalMetrics({n:(adv[n],(glyphs[n].xMin if hasattr(glyphs[n],'xMin') and glyphs[n].numberOfContours else 0)) for n in order}); fb.setupHorizontalHeader(ascent=1780,descent=-440); fb.setupNameTable(dict(familyName='Gravetide Display',styleName='Regular',uniqueFontIdentifier='GravetideDisplay-1',fullName='Gravetide Display',psName='GravetideDisplay-Regular',version='Version 1.0')); fb.setupOS2(sTypoAscender=1780,sTypoDescender=-440,sTypoLineGap=0,usWinAscent=1950,usWinDescent=460,sCapHeight=1400,sxHeight=1090); fb.setupPost()
    addOpenTypeFeaturesFromString(fb.font,'languagesystem DFLT dflt; languagesystem latn dflt; feature kern {\n'+'\n'.join(f'pos {a} {b} {t};' for a,b,t in K)+'\n} kern;'); fb.save(D+'gt-display.ttf'); fb.font.flavor='woff2'; fb.save(D+'../../../assets/ui/gt-display.woff2'); print(len(order),'glyphs',len(K),'pairs',os.path.getsize(D+'../../../assets/ui/gt-display.woff2'))
if __name__=='__main__': build()
