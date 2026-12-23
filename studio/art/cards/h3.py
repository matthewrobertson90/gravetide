from sculpt import *; from sculpt import _add; from h2 import grid,sweep
gold_=lambda:mat('gold','#d9ac55','#40583e',rough=.33,metal=.92,scale=7,wet=.4)
barn_=lambda:mat('barn','#d8d5bd','#48605a',rough=.8,scale=14)
def horn():
    r=begin(31); ho=mat('horn','#e2cfa0','#4a3320',rough=.32,scale=3.5,bump=.5,wet=.6,sss=.1); inn=mat('in','#3a2417','#0d0807',rough=.6,scale=6); g=gold_(); lea=mat('lea','#6b3326','#1f0e0c',rough=.7,scale=10)
    o,P,rr=sweep([(-1.25,.1,.42),(-1.1,.05,-.1),(-.72,0,-.52),(-.15,-.1,-.62),(.42,-.25,-.35),(.78,-.5,.18),(.9,-.8,.62)],[.05,.075,.115,.17,.25,.36,.5],ho,160,64,lambda t,a:.05*math.sin(t*46+math.sin(a*2))*min(1,t*2)*(1-t)+.02*math.sin(a*7+t*9)); n=160
    i2,_,_=sweep([tuple(P[k]) for k in range(90,160,6)]+[tuple(P[159]+(P[159]-P[155])*.2)],[.18,.24,.34,.47,.485],inn,60,64)
    def band(k,w,s=1.): d=(P[min(k+2,159)]-P[k-2]); lathe([(rr[k]*.98,-w),(rr[k]*1.08*s,-w),(rr[k]*1.13*s,-w*.5),(rr[k]*1.1*s,0),(rr[k]*1.13*s,w*.5),(rr[k]*1.08*s,w),(rr[k]*.98,w)],g,64,P[k],d); return d
    for k,w in ((157,.05),(118,.05),(82,.035),(46,.03),(8,.05)): band(k,w)
    d=(P[159]-P[155]).normalized(); q=d.to_track_quat('Z','Y').to_matrix()
    for i in range(14): a=i/14*6.28; ball(tuple(P[157]+q@V((math.cos(a),math.sin(a),0))*rr[157]*1.12),.035,g,seg=14)
    for i in range(10): a=i/10*6.28; ball(tuple(P[118]+(P[119]-P[117]).to_track_quat('Z','Y').to_matrix()@V((math.cos(a),math.sin(a),0))*rr[118]*1.12),.025,g,seg=12)
    sweep([tuple(P[46]+V((0,-.1,0))),(-.6,-.3,-1.05),(.1,-.4,-1.2),(.45,-.35,-.85),tuple(P[118]+V((0,0,-.25)))],[.03,.035,.035,.035,.03],lea,60,10)
    barnacles(o,40,barn_(),3,(.02,.05),lambda p,n:n.z<.2 and p.x>-.7 and p.x<.3)
    three(('#ffe2b0',1.3),('#58d6e6',1.8),('#ff7a55',1.4)); cam0(3.35,el=3,at=(-.02,0,-.05)); shoot('horn')
def eyestone():
    r=begin(32); st=attrglow(mat('st','#8fa39a','#26383a',rough=.6,scale=3.5,bump=.9,wet=.5),'#ff3a2a',9,hot='#ffb08a'); n=420
    def f(u,v):
        x=(u-.5)*3.1; z=(v-.5)*3.1; d=math.hypot(x,z); a=math.atan2(z,x); q=V((x,z,0)); w=noise.noise(q*3)*.02; rr=1.36+.09*noise.noise(q*1.8)+.04*noise.noise(q*6); y=.0; g=0
        lid=.46*max(0,1-(abs(x)/.98)**2)**.8; k=abs(z)-lid; y+=.3*math.exp(-(max(0,k+.02)/.17)**2)*(abs(x)<1.05)*(max(0,1-(abs(x)/1.08)**4)); y+=.12*math.exp(-((k-.27)/.06)**2)*max(0,1-(abs(x)/1.15)**4)
        if k<0: y=-.35
        for rad,wd in ((1.08,.022),(1.27,.02)): e=abs(d+w-rad); y-=.07*math.exp(-(e/wd)**2); g=max(g,.55*math.exp(-(e/(wd*.8))**2))
        s=(a/6.28318*22)%1; j=int((a/6.28318*22)//1); 
        if 1.11<d<1.245:
            t=(d-1.11)/.135; e=min(abs(s-.5),(abs(t-.5+(s-.5)*(1 if j%3 else -1.6)) if j%2 else abs(s-.3-t*.4)))
            if .18<s<.82: y-=.05*math.exp(-(e/.07)**2); g=max(g,math.exp(-(e/.055)**2))
        y+=.09*(1-min(1,d/1.4)**6)+noise.fractal(q*3,1,2,6)*.035; cr=abs(noise.noise(V((x*1.3+2,z*1.3,4)))) ; y-=.1*math.exp(-(cr/.012)**2)*(d>.7); g=max(g,.5*math.exp(-(cr/.008)**2)*(d>.75))
        if d>rr: y-=min(1.2,(d-rr)*9); g=0
        return V((x,-y,z)),g
    o=grid(f,n,n,st,True); bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.co.y>.7],context='VERTS'); bm.to_mesh(o.data)
    # eye: iris fibres and slit pupil in vertex glow
    ey=mat('ey','#3a0a0a','#120304',rough=.05,wet=1,scale=4,bump=.05,ao=False); attrglow(ey,'#ff3a18',10,hot='#ffd070')
    def e(u,v):
        a=u*6.28318; t=v; R_=.62; ph=t*1.35; x=math.sin(ph)*math.cos(a)*R_; z=math.sin(ph)*math.sin(a)*R_; d=math.hypot(x,z)/R_; sl=abs(x)/(.095*max(.001,1-(abs(z)/.40)**2)**.6+1e-4) if abs(z)<.4 else 9; fib=.55+.75*noise.noise(V((math.cos(a)*7,math.sin(a)*7,d*1.5)))+.3*noise.noise(V((math.cos(a)*20,math.sin(a)*20,d*2))); ir=max(0,1-(d/.72)**5); g=max(0,min(1,ir*fib*(.55+.5*math.exp(-((d-.28)/.2)**2))))*min(1,max(0,(sl-1)*2.5)); return V((x,-math.cos(ph)*R_*.55+.12,z)),g
    grid(e,360,150,ey,True); barnacles(o,70,barn_(),4,(.025,.06),lambda p,n:math.hypot(p.x,p.z)>.95 and p.z<-.1 and p.y<0)
    three(('#ffe2b8',1.1),('#58d6e6',1.8),('#ff5a40',1)); pt((0,-.75,0),14,'#ff4a28',.2); cam0(3.0); turn(allobj(),R(0,0,-10)); shoot('eyestone')
def petrel():
    r=begin(33); dk=mat('dk','#41565e','#101b20',rough=.55,scale=6,bump=.4,ao=False); wh=mat('wh','#f3ecd8','#8fb0ac',rough=.6,scale=6,bump=.3,ao=False); bk=mat('bk','#d9a552','#4a2a16',rough=.3,scale=8)
    b=fuse([tube([(-1.0,0,.0),(-.55,0,.0),(0,0,.02),(.5,0,.08),(.78,0,.16)],[.04,.17,.24,.19,.14]),ball((.88,0,.2),.165,s=(1.15,.9,.92))],wh,.02,5); 
    cap=ball((.86,0,.235),.172,dk,s=(1.15,.92,.8)); tube([(.99,0,.2),(1.18,0,.18),(1.27,0,.1)],[.06,.04,.006],bk); [ball((.95,s*.135,.225),.028,glow('#8affd8',10)) for s in (-1,1)]
    def feather(p,d,l,w,m,up): d=V(d).normalized(); s=d.cross(V(up)).normalized(); up=V(up); return grid(lambda u,v:p+d*(l*v)+s*((u-.5)*w*(math.sin(math.pi*min(1,v*.86+.14))**.55))+up*(.04*(1-(2*u-1)**2)-.1*v*v*l),6,14,m)
    for sd in (-1,1):
        arm=interp([(.35,sd*.15,.1),(.62,sd*.65,.38),(.25,sd*1.25,.5),(-.3,sd*1.95,.42)],60); tube([tuple(a) for a in arm[::4]],[.09]+[.06]*12+[.03]*2,dk)
        for lay,(nn,L0,w,m) in enumerate(((20,.95,.17,dk),(18,.62,.15,wh),(18,.36,.13,dk))):
            for i in range(nn):
                t=i/(nn-1); p=arm[int(t*59)]+V((0,0,.02*lay)); tan=(arm[min(59,int(t*59)+2)]-arm[max(0,int(t*59)-2)]).normalized(); d=V((-1,0,-.05)).lerp(tan*1.0+V((-.35,0,0)),t**2.2); feather(p,d,L0*(1+.35*t*(lay==0)),w,m,(0,0,1))
    for i in range(9): a=(i-4)*.14; feather(V((-.8,a*.12,0)),(-1,a*1.3,0),.62+.1*abs(i-4)*.6,.13,dk if i%2 else wh,(0,0,1))
    turn(allobj(),R(-6,-16,0)@R(52,0,0)); three(('#fff0d0',1.4),('#5fe0c7',2.2),('#5fe0b7',1)); cam0(3.5,az=-14,el=8,at=(-.1,0,.08)); shoot('petrel')
def shield():
    r=begin(34); st=steel(.6); g=gold_(); wood=mat('wood','#7a5a3a','#1f1711',rough=.55,scale=3.5,bump=.9,wet=.6); 
    def out(t): return .78*(1 if t<.5 else math.cos((t-.5)*math.pi*.93)**.62)*(1-.04*math.cos(t*6))
    def f(u,v): x=(u-.5)*2; w=out(v); z=1.15-2.4*v-.0+(.12*(1-abs(x)**1.6)*max(0,1-v*6)); pl=abs(((x*w/.78*2.5+100)%1)-.5); return V((x*w,-.42*(1-(x*w/.8)**2)+.035*math.exp(-((.5-pl)/.05)**2)+.02*noise.noise(V((x*9,v*2,1))),z))
    o=grid(f,150,170,wood); mod(o,'SOLIDIFY',thickness=.07)
    def edge(s,off=0): return [tuple(V(f(.5+s*.5,v))+V((0,-.02,0))) for v in np.linspace(0,1,40)]
    for s in (-1,1): sweep(edge(s),[.085],st,120,16)
    sweep([tuple(V(f(u,0))+V((0,-.02,0))) for u in np.linspace(0,1,24)],[.085],st,80,16)
    for v0 in (.24,.66): 
        b=grid(lambda u,v:V(f(u,v0+(v-.5)*.085))+V((0,-.05,0)),60,8,st); mod(b,'SOLIDIFY',thickness=.05)
        for k in range(7): ball(tuple(V(f(.08+k*.14,v0))+V((0,-.08,0))),.035,g,seg=16)
    b=grid(lambda u,v:V(f(.5+(u-.5)*.13,v))+V((0,-.05,0)),8,120,st); mod(b,'SOLIDIFY',thickness=.05)
    lathe([(.38,-.02),(.4,.03),(.36,.08),(.3,.09),(.27,.13),(.2,.23),(.1,.29),(.0,.31)],st,72,(0,-.4,.12),(0,-1,0)); lathe([(.385,.0),(.42,.05),(.385,.09)],g,72,(0,-.4,.12),(0,-1,0)); 
    for i in range(10): a=i/10*6.28; ball((math.cos(a)*.33,-.5,.12+math.sin(a)*.33),.03,g,seg=14)
    ball((0,-.7,.12),.1,mat('gem','#9affdc','#1f9a78',rough=.05,emit='#5fe0b7',estr=4,ao=False,bump=0),seg=32)
    barnacles(o,48,barn_(),3,(.02,.06),lambda p,n:n.y<-.2 and (p.z<-.72 or (p.x>.42 and p.z>.7)))
    for i in range(3): tube([(.5-.1*i,-.36,1.05),(.55-.12*i,-.48,.65-.1*i),(.42-.05*i,-.5,.2-.15*i),(.5-.1*i,-.44,-.2-.1*i)],[.02,.045,.04,.004],mat('k','#4f7a4a','#142a1e',rough=.35,scale=6,wet=.8))
    turn(allobj(),R(-5,0,6)); pt((.62,-1.3,.72),60,'#ffc070',.15); three(('#ffe6b8',1.5),('#58e0d0',2),('#ff7a55',.5)); cam0(2.8,el=-3,at=(0,0,-.02)); shoot('shield')
def lantern():
    r=begin(35); g=mat('gold','#c08a45','#2d4a40',rough=.38,metal=.9,scale=6,bump=.4,wet=.5); ir=steel(.7,True); 
    lathe([(0,-.98),(.5,-.98),(.58,-.92),(.58,-.84),(.46,-.78),(.42,-.7),(.42,-.66)],g); lathe([(.42,.55),(.5,.58),(.56,.64),(.5,.7),(.36,.86),(.26,.9),(.26,1.02),(.32,1.05),(.24,1.12),(.1,1.2),(.0,1.21)],g)
    for i in range(6):
        a=i/6*6.28+.26; tube([(math.cos(a)*.46,math.sin(a)*.46,-.8),(math.cos(a)*.62,math.sin(a)*.62,-.1),(math.cos(a)*.48,math.sin(a)*.48,.62)],[.035,.032,.035],g); ball((math.cos(a)*.56,math.sin(a)*.56,-.88),.045,g,seg=14)
        a+=.52; lathe([(.035,-.02),(.05,0),(.035,.02)],ir,12,(math.cos(a)*.36,math.sin(a)*.36,.86),(math.cos(a),math.sin(a),1))
    for z,q in ((-.1,.6),(.3,.575),(-.48,.565)): bpy.ops.mesh.primitive_torus_add(major_radius=q,minor_radius=.022,location=(0,0,z),major_segments=72); _add(bpy.context.object,g)
    gl=mat('gl','#ffe9b0',rough=.03,bump=0,ao=False); p=gl.node_tree.nodes.get('Principled BSDF'); p.inputs['Transmission Weight'].default_value=1; p.inputs['IOR'].default_value=1.05; lathe([(.4,-.7),(.5,-.4),(.52,-.05),(.47,.3),(.4,.56)],gl)
    fl=lathe([(0,-.42),(.1,-.36),(.17,-.2),(.16,-.02),(.09,.2),(.03,.38),(0,.46)],glow('#ff8a1e',16),32); rough(fl,.03,4,2); tube([(0,0,-.75),(0,0,-.35)],[.09,.05],ir)
    bpy.ops.mesh.primitive_torus_add(major_radius=.2,minor_radius=.035,location=(0,0,1.36),rotation=(1.57,0,.5)); _add(bpy.context.object,ir)
    for i in range(5): bpy.ops.mesh.primitive_torus_add(major_radius=.1,minor_radius=.03,location=(0,0,1.62+i*.17),rotation=(1.57,0,.5+(i%2)*1.57)); o=_add(bpy.context.object,ir); 
    barnacles(bpy.context.scene.objects[0],50,barn_(),2,(.02,.05),lambda p,n:p.z<-.75 and n.y<.4); 
    for i in range(3): tube([(-.4+.25*i,-.38,-.86),(-.48+.3*i,-.46,-1.2),(-.36+.25*i,-.4,-1.55-.1*i)],[.02,.045,.004],mat('k','#4f7a4a','#142a1e',rough=.35,scale=6,wet=.8))
    pt((0,0,0),130,'#ffb84a',.12); three(('#ffe6b8',.6),('#58d6e6',1.8),None); turn(allobj(),R(0,9,0)); cam0(2.9,el=-4,at=(0,0,.12)); shoot('lantern')
def cuirass():
    r=begin(36); st=polish(); dk=steel(.8,True); g=gold_(); 
    def f(u,v):
        a=(u-.5)*math.pi*1.25; z=.95-1.9*v; w=.52+.32*math.sin(min(1,v*1.7)*math.pi*.62)-.26*sm_(.35,.78,v)+.12*sm_(.82,1,v); dp=.36+.2*math.exp(-((v-.38)/.24)**2)-.08*sm_(.5,.8,v); x=math.sin(a)*w; y=-math.cos(a)*dp; pec=.07*math.exp(-((abs(a)-.42)/.34)**2-((v-.34)/.13)**2); keel=.09*math.exp(-(a/.1)**2)*(1-v*.6); ab=.022*math.cos(v*34)*(v>.52)*(v<.92)*math.exp(-(a/.7)**2); k=1+pec*2.2+keel+ab; neck=max(0,1-v/.13)*(.3)*math.exp(-(a/.55)**2); return V((x*(1+pec),y*k,z-neck))
    def sm_(a,b,x): t=min(1,max(0,(x-a)/(b-a))); return t*t*(3-2*t)
    o=grid(f,170,170,st); mod(o,'SOLIDIFY',thickness=.05); rough(o,.012,5,3)
    for vv in (.0,.995): sweep([tuple(V(f(u,vv))*1.01) for u in np.linspace(0,1,50)],[.04],g,140,14)
    for k in range(9): ball(tuple(V(f(.14+k*.09,.93))*1.03),.035,g,seg=14)
    for s in (-1,1):
        ax=V((s*.62,-.12,.78)).normalized(); e1=ax.cross(V((0,1,0))).normalized(); e2=ax.cross(e1)
        for i in range(4):
            c0=V((s*(.66+.085*i),-.02,.50-.15*i)); q=.41-.012*i; a0=0 if i==0 else .75
            p=grid(lambda u,v:(lambda ph,th:c0+(ax*math.cos(ph)+(e1*math.cos(th)+e2*math.sin(th))*math.sin(ph))*q*(1+.05*(v>.93)))(a0+(1.62-a0)*v,u*6.28318),56,18,st if i%2==0 else dk); mod(p,'SOLIDIFY',thickness=.03)
            for k in range(9): th=k/9*6.28; ball(tuple(c0+(ax*math.cos(1.45)+(e1*math.cos(th)+e2*math.sin(th))*math.sin(1.45))*q*1.04),.024,g,seg=10)
        ball((s*.86,.02,.0),.2,mat('mail','#59666a','#0f1719',rough=.45,metal=.8,scale=16,bump=1),s=(.8,.9,1.6))
    lathe([(.36,.70),(.33,.86),(.29,.95),(.31,1.04),(.335,1.05),(.33,.97),(.30,.7)],dk,60); lathe([(.31,1.03),(.35,1.06),(.33,1.08),(.30,1.05)],g,60); ball((0,.05,.72),.27,mat('in','#141c1e','#05090a',rough=.8),s=(1,1,.6))
    for i in range(3):
        for s in (-1,1): p=grid(lambda u,v:V((s*(.02+.6*u)*(1+.12*v+.06*i),-.44*math.cos(u*1.25)-.06*v-.03*i+.12*u,-.88-.16*i-.22*v-.05*math.sin(u*3.1))),24,8,st if i%2 else dk); mod(p,'SOLIDIFY',thickness=.025)
    # the shattering blade, struck on the breast
    M=Matrix.Translation((.02,-.75,.42))@R(0,52,0)@R(0,0,14); ob=[blade([(-.09,.12),(-.09,.8),(-.09,1.9)],[(.09,.0),(.09,.8),(.09,1.9)],.05,st,30,.01,2,True)]
    for i in range(18): d=V((r.gauss(0,1),-abs(r.gauss(.2,.5)),r.gauss(.1,.9))).normalized(); chunk(V((.02,-.82,.4))+d*r.uniform(.18,.95),r.uniform(.03,.08),st,8,i,(1.6,.25,.8))
    turn(ob,M); lamp((-1.6,-2.6,2.0),200,'#ffe6b8',.6); pt((.02,-1.0,.42),30,'#ffd08a',.1); barnacles(o,40,barn_(),3,(.02,.05),lambda p,n:n.y<-.1 and p.z<-.35 and p.x>.1)
    three(('#ffe6b8',1.2),('#58d6e6',2.2),('#ff7a55',1.3)); cam0(2.75,az=-10,el=2,at=(0,0,.1)); shoot('cuirass')
def dagger():
    r=begin(37); st=polish(); g=gold_(); wrap=mat('w','#7a1f24','#1d0608',rough=.6,scale=12); red=mat('red','#ff1a22','#8a0410',rough=.03,bump=0,ao=False,emit='#ff0a18',estr=.9); p=red.node_tree.nodes.get('Principled BSDF'); p.inputs['Transmission Weight'].default_value=.6; p.inputs['Coat Weight'].default_value=1; 
    n=50; pts=[]; L=lambda z:.17*(1-(z/1.55)**2.2)+.05*math.sin(z*8.5)
    blade([(-L(z)*1-.0,-z) for z in np.linspace(0,1.55,9)],[(L(z)*.95+.02*math.sin(z*9),-z) for z in np.linspace(0,1.55,9)],.1,st,70,.006,2,True)
    tube([(-.42,0,.17),(-.22,0,.02),(0,0,.06),(.22,0,.02),(.42,0,.17)],[.03,.06,.1,.06,.03],g); [ball((s*.43,0,.19),.055,g) for s in (-1,1)]; tube([(0,0,.1),(0,0,.7)],[.07,.075],wrap); [lathe([(.076,-.03),(.095,0),(.076,.03)],wrap,20,(0,0,.16+k*.075),(.15,0,1)) for k in range(7)]; ball((0,0,.8),.12,g); ball((0,-.1,.05),.06,red)
    fuse([tube([(.03,-.04,-.9),(-.03,-.05,-1.2),(.0,-.02,-1.5),(0,0,-1.62)],[.01,.045,.05,.05]),tube([(-.05,-.045,-.65),(.05,-.05,-.95),(.02,-.05,-1.3)],[.008,.03,.035])],red,.012,3)
    lathe([(0,.36),(.03,.27),(.08,.14),(.17,-.02),(.24,-.17),(.255,-.29),(.215,-.41),(.12,-.495),(0,-.52)],red,64,(0,0,-1.9))
    for x,z,s in ((.02,-3.0,.35),(-.25,-2.95,.18),(.3,-3.05,.14)): lathe([(0,.3*s),(.09*s,.1*s),(.17*s,-.1*s),(.12*s,-.26*s),(0,-.3*s)],red,24,(x,0,z))
    three(('#ffe2c0',1.6),('#58d6e6',2),('#ff3a3a',1),1.1) ; pt((-.6,-1,-1.7),24,'#ffd0c0',.15); lamp((.9,1.4,-2.1),120,'#ff5a50',.5,(0,0,-2.1)); cam0(3.3,at=(0,0,-1.2)); shoot('dagger')
def mine():
    r=begin(38); ir=attrglow(mat('ir','#6f7672','#33201a',rough=.5,metal=.55,scale=5,bump=.8,wet=.4),'#ff5a20',16,hot='#ffd890'); dk=steel(.8,True); o=ball((0,0,0),.85,seg=64); mod(o,'SUBSURF',levels=2); crust(o,1.55,.09,.1,6,1.6); _add(o,ir)
    for i in range(16):
        z=1-2*(i+.5)/16; a=i*2.39996+.5; q=math.sqrt(1-z*z); d=V((math.cos(a)*q,math.sin(a)*q,z)); lathe([(.17,0),(.17,.07),(.1,.09),(.085,.2),(.1,.22),(.1,.25),(.06,.27),(.055,.42),(.0,.46)],dk,20,d*.83,d); [ball(tuple(d*.89+(d.orthogonal().normalized()*math.cos(k*1.57)+d.cross(d.orthogonal()).normalized()*math.sin(k*1.57))*.14),.02,dk,seg=8) for k in range(4)]
    for s in (0,1): bpy.ops.mesh.primitive_torus_add(major_radius=.87,minor_radius=.035,rotation=(s*1.57,.3,.2),major_segments=80); _add(bpy.context.object,dk)
    barnacles(o,70,barn_(),3,(.03,.07),lambda p,n:p.z<.2)
    for i in range(5): bpy.ops.mesh.primitive_torus_add(major_radius=.1,minor_radius=.035,location=(0,0,-1.2-i*.17),rotation=(1.57,0,.4+(i%2)*1.57)); _add(bpy.context.object,dk)
    for i in range(26): d=V((r.gauss(0,1),r.gauss(0,1),r.gauss(0,1))).normalized(); chunk(d*r.uniform(1.15,1.75),r.uniform(.04,.12),ir,10,i,(1.3,.5,1))
    three(('#ffe2b8',1.1),('#58d6e6',2),('#ff7a55',1.5)); cam0(3.3,el=6); shoot('mine')
def hound_head(m,teeth,gum,eye='#ffd040'):
    """snarling hound facing -X"""
    o=fuse([ball((.25,0,.2),.42,s=(1.05,.8,.92)),tube([(.05,0,.2),(-.4,0,.1),(-.85,0,.06),(-1.02,0,.03)],[.33,.225,.165,.13]),ball((-1.02,0,.1),.105,s=(1,1,.8)),ball((-.02,.2,.34),.13,s=(1.4,.8,.7)),ball((-.02,-.2,.34),.13,s=(1.4,.8,.7)),tube([(.4,0,.1),(.8,0,-.15),(1.4,0,-.7)],[.42,.5,.6]),ball((.2,-.22,-.02),.2),ball((.2,.22,-.02),.2)],None,.022,4,.03,4,3)
    j=fuse([tube([(.3,0,-.18),(-.1,0,-.42),(-.55,0,-.6),(-.8,0,-.62)],[.2,.14,.105,.075])],None,.02,4,.02,5,3); cut(o,(-.13,-.27,.27),.075,(1.4,1,.8)); _add(o,m); _add(j,m)
    for s in (-1,1):
        tube([(.3,s*.22,.45),(.5,s*.3,.78),(.78,s*.3,1.02)],[.15,.12,.01],m); ball((-.13,s*.235,.27),.052,glow(eye,45)); tube([(.14,s*.27,.36),(-.1,s*.27,.36),(-.28,s*.2,.27)],[.05,.065,.03],m)
        for i in range(8): x=-.95+i*.105; l=.1+.02*r_(i); l=.24 if i==1 else l; tube([(x,s*(.09+.012*i),-.03),(x-.005,s*(.095+.012*i),-.04-l*.6),(x+.03,s*(.08+.012*i),-.04-l)],[.034,.026,.003],teeth)
        for i in range(7): x=-.76+i*.1; l=.2 if i==0 else .09; zz=-.55+i*.035; tube([(x,s*(.055+.012*i),zz),(x-.01,s*(.06+.012*i),zz+l*.6),(x+.02,s*(.06+.012*i),zz+l)],[.028,.022,.003],teeth)
    tube([(.1,0,-.28),(-.3,0,-.42),(-.6,0,-.46),(-.74,0,-.52)],[.09,.085,.07,.02],gum); return o,j
def r_(i): return math.sin(i*12.9)
def pyrehound():
    r=begin(39); m=attrglow(mat('coal','#4a3c36','#0d0b0c',rough=.55,scale=6,bump=.7,wet=.25),'#ff3a08',10,hot='#ffa030'); th=mat('th','#ffe6b0','#8a5a30',rough=.3,scale=6); gum=glow('#ff4a10',6); o,j=hound_head(m,th,gum); 
    for a in (o,j): crust(a,3.4,.045,.13,4,1.5)
    for i in range(70): x=r.uniform(.25,1.3); s=r.choice((-1,-1,1)); z=.5-(x-.3)*.45+r.uniform(-.3,.12); y=s*r.uniform(.1,.45); tube([(x,y,z),(x+.2,y*1.15,z+r.uniform(.05,.25)),(x+r.uniform(.35,.6),y*1.2,z+r.uniform(.1,.5))],[.06,.045,.004],m)
    pt((-.25,-.1,-.25),20,'#ff7a20',.1); pt((-.3,-.5,.3),3,'#ffc040',.05); three(('#ffd9a8',.9),('#58c8e6',1.7),('#ff5a20',2)); lamp((1.6,.8,1.6),260,'#ff7a28',.8); turn(allobj(),R(0,0,16)); cam0(2.7,el=3,at=(.05,0,.08)); shoot('pyrehound')
def howl():
    r=begin(40); m=mat('fur','#5f7a72','#0c1a1a',rough=.7,scale=9,bump=1); rk=mat('rk','#4f6a64','#0c1a1c',rough=.7,scale=4,bump=.9,wet=.4)
    def hd(p,s,flip,seed,up=1):
        ob=[]; b=[ball((.42,0,.45),.3,s=(1.05,.75,1)),ball((-.05,0,.85),.3,s=(.95,.8,1.25)),tube([(.4,0,.5),(.15,0,.85),(-.1,0,1.15),(-.22,0,1.45)],[.28,.27,.22,.15]),ball((-.24,0,1.55),.155,s=(1,.9,1.05)),tube([(-.25,0,1.6),(-.36,0,1.8),(-.43,0,1.98)],[.12,.08,.05]),tube([(-.2,0,1.5),(-.36,0,1.66),(-.47,0,1.8)],[.09,.05,.025]),tube([(.62,0,.3),(.95,0,.18),(1.25,0,.34),(1.4,0,.6)],[.08,.09,.08,.01])]
        for y in (-.14,.14): b+=[tube([(-.12,y,.8),(-.18,y,.4),(-.17,y,.05),(-.28,y,.02)],[.13,.075,.055,.06]),tube([(.5,y*1.3,.45),(.25,y*1.4,.22),(.45,y*1.3,.08),(.2,y*1.3,.03)],[.2,.11,.06,.06])]; ob.append(tube([(-.13,y*.7,1.6),(-.02,y*1.1,1.66),(.1,y*1.2,1.62)],[.06,.045,.004],m))
        o=fuse(b,m,.025,4,.03,5,seed); ob.append(o)
        for i in range(90): t=r.random(); q=V((.42,0,.72)).lerp(V((-.08,0,1.5)),t); e=V((r.uniform(-.1,.14),r.uniform(-.2,.2),r.uniform(-.1,.05))); ob.append(tube([tuple(q+e),tuple(q+e+V((.14,e.y*.4,.0))),tuple(q+e+V((.27,e.y*.6,-.12+r.uniform(-.05,.08))))],[.055,.035,.003],m))
        turn(ob,Matrix.Translation(p)@R(0,0,180 if flip else 0)@Matrix.Scale(s,4))
    hd((.05,0,-.62),1,False,1); hd((-1.02,.7,-.95),.62,False,2); hd((1.12,.6,-.95),.66,True,3)
    for i in range(26): x=r.uniform(-1.9,1.9); chunk((x,r.uniform(-.1,.8),-1.05-.25*abs(x)**1.2+r.uniform(-.2,.0)),r.uniform(.3,.55),rk,16,i,(1.3,1,.8))
    chunk((.1,.1,-1.02),.72,rk,22,77,(1.1,1,.62)); three(('#d8ffe8',.35),('#8fffe0',2.6),None); cam0(2.75,el=-2,at=(.03,0,.02)); shoot('howl')
def witch():
    """robed caster at the heart of the nova"""
    r=begin(41); cl=mat('cl','#7a4a3a','#170d10',rough=.8,scale=8,bump=.6); 
    cloth([(1.5,.12),(1.35,.3),(1.0,.27),(.5,.36),(0,.62)],cl,9,.07,.3,3,sy=.8); h=ball((0,.0,1.62),.21,None,(.9,1,1.15)); mod(h,'SUBSURF',levels=1); cut(h,(0,-.2,1.58),.15,(.85,1,1.2)); rough(h,.02,5); _add(h,cl); tube([(0,.06,1.8),(0,.16,1.92),(0,.3,1.93)],[.12,.07,.01],cl)
    for s in (-1,1):
        tube([(s*.2,0,1.36),(s*.52,-.04,1.42),(s*.78,-.06,1.72)],[.11,.12,.15],cl); grid(lambda u,v,s=s:V((s*(.25+.55*u),.02+.03*math.sin(u*11+v*3),1.4+.3*u*u-v*(.2+.5*u)-.03*math.sin(u*17)*v)),30,14,cl); f=fingers(1.4,(.1,.2,.2),.4); 
        ball((s*.79,-.06,1.77),.075,mat('sk','bone','#6a4a36',rough=.5),s=(1,.6,1.2))
        for q in f: tube([tuple(V((s*.79,-.06,1.74))+V((a.x*.24,a.y*.2,a.z*.24))) for a in q],[.026,.023,.018,.006],mat('sk','bone','#6a4a36',rough=.5))
        ball((s*.05,-.12,1.62),.018,glow('#ffc050',40))
    pt((0,-1.1,.15),60,'#ff7a28',.4); pt((-1,.5,.2),70,'#ff7a28',.4); pt((1,.5,.2),70,'#ff7a28',.4); three(('#ffd9a8',.25),('#58c8e6',1.),None); cam0(2.6,el=26,at=(0,0,.85)); shoot('witch')
def water(col='#2a8f96',deep='#062a33'):
    m=mat('water',col,deep,rough=.09,scale=2.4,bump=.22,ao=False,wet=1); N=m.node_tree.nodes; L=m.node_tree.links; p=N.get('Principled BSDF'); a=N.new('ShaderNodeAttribute'); a.attribute_name='glow'; src=p.inputs['Base Color'].links[0].from_socket; mx=N.new('ShaderNodeMix'); mx.data_type='RGBA'; L.new(a.outputs['Fac'],mx.inputs[0]); L.new(src,mx.inputs[6]); mx.inputs[7].default_value=(.86,.95,.9,1); L.new(mx.outputs[2],p.inputs['Base Color']); L.new(a.outputs['Fac'],p.inputs['Roughness']); p.inputs['Subsurface Weight'].default_value=.3; p.inputs['Subsurface Radius'].default_value=(.1,.5,.5); return m
def maelstrom():
    r=begin(42,('#12444c',.8)); m=water('#1f8a92','#04222b'); wood=mat('wood','#8a6a48','#1c130d',rough=.6,scale=6,bump=.7,wet=.4); sail=mat('sail','#e0d2ae','#6a5a44',rough=.8,scale=6); n=520
    def f(u,v):
        x=(u-.5)*6.4; y=(v-.5)*6.4; d=math.hypot(x,y)+1e-4; a=math.atan2(y,x); sp=a*3+math.log(d+.12)*7.5; w=noise.noise(V((math.cos(a)*1.6*d,math.sin(a)*1.6*d,1)))*1.2; rd=math.sin(sp+w); rd2=math.sin(sp*2+w*2+1.3); z=-1.75/(1+(d/.62)**1.9)+(.13*rd+.05*rd2)*min(1,d*1.1)*(1-.25*min(1,d/4)); f2=noise.fractal(V((math.cos(a+math.log(d+.12)*2.5)*d*3,math.sin(a+math.log(d+.12)*2.5)*d*3,2)),1,2,6); z+=f2*.05; g=max(0,rd-.45+f2*.75)*1.5+max(0,rd2*.6-.45+f2*.8)*1.2; g*=min(1,.25+d*.6); return V((x,y,z)),min(1,max(0,g))
    grid(f,n,n,m,True)
    # a wreck going down the throat
    ob=[]; h=grid(lambda u,v:V(((u-.5)*1.5,(v-.5)*2*.27*max(0,1-abs(2*u-1.0)**2.4)**.6,.3*abs(2*v-1)**2.2+.16*abs(2*u-1)**2.5-.16)),50,24,wood); mod(h,'SOLIDIFY',thickness=.03); ob.append(h); ob.append(grid(lambda u,v:V(((u-.5)*1.3,(v-.5)*.44*max(0,1-abs(2*u-1.0)**2.4)**.6,.06)),30,6,wood))
    for x,hh in ((-.25,.85),(.25,.7)): ob.append(tube([(x,0,0),(x+.03,0,hh)],[.03,.018],wood)); ob.append(tube([(x,-.3,hh*.8),(x,.3,hh*.8)],[.015,.015],wood)); ob.append(grid(lambda u,v:V((x-.02-.13*math.sin(v*3),(u-.5)*.56,hh*.8-v*hh*.5+.05*noise.noise(V((u*4,v*4,x)))*3)),14,12,sail))
    turn(ob,Matrix.Translation((.92,-.28,-.42))@R(18,42,68)@Matrix.Scale(.98,4)); pt((0,0,-.75),120,'#5fffd0',.25); lamp((-3,-2,4),700,'#ffe6c0',1.5); lamp((2.5,4.5,2.5),1500,'#7ff0f0',1.5); cam0(3.7,el=40,at=(.05,0,-.35)); shoot('maelstrom',True)
def tidewall():
    r=begin(43,('#12444c',.7)); m=water('#25a09a','#053038'); rk=mat('rk','#4f5f5c','#10191b',rough=.6,scale=4,bump=.9,wet=.6); wh=mat('wh','#efe3c8','#8a7a62',rough=.6,scale=6); prof=interp([(0,3.5,-1.2),(0,2.2,-1.05),(0,1.75,-.6),(0,1.72,.15),(0,1.5,.85),(0,1.02,1.32),(0,.42,1.42),(0,.12,1.18),(0,.05,.98)],200)
    def f(u,v):
        k=v*199; i=min(198,int(k)); p=prof[i].lerp(prof[i+1],k-i); x=(u-.5)*6.4; st=noise.fractal(V((x*3.2,v*1.3,2)),1,2,6); st2=noise.noise(V((x*9,v*2.2,5))); up=min(1,max(0,(v-.12)*2)); b=.25*math.sin(x*.9+.6); g=max(0,(v-.70)*3.2+st*1.0+.1)*(v>.55)+max(0,abs(st2)*2.2-.82+max(0,.22-v)*4)*.8*(v<.75)+max(0,st*1.6-.72)*.8; return V((x+st*.1,p.y+b+st*.22*up+.05*st2+.13*x*x*.6-.25,p.z+.16*math.sin(x*1.1+1)*up+st*.16*(v>.7)+(noise.fractal(V((x*4,v*20,7)),1,2,4)*.13 if v>.9 else 0))),min(1,g)
    grid(f,420,300,m,True); grid(lambda u,v:(V(((u-.5)*8,(v-.5)*6-.8,-1.17+.09*noise.fractal(V((u*14,v*20,3)),1,2,5))),min(1,max(0,noise.fractal(V((u*18,v*34,5)),1,2,5)*1.3-.35))),240,240,m,True)
    for i in range(16): a=i*2.4; d=.5*(i/16)**.5; chunk((math.cos(a)*d,-.9+math.sin(a)*d*.7,-1.1+.12*(1-d)),.24,rk,14,i,(1,1,.9))
    M=Matrix.Translation((0,-.95,-.98)); ob=[lathe([(.17,0),(.155,.08),(.12,.65),(.115,.72),(.16,.74),(.16,.78),(.1,.78)],wh,32),lathe([(.13,.98),(.15,1.0),(.08,1.1),(.0,1.2)],mat('roof','#a83a30','#3a1210',rough=.5),32),lathe([(.075,.78),(.085,.88),(.075,.98)],glow('#ffc860',60),24)]; ob+=[tube([(math.cos(a)*.1,math.sin(a)*.1,.78),(math.cos(a)*.1,math.sin(a)*.1,1)],[.012,.012],rk) for a in (0,1.05,2.1,3.14,4.2,5.2)]; ob+=[lathe([(.146,.25),(.15,.3),(.135,.42),(.13,.42)],mat('band','#b8402f','#4a1510',rough=.5),32)]; turn(ob,M)
    pt((0,-1.2,.0),55,'#ffc060',.1); pt((-.9,1.0,.1),130,'#5fffd0',.4); pt((1.1,1.0,.1),130,'#5fffd0',.4); lamp((-3,-3.5,3.2),420,'#ffe2b8',1.2); lamp((1.5,3.8,3.6),1900,'#7ff5ea',1.2,(0,1,.6)); cam0(2.9,el=3,lens=50,at=(0,0,.12)); shoot('tidewall',True)
def helm():
    r=begin(44); ir=attrglow(mat('ir','#6b6662','#1c1515',rough=.42,metal=.8,scale=5,bump=.6,wet=.3),'#ff4a10',12,hot='#ffc060'); g=gold_(); hn=mat('hn','#c9b48a','#2f2018',rough=.4,scale=5,bump=.6,wet=.4)
    o=fuse([ball((0,.05,.3),.6,s=(.88,1.02,1)),tube([(0,.05,.2),(0,-.02,-.5)],[.55,.46]),tube([(0,-.55,.75),(0,-.72,.1),(0,-.62,-.6)],[.05,.1,.12]),tube([(-.4,-.42,.27),(0,-.66,.2),(.4,-.42,.27)],[.07,.09,.07])],None,.022,3); 
    for s in (-1,1): cut(o,(s*.25,-.62,.05),.2,(1.1,1.5,.5),(0,s*.32,0))
    for s in (-1,1):
        for k in range(4): cut(o,(s*(.13+.085*k),-.62+.035*k,-.42),.03,(.62,2.4,4.2),(0,s*.12,0))
    a_=o.data.attributes.new('glow','FLOAT','POINT'); rough(o,.018,4,3); _add(o,ir); inn=ball((0,-.04,-.05),.46,glow('#ff7a1a',14),(.95,.98,1.2)); [tube([(s*.44,-.42,.2),(s*.26,-.6,.24),(s*.1,-.7,.17)],[.03,.055,.05],g) for s in (-1,1)]; 
    for s in (-1,1):
        q=[(s*.5,.0,.42),(s*.9,.05,.5),(s*1.22,-.02,.82),(s*1.24,-.12,1.25),(s*1.05,-.2,1.62)]; tube(q,[.17,.16,.125,.075,.006],hn); lathe([(.17,-.06),(.21,-.03),(.21,.03),(.17,.06)],g,32,(s*.56,.0,.43),(1,0,.12*s))
    for i in range(9): a=(i-4)*.32; ball((math.sin(a)*.545,-math.cos(a)*.6-.0,.42),.035,g,seg=14)
    lathe([(.5,-.85),(.62,-.95),(.74,-1.25),(.7,-1.3),(.5,-.95)],ir,64); pt((0,-1.0,.05),12,'#ff8a30',.2); three(('#ffd9a8',1),('#58c8e6',2),('#ff5a20',2)); lamp((0,1.2,2.2),300,'#ff7a28',.8,(0,0,.5)); cam0(3.0,el=-4,at=(0,0,.3)); turn(allobj(),R(0,0,9)); shoot('helm')
