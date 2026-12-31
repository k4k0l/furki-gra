// @furki rank=1362 view
// furki — Z363 (gałąź zsz2, D810–D813, OWN): the glass of a blast drawn (szklo.js: which windows broke and when — W.szklo.okna, the network
// guest's from its key sz). A broken window: a black hole in its frame with jagged teeth of glass left round its edge (view_build.js, on the
// walls that face the eye, over the façade's own windows — the same grid, szkloSiatka). Its glass: SKUTEK.szklo.odlamki shards a window falling
// from its storey, tumbling and glinting, out to rzut b off the wall (the simulation's landing is their middle), then lying on the pavement for
// `lezy` steps — a pale heap of crushed glass under the window with the big shards glinting on it — fading at the end. All a pure function of
// the window's key and step: no state but a list (and its index by building) rebuilt when a window breaks or goes (SZKLO.ver).
const SZV = { hole: '#0d1114', frame: 'rgba(222,236,242,0.85)', glint: ['#f4fbff', '#cfe8f2', '#9cc8da'], heap: 'rgba(214,236,246,', edge: 'rgba(250,254,255,', cap: 900,
  fallCap: 500, fall: 0.085, lie: [0.045, 0.06], pile: 0.36, list: [], ver: -1, W: null, byB: null, byF: null };   // (fall, lie, pile: sizes in b)
const szH = (key, j, q) => { let h = 2166136261; const s = key + '/' + j + '/' + q; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  return h / 4294967296; };   // (a draw of the view's own: the same on the host's page and the guest's)
function szvList() {   // the broken windows as records { key, F, e, k, s, t, o (szkloOkno), G } — rebuilt when the set changed (SZKLO.ver)
  if (SZV.W === W && SZV.ver === SZKLO.ver) return SZV.list; const L = (W.szklo && W.szklo.okna) || {}, keys = Object.keys(L);
  if (!SZV.byB) { SZV.byB = new Map(); for (const F of FIXED) if (F.kind === 'building') SZV.byB.set(`${Math.round(F.x0 * 20)},${Math.round(F.y0 * 20)}`, F); }
  const out = []; for (const key of keys) { const p = key.split(','), F = SZV.byB.get(p[0] + ',' + p[1]); if (!F) continue; const G = szkloSiatka(F); if (!G) continue;
    const e = +p[2], k = +p[3], s = +p[4]; if (!(k < G.n[e])) continue; out.push({ key, F, e, k, s, t: L[key], o: szkloOkno(F, e, k, s, G), G }); }
  out.sort((a, b) => a.t - b.t); SZV.list = out; SZV.ver = SZKLO.ver; SZV.W = W; SZV.byF = new Map();
  for (const q of out) { if (!SZV.byF.has(q.F)) SZV.byF.set(q.F, []); SZV.byF.get(q.F).push(q); } return out; }   // (and by building: its walls drawn from its own)
function drawSzkloWalls(R, F) {   // view_build.js, after F's walls: its broken windows on the walls that face the eye
  if (!W.szklo || !(R.sc > STYLE.win)) return; szvList(); const L = SZV.byF && SZV.byF.get(F); if (!L) return; const { proj, ex, ey } = R, seen = [ey < F.y0, ex > F.x1, ey > F.y1, ex < F.x0];
  for (const q of L) { if (!seen[q.e]) continue; const { G, o } = q, D = G.D, hw = D[1] / G.n[q.e], w = szkloWall(F, q.e), u = (q.k + 0.5) / G.n[q.e];
    const at = (du, v) => { const uu = u + du; return proj(w.a0[0] + (w.a1[0] - w.a0[0]) * uu, w.a0[1] + (w.a1[1] - w.a0[1]) * uu, q.s + v); };
    const c = [at(-hw, D[2]), at(hw, D[2]), at(hw, D[3]), at(-hw, D[3])]; g.fillStyle = SZV.hole; g.beginPath(); c.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p)));
    g.closePath(); g.fill(); g.fillStyle = SZV.frame;   // (the teeth: a few triangles of glass still in the frame, from its corners and sides)
    for (let j = 0; j < 4; j++) { const a = c[j], b = c[(j + 1) % 4], m = szH(q.key, j, 1), tip = szH(q.key, j, 2) * 0.45 + 0.15, cx = (c[0][0] + c[2][0]) / 2, cy = (c[0][1] + c[2][1]) / 2;
      const p0 = [a[0] + (b[0] - a[0]) * m * 0.6, a[1] + (b[1] - a[1]) * m * 0.6], p1 = [a[0] + (b[0] - a[0]) * (m * 0.6 + 0.35), a[1] + (b[1] - a[1]) * (m * 0.6 + 0.35)];
      const t = [(p0[0] + p1[0]) / 2 + (cx - (p0[0] + p1[0]) / 2) * tip, (p0[1] + p1[1]) / 2 + (cy - (p0[1] + p1[1]) / 2) * tip];
      g.beginPath(); g.moveTo(...p0); g.lineTo(...p1); g.lineTo(...t); g.closePath(); g.fill(); } } }
function szShard(q, j, t) {   // shard j of window q, t steps after it broke: where it is, its turn, landed or not
  const S = SKUTEK.szklo, o = q.o, h1 = szH(q.key, j, 3), h2 = szH(q.key, j, 4), T = Math.sqrt(2 * o.z / S.g) * (0.85 + 0.3 * h1), k = Math.min(1, t / T);
  const d = S.rzut[0] + (S.rzut[1] - S.rzut[0]) * h2, lat = (szH(q.key, j, 5) - 0.5) * 0.7, ax = -o.ny, ay = o.nx;   // (out from the wall, spread along it)
  return { x: o.x + o.nx * d * k + ax * lat * k, y: o.y + o.ny * d * k + ay * lat * k, z: Math.max(0, o.z - 0.5 * S.g * t * t), a: t * (0.3 + h1 * 0.5) + h2 * 6.28, down: t >= T, j }; }
function drawSzkloGround(R) {   // the glass lying on the pavement under the broken windows: a pale heap of crushed glass, the big shards glinting on it
  if (!W.szklo) return; const L = szvList(); if (!L.length) return; const { X, Y, sc, vis } = R, S = SKUTEK.szklo, now = W.cycle; let n = 0;
  for (let i = L.length - 1; i >= 0 && n < SZV.cap; i--) { const q = L[i], age = now - q.t; if (age > S.lezy) break; if (!vis({ x0: q.o.x - 2, x1: q.o.x + 2, y0: q.o.y - 2, y1: q.o.y + 2 })) continue;
    const al = Math.min(1, (S.lezy - age) / (S.lezy * 0.15)), T = Math.sqrt(2 * q.o.z / S.g) * 0.85; if (age < T) continue;   // (the heap: once the first shards are down)
    const d = (S.rzut[0] + S.rzut[1]) / 2, hx = X(q.o.x + q.o.nx * d), hy = Y(q.o.y + q.o.ny * d), hr = SZV.pile * sc * (0.85 + 0.3 * szH(q.key, 0, 7)), a0 = Math.atan2(-q.o.ny, q.o.nx);
    g.globalAlpha = al; g.fillStyle = SZV.heap + '0.34)'; g.beginPath(); g.ellipse(hx, hy, hr, hr * 0.62, a0 + Math.PI / 2, 0, Math.PI * 2); g.fill();
    g.fillStyle = SZV.edge + '0.55)'; for (let j = 0; j < 14; j++) { const an = szH(q.key, j, 8) * 6.283, rr = Math.sqrt(szH(q.key, j, 9)) * hr;   // (crumbs: specks in the heap)
      g.fillRect(hx + Math.cos(an) * rr - 1, hy + Math.sin(an) * rr * 0.62 - 1, 2, 2); }
    for (let j = 0; j < S.odlamki; j++) { const s = szShard(q, j, age); if (!s.down) continue; n++; const r = Math.max(2, (SZV.lie[0] + SZV.lie[1] * szH(q.key, j, 6)) * sc);
      const tw = Math.abs(Math.sin(now * 0.07 + j * 1.7 + i)); g.globalAlpha = al * (0.65 + 0.35 * tw); g.fillStyle = SZV.glint[j % 3]; g.strokeStyle = SZV.edge + '0.9)';
      g.lineWidth = 1; g.save(); g.translate(X(s.x), Y(s.y)); g.rotate(s.a); g.beginPath(); g.moveTo(-r, -r * 0.4); g.lineTo(r, -r * 0.2); g.lineTo(r * 0.1, r * 0.7);
      g.closePath(); g.fill(); g.stroke(); if (tw > 0.93) { g.globalAlpha = al; g.fillStyle = '#ffffff'; g.fillRect(-r * 1.2, -0.75, r * 2.4, 1.5); g.fillRect(-0.75, -r * 1.2, 1.5, r * 2.4); }
      g.restore(); } }   // (a sparkle now and then: a cross of light)
  g.globalAlpha = 1; }
function drawSzkloFall(R) {   // over the buildings: the shards on their way down from the windows, tumbling, flashing as they turn
  if (!W.szklo) return; const L = szvList(); if (!L.length) return; const { proj, sc, E, vis } = R, S = SKUTEK.szklo, t0 = W.cycle - 1 + (R.alpha ?? 1); let n = 0;
  for (let i = L.length - 1; i >= 0 && n < SZV.fallCap; i--) { const q = L[i], age = t0 - q.t; if (age > 60) break;
    if (age < 0 || !vis({ x0: q.o.x - 2, x1: q.o.x + 2, y0: q.o.y - 2, y1: q.o.y + 2 })) continue;
    for (let j = 0; j < S.odlamki; j++) { const s = szShard(q, j, age); if (s.down) continue; n++; const [px, py] = proj(s.x, s.y, s.z), r = Math.max(2.5, SZV.fall * sc * persS(E, s.z));
      const fl = Math.abs(Math.cos(s.a * 2)); g.fillStyle = fl > 0.8 ? '#ffffff' : SZV.glint[(j + Math.floor(age / 3)) % 3]; g.globalAlpha = 0.75 + 0.25 * fl;
      g.strokeStyle = 'rgba(40,70,90,0.55)'; g.lineWidth = 1; g.save(); g.translate(px, py); g.rotate(s.a); g.scale(1, 0.35 + 0.65 * fl);   // (edge-on as it turns)
      g.beginPath(); g.moveTo(-r, -r * 0.5); g.lineTo(r, -r * 0.1); g.lineTo(-r * 0.2, r * 0.8); g.closePath(); g.fill(); g.stroke(); g.restore(); } }
  g.globalAlpha = 1; }
function layer_1820_szkloGround(R) { if (W.szklo) drawSzkloGround(R); }   // Z363: the glass on the pavement, before the people
function layer_3460_szkloFall(R) { if (W.szklo) drawSzkloFall(R); }   // Z363: the glass falling from the windows, over the buildings
function jak_2387_szklo() {   // zmapa (D924): was a line under the whole map (zsz2) — now a row of JAK GRAĆ → CO JEST W GRZE (view_title.js)
  const sz = typeof SZKLO === 'object' && SZKLO.on, om = typeof OMIJ === 'object' && OMIJ.on && typeof MAPCAP === 'object' && MAPCAP.city; if (!sz && !om) return null;
  return { t: sz ? 'Szkło z okien' : 'Ciała na jezdni', d: [sz && 'wybuch rakiety lub granatu przy bloku: okna pękają, lawina szkła spada na chodnik — tnie przechodniów (scenka „szklo-lawina”)',
    om && 'kierowcy objeżdżają ciała na jezdni (scenka „omijanie-ciala”)'].filter(Boolean).join('; ') }; }
