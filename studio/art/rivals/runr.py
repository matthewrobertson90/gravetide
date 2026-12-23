"""holds one Blender slot while queue.txt has lines 'name:pose[:final]'; leaves after 150 s with nothing to do"""
import sys,time,traceback,os,gc
sys.path[:0]=['/home/claude/studio','/home/claude/studio/rivals']; os.chdir('/home/claude/studio/rivals'); Q='queue.txt'; idle=time.time()
import kit; idle=time.time(); print('slot held',time.strftime('%H:%M:%S'),flush=True)
while time.time()-idle<150:
    L=[l for l in open(Q).read().split('\n') if l.strip()] if os.path.exists(Q) else []
    if not L: time.sleep(2); continue
    open(Q,'w').write('\n'.join(L[1:])); n,p,*f=L[0].split(':'); sys.modules.pop('rl',None); sys.argv=[n+'.py',p]+f; t=time.time()
    try: exec(compile(open(n+'.py').read(),n+'.py','exec'),{'__name__':'__main__'})
    except Exception: print('ERR',n,p,traceback.format_exc()[-700:],flush=True)
    print('DONE',n,p,*f,round(time.time()-t),'s',flush=True); idle=time.time(); gc.collect()
