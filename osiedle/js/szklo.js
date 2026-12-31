// @furki rank=1361 core
// @furki export=SZKLO,szkloBlast,stepSzklo,szkloSiatka,szkloKey,szkloStats,szkloOkno,szkloRow
// @furki switch=SZKLO url=szklo default=on z=Z363 d=D810 v=v270 — SZKLO=0: a blast breaks no window of a façade, nothing falls from them (weapons.js blast); as v266
// @furki phase=stepSzklo | F9 policja i broń | oba | Z363 (zsz2, D810): szkło z okien rozbitych wybuchem spada na chodnik — kto pod nim, ranny (czołga się) albo ucieka
// furki — Z363 (Michał 22.12, docs/plan-2212.md: „wybuch rakiety lub granatu → lawina odłamków szkła z okien w pobliżu”; docs/plan-mechaniki.md
// §3 M2: „szklo: szyby fasad w promieniu pękają, odłamki spadają na chodnik”, „Z363: rakieta i granat dostają szklo obok wybuch”; gałąź zsz2,
// D810–D813, OWN). M2's library of effects gets the row SKUTEK.szklo, and the rows of what bursts name it: WEAPON.rocket
// and the drone's grenade (gadgets.js GADGET.drone; the RC car's bomb too) — trafienie.fasada = 'szklo'. A blast (weapons.js blast) gets the
// row of what burst (w) and calls szkloBlast, which does what that row's trafienie.fasada names — SKUTEK.szklo — or nothing (no row, no
// fasada: a blast a test sets off by hand; a row of kind rocket with no trafienie of its own — the tank's shell — bursts as the rocket's): each
// window of a façade that faces the blast within SKUTEK.szklo.promien of it (its middle, a storey a b up) breaks — the nearer the surer — up to
// `okien` a blast, the nearest first. A broken window stays broken for this world (W.szklo.okna — the key:
// the building's corner, its wall, the window's column and storey — and the step it broke), drawn as a black hole with jagged glass in its frame
// (view_szklo.js). Its glass falls: the shards' flight is the view's (a pure function of the window's key and step — the network guest draws the
// same from the keys alone, NETF sz), the landing is the simulation's — `spad` steps of a fall from its storey (g), at `rzut` b off the wall;
// whoever is under it then (`rani` b) — a pedestrian is cut (SKUTEK.rana: he crawls and bleeds; one of `trafia`, the others run — scare), a
// player on foot loses `uraz` health and is knocked down a moment — once a blast, however many of its windows land on him (W.szklo.hurt).
// The shards lie on the pavement `lezy` steps (the view's). The façades with windows: every building of a board but the big places' stands and
// towers (latka_miejsca.js; the club has its windows), a garage, a barn.
// Draws: h32(RND.SZKLO) only — never W.R / W.pR / W.xR.
const SZKLO = { on: CITYSW('szklo', typeof FURKI_SZKLO !== 'undefined' ? FURKI_SZKLO : true), keep: 4000, spadMax: 160, said: 40, ver: 0 };   // (ver: any world's set
// of broken windows changed — the view's lists rebuilt; no field of the world)
Object.assign(RND, { SZKLO: 108 });   // (rnd.js: each purpose its own stream)
const szR = (W, ...k) => u01(h32(RND.SZKLO, W.seed | 0, ...k));
SKUTEK.szklo = { opis: 'szyby fasad w promieniu pękają, szkło spada na chodnik', promien: 2.7, pietra: 5, okien: 40, g: 0.022, rzut: [0.25, 1.25], odlamki: 10,
  lezy: 2300, rani: 0.6, trafia: 0.45, uraz: 14,
  na: (W, p, o) => SKUTEK.rana.na(W, p, { ...o, how: o.how || 'pieszy pocięty spadającym szkłem' }) };   // (one under the falling glass: cut — the blast's own: szkloBlast)
if (SZKLO.on) { WEAPON.rocket.trafienie = { ...(WEAPON.rocket.trafienie || {}), fasada: 'szklo' };   // (the tank's shell bursts the same: no row of its own, D810)
  if (typeof GADGET === 'object') for (const k of ['drone', 'rc']) if (GADGET[k]) GADGET[k].trafienie = { fasada: 'szklo' }; }   // (the grenade, the RC car's bomb)
const SZN = { okna: 0, wybuchy: 0, ranni: 0, uciekli: 0, gracze: 0 };
const SZFAC = { brick: [0.55, 0.12, 0.26, 0.75], brickhall: [0.55, 0.12, 0.26, 0.75], grid: [0.42, 0.16, 0.18, 0.86], house: [1.0, 0.12, 0.3, 0.75],
  panel: [0.6, 0.2, 0.3, 0.72], balcony: [0.6, 0.2, 0.3, 0.72], glass: [0.5, 0.45, 0.1, 0.9], hall: [0.9, 0.3, 0.62, 0.86] };   // [spacing, half-width × 1/n, v0, v1] (view_style.js)
const szThash = (i, j) => { const s = Math.sin(i * 12.9898 + j * 78.233) * 43758.5453; return s - Math.floor(s); };   // (view_textures.js thash, placeHash)
function szkloFac(F) {   // the façade as view_textures.js facadeOf has it (the estate's blocks: panels, every third low one brick)
  if (F.facade) return F.facade; if (F.kind !== 'building') return null; if (F.house) return 'house';
  return (F.h || 1) <= 4 && szThash(Math.round(F.x0 * 10), Math.round(F.y0 * 10)) < 0.34 ? 'brick' : 'panel'; }
function szkloSiatka(F) {   // its windows: { fac, n (columns of a wall e), storeys, top (only the top storey's band: a hall), dims } — or null (no windows)
  if (F.kind !== 'building' || (F.lm && F.lm !== 'klub') || F.air || F.mil || F.silo) return null; const fac = szkloFac(F), D = SZFAC[fac]; if (!D) return null;
  const H = F.h || F.hFix || 1; if (H < 1) return null; const lens = [F.x1 - F.x0, F.y1 - F.y0, F.x1 - F.x0, F.y1 - F.y0];
  return { fac, n: lens.map((l) => Math.max(1, Math.round(l / D[0]))), storeys: Math.max(1, Math.round(H)), top: fac === 'hall', D }; }
const szkloKey = (F, e, k, s) => `${Math.round(F.x0 * 20)},${Math.round(F.y0 * 20)},${e},${k},${s}`;
function szkloWall(F, e) {   // wall e (S, E, N, W as view_build.js: the footprint counter-clockwise) — its ends and its outward normal
  const b = [[F.x0, F.y0], [F.x1, F.y0], [F.x1, F.y1], [F.x0, F.y1]], a0 = b[e], a1 = b[(e + 1) % 4], L = Math.hypot(a1[0] - a0[0], a1[1] - a0[1]) || 1;
  return { a0, a1, nx: (a1[1] - a0[1]) / L, ny: (a0[0] - a1[0]) / L }; }
function szkloOkno(F, e, k, s, G = szkloSiatka(F)) {   // the window's middle on the board (x, y, its storey's middle z) and the wall's normal
  const w = szkloWall(F, e), u = (k + 0.5) / G.n[e]; return { x: w.a0[0] + (w.a1[0] - w.a0[0]) * u, y: w.a0[1] + (w.a1[1] - w.a0[1]) * u, z: s + (G.top ? 0.74 : 0.5), nx: w.nx, ny: w.ny }; }
const szkloRow = (w) => (w && (w.trafienie || (w.kind === 'rocket' && WEAPON.rocket.trafienie))) || null;   // (the tank's shell: the rocket's row)
function szkloBlast(W, x, y, r, P, z, w) {   // weapons.js blast (w: what burst): its row's trafienie.fasada — SKUTEK.szklo: the windows that face it break
  const T = szkloRow(w); if (!SZKLO.on || !T || SKUTEK[T.fasada] !== SKUTEK.szklo) return 0;
  const S = SKUTEK.szklo, R = S.promien, z0 = (z || 0) + 0.3, st = W.szklo || (W.szklo = { okna: {}, spad: [], n: 0 }); const cand = [];
  for (const F of fixedNear(x - R, y - R, x + R, y + R)) { const G = szkloSiatka(F); if (!G) continue;
    for (let e = 0; e < 4; e++) { const w = szkloWall(F, e), dn = (x - w.a0[0]) * w.nx + (y - w.a0[1]) * w.ny; if (dn < -0.05 || dn > R) continue;   // (it faces the blast)
      for (let s = G.top ? G.storeys - 1 : 0; s < Math.min(G.storeys, S.pietra); s++) for (let k = 0; k < G.n[e]; k++) { const o = szkloOkno(F, e, k, s, G);
        const d = Math.hypot(o.x - x, o.y - y, o.z - z0); if (d > R) continue; const key = szkloKey(F, e, k, s); if (st.okna[key] != null) continue;
        if (szR(W, W.cycle, k + 37 * s, e, Math.round(o.x * 100)) > 1 - 0.55 * (d / R) ** 2) continue;   // (the nearer, the surer)
        cand.push([d, key, o, P ? P.id : null]); } } }
  cand.sort((a, b) => a[0] - b[0]); const L = cand.slice(0, S.okien); if (!L.length) return 0;
  for (const [, key, o, pid] of L) { st.okna[key] = W.cycle; st.n++; const T = Math.max(3, Math.round(Math.sqrt(2 * o.z / S.g))), d = (S.rzut[0] + S.rzut[1]) / 2;
    st.spad.push([o.x + o.nx * d, o.y + o.ny * d, W.cycle + T, pid, o.x, o.y, W.cycle]); }   // (the last: the blast's step — one hurt a player a blast)
  while (st.spad.length > SZKLO.spadMax) st.spad.shift();
  const keys = Object.keys(st.okna); if (keys.length > SZKLO.keep) for (const k of keys.slice(0, keys.length - SZKLO.keep)) delete st.okna[k];   // (the oldest go)
  SZKLO.ver++;
  SZN.okna += L.length; SZN.wybuchy++; W.sfx.push({ type: 'glass', u: 0.6, x, y }); stimEmit(W, 'crash', x, y, P ? P.id : null);
  if (P && W.cycle - (P.szkloSaid ?? -1e9) > SZKLO.said) { P.szkloSaid = W.cycle; event(W, 'hit', `lawina szkła: ${L.length} ${L.length === 1 ? 'okno' : 'okien'} wylatuje na chodnik!`, P.id); }
  return L.length; }
function stepSzklo(W) {   // sim.js tick: the glass that lands now — who is under it is cut (a pedestrian crawls and bleeds) or runs; a player is hurt
  const st = W.szklo; if (!st || !st.spad.length) return; const S = SKUTEK.szklo, c = W.cycle; let now = null;
  for (const q of st.spad) if (q[2] <= c) (now || (now = [])).push(q); if (!now) return; st.spad = st.spad.filter((q) => q[2] > c); let snd = false;   // v275x (D2060): every
  // piece whose step has come lands now — the queue is in the blast's order (the nearest window first), not the landing's: a low window's glass
  // behind a high one's waited for it (2.4 b off: 7 steps → 15), so a runner of the fear wave (fala_strachu.js) was gone before it fell
  for (const [x, y, , pid, wx, wy, bc] of now) { const P = pid != null ? W.players.find((Q) => Q.id === pid) || null : null;
    for (const p of W.peds) { if (p.mode === 'dead' || p.mode === 'gone' || p.mode === 'carried' || p.mode === 'swim' || p.upZ != null || Math.hypot(p.x - x, p.y - y) > S.rani) continue;
      if (p.szkloBc === bc) continue;   // v275x (D2061): cut once a blast, as a player — another window's glass of the same blast on the crawling one killed him (rana's drugie)
      if (szR(W, W.cycle, p.pid ?? 0, 3) < S.trafia && S.na(W, p, { P, from: [wx, wy] })) { SZN.ranni++; p.szkloBc = bc; } else SZN.uciekli++; }
    scare(W, x, y);   // (the others round it run from the falling glass)
    for (const Q of W.players) { const f = Q.foot; if (!f || Q.dead || f.roof || f.stair || f.ride || f.zjazd || f.swim || Math.hypot(f.x - x, f.y - y) > S.rani) continue;
      const hurt = st.hurt || (st.hurt = {}); if (hurt[Q.id] === bc) continue; hurt[Q.id] = bc;   // (once a blast: its other windows' glass only scares him)
      Q.hp = Math.max(0, (Q.hp ?? 100) - S.uraz); f.down = Math.max(f.down || 0, 12); SZN.gracze++; W.popups.push({ x: f.x, y: f.y, txt: '-' + S.uraz, t: 30 });
      if (Q.hp <= 0) playerDies(W, 'pocięty spadającym szkłem', Q); else event(W, 'hit', `spadające szkło cię pocięło — zdrowie ${Q.hp}`, Q.id); }
    if (!snd) { W.sfx.push({ type: 'glass', u: 0.25, x, y }); snd = true; } } }
function szkloStats() { return { ...SZN }; }   // (tests: windows broken, blasts with glass, the cut, the ones who ran, players hurt)
const SZPOS = { F: null, at: new Map() };   // the window of a key on the board (its building found by the key's corner) — the network's view test
function szkloPos(k) { let q = SZPOS.at.get(k); if (q) return q; const p = k.split(',');
  if (!SZPOS.F) { SZPOS.F = new Map(); for (const F of FIXED) if (F.kind === 'building') SZPOS.F.set(`${Math.round(F.x0 * 20)},${Math.round(F.y0 * 20)}`, F); }
  const F = SZPOS.F.get(p[0] + ',' + p[1]), G = F && szkloSiatka(F); q = G && +p[3] < G.n[+p[2]] ? szkloOkno(F, +p[2], +p[3], +p[4], G) : { x: +p[0] / 20, y: +p[1] / 20 };
  SZPOS.at.set(k, q); return q; }
if (SZKLO.on && typeof NETF === 'object') NETF.add({ key: 'sz', at: 'shared', own: (W, id, c, o) => { const L = (W.szklo && W.szklo.okna) || {}, out = [];
  for (const k in L) { if ((o[k] || 0) >= 3) continue; const q = szkloPos(k); if (!c.near(q.x, q.y)) continue; o[k] = (o[k] || 0) + 1; out.push([k, L[k]]); }
  return out.length ? out : undefined; },   // (each broken window in his view — the window itself, not its building's corner — in his next 3 frames:
  // the motion channel loses some, never repeats them)
  apply: (G, d) => { const st = G.szklo || (G.szklo = { okna: {}, spad: [], n: 0 }); for (const [k, t] of d) st.okna[k] = t; SZKLO.ver++; } });
// (Z363: the broken windows — the key and the step it broke: his page draws the holes, the falling shards and the ones lying from them)
