import sys; sys.path.insert(0,"/home/claude/studio"); import kit
import bpy,numpy as np,sys,os,glob
def conv(f):
    i=bpy.data.images.load(f,check_existing=False); w,h=i.size; a=np.empty(w*h*4,np.float32); i.pixels.foreach_get(a); np.save(f[:-4]+'.npy',a.reshape(h,w,4)[::-1].astype(np.float16)); bpy.data.images.remove(i)
if __name__=='__main__':
    for f in glob.glob('/home/claude/studio/cards/hero/*.exr'):
        if not os.path.exists(f[:-4]+'.npy') or os.path.getmtime(f[:-4]+'.npy')<os.path.getmtime(f): 
            try: conv(f)
            except Exception as e: print(f,e)
