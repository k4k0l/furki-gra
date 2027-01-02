// @furki rank=1382 core
// @furki export=OFERTA,OFERTAROWS,ofSpots,ofSlot,ofSeat,stepOferta,ofertaStats,ofLawka,ofBusAt,ofBusFor,ofStoi
// @furki switch=OFERTA url=oferta default=on z=Z124 d=D2900,D2901,D2902 v=v285 — OFERTA=0: nikt nie kupuje w kiosku ani nie dzwoni z budki, na przystanku wszyscy stoją,
// @furki switch=OFERTA — i przystanków PRZYST (jak v284)
// @furki switch=PRZYST url=przystanki default=off z=Z124 d=D2900,D2906 v=v285 — PRZYST=1: na zatoce dwa nowe przystanki — Hotelowa tuż przy starcie i Aleja przy stadionie (wyłączone: zport_cost ×1,06–1,08 przy starcie po D2907, limit ×1,05 — D2913)
// furki — Z124 (MANIFEST-AI §4.4 „obiekty z ofertą”, AI-P4 „piesi bez celów wyglądają na błądzących”; v285a, D2900–D2902, OWN). A thing on the
// pavement offers people something to do; its row of OFERTAROWS says what (the mechanic is one, its cases are data):
//   fixed  — the kind of FIXED that offers it (street_props.js cityBooths: the board's kiosks and phone booths);
//   slots  — how many at once (the first at the window, the rest queue behind him, OFERTA.gap apart, and move up when he goes);
//   dwell  — [min, max] steps at the window; p — the chance a calm passer-by within OFERTA.look b takes it at a look (every OFERTA.every steps);
//   co     — what he does there (the view's word: view_oferta.js — a paper, cigarettes, a scratch card; the receiver at his ear in a booth);
//   cool   — steps before the same person takes an offer again.
// The spot: the middle of the face of the thing that looks to the nearest street (a clear pavement point OFERTA.off b out, its queue further out),
// laid out once for the board (static: the same on every machine). Only near a human player (OFERTA.near b) — the offer is for eyes, nobody's
// elsewhere. A shot or a blast within its reach breaks it: the one at the window runs (panic — oslona.js takes him to a gateway).
// The bus stop's bench (D2902): of the people waiting at a stop (crowd.js 'busWait') the two who wait longest sit on the shelter's bench
// (p.lawka: its seat; ludzie.js postawaOf draws them sitting), the rest stand as before.
// Draws: peds_react.js hash3 of the place and the step only — never W.R / W.pR. Cost: every OFERTA.every steps a look at the spots near a player
// (≤ a few) over the people; nothing while no player is near one.
const OFERTA = { on: !!MAPCAP.city && BRON.on && CITYSW('oferta', typeof FURKI_OFERTA !== 'undefined' ? FURKI_OFERTA : true), every: 10, look: 3.2, near: 26, off: 0.22,
  gap: 0.34, arrive: 0.08, walk: 0.055, lost: 500, queue: 900, fresh: 4, bench: [1.0, 0.27], seats: 2, stoi: 4 };
const OFERTAROWS = {
  kiosk: { fixed: 'kiosk', slots: 3, dwell: [70, 170], p: 0.5, cool: 2400, co: ['gazeta', 'fajki', 'zdrapka', 'bilet'], opis: 'kupuje w kiosku: gazetę, fajki, zdrapkę, bilet' },
  budka: { fixed: 'booth', slots: 2, dwell: [160, 360], p: 0.3, cool: 3600, co: ['telefon'], opis: 'dzwoni z budki telefonicznej, słuchawka przy uchu' } };
const OFN = { kiosk: 0, budka: 0, done: 0, broke: 0, lawka: 0 };
let OFSPOTS = null;
const ofFree = (x, y) => !inWater(x, y) && !krawezNa(x, y) && !fixedNear(x - 0.12, y - 0.12, x + 0.12, y + 0.12).some((F) => F.kind !== 'tree'
  && x > F.x0 - 0.12 && x < F.x1 + 0.12 && y > F.y0 - 0.12 && y < F.y1 + 0.12);
const ofStreet = (x, y) => { let e = Infinity; for (const Q of typeof CITYRUNS !== 'undefined' ? CITYRUNS : []) { const at = Q.hz ? x : y; if (at < Q.a - 2 || at > Q.b + 2) continue;
  e = Math.min(e, Math.abs((Q.hz ? y : x) - Q.c)); } return e; };   // how far the nearest street's middle line
function ofSpots() {   // → [{ i, k (its row), F, x, y, nx, ny }]: each offering thing's window and the way its queue runs (laid out once)
  if (OFSPOTS) return OFSPOTS; OFSPOTS = []; if (!OFERTA.on) return OFSPOTS;
  for (const k of Object.keys(OFERTAROWS)) { const R = OFERTAROWS[k];
    for (const F of FIXED) { if (F.kind !== R.fixed || F.mil) continue;   // (D3117: the base's sentry box is a booth too — not a phone)
    const cx = (F.x0 + F.x1) / 2, cy = (F.y0 + F.y1) / 2; let best = null;
      for (const [nx, ny] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const h = nx ? (F.x1 - F.x0) / 2 : (F.y1 - F.y0) / 2, pt = (q) => [cx + nx * (h + OFERTA.off + q * OFERTA.gap), cy + ny * (h + OFERTA.off + q * OFERTA.gap)];
        let ok = true; for (let q = 0; q < R.slots; q++) if (!ofFree(...pt(q))) { ok = false; break; } if (!ok) continue;
        const [x, y] = pt(0), e = ofStreet(x, y); if (!best || e < best.e) best = { e, x, y, nx, ny, h }; }
      if (best) OFSPOTS.push({ i: OFSPOTS.length, k, F, x: best.x, y: best.y, nx: best.nx, ny: best.ny, fx: cx, fy: cy }); } }
  return OFSPOTS; }
const ofSlot = (S, q) => [S.x + S.nx * q * OFERTA.gap, S.y + S.ny * q * OFERTA.gap];
const ofCalm = (W, p) => p.mode === 'walk' && !p.of && !p.fala && !p.dog && !p.scoot && !oslRole(p) && !p.kier && !p.mate && !(p.ofNo > W.cycle)
  && !(typeof NIEP === 'object' && NIEP.on && niepAt(W, p.x, p.y) >= NIEP.hot);   // (an uneasy street: nobody stops — niepokoj.js)
function ofHumans(W) { const out = []; for (const P of W.players) { if (P.bot || P.dead) continue; const q = P.foot || (P.car && P.car.st); if (q) out.push(q); } return out; }
function stepOferta(W) {   // sim.js tick (F7, after the fear wave): who takes an offer near a player; the stop's bench
  if (!OFERTA.on || taktC(W, 'oferta') % OFERTA.every) return; const H = ofHumans(W); if (!H.length) return; ofLawka(W);
  const S = ofSpots(), c = W.cycle; let taken = null;
  for (const s of S) { if (!H.some((q) => Math.abs(q.x - s.x) < OFERTA.near && Math.abs(q.y - s.y) < OFERTA.near)) continue; const R = OFERTAROWS[s.k];
    if (!taken) { taken = new Map(); for (const p of W.peds) if (p.of) taken.set(p.of.i, (taken.get(p.of.i) || 0) + 1); }
    const n = taken.get(s.i) || 0; if (n >= R.slots || hash3(s.x, s.y, c) >= R.p) continue;
    let who = null, bd = OFERTA.look;
    for (const p of W.peds) { const d = Math.hypot(p.x - s.x, p.y - s.y); if (d < bd && ofCalm(W, p)) { bd = d; who = p; } }   // (v283perfB: the place first — both pure)
    if (!who || !request(W, who, 'oferta')) continue;
    const t = R.dwell[0] + Math.floor(hash3(who.y, who.x, c + 3) * (R.dwell[1] - R.dwell[0] + 1)), co = R.co[Math.floor(hash3(who.x, s.y, c + 5) * R.co.length)];
    who.of = { i: s.i, q: n, t, at: false, go: 0, wait: 0, co }; who.walking = true; taken.set(s.i, n + 1); OFN[s.k]++; } }
function ofBreak(W, p) {   // a shot or a blast within its reach: off the window, running (oslona.js decides where)
  if (W.cycle % OFERTA.fresh) return null;
  return (W.stim || []).find((q) => (q.k === 'shot' || q.k === 'boom') && W.cycle - q.c <= OFERTA.fresh && Math.hypot(q.x - p.x, q.y - p.y) <= q.r) || null; }
function ofStep(W, p) {   // PEDMODE.oferta: to his place in the queue, up to the window, his time there, off on his walk
  const o = p.of, S = o && ofSpots()[o.i]; if (!S || (taktC(W, 'oferta') % OFERTA.every === 0 && !FIXED.includes(S.F))) { p.of = null; reroute(p); return true; }   // (its thing gone)
  const q = ofBreak(W, p); if (q) { p.of = null; OFN.broke++; request(W, p, 'panic'); p.from = [q.x, q.y]; p.timer = REACT2.panicT; p.walking = true; return true; }
  if (o.q > 0 && !W.peds.some((r) => r !== p && r.of && r.of.i === o.i && r.of.q === o.q - 1)) { o.q--; o.at = false; }   // the one before him went: he moves up
  const [tx, ty] = ofSlot(S, o.q), d = Math.hypot(tx - p.x, ty - p.y);
  if (d > OFERTA.arrive) { if (++o.go > OFERTA.lost) { p.of = null; reroute(p); return true; }   // (never got there: off he goes)
    runTo(p, tx, ty, Math.min(p.pace || OFERTA.walk, OFERTA.walk)); [p.x, p.y] = pushOutFixed(p.x, p.y, 0.09); p.walking = true; o.at = false; return true; }
  p.x = tx; p.y = ty; p.walking = false; p.vx = p.vy = 0; p.h = Math.atan2(S.fx - p.x, S.fy - p.y) / D2R; o.at = true;
  if (o.q > 0) { if (++o.wait > OFERTA.queue) { p.of = null; reroute(p); } return true; }   // (queueing; tired of it: off)
  if (--o.t <= 0) { const R = OFERTAROWS[S.k]; p.of = null; p.ofNo = W.cycle + R.cool; OFN.done++; reroute(p); }
  return true; }
function ofLawka(W) {   // D2902: at each stop the two waiting longest sit on the shelter's bench (p.lawka — its seat), the rest stand
  if (!W.stops || !W.stops.length) return; const by = new Map();
  for (const p of W.peds) { if (p.mode !== 'busWait') { if (p.lawka != null || p.ofSiad) { p.lawka = null; p.ofSiad = false; } continue; } if (!by.has(p.stop)) by.set(p.stop, []); by.get(p.stop).push(p); }
  for (const [id, L] of by) { const s = W.stops[id]; if (!s || s.pks) { for (const p of L) p.lawka = null; continue; }
    L.sort((a, b) => (b.waitT || 0) - (a.waitT || 0) || (a.pid || 0) - (b.pid || 0));
    L.forEach((p, k) => { const was = p.lawka; p.lawka = k < OFERTA.seats ? k : null; if (p.lawka != null && was == null) OFN.lawka++; }); } }
function ofSeat(s, k) {   // crowd.js stepCrowdPed: the bench's seat k of stop s — inside its shelter (view_actors.js: OFERTA.bench[0] b off the lane, the shelter's back
  // on the kerb side), OFERTA.bench[1] b either side of its middle
  const t = k ? 1 : -1, b = OFERTA.bench; return [s.x + s.nx * b[0] + s.ny * b[1] * t, s.y + s.ny * b[0] + s.nx * b[1] * t]; }
if (OFERTA.on && typeof PEDMODE === 'object') { PEDMODE.oferta = ofStep; MODECLASS.oferta = 1; SCARED.add('oferta');
  if (typeof FALAOK === 'object') FALAOK.add('oferta'); if (typeof PAMSOK === 'object') PAMSOK.add('oferta'); }
// D2907 (Z124, v285a, OWN — PRZYST's cost, D2906): the people waiting at a stop are cheap standing actors. One who stands still at his spot
// (crowd.js: his last step moved him nowhere — at his spot, settled behind someone standing in his way, or seated on the bench: p.ofSt)
// looks round (the bus at his stop, the one pulling in — peds_pace.js busHurry, the people near, the walls: crowd.js steer) only every
// OFERTA.stoi-th step (by his number); between his looks he just stands, his patience running. A bus at his stop or a push from a newcomer
// (the newcomer steps aside himself) is seen on his next look. The buses are looked for once a step (OFSB, kept outside the world), not over
// every car for every person.
const OFSB = { W: null, c: -1, b: [] };
function ofSB(W) { if (OFSB.W === W && OFSB.c === W.cycle) return OFSB.b; OFSB.W = W; OFSB.c = W.cycle; const b = OFSB.b; b.length = 0;
  for (const V of W.veh) if (V.t.bus && V.ai) b.push(V); return b; }   // (the buses with a driver, in W.veh's order: only a bus stands at a stop — crowd.js busAtStop)
const ofBusAt = (W, id) => { for (const V of ofSB(W)) if (V.ai.dwell > 0 && V.ai.atStop === id) return V; return null; };   // (as W.veh.find: the first)
const ofBusFor = (W, s) => ofSB(W).some((V) => busFor(V, s));   // (as W.veh.some: busFor is false for any but a bus)
const ofStoi = (W, p) => !!p.ofSt && !p.run && p.waitT > OFERTA.stoi && (W.cycle + (p.pid | 0)) % OFERTA.stoi !== 0;   // (standing still or seated: between his looks)
const ofertaStats = () => ({ ...OFN });
