# worker: runs lines appended to cache/jobs in one Blender slot, exits as soon as the list is empty
import sys,runpy,traceback,os; sys.path.insert(0,'/home/claude/studio'); sys.path.insert(0,'/home/claude/studio/bossA'); J='/home/claude/studio/bossA/cache/jobs'
import kit; print('SLOT',flush=True)
while True:
    L=[l for l in open(J).read().split('\n') if l.strip()] if os.path.exists(J) else []
    if not L: break
    open(J,'w').write('\n'.join(L[1:])+'\n' if L[1:] else ''); a=L[0].split(); sys.argv=[a[0]]+a[1:]; print('==',L[0],flush=True)
    try: runpy.run_path(f'/home/claude/studio/bossA/{a[0]}.py',run_name='__main__')
    except Exception: traceback.print_exc()
    print('done',L[0],flush=True)
