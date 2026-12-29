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
