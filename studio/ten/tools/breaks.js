// The rule "a pack breaks" and six-card decks, tried on the prototype: node breaks.js
process.argv[2]='1';process.argv[3]='think';process.argv[4]='16';
const D='/home/claude/gravetide/studio/board/',B=require(D+'rules.js'),{think}=require(D+'bots.js');
const n=24;let q=5;const r=()=>(q=q*16807%2147483647)/2147483647,any=a=>a[Math.floor(r()*a.length)],pc=(a,b)=>(a/b*100).toFixed(0)+'%';
const run=(R,o={})=>{const T=[];while(R.at<R.fights.length){const S=B.begin(R);if(o.mk)o.mk(S);const tot=S.foes.length+S.waves.reduce((a,w)=>a+w.L.length,0);let g=0,inp=0;while(!S.over&&g++<50){S.ev=[];think(S,{});inp+=S.ev.filter(e=>e.t==='card').length+1+S.ev.filter(e=>e.t==='move'&&e.id==='me'&&e.how==='walk').length;for(const e of S.ev)if(e.t==='card')(R.use??={})[e.id]=(R.use[e.id]||0)+1;if(o.brk&&S.type!=='boss'&&!S.over&&S.kills>=tot*o.brk){S.over='won';S.kills=tot;}}T.push({t:S.turn,k:S.kills,hurt:S.hurt||0,inp,type:S.type});if(S.over!=='won')return{won:0,T,R};if(R.at===R.fights.length-1)return{won:1,T,R};B.after(R,S);const F=B.finds(R);if(!o.nof){if(F.cards.length&&!o.fixed)R.deck.push(any(F.cards));if(F.gear.length)R.gear.push(any(F.gear));if(F.stones.length)R.stones.push(any(F.stones));}}};
const P=[['reaver','bram'],['reaver','nan'],['pyre','bram'],['pyre','nan']];
const six={reaver:['sweep','hook','stand','shoulder','count','stride'],pyre:['lob','runfire','shutter','false_','boats','slip']};
const pair=c=>six[c].flatMap(x=>[x,x]);
const line=(name,f)=>{let w=0,L=[],U={};for(let i=0;i<n;i++){q=i*97+3;const x=f(i);w+=x.won;L.push(...x.T);for(const k in x.R.use)U[k]=(U[k]||0)+x.R.use[k];}const s=k=>L.reduce((a,x)=>a+x[k],0),W=L.filter(x=>x.type!=='boss'),sw=k=>W.reduce((a,x)=>a+x[k],0),u=Object.values(U).sort((a,b)=>b-a),us=u.reduce((a,b)=>a+b,0);console.log(name.padEnd(40),'won',pc(w,n),'turns/fight',(sw('t')/W.length).toFixed(1),'boss',(L.filter(x=>x.type==='boss').reduce((a,x)=>a+x.t,0)/Math.max(1,L.filter(x=>x.type==='boss').length)).toFixed(1),'inputs/kill',(sw('inp')/sw('k')).toFixed(1),'inputs/fight',(sw('inp')/W.length).toFixed(0),'most played card',pc(u[0],us),'life lost/fight',(s('hurt')/L.length).toFixed(1));};
line('deck as it is',i=>run(B.run(...P[i%4],5000+i*37)));
line('six cards, two of each',i=>{const R=B.run(...P[i%4],5000+i*37);R.deck=pair(R.cls);return run(R,{fixed:1});});
line('six cards, three of each',i=>{const R=B.run(...P[i%4],5000+i*37);R.deck=six[R.cls].flatMap(x=>[x,x,x]);return run(R,{fixed:1});});
const bs=Object.keys(B.BUILDS);
for(const m of [1,.6,.35])for(const brk of [0,.5])line(`finished build, foes life x${m}${brk?', half dead: rest run':''}`,i=>run(B.runBuild(bs[i%4],7000+i*41),{nof:1,brk,mk:S=>{for(const e of S.foes)if(!e.boss){e.hp=e.max=Math.max(1,Math.round(e.max*m));}S.mh*=m;}}));
