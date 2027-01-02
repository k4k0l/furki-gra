// @furki rank=1959 view
// furki sandbox — Z467 (Michał 27.12 18:19: „A propos rysowania procesorem... nie da się tutaj wykorzystać akceleracji i webgl?”; D1000, OWN):
// the pixel filter's whole pass (view_pix.js: the true mean of each ps × ps block, the levels of brightness with the 4×4 Bayer dither, the
// blocks drawn back) on the GPU. Firefox draws the 2D canvas with the CPU: at his size the filter's work — ten full-size copies for the blocks'
// means, then the blocks drawn back — was 9–14 ms of a 34–43 ms frame (Nucbox, zgpu matrix). Here the finished world (every layer below
// 8990) is put into one WebGL texture as it is (texImage2D of the canvas: no readback, the same texture every frame), one pass makes the small
// picture (a fragment a block: the mean of its texels, then the levels — the 2D pass's arithmetic, byte for byte: pixBox's byte weights, the
// luma byte, the factor, the channels rounded), a second draws it scaled up onto a WebGL canvas that lies right under #world; the world's part of
// the 2D canvas is then cleared, so the HUD drawn after (texts, map, menus, the snowflakes) shows over the GPU's picture, as crisp as before.
// Only for the whole canvas in one view (the split screen's halves, the CRT look — view_crt.js reads the 2D canvas — keep the 2D pass), never
// on an automated page (navigator.webdriver: ~40 probes read #world's own pixels) nor ?test / ?scena unless ?gpu=1; ?gpu=0 never. No WebGL,
// a shader that will not build, an error or a lost context → today's 2D pass (the canvas under hidden), a restored context builds it again.
// pixShotSource(): what the screenshots (uwagi.js, view_oko.js, testapi.js) copy — #world alone, or both canvases put together. View only.
// Review of zgpu (27.12): (1) measured, not assumed — for each canvas size and block the GPU pass is timed over PGT.look frames; above PGT.fast ms
// (Firefox: the upload of a CPU canvas) the 2D pass is timed too and the faster one kept for that size (a browser whose 2D canvas lives on the
// card and must be read back, a software WebGL, a small canvas after view_res.js stepped down); ?gpu=2 always the GPU (the same-frame probe).
// (2) Never a cleared world with nothing under it: a lost context (before its event), a canvas over MAX_TEXTURE_SIZE / the viewport's limit,
// a drawing buffer the browser cut down → the 2D pass that frame. (3) Not on a software WebGL (failIfMajorPerformanceCaveat) nor without
// highp in the fragment shader (the texture coordinates of a 2576 px canvas). (4) An error: said once (the console's log, the „filtr:” line),
// the 2D pass for 600 frames, then the GPU again; the third error, a shader that will not build → the 2D pass for good and the context given
// back. (5) The GL canvas's memory (the frame's texture, the drawing buffer: ~2 × 18 MB at 2576 × 1754) given back while the 2D pass runs
// (300 frames off, the 2D pass chosen, the end). (6) Placed by getBoundingClientRect in its containing block, unrounded; a #world hidden by the
// page's CSS hides it at once (the MutationObserver), not at the next frame.
const PIXGPU = { url: null, force: false, tried: false, retry: false, gl: null, c: null, err: '', said: '', lost: false, dead: false, shown: false, n: 0, ms: 0,
  geo: '', geoN: 0, vis: false, css: '', last: null, bg: null, idle: 0, wait: 0, fails: 0 };
const PGT = { key: '', st: '', n: 0, ms: 0, warm: 4, look: 20, hold: 0, gpu: 0, d2: 0, fast: 2, why: '', asked: false };   // the GPU-or-2D trial (pixGpuPick)
try { const q = new URLSearchParams(typeof location !== 'undefined' ? location.search : ''), v = q.get('gpu');
  PIXGPU.url = v === '0' ? false : v === '1' || v === '2' ? true : null; PIXGPU.force = v === '2'; PIXGPU.probe = q.has('test') || q.has('scena'); } catch (e) { PIXGPU.url = null; }
function pixGpuWant() {   // the GPU pass may be tried here (the address, an automated page, a document to put a canvas in, no recent error)
  if (PIXGPU.url === false || PIXGPU.lost || PIXGPU.dead || typeof document === 'undefined' || !document.createElement) return false;
  if (PIXGPU.wait > 0) { PIXGPU.wait--; return false; }   // (after an error: frames on the 2D pass, then the GPU again)
  if (PIXGPU.url === true) return true; if (PIXGPU.probe) return false;
  return !(typeof navigator === 'object' && navigator && navigator.webdriver); }
function pixGpuSay(lvl, text) {   // a reason the 2D pass runs: in the diagnostics (PIXGPU.err), said once in the console's log and the browser's console
  PIXGPU.err = text; if (PIXGPU.said === text) return; PIXGPU.said = text;
  if (typeof konLog === 'function') konLog(lvl, 'grafika', 'filtr pikseli: ' + text);
  if (typeof console === 'object' && console) (lvl === 'warn' ? console.warn : console.info).call(console, 'furki: filtr pikseli — ' + text); }
function pixGpuStatus(short) {   // where the filter runs (view_konsola.js „filtr:”, the network page's line)
  if (PIXGPU.shown) return 'GPU'; if (short) return '2D';
  return '2D' + (PIXGPU.err ? ` (${PIXGPU.err})` : PGT.st === '2D' ? ` (tu szybszy: ${PGT.why})` : ''); }
const PGVS = 'attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }';
// pass 1: a fragment a block — (i, j) from the bottom-left of the w × h target, the block's texels from (x0 + i ps, y0 + j ps) in the frame's
// texture (row 0 = the canvas's top: uploaded unflipped), their mean as pixBox makes it (byte weights, rounded after each tap), then pixQuantCPU's levels
const PGHI = 'precision highp float;\n';   // (pixGpuBuild refuses a GPU without highp fragments: /T of a 2576 px texture loses texels at mediump)
const PGFS1 = PGHI + ` uniform sampler2D t; uniform vec2 T; uniform vec2 o; uniform float ps; uniform vec2 off; uniform float L; uniform float D;
  uniform float G; uniform float Wt[16]; float m2(float a, float b) { return mod(2.0 * a + 3.0 * b, 4.0); }
  void main() { vec2 b = floor(gl_FragCoord.xy); vec2 s0 = o + b * ps; vec3 c = vec3(0.0);
    for (int y = 0; y < 16; y++) { if (float(y) >= ps) break; vec3 r = vec3(0.0);
      for (int x = 0; x < 16; x++) { if (float(x) >= ps) break;
        r = floor(r + texture2D(t, (s0 + vec2(float(x), float(y)) + 0.5) / T).rgb * Wt[x] + 0.5); }
      c = floor(c + r * Wt[y] / 255.0 + 0.5); }
    if (L >= 2.0) { float yb = floor((299.0 * c.r + 587.0 * c.g + 114.0 * c.b + 500.0) / 1000.0);
      if (yb > 0.0) { vec2 q = mod(b + off, 4.0); float th = 0.5 + ((4.0 * m2(mod(q.x, 2.0), mod(q.y, 2.0)) + m2(floor(q.x / 2.0), floor(q.y / 2.0)) + 0.5) / 16.0 - 0.5) * D;
        float Y = yb / 255.0, f = pow(floor(pow(Y, 1.0 / G) * (L - 1.0) + th) / (L - 1.0), G) / Y; c = clamp(floor(c * f + 0.5), 0.0, 255.0); } }
    gl_FragColor = vec4(c / 255.0, 1.0); }`;
// pass 2: each pixel of the canvas (from its top-left) takes its block's colour — drawImage(S, …, x0, y0, w ps, h ps) with smoothing off (the
// pixel's centre divided: an edge pixel's 6 n / 6 came out n − ε on the Radeon, a whole column of blocks one block off at RETRO)
const PGFS2 = PGHI + ` uniform sampler2D s; uniform vec2 S; uniform vec2 o; uniform float ps; uniform float H;
  void main() { vec2 px = vec2(gl_FragCoord.x - 0.5, H - gl_FragCoord.y + 0.5 - 1.0); vec2 b = floor((px - o + 0.5) / ps);
    gl_FragColor = texture2D(s, (b + 0.5) / S); }`;
function pixGpuWeights(k) {   // tap i's weight in bytes, as pixBox gives it (the k add up to 255)
  const w = new Float32Array(16); for (let i = 0; i < k && i < 16; i++) w[i] = Math.round(255 * (i + 1) / k) - Math.round(255 * i / k); return w; }
function pixGpuBuild() {   // the canvas, its context, the two programs, the frame's texture, the blocks' target — once (again after a restored context)
  if (PIXGPU.gl) return PIXGPU.gl; if (PIXGPU.dead || (PIXGPU.tried && !PIXGPU.retry)) return null; PIXGPU.tried = true; PIXGPU.retry = false;
  try {
    const c = PIXGPU.c || document.createElement('canvas'); PIXGPU.c = c;
    if (!c.dataset.furki) { c.dataset.furki = 'pixgpu'; c.setAttribute('aria-hidden', 'true'); c.width = 1; c.height = 1;
      c.addEventListener('webglcontextlost', (e) => { if (PIXGPU.dead) return; e.preventDefault(); PIXGPU.lost = true; PIXGPU.gl = null; pixGpuHide();
        pixGpuSay('warn', 'kontekst WebGL utracony'); });
      c.addEventListener('webglcontextrestored', () => { if (PIXGPU.dead) return; PIXGPU.lost = false; PIXGPU.retry = true; PIXGPU.err = ''; PIXGPU.said = ''; PGT.key = ''; }); }
    const gl = c.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, premultipliedAlpha: true, preserveDrawingBuffer: false,
      powerPreference: 'high-performance', failIfMajorPerformanceCaveat: !PIXGPU.force });
    if (!gl || typeof gl.createShader !== 'function') { PIXGPU.dead = true; pixGpuSay('info', 'brak sprzętowego WebGL'); return null; }
    const hp = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT); if (!hp || hp.precision < 23) throw new Error('brak highp w shaderze');
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'shader'); return s; };
    const prog = (fs, names) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, PGVS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs));
      gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'link');
      const u = {}; for (const n of names) u[n] = gl.getUniformLocation(p, n); return { p, u }; };
    const P1 = prog(PGFS1, ['t', 'T', 'o', 'ps', 'off', 'L', 'D', 'G', 'Wt']), P2 = prog(PGFS2, ['s', 'S', 'o', 'ps', 'H']);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const tex = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]])
        gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
    const F = tex(), B = tex(), fbo = gl.createFramebuffer();
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
    const vp = gl.getParameter(gl.MAX_VIEWPORT_DIMS) || [4096, 4096];
    PIXGPU.gl = { gl, P1, P2, F, B, fbo, bw: 0, bh: 0, fw: 0, fh: 0, big: false, max: gl.getParameter(gl.MAX_TEXTURE_SIZE) || 4096, vpw: vp[0], vph: vp[1], chk: 2 };
  } catch (e) { pixGpuDrop('shader się nie zbudował (' + String(e && e.message || e).slice(0, 100) + ')'); }
  return PIXGPU.gl; }
function pixGpuFree() {   // the frame's and the blocks' textures and the GL canvas down to 1 px: what the GPU pass held, given back while the 2D pass runs
  const c = PIXGPU.c; if (c && (c.width > 1 || c.height > 1)) { c.width = 1; c.height = 1; PIXGPU.geo = ''; }
  const G = PIXGPU.gl; if (!G || !G.big) return; const { gl } = G; G.big = false; G.bw = 0; G.bh = 0; G.fw = 0; G.fh = 0;
  try { for (const t of [G.F, G.B]) { gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); } }
  catch (e) { G.big = false; } }
function pixGpuDrop(why) {   // for good: the 2D pass, the textures and the context given back (WEBGL_lose_context; its event is ignored)
  pixGpuHide(); pixGpuFree(); PIXGPU.dead = true;
  try { const gl = PIXGPU.gl ? PIXGPU.gl.gl : PIXGPU.c && PIXGPU.c.getContext('webgl'), x = gl && gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); }
  catch (e) { PIXGPU.gl = null; }
  PIXGPU.gl = null; pixGpuSay('warn', why + ' — filtr 2D do końca'); }
function pixGpuFail(e) {   // an error in the pass: the 2D pass now, the GPU again after 600 frames (a passing hitch), the third error ends it
  const why = String(e && e.message || e).slice(0, 100); PIXGPU.fails++; pixGpuHide();
  if (PIXGPU.fails >= 3) { pixGpuDrop('błąd WebGL (' + why + ')'); return; }
  pixGpuFree(); PIXGPU.wait = 600; if (PIXGPU.gl) PIXGPU.gl.chk = 2; pixGpuSay('warn', `błąd WebGL (${why}) — filtr 2D, za chwilę próba znowu`); }
function pixGpuIdle() {   // a frame the GPU did not draw (pixFrame): the GL canvas hidden, its memory given back after 300 such frames
  pixGpuHide(); if (++PIXGPU.idle >= 300 && PGT.st !== '2d') pixGpuFree(); }
// The GPU or the 2D pass, measured where it runs (review of zgpu): a key a canvas size and block; the GPU pass on trial first (PGT.warm frames
// not counted, then the mean of PGT.look); at most PGT.fast ms (Chrome: 0.2) it stays; slower (Firefox's upload of a CPU canvas: 5 ms at
// 2576 × 1754) → the 2D pass on trial the same way (after its own JS-or-SVG choice, pixQTime, or 150 frames) and the faster one kept for that key.
function pixGpuPick(cv, f) {   // this frame (the whole canvas, eligible): may the GPU draw it?
  PGT.asked = true; if (PIXGPU.force) return true; const key = cv.width + '×' + cv.height + '/' + f.ps;
  if (PGT.key !== key) { PGT.key = key; PGT.st = 'gpu'; PGT.n = 0; PGT.ms = 0; PGT.hold = 0; }
  return PGT.st === 'gpu' || PGT.st === 'GPU'; }
function pixGpuTime(ms, gpu) {   // pixFrame's time for a frame pixGpuPick was asked about: the trial's sample
  if (!PGT.asked) return; PGT.asked = false; const T = PGT; if (PIXGPU.force || T.st !== 'gpu' && T.st !== '2d') return;
  if ((T.st === 'gpu') !== gpu) return;   // (the GPU pass fell back this frame: its own reason, not a sample)
  if (T.st === '2d' && typeof PIXQ === 'object' && PIXQ && !PIXQ.fixed && ++T.hold < 150) return;
  if (++T.n <= T.warm) return; T.ms += ms; if (T.n - T.warm < T.look) return; const m = T.ms / T.look; T.n = 0; T.ms = 0;
  if (T.st === 'gpu') { T.gpu = m; if (m <= T.fast) { T.st = 'GPU'; T.why = `GPU ${m.toFixed(1)} ms na klatkę przy ${T.key}`; } else T.st = '2d'; return; }
  T.d2 = m; T.st = m < T.gpu ? '2D' : 'GPU'; T.why = `GPU ${T.gpu.toFixed(1)} ms, 2D ${m.toFixed(1)} ms na klatkę przy ${T.key} → ${T.st}`;
  if (T.st === '2D') { pixGpuHide(); pixGpuFree(); } }
function pixGpuBox(cv, cs, fixed) {   // #world's content box, unrounded, where the GL canvas's box goes: in the viewport (fixed) or in its containing block
  const r = cv.getBoundingClientRect(), n = (k) => parseFloat(cs[k]) || 0, bl = n('borderLeftWidth') + n('paddingLeft'), bt = n('borderTopWidth') + n('paddingTop');
  let x = r.left + bl, y = r.top + bt; const w = r.width - bl - n('borderRightWidth') - n('paddingRight'), h = r.height - bt - n('borderBottomWidth') - n('paddingBottom');
  if (!fixed) { let P = cv.parentElement; while (P && P !== document.body && P !== document.documentElement && getComputedStyle(P).position === 'static') P = P.parentElement;
    if (P && getComputedStyle(P).position !== 'static') { const p = P.getBoundingClientRect(); x += P.scrollLeft - p.left - P.clientLeft; y += P.scrollTop - p.top - P.clientTop; }
    else { x += window.scrollX || 0; y += window.scrollY || 0; } }   // (no positioned ancestor: the document's own box)
  return { left: x, top: y, width: w, height: h }; }
function pixGpuSeen(cv) { const cs = getComputedStyle(cv); return cs.visibility !== 'hidden' && cs.display !== 'none'; }
function pixGpuPlace(cv) {   // the GL canvas right under #world: the same place, size, stacking and visibility — looked at again when something may
  // have moved it (the canvas resized, the window, a class or style of the page's body or of #world: a MutationObserver), else every 120 frames
  const c = PIXGPU.c, key = cv.width + 'x' + cv.height; if (!c) return false;
  if (!c.parentNode || c.nextSibling !== cv) { if (!cv.parentNode) return false; cv.parentNode.insertBefore(c, cv); PIXGPU.geo = ''; }
  if (!PIXGPU.mo && typeof MutationObserver === 'function') {
    const dirty = () => { PIXGPU.geo = ''; if (PIXGPU.shown && !pixGpuSeen(cv)) pixGpuHide(); };   // (#world hidden by the page: at once, frames or not)
    PIXGPU.mo = new MutationObserver(dirty);
    for (const el of [document.documentElement, document.body, cv]) if (el) PIXGPU.mo.observe(el, { attributes: true, attributeFilter: ['class', 'style', 'hidden'] });
    if (typeof addEventListener === 'function') addEventListener('resize', dirty); }
  if (PIXGPU.geo === key && ++PIXGPU.geoN % 120) return PIXGPU.vis; PIXGPU.geo = key; PIXGPU.geoN = 0;
  const cs = getComputedStyle(cv), pos = cs.position === 'fixed' ? 'fixed' : 'absolute';
  if (cs.position === 'static') cv.style.position = 'relative';   // (a positioned GL canvas would otherwise paint over a static #world)
  const r = pixGpuBox(cv, cs, pos === 'fixed');
  const css = `position:${pos};left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;margin:0;border:0;padding:0;display:block;`
    + `pointer-events:none;z-index:${cs.zIndex};visibility:${PIXGPU.shown ? 'visible' : 'hidden'}`;
  if (PIXGPU.css !== css) { c.style.cssText = css; PIXGPU.css = css; }   // (compared with what was set: the browser's own cssText is normalized)
  if (c.width !== cv.width || c.height !== cv.height) { c.width = cv.width; c.height = cv.height; }
  PIXGPU.vis = r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none'; PIXGPU.geo = cv.width + 'x' + cv.height; return PIXGPU.vis; }
function pixGpuShow(cv) {   // #world's own background (the town page's dark one) would cover the GL canvas where the 2D one is clear
  if (PIXGPU.shown) return; PIXGPU.shown = true; PIXGPU.bg = cv.style.background; cv.style.background = 'transparent'; PIXGPU.c.style.visibility = 'visible';
  PIXGPU.css = ''; }
function pixGpuHide() {
  if (!PIXGPU.shown) return; PIXGPU.shown = false; const cv = typeof document !== 'undefined' && document.getElementById('world');
  if (cv) cv.style.background = PIXGPU.bg || ''; if (PIXGPU.c) PIXGPU.c.style.visibility = 'hidden'; PIXGPU.css = ''; }
// the filter's pass on the GPU for the frame on `cv` (the whole canvas): x0, y0 the blocks' grid, w × h blocks of ps device px, ox, oy the
// dither's phase, lv / dith the levels (lv < 2: blocks only). true: drawn on the GL canvas (the caller clears the world off the 2D canvas)
function pixGpuFrame(cv, f) {
  if (!pixGpuWant()) { pixGpuHide(); return false; } const G = pixGpuBuild(); if (!G || f.ps > 16) { pixGpuHide(); return false; }
  if (!pixGpuPick(cv, f)) { pixGpuHide(); return false; }
  const t0 = performance.now(), { gl, P1, P2 } = G;
  if (gl.isContextLost()) { PIXGPU.lost = true; PIXGPU.gl = null; pixGpuHide(); return false; }   // (lost, its event still to come)
  if (cv.width > G.max || cv.height > G.max || cv.width > G.vpw || cv.height > G.vph) {
    pixGpuSay('info', `płótno ${cv.width}×${cv.height} ponad granicę karty (${Math.min(G.max, G.vpw, G.vph)})`); pixGpuHide(); return false; }
  try {
    if (!pixGpuPlace(cv)) { pixGpuHide(); return false; }
    if (gl.drawingBufferWidth !== PIXGPU.c.width || gl.drawingBufferHeight !== PIXGPU.c.height) {
      pixGpuSay('info', `bufor WebGL przycięty do ${gl.drawingBufferWidth}×${gl.drawingBufferHeight}`); pixGpuHide(); return false; }
    const nw = G.fw !== cv.width || G.fh !== cv.height || !G.big; if (nw) { G.fw = cv.width; G.fh = cv.height; G.chk = 2; }   // (a new size: its allocation checked)
    // (the same size: the texture's storage kept, only its pixels sent — the zgpu soak: Chrome's GPU process grew 685 → 864 MB in 10 min with
    // a texImage2D every frame, its 2D control 655 → 730)
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, G.F);
    if (nw) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv); else gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, cv);
    G.big = true;
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, G.B);
    if (G.bw !== f.w || G.bh !== f.h) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, f.w, f.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); G.bw = f.w; G.bh = f.h; G.chk = 2;
      gl.bindFramebuffer(gl.FRAMEBUFFER, G.fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, G.B, 0);
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('framebuffer'); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, G.fbo); gl.viewport(0, 0, f.w, f.h); gl.useProgram(P1.p);
    gl.uniform1i(P1.u.t, 0); gl.uniform2f(P1.u.T, cv.width, cv.height); gl.uniform2f(P1.u.o, f.x0, f.y0); gl.uniform1f(P1.u.ps, f.ps);
    gl.uniform2f(P1.u.off, f.ox, f.oy); gl.uniform1f(P1.u.L, f.lv >= 2 ? f.lv : 0); gl.uniform1f(P1.u.D, f.dith); gl.uniform1f(P1.u.G, PIXGAM);
    if (G.wk !== f.ps) { G.wk = f.ps; gl.uniform1fv(P1.u.Wt, pixGpuWeights(f.ps)); }   // (pixBox's byte weights from JS: a shader's 255 i / 6 is not exact)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    pixGpuDraw(G, f); PIXGPU.last = f;
    if (G.chk > 0) { G.chk--; const e = gl.getError(); if (e) throw new Error('GL ' + e); }   // (two frames after a new size only: getError waits for the GPU)
    pixGpuShow(cv); PIXGPU.idle = 0; if (PIXGPU.err && !PIXGPU.lost) PIXGPU.err = '';
  } catch (e) { pixGpuFail(e); return false; }
  const ms = performance.now() - t0; PIXGPU.ms = PIXGPU.n ? PIXGPU.ms * 0.95 + ms * 0.05 : ms; PIXGPU.n++; return true; }
function pixGpuDraw(G, f) {   // pass 2: the blocks onto the GL canvas (also again for a screenshot: the texture of blocks is kept)
  const { gl, P2 } = G; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, PIXGPU.c.width, PIXGPU.c.height); gl.useProgram(P2.p);
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, G.B); gl.uniform1i(P2.u.s, 1); gl.uniform2f(P2.u.S, f.w, f.h); gl.uniform2f(P2.u.o, f.x0, f.y0);
  gl.uniform1f(P2.u.ps, f.ps); gl.uniform1f(P2.u.H, PIXGPU.c.height); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
function pixShotSource() {   // the picture as shown: #world, or (the GPU pass on) the blocks drawn again with #world's HUD over them
  const cv = typeof document !== 'undefined' && document.getElementById('world'); if (!cv || !PIXGPU.shown || !PIXGPU.gl || !PIXGPU.last) return cv;
  try { pixGpuDraw(PIXGPU.gl, PIXGPU.last); const o = document.createElement('canvas'); o.width = cv.width; o.height = cv.height; const x = o.getContext('2d');
    x.drawImage(PIXGPU.c, 0, 0); x.drawImage(cv, 0, 0); return o; } catch (e) { return cv; } }
