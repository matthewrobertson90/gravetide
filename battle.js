'use strict';
// GRAVETIDE - battlefield renderer. Plays back the engine's event list as animation.
// WebGL2 path: Gfx (shaders, batches, post) driven by Field. If WebGL2 or the fx art is missing, Field.flat() draws the old way on the overlay canvas.
const { num, calm, Field } = (() => {
const ROWS = T10.rows, COLS = T10.cols, ROCK = 1, DEEP = 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), BTY = ['cold', 'fire', 'light', 'void', 'phys', 'cold'];
const num = v => v < 1000 ? String(Math.round(v)) : v < 1e6 ? (v / 1e3).toFixed(v < 1e4 ? 1 : 0) + 'k' : (v / 1e6).toFixed(v < 1e7 ? 1 : 0) + 'm';
const CALM = matchMedia('(prefers-reduced-motion:reduce)'), calm = () => CALM.matches;
const FXN = ['atlas', 'decal', 'noise', 'flame', 'smoke', 'boom', 'props'], FXP = FXN.map(n => 'fx/' + n);
// once the first screen has its own art: the effect sheets, then the graphics engine, then the common monsters, so nothing stalls or pops in mid-fight
{ let on = 0; const go = () => { if (on++) return; ART.load(FXP).then(() => { setTimeout(() => Field.warm(), 700); return ART.load(Object.keys(FOES).map(k => 'mon/' + k)); }); }; if (document.readyState === 'complete') go(); else { addEventListener('load', () => setTimeout(go, 200), { once: true }); setTimeout(go, 8000); } }
// pictures bound for the graphics card are decoded off the main thread and arrive ready to copy; if a host forbids that, the plain image does
const BM = new Map();
function pixels(k, pre = true) {
  let e = BM.get(k); if (e) return e.v; e = { v: null }; BM.set(k, e);
  e.pr = (self.createImageBitmap && self.fetch ? fetch('assets/' + k + '.webp', { cache: 'force-cache' }).then(r => { if (!r.ok) throw Error(r.status); return r.blob(); }).then(b => createImageBitmap(b, { premultiplyAlpha: pre ? 'premultiply' : 'none', colorSpaceConversion: 'none' })) : Promise.reject()).catch(() => ART.want(k)).then(v => e.v = v); return null;
}
const artPx = k => ART.get(k) && pixels(k), nap = ms => new Promise(r => setTimeout(r, ms));

// ---------- palette (display-referred, may go above 1 for bloom) ----------
const LC = { fire: [1, .42, .11], cold: [.36, .8, 1], light: [1, .84, .34], phys: [1, .85, .64], void: [.6, .28, 1], rite: [.24, 1, .68], dot: [.62, 1, .2], blood: [1, .13, .14], gold: [1, .72, .28], mint: [.3, 1, .72], white: [1, .97, .9] };
const RL = [[.75, .72, .62], [.36, .6, 1], [1, .82, .3], [1, .45, .12]];
const BFX = [ // per biome: fog colour, wetness, light shafts, ambient kinds, grade gain and lift, monster haze
  { fog: [.29, .42, .42], wet: .9, shaft: [.5, .85, .72, .30], amb: ['fly', 'rain'], gain: [1.02, 1, 1], lift: [.0, .010, .018], sat: 1.02, gr: [.95, 1], imm: 0.03, st: 'wet', sun: [0.42, 0.17] },
  { fog: [.42, .24, .19], wet: .5, shaft: [1, .5, .25, .26], amb: ['ember', 'ash'], gain: [1, 1, 1], lift: [.004, .008, .016], sat: 1, gr: [.9, 1], imm: 0, st: 'ash', sun: [0.45, 0.18] },
  { fog: [.23, .32, .44], wet: .75, shaft: [.6, .8, 1, .5], amb: ['mote', 'rain'], gain: [.99, 1, 1.03], lift: [.0, .010, .020], sat: 1.02, gr: [.95, 1], imm: 0.02, st: 'wet', sun: [0.3, 0.24] },
  { fog: [.29, .23, .36], wet: .6, shaft: [.75, .5, 1, .26], amb: ['spore', 'spore'], gain: [1, 1.01, 1], lift: [.004, .008, .020], sat: 1, gr: [.9, 1], imm: 0.012, st: 'moss', sun: [0.4, 0.2] },
  { fog: [.50, .43, .34], wet: .5, shaft: [1, .85, .6, .3], amb: ['sand', 'mote'], gain: [1.04, 1, .95], lift: [.004, .009, .016], sat: 1.02, gr: [.95, 1], imm: 0, st: 'dust', sun: [0.55, 0.16] },
  { fog: [.26, .44, .48], wet: 1, shaft: [.55, 1, 1, .36], amb: ['snow', 'fly'], gain: [1, 1, 1.01], lift: [.0, .010, .020], sat: 1, gr: [.9, 1], imm: 0.034, st: 'wet', sun: [0.4, 0.18] },
];
// materials understood by the batch shader
const M = { ATLAS: 0, PROP: 1, BOOM: 2, SMOKE: 3, FLAME: 4, BOLT: 5, SLASH: 6, RING: 7, FWALL: 8, ICEW: 9, BEAM: 10, DECAL: 11, FROST: 12, TENDRIL: 13, LOOT: 14, SHAFT: 15, MIST: 16, DOME: 17, UNDER: 18, FORE: 19, SOFT: 20 };
const A = { GLOW: 0, CORE: 1, STREAK: 2, FLARE: 3, ANA: 4, EMBER: 5, PUFF: 6, DROP: 7, FLAKE: 8, SPORE: 9, BUBBLE: 10, ASH: 11, RING: 12, RING2: 13, SHARD: 14, SHAFT: 15, RUNE: 16, EYE: 24, STAR: 25, SPIKY: 26, CURL: 27, CLAW: 28, RAIN: 29, BEAD: 30, WISP: 31, FOG: 32 };
const D = { CRACK: 0, SCORCH: 1, FROST: 2, ROT: 3, SIGIL: 4, EYE: 5, WARD: 6, ELEC: 7, FOAM: 8 };
const LG = 0, LF = ROWS + 1, LN = ROWS + 3, WR = 80, CX = 6, WC = 30; // layers: ground, one for every row, front. NSQ squares. WR rows of the place the ground sheet holds, CX points to a square on it

// ---------- shaders ----------
const VS = `#version 300 es
precision highp float; precision highp sampler2D;
layout(location=0) in vec2 aP; layout(location=1) in vec2 aU; layout(location=2) in vec4 aC; layout(location=3) in vec4 aM;
uniform vec4 uV; uniform vec4 uW; out vec2 vU; out vec2 vS; out vec4 vC; out vec4 vM;
void main(){ vec2 p=(aP-uW.xy)*uV.z+uW.xy+uW.zw; gl_Position=vec4(p.x*uV.x*2.-1.,1.-p.y*uV.y*2.,0,1); vS=gl_Position.xy*.5+.5; vU=aU; vC=aC; vM=aM; }`;
// phones differ from desktops where the language leaves a result open: pow() of a negative number and smoothstep() with its edges reversed. Both are spelled out here
const HEAD = `#version 300 es
precision highp float; precision highp sampler2D; out vec4 o;
float sq(float x){ return x*x; }
float sst(float a,float b,float x){ float d=b-a; x=clamp((x-a)/(abs(d)<1e-6?1e-6:d),0.,1.); return x*x*(3.-2.*x); }
#define smoothstep sst
vec3 ramp(float h,vec3 c){ vec3 w=c*(2.-c); return c*c*smoothstep(.02,.38,h)*.7+c*smoothstep(.2,.6,h)*.6+w*smoothstep(.48,.95,h)*.95+vec3(.45,.5,.4)*smoothstep(.86,1.12,h); }
vec3 lit(vec3 L){ return L/(1.+max(L.r,max(L.g,L.b))*.75); }
`;
const FS_FX = HEAD + `in vec2 vU; in vec2 vS; in vec4 vC; in vec4 vM; uniform sampler2D tA,tD,tN,tF,tK,tB,tR,tL,tO; uniform float uT;
vec4 book(sampler2D s,vec2 u,float f){ f=clamp(f,0.,35.); float a=floor(f),k=f-a,b=min(a+1.,35.); u=clamp(u,.012,.988); vec2 A=vec2(mod(a,6.),floor(a/6.)),B=vec2(mod(b,6.),floor(b/6.)); return mix(texture(s,(A+u)/6.),texture(s,(B+u)/6.),k); }
vec4 puff(vec4 t){ float h=pow(t.r,2.3)*1.3*vM.z; vec3 L=lit(texture(tL,vS).rgb); vec3 s=(vec3(.055,.065,.08)+vC.rgb*.10)*(.35+1.5*t.b)+L*(.25+.6*t.b)*.55; float a=t.a*vM.w; float q=t.a*max(vM.w,smoothstep(.12,.6,h)*.88); return vec4(ramp(h,vC.rgb)*(.22+1.05*t.b)*1.05+s*a,q)*vC.a; }
void main(){ int m=int(vM.x+.5); vec3 c=vC.rgb; float a=vC.a; vec2 u=vU;
 if(m==0){ float t=texture(tA,u).r; o=vec4(c*t*a,t*a*vM.y); }
 else if(m==1){ vec4 t=texture(tR,u); vec3 L=lit(texture(tL,vS).rgb); float g=dot(t.rgb,vec3(.4)); t.rgb=t.rgb*c*(vM.y+L*1.3)+c*pow(g,3.)*vM.z; float n=texture(tN,u*2.1).r; float k=smoothstep(vM.w,vM.w+.05,n+.02); o=vec4(t.rgb*a*k+c*t.a*(1.-smoothstep(vM.w+.02,vM.w+.14,n))*step(.001,vM.w)*k*1.5,t.a*a*k); }
 else if(m==2) o=puff(book(tB,u,vM.y)); else if(m==3) o=puff(book(tK,u,vM.y)); 
 else if(m==4){ vec4 t=book(tF,u,vM.y); float e=smoothstep(1.,.80,u.y+.10*abs(u.x-.5)); t.r*=.35+.65*e; o=puff(t)*e; }
 else if(m==5){ float v=u.y*u.y; float core=exp(-v*vM.z); o=vec4((c*max(0.,exp(-v*13.)-.002)*.55+mix(c,vec3(1.),.8)*core*2.4)*a,0.); }
 else if(m==6){ float v=u.y,n=texture(tN,vec2(u.x*.55+vM.z,v*.16+vM.z*3.)).r,n2=texture(tN,vec2(u.x*1.3-vM.y*.5,v*.5+vM.z)).b; float tail=smoothstep(0.,.75,u.x)*smoothstep(1.,.965,u.x); float e=smoothstep(-1.,.72,v)*smoothstep(1.,.9,v); float er=smoothstep(vM.y*1.15-.18,vM.y*1.15+.1,n*.72+e*.35); float edge=exp(-sq((v-.82)/.065)); float b=e*tail*er*(.35+n*.9); o=vec4((c*b*.42+mix(c,vec3(1.),.75)*(edge*2.2+n2*n2*e*.3)*tail*er)*a,b*vM.w*a); }
 else if(m==7){ float d=length(u),q=atan(u.y,u.x); float n=texture(tN,vec2(q*.32,d*.35-uT*.12)).r,n2=texture(tN,vec2(q*.955,d*.2+uT*.1)).b; float r=vM.y,w=vM.z; float x=(d-r)/w; float ring=exp(-x*x*1.6)*smoothstep(.12,.7,n*.55+n2*.75)*1.25; float tr=smoothstep(r+w,r,d)*smoothstep(r-w*7.,r,d)*n*n; o=vec4((c*(ring*.9+tr*.18*vM.w)+mix(c,vec3(1.),.5)*exp(-x*x*9.)*.7*n2)*a*smoothstep(1.,.95,d),0.); }
 else if(m==8){ float v=u.y; float n=texture(tN,vec2(u.x*.21+vM.y,v*.26-uT*.95)).r*.62+texture(tN,vec2(u.x*.52-vM.y+uT*.06,v*.5-uT*1.5)).r*.5; float e=vM.w; float h=n*1.45-v*(1.05+.5*(1.-e))-(1.-e)*.75+.17; h=clamp(h*1.2,0.,1.15)*smoothstep(0.,.07,v)*(.62+.75*texture(tN,vec2(u.x*.9+vM.y,v*.7-uT*1.9)).b); float al=smoothstep(.05,.42,h)*.9; o=vec4(ramp(h*vM.z,c),al)*a; }
 else if(m==9){ // breaking wave of slush and ice, travelling to +u
  float n=texture(tN,vec2(u.x*.5-uT*.7,u.y*.35+uT*.15)).r,g=texture(tN,vec2(u.x*1.1-uT*.35,u.y*.8)).g; float top=pow(clamp(u.x/.72,0.,1.),1.7)*.8+.05+(n-.5)*.17; float lip=.74+.2*sin(clamp(u.y/.85,0.,1.)*2.6)-u.y*.08+(n-.5)*.09; float body=smoothstep(top+.02,top-.05,u.y)*smoothstep(lip+.012,lip-.03,u.x)*smoothstep(0.,.2,u.x); float crest=exp(-sq((u.y-top+.05)/.085))*smoothstep(.12,.7,u.x)*smoothstep(lip+.03,lip-.02,u.x)+exp(-sq((u.x-lip+.03)/.05))*smoothstep(top+.03,top-.1,u.y);
  vec3 deep=mix(vec3(.015,.10,.17),c*.62,pow(clamp(u.y/max(top,.05),0.,1.),1.6)); deep+=c*pow(g,3.)*.5; vec3 L=lit(texture(tL,vS).rgb); float al=clamp(body*.86+crest*.8,0.,1.); o=vec4((deep*body+vec3(.72,.92,1.)*crest*(.35+n)+L*body*.3),al)*a; }
 else if(m==10){ float v=u.y; float n=texture(tN,vec2(u.x*vM.w-uT*2.6,v*.22+vM.z)).r,n2=texture(tN,vec2(u.x*vM.w*2.3-uT*4.1,v*.4-vM.z)).b; float w=vM.y; float b=smoothstep(w,0.,abs(v)+(n-.5)*.5*w); float core=exp(-sq(v/(w*.2+.001))); o=vec4((c*b*(.45+n2*1.4)+mix(c,vec3(1.),.85)*core*2.8)*a,0.); }
 else if(m==11){ vec4 t=texture(tD,u); float vis=smoothstep(t.b-.015,t.b+.03,vM.y); float fr=exp(-sq((vM.y-t.b)/.09))*step(vM.y,1.2); vec3 gl=c*t.g*vis*(vM.z+fr*2.)+vec3(1.,.95,.85)*t.g*t.g*vis*fr; float al=t.r*vis*vM.w; o=vec4(vec3(.012,.03,.036)*al+gl,al)*a; }
 else if(m==12){ vec4 t=texture(tD,u); float vis=smoothstep(t.b-.02,t.b+.06,vM.y); vec3 L=lit(texture(tL,vS).rgb); float al=t.r*vis*vM.w; o=vec4((c*(.32+t.g*.8)+L*.35)*al+c*t.g*vis*vM.z,al*.85)*a; }
 else if(m==13){ float v=u.y; float n=texture(tN,vec2(u.x*.35-uT*.5+vM.z,v*.15+vM.z*2.)).r,n2=texture(tN,vec2(u.x*.8-uT*.9,v*.3+vM.z)).b; float b=(1.-abs(v))*1.35-.3+ (n-.5)*1.5-vM.y*1.1; float s=smoothstep(0.,.3,b); float rim=s*smoothstep(.62,.12,b); vec3 k=mix(vec3(.035,.012,.06),c*.32,n2); float ed=smoothstep(0.,.12,u.x)*smoothstep(1.,.86,u.x); o=vec4(k*s+c*rim*1.45+mix(c,vec3(1.),.5)*pow(n2,4.)*s*1.2,s*.82)*a*ed*vec4(1,1,1,vM.w); }
 else if(m==14){ float v=u.y,h=u.x; float n=texture(tN,vec2(v*.12+vM.z,h*vM.w-uT*.32)).r,n2=texture(tN,vec2(v*.3-vM.z,h*vM.w*2.-uT*.75)).b; float f=pow(clamp(1.-h,0.,1.),1.25)*smoothstep(0.,.02,h+.012); float soft=pow(max(0.,1.-abs(v)),2.6),core=exp(-sq(v/.075)); o=vec4((c*soft*(.18+n*n*1.2+n2*.35)+mix(c,vec3(1.),.72)*core*(1.3+n))*f*a*vM.y,0.); }
 else if(m==15){ float n=texture(tN,vec2(u.x*.22+vM.y+uT*.006,.3+vM.y)).r*texture(tN,vec2(u.x*.5-uT*.004,u.y*.12+vM.y)).r; float e=smoothstep(0.,.3,u.x)*smoothstep(1.,.7,u.x)*smoothstep(1.,.35,u.y)*smoothstep(0.,.1,u.y); o=vec4(c*e*smoothstep(.12,.55,n)*a,0.); }
 else if(m==16){ float n=texture(tN,vS*vec2(.7,.5)+vec2(uT*.012+vM.z,vM.z)).r; float t=texture(tA,u).r*(.45+n*1.1); vec3 L=lit(texture(tL,vS).rgb); o=vec4((c+L*.5)*t*a,t*a*vM.y); }
 else if(m==18){ float n=texture(tN,vec2(u.x*.55+uT*.05,u.y*.4+uT*.4)).r,g=texture(tN,vec2(u.x*.9-uT*.1,u.y*.55+uT*.55)).g; float v=u.y; float cr=smoothstep(.62,.95,v+(n-.5)*.35); float al=smoothstep(0.,.45,v)*smoothstep(1.,.9,v)*.85; vec3 L=lit(texture(tL,vS).rgb); vec3 w=mix(vec3(.01,.12,.15),c*.7,v*n*1.6)+c*pow(g,4.)*.8+vec3(.85,1.,1.)*cr*(.35+n)+L*.3; o=vec4(w*al,al)*a; }
 else if(m==19){ vec4 t=texture(tO,u,vM.y); vec3 L=lit(texture(tL,vS).rgb); o=vec4((t.rgb*c*1.25+t.rgb*L*.9*vM.z),t.a)*a; }
 else if(m==20){ float v=u.y; float n=texture(tN,vS*vec2(5.,7.)).r; o=vec4(c*exp(-v*v*vM.y)*smoothstep(1.,.8,abs(v))*(.55+.9*n)*a,0.); } // light lying on the ground, no brighter in its middle than its colour
 else { float d=length(u); float n=texture(tN,u*.35+vec2(0.,-uT*.12)).g,n2=texture(tN,u*.5+vec2(uT*.05,uT*.09)).b; float r=smoothstep(.74,.98,d)*smoothstep(1.,.975,d); float in_=smoothstep(1.,.96,d); float hit=exp(-sq((d-vM.y)/.09)); o=vec4((c*(r*1.1+in_*(.05+pow(n,2.)*.5*(.25+d)+n2*n2*.25)+hit*.8*in_)+vec3(1.)*pow(r,4.)*.5)*a,in_*.07*a); }
 // soft clamp: bright light covers rather than piling up
 float mc=max(o.r,max(o.g,o.b)); o.rgb*=1./(1.+max(0.,mc-.9)*.55); o.a=max(o.a,min(m==0||m==7?.45:.75,mc*mc*(m==0||m==7?.2:.42))); }`;
const FS_LIGHT = HEAD + `in vec2 vU; in vec4 vC; in vec4 vM; void main(){ float d=dot(vU,vU); float f=max(0.,1.-d); o=vec4(vC.rgb*f*f*vC.a,0.); }`;
const FS_DIST = HEAD + `in vec2 vU; in vec2 vS; in vec4 vC; in vec4 vM; uniform sampler2D tN; uniform float uT;
void main(){ vec2 d; if(vM.x<.5){ float l=length(vU); float x=(l-vM.y)/vM.z; d=vU/(l+.001)*exp(-x*x)*vC.a*sign(.2-x*.0); d.y=-d.y; } else { vec4 n=texture(tN,vU*.3+vec2(vM.y,-uT*.55)); float e=max(0.,1.-dot(vU,vU)); d=(vec2(n.r,texture(tN,vU*.34+vec2(.4+vM.y,-uT*.7)).r)-.5)*e*vC.a; } o=vec4(max(d,0.),max(-d,0.)); }`;
// creatures: a mesh bent by its bones. Everything about each one sits in one row of a table, so a pack of the same kind goes down in a single call
const VS_SPR = `#version 300 es
precision highp float; precision highp sampler2D; precision highp int;
layout(location=0) in vec4 aP; layout(location=1) in uvec4 aB; layout(location=2) in vec4 aW; uniform vec4 uV,uW; uniform float uT,uMode; uniform vec2 uSun; uniform int uI0; uniform sampler2D tL,tP,tW;
out vec4 vU4; out vec4 vS4; out vec4 vL4; flat out vec4 uQ,uA,uB,uO,uD,uF,uTn,uHt,uX; flat out float uTurn; flat out vec4 uL,uK;
#define H(i) texelFetch(tP,ivec2(i,r),0)
void main(){ int r=uI0+gl_InstanceID; vec4 P=H(0),K=H(2); uQ=H(1); uA=H(3); uB=H(4); uO=H(5); uD=H(6); uF=H(7); uTn=H(8); uHt=H(9); uX=H(10); uTurn=H(11).x; uL=vec4(H(11).yzw,0.); uK=H(12); { vec2 z=(P.xy-uW.xy)*uV.z+uW.xy+uW.zw; uL.w=min(1.,textureLod(tW,vec2(z.x*uV.x,1.-z.y*uV.y),0.).r); } vec3 q3=vec3(aP.xy,1.); vec4 w=uX.w>.5?vec4(1,0,0,0):aW; vec2 q=vec2(0.);
 for(int i=0;i<4;i++) if(w[i]>0.){ int b=13+int(aB[i])*2; q+=w[i]*vec2(dot(H(b).xyz,q3),dot(H(b+1).xyz,q3)); }
 float feet=uTn.w, h=max(0.,(feet-aP.y)/feet); q.x+=aP.z*sin(uT*3.1+aP.y*17.+uQ.w)*.011*K.w; q.y+=aP.z*sin(uT*2.3+aP.x*21.+uQ.w)*.004*K.w; float x=(q.x-.5)*uQ.z, y=feet-q.y; x*=K.x; y*=K.y; x+=K.z*y;
 if(uX.y>0.){ float m=uX.y; x*=1.+m*max(0.,.55-y)*2.6; x+=sin(y*38.+uT*7.+uQ.w)*.018*m; y*=1.-m*(.86+.1*sin(q.x*31.)); } y-=P.w; 
 vec2 p; float S=P.z; if(uMode<.5) p=P.xy+vec2(x,-y)*S; else if(uMode<1.5) { vec2 m=vec2(x+y*uSun.x,y*uSun.y); if(dot(uL.yz,uL.yz)>0.){ vec2 g=normalize(uL.yz); m=mix(m,x*vec2(mix(.55,1.,abs(g.y)),g.x*.34)+y*uL.yz,min(1.,uL.x)); } p=P.xy+m*S; } else p=P.xy+vec2(x+(sin(y*41.+uT*2.2)+.6*sin(y*87.-uT*1.5))*(.003+.026*max(y,0.)),y*.62+.004)*S;
 p=(p-uW.xy)*uV.z+uW.xy+uW.zw; gl_Position=vec4(p.x*uV.x*2.-1.,1.-p.y*uV.y*2.,0,1); vS4.xy=gl_Position.xy*.5+.5; vU4=vec4(aP.xy,h,y); vec2 s=clamp(vS4.xy,.01,.99); vec3 L=textureLod(tL,s,0.).rgb; L/=1.+max(L.r,max(L.g,L.b))*.75; vL4=vec4(L,aP.w); float e=.035; vec3 z=vec3(1); vec2 g=vec2(dot(textureLod(tL,s+vec2(e,0),0.).rgb-textureLod(tL,s-vec2(e,0),0.).rgb,z),dot(textureLod(tL,s+vec2(0,e),0.).rgb-textureLod(tL,s-vec2(0,e),0.).rgb,z)); vS4.zw=g/(length(g)+.08)*vec2(sign(uQ.z),-1.); }`;
const SPR_IN = `in vec4 vU4; in vec4 vS4; in vec4 vL4; flat in vec4 uQ,uA,uB,uO,uD,uF,uTn,uHt,uX,uL,uK; uniform sampler2D tX,tN; uniform float uT,uNt;
#define vU vU4.xy
#define vH vU4.z
#define vS vS4.xy
#define vG vS4.zw
#define vL vL4.rgb
#define uLod uQ.y
`;
// uWh: the round things in this picture (middle, half width, half height). Whatever lies inside one is read turned, so spokes really go round
const FS_SPR = HEAD + SPR_IN + `flat in float uTurn; uniform vec4 uWh[3]; uniform int uWn; uniform vec4 uPc,uPa; uniform vec4 uPf[32];
float pf(float a,int o){ float q=fract(a/6.2831853)*64.; int i=int(q)&63,j=(i+1)&63; float x=uPf[o+(i>>2)][i&3],y=uPf[o+(j>>2)][j&3]; return mix(x,y,fract(q)); }
void main(){ if(uX.w>.5){ vec2 dx=dFdx(vU4.xy),dy=dFdy(vU4.xy); if(abs(vL4.a-floor(vL4.a+.5))>.03||min(dot(dx,dx),dot(dy,dy))*uX.w*uX.w<.3) discard; } vec2 u=vU; float wn=texture(tN,vS*vec2(2.1,3.4)+vec2(uT*.05,0.)).r; float zz=vU4.w+(wn-.5)*.022; if(uX.x>.5&&zz<0.) discard; float in_=step(0.,u.x)*step(u.x,1.)*step(0.,u.y)*step(u.y,1.); vec4 t; float dl=1.,hd=1.; if(uWn<0){ vec2 gx=dFdx(vU)*.76,gy=dFdy(vU)*.76,d=vec2((u.x-uPc.x)/uPc.z,u.y-uPc.y); float r=length(d); if(r>uPc.w&&r<.5){ float th=atan(d.y,d.x),sa=th-uTurn; if(uPa.y>0.) sa=uPa.x+mod(sa-uPa.x,uPa.y); if(r<pf(th,16)){ if(r<pf(sa,0)){ u=uPc.xy+r*vec2(cos(sa)*uPc.z,sin(sa)); dl=mix(1.,mix(.5,1.2,smoothstep(.12,-.12,d.y)),uPa.z*smoothstep(uPc.w,uPc.w+.04,r)); } else if(r<pf(th,0)) in_=hd=0.; } } t=textureGrad(tX,u,gx,gy)*in_; t.rgb*=dl; } else if(uWn>0){ vec2 gx=dFdx(vU)*.76,gy=dFdy(vU)*.76; float C=cos(uTurn),S=sin(uTurn); for(int i=0;i<uWn;i++){ vec4 e=uWh[i]; vec2 d=(u-e.xy)/e.zw; if(dot(d,d)<1.){ if(e.z<0.){ float q=mod(uTurn+.3927,.7854)-.3927; C=cos(q); S=-sin(q); } u=e.xy+vec2(C*d.x+S*d.y,C*d.y-S*d.x)*e.zw; break; } } t=textureGrad(tX,u,gx,gy)*in_; } else t=texture(tX,u,-.4)*in_; float a=t.a; vec3 c=t.rgb; vec2 nu=u*1.0+uQ.w*.37;
 float b=(textureLod(tX,clamp(u,0.,1.),uLod).a+textureLod(tX,clamp(u,0.,1.),uLod+1.).a)*.5; vec2 of=max(vec2(0.),max(-u,u-1.)); b*=exp(-dot(of,of)*380.)*hd; if(a<.003&&b<.003){ o=vec4(0.); return; } float lum=dot(c,vec3(.3,.55,.15)); float rimA=clamp(a-textureLod(tX,u+vG*.03,1.5).a,0.,1.);
 float ry=clamp(a-textureLod(tX,u+vec2(sign(uQ.z)*.022,-.018)*uQ.x,1.2+(1.-uQ.x)*1.2).a,0.,1.); c=c*uTn.rgb*uB.z*(1.+vL*.42)+vL*rimA*.5+vec3(.62,.72,.78)*ry*.05*smoothstep(.05,.4,vH); c*=mix(.62,1.,smoothstep(-.01,.12,vH)); c=mix(c,uF.rgb*a,uF.a*(.75+.25*(1.-vH)));
 float n=texture(tN,nu*.9).r; vec4 nz=texture(tN,nu*1.7+vec2(0.,uT*.11));
 // one lantern. Whoever it does not reach is cool and dim with a cold edge; whoever it reaches is lit from its side, with his far side in the dark
 { float dk=uNt*(1.-min(1.,uL.x))*(1.-.6*uL.w)*mix(.72,1.,smoothstep(.4,1.,uQ.x)); if(dk>.004){ float q=dot(c,vec3(.3,.55,.15)); vec3 d=mix(vec3(q),c,.48)*vec3(.47,.60,.71)+vec3(.20,.37,.46)*ry*(.35+.5*vH); c=mix(c,d,dk); }
  if(uL.x>.004){ vec2 e=vec2(.026,0.); float A3=textureLod(tX,u+e.xy,uLod-.6).a-textureLod(tX,u-e.xy,uLod-.6).a,A4=textureLod(tX,u+e.yx,uLod-.6).a-textureLod(tX,u-e.yx,uLod-.6).a; vec2 e2=vec2(.011,0.); vec3 w=vec3(.4,.5,.1); float l1=dot(textureLod(tX,u+e2.xy,2.).rgb-textureLod(tX,u-e2.xy,2.).rgb,w),l2=dot(textureLod(tX,u+e2.yx,2.).rgb-textureLod(tX,u-e2.yx,2.).rgb,w);
   vec3 N=normalize(vec3(-vec2(A3,A4)*1.5-vec2(l1,l2)*.85,.62)); vec3 ld=normalize(vec3(-uL.y*sign(uQ.z)*1.25,-uL.z*1.5+.10,.62)); float nl=dot(N,ld),key=smoothstep(-.15,1.,nl),lum1=dot(c,w); float low=mix(1.12,.80,smoothstep(.2,1.,vH)); vec3 H_=normalize(ld+vec3(0.,0.,1.)); float sp=pow(max(dot(N,H_),0.),16.)*smoothstep(.05,.5,lum1);
   vec3 lt=mix(vec3(dot(c,vec3(.3,.55,.15))),c,.86)*(vec3(.30,.31,.34)+vec3(1.72,1.22,.72)*key*low)+vec3(1.,.66,.30)*(sp*.34+clamp(a-textureLod(tX,u+ld.xy*.030,1.6).a,0.,1.)*.62*smoothstep(-.2,.4,nl))*a*low; c=mix(c,lt,min(1.,uL.x)); } }
 if(uA.x>.01){ float cov=smoothstep(0.,.12,uA.x*1.45-vH*.8-n*.4); float ln=nz.g*0.+texture(tN,nu*1.35).g; vec3 ice=mix(vec3(.03,.2,.34),vec3(.62,.93,1.08),smoothstep(.03,.62,lum+pow(ln,3.)*.16))*a; ice+=vec3(.75,.95,1.)*pow(ln,4.)*.55*a+vec3(.8,1.,1.1)*clamp(a-b+.12,0.,1.)*a*1.15; ice+=vec3(1.)*pow(max(0.,sin((u.x+u.y*1.4)*5.-uT*1.3)),60.)*.5*a; c=mix(c,c*.35+ice*(.7+vL*.5)*.72,cov*.8); }
 if(uA.y>.01){ float f=texture(tN,vec2(nu.x*1.9,nu.y*1.1+uT*.62)).r*.6+texture(tN,vec2(nu.x*3.4,nu.y*1.9+uT*1.05)).r*.55; float h=clamp((f-.56-smoothstep(.0,.16,vH)*.5)*3.,0.,1.); c=mix(c,c*vec3(1.05,.92,.86),uA.y*.4); c+=ramp(h,vec3(1.,.42,.1))*a*uA.y*.45+vec3(1.,.36,.08)*ry*.2*uA.y; }
 if(uA.z>.01){ float dr=smoothstep(.55,.95,texture(tN,vec2(nu.x*2.6,nu.y*.55-uT*.13)).b); c=mix(c,c*vec3(.86,1.06,.7),uA.z*.6); c+=vec3(.36,.85,.12)*dr*a*.42*uA.z*smoothstep(.75,.2,vH)+vec3(.35,.8,.15)*ry*.35*uA.z; }
 if(uA.w>.01){ float k=floor(uT*13.); vec2 j=fract(vec2(k*.371,k*.733)); float l=texture(tN,nu*.75+j).b; l=smoothstep(.9,.99,l); c+=vec3(1.,.9,.5)*l*1.3*a*uA.w*step(.55,fract(k*.618))+vec3(1.,.8,.3)*ry*.35*uA.w; }
 if(uB.x>.01){ float s=smoothstep(.75,1.,sin(vH*26.+uT*3.)*.5+.5); c+=vec3(.2,1.,.66)*(ry*.7+s*.05)*a*uB.x; }
 if(uB.y>.01) c=mix(c,c*vec3(1.15,.6,.58),uB.y*.5*smoothstep(.7,.1,vH));
 float oa=0.; if(uO.a>.001){ float ed=smoothstep(.04,.42,b)*(1.-a)*smoothstep(.975,.93,u.y); float w=.55+.75*texture(tN,vec2(nu.x*1.3,nu.y*1.1+uT*.35)).r; c+=uO.rgb*ed*w*uO.a*.42; c+=uO.rgb*clamp(a-b+.02,0.,1.)*a*uO.a*.14; oa=ed*.14*min(1.,uO.a); }
 c=mix(c,(uHt.rgb*.55+vec3(.75))*a*(.75+lum),uHt.a);
 float dh=smoothstep(.0,.55,b)*(1.-a)*.34*uB.w; float al=a+max(oa,dh); if(uD.a>.001){ float dn=n*.62+texture(tN,nu*2.7).r*.2+vH*.18; float k=uD.a*1.12; float vis=smoothstep(k-.01,k+.02,dn); float eg=smoothstep(k+.075,k+.005,dn)*a; c=c*vis+(uD.rgb*1.7*eg+vec3(1.,.95,.85)*smoothstep(k+.022,k,dn)*a*1.2)*vis; al*=vis; }
 if(uX.z>.001){ float d=smoothstep(uX.z*1.05,uX.z*.25,zz); float ln=exp(-sq((zz-uX.z*.95)/.006)); c=mix(c,uF.rgb*(.35+vL)*a,d*.62)+ (uF.rgb*.8+vec3(.25)+vL*.5)*ln*a*.55; al*=1.-d*.72; c*=1.-d*.55; }

 // a ward: a skin of pearl over him, thin as oil on water, thickest where it turns away
 if(uK.x>.01||uK.y>.01){ float th=texture(tN,nu*.42+vec2(uT*.017,-uT*.031)).r*2.1+vH*1.1+(1.-b)*1.3; vec3 ir=.5+.5*cos(6.2832*(th+vec3(0.,.33,.67))); vec3 pr=mix(vec3(.62,.86,.98),vec3(.98,.94,.84),smoothstep(.2,.8,ir.g)); /* pearl: two pale tones. In all colours it looked like a fault */ float sk=exp(-sq((b-.30)/.13))*(1.-a),fr=smoothstep(1.02,.45,b)*a,sw=smoothstep(.56,.80,texture(tN,nu*.8+vec2(-uT*.05,uT*.035)).g)*a,ln=pow(max(0.,sin(vH*5.2+u.x*3.-uT*.9)),24.)*a; float k=uK.x; c+=pr*(sk*.95+fr*.34+sw*.16+ln*.30+.045*a)*k; al=max(al,sk*.50*k); float br=uK.y; if(br>.01){ float cr=smoothstep(.70,.98,texture(tN,nu*1.2+.3).g); c+=vec3(.85,1.,1.05)*(cr*a*1.3+sk*1.4)*br; } }
 // stone grown over him
 if(uK.w>.01){ float m=smoothstep(.40,.56,texture(tN,nu*.75+.17).r+.18*(1.-vH))*a,ck=pow(texture(tN,nu*1.5+.4).g,3.); float q=dot(c,vec3(.34,.5,.16)); c=mix(c,(vec3(q)*vec3(1.02,1.05,1.02)*1.12+vec3(.035,.045,.045)*a)*(1.-ck*.55),m*.78*uK.w); }
 // gone thin: the inside goes, the outline stays, so he can still be read. Before a square he only covers with his head, only the head goes
 float th_=uK.z<0.?mix(1.+uK.z,sqrt(1.+uK.z),smoothstep(1.,.45,b)*smoothstep(.2,.9,a)):1.-uK.z*smoothstep(.34,.62,zz); o=vec4(c,al)*uB.w*th_; }`;
const FS_SHD = HEAD + SPR_IN + `uniform float uMode,uBr;
void main(){ if(vU4.w<0.||uX.w>.5&&abs(vL4.a-floor(vL4.a+.5))>.03) discard; vec2 u=vU; float hh=vU4.w; if(uMode<1.5){ float a=textureLod(tX,u,uLod-1.5+hh*3.2).a; a*=.72*(1.-smoothstep(0.,1.05,hh)*.85)*uB.w*(1.-uD.a); a/=1.+dot(vL,vec3(.9)); if(uL.x>.01){ float z=textureLod(tX,u,uLod-2.2+hh*2.4).a*.86*(1.-smoothstep(.25,1.02,hh)*.72)*uB.w*(1.-uD.a)*smoothstep(-.02,.06,hh); a=mix(a,z,min(1.,uL.x)); } o=vec4(mix(vec3(.018,.048,.072),vec3(.020,.016,.018),min(1.,uL.x))*a,a); } else { float f=1.-smoothstep(.04,.44,hh); if(f<.004) discard; vec4 t=textureLod(tX,u,.8+hh*4.5); float n=texture(tN,vS*vec2(1.3,7.)+vec2(.13,uT*.012)).r; float k=(.45+.55*smoothstep(.32,.6,n))*f*uB.w*(1.-uD.a)*uBr; vec3 rf=mix(vec3(dot(t.rgb,vec3(.3,.55,.15))),t.rgb,.7); o=vec4(rf*mix(vec3(.80,1.02,1.16)*mix(1.,.42,uNt),vec3(2.3,1.45,.72),min(1.,uL.x))*(.72+vL),t.a*.78)*k; } }`;
const VS_FULL = `#version 300 es
precision highp float;
out vec2 vS; void main(){ vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.); vS=p*.5+.5; gl_Position=vec4(p,0,1); }`;
const NCR = `#define NC ${COLS}.
#define NR ${ROWS}.
`; // the board, for the shaders
const FS_BG = HEAD + NCR + `in vec2 vS; uniform sampler2D tX,tN,tL,tG,tW; uniform float uNt; uniform vec4 uV,uW; uniform vec2 uR; uniform vec4 uI; uniform vec4 uCam; uniform float uT,uWet,uHz,uFl,uFk; uniform vec3 uFog; uniform vec3 uGr;
// the shore under everybody's feet. uP: far edge, near edge, how much narrower the far edge is, where the board's plane meets the sky. uS: the row of the place that lies at the far edge, width of a square, half the screen, drop a row at the far edge
// uK: squares in one piece of the ground picture, 1 when a square is one flagstone, how much of the painting's own ground stays, how far the skyline has come nearer
uniform vec4 uP,uS,uK; uniform vec2 uX; uniform float uHi; // uX: the column of the place at the window's left edge, how many columns the place has
 uniform vec3 uG; // uG: how much the sky is pressed, how far the near ground is drawn out, over what height
void main(){ vec2 s=vec2(vS.x*uR.x,(1.-vS.y)*uR.y); vec2 p=(s-uW.xy-uW.zw)/uV.z+uW.xy; float v=(p.y-uHz)/(uR.y-uHz); float dp=v>0.?.22+.78*v:.22+.12*v; float ey=p.y-uHz; ey=ey<0.?ey*uG.x:ey-uG.y*pow(min(1.,ey/uG.z),1.5); vec2 uv=(vec2(p.x,uHz+ey)+uCam.xy*mix(dp,.22,uHi))*uI.zw+uI.xy; float uh=(uHz+uCam.y*.22)*uI.w+uI.y; uv=vec2(.5,uh)+(uv-vec2(.5,uh))*(1.-uK.w);
 float a=1.-uP.z,q=1.,sc,row; if(p.y>uP.x){ sc=uP.z+a*(p.y-uP.x)/(uP.y-uP.x); row=NR*(1.-uP.z/sc)/a; } else { float g=uP.x-uP.w; q=clamp((p.y-uP.w)/g,.004,1.); sc=uP.z*(1.-.5*(1.-q)*(1.-q)); row=g/uS.w*log(q); }
 vec2 w=vec2((p.x-uS.z)/(uS.y*sc)+NC*.5+uX.x,row+uS.x); vec4 n=texture(tN,w*vec2(.052,.047)+vec2(uT*.004,uT*.006)); vec4 n2=texture(tN,w*vec2(.13,.115)+vec2(-uT*.013,uT*.010)); float gd=smoothstep(0.,.05,v);
 vec3 c=texture(tX,uv,-.6).rgb; float lum=dot(c,vec3(.3,.55,.15)); float mxc=max(c.r,max(c.g,c.b)),hot=smoothstep(.5,.85,mxc)*smoothstep(.25,.6,mxc-min(c.r,min(c.g,c.b))); c=mix(vec3(lum),c,mix(uGr.z,1.,hot));
 float side=smoothstep(-1.9,-.35,w.x)*smoothstep(uX.y+1.9,uX.y+.35,w.x),m=smoothstep(.02,.85,q)*side*uHi*step(uP.w,p.y); float sh=lum,wp=uWet*.35;
 if(m>.002){ // the painting keeps its light, the ground moves under it
  vec3 lp=texture(tX,uv,5.).rgb*.7+texture(tX,uv,6.2).rgb*.3; float ll=dot(lp,vec3(.3,.55,.15)); lp=mix(vec3(ll),lp,mix(uGr.y,1.,.35)); float mid=1.-smoothstep(NC*.5-1.2,NC*.5+.8,abs(w.x-uX.x-NC*.5)),bs=mid*.8; vec2 t=w/uK.x; vec3 d=texture(tG,t,bs).rgb; vec2 nk=uK.y>.5?(floor(w)+.5)*.137:w*.047; float k=smoothstep(.44,.56,texture(tN,nk+.31).r); vec3 d2=texture(tG,(vec2(-w.x,w.y)+vec2(1.,2.))/uK.x,bs).rgb; d=mix(d,d2,k)*2.5; float dl=dot(d,vec3(.3,.55,.15)); d=mix(vec3(1.),d,smoothstep(.05,.95,q)*uK.z*(1.-.42*mid));
  vec3 g=(lp*.80+uFog*.026)*d*(1.-.14*mid)*(.86+.30*texture(tN,w*.021+.6).r); float pud=smoothstep(.50,.72,texture(tN,w*vec2(.085,.10)+.17).r+(1.-dl)*.16)*uWet; // standing wet: it is darker, and the sky lies in it
  vec2 ru=vec2(uv.x+(n2.r-.5)*.02,uh-(uv.y-uh)*.40-(n2.b-.5)*.03); vec3 rf=texture(tX,ru,2.6).rgb; g=mix(g,g*.42+rf*(.30+.34*exp(-max(v,0.)*2.2)),pud*.82); wp=pud*.85+.15*uWet; g+=rf*pow(clamp(dl-.95,0.,1.),1.4)*.5*uWet*(1.-.6*mid); c=mix(c,g,m); sh=mix(lum,dot(g,vec3(.3,.55,.15)),m); }
 c*=mix(1.,.62,(1.-side)*uHi*smoothstep(-.02,.22,v)); float pl=smoothstep(-.04,.10,v)*smoothstep(uGr.x*1.18,uGr.x*.72,abs(p.x/uR.x-.5)); c=mix(c,c*.9,pl);
 c*=mix(1.,(.84+.24*n.r),gd*uCam.z); float ca=texture(tN,w*vec2(.105,.10)+vec2(uT*.017,-uT*.008)).g; float gl=pow(ca*n2.g,1.6); c+=(c*1.6+uFog*.35)*gl*uWet*gd*smoothstep(.12,.5,sh)*.26*(1.-.45*side*uHi)*(.3+n.r);
 { // night, and what your lamp makes of it
  float wl=texture(tW,vS).r,q=dot(c,vec3(.3,.55,.15)); c=mix(c,mix(vec3(q),c,.6)*vec3(.55,.67,.77),uNt*(1.-min(1.,wl*1.15))*mix(.62,1.,smoothstep(-.06,.10,v))); if(wl>.004){ float r1=smoothstep(.30,.78,n2.r*.65+n.b*.5); vec2 j=vec2((n2.r-.5)*.05,(n2.b-.5)*.10); float w2=texture(tW,vS+j).r; c+=(c*1.35+vec3(.070,.066,.060))*vec3(1.72,1.06,.50)*wl*(.72+.55*r1)*1.55; float gt=pow(max(0.,1.-abs(n2.g+ca-1.)*3.4),4.); c+=vec3(1.,.60,.25)*w2*w2*(gt*.55+.05)*wp; } }
 vec3 L=lit(texture(tL,vS).rgb); c+=(c*L*.95+L*.025*(1.+gd))*mix(.3,1.,gd);
 float sk=1.-smoothstep(-.02,.06,v); c+=vec3(.62,.72,1.)*uFl*sk*(.25+lum)+c*uFl*.35*(1.-sk);
 float f=exp(-abs(v)*(v>0.?6.5:9.))*(.3+n2.r*.75)+smoothstep(.15,.95,n.r*n2.r*2.1)*.30*gd*(1.-v*.6); c=mix(c,uFog*(1.+uFl)+L*.4,clamp(f*.10,0.,.2)*uCam.w); if(uHi>.5) c=mix(c,uFog*(1.05+.5*n2.r)+L*.3,exp(-sq((q-.30)/.42))*step(0.,v)*.42*side); if(uFk>.001){ vec4 fn=texture(tN,vec2(p.x/uR.x*.5+uT*.006,p.y/uR.y*.62-uT*.003)); float w=clamp(uFk*(.35+1.15*exp(-max(v,0.)*2.4))*(.66+.6*fn.r)+smoothstep(.55,1.,uFk)*.12,0.,.94); c=mix(c,(uFog*.42+vec3(.36,.40,.40))*(.72+.4*fn.b)+L*.35,w); } o=vec4(max(c,0.),1.); }`;
const VS_GRID = `#version 300 es
precision highp float;
layout(location=0) in vec4 aG; uniform vec4 uV,uW; out vec2 vG; out vec2 vS; void main(){ vec2 p=(aG.xy-uW.xy)*uV.z+uW.xy+uW.zw; gl_Position=vec4(p.x*uV.x*2.-1.,1.-p.y*uV.y*2.,0,1); vS=gl_Position.xy*.5+.5; vG=aG.zw; }`;
const FS_GRID = HEAD + NCR + `in vec2 vG; in vec2 vS; uniform sampler2D tN,tL,tC,tE,tM,tW; uniform float uT,uPx,uOf,uOy,uSea,uMk,uNt; uniform vec3 uX; uniform vec3 uInk;
// tC, tE: what lies on the ground, six points to a square, smooth. tM: the marks of the fight, painted flat by Field.paint (6_ten.js)
vec2 cu(vec2 w){ return vec2((w.x+1.)/WCF,w.y/WRF); }
float rim(float v,float a,float b,float c,float d){ return smoothstep(a,b,v)*(1.-smoothstep(c,d,v)); }
void main(){ vec2 g=vec2(vG.x-uX.x,vG.y-uOf),w=vec2(g.x+uX.y,g.y+uOy),i=floor(g),f=g-i; bool in_=g.x>0.&&g.x<NC&&g.y>0.&&g.y<NR; vec4 n=texture(tN,w*.19),n2=texture(tN,w*.61+.3); vec2 e=min(f,1.-f); float wd=.022+uPx*.5; float fx=smoothstep(-.30,.25,w.x)*smoothstep(uX.z+.30,uX.z-.25,w.x)*(uX.z>NC+.5?mix(.55,1.,smoothstep(-.12,.02,g.x)*smoothstep(NC+.12,NC-.02,g.x)):1.),fade=fx*smoothstep(-.6,.5,vG.y)*smoothstep(NR+.3,NR-.3,vG.y); float wear=smoothstep(.34,.66,n.r+(n2.r-.5)*.5);
 vec3 L=lit(texture(tL,vS).rgb); vec3 c=vec3(0.); float al=0.;
#define OVER(col,a) { float A_=a; c=c*(1.-A_)+(col)*A_; al=al*(1.-A_)+A_; }
 vec2 dz=w+(n2.rb-.5)*.20+(n.rb-.5)*.16; vec4 K=texture(tC,cu(dz)); vec2 ds=w+(n2.rb-.5)*.07+(n.rb-.5)*.12; float oil=texture(tC,cu(ds)).b,hot=texture(tE,cu(ds)).r; float wet=0.;
 if(max(max(K.r,K.g),max(oil,max(K.a,hot)))>.06){ vec2 lo=vec2(-.10,-.13); vec4 K2=texture(tC,cu(dz+lo)); vec4 fl=texture(tN,w*vec2(.33,.42)+vec2(uT*.022,uT*.030)),fk=texture(tN,w*vec2(.41,.52)+vec2(-uT*.027,uT*.017)); float net=pow(max(0.,1.-abs(fl.r+fk.r-1.)*2.6),5.);
  // shallow water: clear, pale, a net of light on the bottom, a bright thin shore
  if(K.r>.06){ float kr=mix(K.r,texture(tC,cu(ds)).r,.6),a=smoothstep(.34,.46,kr),sh=smoothstep(.45,.95,kr); vec3 q=mix(vec3(.05,.21,.30),vec3(.025,.13,.22),sh)+vec3(.42,.74,.86)*net*(.18+.40*sh)+uInk*.05+L*.55; OVER(vec3(.02,.05,.055),smoothstep(.20,.36,kr)*(1.-a)*.45); OVER(q,a*(.58+.14*sh)); float r=rim(kr,.35,.42,.42,.52); c+=vec3(.45,.80,.76)*r*.30; al=max(al,r*.18); float rp=fract(length(w-floor(w)-.5+(n2.rb-.5)*.3)*1.7-uT*.21); c+=vec3(.5,.8,.78)*smoothstep(.93,.985,rp)*sh*.11; wet=max(wet,a); }
  // deep water: a hole in the ground with foam at its lip, darker ring by ring like the soundings on a chart
  if(K.g>.06){ float a=smoothstep(.34,.47,K.g),z=smoothstep(.42,1.,K.g); vec3 q=mix(vec3(.045,.150,.200),vec3(.004,.022,.045),z); float ct=abs(fract(K.g*3.1+(n.b-.5)*.25-uT*.035)-.5); q+=vec3(.10,.30,.36)*smoothstep(.10,.02,ct)*(1.-z)*.75; float sw=pow(max(0.,sin(w.y*5.2+fl.r*7.-uT*.8+w.x*.7)),9.); q+=vec3(.14,.36,.44)*sw*fk.r*.9+L*.30; OVER(q,a*.965); float lip=rim(K.g+(fk.r-.5)*.12,.32,.44,.50,.64)*smoothstep(.30,.62,fl.b+.22*sin(uT*1.1+w.x*3.)); c+=vec3(.72,.90,.90)*lip*.72; al=max(al,lip*.6); float ed=rim(K.g,.18,.32,.33,.42); OVER(vec3(.006,.018,.022),ed*.55); }
  // oil: black glass with a skin of colours and one hard highlight along its edge
  float ob=max(oil,hot); if(ob>.06){ float a=smoothstep(.40,.48,ob),bv=(ob-max(texture(tC,cu(ds+lo)).b,texture(tE,cu(ds+lo)).r))*3.2; float fi=textureLod(tN,w*vec2(.075,.10)+vec2(uT*.006,uT*.004),2.).r*2.6+ob*.9+w.x*.10; vec3 ir=.5+.5*cos(6.2832*(fi+vec3(.0,.33,.62))); vec3 q=vec3(.026,.019,.012)+mix(vec3(.36,.21,.07),vec3(.16,.20,.12),ir.g)*pow(max(0.,sin(fi*11.+fl.b*3.)),2.6)*smoothstep(.46,.70,ob)*(.5+.6*fk.r)+uInk*pow(max(0.,1.-abs(fl.b-.55)*7.),3.)*.12; q+=vec3(.95,.90,.80)*clamp(bv,0.,1.)*rim(ob,.44,.50,.56,.70)*.80+vec3(.42,.40,.38)*rim(ob,.43,.47,.48,.54)*.55+L*L*.8; OVER(q,a*.93);
   if(hot>.05){ float t0=texture(tN,w*vec2(.45,.50)+vec2(uT*.02,uT*.16)).r,t1=texture(tN,w*vec2(.95,1.1)+vec2(-uT*.05,uT*.27)).r; float h=clamp((t0*.75+t1*.55-.38)*1.9,0.,1.15)*smoothstep(.36,.66,hot); c=mix(c,c*.35,hot)+ramp(h*.78,vec3(1.,.40,.10))*.62*hot; c+=vec3(1.,.50,.14)*rim(hot+(t1-.5)*.2,.34,.44,.50,.62)*.9; al=max(al,h*.5); } }
  // ice: pale and hard, cracks through it, a lit edge
  if(K.a>.06){ float ka=texture(tC,cu(w+(floor(n2.rb*5.)/5.-.4)*.16)).a,a=smoothstep(.40,.46,ka),bv=(K.a-K2.a)*3.; float cr=pow(texture(tN,w*.23+.4).g,3.),c2=pow(texture(tN,w*.52+.1).g,5.); vec3 q=mix(vec3(.30,.52,.60),vec3(.62,.82,.88),n.r*.6+n2.r*.5)*.72; q=q*(1.-cr*.5)+vec3(.9,1.,1.)*(c2*.6+clamp(bv,0.,1.)*.45)-vec3(.2,.16,.12)*clamp(-bv,0.,1.); q+=vec3(1.)*pow(max(0.,sin((w.x+w.y*1.3)*2.2-uT*.7)),50.)*.22+L*.5; OVER(q,a*.90); c+=vec3(.9,1.,1.)*rim(ka,.36,.44,.47,.56)*.5; } }
 // the tide: a line of foam that has come up the shore, lace behind it and water behind that
 float lap=.06*sin(uT*.8+w.x*.9)+.04*sin(uT*.53-w.x*1.7)+(n.r-.5)*.20+(n2.r-.5)*.05; float d=w.y-uSea-lap; if(d>-.7){ vec4 a1=texture(tN,w*vec2(.24,.40)+vec2(uT*.012,-uT*.030)),a2=texture(tN,w*vec2(.50,.75)+vec2(-uT*.016,-uT*.045)); OVER(vec3(.012,.035,.040),smoothstep(-.6,-.04,d)*(1.-smoothstep(-.04,.02,d))*.42); if(d>-.08){ float z=smoothstep(0.,2.4,d); vec3 q=mix(vec3(.060,.225,.245),vec3(.012,.072,.100),z); float cr=pow(max(0.,sin(d*4.6+a1.r*5.5-uT*1.0)),7.); q+=vec3(.40,.66,.66)*cr*(.10+a2.r*.42)*(1.-z*.5)+uInk*pow(a1.g*a2.g,1.4)*.25+L*.45; OVER(q,smoothstep(-.02,.05,d)*(.62+.26*z)); float lace=smoothstep(.50,.68,a2.r+.30*exp(-d*3.4)-.05)*exp(-max(d,0.)*2.3); float fr=smoothstep(.052,.022,abs(d-.02)),sl=smoothstep(.030,.008,abs(d-.17-(a2.g-.5)*.05))*smoothstep(.35,.62,a1.r+.12*sin(w.x*2.3)); c=mix(c,vec3(.60,1.02,.95),fr); c+=vec3(.47,.81,.77)*(sl*.55+lace*.30+exp(-max(d,0.)*5.)*.20); al=max(al,min(1.,fr+lace*.25)); } } // one level line, bright and thin, and its own reflection slipped a little under the water
 // the squares, worn into the ground
 float jx=(n2.r-.5)*.035; float ln=max(smoothstep(wd,wd*.25,abs(e.x+jx)),smoothstep(wd,wd*.25,abs(e.y+jx))); float hl=max(smoothstep(wd,0.,abs(e.x+jx-.035)),smoothstep(wd,0.,abs(e.y+jx-.035)));
 float dk=ln*.42*mix(wear,1.,.35)*fade; OVER(vec3(.012,.030,.036),dk); c+=(uInk*.55+L*.5)*hl*.085*wear*fade;
 { float wl=min(1.,texture(tW,vS).r); c*=mix(vec3(1.),vec3(.42,.55,.66),uNt*(1.-wl)*.85)+vec3(1.5,.85,.35)*wl*.8; }
 if(in_){ vec4 m=texture(tM,vec2(g.x/NC,g.y/NR))*uMk; c=c*(1.-m.a)+m.rgb*1.12; al=max(al,m.a); }
 o=vec4(c,al)*smoothstep(-1.1,-.1,vG.y); }`.replace('WRF', WR + '.').replace('WCF', (WC + 2) + '.');
// your lamp on the ground, small and soft: a pool at your feet, one round each it reaches, drawn out away from you, and the way there. uH: where you stand, a square, how bright. uF: the same of each
const FS_LAMP = HEAD + `in vec2 vS; uniform vec4 uV,uW,uH; uniform vec4 uF[8]; uniform int uN; uniform vec2 uR;
void main(){ vec2 s=vec2(vS.x*uR.x,(1.-vS.y)*uR.y),p=(s-uW.xy-uW.zw)/uV.z+uW.xy,K=vec2(1.,1.42); vec2 h=(p-uH.xy)*K/uH.z; float e=exp(-dot(h,h)*.85)*uH.w;
 for(int i=0;i<8;i++){ if(i>=uN) break; vec4 f=uF[i]; vec2 q=(p-f.xy)*K/f.z,d=(f.xy-uH.xy)*K/f.z; float D=max(length(d),.05); vec2 n=d/D; float al=dot(q,n),ac=abs(dot(q,vec2(-n.y,n.x))); float r=length(vec2(al>0.?al/2.0:al/1.0,ac/(1.+.18*max(al,0.)))); float pool=smoothstep(1.35,.10,r); float t=(al+D)/D,w=mix(.22,.72,clamp(t,0.,1.)); float way=smoothstep(w*1.5,0.,ac)*smoothstep(-.05,.18,t)*smoothstep(1.25,.85,t)*.50; float g=max(pool,way)*f.w; e=e+g-min(e,1.)*g; }
 o=vec4(e,0.,0.,1.); }`;
const FS_DOWN = HEAD + `in vec2 vS; uniform sampler2D tX; uniform vec2 uR; uniform float uK; void main(){ vec2 d=uR; vec3 c=texture(tX,vS+d*vec2(-1,-1)).rgb+texture(tX,vS+d*vec2(1,-1)).rgb+texture(tX,vS+d*vec2(-1,1)).rgb+texture(tX,vS+d*vec2(1,1)).rgb; c=clamp(c*.25,0.,64.); if(uK>0.){ float l=max(c.r,max(c.g,c.b)); c*=smoothstep(uK,uK+.75,l); c=min(c,vec3(2.2)); } o=vec4(c,1.); }`;
const FS_UP = HEAD + `in vec2 vS; uniform sampler2D tX; uniform vec2 uR; uniform float uK; void main(){ vec2 d=uR; vec3 c=texture(tX,vS).rgb*4.; c+=(texture(tX,vS+vec2(d.x,0)).rgb+texture(tX,vS-vec2(d.x,0)).rgb+texture(tX,vS+vec2(0,d.y)).rgb+texture(tX,vS-vec2(0,d.y)).rgb)*2.; c+=texture(tX,vS+d).rgb+texture(tX,vS-d).rgb+texture(tX,vS+vec2(d.x,-d.y)).rgb+texture(tX,vS+vec2(-d.x,d.y)).rgb; o=vec4(c/16.*uK,1.); }`;
const FS_COMP = HEAD + `in vec2 vS; uniform sampler2D tX,tG,tZ,tN; uniform float uT,uBl,uDs,uHurt,uFlash,uVig,uSat,uCA,uFocus; uniform vec3 uGain,uLift,uFlC; uniform vec2 uR,uFp; uniform vec3 uVc;
void main(){ vec2 u=vS; if(uDs>0.){ vec4 d=texture(tZ,u); u=clamp(u+(d.xy-d.zw)*vec2(.05,.05*uR.x/uR.y),.001,.999); } vec3 c=texture(tX,u).rgb; vec2 q=vS-.5; if(uCA>.0005){ c.r=texture(tX,u-q*uCA).r; c.b=texture(tX,u+q*uCA).b; } if(uBl>0.) c+=texture(tG,u).rgb*uBl;
 float l=dot(c,vec3(.3,.58,.12)); c=mix(vec3(l),c,uSat)*uGain; vec3 k0=clamp(c,0.,1.); c=mix(c,k0*k0*(3.-2.*k0)+(c-k0),.10); c+=uLift*.3*(1.-smoothstep(0.,.3,l)); float r=dot(q*vec2(1.05,1.),q*vec2(1.05,1.)); float vg=smoothstep(.2,.8,r)*uVig; if(uFocus>0.){ vec2 k=(vS-uFp)*vec2(1.,uR.y/uR.x*.55); vg=max(vg,uFocus*smoothstep(.0,.35,dot(k,k)*2.2+.02)); } c=mix(c,c*uVc,vg);
 vec3 q0=max(c-.84,0.); vec3 pc=min(c,.84)+.16*(1.-exp(-q0*2.6)); float m=max(c.r,max(c.g,c.b)); if(m>.84) c*=(.84+.16*(1.-exp(-(m-.84)*2.6)))/m; c=mix(c,pc,.55);
 if(uHurt>.01){ float n=texture(tN,vS*vec2(1.2,.8)+uT*.05).r; float h=smoothstep(.10,.5,r+(n-.5)*.22)*uHurt; c=mix(c,vec3(.52,.02,.03)*(.35+n),h*.85); } c=1.-(1.-min(c,1.))*(1.-uFlC*uFlash);
 float g=fract(sin(dot(gl_FragCoord.xy+fract(uT)*91.,vec2(12.9898,78.233)))*43758.5453); c+=(g-.5)*.012; o=vec4(c,1.); }`;

// ---------- vertex batches: x y u v rgba mat p1 p2 p3 ----------
class Batch {
  constructor(n = 256) { this.a = new Float32Array(n * 48); this.n = 0; }
  need(k) { if ((this.n + k) * 48 > this.a.length) { const b = new Float32Array(Math.max(this.a.length * 2, (this.n + k) * 48)); b.set(this.a); this.a = b; } }
  // four corners in order tl tr br bl
  q(x0, y0, x1, y1, x2, y2, x3, y3, u0, v0, u1, v1, r, g, b, al, m, p1, p2, p3) {
    if ((this.n + 1) * 48 > this.a.length) this.need(1); const a = this.a, i = this.n++ * 48; a[i] = x0; a[i + 1] = y0; a[i + 2] = u0; a[i + 3] = v0; a[i + 12] = x1; a[i + 13] = y1; a[i + 14] = u1; a[i + 15] = v0; a[i + 24] = x2; a[i + 25] = y2; a[i + 26] = u1; a[i + 27] = v1; a[i + 36] = x3; a[i + 37] = y3; a[i + 38] = u0; a[i + 39] = v1;
    for (let k = i + 4; k < i + 48; k += 12) { a[k] = r; a[k + 1] = g; a[k + 2] = b; a[k + 3] = al; a[k + 4] = m; a[k + 5] = p1; a[k + 6] = p2; a[k + 7] = p3; }
  }
  // a ribbon segment with its own alpha at each end; v runs -1..1 across, u along
  seg(ax, ay, bx, by, cx, cy, dx, dy, u0, u1, v0, v1, r, g, b, a0, a1, m, p1, p2, p3) { const i = this.n * 48, a = this.a; this.q(ax, ay, bx, by, cx, cy, dx, dy, 0, 0, 0, 0, r, g, b, a0, m, p1, p2, p3); const z = this.a; z[i + 2] = u0; z[i + 3] = v0; z[i + 14] = u1; z[i + 15] = v0; z[i + 26] = u1; z[i + 27] = v1; z[i + 38] = u0; z[i + 39] = v1; z[i + 19] = a1; z[i + 31] = a1; }
}

// ---------- WebGL2 engine ----------
const CA0 = [36064]; // COLOR_ATTACHMENT0
class Gfx {
  constructor(cv) {
    const g = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' }); if (!g) throw Error('no webgl2'); this.g = g; this.cv = cv;
    this.hdr = !!g.getExtension('EXT_color_buffer_float') || !!g.getExtension('EXT_color_buffer_half_float') && false; this.T = new Map(); this.L = Array.from({ length: LN }, () => new Batch()); this.B = { light: new Batch(64), dist: new Batch(32) };
    this.white = this.tex(null, 1); this.fx = {};
    const P = this.P = {}; P.fx = this.prog(VS, FS_FX, ['tA', 'tD', 'tN', 'tF', 'tK', 'tB', 'tR', 'tL', 'tO']); P.light = this.prog(VS, FS_LIGHT, []); P.dist = this.prog(VS, FS_DIST, ['tN']); P.spr = this.prog(VS_SPR, FS_SPR, ['tX', 'tN', 'tL', 'tP', 'tW']); P.shd = this.prog(VS_SPR, FS_SHD, ['tX', 'tN', 'tL', 'tP', 'tW']); P.bg = this.prog(VS_FULL, FS_BG, ['tX', 'tN', 'tL', 'tG', 'tW']); P.grid = this.prog(VS_GRID, FS_GRID, ['tN', 'tL', 'tC', 'tE', 'tM', 'tW']); P.lamp = this.prog(VS_FULL, FS_LAMP, []); P.down = this.prog(VS_FULL, FS_DOWN, ['tX']); P.up = this.prog(VS_FULL, FS_UP, ['tX']); P.comp = this.prog(VS_FULL, FS_COMP, ['tX', 'tG', 'tZ', 'tN']);
    this.vb = g.createBuffer(); this.vcap = 0; const N = 16000, ix = new Uint16Array(N * 6); for (let i = 0; i < N; i++) ix.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3], i * 6); this.ib = g.createBuffer(); 
    this.va = g.createVertexArray(); g.bindVertexArray(this.va); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, this.ib); g.bufferData(g.ELEMENT_ARRAY_BUFFER, ix, g.STATIC_DRAW); g.bindBuffer(g.ARRAY_BUFFER, this.vb); for (let i = 0; i < 4; i++) g.enableVertexAttribArray(i);
    // the pose table: one row for each creature drawn
    this.PN = 96; this.pa = new Float32Array(RW * 4 * this.PN); this.pt = g.createTexture(); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, this.pt); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.NEAREST], [g.TEXTURE_MAG_FILTER, g.NEAREST], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA32F, RW, this.PN, 0, g.RGBA, g.FLOAT, null); this.pn = 0; this.M = new Map();
    this.sheets = [0, 1].map(() => { const t = this.tex(1, 1, false, false); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.REPEAT); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, (WC + 2) * CX, WR * CX, 0, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array((WC + 2) * CX * WR * CX * 4)); return t; }); this.gva = g.createVertexArray(); this.gb = g.createBuffer(); this.eva = g.createVertexArray(); g.bindVertexArray(null); g.disable(g.DEPTH_TEST); g.disable(g.CULL_FACE);
  }
  // builds the engine in small steps: shaders compile side by side while the sheets go up one at a time, so the page never stops
  static async make(cv) {
    const G = new Gfx(cv), g = G.g, par = g.getExtension('KHR_parallel_shader_compile'), t0 = performance.now(), ok = () => { if (g.isContextLost()) throw Error('context lost'); };
    for (const n of FXN) { const k = 'fx/' + n, pre = n === 'props'; pixels(k, pre); const im = await BM.get(k).pr; BM.delete(k); ok(); if (!im) throw Error('no ' + k); G.fx[n] = G.up(im, { rep: n === 'noise', pre, mip: n !== 'boom' && n !== 'smoke' && n !== 'flame' }); await nap(0); }
    try { pixels('fx/fore', true); const im = await BM.get('fx/fore').pr; BM.delete('fx/fore'); if (im) G.fx.fore = G.up(im, { pre: true }); } catch (e) { } // the near scenery is a bonus: without it the fight still stands
    for (const k in G.P) { while (par && !g.isContextLost() && performance.now() - t0 < 12000 && !g.getProgramParameter(G.P[k].p, par.COMPLETION_STATUS_KHR)) await nap(12); ok(); G.link(G.P[k]); await nap(0); }
    // one throwaway triangle through each program: some drivers only finish the job at the first draw
    G.size(16, 16, 1); G.view = { x: 0, y: 0, z: 1, sx: 0, sy: 0 }; G.t = 0; g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); G.to(G.sc); for (const k in G.P) { if (k === 'comp') G.to(null); G.use(G.P[k], G.P[k].tx.map(() => G.white)); if (k === 'spr' || k === 'shd') g.vertexAttribI4ui(1, 0, 0, 0, 0); G.tri(); g.vertexAttrib4f(1, 0, 0, 0, 1); if (k === 'comp') G.to(G.sc); }
    G.blank(); ok(); const e = g.getError(); if (e) throw Error('gl ' + e); return G;
  }
  prog(vs, fs, tx) {
    const g = this.g, p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, fs]]) { const h = g.createShader(t); g.shaderSource(h, s); g.compileShader(h); g.attachShader(p, h); } g.linkProgram(p); return { p, tx };
  }
  link(P) {
    const g = this.g, p = P.p, tx = P.tx; if (!g.getProgramParameter(p, g.LINK_STATUS)) throw Error(g.getProgramInfoLog(p) + g.getAttachedShaders(p).map(h => g.getShaderInfoLog(h)).join('')); for (const h of g.getAttachedShaders(p)) g.deleteShader(h);
    const u = P.u = {}; for (let i = 0, n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i < n; i++) { const a = g.getActiveUniform(p, i).name; u[a.replace('[0]', '')] = g.getUniformLocation(p, a); } g.useProgram(p); tx.forEach((t, i) => g.uniform1i(u[t], i));
  }
  tex(w, h, rep, mip) { const g = this.g, t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, rep ? g.REPEAT : g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, rep ? g.REPEAT : g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, mip ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR); if (w === null) g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, 1, 1, 0, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array(4)); return t; }
  up(im, { rep, pre = true, mip = true } = {}) { const g = this.g, t = this.tex(1, 1, rep, mip); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, pre); g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL, g.NONE); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, im); if (mip) g.generateMipmap(g.TEXTURE_2D); t.w = im.naturalWidth || im.width; t.h = im.naturalHeight || im.height; return t; }
  // picture by key; make() returns an image or canvas, or null while loading. At most a couple of uploads a frame
  pic(k, make, opt) { let t = this.T.get(k); if (t) { t.used = this.fr; return t; } if (this.ups > (this.fr < this.rush ? 2 : 0)) return null; const im = make(); if (!im) return null; this.ups++; if (k.startsWith('mon/')) this.mesh(k, im); else if (k.startsWith('v:')) this.mesh(k, im); else if (k.startsWith('prop/') || k.startsWith('p:')) this.card(k); t = this.up(im, opt); t.used = this.fr; this.T.set(k, t); if (BM.has(k)) { BM.delete(k); im.close?.(); } return t; }
  drop(k) { const m = this.M.get(k); if (m) { this.g.deleteVertexArray(m.va); this.g.deleteBuffer(m.vb); this.g.deleteBuffer(m.ib); this.M.delete(k); } const t = this.T.get(k); if (t) { this.g.deleteTexture(t); this.T.delete(k); } }
  fbo(o, w, h, hdr) { const g = this.g; w = Math.max(2, Math.round(w)); h = Math.max(2, Math.round(h)); if (o && o.w === w && o.h === h) return o; if (o) { g.deleteTexture(o.t); g.deleteFramebuffer(o.f); } const t = this.tex(1, 1), f = g.createFramebuffer(); if (hdr && this.hdr) g.texImage2D(g.TEXTURE_2D, 0, g.R11F_G11F_B10F, w, h, 0, g.RGB, g.HALF_FLOAT, null); else g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, w, h, 0, g.RGBA, g.UNSIGNED_BYTE, null); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0); if (hdr && this.hdr && g.checkFramebufferStatus(g.FRAMEBUFFER) !== g.FRAMEBUFFER_COMPLETE) { this.hdr = false; g.deleteTexture(t); g.deleteFramebuffer(f); return this.fbo(null, w, h, false); } g.clearColor(0, 0, 0, 1); g.clear(g.COLOR_BUFFER_BIT); return { t, f, w, h }; }
  size(W, H, rs) { this.W = W; this.H = H; const w = Math.round(W * rs), h = Math.round(H * rs); if (this.cv.width !== w || this.cv.height !== h) { this.cv.width = w; this.cv.height = h; } this.w = w; this.h = h; this.sc = this.fbo(this.sc, w, h, true); this.li = this.fbo(this.li, W / 7, H / 7, true); this.lw = this.fbo(this.lw, W / 7, H / 7, true); this.di = this.fbo(this.di, w / 4, h / 4); this.bl = this.bl || []; let a = w / 4, b = h / 4; for (let i = 0; i < 4; i++) { this.bl[i] = this.fbo(this.bl[i], a, b, true); a /= 2; b /= 2; } }
  grid(G) { const g = this.g, v = [], X = 10, Y = 48, m = Math.max(1.2, (this.W * .55 / (G.cw * G.sr(-4)) - COLS / 2) + .6), at = (i, j) => { const c = -m + (COLS + 2 * m) * i / X, r = j < 12 ? -4.2 + 4.2 * j / 12 : (ROWS + .7) * (j - 12) / (Y - 12); return [G.xr(c, r), G.yr(r), c, r]; }; for (let j = 0; j < Y; j++) for (let i = 0; i < X; i++) { const a = at(i, j), b = at(i + 1, j), c = at(i + 1, j + 1), d = at(i, j + 1); v.push(...a, ...b, ...c, ...a, ...c, ...d); } this.gn = v.length / 4; g.bindVertexArray(this.gva); g.bindBuffer(g.ARRAY_BUFFER, this.gb); g.bufferData(g.ARRAY_BUFFER, new Float32Array(v), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 4, g.FLOAT, false, 0, 0); g.bindVertexArray(null); }
  use(P, tx) { const g = this.g; g.useProgram(P.p); tx.forEach((t, i) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t); }); const u = P.u, v = this.view; if (u.uV) g.uniform4f(u.uV, 1 / this.W, 1 / this.H, v.z, 0); if (u.uW) g.uniform4f(u.uW, v.x, v.y, v.sx, v.sy); if (u.uT) g.uniform1f(u.uT, this.t); return u; }
  // fresh: the old contents are about to be painted over, so tell a phone's tiled GPU not to load them back
  to(f, fresh) { const g = this.g; g.bindFramebuffer(g.FRAMEBUFFER, f ? f.f : null); if (fresh) g.invalidateFramebuffer(g.FRAMEBUFFER, CA0); g.viewport(0, 0, f ? f.w : this.w, f ? f.h : this.h); }
  tri() { const g = this.g; g.bindVertexArray(this.eva); g.drawArrays(g.TRIANGLES, 0, 3); }
  blank() { const g = this.g; this.to(null); g.clearColor(.015, .05, .06, 1); g.clear(g.COLOR_BUFFER_BIT); }
  // send every batch in one go, remember where each starts
  send() { const g = this.g, all = [...this.L, this.B.light, this.B.dist]; let n = 0; for (const b of all) { b.o = n * 192; n += b.n; } g.bindBuffer(g.ARRAY_BUFFER, this.vb); if (n * 192 > this.vcap) this.vcap = Math.max(n * 192, 262144) * 1.5 | 0; g.bufferData(g.ARRAY_BUFFER, this.vcap, g.DYNAMIC_DRAW); for (const b of all) if (b.n) g.bufferSubData(g.ARRAY_BUFFER, b.o, b.a, 0, b.n * 48); this.qn = n; }
  bat(b) { if (!b.n) return; const g = this.g; g.bindVertexArray(this.va); g.bindBuffer(g.ARRAY_BUFFER, this.vb); g.vertexAttribPointer(0, 2, g.FLOAT, false, 48, b.o); g.vertexAttribPointer(1, 2, g.FLOAT, false, 48, b.o + 8); g.vertexAttribPointer(2, 4, g.FLOAT, false, 48, b.o + 16); g.vertexAttribPointer(3, 4, g.FLOAT, false, 48, b.o + 32); g.drawElements(g.TRIANGLES, Math.min(16000, b.n) * 6, g.UNSIGNED_SHORT, 0); }
  layer(i) { if (!this.L[i].n) return; const f = this.fx; this.use(this.P.fx, [f.atlas, f.decal, f.noise, f.flame, f.smoke, f.boom, f.props, this.li.t, f.fore || this.white]); this.bat(this.L[i]); }
  // work out a mesh a few milliseconds at a time; true when it is done
  bite(k, im, ms) { if (this.M.has(k)) return true; const J = this.jobs || (this.jobs = new Map()); let j = J.get(k); if (!j) { const ty = k.slice(4).replace(/_a$/, ''); J.set(k, j = { g: Rig.of(ty).bakes(im, k.endsWith('_a') ? 1 : 0, ty.startsWith('b_')), r: null }); } const t0 = performance.now(); while (!j.r) { const s = j.g.next(); if (s.done) j.r = s.value; else if (performance.now() - t0 > ms) return false; } return true; }
  finish(k, im) { const ty = k[1] === ':' ? k.slice(2, -1) : k.slice(4).replace(/_a$/, ''); if (k[1] === ':') return Rig.of(ty).bake(im, 0, 0); this.bite(k, im, 1e9); const r = this.jobs.get(k).r; this.jobs.delete(k); return r; }
  // bind a picture's mesh to its skeleton, once, when it goes up
  mesh(k, im) { if (this.M.has(k)) return; const g = this.g, r = this.finish(k, im), va = g.createVertexArray(), vb = g.createBuffer(), ib = g.createBuffer(); g.bindVertexArray(va); g.bindBuffer(g.ARRAY_BUFFER, vb); g.bufferData(g.ARRAY_BUFFER, r.buf, g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 4, g.FLOAT, false, 24, 0); g.enableVertexAttribArray(1); g.vertexAttribIPointer(1, 4, g.UNSIGNED_BYTE, 24, 16); g.enableVertexAttribArray(2); g.vertexAttribPointer(2, 4, g.UNSIGNED_BYTE, true, 24, 20); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, ib); g.bufferData(g.ELEMENT_ARRAY_BUFFER, r.ix, g.STATIC_DRAW); g.bindVertexArray(null); this.M.set(k, { va, vb, ib, n: r.ix.length, disc: k.startsWith('mon/') ? Rig.of(k.slice(4).replace(/_a$/, '')).disc?.[k.endsWith('_a') ? 1 : 0] : null, wh: k.startsWith('mon/') ? Rig.of(k.slice(4).replace(/_a$/, '')).wh[k.endsWith('_a') ? 1 : 0] : null }); }
  // a thing that only stands there is one flat picture on one bone that never moves
  card(k) { if (this.M.has(k)) return; const g = this.g, va = g.createVertexArray(), vb = g.createBuffer(), ib = g.createBuffer(), buf = new ArrayBuffer(96), f = new Float32Array(buf), u = new Uint8Array(buf); [[0, 0], [1, 0], [1, 1], [0, 1]].forEach((q, i) => { f[i * 6] = q[0]; f[i * 6 + 1] = q[1]; u[i * 24 + 20] = 255; }); g.bindVertexArray(va); g.bindBuffer(g.ARRAY_BUFFER, vb); g.bufferData(g.ARRAY_BUFFER, buf, g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 4, g.FLOAT, false, 24, 0); g.enableVertexAttribArray(1); g.vertexAttribIPointer(1, 4, g.UNSIGNED_BYTE, 24, 16); g.enableVertexAttribArray(2); g.vertexAttribPointer(2, 4, g.UNSIGNED_BYTE, true, 24, 20); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, ib); g.bufferData(g.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 0, 2, 3]), g.STATIC_DRAW); g.bindVertexArray(null); this.M.set(k, { va, vb, ib, n: 6, disc: null, wh: null }); }
  // what lies on the ground, sent up whole: it is small
  sheet(i, a) { const g = this.g; g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, this.sheets[i]); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, (WC + 2) * CX, WR * CX, g.RGBA, g.UNSIGNED_BYTE, a); }
  poses() { if (!this.pn) return; const g = this.g; g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, this.pt); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, RW, this.pn, g.RGBA, g.FLOAT, this.pa); }
  bodies(u, m, t, i, n) { const g = this.g; g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, t); g.uniform1i(u.uI0, i); if (u.uWn !== undefined) { g.uniform1i(u.uWn, m.disc ? -1 : m.wh ? m.wh.length / 4 : 0); if (m.disc) { g.uniform4fv(u.uPc, m.disc.c); g.uniform4fv(u.uPa, m.disc.a); g.uniform4fv(u.uPf, m.disc.f); } if (m.wh) g.uniform4fv(u.uWh, m.wh); } g.bindVertexArray(m.va); g.drawElementsInstanced(g.TRIANGLES, m.n, g.UNSIGNED_SHORT, 0, n); }
}
// ================= skeletons =================
// Every creature is one picture standing and one striking, each laid over a mesh that is bound to the same set of joints. Bending the joints moves the picture;
// sliding the joints from one picture's places to the other's carries the standing body into the strike, so the swap between pictures happens mid-swing with both in the same shape.
// A bone: role, parent, reach, then joint x y and tip x y in the standing picture, then the same four in the striking one, in hundredths of the picture. Extra fours after that widen what the bone holds.
const RO = { hip: 0, spine: 1, head: 2, jaw: 3, arm: 4, fore: 5, leg: 6, cloth: 7, tail: 8, ant: 9, lant: 10, wing: 11, load: 12, pulse: 13, tent: 14, still: 15, rope: 16, sway: 17, flame: 18, oar: 19, eye: 20 };
// t: wind-up, strike, hold, recover (s). way: how it goes about hitting. gait: walk gallop scuttle float heavy still. sp: cells a second. die: how it ends. wt: weight, 0 light to 1 heavy
// sync: all of them keep one time. stiff: how much the arms swing on the walk, 1 unless they carry something. br: how deep they breathe. fl: the bone that is a flame. rip: hands go one after another, this fast. beat: [wing beats, reach]. wh: wheels in each picture, [x, y, half width, half height] each; a minus width only rocks a spoke's worth, for one with things hanging over it
// disc: a great wheel in each picture that is turned where it stands. c: [middle x, y, width over height, still hub], a: [first angle, how much of it is drawn, how much the top half outshines the bottom, turn at rest] in degrees, 0 to the right and clockwise,
//   o: [angle, reach] how far what turns sticks out, by its own angle; s: the same by angle on the screen, for what stands in front. spin: goes round at this rate. mill: stands with one half up and rolls over when told
// shf: feet shuffle while it waits. stamp: brings a foot down now and then. sep: every head minds its own business. fix: the first bone never leaves its spot
// snap: passes quickly between the two pictures. xf: when, on the way up, the striking picture takes over: [from, over]. limp: how far the arms fall in death. arms: how much they stir
// tr: bone whose tip leaves a trail. gl: [bone, along, colour, size, strength] lights carried on the body
const RIGS = {
  husk: { t: [.17, .07, .13, .3], way: 'swing', gait: 'walk', sp: 2.5, die: 'scatter', wt: .3, tr: 6, up: { 6: 1, 5: 1 }, b: [
    'hip -1 12 50 58 50 48  52 60 53 52', 'spine 0 12 51 52 51 34  54 55 53 38', 'head 1 8 52 35 47 17  54 42 48 25', 'jaw 2 3 50 37 50 43  47 43 45 48', 'arm 1 5 38 29 27 39  41 31 33 39', 'fore 4 5 27 39 25 56  33 39 21 28', 'fore 5 5 25 56 24 80  21 28 17 3',
    'arm 1 5 67 36 70 55  76 38 81 47', 'fore 7 6 70 55 70 80  81 47 77 66', 'leg 0 5 45 66 41 92  49 62 36 94', 'leg 0 5 63 76 64 90  69 76 69 86', 'cloth 0 7 54 58 56 78  59 58 61 76', 'cloth 1 2 79 35 80 46  73 42 74 54'] },
  hound: { t: [.13, .07, .1, .24], way: 'pounce', gait: 'gallop', sp: 5, die: 'scatter', wt: .15, b: [
    'hip -1 9 62 52 76 50  62 56 78 61', 'spine 0 9 60 52 44 54  60 56 45 53', 'head 1 8 39 57 7 71  40 55 5 59', 'jaw 2 5 35 67 15 85  37 65 20 81', 'leg 1 5 56 58 63 70  54 60 56 78', 'leg 4 5 63 70 55 90  56 78 32 90', 'leg 1 5 45 66 34 86  45 66 25 90', 'leg 0 5 76 54 76 66  80 64 80 80', 'leg 7 5 76 66 84 79  80 80 88 89', 'leg 0 4 66 63 65 77  64 65 68 87', 'tail 0 4 80 46 90 49  86 59 94 50', 'tail 10 4 90 49 96 39  94 50 94 33'] },
  skitter: { t: [.13, .06, .1, .24], way: 'pounce', gait: 'scuttle', sp: 4.6, die: 'burst', wt: .1, b: [
    'hip -1 9 46 55 46 63  52 62 51 69', 'load 0 15 55 50 59 20  60 60 64 41', 'arm 0 5 36 59 18 66  37 62 17 46', 'arm 0 5 50 66 38 69  60 65 55 69', 'leg 0 4 38 56 24 48  36 56 14 42', 'leg 4 4 24 48 7 78  14 42 3 52', 'leg 0 4 36 47 24 38  40 58 26 42', 'leg 6 4 24 38 10 60  26 42 12 27', 'leg 0 5 54 55 60 92  61 62 76 32', 'leg 0 4 64 44 81 84  72 60 95 90', 'leg 0 4 70 38 91 70  72 60 96 56', 'jaw 0 4 40 62 39 73  46 66 43 77'] },
  archer: { t: [.24, .05, .06, .34], way: 'shoot', gait: 'walk', sp: 2.6, die: 'crumple', wt: .2, gl: [[7, 1, 'cold', .1, .5]], b: [
    'hip -1 11 52 62 52 54  51 63 52 56', 'spine 0 12 52 56 52 36  53 57 54 38', 'head 1 8 53 34 54 14  53 36 55 18', 'arm 1 5 43 37 30 47  45 39 30 42', 'fore 3 5 27 48 35 5  28 42 52 5  36 12 38 48  52 8 53 30', 'fore 3 5 27 48 40 88  28 42 36 65  38 48 41 82  46 52 37 63', 'arm 1 5 65 40 67 54  62 38 71 35', 'fore 6 5 67 54 61 85  71 35 10 43', 'leg 0 4 48 68 48 92  47 71 39 92', 'leg 0 4 55 68 55 92  60 70 61 92', 'cloth 1 6 66 58 73 86  68 50 94 80', 'load 1 6 67 36 78 12  68 35 79 14', 'cloth 0 6 53 66 53 78  56 68 58 84'] },
  acolyte: { t: [.24, .08, .16, .36], way: 'cast', gait: 'glide', sp: 2.2, die: 'melt', wt: .3, gl: [[4, 1, 'cold', .2, .8], [7, .8, 'mint', .16, .5]], b: [
    'hip -1 15 52 72 52 60  53 72 53 60', 'spine 0 12 52 60 52 42  53 60 53 42', 'head 1 10 52 40 54 10  53 39 54 10', 'arm 1 6 42 48 38 60  42 45 35 50', 'fore 3 5 38 60 47 54  35 50 29 24', 'arm 1 6 62 48 65 60  62 45 70 50', 'fore 5 5 65 60 54 58  70 50 73 24', 'lant 3 5 36 64 30 80  29 52 23 71', 'cloth 0 7 44 72 40 90  46 70 40 90', 'cloth 0 7 62 72 69 89  61 70 73 87', 'cloth 0 7 52 72 52 92  53 72 53 92'] },
  brute: { t: [.3, .08, .18, .46], way: 'slam', gait: 'heavy', sp: 1.7, die: 'crumple', wt: .85, tr: 4, up: { 4: 1 }, b: [
    'hip -1 13 50 68 50 60  53 70 53 62', 'spine 0 17 50 62 50 36  53 66 53 42', 'head 1 6 50 47 50 40  51 54 51 47', 'arm 1 9 31 37 23 55  33 42 22 34', 'fore 3 7 23 56 22 86  23 32 28 8 6 74 38 79  12 10 40 33', 'arm 1 9 75 36 88 55  76 42 88 55', 'fore 5 8 88 57 82 88  88 58 72 68', 'leg 0 6 44 77 42 91  39 75 37 92', 'leg 0 6 64 77 65 91  70 77 69 91', 'cloth 0 6 52 70 52 86  53 74 50 87'] },
  wisp: { t: [.24, .08, .18, .36], way: 'cast', gait: 'float', sp: 2.6, die: 'melt', wt: .1, gl: [[0, .3, 'cold', .34, .8]], b: [
    'hip -1 10 50 60 50 48  49 58 49 46', 'spine 0 9 50 48 50 38  49 47 49 38', 'head 1 10 50 37 51 12  47 37 47 11', 'jaw 2 2 49 37 49 42  47 40 46 46', 'arm 1 5 41 42 35 48  40 38 32 37', 'fore 4 5 35 49 26 61  32 37 14 30', 'cloth 4 5 36 50 30 69  33 42 23 51', 'arm 1 5 61 44 68 50  58 39 66 36', 'fore 7 5 68 50 67 68  66 36 74 28', 'cloth 0 6 46 63 46 93  46 63 47 93', 'cloth 0 7 57 62 54 91  60 56 68 90'] },
  crab: { t: [.24, .07, .15, .38], way: 'slam', gait: 'scuttle', sp: 2.1, die: 'crumple', wt: .7, tr: 3, b: [
    'hip -1 16 53 60 53 50  55 56 55 46', 'load 0 14 58 44 60 22  58 42 60 20', 'arm 0 6 33 60 21 65  32 48 22 43', 'fore 2 9 19 65 12 48  22 42 17 12', 'arm 0 6 72 62 84 71  70 58 76 63', 'fore 4 8 84 72 64 76  76 63 77 80', 'leg 0 4 30 66 25 86  30 52 25 80', 'leg 0 3 75 80 77 92  77 80 77 90', 'leg 0 4 82 56 92 90  82 56 92 90', 'leg 0 4 87 55 96 84  90 54 96 84', 'jaw 0 5 51 65 51 73  51 57 51 64'] },
  bloater: { t: [.24, .09, .16, .4], way: 'slam', gait: 'heavy', sp: 1.8, die: 'burst', wt: .75, gl: [[0, .8, 'dot', .34, .3]], b: [
    'hip -1 16 49 72 49 62  52 74 52 62', 'pulse 0 18 49 60 49 46  52 58 52 44', 'head 1 9 48 38 48 22  50 30 50 17', 'arm 1 7 33 32 20 44  36 34 21 34', 'fore 3 6 20 45 16 70  21 33 12 17', 'arm 1 7 69 36 86 48  70 36 88 43', 'fore 5 6 86 49 80 80  88 42 88 25', 'leg 0 6 37 78 35 91  34 79 33 91', 'leg 0 6 60 78 61 92  64 79 64 92', 'load 1 7 68 34 73 26  70 32 73 24'] },
  // the newcomers of 3.0
  potter: { t: [.3, .08, .16, .44], way: 'cast', gait: 'heavy', sp: 1.9, die: 'crumple', wt: .65, b: [
    'hip -1 12 59 78 60 68  64 78 64 68', 'spine 0 12 60 68 60 55  64 68 63 55', 'head 1 9 56 61 55 52  58 54 59 43', 'sway 1 11 60 52 59 36  72 46 76 32', 'sway 3 10 59 34 58 9  76 32 79 10', 'sway 3 6 67 36 71 22  82 40 86 26', 'arm 1 7 46 54 33 62  50 52 35 43', 'fore 6 5 33 62 32 73  34 43 38 36', 'lant -1 10 31 76 31 89  41 17 48 36', 'arm 1 7 74 56 86 65  78 52 78 42', 'fore 9 6 86 66 70 81  76 38 61 27', 'cloth 0 8 53 74 51 88  55 74 56 88', 'cloth 0 8 68 74 70 88  72 74 74 88', 'tent 2 5 55 64 55 75  58 52 58 63', 'leg 0 4 53 84 50 93  54 84 50 93', 'leg 0 4 70 86 69 93  70 86 70 92'] },
  eels: { t: [.18, .08, .14, .32], way: 'pounce', gait: 'roll', sp: 3, die: 'burst', wt: .3, gl: [[1, .3, 'gold', .2, .8]], b: [
    'hip -1 16 48 64 48 54  48 64 48 52', 'pulse 0 13 46 66 46 56  46 68 46 54', 'load 0 7 58 44 72 32  65 43 72 31', 'tent 0 7 44 45 22 46  36 40 22 20', 'tent 0 6 25 61 16 66  28 52 8 34', 'tent 0 5 60 52 52 56  50 36 50 16', 'tent 0 4 73 52 68 57  66 52 66 40', 'tent 0 5 46 74 45 82  62 80 66 92', 'tent 0 5 70 66 72 72  74 68 92 77', 'tent 0 5 30 70 24 72  26 62 8 70', 'tail 0 5 70 52 86 50  74 52 84 40', 'tail 0 5 36 84 17 83  34 86 18 85', 'tail 0 5 61 83 80 88  66 88 82 88'] },
  stoker: { t: [.32, .09, .18, .46], way: 'slam', gait: 'heavy', sp: 1.7, die: 'burst', wt: .8, stiff: .5, tr: 8, gl: [[1, .25, 'fire', .3, .6], [3, 1, 'fire', .16, .6]], b: [
    'hip -1 13 52 78 52 70 52 77 52 69', 'pulse 0 18 52 71 52 53 52 70 52 50', 'head 1 8 50 51 51 39 52 46 53 34', 'sway 1 7 43 45 38 29 44 43 42 26', 'sway 1 7 56 39 54 25 56 36 57 22', 'sway 1 7 69 44 70 29 70 42 71 27', 'arm 1 7 36 49 30 61 38 50 30 47', 'fore 6 6 29 62 20 68 29 46 19 40', 'fore 7 5 19 67 18 91 19 40 9 18 19 67 20 51 19 40 26 54', 'arm 1 7 74 51 84 63 73 48 78 57', 'fore 9 6 84 65 77 84 79 56 90 43', 'cloth 0 7 56 77 58 83 54 74 56 81', 'leg 0 6 45 77 43 92 44 76 43 91', 'leg 0 6 64 79 65 92 65 76 66 91'] },
  lamplighter: { t: [.26, .08, .18, .4], way: 'cast', gait: 'stilt', sp: 2.2, die: 'crumple', wt: .2, stiff: .25, fl: 6, gl: [[6, .4, 'fire', .2, .9]], b: [
    'hip -1 9 54 60 54 53  57 60 55 53', 'spine 0 10 54 52 53 40  55 52 52 42', 'head 1 9 52 38 54 11  49 40 50 15', 'arm 1 5 46 44 43 53  45 46 46 54', 'fore 3 4 42 54 35 49  46 56 48 58', 'fore 4 6 35 49 35 20  48 58 22 70  35 49 39 90  48 58 81 39', 'flame 5 6 35 17 35 5  17 73 12 58', 'arm 1 5 62 44 67 55  61 44 73 49', 'fore 7 5 67 56 62 51  73 48 65 44', 'cloth 0 7 46 62 44 78  52 62 52 78', 'cloth 0 7 62 62 67 80  66 62 75 80', 'lant 1 4 52 48 52 57  52 52 52 60', 'lant 0 4 61 70 61 80  68 72 69 82', 'leg 0 4 50 62 47 93  52 64 44 95', 'leg 0 4 57 62 61 93  62 62 69 91'] },
  bearer: { t: [.34, .09, .2, .5], way: 'slam', gait: 'heavy', sp: 1.6, die: 'crumple', wt: .85, gl: [[3, .5, 'cold', .2, .7]], b: [
    'hip -1 13 49 72 49 62  55 76 55 66', 'spine 0 14 49 60 49 40  55 64 53 44', 'head 1 9 45 43 45 28  41 44 41 30', 'sway 1 12 57 36 62 8  39 82 15 36', 'arm 1 7 30 38 25 54  36 34 28 29', 'fore 4 5 27 57 42 55  27 29 19 35', 'cloth 5 4 33 60 32 76  20 38 24 48', 'arm 1 7 68 40 73 60  66 38 61 66', 'fore 7 6 72 68 70 86  60 70 50 71', 'cloth 0 8 40 62 40 82  48 62 46 78', 'cloth 0 8 62 62 63 80  66 62 72 78', 'cloth 1 8 62 40 66 52  60 36 68 48', 'leg 0 6 44 74 42 91  46 74 42 88', 'leg 0 6 55 76 56 93  57 76 57 95'] },
  buoy: { t: [.34, .1, .2, .5], way: 'swing', gait: 'bob', sp: 1.6, die: 'crumple', wt: .85, gl: [[3, 1.1, 'gold', .13, .9]], b: [
    'hip -1 18 52 88 52 68  53 88 53 68', 'spine 0 11 51 62 50 48  52 62 52 48', 'head 1 8 51 42 50 33  53 42 53 33', 'load 2 9 50 31 50 10  53 31 53 10', 'lant 3 5 51 16 51 29  53 16 45 25', 'arm 1 5 43 45 36 53  45 43 34 38', 'fore 5 5 35 53 21 55  33 38 18 30', 'arm 1 5 58 45 63 54  59 44 72 43', 'fore 7 5 64 55 70 58  73 42 87 38', 'cloth 6 6 33 55 32 64  30 38 30 56', 'cloth 8 6 65 53 66 59  73 43 74 60', 'cloth 0 8 34 69 26 86  35 69 27 86', 'cloth 0 8 68 69 77 86  69 69 78 86', 'tent 0 8 58 76 62 90  59 76 63 90', 'lant 0 4 54 88 34 93  55 88 34 92'] },
  chorister: { t: [.26, .08, .2, .38], way: 'cast', gait: 'glide', sp: 2.2, die: 'melt', wt: .25, sync: 1, br: 2.6, gl: [[3, .5, 'light', .17, .9]], b: [
    'hip -1 13 50 74 50 62  54 74 53 62', 'spine 0 13 50 62 50 46  53 62 53 46', 'head 1 11 50 40 51 16  52 38 54 15', 'jaw 2 4 51 33 51 41  52 27 51 36', 'cloth 1 9 40 42 28 47  40 40 31 34', 'cloth 1 9 62 42 78 46  64 38 77 36', 'arm 1 7 36 54 32 64  37 45 28 46', 'fore 6 6 33 65 46 67  26 44 15 36', 'arm 1 7 66 53 70 64  71 45 78 48', 'fore 8 6 68 65 58 63  78 46 87 38', 'cloth 6 5 33 62 31 72  30 50 25 70', 'cloth 8 5 71 62 70 76  80 50 81 74', 'cloth 0 8 42 76 40 88  48 74 46 84', 'cloth 0 8 58 76 60 88  62 74 66 84', 'leg 0 4 45 84 44 92  47 82 44 92', 'leg 0 4 54 84 55 93  58 82 55 93'] },
  netter: { t: [.26, .1, .2, .42], way: 'cast', gait: 'walk', sp: 2.1, die: 'crumple', wt: .3, b: [
    'hip -1 13 50 74 50 64  53 74 53 64', 'spine 0 11 50 63 50 49  53 63 52 50', 'head 1 9 50 47 51 34  52 47 52 37', 'ant 2 5 51 34 51 24  53 36 53 31', 'arm 1 7 45 48 30 43  47 45 35 43', 'fore 4 5 29 43 20 53  33 42 24 24', 'arm 1 7 60 48 78 49  58 45 70 43', 'fore 6 5 80 50 75 63  73 41 75 26', 'tent -1 12 50 59 50 76  47 12 50 33', 'tent -1 6 28 55 36 72  14 16 28 32', 'tent -1 6 69 60 64 74  80 20 66 33', 'cloth 0 8 42 76 40 90  45 72 41 88', 'cloth 0 8 60 76 65 88  61 72 66 88', 'leg 0 4 46 86 45 94  46 84 42 94', 'leg 0 4 57 86 57 94  60 86 61 92', 'cloth 1 5 59 48 64 57  60 47 65 57'] },
  leech: { t: [.24, .08, .18, .36], way: 'swing', gait: 'glide', sp: 2.1, die: 'melt', wt: .5, rip: 3.1, b: [
    'hip -1 14 52 76 52 62  52 78 52 64', 'spine 0 11 54 60 54 44  52 62 51 48', 'head 1 8 54 38 55 23  46 43 45 29', 'ant 2 6 52 21 34 22  43 27 22 25', 'ant 2 6 56 20 75 18  46 27 65 26', 'arm 1 6 48 39 40 42  43 39 32 33', 'fore 5 4 41 41 53 31  31 32 9 33', 'arm 1 6 62 38 74 40  56 40 66 32', 'fore 7 4 75 37 78 20  67 30 76 33', 'arm 1 6 45 46 35 53  44 47 28 48', 'fore 9 5 34 54 33 71  27 48 6 55', 'arm 1 6 66 48 77 58  58 47 74 50', 'fore 11 5 79 60 76 78  75 50 94 58', 'arm 1 6 42 52 54 57  42 55 17 69', 'arm 1 6 70 54 60 58  60 56 58 70', 'tent 0 13 56 79 56 92  56 81 56 95'] },
  whaler: { t: [.3, .07, .14, .4], way: 'shoot', gait: 'walk', sp: 2.6, die: 'crumple', wt: .3, stiff: .35, tr: 9, b: [
    'hip -1 11 50 60 48 54  52 64 53 57', 'spine 0 14 47 54 45 36  53 57 57 40', 'head 1 9 45 36 44 19  56 34 58 22', 'tent 2 5 44 32 45 43  52 33 50 43', 'arm 1 6 35 38 32 50  44 40 34 43', 'fore 4 5 32 51 32 65  32 43 6 41', 'lant 5 6 31 66 30 77  6 42 6 53', 'arm 1 7 60 38 63 47  64 40 73 27', 'fore 7 6 62 48 58 49  73 25 70 15', 'fore 8 5 58 49 82 8  68 16 18 28  58 49 45 67  68 16 91 8', 'ant 1 5 32 34 25 17  48 35 46 18', 'ant 1 6 60 34 63 15  72 44 77 27', 'tent 0 4 50 76 64 72  62 58 80 32', 'cloth 0 5 60 58 65 70  58 64 66 78', 'leg 0 5 43 60 38 92  47 61 31 94', 'leg 0 5 54 62 57 92  58 68 63 90'] },
  cart: { t: [.3, .08, .16, .4], way: 'slam', gait: 'cart', sp: 5.5, die: 'scatter', wt: .9, gl: [[4, .7, 'fire', .16, .9]], wh: [[.572, .80, .100, .140, .800, .655, -.108, .182], [.532, .81, .105, .150, .727, .568, -.118, .180]], b: [
    'still -1 9 50 68 66 66  40 70 58 62', 'spine 0 17 54 60 55 40  45 60 45 42', 'jaw 1 8 34 53 33 65  27 64 25 76', 'ant 1 5 31 52 33 19  17 58 8 31', 'lant 3 6 30 20 29 35  4 32 8 47', 'load 1 6 55 40 58 31  42 40 42 10', 'load 1 6 63 40 60 31  50 40 57 7', 'still 0 9 57 73 57 87  53 73 53 89', 'still 0 9 80 53 80 77  73 46 73 68', 'still 0 7 26 72 31 80  21 80 28 88', 'cloth 0 4 28 68 31 78  24 80 27 86', 'ant 1 5 77 50 80 36  70 40 80 28'] },
  ray: { t: [.22, .08, .14, .38], way: 'pounce', gait: 'float', sp: 2.8, die: 'scatter', wt: .15, beat: [1.75, .2], gl: [[0, .45, 'gold', .2, .7]], b: [
    'hip -1 13 45 60 45 46  46 60 46 46', 'head 0 8 46 38 46 30  47 36 47 30', 'ant 1 7 47 30 48 15  47 30 48 15', 'wing 0 12 36 43 22 44  36 40 28 28', 'wing 3 8 21 44 5 62  27 27 12 21', 'wing 0 12 56 43 75 45  56 40 68 28', 'wing 5 8 76 45 95 70  69 27 86 23', 'lant 3 4 24 56 24 70  23 28 20 56', 'lant 4 4 13 60 12 72  20 28 22 70', 'lant 5 4 70 58 70 71  75 30 73 66', 'lant 6 4 87 62 86 76  76 28 80 54', 'lant 0 4 33 66 34 78  32 64 31 86', 'lant 0 4 61 64 62 74  63 62 67 80', 'tail 0 6 47 70 54 82  47 72 56 84', 'tail 13 5 55 83 64 92  57 85 66 92', 'tail 14 5 65 92 74 79  68 92 83 78'] },
  b_crab: { t: [.36, .09, .26, .6], way: 'slam', gait: 'still', sp: 1, die: 'boss', wt: 1, tr: 4, gl: [[11, .3, 'fire', .3, .8], [12, .7, 'fire', .1, .8], [13, .7, 'fire', .1, .7], [1, .2, 'fire', .2, .22]], b: [
    'hip -1 16 50 66 50 56  50 62 50 52', 'load 0 20 50 56 52 30  52 54 54 28', 'cloth 1 8 51 32 51 20  54 31 53 18', 'arm 0 6 32 68 17 68  30 62 18 60', 'fore 3 9 15 66 15 47  17 57 13 30', 'arm 0 7 68 66 82 67  70 66 84 63', 'fore 5 8 84 72 61 83  85 58 85 37', 'leg 0 4 12 70 11 88  14 61 11 88', 'leg 0 3 15 70 14 82  17 64 14 80', 'leg 0 4 88 58 92 95  90 62 92 95', 'leg 0 3 86 72 87 84  86 70 87 84', 'jaw 0 8 49 70 49 80  50 63 50 74', 'lant 0 3 30 54 30 60  30 47 31 54', 'lant 1 3 80 38 81 43  80 33 81 38'] },
  b_witch: { t: [.36, .1, .3, .55], way: 'cast', gait: 'still', sp: 1, die: 'boss', wt: .8, tr: 5, gl: [[1, .3, 'fire', .46, .9], [7, 1, 'fire', .26, .8], [3, .4, 'fire', .1, .5]], b: [
    'hip -1 18 47 82 47 66  47 82 47 66', 'spine 0 15 47 64 46 46  47 64 46 46', 'head 1 12 46 42 44 22  45 42 44 22', 'jaw 2 5 44 43 44 48  43 40 43 47', 'arm 1 7 35 42 24 46  35 40 24 38', 'fore 4 5 17 43 12 8  16 33 11 10 26 89 12 8  28 65 11 10', 'arm 1 7 62 42 74 48  62 40 72 42', 'fore 6 7 71 56 70 42  75 45 78 24', 'cloth 0 7 34 67 25 90  34 67 25 90', 'cloth 0 7 62 67 72 92  62 67 72 92', 'lant 0 5 36 69 36 80  36 69 36 80', 'lant 0 4 48 69 48 78  48 69 48 78', 'lant 0 4 59 69 59 78  59 69 59 78'] },
  b_saint: { t: [.4, .12, .36, .6], way: 'cast', gait: 'hover', sp: 1, die: 'boss', wt: .5, gl: [[2, .4, 'cold', .2, .5], [8, 1, 'cold', .24, .5], [3, .95, 'light', .3, .3]], b: [
    'hip -1 16 50 74 50 62  50 74 50 62', 'spine 0 14 50 60 49 44  50 60 49 44', 'head 1 9 49 42 49 27  49 42 49 27', 'load 1 14 49 34 49 9  49 34 49 9', 'arm 1 6 37 45 30 30  36 43 26 29', 'arm 1 6 38 60 30 48  34 62 24 50', 'arm 1 6 64 45 70 31  66 43 77 32', 'arm 1 6 62 60 67 48  66 62 76 52', 'fore 1 5 42 56 46 40  42 55 39 38', 'fore 1 5 55 56 48 40  56 55 54 40', 'cloth 0 7 42 67 36 84  42 67 36 84', 'cloth 0 7 58 67 66 84  58 67 66 84', 'lant 1 3 46 58 46 74  46 58 46 74', 'cloth 0 6 51 70 52 87  51 70 52 87'] },
  b_moth: { t: [.34, .1, .3, .55], way: 'cast', gait: 'flap', sp: 1, die: 'boss', wt: .3, gl: [[10, .5, 'void', .3, .8], [3, .85, 'void', .2, .4], [4, .85, 'void', .2, .4], [5, .8, 'void', .16, .35], [6, .8, 'void', .16, .35]], b: [
    'hip -1 11 49 62 49 50  49 62 49 50', 'spine 0 11 49 48 49 38  49 48 49 38', 'head 1 8 49 36 49 24  49 36 49 24', 'wing 1 13 39 38 16 24  39 36 20 22', 'wing 1 13 60 38 84 24  59 36 82 20', 'wing 0 12 40 52 24 68  40 52 25 66', 'wing 0 12 60 52 76 68  60 52 78 66', 'ant 2 6 46 22 28 11  46 22 28 10', 'ant 2 6 52 22 70 12  53 22 72 10', 'tail 0 8 49 70 49 87  49 70 49 87', 'pulse 0 7 48 56 48 66  48 56 48 66', 'arm 0 4 34 55 40 86  33 60 35 86', 'arm 0 4 63 64 57 88  62 62 60 87'] },
  b_brute: { t: [.42, .1, .28, .62], way: 'slam', gait: 'heavy', sp: 1, die: 'boss', wt: 1, tr: 7, gl: [[1, .1, 'fire', .34, .7]], b: [
    'hip -1 15 48 74 48 64  47 74 47 64', 'spine 0 17 48 64 48 42  47 64 47 46', 'head 1 9 46 40 46 26  46 44 45 30', 'arm 1 8 28 40 22 54  28 41 20 54', 'fore 3 7 21 56 21 76  18 56 16 74', 'arm 1 8 70 41 78 55  69 42 78 34', 'fore 5 7 77 58 75 74  78 33 68 21', 'fore 6 8 73 77 73 93  64 20 44 13', 'leg 0 6 38 79 37 91  36 79 35 91', 'leg 0 6 58 80 59 91  62 80 62 91', 'cloth 0 6 48 73 48 90  48 73 48 90', 'lant 2 3 36 33 37 41  35 32 35 38', 'lant 2 3 60 31 59 41  58 35 58 46'] },
  b_worm: { t: [.36, .08, .3, .6], way: 'bite', gait: 'coil', sp: 1, die: 'boss', wt: .9, gl: [[4, .3, 'blood', .3, .4]], b: [
    'still -1 14 42 88 60 88  42 88 60 88', 'still 0 11 64 74 34 68  64 74 34 68', 'spine 0 10 68 70 72 50  70 70 75 50', 'spine 2 10 72 49 63 34  75 50 65 38', 'head 3 17 58 34 38 36  61 43 32 42', 'load 4 9 47 20 47 7  47 25 47 13', 'cloth 3 5 67 46 71 64  74 46 72 62', 'cloth 3 3 78 48 82 61  80 48 83 61', 'cloth 4 4 41 49 41 55  47 64 47 74', 'tail 0 5 74 87 84 86  74 87 84 86'] },
  b_tide: { t: [.42, .1, .34, .66], way: 'slam', gait: 'swell', sp: 1, die: 'boss', wt: 1, gl: [[3, .55, 'mint', .28, .7], [4, .2, 'gold', .12, .3], [12, .6, 'light', .08, .9], [13, .6, 'light', .08, .9]], b: [
    'still -1 13 50 88 50 80  50 88 50 80', 'spine 0 22 60 72 56 38  58 72 52 38', 'load 1 13 46 32 44 10  42 32 40 10', 'head 1 9 50 66 50 42  49 66 49 42', 'jaw 3 5 48 61 48 70  47 62 47 74', 'tent 3 5 44 66 44 80  43 68 42 80', 'tent 3 5 56 64 57 77  54 66 55 79', 'arm 1 7 36 62 18 66  35 64 18 57', 'fore 7 7 16 76 13 58  16 53 13 28', 'arm 1 7 82 64 74 77  82 70 77 62', 'fore 9 6 74 78 60 84  76 62 72 45', 'cloth 1 9 78 48 88 88  76 48 88 88', 'lant 2 3 25 22 25 27  20 20 20 26', 'lant 2 3 67 25 68 30  63 24 64 29'] },
  // hung from above: his ropes are fast at the top and run to whichever hand holds them
  b_harbour: { t: [.40, .1, .34, .64], way: 'slam', gait: 'hover', sp: 1, die: 'boss', wt: .9, gl: [[13, .6, 'fire', .12, .9], [1, 1.0, 'fire', .16, .6]], rope: [[6, 5], [9, 8]], b: [
    'hip -1 14 47 73 47 60  45 73 45 60', 'spine 0 15 47 58 47 39  45 58 45 39', 'head 1 9 47 34 47 16  43 34 43 16', 'load 2 6 46 13 46 7  42 13 42 7  27 13 62 13  27 13 60 16', 'arm 1 6 31 38 25 45  29 41 23 52', 'fore 4 5 22 47 16 45  24 54 27 65', 'rope -1 7 21 1 17 44  24 1 26 62', 'arm 1 6 64 39 74 49  61 34 76 32', 'fore 7 6 74 52 71 58  77 27 74 11', 'rope -1 7 74 1 71 55  72 0 74 9', 'leg 0 5 42 75 40 90  41 75 38 90', 'leg 0 5 53 77 54 90  54 76 57 89', 'cloth 0 7 62 64 66 84  64 64 70 82', 'lant 0 3 39 61 39 70  36 62 36 70', 'tent 8 4 70 62 69 82  79 30 73 68', 'tent 5 5 18 52 20 62  28 72 11 74  18 52 15 60  30 74 14 86'] },
  // five heads along one table, and a gavel. The striking picture has it in the air
  b_council: { t: [.44, .09, .3, .5], way: 'gavel', gait: 'heavy', sp: 1, die: 'boss', wt: .9, tr: 8, xf: [.03, .1], limp: .12, arms: .3, shf: 1, sep: 1, gl: [[1, .1, 'fire', .16, .3]], b: [
    'hip -1 12 46 70 46 62 46 70 46 62 14 66 72 68 14 66 72 68', 'spine 0 14 50 60 50 42 48 60 48 40', 'head 1 10 50 37 52 17 47 36 46 14', 'head 0 8 20 47 20 32 18 46 18 30', 'head 0 7 34 46 33 30 30 46 29 32', 'head 0 7 66 45 66 29 63 44 61 25', 'head 0 9 76 57 75 45 72 50 71 38', 'arm 1 6 45 50 41 41 38 34 32 20', 'fore 7 8 41 41 35 57 32 19 20 11 26 54 42 62 22 3 14 19',
    'cloth 0 7 16 52 14 66 12 52 13 68', 'cloth 0 8 83 58 84 76 82 52 84 70', 'leg 0 4 14 66 16 87 14 66 16 83', 'leg 0 4 28 72 23 85 28 72 23 85', 'leg 0 4 33 72 36 84 33 72 36 84', 'leg 0 4 46 71 41 84 46 70 41 82', 'leg 0 4 52 70 57 85 52 70 57 85', 'leg 0 4 64 73 60 87 64 73 60 85', 'leg 0 4 74 70 73 92 74 68 72 92', 'leg 0 4 80 75 79 87 80 74 79 87', 'cloth 0 5 45 65 46 74 45 64 46 74'] },
  // a woman and a boat, moored: the stones stay, the rest of her never quite does
  b_isolde: { t: [.42, .1, .34, .62], way: 'cast', gait: 'moor', sp: 1, die: 'boss', wt: .5, eye: 3, fix: 1, snap: 1, xf: [.42, .16], gl: [[7, .6, 'cold', .1, .5], [1, .3, 'cold', .3, .35]], b: [
    'still -1 6 28 91 62 91 28 91 62 91', 'hip -1 15 45 84 45 64 43 84 43 66', 'spine 1 11 45 60 45 47 42 61 41 51', 'head 2 8 44 43 43 33 40 47 38 36', 'load 2 14 47 38 46 10 43 40 38 18 32 24 60 24 26 26 58 28', 'arm 2 6 40 43 32 41 37 46 26 44', 'fore 5 5 32 41 25 32 26 44 13 40', 'lant 6 6 25 32 24 50 13 40 7 57', 'arm 2 6 50 45 58 52 46 48 55 51', 'fore 8 5 58 52 70 45 55 51 64 50', 'cloth 8 5 59 51 62 57 54 51 57 57', 'cloth 3 5 49 37 51 44 45 50 66 58',
    'oar 1 5 37 52 17 67 37 32 13 21 36 56 19 72 35 28 23 10', 'oar 1 4 32 63 26 74 34 40 12 37', 'oar 1 5 62 57 85 72 56 33 80 21 61 58 82 79 55 27 67 10', 'oar 1 4 63 63 71 79 57 43 84 38', 'cloth 1 8 44 58 43 88 36 60 27 77', 'cloth 1 6 52 60 53 86 50 60 57 77', 'cloth 1 6 58 62 61 78 57 62 61 78'] },
  // a dredging machine and what is left of its driver. The bucket goes up in the striking picture and is let fall
  b_dredge: { t: [.5, .1, .3, .56], way: 'gavel', pour: 1, gait: 'still', sp: 1, die: 'boss', wt: 1, tr: 5, xf: [.03, .1], spin: .3, gl: [[9, .55, 'fire', .16, .9], [2, .35, 'light', .1, .8]], b: [
    'hip -1 15 48 77 48 66 52 77 52 66 34 73 70 75 38 74 74 76', 'spine 0 12 45 68 45 50 53 66 52 48', 'head 1 9 45 46 45 35 54 44 55 32', 'arm 0 6 37 48 26 38 45 47 33 26', 'fore 3 6 26 38 19 60 33 26 24 11', 'sway 4 11 19 60 19 82 24 11 17 27', 'load 1 5 47 36 47 27 54 34 54 26', 'still 0 24 67 50 67 46 70 50 70 47 60 30 86 46 63 30 89 46', 'arm 0 5 53 61 53 76 64 60 55 73', 'lant 0 4 64 59 64 69 67 58 67 69', 'leg 0 5 31 78 31 90 30 74 30 90', 'leg 0 5 70 77 69 92 70 77 70 92', 'leg 0 4 75 72 76 83 75 74 77 83', 'cloth 2 5 45 47 45 57 52 45 51 54', 'load 4 4 34 38 42 33 32 14 46 21', 'still 0 6 61 78 61 73 62 78 62 72'],
    disc: [{ c: [66.8, 47.9, 1, 4], a: [245, 180, 0, 0], o: [[0, 28.6], [15, 26], [28, 28.6], [40, 28], [52, 24], [62, 21], [69, 17], [80, 16], [90, 15], [200, 15], [212, 15], [215, 19], [219, 22], [231, 22.5], [237, 23], [243, 24], [249, 29], [266, 29.5], [274, 27], [282, 27], [286, 31.5], [302, 31.5], [312, 31], [330, 31], [345, 30]], s: [[0, 31], [50, 31], [60, 23], [70, 16.5], [84, 14.5], [87, 0], [106, 0], [109, 11], [122, 9], [134, 6], [155, 6], [172, 8], [195, 9], [205, 11], [212, 15.4], [215, 21], [219, 22.4], [234, 22.4], [241, 31]] },
      { c: [69.6, 48.4, 1, 4], a: [245, 180, 0, 0], o: [[0, 28.6], [15, 26], [28, 28.6], [40, 28], [52, 24], [62, 21], [69, 17], [80, 16], [200, 15], [215, 19], [222, 21.4], [240, 21.4], [246, 27], [249, 29], [266, 29.5], [274, 27], [282, 27], [286, 31.5], [302, 31.5], [312, 31], [330, 31], [345, 30]], s: [[0, 31], [50, 31], [60, 23], [70, 16.5], [84, 14.5], [87, 0], [106, 0], [109, 9], [122, 6], [155, 4], [195, 6], [212, 8], [222, 15.4], [226, 21.2], [242, 21.2], [248, 31]] }] },
  // the town hall that burned, walking. It keeps one page out of the fire
  b_furnace: { t: [.42, .1, .34, .6], way: 'slam', gait: 'heavy', sp: 1, die: 'boss', wt: 1, stamp: .27, br: 1.5, gl: [[1, .1, 'fire', .34, .9], [3, .9, 'fire', .12, .7], [11, 1, 'fire', .14, .7]], b: [
    'hip -1 13 50 79 50 69 50 79 50 69 38 74 66 74 38 74 66 74', 'pulse 0 19 52 72 52 52 52 74 51 54', 'head 1 13 52 45 52 28 49 48 48 30', 'load 2 6 55 25 55 6 49 27 48 8', 'load 2 4 47 27 46 19 43 28 41 20', 'load 2 4 62 28 63 21 58 28 58 21', 'arm 1 7 37 41 31 55 36 43 29 55', 'fore 6 6 31 57 21 59 28 55 21 47', 'load 7 4 20 58 14 40 21 46 18 30', 'tent 8 7 13 38 10 26 17 27 13 16', 'arm 1 7 68 41 80 53 66 42 80 46', 'fore 10 7 81 56 82 71 81 48 83 57', 'leg 0 6 37 73 36 91 36 75 32 90', 'leg 0 6 69 74 68 92 69 75 68 92', 'leg 0 4 75 72 75 84 74 76 75 84', 'lant 0 5 53 79 52 90 55 82 54 91', 'still 0 3 60 70 66 73 67 73 81 80'] },
  // the mill wheel. Everyone on it goes round with it; the eye in the axle does not
  b_wheel: { t: [.46, .1, .5, .6], way: 'slam', gait: 'still', sp: 1, die: 'boss', wt: 1, mill: 1, b: [
    'hip -1 30 47 78 47 30 47 78 47 32', 'still -1 7 16 82 74 88 16 82 74 88', 'eye 0 8 45 54 45 39 47 58 47 45', 'cloth 0 6 80 54 80 80 70 64 70 84', 'cloth 0 5 15 56 15 70 20 62 20 74'],
    disc: [{ c: [46.5, 45.6, 1, 10.2], a: [0, 0, 1, 0], o: [[1, 41], [9, 37], [16, 35], [31, 36], [49, 35], [60, 36], [65, 38], [72, 36], [79, 39], [90, 33], [98, 37], [104, 36], [110, 40.5], [117, 34], [125, 32], [138, 34.5], [154, 33.5], [161, 38], [166, 39], [174, 39], [183, 38], [187, 41], [193, 42], [199, 36], [204, 37.5], [212, 35], [221, 40], [236, 40], [240, 44], [245, 44.5], [250, 41], [285, 42.5], [303, 43], [314, 43], [335, 42], [340, 43.5], [357, 43]], s: [[0, 46], [40, 45], [46, 37], [52, 35.5], [60, 36], [66, 38], [75, 39], [90, 38], [104, 39], [110, 40.5], [116, 34], [122, 32], [135, 33.5], [145, 36], [152, 42], [160, 46]] },
      { c: [46.9, 50.4, 1.06, 12], a: [0, 0, 1, -120], o: [[0, 41], [30, 43], [45, 36], [90, 34], [105, 36], [135, 36], [150, 38], [180, 42], [240, 42], [330, 43]], s: [[0, 46], [35, 46], [50, 36], [90, 35], [130, 35], [150, 46]] }] },
  // the six named ones
  r_ferryman: { t: [.28, .08, .16, .42], way: 'swing', gait: 'walk', sp: 2.1, die: 'sink', wt: .55, tr: 5, gl: [[6, .7, 'fire', .16, .8]], b: [
    'hip -1 13 51 76 51 66  53 76 52 66', 'spine 0 14 51 64 51 44  52 64 49 46', 'head 1 11 51 42 50 28  45 44 44 29', 'cloth 2 6 50 42 50 54  46 42 48 56', 'arm 1 7 38 46 33 55  36 47 31 53', 'fore 4 5 33 57 30 8  31 54 6 58  33 60 37 91  35 52 92 35', 'lant 5 4 26 38 26 50  18 59 17 70', 'arm 1 8 62 45 68 62  62 43 64 40', 'cloth 1 7 70 46 75 68  73 45 80 62', 'cloth 0 8 53 70 53 83  57 70 62 82', 'leg 0 5 48 82 47 92  44 76 43 93', 'leg 0 5 59 82 59 93  62 80 62 92'] },
  r_widow: { t: [.26, .1, .2, .44], way: 'cast', gait: 'glide', sp: 2, die: 'ravel', wt: .2, gl: [[6, .9, 'void', .16, .8]], b: [
    'hip -1 12 51 74 51 62  50 74 50 62', 'spine 0 11 51 60 51 38  50 60 48 38', 'head 1 11 52 36 53 10  47 36 46 9', 'arm 1 5 41 34 37 44  39 35 32 35', 'fore 3 5 37 44 35 29  31 35 20 21', 'arm 1 6 62 36 63 50  60 33 67 42', 'fore 5 6 62 53 51 59  68 46 58 50', 'tent 6 4 48 58 37 38  54 47 12 14  48 58 41 50  12 14 14 42', 'tent 6 4 48 63 43 74  55 50 26 55  43 74 45 80  26 55 5 74', 'tent 6 4 47 64 44 72  55 54 40 80  44 72 44 78  40 80 13 89', 'cloth 1 7 62 24 69 60  62 24 82 50', 'cloth 1 6 42 30 36 57  41 30 42 48', 'cloth 0 7 44 66 40 88  46 66 45 88', 'cloth 0 8 52 66 53 90  54 66 54 90', 'cloth 0 8 60 66 77 88  62 66 86 88'] },
  r_diver: { t: [.32, .09, .18, .46], way: 'slam', gait: 'heavy', sp: 1.7, die: 'airless', wt: .85, tr: 8, gl: [[5, .55, 'cold', .2, .9], [2, .95, 'fire', .1, .8]], b: [
    'hip -1 12 50 65 50 57  52 68 50 59', 'spine 0 14 50 56 50 39  50 58 47 43', 'head 1 12 50 36 50 8  44 42 41 12', 'arm 1 7 35 40 28 54  35 46 23 48', 'fore 3 6 28 54 19 59  23 48 7 52', 'lant 4 5 21 61 21 80  34 68 31 81', 'arm 1 8 67 42 77 56  61 41 79 32', 'fore 6 6 77 57 65 64  79 31 68 14', 'fore 7 4 65 58 60 90  71 5 46 27', 'load 2 4 41 12 34 35  31 18 20 40', 'load 2 4 65 14 76 40  58 16 53 20', 'leg 0 7 45 67 43 91  44 71 38 94', 'leg 0 7 58 67 58 93  60 70 63 91'] },
  r_twins: { t: [.22, .07, .2, .36], way: 'cast', gait: 'walk', sp: 3, die: 'spark', wt: .15, gl: [[6, 1, 'light', .16, .9], [8, 1, 'light', .16, .9]], b: [
    'hip -1 12 48 72 48 62', 'spine 0 13 48 60 48 40', 'head 1 7 41 37 41 25  37 38 37 26', 'head 1 7 58 37 58 25  60 37 60 26', 'load 1 4 49 58 49 20  49 58 49 18', 'arm 1 5 35 40 26 49  36 42 28 44', 'fore 5 4 22 45 13 26  27 36 4 17', 'arm 1 5 64 40 74 51  66 43 78 38', 'fore 7 4 76 45 82 28  80 31 96 17', 'arm 1 6 36 42 33 54  36 42 30 42', 'fore 9 4 38 56 46 42  28 37 15 23', 'arm 1 6 62 42 65 54  62 46 63 42', 'fore 11 4 53 57 46 43  63 38 73 22', 'cloth 0 14 48 64 48 82  48 64 48 82', 'leg 0 5 43 82 42 91  42 82 40 91', 'leg 0 5 56 82 55 92  57 82 57 92'] },
  r_magistrate: { t: [.32, .08, .2, .48], way: 'slam', gait: 'walk', sp: 1.8, die: 'ash', wt: .6, tr: 7, gl: [[4, .95, 'fire', .16, 1], [2, .35, 'fire', .1, .8]], b: [
    'hip -1 13 48 76 48 64  46 76 46 64', 'spine 0 14 48 62 47 42  46 62 47 44', 'head 1 9 47 36 48 14  46 38 48 18', 'arm 1 7 33 42 27 54  37 40 24 47', 'fore 3 6 24 53 21 34  22 46 12 22', 'arm 1 7 64 42 70 52  64 40 70 28', 'fore 5 5 70 53 60 51  70 26 57 17', 'fore 6 5 60 52 73 24  57 17 33 5  60 52 52 66  57 17 71 27', 'lant 0 4 53 60 54 70  49 66 51 78', 'cloth 0 7 37 56 28 86  34 56 23 78', 'cloth 0 8 63 60 69 80  62 54 64 78', 'cloth 0 5 57 70 60 92  54 76 54 87', 'cloth 0 7 43 66 42 82  42 66 40 82', 'leg 0 5 42 82 40 89  38 82 36 90', 'leg 0 5 53 83 52 90  56 82 56 88'] },
  r_boy: { t: [.22, .08, .16, .36], way: 'swing', gait: 'scamper', sp: 3.6, die: 'spill', wt: .3, gl: [[9, .6, 'fire', .18, .9]], b: [
    'hip -1 7 48 82 48 76  47 80 47 75', 'spine 0 7 48 76 48 68  47 75 46 67', 'head 1 6 48 66 48 60  45 67 45 58', 'load 1 9 48 26 48 12  38 25 36 12  24 25 78 27  15 28 68 26', 'lant 3 14 49 27 48 58  38 29 45 54', 'lant 3 9 29 27 30 60  20 29 28 60', 'lant 3 9 70 27 74 64  58 27 70 60', 'arm 1 5 42 70 34 70  42 70 29 67', 'fore 7 4 33 70 23 67  27 66 17 63', 'lant 8 6 23 68 23 82  17 64 14 79', 'arm 1 5 54 70 59 71  52 70 60 64', 'tent 10 3 58 72 57 82  60 60 60 70', 'cloth 1 5 53 72 54 80  54 72 60 78', 'leg 0 5 46 82 45 92  43 82 42 94', 'leg 0 5 52 82 52 93  54 82 55 91'] },
  // the boy with a lantern on a crook, and the Steeplejack's iron rod, which only stands there
  c_decoy: { t: [.26, .08, .3, .5], way: 'cast', gait: 'walk', sp: 2.6, die: 'crumple', wt: .3, gl: [[6, .7, 'fire', .17, 1]], b: [
    'hip -1 12 50 66 50 57  53 66 53 57', 'spine 0 12 50 57 50 42  53 57 52 42', 'head 1 10 50 40 49 22  52 40 51 23', 'arm 1 6 42 46 38 62  44 46 38 60', 'arm 1 7 58 46 64 53  61 46 67 44', 'load 4 4 66 53 68 21  68 41 79 20  66 53 66 89  68 41 79 20', 'lant 5 6 79 22 79 40  88 20 88 38', 'cloth 0 9 45 68 42 83  48 68 44 83', 'cloth 0 9 56 68 58 83  58 68 60 80', 'leg 0 5 46 84 45 92  42 84 42 93', 'leg 0 5 54 84 54 92  58 78 59 90'] },
  c_rod: { t: [.2, .08, .2, .4], way: 'cast', gait: 'still', sp: 1, die: 'crumple', wt: .6, gl: [[1, .95, 'light', .16, .7]], b: ['hip -1 30 50 90 50 62  50 90 50 62', 'still 0 30 50 60 50 12  50 60 50 12'] },
};
// a stand-in skeleton for any picture nobody has drawn joints for: hips, chest, head, two sides and a hem
const RIG0 = { t: [.24, .08, .16, .4], way: 'swing', gait: 'walk', sp: 2.4, die: 'crumple', wt: .4, auto: 1, b: ['hip -1 14 50 66 50 56  50 66 50 56', 'spine 0 14 50 58 50 38  50 58 50 38', 'head 1 10 50 34 50 16  50 34 50 16', 'arm 1 9 36 38 24 58  36 38 24 58', 'arm 1 9 64 38 76 58  64 38 76 58', 'cloth 0 9 42 70 38 90  42 70 38 90', 'cloth 0 9 58 70 62 90  58 70 62 90'] };
// anybody whose joints are not drawn above moves on the stand-in, with a gait and a way of striking of its own
for (const [k, way, gait, sp, die, wt] of [['potter', 'swing', 'heavy', 1.9, 'crumple', .65], ['eels', 'pounce', 'scamper', 3, 'burst', .3], ['stoker', 'slam', 'heavy', 1.7, 'burst', .8], ['lamplighter', 'cast', 'walk', 2.2, 'crumple', .2], ['chorister', 'cast', 'glide', 2.2, 'melt', .25], ['bearer', 'slam', 'heavy', 1.6, 'crumple', .85], ['netter', 'cast', 'walk', 2.1, 'crumple', .3], ['leech', 'swing', 'glide', 2.1, 'melt', .5], ['whaler', 'shoot', 'walk', 2.6, 'crumple', .3], ['cart', 'slam', 'heavy', 5.5, 'scatter', .9], ['ray', 'pounce', 'float', 2.8, 'scatter', .15], ['buoy', 'swing', 'glide', 1.6, 'crumple', .85]]) RIGS[k] = RIGS[k] || { ...RIG0, way, gait, sp, die, wt };
// a list of [angle, reach] read off all the way round, for the wheel shader
const DN = 64, round = L => { const Q = L.map(q => [q[0], q[1] / 100]).sort((a, b) => a[0] - b[0]), n = Q.length; return Array.from({ length: DN }, (_, i) => { const a = i / DN * 360; let j = Q.findIndex(q => q[0] > a); const b = Q[(j < 0 ? 0 : j)], p = Q[((j < 0 ? 0 : j) + n - 1) % n], w = (b[0] - p[0] + 360) % 360 || 360; return lerp(p[1], b[1], ((a - p[0] + 360) % 360) / w); }); };
const wrap = a => { while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; return a; };
const MAXB = 20, RH = 13, RW = RH + MAXB * 2; // bones, header texels, texels in a row of the pose table
class Rig {
  static m = new Map();
  static of(ty) { let r = this.m.get(ty); if (!r) { const d = RIGS[ty] || RIG0; for (const [t, q] of this.m) if (q.d === d && !d.auto) r = q; r = r || new Rig(d); this.m.set(ty, r); } return r; }
  constructor(d) {
    this.d = d; const n = this.n = d.b.length, F_ = () => new Float32Array(n); this.p = new Int8Array(n); this.role = new Uint8Array(n); this.r = F_(); this.dep = new Uint8Array(n); this.sup = [[], []]; const S = this.S = [0, 1].map(() => ({ x: F_(), y: F_(), a: F_(), l: F_(), f: F_(), o: F_() })); this.da = F_(); this.df = F_(); this.side = new Int8Array(n); this.leaf = new Uint8Array(n).fill(1);
    d.b.forEach((s, i) => { const q = s.split(/\s+/); this.role[i] = RO[q[0]]; const p = this.p[i] = +q[1]; this.r[i] = q[2] / 100; const v = q.slice(3).map(x => x / 100); if (v.length === 4) v.push(...v); this.dep[i] = p < 0 ? 0 : this.dep[p] + 1; if (p >= 0 && this.role[p] === this.role[i]) this.leaf[p] = 0; for (let k = 0; k < 2; k++) { const z = S[k], o = k * 4; z.x[i] = v[o]; z.y[i] = v[o + 1]; z.a[i] = Math.atan2(v[o + 3] - v[o + 1], v[o + 2] - v[o]); z.l[i] = Math.hypot(v[o + 2] - v[o], v[o + 3] - v[o + 1]) || .01; this.sup[k].push(v.slice(o, o + 4)); if (v.length > 8) this.sup[k].push(v.slice(8 + o, 12 + o)); if (p >= 0) { const dx = z.x[i] - z.x[p], dy = z.y[i] - z.y[p]; z.f[i] = Math.atan2(dy, dx); z.o[i] = Math.hypot(dx, dy); } } this.own = this.own || []; for (let k = 0; k < (v.length > 8 ? 2 : 1); k++) this.own.push(i);
      this.da[i] = wrap(S[1].a[i] - S[0].a[i]); this.df[i] = S[0].o[i] < .02 || S[1].o[i] < .02 ? 0 : wrap(S[1].f[i] - S[0].f[i]); const w = d.up?.[i]; if (w && Math.sign(this.da[i]) !== w) this.da[i] += TAU * w; this.side[i] = S[0].x[i] < .5 ? -1 : 1; });
    this.flex = Array.from(this.role, r => r === 7 || r === 8 || r === 9 || r === 14 ? 1 : 0); this.disc = d.disc ? d.disc.map(q => ({ c: new Float32Array([q.c[0] / 100, q.c[1] / 100, q.c[2], q.c[3] / 100]), a: new Float32Array([q.a[0] / 180 * Math.PI, q.a[1] / 180 * Math.PI, q.a[2], 0]), off: q.a[3] / 180 * Math.PI, f: new Float32Array([...round(q.o), ...round(q.s)]) })) : null; this.wh = [0, 1].map(k => d.wh ? new Float32Array(d.wh[k]) : null); this.arm = new Uint8Array(n); { let c = 0; for (let i = 0; i < n; i++) if (this.role[i] === 4 || this.role[i] === 5) this.arm[i] = this.p[i] >= 0 && (this.role[this.p[i]] === 4 || this.role[this.p[i]] === 5) ? this.arm[this.p[i]] : c++; } this.legs = []; for (let i = 0; i < n; i++) if (this.role[i] === 6 && this.p[i] >= 0 && this.role[this.p[i]] !== 6) this.legs.push(i); this.feet = []; for (let i = 0; i < n; i++) if (this.role[i] === 6 && this.leaf[i]) this.feet.push(i);
  }
  // bind a picture to its bones: how far is each patch from each bone, walking through the body rather than across the gaps
  bake(im, k, big) { const g = this.bakes(im, k, big); let r; do r = g.next(); while (!r.done); return r.value; }
  // the same in small bites, one bone at a time, for doing between frames
  *bakes(im, k, big) {
    const N = big ? 30 : 20, R = N * 3, n = this.n, cv = document.createElement('canvas'); cv.width = cv.height = R; const cx = cv.getContext('2d', { willReadFrequently: true }); cx.clearRect(0, 0, R, R); cx.drawImage(im, 0, 0, R, R); let px = null; try { px = cx.getImageData(0, 0, R, R).data; } catch (e) { } const A_ = i => px ? px[i * 4 + 3] : 255, RR = R * R, solid = new Uint8Array(RR); for (let i = 0; i < RR; i++) solid[i] = A_(i) > 60 ? 1 : 0;
    const near = new Int32Array(RR), nd = new Float32Array(RR); for (let i = 0; i < RR; i++) { near[i] = i; nd[i] = solid[i] ? 0 : 1e6; } const sweep = (D, cost, src) => { for (let pass = 0; pass < 2; pass++) { for (let y = 0; y < R; y++) for (let x = 0; x < R; x++) { const i = y * R + x, c = cost ? cost[i] : 1; let b = D[i], s = -1; if (x && D[i - 1] + c < b) { b = D[i - 1] + c; s = i - 1; } if (y) { if (D[i - R] + c < b) { b = D[i - R] + c; s = i - R; } if (x && D[i - R - 1] + c * 1.41 < b) { b = D[i - R - 1] + c * 1.41; s = i - R - 1; } if (x < R - 1 && D[i - R + 1] + c * 1.41 < b) { b = D[i - R + 1] + c * 1.41; s = i - R + 1; } } if (s >= 0) { D[i] = b; if (src) src[i] = src[s]; } }
      for (let y = R - 1; y >= 0; y--) for (let x = R - 1; x >= 0; x--) { const i = y * R + x, c = cost ? cost[i] : 1; let b = D[i], s = -1; if (x < R - 1 && D[i + 1] + c < b) { b = D[i + 1] + c; s = i + 1; } if (y < R - 1) { if (D[i + R] + c < b) { b = D[i + R] + c; s = i + R; } if (x < R - 1 && D[i + R + 1] + c * 1.41 < b) { b = D[i + R + 1] + c * 1.41; s = i + R + 1; } if (x && D[i + R - 1] + c * 1.41 < b) { b = D[i + R - 1] + c * 1.41; s = i + R - 1; } } if (s >= 0) { D[i] = b; if (src) src[i] = src[s]; } } } };
    sweep(nd, null, near); yield; const cost = new Float32Array(RR); for (let i = 0; i < RR; i++) cost[i] = solid[i] ? 1 : 7; const W = new Float32Array(RR * n), D = new Float32Array(RR); for (let b = 0; b < n; b++) { D.fill(1e6); this.sup[k].forEach((s, j) => { if (this.own[j] !== b) return; const L = Math.max(2, Math.ceil(Math.hypot(s[2] - s[0], s[3] - s[1]) * R * 1.5)); for (let q = 0; q <= L; q++) { const x = clamp(Math.floor(lerp(s[0], s[2], q / L) * R), 0, R - 1), y = clamp(Math.floor(lerp(s[1], s[3], q / L) * R), 0, R - 1); D[y * R + x] = 0; } }); sweep(D, cost); const rr = this.r[b] * R; for (let i = 0; i < RR; i++) { const q = D[i] / rr; W[i * n + b] = 1 / ((q * q + .03) * (q * q + .03)); } yield; }
    // patches that hold any of the picture, with a margin for the light around it
    const on = new Uint8Array(N * N), keep = new Uint8Array(N * N); for (let y = 0; y < R; y++) for (let x = 0; x < R; x++) if (A_(y * R + x) > 9) on[(y / 3 | 0) * N + (x / 3 | 0)] = 1; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) for (let a = -1; a < 2; a++) for (let c = -1; c < 2; c++) if (on[(y + a) * N + x + c] && x + c >= 0 && x + c < N && y + a >= 0 && y + a < N) keep[y * N + x] = 1;
    const id = new Int32Array((N + 1) * (N + 1)).fill(-1), vt = [], ix = [], w = new Float32Array(n), S = this.S[k]; const vert = (x, y) => { const q = y * (N + 1) + x; if (id[q] >= 0) return id[q]; w.fill(0); for (let a = -1; a < 2; a++) for (let c = -1; c < 2; c++) { const X = clamp(x * 3 + c, 0, R - 1), Y = clamp(y * 3 + a, 0, R - 1), s = near[Y * R + X] * n; let t = 0; for (let b = 0; b < n; b++) t += W[s + b]; for (let b = 0; b < n; b++) w[b] += W[s + b] / t; } const o = Array.from(w.keys()).sort((a, b) => w[b] - w[a]).slice(0, 4); let t = 0; for (const b of o) t += w[b]; let fx = 0; const X = x / N, Y = y / N; for (const b of o) if (this.flex[b]) fx += w[b] / t * clamp(((X - S.x[b]) * Math.cos(S.a[b]) + (Y - S.y[b]) * Math.sin(S.a[b])) / S.l[b], 0, 1.2); vt.push([X, Y, fx, o[0], o, o.map(b => w[b] / t)]); return id[q] = vt.length - 1; };
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (keep[y * N + x]) { const a = vert(x, y), b = vert(x + 1, y), c = vert(x + 1, y + 1), d = vert(x, y + 1); if ((x + y) & 1) ix.push(a, b, c, a, c, d); else ix.push(a, b, d, b, c, d); }
    const buf = new ArrayBuffer(vt.length * 24), f = new Float32Array(buf), u = new Uint8Array(buf); vt.forEach((v, i) => { f[i * 6] = v[0]; f[i * 6 + 1] = v[1]; f[i * 6 + 2] = v[2]; f[i * 6 + 3] = v[3]; let left = 255; for (let j = 0; j < 4; j++) { u[i * 24 + 16 + j] = v[4][j] ?? 0; const q = j === 3 ? left : Math.min(left, Math.round((v[5][j] || 0) * 255)); u[i * 24 + 20 + j] = q; left -= q; } if (left > 0) u[i * 24 + 20] += left; }); return { buf, ix: new Uint16Array(ix) };
  }
}
// a creature's own moving parts
class Body {
  constructor(rig, v) { const n = rig.n, F_ = () => new Float32Array(n); this.R = rig; this.d = F_(); this.D = F_(); this.s = F_(); this.sv = F_(); this.sc = F_().fill(1); this.sw = F_().fill(1); this.x = F_(); this.y = F_(); this.th = F_(); this.ln = F_(); this.mk = F_(); this.pc = F_(); this.tx = this.ty = 0; this.t = rnd(20); this.wp = rnd(TAU); this.w = 0; this.at = -1; this.kind = ''; this.m = 0; this.lg = 0; this.ox = this.oy = this.vx = this.vy = 0; this.rot = this.rv = 0; this.gt = rnd(1, 7); this.gs = 0; this.gk = 1; this.px = this.py = null; this.ax = 0; this.sg = 0; this.fz = 0; this.bits = null; this.sink = 0; this.sy = this.sx = 1; this.rate = rnd(.88, 1.12); this.jolt = 0; this.trail = new Float32Array(48); this.tn = 0; this.look = 0; this.tm = v && v.boss ? 1 : 1; this.ra = 0; this.turn = rnd(TAU); this.ht = 0; this.hl = 0; }
  // the strike as a curve: draw back below 0, whip past 1, settle, return
  // 'gavel' goes up to the striking picture, waits a breath there and comes down hard on the standing one
  curve(t, w, h, o, r, way) { if (t <= 0) return 0; if (way === 'gavel') { if (t < w) return sm(0, .66, t / w) * (1 + .05 * Math.sin(t / w * 3.14)); if (t < w + h) { const q = (t - w) / h; return 1 - 1.045 * q * q; } const q = t - w - h; return -.045 * Math.exp(-q * 9) * Math.cos(q * 26); } if (way === 'cast' && this.R.d.snap) { const z = x => { x = sm(0, 1, x); return x * x * (3 - 2 * x); }; return t < w ? z(t / w) : t < w + h + o ? 1 + (t < w + h ? .08 * Math.sin((t - w) / h * 3.14) : 0) : 1 - z(Math.min(1, (t - w - h - o) / r)); } if (way === 'cast' || way === 'shoot') { if (t < w) { const q = t / w; return q * q * (3 - 2 * q) * 1.0; } if (t < w + h) return 1 + .12 * Math.sin((t - w) / h * 3.14); if (t < w + h + o) return 1; const q = (t - w - h - o) / r; return q >= 1 ? 0 : 1 - q * q * (3 - 2 * q); }
    const back = -.27; if (t < w) { const q = t / w; return back * (1 - (1 - q) * (1 - q)); } if (t < w + h) { const q = (t - w) / h; return back + (1.13 - back) * q * q; } if (t < w + h + o) { const q = (t - w - h) / o; return 1 + .13 * Math.exp(-q * 5) * Math.cos(q * 9); } const q = (t - w - h - o) / r; return q >= 1 ? 0 : 1 - q * q * (3 - 2 * q) * 1.0; }
  strike(kind, pre = 0, k = 1) { this.at = pre; this.sk = k;  this.kind = kind; this.tn = 0; this.rep = kind === 'volley' ? 3 : 1; }
  get len() { const t = this.R.d.t; return t[0] + t[1] + t[2] + t[3]; }
  // one step of time. e: { face, spd: screen speed in sizes, wind, chg, stg, frz, calm }
  run(dt, v, e) {
    const R = this.R, d = R.d, n = R.n, ro = R.role, S0 = R.S[0], S1 = R.S[1], D = this.d; this.fz += ((e.frz ? 1 : 0) - this.fz) * Math.min(1, dt * 30); const live = 1 - this.fz; dt *= live; if (d.sync && e.T != null && live > .5) this.t = e.T; const T = this.t += dt * this.rate, ph = d.sync ? 0 : v.ph || 0, cm = e.calm ? .3 : 1.7, boss = v.boss ? 1 : 0, wt = d.wt, sl = boss ? .62 : 1 - wt * .35; this.sg += ((e.stg ? 1 : 0) - this.sg) * Math.min(1, dt * 7); const sg = this.sg, cg = e.chg || 0;
    if (this.bits) return this.fall(dt, v); const W = this.w += (Math.min(1, e.spd * 1.1) - this.w) * Math.min(1, dt * 12), g = d.gait; let step = 0; const stride = g === 'scuttle' ? 3.6 : g === 'gallop' ? 2.6 : g === 'heavy' || g === 'stilt' ? 2 : 2.6, p0 = this.wp; if (W > .03) this.wp += e.spd * dt * stride * 3.14; if (W > .2 && Math.floor(this.wp / Math.PI) !== Math.floor(p0 / Math.PI)) step = 1; const wp = this.wp; this.step = step; const hot = this.ht += ((e.heat || 0) - this.ht) * Math.min(1, dt * 3), hl = this.hl += ((e.haul || 0) - this.hl) * Math.min(1, dt * 4);
    if (g === 'roll') { if (W > .12) this.ra += e.spd * dt * 5.2 * (e.dir || 1); else if (this.ra) { const q = Math.round(this.ra / TAU + .2 * (e.dir || 1)) * TAU, u = q - this.ra; this.ra = Math.abs(u) < .01 ? 0 : this.ra + u * Math.min(1, dt * 6); } } else if (d.wh) this.turn += (e.spd * 4.2 + (cg || e.hold ? Math.sin(T * 7) * 1.6 : Math.cos(T * 1.3 + ph) * .10 * cm)) * dt;
    // springs that carry a blow: the whole body slides and tips, then comes back
    const K = 150 - wt * 40, C = 15 - wt * 3; this.vx += (-K * this.ox - C * this.vx) * dt; this.vy += (-K * this.oy - C * this.vy) * dt; this.ox += this.vx * dt; this.oy += this.vy * dt; this.rv += (-(K * .8) * this.rot - C * .8 * this.rv) * dt; this.rot += this.rv * dt; this.jolt *= Math.exp(-dt * 7);
    // now and then a small gesture of its own
    this.gt -= dt; if (this.gt < 0) { this.gt = rnd(2.5, 8); this.gs = 1; this.gk = Math.random() < .5 ? -1 : 1; } this.gs = Math.max(0, this.gs - dt * 1.7); const gz = Math.sin(this.gs * Math.PI) * this.gk * cm;
    // the strike
    let m = 0, lg = 0, tug = 0; const t = d.t, way = cg > 0 && this.at < 0 ? 'hold' : d.way === 'gavel' && this.kind !== 'haul' && !(d.pour && this.kind === 'summon') ? 'gavel' : this.kind === 'haul' ? 'slam' : this.kind === 'grind' || this.kind === 'cast' || this.kind === 'summon' || this.kind === 'mend' || this.kind === 'guard' || this.kind === 'hush' || this.kind === 'rot' || this.kind === 'drain' ? 'cast' : d.way; this.mt = 0; if (this.at >= 0) { this.at += dt * (this.at < t[0] + t[1] ? this.sk || 1 : 1); let a = this.at; if (this.rep > 1) { const c = t[0] + .18 * 3; if (a > t[0] && a < c) a = t[0] + (a - t[0]) % .18 * .6; else if (a >= c) a -= .54 - t[1]; } this.mt = a; m = this.curve(a, t[0], t[1], t[2], t[3], way); const k = a < t[0] ? -a / t[0] : a < t[0] + t[1] ? -1 + 2 * (a - t[0]) / t[1] : a < t[0] + t[1] + t[2] ? 1 : 1 - (a - t[0] - t[1] - t[2]) / t[3]; lg = k < 0 ? -.32 * Math.sin(-k * 1.57) : k * k * (3 - 2 * k); if (this.kind === 'haul') { tug = Math.max(0, m) + Math.max(0, -m) * .8; m = 0; lg = -.8 * tug * .3; } if (a > t[0] + t[1] + t[2] + t[3]) { this.at = -1; m = 0; lg = 0; tug = 0; } } if (cg > 0) { const sh = Math.sin(T * 43) * .012 * cg; m = Math.max(m, 0) ? m : (d.way === 'cast' || d.way === 'gavel' ? .0 : -.13) * cg + sh; lg = lg || -.25 * cg; } this.hm = (this.hm || 0) + ((e.hold || 0) - (this.hm || 0)) * Math.min(1, dt * 7); this.cr = (this.cr || 0) + ((e.crouch || 0) - (this.cr || 0)) * Math.min(1, dt * 8); const hm = this.hm; if (hm > .01 && this.at < 0) { m = hm + Math.sin(T * 38 + ph) * .012 * (e.shake || 0); lg = lg || -.2 * hm; } else if (this.at < 0) this.held = 0; if (hm > .6 && this.at < 0) this.held = 1; const hd = this.held && this.at >= 0 && this.mt < (d.way === 'gavel' ? t[0] : t[0] + t[1] + t[2]); if (hd) m = Math.max(m, 1); this.m = m; this.lg = lg; this.tug = tug; const c1 = cm / 1.7;
    // great wheels: one goes round with the work, one leans on its water and rolls over when it is told
    if (d.spin) { const w = (d.spin + (this.at >= 0 && this.mt < t[0] + t[1] ? 2.2 : 0) + tug * 4 + cg * 1.5) * (1 - sg * .9) * c1; this.tw = (this.tw || 0) + (w - (this.tw || 0)) * Math.min(1, dt * 5); this.turn += this.tw * dt; }
    if (d.mill) { const L = t[0] + t[1] + t[2]; if (e.calm) { this.ta = this.tg; this.tv = 0; } else { this.tv += (8 * (this.tg - this.ta) - 3.3 * this.tv) * dt; this.ta += this.tv * dt; } this.turn = this.ta + (Math.sin(T * .75) * .13 + Math.sin(T * 1.9) * .025) * c1 * (1 - sg) + sg * (.32 + .05 * Math.sin(T * 5)) + (this.at >= 0 && !e.calm ? TAU * (this.kind === 'grind' ? 3 : 1) * sm(.05, 1, this.at / (L + t[3])) : 0); }
    let stp = 0, stk = 0; if (d.stamp && this.at < 0 && !v.dead && !cg && sg < .2 && W < .05 && !e.calm) { const c = T * d.stamp, u = c % 1, p1 = this.su || 0; stk = Math.floor(c) % 2; stp = u < .2 ? sm(0, .17, u) : u < .235 ? 1 - (u - .2) / .035 : 0; if (p1 < .235 && u >= .235 && p1 > .1) this.stomp = stk + 1; this.su = u; }
    const br = Math.sin(T * 1.9 * sl + ph), sw = Math.sin(T * .95 * sl + ph), jt = this.jolt * Math.sin(T * 46);
    this.sy = 1 + (lg < 0 ? lg * .24 : lg * .06) - sg * .05 - (this.cr || 0) * .08 + Math.abs(Math.sin(wp)) * .02 * W; this.sx = 1 - (this.sy - 1) * .7; let rx = sw * .006 * cm * (1 + wt), ry = 0; const fly = g === 'float' || g === 'flap' || g === 'hover'; if (g === 'float') { ry = -.035 - Math.sin(T * 1.5 + ph) * .016 * cm; rx += Math.sin(T * .8 + ph) * .012 * cm; } else if (g === 'flap') ry = -.02 + Math.sin(T * 4.2 + ph) * .012 * cm; else if (g === 'hover') ry = -.012 - Math.sin(T * 1.1) * .008 * cm; else if (g === 'gallop') ry = -Math.abs(Math.sin(wp)) * .05 * W; else if (g === 'scamper') { ry = -Math.abs(Math.sin(wp)) * .055 * W; rx += Math.cos(wp) * .03 * W; } else if (g === 'heavy') { ry = -Math.abs(Math.sin(wp)) * .02 * W; rx += Math.cos(wp) * .03 * W; } else if (g === 'scuttle') { ry = -Math.abs(Math.sin(wp * 1.5)) * .02 * W; } else if (g === 'cart') { const q = W + (e.hold ? .35 : 0) * (.6 + .4 * Math.sin(T * 9)); ry = -Math.abs(Math.sin(wp * 2.3)) * .022 * W; rx += Math.sin(T * 47) * .003 * q; } else if (g === 'roll') ry = -Math.abs(Math.sin(this.ra * .5)) * .05; else if (g === 'moor') { ry = -.006 - Math.sin(T * .9 + ph) * .008 * cm; rx += Math.sin(T * .62 + ph) * .012 * cm; } else if (g === 'bob') { ry = -.012 - Math.sin(T * 1.35 + ph) * .014 * cm; rx += Math.sin(T * .7 + ph) * .012 * cm; } else if (g === 'stilt') { ry = -Math.abs(Math.sin(wp)) * .034 * W; rx += Math.cos(wp) * .034 * W; } else { ry = -Math.abs(Math.sin(wp)) * .024 * W; rx += Math.cos(wp) * .016 * W; } if (hot > .05) { const q = hot * hot * .0011 * (e.calm ? .3 : 1); rx += Math.sin(T * 61) * q; ry += Math.sin(T * 53) * q * .6; } if (d.beat) ry -= Math.sin(T * d.beat[0] + ph + .9) * .02 * cm; ry += sg * .03; if (stp) { rx += (stk ? -1 : 1) * stp * .012; ry -= stp * .008; } this.tx = rx; this.fy = ry;
    const drive = e.ax * -1; let cum; for (let i = 0; i < n; i++) {
      const p = R.p[i], sd = R.side[i], q = R.dep[i]; let a = 0, s = 1, w = 1; cum = p < 0 ? 0 : this.D[p]; switch (ro[i]) {
        case 0: a = this.rot * .45 + Math.cos(wp) * .045 * W + sw * .012 * cm + (g === 'bob' ? Math.sin(T * 1.05 + ph) * .045 * cm + Math.sin(T * 1.9 + ph) * .012 * cm : g === 'moor' ? Math.sin(T * .62 + ph - .5) * .032 * cm + Math.sin(T * 1.4 + ph) * .006 * cm : 0) + hl * .06 + (stp ? (stk ? 1 : -1) * stp * .02 : 0); s = 1 + br * .008 * (d.br || 1); break;
        case 1: a = hl * (.10 + .05 * Math.sin(T * 1.7)) + tug * .30 + (g === 'cart' ? Math.sin(T * 39 + 1) * .014 * (W + (e.hold ? .5 : 0)) + Math.sin(wp * 2.3) * .03 * W : 0) + this.rot * .7 + sw * .02 * cm - Math.cos(wp) * .05 * W + e.lean * .5 + sg * (.13 * Math.sin(T * 1.6) + .10) + jt * .03; s = 1 + br * .02 * cm * (d.br || 1); w = 1 + br * .012 * cm * (d.br || 1); if (d.br) a += sw * .03 * cm; if (g === 'coil') { a += Math.sin(T * 1.05 - q * .9 + ph) * .05 * cm; } if (g === 'swell') { a += Math.sin(T * .62) * .022 * cm; s = 1 + br * .016 * cm; } break;
        case 2: if (d.sep) { const u = Math.sin(T * (.36 + (i % 3) * .07) + i * 2.3), z = sm(.35, .6, u) - sm(.35, .6, -u); a = (z * .085 + Math.sin(T * (.9 + i * .06) + i * 1.7) * .028) * c1 - this.rot * .8 + jt * .09 * (i & 1 ? 1 : -1) + sg * (i & 1 ? 1 : -1) * (.2 + .05 * Math.sin(T * 2 + i)) + (lg < 0 ? lg * .3 * sd : 0); w = 1 - Math.abs(z) * .07 * c1; s = 1 + Math.sin(T * 1.3 + i * 1.9) * .014 * cm + (lg > .5 ? -.05 * lg : 0); break; } a = -this.rot * .9 + Math.sin(T * .7 * sl + ph * 2) * .045 * cm + gz * .13 + sg * (.32 + .16 * Math.sin(T * 2.1)) * (ph > 3 ? 1 : -1) - lg * .04 * sd + jt * .1 - Math.cos(wp - .5) * .05 * W; if (g === 'gallop') a += Math.sin(wp * 2) * .07 * W + (lg > 0 ? -lg * .1 : -lg * .25) + br * .03; if (g === 'coil') { a += Math.sin(T * 1.05 - 2.4 + ph) * .06; s = 1 + Math.sin(T * 2.2) * .018; w = 1 + Math.sin(T * 2.2 + 1) * .022 + gz * .03; } break;
        case 3: { const o = Math.max(0, br) * (d.br ? .3 : .06) + Math.abs(gz) * .5 * Math.abs(Math.sin(T * 17)) + (lg < 0 ? -lg * .7 : lg * .16) + this.jolt * .5 + cg * .3 + sg * .3; if (g === 'gallop') a = -o * .55; else { s = 1 + o * .55; } break; }
        case 4: case 5: { const f = ro[i] === 5 ? 1.35 : 1; a = (Math.sin(T * 1.15 * sl + ph + sd - q * .5) * .035 * f * cm + Math.sin(wp + (sd > 0 ? 0 : 3.14) - q * .5) * .16 * (1 - wt * .5) * (d.stiff ?? 1) * W) * (fly ? .7 : 1) + gz * (sd === this.gk ? .16 : .02) * f - this.rot * .4 * f + sg * sd * -.10 + jt * .08 * f; if (d.rip) a += (Math.sin(T * d.rip - R.arm[i] * 1.05 - (ro[i] === 5 ? .7 : 0) + ph) * .10 + Math.max(0, Math.sin(T * d.rip * .5 - R.arm[i] * .5)) * .05) * (ro[i] === 5 ? 1.5 : 1) * cm * -sd; if (this.mt > 0 || cg) a += (lg < 0 ? lg * .10 * sd : 0); if (tug) a += tug * .2 * sd; if (fly || boss) a += Math.sin(T * 1.6 + i * 1.3) * .03 * cm; if (d.arms != null) a *= d.arms; break; }
        case 6: { const top = p < 0 || ro[p] !== 6, k = R.legs.indexOf(top ? i : p), off = g === 'gallop' ? [0, .5, 3.4, 3.9][k] || 0 : k * 3.14 + (g === 'scuttle' ? k * .6 : 0), sn = Math.sin(wp + off), up = Math.max(0, Math.cos(wp + off)); if (g === 'gallop') a = top ? sn * .42 * W : (up * .7 - .1) * W; else if (g === 'scuttle') a = top ? sn * .2 * W + Math.sin(T * 2.3 + i * 2) * .015 * cm : (up * .22) * W * -sd; else a = sn * (g === 'stilt' ? .17 : .10) * W; if (g !== 'gallop') s = 1 - up * (g === 'heavy' ? .13 : g === 'stilt' ? .07 : .17) * W + (lg < 0 ? lg * .12 : 0); a += sg * sd * -.05; if (d.shf) { const u = Math.sin(T * 1.9 + k * 2.4), z = u > 0 ? u * u * u * (1 - sg) * c1 : 0; s -= z * .15; a += Math.cos(T * 1.9 + k * 2.4) * .055 * c1; } if (stp && (k & 1) === stk && k < 2) { s -= stp * .2; a += stp * .08 * sd; } if (g !== 'gallop') a -= rx * 1.4 * (g === 'scuttle' ? .4 : 1) + this.ox * 1.2 + cum * .8; break; }
        case 11: { if (d.beat) { const o = ro[p] === 11 ? 1 : 0, f = Math.sin(T * d.beat[0] + ph - o * .85) * cm; a = f * d.beat[1] * (o ? 1.25 : .7) * sd + W * .06 * sd * Math.sin(wp) + sg * .25 * sd + jt * .05 * sd - (lg < 0 ? lg * .5 * sd : 0); s = 1 - Math.abs(f) * .04; w = 1; break; } const up = R.S[0].y[i] < .45 ? 1 : 0, f = Math.sin(T * (4.2 + (cg ? 3 : 0)) + ph - (up ? 0 : .7)) * cm, bg = up ? 1 : .7; w = 1; s = 1 - (.5 + .5 * f) * .20 * bg - (lg < 0 ? -lg * .5 : 0) + (lg > 0 ? lg * .05 : 0) - sg * .25; a = f * .07 * sd * bg + sg * .25 * sd + jt * .04; break; }
        // piled high or strapped on: it goes where the body went, a good while later
        case 17: { const to = cum * .25 + (Math.sin(T * .95 + ph - q * .5) * .075 + gz * .05) * cm + Math.cos(wp - 1.1 - q * .3) * .10 * W; let h = this.s[i], u = this.sv[i]; u += (30 * (to - h) - 3 * u + drive * 2.2 + (cum - this.pc[i]) / Math.max(dt, .004) * -.2) * dt; u = u > 6 ? 6 : u < -6 ? -6 : u; h += u * dt; h = h > .5 ? .5 : h < -.5 ? -.5 : h; this.s[i] = h; this.sv[i] = u; this.pc[i] = cum; a = h - cum + jt * .05 * q; break; }
        // a live flame stands up whatever holds it, and trails behind
        case 18: { let h = this.s[i], u = this.sv[i]; u += (55 * (Math.sin(T * 7.3 + ph) * .10 * cm - h) - 6 * u - drive * 9 - (this.tx - (this.tq || 0)) / Math.max(dt, .004) * 26) * dt; u = u > 9 ? 9 : u < -9 ? -9 : u; h += u * dt; h = h > .9 ? .9 : h < -.9 ? -.9 : h; this.tq = this.tx; this.s[i] = h; this.sv[i] = u; a = h - cum; s = 1 + (Math.sin(T * 13) * .08 + Math.sin(T * 21 + 1) * .05) * cm + Math.max(0, lg) * .25; w = 1 - (s - 1) * .5; break; }
        case 13: { const u = Math.sin(T * 2.4 + ph) * .5 + .5; s = 1 + (u * .05 + br * .01) * cm + hot * .035 * (1 + .5 * Math.sin(T * (5 + hot * 4))) + this.jolt * .06 + (lg < 0 ? -lg * .10 : 0) + cg * .1; w = 1 + (u * .035) * cm + this.jolt * .05 * Math.sin(T * 30) + (lg < 0 ? -lg * .07 : 0) + cg * .08; a = this.rot * .6 + sw * .02 + e.lean * .4; break; }
        // oars: down, back, up and forward again, both sides together and each blade a little after the last
        case 19: { const u = T * .95 + ph - i * .22; a = -sd * (Math.sin(u) * .085 * c1 - sg * .22 - cg * .12 * Math.sin(T * 9)) + jt * .06; s = 1 + Math.cos(u) * .05 * c1; break; }
        // an eye: looks about, and shuts now and then
        case 20: { const b = Math.pow(Math.max(0, Math.sin(T * .9 + Math.sin(T * .23) * 2)), 40); s = 1 - (b * .42 + sg * (.3 + .1 * Math.sin(T * 3))) + this.jolt * .04; w = 1 + b * .05; a = -this.rot + Math.sin(T * .6) * .05 * cm + sg * .2; break; }
        case 15: s = 1 + br * .008; break; case 16: break;
        default: { // hanging, trailing and feathery things swing on springs of their own
          const r = ro[i], k = r === 10 ? 34 : r === 7 ? 46 : r === 12 ? 190 : r === 14 ? 30 : 60, c = r === 10 ? 1.7 : r === 7 ? 4.5 : r === 12 ? 13 : 4, wnd = r === 10 ? Math.sin(T * 1.3 + i) * .05 + (g === 'bob' && ro[p] === 12 ? Math.sin(T * 2.1 + ph) * .30 : 0) : r === 7 ? .05 * Math.sin(T * 1.35 + i * 2.1 + ph) + .03 * Math.sin(T * 2.9 + i) : r === 12 ? sw * .012 : r === 14 ? Math.sin(T * 1.7 + i * 1.7 - q * .7) * .16 : r === 9 ? Math.sin(T * 2.1 + i * 2) * .07 + Math.abs(gz) * .12 * sd : Math.sin(T * 2.4 - q * 1.1 + ph) * (.10 + .06 * W) + (lg < 0 ? lg * .3 : 0), to = (r === 10 ? 0 : r === 7 ? cum * .25 : cum) + wnd * cm; let h = this.s[i], u = this.sv[i]; u += (k * (to - h) - c * u + drive * (r === 12 ? 1.4 : r === 10 ? 9 : r === 7 ? 6 : 4) + (r === 12 ? 0 : (cum - this.pc[i]) / Math.max(dt, .004) * (r === 7 ? .5 : .25))) * dt; if (u > 9) u = 9; else if (u < -9) u = -9; h += u * dt; h = h > 1.1 ? 1.1 : h < -1.1 ? -1.1 : h; this.s[i] = h; this.sv[i] = u; this.pc[i] = cum; a = h - cum; if (sg && r !== 12) a += sg * .05 * Math.sin(T * 3 + i); if (r === 14) s = 1 + Math.sin(T * 2 + i) * .06; break; }
      } D[i] = a; this.D[i] = cum + a; this.sc[i] = s; this.sw[i] = w;
      // each joint further out follows a moment later, so a swing cracks like a rope
      this.mk[i] = this.at < 0 || hd || this.kind === 'haul' ? m : this.curve(this.mt - (q > 1 && d.way !== 'gavel' ? (q - 1) * .014 : 0), t[0], t[1], t[2], t[3], way);
    }
    if (this.ra) for (let i = 0; i < n; i++) this.D[i] += this.ra; if ((v.dead || v.slk > .01) && this.limp) this.slump(v); if (d.tr && !hd && this.kind !== 'haul' && this.at >= 0 && this.mt > t[0] + t[1] * .3 && this.mt < t[0] + t[1] + .035) for (let j = 3; j > 0; j--) { const a = this.mt - dt * j / 4; for (let i = 0; i < n; i++) this.mk[i] = this.curve(a - (R.dep[i] > 1 ? (R.dep[i] - 1) * .014 : 0), t[0], t[1], t[2], t[3], way); this.solve(m); this.mark(d.tr); if (j === 1) for (let i = 0; i < n; i++) this.mk[i] = this.curve(this.mt - (R.dep[i] > 1 ? (R.dep[i] - 1) * .014 : 0), t[0], t[1], t[2], t[3], way); }
    this.solve(m);
  }
  // a body with nobody in it
  slump(v) { const R = this.R, q = this.limp, k = q.k, D = this.D; for (let i = 0; i < R.n; i++) { const p = R.p[i], sd = q.s, r = R.role[i], z = Math.max(0, Math.min(1, k * 1.5 - R.dep[i] * .12)), e = z * z * (3 - 2 * z); let a = this.d[i] * (1 - e); if (r === 1 || r === 13) a += sd * .55 * e; else if (r === 2) a += sd * .75 * e; else if (r === 0) a += sd * .12 * e; else if (r === 4 || r === 5) { const th = R.S[0].a[i] + (p < 0 ? 0 : D[p]); a += wrap(1.45 + sd * .5 - th) * .8 * e * (R.d.limp ?? 1); } else if (r === 6) { a += R.side[i] * -.34 * e; this.sc[i] *= 1 - .45 * e; } else if (r === 12) a += sd * .3 * e; D[i] = (p < 0 ? v.slk > .01 && !v.dead ? this.ra : 0 : D[p]) + a; } }
  solve(m) {
    const R = this.R, A_ = R.S[0], B = R.S[1]; for (let i = 0; i < R.n; i++) { const p = R.p[i], k = this.mk[i]; this.th[i] = A_.a[i] + R.da[i] * k + this.D[i]; this.ln[i] = Math.max(.01, lerp(A_.l[i], B.l[i], k)) * this.sc[i]; if (p < 0) { const z = R.d.fix && !i ? 0 : 1; this.x[i] = lerp(A_.x[i], B.x[i], k) + (this.tx + this.ox) * z; this.y[i] = lerp(A_.y[i], B.y[i], k) + (this.fy + this.oy) * z; } else { const f = A_.f[i] + R.df[i] * k + this.D[p], o = lerp(A_.o[i], B.o[i], k) * (R.role[p] === 13 ? .5 + .5 * this.sc[p] : 1); this.x[i] = this.x[p] + Math.cos(f) * o; this.y[i] = this.y[p] + Math.sin(f) * o; } }
    if (R.d.rope && !this.bits) this.tie();
  }
  mark(i) { if (this.tn < 24) { const q = this.trail; q[this.tn * 2] = this.x[i] + Math.cos(this.th[i]) * this.ln[i]; q[this.tn * 2 + 1] = this.y[i] + Math.sin(this.th[i]) * this.ln[i]; this.tn++; } }
  tie() { for (const [i, h] of this.R.d.rope) { const A_ = this.R.S[0], B = this.R.S[1], k = this.mk[i], hx = this.x[h] + Math.cos(this.th[h]) * this.ln[h] * .8, hy = this.y[h] + Math.sin(this.th[h]) * this.ln[h] * .8, x = lerp(A_.x[i], B.x[i], k) + (this.tx + this.ox) * .25, y = lerp(A_.y[i], B.y[i], k), a = Math.atan2(hy - y, hx - x); this.x[i] = x; this.y[i] = y; this.th[i] = a; this.ln[i] = Math.max(.02, Math.hypot(hx - x, hy - y)); } }
  // write the bone matrices that carry picture k into the present pose
  write(a, o, k) {
    const R = this.R, Z = R.S[k]; for (let i = 0; i < R.n; i++, o += 8) { const u = Math.cos(Z.a[i]), v = Math.sin(Z.a[i]); let s = this.ln[i] / Z.l[i], w = this.sw[i]; s = s > 1.6 ? 1.6 : s < .45 ? .45 : s; if (this.bits) { s = 1; w = 1; } const h = this.th[i] - Z.a[i], C = Math.cos(h), S = Math.sin(h), aa = 1 + (s - 1) * u * u + (w - 1) * v * v, ab = (s - w) * u * v, bb = 1 + (s - 1) * v * v + (w - 1) * u * u, m0 = C * aa - S * ab, m1 = C * ab - S * bb, m2 = S * aa + C * ab, m3 = S * ab + C * bb; a[o] = m0; a[o + 1] = m1; a[o + 2] = this.x[i] - m0 * Z.x[i] - m1 * Z.y[i]; a[o + 3] = 0; a[o + 4] = m2; a[o + 5] = m3; a[o + 6] = this.y[i] - m2 * Z.x[i] - m3 * Z.y[i]; a[o + 7] = 0; }
  }
  // knocked: dx, dy the way the blow travels on the screen, k its force
  hit(dx, dy, k, face) { const w = 1.25 - this.R.d.wt * .8; this.vx += dx * face * k * 2.6 * w; this.vy += dy * k * 1.1 * w; this.rv += (dx * face * 11 + (Math.random() - .5) * 5) * k * w; this.jolt = Math.min(1.4, this.jolt + k * .7); }
  // comes apart at the joints; each piece flies, bounces and lies still
  scatter(dx, k, face) { const n = this.R.n; this.bits = Array.from({ length: n }, (_, i) => ({ vx: (dx * face * rnd(.3, 1) + rnd(-.8, .8)) * k, vy: -rnd(.5, 1.7) * k, va: rnd(-9, 9) * k, g: .93 + rnd(-.03, .05) - Math.min(.05, this.R.r[i] * .4), on: 0 })); }
  fall(dt) { for (let i = 0; i < this.R.n; i++) { const b = this.bits[i]; if (b.on > 3) continue; b.vy += 5.2 * dt; this.x[i] += b.vx * dt; this.y[i] += b.vy * dt; this.th[i] += b.va * dt; const cy = this.y[i] + Math.sin(this.th[i]) * this.ln[i] * .5; if (cy > b.g && b.vy > 0) { this.y[i] -= cy - b.g; b.vy *= -.34; b.vx *= .55; b.va *= .4; b.on++; } } }
  tip(i, u, o) { o[0] = this.x[i] + Math.cos(this.th[i]) * this.ln[i] * u; o[1] = this.y[i] + Math.sin(this.th[i]) * this.ln[i] * u; return o; }
}

// ================= effects: everything here only fills batches and spawns particles =================
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), TAU = Math.PI * 2, eo = p => 1 - (1 - p) * (1 - p) * (1 - p), lerp = (a, b, t) => a + (b - a) * t, sm = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const XR = 1.4, GY = .56; // how flat a circle lies on this ground
class Fx {
  constructor(f) { this.f = f; this.reset(); }
  reset() { this.P = []; this.E = []; this.dec = []; this.amb = []; this.chain = 0; this.sky = 0; this.focus = 0; this.fp = [.5, .5]; }
  get U() { return this.f.geo.cw; }
  // ----- drawing primitives -----
  quad(L, x, y, w, h, rot, u0, v0, u1, v1, c, k, a, m, p1, p2, p3) { const C = Math.cos(rot) / 2, S = Math.sin(rot) / 2, ax = C * w, ay = S * w, bx = -S * h, by = C * h; L.q(x - ax - bx, y - ay - by, x + ax - bx, y + ay - by, x + ax + bx, y + ay + by, x - ax + bx, y - ay + by, u0, v0, u1, v1, c[0] * k, c[1] * k, c[2] * k, a, m, p1, p2, p3); }
  spr(l, cell, x, y, w, h, rot, c, k, a, over = 0) { if (cell === A.GLOW && l === LF && !over) k *= .38; // soft light belongs in the light map, not over the creatures
    const u = (cell % 8) / 8, v = (cell >> 3) / 8, e = .004; this.quad(this.g.L[l], x, y, w, h, rot, u + e, v + e, u + .125 - e, v + .125 - e, c, k, a, 0, over, 0, 0); }
  mist(l, x, y, w, h, rot, c, k, a, over = .6, seed = 0) { const cell = A.FOG + (seed * 4 | 0) % 4, u = (cell % 8) / 8, v = (cell >> 3) / 8; this.quad(this.g.L[l], x, y, w, h, rot, u, v, u + .125, v + .125, c, k, a, M.MIST, over, seed, 0); }
  prop(l, i, x, y, w, h, rot, c, a = 1, amb = .85, spec = 0, dis = 0, fl) { let u = (i % 4) / 4 + .003, v = (i >> 2) / 4 + .003, u1 = u + .244; if (fl) [u, u1] = [u1, u]; this.quad(this.g.L[l], x, y, w, h, rot, u, v, u1, v + .244, c, 1, a, M.PROP, amb, spec, dis); }
  book(l, m, x, y, w, h, fr, c, a, heat, smoke, fl, rot = 0) { this.quad(this.g.L[l], x, y, w, h, rot, fl ? 1 : 0, 0, fl ? 0 : 1, 1, c, 1, a, m, fr, heat, smoke); }
  // flat on the ground
  floor(L, x, y, r, rot, u0, v0, u1, v1, c, k, a, m, p1, p2, p3) { const C = Math.cos(rot) * r, S = Math.sin(rot) * r; L.q(x + (-C + S), y + (-S - C) * GY, x + (C + S), y + (S - C) * GY, x + (C - S), y + (S + C) * GY, x + (-C - S), y + (-S + C) * GY, u0, v0, u1, v1, c[0] * k, c[1] * k, c[2] * k, a, m, p1, p2, p3); }
  decal(l, i, x, y, r, rot, c, a, rev, heat, dark, m = M.DECAL) { const u = (i % 3) / 3, v = (i / 3 | 0) / 3, e = .002; this.floor(this.g.L[l], x, y, r, rot, u + e, v + e, u + .3333 - e, v + .3333 - e, c, 1, a, m, rev, heat, dark); }
  ring(l, x, y, r, c, a, p, w = .09, tr = 1, flat = GY) { this.g.L[l].q(x - r, y - r * flat, x + r, y - r * flat, x + r, y + r * flat, x - r, y + r * flat, -1, -1, 1, 1, c[0], c[1], c[2], a, M.RING, p, w, tr); }
  dome(l, x, y, w, h, c, a, hit = 9) { this.g.L[l].q(x - w, y - h, x + w, y - h, x + w, y + h, x - w, y + h, -1, -1, 1, 1, c[0], c[1], c[2], a, M.DOME, hit, 0, 0); }
  light(x, y, r, c, k) { this.g?.B?.light.q(x - r, y - r * .8, x + r, y - r * .8, x + r, y + r * .8, x - r, y + r * .8, -1, -1, 1, 1, c[0], c[1], c[2], k, 0, 0, 0, 0); }
  warp(x, y, r, p, w, k) { if (this.f.Q > 1) this.g.B.dist.q(x - r, y - r * .8, x + r, y - r * .8, x + r, y + r * .8, x - r, y + r * .8, -1, -1, 1, 1, 0, 0, 0, k, 0, p, w, 0); }
  heat(x, y, w, h, k) { if (this.f.Q > 1) this.g.B.dist.q(x - w, y - h, x + w, y - h, x + w, y + h, x - w, y + h, -1, -1, 1, 1, 0, 0, 0, k, 1, (x * .01) % 1, 0, 0); }
  // ribbon through points [x,y,...], w(u) half width, al(u) alpha
  strip(l, p, w, al, c, m, p1, p2, p3, uk = 1, u0 = 0) {
    const L = this.g.L[l], n = p.length / 2; let ox, oy, pl, pr, pt, pq; for (let i = 0; i < n; i++) {
      const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1); let dx = p[b * 2] - p[a * 2], dy = p[b * 2 + 1] - p[a * 2 + 1]; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d; const t = i / (n - 1), h = w(t), x = p[i * 2], y = p[i * 2 + 1], lx = x + dy * h, ly = y - dx * h, rx = x - dy * h, ry = y + dx * h, A_ = al(t);
      if (i) L.seg(pl, pq, lx, ly, rx, ry, pr, oy, u0 + (i - 1) / (n - 1) * uk, u0 + t * uk, -1, 1, c[0], c[1], c[2], pt, A_, m, p1, p2, p3); pl = lx; pq = ly; pr = rx; oy = ry; pt = A_;
    }
  }
  // branching lightning
  bolt(l, x0, y0, x1, y1, w, c, a, seed, amp = .16, dep = 2) {
    let s = (seed * 99991 | 0) % 2147483646 + 1; const R = () => (s = s * 16807 % 2147483647) / 2147483647; const go = (x0, y0, x1, y1, w, a, dep) => {
      const L = Math.hypot(x1 - x0, y1 - y0), k = L > 190 ? 5 : L > 60 ? 4 : 3, n = 1 << k, p = new Float32Array((n + 1) * 2); p[0] = x0; p[1] = y0; p[n * 2] = x1; p[n * 2 + 1] = y1; for (let st = n, q = L * amp; st > 1; st >>= 1, q *= .56) for (let i = st >> 1; i < n; i += st) { const a = i - (st >> 1), b = i + (st >> 1); const nx = -(y1 - y0) / L, ny = (x1 - x0) / L, o = (R() - .5) * 2 * q; p[i * 2] = (p[a * 2] + p[b * 2]) / 2 + nx * o + (R() - .5) * q * .3; p[i * 2 + 1] = (p[a * 2 + 1] + p[b * 2 + 1]) / 2 + ny * o + (R() - .5) * q * .3; }
      const tp = dep < 2 ? t => 1 - t * .85 : t => .7 + .3 * Math.sin(t * 3.14); this.strip(l, p, t => w * tp(t), t => a * (dep < 2 ? 1 - t * .7 : 1), c, M.BOLT, 1, 70, 0);
      if (dep > 0) for (let i = 2; i < n - 1; i++) if (R() < (dep > 1 ? .28 : .18)) { const an = Math.atan2(y1 - y0, x1 - x0) + (R() < .5 ? -1 : 1) * (.35 + R() * .75), q = L * (.14 + R() * .24); go(p[i * 2], p[i * 2 + 1], p[i * 2] + Math.cos(an) * q, p[i * 2 + 1] + Math.sin(an) * q, w * .5, a * .7, dep - 1); }
    }; go(x0, y0, x1, y1, w, a, dep);
  }
  // ----- particles -----
  p(o) { const P = this.P, mx = [140, 260, 420, 620, 800][this.f.Q]; if (P.length >= mx) { if (Math.random() < .5) return; P.splice(0, 1); } o.t = -(o.delay || 0); o.vx = o.vx || 0; o.vy = o.vy || 0; o.l = o.l ?? LF; o.a = o.a ?? 1; o.k = o.k ?? 1; o.r = o.r ?? 0; o.s1 = o.s1 ?? o.s * .2; P.push(o); }
  n(k) { const q = [.3, .5, .75, 1, 1][this.f.Q] * (this.f.cm ? .25 : 1) * this.dens; return Math.floor(k * q) + (Math.random() < k * q % 1 ? 1 : 0); }
  get dens() { return this.P.length > 420 ? .4 : this.P.length > 260 ? .65 : 1; }
  sparks(x, y, n, sp, c, o = {}) { for (let i = this.n(n); i-- > 0;) { const a = rnd(TAU), v = sp * rnd(.25, 1.1); this.p({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .75 - (o.up || sp * .25), g: o.g ?? 520, dr: o.dr ?? 1.6, m: rnd(.25, .65) * (o.m || 1), s: rnd(3, 7) * (o.s || 1), cell: A.STREAK, st: .06, c, k: o.k || 2.4, l: o.l, fl: o.fl }); } }
  embers(x, y, n, sp, c, sz = 1, l) { for (let i = this.n(n); i-- > 0;) { const a = rnd(TAU), v = sp * rnd(.1, 1); this.p({ x: x + rnd(-8, 8), y: y + rnd(-6, 6), vx: Math.cos(a) * v, vy: Math.sin(a) * v * .6 - rnd(20, 90), g: -40, dr: 1.9, m: rnd(.6, 1.5), s: rnd(2.5, 5) * sz, cell: A.EMBER, c, k: 3, wb: 26, vr: rnd(-4, 4), l }); } }
  chunks(x, y, n, sp, ids, sz, o = {}) { const fl = y + rnd(4, 14); for (let i = this.n(n); i-- > 0;) { const a = rnd(TAU), v = sp * rnd(.35, 1); this.p({ x, y: y - rnd(12), vx: Math.cos(a) * v, vy: -rnd(.5, 1.3) * sp, g: 980, dr: .4, m: rnd(.55, 1.0) * (o.m || 1), s: sz * rnd(.4, 1), s1: sz * .35, prop: ids[rnd(ids.length) | 0], r: rnd(TAU), vr: rnd(-13, 13), fl: fl + rnd(-6, 10), c: o.c || LC.white, l: o.l, fade: 1, spec: o.spec }); } }
  puffs(x, y, n, sp, sz, c, a = .5, o = {}) { for (let i = this.n(n); i-- > 0;) { const q = rnd(TAU), v = sp * rnd(.2, 1); this.p({ x: x + Math.cos(q) * v * .1, y: y + Math.sin(q) * v * .05, vx: Math.cos(q) * v, vy: Math.sin(q) * v * .5 - (o.up || 12), dr: 2.6, m: rnd(.6, 1.2) * (o.m || 1), s: sz * rnd(.6, 1.1), s1: sz * rnd(1.4, 2.1), cell: A.FOG + (i & 3), over: o.over ?? .75, c, k: o.k || 1, a, r: rnd(TAU), vr: rnd(-.7, .7), fade: 1, l: o.l, mist: 1 }); } }
  run(dt) {
    dt *= XR; // crisp: everything resolves fast
    this.chain *= Math.pow(.2, dt); this.sky *= Math.pow(.0006, dt); this.focus = Math.max(0, this.focus - dt * .55);
    const g = this.g = this.f.g; for (const b of g.L) b.n = 0; g.B.light.n = g.B.dist.n = 0; if (this.sky < .003) this.sky = 0;
    // decals linger on the ground, then fade
    this.dec = this.dec.filter(d => { d.t += dt; if (d.t < 0) return true; if (d.t > d.d) return false; const k = d.t / d.d, a = d.a * Math.min(1, (1 - k) * 2.2); const D = this.f.dol, q = D.k / d.k0; this.decal(LG, d.i, this.f.W / 2 + (d.x - this.f.W / 2) * q, D.hz + D.dy + (d.y - D.hz - d.y0) * q, q * d.r * (d.gr ? .55 + .45 * eo(Math.min(1, d.t * 5)) : 1), d.rot + (d.vr || 0) * d.t, d.c, a, Math.min(1.3, d.t * (d.sp || 5)), d.heat * Math.pow(Math.max(0, 1 - k), d.cool || 3), d.dark, d.m); return true; }); if (this.dec.length > 26) this.dec.splice(0, this.dec.length - 26);
    for (let i = 0; i < this.E.length; i++) { const e = this.E[i]; e.t += dt; if (e.t < 0) continue; const p = e.t / e.d; if (p >= 1) { e.dead = 1; if (e.end) e.end(); continue; } const d = this.f.cum - e.s; if (d > .004 || d < -.004) this.drag(() => e.f(p, e.t, dt, e), d); else e.f(p, e.t, dt, e); } this.E = this.E.filter(e => !e.dead);
    const P = this.P, L = g.L; let j = 0; for (let i = 0; i < P.length; i++) {
      const q = P[i]; q.t += dt; if (q.t < 0) { P[j++] = q; continue; } if (q.t >= q.m) continue; const k = q.t / q.m; if (q.g) q.vy += q.g * dt; if (q.dr) { const z = Math.exp(-q.dr * dt); q.vx *= z; q.vy *= z; } if (q.wb) q.vx += Math.sin(q.t * 7 + q.x * .1) * q.wb * dt * 6; if (q.to) { const z = k * k * 9 * dt; q.vx += (q.to[0] - q.x) * z * 6; q.vy += (q.to[1] - q.y) * z * 6; q.vx *= 1 - z * .5; q.vy *= 1 - z * .5; } q.x += q.vx * dt; q.y += q.vy * dt; if (q.vr) q.r += q.vr * dt;
      if (q.fl && q.y > q.fl && q.vy > 0) { q.y = q.fl; q.vy *= -.36; q.vx *= .6; q.vr = (q.vr || 0) * .5; } const s = q.s + (q.s1 - q.s) * k, a = q.a * (q.fade ? Math.min(1, (1 - k) * 2.6) * Math.min(1, k * 9 + .3) : Math.min(1, (1 - k) * 1.8));
      if (q.prop != null) this.prop(q.l, q.prop, q.x, q.y, s, s, q.r, q.c, Math.min(1, (1 - k) * 4), .8, q.spec || 0, 0); else if (q.st) { const v = Math.hypot(q.vx, q.vy), w = Math.min(70, s + v * q.st); this.spr(q.l, q.cell, q.x, q.y, w, s, Math.atan2(q.vy, q.vx), q.c, q.k, a); } else if (q.mist) this.quad(L[q.l], q.x, q.y, s, s, q.r, (q.cell % 8) / 8, (q.cell >> 3) / 8, (q.cell % 8) / 8 + .125, (q.cell >> 3) / 8 + .125, q.c, q.k, a, M.MIST, q.over, q.r * .1, 0); else this.spr(q.l, q.cell, q.x, q.y, s, s, q.r, q.c, q.k, a, q.over || 0);
      P[j++] = q;
    } P.length = j;
  }
  // the ground has moved since this effect was thrown: draw it, then carry what it drew along with the ground under it
  drag(f, d) { const g = this.g, B = this.bt || (this.bt = [...g.L, g.B.light, g.B.dist]), n0 = this.bn || (this.bn = new Int32Array(B.length)); for (let i = 0; i < B.length; i++) n0[i] = B[i].n; f(); let y = -1e9, x = 0; for (let i = 0; i < B.length; i++) { const a = B[i].a; for (let j = n0[i] * 48, e = B[i].n * 48; j < e; j += 48) { const b = Math.max(a[j + 1], a[j + 37]), z = i < g.L.length ? b : (a[j + 1] + a[j + 37]) / 2; if (z > y) { y = z; x = (a[j] + a[j + 24]) / 2; } } } if (y < -1e8) return; const q = this.f.carry(x, Math.min(y, this.f.H), d), dx = q[0] - x, dy = q[1] - Math.min(y, this.f.H); for (let i = 0; i < B.length; i++) { const a = B[i].a; for (let j = n0[i] * 48, e = B[i].n * 48; j < e; j += 12) { a[j] += dx; a[j + 1] += dy; } } }
  ev(d, f, delay = 0, end) { if (this.E.length < 90) this.E.push({ t: -delay, d, f, end, s: this.f.cum }); }
  after(s, f) { this.E.push({ t: -s, d: .001, f: () => { }, end: f, s: this.f.cum }); }
  mark(i, x, y, r, c, d, o = {}) { this.dec.push({ k0: this.f.dol.k, y0: this.f.dol.dy, i, x, y, r, c, d, t: -(o.delay || 0), rot: o.rot ?? rnd(TAU), a: o.a ?? 1, heat: o.heat ?? 2.4, dark: o.dark ?? .75, sp: o.sp, cool: o.cool, m: o.m, vr: o.vr, gr: o.gr }); }
  flash(x, y, r, c, k = 1, d = .22, cell = A.FLARE) { this.ev(d, p => { const s = r * (.75 + p * .45), a = (1 - p) * (1 - p); this.spr(LF, A.GLOW, x, y, s * 1.5, s * 1.3, 0, c, .7 * k, a); this.spr(LF, cell, x, y, s * 1.5, s * 1.5, p * .4 + r, c, .85 * k, a); this.spr(LF, A.CORE, x, y, s * .5, s * .5, 0, LC.white, 1.2 * k, a); }); }
  lum(x, y, r, c, k, d) { this.ev(d, p => this.light(x, y, r, c, k * (1 - p) * (.8 + .2 * Math.random()))); }
  shock(x, y, r, c, d = .5, k = 1, w = .12, warp = 1) { w *= Math.min(1, Math.max(.3, 70 / r)); d *= .85; this.ev(d, p => { const e = eo(p); this.ring(LG, x, y, r, c, (1 - p) * 1.2 * k, .08 + e * .84, w * (1 - p * .55), 1); if (warp) this.warp(x, y, r * 1.05, .08 + e * .84, .13, .8 * (1 - p) * warp); }); }
  lay(y) { const r = Math.round((y - 0) * 1); return this.f.rowAt(y); }

  // the layer just behind whoever stands at this depth: fire and smoke rise at their backs, so the shape in front stays readable
  back(y) { return Math.max(LG, this.f.rowAt(y) - 1); }
  // ----- explosions, one character per damage type; pw is the visual weight -----
  boom(x, y, r, ty, pw = 1) {
    const c = LC[ty] || LC.fire, f = this.f; r *= 1 + Math.min(.5, this.chain * .035); const hot = Math.min(1, this.chain / 14); f.kick(3 + pw * 4 + hot * 4); if (pw > .5 || Math.random() < .5) this.shock(x, y, r * 1.35, c, .38 + r * .0009, .8 + hot * .5, .11, .8 * Math.min(1.2, pw)); this.lum(x, y - r * .3, r * 2.6, c, .9 + hot * .5, .4);
    if (ty === 'fire') {
      const fl = Math.random() < .5, ro = rnd(-.5, .5), s = r * 2.5, bk = this.back(y); this.ev(.56, p => { this.book(bk, M.BOOM, x, y - r * .42 - p * r * .3, s, s, p * 34, c, Math.min(1, (1 - p) * 2.2), 1.12 + hot * .3, .6 * (1 - p * .7), fl, ro * .3); this.heat(x, y - r * .5, r * 1.6, r * 1.7, .5 * (1 - p)); });
      if (r > this.U * .8) for (let i = 0, k = Math.min(5, this.n(r / this.U * 2)); i < k; i++) { const a = rnd(TAU), d = rnd(.4, .85) * r, X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d * GY, z = r * rnd(.8, 1.3), F = Math.random() < .5; const bk = this.back(Y); this.ev(rnd(.4, .55), p => this.book(bk, M.BOOM, X, Y - z * .3, z * 1.5, z * 1.5, p * 34, c, Math.min(1, (1 - p) * 3), 1.1, .5, F), rnd(.03, .16)); }
      this.flash(x, y - r * .3, r * .7, c, .9, .1, A.SPIKY); this.mark(D.SCORCH, x, y, r * 1.12, c, 2.6, { heat: 2.6, dark: .72, cool: 4 }); this.embers(x, y - 8, 7 + pw * 7, r * 3, c); this.sparks(x, y - r * .2, 6 + pw * 8, r * 5.5, c);
    } else if (ty === 'cold') {
      this.iceBurst(x, y, r, pw);
    } else if (ty === 'light') {
      const sd = Math.random(); this.ev(.26, (p, t) => { const q = Math.floor(t * 24); for (let i = 0; i < 4; i++) { const a = i / 5 * TAU + sd * 6 + q * .7, d = r * (.8 + .5 * ((q * 7 + i * 3) % 5) / 5); this.bolt(LF, x, y - r * .25, x + Math.cos(a) * d, y - r * .1 + Math.sin(a) * d * GY, 5, c, (1 - p) * 1.1, sd + q * .13 + i * .21, .24, 1); } }); this.flash(x, y - r * .25, r * 1.4, c, 1.3, .18, A.STAR); this.mark(D.ELEC, x, y, r * 1.25, c, 1.5, { heat: 3.4, dark: .5, sp: 9, cool: 2 }); this.sparks(x, y - r * .2, 10 + pw * 10, r * 6, c, { s: .9 }); this.puffs(x, y, 3, r, r * .7, [.3, .32, .4], .3);
    } else if (ty === 'void') {
      const fl = Math.random() < .5, s = r * 2.8, bk = this.back(y); this.ev(.75, p => this.book(bk, M.SMOKE, x, y - r * .45 - p * r * .35, s, s, p * 34, c, Math.min(1, (1 - p) * 2.4), 1.15, .95, fl)); for (let i = 0, k = this.n(6); i < k; i++) this.tendril(x, y - r * .15, i / k * TAU + rnd(.5), r * rnd(1, 1.7), c, rnd(.5, .85)); this.flash(x, y - r * .25, r * .9, c, .8, .2, A.SPIKY); this.mark(D.ROT, x, y, r * 1.1, c, 3, { heat: 1.5, dark: .8, sp: 3.2, cool: 1.6 }); this.motes(x, y, 8, r * 1.5, c);
    } else {
      this.dust(x, y, r, pw); this.mark(D.CRACK, x, y, r * 1.1, [.5, .3, .16], 2.2, { heat: .25, dark: .8, sp: 7, cool: 6 }); this.chunks(x, y, 5 + pw * 6, r * 3.4, [4, 7, 8, 10], this.U * .34); this.flash(x, y - r * .2, r, c, .8, .15, A.SPIKY); this.sparks(x, y - 6, 8, r * 5, c);
    }
  }
  dust(x, y, r, pw = 1) { const c = [.52, .47, .4], f = Math.random() < .5, bk = this.back(y); this.ev(.7, p => this.book(bk, M.SMOKE, x, y - r * .3 - p * r * .2, r * 2.8, r * 2, 3 + p * 31, c, Math.min(1, (1 - p) * 2) * .7, .0, .7, f)); this.puffs(x, y, 5 + pw * 3, r * 2.6, r * .7, [.42, .4, .35], .42, { up: 6 }); }
  motes(x, y, n, sp, c, o = {}) { for (let i = this.n(n); i-- > 0;) { const a = rnd(TAU), v = sp * rnd(.2, 1); this.p({ x: x + Math.cos(a) * v * .3, y: y + Math.sin(a) * v * .2 - 6, vx: Math.cos(a) * v * .7, vy: Math.sin(a) * v * .4 - rnd(20, 70), g: -36, dr: 1.7, m: rnd(.7, 1.6), s: rnd(5, 10) * (o.s || 1), cell: o.cell ?? A.SPORE, c, k: 1.7, wb: 14, l: o.l }); } }
  tendril(x, y, a, len, c, d = .7, l = LF, w = .2) { const cu = rnd(-1.8, 1.8), sd = rnd(1), n = 11; this.ev(d, p => { const e = eo(Math.min(1, p * 1.7)), q = new Float32Array(n * 2); let X = x, Y = y, b = a; for (let i = 0; i < n; i++) { q[i * 2] = X; q[i * 2 + 1] = Y; X += Math.cos(b) * len * e / n; Y += Math.sin(b) * len * e * .8 / n - e * len * .012; b += cu / n * 1.6 + Math.sin(i * .9 + sd * 9 + p * 5) * .16; } this.strip(l, q, t => len * w * (1 - t * .75) * (.6 + .4 * e), t => 1, c, M.TENDRIL, Math.max(0, p * 1.35 - .35), sd, 1, 1.4); }); }
  // crystals punch up through the floor, hold, then crumble
  crystal(x, y, h, l, id = rnd(3) | 0, hold = .75, delay = 0, tilt = 0) { const fl = Math.random() < .5, sd = rnd(9), asp = 1; this.ev(hold + .3, (p, t) => { const g = Math.min(1, t * 11), up = g < 1 ? g * (1.22 - .22 * g) : 1 + .06 * Math.max(0, 1 - (t - .09) * 9), dis = Math.max(0, (t - hold) / .3); this.prop(l, id, x, y - h * up * .42, h * asp * (.8 + .2 * up), h * up, tilt, [.85, 1, 1.1], 1, .82, .22, dis * 1.05, fl); if (t < .25) this.spr(LF, A.GLOW, x, y - h * .35, h * 1.3, h * 1.2, 0, LC.cold, .32, 1 - t * 4); this.light(x, y - h * .3, h * 1.4, LC.cold, .12 * (1 - dis)); }, delay, () => { this.sparks(x, y - h * .3, 3, h * 1.6, LC.cold, { k: 1.4 }); }); if (delay < .02) this.puffs(x, y, 1, 20, h * .6, [.55, .8, .9], .35); }
  iceBurst(x, y, r, pw) { const n = 3 + Math.min(4, r / this.U * 1.6 | 0), l = this.f.rowAt(y); this.crystal(x, y + 3, r * 1.35 * (pw > .7 ? 1.1 : .8), l, 0, .6); for (let i = 0; i < n; i++) { const a = i / n * TAU + rnd(.6), d = r * rnd(.45, .8), X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d * GY; this.crystal(X, Y + 3, r * rnd(.55, .95), this.f.rowAt(Y), 1 + (i & 1), .55, rnd(.02, .12), Math.cos(a) * .28); } this.mark(D.FROST, x, y, r * 1.3, [.62, .92, 1.05], 3.6, { m: M.FROST, dark: .7, heat: .45, sp: 5 }); this.shards(x, y, 6 + pw * 8, r * 4.6); const bk = this.back(y); this.ev(.7, p => this.book(bk, M.SMOKE, x, y - r * .3, r * 2.9, r * 2.1, 5 + p * 30, [.4, .62, .75], (1 - p) * .5, .2, .5, r % 2 > 1)); this.flash(x, y - r * .3, r * 1.1, LC.cold, 1, .18); for (let i = this.n(6); i-- > 0;) this.p({ x: x + rnd(-r, r), y: y + rnd(-r, r) * .5, vx: rnd(-20, 20), vy: rnd(-40, -10), dr: 1, m: rnd(.8, 1.5), s: rnd(7, 13), cell: A.FLAKE, c: LC.cold, k: 1.5, r: rnd(6), vr: rnd(-2, 2) }); }
  shards(x, y, n, sp) { const fl = y + 8; for (let i = this.n(n); i-- > 0;) { const a = rnd(TAU), v = sp * rnd(.3, 1); this.p({ x, y: y - 10, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .5 - rnd(.3, .8) * sp, g: 820, dr: .6, m: rnd(.45, .85), s: rnd(8, 20), s1: 5, prop: 3, r: a, vr: rnd(-12, 12), fl: fl + rnd(-8, 12), c: [.95, 1.1, 1.2], spec: .3 }); } }
  // generic travelling thing: head(x,y,rot,p), trail emitter, landing
  shot(x0, y0, x1, y1, d, o) { let lx = x0, ly = y0; this.ev(d, (p, t, dt) => { const h = (o.arc || 0) * 4, x = lerp(x0, x1, p), y = lerp(y0, y1, p) - h * p * (1 - p), rot = Math.atan2(y - ly, x - lx) || 0; if (p > .02) { o.head && o.head(x, y, rot, p); o.trail && o.trail(lx, ly, x, y, rot, dt); } if (o.c) this.light(x, y, this.U * (o.lr || 1.5), o.c, .9); lx = x; ly = y; }, o.delay || 0, () => o.hit && o.hit(x1, y1)); }
  beamTrail(x0, y0, x1, y1, w, c, d, k = 1) { this.ev(d, p => { const X = lerp(x0, x1, Math.min(1, p * .8)), Y = lerp(y0, y1, Math.min(1, p * .8)); this.strip(LF, new Float32Array([X, Y, (X + x1) / 2, (Y + y1) / 2, x1, y1]), t => w * (.15 + t * .85) * (1 - p * .7), t => t * (1 - p) * k, c, M.BOLT, 1, 30, 0); }); }
  // a tapered blade of light through an arc
  slash(x, y, r, a0, sw, w, c, d = .42, o = {}) { const n = 22, sd = rnd(1), fy = o.fy ?? .62; this.ev(d, p => { const g = eo(Math.min(1, p * 2.6)), er = Math.max(0, p * 1.35 - .3), q = this.g.L[o.l ?? LF], tw = sw * g; let ix, iy, ox, oy; for (let i = 0; i <= n; i++) { const t = i / n, a = a0 + tw * t, th = Math.sin(Math.pow(t, 1.6) * Math.PI * .97 + .03) * w, R1 = r * (1 + .05 * p), R0 = R1 - th * r, C = Math.cos(a + (o.ro || 0)), S = Math.sin(a + (o.ro || 0)); const e = [x + C * R0, y + S * R0 * fy, x + C * R1, y + S * R1 * fy]; if (i) q.seg(ix, iy, e[0], e[1], e[2], e[3], ox, oy, (i - 1) / n, t, -1, 1, c[0], c[1], c[2], 1, 1, M.SLASH, er, sd, o.dark ?? .25); [ix, iy, ox, oy] = e; } if (p < .4) { const a = a0 + tw + (o.ro || 0); this.spr(LF, A.FLARE, x + Math.cos(a) * r * .95, y + Math.sin(a) * r * .95 * fy, r * .55, r * .55, p * 4, LC.white, 1.6, 1 - p * 2.4); } }, o.delay || 0); }
  // wall of noise flame following an ellipse arc
  wall(x, y, rx, ry, a0, a1, h, c, a, seed, str, heat = 1, l = LF) { const L = this.g.L[l], n = 26; let px, py, pu; for (let i = 0; i <= n; i++) { const t = i / n, q = a0 + (a1 - a0) * t, X = x + Math.cos(q) * rx, Y = y + Math.sin(q) * ry, H = h * (.8 + .2 * Math.sin(q * 5 + seed * 9)), u = t * Math.abs(a1 - a0) * rx / this.U * .55; if (i) L.seg(px, py - this._h, X, Y - H, X, Y, px, py, pu, u, 1, 0, c[0], c[1], c[2], a, a, M.FWALL, seed, heat, str); px = X; py = Y; pu = u; this._h = H; } }
}

// ================= one look per skill =================
Object.assign(Fx.prototype, {
  cast(e) {
    
    const f = this.f, U = this.U, W = f.W, H = f.H, c = LC[e.ty] || LC.white, p = f.at(e.y || 0, e.c || 0), r = p.s * [.62, 1.25, 1.75, 2.5, 3.2, 4, 5][Math.min(6, e.rad || 0)], O_ = f.hand(), G_ = f.meAt(), hx = O_.x, hy = O_.y;
    const cx = e.cells && e.cells.length ? e.cells.reduce((a, q) => a + q[1] + .5, 0) / e.cells.length : 3;
    // a muzzle glow at the player's edge for everything cast from the hand
    if (!e.swing) this.ev(.3, q => { this.spr(LF, A.CORE, hx, hy, U * 1.3, U * 1.3, 0, c, 1.1, (1 - q)); this.light(hx, hy, U * 2.6, c, .8 * (1 - q)); });
    switch (e.shape === 'after' ? 'after' : e.id) {
      case 'emberlob': {
        this.shot(hx + rnd(-30, 30), hy, p.x, p.y - p.s * .1, .1, { arc: U * .5, c, lr: 2.2, head: (x, y, a) => { this.prop(LF, 14, x, y, U * .62, U * .62, f.t * 14, LC.white, 1, 1.5, 1); this.spr(LF, A.GLOW, x, y, U * 1.6, U * 1.6, 0, c, 1.3, .9); }, trail: (x0, y0, x, y) => this.fireTrail(x0, y0, x, y, 1), hit: (x, y) => this.boom(x, y, r, 'fire', 1.15) }); break;
      }
      case 'cindernova': {
        const x = G_.x, y = G_.y, R = p.s * (1.2 + (e.rad || 1) * .95), sd = rnd(9); f.kick(7); this.mark(D.SCORCH, x, y, R * 1.05, c, 2.6, { heat: 2.4, dark: .6, sp: 2.4, cool: 3 });
        this.ev(.9, q => { const g = eo(Math.min(1, q * 2)), k = Math.min(1, (1 - q) * 2.3), h = U * (.7 + .8 * Math.sin(Math.min(1, q * 1.5) * 3.1)); for (let i = 2; i >= 0; i--) { const z = g * (1 - i * .2); this.wall(x, y, R * z, R * z * .62, 0, TAU, h * (1 - i * .16), c, k * (1 - i * .2), sd + i * .37, Math.max(.05, 1 - q * .7), 1.15); } const a = rnd(TAU); this.embers(x + Math.cos(a) * R * g, y + Math.sin(a) * R * .62 * g, 2, 120, c, 1.2); this.light(x, y, R * 2 * g + 10, c, 1.3 * k); this.warp(x, y, R * 1.1, g * .8, .12, .6 * (1 - q)); });
        for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + rnd(.4), F = i & 1; this.ev(.65, q => this.book(LF, M.BOOM, x + Math.cos(a) * R * .7, y + Math.sin(a) * R * .44 - U * .3, U * 1.7, U * 1.7, q * 34, c, (1 - q), 1.05, .45, F), .06 + rnd(.12)); } break;
      }
      case 'starfall': { this.ev(.9, q => { const k = Math.sin(q * Math.PI); this.quad(this.g.L[LF], W * .5, H * .06, W * 1.3, H * .3, 0, 0, 0, .125, .125, c, .5 * k, 1, 0, 0, 0, 0); }); this.sky = Math.max(this.sky, .18); for (let i = this.n(9); i-- > 0;) this.p({ x: rnd(W * .1, W * 1.1), y: rnd(-80, 0), vx: -170, vy: 460, m: rnd(.5, .9), s: rnd(2, 4), cell: A.STREAK, st: .13, c, k: 2, delay: rnd(.5) }); break; }
      case 'stormleash': { this.flash(hx, hy, U * 1.1, c, 1.2, .2, A.STAR); break; }
      case 'thunderhead': {
        f.kick(9); this.sky = 1.1; const sd = rnd(9); for (let i = 0; i < 6; i++) { const X = W * (.02 + i * .19), F = i & 1, y = H * rnd(.02, .12), o = rnd(8); this.ev(1.35, q => { const k = Math.min(1, q * 6, (1 - q) * 2.6), fl = Math.pow(Math.max(0, Math.sin(q * 34 + i * 2.3)), 7); this.book(LF, M.SMOKE, X, y, W * .52, H * .32, 7 + o + q * 9, [.30 + fl * 1.2, .34 + fl * 1.1, .52 + fl * .8], k * .95, .5 + fl * 4, .95, F); }); }
        this.ev(1.0, (q, t) => { this.light(W / 2, 0, W * .9, [.8, .85, 1], (Math.sin(t * 60) > .2 ? 1.6 : .4) * (1 - q)); });
        const V = f.foes().slice(0, 26); V.forEach((v, i) => { const h = f.foot(v), sx = clamp(h.x + rnd(-80, 80), 0, W), d = .04 + rnd(.26); this.strike(sx, -10, h.x, h.y, c, 6, d); }); if (V.length < 5) for (let i = 0; i < 4; i++) { const x = rnd(W); this.strike(x, -10, x + rnd(-40, 40), rnd(H * .4, H * .9), c, 4, rnd(.4)); }
        for (let i = this.n(26); i-- > 0;) this.p({ x: rnd(-20, W), y: rnd(-H * .5, H * .4), vx: 90, vy: 900, m: rnd(.4, .8), s: 2.4, cell: A.STREAK, st: .05, c: [.55, .7, .9], k: .8, a: .7 }); break;
      }
      case 'rimewave': {
        const rows = [...new Set(e.cells.map(q => q[0]))], n = rows.length; rows.forEach((row, ri) => { const q0 = f.at(row, 0), y = q0.y + q0.s * .22, h = q0.s * 2.0, w = q0.s * 3.4, l = f.rowAt(q0.y), D_ = .52, delay = ri * .05; let last = -w * .3; this.ev(D_, (q, t, dt) => { const X = -w * .25 + (W + w * 1.1) * (q * .55 + eo(q) * .45); const L = this.g.L[Math.min(LF, l + 1)]; L.q(X - w, y - h, X + w * .32, y - h, X + w * .32, y, X - w, y, 0, 1.12, 1, 0, c[0], c[1], c[2], 1, M.ICEW, 0, 0, 0); this.light(X, y - h * .5, q0.s * 3, c, .7); this.warp(X, y - h * .4, h * .9, .5, .3, .35); this.sparks(X - 6, y - h * .72, 3, 190, [.75, .95, 1], { k: 1.5, s: .8 }); if (Math.random() < .8) this.puffs(X - w * .1, y - h * rnd(.4, .85), 1, 60, q0.s * .8, [.6, .85, .95], .5); if (Math.random() < .5) this.shards(X, y - h * .5, 1, 220); while (last < X - q0.s * .6 && last < W) { last += q0.s * rnd(.42, .62); if (last > 0 && last < W) this.crystal(last, y - rnd(q0.s * .3), q0.s * rnd(.65, 1.15), l, rnd(3) | 0, .8, 0, rnd(-.12, .2)); } }, delay); this.mark(D.FROST, W * .25, y - q0.s * .2, W * .3, [.55, .85, 1], 3.4, { m: M.FROST, dark: .55, heat: .3, sp: 3.4, delay }); this.mark(D.FROST, W * .75, y - q0.s * .2, W * .3, [.55, .85, 1], 3.4, { m: M.FROST, dark: .55, heat: .3, sp: 3.4, delay: delay + .18 }); }); f.kick(5 + n); break;
      }
      case 'glacierspike': this.flash(hx, hy, U * .9, c, .9, .2); break;
      case 'plaguebloom': {
        const g = [.45, 1, .18]; this.mark(D.ROT, p.x, p.y, r * 1.12, g, 4.4, { heat: 1.7, dark: .85, sp: 2.4, cool: 1.4 }); this.shock(p.x, p.y, r * 1.2, g, .6, .7, .16, .4); this.lum(p.x, p.y - r * .3, r * 2.4, [.4, .9, .3], 1, .9);
        for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + rnd(.5), d = i ? r * rnd(.35, .75) : 0, X = p.x + Math.cos(a) * d, Y = p.y + Math.sin(a) * d * GY, F = i & 1, s = r * rnd(1.1, 1.6), cc = i % 3 ? g : LC.void; this.ev(rnd(1.1, 1.6), q => this.book(LF, M.SMOKE, X, Y - s * .28 - q * s * .22, s * 1.4, s * 1.4, q * 34, cc, Math.min(1, (1 - q) * 2) * .85, 1.0, .72, F), i * .03); }
        // fungal stalks that swell and pop
        for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + rnd(.6), d = r * rnd(.25, .8), X = p.x + Math.cos(a) * d, Y = p.y + Math.sin(a) * d * GY, h = U * rnd(.35, .7), l = f.rowAt(Y); this.ev(.62, q => { const k = eo(Math.min(1, q * 2)), z = U * .24 * k * (1 + .12 * Math.sin(q * 30)); this.strip(l, new Float32Array([X, Y, X + Math.sin(i) * 4, Y - h * .5 * k, X + Math.sin(i + q * 2) * 8, Y - h * k]), t => 4 - t * 2, t => 1, [.4, .5, .3], M.TENDRIL, 0, i * .3, 1); this.spr(l, A.BEAD, X + Math.sin(i + q * 2) * 8, Y - h * k, z * 1.6, z * 1.6, 0, [.5, .85, .3], .9, 1, 1); this.spr(LF, A.GLOW, X, Y - h * k, z * 3.5, z * 3.5, 0, g, .7 * k, 1); }, rnd(.12), () => { this.motes(X, Y - h, 7, U * 2.6, [.6, 1, .3], { s: 1.1 }); this.puffs(X, Y - h, 2, U, U * .6, [.32, .5, .18], .55); this.flash(X, Y - h, U * .5, g, .9, .16, A.SPIKY); }); }
        this.motes(p.x, p.y, 16, r * 2.2, [.6, 1, .3]); break;
      }
      case 'soulrend': {
        f.rays(e).forEach(([a, t], k) => this.shade(a.x, a.y, t.x, t.y, a.s * .8, k * .05)); f.kick(5); break;
      }
      case 'reapersarc': {
        const wd = p.s * (1.45 + (e.rad || 0) * .3), x = G_.x, y = G_.y - p.s * .25, an = Math.atan2((p.y - G_.y) * 1.5, p.x - G_.x), sp = Math.min(TAU * .97, Math.PI * (.95 + (e.rad || 0) * .45)), a0 = an - sp / 2; f.kick(5); this.slash(x, y, wd, a0, sp, .34, [1, .8, .56], .5, { fy: .66, dark: .35 }); this.slash(x, y + p.s * .06, wd * .86, a0 + .06, sp * .94, .3, [1, .16, .14], .46, { fy: .64, delay: .035 }); this.slash(x, y - p.s * .05, wd * 1.12, a0 + .1, sp * .9, .1, [1, .92, .8], .3, { fy: .68, delay: .02 }); this.ev(.3, q => { const a = a0 + sp * eo(q), X = x + Math.cos(a) * wd, Y = y + Math.sin(a) * wd * .66; this.sparks(X, Y, 2, 260, LC.phys); this.light(X, Y, p.s * 2, [1, .75, .5], .9); }); this.warp(x, y, wd, .6, .3, .3); break;
      }
      case 'gravequake': this.quake(p.x, p.y, r, 1); break;
      case 'after': this.quake(p.x, p.y, r * 1.22, 1.5); break;
      case 'bonecyclone': {
        const rows = [...new Set(e.cells.map(q => q[0]))], q0 = G_, y = G_.y, S = G_.s * .8, X0 = G_.x; f.kick(5); this.ev(.72, (q, t) => { const k = Math.min(1, q * 7, (1 - q) * 3), X = X0 + Math.cos(q * 12) * S * 1.1 * Math.sin(q * 3.1), H0 = S * 2.5; for (let i = 0; i < 9; i++) { const h = i / 8, a = t * 17 + i * 1.7, R = S * (.35 + h * .85) * (1 + .08 * Math.sin(t * 20 + i)), Y = y - h * H0, m = 13, b = new Float32Array(m * 2); for (let j = 0; j < m; j++) { const z = a + j / (m - 1) * 3.6; b[j * 2] = X + Math.sin(t * 5 + h * 3) * 9 * h + Math.cos(z) * R; b[j * 2 + 1] = Y + Math.sin(z) * R * .33; } this.strip(LF, b, u => S * (.07 + h * .05) * Math.sin(u * 3.1), u => k * .9, [1, .9, .72], M.SLASH, .12, i * .13, .35); } for (let i = 0; i < 15; i++) { const h = (i * .618) % 1, a = -t * (15 - h * 4) + i * 2.4, R = S * (.4 + h * .95), z = Math.sin(a); this.prop(z > 0 ? LF : Math.max(1, f.rowAt(y)), [8, 9, 10, 8][i & 3], X + Math.cos(a) * R, y - h * H0 + z * R * .33, S * .62, S * .62, a * 2 + i, [1.05, 1, .92], k, .75 + z * .25, .2); } this.light(X, y - S, S * 3, [1, .8, .55], .7 * k); this.warp(X, y - S, S * 1.6, .6, .3, .3 * k); if (Math.random() < .8) this.puffs(X, y, 1, 140, S * .8, [.44, .42, .37], .5); if (Math.random() < .5) this.sparks(X, y - rnd(S * 1.5), 2, 300, LC.phys); }); break;
      }
      case 'splitvolley': { this.ev(.24, q => { for (let i = -2; i <= 2; i++) this.spr(LF, A.STREAK, hx, hy, U * 1.2, 9, Math.atan2(p.y - hy, p.x - hx) + i * .16, LC.phys, 1.3, (1 - q)); }); break; }
      case 'venomfang': { this.puffs(hx, hy, 3, 50, U * .6, [.3, .55, .16], .5); break; }
      case 'railshot': {
        const cols = f.rays(e); f.kick(9); this.sky = .35; cols.forEach(([b, t], k) => { const x0 = b.x, H = b.y, sd = rnd(9), wd = b.s * .5 / Math.pow(cols.length, .62); this.ev(.62, (q, t_) => { const a = q < .5 ? 1 : (1 - q) * 2, w = q < .1 ? q * 10 : Math.max(.06, Math.pow(1 - q, 1.6)); const pts = new Float32Array([x0, H + 10, lerp(x0, t.x, .5), lerp(H + 10, t.y, .5), t.x, t.y]); this.strip(LF, pts, u => wd * (1 - u * .35), u => a, c, M.BEAM, w, sd, 1.4); if (q < .75) for (let i = 0; i < 2; i++) { const s2 = Math.floor(t_ * 26) * .31 + i * .5 + sd; const o = Math.sin(s2 * 40) * b.s * .5; this.bolt(LF, x0 + o * .5, H, t.x - o, t.y, 3.4, [1, .92, .6], (1 - q) * .95, s2 % 1, .09, 1); } for (let i = 0; i < 4; i++) this.light(lerp(x0, t.x, i / 3), lerp(H, t.y, i / 3), b.s * 2.2, c, 1.5 * a); this.warp(lerp(x0, t.x, .5), lerp(H, t.y, .5), b.s * 1.5, .3, .4, .5 * (1 - q)); }, k * .03); for (let i = 0; i < 5; i++) { const q0 = { x: lerp(b.x, t.x, (i + 1) / 5), y: lerp(b.y, t.y, (i + 1) / 5), s: b.s }; this.mark(D.ELEC, q0.x, q0.y, q0.s * .75, c, 1.7, { heat: 1.5, dark: .6, sp: 12, cool: 3, delay: k * .03 }); this.sparks(q0.x, q0.y - 8, 4, 300, c); } this.flash(t.x, t.y, b.s * 2, c, 1.4, .25, A.ANA); }); this.flash(hx, H, U * 2.2, c, 1.4, .22, A.STAR); break;
      }
      case 'raisehusk': case 'bonechoir': case 'pyrehound': this.raise(e.id, c); break;
      default: if (e.shape === 'blast') this.boom(p.x, p.y, r, e.ty, 1); else this.shock(p.x, p.y, p.s * 2, c);
    }
    if (e.id === 'cindernova' || e.id === 'rimewave' || e.id === 'soulrend') this.sky = Math.max(this.sky, .1);
  },
      fireTrail(x0, y0, x, y, k) { const c = LC.fire; for (let i = 0; i < 2; i++) { const t = rnd(1), X = lerp(x0, x, t), Y = lerp(y0, y, t), s = this.U * rnd(.5, .95) * k, F = Math.random() < .5; this.ev(.36, p => this.book(LF, M.BOOM, X, Y - p * 16, s * (1 + p * .5), s * (1 + p * .5), 6 + p * 24, c, (1 - p), 1.15, .4, F)); } this.embers(X_(x0, x), X_(y0, y), 2, 70, c, .9); },
  strike(x0, y0, x1, y1, c, w, delay = 0) { const sd = rnd(1), s = this.U; this.ev(.34, (p, t) => { const q = Math.floor(t * 22), on = (q & 1) ? .55 : 1; this.bolt(LF, x0, y0, x1, y1, w * (1 - p * .5), c, (1 - p) * 1.25 * on, (sd + q * .17) % 1, .13, 2); this.spr(LF, A.GLOW, x1, y1, s * 1.9, s * 1.1, 0, c, .7, (1 - p) * on); this.light(x1, y1, s * 2, c, .6 * (1 - p) * on); }, delay); this.after(delay, () => { this.f.kick(3); this.sparks(x1, y1 - 4, 6, 300, c); this.mark(D.ELEC, x1, y1, s * .7, c, 1.3, { heat: 1.6, dark: .7, sp: 12, cool: 3 }); }); },
  quake(x, y, r, k) {
    const f = this.f, U = this.U; f.kick(8 + k * 5); this.mark(D.CRACK, x, y, r * 1.2, k > 1 ? [1, .42, .16] : [.6, .4, .22], 2.6, { heat: k > 1 ? .8 : .25, dark: .7, sp: 5.5, cool: 3.5 }); if (k > 1) this.mark(D.CRACK, x, y, r * 1.1, [1, .42, .16], 2.8, { heat: .9, dark: .6, sp: 7, cool: 4 }); this.shock(x, y, r * 1.6, [1, .82, .6], .55, 1, .1, 1.4); this.lum(x, y, r * 2.4, [1, .55, .28], .65 * k, .6);
    const n = 4 + Math.round(k * 2); for (let i = 0; i < n; i++) { const a = i / n * TAU + rnd(.5), d = r * rnd(.35, .85), X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d * GY, h = U * rnd(.26, .46) * (k > 1 ? 1.15 : 1), l = f.rowAt(Y), F = Math.cos(a) > 0, id = i & 1 ? 4 : 7; this.ev(.95, (p, t) => { const u = Math.min(1, t * 10), s = u * (1.15 - .15 * u) * (1 - sm(.6, 1, p)); this.prop(l, id, X, Y - h * s * .36, h, h * Math.max(.05, s), Math.cos(a) * .25, LC.white, 1, .85, 0, sm(.7, 1, p), F); }, d / r * .1); }
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, F = i & 1, X = x + Math.cos(a) * r * .65, Y = y + Math.sin(a) * r * .4, bk = this.back(Y); this.ev(rnd(.6, .85), p => this.book(bk, M.SMOKE, X + Math.cos(a) * p * r * .4, Y - r * .22 - p * 10, r * 1.35, r * .95, 4 + p * 30, [.5, .45, .38], (1 - p) * .75, 0, .75, F), .03); }
    this.chunks(x, y, 14 * k, r * 3.6, [4, 7], U * .42); this.sparks(x, y - 4, 10, r * 5, [1, .7, .4]); if (k > 1) this.embers(x, y, 14, r * 2.4, [1, .5, .2]);
  },
  // a hungry shade racing up a lane
  shade(x0, y0, x1, y1, s, delay) {
    const c = LC.void, sd = rnd(9); this.ev(.75, (p, t) => { const h = eo(Math.min(1, p * 1.5)), k = Math.min(1, (1 - p) * 2.6); for (let j = 0; j < 5; j++) { const n = 14, q = new Float32Array(n * 2), len = .55 + j * .04; for (let i = 0; i < n; i++) { const u = Math.max(0, h - (1 - i / (n - 1)) * len * Math.min(1, p * 3)), am = s * (.12 + .16 * j) * Math.sin(u * 3.1 + .2); q[i * 2] = lerp(x0, x1, u) + Math.sin(u * 9 - t * 9 + j * 1.9 + sd) * am; q[i * 2 + 1] = lerp(y0, y1, u); } this.strip(LF, q, u => s * (.12 + .34 * u) * (j ? .7 : 1.15) * (1 - h * .3), u => k, j % 2 ? [.35, .5, 1] : c, M.TENDRIL, Math.max(0, p - .35) * .8, sd + j * .27, 1, 1.2); } const X = lerp(x0, x1, h), Y = lerp(y0, y1, h), z = s * (1.5 - h * .55); if (p < .72) { this.spr(LF, A.GLOW, X, Y, z * 1.9, z * 1.9, 0, c, 1.0, k); this.spr(LF, A.BEAD, X, Y - z * .1, z * .62, z * .8, 0, [.05, .02, .08], 1, k * .9, 1); for (const e of [-1, 1]) this.spr(LF, A.CORE, X + e * z * .13, Y - z * .16, z * .34, z * .22, e * .35, [.85, .8, 1], 3, k); this.spr(LF, A.CORE, X, Y + z * .12, z * .22, z * .42, 0, [.7, .4, 1], 1.4, k); } this.light(X, Y, s * 3, c, 1.4 * k); this.warp(X, Y, s * 1.4, .5, .3, .5 * k); this.motes(X, Y, 1.2, s * 2, c); }, delay);
    // what it took comes back to you
    this.after(.35 + delay, () => { for (let i = this.n(7); i-- > 0;) this.p({ x: lerp(x0, x1, rnd(1)), y: lerp(y0, y1, rnd(.4, 1)), vx: rnd(-90, 90), vy: rnd(-90, 30), dr: .5, m: rnd(.6, .95), s: 11, s1: 5, cell: A.CORE, c: [1, .3, .45], k: 1.8, to: [this.f.hand().x, this.f.hand().y] }); });
  },
  raise(id, c) {
    const f = this.f, q_ = f.q.find(e => e.t === 'mup'), p = q_ ? f.at(q_.y, q_.c) : f.meAt(), U = this.U * .7, x = p.x, y = p.y; f.kick(4); this.mark(D.SIGIL, x, y, U * 1.15, id === 'pyrehound' ? LC.fire : id === 'bonechoir' ? LC.cold : LC.mint, 1.5, { heat: 3, dark: .5, sp: 1.6, cool: 1.4, vr: 1.1, rot: 0 }); this.lum(x, y - U * .5, U * 4, c, 1.3, .8);
    if (id === 'raisehusk') { this.chunks(x, y, 9, 260, [8, 9, 10], U * .42); this.puffs(x, y, 6, 90, U * .9, [.3, .42, .38], .6); for (let k = 0; k < 6; k++) this.tendril(x, y, -Math.PI / 2 + rnd(-.8, .8), U * rnd(1, 1.8), LC.mint, .8, LF, .1); }
    if (id === 'bonechoir') { for (let k = 0; k < 3; k++) this.ev(.7, q => { const s = U * (.5 + eo(q) * 2.6); this.ring(LF, x, y - U * .7, s, c, (1 - q) * 1.1, .8, .08, 1, .8); }, k * .13); this.crystal(x - U * .4, y, U * .8, this.f.rowAt(y), 1, .5); this.crystal(x + U * .4, y, U * .7, this.f.rowAt(y), 2, .5, .05); this.motes(x, y - U * .4, 10, U * 3, c, { cell: A.FLAKE, s: 1.5 }); }
    if (id === 'pyrehound') { const F = Math.random() < .5; this.ev(.9, q => { this.book(LF, M.FLAME, x, y - U * .95, U * 1.8, U * 2.6 * Math.sin(Math.min(1, q * 1.4) * 2.6), (f.t * 40) % 35, c, Math.min(1, (1 - q) * 2.4), 1.25, .3, F); }); this.boom(x, y, U * .7, 'fire', .6); }
  },
    // ----- things in flight -----
  proj(e) {
    const f = this.f, U = this.U, b = f.at(e.to[0], e.to[1]), c = LC[e.ty] || LC.white, x1 = b.x, y1 = b.y - b.s * .32; const h_ = f.hand(); let x0 = h_.x, y0 = h_.y; if (e.eid != null) { const m = f.V.get(e.eid), q = m && f.foot(m); if (q) { x0 = q.x; y0 = q.y - q.S * .45; m.B.strike(''); } } else if (e.from) { const a = f.at(e.from[0], e.from[1]); x0 = a.x; y0 = a.y - a.s * .35; }
    if (e.sky) return this.shot(x1 + U * rnd(1.2, 2.4), -U, x1, b.y - b.s * .1, .15, { c, lr: 2.4, head: (x, y, a) => { this.prop(LF, 14, x, y, U * .85, U * .85, f.t * 9, LC.white, 1, 1.6, 1); this.spr(LF, A.STREAK, x + U * .5, y - U * 1.1, U * 3.4, U * .9, a, c, 1.9, .9); this.spr(LF, A.GLOW, x, y, U * 2.2, U * 2.2, 0, c, 1.3, .9); }, trail: (a, b, x, y) => this.fireTrail(a, b, x, y, .9), hit: (x, y) => this.boom(x, y, b.s * .85, 'fire', .7) });
    switch (e.id) {
      case 'glacierspike': return this.shot(e.from ? x0 : x1 - U * 1.6, e.from ? y0 : Math.max(-U, y1 - U * 5.5), x1, y1 + b.s * .12, .11, { c, lr: 2.2, head: (x, y, a) => { this.prop(LF, 15, x, y, U * 2.5, U * 2.5, a, [.8, .98, 1.1], 1, .85, .25); this.spr(LF, A.STREAK, x - Math.cos(a) * U * 1.6, y - Math.sin(a) * U * 1.6, U * 4, U * .6, a, c, .7, .8); }, trail: (a, q, x, y) => { this.puffs(x, y, 2, 30, U * .6, [.6, .85, .95], .5); this.shards(x, y, 1, 120); }, hit: (x, y) => { this.iceBurst(x, b.y, b.s * 1.05, 1.1); f.kick(6); this.shock(x, b.y, b.s * 1.8, c, .4, 1, .12, 1); } });
      case 'splitvolley': return this.shot(x0, y0, x1, y1, .09, { head: (x, y, a) => { this.spr(LF, A.STREAK, x - Math.cos(a) * U * .9, y - Math.sin(a) * U * .9, U * 2.6, 9, a, LC.phys, 1.5, .85); this.prop(LF, 12, x, y, U * 1.25, U * 1.25, a, LC.white, 1, 1.1, .5); }, hit: (x, y) => { this.beamTrail(x0, y0, x, y, 4, LC.phys, .22, .7); this.sparks(x, y, 5, 240, LC.phys); this.flash(x, y, U * .55, LC.phys, .9, .14, A.STAR); this.puffs(x, y + 8, 1, 30, U * .5, [.45, .42, .36], .4); } });
      case 'venomfang': { const g = [.5, 1, .2]; return this.shot(x0, y0, x1, y1, .1, { arc: rnd(-20, 34), c: g, lr: 1.1, head: (x, y, a) => { this.prop(LF, 13, x, y, U * .95, U * .95, a, [.95, 1.1, .9], 1, 1.1, .6); this.spr(LF, A.GLOW, x, y, U, U, 0, g, .6, .8); }, trail: (a, q, x, y) => { this.p({ x, y, vx: rnd(-20, 20), vy: rnd(0, 40), g: 300, m: .4, s: 6, cell: A.DROP, c: g, k: 1.3 }); }, hit: (x, y) => { this.trailVenom(x0, y0, x, y, g); this.sparks(x, y, 6, 200, g, { k: 1.7 }); this.puffs(x, y, 2, 50, U * .55, [.3, .5, .16], .5); this.mark(D.ROT, b.x, b.y, b.s * .5, g, 2.4, { heat: 1.6, dark: .8, sp: 5, cool: 1.4 }); this.slash(x, y, U * .6, rnd(TAU), 2.6, .4, g, .26, { fy: 1 }); } }); }
      case 'minion': {
        if (e.ty === 'fire') return this.shot(x0, y0, x1, y1, .12, { arc: U * .3, c, head: (x, y, a) => { this.book(LF, M.BOOM, x, y, U * 1.6, U * 1.6, 9, c, 1, 1.3, .2, 0); this.spr(LF, A.STREAK, x, y, U * 2.4, U * .5, a, c, 1.6, 1); }, trail: (a, q, x, y) => this.fireTrail(a, q, x, y, .7), hit: (x, y) => { this.bite(x, y, c); this.boom(x, b.y, b.s * .55, 'fire', .35); } });
        if (e.ty === 'cold') return this.shot(x0, y0, x1, y1, .13, { c, head: (x, y, a) => { this.ring(LF, x, y, U * .55, c, 1.2, .75, .13, .8, 1); this.spr(LF, A.FLARE, x, y, U * .9, U * .9, f.t * 4, c, 1.3, 1); }, trail: (a, q, x, y) => this.motes(x, y, 1, 40, c, { cell: A.FLAKE }), hit: (x, y) => { this.crystal(b.x, b.y + 2, b.s * .7, f.rowAt(b.y), 1, .35); this.shards(x, y, 4, 200); this.flash(x, y, U * .6, c, .9, .16); } });
        return this.shot(x0, y0, x1, y1, .11, { arc: U * .3, head: (x, y, a) => { this.prop(LF, 8, x, y, U * .8, U * .8, f.t * 22, LC.white, 1, 1, .3); this.spr(LF, A.STREAK, x, y, U * 1.8, 10, a, LC.mint, 1.3, .9); }, hit: (x, y) => { this.bite(x, y, LC.phys); this.chunks(x, y, 3, 170, [8, 10], U * .26); } });
      }
    }
    this.shot(x0, y0, x1, y1, .1, { c, head: (x, y, a) => { this.spr(LF, A.STREAK, x, y, U * 2, U * .4, a, c, 1.8, 1); this.spr(LF, A.CORE, x, y, U * .9, U * .9, 0, c, 1.6, 1); }, hit: (x, y) => this.sparks(x, y, 6, 220, c) });
  },
  trailVenom(x0, y0, x, y, g) { const n = 8, q = new Float32Array(n * 2), sd = rnd(9), w = this.U * .2; for (let i = 0; i < n; i++) { q[i * 2] = lerp(x0, x, i / (n - 1)) + rnd(-5, 5); q[i * 2 + 1] = lerp(y0, y, i / (n - 1)); } this.ev(.3, p => this.strip(LF, q, t => w * .6 * t * (1 + p), t => .8, g, M.TENDRIL, p * 1.2, sd, 1)); },
  bite(x, y, c) { const U = this.U; this.ev(.24, p => { const o = U * .5 * (1 - eo(p)); this.spr(LF, A.CLAW, x, y - o, U * 1.5, U * 1.1, 0, c, 2, 1 - p); this.spr(LF, A.CLAW, x, y + o, U * 1.5, U * 1.1, Math.PI, c, 2, 1 - p); }); },
  arc(e) { if (e.thunder) { const p = this.f.at(e.to[0], e.to[1]); return this.strike(p.x + rnd(-26, 26), -12, p.x, p.y, LC.light, 7, 0); } const f = this.f, U = this.U, b = f.at(e.to[0], e.to[1]), c = LC[e.ty] || LC.light; const h_ = f.hand(); let x0 = h_.x, y0 = h_.y; if (e.from) { const a = f.at(e.from[0], e.from[1]); x0 = a.x; y0 = a.y - a.s * .4; } const x1 = b.x, y1 = b.y - b.s * .4, sd = rnd(1); this.sky = Math.max(this.sky, .16); f.kick(2.5);
    this.ev(.42, (p, t) => { const q = Math.floor(t * 24), on = q % 3 === 2 ? .5 : 1, k = (1 - p) * (1 - p) * on; this.bolt(LF, x0, y0, x1, y1, 7 * (1 - p * .6), c, 1.5 * k, (sd + q * .173) % 1, .2, 2); if (q < 3) this.bolt(LF, x0, y0, x1, y1, 3, [.8, .88, 1], k, (sd + .5 + q * .31) % 1, .26, 1); this.spr(LF, A.GLOW, x1, y1, U * 1.6, U * 1.6, 0, c, .6, k); this.light(x1, y1, U * 2, c, .7 * k); this.light((x0 + x1) / 2, (y0 + y1) / 2, U * 2.2, c, .6 * k); }); this.flash(x1, y1, U * .9, c, 1.2, .16, A.STAR); this.sparks(x1, y1, 7, 330, c); this.mark(D.ELEC, x1, b.y, b.s * .6, c, 1.1, { heat: 1.5, dark: .6, sp: 12, cool: 3 }); },
  // ----- a blow landing -----
  hit(v, e) {
    const f = this.f, h = f.head(v), x = h.x + rnd(-.18, .18) * h.s, y = h.y - h.s * rnd(.28, .6), U = this.U, c = LC[e.ty] || LC.white, k = e.crit ? 1.5 : 1, z = U * (e.crit ? 1.1 : .7) * (v.boss ? 1.5 : 1); if (this.E.length > 70 && !e.crit) return;
    switch (e.ty) {
      case 'fire': { const F = Math.random() < .5; this.ev(.4, p => this.book(LF, M.BOOM, x, y - p * 10, z * 1.6, z * 1.6, 6 + p * 24, c, Math.min(1, (1 - p) * 2), 1.0, .5, F)); this.embers(x, y, 4 * k, 130, c); break; }
      case 'cold': this.shards(x, y, 3 * k, 220); this.flash(x, y, z * .8, c, .9, .16, A.SPIKY); break;
      case 'light': { const sd = rnd(1); this.ev(.22, (p, t) => { for (let i = 0; i < 3; i++) { const a = i * 2.1 + sd * 6 + Math.floor(t * 24); this.bolt(LF, x, y, x + Math.cos(a) * z * 1.1, y + Math.sin(a) * z, 3.4, c, 1 - p, (sd + i * .3 + Math.floor(t * 24) * .1) % 1, .3, 0); } }); this.sparks(x, y, 5 * k, 280, c); break; }
      case 'void': { for (let i = this.n(2 * k); i-- > 0;) this.tendril(x, y, rnd(TAU), z * rnd(.9, 1.5), c, .4, LF, .16); this.flash(x, y, z * .7, c, .8, .16, A.SPIKY); break; }
      case 'dot': { const g = v.burn && !v.pois ? LC.fire : v.bleed && !v.pois ? LC.blood : LC.dot; this.motes(x, y, 3, 70, g, { cell: v.burn && !v.pois ? A.EMBER : A.DROP, s: .8 }); break; }
      default: { const a = e.a != null ? e.a - 1.1 : rnd(TAU); this.slash(x, y, z * (e.z > 1 ? 1.05 : .8), a, 2.2, e.z > 1 ? .4 : .3, c, .24, { fy: .9, dark: .1 }); this.flash(x, y, z * (e.z > 1 ? .75 : .5), c, .9, .11, A.STAR); this.sparks(x, y, 4 * k, 260, c); if (Math.random() < .4 * k) this.chunks(x, h.y, 2, 170, [10, 7], U * .24); }
    }
    this.lum(x, y, U * 1.6 * k, c, .45 * k, .16);
    if (e.crit) { this.ev(.18, p => { const s = z * (1.6 + p * 1.6); this.spr(LF, A.FLARE, x, y, s * .85, s * .85, .4 + p * .3, LC.white, 1, (1 - p)); this.spr(LF, A.ANA, x, y, s * 1.7, s * .3, -.35, c, 1.2, (1 - p)); }); this.warp(x, y, z * 1.2, .4, .3, .2); }
  },
  die(v, e) {
    const f = this.f, h = f.head(v), U = this.U, x = h.x, y = h.y, bc = LC[BTY[f.C.bio]], c = LC[v.last] || bc, big = v.boss ? 3 : v.rival ? 1.9 : v.r === 2 ? 1.5 : v.ty === 'brute' ? 1.3 : 1; v.dc = c;
    if (v.frz) { v.shat = 1; this.shards(x, y - U * .3, 14 * big, 330); this.flash(x, y - U * .3, U * big, LC.cold, 1, .16, A.SPIKY); }
    this.puffs(x, y - 6, 2 + big, 60 * big, U * .7 * big, [.26, .34, .34], .5); this.chunks(x, y - U * .2, 2 + 2 * big, 210 * Math.sqrt(big), v.ty === 'crab' || v.ty === 'brute' || v.boss ? [4, 7, 10] : v.ty === 'husk' || v.ty === 'archer' ? [8, 9, 10] : [10, 7, 9], U * .27 * Math.sqrt(big));
    // the soul leaves for your Momentum
    for (let i = v.boss ? 0 : 1; i-- > 0;) this.p({ x: x + rnd(-10, 10) * big, y: y - U * .4, vx: rnd(-90, 90), vy: rnd(-150, -50), dr: .9, m: rnd(.65, .95) + (v.boss ? rnd(.6) : 0), s: U * .34, s1: U * .16, cell: A.CORE, c: LC.mint, k: 1.7, to: [f.hand().x, f.hand().y] });
    if (v.r === 2 || v.rival) { this.shock(x, y, U * 1.6, RL[2], .4, .7); this.sparks(x, y - 10, 14, 320, RL[2]); }
    if (v.boss) this.bossDie(v, x, y, bc);
  },
  bossDie(v, x, y, c) {
    const U = this.U, f = this.f, S = f.foot(v).S, h = y - S * .42; this.sky = .5; for (let i = 0; i < 5; i++) this.after(.15 + i * .2, () => { const X = x + rnd(-.3, .3) * S, Y = h + rnd(-.28, .28) * S; f.kick(5); v.B.hit(rnd(-1, 1), -.4, .9, 1); this.flash(X, Y, U * .8, c, 1, .16, A.STAR); this.sparks(X, Y, 12, 420, c); this.chunks(X, Y, 3, 300, [4, 7, 10], U * .3); this.ev(.5, p => this.book(LG, M.SMOKE, X, Y, U * (1 + p), U * (1 + p), 6 + p * 26, [.3, .3, .32], (1 - p) * .7, .3, .8, i & 1)); });
    // light leaks out behind the body
    this.ev(1.5, (p, t) => { const k = Math.pow(p, 1.6); for (let i = 0; i < 8; i++) { const a = i * .785 + Math.sin(i * 9) * .5 + t * .12, q = sm(i * .07, i * .07 + .3, p); this.quadRay(x, h, a, S * (.5 + .55 * p) * q, S * .09 * q, i & 1 ? LC.white : c, .75 * q, LG); } this.spr(LG, A.GLOW, x, h, S * (.5 + k), S * (.5 + k), 0, c, 1.2 * k, 1, 1); this.light(x, h, S * 1.3, c, 1.4 * k); });
    this.after(1.5, () => { f.kick(20); f.flashK(LC.white, .38); this.shock(x, y, S * 1.15, c, .8, 1.3, .07, 1.6); this.shock(x, y, S * .7, LC.gold, .55, 1, .09, 0); if (v.elt === 'fire') this.boom(x, y, S * .34, 'fire', 1.6); else for (let i = 0; i < 5; i++) { const a = i / 5 * TAU, F = i & 1; this.ev(.9, p => this.book(LG, M.SMOKE, x + Math.cos(a) * S * (.15 + p * .2), y - S * .12 + Math.sin(a) * S * .08, S * .5, S * .36, 4 + p * 30, c.map(q => .2 + q * .25), (1 - p) * .85, .4, .85, F)); } this.chunks(x, h, 16, 520, [4, 7, 8, 9, 10], U * .4, { m: 1.4 }); this.embers(x, h, 26, 420, c, 1.3); });
    this.after(2.5, () => { const st = f.air().st; f.kick(9); for (let i = 0; i < 9; i++) this.spray(x + (i - 4) * S * .09, y + rnd(-4, 6), st, 1); this.shock(x, y, S * .8, st === 'wet' ? [.5, .8, .82] : [.8, .7, .55], .8, .9, .08, 1); });
  },
  quadRay(x, y, a, len, w, c, k, l = LF) { const C = Math.cos(a), S = Math.sin(a), p = new Float32Array([x, y, x + C * len * .5, y + S * len * .5, x + C * len, y + S * len]); this.strip(l, p, t => w * (.12 + t * 1.5), t => k * .7 * (1 - t) * (.35 + .65 * Math.min(1, t * 3 + .3)), c, M.BOLT, 1, 34, 0); },
  spawn(v) {
    const f = this.f, U = this.U, h = f.at(v.Y1, v.X), c = v.rift ? LC.void : v.vault ? LC.gold : v.rival && !v.name ? [1, .6, .25] : null;
    if (v.boss) return;
    if (c) { this.ev(.6, p => { const k = Math.sin(p * Math.PI); if (v.rift) { this.spr(LF, A.SHAFT, h.x, h.y - U * .8, U * .9 * k, U * 2.6, .08, c, 2, k); this.spr(LF, A.CORE, h.x, h.y - U * .8, U * .5 * k, U * 2.2, .08, LC.white, 1.2, k); } else this.spr(LF, A.SHAFT, h.x, h.y - U, U * 1.1, U * 3, 0, c, .5, k); this.light(h.x, h.y - U * .5, U * 2.4, c, 1.1 * k); }); if (v.rift) { this.tendril(h.x, h.y - U * .5, rnd(TAU), U * 1.4, c, .6); this.mark(D.ROT, h.x, h.y, U * .7, c, 1.6, { heat: 1.6, dark: .8, sp: 6 }); } }
    else if (this.E.length < 60) { const st = f.air().st, q = f.at(v.Y1, v.X), y = q.y + q.s * .1; for (let i = 0; i < 2; i++) this.after(i * .16, () => this.foot(h.x + rnd(-10, 10), y, st, 1.3, f.rowAt(y))); if (st === 'wet') this.mark(D.FOAM, h.x, y, U * .5, [.45, .62, .62], .8, { m: M.FROST, dark: .3, heat: .15, sp: 7, gr: 1 }); }
  },
  // ----- the enemy's turn -----
  atk(v, e, el) {
    const f = this.f, U = this.U, h = f.head(v), c = LC[el] || LC.phys, W = f.W, H = f.H, Z = f.goal(e);
    f.struck(e, c); if (!v.boss) { if (f.foeAtk(v, e, c)) return; if (e.k === 'crush') { f.kick(11); return this.quake(Z.x, Z.y, U * 1.0, .8); } if (!e.rng) return;
      return this.bolted(h.x, h.y - h.s * .45, Z.x, Z.y - U * .35, el, .16, .8); }
    if (e.big && f.bossAtk(v, e, c)) return; const y = h.y - h.s * .75; if (!e.big) return; switch (ALIAS[e.k] || e.k) {
      case 'volley': for (let i = 0; i < 3; i++) this.after(.1 + i * .09, () => this.bolted(h.x + (i - 1) * U * .8, y, Z.x + (i - 1) * U, Z.y, el, .16, 1.6)); this.flash(h.x, y, U * 1.6, c, 1.2, .3); break;
      case 'blast': { f.kick(20); f.flashK(c, .45); this.sky = 1; const sd = rnd(9); this.ev(1.0, p => { const g = eo(Math.min(1, p * 1.5)), k = Math.min(1, (1 - p) * 2.2), R = H - h.y + U; for (let i = 0; i < 3; i++) { const z = g * (1 - i * .14); this.wall(h.x, h.y - U * .3, W * .95 * z + 10, R * z + 6, Math.PI * 1.02, -.02 * Math.PI, U * (1.9 - i * .3), c, k * (1 - i * .2), sd + i * .4, 1 - p * .5, 1.2); } this.light(h.x, h.y + R * g * .6, W, c, 1.8 * k); this.warp(h.x, h.y, R * 1.2, g * .85, .13, 1.6 * (1 - p)); }); for (let i = 0; i < 6; i++) this.after(.15 + rnd(.35), () => this.boom(rnd(W), rnd(H * .65, H * .98), U * rnd(.9, 1.4), el, 1)); this.chunks(h.x, h.y, 24, 560, [4, 7], U * .5); break; }
      case 'slam': this.after(.12, () => { f.kick(16); this.quake(h.x, h.y + U * 1.05, U * 1.9, 1); this.warp(h.x, h.y, U * 5, .5, .2, 1.2); }); break;
      case 'summon': { this.mark(D.SIGIL, h.x, h.y, U * 2.6, LC.void, 2, { heat: 3, dark: .6, sp: 1.5, cool: 1.4, vr: -.7 }); for (let i = 0; i < 9; i++) this.tendril(h.x, h.y, i / 9 * TAU, U * rnd(2, 3.4), LC.void, 1, LF, .12); this.lum(h.x, h.y - U, U * 6, LC.void, 1.2, .9); break; }
      case 'guard': { const G = [.7, .85, .95]; this.shock(h.x, h.y, U * 3, G, .5); this.sparks(h.x, y, 22, 380, G); break; }
      case 'mend': this.motes(h.x, h.y, 30, U * 5, [.45, 1, .55], { s: 1.4 }); this.lum(h.x, h.y - U, U * 5, [.45, 1, .55], 1.2, 1); break;
      case 'hush': { const G = [.35, .5, .95]; this.ev(.8, p => { this.ring(LF, h.x, H * .7, W * (1.1 - .95 * eo(p)), G, Math.sin(p * 3.1) * 1.3, .8, .1, 1, .7); this.warp(h.x, H * .7, W * (1.1 - .95 * eo(p)), .8, .2, -.9 * (1 - p)); }); this.after(.35, () => this.flash(W / 2, H, U * 2, G, 1.2, .3)); break; }
      case 'rot': { const g = [.5, .95, .2]; for (let i = 0; i < 8; i++) { const X = W * (i + .5) / 8, F = i & 1, y0 = h.y; this.ev(1.3, p => this.book(LF, M.SMOKE, lerp(h.x, X, eo(p)), lerp(y0, H - U * .3, eo(p)), U * 3, U * 2.6, 3 + p * 30, g, (1 - p) * .9, 1, .8, F), rnd(.12)); } this.motes(W / 2, H - U, 20, W * .7, g); break; }
      case 'drain': { const G = LC.blood; for (let k = 0; k < 7; k++) { const X = W * (.12 + k * .127), sd = rnd(9); this.ev(.95, p => { const n = 14, q = new Float32Array(n * 2), hd = eo(Math.min(1, p * 1.4)); for (let i = 0; i < n; i++) { const u = Math.max(0, hd - (1 - i / (n - 1)) * .7 * Math.min(1, p * 2)); q[i * 2] = lerp(X, h.x, u * u) + Math.sin(u * 7 + sd + p * 5) * 16 * (1 - u); q[i * 2 + 1] = lerp(H + 10, y, u); } this.strip(LF, q, u => U * .17 * (.4 + u * .6), u => 1, G, M.TENDRIL, Math.max(0, p - .5) * 1.5, sd, 1); }, k * .03); } this.lum(h.x, y, U * 5, G, 1.3, 1); break; }
    }
  },
  bolted(x0, y0, x1, y1, el, d, k) { const U = this.U * k, c = LC[el] || LC.phys, f = this.f; this.flash(x0, y0, U * .6, c, .9, .16); this.shot(x0, y0, x1, y1, d, { c, lr: 1.6 * k, head: (x, y, a) => { if (el === 'phys') { this.prop(LF, 12, x, y, U * 1.2, U * 1.2, a, LC.white, 1, 1, .2); this.spr(LF, A.STREAK, x - Math.cos(a) * U * .7, y - Math.sin(a) * U * .7, U * 2, 8, a, c, 1.1, .8); } else if (el === 'cold') { this.prop(LF, 3, x, y, U * 1.1, U * 1.1, a, [1, 1.1, 1.2], 1, 1.1, 1); this.spr(LF, A.GLOW, x, y, U * 1.4, U * 1.4, 0, c, .9, 1); } else if (el === 'fire') { this.book(LF, M.BOOM, x, y, U * 1.3, U * 1.3, 8, c, 1, 1.35, .2, 0); this.spr(LF, A.GLOW, x, y, U * 1.6, U * 1.6, 0, c, 1, 1); } else if (el === 'light') { this.bolt(LF, x - Math.cos(a) * U * 1.6, y - Math.sin(a) * U * 1.6, x, y, 5, c, 1.2, rnd(1), .25, 1); this.spr(LF, A.CORE, x, y, U * 1.1, U * 1.1, 0, c, 1.6, 1); } else { this.spr(LF, A.GLOW, x, y, U * 1.8, U * 1.8, 0, c, 1.1, 1); this.spr(LF, A.BEAD, x, y, U * .5, U * .5, 0, [.08, .02, .14], 1, 1, 1); this.spr(LF, A.RING, x, y, U * .75, U * .75, 0, c, 2, 1); } }, trail: (a, b, x, y) => { if (el === 'fire') this.fireTrail(a, b, x, y, .55); else if (el === 'void') this.tendril(x, y, rnd(TAU), U * .8, c, .35, LF, .18); else this.motes(x, y, 1.4, 40, c, { s: .7 }); }, hit: (x, y) => { this.lum(x, y - 20, U * 3, c, 1.2, .3); this.sparks(x, y - 12, 8, 300, c); this.ev(.4, p => this.dome(LF, x, y, this.U * 1.15 * (.4 + eo(p)), this.U * .8 * (.4 + eo(p)), c, (1 - p) * .8, p)); } }); },
});
const X_ = (a, b) => a + (b - a) * Math.random();

// ================= the battlefield =================
const TALL = { brute: 2, bearer: 2.05, buoy: 2, stoker: 1.9, potter: 1.9, cart: 1.9, lamplighter: 1.95, whaler: 1.8, leech: 1.76, netter: 1.74, ray: 1.7, eels: 1.66, chorister: 1.5 }, LOW = { hound: 1, skitter: 1, crab: 1, eels: 1, cart: 1, ray: 1 }; // LOW: squat, so the life bar sits nearer
const BIG = v => v.name ? 2.35 : v.rival ? 2.15 : (v.title ? 2.12 : v.r === 2 ? Math.max(1.84, TALL[v.ty] || 0) : TALL[v.ty] || 1.66) * (v.gen ? Math.pow(.84, v.gen) : 1) * (v.spring ? 1.12 : 1);
const hue = c => hx(c).map(v => Math.pow(v / 255, 1.7) * 1.25);
class Field {
  static lock = globalThis.FXQ ?? null; // pin the quality level (0-4), for tests
  constructor(cv, on) {
    this.cv = cv; this.on = on; this.q = []; this.wait = 0; this.speed = 1; this.hide = 0; this.V = new Map(); this.N = []; this.shake = 0; this.flash = 0; this.fc = LC.white; this.hurt = 0; this.t = this.t0 = 0; this.raf = 0; this.stopT = 0; this.stopCd = 0; this.slow = 0; this.cam = [0, 0]; this.foc = { x: 0, y: 0, z: 1, tx: 0, ty: 0, tz: 1, t: 0 }; this.fr = 0; this.ord = []; this.rw = Array.from({ length: 96 }, () => ({})); this.rn = 0; this.tp = [0, 0]; this.zm = 0; this.ca = 0; this.bk = 0; this.by = 0; this.shoreInit();
    // text, bars and labels sit on their own canvas over the picture
    const o = this.ov = document.createElement('canvas'); o.id = 'cvt'; o.setAttribute('aria-hidden', 'true'); o.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none'; cv.after(o); this.x = o.getContext('2d');
    this.Q = Field.lock ?? Field.guess(); this.ft = 16; this.fn = 0; this.good = 0; this.f0 = 0; this.js = 0; this.pre = []; this.mk = null; this.FX = new Fx(this); this.dead2d = false; this.g = null;
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); this.g = this.mk = Field.mk = null; this.lost = true; cv.style.visibility = 'hidden'; }); cv.addEventListener('webglcontextrestored', () => { this.lost = false; cv.style.visibility = ''; });
    this.ro = new ResizeObserver(() => this.size()); this.ro.observe(cv.parentElement); if (document.fonts) document.fonts.addEventListener?.('loadingdone', () => Glyph.clear());
  }
    stop() { cancelAnimationFrame(this.raf); this.raf = 0; }
  // where to start: what this device settled on last time, or a guess from what it says about itself
  static guess() { let q; try { q = +(localStorage.getItem('gravetide.gfx') ?? NaN); } catch (e) { } if (q >= 0 && q <= 4) return q | 0; const phone = matchMedia('(pointer:coarse)').matches, n = navigator; return phone ? ((n.deviceMemory || 8) <= 3 || (n.hardwareConcurrency || 8) <= 4 ? 2 : 3) : 4; }
  // build the graphics engine ahead of the first fight
  static warm() { const cv = document.getElementById('cv'); if (!cv || Field.begun) return; Field.begun = 1; cv.addEventListener('webglcontextlost', e => e.preventDefault()); const p = Field.mk = Gfx.make(cv); p.catch(() => { }); }
  setQ(q) { this.Q = q; this.good = 0; this.fn = -300; this.ft = 16; try { localStorage.setItem('gravetide.gfx', q); } catch (e) { } this.size(); }
  // watch the frame time; give up detail before giving up smoothness. If the lowest level is no faster than the first, the screen itself runs at that rate (battery saver), so give the detail back
  tune(d) { if (d > 400 || document.hidden || !this.g || Field.lock != null) return; this.ft += (Math.min(d, 80) - this.ft) * .06; if ((this.fn += d) < 900 || this.even) return; if (this.ft > 21.5) { if (this.Q > 0) { if (!this.f0) { this.f0 = this.ft; this.q0 = this.Q; } this.no = this.Q;  this.setQ(Math.max(0, this.Q - (this.ft > 38 ? 2 : 1))); } else if (this.f0 && this.ft > this.f0 * .9 && this.js < 9) { this.even = 1; this.setQ(this.q0); } else this.good = 0; } else if (this.ft < 17.6 && this.Q + 1 < (this.no ?? 5)) { if (++this.good > 700) { this.f0 = 0; this.setQ(this.Q + 1); } } else this.good = 0; }
  kick(k) { this.shake = Math.max(this.shake, k); if (k > 7) this.ca = Math.max(this.ca, Math.min(16, k) * .0007); }
  flashK(c, k) { this.fc = c; this.flash = Math.max(this.flash, k); }
        // ----- event playback -----
        // ----- drawing -----
        // send up the pictures this map will need, one a frame, before they are called for
  ahead(G) { const L = this.pre; if (!L.length) return; for (let i = 0; i < 3 && i < L.length; i++) if (!G.T.has(L[i])) artPx(L[i]); const k = L[0], im = k.startsWith('mon/') && !G.T.has(k) && artPx(k); if (im && !G.bite(k, im, this.open || [...this.V.values()].some(v => this.unseen(v)) ? 14 : 3.5)) return; if (G.T.has(k) || G.pic(k, () => artPx(k), k === this.floorKey() ? { rep: true } : undefined)) L.shift(); else if (ART.m.get(k)?.bad) L.shift(); else if (!ART.get(k) && L.length > 1) L.push(L.shift()); }
    // which picture, and how it sits: rendered art when it has arrived, the drawn stand-in until then
  look(G, ty, atk) { const id = 'mon/' + ty, k = atk ? id + '_a' : id; let t = G.pic(k, () => artPx(k)); if (t) return { t, m: G.M.get(k), k: ty[1] === '_' && ty[0] === 'b' ? 1 : 1.06 }; if (atk || this.t - this.t0 < 5 || this.slowArt(ty)) return null; const b = this.C.map?.bio ?? this.C.bio ?? 0, w = 'v:' + ty + b; t = G.pic(w, () => standin(ty, b)); return t ? { t, m: G.M.get(w), k: 1.1 } : null; }
    // weather, mist and shafts of light
  ambient(dt, B) {
    const X = this.FX, W = this.W, H = this.H, T = this.t, U = this.geo.cw, q = [.25, .5, .75, 1, 1][this.Q] * (this.cm ? .3 : 1), hz = this.geo.top - H * .012; if (this.flash < .02) this.fc = LC.white;
    if (this.Q > 0) for (let i = 0; i < 3; i++) { const c = B.shaft, x = W * (.02 + i * .34) + Math.sin(T * .05 + i * 2) * 26, w = W * (.36 + .1 * Math.sin(i * 5)), k = c[3] * (.55 + .45 * Math.sin(T * .23 + i * 2.4)) * .45 * (1 - .55 * (this.nt || 0)), y1 = H * (.86 - i * .07); X.g.L[LG].q(x - W * .20, -10, x - W * .20 + w * .55, -10, x + w * .95 + W * .16, y1, x + W * .10, y1, 0, 0, 1, 1, c[0] * k, c[1] * k, c[2] * k, i ? .55 : .35, M.SHAFT, i * .37, 0, 0); }
    // low mist drifting across: some behind the packs, one bank in front
    const n = this.Q > 1 ? 6 : 3; for (let i = 0; i < n; i++) { const d = (((i + .5) / n + this.cum * .11) % 1 + 1) % 1, y = lerp(hz + U * .25, H * .97, d), sp = 5 + d * 13, w = W * (.6 + d * .55), x = ((i * .618 + T * sp / (W * 2)) % 1) * (W + w * 1.2) - w * .6; X.mist(LG, x, y, w, U * (1 + d * 1.1), 0, B.fog, .5, .1 * Math.min(1, d * 7, (1 - d) * 7) * (.7 + .3 * Math.sin(T * .3 + i)), .6, (i * .29) % 1); }
    X.mist(LG, W * .5, H + U * .15, W * 1.5, U * 1.5, 0, B.fog.map(v => v * .3), 1, .4, .9, .3);
    const N = Math.round(26 * q), P = X.amb; while (P.length < N) P.push({ k: B.amb[P.length % 3 ? 0 : 1], x: rnd(W), y: rnd(H), z: rnd(.35, 1.15), p: rnd(9), b: P.length % 3 }); P.length = Math.min(P.length, N);
    for (const a of P) {
      const z = a.z, t = T * .7 + a.p; let c, cell, s, vx, vy, k, al = 1, r = 0, w; switch (a.k) {
        case 'ember': c = LC.fire; cell = A.EMBER; s = 5 * z; vx = 22 + Math.sin(t * 2) * 26; vy = -46 * z; k = 2.6; al = .5 + .5 * Math.sin(T * 9 + a.p * 7); break;
        case 'ash': c = [.42, .36, .36]; cell = A.ASH; s = 8 * z; vx = 18 + Math.sin(t) * 20; vy = 24 * z; k = .8; al = .6; r = t * 1.4; break;
        case 'fly': c = LC.mint; cell = A.CORE; s = 13 * z; vx = Math.sin(t * .9) * 26; vy = Math.cos(t * 1.3 + a.p) * 18; k = 1.6; al = Math.max(0, Math.sin(T * 1.6 + a.p * 5)); if (z > .8 && al > .4) X.light(a.x, a.y, U * .9, c, .28 * al); break;
        case 'rain': c = [.6, .8, .85]; cell = A.STREAK; s = 2.2; w = 34 * z; vx = -50; vy = 640 * z; r = Math.atan2(vy, vx); k = .6; al = .42; break;
        case 'mote': c = [.95, .9, .75]; cell = A.GLOW; s = 6 * z; vx = 6 + Math.sin(t) * 9; vy = -5 + Math.cos(t * 1.4) * 7; k = .8; al = .35 + .35 * Math.sin(t * 2); break;
        case 'spore': c = a.b ? [.66, .36, 1] : [.55, 1, .4]; cell = A.SPORE; s = 9 * z; vx = Math.sin(t * .8) * 22; vy = -13 * z + Math.cos(t) * 8; k = 1.3; al = .45 + .4 * Math.sin(t * 1.7); break;
        case 'sand': c = [.95, .78, .52]; cell = A.STREAK; s = 2.6; w = 46 * z; vx = 330 * z; vy = 16 + Math.sin(t * 2) * 22; r = Math.atan2(vy, vx); k = .5; al = .42; break;
        case 'bub': c = [.8, 1, 1]; cell = A.BUBBLE; s = 9 * z; vx = Math.sin(t * 2) * 12; vy = -50 * z; k = .9; al = .5; break;
        case 'rise': c = LC.void; cell = z > .8 ? A.SHARD : A.GLOW; s = 9 * z; vx = Math.sin(t) * 10; vy = -70 * z; k = 1; al = .5; r = t * 2; break;
        default: c = [.85, .97, 1]; cell = z > .85 ? A.FLAKE : A.GLOW; s = (z > .85 ? 9 : 5) * z; vx = -14 + Math.sin(t * 1.2) * 20; vy = 36 * z; k = 1; al = .75; r = t * .6;
      } a.x += vx * dt; a.y += vy * dt; if (a.x < -30) a.x = W + 25; if (a.x > W + 30) a.x = -25; if (a.y < -20) a.y = H + 10; if (a.y > H + 20) a.y = -15; X.spr(LF, cell, a.x, a.y, w || s, s, r, c, k, al);
    }
  }
}
Object.assign(Field.prototype, {
  boot() {
    if (this.g || this.dead2d || this.lost || this.again > performance.now()) return true; if (!this.mk) {
      if (FXP.some(p => !ART.get(p))) return true; Field.begun = 1; const p = this.mk = Field.mk || Gfx.make(this.cv); Field.mk = null; this.mkT = performance.now();
      p.then(g => { if (this.mk !== p) return; this.mk = null; if (g.g.isContextLost()) { this.again = performance.now() + 1500; return; } g.fr = 0; g.rush = 60; this.g = g; if (this.flt) this.open = performance.now(); /* the flat picture stays until this one has its own */ this.size(); }, e => { if (this.mk !== p) return; this.mk = null; if (this.lost || /lost/.test(e.message)) { this.again = performance.now() + 1500; return; } console.warn('GRAVETIDE: flat renderer,', e.message); this.dead2d = true; });
    } return this.flt = true; /* the shaders take seconds on some phones: the flat ground stands there meanwhile, not a dark one */
  },
  curtain() { const G = this.g; if (!this.open) return false; if (!G || performance.now() - this.open > 2500 || !this.pre.length || this.pre[0].startsWith('mon/b_') && G.T.size || !this.flt && performance.now() - this.open > 700 && G.T.has('bio/' + this.scene) && G.T.has(this.floorKey())) { /* the ground first: whoever has no picture yet comes in on it */ this.open = 0; if (G) this.flt = false; return false; } G.fr++; G.ups = 0; G.rush = G.fr + 60; for (let i = 0; i < 3; i++) this.ahead(G); return true; },
  step(dt) {
    if (!this.C || !this.geo || this.nap) return; /* the pack is open over it (prize.js) */ this.cm = calm(); if (!this.boot() || this.curtain()) return; const js0 = performance.now(); this.t += dt; this.stopCd -= dt; let ts = 1; if (this.stopT > 0) { this.stopT -= dt; ts = .05; } else if (this.slow > 0) { this.slow -= dt; ts = .28 + .72 * (1 - sm(0, .5, this.slow)); }
    const back = this.q.length > 220 ? 3 : this.q.length > 90 ? 1.8 : 1; if (this.bigT > 0) this.bigT -= dt; const pc = this.pace(); let ms = dt * 1000 * pc * (this.rush || 1) * back * ts, guard = 0;
    while (ms > 0 && !this.pin && guard++ < 400) { /* pin: something is held up, and waits to be taken */ if (this.wait > 0) { const u = Math.min(this.wait, ms); this.wait -= u; ms -= u; if (this.wait > 0) break; } if (!this.q.length) break; const e = this.q.shift(); try { this.run(e); } catch (err) { if (!this.oops) { this.oops = 1; setTimeout(() => { throw err; }); } } } // a broken effect is reported once and never stops the fight
    this.ahead2(); this.draw(dt * Math.min(2.5, pc) * ts, dt); this.js += (performance.now() - js0 - this.js) * .05;
  },
  rowAt(py) { return 1 + clamp(Math.floor(this.geo.ry(py)), 0, ROWS - 1); },
  head(v) { const p = this.foot(v); if (v.boss) p.s = p.S * .62; return p; },
  move(dt) { this.fr++; this.ddt = dt; this.roll(dt); this.apart();
    for (const v of this.V.values()) this.alive(v, dt);
  },
  deep(dt) {
    const G = this.g, gl = G.g, X = this.FX, W = this.W, H = this.H, B = this.air(), T = this.t, Q = this.Q, f = G.fx; G.t = T % 600; G.ups = 0; G.fr = (G.fr || 0) + 1;
    const sh = this.cm ? 0 : this.shake * .75, a = T * 47; this.cam[0] += ((this.cm ? 0 : Math.sin(T * .21) * 9 + Math.sin(T * .093) * 6) - this.cam[0]) * .05; this.cam[1] += ((this.cm ? 0 : Math.sin(T * .17) * 3) - this.cam[1]) * .05;
    this.lens(dt); const fc = this.foc; G.view = { x: fc.x, y: fc.y, z: fc.z + (this.cm ? 0 : this.zm * .03), sx: sh * (Math.sin(a * 1.13) + Math.sin(a * 2.71 + 1)) * .5, sy: sh * (Math.sin(a * 1.37 + 2) + Math.sin(a * 2.33)) * .5 + this.by };
    X.run(dt); this.lamp(dt); this.ambient(dt, B); this.auras(dt); this.shoreFx(dt); this.wings(dt); this.planFx(dt);
    if (this.skip) return this.text(dt); // tests step the clock without paying for the picture
    G.send(); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    // light pools, then the refraction map
    G.to(G.li); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); G.use(G.P.light, []); G.bat(G.B.light); const warp = Q > 1 && G.B.dist.n && !this.cm; if (warp) { G.to(G.di); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); G.use(G.P.dist, [f.noise]); G.bat(G.B.dist); } this.lampPass(G, gl);
    // ground
    const bio = this.C.bio, sc = this.scene, art = G.pic('bio/' + sc, () => artPx('bio/' + sc)), bg = art || (T - this.t0 < 5 ? G.white : null) || G.pic('scn', () => scenery(Math.round(W), Math.round(H), bio, this.geo), { mip: false }); this.ahead(G); G.to(G.sc, 1); gl.disable(gl.BLEND); const fl = art && this.floorPic(G); let u = G.use(G.P.bg, [bg || G.white, f.noise, G.li.t, fl || G.white, G.lw.t]); gl.uniform1f(u.uNt, this.nt); this.floorSet(gl, u, fl); const hz = this.geo.top - H * .012;
    const fr = this.frame(art); const D = this.dol, ax = art ? .5 - W / 2 / fr.w : .015, ay = art ? -fr.y / fr.h : .01, bx = art ? 1 / fr.w : .97 / W, by = art ? 1 / fr.h : .98 / H; gl.uniform4f(u.uI, ax + bx * (W / 2 - W / 2 / D.k), ay + by * (D.hz - D.hz / D.k), bx / D.k, by / D.k); 
    gl.uniform3f(u.uG, art ? fr.ky : 1, art ? fr.st : 0, fr.T); gl.uniform2f(u.uR, W, this.Hc); gl.uniform4f(u.uCam, this.cam[0] * (art ? 1 : .4), this.cam[1] * (art ? 1 : .4), art ? 1 : .8, art ? 1 : .8); gl.uniform1f(u.uWet, B.wet); gl.uniform1f(u.uHz, D.hz + ((art ? fr.hz : hz) - D.hz) * D.k); gl.uniform3f(u.uGr, Math.min(.62, this.geo.cw * COLS * .515 / W), B.gr[0], art ? B.gr[1] : 1); gl.uniform1f(u.uFl, this.cm ? 0 : X.sky * (.6 + .4 * Math.sin(T * 70))); gl.uniform3fv(u.uFog, B.fog); gl.uniform1f(u.uFk, this.fogK); G.tri();
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); this.pack(G, B); G.poses(); const bod = (i, j, q) => { const u = G.use(G.P.spr, [q.t, f.noise, G.li.t, G.pt, G.lw.t]); gl.uniform1f(u.uMode, 0); gl.uniform1f(u.uNt, this.nt); G.bodies(u, q.m, q.t, i, j - i); }; for (let i = 0; i < this.rf; i++) bod(i, i + 1, this.rw[i]); /* grates in the ground: under the squares and every mark */ this.drawGrid(G, gl, B); G.layer(LG);
    // creatures, far to near, with effects threaded between the rows
    this.shadows(G, gl, B); let r = 1; for (let i = this.rf; i < this.rn;) { const q = this.rw[i]; while (r < q.r) G.layer(r++); let j = i + 1; while (j < this.rn && this.rw[j].m === q.m && this.rw[j].r === q.r) j++; bod(i, j, q); i = j; } while (r < LF) G.layer(r++); G.layer(LF); G.layer(LN - 1);
    // glow, then the final grade
    gl.disable(gl.BLEND); const bl = Q > 0; if (bl) { u = G.use(G.P.down, [G.sc.t]); const lv = Q > 2 ? 4 : 3; let src = G.sc; for (let i = 0; i < lv; i++) { G.to(G.bl[i], 1); gl.bindTexture(gl.TEXTURE_2D, src.t); gl.uniform2f(u.uR, .5 / G.bl[i].w, .5 / G.bl[i].h); gl.uniform1f(u.uK, i ? 0 : .95); G.tri(); src = G.bl[i]; } gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); u = G.use(G.P.up, [G.sc.t]); for (let i = lv - 1; i > 0; i--) { G.to(G.bl[i - 1]); gl.bindTexture(gl.TEXTURE_2D, G.bl[i].t); gl.uniform2f(u.uR, 1 / G.bl[i].w, 1 / G.bl[i].h); gl.uniform1f(u.uK, .95); G.tri(); } gl.disable(gl.BLEND); }
    G.to(null); u = G.use(G.P.comp, [G.sc.t, G.bl[0].t, G.di.t, f.noise]); gl.uniform1f(u.uBl, bl ? .3 : 0); gl.uniform1f(u.uDs, warp ? 1 : 0); gl.uniform1f(u.uHurt, Math.min(1, this.hurt)); gl.uniform1f(u.uFlash, this.cm ? 0 : Math.min(.85, this.flash * .7)); gl.uniform3fv(u.uFlC, this.fc); gl.uniform1f(u.uVig, 1); gl.uniform3f(u.uVc, .10, .19, .22); gl.uniform1f(u.uSat, B.sat); gl.uniform1f(u.uCA, this.cm || Q < 2 ? 0 : this.ca); gl.uniform1f(u.uFocus, this.cm ? 0 : sm(0, .5, X.focus) * .8); gl.uniform2fv(u.uFp, X.fp); const dk = 1 - this.dk * (this.cm ? .4 : .76); gl.uniform3f(u.uGain, B.gain[0] * dk, B.gain[1] * dk, B.gain[2] * dk); gl.uniform3fv(u.uLift, B.lift); gl.uniform2f(u.uR, W, this.Hc); G.tri(); this.text(dt);
  },
  auras(dt) {
    const X = this.FX, T = this.t; for (const v of this.V.values()) {
      if (v.slk > .02) { this.asleep(v, dt); if (v.slk > .5) continue; } const p = this.foot(v), S = p.S, y = p.y + p.s * .1, l = this.layerOf(v), a = v.in * (v.dead ? Math.max(0, 1 - v.dead * 1.6) : 1); this.grounds(v, l, a); this.glows(v, l, a); if (v.dead) continue;
      if (v.rage && Math.random() < dt * 9) X.tendril(p.x + rnd(-.3, .3) * S, y - rnd(.2, .7) * S, -1.57 + rnd(-.6, .6), S * rnd(.18, .32), LC[v.elt], .6, l, .16); if (v.r === 2 || v.boss) { const c = v.boss ? LC[v.elt] : RL[2]; if (!v.boss) X.spr(LG, A.GLOW, p.x, y, S * 1.1, S * .4, 0, c, .16 + .05 * Math.sin(T * 3 + v.ph), a); X.light(p.x, y - S * .3, S * (v.boss ? 1.1 : .9), c, (v.boss ? .3 : .42) * a); if (Math.random() < dt * (v.boss ? 14 : 5)) X.p({ x: p.x + rnd(-.4, .4) * S, y: y - rnd(.1) * S, vx: rnd(-8, 8), vy: rnd(-60, -25), m: rnd(.7, 1.3), s: rnd(4, 8), cell: A.EMBER, c, k: 1.9, wb: 12, l }); } else if (v.r === 1) X.light(p.x, y - S * .3, S * .75, RL[1], .3 * a);
      if (v.burn && a > .5) { const h = Math.min(3, (v.st?.burn || 0) / 6), n = v.boss ? 3 : S > p.s * 1.7 ? 2 : 1, k = 1 + h * .16; for (let i = 0; i < n; i++) X.book(l, M.FLAME, p.x + (i ? 1 : -1) * S * (i > 1 ? .13 : .17), y - (i > 1 ? S * .6 : S * .075 * k), S * .115 * k, S * .19 * k, (T * 34 + v.ph * 9 + i * 13) % 35, LC.fire, .8 * a, 1, .05, i % 2); X.light(p.x, y - S * .1, S * .7, LC.fire, (.07 + .03 * h + .03 * Math.sin(T * 23 + v.ph)) * a); if (Math.random() < dt * (1.2 + h * 1.6)) X.embers(p.x, y - S * .25, 1, 30, LC.fire, .8); }
      if (v.pois && Math.random() < dt * 5) X.p({ x: p.x + rnd(-.25, .25) * S, y: y - rnd(.2, .7) * S, vx: rnd(-6, 6), vy: rnd(-26, -8), m: rnd(.6, 1.1), s: rnd(5, 10), cell: A.BUBBLE, c: LC.dot, k: 1.1, wb: 8 }); if (v.shk && Math.random() < dt * 4) { const a0 = rnd(TAU), R = S * .3, x0 = p.x + Math.cos(a0) * R, y0 = y - S * .4 + Math.sin(a0) * R, a1 = a0 + rnd(.7, 1.9), sd = rnd(1); X.ev(.09, q => { X.bolt(LF, x0, y0, p.x + Math.cos(a1) * R, y - S * .4 + Math.sin(a1) * R, 1.8, LC.light, 1 - q, sd, .28, 0); X.light(p.x, y - S * .3, S, LC.light, .28); }); } if (v.bleed && Math.random() < dt * 4) X.p({ x: p.x + rnd(-.2, .2) * S, y: y - rnd(.2, .6) * S, vy: 10, g: 420, m: .5, s: 6, cell: A.DROP, c: [.8, .06, .08], k: 1, fl: y });
    }
  },
});
// ================= the living: poses, footing, blows and endings =================
const vy0 = (f, v) => clamp(v.Y + f.off, -1, ROWS);
const COMES = { r_ferryman: 'row', r_widow: 'veil', r_diver: 'rise', r_twins: 'strike', r_magistrate: 'court', r_boy: 'run' };
const ENTER = { b_crab: 'rise', b_worm: 'rise', b_tide: 'rise', b_saint: 'rise', b_harbour: 'descend', b_witch: 'ignite', b_moth: 'descend', b_brute: 'stomp', b_council: 'stomp', b_furnace: 'stomp', b_isolde: 'rise', b_dredge: 'rise', b_wheel: 'rise' }, SINKS = { b_isolde: 1, b_dredge: 1, b_wheel: 1, b_crab: 1, b_worm: 1, b_tide: 1, b_brute: 1, b_harbour: 1 };
const ROPES = [.148, .178, .205, .235, .325, .375, .47, .548, .64, .665, .70, .735, .752, .85], ROPEB = [.175, .20, .222, .25, .278, .33, .385, .405, .50, .56, .60, .64, .71, .72], HD = new Float32Array(RH * 4);
Object.assign(Field.prototype, {
  layerOf(v) { return clamp(Math.floor(v.Y + this.off + .4), 0, ROWS - 1) + 1; },
    // ----- motion -----
      // ----- where the parts are on the screen -----
  // a point in the body's own picture space to the screen
  scr(v, x, y, out) { const o = this.place(v), k = v.boss ? 1 : 1.06, S = o.S * k; out[0] = o.p.x + (x - .5) * this.face(v) * o.sx * S; out[1] = o.y - ((.94 - y) * o.sy - o.sink) * S; return out; },
  part(v, i, u, out) { v.B.tip(i, u, out); return this.scr(v, out[0], out[1], out); },
  // ----- the pose table -----
  pack(G, B) {
    const L = this.ord; L.length = 0; const put = v => { v.lay = this.layerOf(v); v.key = v.lay * 100 + (v.kid ?? (v.kid = v.boss ? 0 : 1 + [...v.ty].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 89, 7))) + v.Y * .01; L.push(v); }; for (const v of this.V.values()) put(v); this.standing(L); for (let i = 1; i < L.length; i++) { const v = L[i]; let j = i - 1; while (j >= 0 && L[j].key > v.key) { L[j + 1] = L[j]; j--; } L[j + 1] = v; }
    this.rn = 0; for (const v of L) if (v.thing && !v.B) this.still(G, v, B); else this.rows(G, v, B); this.rs = this.rn; G.pn = this.rn; this.rf = 0; while (this.rf < this.rn && this.rw[this.rf].r === 0) this.rf++;
  },
  row(G, pic, r, body, k) { const q = this.rw[this.rn]; if (this.rn >= G.PN) return 0; q.t = pic.t; q.m = pic.m; q.r = r; const o = this.rn++ * RW * 4; body.write(G.pa, o + RH * 4, k); G.pa.set(HD, o); return 1; },
        shadows(G, gl, B) {
    if (!this.rs) return; const u = G.use(G.P.shd, [G.white, G.fx.noise, G.li.t, G.pt, G.lw.t]); gl.uniform1f(u.uNt, this.nt); gl.uniform2f(u.uSun, B.sun[0], B.sun[1]); gl.uniform1f(u.uBr, (.50 + B.wet * .34)); for (let md = B.wet > .3 && this.Q > 1 ? 2 : 1; md > 0; md--) { gl.uniform1f(u.uMode, md); for (let i = this.rf; i < this.rs;) { const q = this.rw[i]; let j = i + 1; while (j < this.rs && this.rw[j].m === q.m) j++; G.bodies(u, q.m, q.t, i, j - i); i = j; } }
  },
  // ----- the ground answers -----
      // ----- coming in -----
          // ----- the lens: leans in, holds, lets go -----
      // ----- going out -----
    dying(v, dt) { const B = v.B, k = v.dead; v.dead += dt * v.dr * (v.crowd || 1); if (B.limp) { if (v.boss) { B.limp.k = sm(.42, .8, k) * .8; if (k < .42) { B.jolt = Math.max(B.jolt, .5 + k); B.sg = 1; } } else if (v.way === 'airless') B.limp.k = sm(.3, .95, k); else if (v.way === 'sink' || v.way === 'ravel' || v.way === 'ash' || v.way === 'spark') { B.limp.k = v.way === 'sink' ? 0 : k * .25; if (v.way === 'spark') B.jolt = 1; } else if (v.way === 'crumple') B.limp.k = Math.min(1, k * 2.1); else if (v.way === 'melt') B.limp.k = k * .4; else B.jolt = 1; } if (v.way === 'burst' && k < .5 && v.dead >= .5 && this.g) this.FX.pop2(v); if (v.way === 'crumple' && !v.thud && k > .3) { v.thud = 1; if (this.g) { const p = this.foot(v); this.FX.foot(p.x, p.y + p.s * .1, this.air().st, 1 + B.R.d.wt, this.layerOf(v)); this.kick(1 + B.R.d.wt * 3); } } if (v.dead >= 1) this.V.delete(v.id); },
});
Object.assign(Fx.prototype, {
  // a foot coming down
  foot(x, y, st, k, l = LG) { const U = this.U; if (st === 'wet') { const c = [.62, .84, .84]; this.ev(.5, p => this.ring(LG, x, y, U * (.12 + p * .42) * (.7 + k * .4), c, (1 - p) * .75, .82, .08, .3, .36)); for (let i = this.n(2 + k * 3); i-- > 0;) this.p({ x: x + rnd(-4, 4), y, vx: rnd(-55, 55) * k, vy: -rnd(50, 130) * (.6 + k * .4), g: 620, m: rnd(.25, .4), s: rnd(3, 5.5), s1: 2, cell: A.DROP, c, k: .9, l, fl: y + 3 }); } else { const c = st === 'ash' ? [.34, .27, .25] : st === 'moss' ? [.3, .3, .28] : [.62, .5, .37]; this.puffs(x, y, 1 + k * .8, 26 * k, U * .3 * (.6 + k * .5), c, .42, { l, up: 5 }); if (st === 'ash' && Math.random() < .5) this.embers(x, y, 1, 50, LC.fire, .7, l); } },
  spray(x, y, st, k) { if (st === 'wet') { const c = [.72, .92, .92]; for (let i = this.n(5); i-- > 0;) this.p({ x: x + rnd(-10, 10), y, vx: rnd(-60, 60), vy: -rnd(140, 330) * k, g: 700, m: rnd(.4, .7), s: rnd(4, 9), s1: 2, cell: A.DROP, c, k: 1, l: LF, fl: y + 6 }); this.puffs(x, y, 1, 50, this.U * .6, [.55, .72, .72], .4); } else { this.puffs(x, y, 2, 70, this.U * .7, st === 'ash' ? [.32, .24, .22] : st === 'moss' ? [.3, .3, .26] : [.6, .48, .35], .55); this.chunks(x, y, 2, 260 * k, [4, 7, 10], this.U * .3); } },
  // how a great one arrives
  arrive(v, k, p, z = 1) { const f = this.f, U = this.U, S = p.S, y = p.y + p.s * .1, st = f.air().st, c = LC[v.elt] || LC.void; if (k === 'rise') { this.mark(D.FOAM, p.x, y, S * .62, [.55, .8, .82], 2.6, { m: M.FROST, dark: .55, heat: .5, sp: 1.6, gr: 1 }); if (z === 1) this.mark(D.CRACK, p.x, y, S * .55, c, 6, { heat: 1.2, dark: .9, sp: 1.6, cool: 2 }); for (let i = 0; i < 5; i++) this.after(i * .24, () => { this.shock(p.x, y, S * (.55 + i * .1), st === 'wet' ? [.5, .8, .82] : [.8, .7, .55], .6, .6, .07, .5); for (let j = 0; j < 3; j++) this.spray(p.x + rnd(-.42, .42) * S, y + rnd(-6, 6), st, .8 * z); }); this.lum(p.x, y - S * .3, S, c, .7 * z, 1.4); } else if (k === 'ignite') { this.mark(D.SIGIL, p.x, y, S * .5, c, 3, { heat: 3, dark: .7, sp: .8, cool: 1.2, vr: .4 }); for (let i = 0; i < 9; i++) { const X = p.x + (i - 4) * S * .085, F = i & 1, h = S * rnd(.6, 1.05); this.ev(1.5, q => { const g = Math.sin(Math.min(1, q * 1.15) * 3.14); this.book(i & 1 ? 1 : LG, M.FLAME, X, y - h * g * .42, S * .3, h * g + 2, (f.t * 34 + i * 7) % 35, c, g, 1.2, .25, F); }, rnd(.2)); } this.lum(p.x, y - S * .4, S * 1.3, c, 1.2, 1.7); } else if (k === 'descend') { this.ev(1.5, q => { const e = 1 - Math.pow(1 - sm(0, .85, q), 2); this.spr(LG, A.GLOW, p.x, y, S * (.3 + e * .8), S * (.1 + e * .24), 0, [.004, .01, .016], 1, e, 1); this.light(p.x, y - S * .5, S, c, .6 * e); }); for (let i = 0; i < 3; i++) this.after(.8 + i * .22, () => { this.shock(p.x, y, S * .8, [.6, .5, .7], .5, .4, .1, .6); this.puffs(p.x, y, 6, 220, U * .9, [.34, .3, .36], .45); }); } else { for (let i = 0; i < 3; i++) this.after(.35 + i * .55, () => { f.kick(6 + i * 4); this.shock(p.x, lerp(f.geo.top + 8, y, (i + 1) / 3), S * (.3 + i * .2), [.8, .75, .6], .5, .8, .09, 1); }); this.lum(p.x, y - S * .4, S * 1.2, c, .7, 1.8); } },
  // and of leaving
  ends(v, p) {
    const f = this.f, U = this.U, S = p.S, y = p.y + p.s * .1, x = p.x, st = f.air().st, h = y - S * .45; switch (v.way) {
      case 'sink': for (let i = 0; i < 5; i++) this.after(i * .3, () => { this.shock(x, y, S * (.45 + i * .05), [.55, .82, .82], .6, .6, .07, .3); this.spray(x + rnd(-.3, .3) * S, y, 'wet', .5); }); this.ev(2.2, q => { const o = f.place(v), Y = Math.min(y - 4, o.y - S * (.45 - o.sink)); const X = x - S * .24 * f.face(v); this.spr(LF, A.GLOW, X, Y, S * .5, S * .5, 0, LAMP, .8 * (1 - sm(.75, 1, q)), 1, 1); this.light(X, Y, S, LAMP, .8 * (1 - q)); }); break;
      case 'ravel': for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + rnd(.3), q = new Float32Array(24), sw = rnd(9); this.ev(1.3, (k, t) => { const e = eo(k); for (let j = 0; j < 12; j++) { const u = j / 11, r = S * (.1 + e * .85 * u); q[j * 2] = x + Math.cos(a + u * 1.6 + t) * r; q[j * 2 + 1] = h - S * .2 * e + Math.sin(a + u * 1.6 + t) * r * .7; } this.strip(LF, q, u => 2.6 * (1 - u * .6), u => (1 - k) * Math.min(1, u * 5), [.86, .7, 1], M.BOLT, 1, 9, 0); }, i * .05); } this.motes(x, h, 18, S * 1.3, LC.void); break;
      case 'airless': this.ev(1.5, q => { for (const s of [-1, 1]) if (Math.random() < .8 - q * .6) this.p({ x: x + s * S * .2, y: h - S * .3, vx: s * rnd(40, 130), vy: rnd(-90, 10), dr: 2.4, m: rnd(.4, .8), s: rnd(8, 18), s1: 26, cell: A.FOG + (Math.random() * 4 | 0), over: .5, c: [.75, .92, .92], k: 1, a: .5, fade: 1, mist: 1, l: LF }); if (Math.random() < .7) this.p({ x: x + rnd(-.2, .2) * S, y: h, vy: rnd(-150, -60), m: rnd(.7, 1.2), s: rnd(6, 14), s1: 10, cell: A.BUBBLE, c: [.75, 1, 1], k: 1.1, wb: 14 }); }); this.after(1.35, () => { f.kick(8); this.foot(x, y, st, 2.2, LF); this.puffs(x, y, 5, 160, S * .4, [.4, .42, .4], .4); }); break;
      case 'spark': { const sd = rnd(1); this.ev(.95, (q, t) => { const n = Math.floor(t * 22); for (let i = 0; i < 3; i++) this.bolt(LF, x + (i - 1) * S * .16, h - S * .35, x + Math.cos(n * 2.1 + i * 2) * S * .5, h + Math.sin(n * 1.7 + i) * S * .4, 4.5, LC.light, (1 - q) * 1.1, (sd + n * .17 + i * .3) % 1, .22, 1); this.light(x, h, S, LC.light, (n & 1 ? .5 : 1) * (1 - q)); }); this.after(.7, () => { this.flash(x, h, S * .6, LC.light, 1, .2, A.STAR); this.sparks(x, h, 26, 460, LC.light); }); break; }
      case 'ash': this.ev(1.7, q => { const Y = lerp(y, y - S * .9, q); for (let i = 0; i < 2; i++) this.book(v.lay || LF, M.FLAME, x + (i ? .13 : -.12) * S, Y - S * .1, S * .28, S * .36, (f.t * 34 + i * 13) % 35, LC.fire, Math.sin(q * 3.1) * .8, 1.1, .3, i); if (Math.random() < .9) this.embers(x + rnd(-.28, .28) * S, Y, 1, 90, LC.fire, 1.1); if (Math.random() < .5) this.p({ x: x + rnd(-.3, .3) * S, y: Y, vx: rnd(10, 50), vy: rnd(-90, -30), m: rnd(.9, 1.6), s: rnd(7, 13), cell: A.ASH, c: [.5, .44, .4], k: 1, r: rnd(6), vr: rnd(-3, 3), wb: 16, over: .6 }); this.light(x, Y, S, LC.fire, .8 * (1 - q)); }); break;
      case 'spill': this.after(.45, () => { f.kick(9); this.shock(x, y, S * .9, LC.gold, .7, 1, .05, .8); this.foot(x, y, st, 2, LF); }); this.after(.95, () => this.shock(x, y, S * .6, LC.gold, .6, .6, .05, .3)); for (let i = this.n(14); i-- > 0;) this.p({ x, y: h, vx: rnd(-180, 180), vy: rnd(-260, -90), g: 300, dr: 1.4, m: rnd(1, 1.7), s: rnd(9, 15), s1: 8, cell: A.ASH, c: [1, .92, .74], k: 1.2, over: .8, r: rnd(6), vr: rnd(-6, 6), wb: 20, fl: y + rnd(12) }); break;
    }
  },
  // a swollen thing gives way
  pop2(v) { const o = this.f.place(v), S = o.S, x = o.p.x, y = o.y - S * .42, g = v.ty === 'bloater' ? [.72, .95, .25] : v.ty === 'eels' ? [.38, .62, .48] : [1, .45, .2], l = v.lay || LF, F = Math.random() < .5; this.ev(.42, p => this.book(LF, M.SMOKE, x, y - p * S * .1, S * (.7 + p * .5), S * (.6 + p * .4), 6 + p * 28, g, (1 - p) * .85, .5, .8, F)); this.shock(x, o.y, S * .7, g, .3, .7, .1, .7); for (let i = this.n(16); i-- > 0;) { const a = rnd(TAU), s = S * rnd(1.2, 3.4); this.p({ x: x + Math.cos(a) * S * .16, y: y + Math.sin(a) * S * .14, vx: Math.cos(a) * s, vy: Math.sin(a) * s * .7 - S * .9, g: 900, m: rnd(.4, .75), s: rnd(6, 13), s1: 4, cell: i % 3 ? A.DROP : A.BEAD, over: .6, c: i % 3 ? g : [.5, .52, .4], k: 1, fl: o.y + rnd(-6, 12) }); } this.chunks(x, y, 6, S * 2.6, [10, 7, 9], S * .17); this.mark(D.ROT, x, o.y, S * .42, g, 2.6, { heat: .8, dark: .7, sp: 6, cool: 1.6 }); },
});
Object.assign(Field.prototype, {
  unseen(v) { return !!this.g && !this.g.T.has('mon/' + v.ty) && !ART.m.get('mon/' + v.ty)?.bad && performance.now() - (v.born || 0) < 4000; },
  slowArt(ty) { for (const v of this.V.values()) if (v.ty === ty && this.unseen(v)) return true; return false; },
  alive(v, dt) {
    /* the way there may begin on the square he is already on: that one is behind him, moving or not */ while (v.wp && !v.dead && Math.hypot(v.wp[0][1] - v.X, v.wp[0][0] - v.Y) < .05) { v.wp.shift(); if (!v.wp.length) v.wp = null; }
    const B = v.B, d = B.R.d, tx = v.wp ? v.wp[0][1] : v.c + (v.w - 1) / 2, ty = v.wp ? v.wp[0][0] : v.y + v.h - 1, dx = tx - v.X, dy = ty - v.Y, D = Math.hypot(dx, dy), still = v.dead || v.frz; let go = 0;
    if (D > .001 && !v.dead) { const sp = v.wp ? v.wsp : d.sp * (v.lure ? .5 : 1) * (v.drag ? .75 : 1) * Math.max(1, D / 1.1); v.mv = Math.min(1, v.mv + dt * 6); go = v.shv ? Math.min(D, 14 * dt) : Math.min(D, Math.min(sp * v.mv, v.wp ? 99 : D * 9 + .25) * dt); if (v.wp && D < .3) { v.wp.shift(); if (!v.wp.length) v.wp = null; } v.X += dx / D * go; v.Y += dy / D * go; } else { v.mv = 0; v.drag = v.shv = 0; } v.stp = D;
    const face = this.face(v), sd = dt > 0 ? go / dt / 1.6 : 0, vx = (D > .001 ? dx / D : 0) * sd * face, ax = dt > 0 ? clamp((vx - v.pvx) / dt, -14, 14) * .5 : 0; v.pvx = vx; v.vx = lerp(v.vx, vx, Math.min(1, dt * 10));
    v.in = this.unseen(v) ? 0 : Math.min(1, v.in + dt * (v.boss ? (this.cm ? 1.6 : .62) : v.risen ? 1.05 : 2.5)); if (v.boss) this.arriving(v, dt);
    v.hit *= Math.pow(.0009, dt); v.kb *= Math.pow(.0012, dt); v.shp += (v.hp - v.shp) * (1 - Math.pow(.02, dt));
    const a = v.ax, w = v.st || {}; v.burn = +!!w.burn; v.pois = +!!w.poison; v.shk = +!!w.shock; v.hex = +!!w.exposed; v.bleed = +!!w.bleed; v.frz = (w.chill || 0) >= 3 && !v.me ? 1 : 0; const q = Math.min(1, this.rdt * 6); a[0] += ((v.frz && !v.boss ? 1 : v.frz ? .6 : 0) - a[0]) * q; a[1] += ((v.burn || 0) - a[1]) * q; a[2] += ((v.pois || 0) - a[2]) * q; a[3] += ((v.shk || 0) - a[3]) * q; a[4] += ((v.hex || 0) - a[4]) * q; a[5] += ((v.bleed || 0) - a[5]) * q;
    const E = this.en || (this.en = {}); E.spd = still || v.drag ? 0 : v.walkIn ? 1.1 : sd; E.ax = ax; E.lean = v.drag ? -.3 * face : clamp(vx * .1, -.14, .14); E.chg = v.chg ? 1 : 0; E.stg = v.stg; E.frz = v.frz && !v.dead || v.hold > 0; E.calm = this.cm; E.T = this.t; E.heat = 0; E.haul = 0; E.dir = Math.abs(dx) > .05 ? Math.sign(dx) * face : 1; this.posed(v, E); this.dozing(v, E, dt); if (v.boss && E.chg && d.way === 'gavel') { E.hold = 1; E.shake = 1; } B.run(Math.min(dt, .034), v, E); v.lunge = B.m > .5 ? 1 : 0; if (B.step && this.g && !v.dead) this.footfall(v);
    if (v.dead) this.dying(v, dt);
  },
  wind(v, e, at) { v.B.strike(e.big ? e.k : e.rng && v.B.R.d.way !== 'shoot' ? 'cast' : '', at); if (this.g) this.glint(v); },
  knock(v, e) { const p = this.foot(v), k = e.ty === 'dot' ? .12 : e.crit ? 1 : .5; if (v.frz) return; const from = this.lastFrom && this.t - this.lastFrom.t < .25 ? this.lastFrom : null, dx = from ? clamp((p.x - from.x) / this.geo.cw, -1, 1) : clamp((p.x - this.hand().x) / this.W * 2.4, -1, 1), n = this.t - (v.kt || 0) < .09 ? .35 : 1; v.kt = this.t; v.kx = dx; v.B.hit(dx || .2, -1, k * n * (v.boss ? .45 : 1), this.face(v)); },
  place(v) {
    const o = v.o || (v.o = { p: null, S: 0, y: 0, sx: 1, sy: 1, br: 1, fr: -1, sink: 0 }); if (o.fr === this.fr) return o; o.fr = this.fr; const B = v.B, p = o.p = this.foot(v), wt = B.R.d.wt, e = eo(v.in), lg = B.lg * (this.cm ? .4 : 1); o.S = p.S * (v.boss ? 1 : v.sz) * (1 + lg * (v.boss ? .035 : .07)); { const g = lg * (lg < 0 && !v.boss ? (v.me ? 2 : 1.5) : 1) * p.s * (v.boss ? .22 : v.ty === 'hound' || v.ty === 'skitter' ? .62 : .42), a = v.ld, b = v.kd, z = b ? (v.dead ? (v.sl || 0) * eo(Math.min(1, v.dead * 2.4)) : v.kb || 0) * p.s : 0; p.x += (a ? g * a[0] : 0) + (b ? z * b[0] : 0); o.y = p.y + p.s * .1 + (a ? g * a[1] * .8 : g) + (b ? z * b[1] * .75 : 0); } o.sx = B.sx; o.sy = B.sy; o.br = v.frz || this.cm || v.dead ? 0 : 1; o.sink = 0; o.al = 1; o.dis = 0; o.haze = 0; o.melt = 0;
    this.lying(v, o); if (v.in < 1 && !v.dead) { if (v.boss) { const k = ENTER[v.ty] || 'rise'; if (k === 'rise') o.sink = (1 - sm(0, .82, v.in)) * 1.02; else if (k === 'descend') { o.y -= Math.pow(1 - sm(0, .85, v.in), 2) * this.H * .62; } else if (k === 'stomp') { const q = sm(0, .86, v.in), z = .46 + .54 * q; o.S *= z; o.y = lerp(this.geo.top + 4, o.y, q * q * .4 + q * .6); o.haze = (1 - q) * .75; } else { o.dis = 1 - sm(.08, .8, v.in); } } else { o.sink = (1 - e) * .95; o.sy *= 1 + Math.sin(e * 3.14) * .07; } }
    if (v.dead) { const k = v.dead, w = v.way; if (w === 'scatter' || w === 'shatter' || w === 'spill') { o.dis = sm(.55, 1, k); o.sink = sm(.6, 1, k) * .05; } else if (w === 'sink') { o.sink = sm(.12, .95, k) * 1.0; o.sx *= 1 - k * .05; } else if (w === 'ravel') { o.y -= sm(.2, 1, k) * o.S * .22; o.sx *= 1 - sm(.3, 1, k) * .35; o.dis = sm(.15, .95, k); } else if (w === 'spark') { o.sx *= 1 + Math.sin(k * 70) * .03; o.dis = sm(.3, .95, k); } else if (w === 'ash') { o.dis = sm(.12, .98, k); } else if (w === 'melt') { o.melt = sm(0, .8, k); o.dis = sm(.5, 1, k); o.sink = sm(.7, 1, k) * .04; } else if (w === 'burst') { const q = Math.min(1, k * 2); o.sx *= 1 + q * q * .24; o.sy *= 1 + q * q * .16; o.al = k > .5 ? 0 : 1; } else if (v.boss) { const s = SINKS[v.ty]; o.sink = sm(.62, 1, k) * (s ? .8 : .12); o.dis = s ? sm(.84, 1, k) : sm(.58, .97, k); if (!s) o.melt = sm(.6, 1, k) * .55; } else { const q = v.flat ? sm(0, .14, k) : sm(.12, .6, k); o.sy *= 1 - q * (v.flat ? .72 : .3); if (v.flat) o.sx *= 1 + q * .35; o.sink = sm(.55, 1, k) * .3; o.dis = sm(.6, 1, k); } }
    return o;
  },
  rows(G, v, B) {
    const o = this.place(v); if (o.al <= 0 || v.in <= 0) return; const Y = v.B, m = Y.m, xf = Y.R.d.xf, f = clamp((m - (xf ? xf[0] : .34)) / (xf ? xf[1] : .3), 0, 1), A0 = f < 1 ? this.look(G, v.ty, 0) : null, A1 = f > 0 ? this.look(G, v.ty, 1) : null; if (!A0 && !A1) { const z = this.look(G, v.ty, 0); if (!z) return; return this.head2(G, v, B, o, z, 0, 1); }
    const s = Y.mt, t = Y.R.d.t; if (this.g && !this.cm && s > t[0] && s < t[0] + t[1] + .05 && Y.gh && this.Q > 0) { const z = A1 || A0, oo = this.rn * RW * 4; if (Y.ghk === (A1 ? 1 : 0) && this.head2(G, v, B, o, z, Y.ghk, .26)) { G.pa.set(Y.gh, oo + RH * 4); G.pa[oo + 36] = 1; G.pa[oo + 37] = .95; G.pa[oo + 38] = .85; G.pa[oo + 39] = .45; } }
    if (A0) this.head2(G, v, B, o, A0, 0, A1 ? 1 - sm(.55, 1, f) : 1); if (A1) { const i = this.rn; this.head2(G, v, B, o, A1, 1, A0 ? sm(0, .5, f) : 1); if (this.rn > i) { (Y.gh || (Y.gh = new Float32Array(MAXB * 8))).set(G.pa.subarray(i * RW * 4 + RH * 4, i * RW * 4 + RH * 4 + MAXB * 8)); Y.ghk = 1; } } else Y.ghk = -1; if (v.me) this.lantern(G, v);
  },
  head2(G, v, B, o, pic, k, al) {
    let t = v.tn; const h = HD, S = o.S * pic.k, a = v.ax, am = v.boss ? .45 : 1, st = v.stg ? .85 : 1, sp = v.tint, fly = v.B.R.d.gait === 'float' || v.B.R.d.gait === 'flap', fk = this.fogK || 0;
    h[0] = o.p.x; h[1] = o.y; h[2] = S; h[3] = o.sink; h[4] = v.boss ? .4 : 1; h[5] = Math.log2(pic.t.w / (v.boss ? 170 : 62)); h[6] = this.face(v); if (v.ally) { const w = v.me ? 1.12 : 1.04; t = t.map(q => q * w); } h[7] = v.ph; h[8] = o.sx; h[9] = o.sy; h[10] = v.boss ? 0 : v.vx * .03; h[11] = v.frz || v.B.bits ? 0 : this.cm ? .3 : v.boss ? .7 : 1; h[12] = a[0] * am; h[13] = a[1] * am; h[14] = a[2] * am; h[15] = a[3] * am; h[16] = a[4] * am; h[17] = a[5] * am; h[18] = (.97 + (v.boss ? 0 : (vy0(this, v) - 3) * .022)) * (1 - (v.slk || 0) * .16) * (v.boss ? 1 - .16 * clamp(-Math.sin(v.fa || 0), 0, 1) : 1) * (this.act === v.id ? 1.2 : 1); h[19] = o.al * al * (1 - (v.fd || 0));
    const oc = v.boss ? (v.stg ? LC.gold : LC[v.elt]) : v.ally ? v.me ? LC.gold : LC.mint : RL[v.r], oa = v.dead ? 0 : v.ally ? v.me ? .34 : .3 : v.boss ? (v.chg ? 1.2 + Math.sin(this.t * 14) * .4 : v.stg ? .8 : 0) : v.r === 2 ? .95 : v.r === 1 ? .55 : 0, dc = v.dead ? v.dc || LC.white : v.boss ? LC[v.elt] : [.4, .75, .72]; h[20] = oc[0]; h[21] = oc[1]; h[22] = oc[2]; h[23] = oa; h[24] = dc[0]; h[25] = dc[1]; h[26] = dc[2]; h[27] = o.dis;
    // distance: far rows sit back in the air of the place
    const vy = v.Y + this.off, far = v.boss ? 0 : clamp(1 - vy / (ROWS - 1), 0, 1); h[28] = B.fog[0]; h[29] = B.fog[1]; h[30] = B.fog[2]; h[31] = Math.min(.8, (v.boss ? .02 : .04 + far * far * .17) + o.haze + fk * (v.boss ? .22 : .12 + far * .5) + (vy < 0 ? Math.min(.62, .16 - vy * .22) : 0) + (v.slk || 0) * .03); const bt = B.tint || (B.tint = B.fog.map(q => lerp(1, q / (.3 * B.fog[0] + .55 * B.fog[1] + .15 * B.fog[2]), .1))); if (v.slk > .02 && !v.boss) { /* asleep: a cold thin edge that comes and goes with his breath; whoever carries something wears its colour */ const c = v.r ? RL[v.r] : SLEEPC, q = this.cm ? .5 : .5 + .5 * Math.sin(this.t * 1.25 + v.ph); h[20] = c[0]; h[21] = c[1]; h[22] = c[2]; h[23] = lerp(h[23], (v.r ? .8 : .62) + .22 * q, v.slk); } h[32] = t[0] * st * bt[0]; h[33] = t[1] * st * bt[1]; h[34] = t[2] * st * bt[2]; if (sp) { h[32] *= sp[0]; h[33] *= sp[1]; h[34] *= sp[2]; } h[35] = .94;
    const hc = v.hc || LC.white, ht = this.cm ? v.hit * .3 : v.hit * v.hit * (v.boss ? HITB : HITL)[v.hz || 1]; h[36] = hc[0]; h[37] = hc[1]; h[38] = hc[2]; h[39] = ht; h[40] = o.sink > .001 || v.dead ? 1 : 0; h[41] = o.melt; h[42] = fly || v.B.bits ? 0 : B.imm * (v.boss ? .55 : 1); h[44] = v.B.turn + (v.B.R.disc ? v.B.R.disc[k].off : 0); h[43] = v.B.bits ? S * (G.w / G.W) : 0; this.lampOn(v, h); return this.row(G, pic, v.lay, v.B, k);
  },
  grounds(v, l, a) {
    const X = this.FX, o = this.place(v), S = o.S * (v.boss ? 1 : 1.06), R = v.B.R, fl = R.d.gait === 'float' || R.d.gait === 'flap', t = this.tp, k = a * (1 - Math.min(1, o.sink * 1.2)) * (v.B.bits ? .4 : 1), gy = v.boss && v.in < 1 && ENTER[v.ty] === 'descend' ? o.p.y + o.p.s * .1 : o.y; const w = v.boss ? .92 : R.d.wt > .6 ? .95 : .78; X.spr(LG, A.GLOW, o.p.x + S * .05, gy + S * .01, S * w * XR, S * w * .42, 0, [.016, .043, .066], 1, k * (fl ? .5 : .8), 1); if (!fl) X.spr(LG, A.GLOW, o.p.x, gy, S * w * .72, S * w * .2, 0, [.010, .028, .044], 1, k * .9, 1);
    if (v.in > .5 && !v.dead) for (const i of R.feet) { v.B.tip(i, 1, t); const ry = Math.max(.79, lerp(R.S[0].y[i] + Math.sin(R.S[0].a[i]) * R.S[0].l[i], R.S[1].y[i] + Math.sin(R.S[1].a[i]) * R.S[1].l[i], clamp(v.B.m, 0, 1))), up = clamp((ry - t[1]) * 9, 0, 1), z = S * (.13 + R.r[i] * .9) * (1 - up * .3); this.scr(v, t[0], ry, t); X.spr(LG, A.GLOW, t[0], t[1], z * 1.7, z * .6, 0, [.008, .022, .036], 1, k * (1 - up * .65), 1); }
    const B = this.air(); if (B.st === 'wet' && !fl && !v.dead && v.in > .3) { const q = (this.t * .42 + v.ph) % 1; X.ring(LG, o.p.x, gy, S * (.32 + q * .3), [.42, .62, .62], (1 - q) * .22 * k, .86, .035, .2, .34); if (o.sink > .02) X.ring(l, o.p.x, gy, S * .5, [.7, .9, .9], .8, .8, .09, .5, .32); }
  },
  footfall(v) { const X = this.FX, R = v.B.R, st = this.air().st, t = this.tp, i = R.feet.length ? R.feet[Math.floor(v.B.wp / Math.PI) % R.feet.length] : -1; if (i < 0) return; const S1 = R.S[0]; this.scr(v, v.B.x[i], S1.y[i] + Math.sin(S1.a[i]) * S1.l[i], t); X.foot(t[0], t[1], st, .5 + R.d.wt * (v.boss ? 2 : 1), this.layerOf(v)); if (R.d.wt > .7) this.kick(1.6 + (v.boss ? 5 : 0)); },
  glint(v) { const e = EYES[v.ty], X = this.FX; if (v.boss) { const p = this.part(v, v.B.R.d.eye ?? (2 < v.B.R.n ? 2 : 0), .5, this.tp), x = p[0], y = p[1], S = this.place(v).S; X.ev(.4, q => { X.spr(LF, A.ANA, x, y, S * .5, S * .06, 0, LC[v.elt], 1.1, Math.sin(q * 3.14)); }); return; } if (!e) return; X.ev(.2, q => { if (v.dead) return; const o = this.place(v), S = o.S * 1.06, z = S * .2 * Math.sin(q * 3.14); X.spr(LF, A.FLARE, o.p.x + e[0] * this.face(v) * S, o.y - e[1] * S, z, z, .5, LC.white, 1.3, 1); }); },
  glows(v, l, a) {
    const X = this.FX, d = v.B.R.d, o = this.place(v), S = o.S, t = this.tp, B = v.B; if (d.gl && !v.frz) for (let j = 0; j < d.gl.length; j++) { const g = d.gl[j], c = LC[g[2]]; if (g[0] >= B.R.n) continue; this.part(v, g[0], g[1], t); const f = (.74 + .16 * Math.sin(this.t * 2.3 + v.ph + j * 2) + .1 * Math.sin(this.t * (7.3 + j) + v.ph)) * (1 + Math.max(0, B.m) * .5 + (v.chg ? .7 : 0)) * a * (1 - o.dis), z = S * g[3]; X.spr(l, A.GLOW, t[0], t[1], z * 1.7, z * 1.7, 0, c, .3 * g[4] * f, 1); if (j < 2) X.light(t[0], t[1] + z * .4, z * 2.6, c, .32 * g[4] * f); }
    // his ropes go on up, out of sight, until they are cut
    if (v.ty === 'b_harbour' && !(v.dead > .15)) for (let i = 0; i < ROPES.length; i++) { this.scr(v, lerp(ROPES[i], ROPEB[i], clamp(B.m, 0, 1)) + (B.tx + B.ox) * .25, .055, t); const q = this.rope || (this.rope = new Float32Array(6)), x = t[0], w = Math.sin(this.t * .9 + i) * 2; q[0] = x; q[1] = t[1]; q[2] = x + w; q[3] = t[1] * .5 - 8; q[4] = x + (i - 6) * 1.5; q[5] = -24; if (t[1] > -8) X.strip(LG, q, () => S * .0062, () => 1, [.42, .32, .20], M.TENDRIL, -.95, i * .1, .1); }
    if (v.boss && BLIFE[v.ty] && v.in > .4) { BLIFE[v.ty].call(this, v, X, o, S, a, this.ddt || 0, l); if (B.stomp) { this.stomped(v, B.stomp - 1); B.stomp = 0; } }
    const T = d.t, m = B.mt; if (d.tr && B.at >= 0 && B.kind !== 'haul' && m > T[0] - .03 && m < T[0] + T[1] + .12 && !this.cm) { const q = this.trp || (this.trp = new Float32Array(48)), pt = B.trail; for (let i = 0; i < B.tn; i++) { this.scr(v, pt[i * 2], pt[i * 2 + 1], t); q[i * 2] = t[0]; q[i * 2 + 1] = t[1]; } if (B.tn > 2) X.strip(l, q.subarray(0, B.tn * 2), u => S * .075 * Math.sin(u * 2.9 + .1), () => 1, LC.phys, M.SLASH, clamp((m - T[0] - T[1]) * 7, 0, 1), v.ph * .1, .1); }
  },
  enter(v) { const p = this.foot(v), k = ENTER[v.ty] || 'rise'; v.ent = k; v.beat = 0; this.shake = Math.max(this.shake, 5); if (this.g) this.FX.arrive(v, k, p); if (this.cm) v.in = .5; },
  arriving(v, dt) { if (v.dead) return; const X = this.FX, k = v.ent, p = this.foot(v), U = this.geo.cw, y = p.y + p.s * .1; v.walkIn = k === 'stomp' && v.in < .82; if (v.in < 1 && this.g && !this.cm) { if (k === 'rise') { this.shake = Math.max(this.shake, 3.2 * (1 - v.in)); if (Math.random() < dt * 26) X.spray(p.x + rnd(-.5, .5) * p.S * .8, y + rnd(-4, 8), this.air().st, 1); } else if (k === 'ignite' && Math.random() < dt * 40) { X.embers(p.x + rnd(-.3, .3) * p.S, y - rnd(p.S * .8 * v.in), 1, 90, LC.fire, 1.3); } else if (k === 'descend' && Math.random() < dt * 30) X.motes(p.x + rnd(-.4, .4) * p.S, y - rnd(p.S), 1, 60, LC.void); } if (v.in > .84 && !v.roar) { v.roar = 1; v.B.strike('cast'); this.kick(this.cm ? 3 : 13); if (this.g) { const c = LC[v.elt], h = y - p.S * .5; X.after(.3, () => { X.shock(p.x, y, p.S * .95, c, .7, .8, .07, 1.6); X.warp(p.x, h, p.S, .5, .3, .5); }); } } },
  focus(v, z, d) { if (this.cm) return; const p = this.foot(v), f = this.foc; f.tx = p.x; f.ty = v.boss ? p.y - p.S * .5 : p.y - p.S * .4; f.tz = z; f.t = d; },
  lens(dt) { const f = this.foc, W = this.W, H = this.H; if (!f.x) { f.x = W / 2; f.y = H * .45; } f.t -= dt; const on = f.t > 0, k = 1 - Math.pow(on ? .02 : .08, dt), tz = on ? f.tz : this.bk > .5 ? 1.0 : 1; f.z += (tz - f.z) * k; if (on) { f.x += (f.tx - f.x) * k; f.y += (f.ty - f.y) * k; } else if (Math.abs(f.z - 1) < .004) { f.z = 1; f.x = W / 2; f.y = H * .45; } },
  fell2(v, e) { const B = v.B, d = B.R.d; v.way = v.boss ? 'boss' : v.drown ? 'sink' : v.flat ? 'crumple' : v.frz ? 'shatter' : d.die; const f = this.face(v), dx = v.kx || rnd(-.5, .5), pow = v.hc && v.hit > .8 ? 1.15 : .9; if (v.way === 'scatter' || v.way === 'shatter' || v.way === 'spill') B.scatter(dx, v.way === 'shatter' ? 1.25 : v.way === 'spill' ? .8 : pow, f); else B.limp = { k: 0, s: (dx * f >= 0 ? 1 : -1) }; v.dr = v.boss ? .42 : v.way === 'burst' ? 2.6 : v.way === 'melt' ? 1 : v.way === 'shatter' ? 1.3 : .95; v.crowd = this.V.size > 22 ? 1.4 : 1; if (this.cm) v.dr *= 1.6; },
});

// ================= overlay: numbers, bars, labels, banners =================
const FN = '"Gravetide Text",sans-serif', FG = '"Gravetide Display","Gravetide Text",serif';
// rendered once per style and string, then stamped; keeps a screen full of numbers cheap
const Glyph = {
  m: new Map(), S: new Map(), clear() { this.m.clear(); this.S.clear(); },
  // style: top colour, bottom colour, edge, glow
  st: { fire: ['#fff0c4', '#ff6a2a', '#3a0d06', '#ff5a1e'], cold: ['#ffffff', '#5fd0ff', '#06283c', '#3fb8ff'], light: ['#fffbe0', '#ffcf3a', '#3a2604', '#ffc22e'], phys: ['#ffffff', '#e2c79c', '#1c1712', '#a58a60'], void: ['#f6e8ff', '#a463ff', '#1c0838', '#8a3cff'], dot: ['#f4ffd8', '#9bd63a', '#16260a', '#7cc21c'], crit: ['#ffffff', '#ffc93c', '#4a1404', '#ff8a1e'], ouch: ['#ffd9d2', '#ff4b46', '#30050a', '#ff2a2a'] },
  get(s, style, px, font = 800, face = FN) {
    const k = s + '|' + style + '|' + px + '|' + font; let g = this.m.get(k); if (g) return g; if (this.m.size > 120) this.m.clear(); const c = this.st[style] || [mix(style, '#ffffff', .55), style, '#0a1216', style], d = Math.min(2, devicePixelRatio || 1), cv = document.createElement('canvas'); let x = cv.getContext('2d'); const f = `${font} ${px}px ${face}`; x.font = f; const w = x.measureText(s).width, p = Math.ceil(px * .42); cv.width = Math.ceil((w + p * 2) * d); cv.height = Math.ceil((px * 1.15 + p * 2) * d); x.scale(d, d); x.font = f; x.lineJoin = 'round'; const y = p + px * .86;
// flat colour on a soft shadow: no outline, no gradient
    x.shadowColor = 'rgba(2,5,7,.95)'; x.shadowBlur = px * .3 * d; x.shadowOffsetY = px * .05 * d; x.strokeStyle = 'rgba(3,7,9,.5)'; x.lineWidth = Math.max(1.5, px * .085); x.strokeText(s, p, y); x.shadowColor = 'transparent'; x.fillStyle = mix(c[0], c[1], this.st[style] ? .42 : .55); x.fillText(s, p, y); cv._s = s; g = { cv, w: w + p * 2, h: px * 1.15 + p * 2, tw: w }; this.m.set(k, g); return g;
  },
  // damage numbers change all the time, so they are set from a strip of digits drawn once per style: a row of glow, a row of edge, a row of face
  CH: '0123456789.km-',
  strip(style, px) {
    const k = style + px; let g = this.S.get(k); if (g) return g; if (this.S.size > 40) this.S.clear(); const c = this.st[style] || [mix(style, '#ffffff', .55), style, '#0a1216', style], d = Math.min(2, devicePixelRatio || 1), cv = document.createElement('canvas'), f = `800 ${px}px ${FN}`, p = Math.ceil(px * .42), h = Math.ceil((px * 1.15 + p * 2) * d) / d, X = {}; let x = cv.getContext('2d'), at = 0; x.font = f; for (const q of this.CH) { const a = x.measureText(q).width; X[q] = [at, a]; at += Math.ceil((a + p * 2) * d) / d; } cv.width = Math.ceil(at * d); cv.height = Math.ceil(h * d * 3); x = cv.getContext('2d'); x.scale(d, d); x.font = f; x.lineJoin = 'round'; x.strokeStyle = 'rgba(3,7,9,.55)'; x.lineWidth = Math.max(1.5, px * .085); const y = p + px * .86;
    for (const q of this.CH) { const l = X[q][0]; x.save(); x.beginPath(); x.rect(l, 0, X[q][1] + p * 2, h * 3); x.clip(); x.shadowColor = 'rgba(2,5,7,.95)'; x.shadowBlur = px * .3 * d; x.strokeText(q, l + p, y); x.shadowBlur = 0; x.shadowColor = 'transparent'; x.strokeText(q, l + p, y + h); x.fillStyle = mix(c[0], c[1], this.st[style] ? .42 : .55); x.fillText(q, l + p, y + h * 2); x.restore(); }
    g = { cv, X, d, p, h }; this.S.set(k, g); return g;
  },
  width(g, s) { let w = 0; for (let i = 0; i < s.length; i++) w += g.X[s[i]][1]; return w; },
  // x is the middle, y the top of the text box
  stamp(x, g, s, w, X, y, k) { const { d, p, h } = g; for (let r = 0; r < 3; r++) { let l = X - (w / 2 + p) * k; for (let i = 0; i < s.length; i++) { const q = g.X[s[i]], cw = q[1] + p * 2; x.drawImage(g.cv, q[0] * d, r * h * d, cw * d, h * d, l, y, cw * k, h * k); l += q[1] * k; } } },
};
Object.assign(Field.prototype, {
  big_() { return clamp(this.geo.cw / 52, 1, 1.45); }, // figures grow with the squares
      big(s, c, sub, k = 0) { if (this.B && this.B.s !== s && this.B.t < this.B.d - .25) { if ((this.BQ ??= []).length < 3) this.BQ.push([s, c, sub, k]); this.B.d = Math.min(this.B.d, Math.max(this.B.t + .5, 1.1)); return; } this.B = { s, c, sub, t: 0, k, d: k === 2 ? 2.1 : k === 3 ? 1.5 : 1.8 }; },
  skull(x, cx, cy, s) { const q = this.sk || (this.sk = new Path2D(IC.skull)); x.save(); x.translate(cx - 32 * s, cy - 32 * s); x.scale(s, s); x.lineWidth = 13; x.strokeStyle = 'rgba(8,16,20,.92)'; x.stroke(q); x.fillStyle = '#fff6e2'; x.fill(q, 'evenodd'); x.restore(); },
        // a soft dark breath behind words, never a box
  soft(x, cx, cy, rx, ry, a) { x.save(); x.globalAlpha = a; x.translate(cx, cy); x.scale(1, ry / rx); const g = x.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, 'rgba(3,7,9,1)'); g.addColorStop(.45, 'rgba(3,7,9,.72)'); g.addColorStop(1, 'rgba(3,7,9,0)'); x.fillStyle = g; x.fillRect(-rx, -rx, rx * 2, rx * 2); x.restore(); },
  // ----- loot -----
          });
// ================= what is thrown, and the look of a blow =================
const LAMP = [1, .60, .24];
// where the eyes sit in each picture: across from the middle, up from the feet, half the gap (in sprite heights)
const EYES = { husk: [-.03, .67, .035], hound: [-.24, .28, .03], skitter: [-.03, .30, .04], archer: [.03, .67, .022], acolyte: [.03, .58, .02], brute: [-.03, .57, .03], wisp: [0, .64, .02], crab: [-.02, .40, .04], bloater: [-.04, .64, .03], potter: [.04, .32, .022], eels: [-.29, .34, .04], stoker: [-.02, .50, .025], lamplighter: [.02, .62, .018], chorister: [-.01, .64, .025], bearer: [-.05, .57, .02], netter: [-.02, .53, .02], leech: [.03, .65, .022], whaler: [-.05, .66, .02], cart: [-.17, .34, .04], ray: [-.02, .61, .04], buoy: [.0, .57, .02], r_ferryman: [0, .54, .03], r_widow: [.03, .72, .02], r_diver: [.01, .67, .03], r_twins: [-.08, .64, .02], r_magistrate: [-.03, .64, .02], r_boy: [-.02, .30, .02] };
Object.assign(Fx.prototype, {
  crack(v) { const h = this.f.head(v), S = this.f.foot(v).S, y = h.y - S * .4, n = 5; this.ev(.42, p => { for (let i = 0; i < n; i++) { const a = i / n * TAU + v.ph; this.bolt(LF, h.x, y, h.x + Math.cos(a) * S * .33, y + Math.sin(a) * S * .38, 2.4, [.85, .97, 1], (1 - p) * 1.2, (v.ph * .13 + i * .21) % 1, .22, 1); } }); this.shards(h.x, y, 9, 300); this.flash(h.x, y, S * .35, LC.cold, .9, .14, A.STAR); },
});
Object.assign(Field.prototype, {
  // a line of light between two places: who is tied to whom
  thread(x0, y0, x1, y1, c, a, w = 2, sag = .3) { const n = 12, q = this.thq || (this.thq = new Float32Array(n * 2)), T = this.t; for (let i = 0; i < n; i++) { const u = i / (n - 1); q[i * 2] = lerp(x0, x1, u) + Math.sin(u * 9 - T * 4) * 2; q[i * 2 + 1] = lerp(y0, y1, u) + Math.sin(u * 3.14) * this.geo.cw * sag; } this.FX.strip(LF, q, () => w, u => a * (.6 + .4 * Math.sin(u * 14 - T * 6)), c, M.BOLT, 1, 9, 0); },
          // a round shield of wreck wood and iron, carried across the body; it rings when struck
  shield(X, l, x, y, S, k, hit) { const c = [.55, .8, .9], j = hit * hit, w = S * .46 * (1 + j * .12), f = this.g.fx.fore; if (f) { X.spr(l, A.GLOW, x + 3, y + 5, w * 1.5, w * 1.45, 0, [0, .01, .014], 1, .8 * Math.min(1, k), 1); X.spr(l, A.RING, x, y - j * 5, w * 1.13, w * 1.18, 0, c, .9, Math.min(1, k)); X.quad(X.g.L[l], x, y - j * 5, w, w * 1.06, Math.sin(this.t * 1.3 + x) * .03 + j * .12, .002, .752, .248, .998, [1.35, 1.5, 1.6], 1 + j, Math.min(1, k * 1.3), M.FORE, 0, 1, 0); } else X.dome(l, x, y, w * .5, w * .5, c, k * 1.1, 9); if (hit > .05) X.dome(l, x, y, w * .7, w * .7, c, hit, 1 - hit); },
      });

// ----- things thrown at you: cut from the thrower's own picture, so what flies is what was in the hand -----
// a piece of a picture inside an outline (hundredths of it). warm: keep only rope and floats, not the hands behind them
const CUTS = {}, cutOf = (name, key, pts, warm) => {
  if (CUTS[name]) return CUTS[name]; const im = ART.get(key); if (!im) return null; const W = im.naturalWidth || im.width, xs = pts.filter((_, i) => !(i & 1)), ys = pts.filter((_, i) => i & 1), x0 = Math.min(...xs) * W / 100, y0 = Math.min(...ys) * W / 100, w = Math.max(...xs) * W / 100 - x0, h = Math.max(...ys) * W / 100 - y0, cv = document.createElement('canvas'); cv.width = Math.ceil(w); cv.height = Math.ceil(h); const x = cv.getContext('2d'); x.beginPath(); for (let i = 0; i < pts.length; i += 2) x.lineTo(pts[i] * W / 100 - x0, pts[i + 1] * W / 100 - y0); x.closePath(); x.clip(); x.drawImage(im, -x0, -y0);
  if (warm) try { const d = x.getImageData(0, 0, cv.width, cv.height), q = d.data; for (let i = 0; i < q.length; i += 4) q[i + 3] *= clamp((q[i] - q[i + 2] - 40) / 45, 0, 1); x.putImageData(d, 0, 0); } catch (e) { } return CUTS[name] = cv;
};
const THROWN = { net: () => cutOf('net', 'mon/netter_a', [4, 10, 10, 6, 30, 3, 56, 3, 74, 9, 86, 17, 90, 27, 85, 36, 74, 39, 60, 38, 33, 39, 20, 31, 8, 23, 4, 17], 1), harpoon: () => cutOf('harpoon', 'mon/whaler_a', [11, 34, 11, 29, 30, 18, 33, 19, 34, 23, 48, 19, 64, 14, 64, 17, 50, 21.5, 36, 27, 37, 33, 34, 34]), pot: () => cutOf('pot', 'mon/potter', [11, 81, 13, 78, 19, 81, 23, 76, 30, 75, 38, 76, 43, 84, 42, 91, 31, 94, 21, 92, 19, 87, 11, 88]) };
const POT = () => CUTS.pot0 || (CUTS.pot0 = (() => { const cv = document.createElement('canvas'), s = 160; cv.width = cv.height = s; const x = cv.getContext('2d'); x.lineCap = 'round'; const arch = (k, c, w) => { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.moveTo(80 - 62 * k, 146); x.bezierCurveTo(80 - 66 * k, 30, 80 - 30 * k, 12, 80, 12); x.bezierCurveTo(80 + 30 * k, 12, 80 + 66 * k, 30, 80 + 62 * k, 146); x.stroke(); }; x.fillStyle = 'rgba(8,14,14,.55)'; x.beginPath(); x.moveTo(18, 146); x.bezierCurveTo(14, 30, 50, 12, 80, 12); x.bezierCurveTo(110, 12, 146, 30, 142, 146); x.fill(); for (const [dx, c, w] of [[2, '#1c120a', 9], [0, '#8a5a2c', 6], [-1, '#d9a45c', 2]]) { x.save(); x.translate(dx, dx); for (const k of [1, .72, .4, .08]) arch(k, c, w); for (let i = 0; i < 6; i++) { const y = 40 + i * 20, r = 62 * Math.min(1, .52 + i * .12); x.strokeStyle = c; x.lineWidth = w * .9; x.beginPath(); x.ellipse(80, y, r, 7, 0, 0, 3.15); x.stroke(); } x.restore(); } x.strokeStyle = '#3a2413'; x.lineWidth = 12; x.beginPath(); x.moveTo(16, 148); x.lineTo(144, 148); x.stroke(); x.strokeStyle = '#c98f4c'; x.lineWidth = 5; x.stroke(); return cv; })());
Object.assign(Field.prototype, {
  // throw a picture across the field. o: x0 y0 x1 y1, arc in cells, s0 s1 widths, r0 r1 turns, d seconds, sq how flat it ends
  toss(o) { (this.fly || (this.fly = [])).push({ t: 0, ...o }); },
  flyers(x) { const L = this.fly, U = this.geo.cw; for (let i = L.length - 1; i >= 0; i--) { const o = L[i]; o.t += this.ddt || 0; const p = o.t / o.d; if (p >= 1) { L.splice(i, 1); o.end && o.end(); continue; } if (p < 0) continue; const X = lerp(o.x0, o.x1, p), Y = lerp(o.y0, o.y1, p) - Math.sin(p * 3.14) * (o.arc || 0) * U, w = lerp(o.s0, o.s1, p), h = w * o.im.height / o.im.width * lerp(1, o.sq ?? 1, p); x.save(); x.globalAlpha = Math.min(1, p * 12); x.translate(X + (o.sway ? Math.sin(p * 9 + o.sway) * U * .22 : 0), Y); x.rotate(lerp(o.r0 || 0, o.r1 || 0, p)); if (o.flip) x.scale(1, .35 + .65 * Math.abs(Math.cos(p * o.flip))); if (o.out) x.globalAlpha *= Math.min(1, (1 - p) * 3); x.drawImage(o.im, -w / 2, -h / 2, w, h); x.restore(); } x.globalAlpha = 1; },
  // a blow with a look of its own; false hands it back to the plain ones
  foeAtk(v, e, c) {
    if (e.k === 'crush' || e.k === 'roll') return 0; const Z = this.goal(e), X = this.FX, U = this.geo.cw, W = Z.x * 2, H = Z.y, /* every one of these was drawn towards the middle of the bottom edge; now that point is the square it lands on */ o = this.place(v), S = o.S, f = this.face(v), t = this.tp, x = o.p.x, y = o.y, cm = this.cm;
    if (e.k === 'pot') { const im = THROWN.pot() || POT(), x1 = W / 2; this.toss({ im, x0: x - f * S * .2, y0: y - S * .7, x1, y1: H, arc: 1.1, s0: S * .3, s1: U * 1.25, r0: 0, r1: f * (cm ? 0 : 6.28), d: .42, end: () => { X.puffs(x1, H - 6, 4, 120, U * .6, [.5, .42, .3], .5); X.chunks(x1, H - 8, 4, 220, [10], U * .16); this.kick(5); } }); this.wait += 180; return 1; }
    if (e.k === 'net') { const im = THROWN.net(); if (!im) return 0; this.toss({ im, x0: x, y0: y - S * .8, x1: W / 2, y1: H - U * .1, arc: .9, s0: S * .8, s1: U * 3.6, r0: 0, r1: f * .5, d: .5, sq: 1.25 }); X.motes(x, y - S * .8, 5, 120, [1, .8, .45]); this.wait += 260; return 1; }
    if (e.k === 'hook') { const im = THROWN.harpoon(), x1 = W / 2, y1 = H - U * .4, x0 = x - f * S * .3, y0 = y - S * .66, d = .16, a = Math.atan2(y1 - y0, x1 - x0); v.hkT = this.t; v.ox1 = x1; if (im) this.toss({ im, x0, y0, x1, y1, s0: S * .55, s1: U * 1.9, r0: a - Math.PI + .3, r1: a - Math.PI + .3, d }); const q = new Float32Array(16); X.ev(.3, p => { const k = Math.min(1, p * .3 / d); this.part(v, 0, 1, t); for (let i = 0; i < 8; i++) { const u = i / 7; q[i * 2] = lerp(t[0], lerp(x0, x1, k), u); q[i * 2 + 1] = lerp(t[1], lerp(y0, y1, k), u) + Math.sin(u * 9 + p * 20) * 7 * Math.sin(u * 3.14) * (1 - p * .7); } X.strip(LF, q, () => U * .032, () => 1, [1.55, 1.02, .55], M.TENDRIL, -.97, .3, 1); }, 0, () => { X.sparks(x1, H - 6, 14, 340, LC.blood); X.lum(x1, H, U * 2.4, LC.blood, 1.2, .35); this.kick(8); }); return 1; }
    if (e.k === 'blow') { this.kick(18); this.flashK(LC.fire, .3); X.flash(x, y - S * .4, S * 1.2, LC.fire, 1.2, .22, A.STAR); X.boom(x, y, U * 1.5, 'fire', 1.5); X.embers(x, y - S * .5, 26, 380, LC.fire, 1.3); X.chunks(x, y - S * .4, 9, 420, [4, 7], U * .22); return 1; }
    if (v.ty === 'chorister') { this.part(v, 3, .6, t); const x0 = t[0], y0 = t[1], x1 = W / 2 + (x - W / 2) * .4; for (let i = 0; i < 4; i++) X.ev(.42, p => X.ring(LF, lerp(x0, x1, p), lerp(y0, H, p), U * (.14 + p * 1.1), LC.light, 1.1 * (1 - p * .7), .9, .05, .6, .55), i * .06); X.after(.3, () => X.lum(x1, H - 10, U * 2.4, LC.light, .9, .3)); return 1; }
    if (v.ty === 'buoy') { for (let i = 0; i < 3; i++) X.ev(.55, p => X.ring(LF, lerp(x, W / 2, p * .5), lerp(y - S * .7, H, p), U * (.3 + eo(p) * 1.7), LC.cold, .7 * (1 - p), .94, .03, .5, .5), i * .11); this.kick(5); return 1; }
    return 0;
  },
});
// ================= the endgame's own moments: gifts from the water, Fog, the Drowned Bell, the Kept, the far places =================
// air for places that are not one of the six
const AIRS = {
  harbour: { fog: [.17, .25, .25], wet: .8, shaft: [1, .75, .4, .34], amb: ['mote', 'mote'], gain: [1.06, 1.03, 1], lift: [.004, .012, .018], sat: 1, gr: [.95, 1], imm: .02, st: 'wet', sun: [.12, .34] },
  under: { fog: [.22, .38, .40], wet: .8, shaft: [.6, 1, .95, .4], amb: ['rise', 'bub'], gain: [1, 1, 1.03], lift: [.0, .010, .020], sat: 1, gr: [.95, 1], imm: .02, st: 'wet', sun: [.4, .2] },
};
AIRS.street = { fog: [.05, .13, .17], wet: .9, shaft: [1, .72, .36, .22], amb: ['bub', 'mote'], gain: [1, 1, 1.02], lift: [0, .008, .016], sat: 1, gr: [.95, 1], imm: .02, st: 'wet', sun: [.5, .3] };
Object.assign(Field.prototype, {
  air() { return this.airO || BFX[this.C.bio]; },
            // ----- what stands nearer than the fight: grass, posts, chains, coral -----
  // piece, side (0 left, 1 right), across, height it stands at, size, hangs, layer. Each place has its own, held to the edges
  wings(dt) {
    const f = this.g?.fx.fore; if (!f) return; const X = this.FX, W = this.W, H = this.H, T = this.t, G = this.geo, U = Math.min(G.cw, W * .16), L = WINGS[this.scene], up = L.filter_ || (L.filter_ = L.filter(q => !q[5]));
    for (const [i, sd, dx, y, s, hang] of L) if (hang) this.wing(X, i, sd, (sd ? W - dx * U : dx * U) + 1.4 * this.cam[0], H * (y - .06) + this.cam[1] * 2, U * s * .85, 1, LN - 1, .16, 2.2, .25);
    // the rest grows along the way, on both sides, and goes by as you walk
    const st = 2.3, k0 = Math.floor((this.cy - 2) / st), k1 = Math.ceil((this.cy + ROWS + 1.6) / st), wide = G.xr(-1.9, 4) > 0 || this.wd > COLS ? 2 : 1; for (let k = k0; k <= k1; k++) for (let sd = 0; sd < 2; sd++) for (let b = 0; b < wide; b++) { const a = h01(k, sd + b * 5), z = h01(k + .5, sd * 3 + b), r = (k + a * .8) * st - this.cy; if (r < -1.6 || r > ROWS + 1.5 || b && a < .55) continue; const q = up[(z * 97 | 0) % up.length], s = Math.min(2, q[4]) * (.82 + z * .3), c = (b ? 1.9 + a * 1.3 : .62 + z * .42), x = G.xr((sd ? this.wd + c : -c) - this.cx, r), S = U * s * G.sr(r), out = x < -S || x > W + S, near = r > ROWS + .2; if (!out) this.wing(X, q[0], sd ^ (k & 1), x + .6 * this.cam[0], G.yr(r), S, 0, near ? LN - 1 : clamp(Math.floor(r + .3), 0, ROWS - 1) + 1, near ? .24 : r < 0 ? .4 : .52, near ? 1.4 : r < 0 ? 1 : 0, near ? .4 : 1, r < 0 ? Math.exp(r * 1.4) : 1); }
  },
  wing(X, i, sd, x, y0, S, hang, l, dk, blur, lit, al = 1) { const T = this.t, u0 = (i % 4) / 4 + .002, v0 = (i >> 2) / 4 + .002, u1 = u0 + .246, v1 = v0 + .246, a = sd ? u1 : u0, b = sd ? u0 : u1, n = 4, sw = (hang ? .05 : i === 0 || i === 9 ? .045 : .008) * S, B = X.g.L[l], c = this.air().fog; if (l < LN - 1 && !hang) X.spr(LG, A.GLOW, x, y0, S * .9, S * .22, 0, [0, .01, .014], 1, .8 * al, 1); for (let j = 0; j < n; j++) { const t0 = j / n, t1 = (j + 1) / n, h0 = hang ? t0 : 1 - t0, h1 = hang ? t1 : 1 - t1, x0 = Math.sin(T * 1.2 + i + x * .01 + h0 * 1.4) * sw * h0 * h0, x1 = Math.sin(T * 1.2 + i + x * .01 + h1 * 1.4) * sw * h1 * h1, yt = hang ? y0 + S * t0 : y0 - S * (1 - t0), yb = hang ? y0 + S * t1 : y0 - S * (1 - t1); B.q(x - S / 2 + x0, yt, x + S / 2 + x0, yt, x + S / 2 + x1, yb, x - S / 2 + x1, yb, a, lerp(v0, v1, t0), b, lerp(v0, v1, t1), dk + c[0] * .1, dk + c[1] * .1, dk + c[2] * .1, al, M.FORE, blur, lit, 0); } },
});
const WINGS = [
  [[0, 0, .15, .60, 1.7, 0, 2], [1, 1, .05, .70, 1.8, 0, 3], [0, 1, .0, .82, 1.9, 0, 4], [0, 0, .1, 1.05, 3.4, 0, 6], [1, 1, .1, 1.10, 3.3, 0, 6]],
  [[2, 0, .1, .62, 1.7, 0, 2], [2, 1, .05, .80, 1.9, 0, 4], [2, 0, .1, 1.08, 3.2, 0, 6], [3, 1, .45, -.05, 2.6, 1, 6]],
  [[4, 0, .1, .66, 1.3, 0, 3], [4, 1, .1, .84, 1.5, 0, 4], [4, 0, .1, 1.06, 2.7, 0, 6], [5, 1, .55, -.06, 2.6, 1, 6]],
  [[6, 0, .1, .64, 1.6, 0, 2], [6, 1, .05, .84, 1.8, 0, 4], [6, 1, .0, 1.08, 3.1, 0, 6], [7, 0, .5, -.05, 2.7, 1, 6]],
  [[8, 0, .05, .64, 1.6, 0, 2], [9, 1, .05, .76, 1.8, 0, 3], [8, 1, .0, 1.08, 3.2, 0, 6], [8, 0, .1, 1.12, 2.8, 0, 6]],
  [[10, 0, .1, .62, 1.5, 0, 2], [11, 1, .1, .78, 1.6, 0, 3], [10, 1, .1, 1.06, 3.0, 0, 6], [11, 0, .0, 1.10, 2.9, 0, 6]],
  [[1, 0, .0, .80, 1.8, 0, 4], [3, 1, .45, -.05, 2.8, 1, 6], [3, 0, .2, -.12, 2.4, 1, 6], [1, 1, .0, 1.12, 3.2, 0, 6]],
  [[0, 0, .1, .66, 1.6, 0, 3], [10, 1, .1, .82, 1.6, 0, 4], [0, 1, .1, 1.06, 3.2, 0, 6], [6, 0, .0, 1.08, 3.0, 0, 6]],
];
WINGS.push(WINGS[6]); // 8: the drowned street (down.js)
const ALIAS = { dues: 'volley', moor: 'slam', closing: 'blast', berth: 'hush' };

// ================= the five great ones of 3.0: what goes on about them, and the blows that are theirs alone =================
const PAPER = { c: ['mon/b_council_a', [26, 78, 28, 76.5, 32.6, 79, 31, 84, 26.4, 81.6], [43.4, 87.6, 47.4, 86, 49.4, 92, 45.6, 93.7], [82.4, 32, 88, 31.4, 88, 36.6, 83, 36.6], [70, 11.4, 74.6, 11.4, 74.6, 16, 70, 15.6]], f: ['mon/b_furnace_a', [14.4, 59.4, 19, 59, 21.6, 63, 19.6, 66.6, 14.4, 66], [12.4, 84, 17, 80.4, 20.6, 85, 15.4, 88.2], [7.4, 52.6, 10, 51, 13.2, 53.4, 10, 55.6]] };
const page = k => { const P = PAPER[k], i = 1 + Math.random() * (P.length - 1) | 0; return cutOf('pg' + k + i, P[0], P[i]); };
const SIDEC = [LC.fire, LC.cold], SIDET = ['#ffb482', '#a8e4ff'];
// each frame, for whoever is on the field
const BLIFE = {
  b_council(v, X, o, S, a, dt, l) {
    const T = this.t, t = this.tp, m = clamp(v.B.m, 0, 1); this.scr(v, .48 + v.B.tx, .575 + v.B.fy, t); const g = Math.sin(T * 2.3) + Math.sin(T * 3.7 + 1) + Math.sin(T * .83), gut = this.cm ? .12 : g > 1.5 ? .75 : .16 + .12 * Math.sin(T * 17) * Math.sin(T * 5.1), k = (1 - gut) * a; // the lamp gutters
    X.spr(l, A.GLOW, t[0], t[1], S * .13, S * .17, 0, [.03, .02, .01], 1, gut * .85 * a, 1); X.spr(l, A.GLOW, t[0], t[1], S * .5, S * .42, 0, LAMP, .22 * k, 1); X.light(t[0], t[1] + S * .04, S * .5, LAMP, .5 * k);
    if (!v.dead && Math.random() < dt * (m > .3 ? 5 : .75) * X.n(1)) this.leaf('c', t[0] + rnd(-.3, .3) * S, t[1] - S * .02, S, m > .3 ? 1 : .5);
  },
  b_isolde(v, X, o, S, a, dt, l) {
    const T = this.t, t = this.tp, m = clamp(v.B.m, 0, 1), y = o.y; for (let i = 0; i < 2; i++) { const q = (T * .3 + i * .5) % 1; X.ring(LG, o.p.x - S * .04, y - S * .01, S * (.24 + q * .42), [.45, .75, .85], (1 - q) * .5 * a, .88, .04, .3, .32); } this.part(v, 7, .6, t); const f = .55 + .45 * Math.sin(T * 1.1); X.spr(l, A.CORE, t[0], t[1], S * .09, S * .11, 0, LC.cold, (.3 + m) * f, a); X.light(t[0], t[1], S * .45, LC.cold, (.25 + m * .6) * f * a);
    if (m > .3) { this.scr(v, .44, .74, t); X.light(t[0], t[1], S * .8, LC.cold, .9 * m * a); if (Math.random() < dt * 14) X.p({ x: t[0] + rnd(-.1, .1) * S, y: t[1] + rnd(.15) * S, vy: -rnd(20, 60), m: rnd(.7, 1.2), s: rnd(4, 9), cell: A.WISP, c: LC.cold, k: 1.1, wb: 10, l }); }
    if (!v.dead && Math.random() < dt * 3.2) { this.part(v, 12 + (Math.random() * 4 | 0), 1, t); X.p({ x: t[0], y: t[1], vy: 10, g: 420, m: .7, s: 5, cell: A.DROP, c: [.6, .85, .95], k: 1, l, fl: y }); }
  },
  b_dredge(v, X, o, S, a, dt, l) {
    const t = this.tp, B = v.B, w = B.tw || 0; if (v.dead) return; const drip = (n, x, y) => { if (Math.random() < dt * n) { this.scr(v, x, y, t); X.p({ x: t[0], y: t[1], vx: rnd(-6, 6), vy: 14, g: 560, m: .8, s: rnd(4, 7), cell: A.DROP, c: [.55, .85, .92], k: 1, l, fl: o.y + rnd(-4, 4) }); } }; drip(7 + w * 6, rnd(.72, .93), rnd(.5, .68)); drip(4, rnd(.55, .72), .8); if (Math.random() < dt * (5 + (B.m > .5 ? 60 : 0))) { this.part(v, 5, rnd(.4, 1), t); X.p({ x: t[0] + rnd(-.07, .07) * S, y: t[1], vx: rnd(-8, 8), vy: 30, g: 760, m: .9, s: rnd(5, 10), cell: A.DROP, c: [.5, .85, .92], k: 1, l, fl: o.y + rnd(-4, 6) }); }
    if (w > 1 && Math.random() < dt * 20) { this.scr(v, .67, .48, t); X.sparks(t[0], t[1], 1, 160, LC.fire, { l }); }
    if (Math.random() < dt * 1.6) X.ring && X.ev(.7, p => X.ring(LG, o.p.x + S * .3, o.y, S * (.05 + p * .14), [.55, .8, .85], (1 - p) * .7, .86, .08, .3, .34));
  },
  b_furnace(v, X, o, S, a, dt, l) {
    const T = this.t, t = this.tp, m = clamp(v.B.m, 0, 1), br = .5 + .5 * Math.sin(T * 1.18 + v.ph), k = (.55 + .45 * br + m * .8 + (v.chg ? .7 : 0)) * (.92 + .08 * Math.sin(T * 19)) * a, B = v.B; this.scr(v, .52 + B.tx, .675 + B.fy, t); const x = t[0], y = t[1]; X.spr(l, A.GLOW, x, y, S * .42, S * .24, 0, LC.fire, .75 * k, 1); X.spr(l, A.CORE, x, y + S * .01, S * .3, S * .14, 0, [1, .55, .16], .35 * k, 1); X.light(x, y + S * .12, S * .85, LC.fire, .9 * k); X.book(l, M.FLAME, x, y - S * .005, S * .2, S * .11, (T * 30) % 35, LC.fire, .5 * k, 1.1, .05, 0);
    if (v.dead) return; this.part(v, 3, .8, t); if (Math.random() < dt * (4 + br * 6)) X.embers(t[0], t[1], 1, 40, LC.fire, .9, l); if (Math.random() < dt * 2.2) X.puffs(t[0], t[1] - S * .02, 1, 14, S * .09, [.2, .17, .16], .5, { up: 34, l }); this.part(v, 11, 1, t); if (Math.random() < dt * 4) X.embers(t[0], t[1], 1, 24, LC.fire, .7, l);
    if (Math.random() < dt * (m > .5 ? 7 : .95) * X.n(1)) this.leaf('f', x + rnd(-.08, .08) * S, y, S, 1);
  },
  // the half on top is the half that shields it: it burns or it is ice, it lights the ground, and the other half hangs in the dark
  b_wheel(v, X, o, S, a, dt, l) {
    const T = this.t, t = this.tp; if (v.side == null) return; v.sf = v.sf ?? v.side; v.sf += ((v.B.ta == null ? v.side : sm(.3, .7, .5 - .5 * Math.sin(v.B.turn))) - v.sf) * Math.min(1, dt * 7); const w = 1 - v.sf, C = SIDEC, x = o.p.x - S * .03, y = o.y - S * .47, hi = o.y - S * .72; for (let s = 0; s < 2; s++) { const k = (s ? v.sf : w) * a; if (k < .02) continue; const c = C[s]; X.light(x, hi, S * .85, c, 1.05 * k); X.light(x, o.y + S * .1, S * .8, c, .75 * k); X.spr(LG, A.GLOW, x, o.y + S * .02, S * 1.3, S * .4, 0, c, .55 * k, 1); if (this.Q > 2) X.spr(l, A.GLOW, x, hi - S * .04, S * .95, S * .5, 0, c, .2 * k, 1); }
    if (v.dead) return; const n = this.Q > 2 ? 7 : this.Q ? 5 : 3; if (w > .05) for (let i = 0; i < n; i++) { const q = -2.75 + (i + .5) / n * 2.36, z = S * (.11 + .05 * Math.sin(i * 2.7 + T * 2)) * w; X.book(l, M.FLAME, x + Math.cos(q) * S * .335, y + Math.sin(q) * S * .325 - z * .35, z * .95, z * 1.6, (T * 32 + i * 9) % 35, LC.fire, w * .95 * a, 1.15, .1, i & 1); } if (w > .5 && Math.random() < dt * 16) { const q = rnd(-2.8, -.35); X.embers(x + Math.cos(q) * S * .34, y + Math.sin(q) * S * .33, 1, 50, LC.fire, 1, l); }
    if (v.sf > .05) { for (let i = 0; i < n; i++) { const q = -2.75 + (i + .5) / n * 2.36, z = S * (.15 + .035 * Math.sin(i * 1.9)) * v.sf; X.spr(l, A.SHARD, x + Math.cos(q) * S * .365, y + Math.sin(q) * S * .355, z * .6, z * 1.25, q + 1.5708, [.62, .95, 1.1], 1, v.sf * .9 * a, .7); X.spr(l, A.FLARE, x + Math.cos(q) * S * .4, y + Math.sin(q) * S * .39, z * .7, z * .7, .4, LC.cold, .8 * Math.max(0, Math.sin(T * 2.3 + i * 2.1)), v.sf * a); } if (v.sf > .5 && Math.random() < dt * 18) { const q = rnd(-2.9, -.25); X.p({ x: x + Math.cos(q) * S * .36, y: y + Math.sin(q) * S * .34, vx: rnd(-14, 14), vy: rnd(14, 40), m: rnd(1, 1.7), s: rnd(6, 11), cell: A.FLAKE, c: LC.cold, k: 1.5, r: rnd(6), vr: rnd(-2, 2), wb: 10, l }); } }
    if (Math.random() < dt * (7 + Math.min(20, Math.abs(v.B.tv || 0) * 14))) { const s = Math.random() < .5 ? -1 : 1; X.p({ x: x + s * S * rnd(.26, .36), y: y + rnd(-.1, .15) * S, vx: s * rnd(4, 26), vy: 10, g: 520, m: .9, s: rnd(4, 8), cell: A.DROP, c: [.55, .85, .95], k: 1, l, fl: o.y + rnd(-4, 6) }); }
  },
};
Object.assign(Field.prototype, {
  // one sheet of paper takes to the air. The clerk's burn as they go up
  leaf(k, x, y, S, z = 1) { if (this.cm || (this.fly?.length || 0) > (this.Q > 1 ? 9 : 3)) return; const im = page(k); if (!im) return; const X = this.FX, f = k === 'f', s = S * rnd(.05, .075) * (f ? 1 : .9), d = rnd(1.5, 2.3), x1 = x + rnd(-.42, .42) * S * z, y1 = f ? y - S * rnd(.62, .95) : y + S * rnd(.06, .3), sw = rnd(9); this.toss({ im, x0: x, y0: y, x1, y1, arc: f ? .2 : 1.5 * z, s0: s, s1: f ? s * .35 : s, r0: rnd(-.6, .6), r1: rnd(-3, 3), d, flip: rnd(6, 11), sway: sw, out: 1 }); if (f) X.ev(d * XR, p => { const q = p, u = x + (x1 - x) * q + Math.sin(q * 9 + sw) * this.geo.cw * .22, w = lerp(y, y1, q) - Math.sin(q * 3.14) * .2 * this.geo.cw; X.spr(LF, A.GLOW, u, w, s * 2.6, s * 2.6, 0, LC.fire, .7 * (1 - q), 1, 1); if (Math.random() < .18) X.embers(u, w, 1, 16, LC.fire, .8); }); },
  // the furnace puts its foot down
  stomped(v, k) { const i = v.B.R.legs[k]; if (i == null) return; const X = this.FX, t = this.tp; this.part(v, i, 1, t); X.foot(t[0], this.place(v).y, this.air().st, 1.5, 1); X.embers(t[0], t[1], 5, 110, LC.fire, .9); this.kick(this.cm ? 0 : 2.6); v.B.jolt = Math.max(v.B.jolt, .35); },
  // dragged: heels cut the ground
  heels(v) { const X = this.FX, st = this.air().st; X.ev(.8, (p, tt, dt) => { if (v.dead) return; const o = this.place(v); if (Math.random() < dt * 13) X.spray(o.p.x + rnd(-.2, .2) * o.S, o.y - 2, st, .36); }); const p = this.foot(v), a = [p.x, p.y]; X.after(.25, () => X.mark(D.CRACK, a[0], a[1] + 8, p.s * .45, [.5, .7, .72], 1.6, { heat: .3, dark: .8, sp: 6 })); },
  // a chain of real links along a line of points; go slides them along it
  chain(l, p, w, go, a = 1, n = 60) { const X = this.FX; let L = 0; const N = p.length / 2; for (let i = 1; i < N; i++) L += Math.hypot(p[i * 2] - p[i * 2 - 2], p[i * 2 + 1] - p[i * 2 - 1]); const st = Math.max(w * 1.05, L / n); let s = ((go % (st * 2)) + st * 2) % (st * 2) - st * 2, j = 0, i = 1, at = 0; X.strip(l, p, () => w * .16, () => a, [.03, .035, .04], M.TENDRIL, -.98, .2, 1); for (; s < L; s += st, j++) { if (s < 0) continue; let sg = Math.hypot(p[i * 2] - p[i * 2 - 2], p[i * 2 + 1] - p[i * 2 - 1]); while (i < N - 1 && at + sg < s) { at += sg; i++; sg = Math.hypot(p[i * 2] - p[i * 2 - 2], p[i * 2 + 1] - p[i * 2 - 1]); } const u = (s - at) / (sg || 1), x = lerp(p[i * 2 - 2], p[i * 2], u), y = lerp(p[i * 2 - 1], p[i * 2 + 1], u), r = Math.atan2(p[i * 2 + 1] - p[i * 2 - 1], p[i * 2] - p[i * 2 - 2]), f = j & 1; X.spr(l, A.RING, x, y, w * 1.75, w * (f ? .55 : 1.05), r, [.05, .04, .04], 1, a, 1); X.spr(l, A.RING, x, y - w * .05, w * 1.55, w * (f ? .4 : .88), r, f ? [.95, .78, .66] : [1.7, 1.38, 1.08], 1, a, 1); } },
  // its chain goes out past everyone, round something at your feet, and everything on it comes with it
  haul(v) {
    const X = this.FX, U = this.geo.cw, W = this.W, H = this.H, t = this.tp, L = [...this.V.values()].filter(w => !w.boss && !w.ally && !w.dead && w.in > .3).slice(0, this.Q > 1 ? 12 : 7), G = [[], [], []]; for (const w of L) G[clamp(w.X / COLS * 3 | 0, 0, 2)].push(w); const q = new Float32Array(28);
    X.ev(2.3, (p, tt) => { const out = eo(clamp(p / .13, 0, 1)), pull = sm(.16, .28, p) * (1 - sm(.8, .95, p)), al = Math.min(1, (1 - p) * 5), go = -Math.max(0, tt - .36) * U * 3.4; this.part(v, 5, .3, t); const x0 = t[0], y0 = t[1]; for (let g = 0; g < 3; g++) { const M_ = G[g].filter(w => !w.dead).sort((a, b) => a.Y - b.Y); if (!M_.length && L.length) continue; const x1 = W / 2 + (g - 1) * Math.min(W * .3, U * 2.4), P = [[x0, y0], ...M_.map(w => { const o = this.place(w); return [o.p.x, o.y - o.S * .3]; }), [x1, H + 8]], n = q.length / 2, sg = P.length - 1; for (let i = 0; i < n; i++) { const u = i / (n - 1) * out * sg, k = Math.min(sg - 1, u | 0), z = u - k; q[i * 2] = lerp(P[k][0], P[k + 1][0], z) + Math.sin(tt * 60 + i * 2) * 1.3 * pull; q[i * 2 + 1] = lerp(P[k][1], P[k + 1][1], z) + Math.sin(z * 3.14) * U * .22 * (1 - pull); } this.chain(LF, q, U * .23, go, al, 40); if (out > .9) for (let i = 1; i < P.length - 1; i++) { const r = M_[i - 1] ? this.place(M_[i - 1]).S * .27 : U * .4, z = this.lk || (this.lk = new Float32Array(10)); for (let j = 0; j < 5; j++) { const a = j / 4 * 3.14; z[j * 2] = P[i][0] + Math.cos(a) * r; z[j * 2 + 1] = P[i][1] + Math.sin(a) * r * .42 - r * .1; } this.chain(LF, z, U * .17, go * .5, al, 9); if (pull > .5 && Math.random() < .12) X.sparks(P[i][0], P[i][1], 1, 150, LC.fire); } if (out > .95 && Math.random() < .25 * pull) X.sparks(x1, H - 4, 2, 260, LC.fire); } X.light(W / 2, H, W * .5, LC.fire, .4 * pull); });
    sfx('a_chain', { v: 2.6, rate: .8 }); X.after(.36, () => { sfx('a_chain', { v: 2.4, rate: .62 }); this.kick(9); }); this.wait += this.cm ? 60 : 210;
  },
  // a blow with a look of its own; false hands the rest to the usual ones
  bossAtk(v, e, c) {
    const X = this.FX, U = this.geo.cw, W = this.W, H = this.H, t = this.tp, o = this.place(v), S = o.S, x = o.p.x, y = o.y; switch (v.ty) {
      case 'b_council': { this.scr(v, .33, .6, t); const x0 = t[0], y0 = t[1]; X.shock(x0, y0, S * .34, LC.gold, .4, 1.1, .1, .5); X.flash(x0, y0, S * .26, LC.gold, 1, .14, A.STAR); X.sparks(x0, y0, 14, 300, LC.gold); X.chunks(x0, y0, 4, 230, [10, 12], U * .2); X.puffs(x0, y0, 3, 90, S * .12, [.6, .5, .36], .4); this.kick(10); for (let i = 0; i < 5; i++) this.leaf('c', x + rnd(-.32, .32) * S, y - S * .36, S, 1.4); v.B.jolt = 1; return 0; }
      case 'b_dredge': if (e.k === 'haul') { this.haul(v); return 1; } if (e.k === 'slam') for (let i = 0; i < 6; i++) X.spray(x - S * .3 + rnd(-.1, .1) * S, y, 'wet', 1); return 0;
      case 'b_furnace': this.scr(v, .38, .74, t); X.embers(t[0], t[1], 22, 380, LC.fire, 1.3); X.puffs(t[0], t[1], 4, 120, S * .22, [.24, .2, .19], .5); X.lum(t[0], t[1], S * 1.1, LC.fire, 1.2, .6); for (let i = 0; i < 4; i++) this.leaf('f', t[0] + rnd(-.1, .1) * S, t[1], S, 1.3); return 0;
      case 'b_isolde': this.scr(v, .44, .7, t); for (let i = 0; i < 2; i++) X.shock(x, y, S * (.6 + i * .25), LC.cold, .6 + i * .2, .6, .06, .4); X.lum(t[0], t[1], S, LC.cold, .9, .7); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) X.spray(x + s * S * rnd(.25, .42), y, 'wet', .6); return 0;
      case 'b_wheel': if (e.k === 'slam') for (let i = 0; i < 6; i++) X.spray(x + rnd(-.36, .36) * S, y, 'wet', 1); return 0;
    } return 0;
  },
  });
// ================= the shore: the place a map is, sliding under the window; what lies on it, what stands on it, who is asleep on it =================
// All rows and columns the rest of the field uses are squares of the window, as in the rules. this.oy is the row of the place at the window's far edge, this.cy the row the eye has got to.
// this.off = oy - cy is how far the drawing still is from where the rules say, in rows: at() adds it, so figures, marks and effects all ride along. It is never 0 only while the window slides or somebody looks ahead.
// the old drawn figure, for a creature whose picture is missing; a kind it has never heard of gets the plain one
const standin = (ty, b, r = 0) => { if (ty === 'c_rod') return rodArt(); try { return sprite(ty, r, b); } catch (e) { return sprite('brute', r, b); } };
const SHX = (WC + 2) * CX, SHY = WR * CX, KIND_ = { pool: 1, deep: 2, oil: 3, ice: 4, fire: 5 }, THING = { rock: 1, chest: 1, shrine: 1, vent: 1, spore: 1, land_gear: 1, land_skills: 1, land_tree: 1, land_gear_off: 1, land_skills_off: 1, land_tree_off: 1, coffin: 1, wreck: 1, ferry: 1, ribbell: 1, ribs: 1, skull: 1, crate: 1, jetty: 1, winch: 1, stair: 1, stair_shut: 1, sunk: 1 }, LANDS = /^land_/, SPARE = { coffin: 'chest', wreck: 'keg', ferry: 'signal', ribbell: 'signal', stair: 'signal', stair_shut: 'signal' }, wrap_ = r => ((r % WR) + WR) % WR, on_ = y => y >= 0 && y < ROWS, h01 = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
// how wide each stands, in squares, by its picture; the picture carries its foot at 88% of its height
const WIDE = { rock: 1.42, chest: 1.12, shrine: 1.5, vent: 1.12, spore: .86, coffin: 1.55, wreck: 2.3, ferry: 1.9, ribbell: 2.3, ribs: 2.1, skull: 2.6, crate: 1.2, jetty: 2.1, winch: 1.6, stair: 3.7, stair_shut: 3.5, sunk: 1.5 }, THK = { rock: 1, chest: 2, shrine: 3, vent: 4, spore: 5, coffin: 2, wreck: 1, ferry: 1, ribbell: 1, ribs: 1, skull: 1, crate: 2, jetty: 1, winch: 3, stair: 0, stair_shut: 0, sunk: 0 }; for (const k of ['land_gear', 'land_skills', 'land_tree']) for (const q of ['', '_off']) { WIDE[k + q] = k === 'land_tree' ? 2.1 : 1.75; THK[k + q] = 0; } // a landing stands behind whoever is on it
const FLOOR = [[6, 0, .50], [5.5, 0, .85], [5, 1, .75], [6, 0, .62], [6.5, 0, .72], [5, 0, .62], [5, 1, .75], [6, 0, .5], [5, 1, .8]], FLOORK = [0, 1, 2, 3, 4, 5, 2, 0, 2]; // squares in one piece of ground, whether one square is one flagstone, how strongly it shows
const SLEEPC = [.42, .70, .80], SIGN = { chart: 'map', lure: 'fang', letter: 'cards', cur: 'flame', wash: 'bag', weapon: 'sword', off: 'shield', helm: 'helm', chest: 'plate', gloves: 'glove', boots: 'boot', belt: 'belt', amulet: 'amulet', ring: 'ring', jewel: 'gem' }, SIGNP = {};
Object.assign(Field.prototype, {
    floorKey() { return 'bio/g' + FLOORK[this.scene]; },
  floorPic(G) { const k = this.floorKey(), im = !G.T.has(k) && artPx(k); return G.pic(k, () => im || artPx(k), { rep: true }); },
  floorSet(gl, u, on) { const G = this.geo, q = FLOOR[this.scene], h = this.C?.h || 40; gl.uniform4f(u.uP, G.top, G.bot, G.s0, G.hz); gl.uniform4f(u.uS, this.cy % 420, G.cw, G.mx, G.d0); gl.uniform4f(u.uK, q[0], q[1], q[2], clamp(1 - this.cy / Math.max(1, h - ROWS), 0, 1) * .07); gl.uniform1f(u.uHi, on ? 1 : 0); gl.uniform2f(u.uX, this.cx, this.wd); },
      // everything that remembers a place on the screen rides along
  ride(d, dx = 0) {
    this.rdx = dx; const X = this.FX, q = this.cq; for (const p of X.P) { const y = p.y; this.carry(p.x, y, d); p.x = q[0]; p.y = q[1]; if (p.fl) p.fl += q[1] - y; } for (const m of X.dec) { const G = this.geo, r = G.ry(m.y); this.carry(m.x, m.y, d); m.x = q[0]; m.y = q[1]; m.r *= G.sr(r + d) / G.sr(r); } for (const a of X.amb) if (a.y > this.geo.hz) { this.carry(a.x, a.y, d); a.x = q[0]; a.y = q[1]; }
    for (const n of this.N) { this.carry(n.x, n.y, d); n.x = q[0]; n.y = q[1]; }
  },
  offAt(v) { return (v.wy == null ? v.Y : v.wy - this.oy) + this.off; },
    // ----- what lies there -----
  // squares of one kind run together into one shape with soft edges
  press(a, b) {
    const n = b - a + 3, W = SHX, H = n * CX, A_ = this.bA && this.bA.length >= W * H ? this.bA : (this.bA = new Uint8Array(W * H)), B_ = this.bB && this.bB.length >= W * H ? this.bB : (this.bB = new Uint8Array(W * H)), gk = this.gk; for (let ch = 1; ch <= 5; ch++) {
      const S = this.sh[ch > 4 ? 1 : 0].want, co = ch > 4 ? 0 : ch - 1, is = (r, c) => c >= 0 && c < WC && gk[wrap_(r) * WC + c] === ch; let any = 0; A_.fill(0, 0, W * H); for (let i = 0; i < n; i++) for (let c = 0; c < this.wd; c++) { const r = a - 1 + i; if (!is(r, c)) continue; any = 1; const u = is(r - 1, c), d = is(r + 1, c), l = is(r, c - 1), t = is(r, c + 1); for (let y = 0; y < CX; y++) for (let x = 0; x < CX; x++) { if (!u && !l && x + y < 3 || !u && !t && CX - 1 - x + y < 3 || !d && !l && x + CX - 1 - y < 3 || !d && !t && 2 * CX - 2 - x - y < 3) continue; A_[(i * CX + y) * W + (c + 1) * CX + x] = 255; } }
      if (any) for (let p = 0; p < 2; p++) { for (let y = 0; y < H; y++) for (let x = 1; x < W - 1; x++) { const o = y * W + x; B_[o] = (A_[o - 1] + A_[o] + A_[o + 1]) / 3; } for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const o = y * W + x; A_[o] = (B_[o - W] + B_[o] + B_[o + W]) / 3; } }
      for (let i = 1; i < n - 1; i++) { const o = wrap_(a - 1 + i) * CX * W, f = i * CX * W; for (let j = 0; j < CX * W; j++) S[(o + j) * 4 + co] = any ? Math.min(255, A_[f + j] * 1.4) : 0; }
    }
  },
  lay(G) { if (this.shOn === G) return; this.shOn = G; G.sheet(0, this.sh[0].cur); G.sheet(1, this.sh[1].cur); },
  dozing(v, E, dt) { const to = v.slp && !v.dead ? 1 : 0; if (!v.slk && !to) return; v.slk = to ? Math.min(1, v.slk + dt * 3) : Math.max(0, v.slk - dt * 5.5); const B = v.B; if (v.dead) return; if (v.slk < .01) { v.slk = 0; B.ra = 0; B.limp = null; return; } const g = B.R.d.gait, low = v.boss || LOW[v.ty] || g === 'gallop' || g === 'scuttle', s = v.ph > 3 ? 1 : -1, e = v.slk * v.slk * (3 - 2 * v.slk); if (!B.limp) B.limp = { k: 0, s }; B.limp.k = e * (v.boss ? .10 : low ? .24 : .26); B.ra = low || g === 'roll' || g === 'cart' ? 0 : s * (g === 'float' || g === 'flap' || g === 'hover' ? .28 : .46) * e; E.spd = 0; E.hold = E.shake = E.crouch = 0; if (v.slk > .7) E.frz = 1; },
  lying(v, o) { if (!v.slk || v.boss) return; const e = v.slk * v.slk * (3 - 2 * v.slk), R = v.B.R, g = R.d.gait, low = LOW[v.ty] || g === 'gallop' || g === 'scuttle', br = this.cm ? 0 : Math.sin(this.t * 1.25 + v.ph), hy = R.S[0].y[0]; o.sink += (low ? .02 : clamp(.94 - hy - .15, 0, .13)) * e; o.sy *= 1 - e * (low ? .20 - .030 * br : .12 - .030 * br); o.sx *= 1 + e * (low ? .06 : 0) - br * .008 * e; },
      thingPic(G, p) { for (const k of this.thingKeys(p)) { const t = G.pic(k, () => artPx(k)); if (t) return { t, m: G.M.get(k) }; if (ART.m.get(k) && !ART.m.get(k).bad && ART.m.get(k).n < 2 && this.t - this.t0 < 6) return null; } const w = 'p:' + p.k + (p.k === 'rock' ? p.h % 2 : p.open ? 'o' : ''), t = G.pic(w, () => thingArt(p)); return t ? { t, m: G.M.get(w) } : null; },
    thingFlat(x, p) { const q = this.at(p.wy - this.oy, p.c - this.ox); let im = null; for (const k of this.thingKeys(p)) im = im || ART.get(k); im = im || (p.im || (p.im = thingArt(p))); if (!im) return; const S = q.s * WIDE[p.k]; x.drawImage(im, q.x - S / 2, q.y + q.s * .16 - S * .88, S, S); },
});
function rodArt() { const cv = document.createElement('canvas'), x = cv.getContext('2d'); cv.width = cv.height = 256; const g = (a, b, l, r) => { const q = x.createLinearGradient(l, 0, r, 0); q.addColorStop(0, a); q.addColorStop(1, b); return q; }; x.lineCap = 'round'; for (const [a, w] of [['#0a1417', 15], ['#4d5a5c', 9]]) { x.strokeStyle = a; x.lineWidth = w; x.beginPath(); for (const X of [84, 172, 128]) { x.moveTo(128, 168); x.lineTo(X, X === 128 ? 244 : 236); } x.stroke(); } x.fillStyle = g('#c9b79a', '#3c4547', 118, 138); x.fillRect(120, 44, 16, 180); x.fillStyle = g('#e0915a', '#5b2f1c', 104, 152); for (const [y, w] of [[72, 40], [96, 48], [120, 56]]) { x.beginPath(); x.ellipse(128, y, w / 2, 7, 0, 0, 7); x.fill(); } x.fillStyle = g('#ffe9b8', '#a8672f', 110, 148); x.beginPath(); x.arc(128, 36, 17, 0, 7); x.fill(); return cv; }
// simple stand-ins, for as long as the sculpted ones are on their way
function thingArt(p) {
  const cv = document.createElement('canvas'), x = cv.getContext('2d'); cv.width = cv.height = 256; const base = 225, gr = (a, b, y0 = 60, y1 = base) => { const g = x.createLinearGradient(70, y0, 180, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; }; x.lineJoin = x.lineCap = 'round';
  if (p.k === 'rock') { const im = ART.get('fx/props'); if (!im) return null; const i = p.h % 2 ? 6 : 4; x.filter = 'brightness(.62)'; x.drawImage(im, (i % 4) * 256 + 1, (i >> 2) * 256 + 1, 254, 254, i === 6 ? 14 : 20, i === 6 ? 6 : 24, 228, i === 6 ? 226 : 210); }
  else if (p.k === 'chest') { x.fillStyle = gr('#6b4a30', '#22160f'); x.fillRect(62, 140, 132, 85); x.fillStyle = gr('#8a6240', '#3a2618', 90, 150); x.beginPath(); if (p.open) { x.moveTo(62, 140); x.lineTo(52, 74); x.lineTo(204, 74); x.lineTo(194, 140); } else { x.moveTo(62, 142); x.quadraticCurveTo(62, 96, 128, 96); x.quadraticCurveTo(194, 96, 194, 142); } x.fill(); if (p.open) { x.fillStyle = '#ffd98a'; x.beginPath(); x.ellipse(128, 142, 60, 12, 0, 0, 7); x.fill(); } x.strokeStyle = '#c29a55'; x.lineWidth = 8; for (const X of [84, 172]) { x.beginPath(); x.moveTo(X, 104); x.lineTo(X, 224); x.stroke(); } x.fillStyle = '#e8c178'; x.fillRect(116, 134, 24, 28); }
  else if (p.k === 'shrine') { x.fillStyle = gr('#7d8c90', '#202c32', 30); x.beginPath(); x.moveTo(78, base); x.lineTo(78, 100); x.quadraticCurveTo(78, 34, 128, 34); x.quadraticCurveTo(178, 34, 178, 100); x.lineTo(178, base); x.fill(); x.fillStyle = '#0b1a1e'; x.beginPath(); x.moveTo(100, 200); x.lineTo(100, 108); x.quadraticCurveTo(100, 64, 128, 64); x.quadraticCurveTo(156, 64, 156, 108); x.lineTo(156, 200); x.fill(); x.fillStyle = '#8ff0d8'; x.beginPath(); x.ellipse(128, 160, 10, 26, 0, 0, 7); x.fill(); }
  else if (p.k === 'vent') { x.fillStyle = gr('#4a3a36', '#120d0e', 130); x.beginPath(); x.moveTo(46, base); x.lineTo(98, 138); x.lineTo(158, 138); x.lineTo(210, base); x.fill(); x.fillStyle = '#ff8a3c'; x.beginPath(); x.ellipse(128, 140, 30, 9, 0, 0, 7); x.fill(); }
  else if (p.k === 'jetty') { x.fillStyle = gr('#7a6248', '#2c2118', 90); for (const X of [70, 176]) x.fillRect(X, 110, 12, 115); x.fillStyle = gr('#a58763', '#4d3826', 110); for (let i = 0; i < 6; i++) x.fillRect(58 - i * 2 + 8, 118 + i * 17, 132 + i * 4 - 16, 13); x.strokeStyle = '#c29a55'; x.lineWidth = 5; x.beginPath(); x.moveTo(76, 112); x.quadraticCurveTo(128, 138, 182, 112); x.stroke(); x.fillStyle = '#8ff0d8'; x.beginPath(); x.arc(182, 98, 10, 0, 7); x.fill(); }
  else if (p.k === 'winch') { x.fillStyle = gr('#5b4632', '#1c140d', 120); x.fillRect(56, 188, 144, 37); for (const X of [66, 172]) { x.beginPath(); x.moveTo(X - 8, base); x.lineTo(X + 4, 88); x.lineTo(X + 16, 88); x.lineTo(X + 28, base); x.fill(); } x.fillStyle = gr('#c8944e', '#5a3517', 100, 180); x.fillRect(74, 112, 108, 54); x.strokeStyle = '#3a2412'; x.lineWidth = 5; for (let i = 0; i < 7; i++) { x.beginPath(); x.moveTo(84 + i * 15, 112); x.lineTo(80 + i * 15, 166); x.stroke(); } x.strokeStyle = '#d9b06a'; x.lineWidth = 9; x.beginPath(); x.arc(200, 139, 30, 0, 7); x.stroke(); x.beginPath(); x.moveTo(200, 109); x.lineTo(200, 169); x.moveTo(170, 139); x.lineTo(230, 139); x.stroke(); }
  else { x.fillStyle = gr('#b9ad9a', '#4b4038', 130); x.fillRect(116, 130, 24, 95); x.fillStyle = gr('#c58aff', '#4a1f78', 60, 150); x.beginPath(); x.ellipse(128, 128, 70, 52, 0, 3.14, 0); x.fill(); x.fillStyle = '#e9d6ff'; for (const [a, b, r] of [[100, 104, 9], [140, 92, 11], [164, 116, 7]]) { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); } }
  return cv;
}

// go on where it was stopped: nothing is built again, whoever stands there stands there still
Field.prototype.resume = function () { if (this.raf || !this.C) return; this.size(); this.pull(); this.last = performance.now(); const f = n => { this.raf = requestAnimationFrame(f); const d = n - this.last; this.last = n; this.tune(d); this.step(Math.max(0, Math.min(50, d)) / 1000); }; this.raf = requestAnimationFrame(f); };
Object.assign(Field.prototype, {
  carry(x, y, d, dx = this.rdx || 0) { const G = this.geo, q = this.cq; if (y <= G.hz + 1) { q[0] = x; q[1] = y; return q; } const r = G.ry(y), k = G.sr(r + d) / G.sr(r); q[0] = G.mx + (x - G.mx) * k + dx * G.cw * G.sr(r + d); q[1] = G.yr(r + d); return q; },
  standing(L) { for (const p of this.gp) { const r = p.wy - this.oy + this.off; if (r < -3.2 || r > ROWS + 1.2) continue; p.y = r; p.lay = clamp(Math.floor(r + .4), 0, ROWS - 1) + 1; p.key = p.lay * 100 + THK[p.k] * .1 + (p.k === 'rock' ? p.h % 3 * .02 : 0) - (r < 0 ? 1 - r * .05 : 0); L.push(p); } },
  thingKeys(p) { const b = this.C.bio; return p.ks && p.kb === b + (p.open || 0) * 10 ? p.ks : (p.kb = b + (p.open || 0) * 10, p.ks = p.k === 'rock' ? [`prop/${b}_rock${1 + p.h % 3}`] : p.k === 'spore' ? ['prop/spore'] : p.k === 'sunk' ? ['prop/lamppost', 'prop/signal'] : p.k === 'crate' ? p.open ? ['prop/crate_open', 'prop/chest_open'] : ['prop/crate', 'prop/chest'] : SPARE[p.k] ? ['prop/' + p.k, 'prop/' + SPARE[p.k]] : p.open ? ['prop/chest_open', 'prop/chest'] : ['prop/' + p.k]); },
  still(G, p, B) {
    const pic = this.thingPic(G, p), q = this.rw[this.rn]; if (!pic || this.rn >= G.PN) return; const at = this.at(p.wy - this.oy, p.c - this.ox), h = HD, S = at.s * WIDE[p.k] * (p.k === 'rock' ? .94 + (p.h % 7) * .018 : 1), r = p.y, a = clamp((this.t - p.t0) * 4, 0, 1), hid = 1, far = clamp(1 - r / (ROWS - 1), 0, 1), hot = p.k === 'vent' && p.n <= 1; q.t = pic.t; q.m = pic.m; q.r = p.lay; const o = this.rn++ * RW * 4; h.fill(0);
    h[0] = at.x + (hot && !this.cm ? Math.sin(this.t * 47) * at.s * .012 : 0) + (p.jt && !this.cm && this.t - p.jt < .4 ? Math.sin(this.t * 71) * at.s * .045 * (1 - (this.t - p.jt) / .4) : 0); h[1] = at.y + at.s * .16; h[2] = S; h[4] = 1; h[5] = Math.log2(pic.t.w / 62); h[6] = p.k === 'rock' && p.h & 8 ? -1 : 1; h[7] = p.ph; h[8] = 1; h[9] = 1; h[18] = .92 + (r - 3) * .025; h[19] = a * (p.hd = (p.hd ?? 1) + (hid - (p.hd ?? 1)) * .12) * (1 - (p.fd || 0)); h[27] = 0; h[28] = B.fog[0]; h[29] = B.fog[1]; h[30] = B.fog[2]; h[31] = Math.min(.8, .05 + far * far * .2 + (this.fogK || 0) * (.12 + far * .5) + (r < 0 ? Math.min(.6, .14 - r * .2) : 0)); const w = this.sea - this.oy + this.off, wet = r + .6 > w ? .16 : B.imm * .6; h[32] = h[33] = h[34] = p.k === 'rock' ? .60 : 1; /* wreckage stays dark: whoever lives stands out from it */ h[35] = .88; h[42] = p.k === 'rock' || r + .6 > w ? wet : 0; if ((p.k === 'winch' && this.obj?.k === 'hold') || (p.k === 'jetty' && this.obj?.k === 'run')) { h[18] *= 1.15; h[20] = 1; h[21] = .74; h[22] = .3; h[23] = .6 + .12 * Math.sin(this.t * 2 + p.ph); h[45] = .8; h[46] = .3; h[47] = -.2; } else if ((p.k === 'chest' || p.k === 'crate') && !p.open) { h[20] = 1; h[21] = .74; h[22] = .3; h[23] = .55 + .2 * Math.sin(this.t * 2 + p.ph); } else if (LANDS.test(p.k)) { const on = !p.k.endsWith('_off'); h[20] = 1; h[21] = .74; h[22] = .3; h[23] = on ? .5 + .12 * Math.sin(this.t * 2.2 + p.ph) : .06; } else if (p.k === 'coffin' || p.k === 'ferry') { h[20] = 1; h[21] = p.k === 'ferry' ? .3 : .8; h[22] = p.k === 'ferry' ? .16 : .5; h[23] = .3 + .1 * Math.sin(this.t * 1.7 + p.ph); } else if (p.k === 'shrine') { h[20] = .3; h[21] = 1; h[22] = .74; h[23] = .5 + .2 * Math.sin(this.t * 1.6 + p.ph); } else if (p.k === 'vent') { h[20] = 1; h[21] = .4; h[22] = .1; h[23] = hot ? .9 + .3 * Math.sin(this.t * 13) : p.n === 2 ? .35 : .1; } else if (p.k === 'spore') { h[20] = .6; h[21] = 1; h[22] = .3; h[23] = .5; } G.pa.set(h, o); for (let i = 0; i < 8; i++) G.pa[o + RH * 4 + i] = i === 0 || i === 5 ? 1 : 0;
  },
  // how high the flames of a square may stand: low wherever somebody stands on it or behind it, or something is written there, so that nobody and nothing is lost in them
  flameAt(y, c) {
    if (this.flF !== this.fr) {
      this.flF = this.fr;
      const M = (this.flM = new Map()), I = this.I, put = (y, c, k) => { const q = y * 100 + c; M.set(q, Math.min(M.get(q) ?? 1, k)); };
      for (const v of this.V.values()) if (!v.dead && !v.leave) for (let c = v.c; c < v.c + v.w; c++) { for (let y = v.y; y < v.y + v.h; y++) put(y, c, .12); put(v.y + v.h, c, .1); put(v.y + v.h + 1, c, .4); }
      if (!this.busy()) { for (const p of [...(I.waves || []), ...(I.red || []).filter(p => p.n), ...(I.walk || []), ...(I.ground?.L || [])]) { put(p.y, p.c, .15); put(p.y + 1, p.c, .4); } for (const p of [...(I.near || []), ...(I.two || []), ...(I.aim || [])]) put(p[0], p[1], .2); }
    }
    const F = this.flS || (this.flS = new Map()), k = y * 100 + c, to = this.flM.get(k) ?? .8, v = F.get(k) ?? to, n = v + (to - v) * Math.min(1, this.rdt * 6);
    F.set(k, n); return n;
  },
  asleep(v, dt) { const X = this.FX, o = this.place(v), S = o.S, l = this.layerOf(v), k = v.slk * Math.min(1, v.in * 1.6) /* no shade before there is a body */, r = v.Y + this.off; if (r < -.6 || r > ROWS + .6) return; const br = this.cm ? .5 : .5 + .5 * Math.sin(this.t * 1.25 + v.ph), c0 = v.r ? RL[v.r] : SLEEPC, big = 1; X.spr(LG, A.GLOW, o.p.x, o.p.y + o.p.s * .08, S * 1.05 * big, S * .56 * big, 0, c0, .36 + .12 * br, k); X.spr(LG, A.GLOW, o.p.x, o.p.y + o.p.s * .1, S * .74, S * .22, 0, [.006, .016, .024], 1, .9 * k, 1);  if (this.cm) return; const u = (this.t * .27 + v.ph) % 1, sd = v.ph > 3 ? 1 : -1, x = o.p.x + sd * S * .2, y = o.y - S * .34; for (let i = 0; i < 2; i++) { const q = u * 1.7 - i * .32; if (q <= 0 || q >= 1) continue; const z = S * (.10 + q * .13); X.spr(LF, A.CURL, x + sd * q * S * .14 + Math.sin(q * 5 + v.ph) * 3, y - q * S * .42, z * sd, z, q * .9 * sd, [.66, .84, .90], 1, Math.sin(q * 3.14) * .75 * k); } },
  stirs(e) { const X = this.FX, U = this.geo.cw; let n = 0, boss = null; for (const i of e.ids || []) { const v = this.V.get(i); if (!v) continue; v.slp = 0; n++; if (v.boss) { boss = v; continue; } const B = v.B; B.jolt = 1.4; B.hit(rnd(-.4, .4), -2.2, .9, 1); if (!this.g) continue; const p = this.foot(v), y = p.y + p.s * .1; X.after(.05 + n * .02, () => { if (!v.dead) this.glint(v); }); X.ev(.42, q => { const o = this.place(v), k = 1 - q; X.light(o.p.x, o.y - o.S * .4, o.S * 1.1, LAMP, .9 * k); X.ring(LG, o.p.x, y, U * (.25 + eo(q) * .6), [1, .74, .42], k * .9, .85, .07, .3, .4); }); X.puffs(p.x, y, 2, 70, U * .4, [.4, .42, .4], .45); }
    if (boss) { const p = this.foot(boss), y = p.y + p.s * .1, c = LC[boss.elt]; boss.B.strike('cast'); if (this.g) { X.lum(p.x, y - p.S * .4, p.S * 1.2, c, 1.1, .9); X.after(.3, () => { X.shock(p.x, y, p.S * .9, c, .7, .9, .07, 1.4); this.kick(this.cm ? 3 : 13); }); } sfx('boss', { id: boss.ty }); music('boss', { bio: this.C.bio, boss: this.C.boss }); this.wait += this.cm ? 300 : 700; }
    if (!n) return; sfx('stagger', { v: .55, rate: 1.5 }); sfx('spawn', { v: 1.2, rate: .8 }); this.kick(4); this.wait += this.cm ? 120 : 250; },
  ground(L, y0, y1, now) {
    const gk = this.gk, oy = this.oy, ox = this.ox, all = y1 - y0 > ROWS, c0 = all ? 0 : ox, c1 = all ? this.wd : ox + COLS, a = oy + y0, b = oy + y1 - 1, inn = p => p.wy >= a && p.wy <= b && p.c >= c0 && p.c < c1; let ch = 0; const was = this.gp.filter(inn), keep = this.gp.filter(p => !inn(p) || p.open), old = y1 - y0 <= WR ? new Uint8Array((y1 - y0) * WC) : null; for (let r = a; r <= b; r++) for (let c = c0; c < c1; c++) { const i = wrap_(r) * WC + c; if (old) old[(r - a) * WC + c] = gk[i]; gk[i] = 0; }
    for (const [y, q, k, n] of L) { const c = q + ox; if (y < y0 || y >= y1 || c < c0 || c >= c1) continue; if (KIND_[k]) gk[wrap_(oy + y) * WC + c] = KIND_[k]; else if (THING[k]) { const o = was.find(p => p.wy === oy + y && p.c === c && p.k === k && !p.open); if (o) { if (o.n !== n) o.nt = this.t; o.n = n; keep.push(o); } else keep.push({ thing: 1, k, wy: oy + y, c, n, h: Math.floor(h01(oy + y, c) * 997), lay: 0, key: 0, y: 0, ph: h01(c, oy + y) * 6, t0: now ? -9 : this.t }); } }
    this.gp = keep; for (let r = a; r <= b && !ch; r++) for (let c = c0; c < c1; c++) if (old[(r - a) * WC + c] !== gk[wrap_(r) * WC + c]) { ch = 1; break; } if (!ch) return; this.press(a - 1, b + 1); if (now) { for (let s = 0; s < 2; s++) for (let r = a - 1; r <= b + 1; r++) { const o = wrap_(r) * CX * SHX * 4; this.sh[s].cur.set(this.sh[s].want.subarray(o, o + CX * SHX * 4), o); } this.shOn = null; } else { this.r0 = this.r1 < this.r0 ? a - 1 : Math.min(this.r0, a - 1); this.r1 = Math.max(this.r1, b + 1); this.shT = .34; }
  },
  lid(e, k0 = 'chest') { const p = this.gp.find(p => (p.k === k0 || k0 === 'chest' && p.k === 'coffin') && !p.open && p.c === e.c && p.wy === e.y); if (!p) return 0; p.open = 1; const q = this.at(p.wy - this.oy, p.c - this.ox), s = q.s, X = this.FX; sfx('vault'); sfx('drop2', { v: .7 }); if (this.g) { X.shock(q.x, q.y, s * 1.7, LC.gold, .6, 1.1, .08, .6); X.sparks(q.x, q.y - s * .4, 22, 380, LC.gold); X.embers(q.x, q.y - s * .4, 12, 150, LC.gold, 1.1); X.ev(1.1, k => { const a = Math.min(1, k * 7) * Math.min(1, (1 - k) * 2.4); X.g.L[LF].seg(q.x - s * .5, q.y - s * .1, q.x - s * .9, q.y - s * 2.6, q.x + s * .9, q.y - s * 2.6, q.x + s * .5, q.y - s * .1, 0, 1, -1, 1, 1, .74, .3, a, a, M.LOOT, 1.1, p.ph * .1, .6); X.light(q.x, q.y - s * .5, s * 2.6, LC.gold, 1.1 * a); }); this.kick(4); } this.wait += this.cm ? 120 : 340; return 1; },
  shoreFx(dt) {
    const X = this.FX, T = this.t, U = this.geo.cw; for (const p of this.gp) { const r = p.wy - this.oy + this.off; if (r < -1.2 || r > ROWS + .8) continue; const q = this.at(p.wy - this.oy, p.c - this.ox), s = q.s, y = q.y + s * .10, l = clamp(Math.floor(r + .4), 0, ROWS - 1) + 1; X.spr(LG, A.GLOW, q.x + s * .05, y, s * 1.5, s * .62, 0, [.010, .028, .044], 1, .85, 1); if (LANDS.test(p.k)) { const on = !p.k.endsWith('_off'), k = .9 + .1 * Math.sin(T * 2.2 + p.ph); if (on) { X.light(q.x - s * .1, y - s * .9, s * 2.6, LAMP, .85 * k); X.ring(LG, q.x, y, s * .66, [1, .72, .36], .55 * k, .88, .05, .3, .42); if (Math.random() < dt * 2.4) X.motes(q.x, y - s * .7, 1, 34, [1, .76, .4], { s: .7, l }); } else X.ring(LG, q.x, y, s * .62, [.45, .55, .56], .3, .9, .04, .3, .42); X.spr(LG, A.GLOW, q.x, y + s * .02, s * 1.1, s * .36, 0, [.004, .012, .020], 1, .9, 1); continue; }
      if (p.k === 'coffin' || p.k === 'ferry' || p.k === 'wreck' || p.k === 'ribbell' || p.k === 'skull') { X.light(q.x, y - s * .5, s * 1.7, p.k === 'ferry' || p.k === 'skull' ? [1, .26, .16] : LC.gold, .4 + .1 * Math.sin(T * 1.7 + p.ph)); X.spr(LG, A.GLOW, q.x, y + s * .02, s * 1.3, s * .4, 0, [.004, .012, .020], 1, .95, 1); continue; }
      if (p.k === 'stair' || p.k === 'stair_shut' || p.k === 'sunk') { const o = p.k === 'stair' ? 1 : p.k === 'sunk' ? .5 : .42, f = .9 + .07 * Math.sin(T * 1.3 + p.ph) + .03 * Math.sin(T * 5.1 + p.ph); X.light(q.x, y - s * .35, s * (p.k === 'sunk' ? 1.7 : 3.4), LAMP, .8 * o * f); if (p.k !== 'sunk') X.spr(l, A.GLOW, q.x, y - s * .1, s * 1.7, s * .75, 0, [1, .62, .26], .22 * o * f, 1); if (Math.random() < dt * 1.6 * o) X.motes(q.x + rnd(-.7, .7) * s, y - s * .2, 1, 22, [1, .76, .4], { s: .7, l }); continue; }
      if (p.k === 'rock') { X.spr(LG, A.GLOW, q.x, y + s * .02, s * 1.05, s * .34, 0, [.004, .012, .020], 1, .95, 1); continue; }
      if (p.k === 'chest' || p.k === 'crate') { X.light(q.x, y - s * .3, s * 1.2, LC.gold, p.open ? .6 : .34 + .08 * Math.sin(T * 2 + p.ph)); if (!p.open && !this.cm) { const k = Math.sin(((T * .5 + p.ph) % 1) * 9.4); if (k > 0 && (T * .5 + p.ph) % 1 < .33) X.spr(LF, A.FLARE, q.x + s * .14, y - s * .52, s * .4 * k, s * .4 * k, .4, LC.gold, 1.6, 1); } } else if (p.k === 'jetty' || p.k === 'winch') { X.light(q.x, y - s * .4, s * 1.6, p.k === 'jetty' ? LC.mint : LC.gold, .34 + .06 * Math.sin(T * 1.6 + p.ph)); } else if (p.k === 'shrine') { X.light(q.x, y - s * .5, s * 1.7, LC.mint, .42 + .1 * Math.sin(T * 1.6 + p.ph)); X.ring(LG, q.x, y, s * .62, LC.mint, .5, .88, .05, .3, .42); if (Math.random() < dt * 4) X.motes(q.x, y - s * .2, 1, 40, LC.mint, { s: .8, l }); }
      else if (p.k === 'vent') { const n = p.n || 3, k = n <= 1 ? 1 : n === 2 ? .5 : .22, f = k * (.8 + .2 * Math.sin(T * (n <= 1 ? 14 : 4) + p.ph)); X.decal(LG, D.CRACK, q.x, y, s * .72, p.ph, LC.fire, .95, 1.3, .8 + k * 2.4, .8); X.light(q.x, y - s * .2, s * (1 + k * .7), LC.fire, .2 + .75 * f); X.spr(l, A.GLOW, q.x, y - s * .5, s * .7, s * .5, 0, LC.fire, .9 * f, 1); if (Math.random() < dt * (2 + k * 12)) X.embers(q.x, y - s * .5, 1, 40 + 90 * k, LC.fire, .9, l); if (Math.random() < dt * (1 + k * 3)) X.puffs(q.x, y - s * .6, 1, 16, s * .3, [.26, .22, .22], .4, { up: 34, l }); }
      else if (p.k === 'spore') { const c = this.C.bio === 3 ? [.66, .36, 1] : [.6, 1, .32], b = .6 + .4 * Math.sin(T * 1.9 + p.ph); X.decal(LG, D.ROT, q.x, y, s * .60, p.ph, c, .8, 1.3, .5 + b * .5, .6); X.light(q.x, y - s * .3, s * 1.1, c, .22 + .2 * b); if (Math.random() < dt * 2.6) X.p({ x: q.x + rnd(-.3, .3) * s, y: y - s * rnd(.3, .7), vx: rnd(-6, 6), vy: rnd(-26, -10), m: rnd(1, 1.8), s: rnd(4, 7), cell: A.SPORE, c, k: 1.5, wb: 10, l }); } }
    // fire stands on burning oil
    const fr = Math.max(-1, Math.floor(-this.off) - 1); for (let y = fr; y < fr + ROWS + 3; y++) for (let c = 0; c < COLS; c++) if (this.gk[wrap_(this.oy + y) * WC + c + this.ox] === 5) { const q = this.at(y, c), r = y + this.off, s = q.s, l = clamp(Math.floor(r + .4), 0, ROWS - 1) + 1; if (r < -1 || r > ROWS + .6) continue; const F_ = this.flameAt(y + this.oy, c + this.ox), n = this.Q > 1 ? 3 : 2; for (let i = 0; i < n; i++) { const a = h01(c * 7 + i, this.oy + y), z = s * (.42 + a * .28) * (1 + .1 * Math.sin(T * 7 + a * 20)); X.book(i === 1 ? LG : l, M.FLAME, q.x + (a - .5) * .62 * s + (i - 1) * s * .26, q.y + (i - 1) * s * .13 - z * .62, z, z * 1.7, (T * 30 + a * 35) % 35, LC.fire, .92 * F_ * (i === 1 && F_ < .9 ? 1.3 : 1), 1.1, .12, i & 1); } X.light(q.x, q.y - s * .2, s * 1.5, LC.fire, .42 + .08 * Math.sin(T * 19 + c * 3 + y)); if (Math.random() < dt * 1.6) X.embers(q.x, q.y - s * .3, 1, 50, LC.fire, 1, l); if (Math.random() < dt * .8) X.puffs(q.x, q.y - s * .7, 1, 18, s * .5, [.12, .11, .12], .42, { up: 40 }); }
    if (this.lullT > 0) { this.lullT -= dt; const k = Math.sin(Math.min(1, this.lullT / 1.5) * 3.14), p = this.meAt(); X.light(p.x, p.y - U * .3, this.W * .85, [1, .82, .56], .42 * k); X.light(this.W / 2, this.geo.top, this.W * .8, [.62, .85, .88], .30 * k); }
  },
});
// ================= 10.0: the rules' own events played out, the marks on the ground, and what stands over people =================
// Every square is a square of the whole shore, as in the rules. this.top is the first row of the window, this.cy the row the eye has got to, this.R the part of the picture the board may use.
// c.js talks to this and to nothing else here: start(v), send(events), rest(v), show(I), pickAt(x, y), speed, hurry().
Object.assign(RIGS, { m_hound: RIGS.hound, c_dog: RIGS.hound, m_husk: RIGS.m_husk || RIGS.husk });
for (const k of ['h_', 'c_', 'm_'])
  for (const id of {
    h_: ['pyre', 'storm', 'reaver', 'stalker', 'binder'],
    c_: ['deckhand', 'bell', 'powder', 'lamp', 'gunner', 'net', 'diver', 'captain', 'echo', 'decoy', 'rod'],
    m_: ['choir', 'husk', 'hound']
  }[k])
    TALL[k + id] = k === 'h_' ? 1.86 : 1.66;
TALL.c_decoy = 1.45;
TALL.c_rod = 1.9;
LOW.m_hound = 1;
const SMALL = 0.84,
  BOSSY = { b_harbour: 0.085, b_saint: 0.042, b_witch: 0.022, b_moth: 0.022, b_isolde: 0.045, b_dredge: 0.02, b_furnace: 0.02, b_council: 0.016, b_wheel: 0.02 };
const PQ = 96,
  MS = self.devicePixelRatio > 1.2 ? 1.5 : 1, // the sheet of marks is finer on a fine screen
  KC = {
    guard: '#e0a95a',
    might: '#ffcf5e',
    burn: '#ff8b3d',
    poison: '#a7d65a',
    bleed: '#ff6a63',
    chill: '#8fd8ff',
    shock: '#ffe85c',
    exposed: '#ff9fc0',
    weak: '#b9a7ff'
  },
  WN = { guard: 'Guard', might: 'Might', burn: 'Burn', poison: 'Poison', bleed: 'Bleed', chill: 'Chill', shock: 'Shock', exposed: 'Exposed', weak: 'Weakened' };
// signs, drawn in a 64 by 64 box
const SG = {
    blade: 'M56 3l5 5-33 33 6 6-5 5-8-8-11 12-6-6 12-11-8-8 5-5 6 6z',
    bow: 'M12 4c26 4 44 22 48 48l-6-2C48 30 34 16 14 10zM12 4l46 46-4 4L10 10zM6 50l36-36 8 8-36 36z',
    slam: 'M32 60L10 34h13V4h18v30h13z',
help: 'M32 4l25 26H42v12H22V30H7zM22 48h20v10H22z', // he makes the others stronger
    call: 'M8 24h12L44 8v48L20 40H8zM50 20c8 6 8 18 0 24z',
    shell: 'M32 3l25 8v18c0 16-10 26-25 32C17 55 7 45 7 29V11z',
    ice: 'M32 2l9 26-3 34h-12l-3-34zM14 26l6 12-2 24H8L6 40zM50 26l8 14-2 22H46l-2-24z',
    pull: 'M58 8v22c0 14-10 24-24 24-8 0-14-3-19-8l-9 8V30h24l-9 8c3 3 8 5 13 5 8 0 13-6 13-13V8z',
    mend: 'M26 6h12v20h20v12H38v20H26V38H6V26h20z',
    skull: IC.skull,
    wind: 'M14 4h36v7h-4c0 10-5 15-10 21 5 6 10 11 10 21h4v7H14v-7h4c0-10 5-15 10-21-5-6-10-11-10-21h-4z',
    burn: IC.flame,
    bleed: IC.drop,
    poison: IC.spore,
    chill: IC.spike,
    shock: IC.bolt,
    exposed: IC.eye,
    weak: IC.rend,
    cage: IC.cards,
    latch: IC.life,
    foot: 'M18 4h20v28c4 6 20 6 20 18v8H16zM16 60h42v3H16z'
  },
  SGP = {},
  sgp = k => SGP[k] || (SGP[k] = new Path2D(SG[k] || SG.blade));
// how each kind of blow looks: rng thrown, big a great one's
const KB = {
  shot: { rng: 1, k: 'shoot' },
  roll: { k: 'roll' },
  cross: { rng: 1, k: 'cast' },
  drop: { rng: 1, k: 'cast' },
  net: { rng: 1, k: 'net' },
  pot: { rng: 1, k: 'pot' },
  slam: { k: 'crush' },
  arc: { k: 'crush' },
  burst: { k: 'blow' },
  pull: { rng: 1, k: 'haul' }
};
const LOOKS = { glacierspike: 'proj', splitvolley: 'proj', venomfang: 'proj', stormleash: 'arc' };
Object.assign(Field.prototype, {
  // ---------- setting out ----------
  shoreInit() {
    this.off = this.ofx = this.ox = this.cx = this.oy = this.cy = this.cv_ = this.cum = this.pk0 = this.pkx = this.bf = 0;
    this.gp = [];
    this.wd = COLS;
    this.gk = new Uint8Array(WR * WC);
    this.sh = [0, 1].map(() => ({ want: new Uint8Array(SHX * SHY * 4), cur: new Uint8Array(SHX * SHY * 4) }));
    this.shT = 0;
    this.shOn = null;
    this.cq = [0, 0];
    this.r0 = 0;
    this.r1 = -1;
    this.lullT = this.fogK = this.dk = 0;
    this.I = {};
    this.top = 0;
  },
  start(v) {
    this.C = v;
    this.V.clear();
    this.N = [];
    this.q = [];
    this.fly = [];
    this.wait = this.pin = this.nap = 0;
    this.B = null;
    this.BQ = [];
    this.hurt = this.flash = this.shake = this.slow = this.stopT = 0;
    this.t0 = this.t;
    this.act = null;
    this.rush = this.pc = this.qk = 1;
    this.bigT = this.flare = this.swp = 0;
    this.did = [];
    this.I = {};
    this.FX.reset();
    this.scene = v.look ?? v.bio;
    this.airO = { 6: AIRS.harbour, 7: AIRS.under, 8: AIRS.street }[this.scene] || null;
    this.oy = this.ox = this.ofx = this.pk0 = this.pkx = this.bf = this.bk = 0;
    this.wd = v.w || COLS;
    this.left = this.cx = v.left || 0;
    this.cvx = 0;
    this.top = this.cy = v.top;
    this.cv_ = 0;
    this.off = -v.top;
    this.gp = [];
    this.gk.fill(0);
    this.shOn = null;
    for (const q of this.sh) (q.want.fill(0), q.cur.fill(0)); /* nothing of the last place lies about in this one */
    this.shT = 0;
    this.fire0 = '';
    this.L0 = [];
    this.laid(v.things);
    this.ground(this.L0, -2, Math.min(WR - 4, v.h + 2), 1);
    for (const t of v.things) if (t.open) for (const p of this.gp) if (p.wy === t.y && p.c === t.c) p.open = 1;
    for (const u of v.units) this.unit(u, 1);
    this.lights(v.fire);
    const two = k => (k === 'keg' ? ['prop/keg'] : ['mon/' + k, 'mon/' + k + '_a']),
      gk = this.floorKey(),
      first = [`bio/${this.scene}`, gk, ...v.units.flatMap(u => two(u.ty)), ...[1, 2, 3].map(n => `prop/${v.bio}_rock${n}`), 'prop/chest', 'prop/chest_open', 'prop/lantern'],
      keep = new Set([...first, ...v.pre.flatMap(two)]);
    const old = k => ((k.startsWith('bio') || k.startsWith('mon/b_')) && !keep.has(k)) || k.startsWith('v:') || k === 'scn';
    if (this.g) for (const k of [...this.g.T.keys()]) if (old(k)) this.g.drop(k);
    for (const [k, e] of [...BM])
      if (old(k)) {
        e.v?.close?.();
        BM.delete(k);
      }
    ART.load(first).then(() => ART.load([...keep]));
    this.pre = [...keep];
    this.fn = -1500;
    this.open = performance.now();
    if (this.g) {
      this.g.blank();
      this.g.rush = this.g.fr + 60;
    }
    this.size();
    this.paint();
    if (!this.raf) {
      this.last = performance.now();
      const f = n => {
        this.raf = requestAnimationFrame(f);
        const d = n - this.last;
        this.last = n;
        this.tune(d);
        this.step(Math.max(0, Math.min(50, d)) / 1000);
      };
      this.raf = requestAnimationFrame(f);
    }
  },
  pull() {},
  // everything that stands or lies on the ground, from the start or once something has changed there
  laid(things) {
    const v = this.C,
      S = new Set(things.map(t => t.y * this.wd + t.c)),
      at = t => (THING[t.k] ? t.k : 'shrine');
    this.L0 = [];
    for (let y = 0; y < v.h; y++)
      for (let c = 0; c < this.wd; c++) if (v.g[y][c] === DEEP || (v.g[y][c] && !S.has(y * this.wd + c))) this.L0.push([y, c, ['', 'rock', 'deep', 'oil', 'pool'][v.g[y][c]] || 'deep']);
    for (const t of things) this.L0.push([t.y, t.c, at(t)]);
  },
  things(L) {
    this.laid(L);
    this.fire0 = '-';
    this.ground(this.L0, 0, Math.min(WR - 4, this.C.h));
  },
  unit(u, still) {
    const n = {
      ...u,
      st: { ...u.st },
      w: u.s,
      h: u.s,
      X: u.c + (u.s - 1) / 2,
      Y: u.y + u.s - 1,
      shp: u.hp,
      in: still ? 1 : 0,
      roar: still ? 1 : 0,
      hit: 0,
      lunge: 0,
      kb: 0,
      stp: 0,
      vx: 0,
      ph: Math.random() * 6,
      sz: 1,
      tn: u.ally ? [1, 1, 1] : [rnd(0.96, 1.03), rnd(0.97, 1.03), rnd(0.96, 1.03)],
      ail: {},
      ax: [0, 0, 0, 0, 0, 0],
      mv: 0,
      pvx: 0,
      elt: u.ally ? 'fire' : BTY[this.C.bio],
      born: performance.now()
    };
    n.Y1 = n.Y;
    n.slk = n.slp ? 1 : 0;
    n.fa = Math.atan2(u.f[0], u.f[1]);
    n.B = new Body(Rig.of(n.ty), n);
    if (n.B.R.d.mill) {
      n.B.ta = n.B.tg = n.B.tv = 0;
      n.side = 0;
    }
    this.V.set(n.id, n);
    if (n.me) this.hero = n;
    const k = 'mon/' + n.ty;
    if (this.g && n.ty !== 'keg' && !this.g.T.has(k)) this.pre = [k, k + '_a', ...this.pre.filter(q => q !== k && q !== k + '_a')];
    return n;
  },
  // ---------- where the board lies ----------
  size() {
    const p = this.cv.parentElement.getBoundingClientRect(),
      b = (this.box || this.cv.parentElement).getBoundingClientRect();
    if (!p.width || !p.height || !b.width) return;
    const W = p.width,
      H = p.height,
      dp = devicePixelRatio || 1,
      ar = W * H,
      d = Math.min(this.Q < 2 ? 1.5 : 2, dp, Math.max(1, Math.sqrt(5e6 / ar)));
    this.W = W;
    this.H = this.Hc = H;
    this.d = d;
    this.R = { x: b.left - p.left, y: b.top - p.top, w: b.width, h: b.height };
    this.cv.style.height = this.ov.style.height = H + 'px';
    const w = Math.round(W * d),
      h = Math.round(H * d);
    if (this.ov.width !== w || this.ov.height !== h) {
      this.ov.width = w;
      this.ov.height = h;
    }
    this.dol = { k: 1, dy: 0, hz: 0 };
    if (this.g) {
      this.g.size(W, H, Math.min(dp, [0.8, 1, 1.35, 1.7, 2][this.Q], Math.sqrt([0.6e6, 1.1e6, 1.9e6, 3.2e6, 5.5e6][this.Q] / ar)));
      this.g.drop('scn');
    }
    this.lie();
    const G = this.geo;
    this.dol.hz = G.hz;
    if (this.g) this.g.grid(G);
  },
  // one true plane from the far edge to the near one. Past the far edge the shore curves away and is gone by the skyline
  lie() {
    const R = this.R,
      s0 = 0.86,
      a = 1 - s0;
    const HEAD_ = R.y > 8 ? 0.5 : 0.95, // (nothing lies over it on a phone on its side) room over the far row for whoever stands in it, in squares
      FLAT = 0.6; // no square is lower than this, to its width
    let cw = Math.min((R.w - 8) / COLS, 150),
      hd = cw * HEAD_,
      hh = R.h - hd - 6;
    const most = cw * ROWS * 0.9;
    if (hh > most) hh = most;
    else if (hh < cw * ROWS * FLAT) {
      cw = (R.h - 6) / (ROWS * FLAT + HEAD_);
      hd = cw * HEAD_;
      hh = cw * ROWS * FLAT;
    }
    const spare = R.h - hd - 6 - hh,
      top = R.y + hd + spare * 0.62,
      bot = top + hh,
      hz = top - Math.max(16, cw * 0.42),
      d0 = (hh * s0) / ROWS,
      g = top - hz,
      mx = R.x + R.w / 2;
    const sr = r => {
        if (r >= 0) return s0 / (1 - (a * r) / ROWS);
        const q = Math.exp((d0 * r) / g);
        return s0 * (1 - 0.5 * (1 - q) * (1 - q));
      },
      yr = r => (r >= 0 ? top + (hh * (sr(r) - s0)) / a : hz + g * Math.exp((d0 * r) / g)),
      ry = y => {
        if (y >= top) {
          const s = s0 + (a * (y - top)) / hh;
          return (ROWS * (1 - s0 / s)) / a;
        }
        return (g / d0) * Math.log(Math.max(0.001, (y - hz) / g));
      };
    this.geo = { mx, top, bot, cw, hz, s0, d0, sr, yr, ry, xr: (c, r) => mx + (c - COLS / 2) * cw * sr(r) };
  },
  sky() {
    return this.geo.hz;
  },
  frame(a) {
    const W = this.W,
      H = this.H,
      w = a ? a.naturalWidth || a.w : 1600,
      h = a ? a.naturalHeight || a.h : 1500,
      hz = this.geo.hz,
      s = Math.max((W + 34) / w, (hz + 8) / (h * 0.3)),
      ih = h * s,
      T = H - hz + 8;
    return { w: w * s, h: ih, y: hz - ih * 0.3, hz, ky: clamp((300 * s) / hz, 1, W > H ? 1.7 : 1.35), T, st: Math.max(0, T - ih * 0.7) };
  },
  at(y, c) {
    const G = this.geo,
      r = y + 0.62 + this.off,
      k = G.cw * G.sr(r);
    return { x: G.mx + (c - this.cx + 0.5 - COLS / 2) * k, y: G.yr(r), s: k };
  },
  foot(v) {
    const p = this.at(v.Y, v.X);
    if (v.boss) {
      p.S = this.geo.cw * 2.75;
      p.y += p.s * 0.22 + (BOSSY[v.ty] || 0) * 1.5 * p.S;
    } else p.S = p.s * BIG(v) * SMALL * (v.r ? 1.1 : v.cap != null ? 1.14 : 1) * (1 - 0.13 * (v.cr || 0));
    return p;
  },
  meAt() {
    return this.hero ? this.foot(this.hero) : { x: this.W / 2, y: this.H, s: this.geo.cw, S: this.geo.cw };
  },
  hand() {
    const p = this.meAt();
    return { x: p.x + p.S * 0.12, y: p.y - p.S * 0.52 };
  },
  foes() {
    return [...this.V.values()].filter(v => !v.dead && !v.ally && !v.leave && !v.slp);
  },
  face(v) {
    if (v.me) return v.fc ?? 1;
    if (Math.abs(Math.cos(v.fa || 0)) > 0.5) v.fc = Math.cos(v.fa) > 0 ? -1 : 1;
    return v.fc ?? (v.fc = v.ph > 3 ? 1 : -1);
  },
  // a finger means the square it is on. If nobody stands there, and it is not one that is lit, the body that covers the spot is meant
  pickAt(px, py) {
    const G = this.geo,
      r = G.ry(py),
      c = (px - G.mx) / (G.cw * G.sr(Math.max(0, r))) + COLS / 2;
    if (r < -0.9 || r > ROWS + 0.35 || c < -0.3 || c > COLS + 0.3) return null;
    const y = clamp(Math.floor(r), 0, ROWS - 1) + this.top,
      x = clamp(Math.floor(c + this.cx), this.left, this.left + COLS - 1),
      on = (v, y, c) => y >= v.y && y < v.y + v.h && c >= v.c && c < v.c + v.w,
      L = [...this.V.values()].filter(v => !v.dead && !v.leave && v.in > 0.5);
    /* Move is open, a card or an order is in hand, or this square is chosen already: a lit square under the finger is meant, whoever's hat, plate or prize leans over it */
    if (r > -0.05 && this.meant(y, x)) return [y, x];
    if (!this.I.lit?.size && !this.I.free) for (const v of L) if (v.wear && v.wx != null && Math.hypot(px - v.wx, py - v.wy_) < v.wS * 0.36) return [v.y, v.c];
    /* a plate is as good as whoever it belongs to, wherever it had to go */ if (!this.I.lit?.size && !this.I.free && !this.busy() && this.sl?.I === this.I)
      for (const q of this.sl.L)
        if (px > q.x0 && px < q.x1 && py > q.y0 && py < q.y1) {
          const v = q.mine ? this.hero : q.u?.v;
          if (v && !v.dead) return [v.y, v.c];
        }
    if (r > -0.05 && (L.some(v => on(v, y, x)) || this.I.lit?.has(y * this.wd + x))) return [y, x];
    let b = null;
    for (const v of L) {
      if ((v.me || v.ally) && r > -0.05) continue;
      /* your own hat never hides a square */ if (v.boss && r > -0.05 && this.I.ok?.has(y * this.wd + x)) continue;
      const o = this.place(v);
      if (Math.abs(px - o.p.x) < o.S * 0.26 && py < o.y + 4 && py > o.y - o.S * (LOW[v.ty] ? 0.6 : 0.86) && (!b || v.Y > b.Y)) b = v;
    }
    return b ? [b.y, b.c] : r > -0.25 ? [y, x] : null;
  },
  // is this square one that is being chosen now: lit for the card or the order in hand, or a square to walk to while Move is open or once it has been touched
  meant(y, x) {
    const I = this.I,
      k = y * this.wd + x;
    return !!I.lit?.has(k) || (!!I.ok?.has(k) && (!!I.free || I.at === k));
  },
  // ---------- playing it out ----------
  send(L) {
    this.weigh(L);
    this.q.push(...L);
  },
  busy() {
    return this.q.length > 0 || this.wait > 0 || !!this.pin;
  },
  hurry() {
    this.rush = this.rush > 1 ? 9 : 3.5; /* one tap hastens it, a second one ends it */
  },
  // the state after everything has been played: what stands where is put right to the last figure
  rest(w) {
    const seen = new Set();
    for (const u of w.units) {
      seen.add(u.id);
      let v = this.V.get(u.id);
      if (!v || v.dead || v.leave) {
        if (v) this.V.delete(u.id);
        v = this.unit(u, 1);
      }
      const { hp, max, g, y, c, f, slp, r } = u;
      if (v.y !== y || v.c !== c) v.wp = null;
      Object.assign(v, { hp, max, g, y, c, f, slp, r, foot: u.foot, foot0: u.foot0, st: { ...u.st }, chg: u.chg, pose: u.pose, tr: u.tr, drown: 0 });
      v.w = v.h = v.s = u.s;
    }
    for (const v of this.V.values()) if (!seen.has(v.id) && !v.dead && !v.leave) v.slp ? (v.leave = this.t) : this.V.delete(v.id);
    if (w.top !== this.top) this.top = w.top;
    if (w.left != null) this.left = w.left;
    this.lights(w.fire);
    this.thr = 0;
    /* what is still in the air makes room for what comes next */ for (const n of this.N) if (!n.crit) n.d = Math.max(0.35, Math.min(n.d, n.t + 0.7));
    this.act = null;
    this.rush = this.pc = 1;
    this.nf = 0;
  },
  lights(fire) {
    const k = Object.keys(fire).join();
    if (k === this.fire0) return;
    this.fire0 = k;
    this.ground([...this.L0, ...Object.keys(fire).map(k => [Math.floor(k / this.wd), k % this.wd, 'fire'])], this.top - 1, this.top + ROWS + 1);
  },
  // look a third of a second into the queue, so a creature has already drawn back by the time its blow is due
  ahead2() {
    let eta = Math.max(0, this.wait),
      n = 0;
    for (const e of this.q) {
      if (eta > 520 || n++ > 30) return;
      if (e.t === 'move') eta += 75 * this.pc;
      else if (e.t === 'blow') {
        const v = this.V.get(e.id);
        if (!v || e.pre || v.dead) continue;
        const t = v.B.R.d.t,
          lead = t[0] + t[1] * 0.8;
        if (eta <= lead * 1000) {
          e.pre = 1;
          this.wind(v, KB[e.k] || {}, 0);
          v.B.sk = lead / Math.max(v.boss ? 0.2 : 0.12, eta / 1000);
          this.aimed(v, this.mark_(e));
          this.crouch(v);
        }
        return; /* one draws back at a time */
      } else if (e.t === 'hit') eta += 95 * this.pc;
      else if (/^(spawn|die|rest)$/.test(e.t)) return;
    }
  },
  // begin a blow that was not seen coming; returns how long until it lands
  swing(v, e, o) {
    const t = v.B.R.d.t,
      l = t[0] + t[1] * 0.8;
    if (e.pre) return v.B.at >= 0 && v.B.at < l ? Math.min(0.2, (l - v.B.at) / v.B.sk) : 0;
    this.wind(v, o, 0);
    const s = v.boss ? 0.2 : 0.13;
    v.B.sk = l / s;
    this.aimed(v, this.mark_(e));
    this.crouch(v);
    return this.cm ? 0.04 : s;
  },
  roll(dt) {
    const x = this.cy - this.top,
      c0 = this.cy;
    if (this.cm || (Math.abs(x) < 0.002 && Math.abs(this.cv_) < 0.01)) {
      this.cy = this.top;
      this.cv_ = 0;
    } else {
      const w = 11,
        e = Math.exp(-w * dt),
        t = (this.cv_ + w * x) * dt;
      this.cy = this.top + (x + t) * e;
      this.cv_ = (this.cv_ - w * t) * e;
    }
    const d = c0 - this.cy;
    this.cum += d;
    this.off = -this.cy;
    const z = this.cx - this.left,
      x0 = this.cx;
    if (this.cm || (Math.abs(z) < 0.002 && Math.abs(this.cvx) < 0.01)) {
      this.cx = this.left;
      this.cvx = 0;
    } else {
      const w = 11,
        e = Math.exp(-w * dt),
        t = (this.cvx + w * z) * dt;
      this.cx = this.left + (z + t) * e;
      this.cvx = (this.cvx - w * t) * e;
    }
    const dx = x0 - this.cx;
    if (Math.abs(d) + Math.abs(dx) > 1e-5) this.ride(d, dx);
    for (const v of this.V.values()) {
      if (v.leave && this.t - v.leave > 0.8) this.V.delete(v.id);
      if (v.fa != null && v.f) {
        const to = Math.atan2(v.f[0], v.f[1]);
        let q = to - v.fa;
        q = Math.atan2(Math.sin(q), Math.cos(q));
        v.fa += q * Math.min(1, this.rdt * 12);
      }
    }
    if (this.shT > 0) {
      this.shT -= this.rdt;
      const k = this.shT <= 0 ? 1 : 1 - Math.pow(0.0006, this.rdt);
      for (let s = 0; s < 2; s++) {
        const a = this.sh[s].cur,
          b = this.sh[s].want;
        for (let r = this.r0; r <= this.r1; r++) {
          const o = wrap_(r) * CX * SHX * 4;
          for (let i = o, e = o + CX * SHX * 4; i < e; i++) if (a[i] !== b[i]) a[i] += k === 1 ? b[i] - a[i] : Math.round((b[i] - a[i]) * k) || Math.sign(b[i] - a[i]);
        }
      }
      this.shOn = null;
      if (this.shT <= 0) {
        this.r0 = 0;
        this.r1 = -1;
      }
    }
  },
  // Whoever stands in front of something that matters goes thin: another body, or the square you have touched or aim at. You never go below about 60%, never while a blow is being played, and of bodies only for a low one: the rest look out over you.
  // Nobody goes thin for a square that could merely be walked to. A figure never leaves its square for it
  apart() {
    const k = Math.min(1, this.rdt * 8),
      L = [...this.V.values()].filter(v => !v.dead && !v.leave),
      I = this.I,
      hot = I.look;
    if (this.apI !== I) {
      const F = (this.apF = new Set()),
        a = p => F.add(p[0] * 100 + p[1]);
      this.apI = I;
      for (const p of I.aim || []) a(p);
      if (I.path?.length) a(I.path[I.path.length - 1]);
      if (I.go) a(I.go[1]);
      if (I.aimT && this.obj?.k === 'hold') a([this.obj.y, this.obj.c]); /* nobody hides the winch */
    }
    const over = (o, y, c, w, h, tall, less) => L.some(t => t !== o && t.y + t.h - 1 < y && t.y + t.h - 1 >= y - tall && t.c < c + w && t.c + t.w > c && !(less && (t.boss || t.thing || t.slp || (less === 1 && !LOW[t.ty])))),
      hides = (v, tall) => {
        if (this.apF.size) for (let y = v.y - tall; y < v.y; y++) for (let c = v.c; c < v.c + v.w; c++) if (this.apF.has(y * 100 + c)) return 1;
        return 0;
      };
    for (const v of L) {
      const big = v.me || v.boss || v.r || (TALL[v.ty] || 0) >= 1.8,
        tall = v.boss ? 2 : 1,
        free = v.id !== hot && v.id !== this.act && !(v.me && this.busy()),
        plain = !v.me && !v.boss,
        hid = free && big && hides(v, tall),
        on = (free || plain) && over(v, v.y, v.c, v.w, v.h, tall, v.me ? 1 : v.boss ? 2 : 0),
        n = !free ? 0 : hid || on ? (v.me ? 0.38 : v.boss ? 0.36 : hid ? 0.5 : 0.62) : 0;
      /* one of a crowd: only his head goes thin before whoever stands behind him, his feet stay, and all of them draw in a little */ v.hd = plain && on && !hid ? 1 : 0;
      const cr = plain && (on || L.some(t => t !== v && !t.me && !t.boss && t.y > v.y && t.y - v.y <= 1 && t.c === v.c)) ? 1 : 0;
      v.cr = (v.cr ?? cr) + (cr - (v.cr ?? cr)) * k;
      v.fd = (v.fd || 0) + (n - (v.fd || 0)) * k;
      if (v.fd < 0.004) v.fd = 0;
    }
    for (const p of this.gp)
      if (p.k === 'rock') {
        const n = over(p, p.wy, p.c, 1, 1, 1) ? 0.5 : 0;
        p.fd = (p.fd || 0) + (n - (p.fd || 0)) * k;
      }
    for (const v of this.V.values()) if (v.leave) v.fd = clamp((this.t - v.leave) * 1.5, 0, 0.95);
  },
  posed(v, E) {
    const p = v.pose;
    E.hold = p === 'wind' || p === 'aim' ? 1 : 0;
    E.shake = p === 'wind' ? 0.8 : 0;
    E.crouch = p === 'shell' ? 1 : 0;
  },
  // what is said over somebody: 6_say.js
  // the bronze ring gives way: pieces of it drop where it stood
  shatter(y, c, n) {
    const p = this.at(y, c),
      X = this.FX,
      U = p.s;
    sfx('stagger', { v: 0.5, rate: 1.4 });
    sfx('block', { v: 0.6, rate: 0.7 });
    if (!this.g) return;
    X.ev(0.5, q => X.ring(LG, p.x, p.y + q * 6, U * (0.46 + q * 0.1), [0.9, 0.6, 0.26], (1 - q) * 1.1, 0.84, 0.1, 0.5, 0.5));
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU;
      X.p({
        x: p.x + Math.cos(a) * U * 0.44,
        y: p.y + Math.sin(a) * U * 0.24,
        vx: Math.cos(a) * rnd(20, 70),
        vy: rnd(-90, -30),
        g: 520,
        m: rnd(0.4, 0.7),
        s: rnd(7, 13),
        s1: 6,
        cell: A.SHARD,
        c: [0.95, 0.62, 0.28],
        k: 1.1,
        r: a,
        vr: rnd(-7, 7),
        fl: p.y + 12
      });
    }
  },
  surge(L, c) {
    const X = this.FX;
    if (!this.g) return;
    L.forEach(([y, q]) => {
      const p = this.at(y, q);
      X.after(rnd(0.12), () => {
        X.spray(p.x + rnd(-0.2, 0.2) * p.s, p.y, 'wet', 0.7);
        X.ev(0.42, k => {
          X.ring(LG, p.x, p.y, p.s * (0.15 + eo(k) * 0.4), c, (1 - k) * 1.1, 0.85, 0.08, 0.3, 0.45);
          X.spr(LG, A.GLOW, p.x, p.y, p.s * 1.2, p.s * 0.7, 0, c, 0.5, 1 - k);
        });
      });
    });
  },
  goal(e) {
    const L = e.sq || [],
      m = this.hero;
    if (!L.length) return this.meAt();
    const q = (m && L.find(p => p[0] === m.y && p[1] === m.c)) || L[L.length - 1];
    return this.at(q[0], q[1]);
  },
  rays(e) {
    const m = this.hero,
      d = e.dir || [-1, 0],
      g = new Map();
    for (const [y, c] of e.cells) {
      const s = d[0] ? (y - m.y) / d[0] : (c - m.c) / d[1],
        o = d[0] ? c - m.c : y - m.y,
        q = g.get(o);
      if (!q || s > q[0]) g.set(o, [s, y, c]);
    }
    return [...g].map(([o, [, y, c]]) => {
      const a = this.at(m.y + (d[0] ? 0 : o), m.c + (d[0] ? o : 0)),
        t = this.at(y + d[0] * 0.4, c + d[1] * 0.4);
      return [
        { x: a.x, y: a.y - a.s * 0.4, s: a.s },
        { x: t.x, y: t.y - t.s * 0.3 }
      ];
    });
  },
  struck(e) {
    const X = this.FX,
      L = e.sq || [],
      m = this.hero;
    if (this.g)
      L.forEach(([y, q], i) => {
        const p = this.at(y, q),
          me = m && y === m.y && q === m.c;
        X.after(e.rng ? i * 0.02 : 0.03, () => {
          X.ev(0.3, k => {
            X.spr(LF, A.CLAW, p.x, p.y - p.s * 0.2 + k * 6, p.s * 1.1, p.s * 0.95, 0, [1, 0.42, 0.26], me ? 2 : 1, 1 - k);
            X.ring(LG, p.x, p.y, p.s * (0.2 + k * 0.4), [1, 0.3, 0.16], (1 - k) * 0.9, 0.85, 0.08, 0.3, 0.4);
          });
        });
      });
  },
  run(e) {
    const X = this.FX,
      g = this.g,
      V = this.V,
      v = e.id != null ? V.get(e.id) : null,
      U = this.geo.cw,
      pan = v ? { x: this.foot(v).x / this.W } : {};
    let w = 0;
    switch (e.t) {
      case 'cast': {
        const m = this.hero,
          h = m && this.meAt(),
          c = LC[e.ty] || LC.phys,
          look = {
            id: e.look,
            rad: e.area === 'ring' || e.area === 'spot' ? Math.max(1, Math.round((Math.sqrt(e.cells.length) - 1) / 2)) : 1,
            y: e.y,
            c: e.c,
            cells: e.cells,
            swing: e.swing,
            ty: e.ty,
            dir: e.dir
          };
        // a card with a blow in it: he draws back, longer for a heavier one, and what he does goes out at the end of that
        const z = e.z || 0,
          W = this.cm ? 60 : [70, 95, 125, 155][z],
          fx = ms => (ms / 1000) * XR;
        if (m) this.coil(m, e.y === m.y && e.c === m.c ? null : this.at(e.y, e.c), W, e.swing ? '' : 'cast', e.swing ? 1 : 0.5);
        sfx('cast_' + (e.ty || 'phys'), { v: z === 1 ? 0.8 : 1 });
        w = W;
        if (!g) break;
        if (e.swing && m) {
          const p = this.at(e.y, e.c),
            a = Math.atan2((p.y - h.y) * 1.5, p.x - h.x);
          X.after(fx(W - 30), () => {
            if (e.area === 'one') X.slash(h.x + Math.cos(a) * U * 0.2, h.y - U * 0.34 + Math.sin(a) * U * 0.2, U * (z > 1 ? 1.2 : 1.05), a - 1.1, 2.2, z > 1 ? 0.34 : 0.22, c, 0.36, { fy: 0.7 });
            if (e.area !== 'one') X.cast(look);
          });
        } else if (LOOKS[e.look]) {
          X.after(fx(W - 40), () => X.cast(look));
          (e.ids || []).forEach((i, n) => {
            const t = V.get(i);
            if (!t) return;
            const o = { id: e.look, to: [t.Y, t.X], ty: e.ty };
            X.after(fx(W - 40) + n * 0.03, () => (LOOKS[e.look] === 'arc' ? X.arc(o) : X.proj(o)));
          });
          w = W + 45;
        } else {
          X.after(fx(W - 40), () => X.cast(look));
          w = z ? W + 50 : W;
        }
        break;
      }
      case 'hit':
        if (v) {
          const l = Math.max(0, e.d - e.g),
            by = V.get(e.by);
          v.hp = Math.max(0, v.hp - l);
          v.g = Math.max(0, v.g - e.g);
          v.last = e.ty;
          this.act = v.me ? e.by : this.act;
          if (v.me) this.hurtMe(e, l, by);
          else {
            const k = clamp(l / Math.max(1, v.max), 0, 1),
              s = e.z || 1;
            if (!e.d && !e.g && this.wardBreak(v)) {
              this.jar(v, this.wayOf(v, by), 1, e.ty);
              w = 60;
              break;
            }
            if (e.g) this.clang(v, by, this.wayOf(v, by), l > 0);
            if (l || !e.g) this.blow(v, by, e, s);
            else {
              v.hit = 0.4;
              v.hz = 1;
              v.hc = LC.gold;
              this.hold(45);
            }
            const z = Math.round([0, 17, 23, 31][s] + 7 * Math.min(1, k * (v.boss ? 3 : 1)));
            if (l || !e.g) {
              const n = this.tell(
                v,
                String(l),
                e.back ? 'crit' : v.ally ? 'ouch' : Glyph.st[e.ty] ? e.ty : 'phys',
                z + (e.back ? 5 : 0),
                e.back ? 'from behind' : e.shell ? 'shell' : ''
              );
              if (s > 2) n.crit = 1;
            }
            if (e.g) {
              this.kept_(v, e.g);
              this.clank(0);
            }
            if (l || !e.g) this.ring_(v, e, s, pan);
            /* several bodies in one sweep are struck as good as together; the last one is given its moment */ w = v.ally ? 110 : this.q[0]?.t === 'die' ? 12 : this.more(/^(hit|cast|blow|tick|bump)$/) ? 28 : 120;
          }
        }
        break;
      case 'tick':
        if (v) {
          const blunt = e.k === 'bump',
            gg = blunt ? Math.min(v.g, e.d) : 0,
            l = e.k === 'spark' ? Math.max(0, e.d - v.g) : e.d - gg;
          v.g -= gg;
          v.hp = Math.max(0, v.hp - l);
          v.hit = 0.7;
          v.hz = 1;
          if (blunt) this.blow(v, null, { d: e.d, w: this.bw }, e.z || 1);
          v.hc = e.k === 'burn' ? LC.fire : e.k === 'poison' ? LC.dot : blunt ? LC.gold : LC.blood;
          if (g) X.hit(v, { ty: 'dot', d: e.d });
          const z = !v.me && !v.ally && !blunt && v.in > 0.5 ? e.z || 1 : 1;
          if (z > 1) {
            const p = this.foot(v),
              c = e.k === 'burn' ? LC.fire : e.k === 'poison' ? LC.dot : LC.blood;
            v.hz = z;
            this.blow(v, null, { d: e.d, w: [0, -1], ty: e.k === 'burn' ? 'fire' : 'dot' }, z);
            if (g) {
              X.lum(p.x, p.y - p.S * 0.4, p.S * (z > 2 ? 2.6 : 1.7), c, 1.2, 0.4);
              if (e.k === 'burn') {
                X.flash(p.x, p.y - p.S * 0.4, p.S * (z > 2 ? 1.2 : 0.8), c, 1.1, 0.2, A.STAR);
                X.embers(p.x, p.y - p.S * 0.4, z > 2 ? 26 : 14, 300, c, 1.3);
              }
            }
            sfx(e.k === 'burn' ? 'boom' : 'crit', { v: 0.55 + 0.2 * z, rate: 1.15, ...pan });
          }
          this.tell(
            v,
            (v.me ? '-' : '') + l,
            KC[e.k] || (v.me ? 'ouch' : 'phys'),
            v.me ? 22 : [17, 17, 27, 36][z],
            WN[e.k] || (e.k === 'spike' ? 'spikes' : e.k === 'deep' ? 'deep water' : e.k === 'pay' ? 'paid' : e.k === 'held' ? 'held back' : '')
          );
          if (v.me) this.hurt = Math.max(this.hurt, 0.4);
          sfx(/burn|poison|bleed/.test(e.k) ? e.k : 'hit', { ty: 'phys', ...pan });
          w = v.me ? 110 : z > 1 ? [0, 0, 150, 420][z] : this.q[0]?.t === 'die' ? 15 : 40;
        }
        break;
      case 'die':
        if (v && !v.dead) {
          v.hp = 0;
          v.dead = 0.001;
          this.thrown(v, v.hz);
          this.fell2(v, e);
          if (g) X.die(v, e);
          if (v.boss) {
            this.great(v);
            this.shake = 18;
            this.flash = 0.2;
            sfx('bossdie');
            w = this.cm ? 400 : 850;
          } else if (v.me) {
            sfx('portal');
            this.flash = 0.5;
            this.fc = [0.7, 0.08, 0.08];
            w = 900;
          } else {
            sfx('die', { r: v.r, ...pan });
            if (v.ally && !v.thing) this.tell(v, 'falls', '#ff9a82', 18);
            w = v.ally ? (v.thing ? 60 : 170) : this.more(/^(hit|cast|blow|tick|move|theirs)$/) ? 25 : 130;
          }
        }
        break;
      case 'flee':
        if (v) {
          v.leave = this.t;
          v.hp = 0;
          v.y = this.top - 2;
          v.f = [-1, 0];
          v.pose = null;
          if (!this.nf++) {
            this.big('They leave', '#ffe2a0', e.why === 'harmless' ? 'Nobody is left who could hurt you' : 'What they carry they drop', 1);
            sfx('tide_down', { v: 0.7 });
            sfx('a_cry', { v: 0.7 });
            w = 260;
          }
          if (g) {
            const p = this.foot(v);
            X.puffs(p.x, p.y, 3, 90, U * 0.5, [0.4, 0.42, 0.4], 0.5);
          }
        }
        break;
      case 'drown':
        if (v) {
          v.drown = 1;
          v.y = e.y;
          v.c = e.c;
          this.tell(v, 'drowns', '#bfe8ec', 18);
          sfx('a_drip', { ...pan, v: 2.4 });
          sfx('tide_up', { v: 0.8, rate: 1.3 });
          if (g) {
            this.kick(6);
            const p = this.at(e.y, e.c);
            for (let i = 0; i < 3; i++)
              X.after(0.1 + i * 0.13, () => {
                for (let j = 0; j < 4; j++) X.spray(p.x + rnd(-0.3, 0.3) * p.s, p.y, 'wet', 1 - i * 0.22);
                X.ev(0.9, q => X.ring(LG, p.x, p.y, p.s * (0.2 + eo(q) * 0.9), [0.72, 0.92, 0.92], 1 - q, 0.88, 0.06, 0.3, 0.4));
              });
          }
          w = 160;
        }
        break;
      case 'st':
        if (v) {
          v.st[e.k] = e.k === 'exposed' || e.k === 'weak' ? Math.max(v.st[e.k] || 0, e.n) : (v.st[e.k] || 0) + e.n;
          this.lays_(v, e.k, CRN[e.k] ? e.n : 0);
          if (e.k === 'chill' && v.st.chill >= 3 && !v.me && g) X.iceBurst(this.foot(v).x, this.foot(v).y, U * 0.7, 0.8);
          sfx({ burn: 'burn', poison: 'poison', bleed: 'bleed', chill: 'chill', shock: 'shock' }[e.k] || 'hex', { v: 0.7, ...pan });
          w = 10;
        }
        break;
      case 'ease':
        if (v) {
          /* walked off, closed or breathed out: said in what is left of it */
          if (e.n) v.st[e.k] = e.n;
          else delete v.st[e.k];
          if (v.me) this.tell(v, e.n ? `${WN[e.k]} ${e.n}` : { burn: 'Burn gone', bleed: 'Bleed closes', poison: 'Poison gone' }[e.k], e.n ? KC[e.k] : '#a9f0e4', 15);
          if (g && e.k === 'burn') X.puffs(this.foot(v).x, this.foot(v).y - U * 0.3, 2, 40, U * 0.45, [0.6, 0.7, 0.72], 0.4);
          w = v.me && !e.n ? 60 : 10;
        }
        break;
      case 'foot':
        if (v) {
          v.foot = e.n;
          /* no words: a wedge is knocked out from under him, or all of them are driven in again */ if (!e.up) (v.fk ||= []).push([e.n, this.t]);
          if (!e.up && e.n) {
            sfx('a_creak', { v: 0.9, ...pan });
            if (g) this.kick(3);
          }
          w = e.up || e.n ? 45 : 0;
        }
        break;
      case 'trip':
        if (v) {
          v.foot = 0;
          this.tell(v, 'Goes down', '#ffd27a', 25, 'misses a turn, Exposed').d = 1.1;
          sfx('hit_phys', { v: 1.3, rate: 0.7, ...pan });
          if (g) {
            const p = this.foot(v);
            X.puffs(p.x, p.y, 8, 200, U * 0.8, [0.5, 0.44, 0.36], 0.7);
            X.ev(0.5, q => X.ring(LG, p.x, p.y, p.s * (0.3 + eo(q) * 1.1), [1, 0.78, 0.42], 1 - q, 0.88, 0.07, 0.3, 0.4));
            this.kick(9);
          }
          w = 230;
        }
        break;
      case 'firm':
        if (v && this.t - (v.fmT ?? -9) > 1.2) {
          v.fmT = this.t;
          if (e.n) this.tell(v, '', '#c9c0aa', 14, `${e.n} held back`);
          w = 30;
        }
        break;
      case 'over_':
        if (v) {
          this.tell(v, 'misses a turn', '#c9c0aa', 15);
          w = 60;
        }
        break;
      case 'out':
        if (v) {
          delete v.st.burn;
          if (g) X.puffs(this.foot(v).x, this.foot(v).y - U * 0.3, 2, 40, U * 0.5, [0.6, 0.7, 0.72], 0.4);
        }
        break;
      case 'guard':
        if (v) {
          v.g += e.n;
          v.gf = 1;
          v.gp = this.t; /* the figure on his shield goes up, and leaps: nothing flies for it */
          sfx('ward', { v: 0.9, ...pan });
          if (g) {
            const p = this.foot(v);
            X.ev(0.4, q => X.ring(LG, p.x, p.y + p.s * 0.06, p.s * (0.75 - eo(q) * 0.29), [1, 0.7, 0.34], 1 - q * 0.4, 0.85, 0.1, 0.4, 0.5));
          }
          w = v.me ? (this.more(/^(hit|theirs|cast)$/) ? 45 : 110) : 35;
        }
        break;
      case 'drop':
        if (v) {
          const lost = v.g - e.n;
          v.g = e.n;
          if (lost > 0) {
            this.shatter(v.y0 ?? v.y, v.c0 ?? v.c);
            if (v.me) this.tell(v, `-${lost} Guard`, KC.guard, 16);
            w = v.me ? 60 : 20;
          }
        }
        break;
      case 'move':
        if (v) {
          v.y0 = v.y;
          v.c0 = v.c;
          if (e.how === 'walk' && !v.me) v.f = [Math.sign(e.y - v.y), Math.sign(e.c - v.c)];
          if (v.me && e.c !== v.c) v.fc = e.c > v.c ? 1 : 1;
          v.y = e.y;
          v.c = e.c;
          const far = Math.abs(v.y - v.y0) + Math.abs(v.c - v.c0) > 1;
          if (e.wk) {
            /* all his steps come at once: he goes square by square, never across a corner */ (v.wp ??= []).push([v.y + v.h - 1, v.c + (v.w - 1) / 2]);
            v.wsp = 8;
          } else v.wp = null;
          if (e.how === 'drag' || e.how === 'push') {
            v.drag = 1;
            if (g && e.how === 'drag') this.heels(v);
          }
          if (e.how === 'blink' && far) {
            if (g) {
              const p = this.at(v.y0, v.c0);
              X.puffs(p.x, p.y - U * 0.3, 4, 80, U * 0.6, [0.3, 0.4, 0.42], 0.5);
            }
            v.X = v.c;
            v.Y = v.y;
          }
          if (e.how === 'walk') sfx('step', { v: v.me ? 1 : 0.6, ...pan });
          const on = this.q.find(x => x.t !== 'turnto' && x.t !== 'plan'),
            own = on && on.id === v.id; /* while he walks, somebody whose business it is not may already begin his */
          w = v.me ? (this.q[0]?.t === 'scroll' ? 90 : 95) : e.how === 'follow' || e.how === 'swap' ? 10 : own ? (on.t === 'blow' ? 85 : 62) : 24;
          if (e.how === 'push') {
            v.shv = 1; /* he flies, and is there when the rock is */
            w = own && /^(move|bump)$/.test(on.t) ? 72 : 60;
          }
        }
        break;
      case 'bump':
        if (v) {
          const gg = Math.min(v.g, e.d);
          v.g -= gg;
          v.hp = Math.max(0, v.hp - e.d + gg);
          this.crash(v, e);
          this.tell(v, String(e.d - gg), 'phys', 25, 'crash');
          w = this.q[0]?.t === 'die' ? 60 : 110;
        }
        break;
      case 'stuck':
        if (v) this.tell(v, 'too heavy', '#c9c0aa', 14);
        break;
      case 'turnto':
        if (v && e.f) v.f = e.f;
        /* struck from behind, and now he faces you: said, because his back is gone */ if (v && e.how === 'felt') {
          this.tell(v, 'turns to face you', '#ffd98a', 15);
          sfx('a_creak', { v: 1.2 });
          w = 90;
        }
        break;
      case 'shake':
        if (v) {
          /* half of his Burn, Poison and Bleed is gone (fight.js) */ for (const k of ['burn', 'poison', 'bleed']) if (v.st[k] && !(v.st[k] = Math.floor(v.st[k] / 2))) delete v.st[k];
          this.tell(v, 'shakes off half', '#e9dcc0', 17, 'Burn, Poison, Bleed');
          sfx('hit_phys', { v: 0.8 });
          if (g) {
            const p = this.foot(v);
            X.puffs(p.x, p.y - p.s * 0.5, 6, 160, U * 0.7, [0.5, 0.44, 0.36], 0.6);
            this.kick(6);
          }
          w = 170;
        }
        break;
      case 'jump': {
        const a = V.get(e.a),
          b = V.get(e.b);
        if (a && b && g) X.arc({ from: [a.Y, a.X], to: [b.Y, b.X], ty: 'light' });
        sfx('hit_light');
        w = 90;
        break;
      }
      case 'thunder':
        this.big('Thunder', '#ffe58a', '', 0);
        sfx('a_thunder', { v: 2 });
        for (const i of e.ids) {
          const t = V.get(i);
          if (t && g) {
            const p = this.foot(t);
            X.strike(p.x + rnd(-26, 26), -12, p.x, p.y, LC.light, 7, 0);
          }
        }
        this.kick(9);
        w = 140;
        break;
      case 'boom': {
        const p = this.at(e.y, e.c);
        if (g) X.boom(p.x, p.y, p.s * (e.r * 1.1 + 0.55), LC[e.ty] ? e.ty : 'fire', 1);
        sfx('boom', { ty: e.ty, x: p.x / this.W });
        this.kick(8);
        w = 60;
        break;
      }
      case 'fire':
        if (e.on) {
          sfx('burn', { v: 1.1 });
          const o = {};
          for (const k of this.fire0.split(',')) if (k) o[k] = 1;
          for (const [y, c] of e.L) if ((v => v === 0 || v === GROUND.oil.g)(this.C.g[y]?.[c])) o[y * this.wd + c] = 1;
          this.lights(o);
          if (g)
            for (const [y, c] of e.L) {
              const p = this.at(y, c);
              X.embers(p.x, p.y - 6, 4, 150, LC.fire);
            }
          w = 60;
        }
        break;
      case 'heal':
        if (v) {
          v.hp = Math.min(v.max, v.hp + e.n);
          this.tell(v, '+' + e.n, '#86efb0', v.me ? 22 : 16);
          if (g) {
            const p = this.foot(v);
            X.motes(p.x, p.y - U * 0.3, 9, 90, v.ally ? [1, 0.5, 0.4] : [0.45, 1, 0.55]);
          }
          sfx('mend', pan);
          w = v.me ? 60 : 35;
        }
        break;
      case 'flask':
        sfx('flask');
        if (g) {
          const p = this.meAt();
          X.motes(p.x, p.y - U * 0.4, 22, U * 2, [1, 0.42, 0.36], { s: 1.3 });
          X.lum(p.x, p.y - U * 0.4, U * 3, [1, 0.4, 0.3], 1, 0.8);
        }
        w = 120;
        break;
      case 'saved':
        if (v) {
          this.tell(v, 'Still standing', '#ffe2a0', 22);
          sfx('shrine');
          w = 350;
        }
        break;
      case 'mswing':
      case 'mshot':
        if (v) {
          this.act = v.id;
          const t = V.get(e.at);
          const W = this.cm ? 60 : [100, 100, 125, 140][e.z || 0];
          this.coil(v, t && this.at(t.Y, t.X), W, e.t === 'mswing' ? '' : v.B.R.d.way === 'shoot' ? '' : 'cast', e.t === 'mswing' ? 1 : 0.4);
          if (t && g) {
            const a = this.head(v),
              b = this.foot(t);
            if (e.t === 'mshot') {
              X.after((W / 1000) * XR, () => (X.bolted ? X.bolted(a.x, a.y - a.S * 0.45, b.x, b.y - b.S * 0.4, 'phys', 0.14, 0.8) : 0));
            } else {
              const an = Math.atan2((b.y - a.y) * 1.5, b.x - a.x);
              X.after(((W - 25) / 1000) * XR, () => X.slash(a.x, a.y - U * 0.3, U, an - 1, 2, 0.26, LC.phys, 0.36, { fy: 0.7 }));
            }
          }
          sfx(e.t === 'mshot' ? 'shot' : 'cast_phys', { v: 0.8, ...pan });
          w = W + (e.t === 'mshot' ? 85 : 0);
        }
        break;
      case 'theirs':
        this.act = null;
        this.thr = 1; /* what they do to you adds up over your head until they are done */
        this.pc = clamp((TURN_MS + Math.max(0, this.foes().length - 5) * 150) / Math.max(1, e.ms || 1), 0.42, 1);
        w = 50;
        break; // the more of them there are, the quicker each has his say
      case 'blow':
        if (v) {
          this.act = v.id;
          if (v.side != null) {
            v.side = 1 - v.side;
            v.B.tg += Math.PI;
          }
          const big = v.boss ? 1 : 0,
            o = { ...(KB[e.k] || { k: 'hit' }), sq: e.L, big: big && e.k !== 'claw' ? 1 : 0, id: v.id };
          if ((big && !KB[e.k]) || (big && e.k === 'slam')) o.k = e.k === 'call' ? 'summon' : 'slam';
          const lag = this.swing(v, e, o);
          this.paint({ red: (e.L || []).map(p => ({ y: p[0], c: p[1] })) });
          const go = () => {
            if (v.dead) return;
            if (g) X.atk(v, o, v.elt);
            if (big && e.L?.length > 6) {
              this.surge(e.L, LC[v.elt]);
              this.kick(14);
            }
            if (e.k === 'slam' || e.k === 'arc' || big) sfx('slam', { v: big ? 1 : 0.8 });
            if (e.k === 'shot') sfx('shot', pan);
          };
          if (lag > 0.02 && g) X.after(Math.max(0, lag - 0.02) * XR, go);
          else go();
          this.wait += lag * 1000;
          w = o.rng ? 115 : 12;
        }
        break;
      case 'miss':
      case 'short':
        if (v) {
          if (e.t === 'miss') {
            this.tell(v, 'hits nobody', '#b3ad9c', 14);
            sfx('miss', { v: 0.6 });
            w = 55;
          } else w = 30; /* the grey figure over him said so already */
        }
        break;
      case 'frozen':
        if (v) {
          this.tell(v, 'frozen', KC.chill, 16);
          if (g) X.shards(this.head(v).x, this.head(v).y - U * 0.3, 7, 200);
          sfx('freeze', { v: 0.7 });
          w = 60;
        }
        break;
      case 'wind':
        if (v) {
          this.glint(v);
          sfx('charge', { v: 0.5, ...pan });
          w = v.boss ? 90 : 35;
        }
        break;
      case 'beam': {
        const a = V.get(e.a),
          b = V.get(e.b);
        if (a && b) {
          a.B.strike('cast');
          if (g)
            X.ev(0.55, p => {
              const x = this.foot(a),
                y = this.foot(b);
              this.thread(x.x, x.y - x.S * 0.6, y.x, y.y - y.S * 0.5, LC.gold, 1 - p, 3.4, -0.3);
            });
          sfx('cast_rite', { v: 0.6 });
          w = 110;
        }
        break;
      }
      case 'spawn':
        if (e.u) {
          const n = this.unit(e.u, 0);
          if (e.how === 'rise') n.risen = 1;
          if (g) X.spawn(n);
          if (n.ally && g) {
            const p = this.at(n.y, n.c);
            X.shock(p.x, p.y, U * 0.9, LC.mint, 0.45, 0.9);
          }
          sfx(e.how === 'called' ? 'summon' : 'spawn', { v: 1.2 });
          w = 45;
        }
        break;
      case 'pack':
        for (const u of e.units || []) if (!V.has(u.id)) this.unit(u, 1);
        break;
      case 'wake':
        this.stirs(e);
        break;
      case 'quiet':
        this.lullT = 1.5;
        sfx('a_chime', { v: 1.2 });
        if (g) {
          const p = this.meAt();
          X.ev(1.1, q => X.ring(LG, p.x, p.y, U * (0.4 + eo(q) * 2.6), [0.95, 0.84, 0.62], (1 - q) * 0.55, 0.9, 0.03, 0.3, 0.42));
        }
        w = 160;
        break;
      case 'scroll':
        this.top += e.d;
        this.left += e.x || 0;
        for (const u of e.units || []) if (!V.has(u.id)) this.unit(u, 1);
        break;
      case 'things':
        this.things(e.L);
        break;
      case 'tide':
        this.big('This has gone on too long', '#8fe6d2', 'They hit harder every turn now', 0);
        sfx('tide_up');
        w = 350;
        break;
      case 'turn':
        this.act = null;
        this.thr = 0;
        this.pc = 1;
        sfx('turn', { v: 0.7 });
        w = 40;
        break;
      case 'rush':
        // three in one turn: said over your own head, in one line
        if (this.hero) {
          this.tell(this.hero, 'Rush', '#ffd27a', 25, 'one breath, one card').d = 1.1;
          sfx('mom', { n: 4 });
          w = 90;
        }
        break;
      case 'undo':
        sfx('close');
        break;
      case 'order':
        sfx('ui');
        break;
      case 'rest':
        this.rest(e.w);
        break;
      case 'over':
        if (e.how === 'won') {
          sfx('level', { v: 0.7 });
        }
        w = 500;
        break;
    }
    if (e.wk) w = 0;
    if (e.t === 'turn' && e.wks && [...this.V.values()].some(v => v.wp && !v.dead)) w += Math.min(300, 60 + e.wks * 70);
    this.wait += (this.cm ? w * 0.6 : w) * this.pc;
    this.on(e);
  },
  // what a blow does to you: first what the bronze took, then what it cost
  hurtMe(e, l, by) {
    const h = this.hero,
      k = clamp(l / Math.max(1, h.max), 0, 1),
      p = this.meAt(),
      X = this.FX,
      U = this.geo.cw,
      a = by && this.foot(by);
    const way = this.wayOf(h, by);
    if (e.g) {
      this.clang(h, by, way, l > 0);
      this.clank(!l && e.g > h.max * 0.15);
      if (!l) {
        this.kept_(h, e.g);
        h.hit = 0.6;
        h.hz = 1;
        h.hc = LC.gold;
        this.hold(e.g > h.max * 0.15 ? 65 : 40);
        this.kick(3);
      }
      if (!h.g) this.shatter(h.y, h.c);
    }
    if (l || !e.g) {
      const z = e.z || 1;
      this.kick(3 + 15 * Math.min(1, k * 2.6));
      this.hurt = Math.max(this.hurt, Math.min(1, 0.16 + k * 2.6));
      this.jar(h, way, z, 'blood');
      if (this.g) {
        X.hit(h, { ty: 'phys', a: Math.atan2(way[1], way[0]), z });
        this.chips(h, way, z, 'blood');
      }
      const n = this.tell(h, '-' + l, 'ouch', Math.round(24 + 20 * Math.min(1, k * 2)), '');
      if (by?.n) n.W.set(by.n, 2);
      if (e.g) this.kept_(h, e.g);
      n.d = 1.15;
      this.hold(z > 1 ? 70 : 45);
      sfx('ouch', { big: k > 0.2 });
    }
    this.wait += (this.more(/^(hit|blow|tick|move)$/) ? 110 : 150) * this.pc;
  },
  // ---------- the marks on the ground ----------
  // I: red [{y, c, d, soon, n (put the figure here)}], waves [{y, c, now}], can [{y, c, hit}], aim [[y, c]], walk [{y, c, cost}], wake [[y, c]], path [[y, c]], two [[y, c]] squares behind; lit: Set of squares a finger may mean
  show(I) {
    this.I = I;
    this.paint(I);
  },
  paint(I = {}) {
    // the marks are painted in squares of the window
    if (this.left) {
      const a = this.left,
        i = c => c >= a && c < a + COLS,
        o = L => L && L.filter(p => i(p.c)).map(p => ({ ...p, c: p.c - a })),
        s = L => L && L.filter(p => i(p[1])).map(p => [p[0], p[1] - a]);
      I = {
        ...I,
        red: o(I.red),
        waves: o(I.waves),
        can: o(I.can),
        price: o(I.price),
        walk: o(I.walk),
        wake: s(I.wake),
        aim: s(I.aim),
        two: s(I.two),
        path: s(I.path),
        me: I.me && [I.me[0], I.me[1] - a]
      };
    }
    const cv = this.mcv || (this.mcv = Object.assign(document.createElement('canvas'), { width: COLS * PQ * MS, height: ROWS * PQ * MS })),
      x = cv.getContext('2d'),
      T = this.top,
      Q = PQ,
      k = (y, c) => y * COLS + c,
      on = y => y >= T && y < T + ROWS;
    x.setTransform(MS, 0, 0, MS, 0, 0); /* everybody draws on it in points of PQ to a square */
    x.clearRect(0, 0, cv.width, cv.height);
    this.mch = 1;
    x.lineJoin = x.lineCap = 'round';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    const fill = (L, f, i = 0) => {
        x.fillStyle = f;
        for (const [y, c] of L) if (on(y)) x.fillRect(c * Q + i, (y - T) * Q + i, Q - i * 2, Q - i * 2);
      },
      edge = (L, col, w, dash) => {
        const S = new Set(L.map(p => k(...p))),
          e = w / 2 + 1;
        x.strokeStyle = col;
        x.lineWidth = w;
        x.setLineDash(dash || []);
        x.beginPath();
        for (const [y, c] of L) {
          const X = c * Q,
            Y = (y - T) * Q,
            u = S.has(k(y - 1, c)),
            d = S.has(k(y + 1, c)),
            l = c && S.has(k(y, c - 1)),
            r = c < COLS - 1 && S.has(k(y, c + 1));
          const x0 = l ? X : X + e,
            x1 = r ? X + Q : X + Q - e,
            y0 = u ? Y : Y + e,
            y1 = d ? Y + Q : Y + Q - e;
          if (!u) {
            x.moveTo(x0, Y + e);
            x.lineTo(x1, Y + e);
          }
          if (!d) {
            x.moveTo(x0, Y + Q - e);
            x.lineTo(x1, Y + Q - e);
          }
          if (!l) {
            x.moveTo(X + e, y0);
            x.lineTo(X + e, y1);
          }
          if (!r) {
            x.moveTo(X + Q - e, y0);
            x.lineTo(X + Q - e, y1);
          }
        }
        x.stroke();
        x.setLineDash([]);
      },
      P = L => L.map(p => [p.y, p.c]),
      // a glow that lies inside a patch of squares, strongest at its border
      ember = (L, col, a) => {
        x.save();
        x.beginPath();
        for (const [y, c] of L) if (on(y)) x.rect(c * Q, (y - T) * Q, Q, Q);
        x.clip();
        x.globalAlpha = a;
        x.shadowColor = col;
        x.shadowBlur = 38;
        edge(L, col, 5);
        x.shadowBlur = 14;
        edge(L, col, 3);
        x.restore();
      };
    const txt = (s, X, Y, z, col) => {
      x.font = `700 ${z}px ${FG}`;
      x.lineWidth = z * 0.22;
      x.strokeStyle = 'rgba(10,3,2,.85)';
      x.strokeText(s, X, Y);
      x.fillStyle = col;
      x.fillText(s, X, Y);
    };
    // burning ground is bright: what is written on it gets dark ground of its own
    const burn = new Set(String(this.fire0 || '').split(',')),
      dark = (y, c, a = 0.62) => {
        if (!burn.has(String(y * this.wd + c)) || !on(y)) return 0;
        x.fillStyle = `rgba(5,9,12,${a})`;
        x.beginPath();
        x.roundRect(c * Q + 7, (y - T) * Q + 7, Q - 14, Q - 14, 14);
        x.fill();
        return 1;
      };
    this.under(x, I); // what each square would cost you (6_sight.js)
    for (const p of [...(I.waves || []), ...(I.red || []).filter(p => p.n && p.n < 3)]) dark(p.y, p.c);
    for (const p of [...(I.near || []), ...(I.two || [])]) dark(p[0], p[1], 0.5);
    if (I.wake?.length) {
      fill(I.wake, 'rgba(243,181,97,.10)');
      edge(I.wake, 'rgba(243,181,97,.75)', 4, [12, 12]);
    }
    this.aimPaint(x, I); // what a map without a boss asks for (6_aim.js)
    const M = I.me;
    if (M && on(M[0])) {
      /* your own square says by its rim what the ground beside you says, because you and your lamp cover it: pale where nothing gets through, dark with a red line where it does */ const own = I.ground?.ok && I.ground.L.find(q => q.own),
        bad = own && own.k && own.k !== 'safe';
      if (bad) edge([M], 'rgba(14,3,4,.92)', 15);
      edge([M], bad ? '#ff6a48' : own ? '#fff4d6' : 'rgba(255,214,140,.85)', bad ? 5 : own ? 6 : 5);
    }
    const R = (I.red || []).filter(p => on(p.y)),
      now = R.filter(p => p.d || !p.soon),
      soon = R.filter(p => !p.d && p.soon);
    if (soon.length) this.slams(x, soon, 1, 0);
    if (now.length) this.slams(x, now, 0, I.ground?.ok); /* 6_sight.js */
    for (const w of I.waves || [])
      if (on(w.y) && w.hat && this.hx?.length) continue; /* the grate glows and shakes: it needs no sign */
      else if (on(w.y) && this.chevrons) this.chevrons(x, w.c, w.y - T);
      else if (on(w.y)) {
        const X = w.c * Q,
          Y = (w.y - T) * Q,
          a = w.now ? 1 : 0.6;
        x.globalAlpha = a;
        x.strokeStyle = '#ffb27a';
        x.lineWidth = 5;
        const e = 12,
          l = 22;
        for (const [p, q, a, b] of [
          [e, e, 1, 1],
          [Q - e, e, -1, 1],
          [e, Q - e, 1, -1],
          [Q - e, Q - e, -1, -1]
        ]) {
          x.beginPath();
          x.moveTo(X + p, Y + q + b * l);
          x.lineTo(X + p, Y + q);
          x.lineTo(X + p + a * l, Y + q);
          x.stroke();
        }
        x.fillStyle = '#ffb27a';
        for (const o of [0, 20]) {
          x.beginPath();
          const u = w.hat ? 14 : 0; /* over the edge they come down the shore, through a hatch they come up */
          x.moveTo(X + Q / 2 - 17, Y + 26 + o + u);
          x.lineTo(X + Q / 2, Y + 40 + o - u);
          x.lineTo(X + Q / 2 + 17, Y + 26 + o + u);
          x.lineWidth = 6;
          x.stroke();
        }
        x.globalAlpha = 1;
      }
    for (const p of I.walk || [])
      if (on(p.y)) {
        const X = (p.c + 0.5) * Q,
          Y = (p.y - T + 0.5) * Q;
        const hot = burn.has(String(p.y * this.wd + p.c));
        x.fillStyle = hot ? 'rgba(3,12,13,.92)' : 'rgba(4,16,16,.6)';
        x.beginPath();
        x.arc(X, Y, (p.cost ? 9 : 13) + (hot ? 8 : 0), 0, 7);
        x.fill();
        x.fillStyle = p.cost && !hot ? 'rgba(143,211,203,.55)' : '#a9f0e4';
        x.beginPath();
        x.arc(X, Y, p.cost ? 6 : 9, 0, 7);
        x.fill();
      }
    for (const p of I.can || [])
      if (on(p.y)) {
        const X = p.c * Q,
          Y = (p.y - T) * Q,
          col = p.hit ? '243,181,97' : p.kind === 'hit' ? '205,182,146' : '143,211,203',
          a = p.hit ? 1 : 0.5;
        x.fillStyle = `rgba(${col},${p.hit ? 0.16 : 0.07})`;
        x.fillRect(X + 8, Y + 8, Q - 16, Q - 16);
        x.strokeStyle = `rgba(${col},${a})`;
        x.lineWidth = p.hit ? 5 : 3;
        x.strokeRect(X + 8, Y + 8, Q - 16, Q - 16);
      }
    if (I.aim?.length) {
      const L = I.aim.filter(p => on(p[0])),
        c = I.good ? '143,211,203' : '243,181,97';
      fill(L, `rgba(${c},.34)`);
      edge(L, '#fff0cc', 6);
    }
    const tw = `\u00d7${I.twoN || 2}`;
    for (const [y, c, big] of I.two || [])
      if (on(y) && big) {
        // behind a boss: gold ground, and what a blow from there is worth
        const X = c * Q,
          Y = (y - T) * Q;
        x.fillStyle = 'rgba(243,181,97,.13)';
        x.fillRect(X + 6, Y + 6, Q - 12, Q - 12);
        x.strokeStyle = 'rgba(243,190,110,.85)';
        x.lineWidth = 4;
        x.setLineDash([10, 9]);
        x.strokeRect(X + 8, Y + 8, Q - 16, Q - 16);
        x.setLineDash([]);
      } else if (on(y)) {
        const X = (c + 0.8) * Q,
          Y = (y - T + 0.26) * Q;
        x.fillStyle = 'rgba(16,10,2,.8)';
        x.beginPath();
        x.arc(X, Y, 20, 0, 7);
        x.fill();
        x.strokeStyle = '#f3b561';
        x.lineWidth = 3.5;
        x.stroke();
        txt(tw, X, Y + 2, tw.length > 2 ? 17 : 24, '#ffd98a');
      }
    for (const p of I.price || [])
      if (on(p.y)) {
        const X = p.c * Q,
          Y = (p.y - T) * Q;
        x.fillStyle = 'rgba(5,16,17,.80)';
        x.fillRect(X + 9, Y + 9, Q - 18, Q - 18);
        x.strokeStyle = 'rgba(143,211,203,.8)';
        x.lineWidth = 3;
        x.strokeRect(X + 9, Y + 9, Q - 18, Q - 18);
        txt(p.n === 'fall' ? 'fall' : String(p.n), X + Q / 2, Y + Q / 2, p.n === 'fall' ? 32 : 38, '#dff5f0');
      }
    // a slam that lands later: in how many turns, in a ring. On ground that says what it costs now the ring stands alone in a corner
    const ring = (n, X, Y, r) => {
      x.beginPath();
      x.arc(X, Y, r, 0, 7);
      x.fillStyle = 'rgba(20,11,5,.82)';
      x.fill();
      x.lineWidth = 2.6;
      x.strokeStyle = '#d9935a';
      x.stroke();
      x.font = `700 ${Math.round(r * 1.45)}px ${FG}`;
      x.fillStyle = '#f3bd8c';
      x.fillText(n, X, Y + 1.5);
    };
    for (const p of R)
      if (p.n === 3) ring(p.tn || 2, (p.c + 1) * Q - 23, (p.y - T) * Q + 23, 14);
    // each red place says its figure once
    for (const p of R)
      if (p.n === 1) {
        const X = (p.c + 0.5) * Q,
          Y = (p.y - T + 0.5) * Q;
        if (p.d) txt(String(p.d), X, Y, 42, '#fff1e6');
        else {
          txt(String(p.soon), X, Y - 12, 34, '#eec19a');
          ring(p.tn || 2, X, Y + 23, 14);
        }
      }
  },
  drawGrid(G, gl, B) {
    this.tide(G, gl); /* where it is safe (6_ground.js) */
    this.lay(G);
    if (!this.mtx || this.mtg !== G) {
      this.mtx = G.tex(1, 1, false, true);
      this.mtg = G;
      this.mch = 1;
    }
    if (this.mch && this.mcv) {
      this.mch = 0;
      gl.bindTexture(gl.TEXTURE_2D, this.mtx);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, this.mcv);
      gl.generateMipmap(gl.TEXTURE_2D);
      if (!this.mkKeep) this.mkA = Math.min(this.mkA ?? 0, 0.35);
      this.mkKeep = 0;
    }
    this.mkA = Math.min(1, (this.mkA ?? 0) + this.rdt * 7);
    const u = G.use(G.P.grid, [G.fx.noise, G.li.t, G.sheets[0], G.sheets[1], this.mtx, G.lw.t]),
      V = G.view,
      W = ((this.top % WR) + WR) % WR;
    gl.uniform4f(u.uV, 1 / G.W, 1 / G.H, V.z, 0);
    gl.uniform4f(u.uW, 0, 0, V.x * (1 - V.z) + V.sx, V.y * (1 - V.z) + V.sy);
    gl.uniform1f(u.uOf, this.top - this.cy);
    gl.uniform3f(u.uX, this.left - this.cx, this.left, this.wd);
    gl.uniform1f(u.uOy, W);
    gl.uniform1f(u.uSea, 999);
    gl.uniform1f(u.uNt, this.nt);
    gl.uniform1f(u.uMk, this.mkA * (this.cm ? 1 : 0.93 + 0.07 * Math.sin(this.t * 3.4)));
    gl.uniform1f(u.uPx, 1 / this.geo.cw / (G.w / G.W));
    gl.uniform3f(u.uInk, 0.55 + B.fog[0], 0.55 + B.fog[1], 0.5 + B.fog[2]);
    gl.bindVertexArray(G.gva);
    gl.drawArrays(gl.TRIANGLES, 0, G.gn);
  },
  // which way everybody looks: a bow of light before them, open at the back. And the bronze round whoever has Guard
  planFx(dt) {
    const X = this.FX,
      T = this.t,
      q = this.fq || (this.fq = new Float32Array(30));
    for (const v of this.V.values()) {
      if (v.dead || v.leave || v.in < 0.5) continue;
      const p = this.at(v.Y - (v.boss ? 0.5 : 0), v.X),
        y = p.y + p.s * 0.02,
        R = v.boss ? p.s * 0.98 : p.s * 0.43,
        fy = 0.74;
      if (v.g > 0) {
        v.gf = Math.max(0, (v.gf || 0) - this.rdt * 2.5);
        const f = v.gf || 0;
        for (const [r, w, c] of [
          [1.06, 0.17, [0.16, 0.09, 0.03]],
          [1.04, 0.1, [0.92 + f, 0.6 + f * 0.6, 0.24 + f * 0.5]],
          [0.97, 0.035, [1.2, 0.95, 0.6]]
        ])
          X.ring(LG, p.x, y, R * r, c, v.me ? 1.25 : 0.8, 0.86, w, 0.5, fy);
        if (v.me) X.light(p.x, y, p.s, [1, 0.7, 0.35], 0.3 + f * 0.5);
      }
      if (v.ally) {
        if (v.me) X.light(p.x, p.y - p.s * 0.4, p.s * 1.5, [1, 0.74, 0.42], 0.42);
        continue;
      }
      if (v.boss && v.slk < 0.5 && this.g) {
        const A = v.fa,
          n = 7,
          C = v.lit > 0.3 ? [1.15, 0.55, 0.24] : [0.5, 0.72, 0.8],
          k = (this.I.look === v.id ? 1.3 : 1) * (v.lit > 0.3 ? 0.62 : 0.5);
        for (let i = 0; i < n; i++) {
          const d = p.s * (0.35 + (i / (n - 1)) * 2.6);
          q[i * 2] = p.x + Math.cos(A) * d;
          q[i * 2 + 1] = y + Math.sin(A) * d * fy;
        }
        const wide = 1 - 0.26 * Math.abs(Math.cos(A));
        X.strip(LG, q.subarray(0, n * 2), u => p.s * (1.15 + u * 1.75) * wide, u => k * Math.min(1, u * 5) * Math.pow(1 - u, 1.1), C, M.SOFT, 0.6, 0, 0);
      }
      // light on the ground, not a ring: warm before those who will strike you, a cold trace before the rest
      const A0 = v.fa,
        n = 11,
        hot = this.I.look === v.id,
        q0 = Math.max(v.lit || 0, hot ? 0.8 : 0),
        a = v.slk > 0.5 ? 0.45 : 0.6 + 0.6 * q0,
        c = [0.36 + 0.84 * q0, 0.6 - 0.1 * q0, 0.7 - 0.52 * q0],
        S = p.s * (v.boss ? 1.5 : 1);
      for (let i = 0; i < n; i++) {
        const a = A0 + (i / (n - 1) - 0.5) * 2.7;
        q[i * 2] = p.x + Math.cos(a) * R;
        q[i * 2 + 1] = y + Math.sin(a) * R * fy;
      }
      X.strip(
        LG,
        q.subarray(0, n * 2),
        () => S * 0.085,
        u => a * Math.pow(Math.sin(u * Math.PI), 1.5),
        c,
        M.SOFT,
        3.2,
        0,
        0
      );
      const h = p.s * (v.boss ? 0.26 : 0.17),
        cx = p.x + Math.cos(A0) * (R + h * 0.5),
        cy = y + Math.sin(A0) * (R + h * 0.5) * fy;
      for (const s of [-1, 1]) {
        q[0] = cx + Math.cos(A0) * h;
        q[1] = cy + Math.sin(A0) * h * fy;
        q[2] = cx + Math.cos(A0 + s * 1.57) * h * 0.8 + Math.cos(A0) * h * 0.1;
        q[3] = cy + Math.sin(A0 + s * 1.57) * h * 0.8 * fy + Math.sin(A0) * h * 0.1 * fy;
        X.strip(LG, q.subarray(0, 4), () => S * 0.07, u => a * (1.1 - u * 0.7), c, M.SOFT, 3.2, 0, 0);
      }
    }
    this.turnFx();
  },
  // ---------- over the picture ----------
  text(dt) {
    const x = this.x,
      d = this.d,
      V = this.g?.view;
    x.setTransform(d, 0, 0, d, 0, 0);
    x.clearRect(0, 0, this.W, this.H);
    if (V) x.setTransform(d * V.z, 0, 0, d * V.z, d * (V.x + V.sx - V.x * V.z), d * (V.y + V.sy - V.y * V.z));
    x.textAlign = 'center';
    x.lineJoin = 'round';
    x.globalAlpha = 1;
    if (this.open) return;
    if (this.fly?.length) this.flyers(x);
    const L = [...this.V.values()].filter(v => !v.dead && v.in > 0.4 && !v.leave).sort((a, b) => a.Y - b.Y),
      calm_ = !this.busy();
    if (calm_) {
      this.threads(x);
      this.lines(x);
    }
    if (calm_) this.ownRim(x);
    if (calm_) this.tethers(x);
    for (const v of L) this.bar(x, v);
    if (calm_) this.onBodies(x);
    if (calm_) this.signs(x);
    if (calm_ && this.I.pv?.size) {
      this.weighed(x);
      for (const v of L) this.sign(x, v, calm_);
    }
    if (calm_) for (const o of this.I.names || []) this.pill(x, o);
    if (calm_ && this.I.say) this.pill(x, this.I.say);
    this.nums(x, dt);
    x.setTransform(d, 0, 0, d, 0, 0);
    if (this.B) this.banner(x);
  },
  // what a red square is hit for when somebody stands on it: a small plate over him, because the ground is hidden there
  onBodies(x) {
    const z = this.big_();
    x.textBaseline = 'middle';
    for (const p of this.I.red || []) {
      const v = p.d || p.soon;
      if (p.n !== 2 || !v || p.y < this.top || p.y >= this.top + ROWS) continue;
      const q = this.at(p.y, p.c),
        X = q.x + (p.up ? 0 : q.s * 0.27),
        Y = q.y - q.s * (p.up ? 0.22 : 0.02);
      x.font = `700 ${Math.round(14 * z)}px ${FG}`;
      const w = x.measureText(v).width + (p.d ? 8 : 18) * z,
        h = 16 * z;
      x.fillStyle = p.d ? 'rgba(74,14,8,.92)' : 'rgba(34,20,9,.92)';
      x.beginPath();
      x.roundRect(X - w / 2, Y - h / 2, w, h, 3);
      x.fill();
      x.fillStyle = p.d ? '#fff1e6' : '#f7bd94';
      x.fillText(v, X - (p.d ? 0 : 5 * z), Y + 0.8);
      if (!p.d) {
        /* in how many turns */ const g = 5.6 * z,
          bx = X + w / 2 - g - 1.5 * z;
        x.fillStyle = '#f0a05a';
        x.beginPath();
        x.arc(bx, Y, g, 0, 7);
        x.fill();
        x.font = `700 ${Math.round(10 * z)}px ${FG}`;
        x.fillStyle = '#241003';
        x.fillText(p.tn || 2, bx, Y + 0.8);
      }
    }
    x.textBaseline = 'alphabetic';
  },
  ico(x, k, cx, cy, s, c) {
    x.save();
    x.translate(cx - s / 2, cy - s / 2);
    x.scale(s / 64, s / 64);
    x.lineWidth = 12;
    x.strokeStyle = 'rgba(6,8,10,.9)';
    x.stroke(sgp(k));
    x.fillStyle = c;
    x.fill(sgp(k), 'evenodd');
    x.restore();
  },
  // life at somebody's feet: what is left, and pale what the thing you hold would take
  bar(x, v) {
    if ((v.thing && v.ty === 'c_rod') || (v.slk > 0.5 && this.I.look !== v.id && !this.I.pv?.has(v.id))) return;
    const p = this.at(v.Y, v.X),
      w = p.s * (v.boss ? 1.6 : 0.7 - 0.1 * (v.cr || 0)),
      z = this.big_(),
      hot = this.I.look === v.id,
      pv = this.I.pv?.get(v.id),
      whole = !hot && !pv?.d && !v.ally && !v.me && !v.boss && !v.r && v.hp >= v.max, /* unhurt and not asked about: only a thread of it */
      h = (hot || pv?.d ? 11 : v.boss ? 8 : whole ? 3 : 5.5) * z,
      l = p.x - w / 2,
      y = p.y + p.s * (v.boss ? 0.36 : 0.23),
      f = clamp(v.hp / v.max, 0, 1),
      sf = clamp(v.shp / v.max, 0, 1);
    x.globalAlpha = Math.min(1, v.in * 1.5);
    x.fillStyle = 'rgba(4,8,10,.88)';
    x.fillRect(l - 1.5, y - 1.5, w + 3, h + 3);
    if (sf > f) {
      x.fillStyle = '#fff0cf';
      x.fillRect(l, y, w * sf, h);
    }
    x.fillStyle = v.ally ? '#6fbf8f' : v.r ? '#e0803a' : whole ? '#93382c' : '#c9392a';
    x.fillRect(l, y, w * f, h);
    if (pv?.d > 0) {
      const k = Math.min(f, pv.d / v.max);
      x.fillStyle = `rgba(255,244,220,${0.72 + Math.sin(this.t * 7) * 0.22})`;
      x.fillRect(l + w * (f - k), y, w * k, h);
    }
    if (hot || pv?.d) {
      x.font = `700 ${Math.round(12.5 * z)}px ${FN}`;
      x.textBaseline = 'middle';
      x.lineWidth = 3;
      x.strokeStyle = 'rgba(5,6,8,.9)';
      const s = String(Math.max(0, v.hp - (pv?.d || 0)));
      x.strokeText(s, p.x, y + h / 2 + 0.5);
      x.fillStyle = '#fff';
      x.fillText(s, p.x, y + h / 2 + 0.5);
      x.textBaseline = 'alphabetic';
    }
    if (v.g > 0) {
      const s = String(v.g),
        bz = v.me ? 15 : 12.5,
        bx = v.me ? p.x + p.s * 0.42 : l - 3,
        by = v.me ? p.y + p.s * 0.2 : y + h / 2;
      const lp = 1 + 0.42 * Math.max(0, 1 - (this.t - (v.gp ?? -9)) / 0.34);
      this.ico(x, 'shell', bx, by, bz * z * 1.7 * lp, v.me ? '#b87a34' : '#7d6240');
      x.font = `700 ${Math.round(bz * z * lp)}px ${FG}`;
      x.textBaseline = 'middle';
      x.fillStyle = '#fff3dc';
      x.lineWidth = 2.5;
      x.strokeStyle = 'rgba(30,14,2,.8)';
      x.strokeText(s, bx, by);
      x.fillText(s, bx, by);
      x.textBaseline = 'alphabetic';
    }
    if (v.foot0 && !v.slp) {
      /* his footing: a bronze stud for each way that is still wanted. Hollow: gone, or it would go with what you are holding */
      const n = v.foot0,
        lit = v.foot || 0,
        pv = this.I.pv?.get(v.id)?.foot,
        r = (v.boss ? 5.2 : 4.2) * z,
        gp = r * 2.5,
        T = this.tagOn(v),
        Y = T ? y + h / 2 : y - r - 2.5 * z;
      for (let i = 0; i < n; i++) {
        /* the plaque of a captain stands where they would be: beside his bar then */ const X = T ? l + w + r + 4 * z + i * gp : p.x + (i - (n - 1) / 2) * gp,
          goes = pv != null && i >= pv && i < lit;
        if (i < lit && !goes && this.stud(x, 'peg', X, Y, r * 2.1)) continue; /* a wedge at his feet, until it is knocked out */
        x.beginPath();
        x.moveTo(X - r * 0.8, Y - r);
        x.lineTo(X + r * 0.8, Y - r);
        x.lineTo(X, Y + r);
        x.closePath();
        x.fillStyle = i < lit && !goes ? '#e8b25c' : 'rgba(8,10,10,.85)';
        x.fill();
        x.lineWidth = goes ? 2.2 * z : 1.4 * z;
        x.strokeStyle = goes ? '#fff0c8' : i < lit ? '#3a2408' : '#8a7550';
        x.stroke();
      }
      this.wedges(x, v, i => [T ? l + w + r + 4 * z + i * gp : p.x + (i - (n - 1) / 2) * gp, Y], r);
    }
    const W = Object.keys(v.st).filter(k => v.st[k] > 0 && k !== 'guard');
    if (W.length) {
      if (hot || v.me) {
        x.font = `700 ${Math.round(12 * z)}px ${FN}`;
        x.textBaseline = 'middle';
        const ws = W.map(k => x.measureText(v.st[k]).width + 15 * z),
          tot = ws.reduce((a, b) => a + b + 3, -3);
        let X = clamp(p.x - tot / 2, this.R.x + 2, this.R.x + this.R.w - tot - 2);
        const Y = this.lowMe(v, y, z) ? y - 10 * z : y + h + 10 * z;
        W.forEach((k, i) => {
          x.fillStyle = v.me && !IC10_[k] ? 'rgba(5,9,11,.55)' : 'rgba(5,9,11,.9)';
          x.beginPath();
          x.roundRect(X, Y - 8 * z, ws[i], 16 * z, 8 * z);
          x.fill();
          x.fillStyle = KC[k];
          {
            x.save();
            x.translate(X + 1.2 * z, Y - 5.6 * z);
            x.scale((11 * z) / 64, (11 * z) / 64);
            x.fill(sgp(k), 'evenodd');
            x.restore();
          }
          x.textAlign = 'left';
          x.fillText(v.st[k], X + 12 * z, Y + 0.5);
          X += ws[i] + 3;
        });
        x.textAlign = 'center';
        x.textBaseline = 'alphabetic';
      } else
        W.forEach((k, i) => {
          /* each its own sign as well as its own colour. Four and more stand closer */ const gp = (W.length > 3 ? 10.5 : 12.5) * z,
            X = p.x + (i - (W.length - 1) / 2) * gp,
            Y = y + h + 7 * z,
            s = 10.5 * z;
          x.fillStyle = 'rgba(4,8,10,.92)';
          x.beginPath();
          x.arc(X, Y, 6.4 * z, 0, 7);
          x.fill();
          x.save();
          x.translate(X - s / 2, Y - s / 2);
          x.scale(s / 64, s / 64);
          x.fillStyle = KC[k];
          x.fill(sgp(k), 'evenodd');
          x.restore();
        });
    }
    x.globalAlpha = 1;
  },
  // over somebody's head. Three kinds: a figure for a blow that lands on you or yours, with one mark for the word it leaves; one mark alone for what else matters; the words, only over whoever is touched.
  // Where they go is worked out once for a picture, all together: none may lie on another, on a life bar, on your own total or on a figure that is being weighed
  signBox(x, s, z, full) {
    const me = s.to === 'me',
      f1 = `700 ${Math.round(13 * z)}px ${FN}`,
      f2 = `700 ${Math.round((me ? 19 : 16) * z)}px ${FG}`,
      f3 = `600 ${Math.round(11.5 * z)}px ${FN}`,
      n = s.n == null ? '' : String(s.n),
      v = full || s.warn || (s.good && s.k === 'skull') ? s.v || '' : '', /* somebody who dies of what is on him: in a word, a skull was taken for a threat. warn: the one you hired falls, in words */
      sub = full ? s.x || '' : '',
      ic = (!full || s.warn) && !n && !(s.good && s.k === 'skull') ? (s.idle ? 10 : 15) * z : 0,
      tn = !full && s.tn ? String(s.tn) : '',
      wi = !full && n && s.w ? (IC10_[s.w] ? 19 : 13) * z : 0,
      sk = n && s.sk ? 16 * z : 0;
    x.font = f1;
    const wv = v ? x.measureText(v).width : 0;
    x.font = f2;
    const wn = n ? x.measureText(n).width : tn ? x.measureText(tn).width : 0;
    x.font = f3;
    const ws = sub ? x.measureText(sub).width : 0,
      g = 3.5 * z,
      row = ic + wv + wn + wi + sk + g * ([ic, wv, wn, wi, sk].filter(Boolean).length - 1),
      w = Math.max(row, ws) + (s.idle && ic ? 2 : tn ? 15 : ic ? 10 : 18) * z,
      h = (s.idle && ic ? 12 : ic ? 25 : me ? 28 : 24) * z + (sub ? 13 * z : 0);
    return { f1, f2, f3, n: n || tn, v, sub, ic, wi, sk, wv, wn, row, w, h, g, z };
  },
  // you stand at the lower edge: what is on you goes above the bar, so that what you would lose keeps its place under it
  lowMe(v, y, z) {
    return v.me && y + 53 * z > this.R.y + this.R.h;
  },
  // the rows of a life bar and what hangs under it
  barBox(v, z) {
    const p = this.at(v.Y, v.X),
      w = p.s * (v.boss ? 1.6 : 0.7 - 0.1 * (v.cr || 0)),
      y = p.y + p.s * (v.boss ? 0.36 : 0.23),
      hot = this.I.look === v.id || this.I.pv?.get(v.id)?.d,
      st = Object.keys(v.st).some(k => v.st[k] > 0 && k !== 'guard'),
      low = st && this.lowMe(v, y, z);
    return { x0: p.x - w / 2 - (v.g && !v.me ? 11 * z : 2), x1: p.x + w / 2 + (v.g && v.me ? 14 * z : 2), y0: y - (low ? 19 * z : v.g ? 6 * z : 2), y1: y + (hot ? 12 : v.boss ? 9 : 6.5) * z + (st && !low ? (hot || v.me ? 19 : 14) * z : 0), bar: v.id };
  },
  signLay(x) {
    const I = this.I,
      z = this.big_(),
      G = this.geo,
      R = this.R,
      m = this.hero,
      L = [...this.V.values()].filter(v => !v.dead && !v.leave && v.in > 0.4),
      U = [],
      W = [],
      hard = [],
      soft = [],
      out = [],
      lap = (a, b) => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));
    for (const v of L) {
      const o = this.place(v),
        t = { x: o.p.x, y: o.y - o.S * (LOW[v.ty] ? 0.74 : v.boss ? 0.86 : 0.93) - 2 * z, S: o.S },
        hw = t.S * (v.boss ? 0.2 : 0.13),
        s = I.sign?.get(v.id),
        pv = I.pv?.get(v.id),
        hot = I.look === v.id;
      if (v.me) hard.push({ x0: o.p.x - o.S * 0.17, x1: o.p.x + o.S * 0.17, y0: o.y - o.S * 0.86, y1: o.y, body: 1 }); /* nobody's plate lies on you */
      soft.push({ id: v.id, x0: t.x - hw, x1: t.x + hw, y0: t.y, y1: t.y + t.S * 0.34, k: v.me ? 3 : 1.6 });
      if (!(v.thing && v.ty === 'c_rod') && (v.slk < 0.5 || hot || pv || this.tagOn(v))) hard.push(this.barBox(v, z));
      if (v.cap != null && v.px != null) hard.push({ x0: v.px - v.pS * 0.17, x1: v.px + v.pS * 0.17, y0: v.py - v.pS * 0.17, y1: v.py + v.pS * 0.17 }); // the plate of a captain's pennant (6_mob.js)
      if (v.wear && v.wx != null) hard.push({ x0: v.wx - v.wS * 0.36, x1: v.wx + v.wS * 0.36, y0: v.wy_ - v.wS * 0.38, y1: v.wy_ + v.wS * 0.36 });
      if (pv && (pv.d || pv.dead || pv.g)) W.push({ v, pv, t });
      else if (s && (s.to || s.m || hot)) U.push({ v, s, t, hot });
    }
    for (const p of I.red || [])
      if (p.n) {
        const q = this.at(p.y, p.c),
          o = p.n === 1 || p.up ? 0 : q.s * 0.27,
          u = p.up ? q.s * 0.22 : 0;
        soft.push({ x0: q.x + o - 16 * z, x1: q.x + o + 16 * z, y0: q.y - u - 12 * z, y1: q.y - u + 11 * z, k: 8 });
      }
    for (const [y, c, b] of I.two || [])
      if (b) {
        const q = this.at(y, c);
        soft.push({ x0: q.x - 20 * z, x1: q.x + 20 * z, y0: q.y - 14 * z, y1: q.y + 17 * z, k: 2 });
      }
    for (const h of I.hats || [])
      if (h.us) hard.push((p => ({ x0: p.x - p.s * 0.6, x1: p.x - p.s * 0.2, y0: p.y - p.s * 0.18, y1: p.y + p.s * 0.22 }))(this.at(h.y, h.c))); // the count at a hatch held down (6_mob.js)
    hard.push(...this.aimBox(x, z)); // nor over what the winch, the wreck or the boat says (6_aim.js)
    if (this.so) hard.push(...this.soulBox(z)); // no sign over somebody in danger (6_soul.js)
    const pvL = this.weighLay(x, W, z, hard, soft, lap); /* what the card you hold would do to each: before any plate */
    /* while Move is open every square tells its own figure, and End turn says what staying costs */ if (m && I.mine && !I.free) {
      const q = this.mineBox(x, this.at(m.Y, m.X), z, hard, [...soft, ...(I.free && this.fgL ? this.fgL.map(q => ({ ...q, k: 7 })) : []), ...(I.ground?.ok ? I.ground.L.filter(q => q.k === 'safe' && !q.own).map(q => ((p => ({ x0: p.x - p.s * 0.48, x1: p.x + p.s * 0.48, y0: p.y - p.s * 0.35, y1: p.y + p.s * 0.25, k: I.mine.lose ? 2.2 : 0 }))(this.at(q.y, q.c)))) : []), /* a loss is not written on safe ground if there is another place */ ...L.map(v => this.place(v)).map(o => ({ x0: o.p.x - o.S * 0.2, x1: o.p.x + o.S * 0.2, y0: o.y - o.S * 0.8, y1: o.y, k: o === this.hero?.o ? 4 : 2 }))], lap);
      out.push(q);
      hard.push(q);
    }
    for (const p of this.fgL || []) (I.free ? hard : soft).push(p); /* while Move is open the figures on the squares are what you asked for: no plate lies on one */
    const rank = u => (u.hot || u.s.warn ? 0 : u.s.to === 'me' ? 1 : u.s.to || u.s.miss ? 2 : u.s.idle ? 4 : 3);
    U.sort((a, b) => rank(a) - rank(b) || b.v.Y - a.v.Y);
    // near his head first, then in widening rings: beside it, over it, down his side
    const D = [[0, 0]];
    for (const r of [0.22, 0.36, 0.52, 0.7, 0.9, 1.15, 1.45, 1.8, 2.2, 2.7]) for (const [a, b] of [[0, -0.7], [-0.7, -0.35], [0.7, -0.35], [-1, 0.1], [1, 0.1], [-0.95, 0.55], [0.95, 0.55], [-0.8, 1], [0.8, 1]]) D.push([a * r, b * r]);
    for (const u of U) {
      const S = u.t.S * (u.v.boss ? 0.7 : 1);
      let best = null;
      /* at the far edge there is no room above the heads: three or more there and the figures are smaller, and whoever does nothing to you is not marked until he is touched */ const far = !u.hot && !u.s.warn && !u.v.boss && u.t.y < R.y + 1.1 * G.cw && U.filter(o => o !== u && o.t.y < R.y + 1.1 * G.cw && Math.abs(o.t.x - u.t.x) < 2.4 * G.cw).length > 1;
      if (far && u.s.idle) continue;
      for (const f of far ? [0.82, 0.74] : [1, 0.86, 0.74]) {
        const b = this.signBox(x, u.s, z * f, u.hot);
        for (const [dx, dy] of D) {
          const cx = clamp(u.t.x + dx * S + Math.sign(dx) * (Math.abs(dy) < 0.3 && dy > -0.1 ? b.w * 0.5 : 0), R.x + b.w / 2 + 3, R.x + R.w - b.w / 2 - 3),
            cy = Math.max(R.y + (R.y > 8 ? -4 : 3) + b.h / 2, u.t.y - 3 * z - b.h / 2 + dy * S),
            q = { x0: cx - b.w / 2 - 2, x1: cx + b.w / 2 + 2, y0: cy - b.h / 2 - 2, y1: cy + b.h / 2 + 2 };
          let c = (1 - f) * 900 + Math.hypot(cx - u.t.x, (cy + b.h / 2 - u.t.y) * 1.2) * 3;
          for (const h of hard) {
            const l = lap(q, h);
            if (l > 0) c += 4000 + l * 20;
          }
          for (const h of soft) c += lap(q, h) * (h.id === u.v.id ? 0.35 : h.k);
          /* nearer to somebody else's head it would be read as his */ const d0 = Math.hypot(cx - u.t.x, cy - u.t.y);
          for (const o of U) if (o !== u && Math.hypot(cx - o.t.x, cy - o.t.y) < d0) c += 500;
          if (!best || c < best.c) best = { c, ...q, cx, cy, b, u };
        }
        if (best.c < 3000) break;
      }
      if (best.c > 3900 && !u.hot && !u.s.warn && u.s.to !== 'me') continue; /* no room: a sign is left out before two lie on each other */
      out.push(best);
      hard.push(best);
    }
    this.sl = { I, z, cw: G.cw, cy: this.cy, L: out, hard, pv: pvL };
    return this.sl;
  },
  signs(x) {
    if (!this.I.sign?.size && !this.I.mine) return;
    const D = this.laidOut(x);
    // plates of dark glass; only those over whoever finds you are warm
    const C = {
      me: ['rgba(74,14,8,.88)', 'rgba(255,150,104,.62)', '#ffd2ba', '#fff1e4'],
      kept: ['rgba(24,19,12,.86)', 'rgba(190,146,84,.6)', '#d8bd8e', '#e8d3a8'], /* he hits you, and your Guard takes all of it */
      pal: ['rgba(38,26,10,.86)', 'rgba(201,154,80,.5)', '#eacb94', '#f6dcab'],
      good: ['rgba(6,20,22,.82)', 'rgba(143,211,203,.4)', '#bfe6df', '#bfe6df'],
      late: ['rgba(10,9,8,.6)', '#e8965a', '#ffc48e', '#ffc48e'],
      off: ['rgba(9,12,13,.86)', 'rgba(200,150,130,.4)', '#dcc4b8', '#dcc4b8'],
      idle: ['rgba(9,12,13,.8)', 'rgba(160,160,150,.35)', '#a8a798', '#a8a798'],
      miss: ['rgba(6,20,22,.88)', 'rgba(143,211,203,.7)', '#a9cfc8', '#a9cfc8'],
      help: ['rgba(9,22,22,.84)', 'rgba(120,186,170,.75)', '#d6e2cc', '#d6e2cc']
    };
    x.textBaseline = 'middle';
    for (const q of D.L)
      if (q.b) {
        const { b, cx, cy, u } = q,
          s = u.s,
          z = b.z,
          [bg, ed, c1, c2] = C[s.miss ? 'miss' : s.kept ? 'kept' : s.warn ? 'me' : s.to || (s.good ? 'good' : s.late ? 'late' : s.idle ? 'idle' : s.off ? 'off' : 'help')],
          X = cx - b.w / 2,
          Y = cy - b.h / 2;
        x.globalAlpha = 1;
        x.fillStyle = bg;
        x.strokeStyle = ed;
        x.lineWidth = s.late ? 1.9 * z : 1.1;
        x.beginPath();
        // helps the others: round. Anything of a blow: a plate
        if (s.help && b.ic) x.arc(cx, cy, b.h / 2, 0, 7);
        else x.roundRect(X, Y, b.w, b.h, b.sub ? 5 : b.h / 2.6);
        const K = s.miss || s.good ? 'sea' : s.kept || s.to === 'pal' ? 'held' : s.to || s.warn ? 'red' : 'tally';
        if (s.help && b.ic) this.stud(x, 'cab_out', cx, cy, b.h * 1.12);
        else if (!(s.idle && b.ic) && (b.sub || !this.cast(x, K, X, Y, b.w, b.h))) {
          x.fill();
          x.stroke();
        }
        let l = cx - b.row / 2;
        const y1 = b.sub ? Y + 10.5 * z : cy;
        x.textAlign = 'left';
        if (b.ic) {
          x.save();
          x.translate(l, y1 - b.ic / 2);
          x.scale(b.ic / 64, b.ic / 64);
          x.fillStyle = c1;
          if (s.idle) {
            x.lineWidth = 16;
            x.strokeStyle = 'rgba(5,8,9,.75)';
            x.stroke(sgp(s.k));
          }
          x.fill(sgp(s.k), 'evenodd');
          x.restore();
          l += b.ic + b.g;
        }
        if (b.v) {
          x.font = b.f1;
          x.fillStyle = c1;
          x.fillText(b.v, l, y1 + 0.5);
          l += b.wv + b.g;
        }
        if (b.n) {
          x.font = b.f2;
          x.fillStyle = 'rgba(0,0,0,.8)'; /* raised letters: they throw a little shade */
          x.fillText(b.n, l + 0.9 * z, y1 + 2.2 * z);
          x.fillStyle = c2;
          x.fillText(b.n, l, y1 + 1.2 * z);
          if (s.miss) {
            /* struck out: not any more */ x.strokeStyle = '#d9f4ec';
            x.lineWidth = 2 * z;
            x.beginPath();
            x.moveTo(l - 3 * z, y1 + 4.5 * z);
            x.lineTo(l + b.wn + 3 * z, y1 - 4.5 * z);
            x.stroke();
          }
          l += b.wn + b.g;
        }
        if (b.wi) {
          if (IC10_[s.w]) this.seal(x, s.w, l + b.wi / 2, y1, b.wi / 2 + (s.kept ? 0 : 1), s.kept); /* what it leaves on you: a disc of its colour, as loud as the figure. Hollow while your Guard keeps it off */
          else {
            x.save();
            x.translate(l, y1 - b.wi / 2);
            x.scale(b.wi / 64, b.wi / 64);
            x.fillStyle = KC[s.w] || c1;
            x.fill(sgp(s.w), 'evenodd');
            x.restore();
          }
        }
        if (b.sk) {
          x.save();
          x.translate(l + (b.wi ? b.wi + b.g : 0), y1 - b.sk / 2);
          x.scale(b.sk / 64, b.sk / 64);
          x.fillStyle = '#dff5f0';
          x.fill(sgp('skull'), 'evenodd');
          x.restore();
        }
        x.textAlign = 'center';
        if (b.sub) {
          x.font = b.f3;
          x.fillStyle = c1;
          x.fillText(b.sub, cx, Y + b.h - 7.5 * z);
        }
      }
    const m = D.L.find(q => q.mine);
    if (m) this.mineTag(x, m);
    x.textBaseline = 'alphabetic';
  },
  // your own square: all that lands on it, what Guard takes of that, and what is left for you to lose
  mineBox(x, p, z, hard = [], soft = [], lap) {
    const M = this.I.mine,
      T = [`${M.then ? 'then ' : ''}${M.dead ? 'you fall' : M.lose ? `lose ${M.lose}` : M.hit ? 'Guard holds' : 'safe'}`, Object.entries(M.sore || {}).map(([k, n]) => [k, String(n), 0])]; /* blow by blow, and what Guard takes of it: under the board */
    x.font = `700 ${Math.round((M.lose ? 17 : 13) * z)}px ${M.lose ? FG : FN}`;
    const a = x.measureText(T[0]).width;
    x.font = `700 ${Math.round(12.5 * z)}px ${FN}`;
    let w = a + 20 * z;
    for (const s of T[1]) w += s[2] = x.measureText(s[1]).width + 22 * z; /* what it leaves on you stands beside the figure, with its seal */
    const h = (M.lose ? 25 : 23) * z,
      G = this.R,
      own = hard.find(b => b.bar === 'me' || b.bar === this.hero?.id),
      y0 = (own ? own.y1 : p.y + p.s * 0.3) + 1.5 * z;
    let best = null;
    for (const [dx, y, up] of [
      [0, y0],
      [1, y0],
      [-1, y0],
      [1, p.y - p.s * 0.1],
      [-1, p.y - p.s * 0.1],
      [1, p.y - p.s * 0.5],
      [-1, p.y - p.s * 0.5],
      [1, y0 + h * 0.6],
      [-1, y0 + h * 0.6],
      [0, y0 + h * 0.7],
      [1.9, y0],
      [-1.9, y0],
      [1, p.y - p.s],
      [-1, p.y - p.s],
      [0, p.y - p.s * 1.75 - h, 1],
      [0.6, p.y - p.s * 1.75 - h, 1],
      [-0.6, p.y - p.s * 1.75 - h, 1]
    ]) {
      const cx = clamp(p.x + dx * (w / 2 + p.s * 0.36), G.x + w / 2 + 2, G.x + G.w - w / 2 - 2),
        Y = clamp(y, G.y - (G.y > 8 ? 4 : -3), G.y + G.h - h + 2),
        q = { x0: cx - w / 2, x1: cx + w / 2, y0: Y, y1: Y + h };
      let c = Math.hypot(cx - p.x, Y - y0) * (up ? 2.4 : 3);
      if (lap) {
        for (const b of hard) {
          const l = lap(q, b);
          if (l > 0) c += 4000 + l * 20;
        }
        for (const b of soft) c += lap(q, b) * b.k;
      }
      if (!best || c < best.c) best = { c, mine: M, T, ...q, cx, z };
    }
    return best;
  },
  mineTag(x, q) {
    const { mine: M, T, z } = q,
      bad = M.lose > 0,
      m = this.hero && this.at(this.hero.Y, this.hero.X);
    if (m && (m.x < q.x0 || m.x > q.x1)) {
      this.tether(x, m.x < q.x0 ? q.x0 + 4 : q.x1 - 4, (q.y0 + q.y1) / 2, m.x + (m.x < q.x0 ? 1 : -1) * m.s * 0.2, m.y + m.s * 0.05, z, bad || M.dead ? 'rgba(255,170,130,.8)' : 'rgba(143,211,203,.7)');
    }
    x.fillStyle = M.dead ? 'rgba(150,18,11,.96)' : bad ? 'rgba(112,24,15,.95)' : 'rgba(8,30,31,.9)';
    x.strokeStyle = bad ? 'rgba(255,150,116,.85)' : 'rgba(143,211,203,.5)';
    x.lineWidth = 1.2;
    x.beginPath();
    x.roundRect(q.x0, q.y0, q.x1 - q.x0, q.y1 - q.y0, (q.y1 - q.y0) / 2.6);
    if (!this.cast(x, bad || M.dead ? 'red' : 'sea', q.x0, q.y0, q.x1 - q.x0, q.y1 - q.y0)) {
      x.fill();
      x.stroke();
    }
    x.fillStyle = bad ? '#fff' : '#bfeee6';
    x.font = `700 ${Math.round((M.lose ? 17 : 13) * z)}px ${M.lose ? FG : FN}`;
    const y = (q.y0 + q.y1) / 2;
    x.textAlign = 'left';
    x.fillText(T[0], q.x0 + 10 * z, y + (M.lose ? 1 : 0.5) * z);
    let l = q.x1 - 9 * z;
    x.font = `700 ${Math.round(12.5 * z)}px ${FN}`;
    for (let i = T[1].length - 1; i >= 0; i--) {
      const [k, n, w] = T[1][i];
      l -= w;
      this.seal(x, k, l + 13 * z, y, 7.5 * z);
      x.fillStyle = '#ffe3d6';
      x.fillText(n, l + 22 * z, y + 0.5);
    }
    x.textAlign = 'center';
  },
  // a thread from whoever strikes you to you, thin as a spider's: it glows where it lands. Anybody else's only while he is touched
  threads(x) {
    const K = { me: '255,128,84', pal: '224,169,90', own: '143,211,203', late: '232,145,78', off: '255,140,110' },
      I = this.I,
      pv = I.pv?.size;
    for (const l of I.links || []) {
      if (l.c !== 'me' && l.c !== 'cut' && I.look !== l.a) continue;
      const a = this.V.get(l.a),
        t = l.b && this.V.get(l.b);
      if (!a || a.dead || (!t && !l.at)) continue;
      const p = this.foot(a),
        q = t ? this.foot(t) : this.at(...l.at),
        ax = p.x,
        ay = p.y - p.s * (a.boss ? 0.5 : 0.34);
      let bx = q.x,
        by = q.y - (t ? q.s * 0.3 : 0);
      const dx = bx - ax,
        dy = by - ay,
        d = Math.hypot(dx, dy) || 1,
        stop = t ? q.s * (t.boss ? 0.7 : l.c === 'me' ? 0.46 : 0.34) : 6;
      if (d < stop + 26) continue; /* side by side needs no thread */
      bx -= (dx / d) * stop;
      by -= (dy / d) * stop;
      const bend = Math.min(20, d * 0.12) * (dx >= 0 ? 1 : -1),
        mx = (ax + bx) / 2 - (dy / d) * bend,
        my = (ay + by) / 2 + (dx / d) * bend * 0.4 - Math.min(14, d * 0.08),
        c = K[l.c],
        hk = l.c === 'me' || l.c === 'cut',
        g = hk || x.createLinearGradient(ax, ay, bx, by);
      if (hk) {
        /* a line with a barbed head, run out from him to you. Cut: what is left of it lies slack on the ground */
        const L = [],
          cut = l.c === 'cut',
          n = 16;
        for (let i = 0; i <= (cut ? 6 : n); i++) {
          const k = i / n,
            j = 1 - k,
            sag = cut ? Math.sin(i * 0.9) * 5 + i * 3 : 0;
          L.push([j * j * ax + 2 * j * k * mx + k * k * bx, j * j * ay + 2 * j * k * my + k * k * by + sag]);
        }
        x.globalAlpha = cut ? 0.7 : pv ? 0.5 : 1;
        this.haulLine(x, L, 'chain', q.s * 0.12, cut ? '' : 'harp');
        x.globalAlpha = 1;
        continue;
      }
      g.addColorStop(0, `rgba(${c},0)`);
      g.addColorStop(0.3, `rgba(${c},.35)`);
      g.addColorStop(1, `rgba(${c},.95)`);
      x.globalAlpha = pv ? 0.4 : 0.9;
      x.lineCap = 'round';
      x.strokeStyle = g;
      x.setLineDash(l.c === 'late' ? [7, 7] : l.c === 'off' ? [2, 6] : []);
      for (const [w, al] of [
        [5, 0.16],
        [1.7, 1]
      ]) {
        x.lineWidth = w;
        x.globalAlpha = (pv ? 0.4 : 0.9) * al;
        x.beginPath();
        x.moveTo(ax, ay);
        x.quadraticCurveTo(mx, my, bx, by);
        x.stroke();
      }
      x.setLineDash([]);
      x.globalAlpha = pv ? 0.4 : 0.95;
      const an = Math.atan2(by - my, bx - mx);
      x.save();
      x.translate(bx, by);
      x.rotate(an);
      x.beginPath();
      x.moveTo(6, 0);
      x.lineTo(-4, -4);
      x.lineTo(-2, 0);
      x.lineTo(-4, 4);
      x.closePath();
      x.fillStyle = `rgb(${c})`;
      x.fill();
      x.restore();
    }
    x.globalAlpha = 1;
  },
  // dotted ways: yours, your hired hand's and where a shove would leave somebody
  lines(x) {
    // behind a boss: said over his body, which hides the ground there while he looks at you
    for (const [y, c, big] of this.I.two || []) {
      if (!big || y < this.top || y >= this.top + ROWS) continue;
      const p = this.at(y, c),
        z = this.big_();
      x.lineWidth = 4;
      x.strokeStyle = 'rgba(10,5,2,.9)';
      x.fillStyle = '#ffd98a';
      for (const [s, f, d] of [[`\u00d7${this.I.twoN || 2}`, `700 ${Math.round(18 * z)}px ${FG}`, 1], ['back', `700 ${Math.round(12 * z)}px ${FN}`, 14]]) {
        x.font = f;
        x.strokeText(s, p.x, p.y + d * z);
        x.fillText(s, p.x, p.y + d * z);
      }
    }
    const I = this.I,
      way = (L, c, w = 3.4) => {
        x.lineCap = 'round';
        for (const [lw, col] of [
          [w + 3.5, 'rgba(6,8,8,.75)'],
          [w, c]
        ]) {
          x.lineWidth = lw;
          x.strokeStyle = col;
          x.setLineDash([0.5, w * 2.6]);
          x.lineDashOffset = this.cm ? 0 : -this.t * 14;
          x.beginPath();
          L.forEach(([y, q], i) => {
            const p = this.at(y, q);
            i ? x.lineTo(p.x, p.y) : x.moveTo(p.x, p.y);
          });
          x.stroke();
        }
        x.setLineDash([]);
      },
      spot = ([y, q], c) => {
        const p = this.at(y, q);
        x.beginPath();
        x.ellipse(p.x, p.y, p.s * 0.25, p.s * 0.17, 0, 0, 7);
        x.lineWidth = 5;
        x.strokeStyle = 'rgba(6,8,8,.7)';
        x.stroke();
        x.lineWidth = 2.6;
        x.strokeStyle = c;
        x.stroke();
      },
      head = (px, py, a, s, c) => {
        x.save();
        x.translate(px, py);
        x.rotate(a);
        x.beginPath();
        x.moveTo(s, 0);
        x.lineTo(-s * 0.7, -s * 0.75);
        x.lineTo(-s * 0.7, s * 0.75);
        x.closePath();
        x.lineWidth = 3;
        x.strokeStyle = 'rgba(6,8,8,.8)';
        x.stroke();
        x.fillStyle = c;
        x.fill();
        x.restore();
      };
    if (I.path?.length > 1) {
      way(I.path, '#a9f0e4');
      spot(I.path[I.path.length - 1], '#a9f0e4');
    }
    if (I.go) {
      const [f, t] = I.go;
      way([f, t], '#ff9a72', 4);
      spot(t, '#ff9a72');
      const a = this.at(...f),
        b = this.at(...t),
        an = Math.atan2(b.y - a.y, b.x - a.x);
      head(b.x, b.y, an, 9, '#ff9a72');
    }
    // yours: green as his life, and a whole line. What is theirs is red or amber, and broken
    x.globalAlpha = I.look ? 1 : 0.6; /* quiet until he is touched */
    for (const P of I.pals || []) {
      if (P.path.length > 1) {
        way(P.path, '#8fe0a8');
        spot(P.path[P.path.length - 1], '#8fe0a8');
      }
      if (P.at) {
        const a = this.at(...P.path[P.path.length - 1]),
          b = this.at(...P.at),
          ax = a.x,
          ay = a.y - a.s * 0.5,
          bx = b.x,
          by = b.y - b.s * 0.45,
          dx = bx - ax,
          dy = by - ay,
          L = Math.hypot(dx, dy) || 1,
          k = Math.max(0.25, 1 - (b.s * 0.3) / L),
          ex = ax + dx * k,
          ey = ay + dy * k,
          mx = (ax + ex) / 2,
          my = (ay + ey) / 2 - Math.min(26, L * 0.2);
        for (const [w, c] of [
          [6, 'rgba(12,6,0,.7)'],
          [2.6, '#8fe0a8']
        ]) {
          x.lineWidth = w;
          x.strokeStyle = c;
          x.beginPath();
          x.moveTo(ax, ay);
          x.quadraticCurveTo(mx, my, ex, ey);
          x.stroke();
        }
        head(ex, ey, Math.atan2(ey - my, ex - mx), 8, '#8fe0a8');
      }
    }
    x.globalAlpha = 1;
    for (const [id, p] of I.pv || []) {
      const v = this.V.get(id);
      if (!v || p.y == null || (p.y === v.y && p.c === v.c) || p.dead) continue;
      const m = (v.s - 1) / 2,
        a = this.at(v.y + m, v.c + m),
        b = this.at(p.y + m, p.c + m),
        an = Math.atan2(b.y - a.y, b.x - a.x),
        c = v.ally ? '#a9f0e4' : '#ffd98a';
      for (const [w, q] of [
        [8, 'rgba(12,6,0,.75)'],
        [4, c]
      ]) {
        x.lineWidth = w;
        x.strokeStyle = q;
        x.lineCap = 'round';
        x.beginPath();
        x.moveTo(a.x, a.y);
        x.lineTo(b.x - Math.cos(an) * 8, b.y - Math.sin(an) * 8);
        x.stroke();
      }
      head(b.x, b.y, an, 10, c);
    }
  },
  // a few words by the square a finger is on
  pill(x, o) {
    const z = this.big_(),
      p = this.at(o.y, o.c),
      L = [],
      f = `600 ${Math.round(12.5 * z)}px ${FN}`;
    x.font = f;
    for (const s of [].concat(o.s)) {
      L.push('');
      for (const w of s.split(' ')) {
        const t = (L[L.length - 1] + ' ' + w).trim();
        if (L[L.length - 1] && x.measureText(t).width > Math.min(this.R.w * 0.78, 300 * z)) L.push(w);
        else L[L.length - 1] = t;
      }
    }
    const w = Math.max(...L.map((s, i) => x.measureText(s).width * (o.end && !i ? 1.22 : 1))) + 14 * z,
      lh = 16 * z,
      h = L.length * lh + 6 * z,
      low = p.y - p.s * 0.5 - h < this.R.y + 4;
    let X = clamp(p.x, this.R.x + w / 2 + 3, this.R.x + this.R.w - w / 2 - 3),
      Y = low ? p.y + p.s * 0.42 : p.y - p.s * 0.42 - h;
    if (o.end) {
      // what it comes to is said by your ghost, where it covers least of whoever has a sign, of you and of the ghost
      const m = this.hero && this.at(this.hero.Y, this.hero.X),
        rh = this.geo.yr(o.y + 1 + this.off) - this.geo.yr(o.y + this.off),
        near = { x0: p.x - p.s * 1.5, x1: p.x + p.s * 1.5, y0: p.y - rh * 1.6, y1: p.y + rh * 1.4 },
        B = [{ x0: p.x - p.s * 0.45, x1: p.x + p.s * 0.45, y0: p.y - p.s * 1.15, y1: p.y + p.s * 0.2 }, ...(m ? [{ x0: m.x - m.s * 0.4, x1: m.x + m.s * 0.4, y0: m.y - m.s * 1.1, y1: m.y + m.s * 0.3 }] : []), ...(this.sl?.hard || [])],
        N = [...this.V.values()].filter(v => !v.dead && !v.leave && !v.me && v.o?.p).map(v => ({ x0: v.o.p.x - v.o.S * 0.24, x1: v.o.p.x + v.o.S * 0.24, y0: v.o.y - v.o.S * 0.8, y1: v.o.y })),
        U = this.fgL || [];
      let least = 1e9;
      const up = near.y0 - h - 3,
        dn = near.y1 + 3,
        sd = 1.5 * p.s + w / 2 + 4;
      for (const [dx, y] of [[0, up], [0, dn], [sd, p.y - h / 2], [-sd, p.y - h / 2], [sd * 0.6, up], [-sd * 0.6, up], [sd * 0.6, dn], [-sd * 0.6, dn], [sd, up], [-sd, up], [sd, dn], [-sd, dn], [0, up - rh * 1.2], [0, dn + rh * 1.2], [0, p.y - p.s * 1.2 - h], [0, p.y + p.s * 0.34]]) {
        const a = clamp(p.x + dx, this.R.x + w / 2 + 3, this.R.x + this.R.w - w / 2 - 3),
          b = clamp(y, this.R.y - 2, this.R.y + this.R.h - h),
          lap = q => Math.max(0, Math.min(a + w / 2, q.x1) - Math.max(a - w / 2, q.x0)) * Math.max(0, Math.min(b + h, q.y1) - Math.max(b, q.y0));
        let c = Math.hypot(a - p.x, b + h / 2 - p.y) * 1.6 + lap(near) * 0.8;
        for (const q of B) c += lap(q);
        for (const q of U) c += lap(q) * 0.35;
        for (const q of N) c += lap(q) * 0.7;
        if (c < least) [least, X, Y] = [c, a, b];
      }
    }
    if (o.end) {
      /* a hair of light to the square it speaks of */ const q = [clamp(p.x, X - w / 2, X + w / 2), clamp(p.y, Y, Y + h)];
      x.strokeStyle = 'rgba(169,240,228,.8)';
      x.lineWidth = 1.5;
      x.beginPath();
      x.moveTo(...q);
      x.lineTo(p.x, p.y);
      x.stroke();
    }
    x.fillStyle = 'rgba(6,12,13,.93)';
    x.strokeStyle = o.bad ? '#e2674e' : 'rgba(143,211,203,.65)';
    x.lineWidth = 1.2;
    x.beginPath();
    x.roundRect(X - w / 2, Y, w, h, 5);
    x.fill();
    x.stroke();
    x.fillStyle = o.bad ? '#ffc2b0' : '#dff5f0';
    L.forEach((s, i) => {
      /* what it comes to stands first, larger than the rest */ if (o.end) x.font = i ? f : `700 ${Math.round(14.5 * z)}px ${FG}`;
      x.fillText(s, X, Y + lh * (i + 0.78) + 2 * z);
    });
  },
  // ---------- without WebGL: flat pictures on the same board ----------
  flat(dt) {
    const c = this.x,
      d = this.d,
      G = this.geo,
      W = this.W,
      H = this.H,
      B = ART.get('bio/' + this.scene);
    this.g0 ??= Object.assign(document.createElement('canvas'));
    this.text(dt);
    const o = this.fl2 || (this.fl2 = document.createElement('canvas'));
    if (o.width !== this.ov.width || o.height !== this.ov.height) {
      o.width = this.ov.width;
      o.height = this.ov.height;
    }
    const x = o.getContext('2d');
    x.setTransform(d, 0, 0, d, 0, 0);
    x.fillStyle = '#0b1417';
    x.fillRect(0, 0, W, H);
    if (B) {
      const f = this.frame(B);
      x.drawImage(B, W / 2 - f.w / 2, f.y, f.w, f.h + f.st);
    }
    x.fillStyle = 'rgba(5,9,11,.45)';
    x.fillRect(0, G.top, W, H);
    for (let y = G.top; y < G.bot; y += 2) {
      const r = G.ry(y),
        r1 = G.ry(y + 2),
        w = COLS * G.cw * G.sr(r);
      if (this.mcv) x.drawImage(this.mcv, 0, r * PQ * MS, COLS * PQ * MS, Math.max(1, (r1 - r) * PQ * MS), G.mx - w / 2, y, w, 2.4);
    }
    x.strokeStyle = 'rgba(190,210,205,.16)';
    x.lineWidth = 1;
    x.beginPath();
    for (let c = 0; c <= COLS; c++) {
      x.moveTo(G.xr(c, 0), G.yr(0));
      x.lineTo(G.xr(c, ROWS), G.yr(ROWS));
    }
    for (let r = 0; r <= ROWS; r++) {
      x.moveTo(G.xr(0, r), G.yr(r));
      x.lineTo(G.xr(COLS, r), G.yr(r));
    }
    x.stroke();
    for (const p of this.hx || []) {
      const q = this.at(p.wy, p.c),
        im = ART.get('prop/hatch');
      if (im && p.wy >= this.top && p.wy < this.top + ROWS) x.drawImage(im, q.x - q.s / 2, q.y - q.s * 0.56, q.s, q.s * 0.94);
    }
    this.lamp(dt);
    for (const v of this.V.values())
      if (v.lit) {
        const p = this.foot(v),
          r = p.s * (v.boss ? 2 : 1.1),
          g = x.createRadialGradient(0, 0, 0, 0, 0, r);
        g.addColorStop(0, `rgba(255,170,80,${0.5 * v.lit})`);
        g.addColorStop(1, 'rgba(255,150,60,0)');
        x.save();
        x.translate(p.x, p.y);
        x.scale(1, 0.7);
        x.fillStyle = g;
        x.fillRect(-r, -r, r * 2, r * 2);
        x.restore();
      }
    const L = [...this.V.values(), ...this.gp.filter(p => p.wy >= this.top && p.wy < this.top + ROWS)].sort((a, b) => (a.Y ?? a.wy) - (b.Y ?? b.wy));
    for (const v of L) {
      if (v.thing && v.wy != null) {
        this.thingFlat(x, v);
        continue;
      }
      const o = this.place(v),
        im = v.ty === 'keg' ? ART.get('prop/keg') : ART.get('mon/' + v.ty + (v.B.m > 0.5 ? '_a' : '')) || ART.get('mon/' + v.ty);
      if (!im) continue;
      x.save();
      if (!v.ally && !v.lit) x.filter = 'brightness(.62) saturate(.6)';
      x.globalAlpha = (1 - (v.fd || 0)) * (v.dead ? Math.max(0, 1 - v.dead) : v.in);
      x.translate(o.p.x, o.y);
      x.scale(this.face(v), 1);
      x.drawImage(im, -o.S / 2, -o.S * 0.94, o.S, o.S);
      x.restore();
    }
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = 'destination-over';
    c.drawImage(o, 0, 0);
    c.restore();
  },
  draw(dt, rdt = dt) {
    this.rdt = rdt;
    this.shake *= Math.pow(0.004, dt);
    if (this.shake < 0.3) this.shake = 0;
    this.flash *= Math.pow(0.0004, rdt);
    this.hurt *= Math.pow(0.05, dt);
    this.ca *= Math.pow(0.01, dt);
    this.zm *= Math.pow(0.25, dt);
    this.move(dt);
    if (this.g && !this.lost) this.deep(dt);
    else this.flat(dt);
  }
});
const IC10_ = { burn: 1, poison: 1, bleed: 1 }; // drawn as themselves on you: what is on you has an answer, so it has to be seen
const CRN = { burn: 1, poison: 1, bleed: 1, might: 1, chill: 1, shock: 1 };
// ---------- 11.0: the signatures on the ground. Told by c.js in I.sig (studio/ui/work/sig.js): graves [{ y, c, t (what he would keep), hot }], arc [[y, c]], free [[y, c]], pass [{ a, b }]; sgs = { store, more } for the rods ----------
{
  const P0 = Field.prototype,
    { paint, run, lines, planFx } = P0,
    BOLT = new Path2D('M34 4L14 36h14l-6 24 28-36H34l8-20z'),
    STONE = new Path2D('M13 60V23a19 19 0 0 1 38 0v37zM29 17h6v8h8v6h-8v15h-6V31h-8v-6h8z'),
    FLAME = new Path2D('M30 60C16 60 8 51 8 39 8 22 26 18 24 2c17 10 32 25 32 39 0 12-10 19-26 19zM31 54c7 0 11-4 11-9 0-6-5-9-6-15-7 4-14 9-14 16 0 5 4 8 9 8z');
  Object.assign(P0, {
    paint(I = {}) {
      paint.call(this, I);
      const g = I.sig;
      if (!g || !this.mcv) return;
      const x = this.mcv.getContext('2d'),
        Q = PQ,
        L = this.left || 0,
        T = this.top,
        on = (y, c) => y >= T && y < T + ROWS && c >= L && c < L + COLS,
        put = (y, c, p, s, dx, dy, f, st) => {
          x.save();
          x.translate((c - L + dx) * Q - s / 2, (y - T + dy) * Q - s / 2);
          x.scale(s / 64, s / 64);
          x.lineWidth = 9;
          x.strokeStyle = st || 'rgba(4,8,10,.85)';
          x.stroke(p);
          x.fillStyle = f;
          x.fill(p, 'evenodd');
          x.restore();
        };
      for (const p of g.graves || [])
        if (on(p.y, p.c)) {
          if (p.t) {
            const G = x.createRadialGradient((p.c - L + 0.5) * Q, (p.y - T + 0.55) * Q, 4, (p.c - L + 0.5) * Q, (p.y - T + 0.55) * Q, Q * 0.52);
            G.addColorStop(0, `rgba(255,190,96,${p.hot ? 0.62 : 0.42})`);
            G.addColorStop(1, 'rgba(255,170,80,0)');
            x.fillStyle = G;
            x.fillRect((p.c - L) * Q, (p.y - T) * Q, Q, Q);
          }
          put(p.y, p.c, STONE, p.t ? 54 : 34, 0.5, 0.52, p.t ? '#ffd58c' : 'rgba(150,158,152,.75)');
        }
      if (g.arc?.length) {
        const C = g.arc.filter(p => on(...p));
        x.fillStyle = 'rgba(255,226,92,.22)';
        for (const [y, c] of C) x.fillRect((c - L) * Q + 5, (y - T) * Q + 5, Q - 10, Q - 10);
        x.strokeStyle = 'rgba(255,232,120,.9)';
        x.lineWidth = 4;
        x.setLineDash([14, 9]);
        for (const [y, c] of C) x.strokeRect((c - L) * Q + 7, (y - T) * Q + 7, Q - 14, Q - 14);
        x.setLineDash([]);
        for (const [y, c] of C) put(y, c, BOLT, 40, 0.24, 0.27, '#ffe85c');
      }
      for (const [y, c] of g.free || [])
        if (on(y, c)) {
          x.font = `700 32px ${FG}`;
          x.lineWidth = 8;
          x.strokeStyle = 'rgba(2,16,18,.9)';
          x.fillStyle = '#0d4a4c';
          x.beginPath();
          x.arc((c - L + 0.17) * Q, (y - T + 0.24) * Q, 17, 0, 7);
          x.stroke();
          x.fill();
          x.fillStyle = '#eafffa';
          x.fillText('0', (c - L + 0.17) * Q, (y - T + 0.24) * Q + 2);
        }
      this.mch = 1;
    },
    // whom the fire of somebody who falls goes to
    lines(x) {
      lines.call(this, x);
      for (const l of this.I.sig?.pass || []) {
        const a = this.V.get(l.a),
          b = this.V.get(l.b);
        if (!a || !b) continue;
        const p = this.foot(a),
          q = this.foot(b),
          x0 = p.x,
          y0 = p.y - p.s * 0.5,
          x1 = q.x,
          y1 = q.y - q.s * 0.45,
          mx = (x0 + x1) / 2,
          my = Math.min(y0, y1) - p.s * 0.45,
          at = k => [(1 - k) * (1 - k) * x0 + 2 * k * (1 - k) * mx + k * k * x1, (1 - k) * (1 - k) * y0 + 2 * k * (1 - k) * my + k * k * y1];
        x.lineCap = 'round';
        for (const [w, c] of [
          [8, 'rgba(20,6,0,.75)'],
          [4, '#ff8b3d']
        ]) {
          x.lineWidth = w;
          x.strokeStyle = c;
          x.beginPath();
          x.moveTo(x0, y0);
          x.quadraticCurveTo(mx, my, x1, y1);
          x.stroke();
        }
        const k = this.cm ? 0.55 : (this.t * 0.8) % 1,
          [fx, fy] = at(k),
          s = p.s * 0.36;
        for (const [X, Y, z] of [
          [fx, fy, s],
          [x1, y1, s * 0.8]
        ]) {
          x.save();
          x.translate(X - z / 2, Y - z * 0.6);
          x.scale(z / 64, z / 64);
          x.lineWidth = 10;
          x.strokeStyle = 'rgba(20,6,0,.85)';
          x.stroke(FLAME);
          x.fillStyle = '#ffc266';
          x.fill(FLAME, 'evenodd');
          x.restore();
        }
      }
    },
    // rods glow with what they store, and breathe with what End turn would add
    planFx(dt) {
      planFx.call(this, dt);
      const s = this.sgs;
      if (!s || !(s.store || s.more)) return;
      const X = this.FX,
        k = s.store + s.more * (0.3 + 0.3 * Math.sin(this.t * 4));
      for (const v of this.V.values()) {
        if (v.ty !== 'c_rod' || v.dead || v.in < 0.5) continue;
        const p = this.foot(v),
          y = p.y - p.S * 0.62;
        X.light(p.x, p.y - p.s * 0.3, p.s * (1 + 0.35 * k), [1, 0.86, 0.36], 0.35 * k);
        X.spr(LG, A.GLOW, p.x, y, p.s * (0.5 + 0.22 * k), p.s * (0.5 + 0.22 * k), 0, [1, 0.88, 0.42], 0.55 * k, 1);
        X.ring(LG, p.x, p.y, p.s * 0.36, [1, 0.85, 0.35], 0.4 * k, 0.85, 0.08, 0.3, 0.6);
        if (!this.cm && s.store && Math.random() < 0.05 * s.store) {
          const a = Math.random() * TAU;
          X.bolt(LF, p.x, y, p.x + Math.cos(a) * p.s * 0.4, p.y + Math.sin(a) * p.s * 0.2, 2.2, LC.light, 0.9, Math.random());
        }
      }
    },
    run(e) {
      const X = this.FX,
        U = this.geo.cw,
        me = this.hero,
        g = this.g,
        more = w => (this.wait += (this.cm ? w * 0.6 : w) * this.pc);
      switch (e.t) {
        case 'mark':
          if (me) this.tell(me, '+1 breath', '#a9f0e4', 18);
          sfx('cast_rite', { v: 0.5, rate: 1.5 });
          more(120);
          break;
        case 'paid':
          if (me) this.tell(me, 'mark paid', '#e9e6da', 16);
          sfx('a_chime', { v: 0.6, rate: 1.3 });
          more(60);
          break;
        case 'due':
          if (me) {
            const b = Math.min(me.g, e.d);
            me.g -= b;
            me.hp = Math.max(0, me.hp - e.d + b);
            me.hit = 1;
            me.hc = LC.blood;
            this.hurt = Math.max(this.hurt, 0.5);
            this.tell(me, '-' + (e.d - b), 'ouch', 26, 'the slate');
            sfx('ouch', { big: 0 });
            more(260);
          }
          break;
        case 'hide':
          sfx('card');
          sfx('step', { v: 0.6 });
          more(60);
          break;
        case 'store':
          for (const v of this.V.values())
            if (v.ty === 'c_rod' && !v.dead) {
              const p = this.foot(v);
              if (g) {
                X.strike(p.x + rnd(-8, 8), p.y - p.S * 1.5, p.x, p.y - p.S * 0.6, LC.light, 4, 0);
                X.lum(p.x, p.y - p.s * 0.4, p.s * 2, [1, 0.86, 0.36], 1.1, 0.5);
              }
            }
          this.sgs = { store: e.n, more: 0 };
          sfx('charge', { v: 0.6, rate: 1.3 });
          more(150);
          break;
        case 'arc': {
          const R = [...this.V.values()].filter(v => v.ty === 'c_rod' && !v.dead).map(v => this.foot(v)),
            C = e.cells.map(p => this.at(...p)),
            row = e.cells.every((p, i) => !i || Math.abs(p[0] - e.cells[i - 1][0]) + Math.abs(p[1] - e.cells[i - 1][1]) < 2);
          if (g && R.length) {
            const far = (p, q) => Math.hypot(p.x - q.x, p.y - q.y),
              top = p => [p.x, p.y - (p.S || 0) * 0.6];
            if (row && R.length > 1) {
              const a = R.sort((p, q) => far(p, C[0]) - far(q, C[0]))[0],
                L = [top(a), ...C.map(p => [p.x, p.y - p.s * 0.2]), top(R[1])];
              for (let n = 0; n < 2; n++) for (let i = 1; i < L.length; i++) X.strike(...L[i - 1], ...L[i], LC.light, n ? 3 : 7, i * 0.02 + n * 0.07);
            } else
              C.forEach((p, i) => {
                const a = R.slice().sort((r, q) => far(r, p) - far(q, p))[0];
                X.strike(...top(a), p.x, p.y, LC.light, 5, i * 0.015);
              });
            for (const p of C) {
              X.lum(p.x, p.y, p.s * 1.6, [1, 0.9, 0.5], 1.2, 0.35);
              X.sparks(p.x, p.y - p.s * 0.1, 4, 200, LC.light);
            }
          }
          this.sgs = { store: Math.max(0, (this.sgs?.store || 1) - 1), more: 0 };
          sfx('hit_light');
          sfx('a_thunder', { v: 1.1, rate: 1.4 });
          this.kick(9);
          more(230);
          break;
        }
        case 'pass': {
          const a = this.V.get(e.a),
            b = this.V.get(e.b);
          if (a && b) {
            const p = this.foot(a),
              q = this.foot(b),
              x0 = p.x,
              y0 = p.y - p.s * 0.4,
              x1 = q.x,
              y1 = q.y - q.s * 0.45,
              up = Math.max(p.s * 0.7, Math.hypot(x1 - x0, y1 - y0) * 0.45);
            if (g && !this.cm) {
              let last = 0;
              X.ev(0.34, k => {
                const X_ = x0 + (x1 - x0) * k,
                  Y = y0 + (y1 - y0) * k - Math.sin(k * Math.PI) * up;
                X.light(X_, Y, U * 2, LC.fire, 1.1);
                X.spr(LG, A.GLOW, X_, Y, U * 1.1, U * 1.1, 0, [1, 0.5, 0.14], 1.7, 1);
                X.spr(LG, A.GLOW, X_, Y, U * 0.3, U * 0.34, 0, [1, 0.92, 0.6], 2.2, 1);
                if (k - last > 0.05) {
                  last = k;
                  X.embers(X_, Y, 8, 80, LC.fire, 1.5);
                }
              });
              X.after(0.32, () => {
                X.embers(x1, y1, 16, 200, LC.fire);
                X.lum(x1, y1, U * 2.2, LC.fire, 1.2, 0.4);
              });
            }
            sfx('burn', { v: 1.2, rate: 0.85 });
            more(this.cm ? 60 : 320);
          }
          break;
        }
        case 'rush': {
          const h = this.meAt();
          this.big('Three in one turn', '#ffd98a', '1 breath and a card', 1);
          sfx('a_chime', { v: 1.6, rate: 0.8 });
          sfx('level', { v: 0.55 });
          this.kick(7);
          if (!this.cm && this.speed < 3 && this.rush === 1) this.slow = Math.max(this.slow, 0.35);
          if (g) {
            for (let i = 0; i < 3; i++)
              X.after(i * 0.09, () => X.ev(0.75, q => X.ring(LG, h.x, h.y, U * (0.4 + eo(q) * (2.2 + i)), i === 1 ? [0.55, 1, 0.92] : [1, 0.76, 0.36], (1 - q) * 1.2, 0.86, 0.06, 0.4, 0.5)));
            X.lum(h.x, h.y - U * 0.4, U * 4.5, [1, 0.78, 0.42], 1.4, 0.7);
            X.motes(h.x, h.y - U * 0.3, 26, U * 3, [1, 0.8, 0.42], { s: 1.4 });
          }
          more(380);
          break;
        }
      }
      return run.call(this, e);
    }
  });
}
// ================= 11.0: somebody in danger, seen; and what a leader has on him =================
// The rules are people.js. c.js gives what is needed with the units (view().soul), folk.js with the events. Pictures: studio/art/props/souls.py, prop/soul_<place>_f|m with somebody on it, _0 with only the lamp left, soul_up_f|m on the rope, soul_lamp and soul_lamp_off for the turns.
// this.so: { id, art, sex, wy, c, t (turns left), st, sink (how far under), say }. Nobody can tap it: pickAt does not know it, a finger there means the square.
// v.wear: { ks: pictures, r: worth }. It hangs at his side, asleep or awake, and flies to you when he falls.
const SOULW = 1.98,
  SOULD = [0.62, 0.36, 0.21, 0.07],
  WORTH = [[0.75, 0.72, 0.64], [0.7, 0.82, 0.92], [1, 0.76, 0.26], [1, 0.46, 0.16], [0.72, 1, 1]];
{
  const P = Field.prototype,
    was = {};
  for (const k of ['unit', 'start', 'rest', 'standing', 'still', 'run', 'shoreFx', 'text', 'paint', 'apart', 'stop']) was[k] = P[k];
  const under = o => (o.st === 'lost' ? 1.02 : SOULD[clamp(o.t, 0, 3)]);
  Object.assign(P, {
    // ---------- as the rules have it: at the start, after every turn and when a turn is taken back ----------
    soulIs(s, now) {
      const o = this.so;
      if (!s || (s.st === 'lost' && !(o && o.id === s.id))) return void (this.so = null);
      if (!o || o.id !== s.id || o.wy !== s.y || o.c !== s.c) {
        this.so = { ...s, thing: 1, k: 'soul', wy: s.y, t0: this.t, ph: 1.7, sink: 0, fd: 0, tt: -9 };
        this.so.sink = under(this.so) + (now ? 0 : 0.3);
        for (const k of ['lamp', 'lamp_off']) ART.get('prop/soul_' + k);
        this.first(['prop/soul_up_' + s.sex, `prop/soul_${s.art}_0`, `prop/soul_${s.art}_${s.sex}`]);
      } else {
        if (o.st !== s.st) o.up = o.end = null;
        o.t = s.t;
        o.st = s.st;
      }
    },
    // pictures wanted before the rest of what the map needs; the last of them soonest
    first(L) {
      if (this.pre) this.pre = [...L.filter(k => !this.g?.T.has(k)).reverse(), ...this.pre.filter(k => !L.includes(k))];
    },
    unit(u, still) {
      const n = was.unit.call(this, u, still);
      if (n.wear) this.first(n.wear.ks.slice(0, 1));
      return n;
    },
    start(v) {
      this.so = this.line = null;
      was.start.call(this, v);
      this.soulIs(v.soul, 1);
    },
    rest(w) {
      was.rest.call(this, w);
      const o = this.so;
      if (!(o && w.soul && o.id === w.soul.id && o.st === w.soul.st && o.t === w.soul.t)) this.soulIs(w.soul, 1);
    },
    // ---------- drawn like everything that stands there ----------
    standing(L) {
      const o = this.so,
        off = this.off - this.oy;
      const n = L.length;
      was.standing.call(this, L);
      if (o) {
        for (let i = L.length - 1; i >= n; i--) if (L[i].k === 'rock' && L[i].wy === o.wy && L[i].c === o.c) L.splice(i, 1); /* the rock there is what they climbed on: it is under it now */
        const r = o.wy + off;
        if (r > -3.2 && r < ROWS + 1.2 && !(o.end > 2.6)) {
          o.y = r;
          o.lay = clamp(Math.floor(r + 0.4), 0, ROWS - 1) + 1;
          o.key = o.lay * 100 + 0.15 - (r < 0 ? 1 - r * 0.05 : 0);
          L.push(o);
          if (o.up > 0.3 && o.up < 3) L.push((this.sup = { thing: 1, k: 'soulup', o, lay: o.lay, key: o.key + 90 }));
        }
      }
      for (let i = 0; i < n; i++) {
        const v = L[i];
        if (!v.wear || v.dead || v.leave || v.in < 0.6) continue;
        const w = v.wo || (v.wo = { thing: 1, k: 'worn', v });
        w.lay = v.lay;
        w.key = v.key + 0.004;
        L.push(w);
      }
    },
    // one picture put among the others, with the light, the air and the water of the place on it
    soulPut(G, B, ks, x, y, S, lay, o) {
      let t = null,
        k;
      for (k of ks) if ((t = G.pic(k, () => artPx(k)))) break;
      if (!t || this.rn >= G.PN) return 0;
      if (!G.M.has(k)) G.card(k);
      const h = HD,
        q = this.rw[this.rn],
        i = this.rn++ * RW * 4,
        m = o.rim || [0, 0, 0];
      q.t = t;
      q.m = G.M.get(k);
      q.r = lay;
      h.fill(0);
      h[0] = x;
      h[1] = y;
      h[2] = S;
      h[3] = o.sink || 0;
      h[4] = 1;
      h[5] = Math.log2(t.w / 62);
      h[6] = 1;
      h[7] = o.ph || 0;
      h[8] = o.sx || 1;
      h[9] = o.sy || 1;
      h[10] = o.lean || 0;
      h[18] = o.br || 1;
      h[19] = o.a ?? 1;
      h[20] = m[0];
      h[21] = m[1];
      h[22] = m[2];
      h[23] = o.rimK || 0;
      h[28] = B.fog[0];
      h[29] = B.fog[1];
      h[30] = B.fog[2];
      h[31] = o.haze || 0;
      h[32] = h[33] = h[34] = 1;
      h[35] = o.foot ?? 0.88;
      h[40] = o.sink > 0.001 ? 1 : 0;
      h[42] = o.wet || 0;
      h[45] = o.lit || 0;
      if (o.lit) h[46] = 0.3, h[47] = -0.2;
      G.pa.set(h, i);
      for (let j = 0; j < 8; j++) G.pa[i + RH * 4 + j] = j === 0 || j === 5 ? 1 : 0;
      return 1;
    },
    still(G, p, B) {
      if (p.k === 'worn') return this.wornAt(G, p.v, B);
      if (p.k === 'soulup') return this.soulUp(G, p.o, B);
      if (p.k !== 'soul') return was.still.call(this, G, p, B);
      const q = this.soulAt(p),
        far = clamp(1 - p.y / (ROWS - 1), 0, 1),
        bob = this.cm || p.st === 'lost' ? 0 : Math.sin(this.t * 1.1 + p.ph);
      this.soulPut(G, B, [`prop/soul_${p.art}_${p.st === 'safe' && !(p.up < 0.42) ? '0' : p.sex}`, `prop/soul_${p.art}_${p.sex}`], q.x, q.y, q.S, p.lay, {
        sink: Math.max(0.002, p.sink + bob * 0.008),
        lean: bob * 0.022 + (p.st === 'lost' ? 0.16 * sm(0, 1.6, p.end || 0) : 0),
        a: clamp((this.t - p.t0) * 3, 0, 1) * (1 - p.fd),
        lit: p.st === 'wait' ? 0.75 : 0,
        br: 1.15 + (p.y - 3) * 0.022,
        rim: [1, 0.72, 0.36],
        rimK: p.st === 'wait' ? 0.9 + 0.35 * Math.sin(this.t * 2.6) : 0,
        haze: Math.min(0.7, 0.03 + far * far * 0.15 + (p.y < 0 ? 0.14 - p.y * 0.2 : 0)),
        wet: 0.13,
        ph: p.ph
      });
    },
    soulAt(o) {
      const p = this.at(o.wy - this.oy, o.c - this.ox),
        S = p.s * SOULW;
      return { x: p.x, y: p.y + p.s * 0.24, s: p.s, S, top: p.y + p.s * 0.24 - S * (0.8 - o.sink) };
    },
    soulBox(z) {
      const o = this.so;
      if (o.st !== 'wait') return [];
      const q = this.soulAt(o);
      return [{ x0: q.x - q.S * 0.27, x1: q.x + q.S * 0.2, y0: q.top - 24 * z, y1: q.top + q.S * 0.42, k: 5 }];
    },
    // up the rope: a moment to take hold, then quicker and quicker, into the light
    soulUp(G, o, B) {
      const q = this.soulAt(o),
        u = clamp((o.up - 0.5) / 1.9, 0, 1),
        y0 = q.y - q.S * (0.36 - o.sink * 0.6),
        y = lerp(y0, -q.S * 0.15, u * u * (1.6 - 0.6 * u)),
        x = q.x - q.S * 0.02 + (this.cm ? 0 : Math.sin(o.up * 2.6) * q.S * 0.03 * (1 - u));
      o.ux = x;
      o.uy = y;
      this.soulPut(G, B, ['prop/soul_up_' + o.sex], x, y, q.S, o.lay, { lean: this.cm ? 0 : Math.sin(o.up * 2.6 + 0.6) * 0.03, a: clamp((o.up - 0.32) * 7, 0, 1) * (1 - sm(0.86, 1, u)), br: 1.05 + u * 0.5, rim: [1, 0.8, 0.5], rimK: 0.4 + u, ph: 1 });
    },
    // the prize: over his head, big, in a light of its own, for as long as nothing else has to stand there; at his side once he has a sign over him or somebody close behind him
    wornAt(G, v, B) {
      const o = this.place(v),
        low = LOW[v.ty] || v.slk > 0.5,
        s = o.p.s,
        side = !v.boss && (this.I.pv?.get(v.id) || (this.I.sign?.get(v.id)?.to && v.slk < 0.5) || [...this.V.values()].some(u => u !== v && !u.dead && !u.leave && v.y - (u.y + u.h - 1) > 0 && v.y - (u.y + u.h - 1) <= 1 && u.c <= v.c && u.c + u.w > v.c)) ? 1 : 0;
      v.wk = v.wk == null ? side : v.wk + (side - v.wk) * Math.min(1, this.rdt * 7);
      const k = v.wk,
        S = v.boss ? this.geo.cw * 1.12 : lerp(Math.max(48, s * 1.02), Math.max(38, s * 0.8), k),
        f = this.cm ? 0 : Math.sin(this.t * 1.5 + v.ph),
        out = o.p.x > this.R.x + this.R.w * 0.72 ? -1 : 1,
        top = Math.max(this.R.y + S * 0.3, o.y - o.S * (low ? 0.56 : 0.84) - S * 0.32),
        x = v.boss ? o.p.x + o.S * 0.3 : o.p.x + out * lerp(0, s * 0.5, k),
        y = (v.boss ? o.y - o.S * 0.5 : lerp(top, o.y - o.S * (low ? 0.36 : 0.46), k)) + f * S * 0.04,
        c = WORTH[v.wear.r] || WORTH[1];
      v.wx = x;
      v.wy_ = y;
      v.wS = S;
      this.soulPut(G, B, v.wear.ks, x, y, S, v.lay, { foot: 0.5, lean: f * 0.05, rim: c, rimK: 1.7 + 0.5 * f, br: 1.4, a: v.in, ph: v.ph });
    },
    // ---------- light, water, glints ----------
    shoreFx(dt) {
      was.shoreFx.call(this, dt);
      const X = this.FX,
        o = this.so,
        T = this.t;
      if (o) {
        const to = under(o);
        if (o.up != null) o.up += dt;
        if (o.end != null) o.end += dt;
        o.sink = o.st === 'lost' ? Math.min(1.02, o.sink + dt * (o.end > 0.35 ? 0.5 : 0.08)) : o.sink + (to - o.sink) * (1 - Math.pow(0.12, dt));
        const q = this.soulAt(o),
          s = q.s,
          y = q.y - s * 0.05,
          f = 0.86 + 0.09 * Math.sin(T * 2.3) + 0.05 * Math.sin(T * 7.1),
          on = o.st === 'lost' ? 1 - sm(0.9, 1.9, o.end || 0) : 1,
          a = clamp((T - o.t0) * 3, 0, 1);
        // the water they are in, dark and moving, whatever the ground of the place is
        X.spr(LG, A.GLOW, q.x, y, s * 2.5, s * 0.98, 0, [0.006, 0.026, 0.034], 1, 0.96 * a, 1);
        X.spr(LG, A.GLOW, q.x, y - s * 0.06, s * 1.7, s * 0.6, 0, [0.004, 0.014, 0.02], 1, a, 1);
        if (!this.cm)
          for (let i = 0; i < 2; i++) {
            const k = (T * 0.34 + i * 0.5) % 1;
            X.ring(LG, q.x, y, s * (0.5 + k * 0.62), [0.4, 0.66, 0.68], Math.sin(k * 3.14) * 0.34 * a, 0.88, 0.03, 0.2, 0.36);
          }
        // the lamp in their hand, waved a little; its light goes with it under the water
        const w = this.cm ? 0 : Math.sin(T * 3.1) * s * 0.05,
          lx = o.up > 0.42 ? (o.ux ?? q.x) - q.S * 0.16 : q.x - q.S * 0.13 + w,
          ly = o.up > 0.42 ? (o.uy ?? q.y) - q.S * 0.34 : q.y - q.S * (0.62 - o.sink);
        if (on > 0) {
          X.light(lx, Math.min(ly, y), s * 2.6, LAMP, 1.15 * f * on * a);
          if (o.st === 'wait') X.ring(LG, q.x, y, s * (0.75 + 0.5 * ((T * 0.45) % 1)), [1, 0.72, 0.34], 0.8 * (1 - ((T * 0.45) % 1)) * a, 0.88, 0.05, 0.3, 0.5);
          X.spr(LF, A.GLOW, lx, Math.min(ly, y - 2), s * 0.62, s * 0.62, 0, LAMP, 0.62 * f * on * a, 1);
          if (o.st === 'wait' && Math.random() < dt * 1.6) X.motes(lx, ly, 1, 20, [1, 0.76, 0.4], { s: 0.6, l: LF });
        }
        if (o.st === 'lost' && o.end > 0.5 && o.end < 2.9 && Math.random() < dt * 9) X.p({ x: q.x + rnd(-0.3, 0.3) * s, y: y + rnd(-3, 3), vy: rnd(-16, -4), m: rnd(0.4, 0.8), s: rnd(5, 10), cell: A.BUBBLE, c: [0.62, 0.82, 0.84], k: 0.8, l: LF });
        if (o.up != null && o.up < 3.1) {
          const u = o.up,
            k = Math.min(1, u * 3) * (1 - sm(2.5, 3.1, u)),
            r = this.rp || (this.rp = new Float32Array(6)),
            hx_ = (u > 0.32 ? (o.ux ?? q.x) : q.x) + q.S * 0.055,
            hy = u > 0.32 ? (o.uy ?? q.y) - q.S * 0.78 : lerp(-20, q.y - q.S * 0.55, eo(clamp(u / 0.32, 0, 1)));
          X.g.L[LG].q(q.x - s * 0.5, -10, q.x + s * 0.5, -10, q.x + s * 1.1, y + s * 0.2, q.x - s * 1.1, y + s * 0.2, 0, 0, 1, 1, 1.1 * k, 0.78 * k, 0.42 * k, 0.8, M.SHAFT, 0.3, 0, 0);
          X.light(q.x, this.geo.top, s * 3.2, LAMP, 0.8 * k);
          r[0] = q.x + s * 0.12;
          r[1] = -24;
          r[2] = (r[0] + hx_) / 2;
          r[3] = hy / 2;
          r[4] = hx_;
          r[5] = hy;
          if (hy > 0) X.strip(o.lay, r, () => s * 0.026, () => 1 - sm(2.4, 2.8, u), [0.62, 0.46, 0.27], M.TENDRIL, -0.95, 0.4, 0.1);
        }
      }
      // what a leader has on him hangs in a small light in the colour of its worth, and catches it now and then
      for (const v of this.V.values()) {
        if (!v.wear || v.dead || v.leave || v.in < 0.6 || v.wx == null) continue;
        const c = WORTH[v.wear.r] || WORTH[1],
          S = v.wS,
          p = this.at(v.Y, v.X),
          l = this.layerOf(v),
          f = this.cm ? 1 : 0.9 + 0.1 * Math.sin(T * 2.1 + v.ph),
          up = 1 - (v.boss ? 1 : v.wk || 0);
        X.light(v.wx, v.wy_, S * 2, c, 1.1 * f);
        X.spr(LG, A.GLOW, p.x, p.y + p.s * 0.04, p.s * 2.3, p.s * 1.05, 0, c, 1.05 * f, 1);
        X.ring(LG, p.x, p.y + p.s * 0.04, p.s * 0.54, c, 0.9 * f, 0.86, 0.06, 0.4, 0.62);
        X.spr(l, A.GLOW, v.wx, v.wy_, S * 1.9, S * 1.9, 0, c, 0.62 * f, 1);
        if (up > 0.05) X.g.L[l].q(v.wx - S * 0.16, v.wy_ - S * 1.5, v.wx + S * 0.16, v.wy_ - S * 1.5, v.wx + S * 0.62, v.wy_ + S * 0.62, v.wx - S * 0.62, v.wy_ + S * 0.62, 0, 0, 1, 1, ...c, 0.4 * up * f, M.SHAFT, 0.3, 0, 0);
        const k = (T * 0.55 + v.ph) % 1;
        if (k < 0.34 && !this.cm) X.spr(LF, A.FLARE, v.wx + S * 0.2, v.wy_ - S * 0.22, S * 1.35 * Math.sin((k / 0.34) * 3.14), S * 1.35 * Math.sin((k / 0.34) * 3.14), 0.4 + k * 2, c, 2.1, 1);
        if (!this.cm && Math.random() < dt * 2.4) X.motes(v.wx, v.wy_, 1, 24, c, { s: 0.7, l: LF });
      }
    },
    apart() {
      was.apart.call(this);
      // a chest that has been walked past goes out of sight: nothing that can be touched lies under the words
      for (const p of this.gp) if (p.k === 'chest') p.fd = clamp((p.fd || 0) + (p.wy >= this.top + ROWS ? 1 : -1) * this.rdt * 4, 0, 1);
      const o = this.so;
      if (!o) return;
      const hid = [...this.V.values()].some(v => !v.dead && !v.leave && v.y + v.h - 1 <= o.wy && v.y + v.h - 1 >= o.wy - 1 && Math.abs(v.c + (v.w - 1) / 2 - o.c) < 0.9);
      o.fd += ((hid && o.st !== 'lost' ? 0.42 : 0) - o.fd) * Math.min(1, this.rdt * 8);
    },
    // ---------- what happens ----------
    run(e) {
      if (e.t !== 'soul') return was.run.call(this, e);
      let w = 0;
      if (!this.so || this.so.id !== e.id) this.soulIs({ ...e.o, t: e.left, st: 'wait' }, 0);
      const o = this.so,
        X = this.FX;
      if (o) {
        const q = this.soulAt(o),
          pan = { x: q.x / this.W };
        if (e.st === 'wait') {
          if (e.left < o.t) {
            o.tt = this.t;
            sfx('a_drip', { v: 2, ...pan });
            if (this.g) X.shock(q.x, q.y, q.s * 1.1, [0.4, 0.66, 0.7], 0.6, 0.5, 0.05, 0.3);
            w = 160;
          } else {
            o.say = e.say;
            o.st0 = this.t;
            sfx('a_cry', { v: 1.1, ...pan });
            if (this.g) X.ev(1.2, k => X.light(q.x, q.y - q.S * 0.4, q.s * 3, LAMP, 0.7 * Math.sin(k * 3.14)));
            w = 420;
          }
          o.t = e.left;
        } else if (e.st === 'safe') {
          o.st = 'safe';
          o.up = 0;
          o.say = '';
          this.line = { s: e.line, t: 0, d: 3.4, c: '#ffd694' };
          sfx('a_chime', { v: 1.3, ...pan });
          sfx('shrine', { v: 0.8 });
          w = 520;
        } else {
          e.hush?.();
          o.st = 'lost';
          o.t = 0;
          o.end = 0;
          o.tt = this.t;
          o.say = '';
          this.line = { s: e.line, t: -1.3, d: 3, c: '#a9c4c8' };
          w = 1500;
        }
      }
      this.wait += this.cm ? w * 0.6 : w;
      this.on(e);
    },
    // the squares next to them, in their lamp's own light
    paint(I = {}) {
      was.paint.call(this, I);
      const L = I.near;
      if (!L?.length || !this.mcv) return;
      const x = this.mcv.getContext('2d'),
        Q = PQ;
      for (const [y, q] of L) {
        const c = q - (this.left || 0),
          r = y - this.top;
        if (c < 0 || c >= COLS || r < 0 || r >= ROWS) continue;
        const X = c * Q,
          Y = r * Q;
        x.fillStyle = 'rgba(255,190,104,.13)';
        x.fillRect(X + 5, Y + 5, Q - 10, Q - 10);
        x.strokeStyle = 'rgba(255,206,132,.8)';
        x.lineWidth = 4;
        x.beginPath();
        for (const [a, b, i, j] of [[8, 8, 1, 1], [Q - 8, 8, -1, 1], [8, Q - 8, 1, -1], [Q - 8, Q - 8, -1, -1]]) {
          x.moveTo(X + a, Y + b + j * 17);
          x.lineTo(X + a, Y + b);
          x.lineTo(X + a + i * 17, Y + b);
        }
        x.stroke();
      }
    },
    // ---------- over the picture: three lamps, one for each turn; what they call; a name ----------
    text(dt) {
      was.text.call(this, dt);
      const x = this.x,
        d = this.d;
      if (this.open) return;
      x.setTransform(d, 0, 0, d, 0, 0);
      x.textAlign = 'center';
      const z = this.big_(),
        o = this.so;
      if (o && o.st === 'wait' && !(o.y < -0.4)) {
        const q = this.soulAt(o),
          s = 25 * z,
          Y = Math.max(this.R.y + 6 * z, q.top - 13 * z),
          on = ART.get('prop/soul_lamp'),
          off = ART.get('prop/soul_lamp_off');
        if (on && off)
          for (let i = 0; i < 3; i++) {
            const lit = i < o.t,
              k = i === o.t ? clamp((this.t - o.tt) * 1.3, 0, 1) : 1,
              X = q.x + (i - 1) * s * 0.74;
            if (lit || k < 1) {
              const g = x.createRadialGradient(X, Y, 1, X, Y, s * 0.75);
              g.addColorStop(0, 'rgba(255,176,84,.5)');
              g.addColorStop(1, 'rgba(255,160,70,0)');
              x.globalAlpha = lit ? 1 : 1 - k;
              x.fillStyle = g;
              x.fillRect(X - s, Y - s, s * 2, s * 2);
            }
            x.globalAlpha = 1;
            const y = Y - s * 0.62 + (this.cm ? 0 : Math.sin(this.t * 1.7 + i) * 1.2);
            x.drawImage(off, X - s * 0.6, y, s * 1.2, s * 1.2);
            if (lit || k < 1) {
              x.globalAlpha = lit ? 1 : 1 - k;
              x.drawImage(on, X - s * 0.6, y, s * 1.2, s * 1.2);
            }
            x.globalAlpha = 1;
          }
        const a = this.t - (o.st0 ?? -99);
        if (o.say && a < 4.4) this.speech(x, o.say, q.x, Y - s * 0.75, z, Math.min(1, a * 5, (4.4 - a) * 3));
      }
      const g = this.I.tag,
        v = g && this.V.get(g.id);
      if (v && !v.dead && !v.leave && v.in > 0.4 && !(v.slk > 0.5)) {
        const p = this.place(v),
          b = !this.busy() && this.sl?.L.find(q => q.u?.v === v),
          y = Math.max(this.R.y + 10 * z, Math.min(p.y - p.S * (LOW[v.ty] ? 0.74 : 0.93) - 7 * z, b ? b.y0 - 5 * z : 1e9)),
          t0 = v.tg0 ?? (v.tg0 = this.t);
        x.font = `700 ${Math.round(14.5 * z)}px ${FG}`;
        x.lineWidth = 4;
        x.strokeStyle = 'rgba(3,9,11,.92)';
        const X = clamp(p.p.x, this.R.x + x.measureText(g.n).width / 2 + 3, this.R.x + this.R.w - x.measureText(g.n).width / 2 - 3);
        x.strokeText(g.n, X, y);
        x.fillStyle = '#c4e6e6';
        x.fillText(g.n, X, y);
        const a = this.t - t0;
        if (g.say && a < 5) this.speech(x, g.say, p.p.x, y - 15 * z, z, Math.min(1, a * 4, (5 - a) * 3), 1);
      }
      const w = this.I.prize,
        wv = w && this.V.get(w.id);
      if (wv && !wv.dead && !wv.leave && wv.wx != null && wv.in > 0.6) this.speech(x, w.s, wv.wx, wv.wy_ - wv.wS * 0.46, z, 1);
      const l = this.line;
      if (l) {
        l.t += this.rdt;
        const a = Math.min(1, l.t * 2.6, (l.d - l.t) * 2);
        if (l.t >= l.d) this.line = null;
        else if (a > 0) {
          let f = Math.min(25 * z, this.R.w * 0.062);
          x.font = `700 ${f}px ${FG}`;
          const w = x.measureText(l.s).width;
          if (w > this.R.w * 0.9) x.font = `700 ${(f *= (this.R.w * 0.9) / w)}px ${FG}`;
          const X = this.R.x + this.R.w / 2,
            Y = this.R.y + this.R.h * (o && o.y < 3.5 ? 0.8 : 0.17);
          this.soft(x, X, Y - f * 0.3, Math.min(this.R.w * 0.62, w * 0.8 + 40), f * 2.1, 0.82 * a);
          x.globalAlpha = a;
          x.lineWidth = 4;
          x.strokeStyle = 'rgba(3,9,11,.8)';
          x.strokeText(l.s, X, Y);
          x.fillStyle = l.c;
          x.fillText(l.s, X, Y);
          x.globalAlpha = 1;
        }
      }
    },
    speech(x, s, X, Y, z, a, cold) {
      x.font = `600 ${Math.round(13.5 * z)}px ${FN}`;
      const most = Math.min(this.R.w * 0.72, 250 * z),
        L = [''];
      for (const w of s.split(' ')) {
        const t = L[L.length - 1] + (L[L.length - 1] ? ' ' : '') + w;
        if (x.measureText(t).width > most) L.push(w);
        else L[L.length - 1] = t;
      }
      const lh = 17 * z,
        w = Math.max(...L.map(t => x.measureText(t).width)) + 18 * z,
        h = L.length * lh + 9 * z,
        /* never over a sign, a figure or a life bar: to one side, over or under, where the least is hidden */ S = [...(this.busy() ? [] : this.sl?.L || []), ...(this.busy() ? [] : this.sl?.hard || [])];
      let cx = 0,
        y = 0,
        least = 1e9;
      for (const dx of [0, -0.5, 0.5, -1, 1])
        for (const dy of [0, -h, h * 0.6, h * 1.4, h * 2.2]) {
          const a = clamp(X + dx * w, this.R.x + w / 2 + 4, this.R.x + this.R.w - w / 2 - 4),
            b = clamp(Y - h + dy, this.R.y - 2, this.R.y + this.R.h - h);
          let c = Math.hypot(a - X, b + h - Y) * 0.5;
          for (const q of S) c += Math.max(0, Math.min(a + w / 2, q.x1) - Math.max(a - w / 2, q.x0)) * Math.max(0, Math.min(b + h, q.y1) - Math.max(b, q.y0)) * 0.5;
          if (c < least) [least, cx, y] = [c, a, b];
        }
      x.globalAlpha = a;
      x.fillStyle = cold ? 'rgba(7,24,28,.95)' : 'rgba(26,15,6,.95)';
      x.strokeStyle = cold ? 'rgba(150,206,208,.6)' : 'rgba(243,181,97,.75)';
      x.lineWidth = 1.4;
      x.beginPath();
      x.roundRect(cx - w / 2, y, w, h, 6);
      x.fill();
      x.stroke();
      x.fillStyle = cold ? '#cfe8e8' : '#ffe6bd';
      L.forEach((t, i) => x.fillText(t, cx, y + lh * (i + 0.8) + 3 * z));
      x.globalAlpha = 1;
    }
  });
}
// ================= impact: every blow has a wind-up, a contact and a follow-through, in three sizes =================
// Sizes are read off the events themselves (weigh): 1 a graze, 2 a solid blow (a kill, or a big share of a life), 3 a boss falling, a rush, or a third of a boss gone in one act. 3 is rare: slow for less than half a second, the eye leans in, the lantern flares, the shore answers.
// Time: this.wait is only as long as the next thing has to wait for this one. Bodies, sparks and figures go on by themselves; 'rest' (and with it the finger) does not wait for them.
const TURN_MS = 1750, // what a whole turn of theirs may cost at speed 1, holds not counted; each beyond five adds to it
  COST = { move: 70, blow: 150, hit: 110, tick: 50, st: 10, die: 45, guard: 35, drop: 40, miss: 55, short: 25, frozen: 60, wind: 45, beam: 110, spawn: 50, heal: 50, boom: 60, bump: 110, tide: 200, loot: 40, called: 260, lid: 260, broke: 520 };
const HITL = [0, 0.24, 0.46, 0.6],
  HITB = [0, 0.1, 0.2, 0.34]; // how far a body lights up when it is struck, by the size of the blow
Object.assign(Field.prototype, {
  // ---------- before it is played: how much each blow is ----------
  weigh(L) {
    const H = new Map(),
      at = id => (H.has(id) ? H.get(id) : this.V.get(id)?.hp ?? 0),
      kills = [];
    let foe = 0,
      cast = null,
      boss = 0,
      great = 0,
      need = 0,
      mine = 0,
      ms = 0;
    this.strollers(L);
    for (const e of L) {
      if (e.t === 'theirs') foe = e;
      else if (e.t === 'turn' && foe) {
        foe.ms = ms;
        foe = 0;
      }
      if (foe && !e.wk) ms += COST[e.t] || 0;
      if (e.t === 'cast' || e.t === 'blow' || e.t === 'mswing' || e.t === 'mshot') {
        cast = e;
        e.z = 0;
        if (e.t === 'cast') {
          boss = 0;
          mine = 1;
        }
      } else if (e.t === 'spawn' && e.u) H.set(e.u.id, e.u.hp);
      else if (e.t === 'heal') H.set(e.id, at(e.id) + e.n);
      else if (e.t === 'hit' || e.t === 'tick' || e.t === 'bump') {
        const v = this.V.get(e.id),
          h = at(e.id),
          l = Math.max(0, e.d - (e.g || 0));
        H.set(e.id, h - l);
        if (!v) continue;
        const dies = h > 0 && h <= l,
          k = l / Math.max(1, v.max);
        e.z = dies || k >= (v.boss ? 0.12 : v.me ? 0.16 : 0.3) ? 2 : 1;
        if (dies) {
          kills.push(e);
          if (!foe && !v.ally && l >= h * 2) need++;
        }
        if (v.boss) {
          boss += l;
          if (dies || (!great && !foe && boss >= v.max / 3 && l)) {
            great = 1;
            e.z = 3;
          }
        }
        if (cast) cast.z = Math.max(cast.z, e.z);
      } else if (e.t === 'rush') {
        const k = kills.findLast(k => this.V.get(k.id) && !this.V.get(k.id).ally);
        if (k) {
          k.z = 3;
          if (cast) cast.z = 3;
          great = 1;
        }
      }
    }
    // a build that has outgrown the pack: kills with twice the strength they needed, one after another, or acts played without a pause. It quickens by itself and calms down as soon as something stands up to it
    if (mine) {
      const T = this.t;
      this.did = [...(this.did || []).filter(t => t <= T && T - t < 2.6), T];
      this.swp = need ? Math.min(4, (this.swp || 0) + need) : kills.length ? this.swp || 0 : 0;
      this.qk = clamp(1 + 0.4 * this.swp + (this.did.length > 2 ? 0.5 : 0), 1, 2.5);
      if (great) this.qk = 1; /* the great ones keep their time */
    } else if (L.some(e => e.t === 'theirs')) this.qk = 1;
  },
  // in their turn, whoever only walks has no moment of his own: he sets out with the others and the next one begins. wk on his events
  strollers(L) {
    const a = L.findIndex(e => e.t === 'theirs'),
      b = L.findIndex((e, i) => i > a && e.t === 'turn');
    if (a < 0) return;
    const T = L.slice(a, b < 0 ? undefined : b),
      busy = new Set();
    for (const e of T) {
      if (!/^(move|turnto|plan|short|st|guard|wind)$/.test(e.t) || (e.t === 'move' && e.how !== 'walk')) for (const k of [e.id, e.by, e.a, e.b]) if (k != null) busy.add(k);
    }
    const n = {};
    for (const e of T)
      if (e.id && !busy.has(e.id) && /^(move|short|wind)$/.test(e.t) && !this.V.get(e.id)?.boss) {
        e.wk = 1;
        if (e.t === 'move') n[e.id] = (n[e.id] || 0) + 1;
      }
    if (b >= 0) L[b].wks = Math.max(0, ...Object.values(n)); /* they are there before it is your turn */
  },
  // how fast the clock of the fight goes: never quick through a great moment
  pace() {
    const s = this.speed;
    return this.bigT > 0 ? Math.min(1, s) : Math.max(s, Math.min(3, s * (this.qk || 1)));
  },
  hold(ms) {
    if (this.cm || this.rush > 1 || this.speed > 3 || this.stopCd > 0) return;
    const q = Math.max(1, this.pace());
    this.stopT = Math.max(this.stopT, ms / 1000 / q);
    this.stopCd = 0.16;
  },
  more(re) {
    return this.q.some(e => re.test(e.t));
  },
  // ---------- the wind-up ----------
  // the body draws back from where it is going to strike and lands there after so many ms, however long its own swing is
  coil(v, to, ms, kind, k = 1) {
    const t = v.B.R.d.t,
      l = t[0] + t[1] * 0.8;
    v.B.strike(kind, 0, l / Math.max(0.03, ms / 1000));
    this.aimed(v, to, k);
    this.crouch(v);
  },
  // the knees give and the shoulders go back
  crouch(v) {
    if (this.cm || v.boss) return;
    const w = v.ld || [0, -1],
      B = v.B;
    B.vy += 0.42;
    B.vx -= w[0] * this.face(v) * 0.7;
    B.rv -= w[0] * this.face(v) * 2.6;
  },
  aimed(v, to, k = 1) {
    if (!to) return (v.ld = null);
    const p = this.foot(v),
      dx = to.x - p.x,
      dy = to.y - p.y,
      d = Math.hypot(dx, dy);
    v.ld = d < 4 ? null : [(dx / d) * k, (dy / d) * k];
  },
  mark_(e) {
    const m = this.hero,
      L = e.L || [];
    if (!L.length) return null;
    const q = (m && L.find(p => p[0] === m.y && p[1] === m.c)) || L[Math.floor(L.length / 2)];
    return this.at(q[0], q[1]);
  },
  // ---------- contact ----------
  // the way a blow travels over the screen, from whoever dealt it to whoever has it
  wayOf(v, by) {
    const p = this.foot(v),
      a = by && by !== v && this.foot(by),
      dx = a ? p.x - a.x : 0,
      dy = a ? p.y - a.y : 0,
      d = Math.hypot(dx, dy);
    return d < 4 ? [rnd(-0.5, 0.5), -0.8] : [dx / d, dy / d];
  },
  // the body gives way, lights up for a moment in the colour of what struck it, and comes back
  jar(v, w, z, ty) {
    const cm = this.cm ? 0.25 : 1,
      h = 1.2 - v.B.R.d.wt * 0.55;
    v.kx = w[0] || 0.1;
    v.kd = w;
    v.kt = this.t;
    v.hit = 1;
    v.hz = z;
    v.hc = !ty || ty === 'phys' ? [1.3, 0.72, 0.22] : LC[ty] || LC.white;
    if (v.frz) return;
    v.kb = Math.max(v.kb || 0, [0, 0.1, 0.24, 0.34][z] * h * cm * (v.boss ? 0.45 : 1));
    v.B.hit(w[0], w[1] * 0.7 - 0.2, [0, 0.35, 0.85, 1.25][z] * (v.boss ? 0.5 : 1) * cm, this.face(v));
  },
  // what flies: on along the blow, never back over the figures. The ground at his feet answers too
  chips(v, w, z, ty) {
    const X = this.FX,
      p = this.foot(v),
      S = p.S,
      U = this.geo.cw,
      c = LC[ty] || LC.phys,
      an = Math.atan2(w[1], w[0]),
      x = p.x - w[0] * S * 0.05,
      y = p.y - S * (v.boss ? 0.34 : 0.4);
    for (let i = X.n([0, 4, 9, 14][z]); i-- > 0; ) {
      const a = an + rnd(-0.55, 0.55),
        s = U * rnd(3, 8.5) * (0.7 + z * 0.2);
      X.p({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.8 - U * 0.9, g: 560, dr: 2, m: rnd(0.22, 0.5), s: rnd(3, 6), cell: A.STREAK, st: 0.06, c: i % 3 ? c : LC.gold, k: 2.4 });
    }
    if (z > 1) {
      const st = this.air().st,
        l = this.layerOf(v),
        fy = p.y + p.s * 0.1;
      X.after(0.05, () => {
        X.foot(p.x + w[0] * U * 0.18, fy, st, 1.2 + 0.4 * z, l);
        if (st === 'wet') X.ev(0.7, q => X.ring(LG, p.x, fy, U * (0.3 + eo(q) * (0.35 + 0.2 * z)), [0.62, 0.84, 0.84], (1 - q) * 0.8, 0.88, 0.05, 0.3, 0.4));
      });
    }
  },
  // a guard that holds: the bronze rings between you and him, sparks thrown back in his face, and he is the one who gives way
  clang(v, by, w, part) {
    const X = this.FX,
      p = this.foot(v),
      U = this.geo.cw,
      a = Math.atan2(-w[1], -w[0]),
      cm = this.cm ? 0.25 : 1;
    v.gf = 1.4;
    v.kd = w;
    v.kb = Math.max(v.kb || 0, 0.07 * cm);
    v.B.hit(w[0] * 0.5, 0.5, 0.28 * cm, this.face(v));
    if (by && by !== v && !part && Math.hypot(by.X - v.X, by.Y - v.Y) < 2.4 + (by.boss ? 1 : 0)) {
      by.kd = [-w[0], -w[1]];
      by.kb = Math.max(by.kb || 0, 0.2 * cm * (1.2 - by.B.R.d.wt * 0.7) * (by.boss ? 0.4 : 1));
      by.B.hit(-w[0], -w[1] * 0.6, (by.boss ? 0.25 : 0.6) * cm, this.face(by));
    }
    if (!this.g) return;
    // the bronze that lies round him flares where it was struck, and gives a little
    const x = p.x,
      y = p.y - (v.boss ? p.s * 0.4 : 0) + p.s * 0.02,
      R = p.s * (v.boss ? 1.04 : 0.46),
      q = new Float32Array(26);
    X.ev(0.45, k => {
      const f = 1 - k;
      for (const [d, h, c, o] of [
        [0.1 + 0.16 * eo(k), 0.075, [0.95, 0.52, 0.16], 1],
        [0.05 + 0.05 * k, 0.05, [2, 1.3, 0.6], 1]
      ]) {
        for (let i = 0; i < 13; i++) {
          const b = a + (i / 12 - 0.5) * 2.1;
          q[i * 2] = x + Math.cos(b) * (R + d * U);
          q[i * 2 + 1] = y + Math.sin(b) * (R + d * U) * 0.74;
        }
        X.strip(LG, q, u => U * h * Math.sin(0.25 + u * 2.64), () => Math.min(1, f * 1.8) * o, c, M.SOFT, 3, 0, 0);
      }
      X.light(x + Math.cos(a) * R, y + Math.sin(a) * R * 0.74, U * 1.5, LC.gold, 0.8 * f);
    });
    X.ev(0.2, k => {
      for (let i = 0; i < 13; i++) {
        const b = a + (i / 12 - 0.5) * 1.7;
        q[i * 2] = x + Math.cos(b) * R * (1.1 + 0.2 * k);
        q[i * 2 + 1] = y - p.S * (v.boss ? 0 : 0.24) + Math.sin(b) * R * (1 + 0.2 * k);
      }
      X.strip(LF, q, u => U * 0.034 * Math.sin(0.2 + u * 2.74), () => 1 - k, [2, 1.5, 0.8], M.SOFT, 3, 0, 0);
    });
    const hx = x + Math.cos(a) * R,
      hy = y + Math.sin(a) * R * 0.74 - U * 0.3;
    X.flash(hx, hy, U * (part ? 0.4 : 0.62), [1, 0.86, 0.6], 1.1, 0.16, A.STAR);
    for (let i = X.n(part ? 7 : 16); i-- > 0; ) {
      const b = a + rnd(-1, 1) + (Math.random() < 0.5 ? 0.7 : -0.7),
        s = U * rnd(3, 8);
      X.p({ x: hx, y: hy, vx: Math.cos(b) * s, vy: Math.sin(b) * s * 0.7 - U, g: 620, dr: 1.6, m: rnd(0.25, 0.55), s: rnd(2.5, 5), cell: A.STREAK, st: 0.05, c: i & 1 ? LC.gold : [1, 0.9, 0.7], k: 2.4 });
    }
  },
  // everything one body feels of one blow
  blow(v, by, e, z) {
    const w = e.w || this.wayOf(v, by);
    this.jar(v, w, z, e.ty);
    if (this.g) {
      this.FX.hit(v, { ty: e.ty, crit: e.back, d: e.d, a: Math.atan2(w[1], w[0]), z });
      this.chips(v, w, z, e.ty);
    }
    this.kick(v.me ? 3 + z * 3 : [0, 1.5, 5, 10][z]);
    if (z > 2) this.great(v);
    this.hold([0, 40, 65, 110][z]);
    return w;
  },
  // the great one. Nothing is thrown over the figures: light, water and the ground do it
  great(v) {
    if (this.bigT > 0) return;
    const X = this.FX,
      p = this.foot(v),
      U = this.geo.cw,
      y = p.y + p.s * 0.1,
      wet = this.air().st === 'wet',
      c = wet ? [0.6, 0.86, 0.86] : [0.9, 0.78, 0.55];
    if (this.rush > 1) this.rush = 1;
    this.bigT = v.boss ? 0.62 : 0.55;
    this.flare = 0.55;
    if (!this.cm) {
      this.slow = 0.44;
      this.focus(v, v.boss ? 1.09 : 1.13, 0.4);
    }
    sfx('boom', { v: 1.1, rate: 0.62, x: p.x / this.W });
    sfx('cascade', { v: 0.8 });
    if (!this.g) return;
    for (let i = 0; i < 3; i++)
      X.ev(1.15, k => X.ring(LG, p.x, y, U * (0.4 + eo(k) * (3.4 - i * 0.75)), c, (1 - k) * (0.62 - i * 0.1), 0.9, 0.05 + 0.05 * (1 - k), 0.2, 0.5), i * 0.14);
    X.lum(p.x, y - U * 0.4, U * 3, LAMP, 0.32, 0.5);
    X.warp(p.x, y, U * 2, 0.4, 0.14, 0.5);
    // the wave goes out and lifts whoever and whatever it passes
    for (const u of this.V.values()) {
      if (u === v || u.dead || u.leave) continue;
      const q = this.foot(u),
        d = Math.hypot(q.x - p.x, (q.y - p.y) * 1.4) / U;
      if (d > 0.3)
        X.after(0.06 + d * 0.06, () => {
          if (u.dead || u.frz) return;
          u.B.hit(clamp((q.x - p.x) / U / 3, -0.5, 0.5), -1, (this.cm ? 0.1 : 0.55) / (0.7 + d * 0.25), 1);
        });
    }
    for (const r of this.gp) {
      if (r.wy < this.top - 0.5 || r.wy > this.top + ROWS) continue;
      const q = this.at(r.wy, r.c),
        d = Math.hypot(q.x - p.x, (q.y - p.y) * 1.4) / U;
      X.after(0.06 + d * 0.06, () => {
        r.jt = this.t;
        if (wet && d < 5 && Math.random() < 0.6) X.foot(q.x + rnd(-0.3, 0.3) * q.s, q.y + q.s * 0.2, 'wet', 1.1);
      });
    }
  },
  // where a body lies in the end: thrown on along the blow, and then the water has it
  thrown(v, z) {
    if (v.boss || v.me || this.cm || v.frz) return;
    v.sl = [0, 0.16, 0.34, 0.5][z || 1] * (1.25 - v.B.R.d.wt * 0.6);
    v.kd = v.kd || [v.kx || 0, -0.4];
    if (!this.g) return;
    const p = this.foot(v),
      st = this.air().st,
      x = p.x + v.kd[0] * v.sl * p.s,
      y = p.y + p.s * 0.12 + v.kd[1] * v.sl * p.s * 0.75,
      X = this.FX;
    X.after(0.4, () => {
      X.foot(x, y, st, 1.5, this.layerOf(v));
      if (st === 'wet') {
        X.mark(D.FOAM, x, y, this.geo.cw * 0.46, [0.42, 0.6, 0.6], 1.1, { m: M.FROST, dark: 0.3, heat: 0.15, sp: 6, gr: 1 });
        X.ev(1, k => X.ring(LG, x, y, this.geo.cw * (0.2 + eo(k) * 0.55), [0.55, 0.78, 0.8], (1 - k) * 0.6, 0.9, 0.04, 0.3, 0.4), 0.12);
      }
    });
  },
  // against a rock: he stops dead, the rock gives a little, and it is the stone that comes off
  crash(v, e) {
    const X = this.FX,
      p = this.foot(v),
      r = this.at(e.y, e.c),
      U = this.geo.cw,
      dx = r.x - p.x,
      dy = r.y - p.y,
      d = Math.hypot(dx, dy) || 1,
      w = (this.bw = [dx / d, dy / d]);
    this.jar(v, w, 2);
    v.kb = this.cm ? 0.06 : 0.3;
    v.B.hit(-w[0], -0.6, this.cm ? 0.2 : 1, this.face(v));
    for (const q of this.gp) if (Math.hypot(q.c - e.c, q.wy - e.y) < 1.01) q.jt = this.t;
    if (this.g) {
      const y = r.y - U * 0.3;
      X.flash(r.x, y, U * 0.5, LC.gold, 1, 0.13, A.STAR);
      const a0 = Math.atan2(-w[1], -w[0]);
      for (let i = X.n(9); i-- > 0; ) {
        const a = a0 + rnd(-1.1, 1.1),
          s = U * rnd(1.4, 3.6);
        X.p({ x: r.x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.6 - U * rnd(1, 2.6), g: 980, dr: 0.4, m: rnd(0.5, 0.9), s: U * rnd(0.07, 0.17), s1: U * 0.06, prop: [4, 7][i & 1], r: rnd(TAU), vr: rnd(-12, 12), fl: r.y + rnd(0, 14), c: LC.white, fade: 1 });
      }
      X.puffs(r.x, r.y, 4, 120, U * 0.5, [0.42, 0.42, 0.38], 0.5);
      X.foot(p.x, p.y + p.s * 0.1, this.air().st, 1.8, this.layerOf(v));
      X.shock(r.x, r.y + U * 0.1, U * 1.1, LC.phys, 0.35, 0.8, 0.1, 0.5);
    }
    sfx('slam', { v: 1, rate: 0.9 });
    sfx('hit', { v: 0.9, rate: 0.7, x: p.x / this.W });
    this.kick(11);
    this.hold(85);
  },
  // ---------- how each size sounds: light, full, and the big one (great). A boss is heavier to strike, a shield is iron ----------
  ring_(v, e, z, pan) {
    if (e.back) sfx('crit', { ty: e.ty, ...pan });
    else sfx('hit', { ty: e.ty, ...pan, v: z > 1 ? 1.1 : 0.62, rate: z > 1 ? 0.88 : 1.22 });
    if (v.boss) sfx('stagger', { v: 0.22 + 0.18 * z, rate: 0.72 });
    else if (z > 1) sfx('cull', { v: 0.7, rate: 0.9, ...pan });
  },
  clank(big) {
    sfx('block', { v: big ? 1.3 : 1, rate: big ? 0.72 : 0.92 });
    if (big) sfx('stagger', { v: 0.35, rate: 1.75 });
  }
});
// ================= what you win is felt: it comes out of the body or the chest, is held up in its own light, and lands in you with weight =================
// Every 'loot' event comes here, and a floor of the way down that gives a power. c.js says what it is: e.ks its pictures, e.s its name, e.n how many, e.z how great (worth.js), e.up that it is better than what he wears, e.stage that it is held up.
// Salt: grains burst out, hang, and fly into you one after another while the sum counts up over your head.
// Whatever goes into the pack (e.pack): a light with the thing in it leaves the body and flies to the pack at the top (this.sack says where that is), pale and quick for what is no better than his own, warm and with a moment's hanging for what is. Several leave one after another and arrive as a run of notes. When it is there, this.got(e) lets the pack answer.
// What is great (e.stage: Named, Kept, the first find of a life) only comes out of the body here: this.give(e, where, done) holds it up over the screen (prize.js) and the turn waits for "Take it" (this.pin).
// Nothing else is waited for: the turn goes on as soon as the thing has been seen to leave the body (BEATS.SEE). A tap hastens it like everything else (hurry). With calm motion it flies straight, and nothing sparks.
{
  const was = { run: Field.prototype.run, text: Field.prototype.text, start: Field.prototype.start, rest: Field.prototype.rest },
    TINT = [[0.75, 0.72, 0.64], [0.7, 0.82, 0.92], [1, 0.76, 0.26], [1, 0.46, 0.16], [0.72, 1, 1]],
    HEX = ['#e4dcc8', '#dbe6ee', '#ffd968', '#ffa45c', '#dffcff'],
    // seconds: up out of the body, held, down into you
    TIME = { 2: [0.3, BEATS.T[2].held, 0.26], 3: [0.32, BEATS.T[3].held, 0.26], 4: [0.4, BEATS.T[4].held, 0.28] },
    // into the pack, plain and better, seconds: up out of the body, hanging, the flight
    FLY = [[0.16, 0, 0.42], [0.22, 0.24, 0.46]],
    PALE = [0.74, 0.86, 0.9],
    WARM = [1, 0.74, 0.28],
    RISE = 0.5,
    LAST = 1.1, // the sum stays to be read after the last grain; the turn does not wait for that
    GRAIN = [[22, 311, 32, 33], [283, 318, 80, 59]], // two loose lumps cut from the picture of the sack
    back = p => 1 + 2.4 * Math.pow(p - 1, 3) + 1.4 * Math.pow(p - 1, 2),
    FANS = {},
    // drawn once a colour: brightness round the circle from a few slow waves, no edge anywhere, gone before the rim
    shafts = (i, c) => {
      const k = i + c.join();
      if (FANS[k]) return FANS[k];
      const v = document.createElement('canvas'),
        n = 256;
      v.width = v.height = n * 2;
      const x = v.getContext('2d'),
        w = c.map((q, j) => q * 0.72 + 0.28 * [1, 0.86, 0.66][j]),
        f = [[3, 7, 11], [2, 5, 13]][i];
      if (x.createConicGradient) {
        const g = x.createConicGradient(0, n, n);
        for (let j = 0; j <= 120; j++) {
          const b = (j / 120) * TAU,
            m = 0.5 + 0.22 * Math.sin(b * f[0] + 1 + i) + 0.17 * Math.sin(b * f[1] + 2.3) + 0.11 * Math.sin(b * f[2] + 4 * i);
          g.addColorStop(j / 120, rgba(w, clamp(m * m * 1.25, 0, 1)));
        }
        x.fillStyle = g;
        x.fillRect(0, 0, n * 2, n * 2);
      }
      const r = x.createRadialGradient(n, n, 0, n, n, n);
      r.addColorStop(0, 'rgba(0,0,0,.85)');
      r.addColorStop(0.35, 'rgba(0,0,0,.42)');
      r.addColorStop(0.7, 'rgba(0,0,0,.1)');
      r.addColorStop(1, 'rgba(0,0,0,0)');
      x.globalCompositeOperation = 'destination-in';
      x.fillStyle = r;
      x.fillRect(0, 0, n * 2, n * 2);
      return (FANS[k] = v);
    },
    rgba = (c, a) => `rgba(${c.map(v => Math.round(v * 255)).join()},${a})`,
    buzz_ = k => typeof buzz === 'function' && buzz(k);
  Object.assign(Field.prototype, {
    start(v) {
      this.tk = [];
      was.start.call(this, v);
      ART.load(['item/x_salt', 'item/cur_flux', 'item/cur_graft']);
    },
    run(e) {
      if (e.t === 'floor' && e.gift?.k === 'power' && this.hero) this.take({ ...e, ks: e.ks, s: '', z: 3, r: 2, y: this.hero.y, c: this.hero.c }, 0.24);
      if (e.t !== 'loot') return was.run.call(this, e);
      if (e.ks) ART.load(e.ks);
      let late = 0;
      if (e.chest) late = this.lid({ y: e.y, c: e.c }) ? 0.22 : 0;
      if (e.pack && this.sack) this.stow(e, late);
      else this.take(e, 0.4, late);
      this.on(e);
    },
    // out of the body and into the pack, each a little after the one before
    stow(e, late = 0) {
      const v = e.id != null && this.V.get(e.id),
        a = this.at(e.y, e.c),
        up = e.up ? 1 : 0,
        l = this.tk.findLast(q => q.fly),
        gap = l ? Math.max(0, BEATS.RUN - l.t) : 0,
        n = l && l.t < l.d + 0.35 ? l.i + 1 : 0,
        T = FLY[up].map(t => (this.cm ? t * 0.8 : t));
      this.tk.push({ e, fly: 1, up, i: n, T, d: T[0] + T[1] + T[2], t: -Math.max(late, gap), x: v?.wx ?? a.x, y: v?.wy_ ?? a.y - this.geo.cw * 0.4, c: up ? WARM : PALE, L: [] });
      this.wait += (late + (n ? 0.04 : BEATS.SEE[up])) * 1000 * this.pc;
    },
    take(e, h = 0.4, late = 0) {
      const v = e.id != null && this.V.get(e.id),
        a = this.at(e.y, e.c),
        U = this.geo.cw,
        z = e.z || 1,
        cm = this.cm,
        q = { e, z, t: -late, h, x: v?.wx ?? a.x, y: v?.wy_ ?? a.y - U * 0.4, c: TINT[e.r ?? 1] || TINT[1], hex: HEX[e.r ?? 1] || HEX[1] };
      if (z === 1) {
        const n = cm ? 6 : clamp(11 + Math.round(Math.sqrt(e.n || 1)), 13, 26);
        q.box = e.chest ? 1 : 0;
        // each leaves at its own moment, is thrown high, and turns towards you as it falls
        q.g = Array.from({ length: n }, (_, i) => ({ i: i % 2, t0: (i / n) * 0.2, x: rnd(-1, 1), v: rnd(0.75, 1.2), r: rnd(6), w: rnd(-9, 9), s: rnd(0.24, 0.44) * (i % 2 ? 1.35 : 1), go: 0.5 + (i / n) * 0.42, in: 0 }));
        q.d = 1.25;
        q.got = 0;
      } else {
        const T = TIME[z].map(t => (cm ? t * 0.8 : t));
        q.T = T;
        q.d = T[0] + T[1] + T[2];
        if (e.stage && this.give) {
          q.give = this.pin = 1;
          q.d = RISE;
        }
      }
      this.tk.push(q);
      /* the salt flies while the turn goes on */ if (!q.give) this.wait += (late + (z === 1 ? 0.06 : q.d + 0.06)) * 1000;
    },
    // the moment it leaves the ground
    leaves(q) {
      const X = this.FX,
        U = this.geo.cw,
        z = q.z,
        pan = { x: q.x / this.W };
      if (z === 1) sfx('drop1', { ...pan, v: 1.1 });
      else {
        if (q.give) sfx('drop1', { ...pan, v: 1.2 });
        else BEATS.land(z, pan);
        this.kick([0, 0, 3, 6, 9][z]);
        if (z === 4 && !this.cm) this.flashK(q.c, 0.22);
      }
      if (!this.g) return;
      X.sparks(q.x, q.y, z === 1 ? 12 : 10 + z * 8, 220 + z * 60, z === 1 ? LC.gold : q.c);
      X.lum(q.x, q.y, U * (1.4 + z * 0.4), z === 1 ? LC.gold : q.c, 1.1, 0.6);
      if (z > 1) X.shock(q.x, q.y + U * 0.35, U * (0.9 + z * 0.45), q.c, 0.55, 0.9, 0.07, this.cm ? 0 : 0.4);
    },
    // the moment it is yours
    lands(q) {
      const X = this.FX,
        U = this.geo.cw,
        p = this.meAt(),
        y = p.y - p.S * 0.42,
        z = q.z,
        c = z === 1 ? LC.gold : q.c,
        pan = { x: p.x / this.W };
      this.kick([0, 0, 7, 11, 15][z]);
      if (this.hero && !this.hero.dead && !(z === 1 && this.busy())) this.hero.B.hit(0, -1, (this.cm ? 0.15 : 0.5) + z * 0.2, 1);
      BEATS.mine(z, pan);
      if (z === 1) sfx('dropc', { ...pan, v: 1.2 });
      this.got?.(q.e);
      if (!this.g) return;
      X.lum(p.x, y, U * (1.5 + z * 0.5), c, 1.3, 0.55);
      X.sparks(p.x, y, 10 + z * 8, 200 + z * 70, c);
      X.shock(p.x, p.y, U * (0.8 + z * 0.55), c, 0.5, 1, 0.08, this.cm ? 0 : 0.5);
      if (z > 2) X.embers(p.x, y, z * 6, 150, c, 1.1);
    },
    // where it is held up
    shown(q) {
      const R = this.R;
      return { x: lerp(R.x + R.w / 2, q.x, 0.12), y: R.y + R.h * q.h, s: this.geo.cw * (q.z === 4 ? 2.9 : q.z === 3 ? 2.4 : 2) };
    },
    grains(x, q) {
      const im = ART.get('item/x_salt'),
        U = this.geo.cw,
        p = this.meAt(),
        my = p.y - p.S * 0.45,
        n = q.g.length;
      if (q.box) this.chestUp(x, q);
      for (const g of q.g) {
        if (g.in) continue;
        const t = q.t - g.t0;
        if (t < 0) continue;
        const air = Math.min(t, 0.95),
          k = clamp((q.t - g.go) / 0.24, 0, 1);
        let X = q.x + g.x * U * 1.9 * eo(Math.min(1, air / 0.6)),
          Y = Math.min(q.y + U * 0.45, q.y - (q.box ? U * 0.95 : 0) - g.v * U * 5.4 * air + U * 6.4 * air * air);
        if (k >= 1) {
          g.in = 1;
          q.got++;
          BEATS.tick(q.got, n, { x: p.x / this.W });
          /* he is only jogged by it when he is not in the middle of something */ if (this.hero && !this.cm && !this.busy()) this.hero.B.hit(rnd(-0.3, 0.3), -0.3, 0.12, 1);
          if (this.g && q.got % 2) this.FX.sparks(p.x, my, 3, 130, LC.gold);
          if (q.got === n) this.lands(q);
          continue;
        }
        const e = k * k;
        X = lerp(X, p.x, e);
        Y = lerp(Y, my, e) - Math.sin(k * 3.14) * U * 0.35;
        const s = U * g.s * (1 - e * 0.35),
          r = GRAIN[g.i];
        x.save();
        x.translate(X, Y);
        x.rotate(g.r + g.w * t);
        if (im) {
          const f = im.width / 384;
          x.drawImage(im, r[0] * f, r[1] * f, r[2] * f, r[3] * f, -s / 2, (-s * r[3]) / r[2] / 2, s, (s * r[3]) / r[2]);
        } else {
          x.fillStyle = '#eef4f2';
          x.fillRect(-s / 3, -s / 3, s * 0.66, s * 0.66);
        }
        x.restore();
      }
    },
    // one sum for all the salt that is in the air, in the place over your head where everything about you is written (6_say.js), so that it lies on nothing
    purse() {
      const L = this.tk.filter(q => q.z === 1 && q.t > 0);
      if (!L.length) return (this.sum = null);
      const p = (this.sum ??= { n: 0, s: '' });
      for (const q of L) {
        const a = Math.round(((q.e.n || 0) * q.got) / q.g.length);
        p.n += a - (q.had || 0);
        q.had = a;
      }
      if (!p.n || !this.hero || this.hero.dead) return;
      const s = `+${p.n} salt`;
      if (s === p.s) return;
      const n = this.slot_(this.hero);
      n.W.delete(p.s);
      n.W.set(s, 5);
      if (!n.fig && !n.bl) {
        n.wz = Math.round(21 * this.big_());
        n.wr = 5;
        n.ws = '#ffe3a6';
      }
      n.t = Math.min(n.t, 0.12);
      n.d = Math.max(n.d, LAST);
      n.txt = null;
      p.s = s;
    },
    // you stand on it, so the chest is thrown open above you for a moment
    chestUp(x, q) {
      const im = ART.get('prop/chest_open'),
        U = this.geo.cw,
        t = q.t,
        a = clamp(t / 0.2, 0, 1),
        out = clamp((q.d - 0.35 - t) * 4, 0, 1);
      if (!im || !out) return;
      const s = U * 2.1 * (this.cm ? eo(a) : back(a)) * (0.8 + 0.2 * out),
        X = q.x,
        Y = q.y - U * 0.75 - eo(a) * U * 0.35,
        r = U * 2.6,
        g = x.createRadialGradient(X, Y - U * 0.2, 0, X, Y - U * 0.2, r);
      g.addColorStop(0, `rgba(255,190,92,${0.6 * out})`);
      g.addColorStop(0.5, `rgba(255,160,64,${0.18 * out})`);
      g.addColorStop(1, 'rgba(255,150,60,0)');
      x.fillStyle = g;
      x.fillRect(X - r, Y - r, r * 2, r * 2);
      x.save();
      x.globalAlpha = out;
      x.translate(X, Y);
      if (!this.cm) x.rotate(Math.sin(t * 34) * 0.07 * Math.exp(-t * 5));
      x.drawImage(im, -s / 2, -s / 2, s, (s * im.height) / im.width);
      x.restore();
    },
    word(x, s, X, Y, f, c, a, font = FG, w = 700) {
      x.globalAlpha = a;
      x.font = `${w} ${f}px ${font}`;
      x.lineWidth = 5;
      x.strokeStyle = 'rgba(3,9,11,.9)';
      x.strokeText(s, X, Y);
      x.fillStyle = c;
      x.fillText(s, X, Y);
      x.globalAlpha = 1;
    },
    // a line too long for the board is set in two or three
    wrap(x, s, w) {
      const L = [''];
      for (const k of s.split(' ')) {
        const t = L[L.length - 1] ? L[L.length - 1] + ' ' + k : k;
        if (x.measureText(t).width > w && L[L.length - 1]) L.push(k);
        else L[L.length - 1] = t;
      }
      return L;
    },
    // what it is is not said yet: only a light in its colour, out of whoever had it and up to the middle of the screen
    orb(x, q) {
      const p = clamp(q.t / q.d, 0, 1),
        e = p * p * (3 - 2 * p),
        U = this.geo.cw,
        X = lerp(q.x, innerWidth / 2 - this.cv.getBoundingClientRect().left, e),
        Y = lerp(q.y, innerHeight * 0.34, e) - Math.sin(p * 3.14) * U * 0.7,
        r = U * (0.8 + 1.5 * p),
        g = x.createRadialGradient(X, Y, 0, X, Y, r);
      x.fillStyle = `rgba(3,7,9,${0.55 * p})`;
      x.fillRect(0, 0, this.W, this.H);
      g.addColorStop(0, `rgba(255,250,236,${0.95 * Math.min(1, p * 5)})`);
      g.addColorStop(0.16, rgba(q.c, 0.85));
      g.addColorStop(0.5, rgba(q.c, 0.22));
      g.addColorStop(1, rgba(q.c, 0));
      x.fillStyle = g;
      x.fillRect(X - r, Y - r, r * 2, r * 2);
      if (this.g && !this.cm) this.FX.sparks(X, Y, 1, 60, q.c);
    },
    // the light on its way to the pack, with the thing itself in the middle of it for as long as it is near enough to be seen
    flight(x, q) {
      const [a, b, c] = q.T,
        U = this.geo.cw,
        t = q.t,
        to = this.sack() || { x: q.x, y: 0 },
        rise = eo(clamp(t / a, 0, 1)),
        k = clamp((t - a - b) / c, 0, 1),
        e = k * k * (1.6 - 0.6 * k),
        x0 = q.x,
        y0 = q.y - rise * U * (q.up ? 0.95 : 0.6),
        /* a bow, not a line: it leans outwards before it turns up */ side = x0 < to.x ? -1 : 1,
        X = lerp(x0, to.x, e) + side * Math.sin(k * 3.14) * U * (q.up ? 0.7 : 0.4) * (1 - k),
        Y = lerp(y0, to.y, e),
        hang = q.up ? clamp((t - a * 0.5) / (a + b), 0, 1) * (1 - k) : 0,
        r = U * (q.up ? 0.8 + 0.75 * hang : 0.46) * (0.5 + 0.5 * rise) * (1 - 0.35 * e),
        glow = (R, s) => {
          const g = x.createRadialGradient(X, Y, 0, X, Y, R);
          g.addColorStop(0, `rgba(255,250,236,${0.9 * s})`);
          g.addColorStop(0.22, rgba(q.c, 0.75 * s));
          g.addColorStop(0.55, rgba(q.c, 0.2 * s));
          g.addColorStop(1, rgba(q.c, 0));
          x.fillStyle = g;
          x.fillRect(X - R, Y - R, R * 2, R * 2);
        };
      x.save();
      x.globalCompositeOperation = 'lighter';
      // the tail
      if (k > 0) q.L.push([X, Y]);
      if (q.L.length > (q.up ? 12 : 8)) q.L.shift();
      x.lineCap = 'round';
      for (let i = 1; i < q.L.length; i++) {
        const w = i / q.L.length;
        x.strokeStyle = rgba(q.c, w * w * (q.up ? 0.7 : 0.45));
        x.lineWidth = U * w * (q.up ? 0.32 : 0.16);
        x.beginPath();
        x.moveTo(...q.L[i - 1]);
        x.lineTo(...q.L[i]);
        x.stroke();
      }
      if (hang > 0.02) {
        const L = U * 2.5 * hang;
        x.translate(X, Y);
        x.rotate(this.cm ? 0 : t * 0.5);
        x.globalAlpha = 0.85 * hang;
        x.drawImage(shafts(0, q.c), -L, -L, L * 2, L * 2);
        x.rotate(this.cm ? 0 : -t * 0.5);
        x.globalAlpha = 1;
        x.translate(-X, -Y);
      }
      glow(r, 1);
      x.restore();
      let im = null;
      for (const s of q.e.ks || []) if ((im = ART.get(s))) break;
      if (im && k < 0.8) {
        const s = U * (q.up ? 0.95 : 0.66) * (0.45 + 0.55 * rise) * (1 - 0.6 * e),
          h = (s * im.height) / im.width;
        x.globalAlpha = 1 - clamp((k - 0.5) / 0.3, 0, 1);
        x.drawImage(im, X - s / 2, Y - h / 2, s, h);
        x.globalAlpha = 1;
      }
      if (q.up && this.g && !this.cm && k > 0 && k < 0.95) this.FX.sparks(X, Y, 1, 70, q.c);
    },
    // out of the body
    out(q) {
      const X = this.FX,
        U = this.geo.cw,
        pan = { x: q.x / this.W };
      BEATS.leave(q.up, pan);
      if (!this.g) return;
      X.lum(q.x, q.y, U * (q.up ? 2.1 : 1.2), q.c, q.up ? 1.3 : 0.7, q.up ? 0.7 : 0.4);
      X.sparks(q.x, q.y, q.up ? 22 : 7, q.up ? 330 : 190, q.c);
      if (q.up) X.shock(q.x, q.y + U * 0.35, U * 1.25, q.c, 0.5, 0.9, 0.07, 0);
    },
    held(x, q) {
      const [up, st, dn] = q.T,
        t = q.t,
        o = this.shown(q),
        p = this.meAt(),
        U = this.geo.cw,
        R = this.R,
        a = clamp(t / up, 0, 1),
        d = clamp((t - up - st) / dn, 0, 1),
        e = d * d * d,
        on = Math.min(1, a * 1.6) * (1 - d);
      let X = lerp(q.x, o.x, eo(a)),
        Y = lerp(q.y, o.y, eo(a)) - Math.sin(a * 3.14) * U * 0.35,
        s = lerp(U * 0.45, o.s, this.cm ? eo(a) : back(a));
      if (a >= 1 && !this.cm) {
        const b = t - up;
        Y += Math.sin(b * 3.2) * U * 0.045;
        s *= 1 + 0.05 * Math.exp(-b * 6) * Math.cos(b * 22);
      }
      if (d > 0) {
        X = lerp(X, p.x, e);
        Y = lerp(Y, p.y - p.S * 0.45, e) - Math.sin(d * 3.14) * U * 0.3;
        s = lerp(s, U * 0.42, d * d);
      }
      // the shore steps back behind it
      x.fillStyle = `rgba(3,7,9,${[0, 0, 0.3, 0.46, 0.68][q.z] * on})`;
      x.fillRect(0, 0, this.W, this.H);
      const r = o.s * (q.z === 4 ? 1.25 : 1),
        g = x.createRadialGradient(X, Y, 0, X, Y, r);
      g.addColorStop(0, rgba(q.c, 0.62 * on));
      g.addColorStop(0.45, rgba(q.c, 0.2 * on));
      g.addColorStop(1, rgba(q.c, 0));
      x.fillStyle = g;
      x.fillRect(X - r, Y - r, r * 2, r * 2);
      // for a fine one, light through murky water: two soft, uneven fans that drift across each other
      if (q.z > 2 && on > 0.02) {
        const L = o.s * (q.z === 4 ? 2.3 : 1.7) * eo(a);
        x.save();
        x.translate(X, Y);
        x.globalCompositeOperation = 'lighter';
        for (const [i, v] of [[0, 0.1], [1, -0.07]]) {
          x.save();
          x.rotate(i + (this.cm ? 0 : t * v));
          x.globalAlpha = on * (q.z === 4 ? 0.62 : 0.5);
          x.drawImage(shafts(i, q.c), -L, -L, L * 2, L * 2);
          x.restore();
        }
        x.restore();
      }
      let im = null;
      for (const k of q.e.ks || []) if ((im = ART.get(k))) break;
      if (im) {
        const h = (s * im.height) / im.width;
        x.save();
        x.translate(X, Y);
        if (!this.cm) x.rotate(lerp(-0.5, 0, eo(a)) + e * 1.2);
        x.drawImage(im, -s / 2, -h / 2, s, h);
        x.restore();
      }
      const w = clamp((t - up * 0.75) * 7, 0, 1) * (1 - Math.min(1, d * 3));
      if (w > 0 && q.e.s) {
        const z = this.big_(),
          cx = R.x + R.w / 2;
        let f = [0, 0, 22, 25, 30][q.z] * z,
          y = o.y + o.s * 0.5 + f * 0.95;
        x.font = `700 ${f}px ${FG}`;
        const m = x.measureText(q.e.s).width;
        if (m > R.w * 0.92) f *= (R.w * 0.92) / m;
        this.word(x, q.e.s, cx, y, Math.round(f), q.hex, w);
        if (q.e.sub) {
          const k = Math.round(15 * z);
          x.font = `600 ${k}px ${FN}`;
          for (const l of this.wrap(x, q.e.sub, R.w * 0.84).slice(0, 3)) this.word(x, l, cx, (y += k * 1.3), k, '#f4ead4', w, FN, 600);
        }
      }
    },
    text(dt) {
      was.text.call(this, dt);
      if (!this.tk?.length || this.open) return;
      const x = this.x,
        d = this.d;
      this.purse();
      x.setTransform(d, 0, 0, d, 0, 0);
      x.textAlign = 'center';
      x.lineJoin = 'round';
      for (const q of [...this.tk]) {
        const t0 = q.t;
        q.t += (this.ddt || 0) * (this.rush || 1); /* a tap hastens it with everything else */
        if (q.t < 0) continue;
        if (t0 <= 0 && !q.on) {
          q.on = 1;
          q.fly ? this.out(q) : this.leaves(q);
        }
        if (q.fly) {
          if (q.t < q.d) this.flight(x, q);
          else {
            this.tk.splice(this.tk.indexOf(q), 1);
            BEATS.pack(q.up, q.i, { x: (this.sack()?.x ?? this.W) / this.W });
            this.got?.(q.e, q.i);
          }
        } else if (q.z === 1) {
          this.grains(x, q);
          if (q.t >= q.d + 0.1) this.tk.splice(this.tk.indexOf(q), 1);
        } else if (q.give) {
          if (q.t >= q.d) {
            if (!q.up) {
              q.up = 1;
              const B = this.cv.getBoundingClientRect(),
                off = () => {
                  const i = this.tk.indexOf(q);
                  if (i >= 0) this.tk.splice(i, 1);
                  this.pin = 0;
                };
              this.give(q.e, off, B);
            }
          } else this.orb(x, q);
        } else if (q.t >= q.d) {
          this.tk.splice(this.tk.indexOf(q), 1);
          this.lands(q);
        } else this.held(x, q);
      }
      x.globalAlpha = 1;
    }
  });
}
// ================= one lantern: yours. It falls on whoever will hit you if you end the turn now; everybody else stands in the cold and the dark =================
// v.lit goes to 1 for him. The light itself is made in the shaders (1_gl.js: FS_LAMP lays it on the ground, FS_SPR on the bodies, FS_SHD throws the shadow); here is only who, where and how much.
// the lamp itself, cut from the post it hangs on along the shore
const lanternArt = im => {
  const cv = Object.assign(document.createElement('canvas'), { width: 128, height: 128 }),
    x = cv.getContext('2d'),
    W = im.naturalWidth || im.width;
  x.beginPath();
  x.rect(38, 2, 88, 124);
  x.clip();
  x.drawImage(im, W * 0.427, W * 0.158, W * 0.36, W * 0.36, 0, 0, 128, 128);
  return cv;
};
Object.assign(Field.prototype, {
  // who is lit: those whose blow finds you, as the marks say. While things are being played out it stays as it was, and whoever strikes is lit
  lampOf(I) {
    if (!I.sign) return;
    this.lampS = I.sign;
  },
  lamp(dt) {
    const k = 1 - Math.pow(0.0025, this.rdt),
      k1 = 1 - Math.pow(0.03, this.rdt),
      S = this.lampS,
      h = this.hero;
    let up = 0,
      n = 0;
    for (const v of this.V.values()) {
      if (v.ally || v.dead) continue;
      if (v.slk < 0.5 && !v.leave) up = 1;
      const on = !v.leave && (S?.get(v.id)?.to === 'me' || (this.act === v.id && this.busy())) ? 1 : 0;
      v.lit = (v.lit || 0) + (on - (v.lit || 0)) * (on ? k : k1);
      if (v.lit < 0.004) v.lit = 0;
      n = Math.max(n, v.lit);
    }
    const to = up ? 1 : 0.3;
    this.nt = this.nt == null || this.open ? to : this.nt + (to - this.nt) * k1;
    // where it hangs: in your hand, on the side of the nearest of them
    const L = this.lp || (this.lp = { x: 0, y: 0, gx: 0, gy: 0, s: 1, k: 1, n: 0, F: new Float32Array(32), sd: 1 });
    if (!h) return;
    const p = this.foot(h),
      cm = this.cm,
      T = this.t,
      o = this.place(h);
    L.k = cm ? 1 : 0.95 + 0.035 * Math.sin(T * 5.3) + 0.025 * Math.sin(T * 11.7 + 1);
    // it flares at a great blow
    if (this.flare > 0.01) L.k *= 1 + 0.9 * (this.flare *= Math.pow(0.06, this.rdt));
    L.gx = p.x;
    L.gy = p.y + p.s * 0.06;
    L.s = p.s;
    L.x = p.x + p.S * 0.19;
    L.y = o.y - o.S * 0.3 + (cm ? 0 : Math.sin(T * 1.7) * 1.2);
    L.n = 0;
    const X = this.FX,
      live = h.dead ? Math.max(0, 1 - h.dead * 2) : h.in;
    L.own = (0.62 + 0.2 * n) * live * L.k * (0.35 + 0.65 * this.nt);
    if (!live || this.g == null) return;
    // the flame itself, and what the wet ground gives back of it
    const f = (0.55 + 0.45 * n) * live * L.k * (0.4 + 0.6 * this.nt) * (1 - 0.7 * (h.fd || 0)),
      U = p.s,
      l = this.layerOf(h);
    X.spr(l, A.GLOW, L.x, L.y, U * 0.95, U * 0.95, 0, LAMP, 0.24 * f, 1);
    X.spr(l, A.CORE, L.x, L.y, U * 0.17, U * 0.21, 0, [1, 0.8, 0.46], 1.6 * f, 1);
    X.spr(LG, A.GLOW, L.x, p.y + U * 0.42, U * 0.34, U * 0.95, 0, LAMP, 0.32 * f, 1);
    for (const v of this.V.values()) {
      if (!v.lit || L.n > 7) continue;
      const q = this.foot(v),
        a = v.lit * live * (v.dead ? Math.max(0, 1 - v.dead * 1.5) : v.in) * L.k,
        r = q.s * (v.boss ? 1.85 : 0.92 + 0.12 * (BIG(v) - 1.6)),
        i = L.n++ * 4;
      L.F[i] = q.x;
      L.F[i + 1] = (v.boss ? this.at(v.Y - 0.45, v.X).y : q.y) + q.s * 0.02;
      L.F[i + 2] = r;
      L.F[i + 3] = a * (v.boss ? 0.68 : 1.12);
      // the light in the air between you and him: broad, faint, with the damp drifting through it
      const S = q.S,
        tx = q.x,
        ty = q.y - S * (v.boss ? 0.36 : 0.42),
        dx = tx - L.x,
        dy = ty - L.y,
        D = Math.hypot(dx, dy) || 1,
        nx = -dy / D,
        ny = dx / D,
        w0 = U * 0.05,
        w1 = S * (v.boss ? 0.3 : 0.32),
        al = (v.boss ? 0.13 : 0.2) * a * Math.min(1, D / (U * 0.9)) * (0.75 + 0.25 / Math.max(1, n));
      for (let j = 0; j < 5; j++) {
        const u0 = j / 5,
          u1 = (j + 1) / 5,
          a0 = w0 + (w1 - w0) * u0,
          a1 = w0 + (w1 - w0) * u1,
          B = X.g.L[l > this.layerOf(v) ? l - 1 || 1 : l];
        B.q(L.x + dx * u0 - nx * a0, L.y + dy * u0 - ny * a0, L.x + dx * u0 + nx * a0, L.y + dy * u0 + ny * a0, L.x + dx * u1 + nx * a1, L.y + dy * u1 + ny * a1, L.x + dx * u1 - nx * a1, L.y + dy * u1 - ny * a1, 0, u0 * 0.97 + 0.03, 1, u1 * 0.97 + 0.03, LAMP[0], LAMP[1], LAMP[2], al, M.SHAFT, (v.ph * 0.37) % 1, 0, 0);
      }
      if (!cm && Math.random() < dt * 2.2 * a) {
        const u = rnd(0.2, 0.9);
        X.p({ x: L.x + dx * u + rnd(-0.12, 0.12) * S, y: L.y + dy * u + rnd(-0.1, 0.1) * S, vx: rnd(-7, 7), vy: rnd(-12, 2), m: rnd(0.9, 1.7), s: rnd(2.5, 4.5), cell: A.GLOW, c: [1, 0.74, 0.42], k: 1.3, a: 0.75, fade: 1, wb: 7, l: LF });
      }
    }
  },
  // the lantern at your belt, the same casting as the one on the shore. It swings a little
  lantern(G, v) {
    const pic = G.pic('p:lantern', () => ART.get('prop/lantern') && lanternArt(ART.get('prop/lantern'))),
      L = this.lp,
      q = this.rw[this.rn];
    if (!pic || !L || this.rn >= G.PN || v.dead) return;
    const o = this.place(v),
      h = HD,
      S = o.S * 0.27;
    q.t = pic;
    q.m = G.M.get('p:lantern');
    q.r = v.lay;
    const at = this.rn++ * RW * 4;
    h.fill(0);
    h[0] = L.x;
    h[1] = L.y + S * 0.46;
    h[2] = S;
    h[4] = 1;
    h[5] = Math.log2(pic.w / 40);
    h[6] = h[8] = h[9] = 1;
    h[10] = this.cm ? 0 : Math.sin(this.t * 1.7 + 0.6) * 0.07 - (v.vx || 0) * 0.12;
    h[18] = 1.25;
    h[19] = (1 - (v.fd || 0)) * v.in;
    h[32] = 1.25;
    h[33] = 1.05;
    h[34] = 0.85;
    h[35] = 0.9;
    h[45] = 0.2;
    G.pa.set(h, at);
    for (let i = 0; i < 8; i++) G.pa[at + RH * 4 + i] = i === 0 || i === 5 ? 1 : 0;
  },
  // which way they would turn if you stood on the square you have touched: a bow of light on the ground from where he looks now to where he will look, with its head there.
  // I.turns: [{ id, f: [dy, dx] }]
  turnFx() {
    const X = this.FX,
      q = this.tq || (this.tq = new Float32Array(40));
    for (const w of this.I.turns || []) {
      const v = this.V.get(w.id);
      if (!v || v.dead || v.leave) continue;
      const p = this.at(v.Y - (v.boss ? 0.5 : 0), v.X),
        y = p.y + p.s * 0.02,
        R = p.s * (v.boss ? 1.42 : 0.66),
        fy = 0.74,
        A0 = Math.atan2(v.f[0], v.f[1]);
      let d = Math.atan2(w.f[0], w.f[1]) - A0;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      if (Math.abs(d) < 0.2) continue;
      const A1 = A0 + d,
        n = 16,
        T = this.cm ? 1 : (this.t * 0.55) % 1.35,
        c = [1.25, 0.72, 0.26],
        k = p.s * (v.boss ? 0.15 : 0.1);
      const e = A0 + d * 0.9;
      for (let i = 0; i < n; i++) {
        const a = A0 + ((e - A0) * i) / (n - 1);
        q[i * 2] = p.x + Math.cos(a) * R;
        q[i * 2 + 1] = y + Math.sin(a) * R * fy;
      }
      X.strip(LG, q.subarray(0, n * 2), u => k * (0.5 + 0.8 * u), u => Math.min(1, u * 1.8) * (0.62 + 0.55 * Math.exp(-Math.pow((u - T) * 5, 2))), c, M.SOFT, 2.4, 0, 0);
      // its head
      const s = Math.sign(d),
        hx = p.x + Math.cos(A1) * R,
        hy = y + Math.sin(A1) * R * fy,
        tx = -Math.sin(A1) * s,
        ty = Math.cos(A1) * s,
        l = p.s * (v.boss ? 0.42 : 0.26);
      for (const z of [-1, 1]) {
        q[0] = hx + tx * l * 0.35;
        q[1] = hy + ty * l * 0.35 * fy;
        q[2] = hx - tx * l * 0.55 + Math.cos(A1) * z * l * 0.62;
        q[3] = hy - ty * l * 0.55 * fy + Math.sin(A1) * z * l * 0.62 * fy;
        X.strip(LG, q.subarray(0, 4), () => k * 1.15, u => 1.15 - u * 0.5, c, M.SOFT, 2.4, 0, 0);
      }
      X.light(hx, hy, p.s * (v.boss ? 1.3 : 0.8), LAMP, 0.5);
    }
  },
  lampPass(G, gl) {
    const L = this.lp,
      u = (gl.disable(gl.BLEND), G.to(G.lw, 1), G.use(G.P.lamp, []));
    gl.uniform2f(u.uR, this.W, this.Hc);
    gl.uniform4f(u.uH, L.gx, L.gy, L.s * 1.15, this.hero ? L.own : 0);
    gl.uniform4fv(u.uF, L.F);
    gl.uniform1i(u.uN, L.n);
    G.tri();
    gl.enable(gl.BLEND);
  },
  // the last rows of the pose table: how much lamp is on him, which way it throws his shadow, and what he wears over his skin
  lampOn(v, h) {
    const L = this.lp;
    h[45] = h[46] = h[47] = 0;
    if (v.me) h[45] = 0.5 * (0.4 + 0.6 * this.nt);
    else if (v.ally) h[45] = 0.24 * this.nt;
    else if (v.lit && L) {
      const p = this.foot(v),
        dx = p.x - L.gx,
        dy = (p.y - (v.boss ? p.s * 0.6 : 0) - L.gy) * 1.42,
        D = Math.hypot(dx, dy) || 1,
        z = (v.boss ? 0.85 : 1.12) + 0.2 * Math.min(1.6, D / (L.s * 3));
      h[45] = Math.min(1, v.lit * (0.9 + 0.1 * L.k));
      h[46] = (dx / D) * z;
      h[47] = (dy / D) * z * 0.72 || -0.01;
    }
    const w = v.tr === 'warded' && !v.dead ? 1 : 0,
      q = 1 - Math.pow(w ? 0.05 : 0.00001, this.rdt);
    v.wf = (v.wf || 0) + (w - (v.wf || 0)) * q;
    v.wb = (v.wb || 0) * Math.pow(0.004, this.rdt);
    h[48] = v.wf < 0.01 ? 0 : v.wf * (1 - (v.slk || 0) * 0.6);
    h[49] = v.wb < 0.02 ? 0 : v.wb;
    h[50] = v.fh || 0;
    if (v.fd > 0 && v.fd < 0.9 && !v.leave) {
      h[19] /= 1 - v.fd;
      h[50] = v.hd ? v.fd : -v.fd;
    }
    h[51] = v.tr === 'stone' ? 1 : 0;
  },
  // the first blow of a turn breaks a ward: the skin goes in pieces and he stands there without it
  wardBreak(v) {
    if (v.tr !== 'warded') return 0;
    v.tr = '';
    v.wb = 1;
    const p = this.foot(v),
      S = p.S,
      X = this.FX,
      y = p.y - S * 0.42;
    sfx('freeze', { v: 0.6, rate: 1.35, x: p.x / this.W });
    this.tell(v, 'ward breaks', '#dff4f2', 15);
    if (!this.g) return 1;
    X.ev(0.4, q => X.dome(LF, p.x, y, S * (0.34 + q * 0.16), S * (0.46 + q * 0.16), [0.8, 0.95, 1], (1 - q) * 0.8, q));
    for (let i = X.n ? X.n(14) : 14; i-- > 0; ) {
      const a = rnd(TAU),
        c = i % 3 ? [0.82, 0.96, 1] : [1, 0.84, 0.95];
      X.p({ x: p.x + Math.cos(a) * S * 0.2, y: y + Math.sin(a) * S * 0.32, vx: Math.cos(a) * rnd(40, 150), vy: Math.sin(a) * rnd(40, 110) - 40, g: 260, dr: 1.2, m: rnd(0.4, 0.85), s: rnd(6, 13), s1: 3, cell: A.SHARD, c, k: 1.1, r: a, vr: rnd(-6, 6), fl: p.y + rnd(8) });
    }
    return 1;
  }
});
{
  const show = Field.prototype.show,
    start = Field.prototype.start;
  Field.prototype.show = function (I) {
    this.lampOf(I);
    show.call(this, I);
  };
  Field.prototype.start = function (v) {
    this.lampS = null;
    this.nt = null;
    start.call(this, v);
  };
}
// ================= 12.0: companies. Kegs, hatches, the captain's pennant, who is caught between, the name of a company when it wakes =================
// The rules are fight.js. c.js gives with the units: prop (a keg), fuse (it burns), cap (the sign of his order, '' without one). With start(v): hatch [[y, c]].
// In I: hats [{ y, c, now, n, of, us }] hatches somebody comes up through next turn (n: turns he has been held down, us: one of yours stands on it), pin [[a, b]] the two squares you are caught between,
// burn [[y, c]] what a card would set on fire, blast [[y, c]] where a keg would hurt. Pictures: studio/art/props/hatch.py, pennon.py; prop/keg.
RIGS.keg = { t: [.2, .08, .2, .4], way: 'cast', gait: 'still', sp: 6, die: 'burst', wt: 0.9, b: ['hip -1 40 50 88 50 60  50 88 50 60'] };
TALL.keg = 1.45;
{
  const P = Field.prototype,
    was = {},
    KEG = v => v.ty === 'keg',
    HOT = [1, 0.5, 0.18],
    FLAME = new Path2D(IC.flame);
  for (const k of ['start', 'unit', 'unseen', 'rest', 'look', 'foes', 'standing', 'still', 'shoreFx', 'planFx', 'run', 'paint', 'text', 'show', 'lines', 'bar', 'barBox']) was[k] = P[k];
  Object.assign(P, {
    signOf: k => SG[k] || SG.blade, // for the plate over the board (c.js)
    start(v) {
      this.hx = (v.hatch || []).map(([y, c]) => ({ thing: 1, k: 'hatch', wy: y, c, ph: y * 1.7 + c, sh: 0, on: 0 }));
      this.co = this.pf = null;
      this.HL = 0;
      this.snares(v.traps);
      was.start.call(this, v);
      this.first([...(this.hx.length ? ['prop/hatch', 'prop/hatch_on'] : []), ...(v.units.some(u => u.cap != null) ? ['prop/pennon'] : []), 'prop/keg']);
      for (const k of ['hatch', 'hatch_on', 'pennon', 'keg']) ART.get('prop/' + k);
    },
    unit(u, still) {
      const n = was.unit.call(this, u, still);
      if (u.cap != null) this.first(['prop/pennon']);
      return n;
    },
    // its picture is no monster's: waited for under that name it would stand unseen for four seconds
    unseen(v) {
      return !KEG(v) && was.unseen.call(this, v);
    },
    // eel traps (15.0). L: their squares as keys. They lie flat, under whoever stands there
    snares(L) {
      const old = this.sn || [];
      this.sn = (L || []).map(k => old.find(p => p.n === k) || { thing: 1, k: 'eeltrap', n: k, wy: Math.floor(k / this.wd), c: k % this.wd, t0: this.t || 0 });
      if (this.sn.length) this.first(['prop/eeltrap']);
    },
    rest(w) {
      was.rest.call(this, w);
      if (w.traps) this.snares(w.traps);
      for (const u of w.units) {
        const v = this.V.get(u.id);
        if (v) Object.assign(v, { fuse: u.fuse, cap: u.cap });
      }
    },
    look(G, ty, atk) {
      if (ty !== 'keg') return was.look.call(this, G, ty, atk);
      const t = G.pic('prop/keg', () => artPx('prop/keg'));
      return t ? { t, m: G.M.get('prop/keg'), k: 1 } : null;
    },
    // a keg is nobody: it does not strike, and the turn is not quicker or slower for it
    foes() {
      return was.foes.call(this).filter(v => !v.prop);
    },
    // ---------- what is put among the bodies: grates first, under everything; a pennant just behind whoever carries it ----------
    standing(L) {
      const n = L.length;
      was.standing.call(this, L);
      for (let i = 0; i < n; i++) {
        const v = L[i];
        if (v.cap == null || v.dead || v.leave || v.in < 0.5) continue;
        const w = v.pn || (v.pn = { thing: 1, k: 'pennon', v });
        w.lay = v.lay;
        w.key = v.key - 0.004;
        L.push(w);
      }
      for (const p of [...(this.hx || []), ...(this.sn || [])]) {
        const r = p.wy - this.oy + this.off;
        if (r < -2.2 || r > ROWS + 0.2) continue;
        p.y = r;
        p.lay = 0;
        p.key = r - 50;
        L.push(p);
      }
    },
    still(G, p, B) {
      if (p.k === 'pennon') return this.pennon(G, p.v, B);
      if (p.k === 'eeltrap') {
        const q = this.at(p.wy, p.c),
          z = this.cm ? 1 : Math.min(1, (this.t - p.t0) * 5);
        return this.soulPut(G, B, ['prop/eeltrap'], q.x, q.y + q.s * 0.2, q.s * 0.86 * (0.6 + 0.4 * z), 0, { br: 1.05, rim: [0.6, 0.9, 0.4], rimK: 0.3, a: z, haze: 0.04 });
      }
      if (p.k !== 'hatch') return was.still.call(this, G, p, B);
      const r = p.wy + this.off,
        a = this.geo.yr(Math.max(-3, r + 0.03)),
        q = this.at(p.wy, p.c),
        b = this.geo.yr(r + 0.97),
        S = q.s * 1.02,
        sy = (b - a) / (S * 0.66),
        rat = p.sh > 0 && !this.cm ? Math.max(0, Math.sin(this.t * 38 + p.ph)) * Math.min(1, p.sh * 2) : 0,
        far = clamp(1 - r / (ROWS - 1), 0, 1),
        o = { sy, br: 0.6 + 0.28 * p.on, haze: Math.min(0.7, 0.05 + far * far * 0.18 + (r < 0 ? 0.14 - r * 0.2 : 0)), a: r < -1 ? 1 + (r + 1) : 1, rim: HOT, rimK: 0 };
      this.soulPut(G, B, p.on > 0.35 ? ['prop/hatch_on', 'prop/hatch'] : ['prop/hatch'], q.x + rat * S * 0.012, b - rat * S * 0.05, S, 0, o);
    },
    // his staff stands at his shoulder, on the side where there is room, and away from what he has on him
    pennon(G, v, B) {
      const o = this.place(v),
        s = o.p.s,
        S = v.boss ? this.geo.cw * 2.2 : Math.max(s * 1.95, 88), /* on a phone too its sign can be read */
        right = v.wear ? o.p.x > this.R.x + this.R.w * 0.72 : o.p.x < this.R.x + this.R.w * 0.8 && !(this.hero && Math.abs(this.hero.X - v.X) < 0.5 && Math.abs(this.hero.Y - v.Y + 1) < 0.5), /* never before the shield at your side */
        d = right ? 1 : -1,
        x = o.p.x + d * (s * 0.2 + S * 0.17),
        y = o.p.y + s * 0.02,
        sw = this.cm ? 0 : Math.sin(this.t * 1.3 + v.ph) * 0.02;
      v.px = x + d * S * 0.015;
      v.py = y - S * 0.485;
      v.pS = S;
      this.soulPut(G, B, ['prop/pennon'], x, y, S, v.lay, { sx: d, lean: sw, br: 1.35, rim: [1, 0.72, 0.36], rimK: 0.35, a: Math.min(1, v.in * 1.5), ph: v.ph, haze: 0.03 });
    },
    // ---------- light and sparks ----------
    shoreFx(dt) {
      was.shoreFx.call(this, dt);
      const X = this.FX,
        T = this.t,
        H = new Map((this.I.hats || []).filter(h => h.now).map(h => [h.y * 100 + h.c, h]));
      for (const p of this.hx || []) {
        const r = p.wy + this.off,
          h = H.get(p.wy * 100 + p.c);
        p.on += ((h ? 1 : 0) - p.on) * Math.min(1, dt * 5);
        if (r < -1 || r > ROWS) continue;
        const q = this.at(p.wy, p.c),
          s = q.s;
        X.spr(LG, A.GLOW, q.x, q.y, s * 1.5, s * 0.9, 0, [0.004, 0.012, 0.018], 1, 0.3, 1);
        if (p.sh > 0) p.sh -= dt;
        if (p.on < 0.03) continue;
        // whoever is under it knocks, and lets it be, and knocks again
        const k = (T * 0.62 + p.ph) % 1;
        if (k < 0.3 && p.sh <= 0 && !this.busy()) p.sh = 0.34;
        const f = p.on * (0.85 + 0.15 * Math.sin(T * 7 + p.ph));
        X.light(q.x, q.y - s * 0.1, s * 1.7, HOT, 0.75 * f);
        X.spr(LG, A.GLOW, q.x, q.y, s * 1.25, s * 0.75, 0, HOT, 0.42 * f, 1);
        if (!this.cm && Math.random() < dt * 5) X.embers(q.x + rnd(-0.3, 0.3) * s, q.y, 1, 60, LC.fire, 0.8);
        if (!this.cm && Math.random() < dt * 1.5) X.puffs(q.x, q.y - s * 0.1, 1, 14, s * 0.35, [0.3, 0.2, 0.14], 0.35, { up: 30 });
      }
    },
    planFx(dt) {
      // a keg looks nowhere and guards nothing
      const K = [];
      for (const [id, v] of this.V) if (KEG(v)) K.push([id, v]);
      const slp = K.map(([, v]) => v.leave);
      K.forEach(([, v]) => (v.leave = v.leave || 1e-9));
      was.planFx.call(this, dt);
      K.forEach(([, v], i) => (v.leave = slp[i]));
      const X = this.FX,
        T = this.t;
      for (const [id, v] of K) {
        if (v.dead || v.in < 0.5) continue;
        const o = this.place(v),
          S = o.S,
          hot = v.fuse || v.st?.burn || String(this.fire0 || '').split(',').includes(String(v.y * this.wd + v.c));
        if (this.I.look === id) X.ring(LG, o.p.x, o.p.y, o.p.s * 0.5, [1, 0.7, 0.34], 0.9, 0.86, 0.08, 0.3, 0.72);
        X.light(o.p.x, o.y - S * 0.2, o.p.s * 0.8, LAMP, 0.22);
        if (!hot) continue;
        const f = 0.8 + 0.2 * Math.sin(T * 23 + v.ph),
          x = o.p.x + S * 0.02,
          y = o.y - S * 0.24;
        X.light(x, y, o.p.s * 1.9, LC.fire, 1.05 * f);
        X.spr(v.lay || LF, A.GLOW, x, y, S * 0.7 * f, S * 0.6 * f, 0, HOT, 0.8, 1);
        for (const i of [0, 1]) X.book(v.lay || LF, M.FLAME, x + (i ? 0.17 : -0.12) * S, y - S * (i ? 0.3 : 0.16), S * 0.34, S * 0.52, (T * 34 + i * 13) % 35, LC.fire, 0.95, 1.2, 0.1, i);
        if (!this.cm) {
          if (Math.random() < dt * 40) X.sparks(x + rnd(-0.05, 0.05) * S, y, 1, 170, LC.gold);
          if (Math.random() < dt * 5) X.puffs(x, y - S * 0.3, 1, 18, S * 0.3, [0.16, 0.14, 0.14], 0.5, { up: 46 });
        }
      }
    },
    // whoever touches the board has read it
    show(I) {
      if (this.co && (I.path || I.aim || I.look || I.can?.length)) this.co.d = Math.min(this.co.d, this.co.t + 0.25);
      was.show.call(this, I);
    },
    // ---------- the marks on the ground ----------
    paint(I = {}) {
      was.paint.call(this, I);
      if (!this.mcv || (!I.burn?.length && !I.blast?.length)) return;
      const x = this.mcv.getContext('2d'),
        Q = PQ,
        L = this.left || 0,
        T = this.top,
        on = ([y, c]) => y >= T && y < T + ROWS && c >= L && c < L + COLS;
      for (const [y, c] of (I.burn || []).filter(on)) {
        const X = (c - L) * Q,
          Y = (y - T) * Q,
          G = x.createRadialGradient(X + Q / 2, Y + Q / 2, 6, X + Q / 2, Y + Q / 2, Q * 0.7);
        G.addColorStop(0, 'rgba(255,150,54,.62)');
        G.addColorStop(1, 'rgba(255,92,24,.28)');
        x.fillStyle = G;
        x.fillRect(X, Y, Q, Q);
        x.save();
        x.translate(X + Q * 0.5 - 17, Y + Q * 0.5 - 17);
        x.scale(34 / 64, 34 / 64);
        x.lineWidth = 9;
        x.strokeStyle = 'rgba(30,8,0,.8)';
        x.stroke(FLAME);
        x.fillStyle = '#ffd08a';
        x.fill(FLAME, 'evenodd');
        x.restore();
      }
      const B = (I.blast || []).filter(on),
        S = new Set(B.map(p => p[0] * 100 + p[1]));
      this.mch = 1;
      if (this.chalked?.(x, B, 'lead', 'rgba(255,120,40,.13)', 1)) return; /* drawn on the stones like every other field that will be hit */
      x.fillStyle = 'rgba(255,120,40,.17)';
      for (const [y, c] of B) x.fillRect((c - L) * Q, (y - T) * Q, Q, Q);
      x.strokeStyle = 'rgba(255,158,84,.95)';
      x.lineWidth = 5;
      x.setLineDash([16, 10]);
      x.beginPath();
      for (const [y, c] of B) {
        const X = (c - L) * Q,
          Y = (y - T) * Q;
        for (const [a, b, x0, y0, x1, y1] of [[-1, 0, 0, 3, Q, 3], [1, 0, 0, Q - 3, Q, Q - 3], [0, -1, 3, 0, 3, Q], [0, 1, Q - 3, 0, Q - 3, Q]])
          if (!S.has((y + a) * 100 + c + b)) {
            x.moveTo(X + x0, Y + y0);
            x.lineTo(X + x1, Y + y1);
          }
      }
      x.stroke();
      x.setLineDash([]);
      this.mch = 1;
    },
    // ---------- over the picture ----------
    bar(x, v) {
      if (!KEG(v)) was.bar.call(this, x, v);
    },
    barBox(v, z) {
      if (!KEG(v)) return was.barBox.call(this, v, z);
      const p = this.at(v.Y, v.X);
      return { x0: p.x, x1: p.x, y0: p.y, y1: p.y, bar: v.id };
    },
    sign(x, v, calm_) {
      const pv = KEG(v) && calm_ && this.I.pv?.get(v.id);
      if (!pv) return;
      if (!pv.dead) return;
      const z = this.big_(),
        o = this.place(v);
      this.ico(x, 'burn', o.p.x, o.y - o.S * 0.86, (27 + Math.sin(this.t * 9) * 1.5) * z, '#ffb45e');
    },
    lines(x) {
      was.lines.call(this, x);
      // caught between two of them: two jaws on your square, each on the side it comes from
      const z = this.big_(),
        m = this.hero;
      for (const [a, b] of m ? this.I.pin || [] : [])
        for (const q of [a, b]) {
          const p = this.at(m.y, m.c),
            t = this.at(...q),
            y0 = p.y - p.s * 0.06,
            an = Math.atan2(t.y - p.y, t.x - p.x),
            k = p.s * 0.5 - (this.cm ? 0 : Math.max(0, Math.sin(this.t * 4.2)) * p.s * 0.05),
            X = p.x + Math.cos(an) * k,
            Y = y0 + Math.sin(an) * k * 0.8,
            w = p.s * 0.24,
            d = p.s * 0.17;
          x.save();
          x.translate(X, Y);
          x.rotate(an);
          x.lineCap = x.lineJoin = 'round';
          x.beginPath();
          x.moveTo(d * 0.9, -w);
          x.lineTo(d * 0.1, -w * 0.55);
          x.lineTo(-d, 0);
          x.lineTo(d * 0.1, w * 0.55);
          x.lineTo(d * 0.9, w);
          x.lineTo(d * 0.45, 0);
          x.closePath();
          x.lineWidth = 4.5 * z;
          x.strokeStyle = 'rgba(24,4,2,.9)';
          x.stroke();
          x.fillStyle = '#ff7d52';
          x.fill();
          x.lineWidth = 1.2 * z;
          x.strokeStyle = '#ffd9c2';
          x.stroke();
          x.restore();
        }
    },
    text(dt) {
      was.text.call(this, dt);
      if (this.open) return;
      const x = this.x,
        d = this.d,
        z = this.big_(),
        V = this.g?.view;
      x.setTransform(d, 0, 0, d, 0, 0);
      if (V) x.setTransform(d * V.z, 0, 0, d * V.z, d * (V.x + V.sx - V.x * V.z), d * (V.y + V.sy - V.y * V.z));
      // the sign of his order on the plate of his pennant
      for (const v of this.V.values()) {
        if (!v.cap || v.dead || v.leave || v.px == null || v.in < 0.5) continue;
        const s = Math.max(11, v.pS * 0.2);
        x.save();
        x.globalAlpha = Math.min(1, v.in * 1.5);
        x.translate(v.px - s / 2, v.py - s * 0.56);
        x.scale(s / 64, s / 64);
        x.lineWidth = 9;
        x.strokeStyle = 'rgba(20,9,2,.85)';
        x.stroke(sgp(v.cap));
        x.fillStyle = v.slk > 0.5 ? '#c9b184' : '#ffdf9e';
        x.fill(sgp(v.cap), 'evenodd');
        x.restore();
      }
      x.setTransform(d, 0, 0, d, 0, 0);
      x.textAlign = 'center';
      if (!this.busy())
        for (const h of this.I.hats || [])
          if (h.us && h.now) {
            const p = this.at(h.y, h.c),
              r = clamp(p.s * 0.17, 9, 13) * Math.min(z, 1.15),
              X = p.x - p.s * 0.4,
              Y = p.y + p.s * 0.02,
              left = h.of - h.n;
            // held down: how many turns more until he drowns. Never a skull: at your own feet it would be read as yours. Who it is, on a touch
            x.beginPath();
            x.arc(X, Y, r, 0, 7);
            x.fillStyle = 'rgba(14,8,4,.93)';
            x.fill();
            x.lineWidth = 1.8;
            x.strokeStyle = '#ffb27a';
            x.stroke();
            x.font = `700 ${Math.round(r * 1.4)}px ${FG}`;
            x.textBaseline = 'middle';
            x.fillStyle = '#ffe2c4';
            x.fillText(left, X, Y + 1);
            x.textBaseline = 'alphabetic';
          }
      this.company(x);
    },
    // a company wakes: its name, the order it is under, and what that means. Once, and out of the way
    company(x) {
      const b = this.co;
      if (!b) return;
      b.t += this.rdt;
      /* it is read before you may act, and gone soon after (words_, 6_say.js) */
      const a = b.gone ? 0 : Math.min(1, b.t * 4, (b.d - b.t) * 2.2);
      if (b.gone || b.t >= b.d) return void (this.co = null);
      if (a <= 0) return;
      const R = this.R,
        z = clamp(this.geo.cw / 48, 1, 1.5),
        most = Math.min(R.w * 0.9, 430 * z),
        X = R.x + R.w / 2,
        L = [''];
      let f = 29 * z;
      x.font = `700 ${f}px ${FG}`;
      const w0 = x.measureText(b.n).width;
      if (w0 > most) f *= most / w0;
      const fs = 14.5 * z;
      x.font = `600 ${fs}px ${FN}`;
      if (b.s) for (const w of b.s.split(' ')) (t => (L[L.length - 1] && x.measureText(t).width > most * 0.92 ? L.push(w) : (L[L.length - 1] = t)))((L[L.length - 1] + ' ' + w).trim());
      const row = 25 * z,
        up = b.way ? fs * 1.4 : 0,
        h = up + f * 1.1 + (b.o ? row + L.length * fs * 1.25 : 0),
        Y = (b.Y ?? (b.Y = this.free_(X, most, h))) + up, /* its box: nothing else is written there */
        e = eo(Math.min(1, b.t * 2.4));
      b.box = { x0: X - most * 0.47, x1: X + most * 0.47, y0: Y - up, y1: Y - up + h };
      x.save();
      this.soft(x, X, Y - up + h * 0.48, Math.min(R.w * 0.62, most * 0.72), h * 1.05, 0.95 * a);
      x.globalAlpha = a;
      x.textBaseline = 'alphabetic';
      x.lineJoin = 'round';
      const put = (s, y, font, col, lw = 4) => {
        x.font = font;
        x.lineWidth = lw;
        x.strokeStyle = 'rgba(3,7,9,.85)';
        x.strokeText(s, X, y);
        x.fillStyle = col;
        x.fillText(s, X, y);
      };
      x.save();
      x.translate(X, Y + f * 0.8);
      x.scale(1 + (1 - e) * 0.14, 1 + (1 - e) * 0.14);
      x.translate(-X, -Y - f * 0.8);
      put(b.n, Y + f * 0.8, `700 ${f}px ${FG}`, '#f6ecd6', 5);
      x.restore();
      if (up) put(b.way, Y - fs * 0.35, `600 ${fs}px ${FN}`, '#ffb27a', 3.5);
      if (b.o) {
        x.globalAlpha = a * clamp((b.t - 0.16) * 5, 0, 1);
        const y = Y + f * 1.1 + row * 0.62,
          i = 17 * z;
        x.font = `700 ${18 * z}px ${FG}`;
        const w = x.measureText(b.o).width;
        this.ico(x, b.ic, X - w / 2 - i * 0.75, y - 6 * z, i, '#ffcf85');
        put(b.o, y, `700 ${18 * z}px ${FG}`, '#f3b561');
        L.forEach((s, j) => put(s, y + fs * (1.35 + j * 1.25), `600 ${fs}px ${FN}`, '#e9dcc0', 3.5));
      }
      x.restore();
    },
    // where nobody stands, or as little as can be: the height for words so wide and so high
    free_(X, w, h, b = this.co) {
      const R = this.R,
        L = [...this.V.values()].filter(v => !v.dead && !v.leave && v.o?.p).map(v => ({ x0: v.o.p.x - v.o.S * 0.3, x1: v.o.p.x + v.o.S * 0.3, y0: v.o.y - v.o.S * 0.85, y1: v.o.y + 6, k: v.slk > 0.5 || v.prop ? 0.5 : 1 }));
      let best = 0,
        least = 1e9;
      for (let i = 0; i <= 14; i++) {
        const y = R.y + 4 + ((R.h - h - 10) * i) / 14;
        let c = Math.abs(i - 6) * 40;
        for (const q of L) c += Math.max(0, Math.min(X + w * 0.42, q.x1) - Math.max(X - w * 0.42, q.x0)) * Math.max(0, Math.min(y + h, q.y1) - Math.max(y, q.y0)) * q.k;
        if (c < least) [least, best] = [c, y];
      }
      if (b) b.over = least > w * h * 0.12;
      return best;
    },
    // ---------- what happens ----------
    run(e) {
      const X = this.FX,
        g = this.g,
        v = e.id != null ? this.V.get(e.id) : null,
        more = w => (this.wait += (this.cm ? w * 0.6 : w) * this.pc);
      if (v && KEG(v)) {
        if (e.t === 'hit' || e.t === 'tick') {
          v.hp = 0;
          sfx('block', { v: 0.6, rate: 0.7 });
          more(20);
          return this.on(e);
        }
        if (e.t === 'bump') return this.on(e);
        if (e.t === 'st') {
          v.fuse = 1;
          sfx('burn', { v: 1, rate: 1.5 });
          if (g) X.sparks(this.foot(v).x, this.foot(v).y - v.o.S * 0.3, 14, 260, LC.gold);
          more(60);
          return this.on(e);
        }
        if (e.t === 'die') {
          const p = this.foot(v);
          this.V.delete(v.id);
          if (g && e.why !== 'deep') {
            X.chunks(p.x, p.y - p.S * 0.3, 14, 420, [8, 9, 10], p.s * 0.4);
            X.lum(p.x, p.y - p.s * 0.3, p.s * 5, LC.fire, 1.5, 0.45);
            this.kick(14);
            if (!this.cm) this.flash = Math.max(this.flash, 0.16);
          } else if (g) X.spray(p.x, p.y, 'wet', 1);
          return this.on(e);
        }
      }
      switch (e.t) {
        case 'wake':
          if (e.n && !e.boss) {
            this.co = { n: e.n, o: e.on || '', ic: e.ic, s: e.os || '', way: e.way || '', t: -0.12, d: e.on ? 3.1 : e.way ? 2.6 : 1.7 };
            if (e.on) sfx('a_bell', { v: 0.7, rate: 0.75 });
            was.run.call(this, e);
            more(e.on ? 1250 : e.way ? 1000 : 380); /* a tap hastens it */
            return;
          }
          break;
        case 'broke': {
          // his pennant goes down, and it goes through all of them
          const p = v ? this.foot(v) : this.meAt(),
            U = this.geo.cw;
          this.co = null;
          sfx('stagger', { v: 1.1, rate: 0.7 });
          sfx('a_bell', { v: 1.2, rate: 0.55 });
          if (!this.cm && this.speed < 3 && this.rush === 1) this.slow = Math.max(this.slow, 0.5);
          this.kick(11);
          if (g) {
            const px = v?.px ?? p.x,
              py = v?.py ?? p.y - U;
            for (let i = 0; i < 12; i++) {
              const a = (i / 12) * TAU;
              X.p({ x: px + Math.cos(a) * U * 0.14, y: py + Math.sin(a) * U * 0.14, vx: Math.cos(a) * rnd(40, 170), vy: rnd(-230, -60), g: 640, m: rnd(0.6, 1), s: rnd(8, 16), s1: 7, cell: A.SHARD, c: [1, 0.7, 0.32], k: 1.3, r: a, vr: rnd(-9, 9), fl: p.y + 8 });
            }
            X.flash(px, py, U * 1.1, LC.gold, 1.2, 0.3, A.STAR);
            X.ev(0.9, k => X.ring(LG, p.x, p.y, U * (0.4 + eo(k) * 4.2), [1, 0.74, 0.36], (1 - k) * 1.1, 0.9, 0.05, 0.3, 0.7));
            for (const id of e.ids || []) {
              const t = this.V.get(id);
              if (t && !t.dead) X.after(0.12 + Math.hypot(t.Y - (v?.Y ?? t.Y), t.X - (v?.X ?? t.X)) * 0.05, () => t.B && ((t.B.jolt = 1.6), t.B.hit(rnd(-0.5, 0.5), 1.6, 0.9, 1)));
            }
          }
          if (v) v.cap = null;
          this.big(`${e.on} is over`, '#ffd98a', e.ids?.length ? 'Their captain is down. All of them are Weakened' : 'Their captain is down', 1);
          more(520);
          return this.on(e);
        }
        // half of his company are down: he turns to them, and a turn later he has them doing something else
        case 'told':
          if (v) {
            v.B.strike('cast');
            this.tell(v, 'new order next turn', '#ffb27a', 17);
            sfx('a_cry', { v: 0.8, rate: 0.7 });
            more(300);
          }
          return this.on(e);
        case 'act': {
          const p = v ? this.foot(v) : null;
          sfx('a_bell', { v: 1, rate: 0.62 });
          if (v) {
            v.cap = e.ic;
            v.B.strike('cast');
          }
          if (g && p) for (const i of [0, 1]) X.ev(0.9, k => X.ring(LG, p.x, p.y, p.s * (0.5 + eo(k) * 3), [1, 0.74, 0.36], (1 - k) * 1.1, 0.9, 0.05, 0.3, 0.7), i * 0.18);
          this.co = { n: e.on, o: '', ic: e.ic, s: '', way: 'The captain changes his order', t: -0.05, d: 1.9 };
          for (const id of e.ids || []) this.V.get(id)?.B?.hit(0, 0.6, 0.5, 1);
          more(1050);
          return this.on(e);
        }
        // Poison runs through the water it stands in: one ring from square to square, from whoever has most
        case 'trap':
          this.snares(e.L);
          sfx('step', { v: 0.8, rate: 0.7 });
          more(120);
          return this.on(e);
        case 'snap':
          this.snares(e.L);
          if (g) {
            const p = this.at(e.y, e.c);
            X.ev(0.5, k => X.ring(LF, p.x, p.y, p.s * (0.7 - eo(k) * 0.45), LC.dot, (1 - k) * 0.9, 0.9, 0.06, 0.4, 0.7));
          }
          sfx('block', { v: 0.8, rate: 0.8 });
          more(180);
          return this.on(e);
        case 'seep':
          if (g && v) {
            const o = this.foot(v);
            for (const [y, c] of e.L || []) {
              const p = this.at(y, c);
              X.ev(0.75, k => X.ring(LF, p.x, p.y, p.s * (0.15 + eo(k) * 0.45), LC.dot, (1 - k) * 0.8, 0.9, 0.06, 0.4, 0.7), Math.min(0.5, Math.hypot(p.x - o.x, p.y - o.y) / (this.geo.cw * 9)));
            }
          }
          sfx('step', { v: 0.7, rate: 0.6 });
          more(e.ids?.length ? 220 : 60);
          return this.on(e);
        case 'called':
          if (v) {
            v.B.strike('cast');
            this.tell(v, 'calls two more', '#ffb27a', 17);
            sfx('a_cry', { v: 0.9, rate: 0.8 });
            if (g) {
              const p = this.foot(v);
              for (const i of [0, 1]) X.ev(0.7, k => X.ring(LF, p.x, p.y - p.S * 0.6, p.s * (0.2 + eo(k) * 1.5), HOT, (1 - k) * 0.9, 0.9, 0.05, 0.4, 0.7), i * 0.16);
            }
            more(260);
          }
          return this.on(e);
        case 'coming':
          for (const h of this.hx || []) if ((e.L || []).some(q => q.p[0] === h.wy && q.p[1] === h.c)) h.sh = 0.8;
          if ((this.hx || []).some(h => h.sh > 0.7)) sfx('a_creak', { v: 1.1, rate: 0.8 });
          break;
        case 'lid': {
          const p = this.at(e.y, e.c),
            h = this.hx?.find(h => h.wy === e.y && h.c === e.c),
            t = [...this.V.values()].find(t => t.ally && !t.dead && t.y === e.y && t.c === e.c);
          if (h) h.sh = 0.9;
          sfx('block', { v: 1, rate: 0.55 });
          this.kick(e.dead ? 7 : 5);
          if (t) {
            t.B.hit(0, -1.4, 0.7, 1);
            this.tell(t, e.dead ? 'drowned under it' : 'held down', e.dead ? '#bfe8ec' : '#ffcf9c', 18, e.dead ? '' : `${e.n} turn of ${e.of}`);
          }
          if (g) {
            X.puffs(p.x, p.y, 4, 90, p.s * 0.4, [0.4, 0.4, 0.38], 0.5);
            if (e.dead) for (let i = 0; i < 3; i++) X.after(i * 0.12, () => X.spray(p.x + rnd(-0.3, 0.3) * p.s, p.y, 'wet', 0.7));
          }
          if (e.dead) sfx('a_drip', { v: 2 });
          more(e.dead ? 380 : 260);
          return this.on(e);
        }
        case 'heal':
          // a company beaten gives some of your life back (c.js says which heal that is)
          if (v?.me && e.mend) {
            v.hp = Math.min(v.max, v.hp + e.n);
            this.tell(v, '+' + e.n, '#86efb0', 34, 'life, for a company beaten', this.at(v.Y, v.X).s * 0.75).d = 1.7; /* over the salt that is counted there */
            sfx('mend');
            sfx('a_chime', { v: 1 });
            if (g) {
              const p = this.foot(v);
              X.motes(p.x, p.y - p.s * 0.3, 30, p.s * 2.4, [0.5, 1, 0.6], { s: 1.4 });
              X.lum(p.x, p.y - p.s * 0.4, p.s * 3.4, [0.45, 1, 0.6], 1, 0.9);
              for (const i of [0, 1]) X.ev(1, k => X.ring(LG, p.x, p.y, p.s * (0.3 + eo(k) * 1.6), [0.5, 1, 0.62], (1 - k) * 0.9, 0.88, 0.05, 0.3, 0.72), i * 0.18);
            }
            more(420);
            return this.on(e);
          }
          break;
      }
      return was.run.call(this, e);
    }
  });
}
// where each thing lies on assets/prop/gear.webp. Made by studio/art/ground/cut.py
const GEAR_AT = {
  coals: [0, 0, 161, 161],
  spores: [165, 0, 161, 161],
  hooks: [330, 0, 152, 152],
  skull: [486, 0, 113, 113],
  anchor: [603, 0, 113, 113],
  float: [0, 165, 99, 99],
  cab_burn: [103, 165, 92, 92],
  cab_poison: [199, 165, 92, 92],
  cab_bleed: [295, 165, 92, 92],
  cab_out: [391, 165, 92, 92],
  tally: [487, 165, 166, 90],
  red: [0, 268, 146, 70],
  held: [150, 268, 146, 70],
  sea: [300, 268, 146, 70],
  peg: [450, 268, 53, 70],
  bead: [507, 268, 56, 56],
  harp: [567, 268, 123, 44],
  rope: [0, 342, 176, 24],
  chain: [180, 342, 176, 24],
  chalk: [360, 342, 256, 22],
  lead: [0, 370, 256, 22]
};
// ================= 13.0: where it is safe. The light and the water that lie on the stones themselves =================
// chartOf (6_sight.js) gives the shapes; they are painted small into one picture (red: safe, green: how deep the danger is, blue: safe, let out softly, so that it says how far the edge is).
// Two strokes before the squares are drawn: the first multiplies the ground, so that light and dark take the relief of the stone; the second lays on what shines. The red where the dark meets the light is a line in the sheet of marks (chartOf). Without WebGL chartOf paints flat washes instead.
const FS_TIDE = HEAD + NCR + `in vec2 vG; in vec2 vS; uniform sampler2D tS,tN; uniform float uT,uOf,uOy,uK,uPs; uniform vec3 uX;
void main(){ vec2 g=vec2(vG.x-uX.x,vG.y-uOf); if(g.x<0.||g.x>NC||g.y<0.||g.y>NR) discard; vec2 w=vec2(g.x+uX.y,g.y+uOy); vec4 n=texture(tN,w*.19),n2=texture(tN,w*.61+.3); vec2 q=g+(n2.rb-.5)*.06+(n.rb-.5)*.04; vec4 s=texture(tS,vec2(q.x/NC,q.y/NR));
 float sf=smoothstep(.40,.60,s.r),bd=smoothstep(.02,.16,s.g)*(1.-sf),dp=clamp((s.g-.25)/.75,0.,1.); 
 float hx=texture(tN,w*.61+vec2(.318,.3)).r-n2.r,hy=texture(tN,w*.61+vec2(.3,.322)).r-n2.r; float up=clamp((hx+hy*1.4)*5.,-1.,1.);
 float fl=texture(tN,w*vec2(.33,.42)+vec2(uT*.014,uT*.020)).r,fk=texture(tN,w*vec2(.47,.58)+vec2(-uT*.018,uT*.011)).r; vec3 m=vec3(1.),c=vec3(0.);
 { /* stone in the light, water seeping in from where they reach */
  vec2 bx=vec2(.05/NC,0.),by=vec2(0.,.05/NR),t=vec2(g.x/NC,g.y/NR)+(q-g)*.6/vec2(NC,NR); float e0=texture(tS,t).b; vec2 gr=vec2(texture(tS,t+bx).b-texture(tS,t-bx).b,texture(tS,t+by).b-texture(tS,t-by).b)*10.; float d=(e0-.5)/max(length(gr),.40); /* how many squares from the edge, below nought where they reach you */
  float r1=texture(tN,w*.30+vec2(.012,.02)).r-texture(tN,w*.30).r; float u2=clamp(r1*7.+up*.35,-1.,1.),fall=mix(.45,1.,exp(-max(d,0.)*1.1));
  m+=sf*(vec3(.66,.61,.47)*fall+u2*.15*fall); c+=vec3(1.,.93,.76)*pow(max(0.,u2),3.)*sf*.12*fall; c+=vec3(.050,.046,.035)*sf*(.5+.5*fall)*(1.+u2*.5);
  m*=mix(vec3(1.),mix(mix(vec3(.74,.60,.57),vec3(.54,.36,.35),smoothstep(0.,.66,dp)),vec3(.15,.08,.10),smoothstep(.75,1.,dp)),bd); float sw=pow(max(0.,1.-abs(fl+fk-1.)*3.4),6.); c+=vec3(.24,.25,.27)*sw*bd*.16; }
 if(uPs<.5){ m=mix(vec3(1.),m,uK); float a=1.-min(1.,min(m.r,min(m.g,m.b))); o=vec4(max(vec3(0.),m-1.+a),a); } else o=vec4(c,0.)*uK; }`;
Object.assign(Field.prototype, {
  // the shapes as chartOf has them, small. sea: paths of what is at least so deep
  tideMask(safe, sea) {
    const k = 4,
      W = (COLS * PQ) / k,
      H = (ROWS * PQ) / k,
      mk = () => Object.assign(document.createElement('canvas'), { width: W, height: H }),
      A = (this.tdA ||= [mk(), mk(), mk()]),
      [a, b, o] = A.map(c => c.getContext('2d'));
    const fresh = (x, col) => {
      x.setTransform(1, 0, 0, 1, 0, 0);
      x.globalCompositeOperation = 'source-over';
      x.globalAlpha = 1;
      x.filter = 'none';
      x.fillStyle = col;
      x.fillRect(0, 0, W, H);
      x.setTransform(1 / k, 0, 0, 1 / k, 0, 0);
    };
    fresh(a, '#000');
    a.fillStyle = '#f00';
    if (safe) a.fill(safe);
    sea.forEach((p, i) => {
      a.fillStyle = `rgb(0,${Math.round((255 * (i + 1)) / 4)},0)`;
      if (p) a.fill(p);
    });
    // how far the edge is: the safe ground made small and large again
    fresh(b, '#000');
    b.fillStyle = '#00f';
    if (safe) b.fill(safe);
    fresh(o, '#000');
    o.setTransform(1, 0, 0, 1, 0, 0);
    const s = (this.tdS ||= Object.assign(document.createElement('canvas'), { width: COLS * 5, height: ROWS * 5 })),
      z = s.getContext('2d');
    z.imageSmoothingQuality = o.imageSmoothingQuality = 'high';
    z.filter = 'blur(1.6px)';
    z.drawImage(A[1], 0, 0, s.width, s.height);
    z.filter = 'none';
    o.drawImage(s, 0, 0, W, H);
    o.globalCompositeOperation = 'lighter';
    o.drawImage(A[0], 0, 0);
    this.tdC = 1;
  },
  tide(G, gl) {
    if (this.tdBad) return;
    if (this.tdG !== G) {
      this.tdG = G;
      this.tdP = G.prog(VS_GRID, FS_TIDE, ['tS', 'tN']);
      this.tdT = G.tex(1, 1, false, false);
      this.tdC = 1;
      this.tdL = 0;
      return; /* linked in a later picture, so that the driver has time */
    }
    if (!this.tdL) {
      try {
        G.link(this.tdP);
        this.tdL = 1;
      } catch (e) {
        this.tdBad = 1;
        console.warn('GRAVETIDE: safe ground is painted flat,', e.message);
        return this.paint(this.I);
      }
    }
    if (!this.td || !this.tdA) return;
    if (this.tdC) {
      this.tdC = 0;
      gl.bindTexture(gl.TEXTURE_2D, this.tdT);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, this.tdA[2]);
    }
    const u = G.use(this.tdP, [this.tdT, G.fx.noise]),
      V = G.view;
    gl.uniform4f(u.uV, 1 / G.W, 1 / G.H, V.z, 0);
    gl.uniform4f(u.uW, 0, 0, V.x * (1 - V.z) + V.sx, V.y * (1 - V.z) + V.sy);
    gl.uniform1f(u.uOf, this.top - this.cy);
    gl.uniform3f(u.uX, this.left - this.cx, this.left, this.wd);
    gl.uniform1f(u.uOy, ((this.top % WR) + WR) % WR);
    gl.uniform1f(u.uT, this.cm ? 0 : this.t % 600);
    gl.uniform1f(u.uK, this.td * (this.mkA ?? 1));
    gl.bindVertexArray(G.gva);
    for (const p of [0, 1]) {
      if (p) gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      else gl.blendFunc(gl.DST_COLOR, gl.ONE_MINUS_SRC_ALPHA);
      gl.uniform1f(u.uPs, p);
      gl.drawArrays(gl.TRIANGLES, 0, G.gn);
    }
  }
});
// ================= 12.0: reading the board. What each square would cost you, how far one of them reaches, who finds you where you point =================
// The grammar and the reasons: studio/thirteen/READING.md. In I: ground { L: [{ y, c, cost, own, k: safe | hurt | fall, n }], ok, done, after } (the same object is filled while it is shown; ground_() says that there is more of it),
// figs (the soundings too), free (Move is open: every square to the point), plain (the simple view), faint (somebody is touched: his field lies over it), reach { cells, now }, tracks [[[y, c], ...]] how they walk, ghost { y, c } you where you would stand.
{
  const P = Field.prototype,
    was = {};
  // the coast of a set of squares (y * 100 + c), in loops, land on the right hand. Squares that touch only at a corner are two islands. far: the set on the other side that is meant, and only that
  const coast = (S, far) => {
      const E = [],
        at = new Map();
      for (const k of S) {
        const y = Math.floor(k / 100),
          c = k % 100;
        for (const [d, x0, y0, x1, y1, nx, ny] of [[-100, c, y, c + 1, y, 0, -1], [1, c + 1, y, c + 1, y + 1, 1, 0], [100, c + 1, y + 1, c, y + 1, 0, 1], [-1, c, y + 1, c, y, -1, 0]])
          if (!S.has(k + d)) {
            const e = { k, x0, y0, x1, y1, nx, ny, f: !far || far.has(k + d) };
            E.push(e);
            const j = y0 * 1000 + x0;
            (at.get(j) || at.set(j, []).get(j)).push(e);
          }
      }
      const out = [];
      for (const e of E) {
        if (e.u) continue;
        const L = [];
        for (let q = e; q && !q.u; ) {
          q.u = 1;
          L.push(q);
          const N = at.get(q.y1 * 1000 + q.x1).filter(n => !n.u || n === e);
          q = N.find(n => n.k === q.k) || N[0];
        }
        out.push(L);
      }
      return out;
    },
    // draws those loops, o farther out and with round corners. only: no more than the stretches that were meant
    trail = (p, loops, X0, Y0, o, r, only) => {
      const Q = PQ;
      for (const L of loops) {
        const n = L.length,
          turn = (a, b) => a.nx * b.ny - a.ny * b.nx, /* above nothing: a cape, below: a bay */
          corner = i => {
            const a = L[i % n],
              b = L[(i + 1) % n],
              s = turn(a, b);
            return [a.x1 * Q - X0 + o * (a.nx + (s ? b.nx : 0)), a.y1 * Q - Y0 + o * (a.ny + (s ? b.ny : 0)), s];
          },
          round = i => {
            const [x, y, s] = corner(i);
            if (!s) return p.lineTo(x, y);
            const b = L[(i + 1) % n];
            p.arcTo(x, y, x - b.ny * Q, y + b.nx * Q, Math.max(5, r + (s > 0 ? o : -o)));
          },
          all = !only || L.every(e => e.f);
        if (all) {
          const e = L[0];
          p.moveTo(((e.x0 + e.x1) / 2) * Q - X0 + o * e.nx, ((e.y0 + e.y1) / 2) * Q - Y0 + o * e.ny);
          for (let i = 0; i < n; i++) round(i);
          p.closePath();
          continue;
        }
        const b0 = L.findIndex((e, i) => e.f && !L[(i + n - 1) % n].f);
        if (b0 < 0) continue;
        for (let j = 0; j < n; j++) {
          const e = L[(b0 + j) % n];
          if (!e.f) continue;
          if (!j || !L[(b0 + j + n - 1) % n].f) p.moveTo(e.x0 * Q - X0 + o * e.nx, e.y0 * Q - Y0 + o * e.ny);
          if (L[(b0 + j + 1) % n].f && j < n - 1) round((b0 + j) % n);
          else p.lineTo(e.x1 * Q - X0 + o * e.nx, e.y1 * Q - Y0 + o * e.ny);
        }
      }
    };
  // ---------- things ----------
  // one of the things on gear.webp (studio/art/ground), its middle at X, Y, w wide. l: the sheet
  const thing_ = (x, l, k, X, Y, w, a = 0) => {
      const [sx, sy, sw, sh] = GEAR_AT[k],
        h = (w * sh) / sw;
      if (!a) return x.drawImage(l, sx, sy, sw, sh, X - w / 2, Y - h / 2, w, h);
      x.save();
      x.translate(X, Y);
      x.rotate(a);
      x.drawImage(l, sx, sy, sw, sh, -w / 2, -h / 2, w, h);
      x.restore();
    },
    // a plate as long as it has to be: its ends stay as they were cast, only its middle is drawn out
    plate_ = (x, l, k, x0, y0, w, h) => {
      const [sx, sy, sw, sh] = GEAR_AT[k],
        e = sh * 0.62,
        E = Math.min((e / sh) * h, w / 2);
      x.drawImage(l, sx, sy, e, sh, x0, y0, E, h);
      x.drawImage(l, sx + e, sy, sw - 2 * e, sh, x0 + E - 0.3, y0, w - 2 * E + 0.6, h);
      x.drawImage(l, sx + sw - e, sy, e, sh, x0 + w - E, y0, E, h);
    },
    // rope, chain or chalk laid along points, h thick. n: how far along the strip it begins. Gives back where it ends
    lay_ = (x, l, k, L, h, n = 0, st = 4) => {
      const [sx, sy, sw, sh] = GEAR_AT[k],
        q = sh / h;
      for (let i = 1; i < L.length; i++) {
        const [ax, ay] = L[i - 1],
          dx = L[i][0] - ax,
          dy = L[i][1] - ay,
          d = Math.hypot(dx, dy);
        if (d < 0.01) continue;
        const m = Math.max(1, Math.round(d / st)),
          s = d / m;
        x.save();
        x.transform(dx / d, dy / d, -dy / d, dx / d, ax, ay);
        for (let j = 0; j < m; j++) {
          const u = (n * q) % (sw - s * q - 1);
          x.drawImage(l, sx + u, sy, s * q, sh, j * s - 0.4, -h / 2, s + 0.8, h);
          n += s;
        }
        x.restore();
      }
      return n;
    },
    // the coast as points, for things that are laid along it: lists of [x, y]
    points = (loops, X0, Y0, o, r, only) => {
      const out = [];
      let L = null,
        px = 0,
        py = 0;
      const add = (X, Y) => (L.push([X, Y]), (px = X), (py = Y));
      trail(
        {
          moveTo: (X, Y) => {
            out.push((L = []));
            add(X, Y);
          },
          lineTo: add,
          arcTo: (cx, cy, nx, ny, R) => {
            const a = Math.hypot(cx - px, cy - py) || 1,
              b = Math.hypot(nx - cx, ny - cy) || 1,
              A = [cx - ((cx - px) / a) * R, cy - ((cy - py) / a) * R],
              B = [cx + ((nx - cx) / b) * R, cy + ((ny - cy) / b) * R];
            add(...A);
            for (let t = 1; t < 7; t++) {
              const k = t / 7,
                j = 1 - k;
              L.push([j * j * A[0] + 2 * j * k * cx + k * k * B[0], j * j * A[1] + 2 * j * k * cy + k * k * B[1]]);
            }
            add(...B);
          },
          closePath: () => add(...L[0])
        },
        loops,
        X0,
        Y0,
        o,
        r,
        only
      );
      return out;
    };
  // a line drawn on the stones by hand, whole or broken
  const scored = (x, l, k, paths, h, broken) => {
    for (const p of paths) {
      if (!broken) {
        lay_(x, l, k, p, h, 0, 12);
        continue;
      }
      let d = 0;
      for (let i = 1; i < p.length; i++) {
        const [ax, ay] = p[i - 1],
          [bx, by] = p[i],
          e = Math.hypot(bx - ax, by - ay),
          m = Math.max(1, Math.round(e / 6));
        for (let j = 0; j < m; j++) if ((d + (e * j) / m) % 30 < 18) lay_(x, l, k, [[ax + ((bx - ax) * j) / m, ay + ((by - ay) * j) / m], [ax + ((bx - ax) * (j + 1)) / m, ay + ((by - ay) * (j + 1)) / m]], h, d + (e * j) / m, 12);
        d += e;
      }
    }
  };
  for (const k of ['lines', 'onBodies', 'paint', 'start', 'text']) was[k] = P[k];
  Object.assign(P, {
    gear() {
      return ART.get('prop/gear');
    },
    start(v) {
      was.start.call(this, v);
      this.first(['prop/gear']);
    },
    text(dt) {
      if (!this.grOn && this.gear()) {
        this.grOn = 1;
        this.paint(this.I);
      }
      was.text.call(this, dt);
    },
    paint(I = {}) {
      was.paint.call(this, I);
      if (I.ground?.ok) this.tallies(this.mcv.getContext('2d'), I.ground, I);
    },
    // more of the ground is known: painted over what is there, without beginning to glow again
    ground_() {
      this.paint(this.I);
      this.mkKeep = 1;
      this.sl = null; /* the signs make room for the figures that have come */
    },
    // under every other mark: light on wet stone where you may go, a dull red where it costs life, one line between the two
    under(x, I) {
      const g = I.ground,
        T = this.top,
        A0 = this.left || 0,
        Q = PQ,
        on = p => p.y >= T && p.y < T + ROWS && p.c >= A0 && p.c < A0 + COLS;
      this.td = 0;
      if (g?.ok) this.chartOf(x, g, I, on);
      if (I.rise) this.maw(x, I.rise, T, A0); // the Listener (6_din.js)
      const r = I.reach;
      if (r) {
        const L = r.cells.map(([y, c]) => ({ y, c })).filter(on),
          S = new Set(L.map(p => p.y * 100 + p.c));
        x.save();
        x.fillStyle = `rgba(226,120,56,${r.now ? 0.17 : 0.09})`;
        for (const p of L) x.fillRect((p.c - A0) * Q, (p.y - T) * Q, Q, Q);
        const l = this.gear();
        if (l) scored(x, l, 'chalk', points(coast(S), A0 * Q, T * Q, -5, 16), 9, !r.now);
        x.restore();
      }
    },
    // where the figure of a square lies: in its middle, or at its side if somebody stands before it
    figAt(q) {
      const p = this.at(q.y, q.c);
      let front = false,
        hid = false;
      /* for every square in every picture: nothing is made here */ for (const v of this.V.values()) {
        if (v.dead || v.leave || !(v.in > 0.4) || v.c > q.c || v.c + v.w <= q.c) continue;
        if (v.y > q.y && v.y - q.y <= (v.boss ? 2 : 1)) front = hid = true;
        else if (v.y <= q.y && v.y + v.h > q.y) hid = true;
      }
      return { x: p.x + (hid ? p.s * 0.31 : 0), y: p.y - p.s * (hid ? 0.02 : 0.07), s: p.s, hid, front };
    },
    // ---------- 13.0: the ground as a sea chart ----------
    band(g, q) {
      const m = Math.max(1, g.B.me.max);
      return q.k === 'safe' ? 0 : q.k === 'fall' ? 4 : !q.n ? 2 : q.n < m * 0.12 ? 1 : q.n < m * 0.28 ? 2 : 3;
    },
    // squares of one band that touch each other, and the coasts of everything that has one. Worked out once for each ground
    bands(g, on) {
      const key = this.top + ',' + this.left + ',' + g.done;
      if (g.bd && g.bdT === key) return g.bd;
      const M = new Map(g.L.filter(p => p.k && on(p)).map(p => [p.y * 100 + p.c, p])),
        lv = new Map([...M].map(([k, p]) => [k, this.band(g, p)])),
        some = f => new Set([...M.keys()].filter(k => f(lv.get(k)))),
        patch = S => {
          const o = [],
            seen = new Set();
          for (const k of S) {
            if (seen.has(k)) continue;
            const R = [k];
            seen.add(k);
            for (let i = 0; i < R.length; i++)
              for (const d of [100, -100, 1, -1]) {
                const j = R[i] + d;
                if (S.has(j) && !seen.has(j)) {
                  seen.add(j);
                  R.push(j);
                }
              }
            o.push(R);
          }
          return o;
        },
        R = [0, 1, 2, 3, 4].flatMap(b => patch(some(v => v === b)).map(K => ({ b, L: K.map(k => M.get(k)) }))),
        safe = some(v => !v),
        bad = some(v => v > 0);
      g.bdT = key;
      return (g.bd = { M, lv, R, safe, bad, all: coast(new Set(M.keys())), sea: [1, 2, 3, 4].map(n => coast(some(v => v >= n))), shore: coast(safe, bad) });
    },
    // a soft shade: drawn small, made smaller, and let out again
    shade_(draw) {
      const A = (this.sfA ||= [4, 14, 4].map(k => Object.assign(document.createElement('canvas'), { width: Math.ceil((COLS * PQ) / k), height: Math.ceil((ROWS * PQ) / k), k }))),
        X = A.map(c => c.getContext('2d'));
      A.forEach((c, i) => {
        X[i].setTransform(1, 0, 0, 1, 0, 0);
        X[i].clearRect(0, 0, c.width, c.height);
        X[i].imageSmoothingQuality = 'high';
      });
      X[0].scale(1 / 4, 1 / 4);
      draw(X[0]);
      X[1].drawImage(A[0], 0, 0, A[1].width, A[1].height);
      X[2].drawImage(A[1], 0, 0, A[2].width, A[2].height);
      return A[2];
    },
    chartOf(x, g, I, on) {
      const Q = PQ,
        W = COLS * Q,
        H = ROWS * Q,
        D = this.bands(g, on),
        dim = g.after ? 0.85 : I.faint ? 0.45 : 1,
        lay = (p, E, o = 0, only) => trail(p, E, (this.left || 0) * Q, this.top * Q, o, 26, only),
        full = E => {
          const p = new Path2D();
          lay(p, E);
          return p;
        },
        safe = full(D.shore),
        bad = full(D.sea[0]),
        // a shade let out softly over everything but one place, so that it ends sharp at the shore and nowhere else
        wash = (not, a, L) => {
          const p = new Path2D();
          p.rect(0, 0, W, H);
          p.addPath(not);
          x.save();
          x.clip(p, 'evenodd');
          x.globalAlpha = a * dim;
          x.drawImage(
            this.shade_(c => {
              for (const [col, q] of L) {
                c.fillStyle = `rgba(${col})`;
                c.fill(q);
              }
            }),
            0,
            0,
            W,
            H
          );
          x.restore();
        };
      x.save();
      x.lineCap = 'round';
      x.lineJoin = 'round';
      if (this.g && !this.lost && !this.tdBad) {
        /* on the stones themselves */ this.tideMask(D.safe.size ? safe : null, D.bad.size ? (I.plain ? [bad, null, null, full(D.sea[3])] : [bad, full(D.sea[1]), full(D.sea[2]), full(D.sea[3])]) : []);
        this.td = dim;
        x.save();
        x.clip(safe);
        for (const [w, l] of [[16, 0.1], [5, 0.42]]) {
          x.strokeStyle = `rgba(255,243,212,${l * dim})`;
          x.lineWidth = w;
          x.beginPath();
          lay(x, D.shore, 0, 1);
          x.stroke();
        }
        x.restore();
        /* the lip of the water, on its own side only: the one red there is */ x.save();
        x.clip(bad);
        for (const [w, l] of [[30, 0.1], [14, 0.2], [5.5, 0.75]]) {
          x.strokeStyle = `rgba(206,52,32,${l * dim})`;
          x.lineWidth = w;
          x.beginPath();
          lay(x, D.shore, 0, 1);
          x.stroke();
        }
        x.restore();
      } else {
      // each depth lies over the one before it, so it darkens step by step
      if (D.bad.size) wash(safe, 1, (I.plain ? [['160,62,36,.26', 0], ['34,2,6,.6', 3]] : [['74,24,16,.42', 0], ['66,14,10,.26', 1], ['58,9,8,.3', 2], ['10,0,3,.62', 3]]).map(([c, i]) => [c, i ? full(D.sea[i]) : bad]));
      if (D.safe.size) {
        /* safe ground lies in light: dry and pale, never the green of water. It is brightest along the edge, where it is decided */ wash(bad, 1, [['250,232,188,.115', safe]]);
        x.save();
        x.clip(safe);
        for (const [w, a] of [[84, 0.045], [50, 0.055], [26, 0.08], [10, 0.16]]) {
          x.strokeStyle = `rgba(250,238,204,${a * dim})`;
          x.lineWidth = w;
          x.beginPath();
          lay(x, D.shore, 0, 1);
          x.stroke();
        }
        x.restore();
        x.strokeStyle = `rgba(255,246,218,${0.62 * dim})`;
        x.lineWidth = 2.6;
        x.beginPath();
        lay(x, D.shore, -1, 1);
        x.stroke();
      }
      }
      if (I.free) {
        /* how far you can go */ x.strokeStyle = 'rgba(150,226,214,.4)';
        x.lineWidth = 2;
        x.beginPath();
        lay(x, D.all, -2);
        x.stroke();
      }
      x.restore();
    },
    // where a slam lands: a line with teeth that point inward, as a chart marks ground to keep out of. Whole: when you end the turn. Broken: later
    slams(x, L, late, known) {
      const E = coast(new Set(L.map(p => p.y * 100 + p.c))),
        Q = PQ,
        T = this.top * Q,
        o = -7;
      x.save();
      x.lineCap = 'round';
      if (!known) {
        x.fillStyle = late ? 'rgba(150,84,40,.13)' : 'rgba(176,44,24,.26)';
        x.beginPath();
        trail(x, E, 0, T, o, 16);
        x.fill('evenodd');
      }
      const l = this.gear();
      if (!l) return x.restore();
      const k = late ? 'chalk' : 'lead',
        h = late ? 7 : 9;
      scored(x, l, k, points(E, 0, T, o, 16), h, late); /* and short strokes across the line that point in */
      for (const C of E)
        for (const e of C)
          for (const t of late ? [0.5] : [0.25, 0.5, 0.75]) {
            const X = (e.x0 + (e.x1 - e.x0) * t) * Q + e.nx * o,
              Y = (e.y0 + (e.y1 - e.y0) * t) * Q - T + e.ny * o;
            lay_(x, l, k, [[X, Y], [X - e.nx * 15, Y - e.ny * 15]], h, t * 90, 15);
          }
      x.restore();
    },
    // other fields, drawn on the stones by hand (a keg's, 6_mob.js); two strokes where somebody comes over the edge
    chalked(x, L, k, fill, broken) {
      const l = this.gear(),
        Q = PQ;
      if (!l) return 0;
      if (!L.length) return 1;
      const E = coast(new Set(L.map(([y, c]) => y * 100 + c))),
        X0 = (this.left || 0) * Q,
        Y0 = this.top * Q;
      x.fillStyle = fill;
      x.beginPath();
      trail(x, E, X0, Y0, -7, 16);
      x.fill('evenodd');
      scored(x, l, k, points(E, X0, Y0, -7, 16), 8, broken);
      return 1;
    },
    chevrons(x, c, r) {
      const l = this.gear(),
        X = (c + 0.5) * PQ,
        Y = (r + 0.5) * PQ;
      if (l) for (const o of [-13, 9]) lay_(x, l, 'chalk', [[X - 20, Y + o - 8], [X, Y + o + 8], [X + 20, Y + o - 8]], 9, o + 20, 10);
    },
    // what lies on the ground: a cast tally with the figure in it, a black token with a skull where you would fall, glass beads for the breath it costs to step there, and what would open, burn or poison you.
    // At rest no square tells its price: light and dark do. The only figures then are what each of them does to you, and what you lose. While Move is open all of them tell it. Painted into the ground, so whoever stands before it hides it
    tallies(x, g, I) {
      this.tlL = [];
      const l = this.gear();
      if (!l || !I.figs) return;
      const Q = PQ,
        A0 = this.left || 0,
        on = p => p.y >= this.top && p.y < this.top + ROWS && p.c >= A0 && p.c < A0 + COLS,
        D = this.bands(g, on),
        { M, lv } = D,
        G = I.ghost,
        me = g.B.me,
        L = this.tlL,
        P_ = q => [(q.c - A0 + 0.5) * Q, (q.y - this.top + 0.5) * Q],
        // on a low screen the rows are flatter than the columns: things are drawn out as much again, or their figures could not be read
        R0 = this.top + 7 + (this.off || 0),
        flat = (this.geo.yr(R0 + 1) - this.geo.yr(R0)) / (this.geo.cw * this.geo.sr(R0 + 0.5)),
        ky = clamp(0.92 / flat, 1, 1.4),
        up = (X, Y, f) => {
          x.save();
          x.translate(X, Y);
          x.scale(1, ky);
          x.translate(-X, -Y);
          f();
          x.restore();
        },
        beads = (n, X, Y) => {
          const s = Math.min(15, (Q * 0.86) / n);
          for (let i = 0; i < n; i++) thing_(x, l, 'bead', X + (i - (n - 1) / 2) * s, Y, 19);
        },
        hz = { burn: 'coals', poison: 'spores', bleed: 'hooks' },
        put = q => {
          const [X, Y0] = P_(q),
            f = this.figAt(q);
          if (f.front) return 0;
          const b = lv.get(q.y * 100 + q.c);
          if (b && b < 4 && !(q.n > 0)) return 0; /* not worked out yet: it comes with the next stroke */
          const n = b === 4 ? 0 : q.cost,
            Y = Y0 + (n ? -7 : 0) + (f.hid ? 8 : 0) + (q.c === me.c && q.y === me.y + 1 ? 9 : 0), /* clear of what hangs at your feet */
            S = (q.sore || []).filter(k => hz[k]).slice(0, 2);
          up(X, Y0, () => {
          if (!I.free) S.forEach((k, i) => thing_(x, l, hz[k], X + (i ? -28 : 28), Y - 22, 64));
          if (b === 4) thing_(x, l, 'skull', X, Y, 50);
          else if (b) {
            const h = [0, 38, 42, 47][b] / Math.sqrt(ky),
              s = String(q.n);
            let z = Math.round(h * 0.8);
            x.font = `700 ${z}px ${FG}`;
            const w = clamp(x.measureText(s).width + h * 0.62, h * 1.35, Q * 0.94);
            plate_(x, l, 'tally', X - w / 2 - 4, Y - h / 2 - 4, w + 8, h + 8);
            if (x.measureText(s).width > w - h * 0.5) x.font = `700 ${(z = Math.round((z * (w - h * 0.5)) / x.measureText(s).width))}px ${FG}`;
            x.fillStyle = 'rgba(0,0,0,.85)';
            x.fillText(s, X + 1.5, Y + 3.5);
            x.fillStyle = ['', '#fff0cf', '#ffdcae', '#ffc09c'][b];
            x.fillText(s, X, Y + 1.5);
            if (I.free) S.forEach((k, i) => this.seal(x, k, X + w / 2 - i * 24, Y - h * 0.5, 13)); /* one square, one tally: what it leaves is set into its corner */
          }
          if (n) beads(n, X, Y + 31 / Math.sqrt(ky));
          });
          L.push({ y: q.y, c: q.c });
          return 1;
        };
      x.save();
      x.globalAlpha = I.faint ? 0.6 : 1;
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      const here = q => q.own || (G && G.y === q.y && G.c === q.c);
      if (I.free) for (const q of M.values()) !here(q) && (lv.get(q.y * 100 + q.c) || q.cost) && put(q);
      else {
        const far = q => Math.hypot(q.y - me.y, q.c - me.c),
          one = (K, f) => K.filter(q => !here(q) && !this.figAt(q).front && !this.figAt(q).hid && !L.some(p => p.y === q.y && p.c === q.c)).sort((a, b) => a.cost - b.cost || far(a) - far(b)).some(f);
        // one skull for each stretch where you would fall, and once what else lies in wait on the way
        for (const r of D.R) if (r.b === 4 && !r.L.some(q => L.some(p => p.y === q.y && p.c === q.c))) one(I.mine ? r.L.filter(q => q.y !== me.y + 1 || q.c !== me.c) : r.L, q => put({ ...q, cost: 0 }));
        for (const k of ['burn', 'poison', 'bleed']) {
          const K = [...M.values()].filter(q => q.sore?.includes(k) && !here(q));
          if (K.length && !K.some(q => L.some(p => p.y === q.y && p.c === q.c)))
            one(K, q => {
              const [X, Y] = P_(q);
              up(X, Y, () => thing_(x, l, hz[k], X, Y, 66));
              L.push({ y: q.y, c: q.c });
              return 1;
            });
        }
      }
      x.restore();
      this.mch = 1;
    },
    // where they lie on the screen, for the plates that make room for them
    figures() {
      const L = this.tlL;
      if (!L?.length || !this.I.figs) return (this.fgL = null);
      const at = this.cy * 97 + this.geo.cw + (this.cx || 0) * 31;
      if (this.fgT === L && Math.abs(this.fgA - at) < 0.02) return;
      this.fgT = L;
      this.fgA = at;
      this.fgL = L.map(q => (p => ({ x0: p.x - p.s * 0.42, x1: p.x + p.s * 0.42, y0: p.y - p.s * 0.36, y1: p.y + p.s * 0.2, k: 14 }))(this.at(q.y, q.c)));
    },
    // a sore: its sign on lit glass, set in bronze. out: it would be left, and your Guard keeps it off, so the glass is dark
    seal(x, k, X, Y, r, out) {
      const l = this.gear();
      if (l) thing_(x, l, out ? 'cab_out' : 'cab_' + k, X, Y, r * 2.5);
      x.save();
      x.translate(X - r * 0.66, Y - r * 0.66);
      x.scale((r * 1.32) / 64, (r * 1.32) / 64);
      x.fillStyle = out ? KC[k] : '#1a0703';
      x.globalAlpha *= out ? 0.75 : 0.92;
      x.fill(sgp(k), 'evenodd');
      x.restore();
    },
    // for the signs over heads (6_ten.js): a plate, the line that runs from him to you
    cast(x, k, x0, y0, w, h) {
      const l = this.gear();
      if (l) plate_(x, l, k, x0, y0, w, h);
      return !!l;
    },
    haulLine(x, L, k, h, end) {
      const l = this.gear();
      if (!l) return;
      lay_(x, l, k, L, h, 0, 5);
      const [a, b] = [L[L.length - 2], L[L.length - 1]];
      if (end) thing_(x, l, end, b[0], b[1], h * 4.4, Math.atan2(b[1] - a[1], b[0] - a[0]));
    },
    stud(x, k, X, Y, w) {
      const l = this.gear();
      if (l) thing_(x, l, k, X, Y, w);
      return !!l;
    },
    onBodies(x) {
      this.figures(x);
      was.onBodies.call(this, x);
    },
    lines(x) {
      was.lines.call(this, x);
      // how they walk before they strike
      for (const L of this.I.tracks || []) {
        const Q = L.map(p => this.at(...p));
        x.lineCap = 'round';
        x.lineJoin = 'round';
        for (const [w, c] of [
          [4.6, 'rgba(18,5,2,.7)'],
          [2.2, '#ff9a72']
        ]) {
          x.lineWidth = w;
          x.strokeStyle = c;
          x.setLineDash([0.5, 6.5]);
          x.beginPath();
          Q.forEach((p, i) => (i ? x.lineTo(p.x, p.y) : x.moveTo(p.x, p.y)));
          x.stroke();
        }
        x.setLineDash([]);
        const e = Q[Q.length - 1];
        x.beginPath();
        x.ellipse(e.x, e.y, e.s * 0.2, e.s * 0.13, 0, 0, 7);
        x.lineWidth = 4;
        x.strokeStyle = 'rgba(18,5,2,.7)';
        x.stroke();
        x.lineWidth = 1.8;
        x.strokeStyle = '#ff9a72';
        x.stroke();
      }
      const G = this.I.ghost,
        m = this.hero;
      if (G && m) {
        const im = this.ghostPic(m.ty);
        if (im) {
          const p = this.at(G.y, G.c),
            S = m.o?.S || p.s * 1.4;
          x.globalAlpha = 0.8 + (this.cm ? 0 : 0.08 * Math.sin(this.t * 2.6));
          x.drawImage(im, p.x - S * 0.53, p.y + p.s * 0.1 - S * 1.06 * 0.94, S * 1.06, S * 1.06);
          x.globalAlpha = 1;
        }
      }
    },
    // you, as light on the water would show you
    ghostPic(ty) {
      if (this.ghP?.ty === ty) return this.ghP.cv;
      const im = ART.get('mon/' + ty);
      if (!im) return null;
      const n = 256,
        cv = Object.assign(document.createElement('canvas'), { width: n, height: n }),
        x = cv.getContext('2d');
      x.drawImage(im, 0, 0, n, n);
      x.globalCompositeOperation = 'source-atop';
      x.fillStyle = 'rgba(150,220,208,.42)';
      x.fillRect(0, 0, n, n);
      this.ghP = { ty, cv };
      return cv;
    }
  });
}
// ================= 13.0: the Din and the Listener. What lies below when it is loud, what is seen of it a turn before, and how it comes up =================
// The picture: studio/art/listener. Six openings of its jaws seen from the camera of the board (assets/fx/listener), and for every point how high and how near it is (listener_d: height on the left, nearness on the right).
// So it is not a flat picture: `lift` raises it through the water line and the shader cuts it there, puts foam round it, and draws the near jaw over whoever stands in it and the far jaw behind them.
// this.ls: { y, c, L, m: lie | bite, t, k how far the ground is open 0-1, lift in squares, th which opening 0-5 }. I.din { n, of } and I.rise come from c.js. Events din, rising, risen.
const LIS = { el: 0.5736, pics: ['fx/listener', 'fx/listener_d'], hush: 0.34, bite: 0.95, light: 1.32, shut: 1.56, end: 2.15 };
const VS_LIS = `#version 300 es
precision highp float;
uniform vec4 uV,uW,uB; out vec2 vP; out vec2 vS; void main(){ vec2 k=vec2(gl_VertexID==1||gl_VertexID==2||gl_VertexID==4?1.:0.,gl_VertexID==2||gl_VertexID==4||gl_VertexID==5?1.:0.); vP=mix(uB.xy,uB.zw,k); vec2 p=(vP-uW.xy)*uV.z+uW.xy+uW.zw; gl_Position=vec4(p.x*uV.x*2.-1.,1.-p.y*uV.y*2.,0,1); vS=gl_Position.xy*.5+.5; }`;
// uP: far edge, near edge, how narrow the far edge is, width of a square. uO: middle of the screen, row and column of the board's corner in the patch. uC: its middle on the screen, a square there, how tall a square is to its width
// uA: which picture, the next one, how much of that, how far the ground is open. uZ: how high it is lifted, how much of that is seen, what is drawn (0 ground and water, 1 what stands out behind you, 2 before you, 3 a shadow below), how strong. uH: the glint of its bell, the shadow it throws, how still the water is
const FS_LIS = () =>
  HEAD +
  NCR +
  `in vec2 vP; in vec2 vS; uniform sampler2D tX,tD,tN,tL,tW,tS; uniform vec4 uP,uO,uC,uA,uZ; uniform float uT,uNt; uniform vec3 uH;
const float SP=7.6,CY=-.35;
vec2 cell(vec2 u,float i){ return (vec2(mod(i,3.),floor(i/3.))+clamp(u,.004,.996))/vec2(3.,2.); }
vec4 pic(vec2 u,float l){ return mix(textureLod(tX,cell(u,uA.x),l),textureLod(tX,cell(u,uA.y),l),uA.z); }
vec2 dat(vec2 u){ vec2 a=cell(u,uA.x)*vec2(.5,1.),b=cell(u,uA.y)*vec2(.5,1.),h=vec2(.5,0.); return mix(vec2(texture(tD,a).r,texture(tD,a+h).r),vec2(texture(tD,b).r,texture(tD,b+h).r),uA.z)*8.-4.; }
float sd(vec2 g){ return texture(tS,g/8.).r*4.-2.; }
void main(){ float s=uP.z+(1.-uP.z)*(vP.y-uP.x)/(uP.y-uP.x); float row=NR*(1.-uP.z/s)/(1.-uP.z); vec2 g=vec2((vP.x-uO.x)/(uP.w*s)+NC*.5+uO.z,row+uO.y); // where on the patch, eight squares wide, its middle at 4,4
 vec3 L=lit(texture(tL,vS).rgb); float wl=min(1.2,texture(tW,vS).r); vec2 q=(vP-uC.xy)/uC.z; q.y=-q.y/uC.w; vec4 n=texture(tN,g*.17+vec2(uT*.011,-uT*.008)),m=texture(tN,g*.43+vec2(-uT*.021,uT*.016)); float mv=1.-uH.z;
 if(uZ.z>2.5){ vec2 u=vec2(q.x/SP+.5,.5-(q.y-uZ.y-CY)/SP)+(n.rb-.5)*.05; float ok=step(0.,u.x)*step(u.x,1.)*step(0.,u.y)*step(u.y,1.),e=smoothstep(3.7,1.5,length(g-4.)); float a=pic(u,4.2).a*ok*e; vec4 c=pic(u,3.4)*ok; float gl=smoothstep(.05,.30,c.r-c.b)*c.a; o=vec4(vec3(.95,.55,.22)*gl*.34*e*uH.x,a)*uZ.w; return; }
 vec2 rp=uZ.z<.5?(texture(tN,g*.06+vec2(uT*.013,-uT*.017)).rb-.5)*.03*(.25+.75*mv):vec2(0.); vec2 u=vec2(q.x/SP+.5,.5-(q.y-uZ.y-CY)/SP)+rp*.35; float ok=step(.003,u.x)*step(u.x,.997)*step(.003,u.y)*step(u.y,.997); vec4 c=pic(u,uZ.z<.5?1.:-.3)*ok; vec2 d=dat(u); float h=d.x+uZ.x;
 vec3 li=vec3(.50,.60,.66)*mix(1.,.72,uNt)+vec3(1.35,.92,.55)*wl*.85+L*.9;
 if(uZ.z<.5){ if(abs(g.x-4.)>3.98||abs(g.y-4.)>3.98) discard; float D=sd(g),wb=(m.r-.5)*.09+(n.b-.5)*.06,th=(1.-uA.w)*1.75,ed=D+wb-th; float w=smoothstep(.015,.05,ed);
  float sh=uH.y*smoothstep(3.3,1.5,length((g-4.)*vec2(1.,1.2)))*.6; if(w<.003){ o=vec4(0.,0.,0.,sh); return; }
  // the broken edge: the ground has a thickness, seen where it falls away from you, then black water
  float D2=sd(g-vec2(0.,.22))+(texture(tN,g*.43-vec2(0.,.095)).r-.5)*.10-th; float wall=1.-smoothstep(-.02,.05,D2);
  vec3 st=vec3(.105,.122,.128)*(.35+1.1*texture(tN,g*vec2(.9,.35)).r)*(li*.9)*(.55+.45*smoothstep(-.2,.05,D2));
  float at=exp(min(0.,h)*.36),un=step(h,.03); vec3 cq=c.rgb*uZ.w*mix(.5,.28+1.25*smoothstep(.10,.66,dot(c.rgb,vec3(.35,.5,.15))),smoothstep(0.,-1.6,h)); vec3 cr=cq*mix(vec3(.72,.88,.84),vec3(1.),at)*(vec3(.95,1.05,1.08)+min(li,vec3(1.3))*.75)*at*1.25*un; float ca=c.a*un;
  vec3 wt=vec3(.004,.013,.018)+vec3(.010,.030,.034)*n.r; vec3 k=wt*(1.-ca*.9*at)+cr;
  // the skin of the water: slow rings from the middle, the lantern in it. Before it comes there is not a ripple
  float R=length((g-4.)*vec2(1.,1.05)); float rg=pow(max(0.,sin(R*5.2-uT*1.7+(n.r-.5)*3.)),14.)*smoothstep(2.6,.4,R)*mv; float net=pow(max(0.,1.-abs(n.g+m.g-1.)*3.2),5.)*(.3+.7*mv); k+=vec3(.42,.60,.62)*(rg*.10+net*.018)*(.4+m.r)+vec3(1.,.62,.28)*wl*(net*.10+rg*.14+.012)+L*.05;
  float fm=smoothstep(.17,.02,ed)*smoothstep(.34,.66,m.r*.6+n.g*.5+.12*sin(uT*1.4+g.x*3.)); k+=vec3(.70,.72,.64)*fm*.34*(li*.8);
  k*=mix(.45,1.,smoothstep(-.02,.30,D2)); k=mix(k,st,wall); k+=vec3(.85,.80,.68)*smoothstep(.055,.0,abs(ed-.05))*.30*li; o=vec4(k,1.)*w+vec4(0.,0.,0.,sh)*(1.-w); return; }
 float fo=(m.r-.5)*.16; float a=c.a*smoothstep(-.03,.05,h+fo); a*=uZ.z<1.5?1.:smoothstep(.10,-.10,d.y); if(a<.004) discard;
 li=min(li,vec3(1.25)); vec3 k=c.rgb*(vec3(.60,.68,.74)+li*.72); k+=vec3(.80,.86,.82)*exp(-sq((h+fo-.05)/.10))*c.a*.75*(.4+m.g)*li; k*=mix(.55,1.,smoothstep(0.,.7,h)); o=vec4(k*(a/max(c.a,.01)),a)*uZ.w; }`;
{
  const P = Field.prototype,
    { run, rest, start, drawGrid, planFx, paint, place, lamp, bar, flat } = P,
    layer = Gfx.prototype.layer,
    io = t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
    BONE = [0.72, 0.7, 0.6];
  // after the bodies of each row: where what stands out of the ground goes between them
  Gfx.prototype.layer = function (i) {
    layer.call(this, i);
    this.after?.(i);
  };
  Object.assign(P, {
    start(v) {
      this.ls = this.lh = this.dinN = this.dinV = null;
      if (this.g) this.g.after = null;
      start.call(this, v);
    },
    rest(w) {
      this.dinN = null;
      rest.call(this, w);
    },
    // the pictures and the program, asked for once it is loud enough to matter
    lisOn() {
      const G = this.g;
      if (!G || this.lost || this.lisBad) return null;
      let K = G.lis;
      if (!K) {
        K = G.lis = { P: G.prog(VS_LIS, FS_LIS(), ['tX', 'tD', 'tN', 'tL', 'tW', 'tS']), sd: G.tex(1, 1, false, false), va: G.g.createVertexArray(), key: '' };
        return null; /* linked in a later picture, so that the driver has time */
      }
      if (!K.on) {
        const t = LIS.pics.map((p, i) => G.pic(p, () => artPx(p), i ? { mip: false } : undefined));
        for (const p of LIS.pics) ART.want(p);
        if (!t[0] || !t[1]) return null;
        try {
          G.link(K.P);
        } catch (e) {
          this.lisBad = 1;
          console.warn('GRAVETIDE: the Listener is painted flat,', e.message);
          return null;
        }
        K.on = t;
        if (this.I.rise) this.paint(this.I);
      }
      return K;
    },
    // how far each point is from the edge of the squares it takes, eight squares by eight: made once
    lisEdge(K, s) {
      const key = s.y + ',' + s.c + ',' + s.L.length;
      if (K.key === key) return;
      K.key = key;
      const N = 96,
        S = new Set(s.L.map(([y, c]) => (y - s.y + 4) * 9 + c - s.c + 4)),
        a = new Uint8Array(N * N * 4),
        g = this.g.g;
      for (let j = 0; j < N; j++)
        for (let i = 0; i < N; i++) {
          const X = ((i + 0.5) / N) * 8 + 0.5,
            Y = ((j + 0.5) / N) * 8 + 0.5,
            in_ = S.has(Math.floor(Y) * 9 + Math.floor(X));
          let d = 9;
          for (let y = 0; y < 9; y++)
            for (let x = 0; x < 9; x++)
              if (S.has(y * 9 + x) !== in_) {
                const dx = Math.max(x - X, 0, X - x - 1),
                  dy = Math.max(y - Y, 0, Y - y - 1),
                  q = dx * dx + dy * dy;
                if (q < d) d = q;
              }
          a[(j * N + i) * 4] = Math.round(clamp((in_ ? 1 : -1) * Math.sqrt(d), -2, 2) * 63.75 + 127.5);
          a[(j * N + i) * 4 + 3] = 255;
        }
      g.bindTexture(g.TEXTURE_2D, K.sd);
      g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, N, N, 0, g.RGBA, g.UNSIGNED_BYTE, a);
    },
    lisDraw(s, mode, al = 1) {
      const K = this.lisOn(),
        G = this.g;
      if (!K?.on) return;
      const gl = G.g,
        E = this.geo,
        r = s.y + 0.5 + this.off,
        k = E.cw * E.sr(r),
        x = E.mx + (s.c - this.cx + 0.5 - COLS / 2) * k,
        y = E.yr(r),
        f = clamp((E.yr(r + 0.5) - E.yr(r - 0.5)) / k / 0.819, 0.74, 1.12),
        seen = s.lift > -1.5 ? s.lift : -1.5 + (s.lift + 1.5) * 0.1, // deep down it is seen where it will come up, not where the slant of the eye would put it
        t = clamp(s.th, 0, 5),
        z = 1 - 0.2 * clamp(-s.lift / 3, 0, 1); // further down it is smaller
      if (mode < 3) {
        gl.activeTexture(gl.TEXTURE0);
        this.lisEdge(K, s);
      }
      const u = G.use(K.P, [K.on[0], K.on[1], G.fx.noise, G.li.t, G.lw.t, K.sd]);
      gl.uniform4f(u.uP, E.top, E.bot, E.s0, E.cw);
      gl.uniform4f(u.uO, E.mx, this.cy - s.y + 3.5, this.cx - s.c + 3.5, 0);
      gl.uniform4f(u.uC, x, y, k * z, f);
      gl.uniform4f(u.uA, Math.floor(t), Math.min(5, Math.floor(t) + 1), t % 1, s.k);
      gl.uniform4f(u.uZ, s.lift, seen * LIS.el, mode, al);
      gl.uniform3f(u.uH, s.glint || 0, clamp((s.lift + 1.6) / 2, 0, 1), s.hush || 0);
      gl.uniform1f(u.uNt, this.nt);
      gl.uniform4f(u.uB, x - k * 4, y - k * (mode ? 5.2 : 3.4) * f, x + k * 4, y + k * 3.6 * f);
      gl.bindVertexArray(K.va);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    },
    drawGrid(G, gl, B) {
      const s = this.ls,
        h = this.lh;
      if (h?.a > 0.01) this.lisDraw(h, 3, h.a);
      if (s) {
        /* it is wider than what it takes: a darker ground all round */ this.lisDraw(s, 3, 0.62 * s.k);
        this.lisDraw(s, 0, s.dim ?? 1);
      }
      drawGrid.call(this, G, gl, B);
      const up = s && s.m === 'bite' && s.lift > -2.8,
        a = up && clamp(s.y - 2 - this.top + 1, 0, ROWS),
        b = up && clamp(s.y + 2 - this.top + 1, 1, ROWS);
      G.after = up ? i => (i === a && this.lisDraw(s, 1), i === b && this.lisDraw(s, 2)) : null;
    },
    planFx(dt) {
      planFx.call(this, dt);
      this.lisRun(dt);
    },
    // without the graphics engine nothing leaps: the ground is simply whole again
    flat(dt) {
      if (this.ls?.m === 'bite') this.lisGone();
      flat.call(this, dt);
    },
    // every picture: how it lies, and how it comes
    lisRun(dt) {
      const X = this.FX,
        T = this.t,
        cm = this.cm,
        I = this.I,
        s = this.ls;
      this.dk = 0;
      if (s) {
        s.t += dt * (this.rush > 1 ? 1.8 : 1);
        const p = this.at(s.y, s.c),
          t = s.t,
          on = (a, b) => clamp((t - a) / (b - a), 0, 1);
        if (s.m === 'lie') {
          s.k += (1 - s.k) * Math.min(1, dt * (cm ? 9 : 6.5));
          s.lift = -7 + 4.05 * eo(clamp(t / 0.8, 0, 1)) + (cm ? 0 : 0.16 * Math.sin(T * 0.75));
          s.th = 4.2 + (cm ? 0 : 0.75 * Math.sin(T * 0.52 + 1));
          // what it breathes out comes up here and there
          if (!cm && s.k > 0.9 && Math.random() < dt * 4) {
            const [y, c] = s.L[(Math.random() * s.L.length) | 0],
              q = this.at(y, c),
              x = q.x + rnd(-0.3, 0.3) * q.s;
            X.ev(rnd(0.7, 1.2), j => X.ring(LG, x, q.y, q.s * (0.04 + j * 0.13), BONE, (1 - j) * 0.7, 0.8, 0.1, 0.2, 0.6));
          }
        } else if (cm) {
          // with calm motion: no leap and no dark. It lies there, shuts once, and the ground closes over it
          s.k = t < 0.5 ? 1 : 1 - io(on(0.5, 0.9));
          s.lift = -2.9 + 1.5 * eo(on(0, 0.3)) - 3 * io(on(0.5, 0.9));
          s.th = 4 * (1 - io(on(0.08, 0.36)));
          if (t > 0.9) this.ls = null;
        } else this.lisBite(s, t, on, p);
      }
      this.dinFelt(dt, I, cm, T);
    },
    // it strikes. First everything holds its breath: the water goes flat, it draws back, the light sinks. Then it comes, shuts over whoever is there, and your lantern is out. What it does not keep it lets go again, and the water closes
    lisBite(s, t, on, p) {
      const X = this.FX,
        { hush: H, bite: B, light, shut, end } = LIS,
        U = p.s;
      s.hush = on(0, 0.2) * (1 - on(H, H + 0.15));
      s.k = Math.max(s.k, on(0, 0.15)) * (t > shut ? 1 - io(on(shut, end)) : 1);
      s.lift = t < H ? lerp(s.from, -3.9, eo(on(0, H))) : t < B ? lerp(-3.9, 0.55, Math.pow(on(H, B - 0.2), 1.25)) : 0.55 + 0.12 * Math.sin(on(B, B + 0.12) * Math.PI) - 5.6 * Math.pow(on(B + 0.2, shut + 0.3), 1.6);
      s.th = t < H ? lerp(s.th0, 2, eo(on(0, H))) : t < B - 0.13 ? lerp(2, 5, eo(on(H, H + 0.24))) : 5 * (1 - Math.pow(on(B - 0.13, B), 1.5));
      this.dk = 0.55 * on(0, H) * (1 - on(H, B - 0.2)) + 1.2 * on(B, B + 0.05) * (1 - io(on(light - 0.1, light + 0.35)));
      s.out = t > B && t < light;
      s.dim = 1 - 0.85 * on(B + 0.2, shut);
      if (this.g) {
        const n = this.foc;
        n.tx = p.x;
        n.ty = p.y - U * 0.4;
        n.tz = 1.07;
        n.t = t < B ? 0.05 : 0;
      }
      if (!s.s && t > H - 0.03) {
        s.s = 1;
        sfx('din_bite');
      }
      if (!s.a && t > B - 0.36) {
        s.a = 1;
        this.kick(10);
        this.lisSpray(s, 1);
      }
      if (!s.b && t >= B - 0.02) {
        s.b = 1;
        this.kick(24);
        this.lisSpray(s, 2);
        X.ev(0.5, j => X.warp(p.x, p.y, U * 4 * (0.4 + j * 0.6), 0.1 + eo(j) * 0.8, 0.14, 1 - j));
        for (let i = 0; i < 2; i++) X.ev(1, j => X.ring(LG, p.x, p.y, U * (2 + eo(j) * (4 + i * 2)), BONE, (1 - j) * 0.9, 0.9, 0.04, 0.5, 0.7), 0.06 + i * 0.12);
      }
      // what it lets go comes up with the water
      if (!s.c_ && t > light - 0.06) {
        s.c_ = 1;
        this.flare = 0.8;
        this.lisTook(s, p);
        sfx('burn', { v: 0.7, rate: 0.8 });
        for (const v of this.V.values())
          if (v.lsU && !v.dead) {
            const q = this.at(v.Y, v.X);
            for (let i = 0; i < 3; i++) X.spray(q.x, q.y, 'wet', 1.1);
          }
      }
      for (const v of this.V.values())
        if (v.lsU) {
          v.lsS = v.dead ? 1 : t < B - 0.05 ? 0.12 * on(H + 0.1, B - 0.05) : t < light - 0.06 ? 1 : 1 - eo(on(light - 0.06, light + 0.14));
          v.lsY = v.dead ? 0 : 0.18 * on(H + 0.1, B - 0.1) * (1 - on(B - 0.1, B)) + 0.85 * Math.sin(Math.PI * on(light - 0.06, light + 0.4));
        }
      if (!s.e && t > shut + 0.1) {
        s.e = 1;
        X.ev(0.6, j => X.ring(LG, p.x, p.y, U * 2.4 * (1 - eo(j) * 0.85), BONE, (1 - j) * 0.9, 0.88, 0.07, 0.4, 0.6));
      }
      if (t > end) this.lisGone();
    },
    // is anybody still to be told of whom it took
    dinLeft() {
      return this.q.some(n => (n.t === 'hit' && n.by === 'din') || (n.t === 'die' && n.why === 'din'));
    },
    // how many of them it kept: said once, as the light comes back
    lisTook(s, p) {
      const X = this.FX,
        n = s.took || 0;
      if (n < 3 || s.said) return;
      s.said = 1;
      this.big(`${['Three', 'Four', 'Five', 'Six', 'Seven', 'Eight'][n - 3] || n} at once`, '#ffd98a', 'The Listener has them', 1);
      this.B.d = 1.5;
      sfx('a_chime', { v: 1.6, rate: 0.6 });
      sfx('level', { v: 0.6, rate: 0.9 });
      if (this.g) {
        for (let i = 0; i < 3; i++) X.after(i * 0.09, () => X.ev(0.9, q => X.ring(LG, p.x, p.y, p.s * (0.5 + eo(q) * (2.6 + i * 1.3)), i === 1 ? BONE : [1, 0.76, 0.36], (1 - q) * 1.2, 0.86, 0.06, 0.4, 0.7)));
        X.lum(p.x, p.y, p.s * 5, [1, 0.78, 0.42], 1.2, 0.8);
        X.motes(p.x, p.y, 10 + n * 5, p.s * 3, [1, 0.8, 0.42], { s: 1.4 });
      }
    },
    lisGone() {
      this.ls = null;
      for (const v of this.V.values()) if (v.dead && v.lsU) this.V.delete(v.id);
      for (const v of this.V.values()) v.lsU = v.lsS = v.lsY = 0;
      if (this.I.rise) this.paint(this.I); /* it was called again at once */
    },
    place(v) {
      const o = place.call(this, v);
      if (v.lsU && o.lf !== this.fr) {
        o.lf = this.fr;
        o.sink = Math.max(o.sink, v.lsS || 0);
        o.y -= (v.lsY || 0) * this.geo.cw;
      }
      return o;
    },
    // nothing is told of whoever is under
    bar(x, v) {
      if (!(v.lsS > 0.5)) bar.call(this, x, v);
    },
    // while it has you, your lantern is out
    lamp(dt) {
      const h = this.hero,
        off = this.ls?.out && h;
      if (!off) return lamp.call(this, dt);
      const i = h.in;
      h.in = 0;
      lamp.call(this, dt);
      h.in = i;
      this.lp.n = 0;
    },
    // ---------- the Din is felt before it is read: every loud thing you do goes out over the ground from your feet, further the louder it is already; past the half something answers, a slow ring that comes in to you; nearly full, something passes under you, no more than a darker place in the dark ----------
    dinFelt(dt, I, cm, T) {
      const X = this.FX,
        D = I.din,
        m = this.hero,
        live = D && !this.ls && !I.rise && m && !m.dead,
        lv = live ? (this.dinN ?? D.n) / D.of : 0,
        near = clamp((lv - 0.4) / 0.35, 0, 1), // from half of it on, whatever full is
        h = this.lh || (this.lh = { y: 0, c: 0, L: [], a: 0, k: 1, th: 2, lift: -3, glint: 0 });
      this.dinV = (this.dinV || 0) + (lv - (this.dinV || 0)) * Math.min(1, dt * 2);
      if (lv >= 0.5 && !cm && this.g) {
        this.dinP = (this.dinP || 0) + dt / lerp(5.5, 2.4, (lv - 0.5) * 2);
        if (this.dinP > 1) {
          this.dinP = 0;
          const p = this.meAt(),
            a = 0.16 + 0.3 * (lv - 0.5) * 2;
          X.ev(2, q => X.ring(LG, p.x, p.y, p.s * lerp(2.7, 0.35, io(q)), BONE, Math.sin(q * Math.PI) * a, 0.9, 0.05, 0.25, 0.72));
        }
      }
      if (near > 0) {
        this.lisOn();
        const w = cm ? 0 : T * 0.23;
        h.y = m.Y + (cm ? 0 : 1.4 * Math.sin(w * 1.7 + 1));
        h.c = m.X + (cm ? 0 : 2.4 * Math.sin(w));
        h.th = 2 + (cm ? 0 : Math.sin(T * 0.4));
        h.glint = near;
      }
      h.a += ((near ? (0.25 + 0.4 * near) * (cm ? 0.7 : 0.62 + 0.38 * Math.sin(T * 0.6)) : 0) - h.a) * Math.min(1, dt * 1.6);
    },
    dinRing(n, of) {
      const X = this.FX;
      if (!this.g || !this.hero) return;
      const p = this.meAt(),
        k = n / of,
        d = this.cm ? 0.5 : 0.8 + k * 0.5;
      for (let i = 0; i < (this.cm ? 1 : 1 + Math.round(k * 2)); i++) X.ev(d, q => X.ring(LG, p.x, p.y, p.s * (0.3 + eo(q) * (0.9 + k * 3.2)), k > 0.7 ? [1, 0.66, 0.36] : BONE, (1 - q) * (0.3 + 0.5 * k), 0.9, 0.055, 0.35, 0.72), i * 0.13);
      if (k > 0.6) this.kick(1.5 + k * 3);
    },
    // water thrown up round it: 1 where it breaks through, 2 where it shuts
    lisSpray(s, n) {
      const X = this.FX;
      if (!this.g) return;
      const p = this.at(s.y, s.c),
        U = p.s;
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * TAU,
          R = (n > 1 ? 0.55 : 2.25) * U,
          x = p.x + Math.cos(a) * R,
          y = p.y + Math.sin(a) * R * 0.78 - (n > 1 ? U * 1.7 : 0);
        for (let j = 0; j < 4; j++) X.p({ x: x + rnd(-0.2, 0.2) * U, y, vx: Math.cos(a) * rnd(20, n > 1 ? 260 : 120), vy: -rnd(120, n > 1 ? 420 : 330), g: 900, dr: 0.5, m: rnd(0.5, 0.95), s: rnd(5, 13), s1: 3, cell: A.DROP, c: [0.66, 0.76, 0.76], k: 1, r: rnd(TAU), fl: p.y + Math.sin(a) * R + rnd(10, 40), delay: rnd(0.08) });
        if (i % 2) X.puffs(x, y, 1, 90, U * 0.8, [0.34, 0.4, 0.41], 0.5);
      }
    },
    // what of it is painted on the sheet of marks: the ground there is taken clean of every other colour, and has the red edge of everything that will strike you. Without the graphics engine the whole of it is painted here, once
    maw(x, q, T, A0) {
      const Q = PQ,
        S = new Set(q.L.map(([y, c]) => y * 100 + c)),
        X = (q.c - A0 + 0.5) * Q,
        Y = (q.y - T + 0.5) * Q,
        s = this.ls;
      if (!s || s.y !== q.y || s.c !== q.c || s.L.length !== q.L.length) {
        if (s?.m !== 'bite') this.ls = { y: q.y, c: q.c, L: q.L, m: 'lie', t: 3, k: 1, lift: -3, th: 3 };
      }
      x.save();
      x.save();
      x.beginPath();
      for (const [y, c] of q.L) x.rect((c - A0) * Q, (y - T) * Q, Q, Q);
      x.clip();
      x.globalCompositeOperation = 'destination-out';
      x.fillStyle = 'rgba(0,0,0,.94)';
      x.fillRect(X - 3 * Q, Y - 3 * Q, 6 * Q, 6 * Q);
      x.globalCompositeOperation = 'source-over';
      if (!this.g?.lis?.on) {
        const im = ART.get(LIS.pics[0]),
          G = x.createRadialGradient(X, Y, 0, X, Y, Q * 2.5);
        G.addColorStop(0, 'rgba(1,4,6,.98)');
        G.addColorStop(1, 'rgba(3,12,15,.92)');
        x.fillStyle = G;
        x.fillRect(X - 3 * Q, Y - 3 * Q, 6 * Q, 6 * Q);
        if (im) {
          const w = im.naturalWidth / 3,
            z = 7.6 * Q;
          x.globalAlpha = 0.5;
          x.drawImage(im, 0, w, w, w, X - z / 2, Y - z * 0.5, z, z);
        }
      }
      x.restore();
      x.lineCap = x.lineJoin = 'round';
      for (const [w, col, d] of [
        [26, 'rgba(210,64,44,.16)', 11],
        [11, 'rgba(14,3,2,.7)', 3],
        [5.5, '#e0503a', 3]
      ]) {
        x.lineWidth = w;
        x.strokeStyle = col;
        x.beginPath();
        for (const [y, c] of q.L) {
          const u = (c - A0) * Q,
            v = (y - T) * Q;
          for (const [a, b, x0, y0, x1, y1] of [[-1, 0, 0, d, Q, d], [1, 0, 0, Q - d, Q, Q - d], [0, -1, d, 0, d, Q], [0, 1, Q - d, 0, Q - d, Q]])
            if (!S.has((y + a) * 100 + c + b)) {
              x.moveTo(u + x0, v + y0);
              x.lineTo(u + x1, v + y1);
            }
        }
        x.stroke();
      }
      x.restore();
    },
    paint(I = {}) {
      // taken back: the ground is whole again
      if (!I.rise && this.ls?.m === 'lie' && !this.busy()) this.ls = null;
      if (I.din && !this.busy()) dinTone(I.rise ? 1 : I.din.n / I.din.of);
      // what else would strike there is in the figures: the black water keeps its own look
      if (I.rise && I.red) {
        const S = new Set(I.rise.L.map(p => p[0] * 100 + p[1]));
        I = { ...I, red: I.red.filter(p => !S.has(p.y * 100 + p.c)) };
      }
      paint.call(this, I);
    },
    run(e) {
      const X = this.FX,
        more = w => (this.wait += (this.cm ? w * 0.6 : w) * this.pc);
      if (e.t === 'din') {
        this.dinN = e.n;
        const of = this.I.din?.of || 4;
        if (e.d > 0) {
          this.dinRing(e.n, of);
          if (e.n < of) sfx('din_up', { v: 0.55 + (0.6 * e.n) / of, i: e.n - 1 });
        }
        dinTone(e.n / of);
        return this.on(e);
      }
      if (e.t === 'rising') {
        for (const v of this.V.values()) v.lsU = v.lsS = v.lsY = 0;
        this.ls = { y: e.y, c: e.c, L: e.L, m: 'lie', t: 0, k: 0, lift: -7, th: 2 };
        this.lisOn();
        this.big('The Listener hears you', '#ffd9c2', 'After their turn it swallows whoever stands here', 0);
        this.B.d = 1.15;
        sfx('din_find');
        this.kick(6);
        const p = this.at(e.y, e.c);
        if (this.g) for (let i = 0; i < 3; i++) X.ev(0.7, q => X.ring(LG, p.x, p.y, p.s * (0.3 + eo(q) * 2.4), BONE, q * (1 - q) * 2.6, 0.88, 0.06, 0.3, 0.7), i * 0.1);
        this.wait += 420; /* it may come in the middle of your turn: half a second, and the cards are yours again */
        return this.on(e);
      }
      if (e.t === 'risen') {
        const o = this.ls,
          S = new Set(e.L.map(p => p[0] * 100 + p[1]));
        this.ls = { y: e.y, c: e.c, L: e.L, m: 'bite', t: 0, k: o ? o.k : 0, from: o ? o.lift : -4, lift: o ? o.lift : -4, th: o ? o.th : 3, th0: o ? o.th : 3 };
        for (const v of this.V.values()) {
          let u = 0;
          for (let y = v.y; y < v.y + v.h; y++) for (let c = v.c; c < v.c + v.w; c++) if (S.has(y * 100 + c)) u = 1;
          if (u && !v.boss) v.lsU = this.cm ? 0 : 1;
        }
        this.dinN = 0;
        this.B = null;
        paint.call(this, { ...this.I, rise: null });
        dinTone(0);
        if (this.cm) sfx('din_bite', { v: 0.7 });
        else sfx('din_hush');
        this.wait += this.cm ? 420 : (LIS.bite + 0.06) * 1000; /* not hastened by a crowd, as other things are */
        return this.on(e);
      }
      const v = e.id != null && this.V.get(e.id);
      // an ordinary one goes under whole: no figure for it, and nothing of him comes up again
      if (e.t === 'die' && e.why === 'din' && v && !v.me && !v.boss && !v.dead) {
        const s = this.ls?.m === 'bite' ? this.ls : null;
        if (!v.ally && s) s.took = (s.took || 0) + 1;
        if (this.cm || !s) {
          v.drown = 1;
          run.call(this, e);
          if (s && !this.dinLeft()) this.lisTook(s, this.at(s.y, s.c));
          return;
        }
        v.hp = 0;
        v.dead = 0.001;
        v.way = 'sink';
        v.dr = 0.3;
        v.lsS = 1;
        if (!this.dinLeft()) this.wait += 800;
        return this.on(e);
      }
      if (e.t === 'hit' && e.by === 'din') {
        if (v && !v.me && !v.ally && e.d >= v.hp) v.hp = 0;
        else run.call(this, e);
        // the last of them: nothing else happens until the water has let go of them
        if (!this.dinLeft()) this.wait += this.cm ? 160 : 800;
        return;
      }
      return run.call(this, e);
    }
  });
}
// the low sound under everything, as loud as the Din is (0-1): audio.js
function dinTone(v) {
  try {
    AU.din(v);
  } catch (e) {}
}
// ================= 12.1: who leads them, and what a map without a boss asks of you =================
// Rules: aims.js (AIMS.look says how it stands, here it is only drawn). c.js gives with start(v) goal { k, y, c, at }: where it lies, always drawn; with the units (view) aim { k, y, c, at, n, of } once its room is reached, null before;
// in I: aimT what AIMS.look says of what is being looked at, with tag (the words on the thing itself); co { cap, ids } a company whose order is being read. A unit has tag: 'Captain', 'Runner' or ''.
// The winch turns and draws a bell up out of the water, a fifth a turn. The wreck is an open hold: a crate comes up out of it and goes up on Dot's rope. The runner's way is a line on the ground, and his boat says how long you have.
// The band round the squares that count is the count as well: as many pieces as turns are asked, one lit for each that is done.
// Pictures: studio/art/props/aims.py
{
  const P = Field.prototype,
    was = {},
    AMB = [1, 0.7, 0.34],
    RED = [1, 0.27, 0.13],
    COLD = [0.34, 0.6, 0.64],
    WINCH = [0, 1, 2, 3, 4, 5].map(i => 'prop/winch_' + i),
    STEP = Math.PI / 18, // from one picture of the winch to the next
    SAY = { on: ['#2b1a06', '#f3b561', '#ffe3ac'], jam: ['#4a120b', '#ff7a58', '#ffe4d8'], last: ['#4a120b', '#ff7a58', '#ffe4d8'], off: ['#0d1719', '#b3ad9c', '#f4ead4'], go: ['#2b1a06', '#c79150', '#ffe3ac'], done: ['#2b1a06', '#f3b561', '#ffe3ac'] };
  for (const k of ['start', 'unit', 'rest', 'standing', 'still', 'shoreFx', 'text', 'bar', 'barBox', 'run', 'thingKeys']) was[k] = P[k];
  WIDE.winch = 2.05;
  // once round a patch of squares, from the middle of its far edge: corners in the units of the picture
  const round = (L, Q, T) => {
    const S = new Set(L.map(([y, c]) => y * 100 + c)),
      has = (y, c) => S.has(y * 100 + c),
      E = new Map();
    for (const [y, c] of L) {
      if (!has(y - 1, c)) E.set(y + ',' + c, [y, c + 1]);
      if (!has(y, c + 1)) E.set(y + ',' + (c + 1), [y + 1, c + 1]);
      if (!has(y + 1, c)) E.set(y + 1 + ',' + (c + 1), [y + 1, c]);
      if (!has(y, c - 1)) E.set(y + 1 + ',' + c, [y, c]);
    }
    const y0 = Math.min(...L.map(p => p[0])),
      R = L.filter(p => p[0] === y0).map(p => p[1]),
      m = (Math.min(...R) + Math.max(...R) + 1) / 2,
      a = [y0, Math.ceil(m)],
      out = [[y0, m]];
    let q = a;
    for (let i = 0; i < 80 && q; i++) {
      out.push(q);
      q = E.get(q[0] + ',' + q[1]);
      if (q && q[0] === a[0] && q[1] === a[1]) break;
    }
    out.push([y0, m]);
    return out.map(([y, c]) => [c * Q, (y - T) * Q]).filter((p, i, A) => !i || p[0] !== A[i - 1][0] || p[1] !== A[i - 1][1]);
  };
  Object.assign(P, {
    start(v) {
      this.obj = v.goal || null;
      this.aim = v.aim || null;
      this.wa = 0; // how far the winch has come round
      this.rise = this.obj?.k === 'hold' ? (v.aim ? v.aim.n / v.aim.of : 0) : 0;
      this.riseTo = this.rise;
      this.ups = [];
      this.capT = this.ring = this.spin = null;
      const ks = [...(this.obj?.k === 'hold' ? [...WINCH, 'prop/bell'] : this.obj?.k === 'strip' ? ['prop/deck', 'prop/crate'] : []), ...(v.units.some(u => u.cap != null) ? ['prop/capbase'] : [])];
      was.start.call(this, v);
      if (ks.length) this.first(ks);
      for (const k of ks) ART.get(k);
    },
    unit(u, still) {
      if (u.cap != null) this.first(['prop/capbase']);
      return was.unit.call(this, u, still);
    },
    rest(w) {
      was.rest.call(this, w);
      for (const u of w.units) {
        const v = this.V.get(u.id);
        if (v) v.tag = u.tag;
      }
      if (w.aim !== undefined) this.aim = w.aim;
      if (this.aim?.k === 'hold') this.riseTo = this.aim.n / this.aim.of;
    },
    thingKeys(p) {
      return p.k === 'winch' && this.obj?.k === 'hold' ? [WINCH[((Math.floor(this.wa / STEP) % 6) + 6) % 6], WINCH[0], 'prop/winch'] : was.thingKeys.call(this, p);
    },
    // ---------- what is put among the bodies ----------
    standing(L) {
      const n = L.length;
      was.standing.call(this, L);
      const put = (w, r, lay, key) => {
        if (r < -2.2 || r > ROWS + 0.4) return;
        w.y = r;
        w.lay = lay;
        w.key = key;
        L.push(w);
      };
      for (let i = 0; i < n; i++) {
        const v = L[i];
        if (v.cap == null || v.dead || v.leave || v.in < 0.4) continue;
        put(v.cb || (v.cb = { thing: 1, k: 'capbase', v }), v.Y + this.off, 0, v.Y + this.off - 49);
      }
      const o = this.obj;
      if (!o) return;
      if (o.k === 'strip') (o.D ??= o.at.map(p => ({ thing: 1, k: 'aimdeck', wy: p.y, c: p.c }))).forEach(d => put(d, d.wy + this.off, 0, d.wy + this.off - 49.5));
      if (o.k === 'hold') put((o.B ??= { thing: 1, k: 'aimbell', wy: -0.62, c: o.c }), -0.62 + this.off, 1, 98.6);
      for (const u of this.ups) put(u, u.wy + this.off, clamp(Math.floor(u.wy + this.off + 0.4), 0, ROWS - 1) + 1, 100 * (clamp(Math.floor(u.wy + this.off + 0.4), 0, ROWS - 1) + 1) + 60);
    },
    // a picture taken from above, laid on the ground: w squares wide and as deep
    groundPic(G, B, ks, y, c, w, o) {
      const r = y + this.off,
        a = this.geo.yr(Math.max(-3, r + 0.5 - w * 0.47)),
        b = this.geo.yr(r + 0.5 + w * 0.47),
        q = this.at(y, c),
        S = q.s * w * 1.03,
        far = clamp(1 - r / (ROWS - 1), 0, 1);
      return this.soulPut(G, B, ks, q.x, b, S, 0, { sy: (b - a) / (S * 0.72), haze: Math.min(0.7, 0.03 + far * far * 0.15 + (r < 0 ? 0.14 - r * 0.2 : 0)), ...o });
    },
    still(G, p, B) {
      if (p.k === 'capbase') {
        const v = p.v,
          hot = this.I.co?.cap === v.id || this.capT?.id === v.id ? 1 : 0;
        return this.groundPic(G, B, ['prop/capbase'], v.Y, v.X, 1.16 * (v.s || 1), { br: 1.15 + 0.5 * hot, a: Math.min(1, v.in * 1.5), rim: AMB, rimK: 0.5 * hot });
      }
      if (p.k === 'aimdeck') return this.groundPic(G, B, ['prop/deck'], p.wy, p.c, 1, { br: 1.45 });
      if (p.k === 'aimbell') {
        const q = this.at(p.wy, p.c),
          S = q.s * 1.75,
          sw = this.cm ? 0 : this.ring ? Math.sin(this.ring.t * 5.2) * 0.2 * Math.exp(-this.ring.t * 0.55) : this.spin ? Math.sin(this.t * 13) * 0.012 : Math.sin(this.t * 0.9) * 0.006;
        return this.soulPut(G, B, ['prop/bell'], q.x, q.y + q.s * 0.2, S, p.lay, { sink: Math.max(0.002, 0.7 * (1 - this.rise)), lean: sw, br: 0.95 + 0.4 * this.rise, lit: 0.45 + 0.5 * this.rise, rim: AMB, rimK: this.ring ? 1.2 * Math.exp(-this.ring.t) : 0.25 * this.rise, haze: 0.1 * (1 - this.rise), wet: 0.13 });
      }
      if (p.k === 'aimcrate') return p.t < 0 ? 0 : this.soulPut(G, B, ['prop/crate'], p.x, p.Y, p.S, p.lay, { lean: p.sw, br: 1.25, rim: AMB, rimK: 0.8, a: 1 });
      return was.still.call(this, G, p, B);
    },
    // ---------- light, chain and rope ----------
    shoreFx(dt) {
      was.shoreFx.call(this, dt);
      const X = this.FX,
        T = this.t,
        o = this.obj,
        st = this.I.aimT?.st;
      if (this.capT && (this.capT.t += dt) > 2.6) this.capT = null;
      if (!o) return;
      if (o.k === 'hold') {
        const s = this.spin;
        if (s) {
          const a = s.t;
          s.t += dt / s.d;
          const e = k => sm(0, 1, clamp(k, 0, 1));
          this.wa += (e(s.t) - e(a)) * s.by;
          this.rise = lerp(s.r0, s.r1, e(s.t));
          for (; s.c < s.t * 9; s.c++) sfx('block', { v: 0.32, rate: 1.7 + s.c * 0.05 }); /* the pawl, tooth by tooth */
          if (s.t >= 1) this.spin = null;
        } else this.rise += (this.riseTo - this.rise) * Math.min(1, dt * 3);
        if (this.ring) this.ring.t += dt;
        const w = this.at(o.y, o.c),
          b = this.at(-0.62, o.c),
          S = b.s * 1.75,
          go = s ? 1 : 0,
          by = b.y + b.s * 0.2,
          top = Math.min(by - S * 0.05, by - S * (0.8 - 0.7 * (1 - this.rise)));
        // the water the bell lies in, and the chain that runs to it
        X.spr(LG, A.GLOW, b.x, by, b.s * 3, b.s * 1, 0, [0.004, 0.02, 0.028], 1, 0.95, 1);
        if (!this.cm)
          for (let i = 0; i < 2; i++) {
            const k = (T * (0.3 + go) + i * 0.5) % 1;
            X.ring(LG, b.x, by, b.s * (0.5 + k * 0.7), COLD, Math.sin(k * 3.14) * (0.3 + 0.5 * go), 0.88, 0.03, 0.2, 0.36);
          }
        const q = this.chq || (this.chq = new Float32Array(24)),
          y0 = w.y - w.s * 0.3,
          sag = (go ? 0.02 : 0.12) * w.s;
        for (let i = 0; i < 12; i++) {
          const u = i / 11;
          q[i * 2] = lerp(w.x, b.x, u) + (go && !this.cm ? Math.sin(T * 50 + i * 2) * 1.1 : 0) + Math.sin(u * 3.14) * sag;
          q[i * 2 + 1] = lerp(y0, top, u);
        }
        /* a tarred cable, not a chain: chains are what they aim at you with */ X.strip(LG, q, () => w.s * 0.085, () => 1, [0.02, 0.014, 0.01], M.TENDRIL, -0.99, 0.2, 1);
        X.strip(LG, q, () => w.s * 0.05, () => 1, [0.34, 0.25, 0.15], M.TENDRIL, -0.95, 0.4, 0.1);
        const c = st === 'jam' ? RED : AMB,
          f = 0.9 + 0.1 * Math.sin(T * 2.2);
        if (this.aim) X.light(w.x, w.y - w.s * 0.5, w.s * (go ? 3.4 : 2.3), c, (go ? 1.3 : st === 'on' ? 0.95 : st === 'jam' ? 0.8 : 0.55) * f);
        X.light(b.x, by - S * 0.3, b.s * 2, LC.gold, 0.25 + 0.6 * this.rise);
        if (go && !this.cm) {
          if (Math.random() < dt * 26) X.sparks(w.x + rnd(-0.2, 0.2) * w.s, w.y - w.s * 0.5, 1, 170, LC.gold);
          if (Math.random() < dt * 16) X.spray(b.x + rnd(-0.5, 0.5) * b.s, by, 'wet', 0.5);
        }
      }
      if (o.k === 'strip') {
        const m = o.at.reduce((a, p) => ((p = this.at(p.y, p.c)), [a[0] + p.x / o.at.length, a[1] + p.y / o.at.length, p.s]), [0, 0, 0]);
        for (const p of o.at) {
          const q = this.at(p.y, p.c);
          X.light(q.x, q.y, q.s * 1.1, LC.gold, 0.3 + 0.07 * Math.sin(T * 2 + p.c));
        }
        if (this.aim) X.light(m[0], m[1], m[2] * 2.6, AMB, st === 'on' ? 0.8 : 0.45);
        for (const u of this.ups) {
          u.t += dt / (this.cm ? 0.7 : 1);
          if (u.t < 0) continue;
          const q = this.at(u.wy, u.c),
            up = Math.pow(clamp((u.t - 0.5) / 0.8, 0, 1), 1.9),
            out = eo(clamp(u.t / 0.4, 0, 1));
          u.S = q.s * 1.05;
          u.sw = this.cm ? 0 : Math.sin(u.t * 7) * 0.12 * (1 - up * 0.5);
          u.x = q.x + (this.cm ? 0 : Math.sin(u.t * 7) * q.s * 0.05) + q.s * 0.6 * out * u.dir;
          u.Y = q.y + q.s * 0.2 - out * q.s * 1.15 - up * (q.y + u.S);
          const r = u.r || (u.r = new Float32Array(6));
          r[0] = u.x;
          r[1] = -20;
          r[2] = u.x + u.sw * 20;
          r[3] = (u.Y - u.S * 0.7) / 2;
          r[4] = u.x + u.sw * u.S * 0.7;
          r[5] = u.Y - u.S * 0.68;
          if (r[5] > 0) X.strip(u.lay || LF, r, () => q.s * 0.03, () => 1, [0.62, 0.46, 0.27], M.TENDRIL, -0.95, 0.4, 0.1);
          X.light(u.x, u.Y - u.S * 0.4, q.s * 1.8, LC.gold, 0.9);
          if (!this.cm && Math.random() < dt * 14) X.spray(u.x + rnd(-0.2, 0.2) * u.S, u.Y, 'wet', 0.25);
        }
        this.ups = this.ups.filter(u => u.t < 1.35);
      }
      if (o.k === 'run' && this.aim) {
        const p = this.at(o.y, o.c),
          left = this.I.aimT?.left ?? this.aim.left ?? 9,
          hot = left <= 2;
        X.light(p.x, p.y - p.s * 0.8, p.s * 2.6, hot ? RED : LC.mint, hot ? 0.8 + 0.4 * Math.sin(T * 7) : 0.55);
        if (hot) X.ring(LG, p.x, p.y, p.s * (0.5 + 0.7 * ((T * 0.8) % 1)), RED, 0.9 * (1 - ((T * 0.8) % 1)), 0.88, 0.05, 0.3, 0.5);
        // a light runs along the way he means to go, so that it has a direction
        const W = this.I.aimT?.path;
        if (W?.length > 1 && !this.cm) {
          const k = ((T * 0.42) % 1) * (W.length - 1),
            i = Math.min(W.length - 2, k | 0),
            a = this.at(...W[i]),
            b = this.at(...W[i + 1]),
            x = lerp(a.x, b.x, k - i),
            y = lerp(a.y, b.y, k - i);
          X.light(x, y, p.s * 1.2, hot ? RED : AMB, 0.8);
          X.spr(LG, A.GLOW, x, y, p.s * 0.6, p.s * 0.34, 0, hot ? RED : AMB, 1.1, 1);
        }
      }
    },
    // ---------- the marks on the ground ----------
    aimPaint(x, I) {
      const o = this.obj,
        a = this.aim,
        t = I.aimT;
      if (!o || !a) return;
      const Q = PQ,
        T = this.top,
        on = y => y >= T && y < T + ROWS;
      if (o.k === 'run') {
        const W = t?.path || [],
          hot = t?.st === 'last' || (t && t.left <= 2),
          col = hot ? '255,122,88' : '243,181,97',
          mid = ([y, c]) => [(c + 0.5) * Q, (y - T + 0.5) * Q];
        x.fillStyle = `rgba(${col},.2)`;
        x.fillRect(o.c * Q + 4, (o.y - T) * Q + 4, Q - 8, Q - 8);
        x.lineWidth = 9;
        x.strokeStyle = `rgba(${col},.95)`;
        x.strokeRect(o.c * Q + 8, (o.y - T) * Q + 8, Q - 16, Q - 16);
        if (W.length < 2) return;
        x.lineCap = x.lineJoin = 'round';
        for (const [w, c] of [[24, 'rgba(12,7,3,.6)'], [12, `rgba(${col},.42)`]]) {
          x.lineWidth = w;
          x.strokeStyle = c;
          x.beginPath();
          W.forEach((p, i) => (i ? x.lineTo(...mid(p)) : x.moveTo(...mid(p))));
          x.stroke();
        }
        // one arrow for each square, which is one of his turns
        x.fillStyle = `rgb(${col})`;
        for (let i = 1; i < W.length; i++) {
          const [X, Y] = mid(W[i]),
            dy = W[i][0] - W[i - 1][0],
            dc = W[i][1] - W[i - 1][1];
          x.beginPath();
          x.moveTo(X + dc * 20, Y + dy * 20);
          x.lineTo(X - dc * 14 + dy * 20, Y - dy * 14 + dc * 20);
          x.lineTo(X - dc * 5, Y - dy * 5);
          x.lineTo(X - dc * 14 - dy * 20, Y - dy * 14 - dc * 20);
          x.fill();
        }
        return;
      }
      const L = o.k === 'hold' ? [-1, 0, 1].flatMap(i => [-1, 0, 1].map(j => [o.y + i, o.c + j])) : o.at.map(p => [p.y, p.c]),
        st = t?.st || 'off',
        n = this.shownN ?? a.n,
        of = t?.of || a.of,
        path = round(L, Q, T);
      x.save();
      x.beginPath();
      for (const [y, c] of L) if (on(y)) x.rect(c * Q, (y - T) * Q, Q, Q);
      x.clip();
      x.fillStyle = st === 'on' ? 'rgba(243,181,97,.2)' : 'rgba(224,169,90,.1)';
      x.fill();
      let len = 0;
      for (let i = 1; i < path.length; i++) len += Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]);
      const line = () => {
          x.beginPath();
          path.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p)));
        },
        seg = len / of,
        gap = Math.min(16, seg * 0.16),
        piece = (i, w, c, glow) => {
          x.setLineDash([seg - gap, len * 2]);
          x.lineDashOffset = -(i * seg + gap / 2);
          x.lineWidth = w;
          x.strokeStyle = c;
          x.shadowColor = c;
          x.shadowBlur = glow || 0;
          line();
          x.stroke();
          x.shadowBlur = 0;
        };
      x.lineCap = 'butt';
      x.lineJoin = 'miter';
      x.setLineDash([]);
      x.lineWidth = 42; /* half of every width lies outside and is cut away */
      x.strokeStyle = 'rgba(9,6,3,.72)';
      line();
      x.stroke();
      for (let i = 0; i < of; i++) {
        const done = i < n,
          next = i === n;
        piece(i, 32, done ? '#e88f24' : st === 'jam' ? '#3a3f3e' : '#5b472b');
        if (done) piece(i, 15, '#ffc35c', 20);
        else if (next && st === 'on') piece(i, 13, '#f3b561', 12);
      }
      x.restore();
      // whoever stops it: marks round his feet. Never red: red ground is ground where you are hurt, and nothing else
      if (st === 'jam')
        for (const id of t.ids) {
          const v = this.V.get(id);
          if (!v || !on(v.y)) continue;
          const X = v.X * Q,
            Y = (v.Y - T) * Q;
          x.lineWidth = 8;
          x.strokeStyle = '#ffb27a';
          x.lineCap = 'round';
          x.beginPath();
          for (const [a, b, c, d] of [[16, 16, 38, 38], [Q - 16, 16, Q - 38, 38], [16, Q - 16, 38, Q - 38], [Q - 16, Q - 16, Q - 38, Q - 38]]) {
            x.moveTo(X + a, Y + b);
            x.lineTo(X + c, Y + d);
          }
          x.stroke();
        }
    },
    // ---------- words on the board ----------
    // where the words of the winch, the wreck or the boat lie: on the thing itself, where nobody can stand
    aimBox(x, z) {
      const t = this.I.aimT,
        o = this.obj;
      if (!t?.tag || !o || !this.aim) return [];
      /* on the wreck: written on one of its own squares, the nearest to you where nobody stands, in two short lines so that it reaches over no other. While Move is open the squares tell their figures there */
      if (o.k === 'strip') return this.wreckTag(x, t.tag, z);
      const p = o;
      if (p.y < this.top || p.y >= this.top + ROWS) return [];
      const q = this.at(p.y, p.c),
        f = 13 * z;
      x.font = `700 ${f}px ${FN}`;
      const w = x.measureText(t.tag).width + 14 * z,
        h = 19 * z,
        cx = clamp(q.x, this.R.x + w / 2 + 2, this.R.x + this.R.w - w / 2 - 2),
        /* on its base, or on its head if somebody stands before it */ front = o.k === 'hold' && [...this.V.values()].some(v => !v.dead && !v.leave && v.c <= o.c && v.c + v.w > o.c && v.y > o.y && v.y <= o.y + 1),
        cy = o.k === 'hold' ? q.y + (front ? -1.12 : 0.1) * q.s : q.y;
      return [{ x0: cx - w / 2, x1: cx + w / 2, y0: cy - h / 2, y1: cy + h / 2, f, aim: 1 }];
    },
    wreckTag(x, s, z) {
      if (this.I.free) return [];
      const m = this.hero,
        L = this.obj.at.filter(p => p.y >= this.top && p.y < this.top + ROWS && ![...this.V.values()].some(v => !v.dead && !v.leave && p.y >= v.y && p.y < v.y + v.h && p.c >= v.c && p.c < v.c + v.w)),
        p = L.sort((a, b) => (m ? Math.hypot(a.y - m.y, a.c - m.c) - Math.hypot(b.y - m.y, b.c - m.c) : 0) || b.y - a.y)[0];
      if (!p) return [];
      const q = this.at(p.y, p.c),
        W = s.split(' '),
        L2 = [W[0], W.slice(1).join(' ')];
      let f = 13 * z;
      x.font = `700 ${f}px ${FN}`;
      const w0 = Math.max(...L2.map(t => x.measureText(t).width)) + 8 * z,
        k = Math.min(1, (q.s * 0.94) / w0),
        w = w0 * k,
        h = Math.min(q.s * 0.8, 30 * z * k);
      f *= k;
      return [{ x0: q.x - w / 2, x1: q.x + w / 2, y0: q.y - h / 2, y1: q.y + h / 2, f, aim: 1, L: L2, at: [p.y, p.c] }];
    },
    plate(x, b, s, [bg, edge, ink], f) {
      x.fillStyle = bg;
      x.strokeStyle = edge;
      x.lineWidth = 1.6;
      x.beginPath();
      x.roundRect(b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0, 4);
      x.fill();
      x.stroke();
      x.font = `700 ${f}px ${FN}`;
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.fillStyle = ink;
      const mx = (b.x0 + b.x1) / 2,
        my = (b.y0 + b.y1) / 2 + 0.8;
      b.L ? b.L.forEach((t, i) => x.fillText(t, mx, my + (i - 0.5) * f * 1.02)) : x.fillText(s, mx, my);
      x.textBaseline = 'alphabetic';
    },
    // is the plaque "Captain" there: while his company wakes, while he or his order is touched, and otherwise only where no plate hangs near him. The pennant says it all the time
    tagOn(v) {
      if (!v.tag) return false;
      const I = this.I,
        id = v.id;
      if (v.cap == null || I.look === id || I.co?.cap === id || this.capT?.id === id) return true;
      const near = u => u && !u.dead && !u.leave && Math.hypot(u.X - v.X, u.Y - v.Y) < 2.1;
      for (const [k, s] of I.sign || []) if ((s.to || s.m) && near(this.V.get(k))) return false;
      return !(I.mine && near(this.hero));
    },
    // a name plate on the edge of his base, over his life
    tagBox(x, v, z) {
      const b = was.barBox.call(this, v, z),
        p = this.at(v.Y, v.X),
        f = 11.5 * z;
      x.font = `700 ${f}px ${FN}`;
      const w = x.measureText(v.tag).width + 9 * z,
        h = 14.5 * z,
        y = p.y + p.s * 0.23 - 2;
      return { x0: p.x - w / 2, x1: p.x + w / 2, y0: y - h, y1: y, f, b };
    },
    bar(x, v) {
      was.bar.call(this, x, v);
      if (v.dead || v.leave || v.in < 0.5 || !this.tagOn(v)) return;
      const b = this.tagBox(x, v, this.big_());
      x.globalAlpha = Math.min(1, v.in * 1.5);
      this.plate(x, b, v.tag, SAY.on, b.f);
      x.globalAlpha = 1;
    },
    barBox(v, z) {
      const b = was.barBox.call(this, v, z);
      if (!this.tagOn(v)) return b;
      const t = this.tagBox(this.x, v, z);
      return { ...b, x0: Math.min(b.x0, t.x0), x1: Math.max(b.x1, t.x1), y0: Math.min(b.y0, t.y0) };
    },
    text(dt) {
      was.text.call(this, dt);
      if (this.open) return;
      const x = this.x,
        d = this.d,
        V = this.g?.view;
      x.setTransform(d, 0, 0, d, 0, 0);
      if (V) x.setTransform(d * V.z, 0, 0, d * V.z, d * (V.x + V.sx - V.x * V.z), d * (V.y + V.sy - V.y * V.z));
      if (!this.busy()) for (const b of this.aimBox(x, this.big_())) this.plate(x, b, this.I.aimT.tag, SAY[this.I.aimT.st] || SAY.off, b.f);
      // whom his order helps: the sign from his pennant on a stud beside the life of each of them. While he or his order is touched, and for a moment when they wake, the nearest first
      const co = this.I.co || this.capT,
        c = co && this.V.get(co.cap ?? co.id),
        z = this.big_();
      if (c && !c.dead && c.cap)
        for (const id of co.ids || []) {
          const v = this.V.get(id);
          if (!v || v === c || v.dead || v.leave || v.in < 0.5) continue;
          const k = this.I.co ? 1 : clamp((co.t - Math.hypot(v.X - c.X, v.Y - c.Y) * 0.09) * 5, 0, 1) * clamp((2.6 - co.t) * 2.5, 0, 1);
          if (k <= 0) continue;
          const b = was.barBox.call(this, v, z),
            r = 9.5 * z * (1 + 0.5 * (1 - k)),
            X = b.x0 - 8 * z,
            Y = this.at(v.Y, v.X).y + this.at(v.Y, v.X).s * (v.boss ? 0.36 : 0.23) + 3 * z;
          x.globalAlpha = k;
          this.stud(x, 'cab_out', X, Y, r * 2.4);
          x.save();
          x.translate(X - r * 0.62, Y - r * 0.62);
          x.scale((r * 1.24) / 64, (r * 1.24) / 64);
          x.fillStyle = '#ffdf9e';
          x.fill(sgp(c.cap), 'evenodd');
          x.restore();
          x.globalAlpha = 1;
        }
      x.setTransform(d, 0, 0, d, 0, 0);
    },
    // ---------- what happens ----------
    run(e) {
      const X = this.FX,
        g = this.g,
        o = this.obj,
        more = w => (this.wait += (this.cm ? w * 0.6 : w) * this.pc);
      if (e.t === 'wake' && e.cap && !e.boss) {
        const c = this.V.get(e.cap);
        if (c) {
          this.capT = { id: e.cap, ids: e.ids, t: 0 };
          if (g) {
            const p = this.foot(c);
            for (const i of [0, 1]) X.ev(0.9, k => X.ring(LG, p.x, p.y, p.s * (0.5 + eo(k) * 2.6), AMB, (1 - k) * 1.1, 0.9, 0.05, 0.3, 0.7), 0.1 + i * 0.22);
            X.lum(p.x, p.y - p.S * 0.3, p.s * 3, AMB, 1.2, 1.1);
          }
        }
      }
      if (e.t === 'aim' && o && this.aim) {
        const last = e.n >= e.of,
          p = o.k === 'hold' ? this.at(o.y, o.c) : this.meAt();
        this.aim.n = e.n;
        const counted = () => {
          this.paint(this.I);
          this.on({ t: 'counted', n: e.n }); /* the plate at the top lights its notch at the same moment */
          const q = this.pop(p.x, p.y - p.s * (o.k === 'hold' ? 1.5 : 1.9), e.n <= e.of ? `${e.n} of ${e.of}` : 'One more', '#ffd98a', 28);
          q.vx = 0;
          q.d = 1.5;
        };
        if (o.k === 'hold') {
          const d = this.cm ? 0.6 : 1.15;
          this.spin = { t: 0, d, by: (this.cm ? 1 : 2.6) * Math.PI, r0: this.rise, r1: e.n / e.of, c: 0 };
          this.riseTo = e.n / e.of;
          sfx('a_chain', { v: 2.4, rate: 0.72 });
          sfx('a_creak', { v: 1.4, rate: 0.7 + e.n * 0.04 });
          this.kick(5);
          X.after(d * 0.92, () => {
            const w = this.at(o.y, o.c);
            counted();
            sfx('stagger', { v: 0.8, rate: 0.6 });
            sfx('a_chime', { v: 0.8, rate: 0.7 + e.n * 0.09 });
            this.kick(last ? 14 : 8);
            if (!g) return;
            X.shock(w.x, w.y, w.s * 2.6, LC.gold, 0.6, 1, 0.07, this.cm ? 0 : 0.5);
            X.lum(w.x, w.y - w.s * 0.5, w.s * 4, AMB, 1.2, 0.6);
            const b = this.at(-0.62, o.c);
            for (let i = 0; i < 4; i++) X.spray(b.x + rnd(-0.6, 0.6) * b.s, b.y, 'wet', 0.8);
          });
          more(d * 1000 + (last ? 150 : 330));
        } else if (o.k === 'strip') {
          const m = this.hero || { y: o.at[0].y, c: o.at[0].c };
          this.ups.push({ thing: 1, k: 'aimcrate', wy: m.y, c: m.c, t: -0.12, dir: m.c > COLS / 2 ? -1 : 1, x: p.x, Y: p.y, S: p.s, sw: 0 });
          sfx('a_creak', { v: 1.4, rate: 0.8 });
          sfx('stagger', { v: 0.9, rate: 0.8 });
          this.kick(7);
          if (g) {
            X.puffs(p.x, p.y, 5, 110, p.s * 0.45, [0.42, 0.36, 0.28], 0.55);
            X.chunks(p.x, p.y, 8, 300, [8, 9, 10], p.s * 0.22);
            for (let i = 0; i < 5; i++) X.after(0.1 + i * 0.03, () => X.spray(p.x + rnd(-0.35, 0.35) * p.s, p.y, 'wet', 0.9));
            X.shock(p.x, p.y, p.s * 1.9, LC.gold, 0.55, 1, 0.07, this.cm ? 0 : 0.4);
          }
          X.after(0.5, () => sfx('a_chain', { v: 1.6, rate: 1.1 }));
          X.after(0.62, () => {
            counted();
            sfx('a_chime', { v: 0.8, rate: 0.7 + Math.min(e.n, 8) * 0.08 });
          });
          more(1150);
        }
      }
      if (e.t === 'over' && o && this.aim) {
        if (e.how === 'won' && o.k === 'hold') {
          this.ring = { t: 0 };
          this.big('The bell is up', '#ffd98a', 'The winch is wound, and the shore falls quiet', 1);
          const b = this.at(-0.62, o.c),
            w = this.at(4, o.c);
          for (let i = 0; i < 3; i++)
            X.after(0.05 + i * 0.6, () => {
              sfx('a_bell', { v: 1.5 - i * 0.35, rate: 0.5 });
              if (g) X.ev(1.1, k => X.ring(LG, b.x, b.y, w.s * (0.5 + eo(k) * 8), AMB, (1 - k) * (1.1 - i * 0.3), 0.92, 0.03, 0.3, 0.7));
              if (g) X.lum(b.x, b.y - b.s * 0.5, b.s * 7, LC.gold, 1.2 - i * 0.3, 0.8);
              this.kick(6 - i * 2);
            });
          more(900);
        } else if (e.how === 'won') this.big(o.k === 'strip' ? 'The wreck is stripped' : 'He never reached his boat', '#ffd98a', o.k === 'strip' ? `${this.aim.n} crates up the rope` : 'What he carried is yours', 1);
        else if (e.how === 'away') {
          this.big('He got away', '#ff9a82', 'His boat has gone, and what he carried with it', 1);
          const p = this.at(o.y, o.c);
          sfx('a_bell', { v: 1, rate: 0.6 });
          if (g) for (let i = 0; i < 6; i++) X.after(i * 0.07, () => X.spray(p.x + rnd(-0.5, 0.5) * p.s, p.y, 'wet', 0.9));
          more(700);
        }
      }
      return was.run.call(this, e);
    }
  });
}
// ================= 13.0: what flies over the board. One rule for all of it =================
// Whoever something happens to has ONE place for it, over his head. In it stands one figure, large: blows on him add up in it, so that it ends where the card said it would. Under it one line, small: the one or two words that weigh most (RANK), the rest is not said.
// What a wedge, a shield or a life bar shows by itself gets no words at all. No place lies on another, on a life, on a plate or on a banner: it moves aside, then goes without its line, then smaller, then waits. tests/crowd.py measures it.
// Over the calm board the same for the figures of the card you hold (weighLay, weighed), and the thread of a plate that had to move (tether).
{
  const P = Field.prototype,
    RANK = s => (/^(Goes down|Still standing|Rush|drown|falls|frozen|calls|held down)/.test(s) ? 6 : /blocked|held back/.test(s) ? 5 : /behind|crash|shell|breaks|heavy|nobody|misses|shakes|turns|gone|closes/.test(s) ? 4 : 3),
    lap = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0,
    over = (a, b) => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0)),
    LINE = 14,
    // from the place itself outwards: over it, at its sides, down along him
    ROUND = [[0, 0]];
  for (const r of [0.25, 0.45, 0.7, 1, 1.35, 1.75, 2.2]) for (const [a, b] of [[0, -1], [-0.8, -0.5], [0.8, -0.5], [-1, 0], [1, 0], [-1, 0.6], [1, 0.6], [-0.6, 1.1], [0.6, 1.1]]) ROUND.push([a * r, b * r]);
  Object.assign(P, {
    // the top of somebody's head
    top_(v) {
      const o = this.place(v);
      return { x: o.p.x, y: o.y - o.S * (LOW[v.ty] ? 0.74 : v.boss ? 0.86 : 0.93), S: o.S };
    },
    // his place, there already or new. at: a place on the ground instead of a body
    slot_(v, at) {
      let n = v && this.N.find(o => o.v === v.id && o.t < o.d * 0.92);
      if (n) return n;
      if (this.N.length > 24) this.N.shift();
      const a = at || this.top_(v);
      n = { v: v ? v.id : null, me: v?.me, x: a.x, y: a.y, S: a.S || this.geo.cw, fig: null, bl: 0, W: new Map(), M: new Map(), st: 'phys', z: 0, wz: 0, t: 0, n: 0, d: 1.05, crit: 0, wt: 0 };
      this.N.push(n);
      return n;
    },
    // s: a figure (it is added to what stands there) or words; sub: words for the line under it
    tell(v, s, st, z, sub) {
      const m = /^([-+]?)(\d+)$/.exec(s || ''),
        k = m && (m[1] === '+' ? 'h' : 'd'),
        big = this.big_();
      let n = this.slot_(v);
      if (k && n.fig && n.fig.k !== k) {
        /* life given after life taken is another matter: it comes when the first has been read */ if (n.t < 0.4) return (n.next ||= []).push([v, s, st, z, sub]), n;
        this.N.splice(this.N.indexOf(n), 1);
        n = this.slot_(v);
      }
      if (k) {
        n.fig ||= { k, sg: m[1], v: 0 };
        n.fig.v += +m[2];
        n.z = Math.max(n.z, Math.round(z * big));
        n.st = st;
      } else if (s) {
        n.W.set(s, RANK(s));
        if (!n.wz || RANK(s) >= n.wr) (n.wz = Math.round(z * big)), (n.wr = RANK(s)), (n.ws = st);
      }
      if (sub) n.W.set(sub, RANK(sub));
      n.t = 0;
      n.n++;
      n.d = Math.max(1.05, n.d);
      n.txt = null;
      return n;
    },
    // what Guard has taken of it
    kept_(v, g) {
      const n = this.slot_(v);
      n.bl += g;
      n.t = 0;
      n.n++;
      n.txt = null;
      return n;
    },
    // a word laid on him: the lights under his life show it, so it is said only if there is nothing else to say
    lays_(v, k, c) {
      const n = this.slot_(v);
      n.M.set(k, (n.M.get(k) || 0) + c);
      n.t = Math.min(n.t, 0.2);
      n.txt = null;
    },
    pop(x, y, s, st, z) {
      const n = this.slot_(null, { x, y });
      n.W.set(s, 6);
      n.wz = Math.round(z * this.big_());
      n.ws = st;
      return n;
    },
    // what stands there now: the figure or the weightiest word large, one line under it
    word_(n) {
      if (n.txt) return n.txt;
      const big = this.big_(),
        W = [...n.W].sort((a, b) => b[1] - a[1]),
        who = W.filter(w => w[1] === 2).length > 1, /* by several: then nobody is named */
        L = W.filter(w => w[1] !== 2 || !who).map(w => w[0]);
      let main, st, z;
      if (n.fig) {
        main = n.fig.sg + n.fig.v;
        st = n.st;
        z = n.z;
        if (n.bl) L.unshift(`${n.bl} blocked`);
      } else if (n.bl) {
        main = String(n.bl);
        st = KC.guard;
        z = Math.round((n.me ? 22 : 18) * big);
        L.unshift('blocked');
      } else if (L.length) {
        main = L.shift();
        st = n.ws || '#e9dcc0';
        z = n.wz || Math.round(15 * big);
      }
      const M = [...n.M].slice(0, 2).map(([k, c]) => (c ? c + ' ' : '') + WN[k]);
      if (!main) {
        if (!M.length) return (n.txt = {});
        main = M.join(', ');
        st = KC[[...n.M.keys()][0]];
        z = Math.round(LINE * big);
      }
      const x = this.x,
        lz = Math.round(LINE * Math.min(1.2, big)),
        most = Math.max(118 * big, 2.3 * this.geo.cw);
      x.font = `600 ${lz}px ${FN}`;
      let line = '';
      for (const s of L.slice(0, 2)) if (!line) line = s;
        else if (x.measureText(line + ', ' + s).width <= most) line += ', ' + s;
      const lw = line ? x.measureText(line).width : 0;
      x.font = `800 ${z}px ${FN}`;
      return (n.txt = { main, st, z, line, lz, lw, dg: /^[-\d]+$/.test(main), w: x.measureText(main).width });
    },
    // everything a word may not lie on, as it is in this picture
    walls_() {
      const z = this.big_(),
        s = this.sl,
        o = [];
      if (!this.busy() && s && s.I === this.I) o.push(...s.hard.filter(b => !b.body), ...s.L);
      else {
        for (const v of this.V.values()) {
          if (v.dead || v.leave || !(v.in > 0.4) || v.ty === 'keg' || (v.slk > 0.5 && !v.boss && !v.tag)) continue;
          o.push(this.barBox(v, z));
          if (v.cap != null && v.px != null) o.push({ x0: v.px - v.pS * 0.15, x1: v.px + v.pS * 0.15, y0: v.py - v.pS * 0.15, y1: v.py + v.pS * 0.15 });
        }
        o.push(...this.aimBox(this.x, z));
      }
      for (const b of [this.B, this.co]) if (b?.box) o.push(b.box);
      return o;
    },
    // where it goes: gives back the box, or null
    fit_(n, w, h, H, S) {
      const R = this.R,
        top = R.y + (R.y > 8 ? -2 : 4);
      let best = null;
      for (const [a, b] of ROUND) {
        const cx = clamp(n.x + a * (w / 2 + n.S * 0.3), R.x + w / 2 + 2, R.x + R.w - w / 2 - 2),
          y0 = clamp(n.y - h - 2 + b * n.S * 0.55, top, R.y + R.h - h),
          q = { x0: cx - w / 2, x1: cx + w / 2, y0, y1: y0 + h };
        if (H.some(o => o !== n.box && lap(q, o))) continue;
        let c = Math.hypot(cx - n.x, y0 + h + 2 - n.y) * 2;
        for (const o of S) c += over(q, o) * (o.id === n.v ? 0.12 : o.me ? 0.7 : 0.3);
        if (!best || c < best.c) best = { c, ...q };
      }
      return best;
    },
    nums(x, dt) {
      this.words_(x, dt);
      if (!this.N.length) return;
      const H = this.walls_(),
        B = [...this.V.values()].filter(v => !v.dead && !v.leave && v.o?.p).map(v => ({ id: v.id, me: v.me, x0: v.o.p.x - v.o.S * 0.22, x1: v.o.p.x + v.o.S * 0.22, y0: v.o.y - v.o.S * 0.86, y1: v.o.y }));
      // who is spoken of longest keeps his place, whoever comes later finds another
      const L = this.N.slice();
      for (const n of L) {
        const T = this.word_(n);
        if (!T.main || n.t > n.d) continue;
        if (n.me && this.thr && (n.fig || n.bl)) n.t = Math.min(n.t, n.d * 0.55);
        if (n.next && n.t > 0.42) {
          const q = n.next;
          this.N.splice(this.N.indexOf(n), 1);
          for (const a of q) this.tell(...a);
          continue;
        }
        const others = L.filter(o => o !== n && o.box && o.t <= o.d && this.N.includes(o)).map(o => o.box),
          W = [...H, ...others],
          pad = 4;
        let ok = n.box && n.of === T && !W.some(o => lap(n.box, o));
        if (!ok) {
          n.box = null;
          for (const [f, line] of [[1, 1], [1, 0], [0.76, 0]]) {
            if (line && !T.line) continue;
            const z = T.z * f,
              w = Math.max(T.w * f * 1.06, line ? T.lw : 0) + pad * 2,
              h = z * 0.84 + (line ? T.lz * 1.12 : 0) + pad,
              q = this.fit_(n, w, h, W, B);
            if (!q) continue;
            Object.assign(n, { box: q, f, line, of: T });
            break;
          }
        }
        if (!n.box) {
          /* no room anywhere: it waits for some, and not for ever */ if ((n.wt += dt) > 1.2) n.t = n.d + 1;
          continue;
        }
        n.t += dt;
        const q = n.t / n.d,
          { box } = n,
          X = (box.x0 + box.x1) / 2,
          z = T.z * n.f,
          Y = box.y0 + pad / 2,
          s = n.f * (this.cm ? 1 : n.t < 0.12 ? lerp(1.2, 1, eo(n.t / 0.12)) : 1), /* it leaps upwards, away from its line */
          up = (s / n.f - 1) * z * 0.42;
        x.globalAlpha = q > 0.74 ? Math.max(0, (1 - q) / 0.26) : 1;
        // set by its middle, so that it leaps where it stands
        if (T.dg) {
          const g = Glyph.strip(T.st, T.z);
          Glyph.stamp(x, g, T.main, Glyph.width(g, T.main), X, Y - up + z * 0.42 - (g.p + T.z * 0.5) * s, s);
        } else {
          const g = Glyph.get(T.main, T.st, T.z);
          x.drawImage(g.cv, X - (g.w * s) / 2, Y - up + z * 0.42 - (T.z * 0.92) * s, g.w * s, g.h * s);
        }
        if (n.line) {
          const u = Glyph.get(T.line, '#e9dcc0', T.lz, 600);
          x.drawImage(u.cv, X - u.w / 2, Y + z * 0.84 + T.lz * 0.5 - T.lz * 0.86, u.w, u.h);
        }
      }
      x.globalAlpha = 1;
      this.N = this.N.filter(n => n.t < n.d);
    },
    // a wedge that has been knocked out from under him flies
    wedges(x, v, at, r) {
      if (!v.fk) return;
      v.fk = v.fk.filter(([i, t]) => {
        const k = (this.t - t) / 0.75;
        if (k >= 1) return false;
        const [X, Y] = at(i),
          d = i & 1 ? 1 : -1;
        x.save();
        x.globalAlpha = Math.min(1, (1 - k) * 2);
        x.translate(X + d * k * r * 7, Y - Math.sin(k * 2.4) * r * 5 + k * k * r * 7);
        x.rotate(d * k * 5);
        const s = r * (3.4 - k);
        if (!this.stud(x, 'peg', 0, 0, s)) {
          x.fillStyle = '#e8b25c';
          x.fillRect(-s / 4, -s / 2, s / 2, s);
        }
        x.restore();
        return true;
      });
    },
    // ---------- banners and names: they never lie over anybody once you may act ----------
    // called once a picture, before anything is written
    words_(x, dt) {
      for (const b of [this.B, this.co]) {
        if (!b?.box) continue;
        if (this.busy()) {
          b.q0 = null;
          continue;
        }
        b.q0 ??= b.t;
        const s = this.sl,
          D = s && s.I === this.I ? s.L.concat(s.pv ? [...s.pv.values()] : []) : [];
        if (D.some(q => lap(q, b.box))) b.gone = 1;
        b.d = Math.min(b.d, b.q0 + (b.over ? 0.35 : 1.1));
      }
    },
    banner(x) {
      const b = this.B,
        W = Math.min(this.W, this.R.w + 16),
        H = this.H,
        MX = this.R.x + this.R.w / 2; /* over the board, not under the cards beside it */
      b.t += this.rdt;
      const a = b.gone ? 0 : Math.min(1, b.t * 4, (b.d - b.t) * 2.4);
      if (a <= 0 && b.t > 0.1) {
        this.B = null;
        if (this.BQ?.length) this.big(...this.BQ.shift());
        return;
      }
      const hero = b.k > 1,
        bs = b.k === 2 && this.hero;
      let z = Math.min(hero ? 36 : 27, W * (hero ? 0.086 : 0.066));
      x.font = `700 ${z}px ${FG}`;
      const w0 = x.measureText(b.s).width;
      if (w0 > W * 0.86) z *= (W * 0.86) / w0;
      z = Math.round(z);
      x.font = `500 14px ${FN}`;
      const sw = b.sub ? Math.min(W * 0.92, x.measureText(b.sub).width) : 0,
        w = Math.max(Math.min(w0, W * 0.86), sw) + 10,
        hh = z * 1.15 + (b.sub ? 20 : 4),
        /* where nobody stands */ y = (b.y ??= bs ? Math.min(H * 0.6, this.head(this.hero).y - this.hero.o.S * 0.95 - 30) : this.free_(MX, w / 0.84, hh, b) + z),
        e = eo(Math.min(1, b.t * 2.2)),
        g = Glyph.get(b.s, b.c, z, 700, FG);
      b.box = { x0: MX - w / 2, x1: MX + w / 2, y0: y - z, y1: y - z + hh + 9 };
      this.soft(x, MX, y + hh / 2 - z * 0.7, Math.min(W * 0.62, 420), hh * 1.15, 0.86 * a);
      x.globalAlpha = a;
      const s = 1 + (1 - e) * 0.16;
      x.drawImage(g.cv, MX - (g.w * s) / 2, y - g.h * s * 0.74 + z * 0.06, g.w * s, g.h * s);
      if (b.sub) {
        x.globalAlpha = a * clamp((b.t - 0.18) * 5, 0, 1);
        x.font = `500 14px ${FN}`;
        x.fillStyle = '#e9dcc0';
        x.fillText(b.sub, MX, y + z * 0.28 + 12, W * 0.92);
      }
      x.globalAlpha = 1;
    },
    // ---------- over the calm board ----------
    // where everything over the heads goes, worked out once for as long as nothing has moved
    laidOut(x) {
      let at = 0;
      for (const v of this.V.values()) at += v.X * 31 + v.Y * 7 + (v.in > 0.4 && !v.dead && !v.leave ? 1e3 : 0);
      at += this.capT ? 1e4 : 0; /* the captain's plaque is there while they wake */
      const s = this.sl;
      if (s && s.I === this.I && s.z === this.big_() && s.cw === this.geo.cw && Math.abs(s.cy - this.cy) < 0.01 && Math.abs(s.at - at) < 0.02) return s;
      const D = this.signLay(x);
      D.at = at;
      return D;
    },
    // a short thread from a plate that had to move to whose it is, and a stud where it is made fast
    tether(x, x0, y0, x1, y1, z, col) {
      x.lineCap = 'round';
      for (const [w, c] of [[4.2 * z, 'rgba(6,8,9,.75)'], [1.6 * z, col]]) {
        x.lineWidth = w;
        x.strokeStyle = c;
        x.beginPath();
        x.moveTo(x0, y0);
        x.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + 3 * z, x1, y1);
        x.stroke();
      }
      if (!this.stud(x, 'float', x1, y1, 8 * z)) {
        x.beginPath();
        x.arc(x1, y1, 2.6 * z, 0, 7);
        x.fillStyle = col;
        x.fill();
      }
    },
    // the near half of the rim of your own square, before your feet and over your lamp: pale where nothing gets through, red on dark where it does. The far half lies on the ground (paint, 6_ten.js)
    ownRim(x) {
      const g = this.I.ground,
        m = this.hero,
        q = g?.ok && m && !g.after && g.L.find(q => q.own);
      if (!q?.k || q.y !== m.y || q.c !== m.c) return;
      const G = this.geo,
        r = q.y + this.off,
        c = q.c - this.cx,
        at = (a, b) => [G.xr(c + a, r + b), G.yr(r + b)],
        z = this.big_(),
        bad = q.k !== 'safe';
      x.lineCap = x.lineJoin = 'round';
      for (const [w, col] of bad ? [[6.5, 'rgba(18,2,3,.9)'], [2.8, '#ff5638']] : [[5, 'rgba(8,12,12,.55)'], [2.4, '#fff3d2']]) {
        x.lineWidth = w * z;
        x.strokeStyle = col;
        x.beginPath();
        [at(0.05, 0.42), at(0.05, 0.94), at(0.95, 0.94), at(0.95, 0.42)].forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p)));
        x.stroke();
      }
    },
    // moved aside: a thread to whose it is. Under the life bars and shields, so that it strikes no figure out
    tethers(x) {
      if (!this.I.sign?.size && !this.I.mine) return;
      for (const q of this.laidOut(x).L)
        if (q.b && Math.hypot(q.cx - q.u.t.x, q.cy + q.b.h / 2 - q.u.t.y) > 16 * q.b.z) this.toHim(x, q, q.u.v, q.b.z, q.u.s.to === 'me' && !q.u.s.kept ? '#ff9a72' : q.u.s.miss || q.u.s.good ? '#8fd3cb' : '#d3a660');
    },
    // from a plate, q, to somebody: made fast on the side of him that is nearest
    toHim(x, q, v, z, col) {
      const o = this.place(v),
        t = this.top_(v),
        w = o.S * (v.boss ? 0.26 : 0.15),
        mx = (q.x0 + q.x1) / 2,
        X = clamp(mx, t.x - w, t.x + w),
        Y = clamp((q.y0 + q.y1) / 2, t.y + t.S * 0.07, t.y + t.S * 0.34),
        a = clamp(X, q.x0 + 5, q.x1 - 5),
        b = clamp(Y, q.y0 + 3, q.y1 - 3);
      if (Math.hypot(a - X, b - Y) > 7 * z) this.tether(x, a, b, X, Y, z, col);
    },
    // what the card you hold would do to each of them: a figure over his head, and under it, in one box with it, why it counts more. Nearest to you first
    weighLay(x, W, z, hard, soft) {
      const T = { asleep: 'asleep', jump: 'jump' },
        told = new Set(),
        out = new Map(),
        R = this.R,
        h = this.hero,
        far = u => (this.I.look === u.v.id ? -1 : h ? Math.hypot(u.v.X - h.X, u.v.Y - h.Y) : 0);
      W.sort((a, b) => far(a) - far(b));
      for (const { v, pv, t } of W) {
        const keg = v.ty === 'keg',
          kind = pv.dead || keg ? 'skull' : pv.g > 0 ? 'g' : 'd',
          s = kind === 'g' ? '+' + pv.g : (pv.d < 0 ? '+' : '-') + Math.abs(pv.d),
          fs = Math.round((kind === 'g' ? 19 : W.length > 3 ? 18 : 23) * z);
        x.font = `700 ${fs}px ${FG}`;
        const w0 = kind === 'skull' ? 28 * z : x.measureText(s).width + (kind === 'g' ? 20 * z : 0),
          h0 = kind === 'skull' ? 28 * z : fs * 0.86;
        x.font = `700 ${Math.round(12.5 * z)}px ${FN}`;
        let best = null;
        const w1 = T[pv.xw] || 'from behind',
          V = pv.x && !keg ? [...(told.has(w1) ? [] : [`${w1} \u00d7${pv.x}`]), `\u00d7${pv.x}`, ''] : [''];
        V.forEach((n, i) => {
          const wn = n ? x.measureText(n).width : 0,
            w = Math.max(w0, wn) + 6,
            H = h0 + (n ? 14 * z : 0) + 4;
          for (const [a, b] of ROUND) {
            const cx = clamp(t.x + a * (w / 2 + t.S * 0.22), R.x + w / 2 + 2, R.x + R.w - w / 2 - 2),
              y0 = Math.max(R.y - (R.y > 8 ? 4 : -2), t.y - H + b * t.S * 0.5),
              q = { x0: cx - w / 2, x1: cx + w / 2, y0, y1: y0 + H };
            let c = i * 70 + Math.hypot(cx - t.x, y0 + H - t.y) * 2.4;
            for (const o of hard) if (lap(q, o)) c += 3000 + over(q, o) * 8;
            for (const o of soft) c += over(q, o) * (o.id === v.id ? 0.1 : 0.5);
            const d0 = Math.hypot(cx - t.x, y0 + H - t.y);
            for (const o of W) if (o.v !== v && Math.hypot(cx - o.t.x, y0 + H - o.t.y) < d0) c += 260;
            if (!best || c < best.c) best = { c, ...q, cx, n, s, fs, kind, h0, z, far: d0 > 20 * z, v, t, pv, keg };
          }
        });
        if (best.n && best.n[0] !== '\u00d7') told.add(w1);
        out.set(v.id, best);
        hard.push(best);
      }
      return out;
    },
    weighed(x) {
      const D = this.laidOut(x).pv;
      for (const q of D.values()) {
        if (q.keg) continue; /* 6_mob.js: it burns */
        const { cx, z, pv } = q,
          y = q.y0 + 2 + q.h0;
        if (q.far) this.toHim(x, q, q.v, z, 'rgba(255,226,170,.8)');
        if (q.kind === 'skull') this.ico(x, 'skull', cx, q.y0 + 2 + q.h0 / 2, (27 + Math.sin(this.t * 6)) * z, '#ffe2a0');
        else {
          let X = cx;
          if (q.kind === 'g') {
            this.ico(x, 'shell', q.cx - (q.x1 - q.x0) / 2 + 11 * z, y - q.h0 * 0.42, 17 * z, KC.guard);
            X += 9 * z;
          }
          x.font = `700 ${q.fs}px ${FG}`;
          x.lineWidth = 5;
          x.strokeStyle = 'rgba(6,8,10,.92)';
          x.strokeText(q.s, X, y - q.h0 * 0.1);
          x.fillStyle = q.kind === 'g' ? '#ffe2b0' : pv.x ? '#ffd27a' : pv.d < 0 ? '#86efb0' : '#fff6e2';
          x.fillText(q.s, X, y - q.h0 * 0.1);
        }
        if (q.n) {
          x.font = `700 ${Math.round(12.5 * z)}px ${FN}`;
          x.lineWidth = 4;
          x.strokeStyle = 'rgba(6,8,10,.95)';
          x.strokeText(q.n, cx, q.y1 - 4 * z);
          x.fillStyle = '#ffd27a';
          x.fillText(q.n, cx, q.y1 - 4 * z);
        }
      }
    }
  });
}

return { num, calm, Field };
})();
