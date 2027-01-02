// @furki rank=1369 core
// @furki export=OSL,oslDoors,oslPanic,oslCower,oslStats
// @furki switch=OSL url=oslona default=on z=Z124 d=D2100,D2101 v=v276 — OSL=0: w panice biegną prosto od zagrożenia, przez jezdnię, nikt się nie chowa (jak v275)
// furki — Z124 (MANIFEST-AI §4.3 pt 5 „pola ucieczki na grafie … pola do schronienia: bramy”, §4.13 „ludzie chowają się w bramach i za autami”; v276b,
// D2100–D2101, OWN). A person in panic (peds_react.js stepPanic: a blast, the fear wave of fala_strachu.js, the shooter's memory, …) on a town board
//   — a plain passer-by only (v276h, D2163: no cop, crew on duty, paramedic, chased thief, driver, soldier — they run as in v275; oslRole):
//   right next to the threat (under OSL.close b from p.from) he runs straight away from it, as before; past that he decides once (p.osl):
//   cover (D2100) — with chance OSL.p, the nearest of: a gateway or a stairwell door of a building (oslDoors: the doors view_doors.js draws on a
//     tenement's or a block's street walls — the same spacing and seed, the wall's edges and the shop's awning kept off; not its every exclusion)
//     within OSL.r b, the threat not in front of it (off its wall's normal by more than OSL.cone) — or the far side of a car standing still
//     (|v| < OSL.still; not burning, not a boat or a bike, nobody's player in it, not the blast's own car) within OSL.r b, the spot not on a
//     carriageway; the spot further from the threat than he is (he never runs towards it), at most OSL.slots people a spot, a clear line to it.
//     He runs there, crouches (mode 'cower', the pose 'kuca') facing the wall or the car for OSL.hold steps — longer while shots or blasts still
//     sound within their reach — and gets up to what he did before (modes.js modeBack) or his walk; the car drives off or catches fire: up and off.
//   no cover — along the pavement (D2101): on his block's ring (world.js ringOf, the pavement's middle line) to the corner further from the
//     threat, corner to corner, over a street only at a corner (CITYCROSS — the walkers' crossings) when that takes him further away and no car
//     moves within OSL.carSee b of the crossing; never straight over the carriageway into traffic. Off any pavement (a square, a park): straight
//     as before.
// Cost: the decision once a panic (fixedNear's grid for the buildings, their doors laid out once and kept — static; one look over the cars), each
// step a run to one point; a crouching one looks at the bus (≤ 64 records) every OSL.every steps. Choices by peds_react.js hash3, never a random
// stream. The first time someone near you takes cover, one line to you: „ludzie chowają się …” (once per OSL.tell steps).
const OSL = { on: !!MAPCAP.city && BRON.on && CITYSW('oslona', typeof FURKI_OSL !== 'undefined' ? FURKI_OSL : true), close: 2.5, p: 0.8, r: 4.2, cone: 55, still: 0.02, slots: 2,
  gap: 0.3, carGap: 0.6, door: 0.14, hold: [160, 320], every: 10, quiet: 40, moved: 0.3, boomCar: 2.2, carSee: 4, pave: 0.6, arrive: 0.12, tell: 3600, near: 12,
  facades: new Set(['brick', 'balcony', 'panel']), seed: 0xd005, stair: [3.4, 4.6], hw: 0.38, edge: 0.2, reach: 6, road: 0.4 };
const OSLN = { brama: 0, auto: 0, chodnik: 0, prosto: 0, cower: 0, up: 0, bolt: 0, cross: 0 };
const OSLDOORS = new WeakMap();   // building → its doors' spots [{ x, y, nx, ny }] (static: the same on every machine)
const oslRun = (x, y, hz) => typeof CITYRUNS !== 'undefined' && CITYRUNS.some((R) => R.hz === hz && Math.abs((hz ? y : x) - R.c) < R.w / 2 && (hz ? x : y) >= R.a && (hz ? x : y) <= R.b);
function oslStreet(x, y, nx, ny) {   // view_doors.js doorStreet, shortened: out from the door a road or a square before a building, a wall, a fence or water
  for (let d = 0.3; d <= OSL.reach; d += 0.3) { const px = x + nx * d, py = y + ny * d; if (inWater(px, py)) return false;
    if (fixedNear(px, py, px, py).some((F) => (F.kind === 'building' || F.kind === 'wall' || F.kind === 'fence') && px > F.x0 && px < F.x1 && py > F.y0 && py < F.y1)) return false;
    if (oslRun(px, py, true) || oslRun(px, py, false)) return true;
    const l = LOTS.find((q) => px > q.x0 && px < q.x1 && py > q.y0 && py < q.y1); if (l && l.plaza) return true; if (!l && d >= OSL.road) return true; }
  return false; }
function oslDoors(F) {   // a tenement's gateways, a block's stairwell doors: as view_doors.js doorRest lays out 'brama' and 'stair' (every DOORS.stair b from the wall's middle)
  if (OSLDOORS.has(F)) return OSLDOORS.get(F); const out = []; OSLDOORS.set(F, out);
  if (F.kind !== 'building' || F.silo || F.shop || F.stop || F.house || (F.facade ? !OSL.facades.has(F.facade) : false)) return out;   // (no façade in the data: the view's
  // facadeOf gives a brick or a panel block — doors as well)
  const sp = OSL.stair[0] + (OSL.stair[1] - OSL.stair[0]) * u01(h32(OSL.seed, Math.round(F.x0 * 10), Math.round(F.y0 * 10), 1)), fe = F.front ? 'SENW'.indexOf(F.front.side) : -1;
  const aw = F.front ? ((hz) => { const a0 = (hz ? F.x0 : F.y0) + 0.25; return [a0, Math.min((hz ? F.x1 : F.y1) - 0.25, a0 + 4)]; })(F.front.side === 'S' || F.front.side === 'N') : null;
  for (let e = 0; e < 4; e++) { const [u0, u1] = e % 2 ? [F.y0, F.y1] : [F.x0, F.x1], m = (u0 + u1) / 2, K = Math.ceil((u1 - u0) / sp);
    const nx = e === 1 ? 1 : e === 3 ? -1 : 0, ny = e === 0 ? -1 : e === 2 ? 1 : 0;
    for (let k = -K; k <= K; k++) { const u = m + k * sp; if (u - OSL.hw < u0 + OSL.edge || u + OSL.hw > u1 - OSL.edge) continue;
      if (e === fe && u + OSL.hw > aw[0] - 0.1 && u - OSL.hw < aw[1] + 0.1) continue;   // (under the shop's awning: its own glazed door, no gate)
      const at = (t, d) => (e === 0 ? [t, F.y0 - d] : e === 1 ? [F.x1 + d, t] : e === 2 ? [t, F.y1 + d] : [F.x0 - d, t]);
      const bad = [u - OSL.hw, u, u + OSL.hw].some((t) => [0.06, 0.2].some((d) => { const [x, y] = at(t, d);
        return inWater(x, y) || fixedNear(x, y, x, y).some((Q) => Q !== F && Q.kind !== 'tree' && x > Q.x0 && x < Q.x1 && y > Q.y0 && y < Q.y1); }));
      const [x, y] = at(u, OSL.door); if (!bad && oslStreet(x, y, nx, ny)) out.push({ x, y, nx, ny }); } }
  return out; }
const oslKey = (x, y) => `${Math.round(x * 4)},${Math.round(y * 4)}`;
function oslTaken(W, key) { let n = 0; for (const q of W.peds) if (q.osl && q.osl.key === key && (q.mode === 'cower' || q.mode === 'panic')) n++; return n; }
function oslCover(W, p, T) {   // the nearest cover for p from the threat T = [x, y] → { k, x, y, fx, fy, V?, key } or null
  const d0 = Math.hypot(p.x - T[0], p.y - T[1]), R = OSL.r, L = [];
  for (const F of fixedNear(p.x - R, p.y - R, p.x + R, p.y + R)) { if (F.kind !== 'building' || Object.values(W.bases || {}).some((B) => B.F === F && B.door)) continue;   // (a base's: steel doors)
    for (const D of oslDoors(F)) { const dx = T[0] - D.x, dy = T[1] - D.y, dT = Math.hypot(dx, dy) || 1, dp = Math.hypot(D.x - p.x, D.y - p.y);
      if (dp > R || dT < d0 + OSL.gap || (dx * D.nx + dy * D.ny) / dT > Math.cos(OSL.cone * D2R)) continue;   // (the threat before its door: no shelter)
      L.push({ k: 'brama', x: D.x, y: D.y, fx: D.x - D.nx, fy: D.y - D.ny, dp }); } }
  if (typeof PODW === 'object' && PODW.on) podwCands(W, p, T, d0, L);   // v285a (D2908): a courtyard through its gate, a passage between slabs (podworze.js)
  for (const V of W.veh) { const s = V.st; if (Math.abs(s.x - p.x) > R + 1 || Math.abs(s.y - p.y) > R + 1) continue;
    if (Math.abs(s.v || 0) >= OSL.still || V.onFire > 0 || V.sinkT != null || V.t.boat || V.t.moto || V.t.bike || V.t.L < 0.6 || W.players.some((P) => P.car === V)) continue;
    const cx = s.x - T[0], cy = s.y - T[1], dc = Math.hypot(cx, cy) || 1; if (dc < OSL.boomCar) continue; const o = obb(V), tx = cx / dc, ty = cy / dc;
    const tr = tx * o.r[0] + ty * o.r[1], tf = tx * o.f[0] + ty * o.f[1], m = 0.28, sr = Math.sign(tr) || 1, sf = Math.sign(tf) || 1;
    const ff = Math.max(-0.6, Math.min(0.6, tf)) * o.hl;   // (along its side: the side facing away; at its end when the threat is along its axis)
    const [x, y] = Math.abs(tr) >= 0.35 ? [s.x + o.r[0] * sr * (o.hw + m) + o.f[0] * ff, s.y + o.r[1] * sr * (o.hw + m) + o.f[1] * ff]
      : [s.x + o.f[0] * sf * (o.hl + m), s.y + o.f[1] * sf * (o.hl + m)];
    const dp = Math.hypot(x - p.x, y - p.y); if (dp > R || Math.hypot(x - T[0], y - T[1]) < d0 - OSL.carGap || inWater(x, y)) continue;   // (the car between: a step
    // sideways or back to it is fine)
    const [qx, qy] = pushOutFixed(x, y, 0.09); if (Math.abs(qx - x) + Math.abs(qy - y) > 0.02 || krawezNa(x, y)) continue;   // (in a wall, or out on the carriageway: no)
    L.push({ k: 'auto', x, y, fx: s.x, fy: s.y, V, vx: s.x, vy: s.y, dp }); }
  L.sort((a, b) => (a.pref ?? a.dp) - (b.pref ?? b.dp) || a.x - b.x || a.y - b.y); let tries = 0;   // (pref: a shelter's preferred distance — podworze.js)
  for (const c of L) { if (++tries > 4) break; c.key = oslKey(c.x, c.y); if (oslTaken(W, c.key) >= OSL.slots || !stimClear(p.x, p.y, c.cx ?? c.x, c.cy ?? c.y)) continue; return c; }
  return null; }
function oslRing(W, p, T) {   // along the pavement: his block's ring from the nearest point, to the corner further from the threat → { k, l, ci, dir } or null
  const q = krawezPkt(p.x, p.y); if (!q || q.d > OSL.pave) return null; const rg = ringOf(q.l), n = rg.length, a = rg[q.e], b = rg[(q.e + 1) % n];
  const ahead = (b[0] - a[0]) * (p.x - T[0]) + (b[1] - a[1]) * (p.y - T[1]);   // v276h (D2164): the way along his edge that takes him off the threat — not the
  // corner further from it (with the threat on the edge between him and that corner he ran back past it)
  return ahead >= 0 ? { k: 'chodnik', l: q.l, ci: (q.e + 1) % n, dir: 1 } : { k: 'chodnik', l: q.l, ci: q.e, dir: -1 }; }
function oslCorner(W, o, T) {   // at a corner: on along the ring, or over the street at it when that takes him further and no car moves by it
  const rg = ringOf(o.l), n = rg.length, here = rg[o.ci], nx = (o.ci + o.dir + n) % n, back = (o.ci - o.dir + n) % n, dT = (c) => Math.hypot(c[0] - T[0], c[1] - T[1]);
  let best = { s: dT(rg[nx]), go: () => { o.ci = nx; } };
  if (dT(rg[back]) > best.s + 0.5) best = { s: dT(rg[back]), go: () => { o.dir = -o.dir; o.ci = back; } };   // (round the other way: the next corner is nearer the threat)
  const far = typeof OBCH === 'object' && OBCH.on && dT(here) > OBCH.crossR;   // v284 (D2881, osl_obejscie.js): far off the threat he keeps to his pavement
  const X = !far && typeof CITYCROSS !== 'undefined' && CITYCROSS ? (CITYCROSS.get(o.l) || [])[o.ci] || [] : [];
  for (const c of X) { const s = dT([c.tx, c.ty]); if (s <= best.s + 1 || s <= dT(here)) continue; const mx = (here[0] + c.tx) / 2, my = (here[1] + c.ty) / 2;
    if (typeof OBCH === 'object' && OBCH.on && Math.hypot(c.tx - here[0], c.ty - here[1]) > OBCH.crossL) continue;   // (v284: never over a wide avenue)
    if (W.veh.some((V) => Math.abs(V.st.v || 0) > 0.05 && Math.hypot(V.st.x - mx, V.st.y - my) < OSL.carSee)) continue;
    best = { s, go: () => { o.over = { x: c.tx, y: c.ty, l: c.l, ci: c.ci }; OSLN.cross++; } }; }
  best.go(); }
function oslTell(W, p) {   // the first hider near you: one line to you (once per OSL.tell steps)
  for (const P of W.players) { if (P.bot || P.dead) continue; const q = P.foot || (P.car && P.car.st); if (!q || Math.hypot(q.x - p.x, q.y - p.y) > OSL.near) continue;
    if (W.cycle - (P.oslTold ?? -1e9) < OSL.tell) continue; P.oslTold = W.cycle;
    event(W, 'ped', p.osl.k === 'podworze' ? 'ludzie chowają się przed strzałami: uciekają bramą na podwórze kamienicy i kucają pod ścianą'
      : p.osl.k === 'przejscie' ? 'ludzie chowają się przed strzałami: uciekają w przejście między blokami i kucają pod ścianą'
      : p.osl.k === 'auto' ? 'ludzie chowają się przed strzałami: ktoś przykucnął za autem, inni wciskają się w bramy'
      : 'ludzie chowają się przed strzałami: ktoś wcisnął się w bramę, inni kucają za autami', P.id); } }
const oslRole = (p) => !!(p.dog || p.cop || p.czar != null || p.role || p.crew || p.medic || p.unit || p.zaw || p.zawSpr || p.mil || p.driver || p.fare || p.cev   // v276h (D2163):
  || p.ven || p.busk || p.lud || p.poj2 || p.bot);   // someone with a job (a cop, a crew on duty, a paramedic, a thief a player chases, a driver, a soldier, …) runs as before —
// cover only for a plain passer-by (v276, D2160: the uncle's „strach” — they run from the person, mg_czar.js)
function oslPanic(W, p) {   // peds_react.js stepPanic: true — this step is done here; false — the old straight run
  if (!OSL.on || !p.from || oslRole(p)) return false; const T = p.from;   // (only a plain passer-by takes cover — oslRole)
  if (!p.osl || p.osl.f !== T) { if (Math.hypot(p.x - T[0], p.y - T[1]) < OSL.close) return false;   // (right by it: straight away first)
    const cv = W.cycle >= (p.oslNo ?? -1) && hash3(p.x, p.y, W.cycle + 17) < OSL.p ? oslCover(W, p, T) : null;
    p.osl = cv || oslRing(W, p, T) || { k: 'prosto' }; p.osl.f = T; p.osl.c = W.cycle; OSLN[p.osl.k]++; }
  const o = p.osl; if (o.k === 'prosto') return false; p.walking = true;
  if (o.k === 'auto' && (!W.veh.includes(o.V) || o.V.onFire > 0 || Math.hypot(o.V.st.x - o.vx, o.V.st.y - o.vy) > OSL.moved)) { p.osl = { k: 'prosto', f: T, c: W.cycle }; return false; }
  let tx, ty; if (o.k === 'chodnik') { if (o.over) { tx = o.over.x; ty = o.over.y; } else [tx, ty] = ringOf(o.l)[o.ci]; } else if (o.way && o.wi < o.way.length - 1) [tx, ty] = o.way[o.wi];
  else { tx = o.x; ty = o.y; }   // (v285a D2908: a shelter's way — its mouth, a gate's inner point, then the spot; podworze.js)
  const d = typeof UC === 'object' && UC.on ? ucRunTo(W, p, tx, ty, REACT2.panicV, o.k === 'chodnik' ? 'chodnik' : 'cel', o.k === 'chodnik' && !o.over ? o.l : null) : runTo(p, tx, ty, REACT2.panicV);   // Z492 (v281d):
  [p.x, p.y] = pushOutFixed(p.x, p.y, 0.09);   // meandering to it (ucieczka.js)
  if (d <= OSL.arrive) { if (o.way && o.wi < o.way.length - 1) o.wi++; else if (o.k === 'chodnik') { if (o.over) { o.l = o.over.l; o.ci = o.over.ci; o.over = null; } else oslCorner(W, o, T); }
    else { p.x = tx; p.y = ty; request(W, p, 'cower'); p.walking = false; p.h = Math.atan2(o.fx - p.x, o.fy - p.y) / D2R; OSLN.cower++;
      p.timer = OSL.hold[0] + Math.floor(hash3(p.y, p.x, W.cycle) * (OSL.hold[1] - OSL.hold[0] + 1)); oslTell(W, p); return true; } }
  if (--p.timer <= 0) { p.osl = null; if (!modeBack(W, p)) reroute(p); } return true; }
function oslCower(W, p) {   // PEDMODE.cower: crouched in a gateway or behind a car
  const o = p.osl; p.walking = false; p.vx = p.vy = 0;
  if (!o) { if (!modeBack(W, p)) reroute(p); return true; }
  if (o.k === 'auto' && (!W.veh.includes(o.V) || o.V.onFire > 0 || Math.hypot(o.V.st.x - o.vx, o.V.st.y - o.vy) > OSL.moved)) {   // (his car drives off or burns: up and off)
    request(W, p, 'panic'); p.timer = REACT2.panicT; p.oslNo = W.cycle + 200; p.osl = null; OSLN.bolt++; return true; }
  if (W.cycle % OSL.every === 0 && (W.stim || []).some((q) => (q.k === 'shot' || q.k === 'boom') && W.cycle - q.c <= OSL.quiet && Math.hypot(q.x - p.x, q.y - p.y) <= q.r)) {
    p.timer = Math.max(p.timer, OSL.quiet); }   // (still shooting by him: he stays down)
  if (--p.timer <= 0) { p.osl = null; OSLN.up++; if (!modeBack(W, p)) reroute(p); } return true; }
if (OSL.on && typeof PEDMODE === 'object') PEDMODE.cower = oslCower;   // (sim.js stepSpecial: PEDMODE under BRON — off, a crouching one would walk: then nobody crouches)
if (OSL.on && typeof POSTAWA === 'object' && !POSTAWA.kuca) POSTAWA.kuca = { opis: 'kuca za osłoną: na kolanach, nisko pochylony, dłonie na ziemi przed sobą',
  stawy: { biodro: [4, 8], kolano: [94, 98], ramie: [20, 26], lokiec: [6, 12] }, okres: 200, pochyl: 65 };   // v276h (D2165): low, not small — from above as long
// as a walker (zwid_widok_test: a pose's footprint ≥ 0.75 of the puppet; the old knees-up squat was 0.54)   // (off M7's table of rows: ludzie.js postawaOf reads it for 'cower')
const oslStats = () => ({ ...OSLN });   // (tests: how many chose what, crouched, got up, bolted, crossed)
