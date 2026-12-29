"""What the screens of an open shore say, against what the rules do: who has it, where, how hard, how many with him, what a place draws away, who lies on the way, and that nobody is led anywhere he has not chosen.
GP=8303 python3 tests/shorewords.py [folder for pictures] [sizes]"""
import sys,os
G=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0,G+'/studio/ten/tools')
import town; town.PORT=int(os.environ.get('GP','8218')); from town import Town
OUT=sys.argv[1] if len(sys.argv)>1 else ''; bad=0; n=0
SIZES={'bars':(690,600),'fold':(690,735),'phone':(390,844),'tablet':(820,1180),'wide':(1280,720),'side':(844,390)}; WANT=(sys.argv[2] if len(sys.argv)>2 else 'bars,phone').split(',')
if OUT: os.makedirs(OUT,exist_ok=True)
HERO="h.lvl=%d;h.st.maps=%d;h.maxTier=%d;h.sea=%d;h.done={m0:1,m1:1,m3:3,m4:4};h.cp=2;h.cards0=[];h.gd={v:10,r:{},d:{},off:1};h.deck=GEAR.cardsOf(h.cls,h.lvl).slice(0,6);for(const s of Object.keys(GEAR.SLOT))h.gear[s]=GEAR.found(h.cls,%d,{kind:GEAR.KIND(s)});"
CLEAR="()=>{if(!$('ov').hidden)shut();const T=STORY.state(h).told;for(const k of ['way','hob','start'])T[k]=1;STORY.next=()=>null;document.getElementById('deep')?.remove();town('atlas')}"
# what must be said, worked out from the rules and never from hunt.js
KIT="""()=>{globalThis.TW={num:['nobody','one','two','three','four','five','six','seven','eight'],low:s=>String(s).replace(/^./,c=>c.toLowerCase()),
 shown:(e,s)=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);return r.width>0&&c.display!=='none'},
 // the two sentences about him, wherever they stand
 truth(root,p){const o=[],H=OPEN.hunt(h),q=H.it,e=root.querySelector('.hqh'),t=e?.innerText.replace(/\\s+/g,' ')||'',say=(c,m)=>c||o.push(m+' :: '+t),w=MIGHT.word(h,H.S),a=MIGHT.word(h,H.S0),at=OPEN.huntAt(h,p),pl=OPEN.PLACES[p].spots[at]?.[0].replace(/^The /,'');
  say(t.startsWith(FOES[q.who].n+' '),'who has it');say(pl&&t.includes(pl),'where he is: '+pl);say(H.left?t.includes(`with ${this.num[H.left]} of `):/alone at/.test(t),'how many are with him: '+H.left);
  say(t.includes(w.k===4?'would kill you now':`${this.low(w.n)} for you now`),'how hard now: '+w.n);if(H.left&&w.k!==a.k)say(t.includes(this.low(a.n)+' alone'),'how hard alone: '+a.n);else say(!/ alone\\.|alone ,/.test(t.split('.')[1]||''),'nothing about alone');
  const c=root.querySelector('.hwh .hcr');say(c&&c.querySelectorAll('i').length===H.left,'as many figures as people: '+H.left);if(/undefined|NaN|null/.test(root.innerText))o.push('broken words '+root.innerText);return o},
 // one place, tapped
 spot(t,p,k){const o=[],H=OPEN.hunt(h),[n,kd,S]=OPEN.all(p)[k],dry=OPEN.dry(h,p,k),say=(c,m)=>c||o.push(`${p}.${k} ${m} :: ${t}`);t=t.replace(/\\s+/g,' ');say(t.includes(n)&&t.includes(String(S)),'its name and number');
  if(dry){const d=Math.min(H.left,OPEN.worth(h,p,{key:k,kind:kd}));if(k!=='N')say(!H.left?!/leave|draws/.test(t):d?t.includes(`Beat it, and ${this.num[d]} leave`):t.includes('It draws nobody away'),'what it draws away: '+d)}else say(t.includes(OPEN.shutSay(h,p,k)),'what opens it');
  const z=!OPEN.met(h,p,k)&&OPEN.prize(p,k,h);say(!!(dry&&z)===/The first time, it gives/.test(t)||!dry,'a first prize only where there is one');if(z&&dry)say(t.includes(z.n),'and which: '+z.n);say(!/undefined|NaN|null|First time: *$/.test(t),'broken words');return o},
 // while he walks: the strip and the rows
 board(){const o=[],R=C,p=R.w.o.p,H=OPEN.hunt(h),q=H.it,w=MIGHT.word(h,H.S),s=document.querySelector('.g-hunt'),t=s?.innerText.replace(/\\s+/g,' ')||'',say=(c,m)=>c||o.push(m+' :: '+t),him=OPEN.huntUp(R);
  say(s&&t.startsWith(FOES[q.who].n),'the strip: who');say(document.querySelectorAll('#fight .g-hunt').length===1,'one strip');say(!TW.shown(s.querySelector('small'))||t.includes(w.n)&&t.includes(OPEN.PLACES[p].spots[OPEN.huntAt(h,p)][0].replace(/^The /,'')),'the strip: how hard and where');say(s.querySelectorAll('.hcr i:not(.off)').length===H.left,'the strip: figures');
  say(him&&him.at===OPEN.huntAt(h,p),'he stands where it is said');say(him&&him.mem.length-1===H.left,'as many bodies with him as are said: '+(him&&him.mem.length-1)+' '+H.left);say(H.with.join()===(him?him.mem.slice(1).map(m=>m.k).join():''),'and the very same people');
  const rows=[...document.querySelectorAll('.g-rows .g-row')].filter(b=>b.dataset.g.startsWith('p:t:'));say(rows.length&&rows.length<4,'rows: '+rows.length);say(rows.some(b=>b.classList.contains('goal')),'the way straight to him is one of them');
  for(const b of rows){const [y,c]=b.dataset.g.slice(4).split(',').map(Number),k=R.w.packs.find(q=>q.y===y&&q.c===c&&q.mem.length),r=b.innerText.replace(/\\s+/g,' '),x=OPEN.across(R,y,c);if(k){const S=k.kind===6?H.S:k.S;say(r.includes(String(S))&&r.includes(MIGHT.word(h,S).n),'a row: strength and word '+S+' '+r);if(k.kind===6)say(H.left?r.includes(H.left+' with'):/Alone/.test(r),'his row: how many '+r);else{const d=Math.min(H.left,OPEN.worth(h,p,k));say(!H.left?!/raws/.test(r):r.includes(`Draws ${this.num[d]} away`),'a row: draws '+d+' '+r)}}say(!!x===/Past/.test(r)&&(!x||r.includes(x.n.replace(/^The /,''))),'who lies on the way '+(x&&x.n)+' '+r)}
  if(/undefined|NaN|First:|to go\\b/.test(document.querySelector('#fight').innerText))o.push('words that should not be there: '+document.querySelector('#fight').innerText.slice(0,300));const ms=OPEN.stepText(h);if(ms&&document.querySelector('.g-info').innerText.includes(ms))o.push('the mission is spoken of on the board');return o}}}"""
THIN="""()=>{const S=C.S;S.waves=[];const w=OPEN.hunt(h).it.who,L=S.foes.filter(e=>!e.slp&&!e.prop&&e.hp>0).sort((a,b)=>(b.k===w)-(a.k===w)||Math.hypot(a.y-S.me.y,a.c-S.me.c)-Math.hypot(b.y-S.me.y,b.c-S.me.c));L.slice(1).forEach(e=>e.hp=0);if(L[0])L[0].hp=1;S.me.hp=S.me.max=9999;C.past=[];C._a=null;C.n++;F.rest(FIGHT.view());FIGHT.paint();FIGHT.hand()}"""
BOT="""()=>{const S=C.S,A=FIGHT.A;if(A.busy||S.over||C.ask||S.quiet)return;let b=null,bv=0;for(let i=0;i<S.hand.length;i++)for(const a of FT.aims(S,i)){const N=FT.copy(S);FT.play(N,i,a);const v=FT.diff(S,N).reduce((s,x)=>s+(x.side==='foe'?x.d+(x.dead?40:0):0),0);if(v>bv){bv=v;b=[S.hand[i].u,a]}}if(b)return FIGHT.playCard(b[0],b[1]);FIGHT.endTurn();FIGHT.A.sure&&FIGHT.endTurn()}"""
def ok(c,m):
    global bad,n
    n+=1
    if not c: bad+=1; print('BAD ',m,flush=True)
def all_(L,m): ok(not L,f'{m}: '+' | '.join(L or [])[:900])
for z in WANT:
    with Town(*SIZES[z],bot=False) as t:
        g=t.g; shot=lambda k: OUT and g.screenshot(path=f'{OUT}/{z}_{k}.png'); t.js(KIT)
        # at rest; what is held up on the way there is taken, but not what the hunted one had
        def rest(take=True):
            for _ in range(24):
                try: g.wait_for_function("()=>!C||$('fight').hidden||C.over||!FIGHT.A.busy&&!F.busy()",timeout=2500); return
                except Exception: take and t.js("()=>{const e=document.querySelector('#prize');if(e&&!/beaten/.test(e.innerText))e.querySelector('.go')?.click()}")
            ok(0,f'{z}: it never came to rest')
        # ---- Set out, for three characters on both shores, with everybody, some and nobody left
        for cls,hero in (('reaver',(8,11,7,7,6)),('pyre',(16,30,11,11,13)),('binder',(8,8,5,5,3))):
            t.new(cls,HERO%hero); t.js(CLEAR); t.js("()=>acts.hbway(1)"); g.wait_for_timeout(500)
            for p in t.js("()=>OPEN.list(h)"):
                t.js("p=>acts.oshore(p)",p)
                for left in (99,2,1,0):
                    need=t.js("l=>{const H=OPEN.hunt(h);h.open.hunt.n=Math.max(0,H.need-l);HB.open('slip');return OPEN.hunt(h).left}",left)
                    for i in (0,1,2):
                        t.js("i=>{const b=document.querySelectorAll('.hq')[i];b.click()}",i); all_(t.js("p=>TW.truth(document.querySelector('.ost'),p)",p),f'{z} {cls} {p}, {need} left, {i}')
                    ok(t.js("()=>!document.querySelector('.ohm,.oms')&&!document.querySelector('.ost').innerText.includes(OPEN.stepText(h)||'-----')&&!/hunts|places? to go|Beat \\d/.test(document.querySelector('.slip').innerText)"),f'{z} {cls} {p}: neither a mission nor something to count off')
                    ok(t.js("()=>document.querySelectorAll('.slip button.go').length===1&&document.querySelector('.osm .hmk')&&[...document.querySelectorAll('.osm .pbt')].length>5"),f'{z} {cls} {p}: one lit button, and he is on the map')
                    if left in (99,1) and cls!='binder':
                        for k in t.js("p=>Object.keys(OPEN.all(p)).filter(k=>k!==OPEN.huntAt(h,p))",p): t.js("k=>acts.shrat(k)",k); all_(t.js("([p,k])=>TW.spot(document.querySelector('.ost').innerText,p,k)",[p,k]),f'{z} {cls} on Set out')
                        t.js("()=>acts.shrat('hunt')")
        # ---- on the board: nobody is led, what a place is said to draw away does go away, and he falls
        t.new('reaver',HERO%(8,11,7,7,6)); t.js(CLEAR); t.js("()=>{acts.hbway(1);acts.shrat('hunt')}"); g.wait_for_timeout(400); t.js("()=>document.querySelector('.haul .go').click()"); g.wait_for_timeout(4500); rest(); t.js("()=>{F.skip=1}")
        for i in range(9):
            all_(t.js("()=>TW.board()"),f'{z}, the board {i}'); at=t.js("()=>C.w.o.to"); ok(at is None,f'{z}: no way chosen yet, and he is being sent to {at}')
            me=t.js("()=>[C.S.me.y,C.S.me.c]"); lit=t.js("()=>document.querySelector('.g-end').classList.contains('go')"); ok(not lit,f'{z}: nothing chosen and yet a lit button'); t.js("()=>document.querySelector('.g-end').click()"); g.wait_for_timeout(200)
            ok(t.js("m=>!document.querySelector('.g-ask').hidden&&!!document.querySelector('.g-plans')&&C.S.me.y===m[0]&&C.S.me.c===m[1]",me),f'{z}: the big button opens the plan and walks nowhere'); all_(t.js("()=>TW.truth(document.querySelector('.g-plans'),C.w.o.p)"),f'{z}, the plan')
            if i==0:
                for k in t.js("()=>Object.keys(OPEN.all(C.w.o.p)).filter(k=>k!=='N'&&k!==OPEN.huntAt(h,C.w.o.p))"): t.js("k=>uShr.press(C,'at:'+k)",k); all_(t.js("([p,k])=>TW.spot(document.querySelector('.g-maptx').innerText,p,k)",['marsh',k]),f'{z} on the plan')
                shot('plan')
            t.js("()=>{document.querySelector('.g-ask').hidden=true}")
            # the most useful of the rows that is a place; him when nobody is left
            v=t.js("""()=>{const H=OPEN.hunt(h),L=[...document.querySelectorAll('.g-rows .g-row')].filter(b=>b.dataset.g.startsWith('p:t:')),p=b=>{const[y,c]=b.dataset.g.slice(4).split(',').map(Number);return C.w.packs.find(q=>q.y===y&&q.c===c&&q.mem.length)},x=H.left&&L.find(b=>!b.classList.contains('goal')&&p(b)&&!/Past/.test(b.innerText))||L.find(b=>b.classList.contains('goal'));const k=p(x);x.click();return{k:k.key,said:x.innerText.replace(/\\s+/g,' '),left:H.left}}""")
            for _ in range(14):
                rest()
                if not t.js("()=>C.S.quiet"): break
                if t.js("()=>!!document.querySelector('.g-on')"): t.js("()=>{const b=document.querySelector('.g-end');b.click();b.click();b.click()}"); rest(); ok(t.js("()=>C.S.quiet"),f'{z}: hammering the big button has woken somebody')
                ok(t.js("()=>!!C.w.o.to"),f"{z}: on the way to {v['k']} the choice is forgotten"); t.js("()=>(document.querySelector('.g-on')||document.querySelector('.g-end')).click()"); g.wait_for_timeout(120)
            who=t.js("()=>[...new Set(C.S.foes.filter(e=>!e.slp&&!e.prop&&e.hp>0).map(e=>C.w.packs[e.pk]?.key))]"); ok(who,f"{z}: walked to {v['k']} and nobody woke"); exp=t.js("L=>L.filter(k=>k&&k!=='hunt').map(k=>C.w.packs.find(p=>p.key===k)).reduce((s,p)=>s+OPEN.worth(h,C.w.o.p,p),0)",who); him='hunt' in who
            if him:
                ok(t.js("()=>C.S.foes.filter(e=>!e.slp&&!e.prop&&e.hp>0&&C.w.packs[e.pk]?.kind===6).length===1+OPEN.hunt(h).left"),f'{z}: as many come with him as was said'); w0=t.js("()=>[OPEN.hunt(h).w,OPEN.hunt(h).it.who]")
            for _ in range(60):
                rest()
                if t.js("()=>!C||C.S.quiet||!!C.over"): break
                t.js("()=>{const b=document.querySelector('#prize .go');b&&b.click()}"); t.js(THIN); t.js(BOT); g.wait_for_timeout(30)
            rest()
            if him:
                g.wait_for_timeout(2600); p=t.js("()=>{const e=document.querySelector('#prize');return e?e.innerText:''}"); ok('beaten' in p and 'undefined' not in p,f'{z}: what he had is held up: {p[:120]}'); shot('prize'); g.wait_for_timeout(1500); t.js("()=>document.querySelector('#prize .go')?.click()"); g.wait_for_timeout(1500); shot('next')
                ok(t.js("()=>!!C&&!C.over"),f'{z}: the trip ended under the test')
                if t.js("()=>!C"): break
                ok(t.js("w=>OPEN.hunt(h).w===w+1&&OPEN.hunt(h).left===OPEN.hunt(h).need",w0[0]),f'{z}: the next hunt begins with everybody'); ok(t.js("()=>/Who is next/.test(document.querySelector('.g-hs')?.innerText)&&!!document.querySelector('.g-hs [data-g=\"p:home\"]')"),f'{z}: whom next, or home'); all_(t.js("()=>TW.truth(document.querySelector('.g-hs'),C.w.o.p)"),f'{z}, whom next'); break
            now=t.js("()=>OPEN.hunt(h).left"); ok(now==max(0,v['left']-exp),f"{z}: {who} was said to draw {exp} away ({v['said']}), and of {v['left']} there are {now}")
            told=t.js("()=>document.querySelector('.g-info').innerText"); NUM=['nobody','one','two','three','four','five','six','seven','eight']; d=v['left']-now
            if d: ok(f"{NUM[d].capitalize()} leave" in told and (NUM[now].capitalize() in told),f'{z}: it is said that {d} left and {now} stay: {told[:160]}'); shot(f'left{now}')
            g.wait_for_timeout(700); t.js("()=>{const b=document.querySelector('#prize .go');b&&b.click()}"); g.wait_for_timeout(400); t.js("()=>{C.S.me.hp=C.S.me.max;C.S.hand=[];C.n++;FIGHT.A.on=null;FIGHT.paint();FIGHT.hand()}")
        else: ok(0,f'{z}: he was never met')
        for x in t.errs[:3]: bad+=1; print('  ERR',z,str(x)[:300])
print('shorewords:',f'{bad} BAD of {n}' if bad else f'all {n} well'); sys.exit(1 if bad else 0)
