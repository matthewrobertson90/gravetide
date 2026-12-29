"""The sea goes back, and an open shore under Set out: nothing lies on anything else and nothing is cut off, on every screen. python3 tests/shores.py [pictures folder]   Port 8218, or GP."""
import sys,os
G=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0,G+'/studio/ten/tools')
import town; town.PORT=int(os.environ.get('GP','8218')); from town import Town
OUT=sys.argv[1] if len(sys.argv)>1 else ''; bad=0
HERO="h.lvl=14;h.st.maps=18;h.maxTier=9;h.sea=9;h.done={m0:1,m1:1,m3:9,m4:5};h.cp=2;h.cards0=[];h.gd={v:10,r:{},d:{},off:1};h.deck=GEAR.cardsOf(h.cls,14).slice(0,6);for(const s of Object.keys(GEAR.SLOT))h.gear[s]=GEAR.found(h.cls,7,{kind:GEAR.KIND(s)});"
CLEAR="()=>{if(!$('ov').hidden)shut();const T=STORY.state(h).told;for(const k of ['way','hob','start'])T[k]=1;STORY.next=()=>null;document.getElementById('deep')?.remove()}"
# which of these lie on each other, and which stick out of the window
LAID="""([root,n])=>{const R=s=>{const e=document.querySelector(root+' '+s);return e&&e.offsetWidth?e.getBoundingClientRect():null},o=[];for(let i=0;i<n.length;i++){const a=R(n[i]);if(!a)continue;if(a.left<-1||a.right>innerWidth+1||a.top<-1||a.bottom>innerHeight+1)o.push(n[i]+' is cut off');for(let j=i+1;j<n.length;j++){const b=R(n[j]);if(b&&a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1)o.push(n[i]+' lies on '+n[j])}}return o}"""
def ok(c,m):
    global bad
    if not c: bad+=1; print('BAD ',m)
for z,(w,hh) in {'bars':(690,600),'fold':(690,735),'phone':(390,844),'tablet':(820,1180),'wide':(1280,720),'side':(844,390)}.items():
    with Town(w,hh,bot=False) as t:
        g=t.g; t.new('reaver',HERO); g.wait_for_timeout(600); t.js(CLEAR); shot=lambda k: OUT and g.screenshot(path=f'{OUT}/shores_{z}_{k}.png')
        for k,js in (('opens',"()=>uRise(-1,OPEN.up(h))"),('later',"()=>{h.sea=10;uRise(9,['marsh.K','marsh.Z']);h.sea=9}"),('bell',"()=>{h.sea=14;h.lvl=30;uRise(10,['ribs.N']);h.sea=9}")):
            t.js("()=>{if(!$('ov').hidden)shut()}"); t.js(js); g.wait_for_timeout(3900); shot(k)
            L=t.js(LAID,['#sheet',['.rhd','.rmp figure','.rwy','.rbg','.rmo','.foot']]); ok(not L,f'{z}, {k}: {L}')
            T=t.js("()=>$('sheet').innerText"); ok(len(T)<620 and ('Choose a prize' if k=='opens' else 'Take me there' if t.js("k=>MIGHT.word(h,OPEN.S(...k)).k<4",['ribs','N'] if k=='bell' else ['marsh','Z']) else 'It can wait') in T and 'undefined' not in T,f'{z}, {k}: {len(T)} letters: {T[:80]}'); ok(('You are ' in T)==(k=='opens'),f'{z}, {k}: says what the numbers mean only when a shore opens')
        # places that are only one more number on a shore get no page, the way down neither, and what was shown or needs no page is let go
        t.js("()=>{if(!$('ov').hidden)shut();uRise(7,['marsh.H','marsh.stair'])}"); ok(t.js("()=>$('ov').hidden"),f'{z}: no page for a place'); ok(t.js("()=>{uOpen1=-1;tab='atlas';h.rose={was:7,L:['marsh.H']};return !uRoseShow()&&h.rose===null&&$('ov').hidden}"),f'{z}: and it is let go'); ok(t.js("()=>{h.rose={was:9,L:['marsh.K','marsh.Z']};const a=uRoseShow();const b=!!document.querySelector('.rse');shut();return a&&b&&h.rose===null&&!uRoseShow()}"),f'{z}: a corner is shown once'); t.js("()=>uRise(-1,OPEN.up(h))"); g.wait_for_timeout(300)
        t.js("()=>acts.risego()"); g.wait_for_timeout(900); shot('out')
        ROOM="()=>{const e=document.querySelector('.ost'),r=e.getBoundingClientRect();return getComputedStyle(e).display==='contents'?document.querySelector('.ohw').getBoundingClientRect().bottom<=document.querySelector('.haul .go').getBoundingClientRect().top+8:e.scrollHeight-e.clientHeight<4&&r.width>120}"
        L=t.js(LAID,['.slip',['.flags','.wsw','.wsh','.osm','.ost','.haul .go']]); ok(not L,f'{z}, Set out: {L}'); ok(t.js("()=>{const e=document.querySelector('.ost'),r=e.getBoundingClientRect();return e.scrollHeight-e.clientHeight<4&&r.width>120}"),f'{z}, Set out: the words have room')
        t.js("()=>acts.shrat('hunt')"); g.wait_for_timeout(700); shot('hunt'); L=t.js(LAID,['.slip',['.wsw','.wsh','.osm','.ohd2','.hqh','.hq3','.hqd','.hqb','.haul .go']]); ok(not L,f'{z}, the hunt: {L}'); ok(t.js(ROOM),f'{z}, the hunt: the words have room'); T=t.js("()=>document.querySelector('.ost').innerText"); ok('undefined' not in T and 'What do you want to win?' in T,f'{z}, the hunt: {T[:90]}'); ok(t.js("()=>{const a=[...document.querySelectorAll('.hq')];a[2].click();return h.open.hunt.on===2&&document.querySelectorAll('.hq.on').length===1&&/Go after/.test(document.querySelector('.haul').innerText)}"),f'{z}, the hunt: choosing')
        for x in t.errs[:3]: bad+=1; print('  ERR',z,str(x)[:300])
print('shores:','%d BAD'%bad if bad else 'all well'); sys.exit(1 if bad else 0)
