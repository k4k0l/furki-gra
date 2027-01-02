// @furki rank=1880 view
// furki sandbox — Z144 (Michał 4.12: „Przydałaby się minimapa planszy, bo łatwo się zgubić”; D110, OWN — the original shows no map): the
// board's map. The fixed board (streets by class, lawns, water and bridge decks, the flyover, buildings, the rail and its stations, the
// places) is painted once at the scale it is shown — the corner's, or the whole board's with its names — and a frame blits it 1:1 and puts the
// moving marks on top: you and your heading, the other players, the police chasing, the bag and the finish, the newest tip, the trains, a
// raised drawbridge. zmapa (Z460 / Z431, D920, D3 of the UI audit): M or a tap on the corner map opens the whole board and M closes it again;
// the corner map on or off is the setting (USTAWIENIA → MAPA; kept in the browser; ?mini=corner|big|off in the address; a ?test page starts
// off, so its pictures stay as they were). The whole board's layout, panel, legend, labels, choice and clicks: view_mapa*.js. The corner sits
// bottom-right, above the courier's line in a match; the whole board steps back to the corner while you are arrested or dead, at a match's
// end and in a pause — and then no module draws on it (miniBig, U-17). View layer only.
const MINI = { win: 96, frac: 0.3, big: 0.86, min: 110, legMin: 2, legLast: 0, legGap: 1.1, leg: null, tap: 250, modes: ['corner', 'big', 'off'], view: null, base: null, st: null,
  cache: new Map(), rects: {}, wired: false, mark: 'furki.miniv' };   // (base: the corner's setting — 'corner' or 'off' — the whole board closes back to)
const MINICOL = { bg: '#140e0a', land: '#3a3029', street: '#8a7c6c', major: '#c9a46a', grass: '#46532b', water: '#1f4d5a', draw: '#c98a3c', bld: '#5e4c3e',
  sand: '#cdb37a', walk: '#8a6a44', teak: '#a0703f', stone: '#7d776c', rural: '#8c826e',   // Z188/Z195: the beach, the boardwalk, the pier and jetties, the
  // breakwater, Z268: a country road — its colour where the map is the game's (view_wies.js miniFields)
  police: '#3f67b8', spray: '#e0a040', rail: '#e8dcc4', station: '#ffd24a', frame: 'rgba(240,168,72,0.9)', me: '#ffd08a', ink: '#fff1dc' };
function miniMode() {   // the address first, then the browser's memory; a ?test page off
  if (MINI.view) return MINI.view; let m = null;
  let q = null; try { q = new URLSearchParams(location.search).get('mini'); m = q || (new URLSearchParams(location.search).has('test') ? 'off' : JSON.parse(localStorage.getItem('furki.mini'))); }
  catch (e) { m = null; }
  if (m === 'big' && !q) m = 'corner';   // (zmapa: the browser keeps the corner's setting only — a page never opens on the whole board but by ?mini=big)
  if (!q && m === 'off' && miniOld()) { m = 'corner'; miniKeep(m); }   // D1780: an 'off' kept before v273 (M's old cycle) back to the corner, once
  return (MINI.view = MINI.modes.includes(m) ? m : 'corner'); }
// D1780 (Michał 29.12 14:34 „zniknęła minimapa w rogu... była bardzo przydatna”): before zmapa (v269) M and a tap on the corner map went round
// corner → whole board → off and KEPT each step, so closing the whole board with M stored 'off'; since v269 M only opens and closes the whole
// board and nothing but USTAWIENIA → MAPKA W ROGU brings the corner back — the old 'off' stuck. An 'off' without the mark below (miniKeep
// writes it: only the settings row keeps the corner's choice now) is one of those: it goes back to the corner once.
function miniOld() { try { const p = new URLSearchParams(location.search); return !p.has('test') && localStorage.getItem(MINI.mark) === null; } catch (e) { return false; } }
const miniRest = () => (MINI.base === 'off' ? 'off' : MINI.base === 'corner' ? 'corner' : miniMode() === 'off' ? 'off' : 'corner');
function miniKeep(m) { try { localStorage.setItem('furki.mini', JSON.stringify(m)); localStorage.setItem(MINI.mark, '273'); } catch (e) { return m; } return m; }
function miniNext() {   // M, a tap on the corner: the whole board open ↔ closed back to the corner's setting (D3; zmapa)
  const m0 = miniMode(); if (m0 === 'big') { MINI.view = miniRest(); return MINI.view; } MINI.base = m0; MINI.view = 'big'; return 'big'; }
function miniCorner() {   // USTAWIENIA → MAPA: the corner map on or off (kept in the browser); an open whole board stays open
  const b = miniRest() === 'corner' ? 'off' : 'corner'; MINI.base = b; if (miniMode() !== 'big') MINI.view = b; miniKeep(b); return b; }
function miniHush(P) {   // the whole board steps back while you are arrested or dead, at a match's end and in a pause (the banners stay readable)
  return !!(P && (P.busted || P.dead)) || !!(W && W.game && W.game.over) || (typeof paused !== 'undefined' && !!paused); }
function miniBig() {   // U-17 (zmapa): is the whole board drawn this frame — the one test every module drawing on it asks
  if (typeof W !== 'object' || !W || (typeof window !== 'undefined' && window.ATTRACT) || miniMode() !== 'big') return false;
  const P = typeof VP === 'function' ? VP() : W.players && W.players[0]; return !miniHush(P); }
function miniStatic() {   // the fixed board in world units, from the globals the picture is drawn from
  const S = { w: WW, h: WH, streets: [], lots: [], water: [], decks: [], fly: [], bld: [], rail: [], st: [], places: [], areas: MAPCAP.city ? CITY.areas : [], ferry: null, span: null };
  const band = (hz, c, a, b, w, major) => (hz ? { x0: a - w / 2, x1: b + w / 2, y0: c - w / 2, y1: c + w / 2, major } : { x0: c - w / 2, x1: c + w / 2, y0: a - w / 2, y1: b + w / 2, major });
  if (MAPCAP.city) S.streets = CITYRUNS.map((R) => band(R.hz, R.c, R.a, R.b, R.w, R.w >= 5));   // Z127: ring, avenues, the fast road brighter
  else S.streets = [...VROADS.map((x) => band(false, x, 0, WH, ROAD, false)), ...HROADS.filter((y, j) => j !== RIVER.row).map((y) => band(true, y, 0, WW, ROAD, false))];
  S.lots = LOTS.filter((l) => l.park || l.lawn || l.pitch).map((l) => (l.pitch ? { x0: PITCH.x0, x1: PITCH.x1, y0: PITCH.y0, y1: PITCH.y1 }
    : { x0: l.x0 + PAVE, x1: l.x1 - PAVE, y0: l.y0 + PAVE, y1: l.y1 - PAVE }));
  if (typeof miniFields === 'function') miniFields(S);   // Z233 „wieś”: the open lots' grass, the fields in their crops' colours, the dirt roads (view_wies.js)
  S.water = MAPCAP.city ? CITYW.water : [{ x0: 0, x1: WW, y0: RIVER.y0, y1: RIVER.y1 }];
  S.decks = MAPCAP.city ? CITYW.decks.filter((D) => D.kind !== 'pier') : RIVER.bridges.map((i) => ({ x0: bridgeX(i) - ROAD / 2, x1: bridgeX(i) + ROAD / 2, y0: RIVER.y0, y1: RIVER.y1 }));
  S.span = DRF.ax === 'y' ? { x0: drawX() - ROAD / 2, x1: drawX() + ROAD / 2, y0: DRF.q0, y1: DRF.q1 } : { x0: DRF.q0, x1: DRF.q1, y0: DRF.w - 1.5, y1: DRF.w + 1.5 };
  if (MAPCAP.city) S.fly = FLY.map((F) => band(F.hz, F.c, F.f0, F.f1, F.w, true));   // v116: the flyover over the streets it crosses
  if (MAPCAP.city && typeof miniMedian === 'function') miniMedian(S);   // Z226 / Z225: the medians, the curves (view_median.js)
  if (MAPCAP.city && DGON && typeof diagMini === 'function') S.diag = diagMini();   // Z225: the diagonal avenue (view_diag.js)
  for (const F of FIXED) if (F.kind === 'building') S.bld.push({ x0: F.x0, x1: F.x1, y0: F.y0, y1: F.y1, police: !!F.police });
  if (RAIL) { S.rail = RAIL.segs.map((G) => [G.x, G.y]); S.st = RAIL.st.map((T) => ({ name: T.name, x: T.x, y: T.y, plat: T.plat })); }
  if (!MAPCAP.city || CITYSPRAY) S.places.push({ name: 'LAKIERNIA', x: (SPRAY.x0 + SPRAY.x1) / 2, y: (SPRAY.y0 + SPRAY.y1) / 2, col: MINICOL.spray });   // (Z233: a board
  // without a respray bay shows none — police.js takes none there; the estate's spot was marked on „wieś”)
  if (MAPCAP.city && CITYPOLICE) S.places.push({ name: 'POLICJA', x: CITYPOLICE.mid[0], y: CITYPOLICE.mid[1], col: MINICOL.police });
  if (MAPCAP.base && MILBASE) S.places.push({ name: MILBASE.D.heli ? 'JEDNOSTKA WOJSKOWA' : 'JEDNOSTKA', x: (MILBASE.O.x0 + MILBASE.O.x1) / 2, y: (MILBASE.O.y0 + MILBASE.O.y1) / 2,
    col: '#8fa05a' });   // Z193; Z276: its full name, the compound painted (view_base2.js miniBasePaint)
  if (MAPCAP.base && MILBASE && MILBASE.D.heli) S.base = MILBASE;
  if (!MAPCAP.city && W && W.bases) for (const B of Object.values(W.bases)) S.places.push({ name: B.name, x: B.gx, y: B.gy,
    col: B.kind === 'police' ? MINICOL.police : B.kind === 'fire' ? '#d85a40' : B.kind === 'med' ? '#e8e8e8' : '#b0a080' });
  if (typeof miniFill === 'function') miniFill(S);   // zwyp (Z190): DEPTAK, OGRÓDKI (view_fill.js)
  if (MAPCAP.city && MAPCAP.waterShapes) S.wpoly = WPOLY;   // Z228: the shapes' water (view_wpoly.js miniPoly)
  if (MAPCAP.city && CITY.ferry) S.ferry = { y: CITY.ferry.at, x0: CITY.ferry.q0, x1: CITY.ferry.q1 };
  if (typeof CITYCOAST !== 'undefined' && CITYCOAST) { const B = CITYBEACH, M = CITYMARINA, C = CITYCOAST;   // Z188/Z195: the beach, the boardwalk, the pier, the jetties
    S.coast = { sand: B ? [{ x0: B.walk, x1: B.x1, y0: B.y0, y1: B.y1 }] : [], walk: B ? [{ x0: B.x0, x1: B.walk, y0: B.y0, y1: B.y1 }] : [],
      teak: CITYW.decks.filter((D) => D.kind === 'pier'), stone: wallParts(),
      names: [...(B ? [['PLAŻA', (B.walk + B.x1) / 2, (B.y0 + B.y1) / 2 + 20]] : []), ...(M ? [['MARINA', (M.x0 + M.x1) / 2, M.at[1]]] : [])] };
    S.areas = S.areas.filter((A) => A.kind !== 'coast'); }   // (its strip: the two names instead)
  return S; }
// Z261 (17.12, own — a newcomer's play: „the full map clips labels at its left edge”, LAS MIEJSKI, stacja Ogrody): a name near the board's
// edge is moved in so the whole of it is on the board. on: false — v228's (centred on its place, cut).
const MINILAB = { on: true };
function miniPaint(S, ppb, cv2, names, win, C = MINICOL) {   // the fixed board into canvas cv2 at ppb pixels a block, north up (names: the whole board's labels); → cv2
  // win { x0, y1, w, h } (Z251, v222): only that part of the board, its top left corner at the canvas's (0, 0) — the start flight's sharp near picture
  // C (Z263): the colours — the map's own (MINICOL: the main roads and the diagonals light amber, to read) or the start flight's (view_intro.js introCols)
  cv2.width = Math.ceil((win ? win.w : S.w) * ppb); cv2.height = Math.ceil((win ? win.h : S.h) * ppb); const x = cv2.getContext('2d'), Y = (y) => (S.h - y) * ppb;
  if (win) x.setTransform(1, 0, 0, 1, -win.x0 * ppb, -(S.h - win.y1) * ppb);   // (the board's own pixels; miniPoly sets its own with the window)
  const R = (Q) => x.fillRect(Q.x0 * ppb, Y(Q.y1), (Q.x1 - Q.x0) * ppb, (Q.y1 - Q.y0) * ppb);
  x.fillStyle = C.land; x.fillRect(0, 0, Math.ceil(S.w * ppb), Math.ceil(S.h * ppb)); x.fillStyle = C.grass; S.lots.forEach(R);
  if (S.fields) for (const Q of S.fields) { x.fillStyle = Q.col; R(Q); }   // Z233 (view_wies.js miniFields)
  for (const Q of S.streets) { const r = Q.rural && C.rural ? Q.rural : null; x.fillStyle = r ? C.rural : Q.major ? C.major : C.street;   // (Z268: a country
    R(r ? (r.hz ? { ...Q, y0: Q.y0 + r.k, y1: Q.y1 - r.k } : { ...Q, x0: Q.x0 + r.k, x1: Q.x1 - r.k }) : Q); }   // road narrower, old asphalt — view_wies.js)
  x.fillStyle = C.water; S.water.forEach(R); if (S.wpoly) miniPoly(S, x, ppb, win, C); x.fillStyle = C.street; S.decks.forEach(R); x.fillStyle = C.draw; R(S.span);
  if (typeof miniMedianPaint === 'function') miniMedianPaint(S, x, ppb, Y, C);   // Z226 / Z225: over the streets and the decks (view_median.js)
  if (S.diag) for (const P of S.diag) { x.fillStyle = P.major === false ? C.street : C.major; x.beginPath(); P.forEach(([a, b], k) => (k ? x.lineTo(a * ppb, Y(b)) : x.moveTo(a * ppb, Y(b))));
    x.closePath(); x.fill(); }   // (Z225)
  if (S.coast) for (const [k, c] of [['sand', C.sand], ['walk', C.walk], ['teak', C.teak], ['stone', C.stone]]) { x.fillStyle = c; S.coast[k].forEach(R); }
  for (const Q of S.fly) { x.fillStyle = C.major; R(Q); x.strokeStyle = C.flyEdge || C.bg; x.lineWidth = Math.max(1, ppb * 0.25);
    x.strokeRect(Q.x0 * ppb, Y(Q.y1), (Q.x1 - Q.x0) * ppb, (Q.y1 - Q.y0) * ppb); }
  for (const F of S.bld) { x.fillStyle = F.police ? C.police : C.bld; R(F); }
  if (S.base && C.marks !== false && typeof miniBasePaint === 'function') miniBasePaint(S, x, ppb, Y);   // Z276: the military base on the map
  if (S.rail.length) { x.strokeStyle = C.railEdge || C.bg; x.lineWidth = Math.max(2, ppb * (C.railW || 0.9)); x.beginPath();
    S.rail.forEach(([a, b], i) => (i ? x.lineTo(a * ppb, Y(b)) : x.moveTo(a * ppb, Y(b)))); x.closePath(); x.stroke();
    x.strokeStyle = C.rail; x.lineWidth = Math.max(1, ppb * (C.railIn || 0.45)); x.stroke(); }   // the elevated track: a light line with a dark edge
  // (Z263: the flight's — introCols — the game's concrete deck, 1.1 b, its girders' edge: railEdge, railW, railIn)
  if (S.ferry) { const y = Y(S.ferry.y) + Math.max(3, ppb * 0.6); x.strokeStyle = '#9fd0e0'; x.lineWidth = Math.max(1, ppb * 0.3); x.setLineDash([Math.max(2, ppb), Math.max(2, ppb)]);
    x.beginPath(); x.moveTo(S.ferry.x0 * ppb, y); x.lineTo(S.ferry.x1 * ppb, y); x.stroke(); x.setLineDash([]); }   // (after the rail, beside it: the rail runs along the ferry's line)
  for (const T of S.st) { x.fillStyle = C.station; R(T.plat); if (C.marks === false) continue;
    x.beginPath(); x.arc(T.x * ppb, Y(T.y), Math.max(3, ppb * 1.6), 0, Math.PI * 2); x.fill(); x.strokeStyle = C.bg; x.lineWidth = Math.max(1, ppb * 0.4); x.stroke(); }
  // (Z263: marks false — the flight's ground: the platform, neither the station's disc nor the places' dots)
  if (C.marks !== false) for (const p of S.places) { x.fillStyle = p.col; x.beginPath(); x.arc(p.x * ppb, Y(p.y), Math.max(3, ppb * (MAPCAP.city ? 1.5 : 0.45)), 0, Math.PI * 2); x.fill();
    x.strokeStyle = C.bg; x.lineWidth = Math.max(1, ppb * 0.08); x.stroke(); }
  if (names) { const fs = names, lab = (t, X0, Y0, col) => { x.fillStyle = col; const z = +(/(\d+)px/.exec(x.font) || [0, fs])[1], hw = x.measureText(t).width / 2 + 3;
    if (MINILAB.on) { X0 = Math.max(hw, Math.min(cv2.width - hw, X0)); Y0 = Math.max(z + 3, Math.min(cv2.height - 4, Y0)); }   // Z261: inside the board, not cut at its edge
    x.strokeText(t, X0, Y0); x.fillText(t, X0, Y0); };   // the whole board's names, once
    x.lineWidth = 3; x.strokeStyle = 'rgba(14,10,8,0.9)'; x.textAlign = 'center'; x.font = `800 ${fs}px "Space Grotesk", Inter, sans-serif`;
    for (const A of S.areas) if (A.label !== false) lab(A.name.toUpperCase(), (A.x0 + A.x1) / 2 * ppb, Y(A.y0 + (A.y1 - A.y0) * 0.7), C.ink);   // (the upper part: the island's middle is its station)
    x.font = `700 ${Math.round(fs * 0.8)}px Inter, sans-serif`; for (const T of S.st) lab('stacja ' + T.name, T.x * ppb, Y(T.y) - fs * 0.8, C.station);
    for (const p of S.places) lab(p.name, p.x * ppb, Y(p.y) + fs * 1.1, p.col);
    if (S.coast) { x.font = `800 ${Math.round(fs * 0.8)}px "Space Grotesk", Inter, sans-serif`; for (const [t, cx, cy] of S.coast.names) lab(t, cx * ppb, Y(cy), C.ink); } }
  return cv2; }
function miniView(Wd, Hd, mode, ax, ay, lift = 0) {   // where the map sits on the screen and which part of the board it shows (k: pixels a block; lift: px up)
  if (mode === 'big' && typeof mapaLayout === 'function' && MAPA.on) return mapaLayout(Wd, Hd).m;   // zmapa: the whole height, the panel beside (view_mapa.js)
  if (mode === 'big') {   // (zwyp2, v256 review: the legend's lines ran off the bottom at 1440×900 — centred as before while last frame's lines
    // fit under it, else moved up and shrunk until they do, the block of map and lines centred; the line over the map (Z266's events) kept room for)
    const rows = Math.max(MINI.legMin, MINI.legLast) + 0.6; let s = Math.round(Math.min(Wd, Hd) * MINI.big), k, w, h, fs;
    for (;;) { k = s / Math.max(WW, WH); w = WW * k; h = WH * k; fs = Math.max(11, Math.round(w / 48)); if (fs * 1.4 + h + rows * fs * MINI.legGap <= Hd - 6 || s < 160) break; s -= 6; }
    const yc = Math.round((Hd - h) / 2), y0 = yc + h + rows * fs * MINI.legGap <= Hd - 6 ? yc   // (centred as before while its lines fit under it)
      : Math.round(Math.max(fs * 1.4, (Hd - fs * 1.4 - h - rows * fs * MINI.legGap) / 2 + fs * 1.4));
    return { x0: Math.round((Wd - w) / 2), y0, w, h, k, wx0: 0, wy1: WH }; }
  const s = Math.max(MINI.min, Math.round(Math.min(Wd, Hd) * MINI.frac)), m = Math.max(10, Math.round(Wd / 90)), y1 = Math.round(Math.min(Hd - m, Hd - lift));
  if (!MAPCAP.city) { const k = s / Math.max(WW, WH), w = WW * k, h = WH * k; return { x0: Wd - m - Math.round(w), y0: y1 - Math.round(h), w, h, k, wx0: 0, wy1: WH }; }   // the estate: all
  const k = s / MINI.win, sx = Math.round((ax - MINI.win / 2) * k), sy = Math.round((WH - ay - MINI.win / 2) * k);   // the town: 96 b round you, on whole pixels of the cache
  return { x0: Wd - m - s, y0: y1 - s, w: s, h: s, k, wx0: sx / k, wy1: WH - sy / k }; }
function miniLegStart(v, Hd) {   // the whole map's legend: its lines one under another from just under the map (miniLegNext), counted for the next
  // frame's map size (miniView); called by drawMinimap before the map's own lines, every other module's line after it (their hud ranks are higher)
  const fs = Math.max(11, Math.round(v.w / 48)); MINI.leg = { y: v.y0 + v.h + fs * 1.2, up: v.y0 - fs * 1.6, fs, Hd, n: 0 }; }
function miniLegNext(n = 1) {   // the y of the next n legend lines under the whole map (n lines a fs·1.1 apart); off the screen's bottom: over the map
  const L = MINI.leg; if (!L) return 0; L.n += n; const d = L.fs * MINI.legGap;
  if (L.y + d * (n - 1) < L.Hd - 4) { const y = L.y; L.y += d * n; return y; } L.up -= d * (n - 1); const y = L.up; L.up -= d; return y; }
const miniPt = (v, x, y) => [v.x0 + (x - v.wx0) * v.k, v.y0 + (v.wy1 - y) * v.k];
const miniIn = (v, p, r) => [Math.max(v.x0 + r, Math.min(v.x0 + v.w - r, p[0])), Math.max(v.y0 + r, Math.min(v.y0 + v.h - r, p[1]))];   // held at the map's edge
function miniClip(sx, sy, sw, sh, W0, H0) { const x0 = Math.max(0, sx), y0 = Math.max(0, sy), x1 = Math.min(W0, sx + sw), y1 = Math.min(H0, sy + sh);
  return x1 > x0 && y1 > y0 ? [x0, y0, x1 - x0, y1 - y0] : null; }   // the source rectangle inside the cached board (the outside stays the backdrop)
function miniBase(v, big) {   // the cached boards at the scales in use — a split screen's halves can differ by a pixel (v164 review: one cache
  // thrashed, the whole board repainted twice a frame); the last 4 kept
  const key = `${big ? 'big' : 'corner'}:${v.k}`, hit = MINI.cache.get(key); if (hit) return hit; if (!MINI.st) MINI.st = miniStatic();
  const names = big && !(typeof MAPA === 'object' && MAPA.on) ? Math.max(11, Math.round(v.w / 48)) : 0;   // (zmapa: the whole board's words placed live — view_mapa_rys.js)
  const cv2 = miniPaint(MINI.st, v.k, document.createElement('canvas'), names); MINI.cache.set(key, cv2);
  if (MINI.cache.size > 4) MINI.cache.delete(MINI.cache.keys().next().value); return cv2; }
function miniBlit(v, base) { const sx = Math.round(v.wx0 * v.k), sy = Math.round((WH - v.wy1) * v.k), c = miniClip(sx, sy, Math.round(v.w), Math.round(v.h), base.width, base.height);
  if (c) g.drawImage(base, c[0], c[1], c[2], c[3], v.x0 + c[0] - sx, v.y0 + c[1] - sy, c[2], c[3]); }   // 1:1, whole pixels
const miniNow = () => (typeof performance !== 'undefined' ? performance.now() : 0);
function miniWire() { MINI.wired = true; if (typeof cv === 'undefined' || !cv || !cv.addEventListener) return;   // a tap on the map (a phone has no M key)
  cv.addEventListener('pointerdown', (e) => { const r = cv.getBoundingClientRect(), k = cv.width / (r.width || 1), px = (e.clientX - r.left) * k, py = (e.clientY - r.top) * k, now = miniNow();
    if (typeof mapaPointer === 'function' && MAPA.on && mapaPointer(px, py, now)) { e.preventDefault(); return; }   // zmapa: a choice, Oko's jump, the close
    const oko = typeof OKOV === 'object' && OKOV && OKOV.on;   // (zmapa review: in Oko a box not drawn — the corner off — catches nothing)
    if (Object.values(MINI.rects).some((q) => now - q.t < MINI.tap && (q.drawn || !oko)
      && px >= q.x && px <= q.x + q.w && py >= q.y && py <= q.y + q.h)) { miniNext(); e.preventDefault(); } }); }   // (a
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
// Z265 (18.12, own — the night audit, ~/.cache/furki-wt/audit-v230.md: „taxi ranks, pizzerias and job targets are not marked on the corner map
// or the big map”, D204): the jobs' places on both maps, from the board's data — a taxi rank (CITY.ranks: a yellow box with a dark T) and a
// pizzeria (a building with the PIZZA sign, at its front: an orange slice ▼), so a newcomer finds a job's vehicle; only where the job is on
// (TAXI.on and MAPCAP.taxi, JOBS.on and MAPCAP.jobs); over the fixed board, under the moving marks. MINIJOB.on false: v231's maps.
const MINIJOB = { on: true, list: null, taxi: '#ffd21f', pizza: '#f2a33a', red: '#b8321c', ink: '#1a1208' };
function miniJobPlaces() {   // [{ kind: 'taxi' | 'pizza', x, y }] of this board, once (a page has one board — as MINI.st)
  if (MINIJOB.list) return MINIJOB.list; const out = [];
  if (MAPCAP.taxi && typeof TAXI === 'object' && TAXI.on) for (const R of CITY.ranks) out.push({ kind: 'taxi', x: R.at[0], y: R.at[1] });   // (MAPCAP.taxi: ranks)
  if (MAPCAP.jobs && typeof JOBS === 'object' && JOBS.on) for (const F of FIXED) { if (F.kind !== 'building' || !F.front || F.front.name !== 'PIZZA') continue;
    const f = F.front.side, mx = (F.x0 + F.x1) / 2, my = (F.y0 + F.y1) / 2;
    out.push({ kind: 'pizza', x: f === 'E' ? F.x1 : f === 'W' ? F.x0 : mx, y: f === 'N' ? F.y1 : f === 'S' ? F.y0 : my }); }   // (the shop's front, as jobs.js jobPlaces)
  return (MINIJOB.list = out); }
function miniJobs(pt, r, ok) {   // drawMinimap: the ranks and the pizzerias in the window (→ how many drawn: the test reads it)
  if (!MINIJOB.on) return 0; let n = 0; const s = r * 1.45;
  for (const q of miniJobPlaces()) { const [x, y] = pt(q.x, q.y); if (!ok([x, y])) continue; n++; miniJobIcon(g, q.kind, x, y, s); }
  return (MINIJOB.drawn = n); }
function miniJobIcon(c, kind, x, y, s) {   // a rank (a yellow box with a dark T) or a pizzeria (an orange slice) on the 2D context c — the map's and the legend's (zmapa)
  c.strokeStyle = MINICOL.bg; c.lineWidth = Math.max(1.5, s * 0.24);
  if (kind === 'taxi') { c.fillStyle = MINIJOB.taxi; c.fillRect(x - s, y - s, 2 * s, 2 * s); c.strokeRect(x - s, y - s, 2 * s, 2 * s);
    c.fillStyle = MINIJOB.ink; c.fillRect(x - s * 0.62, y - s * 0.62, s * 1.24, s * 0.3); c.fillRect(x - s * 0.15, y - s * 0.62, s * 0.3, s * 1.3); return; }   // (the T)
  c.fillStyle = MINIJOB.pizza; c.beginPath(); c.moveTo(x - s * 1.1, y - s * 0.8); c.lineTo(x + s * 1.1, y - s * 0.8); c.lineTo(x, y + s * 1.2); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = MINIJOB.red; for (const [a, b] of [[-0.4, -0.35], [0.35, -0.3], [0, 0.3]]) c.fillRect(x + a * s - s * 0.14, y + b * s - s * 0.14, s * 0.28, s * 0.28); }   // (the salami)
function drawMinimap(c, layer) {   // view_hud.js drawOverlays: layer 'under' first (the corner, under the edge arrows and their names — v164
  // review), 'over' last (the whole board over everything); no layer: whichever is on
  if (!MINI.wired) miniWire(); if (!W || (typeof window !== 'undefined' && window.ATTRACT)) return; const P = VP(), m0 = miniMode();
  const hush = miniHush(P);   // (the banners, the match's table, the pause stay readable)
  const mode = m0 === 'big' && hush ? 'corner' : m0, mp = typeof MAPA === 'object' && MAPA.on && typeof mapaOpened === 'function';
  if (mp && layer !== 'under') mapaOpenVote(mode === 'big'); if (layer && (layer === 'over') !== (mode === 'big')) return;
  if (mode === 'big') { MINI.legLast = MINI.leg ? MINI.leg.n : 0; MINI.leg = null; }   // (last frame's legend lines size this frame's map — the same all frame)
  const lift = W.game ? 20 + c.Wd / 15 + 8 + (typeof dolUp === 'function' ? dolUp(c.Wd, c.Hd) : 0) : 0;   // (W.game: the courier's line runs bottom-left, view_hud.js)
  const [ox, oy] = miniAt(c), eye = ox !== c.ax || oy !== c.ay; MINI.at = [ox, oy];   // D560: the free camera's middle while it is on (view_oko.js F2)
  const { Wd, Hd } = c, big = mode === 'big', v = miniView(Wd, Hd, mode === 'off' ? 'corner' : mode, ox, oy, lift), t = W.cycle, pt = (x, y) => miniPt(v, x, y);
  const r = Math.max(2.5, Math.min(Wd, Hd) / 170), T = g.getTransform ? g.getTransform() : null;   // (marks the same size in both modes)
  MINI.rects[P.id] = { x: v.x0 + (T ? T.e : 0), y: v.y0, w: v.w, h: v.h, t: miniNow(), v, big, drawn: mode !== 'off' }; MINI.v = v;   // S8b: a half's offset; off: a tap there brings it back
  // (v, big: the box's own view — view_mapa.js turns a press in it into the board's point; drawn: false while the corner map is off)
  if (mode === 'off') return; const base = miniBase(v, big);
  const ok = (p) => p[0] > v.x0 - 8 && p[0] < v.x0 + v.w + 8 && p[1] > v.y0 - 8 && p[1] < v.y0 + v.h + 8;   // (marks off the window are not drawn at all)
  const dot = (p, rr, col, ring) => { if (!ok(p)) return; g.fillStyle = col; g.beginPath(); g.arc(p[0], p[1], rr, 0, Math.PI * 2); g.fill(); if (ring) { g.strokeStyle = ring;
    g.lineWidth = Math.max(1, rr * 0.4); g.stroke(); } };
  g.save(); if (big) { g.fillStyle = mp ? '#0b0704' : 'rgba(8,5,3,0.6)'; g.fillRect(0, 0, Wd, Hd); }   // (zmapa: the screen to itself — U-26)
  g.fillStyle = MINICOL.bg; g.fillRect(v.x0, v.y0, v.w, v.h); g.beginPath(); g.rect(v.x0, v.y0, v.w, v.h); g.clip(); miniBlit(v, base);
  if (W.draw && W.draw.a > 0 && ok(pt(MINI.st.span.x0, MINI.st.span.y1))) { const S = MINI.st.span, a = pt(S.x0, S.y1); g.fillStyle = Math.floor(t / 8) % 2 ? '#ff4a30' : '#9a2a1a';
    g.fillRect(a[0], a[1], Math.max(2, (S.x1 - S.x0) * v.k), Math.max(2, (S.y1 - S.y0) * v.k)); }   // M3: the drawbridge raised
  if (RAIL && typeof railTrains === 'function') { g.strokeStyle = MINICOL.ink; g.lineWidth = Math.max(2, v.k * 0.8); g.lineCap = 'round';
    for (const Tr of railTrains(t)) { const a = pt(Tr.cars[0].x, Tr.cars[0].y), b = pt(Tr.cars[Tr.cars.length - 1].x, Tr.cars[Tr.cars.length - 1].y); if (!ok(a) && !ok(b)) continue;
      g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); }
    g.lineCap = 'butt'; }
  miniJobs(pt, r, ok);   // Z265: the taxi ranks and the pizzerias
  if (typeof miniZaw === 'function') miniZaw(pt, r, ok);   // M3: the hospital and the scrapyard of the service jobs (view_zawody.js)
  if (typeof miniMiejsce === 'function') miniMiejsce(pt, r, ok, big);   // Z366 (zreag): the mall, its car park and name; the castles (view_miejsce.js)
  if (typeof miniNavLine === 'function') miniNavLine(P, pt, r);   // Z298: the GPS thread to your mission's target (view_gps.js)
  if (typeof miniMgRing === 'function') miniMgRing(pt, r, ok, big);   // v285g (D3023): the game master's marked areas, their rings (view_scen5.js)
  if (typeof miniEvents === 'function') miniEvents(pt, r, ok, big ? null : (p, s) => miniIn(v, p, s), big);   // Z266: the town's live events (view_events.js)
  if (big && !W.byNid) { g.fillStyle = '#c98a2e'; for (const q of W.crates || []) if (q.st === 'crate') { const p = pt(q.x, q.y);
    if (ok(p)) g.fillRect(p[0] - r * 0.3, p[1] - r * 0.3, r * 0.6, r * 0.6); } }   // (a guest's are not sent)
  CONEDOT.seen.clear(); if (P.wanted > 0 && typeof copEyeUnits === 'function' && COPEYE.on) miniCones(P, v, pt, r);   // Z159: the cones under the dots
  miniCops(P, pt, r, ok, t);   // Z183: the officers and the police cars
  if (big && typeof MAPAREG === 'object') for (const e of MAPAREG.list) e.draw({ v, pt, r, t, ok, P });   // zmapa: the modules' marks (`mapa_RANK_name`)
  if (W.ring) dot(pt(W.ring.x, W.ring.y), r * 0.9, Math.floor(t / 8) % 2 ? '#ffcf4a' : '#7a5a2a');
  { const tp = typeof myTips === 'function' && myTips(W, P.id).at(-1); if (tp) { const p = miniIn(v, pt(tp.x, tp.y), r * 1.6); g.setLineDash([3, 3]);
    g.strokeStyle = tp.kind === 'seen' ? '#ffd24a' : '#9fe0a0';
    g.lineWidth = 2; g.beginPath(); g.arc(p[0], p[1], r * 1.6, 0, Math.PI * 2); g.stroke(); g.setLineDash([]); } }
  if (W.game && W.game.drop && W.game.mode === 'deliver') { const p = miniIn(v, pt(W.game.drop.x, W.game.drop.y), r * 1.5); g.strokeStyle = '#ffb347'; g.lineWidth = 2; g.beginPath();
    g.arc(p[0], p[1], r * 1.5, 0, Math.PI * 2); g.stroke(); }
  if (W.bag && !(W.bag.holder && typeof ptok === 'function' && W.bag.holder === ptok(P))) { const p = miniIn(v, pt(W.bag.x, W.bag.y), r); g.fillStyle = '#e9b43a';
    g.fillRect(p[0] - r, p[1] - r, 2 * r, 2 * r); }   // (not when you carry it: your arrow is the bag)
  if (typeof miniNavDot === 'function') miniNavDot(P, pt, r, big ? null : (p, s) => miniIn(v, p, s));   // Z298: its target's dot (view_gps.js)
  for (const Q of W.players) { const q = Q !== P && !Q.dead && (Q.foot || (Q.car && Q.car.st)); if (q) dot(miniIn(v, pt(q.x, q.y), r), r, Q.col || (Q.bot ? '#e0453a' : '#ffb070'), MINICOL.bg); }
  { const f = P.foot || (P.car && P.car.st) || {}, h = (f.heading || 0) * D2R, L = Math.max(7, r * 3.4), m = eye ? miniIn(v, pt(c.ax, c.ay), L) : pt(c.ax, c.ay),   // (D560: held at the edge)
    q = (a, s) => [m[0] + Math.sin(h + a) * L * s, m[1] - Math.cos(h + a) * L * s];
    if (big) { g.strokeStyle = Math.floor(t / 10) % 2 ? MINICOL.me : 'rgba(255,208,138,0.35)'; g.lineWidth = 2; g.beginPath(); g.arc(m[0], m[1], L * 1.5, 0, Math.PI * 2); g.stroke();
      }   // find yourself
    g.fillStyle = MINICOL.me; g.strokeStyle = MINICOL.bg; g.lineWidth = 2; g.beginPath(); g.moveTo(...q(0, 1)); g.lineTo(...q(2.5, 0.75)); g.lineTo(...q(Math.PI, 0.25)); g.lineTo(...q(-2.5, 0.75));
    g.closePath(); g.stroke(); g.fill();
    if (mp) MAPA.meAt = { x: c.ax, y: c.ay };   // (zmapa: „TU JESTEŚ (chyba)” placed with the other words)
    if (big && !mp) { g.font = `700 ${Math.max(10, Math.round(L * 1.1))}px Inter, sans-serif`; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = 'rgba(14,10,8,0.9)';
      g.strokeText('TU JESTEŚ (chyba)', m[0], m[1] - L * 1.9); g.fillText('TU JESTEŚ (chyba)', m[0], m[1] - L * 1.9); g.textAlign = 'left'; } }   // Z152: a wink
  if (eye) { const q = pt(ox, oy), s = Math.max(5, r * 2.2); g.strokeStyle = '#ffb347'; g.lineWidth = 2; g.beginPath(); g.moveTo(q[0] - s, q[1]); g.lineTo(q[0] + s, q[1]);
    g.moveTo(q[0], q[1] - s); g.lineTo(q[0], q[1] + s); g.stroke(); }   // D560: the free camera's crosshair
  if (big && c.sc) { const a = pt(c.cx - Wd / c.sc / 2, c.cy + Hd / c.sc / 2); g.strokeStyle = 'rgba(255,241,220,0.7)'; g.lineWidth = 1;
    g.strokeRect(a[0], a[1], Wd / c.sc * v.k, Hd / c.sc * v.k); }   // what the picture shows
  g.restore(); g.strokeStyle = MINICOL.frame; g.lineWidth = Math.max(1.5, v.w / 160); g.strokeRect(v.x0, v.y0, v.w, v.h);
  g.save(); g.lineWidth = 3; g.strokeStyle = 'rgba(14,10,8,0.9)'; g.fillStyle = MINICOL.ink;
  if (big && mp) { g.restore(); mapaDraw(c, v, r, t); return; }   // zmapa: the words, the chosen place, the panel with the legend (view_mapa_rys.js)
  if (big) { const fs = Math.max(11, Math.round(v.w / 48)); g.textAlign = 'center'; g.font = `600 ${Math.round(fs * 0.75)}px Inter, sans-serif`; miniLegStart(v, Hd);
    g.fillText('M — następny widok (róg → cała → wył.) · ▲ ty · ● policja (miga: pościg) · ○ pusty radiowóz · ◢ stożek policji · ■ torba', Wd / 2, miniLegNext(), Wd - 8);   // (squeezed, never cut off)
    const J = MINIJOB.on ? miniJobPlaces() : [], jt = J.some((q) => q.kind === 'taxi'), jp = J.some((q) => q.kind === 'pizza');   // Z265: the jobs' line under it
    if (jt || jp) g.fillText(`${[jt && 'T postój taxi', jp && '▼ pizzeria'].filter(Boolean).join(' · ')} — wsiądź do ${jt && jp ? 'taksówki albo auta pizzy' : jt ? 'taksówki'
      : 'auta pizzy'} i wciśnij K: zlecenie`, Wd / 2, miniLegNext(), Wd - 8);
    if (typeof kitLegend === 'function') kitLegend(Wd / 2, 0, fs);   // Z379: the estate's kit's badges (view_zport.js: its own line, miniLegNext)
    if (typeof zawLegend === 'function') zawLegend(Wd / 2, 0, fs);   // M3: the service jobs' lines (view_zawody.js: miniLegNext, zwyp2 D595)
    if (typeof miniEvLegend === 'function') miniEvLegend(Wd / 2, v.y0 - Math.round(fs * 0.5), Math.round(fs * 0.75)); }   // Z266: the live events' line, over the map
  else if (MAPCAP.city) { const A = miniCoastArea(ox, oy) || CITY.areas.find((Q) => ox > Q.x0 && ox < Q.x1 && oy > Q.y0 && oy < Q.y1);   // the district you are in (D560: or the camera)
    const af = (typeof ukladPx === 'function' ? ukladPx : Number)(Math.max(11, Math.round(v.w / 14)));   // (v274j, D1830: a phone's 13 px at least)
    const ay = af > Math.max(11, Math.round(v.w / 14)) ? v.y0 + af + 2 : v.y0 - 6;   // (a phone: inside the map's top — over it the bar covered it)
    MINI.area = A ? A.name : null; if (A) { g.textAlign = 'right'; g.font = `700 ${af}px "Space Grotesk", Inter, sans-serif`; g.strokeText(A.name, v.x0 + v.w, ay);
      g.fillText(A.name, v.x0 + v.w, ay); } }
  g.restore(); }
function miniAt(c) {   // D560: the corner map's middle and its district — the free camera's while it is on (view_oko.js F2), else yours
  return typeof OKOV === 'object' && OKOV && OKOV.on ? [OKOV.x, OKOV.y] : [c.ax, c.ay]; }
function miniCoastArea(x, y) {   // Z188/Z195: on the coast east of the ring — the beach or the marina by name (else the district's)
  if (typeof CITYCOAST === 'undefined' || !CITYCOAST || x < CITY.X.ringE + 3) return null; const B = CITYBEACH;
  return B && y >= B.y0 ? { name: 'Plaża' } : CITYMARINA && y < CITYCOAST.beachY ? { name: 'Marina' } : null; }
// A1-lite (v238): this module's draw layers — `function layer_RANK_name(R)` / `hud_RANK_name(c)`, found by render.js in rank order
function hud_0100_minimapUnder(c) { drawMinimap(c, 'under'); }   // Z144: the corner map, under the HUD's edge arrows
function hud_2450_minimapOver(c) { drawMinimap(c, 'over'); }   // Z144: the whole board over everything (zmapa: over the cards, the chronicle, Oko's frame — U-26)
const MAPAREG = typeof layerRegistry === 'function' ? layerRegistry('mapa_') : { list: [] };   // zmapa: each module's marks on the whole board
