(() => {
const cv = document.getElementById("pond"), padCv = document.getElementById("pads"), pc = padCv.getContext("2d");
const sc = document.createElement("canvas"), ctx = sc.getContext("2d");
// the water shader needs full-precision floats; on a GPU without them it would draw blocky noise, so fall back to the flat pond
const probe = document.createElement("canvas").getContext("webgl"), highp = !!probe && (probe.getShaderPrecisionFormat(probe.FRAGMENT_SHADER, probe.HIGH_FLOAT) || { precision: 0 }).precision > 0;
const gl = highp ? cv.getContext("webgl", { antialias: false }) : null;
const flat = gl ? null : cv.getContext("2d");
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
let W = 0, H = 0, D = 1, T = 0, ripples = [], fish = [], pads = [];

/* ---- koi skin: lit and patterned pixel by pixel ---- */
const TL = 520, TH = 184, MID = TH / 2, HW = 64;
const PROFILE = [[0,0],[.012,.3],[.04,.54],[.1,.73],[.2,.9],[.32,1],[.45,.94],[.6,.7],[.74,.46],[.87,.27],[1,.17]];
function halfW(t) {
  for (let i = 1; i < PROFILE.length; i++) if (t <= PROFILE[i][0]) {
    const [a, wa] = PROFILE[i-1], [b, wb] = PROFILE[i]; return HW * (wa + (wb - wa) * (t - a) / (b - a));
  }
  return HW * .17;
}
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
function noise(x, y) {
  const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, u = fx*fx*(3-2*fx), v = fy*fy*(3-2*fy);
  return (hash(i,j)*(1-u) + hash(i+1,j)*u)*(1-v) + (hash(i,j+1)*(1-u) + hash(i+1,j+1)*u)*v;
}
const fbm = (x, y) => noise(x,y)*.6 + noise(x*2.3,y*2.3)*.28 + noise(x*5.1,y*5.1)*.12;
const VARIETIES = [
  { base: [242,237,226], marks: [[[208,58,20], .5]], fin: "#eee6d8" },
  { base: [240,236,228], marks: [[[206,56,18], .52], [[18,20,24], .66]], fin: "#e9e4da" },
  { base: [219,158,38], marks: [[[240,196,84], .56]], fin: "#e8c46a", metal: 1 },
  { base: [26,27,30], marks: [[[214,74,20], .53], [[232,226,214], .62]], fin: "#9a958c" },
  { base: [208,76,20], marks: [[[240,128,36], .55], [[244,238,226], .68]], fin: "#eaa56a" },
  { base: [196,200,198], marks: [[[236,238,234], .55]], fin: "#dfe3df", metal: 1 },
  { base: [44,108,196], marks: [[[112,178,238], .54], [[232,242,250], .7]], fin: "#9ccbf2", metal: 1 }   // blue
];
function skin(v, dim) {
  const c = document.createElement("canvas"); c.width = TL; c.height = TH; const g = c.getContext("2d");
  const img = g.createImageData(TL, TH), px = img.data, seeds = v.marks.map(() => rnd(0, 90));
  for (let x = 0; x < TL; x++) {
    const t = x / TL, w = halfW(t);
    for (let y = 0; y < TH; y++) {
      const dy = y - MID, edge = w - Math.abs(dy);
      if (edge < -1) continue;
      const n = clamp(dy / Math.max(w, 1), -1, 1), nz = Math.sqrt(1 - n * n);
      const wrap = Math.asin(n) * w;                      // wrap scales around the body
      const col = Math.floor(x / 11), sy = wrap / 12 + (col % 2) * .5, fx = x / 11 - col - .5, fy = sy - Math.floor(sy) - .5;
      const scaled = smooth(.17, .23, t) * (1 - smooth(.9, .97, t));
      const qx = x - fx * 7 * scaled, qy = dy - fy * 8 * scaled;   // patch edges follow scales
      let rgb = v.base;
      v.marks.forEach(([color, th], m) => {
        const k = smooth(th - .012, th + .012, fbm(qx / (m ? 62 : 96) + seeds[m], qy / (m ? 40 : 58) + seeds[m]));
        if (k) rgb = rgb.map((c0, i) => c0 + (color[i] - c0) * k);
      });
      const rim = Math.sqrt(fx * fx + fy * fy * .9);
      let shade = .3 + .78 * Math.pow(nz, .75);
      shade *= 1 + scaled * (-.3 * smooth(.36, .56, rim) * (fx > -.1 ? 1 : .4) + .12 * (1 - smooth(0, .4, Math.hypot(fx + .12, fy))));
      shade *= .93 + .14 * noise(x / 3, y / 3);
      const spec = Math.pow(clamp(1 - Math.abs(n + .24) * 1.9, 0, 1), 4) * (.34 + .5 * noise(x / 9, y / 7)) * (1 - smooth(.8, 1, t))
                 + (v.metal ? Math.pow(nz, 3) * .2 * noise(col, Math.floor(sy)) : 0);
      const o = (y * TL + x) * 4;
      for (let i = 0; i < 3; i++) px[o + i] = clamp((rgb[i] * shade + (255 - rgb[i] * shade) * spec) * dim, 0, 255);
      px[o + 3] = 255 * clamp((edge + 1) / 1.8, 0, 1);
    }
  }
  g.putImageData(img, 0, 0);
  g.lineCap = "round";
  for (const d of [-1, 1]) {
    g.strokeStyle = "rgba(15,10,10,.22)"; g.lineWidth = 2;           // gill plate
    g.beginPath(); g.moveTo(84, MID + d * 52); g.quadraticCurveTo(122, MID + d * 34, 108, MID + d * 12); g.stroke();
    const ex = 46, ey = MID + d * (halfW(ex / TL) - 6);
    g.fillStyle = "rgba(10,8,8,.35)"; g.beginPath(); g.ellipse(ex, ey, 10, 9, 0, 0, 7); g.fill();
    g.fillStyle = dim < 1 ? "#8d7c52" : "#cdb67a"; g.beginPath(); g.arc(ex, ey, 7.5, 0, 7); g.fill();
    g.fillStyle = "#07080a"; g.beginPath(); g.arc(ex, ey, 5.4, 0, 7); g.fill();
    g.fillStyle = "rgba(255,255,255,.9)"; g.beginPath(); g.arc(ex - 1.8, ey - 2, 1.7, 0, 7); g.fill();
    g.fillStyle = "rgba(20,10,10,.6)"; g.beginPath(); g.ellipse(15, MID + d * 11, 3, 2, d * .5, 0, 7); g.fill();
  }
  return c;
}

/* ---- river stones on the pond bed (home page) ---- */
const home = true, work = false;   // every page shares the first page's pond
const stoneCv = document.createElement("canvas");
const TONES = [[128,126,116], [104,96,84], [78,88,92], [150,134,108], [92,94,88]];
function stone(rx, ry) {
  const m = Math.ceil(Math.max(rx, ry) * 1.3), c = document.createElement("canvas"); c.width = c.height = m * 2;
  const g = c.getContext("2d"), img = g.createImageData(m * 2, m * 2), px = img.data;
  const tone = TONES[Math.floor(rnd(0, TONES.length))], seed = rnd(0, 200), ang = rnd(0, 3.14), ca = Math.cos(ang), sa = Math.sin(ang);
  const height = (x, y) => {
    const u = (x * ca + y * sa) / rx, v = (y * ca - x * sa) / ry;
    const r = Math.hypot(u, v) * (1 + (noise(u * 1.6 + seed, v * 1.6) - .5) * .42);
    return r >= 1 ? -1 : Math.pow(1 - r * r, .5) * Math.min(rx, ry) * .8 + fbm(x / 13 + seed, y / 13) * 7;
  };
  for (let j = 0; j < m * 2; j++) for (let i = 0; i < m * 2; i++) {
    const x = i - m, y = j - m, h = height(x, y);
    if (h < 0) continue;
    const hx = height(x + 1.5, y), hy = height(x, y + 1.5);
    let nx = h - (hx < 0 ? 0 : hx), ny = h - (hy < 0 ? 0 : hy), nz = 1.5;
    const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
    const light = Math.max(0, -.45 * nx - .62 * ny + .64 * nz);
    const grain = noise(x / 2.2 + seed, y / 2.2), fleck = grain > .76 ? 45 : grain < .2 ? -28 : 0;
    const mottle = .72 + .55 * fbm(x / 24 + seed, y / 24), moss = smooth(.56, .74, fbm(x / 30 + seed + 7, y / 30));
    const o = (j * m * 2 + i) * 4;
    for (let k = 0; k < 3; k++) {
      let col = tone[k] * mottle + fleck;
      col += ([58, 96, 50][k] - col) * moss * .7;
      px[o + k] = clamp(col * (.28 + .95 * light) + Math.pow(light, 14) * 55, 0, 255);
    }
    px[o + 3] = 255 * clamp(h / 5, 0, 1);
  }
  g.putImageData(img, 0, 0);
  return { c, m };
}
window.pondStone = stone; dispatchEvent(new Event("pondstone"));
function makeStones() {
  stoneCv.width = W * D; stoneCv.height = H * D;
  const g = stoneCv.getContext("2d"); g.setTransform(D, 0, 0, D, 0, 0);
  if (home || work) {
    const k = clamp(W / 1100, .55, 1.15);
    const spots = home ? [[.03,.97,11,150], [.97,.96,10,150], [.95,.06,6,110], [.04,.08,5,100], [.24,.8,4,70], [.8,.66,4,70], [.7,.93,3,60], [.13,.4,2,40], [.88,.34,2,40]] : (() => {      // work page: random clusters, mostly toward the sides
      const list = [], count = W < 600 ? 7 : 11;
      for (let i = 0; i < count; i++) {
        const side = Math.random() < .5, x = i < count - 3 ? (side ? rnd(0, .17) : rnd(.83, 1)) : rnd(.2, .8);
        list.push([x, rnd(.04, .98), Math.floor(rnd(2, 8)), rnd(50, 130)]);
      }
      return list;
    })();
    for (const [cx, cy, n, spread] of spots) {
      const list = Array.from({ length: n }, (_, i) => ({ x: cx * W + rnd(-spread, spread) * k, y: cy * H + rnd(-spread, spread) * .6 * k, r: (i < 2 ? rnd(48, 74) : rnd(13, 40)) * k }));
      for (const p of list.sort((a, b) => a.y - b.y)) {
        const s = stone(p.r, p.r * rnd(.62, .85));
        g.save(); g.shadowColor = "rgba(0,8,6,.75)"; g.shadowBlur = 16 * D; g.shadowOffsetX = 8 * D; g.shadowOffsetY = 12 * D;
        g.drawImage(s.c, p.x - s.m, p.y - s.m); g.restore();
      }
    }
  }
  if (gl) {
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, stoneTexture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, stoneCv);
    gl.activeTexture(gl.TEXTURE0);
  }
}

/* ---- movement and drawing ---- */
const N = 30;
function makeFish(variety, depth) {
  const i = variety;                              // a few swim deeper
  const len = (depth ? rnd(160, 200) : rnd(270, 370)) * clamp(W / 1100, .64, 1.1);
  const x = rnd(.08, .92) * W, y = rnd(.1, .9) * H, a = rnd(0, 6.28), v = VARIETIES[variety];
  return { x, y, a, len, depth, v, phase: rnd(0, 6), pace: rnd(.75, 1.2), flee: 0, scare: 0, away: 0, panic: 0, side: i % 2 ? 1 : -1, gx: x, gy: y, skin: skin(v, depth ? .55 : 1),
    spine: Array.from({ length: N + 1 }, (_, k) => ({ x: x - Math.cos(a) * k * len / N, y: y - Math.sin(a) * k * len / N })) };
}
const turn = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from));
/* each fish crosses to the far side of the pond, turns, and comes back */
function newGoal(f) {
  const out = f.len * .5;
  f.side = -f.side;
  const sideways = Math.random() < (W >= H ? .75 : .25);
  if (sideways) { f.gx = f.side > 0 ? W + out * .6 : -out * .6; f.gy = rnd(.08, .92) * H; }
  else { f.gy = f.side > 0 ? H + out * .6 : -out * .6; f.gx = rnd(.1, .9) * W; }
}
function update(f, dt) {
  f.flee = Math.max(0, f.flee - dt);
  const push = f.flee ? f.scare : 0;
  f.panic += (push - f.panic) * Math.min(1, dt * (push > f.panic ? 8 : 1.4));
  if (Math.hypot(f.gx - f.x, f.gy - f.y) < f.len * .7) newGoal(f);
  const free = clamp(Math.hypot(f.gx - f.x, f.gy - f.y) / (f.len * 2.5), 0, 1);     // wander less near the goal
  const wander = (noise(T * .28 * f.pace, f.len) - .5) * 2.6 + (noise(T * .8, f.len + 9) - .5) * .9;
  let want = Math.atan2(f.gy - f.y, f.gx - f.x) + wander * free, rate = .85;
  if (f.flee) { want = f.away; rate = .8 + 5 * f.scare; }
  else for (const o of fish) if (o !== f && o.depth === f.depth) {
    const d = Math.hypot(o.x - f.x, o.y - f.y), near = f.len * .75;
    if (d < near) want += clamp(turn(want, Math.atan2(f.y - o.y, f.x - o.x)), -.5, .5) * (1 - d / near);
  }
  f.a += clamp(turn(f.a, want) * dt * 2.2, -rate * dt, rate * dt);
  const speed = (18 + 48 * noise(T * .35, f.len + 40)) * f.pace + f.panic * 260;
  f.x = clamp(f.x + Math.cos(f.a) * speed * dt, -f.len * 1.2, W + f.len * 1.2);
  f.y = clamp(f.y + Math.sin(f.a) * speed * dt, -f.len * 1.2, H + f.len * 1.2);
  f.phase += dt * (2.8 + f.panic * 9) * f.pace;
  const s = f.spine, seg = f.len / N;
  s[0] = { x: f.x, y: f.y };
  for (let k = 1; k <= N; k++) {
    let a = Math.atan2(s[k].y - s[k-1].y, s[k].x - s[k-1].x);
    const prev = k > 1 ? Math.atan2(s[k-1].y - s[k-2].y, s[k-1].x - s[k-2].x) : f.a + Math.PI;
    a = prev + clamp(turn(prev, a), -.06, .06);
    s[k] = { x: s[k-1].x + Math.cos(a) * seg, y: s[k-1].y + Math.sin(a) * seg };
  }
}
/* a soft, rounded, see-through fin with fine rays */
function fin(angle, x, y, len, wide, color, bend, alpha) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
  const grad = ctx.createLinearGradient(0, 0, len, 0);
  grad.addColorStop(0, color + "e0"); grad.addColorStop(.55, color + "80"); grad.addColorStop(1, color + "14");
  ctx.globalAlpha = alpha; ctx.fillStyle = grad; ctx.beginPath(); ctx.moveTo(0, -len * .05);
  ctx.bezierCurveTo(len * .35, -wide * .7, len * .85, -wide * 1.05 + bend, len, -wide * .45 + bend);
  ctx.bezierCurveTo(len * 1.08, bend, len * 1.05, wide * .5 + bend, len * .88, wide * .7 + bend);
  ctx.bezierCurveTo(len * .6, wide * .85 + bend * .6, len * .25, wide * .4, 0, len * .05); ctx.fill();
  ctx.strokeStyle = color + "55"; ctx.lineWidth = .8;
  for (let i = -7; i <= 7; i++) {
    const e = i / 7;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(len * .5, e * wide * .45, len * (1 - e * e * .12), e * wide * .68 + bend); ctx.stroke();
  }
  ctx.restore();
}
function draw(f) {
  const z = f.len / TL, seg = f.len / N, raw = f.spine;
  const pts = raw.map((p, k) => {
    const q = raw[Math.max(0, k-1)], r = raw[Math.min(N, k+1)], a = Math.atan2(r.y - q.y, r.x - q.x);
    const t = k / N, w = Math.sin(f.phase - t * 4.3) * f.len * (.004 + (.062 + f.panic * .015) * t * t);
    return { x: p.x - Math.sin(a) * w, y: p.y + Math.cos(a) * w };
  });
  pts.forEach((p, k) => { const q = pts[Math.max(0, k-1)], r = pts[Math.min(N, k+1)]; p.a = Math.atan2(r.y - q.y, r.x - q.x); });
  const color = f.v.fin, alpha = f.depth ? .5 : .92;
  for (const [k, size, wide, open] of [[8, 112, 36, .9], [18, 66, 19, .55]])
    for (const d of [-1, 1]) {
      const p = pts[k], w = halfW(k / N) * z * .78, flap = Math.sin(f.phase * .8 + d * .6) * .22;
      fin(p.a + d * (open + flap - f.panic * .4), p.x - Math.sin(p.a) * d * w, p.y + Math.cos(p.a) * d * w, size * z, wide * z, color, -d * 6 * z, alpha);
    }
  const tail = pts[N-1], swish = Math.sin(f.phase - 5.2);
  for (const d of [-1, 1]) fin(tail.a + d * .2 + swish * .25, tail.x, tail.y, (150 + d * 8) * z, 44 * z, color, -swish * 34 * z, alpha);
  ctx.globalAlpha = 1;
  for (let k = N - 1; k >= 0; k--) {
    const p = pts[k], q = pts[k+1];
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(Math.atan2(q.y - p.y, q.x - p.x));
    ctx.drawImage(f.skin, k * TL / N, 0, Math.min(TL / N + 5, TL - k * TL / N), TH, 0, -MID * z, seg + 5 * z, TH * z);
    ctx.restore();
  }
  ctx.strokeStyle = color + "a8"; ctx.lineWidth = Math.max(1, 4.5 * z); ctx.lineCap = "round";   // dorsal fin
  ctx.beginPath();
  for (let k = 9; k <= 22; k++) { const p = pts[k], lean = Math.sin(f.phase - k * .18) * 7 * z * Math.sin((k - 9) / 13 * Math.PI); ctx[k === 9 ? "moveTo" : "lineTo"](p.x - Math.sin(p.a) * lean, p.y + Math.cos(p.a) * lean); }
  ctx.stroke();
  const h = pts[0];                                          // barbels
  ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(h.a + Math.PI); ctx.strokeStyle = color + "cc"; ctx.lineWidth = Math.max(.8, 3 * z);
  for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(-14 * z, d * 19 * z); ctx.quadraticCurveTo(10 * z, d * 34 * z, 2 * z, d * 50 * z); ctx.stroke(); }
  ctx.restore();
}

/* ---- water shader ---- */
let U = {}, stoneTexture;
if (gl) {
  const make = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, make(gl.VERTEX_SHADER, "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}"));
  gl.attachShader(prog, make(gl.FRAGMENT_SHADER, `
precision highp float;
uniform sampler2D fishTex, stoneTex; uniform vec2 res, size; uniform float time, dark;
uniform vec3 shallow, deep, page; uniform vec3 rip[10];
vec2 hash(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i).x,hash(i+vec2(1,0)).x,f.x),mix(hash(i+vec2(0,1)).x,hash(i+vec2(1,1)).x,f.x),f.y);}
float caustic(vec2 uv,float t){
  vec2 p=mod(uv*6.2831,6.2831)-250.,i=p;float c=1.;
  for(int n=0;n<4;n++){float tt=t*(1.-3.5/float(n+1));
    i=p+vec2(cos(tt-i.x)+sin(tt+i.y),sin(tt-i.y)+cos(tt+i.x));
    c+=1./length(vec2(p.x/(sin(i.x+tt)/.005),p.y/(cos(i.y+tt)/.005)));}
  c=1.17-pow(c/4.,1.4);return pow(abs(c),8.);}
vec3 stones(vec2 p){
  vec2 i=floor(p),f=fract(p);float a=8.,b=8.,id=0.;vec2 dir=vec2(0);
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=hash(i+g),r=g+o-f;float d=dot(r,r);
    if(d<a){b=a;a=d;id=o.x;dir=r;}else if(d<b)b=d;}
  float edge=smoothstep(0.,.22,sqrt(b)-sqrt(a));
  return vec3(edge,id,dot(dir,vec2(.6,-.8)));}
void main(){
  vec2 uv=gl_FragCoord.xy/res; vec2 px=vec2(uv.x,1.-uv.y)*size;
  vec2 off=vec2(noise(px*.012+time*.35),noise(px*.012-time*.3+7.))-.5;
  off*=5.; float crest=0.;
  for(int n=0;n<10;n++){ if(rip[n].z<0.)continue;
    vec2 d=px-rip[n].xy;float r=length(d),front=rip[n].z*90.;
    float fall=exp(-abs(r-front)*.05)*max(0.,1.-rip[n].z/2.2);
    float w=sin((r-front)*.22)*fall; off+=d/max(r,1.)*w*9.; crest+=w; }
  vec2 q=px+off*1.6;
  float depth=smoothstep(0.,1.,noise(q*.004));
  vec3 col=mix(shallow,deep,depth*.8);
  vec3 s=stones(q/62.+vec2(noise(q*.03),noise(q*.03+5.))*.9);
  col*=1.+((s.x-.6)*.05+(s.y-.5)*.08+s.z*.05)*(.6+dark*.5)*noise(q*.008)*1.4;
  vec4 st=texture2D(stoneTex,vec2(q.x/size.x,1.-q.y/size.y));
  col=mix(st.rgb,col*st.a,.2)+col*(1.-st.a);
  float c=caustic(q/430.,time*.45+23.);
  col+=c*mix(vec3(.24,.3,.3),vec3(.16,.3,.3),dark);
  vec2 fuv=uv+vec2(off.x,-off.y)/size;
  float sh=0.; vec2 so=vec2(-18.,30.)/size;
  for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++) sh+=texture2D(fishTex,fuv+so+vec2(x,y)*5./size).a;
  col*=1.-sh/9.*(.3+dark*.18);
  vec4 f=texture2D(fishTex,fuv);
  vec3 fc=f.rgb/max(f.a,.001);
  fc=mix(fc,col,.14); fc+=c*vec3(.2,.26,.22); fc+=crest*.1;
  col=mix(col,fc,f.a);
  col+=crest*.13;
  col+=pow(noise(px*vec2(.006,.02)+off*.2+time*.12),6.)*mix(.2,.09,dark);
  col*=1.-.55*pow(length(uv-.5)*1.15,2.6);
  gl_FragColor=vec4(col,1.);
}`));
  gl.linkProgram(prog); gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  stoneTexture = gl.createTexture();
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, stoneTexture);
  for (const k of ["WRAP_S", "WRAP_T"]) gl.texParameteri(gl.TEXTURE_2D, gl["TEXTURE_" + k], gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const k of ["WRAP_S", "WRAP_T"]) gl.texParameteri(gl.TEXTURE_2D, gl["TEXTURE_" + k], gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.uniform1i(gl.getUniformLocation(prog, "stoneTex"), 1);
  ["res","size","time","dark","shallow","deep","page","rip"].forEach(n => U[n] = gl.getUniformLocation(prog, n));
}
const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
if (gl) {
  gl.uniform3fv(U.shallow, rgb("#1b4a3c")); gl.uniform3fv(U.deep, rgb("#06190f")); gl.uniform3fv(U.page, rgb("#06140f")); gl.uniform1f(U.dark, 1);
}

/* ---- lily pads and flowers, floating above the water ---- */
function lilyPad(g, r) {
  const shape = new Path2D(); shape.moveTo(0, 0);
  for (let i = 0; i <= 60; i++) { const a = .2 + i / 60 * 5.9, k = r * (1 + Math.sin(i * 1.7) * .012 + rnd(-.008, .008)); shape.lineTo(Math.cos(a) * k, Math.sin(a) * k); }
  shape.closePath();
  const fill = g.createRadialGradient(-r * .2, -r * .3, 0, 0, 0, r);
  fill.addColorStop(0, "#5f8a40"); fill.addColorStop(.65, "#3c6a32"); fill.addColorStop(1, "#1f4522");
  g.fillStyle = fill; g.fill(shape);
  g.save(); g.clip(shape);
  for (let i = 0; i < 220; i++) { g.fillStyle = Math.random() < .5 ? "rgba(20,50,10,.1)" : "rgba(220,235,140,.1)"; g.beginPath(); g.arc(rnd(-r, r), rnd(-r, r), rnd(.5, 2.5), 0, 7); g.fill(); }
  g.strokeStyle = "rgba(205,228,150,.4)";
  for (let i = 0; i < 13; i++) {
    const a = .35 + i / 13 * 5.8; g.lineWidth = 1.3;
    g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(Math.cos(a + .12) * r * .5, Math.sin(a + .12) * r * .5, Math.cos(a) * r * .93, Math.sin(a) * r * .93); g.stroke();
  }
  g.restore();
  g.strokeStyle = "rgba(190,215,120,.55)"; g.lineWidth = 1.2; g.stroke(shape);
}
function lotus(g, r) {
  for (const [count, k, turn, c] of [[11, 1, 0, "#e98fae"], [9, .76, .3, "#f2b3c8"], [6, .5, .1, "#fbdbe5"]])
    for (let i = 0; i < count; i++) {
      g.save(); g.rotate(turn + i / count * 6.283);
      const l = r * k, gr = g.createLinearGradient(0, 0, l, 0); gr.addColorStop(0, "#fdeef2"); gr.addColorStop(1, c);
      g.fillStyle = gr; g.shadowColor = "rgba(120,30,60,.25)"; g.shadowBlur = 4;
      g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(l * .3, -l * .34, l * .75, -l * .22, l, 0); g.bezierCurveTo(l * .75, l * .22, l * .3, l * .34, 0, 0); g.fill(); g.restore();
    }
  g.fillStyle = "#f0c23c";
  for (let i = 0; i < 26; i++) { const a = i * 2.4, d = Math.sqrt(i / 26) * r * .18; g.beginPath(); g.arc(Math.cos(a) * d, Math.sin(a) * d, r * .035, 0, 7); g.fill(); }
}
function sprite(r, paint) {
  const c = document.createElement("canvas"), m = r * 1.4; c.width = c.height = m * 2 * D;
  const g = c.getContext("2d"); g.scale(D, D); g.translate(m, m); paint(g, r); return { c, m };
}
function makePads() {
  const k = Math.min(1, W / 900 + .3);
  pads = [[.06,.7,66],[.13,.86,38],[.93,.2,52],[.88,.83,76],[.8,.93,36],[.02,.16,42]].map(([x, y, r], i) =>
    ({ x: x * W, y: y * H, a: rnd(0, 6), p: rnd(0, 6), s: sprite(r * k, lilyPad), flower: i === 0 || i === 3 ? sprite(r * k * .58, lotus) : null }));
}
function drawPads() {
  pc.clearRect(0, 0, W, H);
  for (const p of pads) {
    const x = p.x + Math.sin(T * .3 + p.p) * 4, y = p.y + Math.cos(T * .25 + p.p) * 3;
    const put = (s, ang, blur, dx, dy) => {
      pc.save(); pc.translate(x, y); pc.shadowColor = "rgba(5,30,35,.32)"; pc.shadowBlur = blur * D; pc.shadowOffsetX = dx * D; pc.shadowOffsetY = dy * D;
      pc.rotate(ang); pc.drawImage(s.c, -s.m, -s.m, s.m * 2, s.m * 2); pc.restore();
    };
    put(p.s, p.a + Math.sin(T * .2 + p.p) * .06, 14, 9, 16);
    if (p.flower) put(p.flower, p.p + Math.sin(T * .2) * .04, 10, 5, 9);
  }
}

/* ---- loop and touch ---- */
function resize() {
  D = Math.min(devicePixelRatio || 1, 1.5); W = cv.clientWidth; H = cv.clientHeight;
  for (const c of [cv, padCv, sc]) { c.width = W * D; c.height = H * D; }
  ctx.setTransform(D, 0, 0, D, 0, 0); pc.setTransform(D, 0, 0, D, 0, 0);
  if (gl) { gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(U.res, cv.width, cv.height); gl.uniform2f(U.size, W, H); }
  makePads(); makeStones();
}
function frame(dt) {
  T += dt; ctx.clearRect(0, 0, W, H);
  for (const f of fish) { update(f, dt); draw(f); }        // deeper fish were made first
  ripples = ripples.filter(r => (r.t += dt) < 2.2).slice(-10);
  if (gl) {
    const data = new Float32Array(30).fill(-1);
    ripples.forEach((r, i) => data.set([r.x, r.y, r.t], i * 3));
    gl.uniform3fv(U.rip, data); gl.uniform1f(U.time, T);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sc);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  } else { flat.clearRect(0, 0, cv.width, cv.height); flat.drawImage(stoneCv, 0, 0); flat.drawImage(sc, 0, 0); }
  drawPads();
}
function scare(x, y) {
  ripples.push({ x, y, t: 0 });
  if (still) return frame(0);
  const near = fish.map(f => {          // measured to the closest part of each body
    let d = 1e9, p = f.spine[0];
    for (const q of f.spine) { const m = Math.hypot(q.x - x, q.y - y); if (m < d) { d = m; p = q; } }
    return { f, d, p };
  }).sort((a, b) => a.d - b.d);
  near.forEach(({ f, d, p }, i) => {
    const k = i === 0 && d < 420 ? 1 : .3 * Math.max(0, 1 - d / 420);
    if (!k) return;
    f.scare = k; f.flee = .5 + k; f.away = Math.atan2(p.y - y, p.x - x);
    f.gx = clamp(f.x + Math.cos(f.away) * W, -f.len * .3, W + f.len * .3);   // carry on that way, no looping back
    f.gy = clamp(f.y + Math.sin(f.away) * H, H * .08, H * .92);
    f.side = f.gx > f.x ? 1 : -1;
  });
}
addEventListener("pointerdown", e => { if (!e.target.closest("a,button")) scare(e.clientX, e.clientY); }, { passive: true });
resize();
// [variety, swims deeper]. The home page has fewer koi, including the blue one.
const school = home ? [[5,1], [2,1], [3,0], [0,0], [6,0], [1,0], [4,0]] : [[0,1], [1,1], [2,1], [3,0], [4,0], [5,0], [0,0], [1,0], [2,0]];
if (W < 600) school.splice(0, 1), school.splice(2, 1);
fish = school.map(([v, depth]) => makeFish(v, depth));
fish.forEach(newGoal);
for (let i = 0; i < 600; i++) { T += 1 / 30; fish.forEach(f => update(f, 1 / 30)); }
let lastW = W;
addEventListener("resize", () => { if (cv.clientWidth !== lastW || Math.abs(cv.clientHeight - H) > 120) { lastW = cv.clientWidth; resize(); } if (still) frame(0); });
let last = performance.now();
function loop(now) { const dt = Math.min(.05, (now - last) / 1000); last = now; frame(dt); requestAnimationFrame(loop); }
if (still) frame(0); else requestAnimationFrame(loop);
})();
