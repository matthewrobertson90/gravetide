"""The Slate, redrawn: a school slate in a wooden frame, a full tally struck through, one stroke still wet and red, chalk on a string"""
import sys; sys.path.insert(0,'/home/claude/studio/ui')
_s=open('/home/claude/studio/ui/sigs.py').read(); exec(compile(_s[:_s.rindex("for n,f,b,p,k,s in")],'sigs','exec'))
def slate5(x,y,d):
    X,Y=(x-N/2)/S,(y-N/2)/S; t=-.07; Xr,Yr=X*np.cos(t)-Y*np.sin(t),X*np.sin(t)+Y*np.cos(t); fr=np.maximum(np.abs(Xr)-13.4,np.abs(Yr+.4)-11.6); inn=np.maximum(np.abs(Xr)-10.4,np.abs(Yr+.4)-8.6); wood=(fr<0)&(inn>0); H=np.where(fr<0,2*S+bevel(np.maximum(fr,-inn)*S,1.5*S,2.6*S),0); side=np.abs(Xr)>10.4; joint=wood&(np.abs(np.abs(Xr)-10.4)<.28)&(np.abs(Yr)>8.2); H=np.where(joint,2.6*S,H)
    for a in (-11.9,11.9):
        for b in (-10.5,9.7): q=np.hypot(Xr-a,Yr-b); H=np.where(q<.8,5.4*S+(1-(q/.8)**2)*1*S,H)
    f=inn<-.1; H=np.where(f,1.4*S,H); C=np.zeros_like(x); r=np.random.RandomState(5)
    def ln(p,w): return st(x,y,[(a*np.cos(-t)-b*np.sin(-t),a*np.sin(-t)+b*np.cos(-t)) for a,b in p],w)
    for k in range(4): q=-7.6+3.1*k; C=np.maximum(C,ln([(q+.5*r.rand(),-6.4),(q-.5+.5*r.rand(),-.4),(q+.6*r.rand(),5.6)],[.75,1.05,.7]))
    C=np.maximum(C,ln([(-9.4,3.6),(-3,-.4),(3.6,-4.8)],[.75,1.1,.8])); W_=ln([(6.4,-6.2),(6.0,-.4),(6.6,5.4)],[1.0,1.35,.9]); g=fbm(N,N,5*S,3,8); ch=(C>.25*S)&(g>.27); new=W_>.3*S; dust=np.clip(gf(fbm(N,N,26*S,4,3).astype(np.float32),1)-.42,0,1)
    st_=st(x,y,[(10.6,11.4),(12.2,14.2),(9.0,15.4),(5.2,13.2)],[.45,.45,.45,.45]); ck=st(x,y,[(5.4,13.2),(-2.4,14.6)],[1.35,1.2]); H=np.maximum(H,np.where(st_>0,3*S+st_,0)); H=np.where(ck>0,4*S+ck*1.4,H)
    return H,[(wood&(H>2.5*S),lambda H:matte(H,(hexc('#a8703c')**2.2*(1.1+.9*fbm(N,N,9*S,4,12)[...,None])),gloss=.45)),(f,lambda H:matte(H,hexc('#1c2c33')**2.2*(1+dust[...,None]*5),gloss=.15)),(f&ch,lambda H:np.ones(H.shape+(3,))*np.array([.93,.93,.86])*(.75+.5*g[...,None])),(f&new,glow('#ff5a3a',1.25)),(ck>.2*S,lambda H:matte(H,np.array([1.1,1.08,1.0]),gloss=.1)),((st_>.05*S)&(ck<=.2*S)&(fr>0),lambda H:matte(H,hexc('#d8c090')**2.2*1.4,gloss=.1))]
medal('sig_reaver',slate5,IRON*1.2,.4,'#3a1416',7)
