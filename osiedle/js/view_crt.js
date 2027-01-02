// @furki rank=1957 view
// furki sandbox — Z331 (Michał 19.12 13:26: „Wybieram domyślny filtr LEKKO! Jaki jeszcze filtr można by dodać aby zapewnić feeling CRT, retro
// dosowy? Ale nie żeby wyglądała jak brzydka gra ale jako najpiękniejsza z dosa :P”; D324, D325, D326): the CRT look over the pixel filter
// (view_pix.js). GRAFIKA → CRT is LEKKO (the same blocks, levels and dither) plus, in one WebGL pass at the screen's own resolution:
// (1) phosphor bloom — what is bright (sodium lamps, neon signs, headlights, fire) bleeds softly: a bright pass over the small picture,
// a separable blur, added back by `screen` (never clipping a whole area white); (2) scanlines that keep the average brightness: each row of
// a block is brightened or darkened by a cosine whose mean over the block is 0 (a modulation, never black stripes), on the pixel filter's own
// grid (fixed to the ground, as the blocks are: the lines move with the street, never over it), weaker on bright pixels (a bright beam is
// wider); (3) the beam's softness across: the picture's blocks blurred horizontally by an exact Gaussian over each block's width (erf), so a
// block reads as a CRT dot, not an LCD square; (4) a gentle vignette; (5) a very faint aperture grille (R, G, B device columns, mean 1) only
// where devicePixelRatio ≥ 2 — on a 1× screen it is a colour fringe; (6) barrel curvature with rounded corners — on in CRT · CAŁY EKRAN only.
// No noise, no flicker, no interlace. Both CRT presets run the pass over the whole screen, after the whole HUD (hud_2600_crt; Michał 19.12
// 15:35, D327: „Wszystko musi rysować się pod nim... nawet hud”): the world, the shots' pixel effects, the signs, the HUD, the texts, the map,
// the pause, the key card and the start's flight (view_intro.js introPaint) — all under the lines and the glow; CRT · CAŁY EKRAN is the same
// with the barrel and rounded corners (the whole old monitor; OWN, D327). ?crthud=0 keeps the old world-only pass (layer_8990_pix, the HUD crisp
// over it), for comparing. Fine switches over any preset: ?crtbloom, ?crtscan, ?crtbeam, ?crtvig, ?crtmask, ?crtcurve — 0 off, 1 the preset's strength,
// 2…100 a strength in % of the effect's range (CRTMAX); ?crthud=0|1. Without WebGL (the headless tests, render_node.js) the same formula in
// JS over the frame's pixels, without the bloom. View only: nothing in W is read for a decision nor written; no Math.random.
const CRTKEYS = ['bloom', 'scan', 'beam', 'vig', 'mask', 'curve'];
const CRTDEF = { bloom: 0.5, scan: 0.36, beam: 0.55, vig: 0.25, mask: 0.3, curve: 0.4 };   // the strengths (0…1 of CRTMAX) a switch at 1 gives; the preset's bundle: all but curve (CAŁY EKRAN: curve too); bloom 0.8 → 0.5 (D327: „Słabiej”)
const CRTMAX = { bloom: 1, scan: 0.5, beam: 1, vig: 0.6, mask: 0.3, curve: 0.15 };   // bloom: its mix; scan: the cosine's amplitude; beam: σ in blocks; vig: the corners' darkening; mask: the grille's depth; curve: the barrel's k
const CRTBLOOM = { day: 0.74, night: 0.34, knee: 0.26, sat: 0.65, down: 2, step: 2.5 };   // the bright pass: from the brightest channel's threshold up (by day `day`, at night `night`: the frame's LIGHT.dk between), smoothly over `knee`, more for a saturated colour (`sat`: a lamp, a lit window, a sign — not a pale wall); the glow 1/down of the small picture, the blur's taps `step` apart
const CRT = { url: {}, gl: null, glTried: false, glErr: null, glFails: 0, cpuOff: false, ms: 0, n: 0, last: null };
try {   // the address: ?crtX=0|1|2…100, ?crthud=0|1
  const q = new URLSearchParams(typeof location !== 'undefined' ? location.search : '');
  for (const k of [...CRTKEYS, 'hud']) { const v = q.get('crt' + k); if (v === null || v === '') continue; const x = Math.round(+v); if (!Number.isFinite(x)) continue;
    CRT.url[k] = k === 'hud' ? x > 0 : x <= 0 ? 0 : x === 1 ? CRTDEF[k] : Math.min(100, x) / 100; }
} catch (e) { CRT.url = {}; }
function crtNow() {   // this frame's strengths (0…1 each): the preset's bundle (PIXSETS[PIX.at].crt), the address over it; hud: over the whole screen
  const P = typeof PIXSETS === 'object' && typeof PIX === 'object' ? PIXSETS[PIX.at] || {} : {}, o = { hud: CRT.url.hud != null ? CRT.url.hud : !!P.hud };
  for (const k of CRTKEYS) o[k] = CRT.url[k] != null ? CRT.url[k] : P.crt && (k !== 'curve' || P.curve) ? CRTDEF[k] : 0;
  return o; }
const crtOn = () => { const o = crtNow(); return CRTKEYS.some((k) => o[k] > 0); };
const crtDpr = () => (typeof resDpr === 'function' ? resDpr() : Math.min((typeof window !== 'undefined' && window.devicePixelRatio) || 1, 2));   // (Z435: the canvas's own)
function crtUni(o, dp, ps) {   // the pass's numbers from the strengths: beam σ in device px, the mask only at dpr ≥ 2
  return { bA: o.bloom * CRTMAX.bloom, sA: o.scan * CRTMAX.scan, bw: o.beam * CRTMAX.beam * 0.5 * Math.max(1, ps), vA: o.vig * CRTMAX.vig,
    mA: dp >= 2 ? o.mask * CRTMAX.mask : 0, cK: o.curve * CRTMAX.curve, thr: CRTBLOOM.day + (CRTBLOOM.night - CRTBLOOM.day) * crtDark() }; }
const crtDark = () => (typeof LIGHT === 'object' && LIGHT && Number.isFinite(LIGHT.dk) ? Math.max(0, Math.min(1, LIGHT.dk)) : 0);   // the night (view_clock.js dayLight, this frame's): the glow's threshold falls with it
const CRTVS = 'attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }';
const CRTFS_BRIGHT = `precision highp float; uniform sampler2D t; uniform vec2 osz; uniform vec2 tsz; uniform float thr; uniform float knee; uniform float sat;
  void main() { vec2 uv = gl_FragCoord.xy / osz, d = 0.5 / osz; vec3 c = 0.25 * (texture2D(t, uv + vec2(-d.x, -d.y)).rgb + texture2D(t, uv + vec2(d.x, -d.y)).rgb
    + texture2D(t, uv + vec2(-d.x, d.y)).rgb + texture2D(t, uv + vec2(d.x, d.y)).rgb);
    float m = max(c.r, max(c.g, c.b)), s = m > 0.0 ? (m - min(c.r, min(c.g, c.b))) / m : 0.0;
    gl_FragColor = vec4(c * smoothstep(thr, thr + knee, m) * mix(1.0 - sat, 1.0, s), 1.0); }`;
const CRTFS_BLUR = `precision highp float; uniform sampler2D t; uniform vec2 osz; uniform vec2 dir;
  void main() { vec2 uv = gl_FragCoord.xy / osz, s = dir / osz; vec3 c = 0.2270270 * texture2D(t, uv).rgb;
    c += 0.1945946 * (texture2D(t, uv + s).rgb + texture2D(t, uv - s).rgb); c += 0.1216216 * (texture2D(t, uv + 2.0 * s).rgb + texture2D(t, uv - 2.0 * s).rgb);
    c += 0.0540541 * (texture2D(t, uv + 3.0 * s).rgb + texture2D(t, uv - 3.0 * s).rgb); c += 0.0162162 * (texture2D(t, uv + 4.0 * s).rgb + texture2D(t, uv - 4.0 * s).rgb);
    gl_FragColor = vec4(c, 1.0); }`;
const CRTFS = `precision highp float; uniform sampler2D t; uniform sampler2D b; uniform vec2 R; uniform vec2 tsz; uniform vec2 torg; uniform float tps;
  uniform float gps; uniform float gorg; uniform float bw; uniform float sA; uniform float mA; uniform float vA; uniform float cK; uniform float bA;
  float erf1(float x) { float a = 0.147, x2 = x * x; return sign(x) * sqrt(1.0 - exp(-x2 * (1.2732395 + a * x2) / (1.0 + a * x2))); }
  float Phi(float z) { return 0.5 + 0.5 * erf1(z * 0.7071068); }
  vec3 T(float i, float j) { return texture2D(t, (vec2(clamp(i, 0.0, tsz.x - 1.0), clamp(j, 0.0, tsz.y - 1.0)) + 0.5) / tsz).rgb; }
  void main() { vec2 p = vec2(gl_FragCoord.x, R.y - gl_FragCoord.y), q = p / R * 2.0 - 1.0; float edge = 1.0;
    if (cK > 0.0) { vec2 qc = q * (1.0 + cK * dot(q, q)); p = (qc + 1.0) * 0.5 * R; float rad = 0.035 * min(R.x, R.y);
      vec2 e = abs(p - 0.5 * R) - (0.5 * R - rad); edge = clamp(0.5 - (length(max(e, 0.0)) + min(max(e.x, e.y), 0.0) - rad), 0.0, 1.0); }
    vec2 s = (p - torg) / tps; float i = floor(s.x), j = floor(s.y); vec3 c;
    if (bw > 0.001) { float st = bw / tps, sw = 0.0; c = vec3(0.0);
      for (int k = -2; k <= 2; k++) { float fk = float(k), w = Phi((i + fk + 1.0 - s.x) / st) - Phi((i + fk - s.x) / st); c += w * T(i + fk, j); sw += w; }
      c /= max(sw, 1e-6); } else c = T(i, j);
    if (bA > 0.0) { vec3 bl = texture2D(b, s / tsz).rgb; c = 1.0 - (1.0 - c) * (1.0 - bA * bl); }
    if (sA > 0.0) { float Y = dot(c, vec3(0.299, 0.587, 0.114)), fy = fract((p.y - gorg) / gps); c *= 1.0 + sA * (1.0 - 0.6 * Y) * cos(6.2831853 * (fy - 0.25)); }
    if (mA > 0.0) { float k = mod(floor(gl_FragCoord.x), 3.0); c *= vec3(1.0 - mA) + 3.0 * mA * vec3(k < 0.5 ? 1.0 : 0.0, k > 0.5 && k < 1.5 ? 1.0 : 0.0, k > 1.5 ? 1.0 : 0.0); }
    if (vA > 0.0) { float r2 = 0.5 * dot(q, q); c *= 1.0 - vA * pow(r2, 1.4); }
    gl_FragColor = vec4(clamp(c, 0.0, 1.0) * edge, 1.0); }`;
function crtGL() {   // the GL context with its three programs, two glow textures and their framebuffers, once; null: no WebGL here (the JS pass then)
  if (CRT.glTried) return CRT.gl; CRT.glTried = true;
  try {
    const c = document.createElement('canvas'), gl = c && c.getContext && c.getContext('webgl', { alpha: false, premultipliedAlpha: false, antialias: false, depth: false,
      stencil: false, preserveDrawingBuffer: false });
    if (!gl || typeof gl.createShader !== 'function') return null;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const prog = (fs, names) => { const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, CRTVS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr)); const u = {}; for (const n of names) u[n] = gl.getUniformLocation(pr, n);
      return { pr, u, ap: gl.getAttribLocation(pr, 'p') }; };
    const tex = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]])
        gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
    const glow = [0, 1].map(() => { const t = tex(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); const f = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w: 1, h: 1 }; });
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    CRT.gl = { c, gl, buf, src: tex(), glow, bright: prog(CRTFS_BRIGHT, ['t', 'osz', 'tsz', 'thr', 'knee', 'sat']), blur: prog(CRTFS_BLUR, ['t', 'osz', 'dir']),
      crt: prog(CRTFS, ['t', 'b', 'R', 'tsz', 'torg', 'tps', 'gps', 'gorg', 'bw', 'sA', 'mA', 'vA', 'cK', 'bA']) };
  } catch (e) { CRT.gl = null; CRT.glErr = String(e && e.message || e); }
  return CRT.gl; }
function crtRunGL(src, sw, sh, J, U) {   // the passes: src (sw × sh) → the glow → the CRT picture J.Wd × J.Hd in the GL canvas; it, or null
  const G = crtGL(); if (!G) return null; const { c, gl } = G;
  try {
    const use = (P) => { gl.useProgram(P.pr); gl.bindBuffer(gl.ARRAY_BUFFER, G.buf); gl.enableVertexAttribArray(P.ap); gl.vertexAttribPointer(P.ap, 2, gl.FLOAT, false, 0, 0); return P.u; };
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, G.src); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    if (U.bA > 0) { const bw = Math.max(1, Math.round(sw / J.down)), bh = Math.max(1, Math.round(sh / J.down));
      for (const o of G.glow) if (o.w !== bw || o.h !== bh) { gl.bindTexture(gl.TEXTURE_2D, o.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, bw, bh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); o.w = bw; o.h = bh; }
      gl.viewport(0, 0, bw, bh); let u = use(G.bright); gl.bindFramebuffer(gl.FRAMEBUFFER, G.glow[0].f); gl.bindTexture(gl.TEXTURE_2D, G.src);
      gl.uniform1i(u.t, 0); gl.uniform2f(u.osz, bw, bh); gl.uniform2f(u.tsz, sw, sh); gl.uniform1f(u.thr, U.thr); gl.uniform1f(u.knee, CRTBLOOM.knee); gl.uniform1f(u.sat, CRTBLOOM.sat); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      u = use(G.blur); gl.uniform1i(u.t, 0); gl.uniform2f(u.osz, bw, bh);
      for (const [from, to, d] of [[0, 1, [CRTBLOOM.step, 0]], [1, 0, [0, CRTBLOOM.step]]]) { gl.bindFramebuffer(gl.FRAMEBUFFER, G.glow[to].f); gl.bindTexture(gl.TEXTURE_2D, G.glow[from].t);
        gl.uniform2f(u.dir, d[0], d[1]); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); if (c.width !== J.Wd || c.height !== J.Hd) { c.width = J.Wd; c.height = J.Hd; } gl.viewport(0, 0, J.Wd, J.Hd);
    const u = use(G.crt); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, G.glow[0].t); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, G.src);
    gl.uniform1i(u.t, 0); gl.uniform1i(u.b, 1); gl.uniform2f(u.R, J.Wd, J.Hd); gl.uniform2f(u.tsz, sw, sh); gl.uniform2f(u.torg, J.ox, J.oy); gl.uniform1f(u.tps, J.tps);
    gl.uniform1f(u.gps, J.gps); gl.uniform1f(u.gorg, J.gorg); for (const k of ['bw', 'sA', 'mA', 'vA', 'cK', 'bA']) gl.uniform1f(u[k], U[k]);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); return c;
  } catch (e) { CRT.gl = null; CRT.glErr = String(e && e.message || e); if (++CRT.glFails < 3) CRT.glTried = false; return null; } }   // (a lost context: a new one, twice)
const crtCpuOk = () => !CRT.cpuOff && !(typeof navigator === 'object' && navigator && navigator.userAgent);   // the JS pass: the headless pages (tests, render_node.js) only — in a
// browser without WebGL a whole window in JS would cost a second a frame, so there the plain picture stays (and a pass over 12 ms turns it off)
const crtPhi = (z) => { const x = z * Math.SQRT1_2, a = 0.147, x2 = x * x; return 0.5 + 0.5 * Math.sign(x) * Math.sqrt(1 - Math.exp(-x2 * (4 / Math.PI + a * x2) / (1 + a * x2))); };
function crtCPU(sd, sw, sh, out, J, U) {   // the same formula in JS (no WebGL; no bloom): sd — the source's pixels (sw × sh), out — the region's ImageData
  const o = out.data, Wd = J.Wd, Hd = J.Hd, tps = J.tps, st = U.bw / tps, gps = J.gps;
  const wx = (sx) => { const i = Math.floor(sx), w = []; let sw0 = 0;   // the beam's 5 weights at the source's x
    for (let k = -2; k <= 2; k++) { const v = U.bw > 0.001 ? crtPhi((i + k + 1 - sx) / st) - crtPhi((i + k - sx) / st) : k ? 0 : 1; w.push(v); sw0 += v; }
    return { i, w: w.map((v) => v / Math.max(sw0, 1e-6)) }; };
  const colW = U.cK > 0 ? null : Array.from({ length: Wd }, (_, x) => wx((x + 0.5 - J.ox) / tps));   // (no curvature: the weights by column, once)
  for (let y = 0; y < Hd; y++) for (let x = 0; x < Wd; x++) {
    let px = x + 0.5, py = y + 0.5, edge = 1; const qx = px / Wd * 2 - 1, qy = py / Hd * 2 - 1;
    if (U.cK > 0) { const f = 1 + U.cK * (qx * qx + qy * qy), rad = 0.035 * Math.min(Wd, Hd); px = (qx * f + 1) * 0.5 * Wd; py = (qy * f + 1) * 0.5 * Hd;
      const ex = Math.abs(px - 0.5 * Wd) - (0.5 * Wd - rad), ey = Math.abs(py - 0.5 * Hd) - (0.5 * Hd - rad);
      edge = Math.max(0, Math.min(1, 0.5 - (Math.hypot(Math.max(ex, 0), Math.max(ey, 0)) + Math.min(Math.max(ex, ey), 0) - rad))); }
    const B = colW ? colW[x] : wx((px - J.ox) / tps), j = Math.max(0, Math.min(sh - 1, Math.floor((py - J.oy) / tps)));
    let r = 0, gg = 0, b = 0; for (let k = 0; k < 5; k++) { const w = B.w[k]; if (!w) continue; const i = Math.max(0, Math.min(sw - 1, B.i + k - 2)), a = (j * sw + i) * 4;
      r += w * sd[a]; gg += w * sd[a + 1]; b += w * sd[a + 2]; }
    r /= 255; gg /= 255; b /= 255;
    if (U.sA > 0) { const Y = 0.299 * r + 0.587 * gg + 0.114 * b, fy = (((py - J.gorg) / gps) % 1 + 1) % 1, m = 1 + U.sA * (1 - 0.6 * Y) * Math.cos(2 * Math.PI * (fy - 0.25));
      r *= m; gg *= m; b *= m; }
    if (U.mA > 0) { const k = (x + J.cx) % 3, lo = 1 - U.mA, hi = lo + 3 * U.mA; r *= k === 0 ? hi : lo; gg *= k === 1 ? hi : lo; b *= k === 2 ? hi : lo; }
    if (U.vA > 0) { const v = 1 - U.vA * Math.pow(0.5 * (qx * qx + qy * qy), 1.4); r *= v; gg *= v; b *= v; }
    const a = (y * Wd + x) * 4; o[a] = Math.min(1, r) * edge * 255; o[a + 1] = Math.min(1, gg) * edge * 255; o[a + 2] = Math.min(1, b) * edge * 255; o[a + 3] = 255; }   // (Uint8ClampedArray: rounded)
  return out; }
function crtDraw(c, src, J) {   // the CRT picture of src into the context's region J (tx, ty, Wd, Hd; ox, oy, tps: where src's texels fall; gps, gorg: the lines' grid)
  const o = crtNow(), dp = crtDpr(), U = crtUni(o, dp, J.gps), t0 = performance.now(); let gl = false;
  J.down = CRTBLOOM.down * (J.tps > 1 ? 1 : Math.max(1, J.gps)); J.cx = 0;
  const q = crtRunGL(src, J.sw, J.sh, J, U);
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.imageSmoothingEnabled = false;
  let done = false; if (q) { c.drawImage(q, 0, 0, J.Wd, J.Hd, J.tx, J.ty, J.Wd, J.Hd); gl = done = true; } else {
    const x2 = !J.data && typeof src.getContext === 'function' ? src.getContext('2d') : null, sd = J.data || (x2 && x2.getImageData(0, 0, J.sw, J.sh).data);
    if (sd && crtCpuOk() && typeof c.createImageData === 'function') { const t1 = performance.now();
      c.putImageData(crtCPU(sd, J.sw, J.sh, c.createImageData(J.Wd, J.Hd), J, U), J.tx, J.ty); done = true; if (performance.now() - t1 > 12) CRT.cpuOff = true; } }
  c.restore(); if (!done) return null;   // (nothing drawn: the caller's plain picture stays)
  const ms = performance.now() - t0; CRT.ms = CRT.n ? CRT.ms * 0.95 + ms * 0.05 : ms; CRT.n++;
  CRT.last = { gl, hud: o.hud, dp, U, tps: J.tps, gps: J.gps, gorg: J.gorg, Wd: J.Wd, Hd: J.Hd }; return CRT.last; }
function crtWorld(c, src, P) {   // view_pix.js: the world's small picture (P: its block ps, its corner x0, y0, the region) → the CRT picture; false: not now (the plain upscale)
  const o = crtNow(); if (o.hud || !CRTKEYS.some((k) => o[k] > 0)) return false;
  return !!crtDraw(c, src, { tx: P.tx, ty: P.ty, Wd: P.Wd, Hd: P.Hd, sw: P.w, sh: P.h, ox: P.x0, oy: P.y0, tps: P.ps, gps: Math.max(2, P.ps), gorg: P.ps > 1 ? P.y0 : 0 }); }
function crtScreen(c, Wd, Hd) {   // both CRT presets (D327): the whole region after the HUD; the lines on the pixel filter's grid of this frame
  const o = crtNow(); if (!o.hud || !CRTKEYS.some((k) => o[k] > 0) || typeof document === 'undefined' || !c || typeof c.drawImage !== 'function') return null;
  const T = typeof c.getTransform === 'function' ? c.getTransform() : null; if (T && (T.a !== 1 || T.b !== 0 || T.c !== 0 || T.d !== 1)) return null;
  const tx = T ? Math.round(T.e) : 0, ty = T ? Math.round(T.f) : 0, cvs = c.canvas; if (!(Wd >= 2 && Hd >= 2) || !cvs) return null;
  const L = typeof PIX === 'object' && PIX.last, ps = L && L.ps > 1 ? L.ps : 1, gorg = ps > 1 ? L.gy : 0;
  const G = crtGL(); if (G) return crtDraw(c, cvs, { tx, ty, Wd, Hd, sw: cvs.width, sh: cvs.height, ox: -tx, oy: -ty, tps: 1, gps: Math.max(2, ps), gorg });
  if (typeof c.getImageData !== 'function') return null; const data = c.getImageData(tx, ty, Wd, Hd).data;
  return crtDraw(c, { width: Wd, height: Hd }, { tx, ty, Wd, Hd, sw: Wd, sh: Hd, ox: 0, oy: 0, tps: 1, gps: Math.max(2, ps), gorg, data }); }
function hud_2600_crt(c) { crtScreen(g, c.Wd, c.Hd); }   // Z331, D327: CRT — after every HUD slot (the fx, the texts, the map, the pause, the key card), over all of it
