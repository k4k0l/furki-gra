// @furki rank=320 core
// @furki export=AIR,AIRF,airHard,airBuild,dusterAt,dusterPath,dusterFlight,dusterRunway,DUSTER,windOf,stepAirfield,dusterT
// furki — Z277 (Michał 18.12 21:13: „Chcę jeszcze na planszy (niech będzie większa) starego lotniska! … trochę wiejke ze starymi hangarami”;
// D219, OWN): an old rural airfield by a board's data (map_zatoka_a.js `airfield`; map_registry.js MAPCAP.airfield). Loaded after wies.js, before
// world.js (as base.js): its buildings as FIXED boxes (wies.js wiesBuildings calls airBuild — the hangars, one open over the crop-duster and one a
// ruin, the aeroclub's hut and little tower, the fuel tank, the windsock's pole, the broken fence; none of the town's trees on it: airClear),
// its paved ground (airHard: the runway, the taxiway, the apron — no field there, wies.js groundAt), the wind (windOf: the weather's own clock,
// the windsock follows it), the crop-duster's day (DUSTER: one fixed flight — taxi out, take off east, spray passes over the fields south of the
// forest, land west, taxi back, pushed in — flown from a timetable of the clock and the rain only, so every client has the same plane at the
// same step), and the step (stepAirfield: the plane on the ground shoves a car off; the evening's meet of racers' cars and their crowd; the
// drag races: drag.js). Draws: h32 only (RND.WIND, RND.MEET) and newPed's own colour draw for the meet's crowd — none of W.R; nothing runs
// without a player within AIR.wake b (the town's traces as before). A board without an airfield in its data: nothing here runs.
const AIR = { wake: LIFE.P.lotnisko.ring[0], plane: { L: 1.5, span: 2.3, r: 0.85, push: 0.6 }, taxi: 0.08, fly: 0.3, spray: 0.28, meetFar: 18, meetN: 6 };
Object.assign(RND, { WIND: 42, MEET: 43 });   // (rnd.js: each purpose its own stream; DRAG: 41 — drag.js)
let AIRF = null;   // the built airfield: the data, its paved rects, the flight's path
const airData = () => (MAPCAP.airfield ? CITY.airfield : null);
function airHard(x, y) {   // a paved point of the airfield (the runway, the taxiway, the apron): no field there (wies.js groundAt)
  const A = airData(); if (!A) return false;
  for (const r of [A.runway, A.taxi, A.apron]) if (x > r[0] && x < r[1] && y > r[2] && y < r[3]) return true; return false; }
function airBuild(M, out) {   // wies.js wiesBuildings: the airfield's buildings, its windsock's pole and its fence
  const A = M.airfield, B = (r, o) => ({ x0: r[0], x1: r[1], y0: r[2], y1: r[3], kind: 'building', district: 'wies', ...o }), t = 0.12;
  A.hangars.forEach((Hg, i) => { const [x0, x1, y0, y1] = Hg.rect, d = y1 - y0;
    if (!Hg.open) { out.push(B(Hg.rect, { hFix: 2, air: 'hangar', hg: i, ruin: !!Hg.ruin, col: '#8f8a7e' })); return; }
    out.push(B([x0, x1, y0, y0 + 0.45 * d], { hFix: 2, air: 'hangar', hg: i, open: true, col: '#8f8a7e' }),   // (the open one: its back half a box,
      B([x0, x0 + t, y0 + 0.45 * d, y1], { hFix: 2, air: 'hwall', hg: i }), B([x1 - t, x1, y0 + 0.45 * d, y1], { hFix: 2, air: 'hwall', hg: i })); });   // its sides walls)
  out.push(B(A.hut, { hFix: 1, air: 'hut', col: '#cdbf9e' }), B(A.tower, { hFix: 2, air: 'tower', col: '#d6cdb8' }), B(A.tank, { hFix: 1, air: 'tank', col: '#9aa39a' }));
  const [sx, sy] = A.sock; out.push({ x0: sx - 0.06, x1: sx + 0.06, y0: sy - 0.06, y1: sy + 0.06, kind: 'post', air: 'sock' });
  const [fx0, fx1, fy0, fy1] = A.fence.rect, G = A.fence.gaps, cut = (a, b, gaps) => {   // a side's runs between its gaps
    const runs = []; let s = a; for (const [g0, g1] of gaps.slice().sort((p, q) => p[0] - q[0])) { if (g0 > s) runs.push([s, g0]); s = Math.max(s, g1); } if (s < b) runs.push([s, b]); return runs; };
  const f = (r, side) => out.push({ x0: r[0], x1: r[1], y0: r[2], y1: r[3], kind: 'fence', air: 'fence', side });
  for (const [a, b] of cut(fx0, fx1, [A.fence.gate, G[0], G[1]])) f([a, b, fy0, fy0 + t], 'S');
  for (const [a, b] of cut(fx0, fx1, [G[2], G[3]])) f([a, b, fy1 - t, fy1], 'N');
  for (const [a, b] of cut(fy0, fy1, [G[4], G[5]])) f([fx0, fx0 + t, a, b], 'W');
  for (const [a, b] of cut(fy0, fy1, [G[6], G[7]])) f([fx1 - t, fx1, a, b], 'E'); }
function airLots(lots, M) {   // wies.js villageLots: inside its fence the airfield is no lot (the forest's lot is a park: none with hangars on it) — the
  // forest's lot round it keeps its pieces ≥ 3 b each way; the rest unclaimed land, drawn as its area's (view_wies.js ruralFill)
  const [x0, x1, y0, y1] = M.airfield.fence.rect, Q = { x0, x1, y0, y1 };
  return lots.flatMap((l) => (l.x1 > x0 && l.x0 < x1 && l.y1 > y0 && l.y0 < y1 ? rectMinus(l, Q).filter((P) => P.x1 - P.x0 >= 3 && P.y1 - P.y0 >= 3) : [l])); }
function airClear(out, M) {   // wies.js villageClear: none of the town's or the forests' trees on the airfield's grass, its gravel track
  const A = M.airfield, rs = M.fields.filter((F) => F.air).map((F) => F.rect), m = 0.6;
  for (let i = out.length - 1; i >= 0; i--) { const q = out[i]; if (q.kind !== 'tree') continue; const x = q.cx != null ? q.cx : (q.x0 + q.x1) / 2, y = q.cy != null ? q.cy : (q.y0 + q.y1) / 2;
    if (rs.some((r) => x > r[0] - m && x < r[1] + m && y > r[2] - m && y < r[3] + m) || onDirt(M, x, y, 0.9)) out.splice(i, 1); } }
// ---- the wind (the windsock; drawing only, but a pure function of the seed and the clock like the rain — the network guest has both): a
// direction and a strength for each window of the rain's clock (grip.js RAINS.slot), easing from one window's to the next; stronger in the rain
function windOf(seed, c) {   // a — where it blows from (deg, 0 north, 90 east), s — its strength 0–1
  const S = RAINS.slot, k = Math.floor(Math.max(0, c) / S), u = (j, i) => u01(h32(RND.WIND, seed | 0, j, i)), f = (Math.max(0, c) % S) / S, e = f * f * (3 - 2 * f);
  const a0 = 200 + 140 * u(k, 0), a1 = 200 + 140 * u(k + 1, 0), d = wrap(a1 - a0), wet = typeof rainSlot === 'function' && rainSlot(seed, k) ? 0.3 : 0;
  return { a: (a0 + d * e + 360) % 360, s: Math.min(1, 0.25 + 0.5 * (u(k, 1) + (u(k + 1, 1) - u(k, 1)) * e) + wet) }; }   // (from the west mostly: 200°–340°)
// ---- the crop-duster's day. Its one flight, flown once at load as a turtle's program (to: straight on along its axis to that x or y; go: straight
// on so many b; speed and height easing to the leg's end; turn: an arc of r b, + right; wait; back: pushed in tail first) into DUSTER.path — a pose
// [x, y, heading, height (levels), spraying] per step
function dusterProgram(A) {
  const T = AIR.taxi, F = AIR.fly, S = AIR.spray, [rx0, rx1, ry0, ry1] = A.runway, ry = (ry0 + ry1) / 2, tx = (A.taxi[0] + A.taxi[1]) / 2, [px, py] = A.duster.park;
  const fl = A.duster.fields.map((n) => CITY.fields.find((Q) => Q.name === n)).filter(Boolean), fx0 = Math.min(...fl.map((Q) => Q.rect[0])) + 0.5;
  const fx1 = Math.max(...fl.map((Q) => Q.rect[1])) - 0.5, fy1 = Math.max(...fl.map((Q) => Q.rect[3])) - 2, ps = A.duster.pass, n = 5;
  const P = [['wait', 70], ['to', py + 4.2, T], ['turn', 90, 1.5, T], ['to', tx - 1.5, T], ['turn', -90, 1.5, T], ['to', ry, T], ['turn', -90, 1.5, T],
    ['to', rx0 + 6, T], ['turn', -180, 1.5, T], ['wait', 46], ['go', 55, F, 0], ['go', 50, F, 3.5], ['to', fx1 + 3 - 12, F], ['turn', 90, 12, F],
    ['to', fy1 + ps / 2, S, 1], ['turn', 90, ps / 2, S]];   // (taxi out, back-track west, round; the roll east, up; round south over the forest, down)
  for (let k = 0; k < n; k++) P.push(['go', fx1 - fx0, S, 1, 1], ...(k < n - 1 ? [['turn', k % 2 ? 180 : -180, ps / 2, S]] : []));   // the passes, spraying
  P.push(['turn', 90, 8, F, 2.5], ['to', ry - 1.5 - 16.5 - 10, F], ['turn', 90, 10, F], ['to', rx1 + 4, F], ['turn', -180, 8.25, F],   // north, east, round west
    ['go', 26, 0.26, 0], ['go', 45, T, 0], ['to', tx + 1.5, T], ['turn', -90, 1.5, T], ['to', py + 4.2 + 3, T], ['turn', 90, 1.5, T],   // down, the roll, taxi back
    ['to', px + 1.5, T], ['turn', 90, 1.5, T], ['wait', 40], ['back', py + 4.2 + 3 - py, 0.03]);   // (round to face north, pushed in tail first)
  return P; }
function dusterFly(A) {   // the program flown: DUSTER.path (Float32Array, 5 a step)
  const out = [], [px, py] = A.duster.park; let x = px, y = py, h = 0, z = 0, v = 0;
  const put = (s) => out.push(x, y, h, z, s ? 1 : 0), mv = (d) => { x += Math.sin(h * D2R) * d; y += Math.cos(h * D2R) * d; };
  for (const [k, a, b, c, d] of dusterProgram(A)) {
    if (k === 'wait') { for (let i = 0; i < a; i++) put(0); continue; }
    if (k === 'back') { for (let s = 0; s < a - 1e-9; s += b) { mv(-Math.min(b, a - s)); put(0); } v = 0; continue; }
    if (k === 'go' || k === 'to') { const hz = Math.abs(Math.sin(h * D2R)) > 0.7, L = k === 'go' ? a : Math.abs(a - (hz ? x : y)), v0 = v, z0 = z, z1 = c ?? z;
      for (let s = 0; s < L - 1e-9;) { v = Math.max(0.02, v0 + (b - v0) * Math.min(1, s / L)); const ds = Math.min(v, L - s); mv(ds); s += ds;
        z = z0 + (z1 - z0) * Math.min(1, s / L); put(d); } v = b; continue; }
    const r = b, sg = Math.sign(a), ang = Math.abs(a), cx = x + Math.cos(h * D2R) * r * sg, cy = y - Math.sin(h * D2R) * r * sg, z0 = z, z1 = d ?? z;   // turn: the centre
    const h0 = h, ph0 = Math.atan2(x - cx, y - cy); for (let t = 0; t < ang;) { t = Math.min(ang, t + (Math.max(v, 0.02) / r) / D2R);
      const ph = ph0 + sg * t * D2R; x = cx + Math.sin(ph) * r; y = cy + Math.cos(ph) * r; h = (h0 + sg * t + 360) % 360; z = z0 + (z1 - z0) * t / ang; put(0); }
    v = c ?? v; }
  return new Float32Array(out); }
const DUSTER = { path: null, len: 0 };
function dusterPath() { const A = airData(); if (!A) return null; if (!DUSTER.path) { DUSTER.path = dusterFly(A); DUSTER.len = DUSTER.path.length / 5; } return DUSTER.path; }
function dusterT() {   // Z329: the timetable in game hours (everyH, firstH) → steps by the day's clock; the old day: 7200 / 1200 as v240
  const D = airData().duster, H = DAYFAST && D.everyH != null;   // (DAYFAST=0: the v240 steps exactly)
  return H ? { first: Math.round(D.firstH * DAYCLOCK.hourC), every: Math.round(D.everyH * DAYCLOCK.hourC) } : { first: D.first, every: D.every }; }
function dusterFlight(seed, k, off = 0) {   // flight k: its first step, or −1 — not flown (its own reasons, or flight k − 1 still in the air: Z329's timetable is
  const c0 = dusterOwn(seed, k, off); if (c0 < 0) return -1; const p = dusterFlight(seed, k - 1, off);   // shorter than a flight — the plane finishes, then waits)
  return p >= 0 && p + DUSTER.len > c0 ? -1 : c0; }
function dusterOwn(seed, k, off = 0) {   // flight k's own verdict: its first step, or −1 — out of the hours, or it rains during it (they wait); off: the
  // uncle's jump of the clock (W.dayOff, zmgmoc round 3 — D967)
  const D = airData().duster, T = dusterT(), c0 = T.first + k * T.every, hr = hourOf(c0 + off); if (k < 0 || hr < D.hours[0] || hr >= D.hours[1]) return -1;
  if (!DUSTER.path) dusterPath();   // (Z329: the flight's length known before the rain check — the lazy path made the same k fly or not by call order)
  if (typeof RAINS !== 'undefined' && RAINS.force != null) return RAINS.force > 0 ? -1 : c0;   // (the player's weather: rain all day — it never flies)
  if (typeof RAINS !== 'undefined' && RAINS.on) for (let j = Math.floor(c0 / RAINS.slot); j <= Math.floor((c0 + DUSTER.len) / RAINS.slot); j++) {   // (Z329: every window
    const s = rainSlot(seed, j); if (s && s[1] > c0 && s[0] < c0 + DUSTER.len) return -1; }   // the flight crosses — shorter windows put one in its middle)
  return c0; }
function dusterAt(seed, c, off = 0) {   // the plane at step c: x, y, heading, height z in levels, spraying, t — steps into its flight (−1: parked)
  const A = airData(); if (!A) return null; const P = dusterPath(), D = A.duster, T = dusterT(), k = Math.floor((c - T.first) / T.every);
  let c0 = dusterFlight(seed, k, off); if (c0 < 0 || c < c0) { const p = dusterFlight(seed, k - 1, off); if (p >= 0 && c - p < DUSTER.len) c0 = p; }   // (Z329: still in flight k − 1)
  const t = c - c0; if (c0 < 0 || t < 0 || t >= DUSTER.len) return { x: D.park[0], y: D.park[1], h: 0, z: 0, spray: 0, t: -1 };
  return { x: P[t * 5], y: P[t * 5 + 1], h: P[t * 5 + 2], z: P[t * 5 + 3], spray: P[t * 5 + 4], t }; }
function dusterRunway(seed, c0, c1, off = 0) {   // does the plane use the runway between steps c0 and c1 (the drag races wait for it: drag.js)
  const A = airData(), [x0, x1, y0, y1] = A.runway; for (let c = c0; c <= c1; c += 23) { const p = dusterAt(seed, c, off);
    if (p.t >= 0 && p.z < 1.2 && p.x > x0 - 3 && p.x < x1 + 3 && p.y > y0 - 3 && p.y < y1 + 3) return true; } return false; }
// ---- the step (sim.js, after the base's): only with a player within AIR.wake b of the airfield
const airNear = (W, r) => { const A = airData(), [x0, x1, y0, y1] = A.area; return lifeEyes(W).some((P) => { const p = posOf(W, P);
  return p.x > x0 - r && p.x < x1 + r && p.y > y0 - r && p.y < y1 + r; }); };
function stepAirfield(W) {
  if (!airNear(W, AIR.wake)) { if (W.air && W.air.meet) meetEnd(W, true); if (W.drag && typeof dragSleep === 'function') dragSleep(W); if (SAMOL.on) samolotSleep(W); return; }   // (Z512: samolot.js)
  const S = W.air || (W.air = { meet: null, day: -1 }), p = dusterAt(pogSeedOf(W), W.cycle, W.dayOff || 0), Q = AIR.plane;
  if (SAMOL.on) samolotStep(W, p);   // Z512 (v281g, D2525): the parked plane a vehicle you drive (samolot.js)
  if (p.z < 0.05 && !(SAMOL.on && samolotIn(W))) for (const V of W.veh) { const dx = V.st.x - p.x, dy = V.st.y - p.y, d = Math.hypot(dx, dy), r = Q.r + V.t.W / 2;   // the plane on the ground: a car
    if (d >= r || d < 1e-6) continue; V.st.x = p.x + dx / d * r; V.st.y = p.y + dy / d * r; V.st.v *= Q.push; }   // touching it is shoved off (the plane is heavier)
  stepMeet(W, S);
  if (typeof stepDrag === 'function') stepDrag(W); }   // (Z278: the drag races on the runway — drag.js)
// the evening's meet (data drag.meet): from its first hour to its last a few racers' cars stand along the apron's edge, their lamps on (view_airfield.js),
// a small crowd by them; made once an evening while no player is within AIR.meetFar b of the apron (nobody sees them appear), gone after it the same way
function stepMeet(W, S) {
  if (W.cycle % 23) return;
  const A = airData(), M = A.drag.meet, hr = hourOf(W.cycle + (W.dayOff || 0)), day = Math.floor((W.cycle + (W.dayOff || 0) + DAYCLOCK.start * DAYCLOCK.hourC) / DAYCLOCK.dayC);
  const on = hr >= M.hours[0] && hr < M.hours[1], [ax0, ax1, ay0, ay1] = A.apron, mid = { x: (ax0 + ax1) / 2, y: (ay0 + ay1) / 2 };
  const seen = W.players.some((P) => { const q = posOf(W, P); return Math.hypot(q.x - mid.x, q.y - mid.y) < AIR.meetFar + (ax1 - ax0) / 2; });
  if (!on) { if (S.meet && !seen) meetEnd(W); return; }
  if (S.meet) { meetCrowd(W, S.meet, day); return; }
  if (S.day === day || seen) return; S.day = day;
  const u = (i) => u01(h32(RND.MEET, W.seed | 0, day, i)), models = ['A', 'B', 'D', 'A', 'C', 'B'], cars = [], peds = [];
  M.cars.forEach(([x, y, h], i) => { if (W.veh.some((V) => Math.hypot(V.st.x - x, V.st.y - y) < 1.2)) return;
    const id = models[Math.floor(u(i) * models.length)], V = { id, t: VT[id], st: { v: 0, heading: h, phi: h, delta: 0, yaw: 0, spin: 0, x, y, w: 0 }, dmg: 0, state: 'ok', fireT: 0,
      meet: true }; W.veh.push(V); cars.push(V); });   // (no uid: none of the traffic's numbers — as the farm's vehicles)
  S.meet = { day, cars, peds }; }
function meetCrowd(W, M, day) {   // the meet's people by its cars: made (again) while a player is near but the spot is out of everyone's view — the town's
  // crowd thins out walkers far from every player (sim.js cityPeds), so they come back when you do
  const [cx, cy] = airData().drag.meet.crowd; if (M.peds.some((p) => W.peds.includes(p)) || !W.players.some((P) => { const q = posOf(W, P);
    return Math.hypot(q.x - cx, q.y - cy) < 30; }) || !NEAR.out(W, cx, cy, 2)) return;
  const u = (i) => u01(h32(RND.MEET, W.seed | 0, day, i)); M.peds = [];
  for (let i = 0; i < 7; i++) { const a = u(20 + i) * Math.PI * 2, r = 0.5 + 1.2 * u(30 + i), x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
    const p = newPed(W, x, y, 'crewman'), col = 'ev' + (1 + Math.floor(u(40 + i) * 3));   // (plain clothes: an event's colour, view_crews.js EVLOOK — no vest or helmet)
    Object.assign(p, { col, crew: 'crewman', meet: true, walking: false, job: { x: cx + (x - cx) * 0.4, y: cy + (y - cy) * 0.4 } }); M.peds.push(p); } }
function meetEnd(W, far) {   // the meet goes home: its cars nobody took and its people (only unseen: far — no player near the airfield at all)
  const S = W.air, M = S.meet; if (!M) return; 
  vehRemove(W, W.veh.filter((V) => M.cars.includes(V) && !(V.st.v > 0.01) && V.state === 'ok'), 'meet');   // (one a player took or climbs into stays: veh_keep.js)
  W.peds = W.peds.filter((p) => !M.peds.includes(p) || p.mode !== 'crewman'); S.meet = null; if (far) S.day = -1; }
