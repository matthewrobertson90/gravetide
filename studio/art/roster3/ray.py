from r3 import *
def glass(name,col,e,hc,fall,floor,cr_='#cfeff0'):
    """old window glass lit from behind: seeds and streaks in the colour, a web of cracks that catch light, wet face"""
    dk='#%02x%02x%02x'%tuple(int(int(col[i:i+2],16)*.45) for i in (1,3,5)); m=M(name,col,dk,'#2a3a30',.35,.16,0,4,.35,wet=1,edge=0,grime=.8,streak=.45,streakc='#1a2622'); nt=m.node_tree; N=nt.nodes; L=nt.links; p=N['Principled BSDF']; tc=N.new('ShaderNodeTexCoord').outputs['Object']
    v=N.new('ShaderNodeTexVoronoi'); v.feature='DISTANCE_TO_EDGE'; v.inputs['Scale'].default_value=3.4; no=N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=3; mx=N.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.inputs[0].default_value=.12; L.new(tc,mx.inputs[6]); L.new(tc,no.inputs[0]); L.new(no.outputs[1],mx.inputs[7]); L.new(mx.outputs[2],v.inputs['Vector'])
    ck=N.new('ShaderNodeMapRange'); ck.inputs[1].default_value=.004; ck.inputs[2].default_value=.013; ck.inputs[3].default_value=.5; ck.inputs[4].default_value=0; L.new(v.outputs[0],ck.inputs[0])
    n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=2.6; n.inputs['Detail'].default_value=5; n.inputs['Distortion'].default_value=1.2; L.new(tc,n.inputs[0]); r=N.new('ShaderNodeValToRGB'); c=rgb(col); r.color_ramp.elements[0].position=.33; r.color_ramp.elements[0].color=tuple(x*.22 for x in c[:3])+(1,); r.color_ramp.elements[1].position=.7; r.color_ramp.elements[1].color=tuple(min(1,max(c[:3])*1.35*(x/max(c[:3]))**1.35) for x in c[:3])+(1,); L.new(n.outputs[0],r.inputs[0])
    q=N.new('ShaderNodeMix'); q.data_type='RGBA'; L.new(ck.outputs[0],q.inputs[0]); L.new(r.outputs[0],q.inputs[6]); q.inputs[7].default_value=rgb(cr_); L.new(q.outputs[2],p.inputs['Emission Color']); dv=N.new('ShaderNodeVectorMath'); dv.operation='DISTANCE'; L.new(tc,dv.inputs[0]); dv.inputs[1].default_value=hc
    p.inputs['Coat Weight'].default_value=.25 if floor>.1 else .7; p.inputs['Specular IOR Level'].default_value=.12 if floor>.1 else .4; mr=N.new('ShaderNodeMapRange'); mr.interpolation_type='SMOOTHERSTEP'; mr.inputs[1].default_value=.12; mr.inputs[2].default_value=fall; mr.inputs[3].default_value=e; mr.inputs[4].default_value=floor; L.new(dv.outputs['Value'],mr.inputs[0]); wn=N.new('ShaderNodeTexNoise'); wn.inputs['Scale'].default_value=1.7; L.new(tc,wn.inputs[0]); wr=N.new('ShaderNodeMapRange'); wr.inputs[1].default_value=.35; wr.inputs[2].default_value=.62; wr.inputs[3].default_value=.35; wr.inputs[4].default_value=1.25; L.new(wn.outputs[0],wr.inputs[0]); mu=N.new('ShaderNodeMath'); mu.operation='MULTIPLY'; L.new(mr.outputs[0],mu.inputs[0]); L.new(wr.outputs[0],mu.inputs[1]); L.new(mu.outputs[0],p.inputs['Emission Strength']); return m
def build(pose):
    start(); at=pose=='a'; G_=mats(); barn,brass,klp=G_['barn'],G_['brass'],G_['klp']; R_=random.Random(21)
    lead=M('lead','#8d9aa0','#262f35','#5d6f66',.4,.42,.7,8,.55,edge=1,edgec='#eef6f6'); lead2=M('lead2','#5d696f','#1a2126','#6a5a3a',.35,.45,.6,7,.6,edge=1,edgec='#dfeaea',wet=.3)
    HC=(0,-.3,1.55); pal=dict(am='#d9821c',co='#a62a16',te='#0f6a6c',cb='#15408f',ic='#7fb6c0',gr='#1c5f3c',pl='#3a2a78'); K_={'am':1.2,'ic':.3 if at else .55,'pl':.8}; GM={k:glass('g'+k,c,(2.6 if at else .8)*K_.get(k,1),HC,1.35 if at else 1.05,(1.0 if at else .05)*K_.get(k,1)) for k,c in pal.items()}
    # frame: belly to us, nose up and tipped back a little; n nose, b out of the belly
    O=V((0,0,1.52 if at else 1.5)); tilt=.16 if at else .3; nn=np.array((0,math.sin(tilt),math.cos(tilt))); bb=np.array((0,-math.cos(tilt),math.sin(tilt))); xx=np.array((1.,0,0)); O=np.array(O)
    sp=np.linspace(0,1.7,90); 
    phi=(np.radians(12)+np.radians(66)*ss(.1,.8,sp)-np.radians(52)*ss(1.0,1.7,sp)) if at else (np.radians(16)-np.radians(50)*ss(.35,1.6,sp))
    ex=np.r_[0,np.cumsum(np.cos(phi[1:])*np.diff(sp))]; en=np.r_[0,np.cumsum(np.sin(phi[1:])*np.diff(sp))]
    LE=[(0,.60),(.12,.63),(.3,.60),(.6,.44),(1.0,.2),(1.4,-.06),(1.7,-.3)]; TE=[(0,-.72),(.15,-.68),(.35,-.5),(.7,-.3),(1.05,-.26),(1.4,-.3),(1.7,-.34)]
    le=cr(LE,200); te=cr(TE,200)
    def P(s,v,h=0):
        """span s (signed), chord v 0 front .. 1 back, h out of the belly"""
        s=np.asarray(s,float); v=np.asarray(v,float); a=np.abs(s); sg=np.sign(s); L_=np.interp(a,le[:,0],le[:,1]); T_=np.interp(a,te[:,0],te[:,1]); t=L_+(T_-L_)*v; f=np.interp(a,sp,phi)*(.7 if at else .55); X=np.interp(a,sp,ex)*sg; Nn=np.interp(a,sp,en)
        bul=.36*np.exp(-(a/.33)**2)*np.exp(-((t+.02)/.52)**2)+(-.12 if not at else .16)*(a/1.7)**2+.05*np.sin(a*4+t*3)+h
        x=X-np.sin(f)*sg*t; n_=Nn+np.cos(f)*t; return O+x[...,None]*xx+n_[...,None]*nn+bul[...,None]*bb
    # leaded panes: a rose at the heart, then a fan of cells out to the tips
    US=[.24,.43,.63,.84,1.05,1.27,1.48,1.69]; VS=[0,.27,.52,.76,1]; J={}
    for i in range(len(US)):
        for j in range(5): e=.0 if j in (0,4) else 1; J[i,j]=(US[i]+(R_.uniform(-.045,.045) if 0<i<7 else 0),min(1,max(0,VS[j]+e*R_.uniform(-.06,.06))))
    def pane(q,m,s,holes=False):
        """q four (s,v) corners; slightly pillowed sheet, sunk between the cames"""
        q=[np.array(c,float) for c in q]; k=9; a,b=np.meshgrid(np.linspace(0,1,k),np.linspace(0,1,k)); uv=q[0]*((1-a)*(1-b))[...,None]+q[1]*(a*(1-b))[...,None]+q[2]*(a*b)[...,None]+q[3]*((1-a)*b)[...,None]; h=.012*np.sin(a*np.pi)*np.sin(b*np.pi)+R_.uniform(-.006,.006); X=P(uv[...,0]*s,uv[...,1],h); i,j=np.meshgrid(np.arange(k-1),np.arange(k-1),indexing='ij'); F=np.stack([i*k+j,(i+1)*k+j,(i+1)*k+j+1,i*k+j+1],-1).reshape(-1,4)
        if holes: ce=np.stack([a[:-1,:-1],b[:-1,:-1]],-1).reshape(-1,2)+.5/k; F=F[(np.abs(ce[:,0]-.5)+np.abs(ce[:,1]-.45)+.25*np.sin(ce[:,0]*17+ce[:,1]*9))>.52]
        o=mesh(X.reshape(-1,3),F,m,np.zeros((k*k,2)),smooth=not holes); so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.018; return o
    def came(a,b,s,r=.02,n=7,m=None): t=np.linspace(0,1,n)[:,None]; q=np.array(a)*(1-t)+np.array(b)*t; sweep(P(q[:,0]*s,q[:,1],.012),r,m or lead,k=8,lump=.12,n=n*2)
    plan=[['co','am','am','co'],['cb','co','am','te'],['te','cb','te','gr'],['cb','te','pl','te'],['te','ic','cb','te'],['cb','te','te','cb'],['pl','cb','ic','cb']]
    for s in (-1,1):
        for i in range(7):
            for j in range(4):
                q=[J[i,j],J[i+1,j],J[i+1,j+1],J[i,j+1]]; c=plan[i][j]; hole=(s,i,j) in ((1,4,2),(-1,5,1),(-1,2,3),(1,1,3))
                if (i*3+j*5+(s>0))%4==0 and not hole:
                    alt=R_.choice(['te','pl','cb','gr']); pane([q[0],q[1],q[2],q[2]],GM[c],s); pane([q[0],q[0],q[2],q[3]],GM[alt],s); came(q[0],q[2],s,.013)
                else: pane(q,GM[c],s,hole)
                if j: came(q[0],q[1],s,.019)
                if i: came(q[0],q[3],s,.019)
        for j in (0,1): pass
        # nodes of solder
        for i in range(1,7):
            for j in range(1,4): ell(V(P(J[i,j][0]*s,J[i,j][1],.02)),(.034,.034,.034),lead,seg=10)
        a=np.linspace(.24,1.69,60); 
        o=sweep(P(a*s,a*0,.0),list(np.linspace(.062,.03,60)),lead2,n=90,k=12,lump=.2,seed=4+s); barnacles(o,26,.036,barn,lambda p,n:n[1]<.5,3+s,2.6,.0); sweep(P(a*s,a*0+1,.0),list(np.linspace(.045,.024,60)),lead2,n=90,k=10,lump=.2,seed=6+s)
        t=V(P(1.69*s,.5)); d=(t-V(P(1.5*s,.5))).normalized(); shard(t-d*.04,d,.26,.045,GM['ic'],3)
        for i in range(5): u=.55+.23*i; q=V(P(u*s,1.0)); d=(q-V(P(u*s,.8))).normalized(); shard(q,d,.1+.05*(i%2),.03,lead,i) # torn teeth of lead along the trailing edge
    # body: ribbed breast plates of glass between lead ribs, with the round window at the heart
    a=np.linspace(-.24,.24,15); vs=[0,.16,.32,.66,.82,1]
    for j in range(5):
        if j==2: continue
        for k in range(3): q0,q1=-.24+.16*k,-.24+.16*(k+1); pane([(abs(q0),vs[j]),(abs(q1),vs[j]),(abs(q1),vs[j+1]),(abs(q0),vs[j+1])],GM[('co','am','co') [k] if j!=4 else 'cb'],-1 if q0+q1<0 else 1) if k!=1 else None
        X=P(np.array([-.08,0,.08])[None].repeat(4,0),np.linspace(vs[j],vs[j+1],4)[:,None].repeat(3,1),.01); F=[(r*3+c,(r+1)*3+c,(r+1)*3+c+1,r*3+c+1) for r in range(3) for c in range(2)]; mesh(X.reshape(-1,3),F,GM[['te','co','am','co','te'][j]],np.zeros((12,2)))
    for v in vs[1:-1]: sweep(P(a,a*0+v,.016),.028,lead2,k=10,lump=.1)
    for s in (-1,1): vv=np.linspace(0,1,20); sweep(P(vv*0+s*.08,vv,.014),.018,lead,k=8); sweep(P(vv*0+s*.24,vv,.014),.032,lead2,k=10,lump=.15)
    hc=V(P(np.array(0.),np.array(.49),.05)); n_=V(bb); R=.25; u=V(xx); w=V(nn)
    torus(hc,R,.045,brass,n_,u,k=10,n=52); torus(hc+n_*.03,R*.42,.022,lead,n_,u,k=8,n=36)
    for i in range(8):
        a0,a1=i/8*6.283,(i+1)/8*6.283; k=6; X=[]; 
        for r_ in np.linspace(R*.4,R,k): X+=[tuple(hc+n_*(.05-.05*(r_/R)**2)+(u*math.cos(b)+w*math.sin(b))*r_) for b in np.linspace(a0,a1,k)]
        mesh(X,[(r_*k+c,(r_+1)*k+c,(r_+1)*k+c+1,r_*k+c+1) for r_ in range(k-1) for c in range(k-1)],GM[('am','co','am','ic')[i%4]],np.zeros((k*k,2))); d=u*math.cos(a0)+w*math.sin(a0); sweep([hc+n_*.045+d*R*.4,hc+n_*.01+d*R],.014,lead,k=7,n=5)
    ell(hc+n_*.02,(R*.4,.06,R*.4),glow('#ffb850',11 if at else 3),seg=24); GL.append((hc+n_*.1,.5 if not at else .95,'#ffb04a',.55 if not at else .95)); pt(hc+n_*.45,3 if not at else 9,'#ffb455',.08)
    # head: curled lead horns, brow bar, eyes and a barred mouth
    for s in (-1,1):
        b0=V(P(s*.2,0.,.03)); 
        sweep([b0-w*.1,b0+w*.08+u*s*.05,b0+w*.26+u*s*.1+n_*.03,b0+w*.4+u*s*.03+n_*.12,b0+w*.36-u*s*.06+n_*.2,b0+w*.27-u*s*.05+n_*.21],[.075,.085,.07,.052,.035,.012],lead2,n=60,k=12,lump=.16,flat=(1.25,.8),up=tuple(n_),seed=s+2)
        for i in range(4): torus(b0+w*(.04+.075*i)+u*s*(.04+.02*i)+n_*.02*i,.088-.008*i,.014,brass,w+u*s*.2,k=6,n=18)
        e=V(P(s*.3,.13,.05)); torus(e,.062,.022,lead2,n_,u,k=8,n=24); ell(e,(.046,.046,.046),glow('#5fd0ff',5),seg=16); sweep([e+w*.0+u*s*.12+n_*.0,e+w*.075+u*s*.03+n_*.06,e+w*.035-u*s*.09+n_*.07],[.02,.042,.03],lead2,k=10,lump=.12); GL.append((e+n_*.05,.17,'#8fe9ff',.8))
    m0=P(np.linspace(-.17,.17,9),np.full(9,.085)+.05*np.cos(np.linspace(-1.5,1.5,9)),.045); sweep(m0,.022,lead2,k=8); 
    for i in range(6): q=V(P(-.13+.052*i,.12,.04)); shard(q,-w*1.0+n_*.3,.085,.016,GM['ic'],i)
    if at:
        GL.append((hc-n_*.2,1.35,'#ff9a3c',.26)); [GL.append((V(P(s*1.3,.2,0)),.6,'#3fb8d8',.3)) for s in (-1,1)]
    # tail and the trailing lead lines, all hanging to one low point over the ground
    b=V(P(0.,1.,.0)); T_=[b+w*.05-n_*.1,b-w*.2-n_*.04,V((.05,.12,.55)),V((.26,.0,.3)),V((.5 if not at else .62,-.12,.17)),V((.76 if not at else .95,-.18,.3 if not at else .36)),V((.86 if not at else 1.12,-.2,.52 if not at else .62))]
    for k in range(5): a_=(k-2)*.3; sweep([V(P(a_*.62,.9,.02)),b-w*.1+u*a_*.22+n_*.09,b-w*.27+u*a_*.1+n_*.06],[.03,.026,.014],lead,k=8,lump=.1)
    sweep(T_,[.2,.115,.066,.05,.04,.03,.02],lead2,n=130,k=12,lump=.2); C=cr([tuple(q) for q in T_],60)
    for i in range(6,56,4): d=V(C[i+1]-C[i-1]).normalized(); r_=np.interp(i,[0,20,59],[.1,.062,.03]); torus(V(C[i]),r_*1.05,.014,brass if i%8 else lead,d,k=6,n=18); shard(V(C[i])+V((0,-.02,0)),V((0,-.3,1))-d*.4,.1+.05*(i<30),.028,GM[('am','te','ic')[i//4%3]],i)
    e=V(C[-1]); d=V(C[-1]-C[-4]).normalized(); shard(e-d*.03,d,.3,.05,GM['co'],7); shard(e-d*.02,d+V((-.8,0,.1)),.17,.035,GM['am'],8)
    for i,(s_,ln) in enumerate(((-1.4,.7),(-1.1,.95),(-.8,.8),(-.55,.75),(-.3,.62),(.38,.5),(.7,.6),(1.0,.75),(1.35,.6))):
        a=V(P(s_,1.0)); z1=max(.14,a.z-ln*(1.35 if at else .8)); sw=(.12 if at else .05)*(1 if s_>0 else -1); q=V((a.x+sw,a.y+.03,z1)); sweep([a,a.lerp(q,.35)+V((sw*.6,0,0)),a.lerp(q,.7)-V((sw*.5,0,0)),q],.0095,lead,k=6,n=30)
        if i%2: ell(q,(.036,.036,.06),lead,seg=12); torus(q+V((0,0,.07)),.018,.007,brass,(0,1,0))
        else: shard(q+V((0,0,.05)),(0,0,-1),.17,.036,GM[('te','am','co','ic')[i//2%4]],i)
    for i in range(4): kelp(V(P(R_.choice((-1,1))*R_.uniform(.5,1.4),1.)),R_.uniform(.25,.45),klp,.024,i+9)
    shoot('ray',pose,3.1,1.4,16,cx=.0,k=1.0)
if __name__=='__main__':
    for p in sys.argv[1]: build(p)
