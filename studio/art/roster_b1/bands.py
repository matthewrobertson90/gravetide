"""bands.py <id> <pose> <band...>  renders horizontal bands (of N=4, or n6 etc) of a saved final scene. sNN = samples"""
import sys,time; sys.path.insert(0,'/home/claude/gravetide/studio'); import kit,bpy,fcntl,os
n,p=sys.argv[1:3]; N=int(next((a[1:] for a in sys.argv if a[0]=='n' and a[1:].isdigit()),4)); S=int(next((a[1:] for a in sys.argv if a[0]=='s' and a[1:].isdigit()),48)); bs=[int(a) for a in sys.argv[3:] if a.isdigit()]
bpy.ops.wm.open_mainfile(filepath=f'/tmp/b1/{n}_{p}.blend'); r=bpy.context.scene.render; bpy.context.scene.cycles.samples=S; r.use_border=True; r.use_crop_to_border=False; r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA'
(os.environ.get('AAA','1')=='1' and __import__('aaa').go(**__import__('aaa').CREA))
for b in bs:
    t=time.time(); y0,y1=1-(b+1)/N,1-b/N; r.border_min_x,r.border_max_x=0,1; r.border_min_y,r.border_max_y=max(0,y0-.012),min(1,y1+.012); r.filepath=f'/tmp/b1/out/{n}_{p}_'+('h' if 'tag' in sys.argv else 'band')+f'{b}.png'
    with open('/tmp/render.lock','w') as l: fcntl.flock(l,fcntl.LOCK_EX); bpy.ops.render.render(write_still=True)
    print('band',n,p,b,round(time.time()-t),'s',flush=True)
