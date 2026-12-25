from sculpt import *; from sculpt import _add
def coal():
    r=begin(2); m=attrglow(mat('coal','#3a3230','#0c0b0c',rough=.62,scale=6,bump=.7,wet=.25),'#ff3a08',4.5,hot='#ff8a20'); o=ball((0,0,0),1,seg=64); mod(o,'SUBSURF',levels=2); rough(o,.22,1.1,4); crust(o,1.9,.13,.11,3,1.9); _add(o,m)
    for i in range(16): a=r.random()*6.28; b=r.uniform(-1,1); d=V((math.cos(a),b*.7,math.sin(a))).normalized(); k=ball(tuple(d*r.uniform(1.15,1.5)),r.uniform(.04,.13),seg=24); rough(k,.05,6,i); crust(k,7,.03,.14,i,1.5); _add(k,m,False)
    three(('#ffd9a8',.6),('#4fc8e0',1.3),('#ff5a20',2)); cam0(3.3); shoot('coal')
def gauntlet():
    r=begin(3); st=steel(.2); dk=steel(.7,True); br=mat('brass','#d9a552','#4a5b3c',rough=.35,metal=.9,scale=7,wet=.3); lea=mat('lea','#3a2a20','#120e0c',rough=.7,scale=9); barn=mat('barn','#c9cdb8','#3d5550',rough=.8,scale=14)
    F=fingers(1.5,(.12,.42,.5),.42,.25,4,1.12); F[4]=[V((-.3,-.04,0)),V((-.55,-.12,.12)),V((-.75,-.22,.3)),V((-.84,-.32,.5))]
    pal=fuse([ball((0,0,.22),.34,s=(1.12,.5,1)),ball((0,.02,-.12),.27,s=(1,.62,1)),ball((-.24,-.04,.02),.16)],lea,.03,3)
    # back of the hand is +Y: overlapping lames
    for i in range(4):
        z=.44-i*.17; w=.4-i*.035; vs=[];n=22
        for zz,k in ((z+.1,.97),(z,1.04),(z-.12,1.1)):
            for j in range(n+1): a=math.pi*(j/n)*1.06-.1; vs.append(V((math.cos(a)*w*k,math.sin(a)*.24*k+.02,zz+math.sin(a)*.05)))
        o=mesh(vs,[(a*(n+1)+j,a*(n+1)+j+1,(a+1)*(n+1)+j+1,(a+1)*(n+1)+j) for a in range(2) for j in range(n)],st); mod(o,'SOLIDIFY',thickness=.035); mod(o,'BEVEL',width=.01,segments=2); _add(o,st)
        for sx in (-.75,0,.75): ball((sx*w,.03+.25*math.sqrt(1-sx*sx)*1.06,z-.06),.024,br,seg=12)
    for f,q in enumerate(F):
        rr=[.085,.076,.066,.03]
        for k in range(3):
            a,b=q[k],q[k+1]; d=(b-a); l=d.length; R0=rr[k]; tip=k==2
            tube([tuple(a),tuple(b)],[R0*.7,R0*.6],lea)
            if tip: lathe([(R0*1.12,-.02),(R0*1.2,.02),(R0*1.0,l*.45),(R0*.62,l*.85),(.012,l*1.3)],st,24,a,d)
            else: lathe([(R0*1.22,-.03),(R0*1.3,.0),(R0*1.05,l*.3),(R0*1.0,l*.62),(R0*1.16,l*.8),(R0*1.16,l*.84),(R0*.9,l*.86)],st,24,a,d)
            ball(tuple(a+V((0,.05,0))),R0*1.02,br if k==0 else st,s=(1,1,1),seg=20)
    lathe([(.3,-.32),(.33,-.36),(.33,-.42),(.3,-.46),(.32,-.6),(.42,-1.0),(.5,-1.35),(.53,-1.36),(.53,-1.42),(.49,-1.42),(.46,-2.6)][::-1],st); lathe([(.345,-.33),(.365,-.36),(.345,-.4)],br); lathe([(.52,-1.33),(.56,-1.38),(.52,-1.44)],br)
    for i in range(10): a=i/10*6.28; ball((math.cos(a)*.42,math.sin(a)*.42,-.9),.03,br,seg=12)
    c=allobj(); turn(c,R(0,38,0)@R(-12,0,178)); 
    three(('#ffe9b0',.7),('#58c6ff',1.4),None); pt((.9,-.5,1.1),70,'#ffd94a',.15); pt((.2,-1.2,.4),25,'#fff0a0',.3); cam0(2.7,at=(.05,0,.1)); shoot('gauntlet')
def icicle():
    r=begin(5,('#0a3a55',.9)); m=ice('#d7f5ff','#1a7fb0',.08,.85,.5,2.4); fr=ice('#f3fcff','#8fd8f4',.35,.2,.4,6)
    o=crystal((0,0,-1.55),(0,0,1),.36,3.1,m,4,7,.62,.35); mod(o,'SUBSURF',levels=4,subdivision_type='SIMPLE'); rough(o,.035,2.2,3,True); _add(o,m,False)
    for i in range(26): a=i*2.4; z=-1.6+r.random()*1.25; d=V((math.cos(a)*.75,math.sin(a)*.75,.75)); crystal(V((math.cos(a)*.15,math.sin(a)*.15,z)),d,r.uniform(.07,.17),r.uniform(.5,1.15)*(1-(z+1.5)*.35),m if i%3 else fr,i)
    for i in range(20): a=r.random()*6.28; z=r.uniform(-1.3,1.2); chunk((math.cos(a)*r.uniform(.5,1.1),math.sin(a)*.6,z),r.uniform(.02,.08),fr,9,i,(1,.5,1.4))
    turn(allobj(),R(0,142,0)); three(('#fff0d8',.8),('#6fe0ff',2.2),('#2a7bff',3)); pt((-.4,1.2,.4),160,'#6fdcff',.3); cam0(3.1); shoot('icicle')
def knives():
    r=begin(6); st=mat('steel','#c3ccd0','#59666e',rough=.24,metal=.95,scale=3,bump=.05,wet=.3); gold=mat('gold','#c99b45','#3c4a36',rough=.35,metal=.9,scale=7,wet=.4); wrap=mat('wrap','#4b2f5e','#170d20',rough=.75,scale=12); ven=mat('ven','#b06bff','#5a1fb0',rough=.06,scale=4,bump=.1,emit='#8a3cff',estr=1.6,wet=1,ao=False); ivory=mat('iv','bone','#4b3a28',rough=.4,scale=8)
    for i,(a,x,y) in enumerate(((-30,-.62,.12),(0,0,-.12),(30,.62,.14))):
        ob=[]; w=.2; n=60; ob.append(blade([(-.10,.0),(-.13,.4),(-.12,.8),(-.03,1.2),(.17,1.66)],[(.12,0),(.10,.35),(.17,.75),(.22,1.15),(.175,1.67)],.09,st,n,.012,i))
        ob.append(tube([(0,0,0),(0,0,-.3),(0,0,-.55)],[.07,.085,.065],wrap)); 
        for k in range(7): ob.append(lathe([(.086,-.025),(.1,0),(.086,.025)],wrap,20,(0,0,-.08-k*.066),(.18,0,1)))
        ob.append(tube([(-.3,0,.12),(-.17,0,-.02),(0,0,.0),(.17,0,-.02),(.3,0,.12)],[.02,.05,.07,.05,.02],gold)); ob.append(ball((0,0,-.62),.095,gold,seg=24)); ob.append(ball((0,-.075,-.0),.045,ven,seg=16))
        # venom coats the forward edge, running into drops
        cu=[(.09,-.05,1.5),(.17,-.052,1.2),(.17,-.055,.9),(.12,-.055,.6),(.1,-.055,.42)]; ob.append(fuse([tube(cu,[.02,.05,.055,.045,.018]),tube([(.0,-.055,1.25),(.06,-.055,1.0),(.02,-.055,.78)],[.012,.035,.03])],ven,.012,3))
        turn(ob,Matrix.Translation((x,y,-.62))@R(0,a,0)); 
    for (x,z,s) in ((.62,-.1,1),(-.13,.12,1.2),(-.86,.3,.9),(1.2,.0,.8),(.2,-.45,1.)): lathe([(.0,.16*s),(.012,.1*s),(.035*s,.03*s),(.045*s,-.01),(.03*s,-.04*s),(0,-.05*s)],ven,20,(x,-.28,z))
    turn(allobj(),R(14,0,0)); three(('#ffe8c8',.8),('#9a5bff',2),('#7dff9a',1)); pt((0,-.9,.6),18,'#b57bff',.3); cam0(2.95,at=(0,0,.1)); shoot('knives')
def scythe():
    r=begin(7); st=polish(); wood=mat('wood','#6b4a30','#20140d',rough=.6,scale=6,bump=.7,wet=.4); gold=mat('gold','#c7a15a','#40503e',rough=.4,metal=.9,scale=7); rope=mat('rope','#b59a68','#4a3b22',rough=.9,scale=20); bn=mat('bone','bone','#5b4a33',rough=.5,scale=7)
    tube([(.2,0,1.05),(.12,0,.3),(.02,0,-.5),(.2,0,-1.3),(.12,0,-2.2)],[.065,.07,.066,.07,.06],wood)
    blade([(.32,1.0),(-.3,1.14),(-.95,.86),(-1.38,.2),(-1.52,-.55)],[(.32,.72),(-.18,.72),(-.68,.46),(-1.14,.0),(-1.54,-.6)],.11,st,80,.03,5)
    blade([(.28,1.02),(.42,1.16),(.52,1.3),(.7,1.36)],[(.28,.76),(.5,.86),(.66,1.06),(.74,1.38)],.1,st,24)
    for z in (.62,.7,.78,.9,.98,1.06): lathe([(.07,-.035),(.095,0),(.07,.035)],rope if z<.85 else gold,24,(.17,0,z),(.1,0,1))
    skull(bn,at=(0,0,0),M=Matrix.Translation((.2,-.14,.86))@R(0,-8,-14)@Matrix.Scale(.34,4),voxel=.02)
    for i in range(0): tube([(.12,.0,-.1-i*.02),(.3+.1*i,-.05,-.35-.1*i),(.24+.16*i,.02,-.8-.12*i)],[.012,.03,.005],mat('cl','#7a2f3a','#1c0c14',rough=.9,scale=8))
    lamp((-2.6,-2.2,-.6),160,'#ffe0b0',1.2,(-.7,0,.5)); three(('#ffe6c0',1.3),('#c4d2d8',2),('#ff7a55',.4)); cam0(2.75,el=4,at=(-.42,0,.28)); shoot('scythe')
def hammer():
    r=begin(8); st=steel(.7,True); wood=mat('wood','#6b4a30','#20140d',rough=.6,scale=6,bump=.7); rock=mat('rock','#5f5a4e','#161b1c',rough=.85,scale=4,bump=.9); barn=mat('barn','#d8d5bd','#48605a',rough=.8,scale=14); gold=mat('gold','#c7a15a','#40503e',rough=.4,metal=.9,scale=7)
    st=mat('hs','#8f9a9a','#3a3f3f',rough=.42,metal=.75,scale=4,bump=.3,wet=.4); B=lambda x0,x1,h,m,bv: (lambda b:(mod(b,'BEVEL',width=bv,segments=3),_add(b,m,False),b)[-1])(mesh([(x,y*h,.42+z*h) for x in (x0,x1) for y,z in ((-1,-1),(1,-1),(1,1),(-1,1))],[(0,1,2,3),(4,7,6,5),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)],m,False))
    o=B(-.62,.62,.40,st,.09); mod(o,'SUBSURF',levels=4,subdivision_type='SIMPLE'); rough(o,.035,3,2); _add(o,st); ob=[o,B(-.86,-.56,.47,st,.07),B(.56,.86,.47,st,.07),B(-.12,.12,.435,gold,.04)]
    for x in (-.71,.71): ob+=[ball((x,-.47,z),.045,gold,seg=14) for z in (.12,.72)]
    ob.append(tube([(0,0,.8),(0,0,1.7),(.03,0,2.9)],[.095,.085,.09],wood)); ob+=[lathe([(.1,-.05),(.125,0),(.1,.05)],gold,24,(0,0,z)) for z in (.95,1.05,1.7,1.78)]; ob.append(barnacles(o,14,barn,3,(.025,.05),lambda p,n:p.x>-.1 and n.y<.2))
    turn(ob,Matrix.Translation((-.12,-.1,.22))@R(-8,30,-24)@Matrix.Scale(1.3,4))
    # ground: heaved plates with burning seams
    g=ball((0,0,0),1,seg=8); bpy.data.objects.remove(g); n=230; vs=[];gl=[]
    for j in range(n):
        for i in range(n):
            x=(i/(n-1)-.5)*7; y=(j/(n-1)-.5)*7; d=math.hypot(x,y); a=math.atan2(y,x); q=V((a*1.5+math.cos(a)*1.2,d*.75,math.sin(a)*1.5)); w=V((x,y,0))*1.15; w+=V((noise.noise(w*1.7),noise.noise(w*1.7+V((7,0,0))),0))*.35; f,_=noise.voronoi(w); e=f[1]-f[0]; k=max(0,1-e/.085)*max(0,1-d/2.9); h=noise.cell(w)*.0; vs.append((x,y,(noise.fractal(V((x,y,0))*2.5,1,2,5)*.05+min(e/.13,1)*.1+math.sin(f[0]*3)*.05-.1+max(0,.32*math.exp(-(d-1.05)**2/.12)*(1+noise.noise(w*3)))-.35*math.exp(-d*d/.4)))); gl.append(k**1.4)
    G=mesh(vs,[(j*n+i,j*n+i+1,(j+1)*n+i+1,(j+1)*n+i) for j in range(n-1) for i in range(n-1)],attrglow(rock,'#ff7a2a',4.5,hot='#ffb050')); a=G.data.attributes.new('glow','FLOAT','POINT'); a.data.foreach_set('value',gl); _add(G,rock)
    for i in range(34): a=r.random()*6.28; d=r.uniform(.75,1.7); k=r.uniform(.04,.2); c=chunk((math.cos(a)*d,math.sin(a)*d*.8,r.uniform(.05,1.0)*(.4+k*3)),k,None,13,i,bev=.08); mod(c,'SUBSURF',levels=2,subdivision_type='SIMPLE'); rough(c,.02,8,i); _add(c,rock,False)
    pt((-.1,-1.1,.3),34,'#ffb060',.2); three(('#ffe2b8',1.5),('#c4d2d8',.75),None,1.2); cam0(3.5,el=13,at=(.12,0,.85)); shoot('hammer')
if __name__=='__main__':
    import time; a=sys.argv[1:]
    if '-q' in a: a.remove('-q'); Q.update(px=300,s=12)
    for n in a: t=time.time(); globals()[n](); print('DONE',n,round(time.time()-t,1),flush=True)
