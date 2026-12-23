"""export current renders without Blender: runs only post() from rl.py"""
import sys,re,os; import numpy as np; from PIL import Image,ImageFilter
OD='/home/claude/studio/out/rivals/'; FIN=True
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
s=open('/home/claude/studio/rivals/rl.py').read(); i=s.index('def post('); j=s.index('\ndef ',i+5); exec(s[i:j])
for n in sys.argv[1:]: post(n,960 if n=='b_harbour' else 600,topfade=.13 if n=='b_harbour' else 0)
