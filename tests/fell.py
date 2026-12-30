"""The page after a fall on a chart (14.1): how near it was is said, and it is what was so; one button is a fight again, and it is the one its words name; a win says nothing of the kind. python3 tests/fell.py [folder for pictures]   Port 8223, or GP."""
import sys,os; G=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0,G+'/studio/ten/tools')
import town; town.PORT=int(os.environ.get('GP','8223')); from town import Town
OUT=sys.argv[1] if len(sys.argv)>1 else ''; os.makedirs(OUT,exist_ok=True) if OUT else 0
bad=n=0
def ok(c,m):
    global bad,n; n+=1
    if not c: bad+=1; print('BAD ',m)
SIZES=((690,735),(690,600),(390,844),(390,664),(820,1180),(1280,720),(844,390))
HERO="h.lvl=30;h.st.maps=30;h.maxTier=7;h.sea=7;h.hired={bram:1};h.hand='bram';h.gd={v:10,r:{},d:{},off:1};h.deck=GEAR.cardsOf(h.cls,30).slice(0,6);for(const id of ['m0','m4','m8'])h.done[id]=6;for(const s of Object.keys(GEAR.SLOT))h.gear[s]=GEAR.found(h.cls,6,{kind:GEAR.KIND(s)})"
# how: boss, one, some, won, aim. same: a chart for the same place and tier is still held
END="""([how,same,finds])=>{uSkip();if(!$('ov').hidden)shut();h.pick=null;h.bag.length=0;h.news=null;h.charts=[EG.mk('m4',6),EG.mk('m8',7)];if(same)h.charts.push(EG.mk('m4',6));h.charts.forEach(c=>{c.m=[]});if(how==='aim')h.charts[0].aim='hold';else for(let i=0;i<60&&EG.build(h,{chart:h.charts[0],lures:[]}).aim;i++)h.charts[0]={...EG.mk('m4',6),m:[],id:9000+i*37};
 const c=h.charts[0];h.hb={...(h.hb||{}),set:{cid:c.cid,t:c.t,r:0,key:0,free:0},crs:null,l:[]};const M=EG.launch(h,{chart:c,lures:[]}),R=new Run(h,M),S=R.S;C=R;const boss=R.w.packs.findIndex(p=>p.boss),k=how==='boss'?boss:how==='aim'?0:R.w.packs.findIndex(p=>!p.boss&&!p.opt);
 S.foes=[];S.waves=[];S.ps=S.ps.map((v,i)=>how==='boss'||i===k?2:0);const e=how==='boss'?FT.foe(S,R.w.packs[boss].mem[0].k,2,2,{pk:boss}):FT.foe(S,'crab',2,2,{pk:k});S.foes.push(e);e.hp=Math.max(1,Math.round(e.max*.12));if(how==='some')for(let i=0;i<3;i++)S.foes.push(FT.foe(S,'husk',3,i,{pk:k}));if(how==='aim'){S.aim.n=3}
 for(let i=0;i<finds;i++)S.got.push({k:'item',it:GEAR.found(h.cls,5),sh:1});S.quiet=0;S.kills=9;S.by='Tidehound';S.over=how==='won'?'won':'lost';window.LEFT=Run.left(R);window.WANT=c;finish(R);return LEFT}"""
with Town(690,735,bot=False) as t:
    g=t.g; t.new('reaver',HERO); g.emulate_media(reduced_motion='reduce')
    for w,hh in SIZES:
        g.set_viewport_size({'width':w,'height':hh}); g.wait_for_timeout(150)
        for how,same,finds in (('boss',1,0),('boss',0,3),('one',0,0),('some',1,8),('aim',0,1),('won',0,1)):
            z=f'{w}x{hh} {how}'; l=t.js(END,[how,same,finds]); g.wait_for_timeout(350); t.js("()=>{uGrw&&uGrw.skip()}"); g.wait_for_timeout(80); t.js("()=>acts._hurry?.()"); g.wait_for_timeout(150)
            q="()=>(e=>e?e.innerText:'')(document.querySelector('.hw .felt'))"; x=t.js(q)
            if how=='won': ok(not x,f'{z}: a win says no such thing: {x}'); t.js("()=>{h.pick=null;shut()}"); continue
            ok(x.startswith('A Tidehound struck last.'),f'{z}: who: {x}')
            if how=='boss': ok(f"{l['boss']} had 12% life left." in x and 'Still ahead' not in x,f'{z}: {x}'); ok(t.js("()=>(b=>b&&Math.abs(b.firstChild.offsetWidth/b.offsetWidth-.12)<.02)(document.querySelector('.felb'))"),f'{z}: the bar')
            if how=='one': ok(f"Only the Shellback was left, with {l['pc']}% life." in x and l['end'].replace('The ','the ') in x and 'Still ahead' in x,f'{z}: {x}')
            if how=='some': ok('4 of them were still standing.' in x,f'{z}: {x}')
            if how=='aim': ok('The winch had turned 3 of 5 times.' in x,f'{z}: {x}')
            r=t.js("()=>{const S=document.querySelector('.hw');return [S.scrollHeight-S.clientHeight,$('hnx').hidden]}"); ok(r[0]<2 and not r[1],f'{z}: the first page fits {r}')
            if OUT: g.screenshot(path=f'{OUT}/{w}x{hh}_{how}_1.png')
            t.js("()=>acts.mnext()"); g.wait_for_timeout(120)
            b=t.js("()=>(b=>b&&[b.innerText,b.dataset.a,b.getBoundingClientRect().right<=innerWidth+1&&b.scrollWidth<=b.clientWidth+1])(document.querySelector('.endr [data-a=straight],.endr [data-a=again]'))")
            ok(b and b[1]=='straight' and b[2],f'{z}: straight back {b}'); ok(b and (b[0]=='Try again' if same else b[0].startswith('Straight to tier ')),f'{z}: what it says {b}')
            v=t.js("()=>[...document.querySelectorAll('.endr button')].filter(b=>b.offsetWidth&&(b.scrollWidth>b.clientWidth+1||b.getBoundingClientRect().right>innerWidth-8)).map(b=>b.innerText)"); ok(not v,f'{z}: buttons cut off {v}')
            if OUT: g.screenshot(path=f'{OUT}/{w}x{hh}_{how}_2.png')
            t.js("()=>{h.pick=null;shut()}")
    # it is the fight it names, with no lures, and the chart is spent
    g.emulate_media(reduced_motion='no-preference'); g.set_viewport_size({'width':690,'height':735})
    for same in (1,0):
        t.js(END,['boss',same,0]); g.wait_for_timeout(400); t.js("()=>{uGrw&&uGrw.skip()}"); g.wait_for_timeout(100); t.js("()=>{acts._hurry?.();acts.mnext()}"); g.wait_for_timeout(200); n0=t.js("()=>h.charts.length"); s=t.js("()=>document.querySelector('.endr [data-a=straight]').innerText")
        t.js("()=>{try{uDeepOff()}catch(e){}}"); g.locator('.endr [data-a=straight]').click(); g.wait_for_function("()=>C&&!$('fight').hidden",timeout=60000); m=t.js("()=>[C.map.id,C.map.tier,C.map.lures?.length||0,h.charts.length,ATL[C.map.id].n]"); ok(m[2]==0 and m[3]==n0-1,f'spent, no lures {m} {n0}'); ok((m[0]=='m4' and m[1]==6) if same else f'tier {m[1]}' in s,f'{s}: {m}'); g.wait_for_timeout(1800); ok(t.js("()=>!$('deep')||$('deep').hidden||!$('deep').offsetWidth") and t.js("()=>$('ov').hidden"),'nothing lies over the fight'); t.js("()=>{C.map.left=1;C.S.over='lost';FIGHT.over?.(0)}"); g.wait_for_timeout(1500); x=t.js("()=>document.querySelector('.hw .felt')?.innerText||''"); ok(not x,f'whoever leaves by himself is told nothing: {x}'); t.js("()=>{uSkip();h.pick=null;if(!$('ov').hidden)shut()}")
    # no plain chart left: the old way, by Set out
    ok(t.js("()=>{h.charts.forEach(c=>c.m=[1]);return uStraight({chart:h.charts[0]})}") is None,'with dangers on it he looks first'); e=t.errs if hasattr(t,'errs') else []; ok(not e,f'errors {e[:2]}')
print(n,'checks',f'{bad} BAD' if bad else 'all well'); sys.exit(1 if bad else 0)
