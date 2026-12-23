"""batch.py name:pose ... [final]  holds one Blender slot for several builds"""
import sys,time,traceback,subprocess
J=[a for a in sys.argv[1:] if ':' in a]; F=['final'] if 'final' in sys.argv else []
sys.path.insert(0,'/home/claude/studio/rivals'); names=[]
for j in J:
    n,ps=j.split(':')
    for p in ps:
        sys.argv=[n+'.py',p]+F; t=time.time()
        try: exec(compile(open('/home/claude/studio/rivals/'+n+'.py').read(),n+'.py','exec'),{'__name__':'__main__'})
        except Exception: print('ERR',n,p,traceback.format_exc()[-900:],flush=True)
        print(n,p,round(time.time()-t),'s',flush=True)
    sys.argv=[n+'.py','post']+F
    try: exec(compile(open('/home/claude/studio/rivals/'+n+'.py').read(),n+'.py','exec'),{'__name__':'__main__'})
    except Exception: print('ERR post',traceback.format_exc()[-400:],flush=True)
