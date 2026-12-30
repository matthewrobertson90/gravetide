"""The encyclopaedia opened from the game, in a real browser: every small book in the town leads to the entry it stands beside, closing it leaves everything as it was, a fight that waits is not touched, and it works from a folder called /gravetide/ with nothing else to reach. python3 tests/book.py [port 8120]"""
import sys,functools,http.server; sys.path.insert(0,__file__.rsplit('/',2)[0]+'/studio/ten/tools')
import town; town.PORT=int(sys.argv[1]) if len(sys.argv)>1 else town.PORT
G=town.G; Q0=town.Q
class Sub(Q0):  # as on GitHub Pages: the game lies one folder down, and above it there is nothing
    def do_GET(s):
        if s.path=='/bots.js': return super().do_GET()  # the bot is the test's own
        if not s.path.startswith('/gravetide/'): s.send_error(404); return
        s.path=s.path[10:]; super().do_GET()
town.Q=Sub; bad=[]; n=0
def ok(c,m):
    global n; n+=1
    if not c: bad.append(m); print('BAD',m)
SET="""h.lvl=22;h.st.maps=40;h.maxTier=9;h.sea=9;h.dust=5000;for(let i=0;i<27;i++)h.done['m'+i]=Math.floor(i/3)+1;h.deck=GEAR.cardsOf(h.cls,22).slice(0,6);for(const k of Object.keys(RIGS).slice(0,14))h.rigbag[k]=1;h.bag.push(GEAR.found(h.cls,9,{}),GEAR.named(3,9),GEAR.kept(2,16),GEAR.found(h.cls,5,{h:1}));h.letters={l1:1};h.ledger.b={0:3};h.hand='bram';h.hired={bram:1};"""
class T(town.Town):
    def open(s,store=None):
        s.g=g=s.c.new_page(); g.on('pageerror',lambda e: s.errs.append('page: '+str(e)[:300])); g.on('response',lambda r: r.status>399 and s.errs.append(f'{r.status} {r.url}'))
        g.goto(f'http://127.0.0.1:{town.PORT}/gravetide/index.html'); g.wait_for_function("()=>typeof FRONT!=='undefined'&&$('load').hidden",timeout=60000); g.evaluate(town.BOT,{'tries':4})
with T(690,735) as t:
    g=t.g; t.js("()=>{STORY.next=()=>null}"); t.new('reaver',SET); fr=lambda: next(f for f in g.frames if '/wiki/' in f.url)
    HERE="()=>JSON.stringify([tab,$('ov').hidden,$('sheet').className,$('sheet').scrollTop,$('kwt').hidden,!!document.querySelector('.hbx'),HB.S.at,HB.S.sel,$('main').innerText.length,$('main').scrollTop,!!h.pending,$('fight').hidden])"
    def go(sel,want,how='x'):
        was=t.js(HERE); g.locator(sel).first.click(timeout=5000); g.wait_for_function("()=>document.querySelector('#book iframe.on')",timeout=20000); g.wait_for_timeout(150); at=fr().evaluate("()=>[location.hash,document.querySelector('#view h1')?.textContent]"); ok(want in at[0] and at[1]!='Not in the book',f'{sel} leads to {at}, not {want}')
        if how=='back': g.go_back()
        elif how=='esc': g.keyboard.press('Escape')
        elif how=='in': fr().evaluate("()=>dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))")
        else: g.locator('#book .k-x').click()
        g.wait_for_timeout(120); ok(t.js("()=>!uWikiUp()"),'closed by '+how); now=t.js(HERE); ok(now==was,f'{sel}: as it was. {was} {now}')
    t.js("()=>{town('skills');acts.cardo(1)}"); go('#sheet .cxh .wkb','#card/'+t.js("()=>uDeckIds()[1]"),'back'); go('#sheet .cxh .wkb','#card/','esc'); go('#sheet .cxh .wkb','#card/','in')
    g.locator('#sheet .kw').first.click(); go('#kwt [data-a=wiki]','#','back'); t.js("()=>{uUnkw();acts.ctab('rigs');acts.rigk(document.querySelector('#sheet .rwx button:not(:disabled)').dataset.v)}"); go('#sheet .rwx.cur [data-a=wiki]','#rig/')
    t.js("()=>acts.rigbox()"); go('#sheet .wkb','#rig/'); t.js("()=>shut()")
    for i,k in enumerate(('base/','named/3','kept/2','hbase/')): t.js("i=>acts.item(h.bag[i].id)",i); go('#sheet .ith .wkb','#'+k); t.js("()=>shut()")
    t.js("()=>{town('gear');acts.gpage('hand')}"); go('.hnd .wkb','#hand/bram'); t.js("()=>acts.embers()"); go('#sheet .wkb','#ember/'); t.js("()=>shut()")
    t.js("()=>{HB.S.sel='m18';HB.open('sea')}"); g.wait_for_timeout(500); go('.locd .wkb','#place/m18'); t.js("()=>{HB.S.sel=null;HB.S.lg='b';HB.open('ledger')}"); go('.fig .wkb','#boss/b_crab'); t.js("()=>acts.hbread('l1')"); go('.hbx .wkb','#letter/l1','esc'); t.js("()=>acts.hbx()"); g.wait_for_timeout(250)
    t.js("()=>{h.market=null;HB.open('market');acts.hbbuy(0)}"); go('.mkt1 .wkb','#base/'); t.js("()=>{h.hb={way:1};HB.open('slip');acts.shrat('A')}"); go('.ost .wkb','#spot/'); t.js("()=>{h.hb={};town('atlas');acts.menu()}"); go('#sheet [data-a=wiki]','#home'); t.js("()=>shut()")
    # turning pages inside leaves the way back alone
    t.js("()=>uWiki('card','stand')"); g.wait_for_timeout(200); f=fr(); a=t.js("()=>history.length")
    for q in ('#cards','#home','#foes'): f.evaluate("q=>{const a=document.createElement('a');a.href=q;document.body.append(a);a.click();a.remove()}",q); g.wait_for_timeout(60)
    ok(f.evaluate("()=>location.hash")=='#foes' and t.js("()=>history.length")==a,'pages turn without filling the history'); f.evaluate("()=>document.getElementById('bk').click()"); g.wait_for_timeout(80); ok(f.evaluate("()=>location.hash")=='#home','Back inside the book'); t.js("()=>uWikiShut()")
    # every name the game may ask for has an entry
    L=t.js("()=>{const o=[];for(const k in FOES)o.push(['foe',k]);for(const k in PROPS)o.push(['foe',k]);for(const k in GROUND)o.push(['ground',k]);for(const k in ORDERS)o.push(['order',k]);for(const k of SHORE.LANDK)o.push(['land',k]);for(const q of SHORE.COMPANY)o.push(['pack',q.n]);for(const k in BOSS)o.push(['foe',k],['boss',k]);BOSSES.forEach((b,i)=>o.push(['boss',i]));for(const k in U_KW)o.push(['word',k]);for(const k in RIGS)o.push(['rig',k]);for(const k in CARDS)o.push(['card',k]);for(const m of CHARTMODS)o.push(['danger',m.id]);for(const a of ATLAS)o.push(['place',a.id]);for(const l of LURES)o.push(['lure',l.id]);for(const p in OPEN.PLACES)for(const k in OPEN.all(p))o.push(['spot',p+'.'+k]);for(const n of GEAR.TREE)if(n.r)o.push(n.cross?['cross',n.cross]:['stone',n.r]);for(const k of ['card','rig','danger','lure','place','foe','boss','item','word','hand','stone','letter','power'])o.push([k,'']);o.push(['word','rough'],['word','lure'],['down','']);return o.map(q=>[q.join(' '),uWikiAt(...q)])}")
    miss=f.evaluate("L=>L.filter(([n,a])=>!BOOK.some(b=>b[0]===a)&&!(a.endsWith('/')&&KINDS[a.slice(0,-1)]?.list))",L); ok(not miss,f'no entry for {miss[:9]}'); n+=len(L)
    # over a fight: nothing in it moves, no key reaches it, and it is still there afterwards
    t.js("()=>{BOTO.hold=1;HB.open('slip');acts.hbhaul()}"); g.wait_for_function("()=>!!C",timeout=30000); t.js("()=>{for(let i=0;i<9&&C.S.quiet;i++)BOTS.walkOn(C.S);pend()}"); st="()=>JSON.stringify([C.S.me,C.S.turn,C.S.hand,C.S.foes,h.pending!=null])"; was=t.js(st)
    t.js("()=>uWiki('foe',C.S.foes[0].k)"); g.wait_for_timeout(400); ok('/' in fr().evaluate("()=>location.hash"),'a monster from the fight'); [g.keyboard.press(k) for k in ('e','1',' ','Enter')]; t.js("()=>{if(!uWikiUp())uWiki()}"); g.keyboard.press('Escape'); g.wait_for_timeout(150); ok(t.js(st)==was and t.js("()=>!$('fight').hidden&&$('ov').hidden"),'the fight stands as it stood')
    t.js("()=>uWiki('word','burn')"); g.reload(); g.wait_for_function("()=>typeof FRONT!=='undefined'&&$('load').hidden",timeout=60000); ok(t.js("()=>!!DB.heroes[0].pending"),'a page closed with the book open keeps the fight')
    E=[e for e in t.errs if 'favicon' not in e]; ok(not E,'no errors: '+' || '.join(E[:4]))
print(n,'checks',f'{len(bad)} failed' if bad else 'all well'); sys.exit(1 if bad else 0)
