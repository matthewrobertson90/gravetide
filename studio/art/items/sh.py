import sys,post
d,out,*n=sys.argv[1:]; post.sheet([p for k in n if __import__("os").path.exists(p:=f"{d}/{k}.webp")],out,cols=4)
