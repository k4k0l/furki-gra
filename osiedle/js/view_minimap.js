// furki sandbox — Z144 (Michał 4.12: „Przydałaby się minimapa planszy, bo łatwo się zgubić”; D110, OWN — the original shows no map): the
// board's map. The fixed board (streets by class, lawns, water and bridge decks, the flyover, buildings, the rail and its stations, the
// places) is painted once at the scale it is shown — the corner's, or the whole board's with its names — and a frame blits it 1:1 and puts the
// moving marks on top: you and your heading, the other players, the police chasing, the bag and the finish, the newest tip, the trains, a
// raised drawbridge. M or a tap on the map cycles: in the corner → the whole board → off (kept in the browser; ?mini=corner|big|off in the
// address; a ?test page starts off, so its pictures stay as they were). The corner sits bottom-right, above the courier's line in a match; the
// whole board steps back to the corner while you are arrested or dead, at a match's end and in a pause. View layer only.
const MINI = { win: 96, frac: 0.3, big: 0.86, min: 110, tap: 250, modes: ['corner', 'big', 'off'], view: null, st: null, cache: new Map(), rects: {}, wired: false };
const MINICOL = { bg: '#140e0a', land: '#3a3029', street: '#8a7c6c', major: '#c9a46a', grass: '#46532b', water: '#1f4d5a', draw: '#c98a3c', bld: '#5e4c3e',
  sand: '#cdb37a', walk: '#8a6a44', teak: '#a0703f', stone: '#7d776c',   // Z188/Z195: the beach, the boardwalk, the pier and jetties, the breakwater
  police: '#3f67b8', spray: '#e0a040', rail: '#e8dcc4', station: '#ffd24a', frame: 'rgba(240,168,72,0.9)', me: '#ffd08a', ink: '#fff1dc' };
function miniMode() {   // the address first, then the browser's memory; a ?test page off
  if (MINI.view) return MINI.view; let m = null;
  try { const q = new URLSearchParams(location.search); m = q.get('mini') || (q.has('test') ? 'off' : JSON.parse(localStorage.getItem('furki.mini'))); } catch (e) { m = null; }
  return (MINI.view = MINI.modes.includes(m) ? m : 'corner'); }
function miniNext() { const m = MINI.modes[(MINI.modes.indexOf(miniMode()) + 1) % MINI.modes.length]; MINI.view = m;   // M, a tap, the settings line
  try { localStorage.setItem('furki.mini', JSON.stringify(m)); } catch (e) { return m; } return m; }
function miniStatic() {   // the fixed board in world units, from the globals the picture is drawn from
  const S = { w: WW, h: WH, streets: [], lots: [], water: [], decks: [], fly: [], bld: [], rail: [], st: [], places: [], areas: CITY ? CITY.areas : [], ferry: null, span: null };
  const band = (hz, c, a, b, w, major) => (hz ? { x0: a - w / 2, x1: b + w / 2, y0: c - w / 2, y1: c + w / 2, major } : { x0: c - w / 2, x1: c + w / 2, y0: a - w / 2, y1: b + w / 2, major });
  if (CITY) S.streets = CITYRUNS.map((R) => band(R.hz, R.c, R.a, R.b, R.w, R.w >= 5));   // Z127: ring, avenues, the fast road brighter
  else S.streets = [...VROADS.map((x) => band(false, x, 0, WH, ROAD, false)), ...HROADS.filter((y, j) => j !== RIVER.row).map((y) => band(true, y, 0, WW, ROAD, false))];
  S.lots = LOTS.filter((l) => l.park || l.lawn || l.pitch).map((l) => (l.pitch ? { x0: PITCH.x0, x1: PITCH.x1, y0: PITCH.y0, y1: PITCH.y1 }
    : { x0: l.x0 + PAVE, x1: l.x1 - PAVE, y0: l.y0 + PAVE, y1: l.y1 - PAVE }));
  S.water = CITY ? CITYW.water : [{ x0: 0, x1: WW, y0: RIVER.y0, y1: RIVER.y1 }];
  S.decks = CITY ? CITYW.decks.filter((D) => D.kind !== 'pier') : RIVER.bridges.map((i) => ({ x0: bridgeX(i) - ROAD / 2, x1: bridgeX(i) + ROAD / 2, y0: RIVER.y0, y1: RIVER.y1 }));
  S.span = DRF.ax === 'y' ? { x0: drawX() - ROAD / 2, x1: drawX() + ROAD / 2, y0: DRF.q0, y1: DRF.q1 } : { x0: DRF.q0, x1: DRF.q1, y0: DRF.w - 1.5, y1: DRF.w + 1.5 };
  if (CITY) S.fly = FLY.map((F) => band(F.hz, F.c, F.f0, F.f1, F.w, true));   // v116: the flyover over the streets it crosses
  if (CITY && typeof miniMedian === 'function') miniMedian(S);   // Z226 / Z225: the medians, the curves (view_median.js)
  if (CITY && DGON && typeof diagMini === 'function') S.diag = diagMini();   // Z225: the diagonal avenue (view_diag.js)
  for (const F of FIXED) if (F.kind === 'building') S.bld.push({ x0: F.x0, x1: F.x1, y0: F.y0, y1: F.y1, police: !!F.police });
  if (RAIL) { S.rail = RAIL.segs.map((G) => [G.x, G.y]); S.st = RAIL.st.map((T) => ({ name: T.name, x: T.x, y: T.y, plat: T.plat })); }
  S.places.push({ name: 'LAKIERNIA', x: (SPRAY.x0 + SPRAY.x1) / 2, y: (SPRAY.y0 + SPRAY.y1) / 2, col: MINICOL.spray });
  if (CITY && CITYPOLICE) S.places.push({ name: 'POLICJA', x: CITYPOLICE.mid[0], y: CITYPOLICE.mid[1], col: MINICOL.police });
  if (!CITY && W && W.bases) for (const B of Object.values(W.bases)) S.places.push({ name: B.name, x: B.gx, y: B.gy,
    col: B.kind === 'police' ? MINICOL.police : B.kind === 'fire' ? '#d85a40' : B.kind === 'med' ? '#e8e8e8' : '#b0a080' });
  if (CITY && WPOLY) S.wpoly = WPOLY;   // Z228: the shapes' water (view_wpoly.js miniPoly)
  if (CITY && CITY.ferry) S.ferry = { y: CITY.ferry.at, x0: CITY.ferry.q0, x1: CITY.ferry.q1 };
  if (typeof CITYCOAST !== 'undefined' && CITYCOAST) { const B = CITYBEACH, M = CITYMARINA, C = CITYCOAST;   // Z188/Z195: the beach, the boardwalk, the pier, the jetties
    S.coast = { sand: B ? [{ x0: B.walk, x1: B.x1, y0: B.y0, y1: B.y1 }] : [], walk: B ? [{ x0: B.x0, x1: B.walk, y0: B.y0, y1: B.y1 }] : [],
      teak: CITYW.decks.filter((D) => D.kind === 'pier'), stone: wallParts(),
      names: [...(B ? [['PLAŻA', (B.walk + B.x1) / 2, (B.y0 + B.y1) / 2 + 20]] : []), ...(M ? [['MARINA', (M.x0 + M.x1) / 2, M.at[1]]] : [])] };
    S.areas = S.areas.filter((A) => A.kind !== 'coast'); }   // (its strip: the two names instead)
  return S; }
function miniPaint(S, ppb, cv2, names) {   // the fixed board into canvas cv2 at ppb pixels a block, north up (names: the whole board's labels); → cv2
  cv2.width = Math.ceil(S.w * ppb); cv2.height = Math.ceil(S.h * ppb); const x = cv2.getContext('2d'), Y = (y) => (S.h - y) * ppb;
  const R = (Q) => x.fillRect(Q.x0 * ppb, Y(Q.y1), (Q.x1 - Q.x0) * ppb, (Q.y1 - Q.y0) * ppb);
  x.fillStyle = MINICOL.land; x.fillRect(0, 0, cv2.width, cv2.height); x.fillStyle = MINICOL.grass; S.lots.forEach(R);
  for (const Q of S.streets) { x.fillStyle = Q.major ? MINICOL.major : MINICOL.street; R(Q); }
  x.fillStyle = MINICOL.water; S.water.forEach(R); if (S.wpoly) miniPoly(S, x, ppb); x.fillStyle = MINICOL.street; S.decks.forEach(R); x.fillStyle = MINICOL.draw; R(S.span);
  if (typeof miniMedianPaint === 'function') miniMedianPaint(S, x, ppb, Y);   // Z226 / Z225: over the streets and the decks (view_median.js)
  if (S.diag) for (const P of S.diag) { x.fillStyle = MINICOL.major; x.beginPath(); P.forEach(([a, b], k) => (k ? x.lineTo(a * ppb, Y(b)) : x.moveTo(a * ppb, Y(b))));
    x.closePath(); x.fill(); }   // (Z225)
  if (S.coast) for (const [k, c] of [['sand', MINICOL.sand], ['walk', MINICOL.walk], ['teak', MINICOL.teak], ['stone', MINICOL.stone]]) { x.fillStyle = c; S.coast[k].forEach(R); }
  for (const Q of S.fly) { x.fillStyle = MINICOL.major; R(Q); x.strokeStyle = MINICOL.bg; x.lineWidth = Math.max(1, ppb * 0.25);
    x.strokeRect(Q.x0 * ppb, Y(Q.y1), (Q.x1 - Q.x0) * ppb, (Q.y1 - Q.y0) * ppb); }
  for (const F of S.bld) { x.fillStyle = F.police ? MINICOL.police : MINICOL.bld; R(F); }
  if (S.rail.length) { x.strokeStyle = MINICOL.bg; x.lineWidth = Math.max(2, ppb * 0.9); x.beginPath();
    S.rail.forEach(([a, b], i) => (i ? x.lineTo(a * ppb, Y(b)) : x.moveTo(a * ppb, Y(b)))); x.closePath(); x.stroke();
    x.strokeStyle = MINICOL.rail; x.lineWidth = Math.max(1, ppb * 0.45); x.stroke(); }   // the elevated track: a light line with a dark edge
  if (S.ferry) { const y = Y(S.ferry.y) + Math.max(3, ppb * 0.6); x.strokeStyle = '#9fd0e0'; x.lineWidth = Math.max(1, ppb * 0.3); x.setLineDash([Math.max(2, ppb), Math.max(2, ppb)]);
    x.beginPath(); x.moveTo(S.ferry.x0 * ppb, y); x.lineTo(S.ferry.x1 * ppb, y); x.stroke(); x.setLineDash([]); }   // (after the rail, beside it: the rail runs along the ferry's line)
  for (const T of S.st) { x.fillStyle = MINICOL.station; R(T.plat); x.beginPath(); x.arc(T.x * ppb, Y(T.y), Math.max(3, ppb * 1.6), 0, Math.PI * 2); x.fill();
    x.strokeStyle = MINICOL.bg; x.lineWidth = Math.max(1, ppb * 0.4); x.stroke(); }
  for (const p of S.places) { x.fillStyle = p.col; x.beginPath(); x.arc(p.x * ppb, Y(p.y), Math.max(3, ppb * (CITY ? 1.5 : 0.45)), 0, Math.PI * 2); x.fill(); x.strokeStyle = MINICOL.bg;
    x.lineWidth = Math.max(1, ppb * 0.08); x.stroke(); }
  if (names) { const fs = names, lab = (t, X0, Y0, col) => { x.fillStyle = col; x.strokeText(t, X0, Y0); x.fillText(t, X0, Y0); };   // the whole board's names, once
    x.lineWidth = 3; x.strokeStyle = 'rgba(14,10,8,0.9)'; x.textAlign = 'center'; x.font = `800 ${fs}px "Space Grotesk", Inter, sans-serif`;
    for (const A of S.areas) lab(A.name.toUpperCase(), (A.x0 + A.x1) / 2 * ppb, Y(A.y0 + (A.y1 - A.y0) * 0.7), MINICOL.ink);   // (the upper part: the island's middle is its station)
    x.font = `700 ${Math.round(fs * 0.8)}px Inter, sans-serif`; for (const T of S.st) lab('stacja ' + T.name, T.x * ppb, Y(T.y) - fs * 0.8, MINICOL.station);
    for (const p of S.places) lab(p.name, p.x * ppb, Y(p.y) + fs * 1.1, p.col);
    if (S.coast) { x.font = `800 ${Math.round(fs * 0.8)}px "Space Grotesk", Inter, sans-serif`; for (const [t, cx, cy] of S.coast.names) lab(t, cx * ppb, Y(cy), MINICOL.ink); } }
  return cv2; }
function miniView(Wd, Hd, mode, ax, ay, lift = 0) {   // where the map sits on the screen and which part of the board it shows (k: pixels a block; lift: px up)
  if (mode === 'big') { const s = Math.round(Math.min(Wd, Hd) * MINI.big), k = s / Math.max(WW, WH), w = WW * k, h = WH * k;
    return { x0: Math.round((Wd - w) / 2), y0: Math.round((Hd - h) / 2), w, h, k, wx0: 0, wy1: WH }; }
  const s = Math.max(MINI.min, Math.round(Math.min(Wd, Hd) * MINI.frac)), m = Math.max(10, Math.round(Wd / 90)), y1 = Math.round(Math.min(Hd - m, Hd - lift));
  if (!CITY) { const k = s / Math.max(WW, WH), w = WW * k, h = WH * k; return { x0: Wd - m - Math.round(w), y0: y1 - Math.round(h), w, h, k, wx0: 0, wy1: WH }; }   // the estate: all
  const k = s / MINI.win, sx = Math.round((ax - MINI.win / 2) * k), sy = Math.round((WH - ay - MINI.win / 2) * k);   // the town: 96 b round you, on whole pixels of the cache
  return { x0: Wd - m - s, y0: y1 - s, w: s, h: s, k, wx0: sx / k, wy1: WH - sy / k }; }
const miniPt = (v, x, y) => [v.x0 + (x - v.wx0) * v.k, v.y0 + (v.wy1 - y) * v.k];
const miniIn = (v, p, r) => [Math.max(v.x0 + r, Math.min(v.x0 + v.w - r, p[0])), Math.max(v.y0 + r, Math.min(v.y0 + v.h - r, p[1]))];   // held at the map's edge
function miniClip(sx, sy, sw, sh, W0, H0) { const x0 = Math.max(0, sx), y0 = Math.max(0, sy), x1 = Math.min(W0, sx + sw), y1 = Math.min(H0, sy + sh);
  return x1 > x0 && y1 > y0 ? [x0, y0, x1 - x0, y1 - y0] : null; }   // the source rectangle inside the cached board (the outside stays the backdrop)
function miniBase(v, big) {   // the cached boards at the scales in use — a split screen's halves can differ by a pixel (v164 review: one cache
  // thrashed, the whole board repainted twice a frame); the last 4 kept
  const key = `${big ? 'big' : 'corner'}:${v.k}`, hit = MINI.cache.get(key); if (hit) return hit; if (!MINI.st) MINI.st = miniStatic();
  const cv2 = miniPaint(MINI.st, v.k, document.createElement('canvas'), big ? Math.max(11, Math.round(v.w / 48)) : 0); MINI.cache.set(key, cv2);
  if (MINI.cache.size > 4) MINI.cache.delete(MINI.cache.keys().next().value); return cv2; }
function miniBlit(v, base) { const sx = Math.round(v.wx0 * v.k), sy = Math.round((WH - v.wy1) * v.k), c = miniClip(sx, sy, Math.round(v.w), Math.round(v.h), base.width, base.height);
  if (c) g.drawImage(base, c[0], c[1], c[2], c[3], v.x0 + c[0] - sx, v.y0 + c[1] - sy, c[2], c[3]); }   // 1:1, whole pixels
const miniNow = () => (typeof performance !== 'undefined' ? performance.now() : 0);
function miniWire() { MINI.wired = true; if (typeof cv === 'undefined' || !cv || !cv.addEventListener) return;   // a tap on the map (a phone has no M key)
  cv.addEventListener('pointerdown', (e) => { const r = cv.getBoundingClientRect(), k = cv.width / (r.width || 1), px = (e.clientX - r.left) * k, py = (e.clientY - r.top) * k, now = miniNow();
    if (Object.values(MINI.rects).some((q) => now - q.t < MINI.tap && px >= q.x && px <= q.x + q.w && py >= q.y && py <= q.y + q.h)) { miniNext(); e.preventDefault(); } }); }   // (a
// map drawn in the last frames only: a split screen's second half that has gone no longer catches taps)
if (typeof addEventListener === 'function') addEventListener('keydown', (e) => {
  const q = e.target || {}, typing = /SELECT|TEXTAREA/.test(q.tagName || '') || (q.tagName === 'INPUT' && !/checkbox|radio|button|range/.test(q.type || 'text'));
  if (e.code === 'KeyM' && !e.repeat && !typing) miniNext(); });   // (a ticked checkbox keeps the focus: the game's keys work there, M too — v164 review)
function miniEyes() {   // a network guest's police eyes: the cars the host marks as having eyes (red: it sees you), the officers on foot — by their headings
  const out = []; for (const V of W.veh) if (V.eyes) out.push({ u: V, car: true, x: V.st.x, y: V.st.y, h: V.st.heading, o: COPEYE.car, red: V.seesMe });
  for (const p of W.peds) if (p.mode === 'cop') out.push({ u: p, car: false, x: p.x, y: p.y, h: p.h || 0, o: COPEYE.foot }); return out; }
function miniCones(P, v, pt, r = 3) {   // Z159 (D121): a wedge and its ring per pair of eyes in the window — red those that see you this step, pale the rest
  // (a guest: the cars the host marks — with eyes, red if one sees you; officers red while you are seen; no sweep)
  const guest = !!W.byNid, me = posOf(W, P), z = guest ? 0 : zOfP(P), red = guest && !(P.unseenT > 0), n = { all: 0 };
  for (const e of guest ? miniEyes() : copEyeUnits(W)) { const c = pt(e.x, e.y), R = e.o.r * v.k;
    if (c[0] < v.x0 - R || c[0] > v.x0 + v.w + R || c[1] < v.y0 - R || c[1] > v.y0 + v.h + R) continue;   // (one off the window still reaches in)
    const look = guest ? e.h : copLook(W, e), a0 = (look - e.o.half) * D2R - Math.PI / 2, a1 = (look + e.o.half) * D2R - Math.PI / 2;
    const hot = guest ? (e.car ? e.red : red) : copEyeSees(W, e, me.x, me.y, z); g.fillStyle = hot ? 'rgba(255,70,60,0.35)' : 'rgba(150,190,255,0.26)'; g.beginPath();
    g.moveTo(c[0], c[1]); g.arc(c[0], c[1], R, a0, a1); g.closePath(); g.moveTo(c[0] + e.o.ring * v.k, c[1]); g.arc(c[0], c[1], e.o.ring * v.k, 0, 2 * Math.PI); g.fill();
    g.strokeStyle = hot ? 'rgba(150,25,20,0.8)' : 'rgba(30,55,125,0.75)'; g.lineWidth = 1; g.stroke(); n.all++;   // Z183: stronger, a thin darker edge (beige roads)
    if (CONEDOT.on) { g.fillStyle = hot ? CONEDOT.hot : CONEDOT.cold; g.beginPath(); g.arc(c[0], c[1], CONEDOT.r * r, 0, 2 * Math.PI); g.fill(); if (hot) CONEDOT.seen.add(e.u); } }
  return n.all; }
// Z222 (Michał 5.12, the scene policja-stozek: „stożek policji nawet bez pościgu powinien mieć swoją kropeczkę w kolorze ciemniejszym niż sam
// stożek”, OWN): every cone has a dot at its apex in a darker shade of its own colour — pale blue: dark blue, red (it sees you): dark red —
// in the corner map and on the whole board (M), a guest's too; a car with eyes out of a chase (a patrol, a parked or searching unit) shows
// that dot instead of its blue one while its cone is red; a chasing unit keeps its red and blue blink, an officer on foot his light dot over
// it (the dark one rings him). The world's view draws no cones. CONEDOT.on = false: drawn as in v193.
const CONEDOT = { on: true, r: 0.85, cold: '#1e377d', hot: '#8c1912', seen: new Set() };
// Z183 (Michał 5.12: „Szukające radiowozy pokazywane jako stożki na minimapce powinny mieć wyraźniejszą kropkę (…) stożek jest nieczytelny”, OWN):
// every police car with eyes has a dot with a light rim — chasing: blinking red / blue, a little larger; patrolling or searching: solid blue
// (not the officers' light blue); an empty parked one (Z182): a hollow grey ring, no cone. Officers on foot keep their light blue, with a dark rim.
const MINICOP = { patrol: '#3d6fe8', rim: '#eef3ff', halo: 1.35, empty: '#c8c8c8', foot: '#7fb0ff' };
const miniEmpty = (V) => typeof EMPTYCOP !== 'undefined' && EMPTYCOP.on && (W.byNid ? !!V.empty : copEmpty(V) && !isDriven(W, V));
function miniCops(P, pt, r, ok, t) {   // the police's dots (over the cones): the officers, then the cars
  const dot = (p, rr, col) => { g.fillStyle = col; g.beginPath(); g.arc(p[0], p[1], rr, 0, Math.PI * 2); g.fill(); };
  for (const p of W.peds) if (p.mode === 'cop') { const q = pt(p.x, p.y); if (!ok(q)) continue; dot(q, r * 0.6, MINICOP.foot); g.strokeStyle = MINICOL.bg;
    g.lineWidth = Math.max(1, r * 0.2); g.stroke(); }
  const eyes = P.wanted > 0 && typeof copEyeUnits === 'function' && COPEYE.on ? new Set(W.byNid ? W.veh.filter((V) => V.eyes) : copEyeUnits(W).map((e) => e.u)) : null;
  for (const V of W.veh) { if (!V.t || !(V.t.police || V.t.copboat) || V.state === 'wreck') continue; const q = pt(V.st.x, V.st.y); if (!ok(q)) continue;   // (Z215: the boat)
    if (miniEmpty(V)) { g.beginPath(); g.arc(q[0], q[1], r * 0.85, 0, Math.PI * 2); g.strokeStyle = MINICOL.bg; g.lineWidth = Math.max(2, r * 0.65);
      g.stroke(); g.strokeStyle = MINICOP.empty; g.lineWidth = Math.max(1, r * 0.3); g.stroke(); continue; }   // (a dark ring under it: it reads on a grey street)
    const chase = (!!V.cop && V.cop.mode === 'chase') || (V.t.copboat && copBoatChasing(V)); if (!chase && !(eyes && eyes.has(V))) continue;
    dot(q, r * MINICOP.halo, MINICOP.rim); g.strokeStyle = MINICOL.bg; g.lineWidth = Math.max(1, r * 0.25); g.stroke();   // the light rim, a dark edge round it
    dot(q, r, chase ? (Math.floor(t / 4) % 2 ? '#ff463c' : '#5082ff') : CONEDOT.on && CONEDOT.seen.has(V) ? CONEDOT.hot : MINICOP.patrol); } }   // (Z222: its red cone's dot)
function drawMinimap(c, layer) {   // view_hud.js drawOverlays: layer 'under' first (the corner, under the edge arrows and their names — v164
  // review), 'over' last (the whole board over everything); no layer: whichever is on
  if (!MINI.wired) miniWire(); if (!W || (typeof window !== 'undefined' && window.ATTRACT)) return; const P = VP(), m0 = miniMode();
  const hush = P.busted || P.dead || (W.game && W.game.over) || (typeof paused !== 'undefined' && paused);   // (the banners, the match's table, the pause stay readable)
  const mode = m0 === 'big' && hush ? 'corner' : m0; if (layer && (layer === 'over') !== (mode === 'big')) return;
  const lift = W.game ? 20 + c.Wd / 15 + 8 : 0;   // (W.game: the courier's line runs bottom-left, view_hud.js)
  const { Wd, Hd } = c, big = mode === 'big', v = miniView(Wd, Hd, mode === 'off' ? 'corner' : mode, c.ax, c.ay, lift), t = W.cycle, pt = (x, y) => miniPt(v, x, y);
  const r = Math.max(2.5, Math.min(Wd, Hd) / 170), T = g.getTransform ? g.getTransform() : null;   // (marks the same size in both modes)
  MINI.rects[P.id] = { x: v.x0 + (T ? T.e : 0), y: v.y0, w: v.w, h: v.h, t: miniNow() };   // S8b: a half's offset; off: a tap there brings it back
  if (mode === 'off') return; const base = miniBase(v, big);
  const ok = (p) => p[0] > v.x0 - 8 && p[0] < v.x0 + v.w + 8 && p[1] > v.y0 - 8 && p[1] < v.y0 + v.h + 8;   // (marks off the window are not drawn at all)
  const dot = (p, rr, col, ring) => { if (!ok(p)) return; g.fillStyle = col; g.beginPath(); g.arc(p[0], p[1], rr, 0, Math.PI * 2); g.fill(); if (ring) { g.strokeStyle = ring;
    g.lineWidth = Math.max(1, rr * 0.4); g.stroke(); } };
  g.save(); if (big) { g.fillStyle = 'rgba(8,5,3,0.6)'; g.fillRect(0, 0, Wd, Hd); }
  g.fillStyle = MINICOL.bg; g.fillRect(v.x0, v.y0, v.w, v.h); g.beginPath(); g.rect(v.x0, v.y0, v.w, v.h); g.clip(); miniBlit(v, base);
  if (W.draw && W.draw.a > 0 && ok(pt(MINI.st.span.x0, MINI.st.span.y1))) { const S = MINI.st.span, a = pt(S.x0, S.y1); g.fillStyle = Math.floor(t / 8) % 2 ? '#ff4a30' : '#9a2a1a';
    g.fillRect(a[0], a[1], Math.max(2, (S.x1 - S.x0) * v.k), Math.max(2, (S.y1 - S.y0) * v.k)); }   // M3: the drawbridge raised
  if (RAIL && typeof railTrains === 'function') { g.strokeStyle = MINICOL.ink; g.lineWidth = Math.max(2, v.k * 0.8); g.lineCap = 'round';
    for (const Tr of railTrains(t)) { const a = pt(Tr.cars[0].x, Tr.cars[0].y), b = pt(Tr.cars[Tr.cars.length - 1].x, Tr.cars[Tr.cars.length - 1].y); if (!ok(a) && !ok(b)) continue;
      g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); }
    g.lineCap = 'butt'; }
  if (big && !W.byNid) { g.fillStyle = '#c98a2e'; for (const q of W.crates || []) if (q.st === 'crate') { const p = pt(q.x, q.y);
    if (ok(p)) g.fillRect(p[0] - r * 0.3, p[1] - r * 0.3, r * 0.6, r * 0.6); } }   // (a guest's are not sent)
  CONEDOT.seen.clear(); if (P.wanted > 0 && typeof copEyeUnits === 'function' && COPEYE.on) miniCones(P, v, pt, r);   // Z159: the cones under the dots
  miniCops(P, pt, r, ok, t);   // Z183: the officers and the police cars
  if (W.ring) dot(pt(W.ring.x, W.ring.y), r * 0.9, Math.floor(t / 8) % 2 ? '#ffcf4a' : '#7a5a2a');
  { const tp = typeof myTips === 'function' && myTips(W, P.id).at(-1); if (tp) { const p = miniIn(v, pt(tp.x, tp.y), r * 1.6); g.setLineDash([3, 3]);
    g.strokeStyle = tp.kind === 'seen' ? '#ffd24a' : '#9fe0a0';
    g.lineWidth = 2; g.beginPath(); g.arc(p[0], p[1], r * 1.6, 0, Math.PI * 2); g.stroke(); g.setLineDash([]); } }
  if (W.game && W.game.drop && W.game.mode === 'deliver') { const p = miniIn(v, pt(W.game.drop.x, W.game.drop.y), r * 1.5); g.strokeStyle = '#ffb347'; g.lineWidth = 2; g.beginPath();
    g.arc(p[0], p[1], r * 1.5, 0, Math.PI * 2); g.stroke(); }
  if (W.bag && !(W.bag.holder && typeof ptok === 'function' && W.bag.holder === ptok(P))) { const p = miniIn(v, pt(W.bag.x, W.bag.y), r); g.fillStyle = '#e9b43a';
    g.fillRect(p[0] - r, p[1] - r, 2 * r, 2 * r); }   // (not when you carry it: your arrow is the bag)
  for (const Q of W.players) { const q = Q !== P && !Q.dead && (Q.foot || (Q.car && Q.car.st)); if (q) dot(miniIn(v, pt(q.x, q.y), r), r, Q.col || (Q.bot ? '#e0453a' : '#ffb070'), MINICOL.bg); }
  { const f = P.foot || (P.car && P.car.st) || {}, h = (f.heading || 0) * D2R, m = pt(c.ax, c.ay), L = Math.max(7, r * 3.4),
    q = (a, s) => [m[0] + Math.sin(h + a) * L * s, m[1] - Math.cos(h + a) * L * s];
    if (big) { g.strokeStyle = Math.floor(t / 10) % 2 ? MINICOL.me : 'rgba(255,208,138,0.35)'; g.lineWidth = 2; g.beginPath(); g.arc(m[0], m[1], L * 1.5, 0, Math.PI * 2); g.stroke();
      }   // find yourself
    g.fillStyle = MINICOL.me; g.strokeStyle = MINICOL.bg; g.lineWidth = 2; g.beginPath(); g.moveTo(...q(0, 1)); g.lineTo(...q(2.5, 0.75)); g.lineTo(...q(Math.PI, 0.25)); g.lineTo(...q(-2.5, 0.75));
    g.closePath(); g.stroke(); g.fill();
    if (big) { g.font = `700 ${Math.max(10, Math.round(L * 1.1))}px Inter, sans-serif`; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = 'rgba(14,10,8,0.9)';
      g.strokeText('TU JESTEŚ (chyba)', m[0], m[1] - L * 1.9); g.fillText('TU JESTEŚ (chyba)', m[0], m[1] - L * 1.9); g.textAlign = 'left'; } }   // Z152: a wink
  if (big && c.sc) { const a = pt(c.cx - Wd / c.sc / 2, c.cy + Hd / c.sc / 2); g.strokeStyle = 'rgba(255,241,220,0.7)'; g.lineWidth = 1;
    g.strokeRect(a[0], a[1], Wd / c.sc * v.k, Hd / c.sc * v.k); }   // what the picture shows
  g.restore(); g.strokeStyle = MINICOL.frame; g.lineWidth = Math.max(1.5, v.w / 160); g.strokeRect(v.x0, v.y0, v.w, v.h);
  g.save(); g.lineWidth = 3; g.strokeStyle = 'rgba(14,10,8,0.9)'; g.fillStyle = MINICOL.ink;
  if (big) { const fs = Math.max(11, Math.round(v.w / 48)); g.textAlign = 'center'; g.font = `600 ${Math.round(fs * 0.75)}px Inter, sans-serif`;
    g.fillText('M — następny widok (róg → cała → wył.) · ▲ ty · ● policja (miga: pościg) · ○ pusty radiowóz · ◢ stożek policji · ■ torba', Wd / 2, v.y0 + v.h + fs * 1.2); }
  else if (CITY) { const A = miniCoastArea(c.ax, c.ay) || CITY.areas.find((Q) => c.ax > Q.x0 && c.ax < Q.x1 && c.ay > Q.y0 && c.ay < Q.y1);   // the district you are in
    if (A) { g.textAlign = 'right'; g.font = `700 ${Math.max(11, Math.round(v.w / 14))}px "Space Grotesk", Inter, sans-serif`; g.strokeText(A.name, v.x0 + v.w, v.y0 - 6);
      g.fillText(A.name, v.x0 + v.w, v.y0 - 6); } }
  g.restore(); }
function miniCoastArea(x, y) {   // Z188/Z195: on the coast east of the ring — the beach or the marina by name (else the district's)
  if (typeof CITYCOAST === 'undefined' || !CITYCOAST || x < CITY.X.ringE + 3) return null; const B = CITYBEACH;
  return B && y >= B.y0 ? { name: 'Plaża' } : CITYMARINA && y < CITYCOAST.beachY ? { name: 'Marina' } : null; }
