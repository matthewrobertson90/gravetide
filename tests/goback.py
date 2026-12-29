"""Back on a phone or in the browser: what is held or half given is let go of first, then what lies on top is closed, then one page up. With the real history of a page. python3 tests/goback.py [pictures folder]   Port 8219, or GP."""
import sys,os
G=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0,G+'/studio/ten/tools')
import town; town.PORT=int(os.environ.get('GP','8219')); from town import Town
OUT=sys.argv[1] if len(sys.argv)>1 else ''
bad=n=0
def ok(c,m):
    global bad,n
    n+=1
    if not c: bad+=1; print('BAD ',m)
SEE="()=>({sel:FIGHT.A.sel?.t||'',kind:!!FIGHT.A.kind,ask:!document.querySelector('#fight .g-ask')?.hidden,ov:!$('ov').hidden,fight:!$('fight').hidden,town:!$('town').hidden,at:HB.S?.at,dr:!!HB.S?.dr,tab,title:!!$('start')&&!$('start').hidden,txt:($('ov').hidden?document.querySelector('#fight .g-ask')?.innerText:$('sheet').innerText)||''})"
with Town(690,735,bot=False) as t:
    g=t.g; t.new('binder',"h.lvl=20;h.st.maps=60;h.maxTier=9;h.sea=9;h.cp=2;h.cards0=[];h.gd={v:10,off:1,r:{},d:{}};h.deck=[...GEAR.STARTDECK[h.cls]];for(const k of ['case','hand','market','ember','post','shore','rack','sea','hooks','sound','ledger'])(h.gd.t??={})[k]=1;")
    g.evaluate("()=>{uSkip();if(!$('ov').hidden)shut()}")
    back=lambda: (g.evaluate("()=>{history.back()}"),g.wait_for_timeout(450),g.evaluate(SEE))[2]
    see=lambda: g.evaluate(SEE)
    def shot(k):
        if OUT: g.screenshot(path=f'{OUT}/goback_{k}.png')
    # ---- in the harbour: the market, a sheet over it, another tab
    # a real tap first, so that the browser takes him for somebody who is here
    g.mouse.click(345,4); g.wait_for_timeout(300)
    def go(js): g.evaluate("js=>{const b=document.createElement('button');b.id='tst';b.style.cssText='position:fixed;left:0;top:0;width:30px;height:30px;z-index:99999';b.onclick=()=>{b.remove();new Function(js)()};document.body.append(b)}",js); g.mouse.click(12,12); g.wait_for_timeout(500)
    go("HB.open('market')"); v=see(); ok(v['at']=='market',f'the market is open: {v}'); shot('market')
    v=back(); ok(v['town'] and v['at']=='slip' and not v['title'],f'from the market one page up, to Set out: {v}')
    go("HB.open('market')"); go("acts.menu()"); v=see(); ok(v['ov'],f'a sheet over the market: {v}'); v=back(); ok(not v['ov'] and v['at']=='market',f'the sheet goes, the market stays: {v}'); v=back(); ok(v['at']=='slip' and not v['title'],f'then Set out: {v}')
    # a sheet closed by its own button leaves a place too many in the history: Back must not use it up on something else
    go("HB.open('market')"); go("acts.menu()"); go("shut()"); v=back(); ok(v['at']=='slip' and v['town'] and not v['title'],f'market, a sheet closed by hand, Back: {v}')
    go("town('skills')"); v=back(); ok(v['tab']=='atlas' and not v['title'],f'Skills, Back: {v}')
    # ---- practice
    g.evaluate("()=>{const M=practice(h,6);M.seed=11;mapGo(M)}"); idle="()=>C&&!$('fight').hidden&&F&&F.g&&!F.open&&!FIGHT.A.busy&&F.pre.length<1"; g.wait_for_function(idle,timeout=90000)
    for _ in range(40):
        if not g.evaluate("()=>C.S.quiet"): break
        g.evaluate("()=>{const b=document.querySelector('#fight .g-on')||document.querySelector('#fight .g-end');b.click()}"); g.wait_for_timeout(700); g.evaluate("()=>F.hurry()"); g.wait_for_function(idle,timeout=60000)
    ok(not g.evaluate("()=>C.S.quiet"),'a fight is on')
    g.evaluate("()=>{const S=C.S;S.me.hp=S.me.max=9999;for(const e of S.foes)e.hp=e.max=9999;if(!S.pals.length)S.pals.push({id:'p9',side:'us',pal:1,k:'nan',n:'Nan',y:S.me.y,c:S.me.c?S.me.c-1:1,s:1,hp:99,max:99,g:0,st:{},f:[-1,0],int:null,oaths:[]});C._a=null;C.n++;FIGHT.paint();FIGHT.hand()}"); g.wait_for_timeout(600)
    g.mouse.click(345,300); g.wait_for_timeout(400); g.evaluate("()=>{FIGHT.back()}")
    # a card in the hand
    u=g.evaluate("()=>C.S.hand[0].u"); b=g.locator(f'.g-card[data-u="{u}"]').bounding_box(); g.mouse.click(b['x']+b['width']/2,b['y']+b['height']/2); g.wait_for_timeout(500); v=see(); ok(v['sel']=='card',f'a card is held: {v}'); shot('held')
    v=back(); ok(v['sel']=='' and not v['ov'] and not v['ask'] and v['fight'],f'Back puts the card down and opens nothing: {v}')
    # an order half given
    go("FIGHT.A.sel={t:'pal',id:C.S.pals[0].id};FIGHT.paint()"); ok(see()['sel']=='pal','somebody is chosen for an order'); v=back(); ok(v['sel']=='' and not v['ov'] and not v['ask'],f'Back lets go of the order: {v}')
    # Move open, and the question of End turn
    go("FIGHT.A.kind='move';FIGHT.A.kindN=C.n;FIGHT.paint()"); v=back(); ok(not v['kind'] and not v['ov'],f'Back closes Move: {v}')
    # nothing held: the menu; Back again: it goes, and the fight is still there, as often as you like
    for i in range(3): v=back(); ok(v['ov'] and v['fight'],f'nothing held, {i}: the menu {v}'); ok('Stop practising' in v['txt'] and 'this map' not in v['txt'],f"the menu speaks of practice: {v['txt'][:200]}"); v=back(); ok(not v['ov'] and v['fight'],f'and it closes, {i}: {v}')
    # the question of the fight itself
    g.locator('#fight .g-menu').click(); g.wait_for_timeout(500); v=see(); w=v['txt']; ok(('Stop practising' in w) and not any(x in w for x in ('map is lost','salt and experience','Leave the map','Leave this map')),f'leaving practice in its own words: {w[:200]}'); shot('practice'); v=back(); ok(not v['ov'] and not v['ask'] and v['fight'],f'Back takes the question away: {v}')
    g.keyboard.press('Escape'); g.wait_for_timeout(300)
    # stopping
    g.evaluate("()=>{if(!$('ov').hidden)shut();document.querySelector('#fight .g-ask').hidden=true;FIGHT.press?.('x');acts.leave()}"); g.wait_for_function("()=>!$('town').hidden",timeout=20000); g.wait_for_timeout(600); w=see()['txt']; ok('You stopped' in w and 'Nothing was lost' in w,f'after it: {w[:160]}')
    for x in t.errs[:4]: bad+=1; print('  ERR',str(x)[:400])
print(f'{n} looked at,','%d BAD'%bad if bad else 'all well'); sys.exit(1 if bad else 0)
