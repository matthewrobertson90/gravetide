"""Letters and the arch as worn stone: a flat outline becomes a solid by its distance field, chamfered, chipped and pitted, then meshed. No Blender needed."""
import numpy as np; from PIL import Image,ImageDraw; from scipy import ndimage as nd; from skimage.measure import marching_cubes
def noise(shape,s,rng):
    k=[max(2,int(np.ceil(n/s))+3) for n in shape]; a=rng.standard_normal(k).astype('f4'); z=[(n)/s for n in shape]
    g=np.meshgrid(*[np.arange(n,dtype='f4')/s+1 for n in shape],indexing='ij'); return nd.map_coordinates(a,g,order=2,mode='nearest').astype('f4')
def solid(poly,vox=.009,T=.13,ch=.045,seed=1,wear=1.,pad=.05,groove=None):
    """poly in world units (x,z). Returns verts (x,y,z) and faces, front is -Y"""
    x0,z0,x1,z1=poly.bounds; x0-=pad; z0-=pad; ss=6; W=int((x1+pad-x0)/vox)+2; H=int((z1+pad-z0)/vox)+2; f=ss/vox
    im=Image.new('L',(W*ss,H*ss)); d=ImageDraw.Draw(im)
    for g in getattr(poly,'geoms',[poly]):
        d.polygon([((x-x0)*f,(z-z0)*f) for x,z in g.exterior.coords],fill=255)
        for r in g.interiors: d.polygon([((x-x0)*f,(z-z0)*f) for x,z in r.coords],fill=0)
    m=np.asarray(im)>127; e=(nd.distance_transform_edt(m)-nd.distance_transform_edt(~m)).astype('f4')*vox/ss
    e=nd.gaussian_filter(e,1.4)[ss//2::ss,ss//2::ss]; e=e[:H,:W]; del m
    D=int((2*T+2*pad)/vox); y=(np.arange(D,dtype='f4')*vox-T-pad); rng=np.random.default_rng(seed); S=(D,)+e.shape
    a=np.broadcast_to(e,S); b=(T-np.abs(y))[:,None,None]*np.ones((1,)+e.shape,'f4')
    big=noise(S,.17/vox,rng); mid=noise(S,.05/vox,rng); fin=noise(S,.02/vox,rng)
    c=ch*(1+.12*big*wear); s=np.minimum(np.minimum(a,b),(a+b-c)*.7071)
    if groove: s=np.minimum(s,b-groove[1]*np.clip(1.6-np.abs(a-groove[0])/groove[2],0,1)) # a line cut round the face, set in from the edge
    chip=np.clip(mid*.6+big*.7-1.15,0,1)*np.clip(1-(a+b)/.13,0,1); s=s-chip*.05*wear-wear*(.0016*fin+.0014*mid)
    pit=np.clip(fin-1.7,0,1)*.012*wear; s=s-pit; s=nd.gaussian_filter(s,.75)
    v,q,n,_=marching_cubes(s,0.); return np.stack([v[:,2]*vox+x0,v[:,0]*vox-T-pad,v[:,1]*vox+z0],1).astype('f4'),q.astype('i4')
