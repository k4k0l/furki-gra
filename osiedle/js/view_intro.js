// @furki rank=2000 view
// furki — Z251 (Michał 8.12: „Mam prośbę o dodanie jeszcze podczas startu planszy przelotu 3D nad miastem w dużym oddaleniu i zoom na
// playera w miejscu startu”; the details OWN, D152). A board started from the start screen (MIASTO, OSIEDLE, STARE MIASTO: the menu's hide() on
// the same page, or the page it opens with ?play=1) opens with a camera flight: high over the far end of the town, tilted in 3D, over its
// districts (the board's own CITY.areas, their names as captions; the estate: from its far corner over its middle) down to straight above
// you, then a descent into the game's own frame — at the end exactly the game's camera, no jump. 8 s; any key, click or touch ends it at once.
// One lens all the way (the game's frame: sc·E px at a depth of 1 b; a storey is 1 b, as the original's cubes): high over the town its own
// cheap picture (the minimap's painted board as a ground texture in perspective strips, the blocks as boxes, the traffic as dots); from 5.6 s
// the game's own frame, drawn with the viewer's zoom F and eye E raised (render.js draw — both put back after the frame), the high picture
// fading out over it (v222: the last stretch on a second, sharp picture of the ground round you — the whole board's, at 6–7 px a block on
// the big boards, was ×10 magnified there, blurred; at night both pictures in the game's light). View layer only: the world keeps running
// (as behind the start screen), nothing here writes W; off on ?test, ?scena,
// ?panel (the probes), ?intro=0, USTAWIENIA → PRZELOT NA STARCIE: NIE, a split screen and the network page (no start screen there); ?intro=1 on.
const INTRO = { T: 8, tA: 5.6, fade: 0.7, blend: 2.2, tilt: 52, top: 76, Fa: 3.6, hi: 1.8, alt: [0.22, 22, 90], ppb: 32, tex: 2048, strip: 3, near: 40,
  guard: 250, flat: new Set(['tree', 'post', 'fence', 'booth', 'kiosk', 'rail', 'crail', 'wall', 'bridge', 'ladder']), st: null, last: null,
  drive: new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyA', 'KeyS', 'KeyD']) };   // (Z426: the keys that end it and drive)
// (T: the whole flight, s; tA: the switch to the game's frame; Fa: the drawn zoom there (the game's ~1.4 standing); alt: the start's height,
// a share of the board's side within [22, 90] b, at least hi × the switch's; ppb: the texture's pixels a block, at most tex px a side;
// near: the half side of the sharp picture round you, b — 80 b at 25 px a block in 2048 px: ≤ 2.4 px on the screen a texture pixel till the switch)
const introSS = (x) => { const t = Math.max(0, Math.min(1, x)); return t * t * t * (t * (t * 6 - 15) + 10); };   // 0 → 1, flat at both ends
const introD = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
function introOff(search, kept, page) {   // why there is no flight here ('' — it flies): the address, the settings' choice, the page
  const q = new URLSearchParams(search || '');
  if (q.has('test') || q.has('scena')) return 'test'; if (q.get('intro') === '0') return 'intro=0'; if (!page) return 'page';
  if (q.get('intro') === '1') return ''; if (q.has('panel')) return 'panel'; return kept === false ? 'settings' : ''; }
function introSites(areas) {   // the board's districts: one per name (its largest part), at its middle
  const by = new Map();
  for (const A of areas || []) { const s = (A.x1 - A.x0) * (A.y1 - A.y0), o = by.get(A.name);
    if (!o || s > o.s) by.set(A.name, { name: A.name, x: (A.x0 + A.x1) / 2, y: (A.y0 + A.y1) / 2, s }); }
  return [...by.values()]; }
function introRoute(sites, end, WW, WH) {   // the flight's points: the district farthest from you, the one most on the way (else halfway), you
  let a, m = null, names = [];
  if (sites.length) { const f = sites.reduce((p, q) => (introD([q.x, q.y], end) > introD([p.x, p.y], end) ? q : p)); a = [f.x, f.y]; const L = introD(a, end);
    for (const s of sites) { if (s === f) continue; const P = [s.x, s.y], k = introD(a, P) + introD(P, end) - L;   // k: the detour through it
      if (introD(a, P) >= 0.25 * L && introD(P, end) >= 0.25 * L && k < 0.6 * L && (!m || k < m.k)) m = { s, k }; }
    names = [f.name, ...(m ? [m.s.name] : [])]; }
  else a = [WW / 2 + (WW / 2 - end[0]) * 0.3, WH / 2 + (WH / 2 - end[1]) * 0.3];   // (the estate: all of it in the picture — from its middle, a little beyond)
  const mid = m ? [m.s.x, m.s.y] : [(a[0] + end[0]) / 2, (a[1] + end[1]) / 2];
  return { pts: [a, mid, [end[0], end[1]]], names }; }
function introPath(pts, n = 48) {   // the route as a smooth curve (Catmull–Rom), n samples a leg, the length along it and the heading (unwound)
  const P = [pts[0], ...pts, pts[pts.length - 1]], S = [], L = [0], H = [];
  for (let i = 1; i < P.length - 2; i++) for (let k = 0; k < n || (i === P.length - 3 && k === n); k++) { const t = k / n, t2 = t * t, t3 = t2 * t;
    const f = (j) => 0.5 * (2 * P[i][j] + (P[i + 1][j] - P[i - 1][j]) * t + (2 * P[i - 1][j] - 5 * P[i][j] + 4 * P[i + 1][j] - P[i + 2][j]) * t2
      + (3 * P[i][j] - P[i - 1][j] - 3 * P[i + 1][j] + P[i + 2][j]) * t3);
    S.push([f(0), f(1)]); if (S.length > 1) L.push(L[L.length - 1] + introD(S[S.length - 1], S[S.length - 2])); }
  let h = 0;
  for (let i = 0; i < S.length; i++) { const a = S[Math.min(i, S.length - 2)], b = S[Math.min(i + 1, S.length - 1)], dx = b[0] - a[0], dy = b[1] - a[1];
    if (Math.hypot(dx, dy) > 1e-9) { const g = Math.atan2(dx, dy) / D2R; h = H.length ? h + ((((g - h) % 360) + 540) % 360) - 180 : g; }   // (0 north, 90 east)
    H.push(h); }
  return { S, L, H, len: L[L.length - 1], n }; }
function introAt(path, e) {   // the point and heading at share e of the route's length
  const s = Math.max(0, Math.min(1, e)) * path.len, L = path.L; let lo = 0, hi = L.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (L[m] <= s) lo = m; else hi = m; }
  const d = L[hi] - L[lo], u = d > 1e-12 ? (s - L[lo]) / d : 0, A = path.S[lo], B = path.S[hi];
  return { x: A[0] + (B[0] - A[0]) * u, y: A[1] + (B[1] - A[1]) * u, h: path.H[lo] + (path.H[hi] - path.H[lo]) * u }; }
function introPlan(o) {   // o: { areas, end: [x, y], WW, WH, name, lv } → the flight (pure: the tests run it without a page)
  const R = introRoute(introSites(o.areas), o.end, o.WW, o.WH), path = introPath(R.pts);
  const alt0 = Math.max(INTRO.alt[1], Math.min(INTRO.alt[2], INTRO.alt[0] * Math.max(o.WW, o.WH)));
  const pl = { pts: R.pts, names: R.names, path, alt0, end: [o.end[0], o.end[1]], caps: [], WW: o.WW, WH: o.WH };
  const lv = o.lv || { x: o.end[0], y: o.end[1], px: o.end[0], py: o.end[1], hs: 1, F: VIEWF.def, E: PERSP.E, Wd: 1024, Hd: 768 }, segs = [];
  for (let k = 0, cur = null; k <= INTRO.tA / 0.05 + 1e-9; k++) {   // the district under the picture's middle, along the flight: its name while it is there
    const p = introPose(pl, k * 0.05, lv), A = introArea(o.areas, p.tx, p.ty), nm = A ? A.name : null;
    if (!cur || cur.s !== nm) { cur = { s: nm, t0: k * 0.05, t1: k * 0.05 }; segs.push(cur); } else cur.t1 = k * 0.05; }
  if (o.name) pl.caps.push({ s: o.name.toUpperCase(), t0: 0.2, t1: 2.8, big: 1 });   // the board's name, at the top
  for (const G of segs) if (G.s && G.t1 - G.t0 >= 0.8) { const t0 = Math.max(0.6, G.t0 + 0.15); pl.caps.push({ s: G.s.toUpperCase(), t0, t1: Math.min(G.t1, t0 + 2.2) }); }
  return pl; }
function introArea(areas, x, y) {   // the smallest of the board's areas round a point
  let best = null; for (const A of areas || []) if (x >= A.x0 && x <= A.x1 && y >= A.y0 && y <= A.y1 && (!best || (A.x1 - A.x0) * (A.y1 - A.y0) < (best.x1 - best.x0) * (best.y1 - best.y0))) best = A;
  return best; }
const introSP = (z, k) => (z > 30 ? z : Math.log1p(Math.exp(z))) * k;   // softplus: a smooth max(0, z·k)
function introKeep(x, lo, hi, k) { const a = lo + introSP((x - lo) / k, k); return hi - introSP((hi - a) / k, k); }   // x kept in [lo, hi], smooth
const introHerm = (p0, p1, m0, m1, p) => { const p2 = p * p, p3 = p2 * p; return (2 * p3 - 3 * p2 + 1) * p0 + (p3 - 2 * p2 + p) * m0 + (3 * p2 - 2 * p3) * p1 + (p3 - p2) * m1; };
function introPose(pl, t, lv) {   // the camera at t s (pure). lv — the live game: x, y (its frame's centre), px, py (you), hs (the camera's h),
  // F (the viewer's zoom), E (the eye), Wd, Hd. → the target on the ground, the height, the tilt from straight down and the heading (deg),
  // the lens f (px), the high picture's opacity, the game frame's F and E (from tA), the ring round you, the captions, done
  const { T, tA, fade, blend } = INTRO, tc = Math.max(0, Math.min(T, t)), dr = (F) => viewH(lv.hs, F), zoom = VIEWF.on && lv.hs < CAM.hmax - 1e-6;
  const f = lv.Wd / (5.9 * dr(lv.F)) * lv.E, HE = lv.E, HA = lv.E * (zoom ? dr(INTRO.Fa) / dr(lv.F) : INTRO.Fa / lv.F);   // (HA: the height at the switch)
  const l0 = Math.log(Math.max(pl.alt0, INTRO.hi * HA)), lA = Math.log(HA), lE = Math.log(HE), d1 = lA - l0, d2 = lE - lA;
  const sw = d1 >= 0 || d2 >= 0 ? 0 : Math.max(d2 / (T - tA), 3 * d1 / tA);   // the descent's rate at the switch (log/s): the same on both sides, no overshoot
  const alt = Math.exp(tc < tA ? introHerm(l0, lA, 0, sw * tA, tc / tA) : introHerm(lA, lE, sw * (T - tA), 0, (tc - tA) / (T - tA)));
  const e = introSS(tc / tA), q = introAt(pl.path, e), w = introSS(e), tx0 = q.x + (lv.x - pl.end[0]) * w, ty0 = q.y + (lv.y - pl.end[1]) * w;
  const bw = introSS((tc - (tA - blend)) / blend), top = Math.atan(lv.Hd / 2 / f) / D2R, phi = Math.max(0, Math.min(INTRO.tilt, INTRO.top - top)) * (1 - bw);
  const k = Math.round(introAt(pl.path, introSS((tA - blend) / tA)).h / 360) * 360, psi = q.h + (k - q.h) * bw;   // (north up at the switch)
  const reach = alt * Math.tan(phi * D2R), tx = tx0, ty = ty0, M = introSP((reach - 0.5 * Math.min(pl.WW, pl.WH)) / 8, 8), sx = Math.sin(psi * D2R) * reach, sy = Math.cos(psi * D2R) * reach;
  const kx = (introKeep(tx - sx, -M, pl.WW + M, 8) - (tx - sx)) * (1 - bw), ky = (introKeep(ty - sy, -M, pl.WH + M, 8) - (ty - sy)) * (1 - bw);   // the eye over the board
  // (a big board: the eye's foot on it, so the picture's near half is never off the board; a small one: the board stays in the picture)
  const kk = Math.max(0, (lv.hs - 1) / (CAM.hmax - 1)), F = zoom && tc >= tA ? Math.max(lv.F, (alt * dr(lv.F) / lv.E - CAM.hmax * kk) / (1 - kk)) : null;   // viewH⁻¹
  const fly = tc < tA ? 1 : 1 - introSS((tc - tA) / fade), ring = introSS((tc - (tA - 1.6)) / 0.6) * (1 - introSS((tc - (T - 0.8)) / 0.8));
  const caps = pl.caps.map((c) => ({ s: c.s, big: !!c.big, a: Math.max(0, Math.min(introSS((tc - c.t0) / 0.35), 1 - introSS((tc - c.t1 + 0.35) / 0.35))) }));
  return { t: tc, tx: tx + kx, ty: ty + ky, alt, phi, psi, f, fly, F, E: alt, ring, px: lv.px, py: lv.py, caps, done: t >= T }; }
// ---- the page: start, stop, skip (nothing below runs in the headless core — view_*.js is never in it)
const introStore = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem('furki.' + k)); localStorage.setItem('furki.' + k, JSON.stringify(v)); }
  catch (e) { return null; } return v; };
function introStart(why) {   // arm a flight (its picture is built at its first frame); false — not here (introOff)
  const page = typeof TITLE === 'object' && !!TITLE && !(typeof SPLIT === 'object' && SPLIT.on);
  const off = introOff(typeof location === 'object' ? location.search : '', introStore('intro'), page); if (off) return false;
  INTRO.st = { why, at: performance.now(), t0: null, plan: null, frames: 0 }; return true; }
const introGo = () => introStart('menu');   // view_title.js: MIASTO / OSIEDLE / STARE MIASTO on the board already loaded
function introStop(why) {   // end it (the end, a key, the menu, an error): the texture freed, a note for the probes
  const S = INTRO.st; if (!S) return; INTRO.st = null;
  INTRO.last = { why, t: S.t0 == null ? 0 : (performance.now() - S.t0) / 1000, frames: S.frames, build: S.build || 0 };
  if (S.tex) { S.tex.width = 1; S.tex.height = 1; } if (S.near) { S.near.tex.width = 1; S.near.tex.height = 1; } }
function introLive(Wd, Hd) {   // the game's camera now (read only)
  const P = W.players[0], q = posOf(W, P), c = P.cam || { h: 1, LE: 0, LN: 0 };
  return { x: q.x + (c.LE || 0), y: q.y + (c.LN || 0), px: q.x, py: q.y, hs: c.h || 1, F: VIEWF.f, E: PERSP.E, Wd, Hd }; }
const introRGB = (c) => { const m = /^#([0-9a-f]{6})$/i.exec(c || ''); if (!m) return [150, 120, 96]; const n = parseInt(m[1], 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const introPPB = (WW, WH) => Math.max(1, Math.min(INTRO.ppb, Math.floor(INTRO.tex / Math.max(WW, WH))));   // the whole board's picture: px a block
function introNear(WW, WH, x, y) {   // v222 (pure): the sharp picture round the flight's end { ppb, x0, y0, x1, y1 } — null where the whole board's is sharp
  const ppb = Math.min(INTRO.ppb, Math.floor(INTRO.tex / (2 * INTRO.near))), r = Math.min(INTRO.near, WW / 2, WH / 2); if (ppb < 1.5 * introPPB(WW, WH)) return null;
  const x0 = Math.max(0, Math.min(WW - 2 * r, x - r)), y0 = Math.max(0, Math.min(WH - 2 * r, y - r)); return { ppb, x0, y0, x1: x0 + 2 * r, y1: y0 + 2 * r }; }
// Z263 (Michał 18.12: „na mapie nowego miasta duże drogi i w szczególności drogi skośne oznaczone są innym kolorem jakimś żółtym! Co widać
// w szczególności podczas przelotu w 3d i jest to brzydkie”): the flight's ground was the minimap's paint — its main roads and diagonals light
// amber, its streets the pavements' grey on dark land (the game's ground inverted). Its own colours now, the game's by day (materials.js MAT):
// every carriageway (a street, the ring, an avenue, a diagonal, a curve, a turning circle, a bridge's deck, the drawbridge, the flyover) the
// game's asphalt — the classes differ by width and the median only; the land between them the pavements, the grass the game's, a curve's corner
// grass (as view_median.js draws it), the flyover's edge concrete; the stations' platforms the game's, no map marks (the yellow discs of the
// stations, the places' dots). The minimap keeps its own (MINICOL). INTROPAL.on = false: v230's (the map's).
const INTROPAL = { on: true };
function introCols() {   // → miniPaint's colours for the flight's pictures
  const M0 = typeof MINICOL === 'object' ? MINICOL : {}; if (!INTROPAL.on || typeof MAT !== 'object' || !MAT.asphalt) return M0;
  return { ...M0, land: MAT.pave, grass: MAT.grass, curve: MAT.grass, street: MAT.asphalt, major: MAT.asphalt, draw: MAT.asphalt, flyEdge: '#8e8a80', rural: null,
    station: typeof RAILV === 'object' ? RAILV.plat : M0.station, marks: false,   // (the platforms the game's, no map marks: the stations' and places' dots;
    // Z268: the country roads the asphalt they are, whole — view_minimap.js)
    ...(typeof RAILV === 'object' ? { rail: RAILV.deck, railEdge: RAILV.girder, railW: 1.2, railIn: 1.0 } : {}) }; }   // Z263 (the critic): the elevated track
  // the game's grey concrete deck (view_rail.js RAILV, 1.1 b wide) with its girders' darker edge — not the map's cream line on black, the
  // brightest stripe of the picture once every street was asphalt
const introShade = (c, k) => `rgb(${c.map((v) => Math.max(0, Math.min(255, Math.round(v * k)))).join(',')})`;
function introBuild(S, lv) {   // the board's picture (the minimap's paint, view_minimap.js, with the trees) and its blocks — once a flight
  const t0 = performance.now(), ppb = introPPB(WW, WH), tex = document.createElement('canvas');
  const L = typeof dayLight === 'function' ? dayLight(W) : null, am = L && L.lit ? (String(L.fill).match(/\d+/g) || [255, 255, 255]).slice(0, 3).map((v) => v / 255)
    : [1, 1, 1];   // v222: the game's light now (its fill: the frozen night's ambient too, where L.am stays white)
  const tint = (c) => c.map((v, k) => v * am[k]), lit = (cv2) => { if (!L || !L.lit) return; const x = cv2.getContext('2d');   // (the night, a dusk, the rain:
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'multiply'; x.fillStyle = L.fill; x.fillRect(0, 0, cv2.width, cv2.height);   // as render.js
    x.globalCompositeOperation = 'source-over'; };   // multiplies the frame — once here, the 8 s barely move the clock)
  const trees = (x, k, ox, oy) => { x.fillStyle = '#2f3d22'; for (const F of FIXED) if (F.kind === 'tree') { const cx = (F.x0 + F.x1) / 2, cy = (F.y0 + F.y1) / 2;
    x.beginPath(); x.arc((cx - ox) * k, (oy - cy) * k, Math.max(1, 0.45 * k), 0, 7); x.fill(); } };
  const st = miniStatic(), C = introCols(); miniPaint(st, ppb, tex, null, null, C); trees(tex.getContext('2d'), ppb, 0, WH); lit(tex);
  const nr = introNear(WW, WH, lv.x, lv.y);   // v222: the ground round you, sharp (only where the whole board's is coarse)
  if (nr) { const nt = document.createElement('canvas'); miniPaint(st, nr.ppb, nt, null, { x0: nr.x0, y1: nr.y1, w: nr.x1 - nr.x0, h: nr.y1 - nr.y0 }, C);
    const x = nt.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); trees(x, nr.ppb, nr.x0, nr.y1); lit(nt); S.near = { ...nr, tex: nt, pat: null, mx: null }; }
  const boxes = []; for (const F of FIXED) { if (!(F.h >= 1) || INTRO.flat.has(F.kind) || !(F.x1 > F.x0 && F.y1 > F.y0)) continue;
    const w = tint(introRGB(F.col || MAT.wall[(F.tint | 0) % MAT.wall.length])), r2 = tint(introRGB(typeof F.roofCol === 'string' ? F.roofCol : MAT.roof[(F.tint | 0) % MAT.roof.length]));
    boxes.push({ x0: F.x0, x1: F.x1, y0: F.y0, y1: F.y1, h: F.h, roof: introShade(r2, 1.05), w: [0.95, 0.78, 0.55, 0.68].map((k) => introShade(w, k)), p: new Float64Array(16), d: 0 }); }
  const CITYN = typeof CITY === 'object' && CITY && CITY.name ? CITY.name : 'Osiedle';
  S.tex = tex; S.ppb = ppb; S.boxes = boxes; S.pat = null; S.caps = null; S.car = introShade(tint([243, 217, 168]), 1);
  S.plan = introPlan({ areas: typeof CITY === 'object' && CITY ? CITY.areas : [], end: [lv.x, lv.y], WW, WH, name: CITYN, lv });
  S.build = Math.round(performance.now() - t0); }
function introCam(Wd, Hd) {   // render.js draw: the flight's camera this frame, or null (none, ended — the game's own frame)
  const S = INTRO.st; if (!S || Wd < 2 || Hd < 2) return null;   // (not laid out: the game's own guard)
  if (typeof TITLE === 'object' && TITLE && TITLE.shown) { introStop('menu'); return null; }
  try { const lv = introLive(Wd, Hd); if (!S.plan) { introBuild(S, lv); S.t0 = performance.now(); }
    const p = introPose(S.plan, (performance.now() - S.t0) / 1000, lv); if (p.done) { introStop('koniec'); return null; } S.frames++; return p; }
  catch (e) { console.error('Z251 przelot:', e); introStop('błąd'); return null; } }   // (never the game's frame lost to it)
function introPaint(g, p, Wd, Hd) {   // the high picture (opacity p.fly), the ring round you, the captions
  const S = INTRO.st; if (!S || !S.tex) return;
  try { g.save(); introHigh(g, S, p, Wd, Hd); introText(g, S, p, Wd, Hd); } catch (e) { console.error('Z251 przelot:', e); introStop('błąd'); } finally { g.restore(); }
  if (typeof crtScreen === 'function') crtScreen(g, Wd, Hd); }   // D327: the CRT look over the flight too (view_crt.js; nothing unless a CRT preset)
function introCamera(p, Wd, Hd) {   // the pinhole: its ground point, axes and a projection (x, y, z in blocks → the screen; false behind the eye)
  const ph = p.phi * D2R, ps = p.psi * D2R, cf = Math.cos(ph), sf = Math.sin(ph), hx = Math.sin(ps), hy = Math.cos(ps), A = p.alt, f = p.f;
  const Cx = p.tx - A * Math.tan(ph) * hx, Cy = p.ty - A * Math.tan(ph) * hy, dx = sf * hx, dy = sf * hy, ux = cf * hx, uy = cf * hy;
  const proj = (x, y, z, o, i = 0) => { const vx = x - Cx, vy = y - Cy, vz = z - A, zc = vx * dx + vy * dy - vz * cf; if (zc < 0.5) return false;
    o[i] = Wd / 2 + f * (vx * hy - vy * hx) / zc; o[i + 1] = Hd / 2 - f * (vx * ux + vy * uy + vz * sf) / zc; return true; };
  return { cf, sf, hx, hy, Cx, Cy, A, f, proj }; }
function introHigh(g, S, p, Wd, Hd) {   // the ground in strips, the blocks as boxes, the traffic, the haze, the ring
  const C = introCamera(p, Wd, Hd), { cf, sf, hx, hy, Cx, Cy, A, f, proj } = C, rx = hy, ry = -hx;
  if (p.fly > 0) { g.globalAlpha = p.fly; g.fillStyle = '#140e0a'; g.fillRect(0, 0, Wd, Hd);
    if (!S.pat) { S.pat = g.createPattern(S.tex, 'no-repeat'); S.mx = new DOMMatrix(); }
    const N = S.near; if (N && !N.pat) { N.pat = g.createPattern(N.tex, 'no-repeat'); N.mx = new DOMMatrix(); }
    const one = p.phi < 0.3, sh = one ? Hd : INTRO.strip;   // (straight down: one affine map is exact)
    const fill = (pat, M, k, ox, oy, yc, kx, ky, q0, y0, xa = 0, xb = Wd) => {   // a picture's pixel (u, v) is the ground's (ox + u·k, oy − v·k); screen x xa–xb
      M.a = kx * rx * k; M.c = -kx * ry * k; M.e = Wd / 2 + kx * ((ox - Cx) * rx + (oy - Cy) * ry);
      M.b = ky * hx * k; M.d = -ky * hy * k; M.f = yc + ky * ((ox - Cx) * hx + (oy - Cy) * hy - q0); pat.setTransform(M); g.fillStyle = pat; g.fillRect(xa, y0, xb - xa, sh); };
    const clip = (q, du) => { let a = -du, b = du;   // v222: where along a ground line q ahead (across u in ±du) the sharp picture lies — [a, b] or null
      for (const [o, d, lo, hi] of [[Cx + hx * q, rx, N.x0, N.x1], [Cy + hy * q, ry, N.y0, N.y1]]) { if (Math.abs(d) < 1e-9) { if (o < lo || o > hi) return null; continue; }
        const u0 = (lo - o) / d, u1 = (hi - o) / d; a = Math.max(a, Math.min(u0, u1)); b = Math.min(b, Math.max(u0, u1)); }
      return a < b ? [a, b] : null; };
    for (let y0 = 0; y0 < Hd; y0 += sh) { const yc = one ? Hd / 2 : y0 + sh / 2, a = (Hd / 2 - yc) / f, den = cf - a * sf; if (den < 0.02) continue;
      const kx = f * den / A, ky = -f * den * den / A, q0 = A * (sf + a * cf) / den;   // a row: its ground line q0 ahead, its scales across and along
      const coarse = (xa, xb) => fill(S.pat, S.mx, 1 / S.ppb, 0, WH, yc, kx, ky, q0, y0, xa, xb), du = Wd / 2 / kx, X = (u) => Wd / 2 + kx * u;
      const nr = N && Math.max(kx, -ky) > 1.5 * S.ppb;   // (the sharp one only where the coarse is magnified: not on the far rows, small on the screen)
      const dq = (one ? Hd : sh) / 2 / Math.abs(ky), I1 = nr ? clip(q0 - dq, du) : null, I2 = nr ? clip(q0 + dq, du) : null;   // the row's two edges on the ground
      const inn = I1 && I2 && Math.max(I1[0], I2[0]) < Math.min(I1[1], I2[1]) ? [Math.max(I1[0], I2[0]), Math.min(I1[1], I2[1])] : null;   // (both edges in it)
      if (one) {   // (straight down, one map for the screen: the coarse under the sharp unless all of it is near; the sharp wherever it reaches the screen)
        const all = !!inn && inn[0] <= -du + 1e-9 && inn[1] >= du - 1e-9; if (!all) coarse(0, Wd);
        if (nr && (all || I1 || I2 || [Cx + hx * q0, Cy + hy * q0].every((v, i) => Math.abs(v - (i ? N.y0 + N.y1 : N.x0 + N.x1) / 2) < (i ? N.y1 - N.y0 : N.x1 - N.x0) / 2 + du + dq))) {
          fill(N.pat, N.mx, 1 / N.ppb, N.x0, N.y1, yc, kx, ky, q0, y0); }
        continue; }
      if (!I1 && !I2) { coarse(0, Wd); continue; }   // (a strip not near you: the whole board's, coarse)
      const out = [Math.min((I1 || I2)[0], (I2 || I1)[0]), Math.max((I1 || I2)[1], (I2 || I1)[1])];   // (either edge in it)
      if (!inn) coarse(0, Wd);   // the coarse only beside the near part — no pixel filled twice but a seam's
      else { if (inn[0] > -du + 1e-9) coarse(0, Math.ceil(X(inn[0])) + 1); if (inn[1] < du - 1e-9) coarse(Math.floor(X(inn[1])) - 1, Wd); }
      fill(N.pat, N.mx, 1 / N.ppb, N.x0, N.y1, yc, kx, ky, q0, y0, Math.max(0, Math.floor(X(out[0])) - 1), Math.min(Wd, Math.ceil(X(out[1])) + 1)); }   // the sharp one
    const vis = [];
    for (const B of S.boxes) { const P = B.p; let ok = true, x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      for (let i = 0; i < 8 && ok; i++) { ok = proj(i & 1 ? B.x1 : B.x0, (i >> 1) & 1 ? B.y1 : B.y0, i < 4 ? 0 : B.h, P, i * 2);
        x0 = Math.min(x0, P[i * 2]); x1 = Math.max(x1, P[i * 2]); y0 = Math.min(y0, P[i * 2 + 1]); y1 = Math.max(y1, P[i * 2 + 1]); }
      if (!ok || x1 < 0 || x0 > Wd || y1 < 0 || y0 > Hd) continue;
      const qx = Math.max(B.x0, Math.min(Cx, B.x1)) - Cx, qy = Math.max(B.y0, Math.min(Cy, B.y1)) - Cy; B.d = qx * qx + qy * qy; vis.push(B); }
    vis.sort((a, b) => b.d - a.d);   // far first
    const quad = (P, a, b, c, d) => { g.beginPath(); g.moveTo(P[a], P[a + 1]); g.lineTo(P[b], P[b + 1]); g.lineTo(P[c], P[c + 1]); g.lineTo(P[d], P[d + 1]); g.closePath(); g.fill(); };
    for (const B of vis) { const P = B.p;   // corners: 0 (x0 y0) 1 (x1 y0) 2 (x0 y1) 3 (x1 y1), +4 at the roof — ×2 in P
      if (Cy < B.y0) { g.fillStyle = B.w[0]; quad(P, 0, 2, 10, 8); }   // the south wall
      if (Cy > B.y1) { g.fillStyle = B.w[2]; quad(P, 4, 6, 14, 12); }   // the north wall
      if (Cx > B.x1) { g.fillStyle = B.w[1]; quad(P, 2, 6, 14, 10); }   // the east wall
      if (Cx < B.x0) { g.fillStyle = B.w[3]; quad(P, 0, 4, 12, 8); }   // the west wall
      g.fillStyle = B.roof; quad(P, 8, 10, 14, 12); }
    const Q = S.q || (S.q = new Float64Array(8)); g.fillStyle = S.car || '#f3d9a8';   // the traffic: a car's roof
    for (const V of W.veh) { const a = V.st.heading * D2R, fx = Math.sin(a), fy = Math.cos(a), L = (V.t.L || 1) / 2, Wh = (V.t.W || 0.5) / 2; let ok = true;
      [[1, 1], [1, -1], [-1, -1], [-1, 1]].forEach(([u, v], i) => { ok = ok && proj(V.st.x + fx * L * u + fy * Wh * v, V.st.y + fy * L * u - fx * Wh * v, 0.5, Q, i * 2); });
      if (ok && Q[0] > -50 && Q[0] < Wd + 50 && Q[1] > -50 && Q[1] < Hd + 50) quad(Q, 0, 2, 4, 6); }
    if (sf > 0.01) { const hz = g.createLinearGradient(0, 0, 0, Hd * 0.55); hz.addColorStop(0, `rgba(255,176,96,${(0.45 * sf).toFixed(3)})`); hz.addColorStop(1, 'rgba(255,176,96,0)');
      g.fillStyle = hz; g.fillRect(0, 0, Wd, Hd * 0.55); } }   // the far haze, warm (the sodium town)
  if (p.ring > 0.01) { const R = S.r || (S.r = new Float64Array(64)), r = 0.9 + 0.3 * Math.sin(p.t * 7.5); let n = 0;   // the ring round you
    for (let i = 0; i < 32; i++) if (proj(p.px + r * Math.sin(i * Math.PI / 16), p.py + r * Math.cos(i * Math.PI / 16), 0, R, n * 2)) n++;
    if (n === 32) { g.globalAlpha = p.ring; g.strokeStyle = '#ffcf6a'; g.lineWidth = Math.max(2, Hd / 260); g.beginPath();
      for (let i = 0; i < 32; i++) (i ? g.lineTo(R[i * 2], R[i * 2 + 1]) : g.moveTo(R[i * 2], R[i * 2 + 1])); g.closePath(); g.stroke(); } } }
function introText(g, S, p, Wd, Hd) {   // the captions in the start screen's pixel font (view_title.js), each painted once into its own canvas
  if (!S.caps || S.capH !== Hd) { S.capH = Hd; S.caps = p.caps.map((c) => introLabel(c.s, Math.max(2, Math.round(Hd / (c.big ? 95 : 160)))));
    S.hint = introLabel('DOWOLNY KLAWISZ — POMIŃ', Math.max(2, Math.round(Hd / 330)), 'rgba(255,214,160,0.9)'); }
  p.caps.forEach((c, i) => { const L = S.caps[i]; if (!L || c.a <= 0.01) return; g.globalAlpha = c.a * Math.max(p.fly, 0);
    g.drawImage(L, Math.round((Wd - L.width) / 2), Math.round(c.big ? Hd * 0.1 : Hd * 0.7)); });
  if (S.hint && p.fly > 0) { g.globalAlpha = 0.75 * p.fly; g.drawImage(S.hint, Math.round((Wd - S.hint.width) / 2), Hd - S.hint.height - Math.round(Hd / 40)); } }
function introLabel(s, px, col) {   // a caption: amber letters with a dark shadow (the start screen's own font), or the canvas's when there is none
  const c = document.createElement('canvas'), T = typeof TITLE === 'object' && TITLE && TITLE.text ? TITLE : null, w = T ? T.width(s, px) : s.length * 6 * px;
  c.width = Math.max(1, w + px * 2); c.height = px * 12; const x = c.getContext('2d');
  if (T) { T.text(x, s, px, px * 2.6, px, () => 'rgba(20,8,2,0.85)'); T.text(x, s, px * 0.4, px * 2, px, (i, cc, r) => col || `rgb(255,${Math.round(226 - 12 * r)},${Math.round(130 - 10 * r)})`); }
  else { x.font = `800 ${px * 7}px sans-serif`; x.fillStyle = col || '#ffd890'; x.fillText(s, 0, px * 8); }
  return c; }
// v276g (D2150; the newcomer's audit 30.12 item 6: M and T did nothing ~1.5 s after the flight, 4 of 4 tries, the first chat line lost): from tA + fade
// the high picture is gone — the game's own frame, only its camera still coming down — yet a key there was eaten as „skip” (M, T, a touch on the
// stick). Past the fade the key or the touch ends the flight AND goes on to the game; before it, as before. INTROPUSC.on false: as v275.
const INTROPUSC = { on: true };
function introFaded(S, now) { return !!S && S.t0 != null && (now - S.t0) / 1000 >= INTRO.tA + INTRO.fade; }   // the high picture gone: the game's frame on the screen
function introSkip(e) {   // any key, click or touch ends it (not a held key, not the one that started it)
  const S = INTRO.st, now = performance.now(); if (!S || e.repeat || now - S.at < INTRO.guard) return false; const pass = INTROPUSC.on && introFaded(S, now);
  introStop('pominięty'); if (pass || (e.type === 'keydown' && INTRO.drive.has(e.code))) return true;   // Z426 (D850): a driving key ends it and drives — the
  // game's own handler gets it (v267 swallowed it: the first ↑ or ↓ of a board did nothing till the key's repeat); v276g: past the fade every key
  e.preventDefault(); e.stopImmediatePropagation(); return true; }
if (typeof addEventListener === 'function' && typeof document === 'object') {
  addEventListener('keydown', introSkip, true); addEventListener('pointerdown', introSkip, true);
  if (typeof location === 'object' && /[?&]play\b/.test(location.search || '')) introStart('play'); }   // (a board opened by the start screen: ?play=1)
