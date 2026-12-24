#!/bin/bash
cd /tmp/p2out; python3 -c "
import sys
from PIL import Image
n=sys.argv[1:];W=Image.new('RGB',(1530,600*len(n)))
for i,x in enumerate(n): W.paste(Image.open(x+'_sheet.png'),(0,600*i))
W.save('both.png')" "$@"
