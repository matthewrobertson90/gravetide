"""What you are given: every Named thing, blend and find fits the stage on every screen; a tap never takes it by accident; the pack opens in a fight, shows what is true and changes nothing; a great stone, a level and a set of letters use the same stage; the end of a map lays everything out in view; the opening waits. python3 tests/prize.py   Port 8219, or GP."""
import sys,os; G=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0,G+'/studio/ten/tools')
import town; town.PORT=int(os.environ.get('GP','8219')); from town import Town
bad=n=0
def ok(c,m):
    global bad,n; n+=1
    if not c: bad+=1; print('BAD ',m)
SIZES=((690,735),(690,600),(390,844),(390,664),(820,1180),(1280,720),(844,390))
HERO="h.lvl=40;h.st.maps=60;h.maxTier=12;h.sea=12;h.hired={bram:1};h.hand='bram';h.gd={v:10,r:{},d:{},off:1};h.deck=GEAR.cardsOf(h.cls,40).slice(0,6);for(const s of Object.keys(GEAR.SLOT))h.gear[s]=GEAR.found(h.cls,8,{kind:GEAR.KIND(s)});for(let i=0;i<9;i++){const q=GEAR.TREE.find(q=>GEAR.canTake(h,q.id));if(q)h.tree.push(q.id)}"
FIT="""()=>{const N=Object.values(GEAR.NAMED).length,R=()=>GEAR.named(Math.floor(Math.random()*N),16),L=[...Array.from({length:N},(_,i)=>GEAR.named(i,16)),...Array.from({length:60},(_,i)=>GEAR.found(h.cls,12,{h:i%4?0:1}))],bad=[];for(const it of L){it.id??=Math.random();uPrize.show(uPrize.item(it));const e=$('prize');e.classList.add('meas');const x=e.querySelector('.pzt'),b=e.querySelector('.pzb').getBoundingClientRect(),q=e.querySelector('.pza').getBoundingClientRect();if(x.scrollHeight>x.clientHeight+1||q.top<-2||b.bottom>innerHeight||e.scrollWidth>innerWidth)bad.push(GEAR.itemName(it))}for(let i=0;i<GEAR.KEPT_.length;i++){uPrize.show(uPrize.item(GEAR.kept(i,16)));const e=$('keptm');e.className='r4 s1 s2 s3 s4 s5';if(e.querySelector('.big3').getBoundingClientRect().top<0||[...e.querySelectorAll('.kr')].pop().getBoundingClientRect().bottom>e.querySelector('.go').getBoundingClientRect().top)bad.push(GEAR.KEPT_[i].n);uPrize.kill()}return bad}"""
END="""([n,won])=>{uSkip();if(!$('ov').hidden)shut();h.xp=0;h.pick=null;const M=EG.build(h,{chart:{id:7,cid:'m4',t:1,r:0,m:[],aim:null}}),R=new Run(h,M);C=R;for(let i=0;i<n;i++)R.S.got.push({k:'item',it:i?GEAR.found(h.cls,3,{h:i%3==2?1:0}):GEAR.named(3,9),sh:1});R.S.got.push({k:'ember',c:'flux',n:2});R.S.over=won?'won':'lost';R.S.kills=12;finish(R)}"""
with Town(690,735,bot=False) as t:
    g=t.g; t.new('reaver',HERO); g.emulate_media(reduced_motion='reduce')
    for w,hh in SIZES:
        g.set_viewport_size({'width':w,'height':hh}); g.wait_for_timeout(150); r=t.js(FIT); ok(not r,f'{w}x{hh}: does not fit: {r[:5]}')
        for k in (0,1,3,8):
            t.js(END,[k,k%2]); g.wait_for_timeout(350); t.js("()=>{uGrw&&uGrw.skip()}"); g.wait_for_timeout(60); t.js("()=>acts._hurry?.()"); g.wait_for_timeout(120)
            r=t.js("()=>{const S=document.querySelector('.hw'),b=document.querySelector('.hbrt');return b&&[S.scrollHeight-S.clientHeight,[...b.querySelectorAll('.hl1,.hl2')].filter(e=>!e.classList.contains('sh')).length,$('hnx').hidden,b.querySelectorAll('.hl1,.hl2.th-low').length]}"); ok(r and r[0]<2 and not r[1] and not r[2] and r[3]==k,f'{w}x{hh}: {k} finds laid out {r}')
            t.js("()=>acts.mnext()"); ok(t.js("()=>!!document.querySelector('.endr [data-a=done],.endr [data-v=rig]')&&!$('sheet').classList.contains('grw')"),f'{w}x{hh}: Next goes to where he decides'); t.js("()=>{h.pick=null;h.bag.length=0;shut()}")
    g.emulate_media(reduced_motion='no-preference'); g.set_viewport_size({'width':690,'height':735})
    # hammering does not take it, the button does
    t.js("()=>{window.D=0;uPrize.show(uPrize.item(GEAR.named(3,9)),{done:()=>D++})}"); g.wait_for_timeout(120)
    for _ in range(5): g.mouse.click(345,300); g.wait_for_timeout(60)
    ok(t.js("()=>D===0&&uPrize.up()&&$('prize').classList.contains('s4')"),'five taps bring all of it and take nothing'); g.wait_for_timeout(350); g.locator('#prize .go').click(); g.wait_for_timeout(700); ok(t.js("()=>D===1&&!$('prize')"),'the button takes it, once')
    t.js("()=>{D=0;uLevelMoment({from:20,to:21,opens:[]},()=>D++)}"); g.wait_for_timeout(6000); ok(t.js("()=>D===1&&!$('prize')"),'a level that opened nothing goes by itself')
    t.js("()=>{D=0;uLevelMoment({from:20,to:21,opens:[{k:'card',id:h.deck[0],n:'A card',d:'x',lv:21}]},()=>D++)}"); g.wait_for_timeout(6000); ok(t.js("()=>D===0&&uPrize.up()"),'one that opened a card waits'); t.js("()=>uPrize.kill()")
    # several levels at once are one moment
    t.js("()=>{D=0;window.N1=0;const s0=uPrize.show;uPrize.show=(q,o)=>{N1++;s0(q,o)};window.S0=s0}")
    # the end: nothing was held up on the way. The best is held up once, whatever else there is; it is worn from there; a tap puts down the rest but not that one
    BAG="""([n,named])=>{uSkip();if(!$('ov').hidden)shut();h.pick=null;h.bag.length=0;N1=0;const M=EG.build(h,{chart:{id:7,cid:'m4',t:1,r:0,m:[],aim:null}}),R=new Run(h,M);C=R;const old=h.gear.weapon;h.gear.weapon=GEAR.found(h.cls,2,{kind:'weapon'});changed();for(let i=0;i<n;i++)R.S.got.push({k:'item',it:i?GEAR.found(h.cls,3,{h:i%3==2?1:0,kind:i%3==2?undefined:'ring'}):GEAR.found(h.cls,12,{kind:'weapon'})});if(named)R.S.got.push({k:'item',it:GEAR.named(3,9)});for(const g of R.S.got)if(g.it)g.it.id=nextId();R.S.over='won';R.S.kills=1;window.T1=performance.now();finish(R)}"""
    for n,named,tap in ((3,0,0),(10,0,0),(10,0,1),(4,1,0)):
        t.js(BAG,[n,named])
        if tap: g.wait_for_function("()=>{if(!document.querySelector('.hl2.sh')||uPrize.up())return false;document.querySelector('#sheet .hw h1').click();return true}",timeout=30000)
        g.wait_for_function("()=>uPrize.up()&&$('prize')?.classList.contains('s4')&&!$('prize').classList.contains('lvl')",timeout=60000); t1=t.js("()=>performance.now()-T1"); print('  held up after',round(t1/1000,1),'s with',n,'finds','and a Named one' if named else '','tapped' if tap else '')
        ok(t.js("()=>[...document.querySelectorAll('.hl1:not(.due),.hl2')].every(e=>e.classList.contains('sh'))"),f'{n} finds: the rest lies there before the best is held up'); ok(t.js("()=>$('prize').querySelector('h2').textContent===[...document.querySelectorAll('.hl1 b')][0].textContent"),f'{n} finds: it is the first of them')
        if not named: ok('Strength' in t.js("()=>$('prize').innerText"),'and it says what it does for him')
        g.wait_for_timeout(350); g.locator('#prize .go').click(); g.wait_for_function("()=>!$('hnx').hidden&&!!document.querySelector('.hbrt')&&!uPrize.up()",timeout=30000); ok(t.js("()=>N1")==1,f'{n} finds: one is held up, not more: '+str(t.js("()=>N1"))); ok(t.js("()=>[...document.querySelectorAll('.hl1,.hl2')].every(e=>e.classList.contains('sh'))"),f'{n} finds: all of them lie there'); w=t.js("()=>h.gear.weapon.t"); ok(named or w==12,f'{n} finds: Wear it now has put it on'); t.js("()=>acts.mnext()"); named or ok(t.js("()=>/Worn/.test($('sheet').querySelector('.fdo')?.innerText||'')"),'and the next page knows'); t.js("()=>{h.pick=null;shut()}")
    t.js("()=>{N1=0;uSkip();if(!$('ov').hidden)shut();h.lvl=30;h.xp=0;const M=EG.build(h,{chart:{id:7,cid:'m4',t:1,r:0,m:[],aim:null}}),R=new Run(h,M);C=R;R.S.over='won';h.xp=0;const g0=gainXp;const r0=GEAR.xpOf;GEAR.xpOf=()=>GEAR.need(30)+GEAR.need(31)+GEAR.need(32)+9;finish(R);GEAR.xpOf=r0}"); g.wait_for_function("()=>$('prize')?.classList.contains('s4')",timeout=60000); ok(t.js("()=>N1===1&&/Level 3[2-9]/.test($('prize').innerText)&&/Up from level 30/.test($('prize').innerText)"),'three levels at once are one moment: '+t.js("()=>$('prize').innerText.slice(0,60)")); t.js("()=>{uPrize.show=S0;uSkip();h.pick=null;if(!$('ov').hidden)shut();delete h.news;h.lvl=40}")
    # the pack, in a fight
    t.js("()=>{const M=EG.build(h,{chart:{id:7,cid:'m4',t:1,r:0,m:[],aim:null}});M.aim=null;M.seed=5;M.soul=null;mapGo(M)}"); g.wait_for_function("()=>C&&!$('fight').hidden&&F&&F.g&&!F.open&&!FIGHT.A.busy",timeout=90000)
    t.js("()=>{C.S.got.push({k:'item',it:GEAR.found(h.cls,6,{h:0})},{k:'salt',n:41});FIGHT.act(()=>1)}"); g.wait_for_function("()=>!FIGHT.A.busy",timeout=30000)
    was="()=>JSON.stringify([h.gear,h.hgear,h.tree,h.deck,h.rigs,h.bag.length,h.dust,C.S.me,C.S.turn])"; a=t.js(was); g.locator('.g-pack').click(); g.wait_for_timeout(300); ok('41' in t.js("()=>document.querySelector('.pks').innerText") and t.js("()=>document.querySelectorAll('.pki').length")==1,'one find and 41 salt')
    ok(t.js("()=>F.nap===1"),'the fight stands still')
    for k,q in (('gear','.doll .it'),('skills','.kd'),('tree','canvas')):
        g.locator(f'#pack [data-a=pktab][data-v={k}]').click(); g.wait_for_timeout(400); ok(t.js("q=>document.querySelectorAll('#pack '+q).length>0",q),k+' is there')
        if k!='tree': g.locator('#pack '+q).first.click(); g.wait_for_timeout(300); ok(t.js("()=>!$('ov').hidden&&!$('sheet').querySelector('.foot,[data-a=takeoff],[data-a=sell1],[data-a=ibench],[data-a=cswap],[data-a=rigin]')"),k+': read, not changed'); t.js("()=>shut()"); g.wait_for_timeout(200)
        else: t.js("()=>{const i=GEAR.TREE.find(q=>GEAR.canTake({...h,bonusPts:9},q.id)).id;UT.choose(i);UT.take([i]);acts.talloc()}"); ok(t.js("()=>!document.querySelector('#pack .tf,#pack [data-a=respec]')"),'nothing to take on the tree')
        ok(t.js("()=>[...document.querySelectorAll('#pack *')].every(e=>!/undefined|NaN/.test(e.textContent))"),k+': words')
    g.keyboard.press('Escape'); g.wait_for_timeout(200); ok(t.js("()=>!$('pack')&&!F.nap"),'Escape puts it away'); ok(t.js(was)==a,'and nothing has changed')
    # what the pack says the map still pays is what it pays
    r=t.js("()=>{const s=uPack.salt(C),w=Math.round(GEAR.salt(C.map.tier,C.dn,h.lvl)*(C.map.pay??1));C.S.over='won';const o=C.spoils().salt;C.S.over=null;return [s+w,o]}"); ok(r[0]==r[1],f'the salt it promises is what is paid {r}')
    # a great stone uses the stage, and after it the tree can be used
    t.js("()=>{C.map.left=1;C.S.over='lost';FIGHT.over(0)}"); g.wait_for_function("()=>!$('ov').hidden",timeout=30000); t.js("()=>{uSkip();acts._go?.();h.pick=null;shut();h.tree=[h.tree[0]];changed();town('tree')}"); g.wait_for_timeout(500)
    t.js("()=>{let b=null;for(const q of GEAR.TREE.filter(q=>q.k==='great')){const p=UT.route(q.id);if(p.length&&(!b||p.length<b.length))b=p}UT.take(b)}"); g.wait_for_function("()=>$('prize')?.classList.contains('s4')",timeout=60000); ok('great stone' in t.js("()=>$('prize').innerText"),'a great stone is held up'); g.wait_for_timeout(400); g.locator('#prize .go').click(); g.wait_for_timeout(1800); ok(t.js("()=>!UT.state().anim&&!$('prize')"),'and then it is lit')
    # what is next: the end of a map and the harbour say the same, although the chart for it is not in the case yet
    t.js("()=>{h.st.maps=9;h.sea=h.maxTier=6;h.done={m0:6,m1:6,m3:6};h.charts=[EG.mk('m0',2)];h.log=[];save();shut();const M=EG.build(h,{chart:{id:7,cid:'m4',t:6,r:0,m:[],aim:null}});M.aim=null;M.soul=null;mapGo(M)}"); g.wait_for_function("()=>C&&!$('fight').hidden&&F&&!F.open&&!FIGHT.A.busy",timeout=90000); t.js("()=>{C.map.left=1;C.S.over='lost';FIGHT.over(0)}"); g.wait_for_function("()=>!$('ov').hidden",timeout=30000)
    for i in range(20):
        if t.js("()=>!!document.querySelector('.nxg')"): break
        t.js("()=>{uSkip();acts._go?.()}"); g.wait_for_timeout(300)
    a=t.js("()=>document.querySelector('.nxg')?.innerText.replace(/^Next\\s*/i,'')"); b=t.js("()=>{h.pick=null;shut();HB.open('slip');return uGoal(h).say}"); ok(a and a.strip()==b,f'the end of the map says {a}, the harbour {b}')
    # the one he hunted falls, and he opens his pack in the same moment: the thing waits until he has closed it, and is still held up
    t.js("()=>{h.sea=h.maxTier=8;h.st.maps=30;h.pending=null;h.log=[];OPEN.hunt(h);mapGo(OPEN.go(h,'marsh'))}"); g.wait_for_function("()=>C&&!$('fight').hidden&&F&&!F.open&&!FIGHT.A.busy",timeout=90000)
    t.js("()=>FIGHT.act(R=>{const S=R.S,p=R.w.packs.find(p=>p.kind===6);for(const m of p.mem)for(const w of [m.wears&&{k:'item',it:m.wears},m.carry])if(w){S.got.push(w);S.ev.push({t:'loot',what:w,y:S.me.y-1,c:S.me.c})}S.foes=S.foes.filter(e=>e.pk!==p.i);S.ps[p.i]=2;OPEN.after(R);return 1})"); g.wait_for_function("()=>!FIGHT.A.busy",timeout=30000); t.js("()=>uPack.open('found')"); g.wait_for_timeout(2000)
    a=t.js("()=>[!uPrize.up(),uPack.up(),uPack.things(C).length]"); ok(a==[True,True,1],f'nothing over the open pack, and the thing is in it {a}'); t.js("()=>uPack.shut()"); g.wait_for_function("()=>uPrize.up()",timeout=15000); ok(t.js("()=>uPack.things(C).length")==1,'held up once he has closed it, and it counts once'); t.js("()=>{uPrize.kill();C.S.over='home';FIGHT.over(0)}"); g.wait_for_timeout(1500); t.js("()=>{uSkip();shut()}")
    # the opening waits on every picture
    t.js("()=>{window.O=0;DB.gdone=0;const m=mapGo;guideStart(h)}"); g.wait_for_timeout(6500); ok(t.js("()=>$('gopen')?.dataset.i")=='0','the first picture stays')
    for i in range(1,4): g.locator('#gopen .go').click(); g.wait_for_timeout(500); ok(t.js("()=>$('gopen')?.dataset.i")==str(i),f'picture {i+1}')
    g.locator('#gopen .go').click(); g.wait_for_timeout(700); ok(t.js("()=>!$('gopen')"),'and then out')
    E=[e for e in t.errs if '404' not in e]; ok(not E,'no errors: '+' || '.join(E[:4]))
print(n,'checks',f'{bad} failed' if bad else 'all well'); sys.exit(1 if bad else 0)
