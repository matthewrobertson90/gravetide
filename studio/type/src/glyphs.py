"""Gravetide Bronze - drawing instructions. G(w).draw(name) -> list of cubic contours. w: 0 = Regular, 1 = Bold."""
from pen import *
def P(*p):
    c=poly(*p); return reverse(c) if area(c)>0 else c
class G:
    H=700; X=505; A=752; DE=-208; ys=None; bk=1; ov=10; FIG=690
    def __init__(s,w):
        s.w=w; L=s.L=lambda r,b:r+(b-r)*w
        s.S=L(105,150); s.T=L(76,100); s.s=L(97,138); s.t=L(68,88); s.F=L(27,25); s.f=L(21,19)
        s.fb=L(44,42); s.dr=L(46,50)
        s.J=L(28,43)       # how far a thin join is sunk into its stem
        s.BAR=L(306,300)   # tide line: centre of the cap crossbar, low
        s.EB=L(228,222)    # underside.. lower-case e bar
    def draw(s,n): return getattr(s,'g_'+n)()
    # ---- parts
    def vst(s,x,y0=0,y1=None,w=None,**k):
        """cap stem, x = left edge at waist"""
        w=w or s.S; y1=s.H if y1 is None else y1; f=dict(bl=s.F,br=s.F,tl=s.F,tr=s.F); f.update(k)
        return stem(x+w/2,x+w/2,y0,y1,w,**f)
    def lst(s,x,y0=0,y1=None,w=None,**k):
        """lower-case stem with the barbed, sheared head"""
        w=w or s.s; y1=s.X if y1 is None else y1; f=dict(bl=s.f,br=s.f,tl=s.fb,tr=0,dtl=-s.dr); f.update(k)
        return stem(x+w/2,x+w/2,y0,y1,w,**f)
    def leg(s,x,y,yr=None):
        """nodes of a right-hand leg going down to the baseline; x = outer (right) edge"""
        return [(x,y,-90,0,s.s,dict(hl=(.62,.24),hr=(.62,.24))),(x,0,-90,0,s.s,dict(L=(0,s.f,11),R=(0,s.f,11)))]
    def arch(s,x0,x1,xh=None,y0=None,leg=True):
        xh=xh or s.X; t=s.t
        n=[(x0,xh*.60,70,0,s.L(30,40),dict(kl=.62,kr=.6)),(x0+(x1-x0)*.575,xh+s.ov,0,0,t,dict(kl=.60,kr=.62,dR=-s.L(10,8)))]
        return stroke(n+s.leg(x1,xh*.62))
    def arm(s,x0,x1,y,t,up=0,dn=0,sh=0,cup=0):
        """free horizontal arm from x0 to its cut end at x1. up/dn = wedge at the end, sh = shear of the cut"""
        d=1 if x1>x0 else -1
        a=0 if d>0 else 180
        l,r=(t,0) if d>0 else (0,t)
        U=(sh if up<dn else 0,up,16 if up else 0); N=(0 if up<dn else sh,dn,16 if dn else 0)
        o=dict(L=U,R=N) if d>0 else dict(L=N,R=U)
        h=(.45,.30)
        return stroke([(x0,y,a,l,r,dict(hl=h,hr=h)),(x1,y,a,l,r,o)],cup1=cup)
    # ---- lower case
    def g_n(s):
        x1=2*s.s+s.L(228,204); return [s.lst(0),s.arch(s.s-s.J,x1)]
    def g_h(s):
        x1=2*s.s+s.L(228,204); return [s.lst(0,y1=s.A),s.arch(s.s-s.J,x1)]
    def g_m(s):
        c=s.L(208,186); a=2*s.s+c; b=a+c+s.s; return [s.lst(0),s.arch(s.s-s.J,a),s.arch(a-s.J,b)]
    def g_dotlessi(s): return [s.lst(0)]
    def dot(s,cx,cy,d=None):
        d=d or s.L(122,158)
        return ring(cx-d/2,cy-d/2,cx+d/2,cy+d/2,1,1,1,1,ko=.585)[0]
    def g_i(s): return [s.lst(0),s.dot(s.s/2-4,s.L(668,680))]
    def g_l(s): return [s.lst(0,y1=s.A)]
    def tail(s,x,y,xl,yb,w=None,t=None):
        """fish-hook tail: from stem edge x at height y down and round to the left, ending in a barb"""
        w=w or s.s; t=t or s.t*1.02
        return [(x,y,-90,0,w,dict(kl=.60,kr=.60))]+s.hook(x-(x-xl)*.48,xl,yb,t)
    def hook(s,xm,xl,yb,t=None,k=1,rise=None):
        """fish-hook: bottom of the curve at xm, point at xl; outer edge stays round, barb on the inside"""
        t=t or s.t*1.02; import math
        rise=rise or s.L(66,74)*k; a=138; ch=math.degrees(math.atan2(rise+22*k,-(xm-xl)-24*k)); tn=max(ch-(180-ch)*.75,98)
        return [(xm,yb,180,0,t,dict(hr=(.40,.30))),(xl,yb+rise,a,0,t*.95,dict(L=(s.L(34,30)*k,2,tn-a),R=(s.L(-6,-6)*k,s.L(28,26)*k*s.bk,34*s.bk)))]
    def g_dotlessj(s):
        x=s.s; return [stroke([(x+0,s.X,-90,0,s.s,dict(L=(0,0,0),R=(-s.dr,s.fb,29),hr=(.12,.5)))]+s.tail(x,60,-142,s.DE-4),0,6)]
    def g_j(s): return s.g_dotlessj()+[s.dot(s.s/2-4,s.L(668,680))]
    def g_u(s):
        x1=2*s.s+s.L(222,198); o=dict(L=(0,0,0),R=(-s.dr,s.fb,29),hr=(.18,.55))
        return [stroke([(0,s.X,-90,s.s,0,o),(0,s.X*.36,-90,s.s,0,dict(kl=.62,kr=.60)),((x1-s.s)*.47,-s.ov,0,s.t*1.04,0,dict(kl=.6,kr=.62)),(x1-s.s+s.J,s.X*.36,68,s.L(30,40),0)]),
                s.lst(x1-s.s)]
    def g_o(s):
        W=s.L(456,496); return ring(0,-s.ov,W,s.X+s.ov,s.s*1.04,s.s*1.04,s.t,s.t,tilt=s.L(15,11))
    def bowlR(s,x0,W,y0,y1,q=0):
        """bowl attached to a stem on its left; x0 = right edge of stem"""
        h=y1-y0
        return stroke([(x0-s.J,y0+h*.70,64,0,s.L(30,40),dict(kl=.62,kr=.60)),(x0+(W-x0)*.44,y1,0,0,s.t,dict(kl=.58,kr=.60)),
            (W,y0+h*.50,-90,0,s.s*1.05,dict(kl=.58,kr=.60)),(x0+(W-x0)*.38,y0,180,0,s.t,dict(kl=.60,kr=.60)),(x0-s.J,y0+h*.24,122,0,s.L(30,40))])
    def g_b(s):
        W=s.L(462,506); return [s.lst(0,y1=s.A,bl=0,br=0),s.bowlR(s.s,W,-s.ov,s.X+s.ov)]
    def g_p(s):
        W=s.L(462,506); return [s.lst(0,y0=s.DE),s.bowlR(s.s,W,-s.ov,s.X+s.ov)]
    def g_d(s):
        W=s.L(462,506); b=xf([s.bowlR(s.s,W,-s.ov,s.X+s.ov)],a=-1,d=-1,e=W,f=s.X)
        return b+[s.lst(W-s.s,y1=s.A)]
    def g_q(s):
        W=s.L(462,506); b=xf([s.bowlR(s.s,W,-s.ov,s.X+s.ov)],a=-1,d=-1,e=W,f=s.X)
        return b+[s.lst(W-s.s,y0=s.DE,tl=0,tr=s.L(12,10),dtl=-14)]
    def g_g(s):
        W=s.L(456,500); y0=s.L(16,14); b=xf([s.bowlR(s.s,W,y0,s.X+s.ov)],a=-1,d=-1,e=W,f=s.X+s.ov+y0)
        return b+[stroke([(W,s.X,-90,0,s.s,dict(L=(0,s.L(12,10),8),R=(-14,0,0),hl=(.2,.5)))]+s.tail(W,30,6,s.DE-4),0,6)]
    def g_a(s):
        x1=s.L(412,456); X=s.X
        top=[(s.L(34,30),X*.755,48,0,s.L(78,96),dict(L=(s.L(6,6),0,-18),R=(s.L(18,16),s.L(14,12),22),hr=(.42,.36))),
             (s.L(212,228),X+s.ov,0,0,s.t,dict(kl=.60,kr=.62))]
        bowl=stroke([(x1-s.s+20,X*.60,186,0,s.L(50,62),dict(hl=(.3,.4),hr=(.3,.4))),(s.L(150,165),X*.555,196,0,s.L(52,64),dict(kl=.55,kr=.55)),(0,X*.27,-90,0,s.s*.98,dict(kl=.58,kr=.60)),
             (s.L(158,176),-s.ov,0,0,s.t,dict(kl=.55,kr=.55)),(x1-s.s+s.J,X*.24,56,0,s.L(30,40))])
        bowl=s.abowl(x1)
        return [stroke(top+s.leg(x1,X*.64),6),bowl]
    def abowl(s,x1):
        X=s.X
        # travels anticlockwise: outer edge on the right-hand side
        return stroke([(x1-s.s+20,X*.615,182,s.L(50,62),0,dict(kl=.55,kr=.55)) if 0 else (x1-s.s+20,X*.60,184,s.L(52,64),0,dict(hl=(.3,.3),hr=(.3,.3))),
            (s.L(172,186),X*.545,196,s.L(54,66),0,dict(kl=.60,kr=.58)),(0,X*.262,-90,s.s,0,dict(kl=.60,kr=.58)),
            (s.L(150,166),-s.ov,0,s.t,0,dict(kl=.55,kr=.55)),(x1-s.s+s.J,X*.21,52,s.L(30,40),0)])
    def cterm(s,x,y,a,w,**k):
        """head of c/s/a..: a beak cut whose inner corner is drawn out to a barb"""
    def g_c(s):
        x1=s.L(400,430); X=s.X
        return [stroke([(x1-6,X*.885,158,s.L(60,76),0,dict(L=(s.L(2,2),s.L(42,40),30),R=(s.L(16,14),0,-26),hl=(.46,.34))),
            (s.L(238,254),X+s.ov,180,s.t,0,dict(kl=.60,kr=.575)),(0,X*.49,-90,s.s*1.04,0,dict(kl=.60,kr=.575)),
            (s.L(246,264),-s.ov,0,s.t*1.04,0,dict(hl=(.36,.40))),(x1+4,X*.135,34,s.L(44,54),0,dict(L=(s.L(20,18),s.L(6,6),14),R=(-4,0,-18)))],7,0)]
    def g_e(s):
        x1=s.L(436,474); X=s.X; b=s.EB; bt=s.t*.88
        c=[stroke([(x1,b,90,s.s*.95,0,dict(kl=.4,kr=.3,R=(s.L(20,20),0,0))),(x1,X*.545,90,s.s*.95,0,dict(kl=.60,kr=.575)),(x1*.52,X+s.ov,180,s.t,0,dict(kl=.60,kr=.575)),(0,X*.49,-90,s.s*1.04,0,dict(kl=.60,kr=.575)),
            (x1*.56,-s.ov,0,s.t*1.04,0,dict(hl=(.36,.40))),(x1-2,X*.150,36,s.L(42,52),0,dict(L=(s.L(20,18),s.L(6,6),14),R=(-4,0,-18)))])]
        return c+[P((s.s*.6,b),(s.s*.6,b+bt),(x1-20,b+bt),(x1-20,b))]
    def g_s(s):
        W=s.L(368,404); X=s.X; t=s.t; m=s.s*1.02
        return [stroke([(W-s.L(22,18),X*.868,154,s.L(56,72),0,dict(L=(0,s.L(38,36),30),R=(s.L(14,12),0,-24),hl=(.46,.34))),
            (W*.52,X+s.ov,180,t,0,dict(kl=.62,kr=.58)),
            (s.L(14,10),X*.735,-90,m*.92,0,dict(kl=.68,kr=.60)),
            (W*.50,X*.505,-24,m*.46,m*.54,dict(kl=.60,kr=.68)),
            (W,X*.262,-90,0,m*.95,dict(kl=.58,kr=.62)),
            (W*.46,-s.ov,180,0,t,dict(hr=(.34,.46))),
            (s.L(4,2),X*.135,154,0,s.L(58,74),dict(L=(s.L(14,12),0,-24),R=(0,s.L(40,38),30)))],7,7)]
    def g_t(s):
        x=s.L(92,88); w=s.s; X=s.X; x1=s.L(330,362)
        return [stroke([(x,X+s.L(120,116),-90,w,0,dict(L=(0,0,0),R=(-s.L(82,78),s.L(6,6),3),hl=(.3,.4),hr=(.3,.4))),(x,X*.34,-90,w,0,dict(kl=.62,kr=.60)),
              (x+w*.5+s.L(92,98),-s.ov,0,s.t*1.02,0,dict(hl=(.36,.40))),(x1,s.L(50,54),34,s.L(42,52),0,dict(L=(s.L(18,16),s.L(6,6),14),R=(-4,0,-18)))]),
              s.tbar(0,x1-s.L(14,12),x+w/2)]
    def tbar(s,x0,x1,xm,y=None):
        """thin horizontal with sheared, slightly flared ends hanging from the x-height"""
        y=s.X if y is None else y; t=s.t*.98
        return stroke([(x0,y,0,0,t,dict(L=(-s.L(20,18),0,0),R=(0,s.L(6,5),8))),(xm,y,0,0,t),(x1,y,0,0,t,dict(L=(0,0,0),R=(-s.L(20,18),s.L(6,5),8)))])
    def g_f(s):
        x=s.L(82,78); w=s.s
        hx=s.L(368,398); A=s.A+8
        return [stroke([(x,0,90,0,w,dict(L=(0,s.f,11),R=(0,s.f,11),hl=(.24,.62),hr=(.24,.62))),(x,s.A*.66,90,0,w,dict(kl=.60,kr=.62)),(x+(hx-x)*.60,A,0,0,s.t,dict(hl=(.36,.40),hr=(.34,.40))),
             (hx,A-s.L(38,42),-38,0,s.L(64,80),dict(L=(s.L(26,24),0,0),R=(-2,s.L(26,24),30)))],0,6),s.tbar(0,s.L(318,346),x+w/2)]
    def g_r(s):
        x1=s.L(334,364); X=s.X
        return [s.lst(0),stroke([(s.s-s.J,X*.56,68,0,s.L(30,40),dict(kl=.62,kr=.60)),(s.s+(x1-s.s)*.56,X+s.ov,0,0,s.L(76,98),dict(hr=(.36,.40),dR=-s.L(8,6))),
             (x1+4,X*.945,-28,0,s.L(92,112),dict(L=(s.L(14,12),0,-16),R=(s.L(2,2),s.L(24,22),26)))],0,7)]
    # diagonals: thick falls left to right
    def vee(s,W,h,wk,wn,f,vtx,y0=0,barb=True):
        """v shape: W = total width between waist-lines at the top, vtx = width of the flat point"""
        bx=W*.5+s.L(6,6)
        a=stem(bx-vtx/2+wk*.40,wk/2,y0,h,wk,bl=-wk*.10,br=-wk*.10,tl=f*1.5,tr=f)
        b=stem(bx+vtx/2-wn*.42,W-wn/2,y0,h,wn,bl=-wn*.08,br=-wn*.08,tl=f*1.25,tr=f*1.25)
        return [a,b]
    def g_v(s):
        return s.vee(s.L(440,484),s.X,s.L(106,148),s.L(68,92),s.f,s.L(84,116),-4)
    def g_w(s):
        W=s.L(382,420); wk,wn,f,v=s.L(102,138),s.L(66,86),s.f,s.L(80,108)
        a=s.vee(W,s.X,wk,wn,f,v,-4); d=W-wn
        a[1]=s.vee(W,s.X,wk,wn,0,v,-4)[1]
        b=s.vee(W,s.X,wk,wn,f,v,-4); b0=stem(W*.5+6-v/2+wk*.4,wk/2,-4,s.X,wk,bl=-wk*.1,br=-wk*.1,tl=0,tr=0)
        return a+move([b0,b[1]],d)
    def g_x(s):
        W=s.L(430,474); wk,wn=s.L(112,156),s.L(66,90); f=s.f
        return [stem(W-wk/2,wk/2+8,0,s.X,wk,bl=f,br=f*1.3,tl=f*1.3,tr=f),stem(wn/2,W-wn/2-6,0,s.X,wn,bl=f*1.2,br=f*1.2,tl=f*1.2,tr=f*1.2)]
    def g_y(s):
        W=s.L(440,484); wk,wn=s.ys or (s.L(106,148),s.L(70,94)); X=s.X; f=s.f
                # thin stroke runs through to a hook
        import math
        ang=math.degrees(math.atan2(-(X+60),-(W*.5+s.L(28,28))))  # heading of the thin stroke, down and left
        xt=W-wn/2; hw=wn*math.sin(math.radians(-ang))/2
        ux,uy=math.cos(math.radians(ang)),math.sin(math.radians(ang))
        L_=(X+s.L(78,72))/-uy; ex,ey=xt+ux*L_,X+uy*L_
        c=ux/-uy
        n=[(xt,X,ang,hw,hw,dict(L=(0,0,0),hl=(.3,.4),hr=(.3,.4))),(ex,ey,ang,hw*1.12,hw*1.12,dict(kl=.55,kr=.60))]+s.hook(ex-s.L(112,110),ex-s.L(216,222)-(1-s.bk)*30,s.DE-2)
        yb=s.L(80,84); cb=xt+ux*((X-yb)/-uy)+wn/2-wk*.34
        a=stem(cb,wk/2,yb,X,wk,bl=-wk*.16,br=-wk*.16,tl=f*1.5,tr=f)
        # horizontal cut and flare at the head
        head=stem(xt+ux*((X-200)/-uy),xt,200,X,wn,tl=f*1.25,tr=f*1.25,mid=.35)
        n[0]=(xt+ux*60,X+uy*60,ang,hw,hw,dict(hl=(.3,.4),hr=(.3,.4)))
        return [a,stroke(n,0,6),head]
    def g_k(s):
        W=s.L(448,494); X=s.X; wn,wk=s.L(68,90),s.L(110,152); f=s.f; j=s.L(196,184)
        ux=(W-s.L(74,84)-(s.s-6))/(X-j)
        arm=stem(s.s-wn/2,W-s.L(66,76),j-20,X,wn,tl=f*1.2,tr=f*1.2)
        yk=X*s.L(.58,.57)
        return [s.lst(0,y1=s.A),arm,stem(W-wk/2+s.L(6,6),s.s-wn/2+(W-s.L(66,76)-s.s+wn/2)*(yk-j+20)/(X-j+20)+wn/2-3-wk*.15,0,yk,wk,bl=f,br=f*1.6,tl=-wk*.16,tr=-wk*.35,hw=(.5,.3))]
    def zed(s,W,h,t,wd,F):
        a=[s.arm(W*.4,0+s.L(14,12),h-t,t,dn=F,sh=0)] # top arm, cut end at left
        th=t
        top=stroke([(s.L(14,10),h,0,0,t,dict(L=(0,0,0),R=(-s.L(10,8),F,18),hl=(.2,.3),hr=(.30,.45))),(W*.5,h,0,0,t),(W-4,h,0,0,t)])
        bot=stroke([(0,0,0,t,0),(W*.5,0,0,t,0,dict(hl=(.45,.30))),(W-s.L(2,2),0,0,t,0,dict(L=(s.L(14,12),F*1.05,18),R=(0,0,0)))])
        hw=wd
        dg=P((0,0),(0,t),(W-4-hw,h),(W-4,h),(W-4,h-t),(hw,0))
        return [top,bot,dg]
    def g_z(s): return s.zed(s.L(386,420),s.X,s.t*1.0,s.L(62,82),s.L(38,36))
    # ---- capitals
    def g_I(s): return [s.vst(0)]
    def g_H(s):
        c=s.L(322,300); x2=s.S+c; T=s.T
        m=dict(mid=s.BAR/s.H); return [s.vst(0,**m),s.vst(x2,**m),s.bar(s.S-20,x2+20,s.BAR,T)]
    def bar(s,x0,x1,yc,T,sag=None):
        """crossbar, hollowed on both sides"""
        d=sag if sag is not None else s.L(5,5); q=T/2+d
        xm=(x0+x1)/2; h=(x1-x0)/2
        return [(x0,yc+q),('c',(x0+h*.35,yc+T/2),(xm-h*.45,yc+T/2),(xm,yc+T/2)),('c',(xm+h*.45,yc+T/2),(x1-h*.35,yc+T/2),(x1,yc+q)),('l',(x1,yc-q)),
                ('c',(x1-h*.35,yc-T/2),(xm+h*.45,yc-T/2),(xm,yc-T/2)),('c',(xm-h*.45,yc-T/2),(x0+h*.35,yc-T/2),(x0,yc-q))]
    def g_O(s): return ring(0,-s.ov,s.L(622,668),s.H+s.ov,s.S*1.04,s.S*1.04,s.T*.98,s.T*.98,tilt=s.L(20,15),ko=.575,ki=.60)
    def g_Q(s):
        W=s.L(622,668); T=s.T
        tl=stroke([(W*.44,s.L(58,72),-52,s.L(6,8),s.L(56,74),dict(hl=(.3,.5),hr=(.3,.5))),(W*.70,-s.L(118,122),-14,s.L(40,50),s.L(40,50),dict(hl=(.36,.36),hr=(.36,.36))),(W*1.0,-s.L(128,130),22,s.L(30,38),s.L(30,38),dict(L=(-4,s.L(20,18),24),R=(s.L(34,30),0,0)))],0,5)
        return s.g_O()+[tl]
    def g_C(s):
        x1=s.L(546,580); H=s.H
        return [stroke([(x1-4,H*.892,160,s.L(72,92),0,dict(L=(0,s.L(48,44),28),R=(s.L(18,16),0,-26),hl=(.46,.36))),
            (s.L(334,350),H+s.ov,180,s.T*1.02,0,dict(kl=.60,kr=.575)),(0,H*.495,-90,s.S*1.05,0,dict(kl=.60,kr=.575)),
            (s.L(340,356),-s.ov,0,s.T*1.05,0,dict(hl=(.36,.42))),(x1+6,H*.125,32,s.L(56,70),0,dict(L=(s.L(22,20),s.L(8,8),14),R=(-6,0,-18)))],8,0)]
    def g_G(s):
        x1=s.L(560,600); H=s.H; S=s.S
        return [stroke([(x1-22,H*.892,160,s.L(72,92),0,dict(L=(0,s.L(48,44),28),R=(s.L(18,16),0,-26),hl=(.46,.36))),
            (s.L(334,350),H+s.ov,180,s.T*1.02,0,dict(kl=.60,kr=.575)),(0,H*.495,-90,S*1.05,0,dict(kl=.60,kr=.575)),
            (s.L(312,326),-s.ov,0,s.T*1.05,0,dict(kl=.62,kr=.62)),(x1-S*.66,H*.135,54,s.L(48,58),0)],8,0),
            s.vst(x1-S,0,s.BAR+s.T*.6,bl=0,br=s.F*.6,tl=s.L(60,56),tr=s.F*.6,mid=.45,hw=(.5,.3))]
    def g_L(s):
        W=s.L(462,500); return [s.vst(0,br=0),s.arm(s.S*.5,W,0,s.T,up=s.L(46,42),sh=s.L(20,18))]
    def g_E(s):
        W=s.L(464,502); T=s.T; H=s.H; w=s.L(44,40); x=s.S*.5; k=s.L(18,16)
        return [s.vst(0,br=0,tr=0),s.arm(x,W,0,T,up=w,sh=k),s.arm(x,W-s.L(22,20),H-T,T,dn=w,sh=k),
                s.midarm(x,W-s.L(66,64),s.BAR+s.L(18,18))]
    def midarm(s,x0,x1,yc):
        T=s.T*.96; w=s.L(24,22)
        return stroke([(x0,yc,0,T/2,T/2,dict(hl=(.5,.28),hr=(.5,.28))),(x1,yc,0,T/2,T/2,dict(L=(0,w,16),R=(-s.L(14,12),w,16)))])
    def g_F(s):
        W=s.L(440,478); T=s.T; H=s.H; w=s.L(44,40); x=s.S*.5; k=s.L(18,16)
        return [s.vst(0,tr=0),s.arm(x,W,H-T,T,dn=w,sh=k),s.midarm(x,W-s.L(54,52),s.BAR-s.L(6,6))]
    def g_T(s):
        W=s.L(536,580); T=s.T; H=s.H; w=s.L(48,44); k=s.L(18,16)
        return [s.vst(W/2-s.S/2,tl=0,tr=0),s.arm(W/2,W,H-T,T,dn=w,sh=k),s.arm(W/2,0,H-T,T,dn=w,sh=k)]
    def capbowl(s,x1,y0,y1,xs=None,w=None,t0=None,t1=None,cx=None,ym=.5):
        S=w or s.S*1.05; h=y1-y0; T=s.T*.96; cx=cx if cx is not None else x1-min((x1-s.S)*.72,h*.62)
        x0=s.S*.5
        return stroke([(x0,y1,0,0,t1 or T),(cx,y1,0,0,t1 or T,dict(kl=.585,kr=.60)),(x1,y0+h*ym,-90,0,S,dict(kl=.585,kr=.60)),(cx,y0,180,0,t0 or T),(x0,y0,180,0,t0 or T)])
    def g_D(s): return [s.vst(0,tr=0,br=0),s.capbowl(s.L(588,636),0,s.H,cx=s.L(250,268))]
    def g_P(s): return [s.vst(0,tr=0),s.capbowl(s.L(478,524),s.L(266,254),s.H,cx=s.L(262,282))]
    def g_B(s):
        m=s.L(356,352); T=s.T*.94
        return [s.vst(0,tr=0,br=0),s.capbowl(s.L(464,512),m-T*.5,s.H,w=s.S*.97,cx=s.L(268,284)),s.capbowl(s.L(502,550),0,m+T*.5,w=s.S*1.04,cx=s.L(284,300))]
    def g_R(s):
        W=s.L(540,588); wk=s.L(116,162); y=s.L(300,292)
        return [s.vst(0,tr=0),s.capbowl(s.L(474,520),s.L(276,264),s.H,cx=s.L(262,282)),
                stem(W-wk/2,s.L(268,290),0,s.L(310,300),wk,bl=s.F*.7,br=s.F*1.7,tl=0,tr=0,hw=(.5,.34),mid=.55)]
    def g_J(s):
        x=s.L(292,330); return [stroke([(x,s.H,-90,0,s.S,dict(L=(0,s.F,8),R=(0,s.F,8),hl=(.2,.55),hr=(.2,.55))),(x,s.H*.27,-90,0,s.S,dict(kl=.60,kr=.60))]+s.hook(x-s.L(170,190),-s.L(14,14),-s.ov-20,s.T*1.04,1.12,s.L(84,94)),0,7)]
    def g_S(s):
        W=s.L(462,508); H=s.H; t=s.T; m=s.S*1.06
        return [stroke([(W-s.L(24,20),H*.880,156,s.L(70,90),0,dict(L=(0,s.L(46,42),28),R=(s.L(16,14),0,-24),hl=(.46,.36))),
            (W*.52,H+s.ov,180,t,0,dict(kl=.62,kr=.58)),
            (s.L(18,14),H*.742,-90,m*.92,0,dict(kl=.68,kr=.60)),
            (W*.50,H*.508,-26,m*.46,m*.54,dict(kl=.60,kr=.68)),
            (W,H*.258,-90,0,m*.96,dict(kl=.58,kr=.62)),
            (W*.46,-s.ov,180,0,t,dict(hr=(.34,.46))),
            (s.L(2,0),H*.125,156,0,s.L(72,92),dict(L=(s.L(16,14),0,-24),R=(0,s.L(48,44),28)))],8,8)]
    def g_U(s):
        W=s.L(566,614); H=s.H; sn=s.L(84,118); f=s.F
        return [stroke([(0,H,-90,s.S,0,dict(L=(0,f,8),R=(0,f,8),hl=(.22,.5),hr=(.22,.5))),(0,H*.36,-90,s.S,0,dict(kl=.60,kr=.585)),(W*.5,-s.ov,0,s.T*1.02,0,dict(kl=.60,kr=.585)),
                (W,H*.36,90,sn,0,dict(hl=(.5,.22),hr=(.5,.22))),(W,H,90,sn,0,dict(L=(0,f,8),R=(0,f,8)))])]
    def g_V(s): return s.vee(s.L(562,614),s.H,s.L(116,162),s.L(74,100),s.F,s.L(92,126),-5)
    def g_W(s):
        W=s.L(500,548); wk,wn,f,v=s.L(112,152),s.L(72,94),s.F,s.L(88,118); d=W-wn
        a=s.vee(W,s.H,wk,wn,f,v,-5); a[1]=s.vee(W,s.H,wk,wn,0,v,-5)[1]
        b=s.vee(W,s.H,wk,wn,f,v,-5); b[0]=s.vee(W,s.H,wk,wn,0,v,-5)[0]
        return a+move(b,d)
    def g_A(s):
        """apex sheared, thrown to the left as a barb"""
        W=s.L(588,640); H=s.H; wk,wn=s.L(118,164),s.L(74,100); F=s.F; ax=W*.485
        a=stem(wn/2,ax-s.L(6,6)-(70/H)*(ax-wn/2),0,H-70,wn,bl=F*1.2,br=F*1.2,tl=0,tr=0)
        b=stem(W-wk/2,ax-s.L(4,2),0,H+4,wk,bl=F,br=F*1.4,tl=s.L(44,40),tr=-wk*.18,dtl=-s.L(40,42),hw=(.6,.16))
        y=s.BAR-s.L(84,82)
        return [a,b,s.bar(W*.20,W*.76,y,s.T*.98,0)]
    def g_N(s):
        W=s.L(600,646); H=s.H; sn=s.L(76,104); wk=s.L(122,166); F=s.F
        return [stem(sn/2,sn/2,0,H-30,sn,bl=F,br=F,tl=0,tr=0),stem(W-sn/2,W-sn/2,-0,H,sn,bl=0,br=0,tl=F,tr=F),
                stem(W-wk*.5,wk*.5-6,0,H,wk,bl=0,br=0,tl=s.L(40,36),tr=0,dtl=-s.L(36,38),dbl=0,hw=(.6,.16))]
    def g_M(s):
        W=s.L(730,790); H=s.H; sn=s.L(76,102); sk=s.S*1.0; wk=s.L(116,156); wn=s.L(72,96); F=s.F; ax=W*.49; vy=s.L(96,84)
        lx=s.L(44,38)
        return [stem(sn/2,lx+sn/2,0,H-64,sn,bl=F,br=F,tl=0,tr=0),stem(W-sk/2,W-lx-sk/2,0,H,sk,bl=F,br=F,tl=0,tr=F*.8,mid=.6),
                stem(ax-wk*.06,lx+wk*.42,vy,H,wk,bl=-wk*.14,br=-wk*.14,tl=s.L(38,34),tr=0,dtl=-s.L(36,38),hw=(.6,.16)),
                stem(ax+wk*.10,W-lx-sk+wn/2-1,vy,H,wn,bl=0,br=0,tl=0,tr=0)]
    def g_X(s):
        W=s.L(566,614); wk,wn=s.L(122,168),s.L(74,100); f=s.F
        return [stem(W-wk/2,wk/2+12,0,s.H,wk,bl=f,br=f*1.3,tl=f*1.3,tr=f),stem(wn/2,W-wn/2-10,0,s.H,wn,bl=f*1.2,br=f*1.2,tl=f*1.2,tr=f*1.2)]
    def g_Y(s):
        W=s.L(540,592); wk,wn=s.L(116,160),s.L(74,98); f=s.F; c=W*.5; S=s.S; j=s.L(286,274)
        return [stem(c,c,0,j,S,bl=f,br=f,tl=0,tr=0),stem(c-S/2+wk*.5,wk/2,j,s.H,wk,br=-(wk-S)-1,tl=f*1.4,tr=f),stem(c+S/2-wn*.5,W-wn/2,j,s.H,wn,tl=f*1.2,tr=f*1.2)]
    def g_K(s):
        W=s.L(556,606); H=s.H; wn,wk=s.L(74,100),s.L(120,166); f=s.F; S=s.S; j=s.L(262,248); yk=H*s.L(.575,.57)
        return [s.vst(0),stem(S-wn/2,W-s.L(82,92),j-20,H,wn,tl=f*1.2,tr=f*1.2),
                stem(W-wk/2+s.L(8,8),S-wn/2+(W-s.L(82,92)-S+wn/2)*(yk-j+20)/(H-j+20)+wn/2-3-wk*.15,0,yk,wk,bl=f*.8,br=f*1.7,tl=-wk*.16,tr=-wk*.35,hw=(.5,.28))]
    def g_Z(s): return s.zed(s.L(500,540),s.H,s.T*1.0,s.L(84,114),s.L(48,44))

    # ---- figures
    def g_zero(s): return ring(0,-s.ov,s.L(480,524),s.FIG+s.ov,s.S*.98,s.S*.98,s.T*.95,s.T*.95,tilt=s.L(14,11),ko=.585,ki=.605)
    def g_one(s):
        w=s.S; return [stem(s.L(96,92)+w/2,s.L(96,92)+w/2,0,s.FIG,w,bl=s.F*1.4,br=s.F*1.4,tl=s.L(92,88),tr=0,dtl=-s.L(92,96),hw=(.60,.17))]
    def headL(s,x,y,a=50,w=None,k=1):
        """opening hook at upper left (2 3 ?)"""
        return (x,y,a,0,w or s.L(66,84),dict(L=(s.L(8,8),0,-18),R=(s.L(16,14),s.L(26,24)*k,28),hr=(.42,.36)))
    def g_two(s):
        W=s.L(446,488); F=s.FIG; T=s.T; w=s.L(80,106)
        return [stroke([s.headL(s.L(22,18),F*.785),(W*.47,F+s.ov,0,0,T,dict(kl=.59,kr=.60)),(W-s.L(16,14),F*.705,-90,0,s.S*.98,dict(kl=.52,kr=.52)),(w*.72,T*1.05-w*.695,-134,0,w)],6),
                stroke([(0,0,0,T*1.05,0),(W*.45,0,0,T*1.05,0,dict(hl=(.45,.30))),(W,0,0,T*1.05,0,dict(L=(s.L(14,12),s.L(42,38),18),R=(0,0,0)))])]
    def g_three(s):
        W=s.L(446,488); F=s.FIG; T=s.T; m=s.L(364,362); th=T*.92
        return [stroke([s.headL(s.L(22,18),F*.822),(W*.46,F+s.ov,0,0,T,dict(kl=.585,kr=.60)),(W-s.L(30,28),F*.755,-90,0,s.S*.92,dict(kl=.585,kr=.60)),(W*.42,m-th*.5,180,0,th),(s.L(124,120),m-th*.5,180,0,th)],6),
                stroke([(s.L(140,136),m+th*.5,0,0,th),(W*.44,m+th*.5,0,0,th,dict(kl=.585,kr=.60)),(W,F*.268,-90,0,s.S,dict(kl=.585,kr=.60))]+s.hook(W*.46,s.L(4,2),-s.ov,T*1.02,1.05,s.L(92,102)),0,6)]
    def g_four(s):
        W=s.L(490,536); F=s.FIG; T=s.T; S=s.S*.98; x=s.L(262,270); y=s.L(150,144); wn=s.L(82,108)
        return [stem(x+S/2,x+S/2,0,F,S,bl=s.F,br=s.F,tl=0,tr=0),P((0,y),(0,y+T),(x,F),(x+wn*.92,F),(wn*.95,y+T),(wn,y)),
                stroke([(0,y,0,T,0),(x+S*.5,y,0,T,0,dict(hl=(.4,.3))),(W,y,0,T,0,dict(L=(s.L(14,12),s.L(14,12),14),R=(0,0,0)))])]
    def g_five(s):
        W=s.L(448,490); F=s.FIG; T=s.T; x=s.L(48,44); xt=s.L(78,72); b=s.L(438,446); th=T*1.0
        return [stroke([(x+s.L(10,8),F*.50,40,0,s.L(40,50),dict(kl=.6,kr=.6)),(W*.47,b,0,0,th,dict(kl=.585,kr=.60)),(W,F*.302,-90,0,s.S,dict(kl=.585,kr=.60))]+s.hook(W*.45,s.L(0,0),-s.ov,T*1.02,1.05,s.L(92,102)),0,6),
                P((x-2,F*.432),(xt,F),(xt+s.L(64,84),F),(x+s.L(60,80),F*.432)),
                s.arm(xt,W-s.L(26,24),F-T*1.08,T*1.08,dn=s.L(36,32),sh=s.L(16,14))]
    def g_six(s):
        W=s.L(480,524); F=s.FIG; T=s.T
        return ring(0,-s.ov,W,s.L(442,450),s.S,s.S,T*.95,T*.95,tilt=s.L(8,6),ko=.585,ki=.60)+[
            stroke([(W-s.L(62,58),F-s.L(34,38),156,s.L(52,68),0,dict(L=(0,s.L(38,36),28),R=(s.L(20,18),0,6),hl=(.46,.34))),(0,s.L(222,226),-90,s.S,0,dict())],7,0)] if 0 else s.six()
    def six(s):
        W=s.L(480,524); F=s.FIG; T=s.T; S=s.S
        o=ring(0,-s.ov,W,s.L(436,446),S,S,T*.95,T*.92,tilt=s.L(8,6),ko=.585,ki=.60)
        n=[(W-s.L(56,50),F-s.L(66,74),146,s.L(56,72),0,dict(L=(0,s.L(38,36),30),R=(s.L(18,16),0,-22),hl=(.46,.34))),(W*.60,F+s.ov,180,T,0,dict(kl=.52,kr=.54)),(0,s.L(213,218),-90,S,0)]
        return o+[stroke(n,7,0)]
    def g_nine(s):
        W=s.L(480,524); return xf(s.six(),a=-1,d=-1,e=W,f=s.FIG)
    def g_seven(s):
        W=s.L(446,488); F=s.FIG; T=s.T; w=s.L(100,138)
        return [stroke([(0,F,0,0,T*1.05,dict(L=(-s.L(10,8),0,0),R=(0,s.L(44,40),18),hr=(.30,.45))),(W*.5,F,0,0,T*1.05),(W-w*.6,F,0,0,T*1.05)]),
                stem(s.L(150,162),W-w*.62,0,F,w*1.06,bl=s.F*.8,br=s.F*1.2,tl=0,tr=w*.09,mid=.42,hw=(.55,.3))]
    def g_eight(s):
        W=s.L(476,520); F=s.FIG; m=s.L(372,370); T=s.T*.94; i=s.L(26,24); S=s.S
        return ring(i,m-T*.5,W-i,F+s.ov,S*.92,S*.92,T,T,tilt=s.L(20,16),ko=.585,ki=.60)+ring(0,-s.ov,W,m+T*.5,S,S,T,T,tilt=s.L(24,18),ko=.585,ki=.60)
    # ---- punctuation
    def pd(s): return s.L(130,168)
    def g_period(s): d=s.pd(); return [s.dot(d/2,d/2-6,d)]
    def g_colon(s): d=s.pd(); return [s.dot(d/2,d/2-6,d),s.dot(d/2,s.X-d/2-22,d)]
    def comma(s,x=0,y=0):
        d=s.pd(); return move([s.dot(d/2,d/2-6,d),stroke([(d,d/2-6,-90,0,d*.62,dict(kl=.5,kr=.5)),(d*.06,-s.L(112,118),-138,0,s.L(8,8))])],x,y)
    def g_comma(s): return s.comma()
    def g_semicolon(s): d=s.pd(); return s.comma()+[s.dot(d/2,s.X-d/2-22,d)]
    def g_quoteright(s): return s.comma(0,s.A-s.pd()-2)
    def g_quoteleft(s): d=s.pd(); return xf(s.comma(),a=-1,d=-1,e=d,f=s.A-s.L(118,122))
    def g_quotedblright(s): return s.g_quoteright()+move(s.g_quoteright(),s.pd()+s.L(44,40))
    def g_quotedblleft(s): return s.g_quoteleft()+move(s.g_quoteleft(),s.pd()+s.L(44,40))
    def g_quotesinglbase(s): return s.comma()
    def g_quotedblbase(s): return s.comma()+s.comma(s.pd()+s.L(44,40))
    def g_quotesingle(s):
        w=s.L(106,142); return [stem(w/2,w/2,s.A-s.L(262,270),s.A,w*.72,bl=-w*.12,br=-w*.12,tl=w*.14,tr=w*.14)]
    def g_quotedbl(s): return s.g_quotesingle()+move(s.g_quotesingle(),s.L(166,206))
    def g_exclam(s):
        d=s.pd(); w=s.L(98,136); return [s.dot(d/2,d/2-6,d),stem(d/2,d/2,s.L(208,232),s.A-20,w,bl=-w*.22,br=-w*.22,tl=w*.20,tr=w*.20,mid=.6)]
    def g_question(s):
        W=s.L(398,436); H=s.A-22; d=s.pd(); w=s.L(80,106); cx=s.L(176,190)
        return [stroke([s.headL(s.L(18,14),H*.80,50),(W*.47,H+s.ov,0,0,s.T,dict(kl=.59,kr=.60)),(W,H*.715,-90,0,s.S*.96,dict(kl=.55,kr=.55)),(cx+w/2,s.L(292,310),-104,0,w*1.05,dict(hl=(.4,.3),hr=(.4,.3))),(cx+w*.36,s.L(208,232),-90,0,w*.72)],6),s.dot(cx,d/2-6,d)]
    def g_parenleft(s):
        w=s.L(84,118); W=s.L(196,226); return [stroke([(W,s.A+14,228,s.L(26,34),0,dict(L=(0,s.L(12,12),0))),(0,s.L(292,292),-90,w,0,dict()),(W,-s.L(168,168),-48,s.L(26,34),0,dict(L=(0,s.L(12,12),0)))],K=.56)]
    def g_parenright(s): return xf(s.g_parenleft(),a=-1,e=s.L(196,226))
    def g_bracketleft(s):
        w=s.L(76,108); t=s.t*.85; y0,y1=-150,s.A; W=s.L(184,214); 
        return [stem(w/2,w/2,y0,y1,w),s.arm(w*.5,W,y1-t,t,dn=s.L(16,14),sh=s.L(10,8)),s.arm(w*.5,W,y0,t,up=s.L(16,14),sh=s.L(10,8))]
    def g_bracketright(s): return xf(s.g_bracketleft(),a=-1,e=s.L(184,214))
    def g_slash(s): w=s.L(76,106); return [stem(w/2,s.L(300,330),-90,s.A,w,bl=8,br=8,tl=8,tr=8)]
    def g_backslash(s): return xf(s.g_slash(),a=-1,e=s.L(376,436))
    def g_bar(s): w=s.L(70,98); return [stem(w/2,w/2,-200,s.A+20,w)]
    MY=300
    def hb(s,x0,x1,y,t=None,f=None):
        """free horizontal bar with both ends flared and cut on a slant"""
        t=t or s.L(70,94); f=s.L(9,8) if f is None else f; xm=(x0+x1)/2; k=s.L(12,10)
        o=lambda a,b:dict(L=(a,f,8),R=(b,f,8)); h=(.4,.3); q=(.3,.4)
        return stroke([(x0,y,0,t/2,t/2,dict(L=(0,f,8),R=(-k,f,8),hl=q,hr=q)),(xm,y,0,t/2,t/2,dict(hl=h,hr=h)),(x1,y,0,t/2,t/2,o(-k,0))]) 
    def g_hyphen(s): return [s.hb(0,s.L(232,248),s.X*.47,s.L(76,102))]
    def g_endash(s): return [s.hb(0,s.L(440,460),s.X*.47,s.L(70,94))]
    def g_emdash(s): return [s.hb(0,s.L(760,780),s.X*.47,s.L(70,94))]
    def g_underscore(s): return [P((0,-120),(0,-60),(500,-60),(500,-120))]
    def g_minus(s): return [s.hb(0,s.L(400,424),s.FIG/2)]
    def g_plus(s):
        W=s.L(400,424); t=s.L(70,94); return [s.hb(0,W,s.FIG/2),stem(W/2,W/2,s.FIG/2-W/2,s.FIG/2+W/2,t,bl=9,br=9,tl=9,tr=9)]
    def g_equal(s): W=s.L(400,424); d=s.L(82,96); return [s.hb(0,W,s.FIG/2+d),s.hb(0,W,s.FIG/2-d)]
    def g_multiply(s):
        import math
        W=s.L(420,440); t=s.L(70,94); b=stem(0,0,-W/2,W/2,t,bl=9,br=9,tl=9,tr=9); c=math.cos(math.pi/4)
        r1=xf([b],c,c,-c,c,W*.42,s.FIG/2); r2=xf([b],c,-c,c,c,W*.42,s.FIG/2); return r1+r2
    def g_divide(s):
        W=s.L(400,424); d=s.L(112,140); g=s.L(152,170); return [s.hb(0,W,s.FIG/2),s.dot(W/2,s.FIG/2+g,d),s.dot(W/2,s.FIG/2-g,d)]
    def g_less(s):
        W=s.L(400,424); t=s.L(74,100); y=s.FIG/2; h=s.L(200,212); v=t*.62
        return [P((0,y-v),(0,y+v),(W,y+h+v),(W-8,y+h-v),(t*1.15,y),(W-8,y-h+v),(W,y-h-v))]
    def g_greater(s): return xf(s.g_less(),a=-1,e=s.L(400,424))
    def g_ellipsis(s): d=s.pd()*.94; g=d+s.L(76,70); return [s.dot(d/2+i*g,d/2-6,d) for i in range(3)]
    def g_periodcentered(s): d=s.pd(); return [s.dot(d/2,s.X*.5,d)]
    def g_bullet(s): d=s.L(190,216); return [s.dot(d/2,s.X*.5,d)]
    def g_degree(s): d=s.L(248,282); w=s.L(60,80); return ring(0,s.A-d,d,s.A,w,w,w*.86,w*.86,ko=.56,ki=.56)
    def g_percent(s):
        w,h=s.L(292,328),s.L(356,372); k=s.L(74,100); t=s.L(50,66); F=s.FIG; o=lambda x,y:ring(x,y,x+w,y+h,k,k,t,t,tilt=5,ko=.58,ki=.60)
        x2=s.L(396,430); wn=s.L(62,82)
        return o(0,F-h+8)+o(x2,-8)+[stem(s.L(176,190),x2+w-s.L(178,190),-16,F+16,wn,bl=8,br=8,tl=8,tr=8)]
    def g_numbersign(s):
        wn=s.L(60,80); W=s.L(500,560); a=s.L(180,196); F=s.FIG; tt=s.L(58,76)
        st=lambda x:stem(x,x+76,0,F,wn,bl=5,br=5,tl=5,tr=5)
        return [st(s.L(112,124)),st(s.L(112,124)+s.L(188,216)),s.hb(8,W-22,F*.345,tt,5),s.hb(30,W,F*.655,tt,5)]
    def g_asterisk(s):
        import math
        L_=s.L(158,168); w=s.L(40,54); out=[]; c0=(L_,s.A-L_)
        for i in range(5):
            a=math.radians(90+72*i-90); c,q=math.cos(a),math.sin(a)
            out+=xf([stem(0,0,-10,L_,w,bl=-w*.12,br=-w*.12,tl=w*.45,tr=w*.45,mid=.15,hw=(.5,.4))],c,q,-q,c,*c0)
        return out
    def g_ampersand(s):
        import math
        S,T=s.S,s.T; Lx=s.L
        a=-44; xe,ye=Lx(596,646),0; hw=S*.53; co,si=math.cos(math.radians(a)),math.sin(math.radians(a))
        dl=(hw*co)/(-si); dr=-dl
        n=[(Lx(560,600),Lx(338,336),-90,T*.42,T*.42,dict(kl=.5,kr=.5)),(Lx(268,290),-s.ov,180,0,T*1.02,dict(kl=.60,kr=.60)),(0,Lx(180,178),90,0,S*1.02,dict(kl=.58,kr=.60)),
           (Lx(262,284),Lx(400,398),32,T*.50,T*.46,dict(kl=.60,kr=.58)),(Lx(452,494),Lx(570,570),90,S*.86,0,dict(kl=.60,kr=.585)),(Lx(302,328),s.H+s.ov,180,T*.92,0,dict(kl=.60,kr=.585)),
           (Lx(146,146),Lx(560,556),-90,S*.95,0,dict(kl=.62,kr=.62)),(Lx(330,356),Lx(268,276),-51,hw,hw,dict(hl=(.4,.4),hr=(.4,.4))),(xe,ye,a,hw,hw,dict(L=(dl,0,0),R=(dr,0,0)))]
        return [stroke(n),stroke([(Lx(448,484),Lx(368,374),0,0,T*.86,dict(L=(-Lx(12,10),0,0),R=(0,8,8))),(Lx(560,600),Lx(368,374),0,0,T*.86),(Lx(668,714),Lx(368,374),0,0,T*.86,dict(L=(0,0,0),R=(-Lx(16,14),8,8)))])]
    def g_at(s):
        W=s.L(760,820); t=s.L(54,72); y0,y1=-s.L(130,136),s.L(640,646); k=s.L(80,108); c=W*.5
        ix0,ix1=s.L(212,220),s.L(500,536); 
        b=ring(ix0,s.L(88,84),ix1,s.L(430,432),k,k*.8,t*.9,t*.9,tilt=10)
        o=stroke([(W-s.L(120,120),y0+s.L(66,70),208,0,t*.8,dict()),(c,y0,180,0,t,dict()),(0,(y0+y1)/2,90,0,k,dict()),(c,y1,0,0,t,dict()),(W,s.L(300,300),-90,0,k*.9,dict()),(W-s.L(150,150),s.L(80,76),180,0,t*.9,dict()),(ix1-k*.7,s.L(210,210),90,0,k*.7,dict(hl=(.4,.3),hr=(.4,.3))),(ix1-k*.7,s.L(424,426),90,0,k*.8)],K=.57)
        return b+[o]
    # ---- ligatures
    def ff_f(s,hx,ylow=0):
        x=s.L(82,78); w=s.s; A=s.A+8
        return stroke([(x,0,90,0,w,dict(L=(0,s.f,11),R=(0,s.f,11),hl=(.24,.62),hr=(.24,.62))),(x,s.A*.66,90,0,w,dict(kl=.60,kr=.62)),(x+(hx-x)*.60,A,0,0,s.t,dict(hl=(.36,.40),hr=(.34,.40))),
             (hx,A-s.L(38,42),-38,0,s.L(64,80),dict(L=(s.L(26,24),0,0),R=(-2,s.L(26,24),30)))],0,6)
    def g_fi(s):
        xi=s.L(376,412); w=s.s; x=s.L(82,78); A=s.A+8; 
        return [s.ff_f(s.L(414,452)),s.tbar(0,xi+w*.6,xi),s.lst(xi,tl=0,dtl=0,tr=0)]
    def g_fl(s):
        xi=s.L(376,412); w=s.s; x=s.L(82,78); A=s.A+8; t=s.t
        return [stroke([(x,0,90,0,w,dict(L=(0,s.f,11),R=(0,s.f,11),hl=(.24,.62),hr=(.24,.62))),(x,s.A*.66,90,0,w,dict(kl=.60,kr=.62)),(x+s.L(176,190),A,0,0,t,dict(hl=(.36,.40),hr=(.40,.40))),(xi+w*.5,A-s.L(22,24),-14,0,t)]),
                s.tbar(0,s.L(316,344),x+w/2),stem(xi+w/2,xi+w/2,0,s.A,w,bl=s.f,br=s.f)]
    def g_f_f(s):
        d=s.L(268,300); return [s.ff_f(s.L(330,362)),s.tbar(0,d+s.L(318,346),s.L(130,150))]+move([s.ff_f(s.L(368,398))],d)
    def g_T_h(s):
        W=s.L(536,580); T=s.T; H=s.H; w=s.L(48,44); k=s.L(18,16); xh=s.L(500,540)
        h=s.g_h(); return [s.vst(W/2-s.S/2,tl=0,tr=0),s.arm(W/2,0,H-T,T,dn=w,sh=k),P((W/2,H-T),(W/2,H),(xh+20,H),(xh+20,H-T))]+move([s.lst(0,y1=s.A,tl=0,dtl=-s.A+s.H),h[1]],xh)
    # ---- marks: drawn centred on x=0, sitting above the x-height
    MB=580
    def m_acute(s): b=s.L(66,88); return [stem(-s.L(58,60),s.L(44,42),s.MB-8,s.MB+s.L(158,162),b,bl=-b*.18,br=-b*.18,tl=b*.22,tr=b*.22)]
    def m_grave(s): return xf(s.m_acute(),a=-1)
    def m_circumflex(s):
        w=s.L(156,172); h=s.L(136,142); t=s.L(74,98); y=s.MB
        return [P((-w,y),(-w*.18,y+h),(w*.18,y+h),(w,y),(w-t,y),(0,y+h*.62),(-w+t,y))]
    def m_caron(s): return xf(s.m_circumflex(),d=-1,f=2*s.MB+s.L(136,142))
    def m_dieresis(s): d=s.L(112,142); g=s.L(100,112); return [s.dot(-g,s.MB+68,d),s.dot(g,s.MB+68,d)]
    def m_ring(s): d=s.L(196,220); w=s.L(50,64); return ring(-d/2,s.MB-12,d/2,s.MB-12+d,w,w,w*.86,w*.86,ko=.56,ki=.56)
    def m_macron(s): w=s.L(150,164); return [s.hb(-w,w,s.MB+60,s.L(56,74),6)]
    def m_tilde(s):
        w=s.L(172,186); y=s.MB+s.L(62,66); t=s.L(34,46); a=s.L(26,26)
        return [stroke([(-w,y-34,64,t*.7,t*.7,dict(kl=.6,kr=.6)),(-w*.5,y+a,0,t*.95,t*.95,dict(kl=.6,kr=.6)),(w*.5,y-a,0,t*.95,t*.95,dict(kl=.6,kr=.6)),(w,y+34,64,t*.7,t*.7)])]
    def m_cedilla(s): 
        t=s.L(46,60); return [stroke([(s.L(8,10),20,-90,s.L(26,34),s.L(26,34)),(s.L(8,10),-s.L(60,56),-90,s.L(26,34),s.L(26,34))]),stroke([(-s.L(14,18),-s.L(48,42),0,0,t),(s.L(96,112),-s.L(126,126),-90,0,s.L(64,84),dict()),]+s.hook(s.L(0,0),-s.L(104,112),s.DE-6,t,.7,s.L(34,40)))]
    # ---- special latin
    def g_AE(s):
        H=s.H; T=s.T; xe=s.L(352,384); W=xe+s.L(464,502); wn=s.L(74,100); F=s.F; w=s.L(44,40); k=s.L(18,16); x=xe+s.S*.5
        return [stem(wn/2,xe+s.S*.10,0,H,wn,bl=F*1.2,br=F*1.2,tl=0,tr=0),s.vst(xe,0,H,br=0,tr=0,tl=0),P((xe+s.S*.10-wn/2,H),(xe+s.S*.6,H),(xe+s.S*.6,H-T),(xe,H-T)),
                s.arm(x,W,0,T,up=w,sh=k),s.arm(x,W-s.L(22,20),H-T,T,dn=w,sh=k),s.midarm(x,W-s.L(66,64),s.BAR+s.L(18,18)),s.bar(s.L(120,130),xe+20,s.BAR-s.L(84,82),T*.95,0)]
    def g_OE(s):
        H=s.H; xe=s.L(420,450); W=xe+s.L(440,474); T=s.T; w=s.L(44,40); k=s.L(18,16); x=xe+s.S*.5; cx=s.L(330,350)
        return [stroke([(xe+s.S*.6,H,180,T,0),(cx,H,180,T,0,dict()),(0,H/2,-90,s.S*1.05,0,dict()),(cx,0,0,T,0),(xe+s.S*.6,0,0,T,0)]),s.vst(xe,bl=0,br=0,tl=0,tr=0),
                s.arm(x,W,0,T,up=w,sh=k),s.arm(x,W-s.L(22,20),H-T,T,dn=w,sh=k),s.midarm(x,W-s.L(66,64),s.BAR+s.L(18,18))]
    def g_ae(s): return s.g_a()+move(s.g_e(),s.L(412,456)-s.s*.98)
    def g_oe(s): return s.g_o()+move(s.g_e(),s.L(456,496)-s.s*1.0)
    def g_Oslash(s): W=s.L(622,668); return s.g_O()+[stem(s.L(96,100),W-s.L(96,100),-34,s.H+34,s.L(58,78))]
    def g_oslash(s): W=s.L(456,496); return s.g_o()+[stem(s.L(52,56),W-s.L(52,56),-34,s.X+34,s.L(54,72))]
    def g_Eth(s): return s.g_D()+[s.hb(-s.L(66,62),s.L(286,300),s.H*.5,s.T*.95,5)]
    def g_Dcroat(s): return s.g_Eth()
    def g_Thorn(s): return [s.vst(0)]+move([s.capbowl(s.L(478,524),s.L(140,132),s.L(574,578),cx=s.L(262,282))],0,0)
    def g_thorn(s): W=s.L(462,506); return [s.lst(0,y0=s.DE,y1=s.A),s.bowlR(s.s,W,-s.ov,s.X+s.ov)]
    def g_eth(s):
        W=s.L(456,496); h=s.L(446,452)
        return ring(0,-s.ov,W,h,s.s*1.04,s.s*1.04,s.t,s.t,tilt=8)+[stroke([(s.L(70,66),s.A-s.L(20,18),-14,0,s.L(70,92),dict(L=(0,0,0),R=(0,4,0))),(W,(h-s.ov)/2,-90,0,s.s*1.04)],K=.56),stem(s.L(150,166),s.L(372,406),s.L(536,532),s.L(668,672),s.L(74,98))]
    def g_germandbls(s):
        w=s.s; x1=s.L(424,462); A=s.A+4; m=s.L(400,404); t=s.t
        return [stroke([(0,0,90,0,w,dict(L=(0,s.f,11),R=(0,s.f,11),hl=(.24,.62),hr=(.24,.62))),(0,s.A*.66,90,0,w,dict()),(s.L(206,222),A,0,0,t,dict()),(s.L(388,424),s.L(590,592),-90,0,s.s*.9,dict()),(s.L(214,230),m-t*.5,180,0,t*.95)]),
                stroke([(s.L(206,222),m+t*.45,0,0,t*.95,dict()),(x1,s.L(196,198),-90,0,s.s*1.02,dict())]+s.hook(s.L(250,268),s.L(140,164),-s.ov,t,.85,s.L(48,52)))]
    def g_dollar(s): W=s.L(462,508); return s.g_S()+[stem(W*.5,W*.5,-90,s.H+90,s.L(54,72),bl=6,br=6,tl=6,tr=6)]
    def g_exclamdown(s): return xf(s.g_exclam(),d=-1,a=-1,e=s.pd(),f=s.X)
    def g_questiondown(s): return xf(s.g_question(),d=-1,a=-1,e=s.L(398,436),f=s.X)
    def g_guilsinglleft(s):
        W=s.L(180,206); t=s.L(80,108); y=s.X*.47; h=s.L(150,158); return [P((0,y),(W-t,y+h),(W,y+h),(t,y),(W,y-h),(W-t,y-h))]
    def g_guilsinglright(s): return xf(s.g_guilsinglleft(),a=-1,e=s.L(180,206))
    def g_guillemotleft(s): return s.g_guilsinglleft()+move(s.g_guilsinglleft(),s.L(150,176))
    def g_guillemotright(s): return s.g_guilsinglright()+move(s.g_guilsinglright(),s.L(150,176))
