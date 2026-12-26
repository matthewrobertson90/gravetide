"""Skills, Gear, the hired hand and the tree in a real browser: every action by its real button, then a monkey. After each one the character must still be whole. python3 tests/town10.py [port 8130]"""
import sys,json,subprocess; G=__file__.rsplit('/',2)[0]; sys.path.insert(0,G+'/studio/ten/tools'); import town
town.PORT=int(sys.argv[1]) if len(sys.argv)>1 else 8130
H=json.loads(subprocess.run(['node',G+'/studio/ten/tools/heroes.js'],capture_output=True,text=True,check=True).stdout); bad=[]; n=0
def ok(c,m):
    global n; n+=1
    if not c: bad.append(m); print('BAD',m)
LOAD="([x])=>{const b=newHero(x.cls);for(const k in x)if(k in b)b[k]=x[k];b.st={kills:200,maps:40,deaths:2,turns:900};b.hired=b.hand?{[b.hand]:1}:{};Object.assign(b,{hid:uHid(),name:'Hetty Owen',born:Date.now(),jr:[]});DB.heroes.push(b);DB.cur=DB.heroes.length-1;h=b;mendHero(h);changed();save();uPlay(DB.cur);}"
# what a save would come back as is what is held now; nothing owned twice, no more points spent than there are, no rig used more often than owned, and P0 is up to date
WHOLE="""()=>{const o=[],P=x=>JSON.stringify([x.gear,x.hgear,x.bag.map(i=>i.id),x.deck,x.rigs,x.rigbag,x.tree.slice().sort((a,b)=>a-b),x.hand,x.oaths,x.cur,x.dust]),c=mendHero(JSON.parse(JSON.stringify(h)));if(P(c)!==P(h))o.push('mended: '+P(h).slice(0,900)+' >> '+P(c).slice(0,900));const I=[...h.bag,...Object.values(h.gear),...Object.values(h.hgear)].filter(Boolean).map(i=>i.id);if(new Set(I).size!==I.length)o.push('one thing twice');if(GEAR.points(h)<0)o.push('points '+GEAR.points(h));for(const k in RIGS)if(uRigFree(k)<0)o.push('rig '+k);if(new Set(h.deck).size!==h.deck.length)o.push('a card twice');for(const k in h.cur)if(!(h.cur[k]>=0))o.push('ember '+k);if(JSON.stringify(P0.K.s)!==JSON.stringify(GEAR.kit(h).s)||JSON.stringify(P0.K.cards)!==JSON.stringify(GEAR.kit(h).cards))o.push('P0 is old');if(/NaN|undefined|\\?\\?|null/.test($('main').innerText+$('sheet').innerText))o.push('a bad word on the page: '+(($('main').innerText+$('sheet').innerText).match(/.{30}(NaN|undefined|null).{20}/s)||[''])[0]);return o}"""
with town.Town(690,735) as t:
    def whole(m): r=t.js(WHOLE); ok(not r,f'{m}: {r}')
    def go(q,m,w=60): t.g.locator(q).first.click(timeout=5000); t.g.wait_for_timeout(w); whole(m)
    def hero(k): t.js("()=>shut()"); t.js(LOAD,[H[k]]); t.g.wait_for_timeout(250); whole('loaded '+k)
    S=lambda: t.js("()=>JSON.stringify([h.gear,h.hgear,h.bag.length,h.deck,h.rigs,h.tree,h.hand,h.oaths,h.cur,h.dust])")
    hero('t12')
    # wear, take off, sell one, sell several
    t.js("()=>town('gear')"); a=t.js("()=>h.bag.length"); go('.bag .it[aria-label*="Grips"],.bag .it','an item is looked at'); ok(t.js("()=>document.querySelectorAll('.ba>div').length===4"),'four amounts'); i=t.js("()=>iS.id"); go('[data-a=wear1]','worn',400); ok(t.js("i=>Object.values(h.gear).some(x=>x.id===i)",i),'it is on'); ok(t.js("()=>h.bag.length")==a,'the old one is in the bag')
    go('.doll .it[data-s=chest]','a worn one'); go('[data-a=takeoff]','taken off',300); ok(t.js("()=>!h.gear.chest"),'nothing on'); go('.doll .it[data-s=chest]','an empty place'); go('#sheet .bag .it','from the empty place'); go('[data-a=wear1]','put on again',300)
    d=t.js("()=>h.dust"); t.js("()=>acts.item(uBagOf(0).find(i=>i.r<3).id)"); go('[data-a=sell1]','sold',300); ok(t.js("()=>h.dust")>d,'salt for it')
    t.js("()=>acts.item(uBagOf(0).find(i=>i.r>2).id)"); b=t.js("()=>h.bag.length"); go('[data-a=sell1]','asked first'); ok(t.js("()=>h.bag.length")==b,'a Named thing is asked about'); go('[data-a=sell1]','sold for good',300); ok(t.js("()=>h.bag.length")==b-1,'gone')
    go('[data-a=gsellm]','selling several'); go('.bag .it','marked'); go('.bag .it >> nth=2','and another'); t.js("()=>{if(document.querySelector('[data-a=gsellp]'))acts.gsellp()}"); go('[data-a=gsellg]','sold several',250)
    if t.js("()=>!$('ov').hidden"): go('[data-a=gsellgo]','with names',250)
    go('[data-a=embers]','embers told'); t.js("()=>shut()"); go('.am-strike','where an amount comes from'); t.js("()=>shut()")
    # rings go where they are told
    r=t.js("()=>uBagOf(0).find(i=>GEAR.kind(i)==='ring')?.id"); 
    if r: t.js("i=>acts.item(i)",r); go('[data-a=islot][data-v=ring2]','the other hand'); go('[data-a=wear1]','ring on',250); ok(t.js("i=>h.gear.ring2.id===i",r),'on the right hand')
    # the four embers
    for k in ('flux','zenith','graft','hollow'):
        i=t.js("k=>{h.maxTier=16;const i=[...h.bag,...Object.values(h.gear)].find(x=>GEAR.canEmber(h,k,x)&&!x.gr);return i&&i.id}",k); e=t.js("k=>h.cur[k]",k); u=t.js("i=>JSON.stringify([uFindIt(i).t,uFindIt(i).l,uFindIt(i).roll])",i); t.js("i=>acts.item(i)",i); go('[data-a=ibench]','bench'); q=f'[data-a=emuse][data-v={k}]'; go(q,k,250)
        if k=='hollow': ok(t.js("k=>h.cur[k]",k)==e,'the last one asks twice'); go(q,'twice',250)
        if k=='graft':
            ok(t.js("i=>uFindIt(i).gr.length===3",i),'three lines'); t.js("()=>{save();shut()}"); t.js("i=>acts.item(i)",i); ok(t.js("()=>$('sheet').querySelectorAll('[data-a=grtake]').length===3"),'they wait for you'); go('[data-a=grtake]','one taken',250)
        ok(t.js("k=>h.cur[k]",k)==e-1,'one '+k+' spent'); v=t.js("i=>JSON.stringify([uFindIt(i).t,uFindIt(i).l,uFindIt(i).roll])",i); ok(k=='flux' or u!=v,k+' did something'); ok(t.js("i=>{const x=uFindIt(i);return x.t<=16&&x.l.length===new Set(x.l).size}",i),'the item is sound'); t.js("()=>shut()")
    # rigs: in, moved, out; and the words before and after
    t.js("()=>town('skills')"); go('[data-a=cardo][data-id=count]','a card'); go('[data-a=rigk]:not(:disabled)','a rig is looked at'); ok(t.js("()=>document.querySelectorAll('.rwx.cur .two p').length===2"),'before and after'); k=t.js("()=>cS.k"); go('[data-a=rigin]','rig in',250); ok(t.js("k=>h.rigs.count.includes(k)",k),'it is on the card'); go('[data-a=crigp]','its place'); go('[data-a=rigout]','rig out',250); ok(t.js("()=>!h.rigs.count"),'it is out')
    u=t.js("()=>{const k=Object.keys(RIGS).find(k=>uRigFree(k)<1&&uRigUse(k).length&&uRigFits('count',k));return k}")
    if u: t.js("k=>{acts.rigk(k)}",u); go('[data-a=rigin]','taken from another card',250); ok(t.js("k=>uRigUse(k).join()==='count'",u),'moved, not doubled')
    t.js("()=>shut()"); go('[data-a=rigbox]','the box'); go('[data-a=rigto]','from the box to a card'); t.js("()=>shut()"); 
    # another card, and all of them one after another
    for j in range(6):
        go(f'[data-a=cardo] >> nth={j}','card '+str(j)); t.js("()=>acts.ctab('swap')"); c=t.js("()=>{const L=[...document.querySelectorAll('[data-a=cpickc]')];return L[%d%%L.length].dataset.v}"%j); t.js("c=>acts.cpickc(c)",c); go('[data-a=cswap][data-v=%s]'%c,'swapped '+c,250); ok(t.js("([j,c])=>h.deck[j]===c&&!!P0.K.cards[c]",[j,c]),'in its place')
    # tree: read, take a path, give back, everything back
    t.js("()=>town('tree')"); t.g.wait_for_timeout(300); p=t.js("()=>GEAR.points(h)"); t.js("()=>acts.node(GEAR.TREE.find(n=>n.k==='great'&&n.w==='ice').id)"); t.g.wait_for_timeout(100); whole('a far stone'); q=t.js("()=>UT.state().path.length"); go('[data-a=talloc]','taken',200); ok(t.js("()=>GEAR.points(h)")==max(0,p-q),'paid for'); t.g.wait_for_timeout(2500); s=t.js("()=>{const L=[...UT.state().own].filter(i=>UT.severed(i).length>1&&GEAR.TREE[i].k!=='start');return L[L.length-1]}"); a=t.js("()=>h.tree.length"); t.js("i=>acts.node(i)",s); x=t.js("i=>UT.severed(i).length",s); go('[data-a=tcut]','given back with what hung on it',200); ok(t.js("()=>h.tree.length")==a-x,'as many as it said')
    go('[data-a=tfind]','find'); go('[data-a=tword][data-v=guard]','a word'); ok(t.js("()=>UT.state().find.S.size>5"),'found'); go('[data-a=tfindn] >> nth=1','the next one'); t.g.fill('#tvq','shove'); t.g.wait_for_timeout(100); ok(t.js("()=>UT.state().find.S.size>3"),'typed'); go('[data-a=tfindx]','stop looking'); go('[data-a=twhole]','seen whole',700); bx=t.g.locator('#tcv').bounding_box(); t.g.mouse.click(bx['x']+bx['width']/2,bx['y']+bx['height']/2); t.g.wait_for_timeout(700); whole('tapped from afar'); t.g.mouse.wheel(0,-400); t.g.wait_for_timeout(200)
    go('[data-a=respec]','all back?'); go('[data-a=respecgo]','all back',700); ok(t.js("()=>h.tree.length===1&&GEAR.points(h)===h.lvl-1+h.bonusPts"),'every point is there')
    # a stone taken by touching it twice
    for z in range(2): xy=t.js("()=>{const V=UT.state().V,r=$('tcv').getBoundingClientRect(),n=GEAR.TREE[GEAR.TREE[h.tree[0]].adj[0]];return [r.left+(n.x-V.x)*V.k+r.width/2,r.top+(n.y-V.y)*V.k+r.height/2]}"); t.g.mouse.click(*xy); t.g.wait_for_timeout(700)
    ok(t.js("()=>h.tree.length===2"),'the second touch takes it'); whole('touched')
    # the hired hand
    t.js("()=>{h.dust=999;town('gear')}"); go('[data-a=gpage][data-v=hand]','their page'); go('.gbag .it','a thing of theirs'); go('[data-a=wear1]','given to them',300); go('[data-a=hireo][data-v=kit]','somebody else'); go('[data-a=hirego]','hired',300); ok(t.js("()=>h.hand==='kit'&&h.dust===879"),'paid once'); go('[data-a=hireo][data-v=bram]','back again'); go('[data-a=hirego]','changed for nothing',300); ok(t.js("()=>h.hand==='bram'&&h.dust===879"),'free')
    go('[data-a=oaths]','their stones'); 
    for k in ('last','oil','mark'): go(f'[data-a=oathset][data-v={k}]',k)
    ok(t.js("()=>h.oaths.bram.join()==='oil,mark'"),'the last two chosen'); go('[data-a=oathset][data-v=oil]','off again'); ok(t.js("()=>h.oaths.bram.join()==='mark'"),'one left')
    hero('dead'); t.js("()=>{town('gear');acts.gpage('hand')}"); whole('the dead'); go('[data-a=oaths]','stones of the dead'); go('[data-a=oathset][data-v=last]','one set'); ok(t.js("()=>GEAR.kit(h).hand.oaths.includes('last')"),'it reaches the dead')
    # a new place is filled by the game until you choose
    hero('t5'); t.js("()=>{h.deck=h.deck.slice(0,4);changed();town('skills')}"); ok(t.js("()=>document.querySelectorAll('.kd.auto').length===1"),'a place to fill'); go('.kd.auto','the new place'); go('[data-a=cswap]','kept',250); ok(t.js("()=>h.deck.length===5"),'five kinds')
    # the monkey: 400 real buttons on each of three characters
    for k in ('t12','yard','dead','spire'):
        hero(k); t.js("()=>{h.dust=600;town('gear')}"); last=''
        for z in range(400):
            a=t.js("""z=>{const R=()=>rng();if(R()<.09){shut();town(['gear','skills','tree'][Math.floor(R()*3)]);return 'tab'}if(R()<.05&&tab==='tree'){acts.node(Math.floor(R()*GEAR.TREE.length));return 'node'}const o=!$('ov').hidden,L=[...(o?$('sheet'):$('main')).querySelectorAll('button[data-a]:not(:disabled)')].filter(b=>!/^(shut|kw)$/.test(b.dataset.a)||R()<.15);if(!L.length){shut();return 'none'}const b=L[Math.floor(R()*L.length)],s=b.dataset.a+' '+(b.dataset.v||'');b.click();return s}""",z); r=t.js(WHOLE)
            if r or t.errs and '404' not in t.errs[-1]: ok(False,f'monkey {k} {z} after {last} then {a}: {r} {t.errs[-1:]}'); break
            last=a
        else: ok(True,'')
    ok(not [e for e in t.errs if '404' not in e],str(t.errs[:4]))
print(n,'checks,',len(bad),'wrong'); sys.exit(1 if bad else 0)
