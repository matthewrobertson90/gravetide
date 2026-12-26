// 9.0 careers with money and finds: node career.js think 150 2 2 out.json, then node career_sum.js out.json
// whole careers through real charts: node tests/career.js <mode think|spam|plan> <maps> <seeds> [per=3] [out.json]
const path=require('path'),fs=require('fs'),G=path.resolve(process.env.G||'/home/claude/gravetide');
const EGm=require(G+'/endgame.js'),E=require(G+'/engine.js'),S=require(G+'/tests/sim.js'),V=require(G+'/tests/value.js');
const [,,mode='think',N='150',seeds='1',PER='3',out]=process.argv,per=+PER,H=mode==='spam',CLS=process.env.CLS?process.env.CLS.split(','):Object.keys(CLASSES);
const PL=mode==='plan'?require('/home/claude/gravetide/tests/careful.js')(E,V):null;const MODS=t=>t<4?0:t<9?1:t<14?2:3;
const inkUp=h=>{for(const slot of ['main','second']){const n=slot==='main'?5:3;const s=h.skills[slot];s.ink=s.ink||[];for(let i=0;i<n;i++){const L=Object.keys(h.inks||{}).filter(k=>h.inks[k]>0&&IT.inkFits(k,s.id)&&!['skim','ballast','lead'].includes(INKS[k].kind)&&(!s.ink[i]||(INKS[k].grade||INKS[k].g)>(INKS[s.ink[i]].grade||INKS[s.ink[i]].g)));if(!L.length)continue;L.sort((a,b)=>(INKS[b].grade||INKS[b].g)-(INKS[a].grade||INKS[a].g));h.inks[L[0]]--;s.ink[i]=L[0];}}};
const rows=[];const t00=Date.now();
for(let sd=1;sd<=+seeds;sd++)for(const cls of CLS){
  const base=sd*1000+CLS.indexOf(cls)*77+(H?5:0);S.seedRng(base);const h=E.newHero(cls);let tier=1,wins=0,back=0,cons=0,done=0,losses=0;
  for(let m=1;m<=+N;m++){
    const t0=S.score(h);
    S.tree(h,H?{noise:.8}:{noise:.3});S.gems(h);S.asc(h,H);if(m%2===0)inkUp(h);
    const t=Math.max(1,tier-back),L=E.ATLAS.filter(x=>x.tier===t&&!x.g);let cid=(L.find(x=>!h.done[x.id])||L[m%3]).id;
    const ch={id:E.nextId(),cid,t,r:MODS(t)?1:0,m:E.rollMapMods(MODS(t)),q:0,cor:0};h.charts=h.charts.slice(-20);h.charts.push(ch);
    const map=EG.launch(h,{chart:ch,lures:[]});if(!map)throw Error(EG.why);const C=new E.Combat(h,map);let g=0,low=1;const f=H?V.spam:mode==='plan'?PL:V.think;
    while(!C.over&&g++<4000){f(C);C.ev=[];low=Math.min(low,(C.life+C.ward)/(C.D.life+C.D.ward));}if(!C.over){C.over='lost';C.stall=1;}
    const p=E.power(h),pr=IT.practice(h)[0],lvl=h.lvl,pts=E.treePoints(h)+h.tree.length-1,ty=k=>h.tree.filter(i=>TREE[i].t===k).length;
    const row={cid,mods:ch.m,cls,sd,m,t,top:tier,won:C.over==='won'?1:0,turns:C.turn,falls:3-C.portals,low:+low.toFixed(2),stall:C.stall||0,lvl,pts,dmg:p.dmg/E.monLife(t),tough:p.tough/E.monDmg(t),abs:S.score(h),hit:pr.hit/E.monLife(t),notab:ty('notable'),key:ty('key'),moor:TR.held(h).length,sup:E.supSlots(h,'main'),asc:h.ascPts,kn:h.tree.filter(i=>TREE[i].t==='key').map(i=>TREE[i].n)};
    const r=E.settle(h,C);const g0=JSON.stringify(Object.fromEntries(Object.entries(h.gear).map(([k,v])=>[k,v&&v.id])));
    if(r.won&&r.choice){const c=H?r.choice[Math.floor(E.rng()*r.choice.length)]:r.choice.find(x=>SUPPORTS[x])||r.choice[0];if(c)h.gems[c]=(h.gems[c]||0)+1;}
    const s1=S.score(h);S.tryEquip(h);const s2=S.score(h);h.bag=[];const g1=Object.fromEntries(Object.entries(h.gear).map(([k,v])=>[k,v&&v.id])),o0=JSON.parse(g0);row.up=Object.keys(g1).filter(k=>g1[k]!==o0[k]).length;row.gearGain=s2-s1;row.charts=(r.charts||[]).filter(c=>c.t>=t).length;row.items=r.items.length;row.uniq=r.items.filter(x=>x.r===3).length;row.lvUp=r.up;row.let=Object.keys(r.letters||{}).length;row.lure=Object.keys(r.lures||{}).length;
    row.salt=h.dust;row.cur=JSON.parse(JSON.stringify(h.cur||{}));row.lures=Object.values(h.lures||{}).reduce((a,b)=>a+b,0);row.inks=Object.values(h.inks||{}).reduce((a,b)=>a+b,0);row.chN=h.charts.length;row.haul=r.haul&&r.haul.total;row.dropN=r.items.length;row.rar=r.items.reduce((o,x)=>(o[x.r]=(o[x.r]||0)+1,o),{});row.gems=Object.values(h.gems||{}).reduce((a,b)=>a+b,0);rows.push(row);if(process.env.DUMP&&[30,60,100,150].includes(m)){const D=globalThis.DD=globalThis.DD||{};D[cls+sd+"@"+m]=JSON.parse(JSON.stringify(h));fs.writeFileSync(process.env.DUMP,JSON.stringify(D));}
    if(r.won){cons=0;if(back){back--;}else if(++wins>=per&&tier<16){tier++;wins=0;}}else{losses++;cons++;if(cons>=2)back=Math.min(3,back+1);}
  }
  if(process.env.LOG)console.error(cls,sd,'lvl',h.lvl,'losses',losses,((Date.now()-t00)/1000|0)+'s');
}
if(out)fs.writeFileSync(out,JSON.stringify(rows));
