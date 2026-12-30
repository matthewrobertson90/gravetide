"""The tree of 15.0 on the screen: python3 tests/tree15.py [folder for pictures] [sizes].  GP=PORT. What a new character sees first, every stone under a finger, names and stones that lie on each other, the choice of three, the note for whoever is from before, a crossing taken and working shown."""
import sys,os,json; G=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0,G+'/studio/ten/tools')
import town; town.PORT=int(os.environ.get('GP',8361)); from town import Town
OUT=sys.argv[1] if len(sys.argv)>1 else ''; S={'fold':(690,735),'bars':(690,600),'phone':(390,844),'tab':(820,1180),'wide':(1280,720),'land':(844,390)}; Z=sys.argv[2].split(',') if len(sys.argv)>2 else list(S); n=bad=0
OUT and os.makedirs(OUT,exist_ok=True)
def ok(c,m):
    global n,bad; n+=1
    if not c: bad+=1; print('BAD',m)
OFF="h.st.maps=3;h.sea=2;h.gd={v:10,r:{},d:%s,off:1};"
# boxes of all that is written on the tree, against each other and against the great stones and what can be taken now
OVER="""()=>{const v=UT.view(),B=v.names,o=[];for(let i=0;i<B.length;i++)for(let j=i+1;j<B.length;j++){const a=B[i],b=B[j];if(a.x0<b.x1-3&&a.x1>b.x0+3&&a.y0<b.y1-3&&a.y1>b.y0+3)o.push(a.t+' / '+b.t)}return o}"""
with Town(690,735,bot=False) as t:
    g=t.g
    def shot(m): OUT and g.screenshot(path=f'{OUT}/{m}.png')
    def rid():
        for _ in range(8):
            g.wait_for_timeout(900)
            if not t.js("()=>uPrize.up()&&(document.querySelector('#prize button')?.click(),1)"): break
    def go(cls,more,z,wait=250): g.set_viewport_size({'width':S[z][0],'height':S[z][1]}); t.new(cls,more); t.js("()=>town('tree')"); g.wait_for_timeout(wait)
    for i,z in enumerate(Z):
        cls=['reaver','pyre','storm','stalker','binder'][i%5]
        # the choice of three: by itself once, on every size without scrolling, and nothing is locked
        go(cls,OFF%'{}'+'h.lvl=2',z,1900); q=t.js("()=>{const s=$('sheet'),L=[...document.querySelectorAll('.twp')],b=L.map(e=>e.getBoundingClientRect()),X=[...document.querySelectorAll('.twp *')].filter(e=>e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).overflow!=='visible').length,w=$('ov').hidden;return {open:!w,n:L.length,ids:L.map(e=>e.dataset.v),low:Math.max(...b.map(r=>r.bottom)),scroll:s.scrollHeight-s.clientHeight,out:b.some(r=>r.left<0||r.right>innerWidth),cut:X,end:document.querySelector('.twx')?.getBoundingClientRect().bottom,tops:L.map(e=>[e.querySelector('.kdb').getBoundingClientRect().bottom,e.getBoundingClientRect().bottom])}}")
        ok(q['open'] and q['ids']==t.js("()=>CLASSW[h.cls]"),f'{z}: three places {q}'); ok(q['scroll']<=2 and q['end']<=S[z][1] and not q['out'] and not q['cut'] and all(a<=b+1 for a,b in q['tops']),f'{z}: the choice fits {q}'); shot(f'three_{z}')
        t.js("()=>shut()"); g.wait_for_timeout(400); v=t.js("()=>UT.view()"); near=[s for s in v['stones'] if s['mine'] and s['great']]
        ok(sum(s['in'] for s in near if not s['cross'])==3,f'{z}: three great stones in view'); ok(sum(s['in'] for s in near if s['cross'])>=(2 if z in('phone','bars','land') else 3),f"{z}: crossings in view {[s['in'] for s in near if s['cross']]}")
        names=[x['t'] for x in v['names']]; ok(all(w in ' '.join(names) for w in t.js("()=>CLASSW[h.cls].map(w=>WARDS.find(q=>q.id===w).n.replace(/^The /,''))")),f'{z}: the three are named: {names}'); o=t.js(OVER); ok(not o,f'{z}: names on each other {o}'); shot(f'home_{z}')
        t.js("()=>town('atlas')"); t.js("()=>town('tree')"); g.wait_for_timeout(1000); ok(t.js("()=>$('ov').hidden"),f'{z}: asked once'); g.locator('[data-a=tways]').click(); g.wait_for_timeout(300); g.locator('.twp').nth(1).click(); g.wait_for_timeout(900); r=t.js("()=>[$('ov').hidden,UT.state().path.length,GEAR.TREE[UT.state().sel].w,CLASSW[h.cls][1],h.tree.length,$('tvs').innerText]"); ok(r[0] and r[1]==5 and r[2]==r[3] and r[4]==1 and 'Costs 5 points' in r[5],f'{z}: a tap shows the way and takes nothing {r}'); shot(f'way_{z}')
        g.locator('[data-a=talloc]').click(); g.wait_for_timeout(1600); ok(t.js("()=>h.tree.length")==2,f'{z}: the first of it is taken')
        t.js("()=>{acts.unsel();UT.whole(0)}"); g.wait_for_timeout(300); names=t.js("()=>UT.view().names.map(x=>x.t)"); ok(len(names)>={'land':6,'bars':13}.get(z,15),f'{z}: fifteen names on the whole view, {len(names)}'); o=t.js(OVER); ok(not o,f'{z}: whole, names on each other {o}'); shot(f'whole_{z}')
    # every stone under a finger, at the zoom it opens with
    go('storm',OFF%'{ways:1}'+'h.lvl=2',Z[0]); L=t.js("()=>{UT.home(0);const k=UT.state().V.k,m=[];for(const n of GEAR.TREE){UT.go(n.x,n.y,k,0);const c=$('tcv').getBoundingClientRect(),v=UT.view(),[x,y]=v.stones[n.id].at,p=UT.pick(x,y);if(p!==n.id)m.push([n.id,p]);const o=v.stones.filter(q=>q.id!==n.id&&Math.hypot(q.at[0]-x,q.at[1]-y)<q.r+v.stones[n.id].r+1).map(q=>q.id);if(o.length)m.push([n.id,'on',o])}return m}"); ok(not L,f'stones out of reach or on each other: {L[:8]}')
    # from before 15.0: told once, and the harbour leads there
    go('reaver',OFF%'{}'+"h.lvl=9;h.tnew=1;h.tree=GEAR.rewalk([h.tree[0],GEAR.TREE.find(n=>n.r==='keep').id,-1,-1,-1,-1])",Z[0]); g.wait_for_timeout(900); s=t.js("()=>$('tvs').innerText"); ok('lies differently' in s and '3 points are free' in s,'told: '+s); shot('note'); t.js("()=>{h.bag=[];h.pick=null;h.hand='bram';h.hired={bram:1};town('atlas')}"); g.wait_for_timeout(300); ok('differently' in t.js("()=>$('gnext').innerText"),'the harbour leads there: '+t.js("()=>$('gnext').innerText")); t.js("()=>acts.gnext()"); g.wait_for_timeout(300); g.locator('[data-a=tread]').click(); g.wait_for_timeout(200); ok(t.js("()=>!('tnew' in h)&&!/differently/.test($('tvs').innerText)"),'read, and gone'); t.js("()=>{town('atlas');town('tree')}"); g.wait_for_timeout(900); ok(t.js("()=>!/differently/.test($('main').innerText)&&$('ov').hidden"),'and stays gone')
    # a crossing taken, and working
    go('reaver',OFF%'{ways:1}'+"h.lvl=7;h.wins={};h.deck=['sweep','stand','hook','brace','count'];",Z[0]); t.js("()=>{UT.choose(UT.great('x_wall_ledger'),1)}"); g.wait_for_timeout(600); s=t.js("()=>$('tvs').innerText"); ok('The crossing of the Sea Wall and the Counting House' in s and 'stones' in s and 'cards' in s,'the card of a crossing: '+s); g.locator('[data-a=talloc]').click(); g.wait_for_function("()=>!$('prize')?.hidden&&document.querySelector('#prize')?.innerText.length>5",timeout=15000); shot('crossing_taken'); s=t.js("()=>document.querySelector('#prize').innerText"); ok('crossing of' in s,'it is held up: '+s)
    rid(); a=t.js("()=>P0.K.wk.find(q=>q.w==='x_wall_ledger')"); ok(a and a['g'],'the crossing is his'); t.js("()=>{for(const r of ['bguard','spike','bdraw','gheld'])for(const i of UT.route(GEAR.TREE.find(n=>n.r===r).id))if(treePoints(h)>0||(h.bonusPts=9))h.tree.push(i);changed();UT.survey();town('tree')}"); g.wait_for_timeout(900); a=t.js("()=>P0.K.wk.find(q=>q.w==='x_wall_ledger')"); ok(a['at']>=1,f"it works: {a['st']} stones, {a['cd']}")
    rid(); t.js("()=>{UT.choose(UT.great('x_wall_ledger'),1)}"); g.wait_for_timeout(700); s=t.js("()=>$('tvs').innerText"); ok(' works' in s and 'Your cards for it' in s,'and the card says so: '+s); shot('crossing_works'); t.js("()=>{town('skills');acts.works()}"); g.wait_for_timeout(300); ok(t.js("()=>[...document.querySelectorAll('#sheet .plc h3')].some(e=>e.innerText.includes(CROSS[0].n))"),'Works together lists it'); t.js("()=>{shut();acts.bldk()}"); g.wait_for_timeout(300); s=t.js("()=>$('sheet').innerText"); ok('of 30 places' in s and t.js("()=>document.querySelectorAll('.fws button').length")==30,'Builds counts thirty'); shot('builds')
    r=t.js("()=>{const a=firstWith(h,P0.K),b=firstWith(h,P0.K);return [a,b,h.cur.graft]}"); ok('x_wall_ledger' in r[0] and not r[1],f'paid once {r}'); ok(not t.errs,str(t.errs[:3]))
print(f'{n} looked at, {bad} failed'); sys.exit(1 if bad else 0)
