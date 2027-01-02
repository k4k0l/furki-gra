// @furki rank=872 core
// @furki export=NACZ,NACZROWS,naczArcV,stepNaczepa,naczSpoj,naczMasa,naczHitch,naczKing,naczPara,naczOf,naczKat,naczZaczep,naczOdczep,naczNowa,naczDruga
// @furki switch=NACZEPA url=naczepa default=on z=Z388 d=D740 v=v268 — NACZEPA=0: no tractor-trailer in the towns' traffic (the mix as v267) and
// @furki switch=NACZEPA — a tractor a scene puts down drives alone, its trailer never hitched (the rows stay in VT)
// @furki phase=stepNaczepa | F4 po ruchu pojazdów | miasto | Z388 (zsz1, D740): naczepa na siodle ciągnika — przegub, scyzoryk, urwanie w kraksie (V.st obu)
// @furki phase=naczSpoj | F5 zderzenia, rzeczy, woda | miasto | Z388 (zsz1, D740): po ścianach i zderzeniach sworzeń z powrotem na siodle albo urwanie (V.st obu)
// furki — Z388 „ciągnik siodłowy z naczepą, która składa się w scyzoryk” (Michał 22.12, docs/plan-2212.md: „zaproponuj kolejne pojazdy i je
// zaimplementuj”; plan-mechaniki §6 — szyte na miarę: a joint is new physics; zsz1, D740, OWN). Two rows of the vehicles' table:
//   CIAGNIK — a tractor unit, a row of M8's mix (pojazdy.js POJROWS: born in the towns' traffic by a hash of its uid, never a draw; drivable, E);
//   NACZEPA — its semi-trailer: a vehicle of W.veh of its own (it collides, takes damage, burns, is towed like any car), never entered (sim.js door).
// The hitch: the tractor's fifth wheel NACZ.siodlo b behind its middle; the trailer's kingpin NACZ.sworzen b behind its nose. After the cars moved
// (sim.js tick, before the walls and the pairs) the trailer is put with its kingpin on the fifth wheel, pointing from where its middle was to it
// (the tractrix: drawn along, it swings in after the cab; pushed backwards it folds the other way — reversing a semi is hard). Its own state is
// plain JSON on the two vehicles (uids, never an object: a frame or a test may stringify W.veh): V.naczU on the tractor, V.hitchU on the trailer.
// The jackknife („scyzoryk”): braking hard at speed, the trailer's weight pushes the fifth wheel sideways; cornering hard at speed, the trailer
// slides out — both open the joint's angle by how much the brake or the bend goes past NACZ.hamuj / NACZ.bok, more the more it is already open.
// Open past NACZ.zloz the set folds: it slides on to a stop, the cab against the trailer (|angle| ≤ NACZ.max); driven slowly forward it pulls
// straight again. The trailer's mass: the tractor gathers speed slower and stops longer while it pulls one.
// A crash: a blow of NACZ.urwij damage in one step to either, or the tractor a wreck or sunk — the trailer tears off, rolls on its own speed
// and stays where it stops (a car nobody drives: veh_left.js takes it out of sight after its time). A tractor without a trailer that stops
// with its fifth wheel under a free trailer's kingpin (≤ NACZ.lap b, in line ±NACZ.lapKat°) hitches it again. A tractor taken out of the world
// (the traffic's recycling, a scene) leaves its trailer free; one out of every frame goes with it ('left').
// The traffic's junction lock: a tractor pulling a trailer holds its junction NACZ.dl b longer (traffic.js lockDrop: lock.m — its rear past the kerb line).
// Draws: none (h32 RND.NACZ of the uid for a trailer's paint). Drawn: view_naczepa.js (two recipes of view_pojazdy.js's POJDECO).
const NACZ = { on: CITYSW('naczepa', typeof FURKI_NACZEPA !== 'undefined' ? FURKI_NACZEPA : true), uid: 5.5e6, siodlo: 0.27, sworzen: 0.22, hamuj: 0.012,
  bok: 0.016, vmin: 0.13, kHam: 1500, kBok: 700, kab: 0.2, zloz: 68, max: 84, slizg: 0.86, ciag: 0.58, hamul: 0.72, vmax: 0.18, urwij: 0.15, urwijV: 0.09, toczy: 0.95,
  lap: 0.32, lapKat: 22, lapV: 0.06, lapPo: 46, dl: 2.0, spoj: 0.02, zszyj: 0.05, rwij: 0.35, arcK: 0.9 };   // (urwij: damage in one step; urwijV b/c: the speed lost in one step with a blow;
// lapPo: steps after a tear-off before it hitches again; spoj b: the kingpin off the fifth wheel past it after the walls and the pairs — put
// back (naczSpoj); zszyj b: joined enough at the step's start; rwij b: past it, or nothing can move without a wall — torn off; ≥ lap: a trailer
// just hitched is put on, never torn)   // (hamuj b/c a step of the tractor's deceleration, bok b/c² of its sideways pull v·ω — past them the
// joint opens: kHam, kBok ° per their excess, the brake's by |sin| of the angle it has (braking dead straight folds nothing), the bend's from 0.15 of
// it; vmin b/c: slower, nothing; kab — the cab's share of the turn; zloz, max °; slizg — the folded set's speed kept a step; ciag, hamul — the share
// of the speed's gain, of its loss with a trailer; vmax b/c — the top speed pulling one; toczy — a free trailer's speed kept a step; dl b — the lock's reach)
const NACZROWS = {
  CIAGNIK: { name: 'ciągnik siodłowy', p: 'C', L: 1.0, W: 0.56, col: 'ciagnik', m: 3.2, ciagnik: true, drive: 'rwd', deco: 'ciagnik', siedzenia: 2,
    ruch: { waga: 0.012, plansze: POJB.sklepy }, rampa: 1.3, skret: 1.55, dowod: { jedzie: true, przegub: true, scyzoryk: true, urwanie: true } },
  NACZEPA: { name: 'naczepa', p: 'C', L: 2.3, W: 0.6, col: 'naczepa', m: 4.6, nacz: true, deco: 'naczepa', drive: 'none' } };
for (const id of Object.keys(NACZROWS)) { const r = NACZROWS[id]; VT[id] = r; if (r.rampa) AUTO.RAMP[id] = r.rampa; if (r.skret) JAZDA.RADIUS[id] = r.skret; }
if (NACZ.on) { POJROWS.CIAGNIK = NACZROWS.CIAGNIK; POJIDS.push('CIAGNIK'); }   // (M8's table: the mix appends it last — every earlier row keeps its share of the hash)
// zobserw (Z336, D1441, OWN): a traffic driver pulling a trailer takes a junction's arc slow enough that its sideways pull v²/R stays under
// NACZ.bok (arcK of it) — until v271 the tractors took a tight right turn (R 0.75 b) at their cruise, 0.139 b/c (v²/R 0.026), and folded at every one
const naczArcV = (R) => NACZ.arcK * Math.sqrt(NACZ.bok * Math.max(0.3, R || 0));   // (traffic.js targetSpeed: the arc's top speed for a tractor with a trailer)
const NACZFARBY = ['#2f5d9a', '#b8322a', '#e6e2d6', '#2f6b3a', '#d89a2a', '#5b5f66'];
Object.assign(RND, { NACZ: 114 });   // (rnd.js: a trailer's paint by its tractor's uid — a hash, never a draw)
const naczF = (h) => [Math.sin(h * D2R), Math.cos(h * D2R)];
function naczHitch(T) { const f = naczF(T.st.heading), k = NACZ.siodlo * T.t.L; return [T.st.x - f[0] * k, T.st.y - f[1] * k]; }   // the fifth wheel (siodlo: a share of its length)
function naczKing(N, x = N.st.x, y = N.st.y, h = N.st.heading) { const f = naczF(h), k = N.t.L / 2 - NACZ.sworzen; return [x + f[0] * k, y + f[1] * k]; }   // the kingpin
const naczByU = (W, u) => (u == null ? null : W.veh.find((V) => V.uid === u) || null);
function naczOf(W, T) { return T && T.t && T.t.ciagnik && T.naczU != null ? naczByU(W, T.naczU) : null; }   // the trailer a tractor pulls (null: none)
function naczDruga(W, V) {   // the other half of a hitched set (the trailer of a tractor, the tractor of a trailer; null: none) — zgniot.js: a push after naczSpoj moves both
  if (!NACZ.on || !V || !V.t) return null; const U = V.t.ciagnik ? naczOf(W, V) : V.t.nacz && V.hitchU != null ? naczByU(W, V.hitchU) : null;
  return U && (U.hitchU === V.uid || U.naczU === V.uid) ? U : null; }
function naczPara(A, B) {   // collideWorld, the guest's prediction: a tractor and the trailer on its fifth wheel are one vehicle (never a pair to push apart)
  const T = A.t.ciagnik ? A : B.t.ciagnik ? B : null, N = T === A ? B : A; if (!T || !N.t.nacz) return false;
  if (N.hitchU != null || N.offU != null || T.naczU != null) return (N.hitchU ?? N.offU) === T.uid;   // (the host: by its uids — just torn off, till apart)
  const [hx, hy] = naczHitch(T), [kx, ky] = naczKing(N);   // (a guest's copy has no uids; a tractor backing under a free trailer: by the joint)
  return Math.hypot(hx - kx, hy - ky) < 0.6 && Math.abs(wrap(T.st.heading - N.st.heading)) < (T.uid != null ? 30 : 95); }   // (the host's: a free pair in line)
const naczKat = (W, T) => { const N = naczOf(W, T); return N ? wrap(T.st.heading - N.st.heading) : null; };   // the joint's angle (°, + the trailer to the cab's left)
function naczNowa(W, T) {   // a trailer behind tractor T, in line with it; null: no room (a wall, the water, another car)
  const h = T.st.heading, f = naczF(h), [hx, hy] = naczHitch(T), k = VT.NACZEPA.L / 2 - NACZ.sworzen, x = hx - f[0] * k, y = hy - f[1] * k;
  const N = { uid: NACZ.uid + (W.naczUid = (W.naczUid || 0) + 1), id: 'NACZEPA', t: VT.NACZEPA, st: { v: T.st.v, heading: h, phi: h, delta: 0, yaw: 0, spin: 0, x, y, w: 0 },
    dmg: 0, state: 'ok', paint: NACZFARBY[h32(RND.NACZ, T.uid | 0) % NACZFARBY.length] };
  if (overlapFixed(N) || inWater(x, y) || inWater(x - f[0] * k, y - f[1] * k)) return null; const o = obb(N);
  for (const U of W.veh) { if (U === T || Math.abs(U.st.x - x) > 3 || Math.abs(U.st.y - y) > 3) continue; const q = obb(U); if (sat(o.poly, q.poly, [o.f, o.r, q.f, q.r])) return null; }
  W.veh.push(N); return N; }
function naczSeen(W, T) {   // the trailer's place behind a new tractor in some player's frame (its middle or its rear)
  const f = naczF(T.st.heading), [hx, hy] = naczHitch(T), k = VT.NACZEPA.L / 2 - NACZ.sworzen, x = hx - f[0] * k, y = hy - f[1] * k;
  return !NEAR.out(W, x, y, 1) || !NEAR.out(W, x - f[0] * k, y - f[1] * k, 1); }
function naczZaczep(W, T, N) { T.naczU = N.uid; N.hitchU = T.uid; T.naczDm = T.dmg || 0; N.naczDm = N.dmg || 0; T.naczV = T.st.v; T.naczH = T.st.heading; N.outC = undefined;
  if (T.ai && T.ai.lock) T.ai.lock.nacz = 0; }
function naczOdczep(W, T, N, why) {   // the trailer off: it rolls on its own speed; why 'kraksa' — a crash tore it off (said where a player sees it)
  T.naczU = null; T.naczOff = W.cycle; if (N) { N.hitchU = null; N.offU = T.uid; N.offC = W.cycle; N.outC = W.cycle; N.naczFold = 0; } T.naczFold = 0;
  if (T.ai && T.ai.lock && T.ai.lock.nacz) { T.ai.lock.m = Math.max(0, (T.ai.lock.m || 0) - NACZ.dl); T.ai.lock.nacz = 0; }
  if (why === 'kraksa' && N) { W.sfx.push({ type: 'knock' }); const P = W.players.find((Q) => Q.car === T && !Q.foot);
    event(W, 'veh', 'naczepa urwała się w kraksie!', P ? P.id : undefined); } }
function stepNaczepa(W) {   // sim.js tick, after the cars moved (keepOnDeck), before the walls and the pairs (collideWorld)
  if (!NACZ.on) return; let any = false; for (let j$0 = 0, A$0 = W.veh; j$0 < A$0.length; j$0++) { const V = A$0[j$0]; if (V.t.ciagnik || V.t.nacz) { any = true; break; } } if (!any) return;
  const byU = new Map(); for (let j$0 = 0, A$0 = W.veh; j$0 < A$0.length; j$0++) { const V = A$0[j$0]; if (V.t.nacz) byU.set(V.uid, V); }
  for (const N of byU.values()) { if (N.hitchU == null) { N.st.v *= NACZ.toczy; if (N.st.v < 1e-3) N.st.v = 0; if (N.offU != null) naczApart(W, N); continue; }   // a free
    // trailer rolls to a stop
    if (!W.veh.some((T) => T.uid === N.hitchU)) { N.hitchU = null; N.outC = W.cycle; if (NEAR.out(W, N.st.x, N.st.y, 1)) vehRemove(W, N, 'left'); } }   // (its tractor gone)
  for (let j$0 = 0, A$0 = W.veh.slice(); j$0 < A$0.length; j$0++) { const T = A$0[j$0]; if (!T.t.ciagnik) continue;
    if (T.naczU === undefined) { const N = T.ai && naczSeen(W, T) ? null : naczNowa(W, T); if (N) { naczZaczep(W, T, N); byU.set(N.uid, N); } else T.naczU = null; continue; }   // (born:
    // its trailer behind it — a traffic tractor never where a player would see it pop up: then it drives alone, z162)
    const N = T.naczU != null ? byU.get(T.naczU) : null;
    if (!N) { if (T.naczU != null) T.naczU = null; naczLap(W, T, byU); continue; }
    const dv = (T.naczV ?? T.st.v) - T.st.v, hit = (T.dmg || 0) - (T.naczDm ?? 0) + (N.dmg || 0) - (N.naczDm ?? 0);   // (a crash: the speed gone in one step, damage)
    const torn = T.state === 'wreck' || T.sinkT != null || N.sinkT != null || hit >= NACZ.urwij || (dv >= NACZ.urwijV && hit > 0);
    if (torn) { N.st.v = (T.naczV ?? T.st.v) * 0.9; N.st.phi = N.st.heading; naczOdczep(W, T, N, 'kraksa'); continue; }   // (it rolls on: its own momentum)
    naczJoint(W, T, N); T.naczDm = T.dmg || 0; N.naczDm = N.dmg || 0;
    if (T.ai && T.ai.lock && !T.ai.lock.nacz) { T.ai.lock.m = (T.ai.lock.m || 0) + NACZ.dl; T.ai.lock.nacz = 1; } } }   // (its junction held till the trailer is through)
function naczJoint(W, T, N) {   // the trailer's kingpin onto the fifth wheel: drawn along (the tractrix), the jackknife, the trailer's mass
  const v0 = T.naczV ?? T.st.v, h0 = T.naczH ?? T.st.heading, fwd = signedV(T.st) >= 0;
  if (T.naczFold) { T.st.v *= NACZ.slizg; if (T.st.v < 0.004) T.st.v = 0; }   // folded: the set slides to a stop
  else if (!T.ai) naczMasa(T, v0);   // (the mass, a driver's: slower off, longer to stop, a lorry's top speed — the traffic's driver keeps its own speeds:
  // its curves, its queues)
  const [hx, hy] = naczHitch(T), k = N.t.L / 2 - NACZ.sworzen, [kx, ky] = naczKing(N), cx = kx - naczF(N.st.heading)[0] * k, cy = ky - naczF(N.st.heading)[1] * k;
  let ht = Math.hypot(hx - cx, hy - cy) > 1e-6 ? Math.atan2(hx - cx, hy - cy) / D2R : N.st.heading, a = wrap(T.st.heading - ht);   // (the tractrix: from its middle to the hitch)
  if (fwd && T.st.v > NACZ.vmin && !T.naczFold) {   // the jackknife: a hard brake with the joint already bent, a hard bend at speed
    const dec = Math.max(0, v0 - T.st.v), om = Math.abs(wrap(T.st.heading - h0)) * D2R, lat = T.st.v * om, s = Math.sign(a) || Math.sign(wrap(T.st.heading - h0)) || 1;
    const sn = Math.abs(Math.sin(a * D2R)), d = Math.max(0, dec - NACZ.hamuj) * NACZ.kHam * sn + Math.max(0, lat - NACZ.bok) * NACZ.kBok * (0.15 + sn);
    if (d > 0) { const dc = s * d * NACZ.kab; T.st.heading += dc; T.st.phi += dc; a += s * d; ht = T.st.heading - a; T.naczBad = W.cycle; } }
  if (Math.abs(a) > NACZ.max) { a = Math.sign(a) * NACZ.max; ht = T.st.heading - a; }
  if (!T.naczFold && Math.abs(a) >= NACZ.zloz && T.st.v > 0.035 && W.cycle - (T.naczBad ?? -1e9) < 23) {   // (a tight bend at a crawl is no jackknife)
    T.naczFold = W.cycle; N.naczFold = W.cycle; W.sfx.push({ type: 'skid' });
    const P = W.players.find((Q) => Q.car === T && !Q.foot); event(W, 'veh', 'naczepa składa się w scyzoryk!', P ? P.id : undefined); }
  else if (T.naczFold && (Math.abs(a) < NACZ.zloz - 20 || (T.st.v < 0.004 && W.cycle - T.naczFold > 46))) { T.naczFold = 0; N.naczFold = 0; }   // (stopped, or pulled straight)
  const [hx2, hy2] = naczHitch(T), f = naczF(ht), om2 = wrap(ht - N.st.heading);
  N.st.x = hx2 - f[0] * k; N.st.y = hy2 - f[1] * k; N.st.heading = ht; N.st.delta = 0; N.st.spin = 0; N.st.w = 0; N.st.yaw = om2 * D2R;
  N.st.v = T.st.v * Math.abs(Math.cos(a * D2R)); N.st.phi = fwd ? ht : wrap(ht + 180);   // (its own speed along itself: the pairs and the people see it move)
  T.naczV = T.st.v; T.naczH = T.st.heading; }
function naczMasa(T, v0) {   // the trailer's mass on a driver's tractor (naczJoint; the guest's prediction: predict.mjs stepCar) from v0, its speed after the last
  // step — lanrc (Z426, D850): with RUSZ the gain up to RESP.TC.v0 (the start: standing or creeping) is the cab's own, as every heavy vehicle's
  // first motion; above it ciag of the gain; the loss hamul of it; a lorry's top speed
  const dv = T.st.v - v0, free = RUSZ.on && dv > 0 ? Math.max(0, Math.min(T.st.v, RESP.TC.v0) - v0) : 0;
  T.st.v = Math.min(v0 + free + (dv - free) * (dv > 0 ? NACZ.ciag : NACZ.hamul), Math.max(v0, NACZ.vmax)); }
function naczApart(W, N) {   // just torn off: the pair stays one (no shove apart) till their boxes part or 2 s passed
  const T = W.veh.find((U) => U.uid === N.offU); if (!T || W.cycle - (N.offC || 0) > 46) { N.offU = null; return; } const a = obb(T), b = obb(N);
  if (!sat(a.poly, b.poly, [a.f, a.r, b.f, b.r])) N.offU = null; }
function naczLap(W, T, byU) {   // a tractor with nothing on its fifth wheel stopping under a free trailer's kingpin: hitched again
  if (T.state === 'wreck' || T.st.v > NACZ.lapV || signedV(T.st) > -0.003 || W.cycle - (T.naczOff ?? -1e9) < NACZ.lapPo) return; const [hx, hy] = naczHitch(T);   // (backing under it)
  for (const N of byU.values()) { if (N.hitchU != null || N.state === 'wreck' || Math.abs(N.st.x - hx) > 2 || Math.abs(N.st.y - hy) > 2) continue;
    const [kx, ky] = naczKing(N); if (Math.hypot(kx - hx, ky - hy) > NACZ.lap || Math.abs(wrap(T.st.heading - N.st.heading)) > NACZ.lapKat) continue;
    naczZaczep(W, T, N); const P = W.players.find((Q) => Q.car === T && !Q.foot); W.sfx.push({ type: 'knock' });
    event(W, 'veh', 'naczepa podpięta — ciągniesz ją', P ? P.id : undefined); return; } }
function naczSpoj(W) {   // sim.js tick, after collideWorld (the walls, the pairs): either of the set pushed apart — the kingpin back on the fifth wheel
  if (!NACZ.on) return;   // (the trailer after the cab — a car's shove, the cab's turn into a wall taken back; else the cab held back by the trailer
  // a wall holds — it scrapes along; else the set stays where the step found it; a blow past NACZ.rwij or nothing free — torn off, as in a crash;
  // before: still hitched with the trailer left at a wall, up to 52.8 b away)
  for (const T of W.veh) { if (!T.t.ciagnik || T.naczU == null) continue; const N = naczOf(W, T); if (!N || N.hitchU !== T.uid) continue;
    const [hx, hy] = naczHitch(T), [kx, ky] = naczKing(N), gx = hx - kx, gy = hy - ky, d = Math.hypot(gx, gy);
    if (d > NACZ.spoj) { let ok = d <= NACZ.rwij && naczMove(N, gx, gy);
      if (!ok && d <= NACZ.rwij && naczMove(T, -gx, -gy)) { ok = true; T.st.v *= Math.max(0, 1 - d / Math.max(T.st.v, 1e-6)); if (T.st.v < 1e-3) T.st.v = 0;
        T.naczV = T.st.v; }   // (held back: its speed less the step it lost — never a crash's speed drop for stepNaczepa)
      if (!ok && d <= NACZ.rwij) ok = naczStoj(T, N);
      if (!ok) { N.st.v = T.st.v * 0.5; N.st.phi = N.st.heading; naczOdczep(W, T, N, 'kraksa'); continue; } }
    const a = wrap(T.st.heading - N.st.heading); if (Math.abs(a) <= NACZ.max) continue;   // (a shove past the fold's stop: swung back about the kingpin, room allowing)
    const h0 = N.st.heading, p0 = N.st.phi, x0 = N.st.x, y0 = N.st.y, [qx, qy] = naczKing(N), h = T.st.heading - Math.sign(a) * NACZ.max, f = naczF(h), k = N.t.L / 2 - NACZ.sworzen;
    N.st.heading = h; N.st.phi = h + wrap(p0 - h0); N.st.x = qx - f[0] * k; N.st.y = qy - f[1] * k; if (overlapFixed(N)) { N.st.heading = h0; N.st.phi = p0; N.st.x = x0; N.st.y = y0; } } }
function naczMove(V, dx, dy) { V.st.x += dx; V.st.y += dy; if (!overlapFixed(V)) return true; V.st.x -= dx; V.st.y -= dy; return false; }   // (moved only where no wall)
function naczStoj(T, N) {   // naczSpoj: both back where the step found them (joined then, clear of walls) and stopped — false: not joined there or a wall
  const sv = [T, N].map((V) => [V.st.x, V.st.y, V.st.heading, V.st.phi]), put = (V, x, y, h) => { V.st.phi = h + wrap(V.st.phi - V.st.heading); V.st.x = x; V.st.y = y; V.st.heading = h; };
  for (const V of [T, N]) if (V.prev) put(V, V.prev[0], V.prev[1], V.prevH ?? V.st.heading);
  const [hx, hy] = naczHitch(T), [kx, ky] = naczKing(N);
  if (Math.hypot(hx - kx, hy - ky) <= NACZ.zszyj && !overlapFixed(T) && !overlapFixed(N)) { T.st.v = 0; N.st.v = 0; T.naczV = 0; return true; }
  [T, N].forEach((V, i) => { V.st.x = sv[i][0]; V.st.y = sv[i][1]; V.st.heading = sv[i][2]; V.st.phi = sv[i][3]; }); return false; }
