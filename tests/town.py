"""The town of 10.0 in a real browser: made through the front door, played by a bot, closed in the middle of a fight, old drawers left alone. python3 tests/town.py [port 8120]"""
import sys,json,re; sys.path.insert(0,__file__.rsplit('/',2)[0]+'/studio/ten/tools')
import town; town.PORT=int(sys.argv[1]) if len(sys.argv)>1 else town.PORT; from town import Town
bad=[]; n=0
def ok(c,m):
    global n; n+=1
    if not c: bad.append(m); print('BAD',m)
OLD5=json.dumps({'heroes':[{'gen':5,'v':2,'hid':'s0oldchar01','name':'Ruth Scobie','cls':'reaver','lvl':44,'maxTier':16,'done':{'m45':16,'tide':1},'st':{'maps':210},'last':1766000000000},{'gen':5,'hid':'s0oldchar02','name':'Bess','cls':'pyre','lvl':12,'done':{'m9':1},'st':{'maps':20}}],'cur':0,'snd':False,'mus':False,'spd':2,'told':5,'at':5})
OLD4=json.dumps({'heroes':[{'gen':4,'hid':'s0oldchar03','name':'Tom Lusk','cls':'storm','lvl':30}],'cur':0,'at':1})
with Town(690,735) as t:
    t.g.close(); t.open("{'gravetide.save.v5':%s,'gravetide.save.v4':%s}"%(json.dumps(OLD5),json.dumps(OLD4))); g=t.g
    # the reset is said once, with the names, and the settings come along
    try: g.wait_for_function("()=>/9.5 is a new game/.test(document.getElementById('sheet').innerText)",timeout=20000)
    except Exception: pass
    ok('9.5 is a new game' in t.js("()=>$('sheet').innerText"),'the reset is said'); ok('Ruth Scobie' in t.js("()=>$('sheet').innerText"),'the old names are there'); t.shot('news'); t.tap('[data-a=newsgo]')
    ok(t.js("()=>DB.snd===false&&DB.spd===2"),'settings came along'); t.shot('create'); t.js("()=>acts.pickc('reaver')"); g.fill('#fnm','Hetty Owen'); g.keyboard.press('Enter'); g.wait_for_timeout(900); ok(t.js("()=>!!$('gopen')"),'how it began'); t.js("()=>acts.gdnext()"); g.wait_for_function("()=>/uhaul|grw/.test($('sheet').className)&&!$('ov').hidden",timeout=40000); g.wait_for_timeout(3000)
    ok(t.js("()=>h.name==='Hetty Owen'&&h.st.maps+h.st.deaths===1&&h.gen===10"),'the first map was played'); ok(t.js("()=>document.body.classList.contains('gh-post')"),'letters are not shown yet')
    # home, with every find looked at: worn, sold, kept
    for a in ('wear','keep','sell'):
        if t.js("()=>!!document.querySelector('.fdo')"): t.js("a=>document.querySelector(`.fdo [data-v=${a}]`)?.click()",a); g.wait_for_timeout(150)
    b=t.js("()=>[h.bag.length,h.dust,Object.values(acts._fs).filter(x=>x.st==='sell').length]"); t.js("()=>acts.done()"); g.wait_for_timeout(300); a=t.js("()=>[h.bag.length,h.dust]"); ok(a[0]==b[0]-b[2] and (a[1]>b[1])==(b[2]>0),f'sold when you leave {b} {a}')
    # twelve maps, taking what is offered; every part of the harbour is drawn after each
    for i in range(12):
        t.js("()=>{BOTO.won=1;const r=()=>{while(treePoints(h)>0){const q=GEAR.TREE.find(q=>GEAR.canTake(h,q.id));if(!q)break;h.tree.push(q.id);}for(const k of GEAR.cardsOf(h.cls,h.lvl))if(h.deck.length<GEAR.places(h.lvl)&&!h.deck.includes(k))h.deck.push(k);if(h.lvl>2&&!h.hand)hire(h,'bram');changed();save();};r();HB.open('slip');}")
        t.map(200); t.js("()=>{uSkip();if($('hnx'))acts.mnext();}"); g.wait_for_timeout(250); t.js("()=>{uSkip();acts._go?.();document.querySelector('.fs1.rg')?.click();const b=document.querySelector('.pick.rigs button');if(b)b.click();}"); g.wait_for_timeout(150); ok(not t.js("()=>!!h.pick"),'the rig was taken'); t.js("()=>acts.done()")
        for k in ('sea','post','market','ledger','sound'):
            if not t.js("k=>GUIDE.shut(k)",k): t.js("k=>HB.open(k)",k)
        for k in ('gear','skills','tree','hero','atlas'):   # each of the five really opens
            ok(t.js("k=>{town(k);return document.querySelector('#main .scr')?.dataset.k===k}",k),f'{k} opens')
    ok(t.js("()=>h.st.maps>=12&&h.picks>0"),'rigs were chosen'); ok(t.js("()=>['gear','skills','tree','sea','post','market','ledger'].every(k=>!GUIDE.shut(k))"),'everything is open after twelve maps')
    # the sea has gone back: it is shown once, and closing it leads to the harbour
    t.js("()=>town('atlas')"); g.wait_for_timeout(3600)
    if t.js("()=>!!document.querySelector('.rse')"): t.js("()=>acts.riseno()"); g.wait_for_timeout(300)
    ok(not t.js("()=>!!h.rose||!$('ov').hidden"),'the sea is shown once')
    # buying: shown first, then paid for
    t.js("()=>{h.dust=5000;h.market=null;HB.open('market')}"); t.tap('.wares .wr'); ok(t.js("()=>!!document.querySelector('.mkt1 .chg')"),'an item says what it changes before it is bought'); d=t.js("()=>[h.dust,h.bag.length]"); t.tap('[data-a=hbpay]'); e=t.js("()=>[h.dust,h.bag.length]"); ok(e[0]<d[0] and e[1]==d[1]+1,'bought')
    # the page is closed in the middle of a fight and opened again: the same fight, the same figures
    t.js("()=>{BOTO.hold=1;HB.open('slip');acts.hbhaul()}"); g.wait_for_function("()=>!!C",timeout=30000); t.js("()=>{const S=C.S;for(let i=0;i<9&&S.quiet;i++)BOTS.walkOn(S);if(!S.quiet)BOTS.BOT.think(S,{tries:3});pend();}"); f="()=>JSON.stringify([C.S.me.hp,C.S.me.y,C.S.me.c,C.S.turn,C.S.foes.map(e=>[e.k,e.hp,e.y,e.c]),C.S.hand.map(c=>c.id)])"; was=t.js(f); ok(t.js("()=>!!h.pending"),'the fight is written down')
    s=t.js("()=>Object.fromEntries(Object.keys(localStorage).map(k=>[k,localStorage.getItem(k)]))"); g.close(); t.open(); g=t.g; t.js("()=>{BOTO.hold=1}"); t.js("()=>acts.fplay(DB.cur)"); g.wait_for_function("()=>!!C",timeout=30000); ok(t.js(f)==was,'and taken up where it stood'); t.js("()=>acts.leave()") if t.js("()=>typeof FIGHT==='undefined'") else t.js("()=>{C.map.left=1;C.S.over='lost';finish(C)}"); g.wait_for_timeout(600); ok('You left the map' in t.js("()=>$('sheet').innerText"),'left, and said so')
    # the drawers of the old game are byte for byte what they were
    ok(t.js("()=>localStorage.getItem('gravetide.save.v5')")==OLD5,'the v5 drawer is untouched'); ok(t.js("()=>localStorage.getItem('gravetide.save.v4')")==OLD4,'the v4 drawer is untouched'); ok(t.js("()=>!!localStorage.getItem('gravetide.save.v10')"),'there is a v10 drawer')
    # a save cut to pieces is put aside, one with rubbish in it is mended
    t.js("()=>{save(1);const k='gravetide.save.v10',d=JSON.parse(localStorage.getItem(k));const x=d.heroes[0];x.gear='q';x.bag=[1,null,{b:999}];x.deck=[5];x.charts={};x.pending={a:1};x.tree=['a'];localStorage.setItem(k,JSON.stringify(d));sessionStorage.keep=1;}"); t.js("()=>{addEventListener('pagehide',e=>e.stopImmediatePropagation(),true);save=()=>{};}"); g.close(); t.open(); g=t.g; ok(t.js("()=>DB.heroes[0]?.name==='Hetty Owen'&&DB.heroes[0].lvl>3"),'a broken save keeps its character'); t.js("()=>acts.fplay(0)"); g.wait_for_timeout(500); ok(not t.js("()=>$('town').hidden"),'and it can be played')
    # nothing sticks out at the sides, on any screen, on a phone
    g.set_viewport_size({'width':390,'height':844}); t.js("()=>{h.st.maps=40;st=0}"); 
    for k in ('slip','sea','post','market','ledger','sound'): t.js("k=>HB.open(k)",k); g.wait_for_timeout(120); ok(t.js("()=>document.documentElement.scrollWidth<=innerWidth"),'width '+k)
    E=[e for e in t.errs if '404' not in e]; ok(not E,'no errors: '+' || '.join(E[:4]))
print(n,'checks',f'{len(bad)} failed' if bad else 'all well'); sys.exit(1 if bad else 0)
