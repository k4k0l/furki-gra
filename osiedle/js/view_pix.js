// @furki rank=1955 view
// furki sandbox — Z328 (Michał 19.12 12:32: „podobają mi się te pikselowe efekty … Może nałożymy shader na cały obraz gry? … look rozpikselowanego
// retro? Ale parametryzowalny, na początek lekki :) może w ten sposób ukryjemy fakt że obiekty są zlepkiem figur”; D318, D319): a pixel filter
// over the drawn world, under the HUD. The world is drawn at full size as before; its last layer (layer_8990_pix, after the light, the rain and
// the sewer, before drawOverlays) reads the frame's own part of the canvas into a small canvas (one pixel a block: PIX.ps screen pixels, averaged),
// optionally quantizes its brightness (PIX.lv levels of luma, the colour's hue kept; a 4×4 Bayer dither of strength PIX.dith) — on the GPU
// (a WebGL pass) where there is one, in JS where there is none (the headless tests, render_node.js) — and draws it back scaled up with
// smoothing off. The block grid is fixed to the ground (as FXPIX's): the
// grid starts where the ground's origin falls, the dither's pattern is counted from it, so a driving camera moves the street by whole blocks
// and the street does not crawl under a fixed screen grid. Optional scanlines fixed to the screen. The HUD, the texts, the corner map, the
// pixel effects (hud_0700_fx) and the menus are drawn after it and stay crisp. Presets (USTAWIENIA → GRAFIKA, 'furki.pix'; the address wins):
// 0 BEZ FILTRA (v240's picture: nothing is drawn), 1 LEKKO, 2 RETRO, 3 MOCNO, 4 CRT, 5 CRT · CAŁY EKRAN (Z331, view_crt.js), 6 ŚREDNIO (Z339, the default;
// the menu shows it between LEKKO and RETRO — PIXORD; its number last so a kept choice and ?pix=N keep their meaning). Fine: ?pixsize=1…8 (CSS pixels a block; 1: no
// blocks), ?pixlv=0|2…64 (0: no quantization), ?pixdith=0…100 (the dither's strength, %), ?pixscan=0|1. View only: nothing in W is read for a
// decision nor written. Why luma and not each channel: the town is amber and dark; per-channel levels broke its browns into green and purple
// blotches and coloured speckle (zpix-shots, 19.12); levels of brightness with the hue kept read as an old palette's shading.
const PIXSETS = [   // ps: CSS pixels a block; lv: levels of brightness (0: none); dith: the Bayer dither's strength 0…1; scan: scanlines' darkness (0: none)
  { n: 'BEZ FILTRA', ps: 1, lv: 0, dith: 0, scan: 0 },
  { n: 'LEKKO', ps: 2, lv: 24, dith: 0.5, scan: 0 },
  { n: 'RETRO', ps: 3, lv: 12, dith: 0.5, scan: 0 },
  { n: 'MOCNO', ps: 4, lv: 8, dith: 0.6, scan: 0.22 },
  { n: 'CRT', ps: 2, lv: 24, dith: 0.5, scan: 0, crt: 1, hud: 1 },   // Z331 (D324): LEKKO + the CRT look (view_crt.js); D327: over the HUD too
  { n: 'CRT · CAŁY EKRAN', ps: 2, lv: 24, dith: 0.5, scan: 0, crt: 1, hud: 1, curve: 1 },   // Z331, D327: the same + the barrel, rounded corners
  { n: 'ŚREDNIO', ps: 2.5, lv: 16, dith: 0.5, scan: 0 } ];   // Z339 (D507, Michał 21.12): „między "lekko" a "retro" domyślnie” — 5 device px a block at 2×, 3 at 1×
const PIXORD = [0, 1, 6, 2, 3, 4, 5];   // Z339: USTAWIENIA → GRAFIKA's order — BEZ FILTRA, LEKKO, ŚREDNIO, RETRO, MOCNO, CRT, CRT · CAŁY EKRAN
const PIXGAM = 1.6;   // the levels are spaced evenly in luma^(1/1.6): more of them in the dark, where the night town lives
const PIX = { def: 6, at: 6, ps: 2.5, lv: 16, dith: 0.5, scan: 0, box: true, url: {}, S: null, sx: null, gl: null, glTried: false, cpu: false, gpu: false, ms: 0, n: 0,
  last: null };
function pixRead(k) { try { return JSON.parse(localStorage.getItem('furki.' + k)); } catch (e) { return null; } }
function pixKeep(k, v) { try { localStorage.setItem('furki.' + k, JSON.stringify(v)); } catch (e) { return; } }
function pixSet(i) {   // a preset (0…3) with the address's fine settings over it
  const P = PIXSETS[((i | 0) % PIXSETS.length + PIXSETS.length) % PIXSETS.length], U = PIX.url; PIX.at = PIXSETS.indexOf(P);
  PIX.ps = U.ps != null ? U.ps : P.ps; PIX.lv = U.lv != null ? U.lv : P.lv; PIX.dith = U.dith != null ? U.dith : P.dith; PIX.scan = U.scan != null ? U.scan : P.scan;
  return PIX.at; }
const pixCrt = () => typeof crtOn === 'function' && crtOn();   // Z331: the CRT look (view_crt.js) needs this layer even with no blocks
const pixDpr = () => (typeof resDpr === 'function' ? resDpr() : Math.min((typeof window !== 'undefined' && window.devicePixelRatio) || 1, 2));   // (Z435: the canvas's own)
const pixPs = () => Math.max(1, Math.round(PIX.ps * pixDpr()));   // device px a block
const pixOn = () => PIX.ps > 1 || PIX.lv >= 2 || PIX.scan > 0 || pixCrt();
try {   // the address first (?pix=0…3, the fine ones), then the menu's choice, then the default
  const q = new URLSearchParams(typeof location !== 'undefined' ? location.search : ''), num = (k, lo, hi) => { const v = q.get(k); if (v === null || v === '') return null;
    const x = Math.round(+v); return Number.isFinite(x) ? Math.max(lo, Math.min(hi, x)) : null; };
  const s = num('pixsize', 1, 8), l = num('pixlv', 0, 64), d = num('pixdith', 0, 100), c = num('pixscan', 0, 1);
  PIX.url = { ps: s, lv: l == null ? null : l < 2 ? 0 : l, dith: d == null ? null : d / 100, scan: c == null ? null : c ? 0.22 : 0 };
  const a = num('pix', 0, PIXSETS.length - 1), st = pixRead('pix'); PIX.fromUrl = a != null;
  pixSet(a != null ? a : Number.isInteger(st) && st >= 0 && st < PIXSETS.length ? st : PIX.def); PIX.box = q.get('pixbox') !== '0';   // (?pixbox=0: before Z339, A/B)
} catch (e) { pixSet(PIX.def); }
function pixNext() { const i = pixSet(PIXORD[(PIXORD.indexOf(PIX.at) + 1) % PIXORD.length]); pixKeep('pix', i); return i; }   // USTAWIENIA → GRAFIKA: the next, kept
const pixBayer = (x, y) => {   // the 4×4 Bayer matrix's threshold in (0, 1) at block (x, y), x, y ≥ 0 — the same formula as the shader's
  const m = (a, b) => (2 * a + 3 * b) % 4; return (4 * m(x & 1, y & 1) + m((x >> 1) & 1, (y >> 1) & 1) + 0.5) / 16; };
const PIXVS = 'attribute vec2 p; varying vec2 uv; void main() { uv = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }';
const PIXFS = `precision highp float; uniform sampler2D t; uniform vec2 sz; uniform vec2 off; uniform float L; uniform float D; uniform float G; varying vec2 uv;
  float m2(float a, float b) { return mod(2.0 * a + 3.0 * b, 4.0); }
  void main() { vec4 c = texture2D(t, uv); vec2 q = mod(floor(vec2(uv.x * sz.x, (1.0 - uv.y) * sz.y)) + off, 4.0);
    float b = 0.5 + ((4.0 * m2(mod(q.x, 2.0), mod(q.y, 2.0)) + m2(floor(q.x / 2.0), floor(q.y / 2.0)) + 0.5) / 16.0 - 0.5) * D;
    float Y = dot(c.rgb, vec3(0.299, 0.587, 0.114)); vec3 r = c.rgb;
    if (L >= 2.0 && Y > 0.002) { float v = floor(pow(Y, 1.0 / G) * (L - 1.0) + b) / (L - 1.0); r = min(c.rgb * (pow(v, G) / Y), 1.0); }
    gl_FragColor = vec4(r * c.a, c.a); }`;
function pixGL() {   // the quantizing pass on the GPU, once; null: no WebGL here (the JS pass then)
  if (PIX.glTried) return PIX.gl; PIX.glTried = true;
  try {
    const c = document.createElement('canvas'), gl = c && c.getContext && c.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false,
      stencil: false, preserveDrawingBuffer: false });
    if (!gl || typeof gl.createShader !== 'function') return null;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, PIXVS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, PIXFS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
    gl.useProgram(pr); const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const ap = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(ap); gl.vertexAttribPointer(ap, 2, gl.FLOAT, false, 0, 0);
    const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]])
      gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    PIX.gl = { c, gl, u: { sz: gl.getUniformLocation(pr, 'sz'), off: gl.getUniformLocation(pr, 'off'), L: gl.getUniformLocation(pr, 'L'), D: gl.getUniformLocation(pr, 'D'),
      G: gl.getUniformLocation(pr, 'G') } };
  } catch (e) { PIX.gl = null; PIX.glErr = String(e && e.message || e); }
  return PIX.gl; }
const pix2D = () => typeof CanvasRenderingContext2D === 'function' && 'filter' in CanvasRenderingContext2D.prototype && typeof location !== 'undefined'
  && new URLSearchParams(location.search).get('pixq') !== 'gl';   // (v249: the 2D pass will be used — pixQMode's own test, before any context)
if (typeof window === 'object' && typeof setTimeout === 'function') setTimeout(() => { if (pixOn() && PIX.lv >= 2 && !pix2D()
  && !(typeof pixGpuWant === 'function' && pixGpuWant())) pixGL(); }, 0);   // v248 (D472): the GL (zgpu: nor when the whole pass goes to the GPU)
// pass (a context, two shaders: ~80 ms on the Nucbox) built in a task of its own while the page loads (index.html's loader), not in the first frame;
// v249: not when Z338's 2D pass runs — the GL context was built for nothing, a 66–178 ms task of the page's load on the Nucbox (Chrome's trace)
function pixQuantGL(S, w, h, ox, oy) {   // the small picture through the shader; the GL canvas to draw back, or null
  const G = pixGL(); if (!G) return null; const { c, gl, u } = G;
  try {
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } gl.viewport(0, 0, w, h);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, S);
    gl.uniform2f(u.sz, w, h); gl.uniform2f(u.off, ox, oy); gl.uniform1f(u.L, PIX.lv); gl.uniform1f(u.D, PIX.dith); gl.uniform1f(u.G, PIXGAM);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); return c;
  } catch (e) { PIX.gl = null; PIX.glErr = String(e && e.message || e); return null; } }
// Z338 (D487, Michał 21.12 12:38: „Podczas wyścigu o złotą felgę gra zaczęła strasznie klatkować”): measured on the Nucbox (z338_race_probe.mjs
// --trace), the WebGL pass made the page wait for the GPU in EVERY frame (a glGetError round trip, one a frame), so a busy GPU — a new shader
// compiled at the race's first crash — froze the page for 130–200 ms, and the CPU's and the GPU's work never overlapped. Now the same levels
// and dither run on the 2D canvas itself (the GPU's own filters, no round trip): the 16 cells of the 4×4 Bayer matrix one after another — the
// cell's dither is fixed, so its factor is a function of the luma alone: an SVG filter (the luma by feColorMatrix, the factor q/Y as a 256-step
// table, then the colour times the factor by feComposite arithmetic, clamped at 1 — the shader's min(c · q/Y, 1)), kept to the cell's pixels
// by a 4×4 pattern (destination-in), the 16 added up. ?pixq=gl: the old WebGL pass (A/B); no ctx.filter (an old browser): the WebGL pass.
const PIXQ = { path: null, key: '', svg: null, Q: null, qx: null, T: null, tx: null, pat: null, n: 0, on: false, rmax: 2 };
function pixQMode(x) { if (PIXQ.path) return PIXQ.path; const u = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('pixq') : null;
  if (u === 'cpu' || u === '2d' || u === 'gl') PIXQ.fixed = true; if (u === 'cpu') return (PIXQ.path = 'cpu');
  return (PIXQ.path = u !== 'gl' && typeof document !== 'undefined' && document.body && typeof document.createElementNS === 'function' && x && 'filter' in x ? '2d' : 'gl'); }
// Z435 (D871): the 2D pass is the GPU's own filters in Chrome (under 1 ms); in Firefox the canvas is drawn by the CPU and its 16 SVG filters a
// frame took 12 ms at Retina size (the Nucbox, z435_host_fps_probe --layers) — there the same levels and dither in JS over the small picture's own
// pixels (pixQuantCPU: a table, ~1 ms; a CPU canvas reads its pixels for free). Measured, not guessed by the browser's name: the 2D pass's mean
// over PIXQT.look frames (after PIXQT.warm: the filters being made) above PIXQT.max ms → the JS pass on trial, timed the same way; it stays only
// when it is faster than the 2D pass was (a GPU canvas's getImageData can cost more than the filters — review of zmpgra), else back to 2D for
// good (PIXQT.why says which); ?pixq= fixes one.
const PIXQT = { n: 0, ms: 0, warm: 4, look: 20, max: 3, why: '', m2d: 0 };
function pixQTime(ms) {   // one frame's levels pass (the path in force: '2d', or 'cpu' on trial)
  if (PIXQ.fixed || (PIXQ.path !== '2d' && PIXQ.path !== 'cpu')) return; const T = PIXQT; if (++T.n <= T.warm) return; T.ms += ms; if (T.n - T.warm < T.look) return;
  const m = T.ms / T.look; T.n = 0; T.ms = 0;
  if (PIXQ.path === '2d') { if (m > T.max) { T.m2d = m; PIXQ.path = 'cpu'; T.why = `filtr 2D ${m.toFixed(1)} ms na klatkę → JS (próba)`; } else PIXQ.fixed = true; return; }
  PIXQ.fixed = true; const ok = m < T.m2d; if (!ok) PIXQ.path = '2d';
  T.why = `filtr 2D ${T.m2d.toFixed(1)} ms na klatkę, JS ${m.toFixed(1)} ms → ${ok ? 'JS' : 'zostaje 2D'}`; }
function pixFilters() {   // the 16 cells' filters for these levels and strength (made again only when they change), and the cells' patterns (once)
  const key = PIX.lv + '/' + PIX.dith; if (PIXQ.svg && PIXQ.key === key) return true; const NS = 'http://www.w3.org/2000/svg', L1 = PIX.lv - 1, R = PIXQ.rmax;
  if (!PIXQ.pat) { PIXQ.pat = []; for (let k = 0; k < 16; k++) { const c = document.createElement('canvas'); c.width = c.height = 4; const x = c.getContext('2d'); if (!x) return false;
    x.fillStyle = '#fff'; x.fillRect(k & 3, k >> 2, 1, 1); PIXQ.pat.push(PIXQ.qx.createPattern(c, 'repeat')); } }
  let out = ''; const Y = '0.299 0.587 0.114 0 0 ';
  for (let k = 0; k < 16; k++) { const b = 0.5 + (pixBayer(k & 3, k >> 2) - 0.5) * PIX.dith;   // the cell's threshold, as the shader's
    const tab = Array.from({ length: 256 }, (_, c) => { const y = c / 255; if (y <= 0.002) return (1 / R).toFixed(5);
      const q = Math.pow(Math.floor(Math.pow(y, 1 / PIXGAM) * L1 + b) / L1, PIXGAM); return (Math.min(R, q / y) / R).toFixed(5); }).join(' ');
    out += `<filter id="furki-pixq-${k}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">`
      + `<feColorMatrix in="SourceGraphic" type="matrix" values="${Y + Y + Y}0 0 0 1 0" result="y"/><feComponentTransfer in="y" result="r">`
      + ['R', 'G', 'B'].map((c) => `<feFunc${c} type="discrete" tableValues="${tab}"/>`).join('') + '</feComponentTransfer>'
      + `<feComposite in="SourceGraphic" in2="r" operator="arithmetic" k1="${R}" k2="0" k3="0" k4="0"/></filter>`; }
  if (!PIXQ.svg) { PIXQ.svg = document.createElementNS(NS, 'svg'); PIXQ.svg.setAttribute('width', '0'); PIXQ.svg.setAttribute('height', '0'); PIXQ.svg.setAttribute('aria-hidden', 'true');
    PIXQ.svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none'; document.body.appendChild(PIXQ.svg); }
  PIXQ.svg.innerHTML = `<defs>${out}</defs>`; PIXQ.key = key; return true; }
function pixQuant2D(S, w, h, ox, oy) {   // the small picture, cell by cell, through its cell's filter; the canvas to draw back, or null (no filter here)
  try { const mk = () => { const c = document.createElement('canvas'); return [c, c.getContext('2d')]; };
    if (!PIXQ.Q) { [PIXQ.Q, PIXQ.qx] = mk(); [PIXQ.T, PIXQ.tx] = mk(); }
    const Q = PIXQ.Q, x = PIXQ.qx, T = PIXQ.T, t = PIXQ.tx; if (!x || !t || !pixFilters()) return null;
    for (const c of [Q, T]) if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    const M = typeof DOMMatrix === 'function' ? new DOMMatrix().translate(-ox, -oy) : null; x.setTransform(1, 0, 0, 1, 0, 0); t.setTransform(1, 0, 0, 1, 0, 0);
    for (let k = 0; k < 16; k++) { t.globalCompositeOperation = 'copy'; t.filter = `url(#furki-pixq-${k})`; t.drawImage(S, 0, 0); t.filter = 'none';
      const P = PIXQ.pat[k]; if (M && P.setTransform) P.setTransform(M); t.globalCompositeOperation = 'destination-in'; t.fillStyle = P; t.fillRect(0, 0, w, h);
      x.globalCompositeOperation = k ? 'lighter' : 'copy'; x.drawImage(T, 0, 0); }
    x.globalCompositeOperation = 'source-over'; t.globalCompositeOperation = 'source-over'; PIXQ.n++; return Q; }
  catch (e) { PIXQ.err = String(e && e.message || e); PIXQ.path = 'gl'; return null; } }
function pixLuma(r, gr, b, L1, th) {   // the factor a pixel's colour is scaled by: its luma to the nearest level (th: the dither's threshold)
  const Y = (0.299 * r + 0.587 * gr + 0.114 * b) / 255; if (Y <= 0.002) return 1;
  return Math.pow(Math.floor(Math.pow(Y, 1 / PIXGAM) * L1 + th) / L1, PIXGAM) / Y; }
function pixLut() {   // pixLuma for every luma byte (299·r + 587·g + 114·b, rounded) and each of the 16 dither cells, once per levels and strength
  const key = PIX.lv + '/' + PIX.dith; if (PIX.lut && PIX.lutKey === key) return PIX.lut; const T = new Float32Array(16 * 256), L1 = PIX.lv - 1;
  for (let c = 0; c < 16; c++) { const th = 0.5 + (pixBayer(c & 3, c >> 2) - 0.5) * PIX.dith;
    for (let y = 0; y < 256; y++) T[c * 256 + y] = y ? pixLuma(y, y, y, L1, th) : 1; }
  PIX.lut = T; PIX.lutKey = key; return T; }
function pixQuantCPU(x, w, h, ox, oy) {   // the same in JS (no WebGL): levels and the dither over the small picture's own pixels (a table, not pow)
  if (typeof x.getImageData !== 'function') return false; const im = x.getImageData(0, 0, w, h), d = im.data, T = pixLut();
  for (let j = 0; j < h; j++) { const row = ((j + oy) & 3) << 2;
    for (let i = 0, k = j * w * 4; i < w; i++, k += 4) { const f = T[(row | ((i + ox) & 3)) * 256 + ((299 * d[k] + 587 * d[k + 1] + 114 * d[k + 2] + 500) / 1000 | 0)];
      if (f !== 1) { d[k] *= f; d[k + 1] *= f; d[k + 2] *= f; } } }   // (Uint8ClampedArray: rounded and clamped)
  x.putImageData(im, 0, 0); return true; }
function pixScanPat(c, dp) {   // scanlines fixed to the screen: one dark row in every 2 CSS pixels
  const key = dp; if (PIX.scanPat && PIX.scanKey === key) return PIX.scanPat; let p = null;
  try { const s = document.createElement('canvas'); s.width = 1; s.height = 2 * dp; const x = s.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, dp, 1, dp);
    p = c.createPattern(s, 'repeat'); } catch (e) { p = null; }
  PIX.scanPat = p; PIX.scanKey = key; return p; }
// Z339 (D507, Michał 21.12: „linie wyznaczające płyty chodników zaczynają się zacierać w zależności od tego skąd się patrzy”): measured in the
// Nucbox's Chrome (z339_sampler_probe.mjs), drawImage shrinking the frame into the blocks samples bilinearly at each block's middle whatever
// imageSmoothingQuality says — at 2× LEKKO's 4-pixel block saw only its 2 middle pixels, RETRO's 6 only 2: a 1-pixel line elsewhere in a block
// vanished, and as the camera moved the street's joints slid in and out of the seen pixels. pixBox: the true average of the block's k × k
// pixels — k nearest samples at texel centres a row (each 1/k, added: 'lighter'), then k a column — the same at every place of the camera.
function pixBox(x, src, sx, sy, w, h, k) {   // the frame's k × k blocks from (sx, sy) into x's w × h, each the mean of its pixels
  if (!PIX.H) { PIX.H = document.createElement('canvas'); PIX.hx = PIX.H.getContext('2d'); } const H = PIX.H, y = PIX.hx, o = 0.5 - k / 2;
  if (H.width !== w || H.height !== h * k) { H.width = w; H.height = h * k; }
  for (const [c, from, n] of [[y, src, 0], [x, H, 1]]) { c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = false;
    for (let i = 0; i < k; i++) { c.globalCompositeOperation = i ? 'lighter' : 'copy';   // (tap i: texel jk + i of block j; its weight in bytes so
      c.globalAlpha = (Math.round(255 * (i + 1) / k) - Math.round(255 * i / k)) / 255;   // the k add up to exactly 255: no white clamped at 258)
      if (n) c.drawImage(from, 0, i + o, w, h * k, 0, 0, w, h); else c.drawImage(from, sx + i + o, sy, w * k, h * k, 0, 0, w, h * k); }
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; } }
function pixFrame(c, R) {   // the filter over this frame's part of the canvas (R.Wd × R.Hd from the context's translation — the split screen's half)
  if (!pixOn() || typeof document === 'undefined' || !c || typeof c.drawImage !== 'function') { if (typeof pixGpuIdle === 'function') pixGpuIdle();
    PIX.gpu = false; return null; }   // (Z467: the GL canvas hidden — the 2D picture is the whole one; its memory given back after a while)
  const T = typeof c.getTransform === 'function' ? c.getTransform() : null; if (T && (T.a !== 1 || T.b !== 0 || T.c !== 0 || T.d !== 1)) return null;
  const tx = T ? Math.round(T.e) : 0, ty = T ? Math.round(T.f) : 0, Wd = R.Wd, Hd = R.Hd; if (!(Wd >= 2 && Hd >= 2)) return null;
  const dp = pixDpr(), ps = pixPs(), t0 = performance.now();
  const [ax, ay] = pixAnchor(R), gx = ((ax % ps) + ps) % ps, gy = ((ay % ps) + ps) % ps;   // the grid's offset: fixed to the ground (Z501: at an anchor by the
  // camera, pixAnchor — was the ground's origin)
  const x0 = ps > 1 ? gx - ps : 0, y0 = ps > 1 ? gy - ps : 0, w = Math.ceil(Wd / ps) + (ps > 1 ? 1 : 0), h = Math.ceil(Hd / ps) + (ps > 1 ? 1 : 0);
  // (v249 close: the blocks for every phase of the grid — ⌈(Wd − x0) / ps⌉ is at most this. Counted from the phase, an odd block (ŚREDNIO: 3 device
  // px at 1×, 5 at 2×; RETRO 3 at 1×) made the width toggle by one as the camera moved — 278 / 279 at 832 px — and every work canvas (S, H, T, Q,
  // the GL pass's) was made again in most frames: the map tour 1340–1400 ms instead of 830, its long task 210–330 ms on the Nucbox (v248: LEKKO, 2 px))
  const ox = ((-Math.round((ax - x0) / ps)) % 4 + 4) % 4, oy = ((-Math.round((ay - y0) / ps)) % 4 + 4) % 4;   // the dither from the anchor
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  c.beginPath(); c.rect(tx, ty, Wd, Hd); c.clip();   // (the split screen: never over the other half)
  const crt = pixCrt(), C = c.canvas || cv;
  if ((ps > 1 || PIX.lv >= 2) && !crt && (PIX.box || ps === 1) && !tx && !ty && Wd === C.width && Hd === C.height && typeof pixGpuFrame === 'function'
    && pixGpuFrame(C, { x0, y0, w, h, ps, ox, oy, lv: PIX.lv, dith: PIX.dith })) { c.clearRect(tx, ty, Wd, Hd); PIX.cpu = false; PIXQ.on = false; PIX.gpu = true; }   // Z467
  else { if (typeof pixGpuIdle === 'function') pixGpuIdle(); PIX.gpu = false; }   // (view_pixgpu.js: the whole frame on the GPU)
  if (!PIX.gpu && (ps > 1 || PIX.lv >= 2 || crt)) {
    if (!PIX.S) { PIX.S = document.createElement('canvas'); PIX.sx = PIX.S.getContext('2d'); }
    const S = PIX.S, x = PIX.sx; if (S.width !== w || S.height !== h) { S.width = w; S.height = h; }
    if (ps > 1 && PIX.box) pixBox(x, c.canvas || cv, tx + x0, ty + y0, w, h, ps); else {   // Z339: the true mean of each block (?pixbox=0: as before)
      x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'copy'; x.imageSmoothingEnabled = ps > 1; if ('imageSmoothingQuality' in x) x.imageSmoothingQuality = 'medium';
      x.drawImage(c.canvas || cv, tx + x0, ty + y0, w * ps, h * ps, 0, 0, w, h); x.globalCompositeOperation = 'source-over'; }
    let src = S; PIX.cpu = false;
    if (PIX.lv >= 2) { const m = pixQMode(x), t1 = performance.now();   // Z435: the JS pass where the 2D one is slow (pixQTime)
      const q = m === 'cpu' ? null : (m === '2d' && pixQuant2D(S, w, h, ox, oy)) || pixQuantGL(S, w, h, ox, oy); PIXQ.on = !!q && q === PIXQ.Q;
      if (q) src = q; else PIX.cpu = pixQuantCPU(x, w, h, ox, oy); if (!PIXQ.fixed) pixQTime(performance.now() - t1); }
    if (!(crt && crtWorld(c, src, { ps, w, h, x0, y0, tx, ty, Wd, Hd }))) { c.imageSmoothingEnabled = false; c.drawImage(src, 0, 0, w, h, tx + x0, ty + y0, w * ps, h * ps); } }
  if (PIX.scan > 0) { const p = pixScanPat(c, Math.max(1, Math.round(dp))); if (p) { c.globalAlpha = PIX.scan; c.fillStyle = p; c.fillRect(tx, ty, Wd, Hd); } }
  c.restore();
  const ms = performance.now() - t0; PIX.ms = PIX.n ? PIX.ms * 0.95 + ms * 0.05 : ms; PIX.n++; if (typeof pixGpuTime === 'function') pixGpuTime(ms, PIX.gpu);
  PIX.last = { ps, w, h, gx, gy, ox, oy, gl: !!PIX.gl && !PIX.cpu && !PIXQ.on && !PIX.gpu, q2d: !!PIXQ.on, cpu: PIX.cpu, gpu: !!PIX.gpu }; return PIX.last; }
// Z339 (D507) part 2: the true mean alone made it worse — a joint of PAT.pave (1 texel of the 64 a block: 1–3 device px) in a 5–6 px block came
// out 4–10 luma darker than the slab, under a third of one level of RETRO (12 levels: ~24 luma) or ŚREDNIO, and the dither (strength 0.5: its
// thresholds within the middle half of a level) never let it cross: the joints vanished from everywhere (zuwA-shots/z339a). Thin lines are
// pre-filtered: while the filter makes blocks, the pavement's pattern is drawn on the blocks' grid — a slab n whole blocks (n = 0.25 b in blocks,
// rounded; under 3: a joint every two slabs), the joint one block wide in its colour, the tile anchored at the ground's origin rounded (the
// blocks' own grid, pixFrame's gx, gy): each joint fills its blocks and is the same from every place of the camera. Zooming changes n now and
// then (the grid's phase jumps a slab); ?pixbox=0 or BEZ FILTRA: PAT.pave as it was. Through R.anchor (the layers ask for PAT.pave by it).
// The joint 1.5× as far from the slab as MAT.paveJoint (PIXPAVE.k): in a building's shade the slab–joint step shrinks with the light, and at
// 1× a vertical joint of ŚREDNIO kept 1 row in 3 there (zuwA-shots/z339c); at 1.5× it stays above one level of ŚREDNIO in the shade.
// Z501 (Michał 31.12: „Tekstura chodnika przy szybszej jeździe zdaje się przesuwać i animować”; D2540, OWN): the blocks' grid, the dither's 4 × 4
// cells and the pavement's tile (PIXPAVE: a slab n whole blocks) were all counted from the ground's ORIGIN (R.X(0), R.Y(0)) — a fixed number
// of device pixels a period, while the world scales with the zoom. Standing or cruising (one zoom) they moved with the ground; but the camera
// zooms out with speed (model.js stepCamera: h from 1 to 2.05 as the car gathers speed, back as it slows, and a little with every touch of the
// gas), and a pattern of fixed pixels pinned to a point 100–300 b away (the board's corner) slid over the street by distance × the zoom's change:
// measured (v281h_chodnik_test.mjs, the real camera driving a 60 b street) up to half a slab a frame — the joints and the dither crawling, the
// eye seeing them swim against the kerbs. Now they are counted from an ANCHOR by the camera: a world point that stays put while it is within
// half a period of the picture's middle, and when the camera leaves it, moves by whole periods of the pattern AT THIS ZOOM (P / sc: P the
// common period of the grid, the dither and the slab, lcm(4, n) blocks) — its screen point moves by exactly P pixels, so moving it changes
// nothing on the screen. Driving at one zoom: as before; while the zoom changes: the pattern exact at the picture's middle, off by the
// half-view × the zoom's change at its edges (a pixel or two a frame — the street's own scaling), never the board's corner's 300 b. Per
// viewer (the split screen: each half its own). PIXANC.on false (?pixkotwica=0): the ground's origin as v280.
const PIXANC = { on: typeof CITYSW === 'function' ? CITYSW('pixkotwica', true, 'view') : true, by: new Map(), moves: 0 };
const PIXSNAP = { on: typeof CITYSW === 'function' ? CITYSW('pixsnap', true, 'view') : true };   // Z501 (D2541): the camera in whole pixels (render.js drawFrame; D2784: from there)
function pixSlab(sc, ps) { let n = Math.round(0.25 * sc / ps); if (n < 3) n = Math.max(3, Math.round(0.5 * sc / ps)); return n; }   // (pixPave's slab in blocks)
function pixAnchor(R) {   // → [ox, oy]: the device pixel the grid, the dither and the pavement's tile are counted from this frame (whole pixels)
  if (!PIXANC.on || !(R.sc > 0) || !Number.isFinite(R.cx)) return [Math.round(R.X(0)), Math.round(R.Y(0))];
  const ps = pixOn() && PIX.box ? pixPs() : 1, n = ps > 1 ? pixSlab(R.sc, ps) : 1, gcd = (a, b) => (b ? gcd(b, a % b) : a), P = (4 * n / gcd(4, n)) * ps, step = P / R.sc;
  const key = typeof VP === 'function' && W && W.players ? VP().id : 0; let A = PIXANC.by.get(key);
  if (!A || A.R === R) { if (!A) PIXANC.by.set(key, (A = { x: Math.round(R.cx / step) * step, y: Math.round(R.cy / step) * step, R: null, o: null })); else return A.o; }
  // (once a frame: pixPave and pixFrame the same; the first anchor on the origin's own lattice of periods — until the zoom changes, every
  // block, dither cell and slab exactly where v280 put them)
  const kx = Math.round((R.cx - A.x) / step), ky = Math.round((R.cy - A.y) / step); if (kx || ky) PIXANC.moves++;
  A.x += kx * step; A.y += ky * step; A.R = R; A.o = [Math.round(R.X(A.x)), Math.round(R.Y(A.y))]; return A.o; }
const PIXPAVE = { key: '', pat: null, on: false, n: 0, ps: 0, ox: 0, oy: 0, k: 1.5 };
const pixHex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));   // '#8a7c6c' → [138, 124, 108]
function pixPave(R) {   // this frame's pavement on the blocks' grid (R.anchor wrapped), or nothing
  const ps = pixOn() && PIX.box ? pixPs() : 1; PIXPAVE.on = false;
  if (ps < 2 || typeof PAT !== 'object' || !PAT.pave || typeof document === 'undefined' || typeof DOMMatrix !== 'function' || !(R.sc > 0)) return;
  let n = Math.round(0.25 * R.sc / ps); if (n < 3) n = Math.max(3, Math.round(0.5 * R.sc / ps));
  const key = n + '/' + ps;
  if (PIXPAVE.key !== key) { const c = document.createElement('canvas'), N = n * ps; c.width = c.height = N; const x = c.getContext('2d'); if (!x) return;
    const a = pixHex(MAT.pave), b = pixHex(MAT.paveJoint), jc = a.map((v, i) => Math.max(0, Math.round(v + (b[i] - v) * PIXPAVE.k)));
    x.fillStyle = MAT.pave; x.fillRect(0, 0, N, N); x.fillStyle = `rgb(${jc.join(',')})`; x.fillRect(0, 0, ps, N); x.fillRect(0, 0, N, ps);
    PIXPAVE.pat = g.createPattern(c, 'repeat'); PIXPAVE.key = key; }
  const P = PIXPAVE.pat, a0 = R.anchor, [ox, oy] = pixAnchor(R); if (!P) return;   // (Z501: the anchor by the camera — was the ground's origin)
  Object.assign(PIXPAVE, { on: true, n, ps, ox, oy });
  R.anchor = (pat, px) => { if (pat !== PAT.pave) return a0(pat, px); P.setTransform(new DOMMatrix().translate(ox, oy)); return P; }; }
function layer_0950_pixPave(R) { pixPave(R); }   // Z339: before the ground (1000), so every layer's pavement is on the blocks' grid
function layer_8990_pix(R) { pixFrame(g, R); }   // Z328: the last world layer — the filter, then drawOverlays (the HUD) crisp over it
// (rank 1955: before ui.js (1960), whose first frame finds the page's layers once; USTAWIENIA → GRAFIKA is view_pix_menu.js, after the title)
