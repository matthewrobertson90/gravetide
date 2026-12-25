"""Outline primitives for Gravetide Bronze. All outlines are cubic contours:
a contour is a list of on-curve start + segments: [(x,y), ('l',(x,y)) | ('c',(x,y),(x,y),(x,y)), ...] closed."""
import math
from math import cos,sin,radians
def D(a): return (cos(radians(a)),sin(radians(a)))
def add(p,d,k): return (p[0]+d[0]*k,p[1]+d[1]*k)
def dist(a,b): return math.hypot(a[0]-b[0],a[1]-b[1])
def handles(p0,a0,p1,a1,k,kh):
    d0,d1=D(a0),D(a1); c=dist(p0,p1)
    da=(a1-a0+180)%360-180
    chord=math.degrees(math.atan2(p1[1]-p0[1],p1[0]-p0[0]))
    e0=abs((chord-a0+180)%360-180); e1=abs((chord-a1+180)%360-180)
    if kh is None and e0<.4 and e1<.4: return None
    det=d0[0]*d1[1]-d0[1]*d1[0]
    if kh is None and abs(det)>.03:
        rx,ry=p1[0]-p0[0],p1[1]-p0[1]
        u=(rx*d1[1]-ry*d1[0])/det; v=(d0[0]*ry-d0[1]*rx)/det
        if u>0 and v>0 and u<2.2*c and v<2.2*c:
            return add(p0,d0,k*u),add(p1,d1,-k*v)
    a,b=kh or (.36,.36)
    return add(p0,d0,a*c),add(p1,d1,-b*c)
def cap(p,q,cup):
    """straight or slightly hollowed cut from p to q (cup>0 bites into the stroke, which lies to the left of p->q)"""
    if not cup: return ('l',q)
    dx,dy=q[0]-p[0],q[1]-p[1]; n=math.hypot(dx,dy); nx,ny=-dy/n,dx/n
    c=cup*4/3
    return ('c',(p[0]+dx*.3+nx*c,p[1]+dy*.3+ny*c),(p[0]+dx*.7+nx*c,p[1]+dy*.7+ny*c),q)
def stroke(nodes,cup0=0,cup1=0,K=.585):
    """nodes: (x,y,angle,left,right[,opts]). opts: k,kl,kr tensions for the segment leaving the node,
    hl,hr explicit handle fractions, L=(along,out,turn) / R=... end-point displacement (away from the stroke) and outward turn"""
    n=len(nodes); sides={}
    for sd,sg in (('L',1),('R',-1)):
        pts=[]
        for i,nd in enumerate(nodes):
            x,y,a=nd[:3]; w=nd[3] if sg>0 else nd[4]; o=nd[5] if len(nd)>5 else {}
            p=add((x,y),D(a+90*sg),w); ang=a
            dy=o.get('d'+sd,0)
            if dy: p=add(p,D(a),dy)
            e=o.get(sd)
            if e:
                dirn=-1 if i==0 else 1
                p=add(add(p,D(a),e[0]*dirn),D(a+90*sg),e[1]); ang=a+sg*e[2]*dirn
            pts.append((p,ang,o))
        sides[sd]=pts
    out=[sides['L'][0][0]]
    lw=lambda o,s:(o.get('k'+s,o.get('k',K)),o.get('h'+s))
    for i in range(n-1):
        p0,a0,o=sides['L'][i]; p1,a1,_=sides['L'][i+1]; k,h=lw(o,'l')
        hh=handles(p0,a0,p1,a1,k,h); out.append(('l',p1) if hh is None else ('c',hh[0],hh[1],p1))
    # contour runs along left side forward -> clockwise around stroke body to right
    out.append(cap(sides['L'][-1][0],sides['R'][-1][0],-cup1))
    for i in range(n-1,0,-1):
        p1,a1,_=sides['R'][i]; p0,a0,o=sides['R'][i-1]; k,h=lw(o,'r')
        hh=handles(p0,a0,p1,a1,k,h); out.append(('l',p0) if hh is None else ('c',hh[1],hh[0],p0))
    out.append(cap(sides['R'][0][0],sides['L'][0][0],-cup0))
    return out
def ring(x0,y0,x1,y1,sl,sr,tt,tb,tilt=0,ko=.575,ki=.595,cx=None,tilto=0):
    """bowl: outer ellipse-like contour and a counter whose axis leans by tilt"""
    if cx is None: cx=(x0+x1)/2
    cy=(y0+y1)/2
    def el(x0,y0,x1,y1,cx,cy,k,t,rev):
        T,B=(cx-t,y1),(cx+t,y0); Lp,Rp=(x0,cy-t*.55),(x1,cy+t*.55)
        c=[T,('c',(T[0]+(x1-T[0])*k,y1),(x1,Rp[1]+(y1-Rp[1])*k),Rp),('c',(x1,Rp[1]-(Rp[1]-y0)*k),(B[0]+(x1-B[0])*k,y0),B),
           ('c',(B[0]-(B[0]-x0)*k,y0),(x0,Lp[1]-(Lp[1]-y0)*k),Lp),('c',(x0,Lp[1]+(y1-Lp[1])*k),(T[0]-(T[0]-x0)*k,y1),T)]
        return reverse(c) if rev else c
    return [el(x0,y0,x1,y1,cx,cy,ko,tilto,False),el(x0+sl,y0+tb,x1-sr,y1-tt,cx+(sl-sr)/2,cy+(tb-tt)/2,ki,tilt,True)]
def reverse(c):
    pts=[c[0]]; segs=[]
    prev=c[0]; seq=[]
    for s in c[1:]:
        seq.append((prev,s)); prev=s[-1]
    out=[prev]
    for p,s in reversed(seq):
        out.append(('l',p) if s[0]=='l' else ('c',s[2],s[1],p))
    return out
def stem(xb,xt,y0,y1,w,bl=0,br=0,tl=0,tr=0,dbl=0,dbr=0,dtl=0,dtr=0,mid=.5,wb=None,wt=None,hw=(.56,.22),cupt=0,cupb=0):
    """stroke with hollowed sides and horizontal cuts. xb/xt = centre at foot/head, w = horizontal width at the waist;
    bl,br,tl,tr = flare at each corner, d.. = vertical shift of each corner (sheared cuts)"""
    dx,dy=xt-xb,y1-y0
    ym=y0+dy*mid; xm=xb+dx*mid
    P={'bl':(xb-w/2-bl,y0+dbl),'br':(xb+w/2+br,y0+dbr),'tl':(xt-w/2-tl,y1+dtl),'tr':(xt+w/2+tr,y1+dtr)}
    ax=(dx/dy)
    def half(sgn,corner,f,up):
        c=P[corner]; m=(xm+sgn*w/2,ym); Ly=c[1]-ym
        if abs(f)<.01 : return m,None,None,c
        h1=(m[0]+ax*Ly*hw[0],ym+Ly*hw[0]); 
        yy=c[1]-Ly*hw[1]; base=m[0]+ax*(yy-ym)
        h2=(base+sgn*f*.10,yy)
        return m,h1,h2,c
    out=[P['tl'],cap(P['tl'],P['tr'],-cupt)]
    m,h1,h2,c=half(1,'tr',tr,1); out.append(('l',m) if h1 is None else ('c',h2,h1,m))
    m,h1,h2,c=half(1,'br',br,0); out.append(('l',c) if h1 is None else ('c',h1,h2,c))
    out.append(cap(P['br'],P['bl'],-cupb))
    m,h1,h2,c=half(-1,'bl',bl,0); out.append(('l',m) if h1 is None else ('c',h2,h1,m))
    m,h1,h2,c=half(-1,'tl',tl,1); out.append(('l',c) if h1 is None else ('c',h1,h2,c))
    return out
def poly(*p): return [p[0]]+[('l',q) for q in p[1:]]+[('l',p[0])]
def xf(cs,a=1,b=0,c=0,d=1,e=0,f=0):
    m=lambda p:(p[0]*a+p[1]*c+e,p[0]*b+p[1]*d+f)
    r=[[m(k[0])]+[(s[0],)+tuple(m(q) for q in s[1:]) for s in k[1:]] for k in cs]
    return [reverse(k) for k in r] if a*d-b*c<0 else r
def move(cs,dx=0,dy=0): return xf(cs,e=dx,f=dy)
def area(c):
    P=[c[0]]; 
    for s in c[1:]:
        if s[0]=='l': P.append(s[1])
        else:
            p0=P[-1]
            for i in range(1,9):
                t=i/8;u=1-t
                P.append(tuple(u**3*p0[j]+3*u*u*t*s[1][j]+3*u*t*t*s[2][j]+t**3*s[3][j] for j in (0,1)))
    return sum(P[i][0]*P[(i+1)%len(P)][1]-P[(i+1)%len(P)][0]*P[i][1] for i in range(len(P)))/2
