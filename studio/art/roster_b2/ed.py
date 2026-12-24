"""ed.py file : reads 'old ==> new' lines on stdin, reports misses"""
import sys
t=sys.argv[1]; s=open(t).read()
for l in sys.stdin.read().split('\n'):
    if ' ==> ' not in l: continue
    a,b=l.split(' ==> ',1)
    if a not in s: print('MISS',a[:90]); continue
    s=s.replace(a,b)
open(t,'w').write(s)
