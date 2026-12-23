import sys
from post import *
a=sys.argv[2:]; L=dict(t=.03,b=.08,w=.06); sheet([post(n,'/tmp/x.webp',lift=L[n[0]]) for n in a],sys.argv[1])
