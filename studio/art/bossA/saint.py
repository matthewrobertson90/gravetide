from lib import *
from lib import _nl,_rng,_math
def build(at):
    rn=random.Random(4); HZ=4.12
    fl=mat('fl','#b3bdb0','#5c7a78',rough=.38,scale=4,bump=.3,sss=.2,wet=.6); layer(fl,'#3f6a70','spots',.58,.74,2.4,.6); layer(fl,'#6d5563','spots',.66,.78,4,.5)
    fing=mat('fing','#a9b6aa','#4c6f70',rough=.35,scale=5,bump=.35,sss=.2,wet=.7); nail=mat('nail','#28413f',rough=.25,wet=.8)
    def lin(n,c,d,lo,hi,low='#123f44'): m=mat(n,c,d,rough=.85,scale=3,bump=.35,wet=.15); layer(m,'#6f6a4a','spots',.56,.7,1.7,.5); layer(m,low,'low',lo,hi,2.2,.92,.35); return sheer(m,.18,'#8fd8d8')
    ivory=lin('ivory','#efe6cc','#b5ae96',.35,1.5); teal=lin('teal','#2c6468','#143034',.2,2.0,'#0b2a30'); veilm=lin('veilm','#e3dfd0','#a3b3ac',.2,1.2); wine=layer(mat('wine','#5a2338','#2a1220',rough=.75,scale=5,bump=.4,wet=.2),'#123f44','low',.6,2.6,2,.85); fv=alpha(sheer(mat('fv','#dfe8e0','#a9c4c0',rough=.5,scale=5,bump=.3,wet=.4),.45,'#a8f0ee'),.42)
    verd=layer(mat('verd','#4f9c86','#1e4a45',rough=.55,metal=.35,scale=5,bump=.7),'#a77a3c','spots',.56,.68,3.5,.85,.3); layer(verd,'#9fd8c0','up',.5,1,9,.4); gold=layer(mat('gold','#c0913f','#5a3d18',rough=.32,metal=.9,scale=9),'#3f8a78','spots',.55,.66,8,.8,.7)
    gl=mat('gl','#7ff5ee',emit='#6ff0ee',estr=3.6 if at else 2.6,ao=False,bump=0); eye=mat('eye','#a5fff8',emit='#8ffcf6',estr=22 if at else 11,ao=False,bump=0); wax=mat('wax','#e6dcc0','#a89a78',rough=.4,sss=.3,scale=6); cf=flamemat('#38d8d8','#b8fff4',4,1.3); pearl=mat('pearl','#e6e8da','#9fb8b0',rough=.18,scale=4,wet=1,bump=.02); barn=tint(mat('barn','#a3ab98','#44524a',rough=.8,scale=12),.7,1.2); kelp=tint(mat('kelp','#4a6a3a','#19322a',rough=.25,scale=5,wet=.8),.5,1.4,.1); coral=mat('coral','#c8503c','#5a1c1c',rough=.45,scale=6,sss=.1); net=grain(mat('net','#8a7a58','#3a3324',rough=.9,scale=3),1,3); hair=tint(mat('hair','#24383a','#0b1517',rough=.25,scale=4,wet=.9),.5,1.5)
    water=mat('water','#2aa0a8','#0d5058',rough=.05,scale=3,bump=.25,wet=1,ao=False); fresglow(water,'#6ff0ee',1.1 if not at else 2.4); alpha(water,.12)
    dr=(lambda t:(.32*t*t*math.sin(t*3.0+.4),.18*t*t))
    # vestments: teal underlayer with trailing tails, ivory alb, wine chasuble
    robe([(2.7,.4,.32,.05),(2.0,.62,.52,.05),(1.2,.92,.8,.08),(.55,.86,.74,.12),(-.12,.5,.46,.2)],teal,(-180,180),13,.17,3,1.05,.12,40,130,2,thick=.02,pinch=1.5,sway=dr,hs=1.6)
    robe([(2.75,.4,.32,.0),(2.05,.66,.56,.0),(1.35,.98,.84,.03),(.95,1.08,.93,.05),(.55,1.04,.9,.08)],ivory,(-180,180),12,.17,5,.95,.08,40,130,2,thick=.022,pinch=1.6,sway=lambda t:(.22*t*t,.1*t*t),hs=1.5)
    robe([(3.52,.3,.26,.06),(3.36,.62,.42,.05),(2.9,.86,.6,.02),(2.3,.98,.74,.0),(1.75,1.08,.86,.0)],wine,(16,344),8,.09,7,.42,.05,30,110,2,thick=.03,side=0,t0=.15,hs=1.5)
    robe([(3.55,.28,.24,.06),(3.4,.6,.42,.05),(3.05,.8,.57,.03),(2.72,.88,.66,.02)],ivory,(-180,180),9,.07,9,.3,.0,22,110,2,thick=.03,t0=.15)
    fuse([ball((0,.08,2.9),.55,s=(1.1,.72,1.1)),ball((0,.1,3.3),.45,s=(1.25,.7,.6)),sweep([(0,.08,3.4),(0,.0,3.85)],[.17,.14],None)],fl,.035,5)
    # stole with embroidered tide sigils
    for s in (-1,1):
        P=[V(s*.2,-.42,3.5),V(s*.24,-.72,3.0),V(s*.27,-.86,2.4),V(s*.31,-1.02,1.8),V(s*.33,-1.1,1.25),V(s*.31+.06,-1.12,.9)]; ribbon(P,[.1,.12,.13,.15,.17,.18],gold,.06,2,10,9); ribbon([p+V(0,-.02,0) for p in P],[.078,.098,.108,.126,.144,.15],teal,.06,2,10,9)
        C=spline(P,6)
        for i in range(2,len(C)-1,3):
            c=V(*C[i])+V(0,-.05,0); k=.05+.03*i/len(C); torus(k*.8,.011,gold,T(*c)@R(82,0,0),20,6); ball(c,.02,pearl,seg=8); [sweep([c+V(math.cos(a)*k,0,math.sin(a)*k),c+V(math.cos(a)*k*1.7,0,math.sin(a)*k*1.7)],[.012,.003],gold,seg=6,sub=2) for a in (.78,2.36,3.93,5.5)]
        for i in range(9): a=V(*C[-1])+V((i-4)*.036,-.02,-.02); ribbon([a,a+V(.01,-.02,-.16),a+V(.03,0,-.3-rn.random()*.15)],[.014,.018,.003],kelp if i%3==0 else gold,.3,i)
    # collar plate
    for r,z,w in ((.33,3.56,.035),(.43,3.47,.03),(.55,3.38,.03)): sweep([(math.sin(a)*r*1.15,-math.cos(a)*r*.86+.05,z-.05*math.cos(a)) for a in np.linspace(-2.2,2.2,15)],w,gold,seg=10,sub=6)
    for i in range(13): a=-1.7+i*3.4/12; ball((math.sin(a)*.56,-math.cos(a)*.42+.02,3.42-.05*math.cos(a)),.035,pearl,seg=12)
    # halo
    HM=T(0,.42,HZ+.12)@R(-6 if not at else 3,-7,0)
    with grp(HM):
        seg=360; rr=np.linspace(.8,1.12,15); v=[];f=[]
        for i in range(seg):
            a=i/seg*2*math.pi
            for r in rr:
                u=(r-.8)/.32; h=.035*(1-(2*u-1)**8); h+=.028*(abs(u-.12)<.07)+.028*(abs(u-.9)<.07); q=(a*24/(2*math.pi))%1; d=math.hypot((q-.5)*.9,(u-.5)*1.25); h+=.03*(abs(d-.27)<.06)+.035*(d<.1)-.012*(.12<d<.21); v.append((r*math.sin(a),-h,r*math.cos(a)))
        n=len(rr); v2=v+[(x,.03,z) for x,y,z in v]; m=len(v)
        for i in range(seg):
            if 38<i+4*math.sin(i*2.1)<61: continue # the broken arc
            k=(i+1)%seg
            for j in range(n-1): f+=[(i*n+j,i*n+j+1,k*n+j+1,k*n+j),(m+i*n+j,m+k*n+j,m+k*n+j+1,m+i*n+j+1)]
            f+=[(i*n,k*n,m+k*n,m+i*n),(i*n+n-1,m+i*n+n-1,m+k*n+n-1,k*n+n-1)]
        plate=mesh(v2,f,verd)
        for r,w in ((.79,.035),(1.13,.05)): sweep([(r*math.sin(a),-.03,r*math.cos(a)) for a in np.linspace(1.12,2*math.pi+.62,70)],w,verd,seg=10,sub=4,prof=lambda th,t:1+.14*math.sin(t*330+th))
        torus(.5,.028,verd,R(90,0,0),80,10); torus(.735,.014,gl,R(90,0,0),120,8)
        for i in range(24):
            a=(i+.5)/24*2*math.pi; d=V(math.sin(a),0,math.cos(a)); sweep([d*.5,d*.64+V(0,-.02,0),d*.8],[.016,.026,.016],verd,seg=8,sub=3); b=(i+1)/24*2*math.pi; e=V(math.sin(b),0,math.cos(b)); torus(.055,.014,gold if i%2 else verd,T(*(e*.645))@R(90,0,0),18,6)
        for i in range(28):
            a=i/28*2*math.pi+.03; g=math.degrees(a)
            if 36<g<62: continue
            L=(.68,.3,.5,.3)[i%4]*(1 if not at else 1.12)*(.45 if i in (9,18,23) else 1)
            d=V(math.sin(a),0,math.cos(a)); x=V(math.cos(a),0,-math.sin(a)); wv=.03*(i%4==2)
            sweep([d*1.1,d*(1.13+L*.3)+x*wv,d*(1.13+L*.65)-x*wv,d*(1.15+L)],[.055,.062,.042,.004],verd,seg=8,sub=6,flat=.5,up=(0,1,0))
            if i%4==0: ball(d*1.13+V(0,-.05,0),.06,gold,seg=16); ball(d*1.13+V(0,-.1,0),.032,gl,seg=10)
        barnacles(plate,120,.05,barn,3,lambda p,q:q.y<-.3 and (p.z<-.1 or p.x>.3),2,.05)
        for i in range(13): # candles guttering along the crown
            a=-1.15+i*.17
            if (i%2 and i>1) or a>.6: continue
            d=V(math.sin(a),0,math.cos(a)); p=d*1.17+V(0,-.07,0); h=.13+.1*rn.random(); sweep([p,p+V(0,0,h)],[.05,.045],wax,seg=12,sub=3); [sweep([p+V(q,-.045,h*.9),p+V(q*1.2,-.055,h*.4),p+V(q*1.1,-.05,-.12*rn.random())],[.012,.016,.018],wax,seg=6,sub=3) for q in (-.03,.0,.03)]; flames(p+V(0,0,h+.02),.24 if not at else .36,cf,2,i,.05); pt(p+V(0,-.1,h+.12),1.6,'#6ff0ee',.05)
        for k in range(9): # chains and drowned bells
            a=math.radians(100+k*20); p=V(math.sin(a),0,math.cos(a))*1.15; l=rn.uniform(.25,.6)
            if abs(math.sin(a))<.45: continue
            chain(p,p+V(0,0,-l),0,.022,gold); q=p+V(0,0,-l); sweep([q,q+V(0,0,-.05),q+V(0,0,-.14),q+V(0,0,-.19)],[.02,.05,.06,.085],gold,seg=16,sub=4); ball(q+V(0,0,-.21),.024,pearl,seg=8)
        for k in range(12): a=rn.uniform(1.7,4.6); p=V(math.sin(a)*1.05,-.06,math.cos(a)*1.05); ribbon([p,p+V(.02,-.05,-.2),p+V(rn.uniform(-.1,.1),-.03,-.5),p+V(rn.uniform(-.12,.12),0,-.6-.4*rn.random())],[.02,.045,.035,.004],kelp,.5,k)
    pt((0,.9,HZ+.1),60 if not at else 150,'#5fe8e0',.4); pt((0,.2,HZ+.1),14 if not at else 40,'#7ff5ee',.3)
    # head, bowed
    FM=T(0,-.1,HZ)@R(13 if not at else -12,5,6)@S(.92)
    with grp(FM):
        L=[ball((0,.06,.16),.36,s=(.88,1.02,1.05)),ball((0,-.1,-.08),.25,s=(.98,.92,1.2)),sweep([(-.2,-.25,.14),(-.1,-.31,.17),(0,-.3,.12),(.1,-.31,.17),(.2,-.25,.14)],[.045,.05,.04,.05,.045],None),sweep([(0,-.29,.13),(0,-.36,.02),(0,-.4,-.05),(0,-.34,-.085)],[.035,.038,.05,.025],None),sweep([(-.085,-.3,-.185),(0,-.335,-.175),(.085,-.3,-.185)],[.012,.03,.012],None,seg=8),sweep([(-.075,-.29,-.215 if not at else -.3),(0,-.325,-.225 if not at else -.31),(.075,-.29,-.215 if not at else -.3)],[.012,.034,.012],None,seg=8),ball((0,-.25,-.33 if not at else -.39),.085)]+[ball((s*.17,-.2,-.03),.1) for s in (-1,1)]
        h=fuse(L,fl,.013,3,.004,8)
        for s in (-1,1): fast.cutball(h,ball((s*.115,-.33,.05),.07,s=(1.2,1.1,.72))); ball((s*.115,-.25,.05),.045,eye,s=(1.3,.7,.6),seg=16); sweep([(s*.05,-.295,.055),(s*.115,-.315,.09 if at else .078),(s*.19,-.27,.05)],[.01,.02,.01],fl,seg=8,sub=5); sweep([(s*.115,-.285,.02),(s*.12,-.27,-.1),(s*.115,-.25,-.22)],[.016,.013,.004],gl,seg=6,sub=5) # weeping light
        if at: fast.cutball(h,ball((0,-.33,-.24),.075,s=(1,1.4,.85))); ball((0,-.2,-.24),.09,gl,seg=16)
        for i in range(60): s=rn.choice((-1,1)); a=V(s*rn.uniform(.18,.31),rn.uniform(-.2,.0),rn.uniform(.12,.4)); l=rn.uniform(.7,1.3); sweep([a,a+V(s*.07,-.06,-.25),a+V(s*rn.uniform(.0,.12),-.13,-l*.6),a+V(s*rn.uniform(-.05,.2),-.2+rn.uniform(-.1,.1),-l)],[.018,.022,.017,.004],hair,seg=6,sub=6)
        # crown of thorn coral
        for k in range(17):
            a=math.radians(-125+k*250/16); p=V(math.sin(a)*.385,-math.cos(a)*.42+.05,.36+.02*math.sin(k*2)); d=(V(p.x*.8,(p.y-.05)*.8,.45)).normalized(); l=rn.uniform(.16,.34); sweep([p,p+d*l*.5+V(.02,0,0),p+d*l],[.028,.02,.006],coral,seg=8,sub=4); sweep([p+d*l*.45,p+d*l*.6+V(rn.uniform(-.09,.09),-.03,.05)],[.016,.005],coral,seg=6,sub=2)
        sweep([(math.sin(a)*.385,-math.cos(a)*.42+.05,.35+.015*math.sin(a*9)) for a in np.linspace(-2.3,2.3,23)],.036,coral,seg=8,sub=4,prof=lambda th,t:1+.2*math.sin(t*140+th*2))
    pt(FM@V(0,-.62,.02),1.6 if not at else 5,'#7ff5ee',.05)
    # veil: opaque behind, sheer before the face
    b=.0 if not at else .1
    robe([(HZ+.5,.04,.04,.0),(HZ+.44,.26,.28,-.02),(HZ+.2,.41,.44,.0),(HZ-.3,.47,.48,.04),(HZ-.8,.72,.56,.1),(HZ-1.35,1.0,.62,.16),(HZ-2.1,1.18+b*3,.6,.3+b*4)],veilm,(48,312),11,.08,13,.6,.03,34,120,2,thick=.018,side=.05,hs=1.6)
    if not at: robe([(HZ+.47,.08,.1,-.03),(HZ+.42,.3,.31,-.03),(HZ+.15,.41,.45,-.03),(HZ-.3,.4,.46,-.05),(HZ-.62,.44,.5,-.06)],fv,(-68,68),7,.045,17,.35,.0,26,80,2,thick=0,hs=1.4)
    # praying pairs; op opens them like a book
    def pair(M,k,op,sd,cl=None,sh=None):
        with grp(M@S(k)):
            for s in (-1,1):
                H=T(s*(.075+.5*op),-.1*op,0)@R(8+10*op,s*(3+30*op),0)@R(0,0,-s*(90-78*op))
                hand(H,fing,nail,(.05+.12*op,.03+.1*op,.05+.12*op,.09+.2*op,.12),.03+.2*op,-s,.021,.86,sd+s,1.1)
                E=V(s*(.62+.3*op),.38,-1.05+.1*op); w=H@V(0,0,-.05); fuse([sweep([w,w.lerp(E,.4)+V(s*.03,-.03,0),E],[.095,.125,.13],None)],fing,.026,3,.01,5,sd)
                if sh: # upper sleeve carries every forearm back into the vestments
                    q=S(1/k)@M.inverted()@Vector(sh); dn=S(1/k)@M.inverted()@(Vector(sh)*.45+(M@S(k)@E)*.55+V(0,-.02,-.2)); sweep([w.lerp(E,.72),E,dn,q],[.19,.235,.27,.25],cl or ivory,seg=28,sub=8,prof=lambda th,t:1+.08*math.sin(th*6+t*9)+.05*math.sin(th*3-t*17))
                X=E-w; Ln=X.length; q=(-X.normalized()).to_track_quat('Z','Y').to_matrix().to_4x4()
                with grp(T(*w.lerp(E,.3))@q): robe([(-Ln*.85,.19,.19,0),(-Ln*.5,.2,.2,0),(-Ln*.15,.21,.21,0),(.08,.2,.2,0),(.14,.26,.26,0),(-.1,.33,.33,0),(-.34,.4,.4,0)],cl or ivory,(-180,180),7,.075,sd+3,.45,0,30,54,2,thick=.022,hs=1.2)
                torus(.125,.018,gold,T(*w.lerp(E,.12))@q,24,8)
    o=1 if at else 0
    pair(T(0,-.95,2.92+.12*o)@R(-4,0,0),.92,.62*o,1)
    for s in (-1,1):
        pair(T(s*(1.18+.22*o),-.42,2.62+.05*o)@R(4,s*(22+14*o),-s*22),.74,.55*o,4+s,wine,(s*.5,.1,2.8)); pair(T(s*(1.28+.3*o),.12,3.72+.15*o)@R(0,s*(26+14*o),-s*12),.7,.5*o,9+s,teal,(s*.5,.28,3.3))
        for z,x,y,m in ((2.45,.5,-.05,wine),(3.1,.5,.25,teal)): # upper arms run back into the vestments
            c=V(s*(.95+.2*o),y-.02,z-.12 if m is wine else z-.02); sweep([V(s*x*.6,y+.1,z+.35),V(s*.7,y+.05,z+.12),c],[.2,.21,.17],m,seg=20,prof=lambda th,t:1+.09*math.sin(th*5+t*14))
    # rosary of pearls from the centre hands, ending in a hooked relic
    for i in range(34): t=i/33; s=math.sin(t*math.pi); x=(-.13+.26*t)*(1-.25*s); ball((x-.02,-1.12-.12*s-.02*o,2.86-1.1*s+.1*o),.036 if i%6 else .055,pearl if i%6 else gold,seg=12)
    with grp(T(-.02,-1.25,1.74+.1*o)@S(.5)): torus(.12,.03,gold,T(0,0,-.05)@R(90,0,0)); sweep([(0,0,-.15),(0,0,-.6),(.0,0,-.78),(.18,0,-.88),(.3,0,-.72)],[.04,.045,.045,.04,.005],gold,seg=10); sweep([(-.2,0,-.34),(.2,0,-.34)],.035,gold,seg=8); ball((0,-.05,-.34),.06,gl,seg=12)
    # net over one hip with a starfish
    N=robe([(2.05,.9,.78,0),(1.6,1.04,.93,0),(1.0,1.22,1.12,.0),(.72,1.25,1.12,.03)],net,(-100,-12),5,.06,5,.35,0,13,17,0,thick=0,hs=1.4); w=N.modifiers.new('w','WIREFRAME'); w.thickness=.022
    with grp(T(-.72,-1.02,1.42)@R(78,0,-34)@S(.2)): fuse([sweep([(0,0,0),(math.cos(a)*.55,math.sin(a)*.55,.03),(math.cos(a+.1),math.sin(a+.1),-.02)],[.26,.2,.05],None,flat=.6) for a in np.linspace(0,5.03,5)],coral,.06,3,.05,6)
    # water: ribbons coiling up round the hem, drops
    for r,z0,z1,a0,sw,w in ((1.35,.35,1.3,2.6,4.6,.085),(1.05,.0,.6,5.4,4.9,.075),(1.5,.9,1.9,.6,2.8,.05),(.8,-.1,.35,1.4,5.6,.06),(1.2,.55,.2,3.6,3.4,.05)):
        if at: r*=1.12; w*=1.4
        P=[V(math.sin(a0+sw*t)*(r+.1*math.sin(t*9)),-math.cos(a0+sw*t)*r*.72,z0+(z1-z0)*t+.08*math.sin(t*11)) for t in np.linspace(0,1,14)]; sweep(P,[.005,w*.5,w,w*.8,w,w*.6,.004],water,seg=16,sub=7,flat=.55,prof=lambda th,t:1+.22*math.sin(th*2+t*31)+.12*math.sin(th*3-t*47))
    for i in range(70 if not at else 120): a=rn.random()*6.3; r=rn.uniform(1.0,1.9); ball((math.sin(a)*r,-math.cos(a)*r*.7,rn.uniform(.1,2.6)),.014+.045*rn.random()**3,water,s=(1,1,rn.uniform(1,1.7)),seg=12)
    for i in range(26): a=rn.uniform(-2.2,2.2); p=V(math.sin(a)*1.0,-math.cos(a)*.88,rn.uniform(1.0,1.9)); l=rn.uniform(.5,1.1); ribbon([p,p+V(math.sin(a)*.12,-.12,-l*.35),p+V(math.sin(a)*.16+rn.uniform(-.1,.1),-.14,-l*.7),p+V(math.sin(a)*.1,-.05,-l)],[.02,.045,.04,.004],kelp,.5,i)
    if at: # orbs of tide held in the open hands
        for s in (-1,1):
            for x,y,z,r in ((1.62,-.75,3.02,.17),(1.8,-.1,4.12,.15)): ball((s*x,y,z),r,water,seg=32); ball((s*x,y,z),r*.45,gl,seg=16); pt((s*x,y-.3,z),6,'#6ff0ee',.08)
        ball((0,-1.35,3.45),.24,water,seg=32); ball((0,-1.35,3.45),.11,gl,seg=16); pt((0,-1.7,3.5),14,'#6ff0ee',.1)
    turn(-11); rig(5.4,k=.62); lamp((0,-8,3),270,'#e6ece2',4,(0,0,2.4)); shot(6.85,9,85,0,.1)
    return dict(sat=1.02,bloom=0.35)
go('b_saint',build)
