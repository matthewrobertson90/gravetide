from paint import *; import time
t=time.time(); m=np.exp(-((X-.6)**2+(Y-.62)**2)/.012); T,D=sim(m,110,(-.6,-.8),1.3,.008,.05); print('sim',time.time()-t); t=time.time()
c=murk('#04161c','#0d3a44','#1d6a70',.3,.3); b=bolt((.1,.1),(.9,.5),5,3); c=c+tint(T,'fire'); c=c+glowbolt(b,'light')
u,v=curl(3,2); s=silk(m,u,v); c+=tint(s,'mint'); print(time.time()-t); t=time.time()
finish(c,'_t'); print(time.time()-t)
