import cv2,numpy as np,sys
OUT='/home/claude/studio/out'
def post(name,out,size=960,lift=0.,bloom=.45,sat=1.0,con=1.08,sharp=.25,gain=1.,dy=0,dx=0,sc=1.,thr=.8):
    """grade: gentle s-curve, saturation, unsharp, and glow that spills past the silhouette; saves webp"""
    im=cv2.imread(OUT+'/../bossB/r/'+name+'.png',cv2.IMREAD_UNCHANGED).astype(np.float32)/(65535. if False else 255.); 
    if sc!=1 or dx or dy or im.shape[0]!=size: n=im.shape[0]; k=size/n*sc; im[...,:3]*=im[...,3:]; im=cv2.warpAffine(im,np.float32([[k,0,size*(1-sc)/2+dx*size],[0,k,size*(1-sc)/2+dy*size]]),(size,size),flags=cv2.INTER_AREA if k<1 else cv2.INTER_CUBIC); im[...,:3]/=np.maximum(im[...,3:],1e-4); im=np.clip(im,0,1)
    a=im[...,3:]; c=im[...,:3]*gain; l=c@np.float32([.11,.59,.3]); c=l[...,None]+(c-l[...,None])*sat; c=np.clip(c,0,1); c=c+(con-1)*4*(c-.42)*c*(1-c); c=np.clip(c,0,1)
    if lift: l=np.clip(c.max(-1,keepdims=True),0,1); c=c+lift*(1-l)**3*np.float32([.36,.33,.20])*1.0; c=np.clip(c,0,1)
    if sharp: p=c*a; c=np.clip(c+sharp*(c-cv2.GaussianBlur(p,(0,0),1.4*size/960)/np.maximum(cv2.GaussianBlur(a[...,0],(0,0),1.4*size/960)[...,None],.02))*a,0,1)
    mx=im[...,:3].max(-1); mn=im[...,:3].min(-1); w=np.clip((mx-thr)/(1-thr),0,1)*a[...,0]; e=im[...,:3]*w[...,None]; g=np.zeros_like(e)
    for s,q in ((4,.35),(14,.4),(40,.45)): g+=cv2.GaussianBlur(e,(0,0),s*size/960)*q
    g*=bloom; pr=c*a; pr=1-(1-pr)*(1-np.clip(g,0,1)); A=np.maximum(a[...,0],np.clip(np.maximum(1-(1-a[...,0])*(1-np.clip(g.max(-1),0,1)),0),0,1)); r=np.clip(pr/np.maximum(A,1e-3)[...,None],0,1)
    from PIL import Image; I=Image.fromarray((np.dstack([r[...,::-1],A])*255+.5).astype(np.uint8),'RGBA'); I.save(out,quality=88,method=6); return I
def sheet(ims,out,bg=(58,104,106)):
    """critique sheet: large on teal plus 80 px thumbs"""
    from PIL import Image; n=len(ims); W=Image.new('RGB',(n*760,860),bg)
    for i,I in enumerate(ims): J=I.resize((760,760),1); W.paste(J,(i*760,0),J); 
    x=20
    for I in ims:
        for s in (80,130): J=I.resize((s,s),1); W.paste(J,(x,858-s if s<100 else 728),J); x+=s+20
    W.save(out)
