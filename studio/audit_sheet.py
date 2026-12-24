"""One picture of every family of art, side by side with the brand, to judge the game as a whole. python3 studio/audit_sheet.py out.jpg"""
import sys,glob,os; from PIL import Image,ImageDraw
A=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/assets/'; W=1900; S=Image.new('RGB',(W,3600),'#101d21'); d=ImageDraw.Draw(S); y=6
def row(L,h,crop=None):
    global y; x=6
    for f in [f for f in L if os.path.exists(A+f+".webp")]:
        i=Image.open(A+f+'.webp').convert('RGBA'); 
        if crop: i=i.crop((int(i.width*(.5-crop/2)),0,int(i.width*(.5+crop/2)),i.height))
        w=int(i.width*h/i.height); 
        if x+w>W: break
        i=i.resize((w,h),Image.LANCZOS); S.paste(i,(x,y),i); x+=w+6
    y+=h+8
row(['bio/title']+[f'bio/{i}' for i in range(8)],300,.55); row([f'ui/portrait_{k}' for k in ('pyre','storm','reaver','stalker','binder')]+['place/'+k for k in ('locker','cardtable','market','office','ledger','treefloor','slipway')],270)
row(['mon/'+k for k in 'husk hound skitter archer acolyte brute wisp crab bloater'.split()],200); row(['mon/'+k for k in 'potter eels stoker lamplighter chorister bearer netter leech whaler cart ray buoy'.split() if os.path.exists(A+f'mon/{k}.webp')],180); row(['mon/'+k for k in 'b_council b_dredge b_wheel b_isolde b_furnace'.split() if os.path.exists(A+f'mon/{k}.webp')],230); row(['mon/'+k for k in 'b_crab b_witch b_saint b_moth b_brute b_worm b_tide b_harbour'.split()],230); row(['mon/r_'+k for k in 'boy diver ferryman magistrate twins widow'.split()]+['bio/atlas','bio/tree'],220)
row(sorted('skill/'+os.path.basename(f)[:-5] for f in glob.glob(A+'skill/*'))[:14],130); row(sorted('skill/'+os.path.basename(f)[:-5] for f in glob.glob(A+'skill/*'))[14:28],130)
row(['item/'+k for k in 'axe sword bow staff wand helm crown plate leather robe shield glove boot belt ring amulet'.split()],112); row([f'item/u{i}' for i in range(16)],112); row(['item/cur_'+k for k in 'kindle chart flux sever tallow hollow graft radiant zenith'.split()]+[f'item/k{i}' for i in range(7)],112); row(sorted('sup/'+os.path.basename(f)[:-5] for f in glob.glob(A+'sup/*'))[:17],104); row([f'letter/l{i}' for i in range(14)],120); row(sorted('lure/'+os.path.basename(f)[:-5] for f in glob.glob(A+'lure/*'))[:18],100)
row([f'prop/{b}_rock{i}' for b in range(6) for i in (1,2,3)][:9],200); row([f'prop/{b}_rock{i}' for b in range(6) for i in (1,2,3)][9:],200); row(['prop/'+k for k in 'chest chest_open shrine vent spore signal keg lantern'.split() if os.path.exists(A+f'prop/{k}.webp')],220)
S.crop((0,0,W,y)).save(sys.argv[1],quality=88)
