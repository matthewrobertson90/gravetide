import sys,time,traceback
n,ps=sys.argv[1:3]; F=sys.argv[3:]; src=compile(open(n+'.py').read(),n+'.py','exec')
for p in ps+'P':
    sys.argv=[n+'.py',p]+F+(['only'+ps] if len(ps)==1 and 'final' not in F and 'both' not in F else []); t=time.time()
    try: exec(src,{'__name__':'__main__'})
    except Exception: print('ERR',n,p,traceback.format_exc()[-900:],flush=True)
    print(n,p,round(time.time()-t),'s',flush=True)
