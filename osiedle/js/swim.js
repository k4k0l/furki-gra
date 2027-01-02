// @furki rank=940 core
// @furki export=SWIM,keepAfloat,startSwim,stepBoat,BOATK
// furki sandbox — K6 (OWN): water. Whoever falls in (you, a pedestrian) swims, slowly and for a limited time, and can climb out only
// at the steps in the quay; you also swim out of a car that is sinking. Run out of time and you drown — the body floats and drifts with
// the current. Two jetties and a motorboat shuttling between them: a way through the town of its own — take the boat at a jetty, get off
// onto the quay. (Boat wakes washing crowds away were rejected — KOLEJKA.md.)
const SWIM = { spd: 0.4, max: 900, current: 0.006, climb: 0.5, boatV: 0.09, dock: 300, xs: [6.5, 16.5, 26.5, 36.5] };
Object.assign(VT, { BOAT: { name: 'motorówka', p: 'B', L: 1.0, W: 0.42, col: 'boat', m: 0.8, boat: true, drive: 'none' } });
function placeWater(W) {   // steps in the quay on both banks; a jetty on each bank; the boat at the south jetty
  W.landings = []; for (const x of SWIM.xs) for (const side of [-1, 1]) W.landings.push({ x, y: side < 0 ? RIVER.y0 : RIVER.y1, side });
  W.jetties = [{ x: 25, y: RIVER.y0 + 0.4 }, { x: 37.5, y: RIVER.y1 - 0.4 }]; W.floaters = [];   // v60 (D21): the shuttle runs east of the ferry and
  // under the low street-3 bridge (it was 11 ↔ 31, and x 31 is the bridge now); measured: 43 legs in 24 000 c, never held up, the ferry keeps time
  W.veh.push({ id: 'BOAT', t: VT.BOAT, st: { v: 0, heading: 90, phi: 90, delta: 0, yaw: 0, spin: 0, x: W.jetties[0].x, y: W.jetties[0].y, w: 0 }, dmg: 0, state: 'ok', boat: { to: 1, wait: SWIM.dock } });
}
const nearLanding = (W, x, y) => (W.landings || []).find((l) => Math.abs(l.x - x) < SWIM.climb && Math.abs(l.y - y) < SWIM.climb + 0.2);
function climbOut(W, o, l) { o.x = l.x; o.y = l.y + l.side * 0.45; }   // up the steps onto the quay (south bank: below y0, north bank: above y1)
function startSwim(W, x, y, heading, P = W.players[0]) { if (!P.foot) P.foot = { x, y, heading, walking: false }; P.foot.swim = { t: 0 }; W.sfx.push({ type: 'splash' }); evDla(W, 'hit',
  'w wodzie — płyń do schodków w nabrzeżu (K6)', P); }
function drown(W, x, y, col) { W.floaters.push({ x, y, col, t: 0 }); if (W.floaters.length > 20) W.floaters.shift(); }
function boatControl(W, V) {   // the shuttle: to the other jetty along the middle of the river, a wait at each
  if (V.cboat) return copBoatControl(W, V);   // Z215: the town's police boat (police_boat.js)
  const B = V.boat, J = W.jetties[B.to]; if (B.wait > 0) { B.wait--; return { throttle: 0, brake: 1, steer: 0, back: 0 }; }
  const F0 = W.ferry, byFerry = F0 && Math.abs(V.st.x - FERRY.x) < FERRY.L / 2 + 2 && F0.phase === 'dock';   // Z94: past a docked ferry on the far half
  const mid = (RIVER.y0 + RIVER.y1) / 2 - (byFerry ? Math.sign(F0.y - (RIVER.y0 + RIVER.y1) / 2) * 0.45 : 0), far = Math.abs(V.st.x - J.x) >= 2,
    tx = far && Math.abs(V.st.y - mid) > 0.15 ? V.st.x + Math.sign(J.x - V.st.x) * 0.6 : J.x, ty = far ? mid : J.y,
    /* K5: out to the middle of the river first (clear of the ferry), then along it */ h = Math.atan2(tx - V.st.x, ty - V.st.y) / D2R, e = wrap(h - V.st.heading);
  // K5: wait for the crossing ferry (Z94: and one about to leave — it keeps its timetable; stop only before its lane, never in it; from 60 c before it leaves — the time to clear its lane)
  const F = W.ferry;
    if (F && (F.phase === 'cross' || F.phase === 'raise' || (F.phase === 'dock' && F.t > FERRY.dock - 60)) &&
      Math.abs(V.st.x - FERRY.x) >= FERRY.L / 2 + 0.8 && Math.abs(V.st.x + Math.sign(tx - V.st.x) * 1.0 - FERRY.x) < FERRY.L / 2 + 0.6) return { throttle: 0,
    brake: 1, steer: 0, back: 0 };
  if (Math.hypot(tx - V.st.x, ty - V.st.y) < 0.4) { B.to = 1 - B.to; B.wait = SWIM.dock; return { throttle: 0, brake: 1, steer: 0, back: 0 }; }
  const lead = wrap(e - (V.st.yaw || 0) * 6);   // Z94: steer by where the hull will point (a boat turns late: plain e/25 weaved ±20° into the ferry)
  B.stuck = V.st.v < 0.01 ? (B.stuck || 0) + 1 : 0; if (B.stuck > 40) B.backT = 30; if (B.backT > 0) { B.backT--; return { throttle: 0, brake: 0, back: 1, steer: -clamp(lead / 25, -1, 1) }; }
  return { throttle: signedV(V.st) < SWIM.boatV ? 1 : 0, brake: 0, back: 0, steer: clamp(lead / 25, -1, 1) };
}
function keepAfloat(V, ox, oy, oh, W) {   // Z100: the whole hull (bow, sides, stern) stays on the water; it slides along the quay instead of riding onto
  // it (a plain step back froze the shuttle against the north quay for good — review v55): the first pose that fits, in this order:
  // pushed off the bank, old x, old y, old place with the new heading, the old pose
  const fits = (x, y, h) => { const a = h * D2R, f = [Math.sin(a), Math.cos(a)], r = [Math.cos(a), -Math.sin(a)], hl = V.t.L / 2, hw = V.t.W / 2;
    return [[hl, 0], [hl * 0.4, hw], [hl * 0.4, -hw], [-hl, hw], [-hl, -hw]].every(([l, s]) => { const px = x + f[0] * l + r[0] * s, py = y + f[1] * l + r[1] * s;
      return (inWater(px, py) || underLow(px, py) || (PORTON && !!W && !!W.draw && W.draw.phase !== 'lower' && drawWater(W, px, py))) && !(MAPCAP.city && buoyAt(px, py)); }); };
  // (v60: under the low street-3 bridge it is water; Z117: a buoy is not; Z117 port: the drawbridge's open span is water while it rises or
  // stands up — never once it comes down, its lowered deck never)
  const { x, y, heading: h } = V.st; if (fits(x, y, h)) return;
  const a = h * D2R, ext = Math.abs(Math.cos(a)) * V.t.L / 2 + Math.abs(Math.sin(a)) * V.t.W / 2 + 0.02, yb = clamp(y, RIVER.y0 + ext, RIVER.y1 - ext);
  const P = [...(MAPCAP.city ? [] : [[x, yb, h]]), [ox, y, h], [x, oy, h], [ox, oy, h], [ox, oy, oh]].find(([px, py, ph]) => fits(px, py, ph)) || [ox, oy, oh];   // (town: no RIVER band)
  [V.st.x, V.st.y, V.st.heading] = P; V.st.v *= 0.6; V.st.phi = V.st.heading; }

// Z94 (OWN): a motorboat, not a car — the propeller pushes along the hull; the rudder turns it only through the water flowing past
// (none standing, reversed going astern); the hull slides sideways (side drag 7%/c) and coasts long (1.2%/c); space is a braking
// thrust (no handbrake, no spin); slower than a car.
const BOATK = { a: 0.0045, back: 0.0025, brake: 0.012, vmax: 0.34, vback: 0.07, dragL: 0.012, dragT: 0.07, turn: 3.6, turnV: 0.14, rate: 0.12 }, BOAT = BOATK;
function stepBoat(st, c, BOAT = BOATK) {   // Z195: BOAT — the hull's own handling (VT bk: the marina's fast motorboat, its slow yacht; beach.js)
  const h = st.heading * D2R, f = [Math.sin(h), Math.cos(h)], r = [Math.cos(h), -Math.sin(h)], ph = st.phi * D2R, vx = st.v * Math.sin(ph), vy = st.v * Math.cos(ph);
  let vl = vx * f[0] + vy * f[1], vt = vx * r[0] + vy * r[1];
  if (c.throttle) vl += BOAT.a; if (c.back) vl -= BOAT.back; if (c.brake) vl = vl > 0 ? Math.max(0, vl - BOAT.brake) : Math.min(0, vl + BOAT.brake);
  vl = clamp(vl * (1 - BOAT.dragL), -BOAT.vback, BOAT.vmax); vt *= 1 - BOAT.dragT;
  const d = (st.delta || 0) + clamp((c.steer || 0) - (st.delta || 0), -BOAT.rate, BOAT.rate), yaw = d * BOAT.turn * clamp(vl / BOAT.turnV, -1, 1), nh = st.heading + yaw;
  const nvx = vl * f[0] + vt * r[0], nvy = vl * f[1] + vt * r[1], v = Math.hypot(nvx, nvy), dir = v > 1e-6 ? Math.atan2(nvx, nvy) / D2R : nh;   // inertia: the
  // velocity stays put while the hull turns; next cycle its sideways part shows and the side drag bends it round — the slide
  return { v, heading: nh, phi: nh + wrap(dir - nh), delta: d, yaw, spin: 0, x: st.x + nvx, y: st.y + nvy, w: 0 };
}
// Z47: the quay is a wall from the water — a swimmer moves only within the river (under a bridge too), never onto the ferry deck;
// out only by the steps (stepSwim). Z45: on land the swim is over (it used to stay on and slow your walk).
function swimStep(W, nx, ny, P = W.players[0]) { if (MAPCAP.city) return citySwimStep(W, nx, ny, P);   // Z134: the town's water (water_city.js)
  const f = P.foot, y = clamp(ny, RIVER.y0 + 0.08, RIVER.y1 - 0.08), x = clamp(nx, 0.1, WW - 0.1);
  return typeof onDeck === 'function' && onDeck(x, y) ? [f.x, f.y] : [x, y]; }
function stepSwim(W, P = W.players[0]) {
  if (MAPCAP.city) return cityStepSwim(W, P);   // Z134
  const f = P.foot;
  if (f && f.swim && !(f.y > RIVER.y0 && f.y < RIVER.y1)) f.swim = null;
  if (f && f.swim && !P.dead) { f.swim.t++; if (inWater(f.x + SWIM.current, f.y)) f.x += SWIM.current; [f.x, f.y] = pushOutFixed(f.x, f.y, 0.1);
    /* the current never carries you into a bridge's rail */ const l = nearLanding(W, f.x, f.y);
    if (l) { climbOut(W, f, l); f.swim = null; event(W, 'door', 'wychodzisz po schodkach na nabrzeże', P.id); }   // (MP3.2: to him alone)
    else if (f.swim.t > SWIM.max) { drown(W, f.x, f.y, 'p1'); f.swim = null; playerDies(W, 'zabrakło sił — utonąłeś (K6)', P); } }   // (MP3.2: he, not the first)
  for (const p of W.peds) { if (p.mode === 'dead' || p.mode === 'gone' || p.mode === 'carried') continue;
    if (p.mode !== 'swim' && inWater(p.x, p.y)) { p.mode = 'swim'; p.swimT = 0; }
    if (p.mode !== 'swim') continue; p.swimT++; if (inWater(p.x + SWIM.current, p.y)) p.x += SWIM.current; [p.x, p.y] = pushOutFixed(p.x, p.y, 0.09); const l = (W.landings || []).reduce((a, q) => (Math.hypot(q.x - p.x, q.y - p.y) < Math.hypot(a.x - p.x, a.y - p.y) ? q : a), W.landings[0]);
    const d = Math.hypot(l.x - p.x, l.y - p.y); p.x += (l.x - p.x) / d * 0.02; p.y += (l.y - p.y) / d * 0.02; p.h = Math.atan2(l.x - p.x, l.y - p.y) / D2R;
    if (nearLanding(W, p.x, p.y)) { climbOut(W, p, l); reroute(p); } else if (p.swimT > SWIM.max) { drown(W, p.x, p.y, p.col); p.mode = 'gone'; } }
  for (const b of W.floaters) { b.t++; b.x += SWIM.current; } W.floaters = W.floaters.filter((b) => b.x < WW - 0.3 && !onBridge(b.x));   // the dead drift with the current (and away under a bridge)
}
