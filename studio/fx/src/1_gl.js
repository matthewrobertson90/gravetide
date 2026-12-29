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
