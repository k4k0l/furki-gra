// @furki rank=1359 core
// @furki export=LATKAA,latkaLoad,latkaOff,latkaStart,latkaWorld,latkaD2,latkaFix,latkaDecor,latkaPtaki,latkaObiekty,latkaZnajdz,latkaZnajdzId,latkaDigest,latkaNotatki,latkaId
// furki — M1 „Oko”, krok 2 (Z368; gałąź zedyt, D721, OWN): the patch (latka.js) laid on the board. Each table the editor touches is built where it
// always was and, only while a patch is loaded (LATKAA.live), handed here once at its end:
//   props2.js d2Build → latkaD2 (the household and reacting loose things), reakcja.js reagFix → latkaFix (the stations), ptaki.js ptakiList →
//   latkaPtaki (the flocks), decor.js decorItems → latkaDecor (the decorations), world_city.js newCityWorld → latkaWorld (the street things in
//   W.props, the parked vehicles); the fire escapes (ROOFNET, PPOZ) and the big places' solid boxes (FIXED) right here, in latkaLoad.
// Every object of those tables has an id: its group, its kind and its place on the default board (`rzecz:bench@101.30,165.00`; a second at
// the same spot `~2`), kept beside it (a WeakMap, never in W) — the patch's `cel`; what the patch adds is `nowy:<id>`, the things a place holds
// `nowy:<id>/<j>`. A big place clears its plot of trees and loose things (as the mall's lot, miejsce.js). latkaLoad applies a patch from
// scratch (the tables built again, the world's street things and parked cars back where they stood, then the entries in order), so undo, redo
// and a reloaded patch give the same board. Nothing here runs in the default game: no patch, the hooks return at once — the traces untouched.
const LATKAA = { live: false, places: [], wys: [], ids: new WeakMap(), base: null, seat0: new Map(), trees: [], wb: new WeakMap(), brak: [], snap: {} };
const lkF2 = (v) => (Math.round(v * 100) / 100).toFixed(2);
const latkaId = (g, k, x, y, z = 0) => `${g}:${k}@${lkF2(x)},${lkF2(y)}${z > 0.01 ? ',' + lkF2(z) : ''}`;
function lkStamp(list, f) { const seen = new Map(); for (const q of list) { let id = f(q); const n = (seen.get(id) || 0) + 1; seen.set(id, n); if (n > 1) id += '~' + n; LATKAA.ids.set(q, id); } }
const lkH = (x, y, k) => u01(h32(0x1a7c, Math.round(x * 16), Math.round(y * 16), k));
const lkDeg = (h) => (((+h || 0) % 360) + 360) % 360;
function lkGroup(e) {   // an entry's group: its row's, or its target's (an added object's: its dodaj's row; a place's thing: its row in the place)
  if (e.op === 'dodaj') return e.wiersz.split(':')[0]; if (!e.cel) return null; if (!e.cel.startsWith('nowy:')) return e.cel.split(':')[0];
  const [pid, j] = e.cel.slice(5).split('/'), d = LATKA.patch.zmiany.find((q) => q.op === 'dodaj' && q.id === pid); if (!d) return null; if (j == null) return d.wiersz.split(':')[0];
  const T = MIEJSCE.rodzaje[d.wiersz.split(':')[1]], c = T && T.rzeczy[+j]; return c ? (REAG.rows[c[0]] && REAG.rows[c[0]].fiz === 'stala' ? 'stacja' : 'rzecz') : null; }
const lkInPlace = (x, y, m = 0) => LATKAA.places.some((P) => x > P.rect[0] - m && x < P.rect[1] + m && y > P.rect[2] - m && y < P.rect[3] + m);
function lkApply(L, g, A) {   // one table: its ids, the places' things, the entries of its group in order → L in place (A: id, make, move, ground)
  lkStamp(L, A.id); if (!LATKA.patch) return L; const by = new Map(L.map((q) => [LATKAA.ids.get(q), q])), gone = new Set();
  for (const q of L) if (A.ground(q) && lkInPlace(q.x, q.y, 0.1)) gone.add(q);   // (a place's plot cleared)
  for (const P of LATKAA.places) P.T.rzeczy.forEach(([row, u, w, hh], j) => { const grp = REAG.rows[row] && REAG.rows[row].fiz === 'stala' ? 'stacja' : 'rzecz'; if (grp !== g) return;
    const [dx, dy] = lmRot(P.h, u, w), id = `${P.id}/${j}`, q = A.make({ wiersz: `${g}:${row}`, x: P.x + dx, y: P.y + dy, z: 0, warstwa: 'ziemia', h: lkDeg(hh + P.h) });
    if (q) { L.push(q); LATKAA.ids.set(q, id); by.set(id, q); } });
  for (const e of LATKA.patch.zmiany) { if (lkGroup(e) !== g) continue;
    if (e.op === 'dodaj') { const q = A.make(e); if (q) { L.push(q); LATKAA.ids.set(q, `nowy:${e.id}`); by.set(`nowy:${e.id}`, q); } continue; }
    const q = by.get(e.cel); if (!q) { LATKAA.brak.push(e.cel); continue; }
    if (e.op === 'usun') gone.add(q); else A.move(q, e); }
  const keep = L.filter((q) => !gone.has(q)); if (A.drop) for (const q of gone) A.drop(q); L.length = 0; L.push(...keep); return L; }
// ---- the tables' hooks
const lkHook = (k, L, f) => { lkBoardT(k, L); if (!LATKAA.live) return; if (!LATKAA.snap[k]) LATKAA.snap[k] = L.map((q) => ({ ...q })); f(L); };   // (the board's own kept once)
function lkBoardT(k, L) {   // D726: the board's big places (latka_miejsca.js LMBOARD) on a table as it is built, in every game: their plots cleared of what stood loose
  // there (a bench's seat goes with it), their own things put — REAG rows, their ids after the table's own; the same for every world of the page
  if (typeof LMBOARD === 'undefined' || !LMBOARD.length) return; const T = typeof CITYCT !== 'undefined' && CITYCT ? CITYCT.seats : [];
  const cut = (f) => { for (let i = L.length - 1; i >= 0; i--) if (f(L[i])) { const q = L.splice(i, 1)[0]; if (q.seat >= 0 && T[q.seat]) Object.assign(T[q.seat], { x: 1e6, y: 1e6 }); } };
  const put = (grp, f) => { if (typeof REAG !== 'object' || !REAG.on) return; for (const P of LMBOARD) for (const [row, u, w, hh] of P.T.rzeczy) { const R = REAG.rows[row];
    if (!R || (R.fiz === 'stala' ? 'stacja' : 'rzecz') !== grp) continue; const [dx, dy] = lmRot(P.h, u, w); f(row, P.x + dx, P.y + dy, lkDeg(hh + P.h)); } };
  if (k === 'd2') { cut((q) => !!lmAt(q.x, q.y, 0.1)); put('rzecz', (row, x, y, h) => L.push({ i: 0, k: row, x, y, h, v: 0, seat: -1 })); }
  else if (k === 'fix') { cut((q) => !!lmAt(q.x, q.y, q.r)); put('stacja', (row, x, y, h) => L.push({ i: 0, k: row, x, y, h, r: REAG.rows[row].r, n0: lkN0(REAG.rows[row], x, y) })); }
  else if (k === 'ptaki') cut((q) => !q.roof && !!lmAt(q.x, q.y, 0.3));
  else if (k === 'decor') cut((q) => (q.F && q.F.miejsceL) || (q.e == null && !(q.z > 0.01) && !!lmAt(q.x, q.y, 0.1)));
  L.forEach((q, i) => { q.i = i; }); }
function latkaD2(D) { lkHook('d2', D, lkD2); }   // props2.js d2Build
function latkaFix(L) { lkHook('fix', L, lkFix); }   // reakcja.js reagFix
function latkaPtaki(L) { lkHook('ptaki', L, lkPtaki); }   // ptaki.js ptakiList
function latkaDecor(L) { lkHook('decor', L, lkDecorL); }   // decor.js decorItems
function lkD2(D) {   // the loose things (a thing put on a roof or the deck stands there still — LATKAA.wys, drawn, never woken)
  LATKAA.wys = []; const T = typeof CITYCT !== 'undefined' && CITYCT ? CITYCT.seats : [];
  const seat = (q, s) => { if (!(q.seat >= 0) || !T[q.seat]) return; if (!LATKAA.seat0.has(q.seat)) LATKAA.seat0.set(q.seat, { ...T[q.seat] }); Object.assign(T[q.seat], s); };
  lkApply(D, 'rzecz', { id: (q) => latkaId('rzecz', q.k, q.x, q.y), ground: (q) => !(q.z > 0.01),
    make: (e) => ({ i: 0, k: e.wiersz.split(':')[1], x: +e.x, y: +e.y, h: lkDeg(e.h), v: 0, seat: -1, z: e.warstwa === 'ziemia' ? 0 : +e.z, warstwa: e.warstwa }),
    move: (q, e) => { if (e.op === 'przesun') Object.assign(q, { x: +e.x, y: +e.y, h: lkDeg(e.h) }); q.z = e.warstwa === 'ziemia' ? 0 : +e.z; q.warstwa = e.warstwa;
      seat(q, q.z > 0.01 ? { x: 1e6, y: 1e6 } : { x: q.x, y: q.y, h: q.h }); },
    drop: (q) => seat(q, { x: 1e6, y: 1e6 }) });
  for (let k = D.length - 1; k >= 0; k--) if (D[k].z > 0.01) LATKAA.wys.unshift(...D.splice(k, 1));
  D.forEach((q, i) => { q.i = i; }); }
function lkN0(R, x, y) { const [p, a, b] = R.skoczkowie || [0, 0, 0]; return reagH(x, y, 9) < p ? a + Math.floor(reagH(x, y, 10) * (b - a + 1)) : 0; }   // (reakcja.js reagFix's)
function lkFix(L) {   // the stations (trampolines, bouncy castles)
  const mk = (k, x, y, h) => ({ i: 0, k, x, y, h, r: REAG.rows[k].r, n0: lkN0(REAG.rows[k], x, y) });
  lkApply(L, 'stacja', { id: (q) => latkaId('stacja', q.k, q.x, q.y), ground: () => true, make: (e) => mk(e.wiersz.split(':')[1], +e.x, +e.y, lkDeg(e.h)),
    move: (q, e) => { if (e.op === 'przesun') Object.assign(q, mk(q.k, +e.x, +e.y, lkDeg(e.h))); } });
  L.forEach((q, i) => { q.i = i; }); }
function lkFlock(x, y, z, warstwa) { const R = REAG.rows.ptaki, roof = warstwa === 'dach' ? latkaDach(x, y, z, false) : null, l = zpLot(x, y);
  return { i: 0, x, y, z: roof ? roof.h || z : 0, n: R.n[0] + Math.floor(reagH(x, y, 20) * (R.n[1] - R.n[0] + 1)), gat: l && PTAKI.sea.includes(l.kind) ? 'mewa' : 'golab', roof,
    r: roof ? Math.min(0.9, (roof.x1 - roof.x0) / 3, (roof.y1 - roof.y0) / 3) : 0.55 }; }
function lkPtaki(L) {   // the flocks (on the ground or a roof)
  lkApply(L, 'stado', { id: (q) => latkaId('stado', q.gat, q.x, q.y, q.z), ground: (q) => !q.roof, make: (e) => lkFlock(+e.x, +e.y, +e.z, e.warstwa),
    move: (q, e) => Object.assign(q, lkFlock(e.op === 'przesun' ? +e.x : q.x, e.op === 'przesun' ? +e.y : q.y, +e.z, e.warstwa)) });
  L.forEach((q, i) => { q.i = i; }); }
function lkDecor(k, x, y, z) {   // a decoration of row k at the point: snapped to the nearest wall (a wall's row, the bags), else where it is (smoke, steam)
  const P = PROP[k], na = P.gdzie.na, V = P.warianty, v = Math.floor(lkH(x, y, 1) * V.length) % V.length;
  if (na === 'fasada' || na === 'fasada_ulica' || na === 'pod_sciana') { const S = latkaSciana(x, y); if (!S) return null;
    if (na === 'pod_sciana') { const [px, py] = decPt(S.F, S.e, S.u, 0.2); return { k, F: S.F, fi: S.fi, e: S.e, u: S.u, x: px, y: py, z: 0, v: Math.floor(lkH(x, y, 2) * 997), n: 3 }; }
    const w = P.szer[0] + P.szer[1] * (typeof V[v][0] === 'string' && P.szer[1] ? V[v][0].length : 0), [px, py] = decPt(S.F, S.e, S.u, 0);
    return { k, F: S.F, fi: S.fi, e: S.e, u: S.u, x: px, y: py, z, w, h: P.wys, d: P.gl, v }; }
  return { k, x, y, z: na === 'studzienka' ? 0 : z, v: 0, ph: lkH(x, y, 3), mh: na === 'studzienka' ? -1 : undefined }; }
function lkDecorL(out) {   // the decorations
  lkApply(out, 'dekor', { id: (q) => latkaId('dekor', q.k, q.x, q.y, q.z), ground: (q) => q.e == null && !(q.z > 0.01), make: (e) => lkDecor(e.wiersz.split(':')[1], +e.x, +e.y, +e.z),
    move: (q, e) => { const m = lkDecor(q.k, e.op === 'przesun' ? +e.x : q.x, e.op === 'przesun' ? +e.y : q.y, +e.z); if (m) Object.assign(q, m); } });
  out.forEach((q, i) => { q.i = i; }); }
// ---- the statics: the places' boxes in FIXED, the fire escapes in ROOFNET — the board's own first, then the patch's
function lkStatics() {
  if (!LATKAA.base) LATKAA.base = { rects: ROOFNET.rects.slice(), ladders: ROOFNET.ladders.slice(), pr: PPOZ.rects.slice(), pl: PPOZ.ladders.slice() };
  const B = LATKAA.base; ROOFNET.rects = B.rects.slice(); ROOFNET.ladders = B.ladders.slice(); PPOZ.rects = B.pr.slice(); PPOZ.ladders = B.pl.slice();
  for (let i = FIXED.length - 1; i >= 0; i--) if (FIXED[i].latka) FIXED.splice(i, 1);
  for (const [i, F] of LATKAA.trees) FIXED.splice(i, 0, F); LATKAA.trees = [];
  if (typeof CITYCT !== 'undefined' && CITYCT) for (const [i, s] of LATKAA.seat0) Object.assign(CITYCT.seats[i], s); LATKAA.seat0.clear();
  LATKAA.places = []; const Z = LATKA.patch ? LATKA.patch.zmiany : [];
  for (const e of Z) { if (e.op !== 'dodaj' || e.wiersz.split(':')[0] !== 'miejsce') continue; const k = e.wiersz.split(':')[1], T = MIEJSCE.rodzaje[k]; if (!T) continue;
    const h = Math.round(lkDeg(e.h) / 90) * 90 % 360, P = { id: `nowy:${e.id}`, k, T, x: +e.x, y: +e.y, h, rect: latkaPlaceRect(k, +e.x, +e.y, h), boxes: lmBoxes(k, +e.x, +e.y, h) };
    for (let i = FIXED.length - 1; i >= 0; i--) { const F = FIXED[i]; if (F.kind === 'tree' && F.x1 > P.rect[0] && F.x0 < P.rect[1] && F.y1 > P.rect[2] && F.y0 < P.rect[3]) {
      LATKAA.trees.unshift([i, F]); FIXED.splice(i, 1); } }
    FIXED.push(...P.boxes); LATKAA.places.push(P); }
  LATKAA.trees.sort((a, b) => a[0] - b[0]);
  const lad = ROOFNET.ladders.filter((L) => L.ppoz); lkStamp(lad, (L) => latkaId('schody', 'ppoz', L.wall.x, L.wall.y));
  const put = (x, y, id) => { const S = latkaSciana(x, y, true); if (!S) return null; const wy = Math.max(S.F.y0 + 0.75, Math.min(S.F.y1 - 0.75, y)), L = ppozLadder(S.F, S.e, wy);
    const R = { x0: S.F.x0, x1: S.F.x1, y0: S.F.y0, y1: S.F.y1, h: S.F.h || 1, name: 'dach', ppoz: true, fi: S.fi }; L.fi = S.fi; L.e = S.e; L.R = R;
    ROOFNET.rects.push(R); ROOFNET.ladders.push(L); PPOZ.rects.push(R); PPOZ.ladders.push(L); LATKAA.ids.set(L, id); return L; };
  const drop = (L) => { const R = L.R || ROOFNET.rects.find((q) => q.ppoz && q.fi === L.fi); for (const A of [ROOFNET.ladders, PPOZ.ladders]) { const i = A.indexOf(L); if (i >= 0) A.splice(i, 1); }
    for (const A of [ROOFNET.rects, PPOZ.rects]) { const i = A.indexOf(R); if (i >= 0) A.splice(i, 1); } };
  for (const e of Z) { if (lkGroup(e) !== 'schody') continue; if (e.op === 'dodaj') { put(+e.x, +e.y, `nowy:${e.id}`); continue; }
    const L = ROOFNET.ladders.find((q) => LATKAA.ids.get(q) === e.cel); if (!L) { LATKAA.brak.push(e.cel); continue; } drop(L);
    if (e.op === 'przesun') put(+e.x, +e.y, e.cel); }
  if (typeof fixedChanged === 'function') fixedChanged(); }
function lkReset() {   // each table from the board's own (kept as first built — never built again: d2Build adds the benches' seats) with the patch on it
  const S = LATKAA.snap, cl = (k) => S[k].map((q) => ({ ...q })), live = LATKAA.live;
  if (typeof DECO2 !== 'undefined' && (S.d2 || DECO2)) { if (!S.d2) S.d2 = DECO2.map((q) => ({ ...q })); const D = cl('d2'); if (live) lkD2(D); DECO2 = D; D2GRID = new Map();
    for (const q of D) { q.c = d2Key(q.x, q.y); if (!D2GRID.has(q.c)) D2GRID.set(q.c, []); D2GRID.get(q.c).push(q.i); } D2SEATS = null; }
  if (!live) LATKAA.wys = [];
  if (typeof REAGFIX !== 'undefined' && (S.fix || REAGFIX)) { if (!S.fix) S.fix = REAGFIX.map((q) => ({ ...q })); const L = cl('fix'); if (live) lkFix(L); REAGFIX = L; }
  if (typeof PTAKILIST !== 'undefined' && (S.ptaki || PTAKILIST)) { if (!S.ptaki) S.ptaki = PTAKILIST.map((q) => ({ ...q })); const L = cl('ptaki'); if (live) lkPtaki(L); PTAKILIST = L; }
  if (typeof DECOR === 'object' && DECOR && (S.decor || DECOR.items)) { if (!S.decor) S.decor = DECOR.items.map((q) => ({ ...q })); const L = cl('decor'); if (live) lkDecorL(L);
    DECOR.items = L; DECOR.gen++; } }
// ---- the world's street things and parked vehicles (world_city.js newCityWorld: their ids, every game; at each latkaLoad with a world: the patch)
const lkIsV = (V) => V.kit && !V.ai && !V.latka && V.t && !V.t.boat;
function lkBase(W) {   // the street things and parked kit cars as the board built them, their ids from where they stood then (beside W, never in it)
  let B = LATKAA.wb.get(W); if (B) return B;
  B = { props: W.props.filter((p) => p.d2 == null && LATKAULICZNE.includes(p.kind) && !p.latka), veh: W.veh.filter(lkIsV), pos: new Map(), on: new Map(), add: new Map() };
  LATKAA.wb.set(W, B); for (const p of B.props) B.pos.set(p, [p.sx ?? p.x, p.sy ?? p.y, p.h || 0]); for (const V of B.veh) B.pos.set(V, [V.st.x, V.st.y, V.st.heading]);
  lkStamp(B.props, (p) => latkaId('prop', p.kind, B.pos.get(p)[0], B.pos.get(p)[1])); lkStamp(B.veh, (V) => latkaId('pojazd', V.id, B.pos.get(V)[0], B.pos.get(V)[1]));
  return B; }
function latkaWorld(W) { if (!W || !lkCity()) return; lkBase(W); if (LATKAA.live) lkWorld(W); }
function lkWorld(W) {   // D729 (the review's probe2): only what the patch names is touched — a car or a street thing it adds, moves or takes off; what it named
  // before and names no longer goes back (a moved one only if it still stands where the patch put it — one he drove since stays where he left it;
  // one the patch took off comes back); every other car — moved, driven, burnt, sunk (vehRemove) — is left as the game left it
  const B = lkBase(W), inV = (V) => W.veh.includes(V) || (W.kitDorm || []).includes(V), inW = (o) => (o.st ? inV(o) : W.props.includes(o));
  const at = (o, x, y, h) => { if (o.st) Object.assign(o.st, { x, y, heading: h, phi: h, v: 0 }); else Object.assign(o, { x, y, sx: x, sy: y, h, vx: 0, vy: 0, down: false }); };
  const here = (o, x, y) => Math.hypot((o.st ? o.st.x : o.x) - x, (o.st ? o.st.y : o.y) - y) < 0.05, same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const off = (o) => { if (o.st) { if (W.veh.includes(o)) return vehRemove(W, [o], 'latka').length > 0;   // (veh_keep.js: the only way out of W.veh; a kept one stays)
    if (W.kitDorm && W.kitDorm.includes(o)) { W.kitDorm = W.kitDorm.filter((V) => V !== o); return true; } return false; }   // (asleep: kit_town.js kitDorm)
    if (!W.props.includes(o)) return false; W.props = W.props.filter((p) => p !== o); return true; };
  const want = new Map(), add = new Map();   // board object → 'off' | [x, y, h]; an added one's entry id → { g, k, x, y, h }
  if (LATKA.patch) { const by = new Map([...B.props, ...B.veh].map((o) => [LATKAA.ids.get(o), o]));
    for (const o of by.values()) { const [x, y] = B.pos.get(o); if (lkInPlace(x, y, 0.3)) want.set(o, 'off'); }
    for (const e of LATKA.patch.zmiany) { const g = lkGroup(e); if (g !== 'prop' && g !== 'pojazd') continue;
      if (e.op === 'dodaj') { add.set(e.id, { g, k: e.wiersz.split(':')[1], x: +e.x, y: +e.y, h: lkDeg(e.h) }); continue; }
      const o = by.get(e.cel); if (!o) { LATKAA.brak.push(e.cel); continue; }
      if (e.op === 'usun') want.set(o, 'off'); else if (e.op === 'przesun') want.set(o, [+e.x, +e.y, lkDeg(e.h)]); } }
  for (const [o, was] of [...B.on]) { if (want.has(o) && same(want.get(o), was)) continue; B.on.delete(o); const p0 = B.pos.get(o);
    if (was === 'off') { if (!inW(o)) { if (o.st) W.veh.push(o); else W.props.push(o); at(o, ...p0); } } else if (inW(o) && here(o, was[0], was[1])) at(o, ...p0); }
  for (const [o, w] of want) { if (B.on.has(o)) continue; if (w === 'off') { if (off(o)) B.on.set(o, 'off'); } else if (inW(o)) { at(o, ...w); B.on.set(o, w); } }
  for (const [id, A] of [...B.add]) { const w = add.get(id); if (w && same(w, A.e)) continue; B.add.delete(id); if (!inW(A.o)) continue;   // (gone from the game: not brought back)
    if (w && w.g === A.e.g && w.k === A.e.k) { at(A.o, w.x, w.y, w.h); B.add.set(id, { o: A.o, e: w }); } else off(A.o); }
  for (const [id, w] of add) { if (B.add.has(id)) continue; let o;
    if (w.g === 'prop') { o = addProp(W, w.k, w.x, w.y, w.h); o.sleep = true; o.sx = w.x; o.sy = w.y; }
    else { o = { uid: typeof kitUid === 'function' ? kitUid(W) : W.nextUid++, id: w.k, t: VT[w.k], st: typeof kitSt === 'function' ? kitSt(w.x, w.y, w.h)
      : { v: 0, heading: w.h, phi: w.h, delta: 0, yaw: 0, spin: 0, x: w.x, y: w.y, w: 0 }, dmg: 0, state: 'ok', kit: true }; W.veh.push(o); }
    o.latka = true; LATKAA.ids.set(o, `nowy:${id}`); B.add.set(id, { o, e: w }); } }
// ---- loading a patch (and taking it away)
function latkaLoad(p, W) {   // → true: the patch on this board from scratch (null: none — the board as built, the editor still live)
  LATKA.patch = p ? { format: p.format, wersja: p.wersja, plansza: p.plansza, gra: p.gra ?? null, rev: p.rev | 0, zmiany: (p.zmiany || []).map(latkaNorm) } : null;
  LATKAA.live = true; LATKAA.brak = []; if (W) LATKA.W = W; lkStatics(); lkReset();
  if (W && W.props) { W.props = W.props.filter((q) => q.d2 == null); if (W.d2 && typeof deco2World === 'function') deco2World(W);
    if (W.reag) Object.assign(W.reag, { torn: {}, spill: {}, fly: [], st: {}, ptaki: {} }); latkaWorld(W); }
  return true; }
function latkaOff(W) {   // the patch and the editor's hooks off: the board as the default game builds it
  latkaLoad(null, W); LATKAA.live = false; lkReset(); if (W && W.d2 && typeof deco2World === 'function') { W.props = W.props.filter((q) => q.d2 == null); deco2World(W); }
  if (W && W.reag) Object.assign(W.reag, { torn: {}, spill: {}, fly: [], st: {}, ptaki: {} }); }
function latkaStart(src) {   // the page's start (?latka=, FURKI_LATKA): a patch's text or object → loaded (true), or refused with why (LATKA.msg)
  let p = src; try { if (typeof src === 'string') p = JSON.parse(src); } catch (e) { LATKA.msg = 'łatka odrzucona: to nie jest JSON'; return false; }
  const bad = latkaCheck(p, null); if (bad.length) { LATKA.msg = `łatka odrzucona: ${bad.slice(0, 3).join('; ')}${bad.length > 3 ? ` (i ${bad.length - 3} więcej)` : ''}`; return false; }
  latkaLoad(p, null); LATKA.msg = `łatka wczytana: ${p.zmiany.length} zmian`; return true; }
// ---- what the editor can pick: every object of the tables with its id, where it is now, its layer
function latkaObiekty(W) {
  const out = [], put = (q, grupa, row, x, y, z, warstwa, o = {}) => { const id = LATKAA.ids.get(q); if (id) out.push({ id, grupa, row, x, y, z, warstwa, h: q.h || 0, ref: q, ...o }); };
  if (!lkCity()) return out; const d2 = W && W.d2;
  if (typeof PROPS2 === 'object' && PROPS2.on) for (const q of d2Build()) { const p = d2 && d2.up[q.i], a = d2 && d2.at[q.i]; if (a && a[6]) continue;
    put(q, 'rzecz', q.k, p ? p.x : a ? a[0] : q.x, p ? p.y : a ? a[1] : q.y, 0, 'ziemia', { own: { seat: q.seat >= 0 && CITYCT ? CITYCT.seats[q.seat] : null }, r: PROP[q.k].r }); }
  for (const q of LATKAA.wys) put(q, 'rzecz', q.k, q.x, q.y, q.z, q.warstwa, { r: PROP[q.k].r });
  if (typeof REAG === 'object' && REAG.on) { for (const S of reagFix()) put(S, 'stacja', S.k, S.x, S.y, 0, 'ziemia', { r: S.r });
    if (typeof ptakiList === 'function') for (const F of ptakiList()) put(F, 'stado', 'ptaki', F.x, F.y, F.z, F.roof ? 'dach' : 'ziemia', { r: F.r }); }
  if (typeof DECOR === 'object' && DECOR.on) for (const q of decorItems()) put(q, 'dekor', q.k, q.x, q.y, q.z || 0, q.e != null && q.k !== 'worki' ? 'ściana'
    : q.z > 0.01 ? (latkaDach(q.x, q.y, q.z, true) ? 'pokład' : 'dach') : 'ziemia', { r: 0.2 });
  for (const L of ROOFNET.ladders) if (L.ppoz) put(L, 'schody', 'schody_ppoz', L.wall.x, L.wall.y, 0, 'ściana', { r: 0.5 });
  if (W) { for (const p of W.props) if (!p.gone) put(p, 'prop', p.kind, p.x, p.y, 0, 'ziemia', { r: p.r || 0.15 });
    for (const V of W.veh.concat(W.kitDorm || [])) put(V, 'pojazd', V.id, V.st.x, V.st.y, 0, 'ziemia', { h: V.st.heading, own: { V }, r: 0.45 }); }   // (asleep too: kitDorm)
  for (const P of LATKAA.places) out.push({ id: P.id, grupa: 'miejsce', row: P.k, x: P.x, y: P.y, z: 0, warstwa: 'ziemia', h: P.h, ref: P, rect: P.rect, own: { boxes: P.boxes, place: P } });
  if (typeof LMBOARD !== 'undefined') for (const P of LMBOARD) out.push(lkPlaceObj(P));   // (D726: the board's stadium, funfair, club — its data, as the mall: a note only)
  if (typeof MIEJSCA !== 'undefined') for (const M of MIEJSCA) out.push({ id: `miejsce:${M.id}`, grupa: 'miejsce', row: M.rodzaj, x: M.mid[0], y: M.mid[1], z: 0, warstwa: 'ziemia',
    h: 0, ref: M, rect: M.lot, ro: true, nazwa: M.nazwa });
  return out; }
const lkPlaceObj = (P) => ({ id: P.id, grupa: 'miejsce', row: P.k, x: P.x, y: P.y, z: 0, warstwa: 'ziemia', h: P.h, ref: P, rect: P.rect, ro: true, nazwa: P.nazwa });
const lkBudId = (F) => latkaId('budynek', F.house ? 'dom' : 'blok', F.x0, F.y0);   // a building's id (D730: a note on it keeps it)
function lkBud(F, x, y) {   // a building of the board as the editor's pick: its data (a note only); a big place's box → the place
  if (F.miejsceL) { const P = LMBOARD.find((q) => q.id === F.miejsceL); return P ? lkPlaceObj(P) : null; } if (F.latka) return null;
  return { id: lkBudId(F), grupa: 'budynek', row: F.house ? 'dom' : 'blok', x: x ?? (F.x0 + F.x1) / 2, y: y ?? (F.y0 + F.y1) / 2, z: F.h || F.hFix || 1, warstwa: 'ziemia', h: 0, ref: F,
    rect: [F.x0, F.x1, F.y0, F.y1], ro: true, nazwa: F.front && F.front.name ? `budynek „${F.front.name}”` : F.miejsce ? 'budynek dużego miejsca' : F.house ? 'dom' : 'budynek' }; }
function latkaZnajdzId(W, id) {   // the object with that id now (null: none) — with no world, a street thing's or a car's id is taken on trust (the page's start)
  if (id.startsWith('budynek:')) { const F = FIXED.find((B) => B.kind === 'building' && lkBudId(B) === id); return F ? lkBud(F) : null; }
  if (!W && /^(prop|pojazd):/.test(id)) return { id, niesprawdzony: true };
  const o = latkaObiekty(W).find((q) => q.id === id) || null; if (o && !o.nazwa) { const r = latkaRow(`${o.grupa}:${o.row}`); o.nazwa = r ? r.nazwa : o.row; } return o; }
function latkaZnajdz(W, p) {   // the object nearest a picked point (okoPick: x, y, z, the layer) — a place's plot when inside it; null: nothing there
  let best = null, bd = Infinity; for (const o of latkaObiekty(W)) { let d;
    if (o.rect) d = p.x > o.rect[0] && p.x < o.rect[1] && p.y > o.rect[2] && p.y < o.rect[3] ? 0.5 : Infinity;
    else d = Math.hypot(o.x - p.x, o.y - p.y, (o.z - (p.z || 0)) * 0.7) - Math.max(0.3, (o.r || 0.2) + 0.1);
    if (d < bd && d <= 0.5) { bd = d; best = o; } }
  if (!best && typeof fixedNear === 'function') { const F = fixedNear(p.x, p.y, p.x, p.y).find((B) => B.kind === 'building' && p.x > B.x0 && p.x < B.x1 && p.y > B.y0 && p.y < B.y1);
    if (F) best = lkBud(F, p.x, p.y); }   // (nothing nearer: the building under the pointer — D730, a note on it keeps its id)
  if (best && !best.nazwa) { const r = latkaRow(`${best.grupa}:${best.row}`); best.nazwa = r ? r.nazwa : best.row; } return best; }
const latkaNotatki = () => (LATKA.patch ? LATKA.patch.zmiany.filter((e) => e.op === 'notatka') : []);
function latkaDigest(W) {   // the board as the editor sees it, sorted — a patch exported and loaded again gives the same lines (mech_edytor_test)
  const f = (v) => (Math.round(v * 100) / 100).toFixed(2);
  return latkaObiekty(W).map((o) => `${o.id}|${o.row}|${f(o.x)}|${f(o.y)}|${f(o.z)}|${o.warstwa}`).concat(latkaNotatki().map((e) => `${e.id}|${e.tekst}|${f(e.x)}|${f(e.y)}`)).sort(); }
if (typeof FURKI_LATKA !== 'undefined' && FURKI_LATKA) latkaStart(FURKI_LATKA);   // (a scene, a test: the patch given to the page)
