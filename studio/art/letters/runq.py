# one process, one Blender slot: works through queue.txt line by line ("script.py mode names logfile") and exits when it is empty
import sys,os,time,runpy,traceback
sys.path[:0]=['/home/claude/studio/letters','/home/claude/studio']; os.chdir('/home/claude/studio/letters')
import kit
idle=0
while idle<6:
    L=[l for l in open('queue.txt').read().split('\n') if l.strip()]
    if not L: idle+=1; time.sleep(5); continue
    idle=0; open('queue.txt','w').write('\n'.join(L[1:])); a=L[0].split()
    for m in ('base','scene','lures','lures2','s1','s2','s3','s4','brush','charts','things'): sys.modules.pop(m,None)
    f=open(a[3],'a'); o=os.dup(1); so=sys.stdout,sys.stderr; sys.stdout=sys.stderr=open(a[3],'a',buffering=1); sys.argv=a[:3]
    try: runpy.run_path(a[0],run_name='__main__')
    except SystemExit: pass
    except Exception: traceback.print_exc()
    sys.stdout,sys.stderr=so; print('done',L[0][:60],flush=True)
