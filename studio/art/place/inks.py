from pk import *
import kit
AS='/home/claude/gravetide/assets'
LIQ=dict(fire=('#7a1f06','#ff7a45'),cold=('#0c4a7a','#7fdcff'),light=('#7a5206','#ffe066'),phys=('#5a4a34','#e9d8bd'),void=('#34106a','#b57bff'),pure=('#5fb8b0','#dffcff'),life=('#5a0a14','#ff4a50'),card=('#0e5a48','#5fe0b7'))
def liquid(f,es=.85):
    "ink with light in it: dark at the wall, glowing heart, drifting threads"
    g=G('liq'); w=g.obj(); n=g.noise(w,1.35,5,.5,.9); lo,hi=LIQ[f]; c=g.mix(lo,hi,g.rng(n,.28,.60)); lw=g.N.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value=.45; k=g.math('SUBTRACT',1,lw.outputs['Facing']); g.L.new(c,g.p.inputs['Emission Color']); g.L.new(g.math('MULTIPLY',g.math('MULTIPLY',k,g.rng(n,.32,.64,.55,1.6)),es*(1.6 if f in('void','fire') else 1.)),g.p.inputs['Emission Strength']); return g.out(c,.12,Coat_Weight=1.)
def glassm(tint): return pane('gl',tint,.45,.04,.05)
def L(pr,m,seg=48,n=5,flat=False,**k):
    o=lathe(smoothp(pr,n) if n else pr,m,seg,**k)
    if flat: o.data.polygons.foreach_set('use_smooth',[False]*len(o.data.polygons))
    return o
def blow(pr,f,fill,m,seg=48,flat=False,t=.045,n=5):
    "outer glass, inner ink up to height fill"
    tint={'fire':'#ffd8c0','cold':'#cfeeff','light':'#fff0b8','phys':'#f2e8d4','void':'#dcc8ff','pure':'#f0ffff','life':'#ffc8c8','card':'#c8fff0'}[f]; p=smoothp(pr,n) if n else np.array(pr,float); L(p,glassm(tint),seg,0,flat); q=p[(p[:,1]<fill)&(p[:,1]>.0)].copy(); q[:,0]=np.maximum(q[:,0]-t,.01); q[:,1]=np.maximum(q[:,1],t*1.4); q=np.vstack([[0,q[0,1]],q,[q[-1,0]*.96,fill+.01],[0,fill]]); L(q,liquid(f),seg,0,flat)
def cork(z,r,m,h=.26): L([(0,z-.1),(r*.86,z-.1),(r*.95,z+.02),(r*1.12,z+.05),(r*1.08,z+h*.8),(r*.9,z+h),(0,z+h)],plain('ck','#a67c4c',.85,sc=9),28,3,wob=.05)
def wax(z,r,col,R): 
    g=plain('wx',col,.3,sc=5,Coat_Weight=.5); L([(r*1.25,z-.16),(r*1.32,z),(r*1.26,z+.14),(r*.9,z+.25),(0,z+.27)],g,32,4,wob=.10); [tubes([(np.array([[math.cos(a)*r*1.2,math.sin(a)*r*1.2,z],[math.cos(a)*r*1.24,math.sin(a)*r*1.24,z-R.uniform(.15,.42)]]),np.array([.07,.085]))],g,10) for a in np.arange(7)/7*6.28+R.uniform(0,1)]
def twine(z,r,m,n=3,w=.032): rope([(math.cos(t)*(r+w),math.sin(t)*(r+w),z+w*1.7*t/6.283) for t in np.linspace(0,6.283*n,18*n)],w,m.rope)
def wire(pts,m,r=.02): tubes([(cr(pts),r)],m,8)
def ink(i,m,R):
    f=['fire','cold','light','phys','void','pure'][i]
    if i==0: # squat onion
        blow([(0,.02),(.55,.0),(.86,.18),(.95,.5),(.78,.86),(.42,1.1),(.25,1.28),(.23,1.52),(.34,1.58),(.34,1.68),(.2,1.70)],f,.92,m); wax(1.70,.27,'#7a1c12',R); twine(1.33,.25,m)
    if i==1: # tall six-sided, cut like ice
        blow([(0,.0),(.50,.0),(.62,.14),(.56,1.18),(.34,1.44),(.22,1.52),(.22,1.74),(.33,1.78),(.33,1.88),(.18,1.88)],f,1.10,m,6,True,n=0); L([(.0,1.80),(.18,1.84),(.20,1.95),(.40,2.14),(.30,2.36),(0,2.56)],glassm('#cfeeff'),6,0,True); L([(0,1.98),(.26,2.14),(.18,2.30),(0,2.42)],liquid(f,.5),6,0,True)
    if i==2: # leaning cone with a coil of copper wire
        blow([(0,.0),(.78,.0),(.90,.10),(.72,.52),(.44,1.05),(.24,1.42),(.21,1.70),(.32,1.76),(.32,1.86),(.18,1.88)],f,.88,m); cork(1.86,.22,m,.30); pr=[(.94,.12),(.76,.52),(.48,1.05),(.27,1.42),(.25,1.62)]; t=np.linspace(0,1,120); r_=np.interp(t,np.linspace(0,1,5),[a for a,_ in pr]); z=np.interp(t,np.linspace(0,1,5),[b for _,b in pr]); tubes([(np.stack([np.cos(t*24)*r_*1.02,np.sin(t*24)*r_*1.02,z],1),.026)],m.copper,8)
    if i==3: # square block, iron collar
        blow([(0,.0),(.80,.0),(.90,.10),(.90,.86),(.76,1.04),(.32,1.16),(.28,1.42),(.40,1.46),(.40,1.58),(.22,1.58)],f,.80,m,4,True,n=0); bpy.context.view_layer.update(); L([(.30,1.20),(.36,1.20),(.36,1.36),(.30,1.36)],m.iron,24,0); L([(0,1.5),(.26,1.5),(.28,1.62),(.44,1.66),(.44,1.86),(.30,1.92),(0,1.94)],m.iron,6,0,True); 
        for x in(-1,1): wire([(x*.33,-.1,1.30),(x*.50,-.12,1.55),(x*.30,-.05,1.92),(0,0,2.0)],m.iron,.035)
    if i==4: # double gourd
        blow([(0,.02),(.48,.0),(.76,.20),(.80,.46),(.60,.76),(.34,.92),(.44,1.10),(.50,1.28),(.38,1.50),(.20,1.62),(.18,1.78),(.28,1.84),(.26,1.92),(.16,1.92)],f,1.34,m); wax(1.92,.21,'#241433',R); twine(.92,.36,m,3,.036)
    if i==5: # a perfect round drop in a brass cradle, red thread
        blow([(0,.16),(.40,.20),(.78,.52),(.88,.94),(.74,1.36),(.40,1.62),(.21,1.72),(.19,1.90),(.30,1.95),(.30,2.03),(.16,2.03)],f,1.30,m,64); L([(.0,1.98),(.16,2.0),(.14,2.08),(.24,2.20),(.26,2.34),(.15,2.48),(0,2.54)],glassm('#f0ffff'),32,4); L([(0,2.12),(.14,2.24),(.12,2.38),(0,2.44)],liquid('pure',.7),20,4)
        L([(.46,.0),(.60,.0),(.62,.08),(.50,.12),(.46,.08)],m.brassc,40,3); [wire([(math.cos(a)*.54,math.sin(a)*.54,.08),(math.cos(a)*.86,math.sin(a)*.86,.40),(math.cos(a)*.95,math.sin(a)*.95,.84),(math.cos(a+.3)*.90,math.sin(a+.3)*.90,1.14)],m.brassc,.04) for a in np.arange(5)/5*6.283-1.2]
        red=plain('thr','#d8283a',.6); tubes([(np.stack([np.cos(t:=np.linspace(0,18.8,90))*.225,np.sin(t)*.225,1.74+t*.006],1),.028)],red,8); wire([(.2,-.12,1.80),(.42,-.36,1.62),(.55,-.60,1.20),(.72,-.66,.80),(.66,-.70,.50)],red,.026)
def vial(f,m,R):
    "slim vials: one glass family, seven stoppers and charms"
    k=list(('fire','cold','light','phys','void','life','card')).index(f); body={0:[(.30,.0),(.36,.10),(.34,1.3)],1:[(.30,0),(.35,.08),(.35,1.3)],2:[(.40,0),(.46,.10),(.28,1.3)],3:[(.36,0),(.42,.08),(.38,1.3)],4:[(.18,0),(.42,.42),(.30,1.3)],5:[(.26,0),(.44,.34),(.34,1.3)],6:[(.34,0),(.36,.10),(.36,1.3)]}[k]
    blow([(0,.02)]+body+[(.22,1.52),(.18,1.62),(.18,1.78),(.27,1.83),(.27,1.90),(.14,1.90)],f,1.12,m,6 if k in(1,6) else 40,k in(1,6),.04,0 if k in(1,6) else 5)
    if k in(0,5): wax(1.90,.20,['#8a2a12',0,0,0,0,'#7a0f1c'][k],R)
    elif k==2: L([(0,1.8),(.2,1.8),(.24,1.98),(.10,2.06),(.06,2.3),(0,2.34)],m.copper,24,3); wire([(.0,0,2.2),(.13,0,2.34),(-.08,0,2.44),(.10,0,2.58)],m.copper,.032)
    elif k==3: L([(0,1.8),(.24,1.82),(.30,1.92),(.30,2.12),(.18,2.2),(0,2.22)],m.iron,6,0,True)
    elif k==1: L([(0,1.8),(.16,1.84),(.30,2.04),(.18,2.26),(0,2.42)],glassm('#cfeeff'),6,0,True); L([(0,1.92),(.18,2.04),(0,2.28)],liquid(f,.5),6,0,True)
    else: cork(1.90,.20,m,.26)
    twine(1.60,.19,m,2,.030)
    if k==4: L([(.24,.0),(.34,.0),(.40,.10),(.30,.16)],m.lead,30,3)
    if k==5: L([(.28,-.02),(.42,.0),(.40,.10),(.30,.12)],m.brassc,30,3)
    # paper tag; the card tincture carries a tiny card instead
    wire([(.18,-.10,1.62),(.36,-.32,1.46),(.40,-.42,1.26)],m.rope,.016)
    with grp((.42,-.45,1.02),(.05,.22,-.15)): blocks([((0,0,0),(.34,.02,.48) if k==6 else (.26,.02,.40))],paper('tg','#8f8160','#d8c8a0'),.02,.004,.05,k); blocks([((0,-.013,.0),(.16,.008,.16),(0,.785,0))],plain('sg',LIQ[f][1],.5,var=0),.01,0,.1,k)
def one(key,f,h,rot):
    reset(); m=mats(); f(m,random.Random(3)); 
    for o in list(bpy.context.scene.objects):
        if o.type=='MESH' and not o.parent: o.matrix_world=Euler(rot).to_matrix().to_4x4()@o.matrix_world
    bpy.context.view_layer.update(); P=np.vstack([np.array([o.matrix_world@Vector(c) for c in o.bound_box]) for o in bpy.context.scene.objects if o.type=='MESH']); a,b=P.min(0),P.max(0); H=max(b[2]-a[2],(b[0]-a[0]))+.42; rig(H,k=.8); cam(H,None,el=12,cx=(a[0]+b[0])/2,cz=(a[2]+b[2])/2); kit.OUT=PO; render('i_'+key,448,samples=40); Image.open(f'{PO}/i_{key}.png').resize((384,384),Image.LANCZOS).save(f'{PO}/i_{key}_s.png')
W=sys.argv[1:]
JOBS={**{f'lure/ink_{i}':(lambda m,R,i=i:ink(i,m,R),2.95,(0,.10 if i==2 else 0,.35 if i==3 else .2)) for i in range(6)},**{f'item/tinct_{f}':(lambda m,R,f=f:vial(f,m,R),2.8,(0,-.16,.1)) for f in('fire','cold','light','phys','void','life','card')}}
for k,(f,h,r) in JOBS.items():
    q=k.split('/')[1]
    if W and q not in W and 'all' not in W: continue
    dst=f'{AS}/{k}.webp'; mine=f'{PO}/i_{q}_s.png'
    if os.path.exists(dst) and not os.path.exists(mine) and not W: print('exists, not mine',k); continue
    try: one(q,f,h,r); Image.open(mine).save(dst,quality=88,method=6); print('ok',k,flush=True)
    except Exception: import traceback; traceback.print_exc()
