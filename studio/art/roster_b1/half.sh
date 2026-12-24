#!/bin/bash
# half.sh <id> <pose> <band>  one band of four as two halves, for when the machine is too busy to do it inside 9 minutes
cd /home/claude/gravetide/studio/art/roster_b1; O=/tmp/b1/out
for h in 0 1; do timeout 535 python3 bands.py $1 $2 $(($3*2+h)) n8 s40 tag 2>&1 | grep -E "^band|Err"; done
python3 - $1 $2 $3 <<'P'
import sys,numpy as np; from PIL import Image
n,p,b=sys.argv[1],sys.argv[2],int(sys.argv[3]); A,B=[np.array(Image.open(f'/tmp/b1/out/{n}_{p}_h{b*2+i}.png').convert('RGBA')) for i in (0,1)]; y=int(A.shape[0]*(b*2+1)/8); A[y:]=B[y:]; Image.fromarray(A).save(f'/tmp/b1/out/{n}_{p}_band{b}.png'); print('merged',n,p,b)
P
