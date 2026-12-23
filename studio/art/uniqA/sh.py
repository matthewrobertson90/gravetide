import sys,post
d,out,*n=sys.argv[1:]; post.sheet([f'{d}/{k}.webp' for k in n],out,big=320,cols=4,small=56)
