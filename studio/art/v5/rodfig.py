"""The Rod as a piece on the board: whole, charged, bent (2 blows left) and broken (1). rodfig.py i a 2 1 [final]; then post5.py fig c_rod"""
from cards5 import *
from bpy_extras.object_utils import world_to_camera_view as w2c
FIN='final' in sys.argv; os.makedirs('/tmp/p1out',exist_ok=True)
def one(p):
    L=start(); ir=M('rodi','#8a9aa2','#36444a',1,.32,'#f0fafa',1,cav='#04080a',grime='#9a4c22',gamt=.5,kind='hammer',bump=.4,scale=6,wet=.3); co=M('cop','#f0944e','#86401a',1,.24,'#ffe6b8',1,cav='#1a0a04',grime='#3fae94',gamt=.3,bump=.2,scale=6); st=M('stone','#93a6aa','#3a4c54',0,.45,'#d8e8e8',.9,cav='#060c0f',bump=.8,scale=4,wet=.8); po=M('por','#f6f2e6','#cfcab8',0,.15,None,0,wet=1,bump=.05); ye=lum('#ffe23a',3,'#ffffe8'); G=[]
    rodbody(L,ir,co,st,po,bend=.42 if p=='2' else .10 if p=='1' else 0,n=3,broke=p=='1',fat=1.75); 
    for o in allmesh(): o.data.transform(Matrix.Diagonal((1.12,1.12,1,1)) if 0 else I4)
    tip=V3((0,0,3.46)) if p in 'ia' else V3((.42*.34*2.06**2+.42*.34*2*2.06*.50,0,3.36)) if p=='2' else V3((.02,0,1.80))
    from uniq5 import zig
    Bz=[]
    if p=='a': Bz=[(tip+V3((.25,0,1.0)),tip,7,2),(tip,V3((-.75,-.1,2.5)),4,5),(tip,V3((.78,-.1,2.3)),4,6),(V3((.12,-.2,2.3)),V3((-.6,-.2,1.0)),3.5,7),(V3((-.1,-.2,2.1)),V3((.7,-.25,.8)),3.5,8)]; G+=[(tip,1.5,'#ffd84a',.75),(V3((0,0,1.2)),1.1,'#ffd84a',.35)]; pt(tip+V3((0,-.6,-.1)),90,'#ffe070',.15); pt((0,-1.0,1.0),45,'#ffe070',.3)
    else: rn=random.Random(3); Bz=[(tip,tip+V3((math.cos(q)*.42,-.1,math.sin(q)*.34)),2.6,i+2) for i,q in enumerate((.4,1.9,3.0,-.5) if p=='i' else (.6,2.6))]; G.append((tip,.55 if p!='1' else .35,'#ffd84a',.65)); pt(tip+V3((0,-.35,0)),14 if p!='1' else 6,'#ffe070',.08); pt(tip+V3((.1,.5,-.2)),14,'#ffe070',.1)
    H=4.5; rig(3.1,k=1.1); lamp((-.5,-5,3),34,'#cfe6e8',3.5,(0,0,1.2)); c=cam(H,el=14,cz=H*.44); upd(); px=640 if FIN else 400; f=render('../../p1out/c_rod_'+p,px,samples=44 if FIN else 14); Y,X=np.mgrid[0:px,0:px].astype(np.float32); h=np.zeros((px,px,3),np.float32); sc=px/(H*1.06)
    for q,r,col,k in G: w=w2c(bpy.context.scene,c,q); d=np.hypot(X-w.x*px,Y-(1-w.y)*px)/(r*sc); C=np.array([int(col[i:i+2],16)/255 for i in(1,3,5)]); g=np.exp(-(d*1.9)**2)*.7+np.exp(-(d*4.5)**2)*.2; h=1-(1-h)*(1-np.clip(g[...,None]*C*k,0,1))
    from PIL import Image,ImageDraw,ImageFilter
    for a_,b_,wd,sd in Bz: # the bolts are light, not metal: drawn into the halo
        q=[w2c(bpy.context.scene,c,V3(v)) for v in (a_,b_)]; A,B=[np.array((v.x*px,(1-v.y)*px)) for v in q]; rs=np.random.RandomState(sd); P=[A,B]
        for d_ in range(5): P=sum([[u,(u+v)/2+np.array([-(v-u)[1],(v-u)[0]])*rs.normal()*.20] for u,v in zip(P,P[1:])],[])+[P[-1]]
        k=px/640; im=Image.new('L',(px,px)); d=ImageDraw.Draw(im); d.line([tuple(v) for v in P],fill=255,width=max(1,int(wd*k)),joint='curve'); g=np.asarray(im).astype(np.float32)/255
        for bl,col,w_ in ((9*k,'#ffb81e',1.9),(3*k,'#ffd23a',1.5),(.7,'#fffbe0',1.15)): q=np.asarray(im.filter(ImageFilter.GaussianBlur(bl))).astype(np.float32)/255; h=1-(1-h)*(1-np.clip(q[...,None]*w_*np.array([int(col[i:i+2],16)/255 for i in(1,3,5)]),0,1))
    g=w2c(bpy.context.scene,c,V3((0,0,0))); np.savez_compressed(f'/tmp/p1out/c_rod_{p}.npz',h=(h*255).astype(np.uint8),g=np.array([g.x,1-g.y])); print('ok c_rod',p,flush=True)
for p in sys.argv[1:]:
    if p in 'ia21': one(p)
