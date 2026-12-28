"""python3 bells.py [final] : the ship's bells the Din is counted with (13.0): one for each notch, on a rail along the top of End turn. Same bronze, light and kit as the Listener and the props.
bell_0 silent: gone green, dark inside. bell_1 rung: worn bright, your lantern in its mouth. Both swing in CSS about the ring they hang by. Finals: assets/ui/bronze/din0.webp din1.webp (66 x 76)."""
import sys,os
HERE=os.path.dirname(os.path.abspath(__file__)); _pl=os.path.normpath(HERE+'/../props/places.py'); __file__=_pl; os.environ.setdefault('PROPS_OUT','/tmp/props/out'); sys.dont_write_bytecode=True
exec(compile(open(_pl).read().split("if __name__=='__main__':")[0],_pl,'exec'),globals()); ROOT=os.path.normpath(HERE+'/../../..')
def one(lit):
    global G; start(); G=stones(); mm(); iron,=g_('iron')
    m=M('bl','#f0b95e','#8a5a20','#3f8f7c',.10,.24,.8,3,.25,edge=1,edgec='#fff0c0',wet=.4) if lit else M('bl','#4f6a5e','#1b2624','#2f7a68',.6,.55,.6,4,.45,edge=.5,edgec='#a98d56',wet=.15)
    I=Matrix.Translation((0,0,0)); lathe(I,[(1.62,.02),(1.58,.24),(1.46,.40),(1.15,.50),(.75,.58),(.42,.72),(.18,.90),(.08,.95),(.0,.93),(.02,.84),(.25,.66),(.7,.5)],m,140,120,.006)
    for z,r in ((1.30,.475),(.36,.755),(.26,.83)): torus((0,0,z),r,.035,m,k=10,n=90)
    torus((0,0,1.78),.17,.065,m if lit else iron,(0,1,0),k=12,n=40); sweep([(0,0,.7),(0,0,.12)],.05,iron,k=10); ell((0,0,-.02),(.17,.17,.17),iron,seg=24)
    if lit: ell((0,0,.22),(.5,.5,.10),glow('#ffb347',5),seg=24); pt((0,-.2,-.25),14,'#ffb45a',.2)
    sc=bpy.context.scene; rig(2.2,k=1); e=math.radians(-6); cd=bpy.data.cameras.new('c'); cd.type='ORTHO'; cd.ortho_scale=2.5; c=bpy.data.objects.new('c',cd); sc.collection.objects.link(c); sc.camera=c; c.location=(0,-9*math.cos(e),.93+9*math.sin(e)); c.rotation_euler=(math.pi/2-e,0,0); bpy.context.view_layer.update()
    aaa.go(target=V((0,0,.9)),H=2.4,key=120 if lit else 70,fill=16,rim=90,rim2=50,top=50,low=6 if lit else 2,sat=1.05,exp=.35 if lit else .1); sc.render.engine='CYCLES'; sc.cycles.samples=60; sc.cycles.use_denoising=True; sc.render.film_transparent=True; sc.render.resolution_x=sc.render.resolution_y=336; sc.render.resolution_percentage=100; sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'; f=f'/tmp/lis/bell_{lit}.png'; sc.render.filepath=f; bpy.ops.render.render(write_still=True)
    im=Image.open(f).convert('RGBA'); im=im.crop((36,18,300,322)); im=im.resize((66,76),Image.LANCZOS); im.save(f'/tmp/lis/din{lit}.png')
    if 'final' in sys.argv: im.save(f'{ROOT}/assets/ui/bronze/din{lit}.webp',quality=90,method=6)
for k in (0,1): one(k)
