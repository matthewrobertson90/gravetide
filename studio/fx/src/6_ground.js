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
