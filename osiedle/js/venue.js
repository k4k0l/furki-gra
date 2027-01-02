// @furki rank=815 core
// @furki export=VENUE,venueStart,venuePlan,venueCheck,venueStop,stepVenues,stepVenuePed,venueOf,venueLive,venueTagged,venueApply,venueRules,mapVenues,MAPVENUES
// @furki phase=stepVenues | F7 piesi | oba | D (zd, D382–D384): bez W.venues nic; miejsca (scen.js): ludzie, auta, rzeczy przy graczach (pula „sceny”), ttl, sprzątanie
// furki — D „Miejsca i scenariusze” (PLAN-RAMY.md §3 D; Z315, Z314; D382–D385, OWN): a place with action is DATA. VENUE.def({ id, area: { from,
// pick }, objects: [{ def, n, place }], ttl, rules: { start, tick, end, nagroda }, show: { znak, gps, legenda } }) registers one; the frame
// does the rest the same way for every place:
//   area.from — named sources of places, read off the board's data (VENUE.source: 'miejsca' — the church, the registry office (mapVenues, moved
//               here from map_registry.js, D382), 'pola' — the fields, 'parki', 'targ', 'ulice' — straight stretches, 'trawniki' — any lot);
//               a list: the first source the board has. pick 'poza_kadrem' (default) — the place whose every spot is in nobody's frame,
//               asked ONLY through NEAR.out (near.js: the core's own model of each player's and split half's frame — never the page's view);
//   objects   — each group from C: 'pieszy' (a person of W.peds, his spot to walk to and stand at), an object definition of objdef.js (OBJDEF.CAT:
//               a column of them along the pavements, objstep.js objColumn), a car type of VT (parked at its spot), a prop of PROP; placed by
//               VENUE.put[place] (rzedy, tlum, stragan, linia_startu, pobocze, kolumna) — every spot on free ground, checked before anything is made;
//   F         — the pool „sceny” (life.js LIFE.pool): born — the band the place is picked in (nearest to VENUE.aim b first), ring — its people,
//               cars and props exist only while a player is within ring[0] b of it (born when all their spots are unseen) and go past ring[1] b
//               unseen (a moving column excepted: born at the start, kept), budget — people, cars, props and places live at once;
//   ttl       — steps; at its end (or venueStop) rules.end, the people walk off, and the frame GUARANTEES the cleanup: every tagged person (the
//               dead too), car and prop goes as soon as it is out of everyone's frame, and whatever is left VENUE.grace steps later goes anyway —
//               a car a player sits in is his (untagged), a body the medics carry theirs. Zero leftovers, on every board (zd_venue_test.js).
// Instances: W.venues = { n, list: [{ n, def, seed, x, y, r, t0, end, st: on|end|done, by, pod, sp: [[x, y, h, g]], dead, mat, … }] } — made by
// the first start (none: no field, the golden traces). venueStart runs only from the tape (scen.js scen.start: the host, the GM, a test).
// The town's calendar (events_town.js EVDEFS) is the same kind of data: its definitions are VENUE.def's with rules by name — 'stoi', 'idzie',
// 'scena', 'jedzie' — registered by VENUE.rule in the modules that own them (events_town.js, events_fest.js, events_wed.js); its instances stay
// in W.cityEvents (the guests' frame and the radio read them there; D382). Nothing here draws a random number of the world's streams but
// newPed's colour (crowd.js) at a birth: a place's own draws are h32(RND.VENUE, seed, k).
const VENUE = { defs: {}, list: [], rules: {}, from: {}, put: {}, anim: { kopie: (W, p) => (W.cycle + p.vk * 7) % 40 < 12 }, grace: 30 * 23, edge: 1.5, keep: 8, tries: 24, aim: 40, uid: 3e6, cps: 23,
  def(d) {   // a place's definition → d (registered once; the calendar's own fields — p, cool, areas … — are its rules' parameters)
    if (!d || typeof d.id !== 'string' || !/^[a-z_]{2,20}$/.test(d.id)) throw new Error('VENUE.def: id');
    if (this.defs[d.id]) throw new Error(`VENUE.def: ${d.id} twice`);
    const A = d.area || {}, F = [].concat(A.from || []); if (!F.length || F.some((f) => typeof f !== 'string')) throw new Error(`VENUE.def ${d.id}: area.from`);
    if (A.pick != null && !['poza_kadrem', 'dana'].includes(A.pick)) throw new Error(`VENUE.def ${d.id}: area.pick`);
    if (typeof d.rules !== 'string' && (!d.rules || typeof d.rules !== 'object')) throw new Error(`VENUE.def ${d.id}: rules`);
    for (const o of d.objects || []) if (!o || typeof o.def !== 'string' || !Number.isInteger(o.n) || o.n < 1 || o.n > 120 || typeof o.place !== 'string')
      throw new Error(`VENUE.def ${d.id}: objects`);
    if (d.ttl != null && !(Number.isInteger(d.ttl) && d.ttl > 0)) throw new Error(`VENUE.def ${d.id}: ttl`);
    this.defs[d.id] = d; this.list.push(d); return d; },
  rule(kind, R) { if (this.rules[kind]) throw new Error(`VENUE.rule: ${kind} twice`); this.rules[kind] = R; return R; },
  source(name, fn) { if (this.from[name]) throw new Error(`VENUE.source: ${name} twice`); this.from[name] = fn; },
  places(from) { for (const f of [].concat(from)) { const L = this.from[f] ? this.from[f]() : []; if (L.length) return L; } return []; } };
Object.assign(RND, { VENUE: 37 });   // (rnd.js: each purpose its own stream)
LIFE.pool({ id: 'sceny', ring: [28, 34], born: [12, 90], budget: { ludzie: 120, auta: 6, rzeczy: 24, miejsca: 2 }, z: 'Z315 (zd, D383)', step: 'venue.js: stepVenues' });
// Z236 C2 (D197): the board's public places for the town's events, read off its data — its church (`centre.church`: a wedding drives there
// first), its market (the town hall's registry office). The events ask this list, never a board's field (events_wed.js). D382: here, a source
// of places like the others (the frame's 'miejsca')
function mapVenues(M) { if (!M) return []; const out = [], C = M.centre;
  if (C && C.church) out.push({ kind: 'kosciol', name: 'kościół', x: (C.church[0] + C.church[1]) / 2, y: (C.church[2] + C.church[3]) / 2 });
  if (M.market) out.push({ kind: 'urzad', name: 'urząd stanu cywilnego przy rynku', x: M.market.x, y: M.market.y });
  const S = M.places && M.places.start, d = (v) => (S ? Math.hypot(v.x - S.x, v.y - S.y) : 0);   // Z268: the one nearest the board's start first (a village's
  return out.sort((a, b) => d(a) - d(b)); }   // church far north of the town: the town's weddings to its registry office, as before; „wieś”: its church)
const MAPVENUES = mapVenues(CITY);
const venueCache = (f) => { let c = null; return () => c || (c = f()); };   // (a source's list once per core: one board per core)
const venueRoad = (x, y) => MAPCAP.city && CITYRUNS.some((R) => (R.hz ? x >= R.a && x <= R.b && Math.abs(y - R.c) < R.w / 2 : y >= R.a && y <= R.b && Math.abs(x - R.c) < R.w / 2));
VENUE.source('miejsca', () => MAPVENUES);
VENUE.source('kosciol', () => MAPVENUES.filter((v) => v.kind === 'kosciol'));
VENUE.source('urzad', () => MAPVENUES.filter((v) => v.kind === 'urzad'));
VENUE.source('pola', venueCache(() => (MAPCAP.fields ? CITY.fields : []).map((F) => ({ kind: 'pole', name: F.name, x: (F.rect[0] + F.rect[1]) / 2, y: (F.rect[2] + F.rect[3]) / 2,
  rect: F.rect.slice() }))));
VENUE.source('parki', () => (MAPCAP.city && typeof evPlaces === 'function' ? evPlaces() : []));   // (events_town.js: the parks' and the market's lots)
VENUE.source('targ', () => (MAPCAP.city && CITY.market ? [{ kind: 'rynek', name: 'rynek', x: CITY.market.x, y: CITY.market.y }] : []));
VENUE.source('trawniki', venueCache(() => townLots().map((l) => ({ kind: l.kind || 'lot', x: (l.x0 + l.x1) / 2, y: (l.y0 + l.y1) / 2, rect: [l.x0, l.x1, l.y0, l.y1] }))));
VENUE.source('ulice', venueCache(() => {   // straight stretches ≥ 24 b between two junctions, both ways, the finish 50–140 b on along the same street
  const out = [], lines = MAPCAP.city ? [...CITYNET.lines.entries()].map(([k, L]) => [k[0] === 'h', L.map((N) => [N.x, N.y])])
    : [...HROADS.map((y) => [true, VROADS.map((x) => [x, y])]), ...VROADS.map((x) => [false, HROADS.map((y) => [x, y])])];
  for (const [hz, L] of lines) for (let i = 0; i + 1 < L.length; i++) for (const s of [1, -1]) {
    const a = s > 0 ? i : i + 1, b = s > 0 ? i + 1 : i, A = L[a], B = L[b], k = hz ? 0 : 1, gap = Math.abs(B[k] - A[k]); if (gap < 24) continue;
    let f = b; while (L[f + s] && Math.abs(L[f + s][k] - A[k]) <= 140) f += s; const F = L[f], far = Math.abs(F[k] - A[k]); if (far < 50) continue;
    const at = A[k] + s * 6, x = hz ? at : A[0], y = hz ? A[1] : at, w = MAPCAP.city ? ((CITYRUNS.find((R) => R.hz === hz && Math.abs(R.c - (hz ? A[1] : A[0])) < 0.01
      && R.a <= Math.min(A[k], B[k]) + 0.01 && R.b >= Math.max(A[k], B[k]) - 0.01) || {}).w || 0) : ROAD;
    if (w < 2) continue; const fx = hz ? F[0] - s * 3 : F[0], fy = hz ? F[1] : F[1] - s * 3;
    out.push({ kind: 'ulica', x, y, hz, s, w, fin: [fx, fy], d: hz ? (s > 0 ? 'E' : 'W') : (s > 0 ? 'N' : 'S') }); }
  return out; }));
function venueFree(W, x, y, m, road) {   // free ground for a spot: on the board, dry (the estate: in a lot), no wall within m; people off the carriageway
  // (road: a car's spot — on it)
  if (!(x > 1 && y > 1 && x < WW - 1 && y < WH - 1)) return false; if (MAPCAP.city ? wetRaw(x, y) : !road && !inLotAt(x, y)) return false;
  if (fixedNear(x - m, y - m, x + m, y + m).some((F) => x > F.x0 - m && x < F.x1 + m && y > F.y0 - m && y < F.y1 + m)) return false;
  if (typeof BREAKABLE !== 'undefined' && BREAKABLE.some((F) => x > F.x0 - m && x < F.x1 + m && y > F.y0 - m && y < F.y1 + m)) return false;
  if (venueThing(x, y, m)) return false;   // zwyp review (D479): nobody on a household thing — the market's café gardens took the brawl's crowd
  return !MAPCAP.city || !!road === !!venueRoad(x, y); }
function venueThing(x, y, m) {   // a household thing (props2.js, fill.js) within m of the spot, where it stands as built — the same for every world
  if (typeof d2Cells !== 'function' || typeof PROPS2 === 'undefined' || !PROPS2.on) return false; let hit = false;
  d2Cells(x - m - 0.3, y - m - 0.3, x + m + 0.3, y + m + 0.3, (q) => { hit = hit || Math.hypot(q.x - x, q.y - y) < m + PROP[q.k].r; }); return hit; }
const venueKind = (def) => (def === 'pieszy' ? 'pieszy' : typeof OBJDEF !== 'undefined' && OBJDEF.CAT[def] ? 'obj' : VT[def] ? 'auto' : PROP[def] ? 'rzecz' : null);
// ---- placements: (W, R, P, o, kontekst) → [[x, y, h], …] (as many as fit; kontekst: what the groups share — the race's finish, a column's way)
Object.assign(VENUE.put, {
  rzedy(W, R, P, o) {   // rows: o.n people in a grid (o.dx along, o.dy between rows), all facing one way — inside the field's rectangle when the place has one
    const n = o.n, cols = o.w || Math.ceil(Math.sqrt(n * 1.5)), dx = o.dx || 0.7, dy = o.dy || 1, rows = Math.ceil(n / cols) + 2, h = R() < 0.5 ? 0 : 180, out = [];
    const x0 = P.x - (cols - 1) * dx / 2, y0 = P.y - (rows - 1) * dy / 2, Q = P.rect, inR = (x, y) => !Q || (x > Q[0] + 0.5 && x < Q[1] - 0.5 && y > Q[2] + 0.5 && y < Q[3] - 0.5);
    for (let r = 0; r < rows && out.length < n; r++) for (let c = 0; c < cols && out.length < n; c++) { const x = x0 + c * dx, y = y0 + r * dy;
      if (inR(x, y) && venueFree(W, x, y, 0.15)) out.push([x, y, h]); }
    return out; },
  tlum(W, R, P, o, kontekst) {   // a crowd: o.n people round the place (or the race's start) o.r0–o.r1 b out, each facing its middle
    const C = kontekst.at || P, out = []; for (let t = 0; t < o.n * 6 && out.length < o.n; t++) { const a = R() * Math.PI * 2, rr = (o.r0 || 1.4) + R() * ((o.r1 || 3.5) - (o.r0 || 1.4));
      const x = C.x + Math.cos(a) * rr, y = C.y + Math.sin(a) * rr; if (venueFree(W, x, y, 0.12) && !out.some((q) => Math.hypot(q[0] - x, q[1] - y) < 0.3))
        out.push([x, y, Math.atan2(C.x - x, C.y - y) / D2R]); }
    return out; },
  stragan(W, R, P, o, kontekst) {   // a market row: o.side 0 — the crates along it, 1 — the sellers behind, −1 — the buyers in front; the row's middle the first
    // clear one in rings of 0.6 b round the place (out to 6 b, eight ways), shared by the groups (and the crowd round it: kontekst.at)
    if (!kontekst.so) { const al = R() < 0.5 ? 1 : 0, k0 = Math.floor(R() * 8), u = al ? [1, 0] : [0, 1], nv = [-u[1], u[0]], row = (x, y, v, n, m) => [...Array(n)].every((_, k) => {
      const t = (k - (n - 1) / 2) * 0.5; return venueFree(W, x + u[0] * t + nv[0] * v, y + u[1] * t + nv[1] * v, m); });
      kontekst.so = { x: P.x, y: P.y, u, nv, no: true };
      for (let r = 0; r <= 6 && kontekst.so.no; r += 0.6) for (let k = 0; k < (r ? 8 : 1); k++) { const a = (k0 + k) * Math.PI / 4, x = P.x + Math.cos(a) * r, y = P.y + Math.sin(a) * r;
        if (row(x, y, 0, 3, 0.25) && row(x, y, 0.45, 3, 0.12) && row(x, y, -0.45, 3, 0.12)) { kontekst.so = { x, y, u, nv }; kontekst.at = { x, y }; break; } } }
    const { x: X, y: Y, u, nv } = kontekst.so, v = (o.side || 0) * 0.45, out = []; if (kontekst.so.no) return out;
    for (let k = 0; k < o.n; k++) { const t = (k - (o.n - 1) / 2) * 0.5, x = X + u[0] * t + nv[0] * v, y = Y + u[1] * t + nv[1] * v;
      if (venueFree(W, x, y, o.side ? 0.12 : 0.25)) out.push([x, y, Math.atan2(-nv[0] * (o.side || 1), -nv[1] * (o.side || 1)) / D2R]); }
    return out; },
  linia_startu(W, R, P, o, kontekst) {   // a street race's grid: two abreast across the street at its start, rows 1.6 b back, facing the finish
    kontekst.at = P; kontekst.fin = P.fin; const h = DIRS[P.d][2], out = []; for (let k = 0; k < o.n; k++) { const row = Math.floor(k / 2), lat = (k % 2 ? 1 : -1) * P.w / 4;
      const x = P.hz ? P.x - P.s * row * 1.6 : P.x + lat, y = P.hz ? P.y + lat : P.y - P.s * row * 1.6; if (venueFree(W, x, y, 0.3, true)) out.push([x, y, h]); }
    return out; },
  pobocze(W, R, P, o, kontekst) {   // the race's spectators on both kerbs by the start, facing the street
    const C = kontekst.at || P, out = []; for (let k = 0; k < o.n * 3 && out.length < o.n; k++) { const side = k % 2 ? 1 : -1, t = (Math.floor(k / 2) % 8 - 3.5) * 0.7, lat = side * (C.w / 2 + 0.45);
      const x = C.hz ? C.x + t : C.x + lat, y = C.hz ? C.y + lat : C.y + t; if (venueFree(W, x, y, 0.12)) out.push([x, y, C.hz ? (side > 0 ? 180 : 0) : (side > 0 ? 270 : 90)]); }
    return out; },
  kolumna(W, R, P, o, kontekst) {   // a column of an object definition along the pavements to a place 30–70 b away: the positions objColumn will give them
    const D = OBJDEF.CAT[o.def], T = VENUE.places(o.do || ['parki', 'trawniki']).filter((q) => { const d = Math.hypot(q.x - P.x, q.y - P.y); return d >= 30 && d <= 70; });
    if (!T.length) return []; const t0 = Math.floor(R() * T.length);
    for (let i = 0; i < Math.min(6, T.length); i++) { const Q = T[(t0 + i) % T.length], pts = MAPCAP.city && typeof pavePath === 'function' ? pavePath(P.x, P.y, Q.x, Q.y) : [[P.x, P.y], [Q.x, Q.y]];
      const Rt = objRoute(pts, (o.n - 1) * D.zachowanie.odstep + 0.4); if (!Rt) continue; const p2 = Rt[0], L = [0];
      for (let j = 1; j < p2.length; j++) L.push(L[j - 1] + Math.hypot(p2[j][0] - p2[j - 1][0], p2[j][1] - p2[j - 1][1]));
      const span = Math.min((o.n - 1) * D.zachowanie.odstep * 1.2, L[L.length - 1] * 0.5, Rt[1]), out = [];
      for (let k = 0; k < o.n; k++) { const s = o.n > 1 ? span * (1 - k / (o.n - 1)) : 0; let j = 1; while (j < p2.length - 1 && L[j] < s) j++;
        const a = p2[j - 1], b = p2[j], f = (s - L[j - 1]) / Math.max(1e-6, L[j] - L[j - 1]); out.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, 0]); }
      kontekst.path = pts; return out; }
    return []; } });
// ---- the plan (pure: reads W, writes nothing) and the start
function venueRules(d) { return typeof d.rules === 'string' ? VENUE.rules[d.rules] || {} : d.rules; }
const venueLive = (W) => (W.venues ? W.venues.list.filter((I) => I.st !== 'done') : []);
const venueOf = (W, n) => (W.venues ? W.venues.list.find((I) => I.n === n) || null : null);
function venueNeed(d) { const o = { ludzie: 0, auta: 0, rzeczy: 0 };   // what the definition takes of the pool's budget
  for (const g of d.objects || []) { const k = venueKind(g.def); if (k === 'pieszy' || k === 'obj') o.ludzie += g.n; else if (k === 'auto') o.auta += g.n; else if (k === 'rzecz') o.rzeczy += g.n; }
  return o; }
function venueCheck(W, id) {   // can definition id start now (the budget of the pool „sceny”, one of each at a time)? → null or the reason
  const d = VENUE.defs[id]; if (!d || typeof d.rules === 'string') return 'nieznane miejsce'; const B = LIFE.P.sceny.budget, L = venueLive(W), nd = venueNeed(d);
  if (L.length >= B.miejsca) return 'za dużo miejsc naraz'; if (L.some((I) => I.def === id)) return 'już trwa';
  for (const k of ['ludzie', 'auta', 'rzeczy']) if (L.reduce((s, I) => s + venueNeed(VENUE.defs[I.def])[k], 0) + nd[k] > B[k]) return 'brak budżetu: ' + k;
  for (const g of d.objects || []) if (!venueKind(g.def)) return 'nieznany obiekt: ' + g.def;
  return null; }
function venueLayout(W, d, P, R) {   // every group's spots at place P → { sp, path, fin, at } or null (a group below its minimum: o.min, else 60 %)
  const kontekst = {}, sp = []; let path = null;
  for (const [g, o] of (d.objects || []).entries()) { const put = VENUE.put[o.place]; if (!put) return null; const S = put(W, R, P, o, kontekst);
    if (S.length < (o.min ?? Math.ceil(o.n * 0.6))) return null; if (venueKind(o.def) === 'obj') path = kontekst.path;
    for (const [x, y, h] of S) sp.push([Math.round(x * 1000) / 1000, Math.round(y * 1000) / 1000, Math.round(h), g]); }
  return { sp, path, fin: kontekst.fin || null }; }
function venuePlan(W, id, seed, at) {   // the place and its spots for definition id → plan or the reason (pick 'poza_kadrem': every spot unseen — NEAR.out only)
  const d = VENUE.defs[id]; let k = 0; const R = () => u01(h32(RND.VENUE, seed | 0, ++k)), B = LIFE.P.sceny.born;
  const L0 = at ? [at] : VENUE.places(d.area.from); if (!L0.length) return 'brak miejsca na tej planszy';
  const far = (q) => (W.players.length ? NEAR.of(W, q.x, q.y).d : B[0]);
  const key = (dd) => (dd <= B[1] ? Math.abs(dd - VENUE.aim) : 1e3 + dd);   // (in the band: nearest VENUE.aim b first; past it: the nearest — a far field still)
  const L = L0.map((q, i) => [q, far(q), i]).filter(([, dd]) => at || dd >= B[0]).sort((a, b) => key(a[1]) - key(b[1]) || a[2] - b[2]);
  for (const [P] of L.slice(0, VENUE.tries)) { const S = venueLayout(W, d, P, R); if (!S || !S.sp.length) continue;
    if (d.area.pick !== 'dana' && !S.sp.every(([x, y]) => NEAR.out(W, x, y, 1))) continue;
    const r = Math.max(2, ...S.sp.map(([x, y]) => Math.hypot(x - P.x, y - P.y))); return { ...S, x: P.x, y: P.y, r: Math.min(24, Math.ceil(r)), name: P.name || '' }; }
  return 'brak miejsca poza kadrem'; }
function venueStart(W, id, o = {}) {   // definition id now (o: seed, by, pod — the poll, at — a place given): → the instance or the reason; nothing made on a refusal
  const no = venueCheck(W, id); if (no) return no; const d = VENUE.defs[id], seed = o.seed ?? h32(RND.VENUE, W.seed | 0, W.cycle), Pl = venuePlan(W, id, seed, o.at);
  if (typeof Pl === 'string') return Pl; const S = W.venues || (W.venues = { n: 0, list: [] }), c = W.cycle;
  const I = { n: ++S.n, def: id, seed, x: Pl.x, y: Pl.y, r: Pl.r, name: Pl.name, t0: c, end: c + d.ttl, st: 'on', why: null, mat: false, by: o.by || null, pod: o.pod || 0,
    sp: Pl.sp, dead: [], fin: Pl.fin, won: null, col: null };
  S.list.push(I); const Ru = venueRules(d);
  const ci = (d.objects || []).findIndex((g) => venueKind(g.def) === 'obj');   // a column: born now, along its way (out of everyone's frame: the plan checked it)
  if (ci >= 0) { const g = d.objects[ci], cid = objColumn(W, OBJDEF.CAT[g.def], Pl.path, g.n, d.ttl, 'v' + I.n);
    if (typeof cid === 'number') { I.col = cid; for (const p of W.peds) if (p.oc === cid) p.ven = I.n; } }
  if (Ru.start) Ru.start(W, I, d); if (W.players.length && NEAR.of(W, I.x, I.y).d <= LIFE.P.sceny.ring[0]) venueMat(W, I);
  return I; }
// ---- its things in the world: born near a player, gone far from all, tidied after the end
function venueMat(W, I) {   // the spots' people, cars and props (not the dead, not those taken), each tagged ven = I.n
  const d = VENUE.defs[I.def], G = d.objects || [], c = W.cycle;
  I.sp.forEach(([x, y, h, g], k) => { if (I.dead.includes(k)) return; const o = G[g], K = venueKind(o.def);
    if (K === 'pieszy') { const p = newPed(W, x, y, 'crewman'); Object.assign(p, { crew: 'crewman', ven: I.n, vk: k, h, walking: false }); if (o.cols) p.col = o.cols[k % o.cols.length]; }
    else if (K === 'auto') W.veh.push({ id: o.def, t: VT[o.def], st: { v: 0, heading: h, phi: h, delta: 0, yaw: 0, spin: 0, x, y, w: 0 }, dmg: 0, state: 'ok',
      uid: VENUE.uid + (I.n * 128 + k) * 4 + (I.nmat || 0) % 4, ven: I.n, vk: k, fireT: 0 });
    else if (K === 'rzecz') { const q = addProp(W, o.def, x, y, h); q.ven = I.n; q.vk = k; } });
  I.mat = true; I.nmat = (I.nmat || 0) + 1; I.matC = c; }
function venueTagged(W, n) {   // everything in the world tagged with place n: { peds, veh, props }
  return { peds: W.peds.filter((p) => p.ven === n), veh: W.veh.filter((V) => V.ven === n), props: (W.props || []).filter((q) => q.ven === n && !q.gone) }; }
const venueMine = (W, V) => W.players.some((Q) => Q.car === V || (Q.entering && Q.entering.V === V));
function venueTally(W, I) {   // the spots lost for good: a person dead or carried off, a car taken by a player or wrecked, a prop smashed
  const T = venueTagged(W, I.n), lose = (k) => { if (k != null && !I.dead.includes(k)) I.dead.push(k); };
  for (const p of T.peds) if (p.mode === 'dead' || p.mode === 'carried' || p.mode === 'burning') lose(p.vk);
  for (const V of T.veh) if (venueMine(W, V) || V.state === 'wreck') lose(V.vk);
  for (const q of W.props || []) if (q.ven === I.n && q.gone) { lose(q.vk); q.ven = null; } }
function venueUnmat(W, I) {   // far from every player, unseen: the living go, the cars not taken go, the props go (the dead stay — the field of them)
  const T = venueTagged(W, I.n);
  for (const p of T.peds) if (p.mode !== 'dead' && p.mode !== 'carried' && p.oc == null) request(W, p, 'gone');
  vehRemove(W, W.veh.filter((V) => V.ven === I.n && !venueMine(W, V)), 'venue'); for (const q of T.props) q.gone = true; I.mat = false; }
const venueSeen = (W, I) => { const T = venueTagged(W, I.n); return [...T.peds, ...T.props].some((q) => !NEAR.out(W, q.x, q.y, 1)) || T.veh.some((V) => !NEAR.out(W, V.st.x, V.st.y, 1)); };
const venueOut = (W, I) => I.sp.every(([x, y, , g], k) => I.dead.includes(k) || venueKind(VENUE.defs[I.def].objects[g].def) === 'obj' || NEAR.out(W, x, y, 1));
function venueFreePed(W, p) { p.crew = null; if (p.mode === 'crewman' || p.mode === 'brawl') { p.brawlAt = null; reroute(p); } }   // a passer-by again (still tagged: the frame tidies him)
function venueEnd(W, I, why) {   // the end: its rules' own end, the people walk off; the frame tidies from now on
  if (I.st !== 'on') return; I.st = 'end'; I.why = why; I.c1 = W.cycle; const d = VENUE.defs[I.def], Ru = venueRules(d); if (Ru.end) Ru.end(W, I, d, why);
  for (const p of venueTagged(W, I.n).peds) if (p.oc == null) venueFreePed(W, p);
  if (I.col != null && W.objs) { const C = W.objs.cols.find((q) => q.id === I.col); if (C) C.end = Math.min(C.end, W.cycle); } }
function venueTidy(W, I, hard) {   // after the end: whatever of it is out of everyone's frame goes (hard: all of it) → nothing left: done
  const T = venueTagged(W, I.n), gone = (x, y) => hard || NEAR.out(W, x, y, VENUE.edge);
  for (const p of T.peds) { if (p.mode === 'carried') { p.ven = null; continue; } if (gone(p.x, p.y)) { request(W, p, 'gone'); p.ven = null; } }
  for (const V of W.veh) if (V.ven === I.n && venueMine(W, V)) V.ven = null;   // (a car a player took is his: kept, untagged)
  vehRemove(W, W.veh.filter((V) => V.ven === I.n && gone(V.st.x, V.st.y)), 'venue');
  for (const q of T.props) if (gone(q.x, q.y)) { q.gone = true; q.ven = null; }
  const L = venueTagged(W, I.n), Rt = venueRules(VENUE.defs[I.def]), own = Rt.tidy ? Rt.tidy(W, I, hard) : true;   // (v285g, D3013: a rule's own things too —
  if (own && !L.peds.length && !L.veh.length && !L.props.length) { I.st = 'done'; I.mat = false; } }   // scen5.js's pigs; true: nothing of its own left)
function venueStop(W, n, why = 'stop') { const I = venueOf(W, n); if (!I || I.st !== 'on') return 'nie trwa'; venueEnd(W, I, why); return null; }
function stepVenues(W) {   // sim.js tick (F7, after the people): each place — its rules' step, born or gone by the ring, its end, its tidying
  const S = W.venues; if (!S || S.guest) return; const c = W.cycle, B = LIFE.P.sceny.ring;
  for (const I of S.list) { if (I.st === 'done') continue; venueTally(W, I);
    if (I.st === 'on') { if (c >= I.end) { venueEnd(W, I, 'czas'); continue; } const d = VENUE.defs[I.def], Ru = venueRules(d), nd = W.players.length ? NEAR.of(W, I.x, I.y).d : 1e9;
      if (!I.mat && nd <= B[0] && venueOut(W, I)) venueMat(W, I); else if (I.mat && nd > B[1] && !venueSeen(W, I)) venueUnmat(W, I);
      if (Ru.tick) Ru.tick(W, I, d); continue; }
    venueTidy(W, I, c - I.c1 >= VENUE.grace); }
  if (S.list.length > VENUE.keep) S.list = S.list.filter((I, i) => I.st !== 'done' || i >= S.list.length - VENUE.keep); }
function stepVenuePed(W, p) {   // cement.js stepCrewPed: one of a place's people walks to his spot and stands (anim kopie: bends to the hoe now and then)
  if (p.tryb != null && typeof trybPed === 'function' && trybPed(W, p)) return true;   // M6 (ztryb, D623): a mode's hunter — the mode moves him (tryb_lowcy.js)
  const I = venueOf(W, p.ven), s = I && I.st === 'on' && I.mat ? I.sp[p.vk] : null; if (!s) { venueFreePed(W, p); return true; }
  const o = (VENUE.defs[I.def].objects || [])[s[3]] || {}, d = steer(W, p, s[0], s[1], CROWD.walk * 0.9, 0.05, false);
  if (d < 0.08) { p.h = s[2]; p.walking = VENUE.anim[o.anim] ? VENUE.anim[o.anim](W, p) : false; } return true; }   // (v285g, D3013: the anims a table — scen5.js, mg_tasma.js)
function venuePay(W, I, P, why) {   // the place's reward (rules.nagroda) to player P, once per place and player
  const d = VENUE.defs[I.def], N = venueRules(d).nagroda; if (!N || !P) return false; I.paid = I.paid || []; if (I.paid.includes(P.id)) return false;
  I.paid.push(P.id); if (N.pkt) P.score = (P.score || 0) + N.pkt; event(W, 'door', `${why || d.show.legenda}: +${N.pkt || 0} pkt`, P.id); return true; }
// ---- the network: a guest's copy of the live places (their marks on his maps; their people, cars and props come in his frame as everyone's)
const VENST = ['on', 'end', 'done'], r1 = (v) => Math.round(v * 10) / 10;
const venueNetDef = (x) => (Array.isArray(x) ? (typeof genAccept === 'function' ? VENUE.defs[genAccept(x)] : null) : VENUE.list[x]) || null;   // Z321 (D466): a generated
// definition comes as its steps (gen.js genAccept checks them again), the catalog's and the calendar's by their index
function venueApply(W, d) { if (!Array.isArray(d)) return; W.venues = { n: 0, guest: true, list: d.filter((r) => Array.isArray(r) && venueNetDef(r[1])).map((r) => ({ n: r[0],
  def: venueNetDef(r[1]).id, x: +r[2] || 0, y: +r[3] || 0, r: r[4] | 0, t0: r[5] | 0, end: r[6] | 0, st: VENST[r[7]] || 'on', fin: r[8] != null ? [+r[8], +r[9]] : null, sp: [], dead: [] })) }; }
NETF.add({ key: 'vn', at: 'shared', on: (W) => !!W.venues && !W.venues.guest, always: true,   // D385: the live places — id, definition, place, radius, times, state, the race's finish
  of: (W) => venueLive(W).map((I) => [I.n, VENUE.defs[I.def].net || VENUE.list.indexOf(VENUE.defs[I.def]), r1(I.x), r1(I.y), I.r, I.t0, I.end, VENST.indexOf(I.st), I.fin ? r1(I.fin[0]) : null,
    I.fin ? r1(I.fin[1]) : null]), sig: (out) => JSON.stringify(out.map((r) => [r[0], r[7]])), apply: venueApply });
