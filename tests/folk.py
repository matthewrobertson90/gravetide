"""Somebody in danger, played in a real browser with the fight screen's own taps: one rescued (window, gift, collection), one lost (and met again), the leader's prize seen, read and won. python3 tests/folk.py [port 8213] [sizes=fold] [shots only: look]
Pictures: /tmp/<port>/folk_*.png"""
import sys,os; sys.path.insert(0,__file__.rsplit('/',2)[0]+'/studio/ten/tools')
import town; P=int(sys.argv[1]) if len(sys.argv)>1 else 8213; town.PORT=P; O=f'/tmp/{P}/'; os.makedirs(O,exist_ok=True); town.OUT=O; from town import Town
SIZES={'fold':(690,735),'phone':(390,844),'tablet':(820,1180),'wide':(1280,720)}; ZS=(sys.argv[2] if len(sys.argv)>2 else 'fold').split(','); bad=[]; n=0
def ok(c,m):
    global n; n+=1
    if not c: bad.append(m); print('BAD',m)
HERO="h.lvl=12;h.st.maps=9;h.maxTier=2;h.sea=2;h.done={m0:1,m1:1,m3:2,m4:2};h.cp=2;h.cards0=[];h.hired={bram:1};h.hand=h.cls==='binder'?null:'bram';h.gd={v:10,r:{},d:{},off:1};h.deck=GEAR.cardsOf(h.cls,12).slice(0,GEAR.places(12));for(const s of Object.keys(GEAR.SLOT))h.gear[s]=GEAR.found(h.cls,5,{kind:GEAR.KIND(s)});"
MAP="""([id,seed,ghost])=>{uSkip();if(!$('ov').hidden)shut();const M=EG.build(h,{chart:{id:7,cid:'m4',t:1,r:0,m:[],aim:null}});M.aim=null;M.seed=seed;M.soul=id;M.ghost=ghost||null;mapGo(M);DB.spd=1}"""
def fight(g): g.wait_for_function("()=>C&&!$('fight').hidden&&F&&F.g&&!F.open&&!FIGHT.A.busy&&F.pre.length<1",timeout=90000); g.wait_for_timeout(500)
def idle(g): g.wait_for_function("()=>!FIGHT.A.busy||!C",timeout=40000)
def still(g): g.wait_for_function("()=>!F.N.length&&!F.B",timeout=30000)
STEP="""(to)=>{const S=C.S,s=S.soul,d=(y,c)=>Math.max(Math.abs(y-s.y),Math.abs(c-s.c)),T=Object.values(FT.steps(S)).filter(p=>{const u=FT.at(S,p.y,p.c);return !u});let b=null;for(const p of T){const N=FT.copy(S);FT.step(N,p.y,p.c);if(N.over)continue;const v=to?d(p.y,p.c)*10+p.cost:-d(p.y,p.c);if(!b||v<b.v)b={v,y:p.y,c:p.c}}if(!b||to&&b.v/10>=d(S.me.y,S.me.c))return null;return[b.y,b.c]}"""
TAP="([y,c])=>{FIGHT.A.free=FIGHT.A.shut=0;FIGHT.A.sel=null;FIGHT.tap(y,c)}"
def meet(t,id,seed,ghost=None):
    g=t.g; g.evaluate(MAP,[id,seed,ghost]); fight(g)
    for _ in range(12):
        if g.evaluate("()=>!!C.S.soul||!!C.S.over"): break
        if g.evaluate("()=>C.S.quiet"): g.evaluate("()=>FIGHT.press('on')")
        idle(g)
    return g.evaluate("()=>C.S.soul")
def go(z,w,hh):
    with Town(w,hh,bot=False) as t:
        g=t.g; t.new('reaver',HERO); g.wait_for_timeout(500); shot=lambda k: g.screenshot(path=f'{O}folk_{z}_{k}.png')
        # ----- one is saved -----
        s=meet(t,'hetty',5); ok(s and s['st']=='wait' and s['t']==3,f'{z}: she calls when the pack wakes {s}'); g.wait_for_timeout(900); shot('1wake'); still(g); shot('2wait'); L=t.js("()=>$('fight').querySelector('.g-info').innerText"); ok('sinking roof' in L and 'Stand next to her' in L,f'{z}: what to do: {L[:90]}'); ok(t.js("()=>F.so&&F.I.near.length>0"),f'{z}: she is drawn, her squares are lit')
        t.js("()=>{const s=C.S.soul;FIGHT.A.free=FIGHT.A.shut=0;FIGHT.tap(s.y,s.c)}"); ok(t.js("()=>{const s=C.S.soul,a=FIGHT.A.sel;return a?.t==='sq'&&a.y===s.y&&a.c===s.c}"),f'{z}: a tap on her means the square'); ok('laundress' in t.js("()=>$('fight').querySelector('.g-info').innerText"),f'{z}: and says who she is'); t.js("()=>{FIGHT.A.sel=null;FIGHT.paint()}")
        # the leader's prize: seen, read
        W=t.js("()=>C.S.foes.find(e=>e.wears&&e.hp>0)?.id")
        for k in range(6):
            if t.js("()=>C.S.soul.st")!='wait' or t.js("()=>!!C.S.over"): break
            t.js("()=>{C.S.me.hp=C.S.me.max;C._a=null;C.n++}"); p=t.js(STEP,1)
            if p:
                t.js(TAP,p); g.wait_for_timeout(250); say=t.js("()=>[].concat(F.I.say?.s||'').join(' ')"); near=t.js("([y,c])=>Math.max(Math.abs(y-C.S.soul.y),Math.abs(c-C.S.soul.c))<2",p); near and ok('Saves Hetty' in say,f'{z}: the square says that it saves her: {say}'); near and shot('3aim'); t.js("([y,c])=>{FIGHT.A.free=FIGHT.A.shut=0;FIGHT.tap(y,c)}",p)
                if near: g.wait_for_timeout(1500); shot('4rope'); g.wait_for_timeout(700); shot('5light')
            else: t.js("()=>{FIGHT.A.free=0;FIGHT.endTurn()}"); g.wait_for_timeout(600); g.wait_for_function("()=>!FIGHT.A.busy"); shot(f'2b{k}')
            idle(g)
        ok(t.js("()=>C.S.soul.st")=='safe',f'{z}: she is up the rope'); g.wait_for_timeout(1500); shot('6after')
        t.js("()=>{C.S.over='won';FIGHT.over(0)}"); g.wait_for_function("()=>!$('ov').hidden&&/uhaul|grw/.test($('sheet').className)",timeout=30000); g.wait_for_timeout(3500); t.js("()=>{uSkip();if($('hnx'))acts.mnext();uSkip();acts._go?.()}"); g.wait_for_timeout(500); ok('Hetty Blythe is safe' in t.js("()=>$('sheet').innerText.replace(/\\s+/g,' ')"),f'{z}: the haul says so'); shot('7haul'); t.js("()=>{h.pick=null;acts.done()}"); g.wait_for_timeout(1900); ok(t.js("()=>!!document.querySelector('.gfk')&&document.querySelectorAll('.gfk .cp2').length===2"),f'{z}: two cards from her'); shot('8gift')
        t.js("()=>acts.glater()"); g.wait_for_timeout(400); ok('Hetty Blythe has something' in t.js("()=>$('gnext').innerText"),f'{z}: put off, and Next says so: '+t.js("()=>$('gnext').innerText")); ok(t.js("()=>!!h.folkGift"),f'{z}: still there'); ok(t.js("()=>HB.S.at")=='home',f'{z}: the window lights'); g.wait_for_timeout(1500); shot('9window')
        t.js("()=>{uPrize.auto=1}"); t.js("()=>acts.gnext()"); g.wait_for_timeout(500); c=t.js("()=>PEOPLE.gift(h).opts[0].id"); g.locator('.gfk .cp2').first.click(); g.wait_for_timeout(500)
        if t.js("()=>!!document.querySelector('.cp4')"): g.locator('.cp4').first.click(); g.wait_for_timeout(300); g.locator('.foot [data-a=cput][data-k]').click(); g.wait_for_timeout(500)
        ok(t.js("c=>h.cards0.includes(c)&&h.deck.includes(c)&&!h.folkGift",c),f'{z}: the card is his'); ok(t.js("()=>h.folk.hetty==='safe'&&!h.folkNew.length"),f'{z}: her window has been seen')
        # the other two kinds of gift
        for id,k in (('joseph','helper'),('elsie','favour')):
            t.js("([id])=>{h.folkGift=null;h.folkOwe=[];PEOPLE.settle(h,{S:{soul:{id,st:'safe',t:1},got:[]}},{});h.folkNew=[];HB.open('slip');uOwed()}",[id]); g.wait_for_timeout(1700); ok(t.js("()=>document.querySelectorAll('.gfk .cp2').length")==3,f'{z}: three things from {id}'); shot('gift_'+k); g.locator('.gfk .cp2').last.click(); g.wait_for_timeout(500); ok(t.js("()=>!h.folkGift&&$('ov').hidden"),f'{z}: taken from {id}')
        # ----- one is lost, and met again -----
        s=meet(t,'tobias',11); ok(s and s['t']==3,f'{z}: he calls')
        for k in range(4):
            if t.js("()=>C.S.soul?.st")!='wait': break
            t.js("()=>{C.S.me.hp=C.S.me.max=900;for(const e of C.S.foes)e.hp=e.max=Math.max(e.hp,60);C._a=null;C.n++}"); g.wait_for_timeout(100); a=t.js("()=>C.S.soul.t")
            if t.js("()=>{const s=C.S.soul;return Math.max(Math.abs(C.S.me.y-s.y),Math.abs(C.S.me.c-s.c))<4}"):
                p=t.js(STEP,0); p and t.js(TAP,p); p and t.js("([y,c])=>{FIGHT.A.free=FIGHT.A.shut=0;FIGHT.tap(y,c)}",p); idle(g)
            t.js("()=>{C.S.pals=C.S.pals.filter(p=>p.thing);C._a=null;C.n++;FIGHT.A.free=0;FIGHT.endTurn()}"); 
            if a==1: g.wait_for_function("()=>F.so?.st==='lost'",timeout=30000); g.wait_for_timeout(1000); shot('l3'); g.wait_for_timeout(1300); shot('l4')
            idle(g); still(g); a>1 and shot(f'l{3-a+1}')
        ok(t.js("()=>C.S.soul?.st")=='lost',f"{z}: he went under {t.js('()=>C.S.soul')}"); g.wait_for_function("()=>!F.so||F.so.end>2.6",timeout=30000); t.js("()=>{C.S.over='lost';FIGHT.over(0)}"); g.wait_for_function("()=>!$('ov').hidden",timeout=30000); g.wait_for_timeout(1500); t.js("()=>{uSkip();if($('hnx'))acts.mnext();uSkip();acts.done()}"); g.wait_for_timeout(500); ok(t.js("()=>h.folk.tobias==='lost'"),f'{z}: written down')
        t.js("()=>{if(!$('ov').hidden)shut();h.st.maps=30;HB.S.lg='p';HB.open('ledger')}"); g.wait_for_timeout(700); ok('Tobias Wray' in t.js("()=>$('main').innerText") and t.js("()=>document.querySelectorAll('.fk1').length")==4,f'{z}: all of them in the Collection'); shot('book')
        g.evaluate(MAP,[None,21,'tobias']); fight(g)
        for _ in range(12):
            if t.js("()=>!!C.S.over||C.S.foes.some(e=>e.carry?.folk&&!e.slp&&e.hp>0)"): break
            if t.js("()=>C.S.quiet"): t.js("()=>FIGHT.press('on')")
            else: t.js("()=>{C.S.me.hp=C.S.me.max;for(const e of C.S.foes)if(!e.slp)e.hp=1;const e=FT.awake(C.S)[0];FT.dies?FT.dies(C.S,e):0;C._a=null;C.n++;FIGHT.endTurn()}")
            idle(g)
        g.wait_for_timeout(700); ok(t.js("()=>F.I.tag?.n")=='Tobias Wray',f'{z}: his name is over him'); shot('ghost'); t.js("()=>{const e=C.S.foes.find(e=>e.carry?.folk);FIGHT.A.shut=0;FIGHT.tap(e.y,e.c)}"); g.wait_for_timeout(200); ok('iron hoops' in t.js("()=>$('fight').querySelector('.g-info').innerText"),f'{z}: and what became of him')
        t.js("()=>{if(C){C.map.left=1;C.S.over='lost';FIGHT.over(0)}}"); g.wait_for_function("()=>!$('ov').hidden",timeout=30000); t.js("()=>{uSkip();if($('hnx'))acts.mnext();uSkip();acts.done();if(!$('ov').hidden)shut()}")
        # ----- what the leader wears -----
        g.evaluate(MAP,[None,33,None]); fight(g)
        for _ in range(8):
            if t.js("()=>C.S.foes.filter(e=>e.hp>0&&!e.boss&&!e.prop&&FT.on(C.S,e.y,e.c)).length>1"): break
            t.js("()=>FIGHT.press(FIGHT.onNext()?'on':'end')"); idle(g)
        t.js("()=>{C.S.foes.forEach(e=>e.wears=null);const L=C.S.foes.filter(e=>e.hp>0&&!e.boss&&!e.prop&&FT.on(C.S,e.y,e.c)),e=L.find(e=>e.lead)||L[0],it=GEAR.drop(h,4,1,true);it.id??=99;e.wears=it;const c=L.find(x=>x!==e);if(c)c.wears=GEAR.found(h.cls,3,{kind:'boots'});F.start({...{units:[C.S.me,...C.S.pals,...C.S.foes].filter(u=>u.hp>0).map(FIGHT.unitOf),top:C.S.top,left:C.S.col,fire:{}},bio:C.map.bio,look:C.map.look,cls:C.S.K.cls,boss:C.map.bossN,h:C.w.h,g:C.w.g,w:C.w.w,things:[],pre:[]});window.W=e.id}"); fight(g); g.wait_for_timeout(1500); shot('worn1')
        for _ in range(6):
            if not t.js("()=>C.S.quiet"): break
            t.js("()=>FIGHT.press('on')"); idle(g)
        still(g); g.wait_for_function("()=>F.g.T.has(F.V.get(W)?.wear.ks[0])",timeout=60000); g.wait_for_timeout(600); shot('worn2'); ok(t.js("()=>!!F.V.get(W)?.wear"),f'{z}: it hangs on him'); t.js("()=>{const e=C.S.foes.find(e=>e.id===W);FIGHT.A.shut=0;FIGHT.tap(e.y,e.c)}"); g.wait_for_timeout(400); shot('worn3'); ok(t.js("()=>{const e=C.S.foes.find(e=>e.id===W);return $('fight').querySelector('.g-worn')?.innerText.includes(GEAR.itemName(e.wears))}"),f'{z}: a tap says what it is')
        t.js("()=>{uPrize.auto=0}")
        # he falls: it flies to you, and it is yours
        t.js("()=>{FIGHT.A.sel=null;FIGHT.act(R=>R.act(S=>{const e=S.foes.find(e=>e.id===W);window.IT=e.wears.id;FT.hit(S,S.me,e,9999)}))}"); g.wait_for_function("()=>F.tk.length>0",timeout=20000); shot('fly'); g.wait_for_function("()=>$('prize')?.classList.contains('s4')",timeout=30000); g.wait_for_timeout(300); shot('held'); t.js("()=>document.querySelector('#prize .pzb:not([hidden]) .go')?.click()"); idle(g); ok(t.js("()=>C.S.got.some(x=>x.k==='item'&&x.it.id===IT)"),f'{z}: it is his')
        # a boss who has something on him
        t.js("()=>{const b=C.S.foes.find(e=>e.hp>0),v=F.V.get(b.id);const n=FT.foe(C.S,'b_brute',C.S.top+1,C.S.col+3,{});n.wears=GEAR.drop(h,4,1,true);F.unit(FIGHT.unitOf(n),1);window.B=n.id}"); g.wait_for_function("()=>F.g.T.has('mon/b_brute')&&F.g.T.has(F.V.get(B)?.wear.ks[0])",timeout=60000); g.wait_for_timeout(700); shot('boss')
        E=[e for e in t.errs if '404' not in e]; ok(not E,f'{z}: no errors: '+' || '.join(E[:4]))
for z in ZS: go(z,*SIZES[z])
print(n,'checks',f'{len(bad)} failed' if bad else 'all well'); sys.exit(1 if bad else 0)
