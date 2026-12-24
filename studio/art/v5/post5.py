"""post5.py card|fig name [final]: the crew's finish with the v5 names added"""
import sys; sys.path.insert(0,'/home/claude/studio/art/heroes'); k,n=sys.argv[1:3]; f='final' in sys.argv; a=sys.argv; sys.argv=[a[0]]
if k=='card': import p1_card as c; c.AIR['decoy']=('#2a5a6a','#0a1519',.26); c.card(n,f)
else:
    import p1_post as p; p.SZ.update(c_decoy=.74); p.WARM.update(c_decoy=.2); p.SZ.update(c_rod=.80,c_rod2=.80,c_rod1=.50)
    if n=='c_rod':
        import shutil
        for s_,t_ in (('2','c_rod2'),('1','c_rod1')): [shutil.copy(f'/tmp/p1out/c_rod_{s_}.{e}',f'/tmp/p1out/{t_}_{q}.{e}') for q in 'ia' for e in ('png','npz')]; p.post(t_,f)
    p.post(n,f)
