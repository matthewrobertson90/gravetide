const G='/home/claude/gravetide/';Object.assign(globalThis,require(G+'data.js'),require(G+'tree_data.js'),require(G+'endgame_data.js'),require(G+'items_data.js'));Object.assign(globalThis,require(G+'engine.js'));require(G+'items.js');const EGm=require(G+'endgame.js');
const fs=require('fs');const src=fs.readFileSync(process.argv[2]||G+'guide.js','utf8');const GDx=(0,eval)(src.replace("'use strict';",'').replace(/^const GD =/m,'globalThis.GD ='));
const {seedRng}=require(G+'tests/sim.js');const N=+process.argv[3]||60;
const run=(h,M)=>{const C=new Combat(h,M);let g=0,mn=1,stag=0;while(!C.over&&g++<600){C.autoStep();if(C.ev.some(e=>e.t==='stagger'))stag=1;C.ev=[];mn=Math.min(mn,C.life/C.D.life)}return {C,mn,stag}};
for(const c in CLASSES){let t1=0,w1=0,m1=0,x1=0,s1=0,ra=0,rm=0,t2=0,w2=0,m2=0,l1=0,l2=0,f=0,w3=0,t3=0,d3=0,tn=0;for(let i=0;i<N;i++){seedRng(1000+i);const h=newHero(c);h.gd={s:0};const ch=h.charts.find(x=>x.cid==='m0');let M=EG.launch(h,{chart:ch,lures:[]});M.gd=1;const pl=GD.plain(h);
 let A=run(h,M);t1+=A.C.turn;w1+=A.C.over==='won';m1+=A.mn;s1+=A.stag;x1+=A.C.kills;const r=settle(h,A.C);l1+=h.lvl;h.gd.hit=pl;ra+=GD.last.a;rm+=GD.last.m;const it=r.items.find(x=>x.gd);h.gear.weapon=it;h.bag=h.bag.filter(x=>x!==it);
 M=EG.launch(h,{chart:h.charts.find(x=>x.cid==='m1'),lures:[]});M.gd=2;const C=new Combat(h,M),n0=C.ents.size;const s=GD.CL[c].first,ix=C.hand.findIndex(q=>q.s===s);if(ix>=0){const b=C.best(C.K[s]);C.play(ix,b.y,b.c);f+=C.kills/n0;tn++}
 seedRng(5000+i);if(EG.launch){const h2=h;let B=run(h2,M);t2+=B.C.turn;w2+=B.C.over==='won';m2+=B.mn;settle(h2,B.C);l2+=h2.lvl;if(!(h2.ledger.n.letter>0))console.log('no letter',c);}
}
console.log(c.padEnd(8),'m1 turns',(t1/N).toFixed(1),'win',w1/N,'low',(m1/N).toFixed(2),'stag',s1/N,'kills',(x1/N).toFixed(1),'lvl',l1/N,'| gift first',(ra/N).toFixed(2),'main',(rm/N).toFixed(2),'| m2 oneshot',(f/tn).toFixed(2),'turns',(t2/N).toFixed(1),'win',w2/N,'low',(m2/N).toFixed(2),'lvl',l2/N)}
