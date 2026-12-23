"""ed.py target editsfile : pairs 'old ==> new' one per line; reports misses, applies the rest"""
import sys
t,e=sys.argv[1:3]; s=open(t).read()
for l in open(e).read().split('\n'):
    if ' ==> ' not in l: continue
    a,b=l.split(' ==> ',1)
    if a not in s: print('MISS',a[:90]); continue
    s=s.replace(a,b)
open(t,'w').write(s)
