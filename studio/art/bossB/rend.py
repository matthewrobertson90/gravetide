import sys,fcntl,time,os; sys.path.insert(0,"/home/claude/studio"); import kit
f,out,px,smp=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4])
def free(): return int([l for l in open('/proc/meminfo') if 'MemAvail' in l][0].split()[1])//1024
with open('/tmp/render.lock','w') as l:
    fcntl.flock(l,fcntl.LOCK_EX); t=time.time()
    while free()<1800 and time.time()-t<60: time.sleep(2)
    import bpy; bpy.ops.wm.open_mainfile(filepath=f); sc=bpy.context.scene; sc.cycles.samples=smp; sc.render.threads_mode='FIXED'; sc.render.threads=2; r=sc.render; r.resolution_x=r.resolution_y=px; r.resolution_percentage=100; r.film_transparent=True; r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA'; r.filepath=out; sc.cycles.use_auto_tile=False; (os.environ.get('AAA','1')=='1' and __import__('aaa').go(**__import__('aaa').CREA)); bpy.ops.render.render(write_still=True)
os.remove(f); print('RENDERED',out,round(time.time()-t,1),flush=True)
