# multi.py "script pose mode px samples [flags]" ... : several jobs inside one Blender slot
import sys,runpy,traceback; jobs=sys.argv[1:]; sys.path.insert(0,'/home/claude/studio'); sys.path.insert(0,'/home/claude/studio/bossA'); import kit
for j in jobs:
    a=j.split(); sys.argv=[a[0]]+a[1:]; print('==',j,flush=True)
    try: runpy.run_path(f'/home/claude/studio/bossA/{a[0]}.py',run_name='__main__')
    except Exception: traceback.print_exc()
    sys.stdout.flush()
