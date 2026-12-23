# grade.py id ... : grades cache-rendered PNGs into assets without opening Blender
import re,sys,json,os,numpy as np
s=open('/home/claude/studio/bossA/lib.py').read(); OUTD='/home/claude/gravetide/assets/mon/'; exec(s[s.index('def finish('):s.index('def go(')])
for i in sys.argv[1:]: finish(i,f'/home/claude/studio/out/bossA/{i}.png',**json.load(open(f'/home/claude/studio/bossA/cache/{i}.json'))); print('graded',i)
