// @furki rank=908 core
// @furki export=TRYB,TRYBWYB,trybArmour,trybHere,trybStart,trybStop,trybAgain,trybCheck,stepTryb,trybPub,trybMine,trybHud,trybSeen,trybApply,trybRoute,trybPlaces,trybMarkers,trybPkt
// @furki switch=TRYBY url=tryby default=on z=Z389 d=D620 v=v258 — TRYBY=0: no modes — tryb.start refused, no menu entry, no markers, the game
// @furki switch=TRYBY — master is not told of them; a world without a mode never had W.tryb (the traces as v257)
// @furki switch=TRYBWYB url=trybwyb default=on z=Z454 d=D904 v=zv269 — TRYBWYB=0: a participant's car in a live match never blows up, shot by another
// @furki switch=TRYBWYB — player too (D622): endless hits, nobody dies — the son's car pinned the dad to a wall and took 34 shots (lanrc)
// @furki phase=stepTryb | F7 piesi | miasto | M6 (ztryb, D620–D627): bez W.tryb nic; tryb meczu — czasowniki wiersza TRYB, koniec, tabela, „jeszcze raz”, sprzątanie botów
// furki — M6 „Tryby i mecz” (docs/plan-mechaniki.md §3 M6, §5 v258; Michał 22.12 01:34 P1 „zgadzam się na wszystkie”: gorący ziemniak, król
// mostu; Z389 „Tryb pac man xD w kwartale miasta! Pomyśl o tym” → „Obława na kwartale”; „Kurier na czas” — a NEW delivery mode, not K1 of courier.js; D620–D627, OWN). A mode is a
// DATA ROW: TRYB.def({ id, nazwa, plansze: { ma: [MAPCAP] }, gracze: { min, max, boty }, miejsce: { from }, pojazd, czas, reguly: [{ v: verb, … }], wynik, remis, hud,
// odznaka: { znak, kol }, wujek, start: { menu, konsola, znacznik }, dowod, siec }) — who plays (solo with 0–3 bots, the network game: every
// player in the room, the host's bots), the area (a source of places: a city block of streets, a bridge, the board's start for the courier), its
// rules as verbs of a closed list (tryb_verbs.js, tryb_lowcy.js: blokada, przekaz, wybuch, strefa, zbierz, odwroc, lowcy, skrot, dostawa,
// mnoznik), the HUD's lines, the game master's lines, where it starts from. The frame does the rest the same way for every row:
//   — a row is also a place of the frame of places (venue.js VENUE.def, id 'tr_' + id, area pick 'dana'): its ttl is the mode's time, its
//     objects (the block's cones) and its people (the hunters, tagged ven) are tidied by that frame after the end; its mark and GPS on every map;
//   — the start comes only from the tape (tape.js `tryb.start {id, boty, wariant, gdzie}`: the menu TRYBY, the console /tryb, a marker on the
//     map, the game master, a test): the place — the source's first place on this board (or `gdzie`), every human player and the bots put on its
//     start spots (in a car of their own or on foot, as the row says; the police off them), the verbs' start, the uncle's line, 3 s to the off;
//   — every step (stepTryb, sim.js tick after the places): the verbs' tick, points (trybPkt), the end (its time, or a verb's: all collected);
//   — the end: the table (the most points first; a tie — the row's tie-breaks, TRYB.remisy; still equal — a shared win, never the lowest number), the
//     winner or the shared winners, the uncle's line, TRYB.after steps of the table, then
//     the bots go and W.tryb with them; `tryb.again` in that time — the same row, the same people, the same seed: the start again (D624).
// The network game: the host's world only; a guest's copy is two plain objects from the frame (NETF 'tr': pub — the table, the clock and what the
// verbs show everyone; mine — what only he is told: his parcel's address), and trybHud draws the same lines from them on both (D625). His copy of an
// ended mode goes by itself TRYB.after + 2 s after its end (the end's [0] is told once and a frame may be lost).
// Bots outside the match (the menu's BOTY, never its participants): told to step out of its place and wait there — no fight (trybAside).
// Bots: players on the bots' stack (bot_seat.js, ids TRYB.bot0…), their brain told what their HUD tells (trybSeen → bot_tryb.js). Draws:
// h32(RND.TRYB, seed, …) only — never the world's streams.
const TRYB = { on: CITYSW('tryby', typeof FURKI_TRYBY !== 'undefined' ? FURKI_TRYBY : true), defs: {}, ids: [], verbs: {}, src: {}, cps: 23, bot0: 31, botMax: 3,
  lvl: 3, after: 15 * 23, go: 3 * 23, who: ['host', 'local', 'auto', 'agent'], uid: 3.6e6, pojazdy: ['auto', 'pieszo'], wyniki: ['najwiecej'], car: 'A',
  wolne: 1.3, obok: 6, keys: ['id', 'nazwa', 'opis', 'plansze', 'gracze', 'miejsce', 'pojazd', 'czas', 'reguly', 'wynik', 'remis', 'hud', 'odznaka', 'wujek', 'start', 'dowod',
  'siec'], szef: 'gracz_lowca_szef', wujek: { remis: ['Remis: {kto} — po {pkt} pkt. Dogrywki nie będzie, sędzia poszedł na piwo.', 'Remis ({pkt} pkt): {kto}. Dzielcie się sławą.'] } };
Object.assign(RND, { TRYB: 86 });   // (rnd.js: each purpose its own stream)
const trybRule = (row, v) => row.reguly.find((r) => r.v === v) || null;
const trybDraw = (T, ...k) => h32(RND.TRYB, T.seed | 0, ...k);
TRYB.remisy = {   // a tie on points (D624): a row names its tie-breaks in order (remis: [...]) — each (T, a, b) < 0: a first; still equal — a shared win
  pierwszy: (T, a, b) => (T.at[a] | 0) - (T.at[b] | 0),   // who got to the score first
  bez_wybuchu: (T, a, b) => { const U = (T.v.wybuch && T.v.wybuch.u) || {}, A = U[a] || [], B = U[b] || [];   // longer without a blast: his k-th blast later (none: the best)
    for (let k = 0; k < Math.max(A.length, B.length); k++) { const x = k < A.length ? A[k] : 1e12, y = k < B.length ? B[k] : 1e12; if (x !== y) return y - x; } return 0; },
  mniej_zlapan: (T, a, b) => { const L = (T.v.lowcy && T.v.lowcy.lap) || {}; return (L[a] || 0) - (L[b] || 0); } };   // caught fewer times
const trybTie = (T, R, a, b) => { for (const f of R) { const d = f(T, a, b); if (d) return d; } return 0; };
const trybTies = (T) => (TRYB.defs[T.id].remis || []).map((k) => TRYB.remisy[k]);
TRYB.def = function (row) {   // a mode's row → registered (its place of the frame too); a bad row throws, nothing registered
  const bad = (w) => { throw new Error(`TRYB.def ${row && row.id}: ${w}`); };
  if (!row || typeof row.id !== 'string' || !/^[a-z_]{2,17}$/.test(row.id)) bad('id'); if (TRYB.defs[row.id]) bad('twice');
  for (const k of Object.keys(row)) if (!TRYB.keys.includes(k)) bad('unknown key ' + k);
  if (typeof row.nazwa !== 'string' || !row.nazwa) bad('nazwa');
  if (!row.plansze || !Array.isArray(row.plansze.ma) || !row.plansze.ma.length || row.plansze.ma.some((k) => !(k in MAPCAP))) bad('plansze.ma (MAPCAP)');
  const G = row.gracze || {}; if (!(Number.isInteger(G.min) && Number.isInteger(G.max) && G.min >= 1 && G.max >= G.min && Number.isInteger(G.boty) && G.boty >= 0
    && G.boty <= TRYB.botMax) || (G.sklad != null && !(Number.isInteger(G.sklad) && G.sklad >= G.min && G.sklad <= G.max))) bad('gracze');   // (sklad: zboty2)
  const F = [].concat((row.miejsce || {}).from || []); if (!F.length || F.some((f) => !TRYB.src[f])) bad('miejsce.from');
  if (!TRYB.pojazdy.includes(row.pojazd)) bad('pojazd'); if (!(Number.isInteger(row.czas) && row.czas >= 30 && row.czas <= 600)) bad('czas');
  if (!Array.isArray(row.reguly) || !row.reguly.length) bad('reguly');
  for (const r of row.reguly) { const V = r && TRYB.verbs[r.v]; if (!V) bad('verb ' + (r && r.v)); const no = V.check ? V.check(r, row) : null; if (no) bad(`${r.v}: ${no}`); }
  if (!TRYB.wyniki.includes(row.wynik)) bad('wynik'); if (row.remis != null && (!Array.isArray(row.remis) || row.remis.some((k) => !TRYB.remisy[k]))) bad('remis (TRYB.remisy)'); if (!row.odznaka || typeof row.odznaka.znak !== 'string' || typeof row.odznaka.kol !== 'string') bad('odznaka');
  if (!row.wujek || !Array.isArray(row.wujek.start) || !Array.isArray(row.wujek.koniec)) bad('wujek'); if (!row.start || !row.dowod) bad('start, dowod');
  const objects = [].concat(...row.reguly.map((r) => (TRYB.verbs[r.v].objects ? TRYB.verbs[r.v].objects(r, row) : [])));
  VENUE.def({ id: 'tr_' + row.id, tryb: row.id, area: { from: F.map((f) => 'tr_' + f), pick: 'dana' }, objects, ttl: row.czas * TRYB.cps,
    show: { znak: row.odznaka.znak, gps: false, legenda: row.nazwa, kol: row.odznaka.kol }, rules: { end: (W, I, d, why) => trybVenueEnd(W, I, why) } });
  TRYB.defs[row.id] = row; TRYB.ids.push(row.id); return row; };
TRYB.verb = function (name, V) { if (TRYB.verbs[name]) throw new Error(`TRYB.verb: ${name} twice`); TRYB.verbs[name] = V; return V; };
TRYB.source = function (name, S) {   // a source of places for modes: S.places() → [P] (the board's start nearest first), S.spots(P, n, pojazd) → [[x, y, h]]
  if (TRYB.src[name]) throw new Error(`TRYB.source: ${name} twice`); TRYB.src[name] = S; let c = null;
  VENUE.source('tr_' + name, () => (c || (c = S.places()))); };
// ---- the board's places (read off its data once per core)
const trybCache = {};
function trybPlaces(name) { if (!TRYB.src[name]) return []; return trybCache[name] || (trybCache[name] = MAPCAP.city ? TRYB.src[name].places() : []); }
const trybStart0 = () => (MAPCAP.city && CITY.places && CITY.places.start) || { x: WW / 2, y: WH / 2, heading: 0 };
const trybAreaName = (x, y) => { const A = MAPCAP.city && CITY.areas ? CITY.areas.find((Q) => x >= Q.x0 && x < Q.x1 && y >= Q.y0 && y < Q.y1) : null; return A ? A.name || A.kind : ''; };
TRYB.source('kwartaly', { places() {   // a block of 2 × 2 lots between 3 × 3 junctions, every street between them there (the maze, the arena)
  const N = CITYNET, J = N.junctions, at = new Map(J.map((q) => [q.x + ',' + q.y, q])), S = trybStart0(), out = [];
  for (const A of J) { const xs = [A.x], ys = [A.y]; let q = A; for (let k = 0; k < 2 && q; k++) { q = N.next(q, 'E'); if (q) xs.push(q.x); }
    q = A; for (let k = 0; k < 2 && q; k++) { q = N.next(q, 'N'); if (q) ys.push(q.y); } if (xs.length < 3 || ys.length < 3) continue;
    let ok = true; const nodes = [];
    for (const [i, x] of xs.entries()) for (const [j, y] of ys.entries()) { const Q = at.get(x + ',' + y); if (!Q || Q.wies) { ok = false; break; } nodes.push(Q);
      if (i < 2 && (!N.next(Q, 'E') || N.next(Q, 'E').x !== xs[i + 1])) ok = false; if (j < 2 && (!N.next(Q, 'N') || N.next(Q, 'N').y !== ys[j + 1])) ok = false; }
    const w = [xs[1] - xs[0], xs[2] - xs[1], ys[1] - ys[0], ys[2] - ys[1]]; if (!ok || Math.min(...w) < 7 || Math.max(...w) > 30) continue;
    const x = (xs[0] + xs[2]) / 2, y = (ys[0] + ys[2]) / 2; out.push({ kind: 'kwartal', x, y, xs, ys, name: 'kwartał ' + trybAreaName(x, y), d: Math.hypot(x - S.x, y - S.y) }); }
  const ov = (p, q) => p.xs[0] < q.xs[2] && q.xs[0] < p.xs[2] && p.ys[0] < q.ys[2] && q.ys[0] < p.ys[2], keep = [];   // (no two sharing a lot: their markers apart)
  for (const p of out.sort((a, b) => a.d - b.d || a.x - b.x || a.y - b.y)) if (!keep.some((q) => ov(p, q))) keep.push(p); return keep.slice(0, 6); },
spots(P, n, pojazd) {   // in a car: the middles of the block's streets, along them; on foot: the corners of the pavements by the sides' middles
  if (pojazd === 'auto') { const E = []; for (const [i, x] of P.xs.entries()) for (const [j, y] of P.ys.entries()) {
    if (i < 2) E.push([(x + P.xs[i + 1]) / 2 - 2, y, 90]); if (j < 2) E.push([x, (y + P.ys[j + 1]) / 2 - 2, 0]); }
    const ord = [0, 7, 3, 10, 5, 1, 8, 11, 2, 9, 4, 6]; return ord.map((k) => E[k]).filter(Boolean).slice(0, n); }
  const m = typeof trybMaze === 'function' ? trybMaze(P) : null, c = [P.x, P.y]; if (!m) return [];
  const mid = [[P.xs[1], P.ys[0]], [P.xs[1], P.ys[2]], [P.xs[0], P.ys[1]], [P.xs[2], P.ys[1]]], out = [];
  for (const [x, y] of mid) for (const q of m.nodes.filter((q) => Math.hypot(q.x - x, q.y - y) < 4).sort((a, b) => a.x - b.x || a.y - b.y))
    out.push([q.x, q.y, Math.atan2(c[0] - q.x, c[1] - q.y) / D2R]);
  return out.slice(0, n); } });
TRYB.source('mosty', { places() {   // the board's fixed bridges over water at least 8 b long (not the drawbridge, not a dock's gate)
  const S = trybStart0(), out = [];
  for (const R of CITYRUNS) { if (!R.o || R.o.bridge !== 'fixed' || /brama|zwodz/.test(R.o.name || '')) continue; let a = null, b = null;
    for (let t = R.a; t <= R.b; t += 0.25) { const x = R.hz ? t : R.c, y = R.hz ? R.c : t, o = R.w / 2 + 0.6;
      if (wetRaw(R.hz ? x : x + o, R.hz ? y + o : y) && wetRaw(R.hz ? x : x - o, R.hz ? y - o : y)) { if (a == null) a = t; b = t; } }
    if (a == null || b - a < 8) continue; const m = (a + b) / 2, x = R.hz ? m : R.c, y = R.hz ? R.c : m;
    out.push({ kind: 'most', x, y, hz: R.hz, c: R.c, a, b, w: R.w, name: R.o.name || 'most', d: Math.hypot(x - S.x, y - S.y) }); }
  return out.sort((p, q) => p.d - q.d || p.x - q.x).slice(0, 4); },
spots(P, n) {   // both ends of the span by turns, on its lanes, facing the middle
  const out = []; for (let k = 0; k < n; k++) { const s = k % 2 ? 1 : -1, row = Math.floor(k / 2) >> 1, lat = (Math.floor(k / 2) % 2 ? 1 : -1) * P.w / 4;
    const t = (s < 0 ? P.a - 3 : P.b + 3) + s * row * 1.6; out.push(P.hz ? [t, P.c + lat, s < 0 ? 90 : 270] : [P.c + lat, t, s < 0 ? 0 : 180]); }
  return out; } });
TRYB.source('baza', { places() {   // the board's start: the couriers' base of „Kurier na czas” (a new mode — not K1, the courier of courier.js: D519 pt 1)
  const S = trybStart0(), h = (S.heading || 0) * D2R, on = (x, y) => CITYRUNS.some((R) => (R.hz ? x >= R.a && x <= R.b && Math.abs(y - R.c) < R.w / 2
    : y >= R.a && y <= R.b && Math.abs(x - R.c) < R.w / 2)), t = [16, 12, 8, 0].find((k) => on(S.x + Math.sin(h) * k, S.y + Math.cos(h) * k));   // (up the start's street, never
  const x = S.x + Math.sin(h) * t, y = S.y + Math.cos(h) * t;   // where you appear: its marker is no trap at the start, D621)
  return MAPCAP.townTraffic ? [{ kind: 'baza', x, y, h: S.heading || 0, name: 'baza kurierów, ' + trybAreaName(x, y), d: t }] : []; },
spots(P, n) { const a = P.h * D2R, f = [Math.sin(a), Math.cos(a)], r = [f[1], -f[0]], out = [];   // a column up the street, two abreast
  for (let k = 0; k < n; k++) { const b = -Math.floor(k / 2) * 1.8, l = (k % 2 ? 1 : -1) * 0.45; out.push([P.x + f[0] * b + r[0] * l, P.y + f[1] * b + r[1] * l, P.h]); }
  return out; } });
function trybMarkers() {   // the map's markers: [{ id, x, y, P }] — each row's first place on this board (the menu's and the marker's place, D621)
  if (!TRYB.on || !MAPCAP.city) return []; const out = [];
  for (const id of TRYB.ids) { const row = TRYB.defs[id]; if (!row.start.znacznik || !trybHere(row)) continue;
    const P = trybPlaces([].concat(row.miejsce.from)[0])[trybNr(row, {})]; if (P) out.push({ id, x: P.x, y: P.y, P }); }
  return out; }
// ---- the streets as a graph (the bots' GPS, the courier's way)
const TRYBG = { L: null, adj: null };
function trybGraph() { if (TRYBG.L) return TRYBG; const L = [...CITYNET.nodes.values()], ix = new Map(L.map((N, i) => [N, i]));
  TRYBG.adj = L.map((N) => ['E', 'W', 'N', 'S'].filter((d) => N.ex[d]).map((d) => CITYNET.next(N, d)).filter((Q) => Q && ix.has(Q))
    .map((Q) => [ix.get(Q), Math.hypot(Q.x - N.x, Q.y - N.y)])); TRYBG.L = L; return TRYBG; }
function trybRoute(x0, y0, x1, y1, box) {   // the shortest way along the streets' middle lines (box [x0, y0, x1, y1]: its junctions only) → points, the goal last
  const G = trybGraph(), ok = (N) => !box || (N.x >= box[0] - 0.01 && N.x <= box[2] + 0.01 && N.y >= box[1] - 0.01 && N.y <= box[3] + 0.01);
  const C = []; G.L.forEach((N, i) => { if (ok(N)) C.push(i); }); const near = (x, y) => { let b = -1, bd = 1e9; for (const i of C) { const d = Math.hypot(G.L[i].x - x, G.L[i].y - y);
    if (d < bd) { bd = d; b = i; } } return b; };
  const s = near(x0, y0), g = near(x1, y1); if (s < 0 || g < 0) return [[x1, y1]]; const D = new Map(), from = new Map(), done = new Set();
  let eb = 1e9, ea = -1, ev = -1, ep = null; for (const a of C) for (const [b] of G.adj[a]) { if (!ok(G.L[b])) continue; const A = G.L[a], B = G.L[b], dx = B.x - A.x, dy = B.y - A.y;
    const t = Math.max(0, Math.min(1, ((x0 - A.x) * dx + (y0 - A.y) * dy) / (dx * dx + dy * dy || 1e-9))), px = A.x + dx * t, py = A.y + dy * t, d = Math.hypot(px - x0, py - y0);
    if (d < eb - 1e-9) { eb = d; ea = a; ev = b; ep = [px, py]; } }   // v276l (D2210): the street it is on — its nearest middle line, not its nearest junction
  const onE = ea >= 0 && eb < Math.hypot(G.L[s].x - x0, G.L[s].y - y0); if (onE) { for (const i of [ea, ev]) D.set(i, Math.hypot(G.L[i].x - ep[0], G.L[i].y - ep[1])); } else D.set(s, 0);
  // (either end of that street, by the way along it: a junction behind a block's posts was the way through them — bot 32 in the fence, D2204)
  for (;;) { let u = -1, du = 1e18; for (const [i, d] of D) if (!done.has(i) && d < du) { du = d; u = i; } if (u < 0 || u === g) break; done.add(u);
    for (const [v, w] of G.adj[u]) if (ok(G.L[v]) && du + w < (D.has(v) ? D.get(v) : 1e18)) { D.set(v, du + w); from.set(v, u); } }
  const out = []; if (D.has(g)) for (let v = g; v != null; v = from.get(v)) out.unshift([G.L[v].x, G.L[v].y]);
  if (D.has(g) && onE && out.length && Math.hypot(out[0][0] - ep[0], out[0][1] - ep[1]) > 0.5) out.unshift(ep);   // (v276l: from its own street's middle line — bot 31 off it on a
  out.push([x1, y1]); return out; }   // pavement went for the junction straight through a pillar of the rail's ramp)
// ---- the start
const trybIs = (T, id) => T && T.ucz.includes(id);
const trybHere = (row, caps = MAPCAP) => !!row && row.plansze.ma.every((k) => !!caps[k]);   // (D621: a row names what a board must have — MAPCAP — never a board)
const trybNr = (row, a) => ((row.miejsce.nr | 0) + (a.gdzie | 0)) % Math.max(1, trybPlaces([].concat(row.miejsce.from)[0]).length);   // (the row's own place first: D621)
function trybCheck(W, a) {   // can row a.id start now → null or why (nothing changes)
  if (!TRYB.on) return 'tryby wyłączone'; const row = TRYB.defs[a.id]; if (!row) return 'nieznany tryb';
  if (!MAPCAP.city || !trybHere(row)) return 'brak miejsca na tej planszy'; if (W.tryb && W.tryb.st === 'on') return 'już trwa tryb';
  const L = trybPlaces([].concat(row.miejsce.from)[0]); if (!L.length) return 'brak miejsca na tej planszy'; if (!L[trybNr(row, a)]) return 'nie ma takiego miejsca';
  const hum = W.players.filter((P) => !P.bot); if (!hum.length) return 'brak graczy'; if (hum.length > row.gracze.max) return `za dużo graczy (≤ ${row.gracze.max})`;
  if (hum.length + trybBotsN(W, row, a, hum.length) < row.gracze.min) return `za mało graczy (z botami ≥ ${row.gracze.min})`;   // (zboty2: pelne — tryb_boty.js)
  if ((a.wariant | 0) === 1 && !(row.siec || []).includes(TRYB.szef)) return 'ten tryb nie ma wariantu szefa';   // (D623: the boss of the hunt — two people at least)
  if ((a.wariant | 0) === 1 && hum.length < 2) return 'szef obławy: potrzeba co najmniej 2 graczy (gra przez sieć)';
  const L2 = venueLive(W).filter((I) => !(W.tryb && I.n === W.tryb.vn)); if (L2.length >= LIFE.P.sceny.budget.miejsca) return 'za dużo miejsc naraz';
  return null; }
function trybStart(W, a, again) {   // a: { id, boty, wariant, gdzie, seed, by } → null or why (refused: nothing made)
  const no = again ? null : trybCheck(W, a); if (no) return no; const row = TRYB.defs[a.id], src = [].concat(row.miejsce.from)[0];
  const P = trybPlaces(src)[trybNr(row, a)], old = W.tryb; if (old) trybClear(W, !!again);
  const T = W.tryb = { n: (old ? old.n : W.trybN || 0) + 1, id: row.id, seed: a.seed | 0, a: { id: row.id, boty: a.boty | 0, wariant: a.wariant | 0, gdzie: a.gdzie | 0, seed: a.seed | 0,
    ...(a.pelne ? { pelne: 1 } : {}), ...(a.poziom && a.poziom !== TRYB.lvl ? { poziom: a.poziom } : {}) },   // (zboty2, D1490: a start of the old shape keeps its old T.a)
    P, src, st: 'on', t0: W.cycle, go: W.cycle + TRYB.go, end: W.cycle + row.czas * TRYB.cps, c1: null, why: null, ucz: [], pts: {}, at: {}, n2: {}, role: {}, v: {},
    win: null, wsp: null, bots: [], by: a.by || null };
  W.trybN = T.n;
  const hum = W.players.filter((Q) => !Q.bot); for (const Q of hum) T.ucz.push(Q.id);
  for (let k = 0, nb = trybBotsN(W, row, a, hum.length); k < nb; k++) trybSeatBot(W, T, P.x, P.y);   // zboty2 (D1490–D1491): as many as asked or as the line-up
  // lacks (pelne), each in a character nobody wears, at the start's level (tryb_boty.js)
  const S = TRYB.src[src].spots(P, T.ucz.length, row.pojazd); T.sp = T.ucz.map((id, k) => [id, ...S[k % S.length].map((v) => Math.round(v * 100) / 100)]);   // (the start spots: again the same)
  T.ucz.forEach((id, k) => { T.pts[id] = 0; T.at[id] = W.cycle; T.n2[id] = 0; trybPut(W, T, playerById(W, id), S[k % S.length], row.pojazd === 'auto', k); });
  const I = venueStart(W, 'tr_' + row.id, { seed: T.seed, by: a.by || null, at: P }); if (typeof I === 'string') { trybClear(W, true); return I; }
  T.vn = I.n; for (const r of row.reguly) { const V = TRYB.verbs[r.v]; if (V.start) V.start(W, T, r, row); }
  if (row.wujek.start.length) trybSay(W, T, 'start', { co: row.nazwa, gdzie: P.name }); return null; }
function trybPut(W, T, Q, s, car, k) {   // a participant onto his start spot: in a car of the mode's own (the one he drove taken off the street — eight
  // left in one lane jammed it, and a tow's route round them took 40–50 ms a step: z231_rooms_test --tryb) or on foot (his car stays where it is)
  if (!Q || !s) return; const [x, y, h] = s, at = Q.foot || (Q.car && Q.car.st) || { x, y }; Q.dead = 0; Q.busted = 0; Q.entering = null; Q.wanted = 0; Q.wantedT = 0; Q.roadblock = false; Q.hp = 100;
  if (Q.form) Q.form = null; callOff(W, at, Q);   // znet (D1115): 0 stars the game's way (police.js callOff) — his units drive off, his officers walk off from where he was
  // (a bare 0 left them on duty: they walked to his start spot and arrested him at 0 stars — znet_tryb_police_test; „jeszcze raz”: a bot's car gone)
  if (!car) { Q.foot = { x, y, heading: h, walking: false, down: 0 }; return; }   // (on foot his last car stays his — the page reads it: ui.js)
  vehRemove(W, W.veh.filter((V) => !W.players.some((P) => P.car === V) && !V.svc && Math.hypot(V.st.x - x, V.st.y - y) < TRYB.wolne), 'venue');
  const V = { id: TRYB.car, t: VT[TRYB.car], st: { v: 0, heading: h, phi: h, delta: 0, yaw: 0, spin: 0, x, y, w: 0 }, dmg: 0, state: 'ok', fireT: 0, pax: 0,
    uid: TRYB.uid + (T.n % 4096) * 16 + k, tryb: T.n, trybBy: Q.id };
  const old = !Q.foot && Q.car && Q.car.tryb == null && W.veh.includes(Q.car) ? Q.car : null; W.veh.push(V); Q.foot = null; Q.car = V;
  if (old) vehRemove(W, old, 'venue'); }
// Z454 (Michał 27.12 after the LAN game: the son pinned him to a wall with his car, he shot the son's car to pieces at point-blank — „obaj
// przeżyli”; D904, OWN — to his veto): in a match (kurier, ziemniak, król mostu) the armour of D622 took every explosion, the shots of the
// other player too — the car smoked through 34 hits, both lived. D622's reason (explode() killed only the first player) is gone since zlanB;
// now a car shot to pieces by another player blows up as any car (its driver and who stands within 0.9 b die, the shooter's frag — zlanB);
// a crash, a chain, the potato's bomb, the police, his own shots: the armour as D622 (a party game: smashed, smoking, never a wreck).
// The zv269 review: a mode's bot is not „another player” (P.bot: the armour holds), the flamethrower's fire set by another player (cause 'fire', its
// V.fireBy — firetruck.js) counts as his shots, and a row with a verb of TRYBWYB.pancerz keeps D622's armour whoever shoots — the derby promises
// „auta się nie palą” (tryb_imprezy.js).
const TRYBWYB = { on: CITYSW('trybwyb', typeof FURKI_TRYBWYB !== 'undefined' ? FURKI_TRYBWYB : true), przez: ['shot', 'fire'], pancerz: ['derby'] };   // causes; verbs
function trybArmour(W, V, cause, P) {   // collide.js explode: a participant's car of the live match (not the radiowóz) — smashed, smoking, never a wreck (nobody dies: a party game, D622;
  const T = W.tryb; if (!T || T.guest || T.st !== 'on' || V.tryb !== T.n || V.trybL != null) return false;   // its wrecks burnt, called the fire brigade — a unit's route 30–45 ms)
  if (TRYBWYB.on && TRYBWYB.przez.includes(cause) && P && !P.bot && P.id !== V.trybBy && W.players.includes(P)
    && !TRYB.defs[T.id].reguly.some((r) => TRYBWYB.pancerz.includes(r.v))) return false;   // Z454: shot (or set alight) by another player — it blows up
  V.dmg = Math.min(V.dmg || 0, 0.95); if (V.state === 'ok') V.state = 'smoke'; V.onFire = 0; return true; }
// ---- points, the end, the table
function trybPkt(W, T, id, d, why, x, y) {   // d points to participant id (a popup where it happened; he is told why)
  if (!T || T.st !== 'on' || !trybIs(T, id) || !d) return; T.pts[id] = (T.pts[id] || 0) + d; T.at[id] = W.cycle;
  if (x != null) W.popups.push({ x, y, txt: (d > 0 ? '+' : '−') + Math.abs(d), t: 30 }); if (why) event(W, 'door', why, id); }
function trybTable(T) { const R = trybTies(T); return T.ucz.map((id) => [id, T.pts[id] || 0]).sort((a, b) => b[1] - a[1] || trybTie(T, R, a[0], b[0]) || a[0] - b[0]); }   // (the
// number last only for the order of the shown table — never the winner)
function trybEnd(W, why) {   // the end: the table and the winner, the verbs' end, the uncle's line; the place's frame tidies from now on
  const T = W.tryb; if (!T || T.st !== 'on') return; const row = TRYB.defs[T.id]; T.st = 'koniec'; T.c1 = W.cycle; T.why = why;
  for (const r of row.reguly) { const V = TRYB.verbs[r.v]; if (V.end) V.end(W, T, r, row); }
  const tab = trybTable(T), R = trybTies(T), top = tab.filter((q) => q[1] === tab[0][1] && !trybTie(T, R, q[0], tab[0][0])).map((q) => q[0]);
  T.win = top.length === 1 ? top[0] : null; T.wsp = top.length > 1 ? top : null; T.tab = tab;   // (equal on points and every tie-break: they win together)
  if (T.wsp) trybSay(W, T, 'remis', { co: row.nazwa, kto: T.wsp.length === tab.length ? 'wszyscy' : T.wsp.map((id) => trybNick(W, id)).join(' i '), pkt: tab[0][1] });
  else trybSay(W, T, 'koniec', { co: row.nazwa, kto: T.win != null ? trybNick(W, T.win) : 'nikt', pkt: tab.length ? tab[0][1] : 0 });
  const I = venueOf(W, T.vn); if (I && I.st === 'on') venueStop(W, T.vn, why); }
function trybVenueEnd(W, I, why) { if (W.tryb && W.tryb.vn === I.n && W.tryb.st === 'on') trybEnd(W, why === 'czas' ? 'czas' : why); }   // (its ttl: the mode's time)
function trybStop(W) { const T = W.tryb; if (!T || T.st !== 'on') return 'nie trwa'; trybEnd(W, 'stop'); return null; }
function trybAgain(W) { const T = W.tryb; if (!T || T.st !== 'koniec' || T.why === 'stop') return 'nie ma czego powtórzyć'; return trybStart(W, { ...T.a, by: T.by }, true); }
function trybClear(W, again) {   // the mode gone: its bots and their cars (again: every car of it — each one gets a new one), the humans' cars theirs now
  const T = W.tryb; if (!T) return; const I = venueOf(W, T.vn); if (I && I.st === 'on') venueStop(W, T.vn, 'stop'); if (I && again && I.st === 'end') venueTidy(W, I, true);
  const row = TRYB.defs[T.id]; for (const r of row.reguly) { const V = TRYB.verbs[r.v]; if (V.clear) V.clear(W, T, r, row); }
  for (const Q of W.players) if (again && Q.car && Q.car.tryb === T.n) Q.car = undefined;
  for (const id of T.bots) removePlayer(W, id); if (W.bots) { W.bots = W.bots.filter((b) => !b.tryb); if (!W.bots.length) delete W.bots; }
  vehRemove(W, W.veh.filter((V) => V.tryb === T.n && (again || T.bots.includes(V.trybBy))), 'venue');   // (the bots out of them first: a car a player sits in stays)
  for (const V of W.veh) if (V.tryb === T.n) { V.tryb = null; V.trybBy = null; }
  W.tryb = null; }
const trybNick = (W, id) => (typeof mgNick === 'function' ? mgNick(W, id) : 'gracz ' + id);
function trybSay(W, T, k, v) {   // the game master's line of the row (every persona the same; the voice reads it: mg.js ring) and the screens' message
  const row = TRYB.defs[T.id], L = (row.wujek[k] && row.wujek[k].length ? row.wujek[k] : TRYB.wujek[k] || null); if (!L) return; const lk = 'tryb_' + row.id + '_' + k;
  for (const Pz of Object.values(typeof PERSONY !== 'undefined' ? PERSONY : {})) if (!Pz.linie[lk]) Pz.linie[lk] = L;
  if (typeof scenSay === 'function' && typeof PERSONY !== 'undefined' && typeof MG !== 'undefined') scenSay(W, lk, v);
  else event(W, 'door', L[W.cycle % L.length].replace(/\{(\w+)\}/g, (m, q) => (v[q] != null ? String(v[q]) : m))); }
// ---- the step
function stepTryb(W) {   // sim.js tick (F7, after the places): the verbs, the end by a verb, the table's time, then the bots go
  const T = W.tryb; if (!T || T.guest) return; const row = TRYB.defs[T.id];
  if (T.st === 'koniec') { if (W.cycle - T.c1 >= TRYB.after) trybClear(W, false); return; }
  T.ucz = T.ucz.filter((id) => W.players.some((Q) => Q.id === id)); if (!T.ucz.some((id) => !T.bots.includes(id))) { trybEnd(W, 'pusto'); return; }
  if (W.cycle < T.go) return;
  for (const r of row.reguly) { const V = TRYB.verbs[r.v]; if (V.tick) V.tick(W, T, r, row); if (T.st !== 'on') return; }
  if (W.cycle >= T.end) trybEnd(W, 'czas'); }
// ---- what everyone sees (pub), what each one is told (mine), the HUD's lines from them — the same on the host and the guest
function trybPub(W) {   // → the plain object the HUD and the guests read (null: no mode)
  const T = W.tryb; if (!T) return null; if (T.guest) return trybGone(W) ? null : T.pub; const row = TRYB.defs[T.id];
  const o = { id: T.id, g: trybNr(TRYB.defs[T.id], T.a), st: T.st === 'on' ? 0 : 1, go: T.go, end: T.end, c1: T.c1, why: T.why, win: T.win, t: trybTable(T),
    nm: T.ucz.map((id) => [id, trybNick(W, id)]) }; if (T.wsp) o.wsp = T.wsp;
  for (const r of row.reguly) { const V = TRYB.verbs[r.v]; if (V.pub) V.pub(W, T, r, o); } return o; }
function trybGone(W) { const T = W.tryb, o = T && T.guest ? T.pub : null; if (!o || o.st !== 1 || W.cycle - o.c1 <= TRYB.after + 2 * TRYB.cps) return false;   // a guest's
  W.tryb = null; return true; }   // copy of an ended mode past its table's time (+2 s): gone — the end's [0] may have been lost (D625)
function trybMine(W, P) { const T = W.tryb; if (!T || !P) return null; if (T.guest) return trybGone(W) ? null : T.mine; if (!trybIs(T, P.id)) return null; const row = TRYB.defs[T.id], o = {};
  for (const r of row.reguly) { const V = TRYB.verbs[r.v]; if (V.mine) V.mine(W, T, r, P, o); } return o; }
const trybSek = (c) => { const s = Math.max(0, Math.ceil(c / TRYB.cps)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
function trybHud(W, P) {   // the HUD's lines for player P: { tytul, linie, tabela: [[nick, pkt, ja]], koniec, kol } (null: no mode he plays)
  const o = trybPub(W); if (!o || !TRYB.defs[o.id]) return null; const row = TRYB.defs[o.id], me = P ? P.id : null, mine = trybMine(W, P) || {}, c = W.cycle;
  const nm = new Map(o.nm), nick = (id) => (id === me ? 'Ty' : nm.get(id) || 'gracz ' + id), linie = [];
  if (o.st === 0 && c < o.go) linie.push(`start za ${Math.max(1, Math.ceil((o.go - c) / TRYB.cps))}…`);
  const at = P && P.id != null && W.players && W.players.includes(P) ? posOf(W, P) : null;
  for (const r of row.reguly) { const V = TRYB.verbs[r.v]; if (V.hud) V.hud(r, o, mine, me, c, linie, nick, at); }
  const wsp = o.wsp || null, wyg = (id) => o.st === 1 && (o.win === id || (!!wsp && wsp.includes(id))), tabela = o.t.map(([id, p]) => [nick(id), p, id === me, wyg(id)]);
  const kto = o.win != null ? (o.win === me ? 'wygrywasz!' : 'wygrywa ' + nick(o.win)) : !wsp ? 'nikt' : wsp.length >= o.t.length ? `remis — wszyscy po ${o.t[0][1]} pkt`
    : wsp.includes(me) ? `wygrywasz razem z: ${wsp.filter((id) => id !== me).map(nick).join(', ')}` : `wygrywają razem: ${wsp.map(nick).join(', ')}`;   // (a tie: never „wygrywasz” for all)
  const koniec = o.st === 1 ? { kto, why: o.why,
    za: Math.max(0, Math.ceil((TRYB.after - (c - o.c1)) / TRYB.cps)) } : null;
  return { id: o.id, tytul: `${row.nazwa.toUpperCase()} · ${o.st === 0 ? trybSek(o.end - c) : 'koniec'}`, linie, tabela, koniec, kol: row.odznaka.kol, znak: row.odznaka.znak }; }
// ---- the bots: what their HUD tells (bot_tryb.js reads it; no world)
function trybSeen(W, P) { const T = W.tryb; if (!T || T.guest || T.st !== 'on') return null; if (!trybIs(T, P.id)) return trybAside(W, T, P);
  const row = TRYB.defs[T.id], o = { cel: null, od: null, trasa: null, stoj: false, auto: row.pojazd === 'auto' };   // (auto, v276l: a mode in cars)
  if (W.cycle >= T.go) for (const r of row.reguly) { const V = TRYB.verbs[r.v]; if (V.seen) V.seen(W, T, r, P, o); } return o; }
function trybAside(W, T, P) {   // a bot outside the match (the menu's BOTY): out of the mode's place (its box + TRYB.obok b) and wait there — it fights no one
  const me = posOf(W, P), B = trybBox(T.P, TRYB.obok), o = { cel: null, od: null, trasa: null, stoj: true, obok: true }; if (!trybIn(B, me.x, me.y)) return o;
  const d = [me.x - B[0], B[2] - me.x, me.y - B[1], B[3] - me.y], k = d.indexOf(Math.min(...d)); o.stoj = false;   // (out over the nearest side, 2 b past it)
  o.cel = k === 0 ? [B[0] - 2, me.y] : k === 1 ? [B[2] + 2, me.y] : k === 2 ? [me.x, B[1] - 2] : [me.x, B[3] + 2];
  if (P.car && !P.foot) o.trasa = trybTrasa(W, T, P, o.cel[0], o.cel[1]); return o; }
// ---- the network: the guest's copy (pub, mine) — and nothing in a frame while there never was a mode
function trybApply(W, d) { if (!Array.isArray(d) || !d[0]) { if (W.tryb && W.tryb.guest) W.tryb = null; return; } W.tryb = { guest: true, pub: d[0], mine: d[1] || null }; }
NETF.add({ key: 'tr', of: (W, id) => (W.tryb && !W.tryb.guest ? [trybPub(W), trybMine(W, playerById(W, id))] : null),   // (no mode: nothing; its end told once)
  sig: (out) => (out ? JSON.stringify(out) : ''), send: (out) => out || [0], apply: trybApply });
// ---- the tape and the game master
Object.assign(OPS, {
  'tryb.start': { args: { id: ['enum', () => TRYB.ids], boty: ['int', 0, 3], wariant: ['int', 0, 1], gdzie: ['int', 0, 5], pelne: ['int', 0, 1, 0], poziom: ['int', 1, 5, 3] },
    role: TRYB.who, cost: 0, cool: 3 * 23,   // (zboty2, D1490: pelne, poziom — said or not: a tape of before plays the same)
    show: (W, a) => `tryb: ${TRYB.defs[a.id].nazwa}`, check: trybCheck, run: (W, a, m) => trybStart(W, { ...a, seed: h32(RND.TRYB, W.seed | 0, m.seq), by: m.by }) },
  'tryb.stop': { args: {}, role: TRYB.who, cost: 0, cool: 0, show: () => 'koniec trybu', check: (W) => (W.tryb && W.tryb.st === 'on' ? null : 'nie trwa'), run: (W) => trybStop(W) },
  'tryb.again': { args: {}, role: TRYB.who, cost: 0, cool: 23, show: () => 'tryb jeszcze raz',
    check: (W) => (W.tryb && W.tryb.st === 'koniec' && W.tryb.why !== 'stop' ? null : 'nie ma czego powtórzyć'), run: (W) => trybAgain(W) } });
if (typeof MGM === 'object' && TRYB.on) {   // the game master's catalog: the modes it may start (the model's command "tryb"), each with its row's name and players
  Object.assign(MGM.kom, { tryb: 'tryb.start', 'tryb.start': 'tryb.start' });
  MGM.ext['tryb.start'] = (W, o) => (TRYB.defs[o.id] ? [{ op: 'tryb.start', a: { id: o.id, boty: Math.min(TRYB.botMax, TRYB.defs[o.id].gracze.boty), wariant: 0, gdzie: 0 } }] : 'nieznany tryb');
  MGM.sysExt.push(' "tryb" {"id": tryb z listy "tryby", "tekst"?} — rzadko: przenosi wszystkich graczy na mecz trybu (z botami).');
  MGM.ctxExt.push((W, R) => (R.kind === 'czat' ? {} : { tryby: TRYB.ids.filter((id) => trybHere(TRYB.defs[id])).map((id) => ({ id, nazwa: TRYB.defs[id].nazwa,
    opis: TRYB.defs[id].opis || '', teraz: trybCheck(W, { id, boty: TRYB.defs[id].gracze.boty, gdzie: 0 }) || 'tak' })) })); }
