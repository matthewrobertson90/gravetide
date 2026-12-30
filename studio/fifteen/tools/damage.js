// share of the damage each card did, by plan and tier: node studio/fifteen/tools/damage.js ROOT HEROES plans tiers which   (HEROES: the folder weigh.js fills)
const [,,ROOT,HD,B,TS,JS]=process.argv,R=ROOT+'/',fs=require('fs');
const {C}=require(R+'studio/ten/tools/par.js'),T=require(R+'studio/ten/tools/bot.js'),X=FT,U=require(R+'studio/thirteen/tools/builds.js');
const PL=Object.keys(C.PLANS),sdOf=(nm,j)=>j*31+PL.indexOf(nm)+1;
const life=(nm,t,j)=>{const f=`${HD}/planned_${nm}_${j}.json`;if(!fs.existsSync(f))fs.writeFileSync(f,JSON.stringify(U.life('planned',nm,sdOf(nm,j),16)));return JSON.parse(fs.readFileSync(f))[t]};
let REAL=null,D=null;const hp=S=>S.foes.reduce((a,e)=>a+Math.max(0,e.hp||0),0);
for(const [k,name] of [['play',null],['end','(turn end: burn, poison, helpers)'],['step','(steps)']]){const o=X[k];X[k]=(S,...a)=>{if(S!==REAL)return o(S,...a);const id=name||S.hand[a[0]]?.id,h=hp(S),r=o(S,...a);const d=h-hp(S);if(d>0&&D)D[id]=(D[id]||0)+d;return r}}
const out={};
for(const nm of B.split(','))for(const t of TS.split(',').map(Number)){D={};let won=0,n=0;for(const j of JS.split(',').map(Number)){const h=life(nm,t,j);C.setSeed(sdOf(nm,j)*1009+t*131);const w=C.map(h,t);T.BOT.dmg_=S=>{REAL=S;T.think(S,{tries:12});S.ev.length=0;REAL=null};const O=T.run(GEAR.kit(h),w,sdOf(nm,j)+t,{who:'dmg_',tries:12});
n++;won+=!!O.won}
const s=Object.values(D).reduce((a,b)=>a+b,0)||1,L=Object.entries(D).sort((a,b)=>b[1]-a[1]).slice(0,6);
const start=Object.entries(D).filter(([k])=>CARDS[k]&&(CARDS[k].rung||1)===1).reduce((a,[,v])=>a+v,0)/s;
console.log(nm.padEnd(10),'t'+t,`won ${won}/${n}`,'starting cards',Math.round(start*100)+'%','|',L.map(([k,v])=>`${CARDS[k]?.n||k} ${Math.round(v/s*100)}`).join(', '))}
