// @furki rank=960 core
// @furki export=SAND,BEACH,sandStep,beachPeds,beachStep,coastWorld,coastQuay,wading
// @furki switch=SAND url=- default=on z=Z190,Z188,Z195 v=v202 — SAND=0: a car on the beach's sand drives as on asphalt (beach.js SAND)
// furki — Z188 / Z195 (Michał 5.12), the map's revision, slice 2 (MAPA-MIASTO.md „Rewizja planszy”, OWN): what lives on the coast of coast.js.
// - SAND (Michał: „Samochód powinien ślizgać się po piasku — można się zakopać? Przy dużej prędkości chmura pyłu!”): a driven car on the beach's sand
//   (coast.js sandAt: 1 in the loose dry sand, less on the wet sand and by the boardwalk; none anywhere else) — its tyres hold less, so a part of
//   its old way carries on through a turn (slide; Z240: grip.js GRIP.piasek); the sand drags it (top speed in the loose sand ~0.40 b/c, not 0.56); from a standstill (under
//   bogV) in the loose sand the driven wheels spin and dig in (a fifth of the thrust; dig steps on the throttle, at bogIn it is stuck — the
//   throttle only spins them, throwing the sand out: after spinOut steps of it they bite; rocking — each change between gas and reverse —
//   takes rock off the hole, backing takes 1 a step; out of it, grace steps of full grip). Over dustV a dust cloud
//   (view_coast.js; V.dustC marks the step). Applied after the model's step to a driven car only (model.js burnStep — the host's and the
//   guest's prediction alike); traffic, police and parked cars never meet it. SAND.on: false — the sand drives as asphalt;
// - the beach's people: up to BEACH.crowd round the players near the beach, born out of sight on free towels, blankets and the pier's head (mode
//   'sit', deptak.js: sitting on a blanket, lying on a towel); now and then one gets up off his towel into the shallows a while and back (still
//   'sit' — no new mode); a car close by and they get up and go (SIT.car);
// - umbrellas: props beside some of the spots (props.js: knocked, they fall and tumble like a bin before the car);
// - the marina's boats (CITYMAP.marina): fast motorboats and slow yachts moored at the jetties — taken with the door key from the jetty like the
//   port's motorboat (each its own handling: swim.js stepBoat K); off one onto the nearest jetty, pier or ladder within 1.5 b.
// Draws: h32 (RND.BEACH), never W.R or W.pR — nothing here moves the town's other draws.
const SAND = { on: typeof FURKI_SAND !== 'undefined' ? !!FURKI_SAND : true, bogV: 0.06, deep: 0.7, spin: 0.2, bogIn: 10, creep: 0.001, rock: 5, spinOut: 140, grace: 50,
  back: 1, dustV: 0.2 };
const BEACH = { near: LIFE.P.plaza.ring[0], reach: LIFE.P.plaza.born[1], guest: 7, crowd: 18, t: [3000, 9000], bathe: 0.0012, stay: [140, 420], spd: 0.045 };
Object.assign(VT, {   // Z195: a fast motorboat (faster than the port's 0.34 b/c, quick to answer) and a slow yacht (heavy, long, lazy)
  SPEED: { name: 'szybka motorówka', p: 'B', L: 1.15, W: 0.44, col: 'boat', m: 0.9, boat: true, fast: true, drive: 'none',
    bk: { a: 0.0072, back: 0.003, brake: 0.014, vmax: 0.5, vback: 0.08, dragL: 0.011, dragT: 0.06, turn: 3.4, turnV: 0.18, rate: 0.14 } },
  YACHT: { name: 'jacht', p: 'B', L: 1.9, W: 0.62, col: 'boat', m: 2.5, boat: true, yacht: true, drive: 'none',
    bk: { a: 0.0016, back: 0.0012, brake: 0.006, vmax: 0.16, vback: 0.04, dragL: 0.008, dragT: 0.05, turn: 2.0, turnV: 0.1, rate: 0.08 } } });
PROP.umbrella = { r: 0.13, m: 0.12, fr: 0.9, e: 0.3, col: '#d8433a' }; PROP.footPush.umbrella = 0.5;   // Z188: a beach umbrella (props.js hitProp: it falls)
const MOOR = [['SPEED', 253.4, -1], ['SPEED', 255.5, -1], ['YACHT', 258.6, -1], ['YACHT', 254.6, 1], ['SPEED', 257.6, 1]];   // per jetty: [type, x, side]
function coastWorld(W, mk) {   // newCityWorld, last: the marina's boats at their moorings, the beach's umbrellas
  const M = CITYMARINA; if (M) M.at.forEach((y, j) => { for (const [id, x, s0] of MOOR) { const s = j % 2 ? -s0 : s0, T = VT[id], yy = y + s * (M.w / 2 + 0.12 + T.W / 2);
    W.veh.push({ ...mk(id, x, yy, 90), t: T, moor: [x, yy] }); } });
  if (CITYCT && CITYCT.beach) for (const [x, y, col] of CITYCT.beach.shade) addProp(W, 'umbrella', x, y).col = col;
}
function coastQuay(st) {   // off a boat: the nearest point of each pier or jetty (0.3 b in from its edge) — water_city.js ladderExit takes one within 1.5 b
  return CITYW.decks.filter((D) => D.kind === 'pier').map((D) => [clamp(st.x, D.x0 + 0.3, D.x1 - 0.3), clamp(st.y, D.y0 + 0.3, D.y1 - 0.3)]); }
function sandStep(V, c, s0, W) {   // model.js burnStep, last: a driven car on the sand (see above); true — on the sand (Z240: no wet road there)
  const st = V.st, d = SAND.on && (CITYBEACH || (WPOLY && CITY.beach)) && !V.air && !tunIn(V) ? sandAt(st.x, st.y) : 0;   // (Z228: the shapes' beach)
  if (!d) { if (V.bog || V.spinT || V.freeT) V.bog = V.spinT = V.freeT = 0; return; }
  if (V.burn > 0) return true;   // (a burnout in the sand: Z130's own)
  const fwd = Math.abs(wrap(st.heading - st.phi)) < 90, deep = d >= SAND.deep, gas = c.throttle && !c.brake && !c.back, ped = gas ? 1 : c.back ? -1 : 0, was = (V.bog || 0) >= SAND.bogIn;
  if (V.freeT > 0) V.freeT--;
  if (V.bog && ped && V.ped && ped !== V.ped) V.bog = Math.max(0, V.bog - SAND.rock);   // rocking: each change of pedal loosens the sand
  if (ped) V.ped = ped;
  if (deep && gas && s0.v < SAND.bogV && !V.freeT && !V.t.piach) {   // the wheels spin: dug in, they throw the sand out till they bite (spinOut steps; Z388 D1381: a quad's balloon tyres never dig in)
    if (V.bog >= SAND.bogIn) { V.spinT = (V.spinT || 0) + 1; if (V.spinT >= SAND.spinOut) V.bog = 0; }
    else { V.bog = (V.bog || 0) + 1; V.spinT = 0; st.v = s0.v + (st.v - s0.v) * SAND.spin; } }
  else if (V.bog && (c.back || !deep || s0.v >= SAND.bogV)) V.bog = Math.max(0, V.bog - SAND.back);   // (backing out fills the hole)
  if (was && V.bog < SAND.bogIn) { V.freeT = SAND.grace; V.spinT = 0; }   // out: a moment of full grip to get going
  if (V.bog >= SAND.bogIn && gas) st.v = Math.min(st.v, SAND.creep);   // stuck: the throttle only spins the wheels
  surfGrip(st, s0, GRIP.piasek, d, fwd);   // Z240: the sand's grip from the ground's materials (grip.js; slide 0.55, drag 0.026 as Z188 set them)
  if (st.v > SAND.dustV && W) V.dustC = W.cycle; return true; }
function beachPeds(W) {   // deptak.js stepCourts every 10 c: the beach keeps its people round the players near it, born out of sight on free spots
  const S = CITYCT.beach, B = CITYBEACH || BAYBEACH, m = BEACH.near; if (!S || !B) return;   // (Z3: the bay's crescent, bay.js)
  const near = W.players.map((Q) => posOf(W, Q)).filter((q) => q && q.x > B.x0 - m && q.x < B.x1 + m && q.y > B.y0 - m && q.y < B.y1 + m); if (!near.length) return;
  let n = 0; for (const p of W.peds) if (p.lot === S.lot && p.mode === 'sit') n++; if (n >= BEACH.crowd) return;
  const h = (k) => u01(h32(RND.BEACH, W.seed | 0, W.cycle, k)), taken = seatTaken(W), T = BEACH.t;
  const free = S.lot.seats.filter((i) => { const s = CITYCT.seats[i]; return !taken.has(i) && near.some((q) => Math.hypot(s.x - q.x, s.y - q.y) < BEACH.reach); });
  if (!free.length) return; const i = free[Math.floor(h(1) * free.length)], s = CITYCT.seats[i];
  if (!NEAR.out(W, s.x, s.y) || NEAR.of(W, s.x, s.y).d < BEACH.guest) return;
  W.peds.push(paceBorn(W, { x: s.x, y: s.y, h: s.h, spd: 0.05 + h(2) * 0.016, col: PEDCOLS[Math.floor(h(3) * 6)], lot: S.lot, dir: 1, ci: 0, tx: s.x, ty: s.y,
    mode: 'sit', timer: T[0] + Math.floor(h(4) * (T[1] - T[0])), cool: 0, seatI: i, sitGo: 0 }));
}
function beachStep(W, p, s) {   // deptak.js stepSit on a beach spot: now and then off his towel or blanket into the shallows a while and back; true —
  // this step is the bath's (he wades or walks), false — sitting as usual
  const B = CITYBEACH || BAYBEACH; if (!B || s.k === 'pier') return false;
  if (!p.bathe) { if (Math.hypot(s.x - p.x, s.y - p.y) > 1e-3 || u01(h32(RND.BEACH, W.cycle, p.seatI, 7)) >= BEACH.bathe) return false;
    const u = h32(RND.BEACH, W.cycle, p.seatI, 8), st = BEACH.stay;
    p.bathe = s.sea ? { x: s.sea[0], y: s.sea[1], t: st[0] + (u % (st[1] - st[0])), go: 1 }   // (Z3: the bay's seat — its spot at the waterline)
      : { x: B.wet + 0.7 + u01(u) * 1.7, y: s.y + (u01(u >>> 8) - 0.5) * 1.4, t: st[0] + (u % (st[1] - st[0])), go: 1 }; }
  const b = p.bathe;
  if (W.veh.some((V) => Math.abs(V.st.v) > 0.05 && Math.abs(V.st.x - p.x) < SIT.car && Math.abs(V.st.y - p.y) < SIT.car)) { p.bathe = null; sitUp(W, p); return true; }
  const tx = b.go ? b.x : s.x, ty = b.go ? b.y : s.y, dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy), v = BEACH.spd;
  if (d > 1e-3) { if (d <= v) { p.x = tx; p.y = ty; } else [p.x, p.y] = pedStep(p, p.x + dx / d * v, p.y + dy / d * v, dx / d, dy / d); p.h = Math.atan2(dx, dy) / D2R; return true; }
  if (b.go) { p.h = (s.sea ? s.h : 90) + 25 * Math.sin((W.cycle + p.seatI * 13) * 0.02); if (--b.t <= 0) b.go = 0; return true; }   // in the water to his knees, looking out to sea
  p.bathe = null; return false; }
const wading = (x, y) => (CITYBEACH ? x > CITYBEACH.wet + 0.4 && x < CITYBEACH.x1 && y > CITYBEACH.y0 && y < CITYBEACH.y1 : bayWading(x, y));   // (Z3: bay.js)   // (drawing: in the shallows)
if (CITYBEACH) for (let i = LAMPS.length - 1; i >= 0; i--) { const l = LAMPS[i], B = CITYBEACH;   // (drawing only: no street lamp in the sand or the sea —
  if (l.x > B.walk - 0.3 && l.x < B.x1 + 1 && l.y > B.y0 - 0.5 && l.y < B.y1 + 0.5) LAMPS.splice(i, 1); }   // the boardwalk keeps its own along the town's side)
