"""What is won in a map is felt: a chest opens and its salt flies into you, a find is held up and handed over, by its worth. python3 tests/take.py [pictures folder] [sizes=fold]   Port 8217, or GP."""
import sys,os
G=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0,G+'/studio/ten/tools')
import town; town.PORT=int(os.environ.get('GP','8217')); from town import Town
OUT=sys.argv[1] if len(sys.argv)>1 else ''; SIZES={'fold':(690,735),'bars':(690,600),'phone':(390,844),'wide':(1280,720),'tablet':(820,1180),'side':(844,390)}
HERO="h.lvl=12;h.st.maps=9;h.maxTier=2;h.sea=2;h.done={m0:1,m1:1,m3:2,m4:2};h.cp=2;h.cards0=[];h.gd={v:10,r:{},d:{},off:1};"
MAP="()=>{uSkip();if(!$('ov').hidden)shut();const M=EG.build(h,{chart:{id:7,cid:'m4',t:1,r:0,m:[],aim:null}});M.aim=null;M.seed=5;M.soul=null;M.chestember=1;mapGo(M);DB.spd=1}"
# one frame of the game at a time: the clock is stepped by hand, so a slow machine draws the same pictures as a fast one
FREEZE="()=>{cancelAnimationFrame(F.raf);window.RAF=requestAnimationFrame;F.step0=F.step.bind(F);window.SN=[];const s0=sfx;sfx=(n,o)=>{SN.push(n);s0(n,o)};window.go=ms=>{for(let i=0;i<ms/20;i++)F.step0(.02)}}"
CHEST="()=>{const w=C.w.things.find(t=>t.k==='chest');const S=C.S;window.G0=S.got.length;w.pk=null;w.used=0;S.me.y=w.y;S.me.c=w.c;S.top=Math.max(0,Math.min(w.y-4,C.w.h-C.w.rows));S.foes=[];C.opened.length=0;C.P=null;FIGHT.start&&F.start({units:[FIGHT.unitOf(S.me)],top:S.top,left:S.col,fire:{},bio:C.map.bio??0,look:C.map.look,cls:S.K.cls,boss:C.map.bossN,h:C.w.h,g:C.w.g,w:C.w.w,things:[{k:'chest',y:w.y,c:w.c}],pre:[]})}"
bad=0
def ok(c,m):
    global bad
    if not c: bad+=1; print('BAD ',m)
for z in (sys.argv[2] if len(sys.argv)>2 else 'fold').split(','):
    with Town(*SIZES[z],bot=False) as t:
        g=t.g; t.new('reaver',HERO); g.evaluate(MAP); ready=lambda: g.wait_for_function("()=>C&&!$('fight').hidden&&F&&F.g&&!F.open&&F.pre.length<1",timeout=90000); ready(); g.wait_for_function("()=>!FIGHT.A.busy",timeout=40000)
        has=g.evaluate("()=>C.w.things.some(t=>t.k==='chest')"); 
        if not has: g.evaluate("()=>{const S=C.S;C.w.things.push({k:'chest',y:S.top+4,c:S.col+3,pk:null});C.w.g[S.top+4][S.col+3]=0}")
        g.evaluate(CHEST); ready(); g.wait_for_timeout(600); g.evaluate("()=>ART.load(['item/x_salt','item/cur_flux','item/cur_graft'])"); g.wait_for_timeout(500); g.evaluate(FREEZE)
        def strip(name,ts):
            at=0
            for k in ts:
                g.evaluate('ms=>go(ms)',k-at); at=k
                if OUT: g.screenshot(path=f'{OUT}/take_{z}_{name}_{k:04d}.png',timeout=120000)
        # the chest: the lid opens, the salt comes to you one lump after another, then the ember; all of it is in the bag
        g.evaluate("()=>{const s0=F.send.bind(F);F.send=L=>{window.LL=L.filter(e=>e.t==='loot');s0(L)};FIGHT.act(R=>{R.touch()})}")
        n=g.evaluate("()=>LL.map(e=>e.what.k).join()"); ok(n=='salt,ember',f'{z}: a chest says all that was in it: {n}'); ok(g.evaluate("()=>C.S.got.length-G0")==2,f'{z}: and gives it')
        strip('chest',[260,400,560,740,940,1100,1300,1500,2000,2500])
        ok(g.evaluate("()=>F.gp.some(p=>p.k==='chest'&&p.open)"),f'{z}: the lid is open'); strip('x',[3000]); S=g.evaluate("()=>SN.join()"); ok('vault' in S and S.count('drop0')>8 and S.count('equip')==2,f'{z}: heard: {S}')
        g.evaluate("()=>{go(3000);SN.length=0}"); ok(g.evaluate("()=>!F.tk.length&&!FIGHT.A.busy"),f'{z}: and it ends')
        for k,ts in ((2,[120,300,460]),(3,[120,300,460])):
            g.evaluate("k=>{let it;for(let i=0;i<400;i++){it=k<2?GEAR.make?.(h.cls,3,{r:1})||GEAR.drop(h,3,1,true):k<3?GEAR.found(h.cls,5,{h:1}):GEAR.drop(h,9,4,true);if(k>2?it.r>2:it.r===k)break}const w={k:'item',it};window.IT=it;C.S.got.push(w);C.S.ev.push({t:'loot',what:w,y:C.S.me.y-2,c:C.S.me.c+1})}",k); g.evaluate("()=>ART.load(uArtList(IT))"); g.wait_for_timeout(400); g.evaluate("()=>FIGHT.act(()=>1)"); print(z,k,g.evaluate("()=>IT.r+' '+GEAR.itemName(IT)")); strip(f'item{k}',ts); g.evaluate("()=>go(400)"); ok(g.evaluate("()=>uPrize.up()&&FIGHT.A.busy"),f'{z}: item {k} is held up, and the fight waits'); g.wait_for_timeout(2500 if k<3 else 4500); g.evaluate("()=>go(3000)"); ok(g.evaluate("()=>uPrize.up()&&FIGHT.A.busy"),f'{z}: for as long as he likes'); OUT and g.screenshot(path=f'{OUT}/take_{z}_held{k}.png',timeout=120000); g.locator('#prize .go').click(); g.wait_for_timeout(900); g.evaluate("()=>go(3000)"); ok(g.evaluate("()=>!F.tk.length&&!uPrize.up()&&!FIGHT.A.busy&&SN.includes('equip')"),f'{z}: item {k} lands'); ok(int(g.evaluate("()=>$('fight').querySelector('.g-pack b').textContent"))==g.evaluate("()=>uPack.things(C).length"),f'{z}: and the pack counts it'); g.evaluate("()=>{SN.length=0}")
        for x in t.errs[:3]: bad+=1; print('  ERR',str(x)[:300])
print('what you win:','%d BAD'%bad if bad else 'all well'); sys.exit(1 if bad else 0)
