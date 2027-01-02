// @furki rank=950 core
// @furki export=cityBuoys,cityJetty,buoyAt,cityPortJetty,stepBuoys,buoyLean,PBUOY,cityWet,cityStill,cityCurrent,LADDERS,cityLadders,ladderAt,ladderGoal,waterNext,cityWaterAt,ladderExit
// @furki export=cityBoatExit,PREWARM,cityPrewarm,CFACE,cityFaceDry
// @furki switch=PREWARM url=prewarm default=on z=Z231 d=D156 v=v223 — PREWARM=0: the town's water tables (ladders, the way to them, the current) made on first use again (water_city.js PREWARM)
// furki sandbox — Z134 (Michał 3.12: „Jazda po wodzie, ślady hamowania na wodzie i przede wszystkim prąd wody w poprzek mostu!”, OWN):
// the town's water works like the estate's river. A car that leaves a quay at speed flies on and drops, any car in the water sinks and its
// driver swims (sim.js stepWater, now in the town too). The current runs along each arm of the river — a long water rectangle flows along
// its long side (an arm north–south flows south, one west–east flows east), a dock has none. You swim with it and climb out where you touch
// a quay with a free pavement behind it (the town has no steps; any edge will do); out of strength after SWIM.max steps you drown. People
// pushed into the water swim to the nearest edge. The waves drawn (view_city.js) flow with the same current.
const CWAT = { dock: 12, out: 3, step: 0.02 };
// v275f (D1925; the newcomer's probe, 10 min on the keys: drowned, „wracasz do gry pieszo, na chodniku obok” — on the quay's edge, still facing the way
// he swam — and with ↑ held he was in the water again within a second: 12 drownings in a row): the one who comes back on foot in the town faces
// dry land — his heading kept unless CFACE.d b along it is water, then the nearest turn by 45° (the way back first) that is dry (d 0: as v274)
const CFACE = { d: 3 };
function cityFaceDry(x, y, hd) {   // the heading for one coming back at (x, y)
  if (!(typeof MAPCAP === 'object' && MAPCAP && MAPCAP.city) || !(CFACE.d > 0)) return hd;
  const wet = (h) => { for (let d = 1; d <= CFACE.d; d++) if (cityWaterAt(x + d * Math.sin(h * D2R), y + d * Math.cos(h * D2R))) return true; return false; };
  if (!wet(hd)) return hd; for (const t of [180, 135, 225, 90, 270, 45, 315]) if (!wet(hd + t)) return ((hd + t) % 360 + 360) % 360; return hd; }
function cityWaterAt(x, y) { if (MAPCAP.waterShapes) return wpShape(x, y); for (const Q of CITY.water) if (x > Q[0] && x < Q[1] && y > Q[2] && y < Q[3]) return Q; return null; }
const cityStill = (x0, x1, y0, y1) => Math.max(x1 - x0, y1 - y0) < CWAT.dock   // a dock (Z117 port: and the canal — it leads to the basins, nowhere further)
  || (!!CITY.port && !!CITY.port.canal && x0 === CITY.port.canal[0] && x1 === CITY.port.canal[1] && y0 === CITY.port.canal[2] && y1 === CITY.port.canal[3])
  || isSea([x0, x1, y0, y1]);   // Z190 coast: the sea round the island is still (coast.js)
function cityCurrent(x, y) {   // [dx, dy] a step: along the arm's long side, nothing in a dock
  if (MAPCAP.waterShapes) return wpCurrent(x, y);   // Z228: the shapes' water — along the river's line (water_poly.js)
  const Q = cityWaterAt(x, y); if (!Q) return [0, 0]; const w = Q[1] - Q[0], h = Q[3] - Q[2]; if (cityStill(...Q)) return [0, 0];
  return h > w ? [0, -SWIM.current] : [SWIM.current, 0]; }
const cityWet = (x, y) => inWater(x, y) || underLow(x, y);   // Z117 port: under a fixed bridge's deck the water goes on (underLow: never in v164's town)
const dryFree = (x, y) => !cityWet(x, y) && !FIXED.some((F) => x > F.x0 - 0.1 && x < F.x1 + 0.1 && y > F.y0 - 0.1 && y < F.y1 + 0.1);
function cityShore(x, y) {   // the nearest free pavement point within CWAT.out b (8 directions, 0.1 b steps), or null
  let best = null; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, dx = Math.sin(a), dy = Math.cos(a);
    for (let d = 0.1; d <= CWAT.out; d += 0.1) { const px = x + dx * d, py = y + dy * d; if (!dryFree(px, py)) continue; if (!best || d < best.d) best = { x: px, y: py, d }; break; } }
  return best; }
// v275k (D1966; chaos-miasto-7: a swimmer wedged 446 steps inside a drawbridge's railing — world_city.js cityRails stands the rails 0.08 b outside
// the deck, over the water): a railing (a bridge's, a pier's) is a wall to one in the water — no step of his ends inside one. Under a fixed deck the
// water goes on (Z117 port: he swims on under it), so a step into its railing carries him across it; by a drawbridge or a pier — along it (off: as v274)
const SWRAIL = { on: true, gap: 0.01 };
const swRail = (x, y) => (SWRAIL.on ? fixedNear(x, y, x, y).find((F) => F.kind !== 'tree' && x > F.x0 && x < F.x1 && y > F.y0 && y < F.y1) : null);
function swRailStep(f, nx, ny, wet) {   // (nx, ny) inside a railing: across it when the water goes on beyond, else along it, else where he was
  const F = swRail(nx, ny); if (!F) return [nx, ny]; const g = SWRAIL.gap, hz = F.x1 - F.x0 >= F.y1 - F.y0;
  const across = hz ? [nx, ny >= f.y ? F.y1 + g : F.y0 - g] : [nx >= f.x ? F.x1 + g : F.x0 - g, ny];
  for (const q of [across, [nx, f.y], [f.x, ny], [f.x, f.y]]) if (wet(q[0], q[1]) && !swRail(q[0], q[1])) return q;
  return [f.x, f.y]; }
function citySwimStep(W, nx, ny, P) {   // a swimming step (citySwim0) that never ends inside a railing (SWRAIL)
  const q = citySwim0(W, nx, ny, P), f = P.foot; if (!f.swim || !swRail(q[0], q[1])) return q;
  return swRailStep(f, q[0], q[1], (x, y) => cityWet(x, y) && !bayHull(x, y)); }
function citySwim0(W, nx, ny, P) {   // a swimming step: within the water; onto a free quay — out (Z354, D551: the ship's hull a wall, bay.js bayHull)
  const f = P.foot, wet = (x, y) => cityWet(x, y) && !bayHull(x, y); if (wet(nx, ny)) return [nx, ny];
  if (bayHull(nx, ny)) return wet(nx, f.y) ? [nx, f.y] : wet(f.x, ny) ? [f.x, ny] : [f.x, f.y];   // (along its side)
  if (LADDERS.on) return wet(nx, f.y) ? [nx, f.y] : wet(f.x, ny) ? [f.x, ny] : [f.x, f.y];   // Z210: the quay is a wall — along it, out only up a ladder
  if (dryFree(nx, ny)) { f.swim = null; event(W, 'door', 'wychodzisz z wody na nabrzeże', P.id); return [nx, ny]; }
  return [f.x, f.y]; }
function cityStepSwim(W, P) {
  const f = P.foot;
  if (f && f.swim && !cityWet(f.x, f.y) && !(MPFIX.on && onDeck(f.x, f.y))) f.swim = null;   // (MPFIX, Z47: the ferry's deck passing over a swimmer
  // is not dry land for him — he swims on under it, never scooped up; ferry.js riders skip swimmers)
  if (f && f.swim && !P.dead) { f.swim.t++; const [cx, cy] = cityCurrent(f.x, f.y), ax = f.x + cx, ay = f.y + cy;
    if (cityWet(ax, ay) && !bayHull(ax, ay)) [f.x, f.y] = swRailStep(f, ax, ay, (x, y) => cityWet(x, y) && !bayHull(x, y));   // (v275k SWRAIL: the current too)
    const l = LADDERS.on && ladderAt(f.x, f.y);   // Z210: at a ladder's foot — up it onto the quay
    if (l) { [f.x, f.y] = l.top; f.swim = null; event(W, 'door', 'wychodzisz po drabince na nabrzeże', P.id); }
    else if (f.swim.t > SWIM.max) { drown(W, f.x, f.y, 'p1'); f.swim = null; playerDies(W, 'zabrakło sił — utonąłeś (K6)', P); } }
}
function cityWaterPeds(W) {   // once a step (sim.js stepWater): people in the water swim to the shore; the dead drift away
  for (const p of W.peds) { if (p.mode === 'dead' || p.mode === 'gone' || p.mode === 'carried' || p.mode === 'zjazd') continue;   // (Z385: over the water in the chute)
    if (p.mode !== 'swim' && inWater(p.x, p.y)) { p.mode = 'swim'; p.swimT = 0; }
    if (p.mode !== 'swim') continue; p.swimT++; const [cx, cy] = cityCurrent(p.x, p.y); if (inWater(p.x + cx, p.y + cy)) { p.x += cx; p.y += cy; }
    const s = LADDERS.on ? ladderGoal(p.x, p.y) : cityShore(p.x, p.y);   // Z210: to the nearest ladder, up it
    if (s) { const d = Math.hypot(s.x - p.x, s.y - p.y) || 1e-9; p.h = Math.atan2(s.x - p.x, s.y - p.y) / D2R;
      if (s.up || (!LADDERS.on && d <= CWAT.step + 0.12)) { p.x = s.x; p.y = s.y; p.mode = 'walk'; reroute(p); continue; } p.x += (s.x - p.x) / d * CWAT.step; p.y += (s.y - p.y) / d * CWAT.step; }
    if (p.swimT > SWIM.max) { drown(W, p.x, p.y, p.col); p.mode = 'gone'; } }
  for (const b of W.floaters) { b.t++; const [cx, cy] = cityCurrent(b.x, b.y); b.x += cx; b.y += cy; } W.floaters = W.floaters.filter((b) => inWater(b.x, b.y));
}
// Z117, slice 7 (PROJEKT-PLANSZY: „woda z bojami”, motorówka, OWN): buoys mark the fairway along each long arm of the river — red by
// one bank, green by the other, every 9 b — and a boat glances off them; a motorboat waits at a jetty in Stary Port's eastern basin:
// take it with the door key from the quay, drive it on any water, get off onto the nearest free quay (or into the water)
const CBUOY = { every: 9, r: 0.16, minW: 5, minL: 30 }; let CITYBUOYS = null;
function cityBuoys() {   // made once, on first use (inWater is world.js's)
  if (CITYBUOYS) return CITYBUOYS; CITYBUOYS = []; if (MAPCAP.waterShapes) return (CITYBUOYS = wpBuoys());   // (Z228: along the river's line)
  for (const Q of CITY.water) { const w = Q[1] - Q[0], h = Q[3] - Q[2], along = h > w, L = along ? h : w, n = Math.floor(L / CBUOY.every);
    if (L < CBUOY.minL || Math.min(w, h) < CBUOY.minW || (CITY.port && Q === CITY.port.canal) || isSea(Q)) continue;   // (Z117 port: the canal has its mouths'
    // buoys; Z190: the sea none)
    for (let k = 1; k < n; k++) { const t = (along ? Q[2] : Q[0]) + k * L / n, red = k % 2 === 1, c = along ? Q[0] + w * (red ? 0.25 : 0.75) : Q[2] + h * (red ? 0.25 : 0.75);
      const x = along ? c : t, y = along ? t : c; if (inWater(x, y) && inWater(x + 0.5, y) && inWater(x - 0.5, y) && inWater(x, y + 0.5) && inWater(x, y - 0.5)) CITYBUOYS.push({ x, y, red }); } }
  return CITYBUOYS;
}
const buoyAt = (x, y) => cityBuoys().some((b) => Math.hypot(x - b.x, y - b.y) < CBUOY.r);
function cityJetty() {   // the eastern basin of Stary Port: the jetty at the middle of its west quay, the boat beside it
  const Q = CITY.water.filter((q) => q[1] - q[0] <= 12 && q[3] - q[2] >= 20).sort((a, b) => b[0] - a[0])[0]; if (!Q) return null;
  const y = (Q[2] + Q[3]) / 2; return { x: Q[0] + 0.75, y, quay: { x: Q[0] - 0.35, y }, pier: { x0: Q[0], x1: Q[0] + 0.4, y0: y - 0.9, y1: y + 0.9 } };
}
function cityBoatExit(W, P, st) {   // off the boat in the town: onto the nearest free quay within 1.5 b, else into the water
  const s = LADDERS.on ? ladderExit(st) : cityShore(st.x, st.y);   // Z210: onto a ladder's top or a jetty's quay
  if (s && s.d < 1.5) { P.foot.x = s.x; P.foot.y = s.y; event(W, 'door', 'wysiadasz z motorówki na nabrzeże', P.id); }
  else startSwim(W, st.x, st.y, st.heading, P);
}

// Z117 port (CITYMAP.port, OWN — PROJEKT-PLANSZY: „Gracz ze Stoczni może też wsiąść do motorówki przy osobnym pomoście poza pasem kursowania
// promu”, „Boje flankują wejścia do basenów, po uderzeniu wychylają się i wracają w okolice punktu kotwiczenia”): a second jetty with a
// motorboat on the island's east quay south of the ferry's line (maps.js port.jetty); two buoys at each basin's and dock's mouth on a chain —
// a boat's hull that reaches one shoves it (part of the boat's speed along the push, the boat loses a little), the chain pulls it back to
// its anchor and the swell damps it: back within 0.3 b of the anchor some 50 steps (2 s) after the last touch (z117_port_test).
// Deterministic, no draws: the same buoys for every player of a match. PBUOY: r its radius (the fairway buoys' 0.16), k the chain's pull
// a step, damp the speed kept a step, give the share of the boat's speed it takes, chain the most it strays, slow the boat's speed kept at
// a shove, lean its tilt per b of stray and per b/step of speed (drawn: view_city.js)
const PBUOY = { r: 0.16, k: 0.0015, damp: 0.95, give: 0.7, chain: 1.2, slow: 0.97, lean: [0.12, 2.5], leanMax: 0.2 };
function cityPortJetty() {   // the Stocznia jetty: the pier along the quay, the boat beside it, its bow out (maps.js port.jetty)
  const D = CITY.port && CITY.port.jetty; if (!D) return null;
  return { name: D.name, x: D.x + 0.75, y: D.y, h: D.h, quay: { x: D.x - 0.35, y: D.y }, pier: { x0: D.x, x1: D.x + 0.4, y0: D.y - 0.9, y1: D.y + 0.9 } };
}
function cityPortWorld(W, mk) {   // newCityWorld with the port on: the Stocznia boat (after every other vehicle) and the buoys at their anchors
  const J = cityPortJetty(); if (J) { W.jetties = [...(W.jetties || []), J]; W.veh.push({ ...mk('BOAT', J.x, J.y, J.h), t: VT.BOAT, home: J.name }); }
  W.buoys = CITY.port.gates.map(([x, y]) => ({ ax: x, ay: y, x, y, vx: 0, vy: 0 }));
}
function buoyShove(b, V) {   // a boat's hull reaching the buoy: it is put on the hull's edge and takes part of the boat's speed along the push
  const o = obb(V), dx = b.x - V.st.x, dy = b.y - V.st.y, u = dx * o.f[0] + dy * o.f[1], s = dx * o.r[0] + dy * o.r[1], R = PBUOY.r;
  let px, py, nx, ny;
  if (Math.abs(u) <= o.hl && Math.abs(s) <= o.hw) {   // its middle inside the hull: out over the nearer side
    const ax = o.hl - Math.abs(u) < o.hw - Math.abs(s), su = Math.sign(u) || 1, ss = Math.sign(s) || 1;
    [nx, ny] = ax ? [o.f[0] * su, o.f[1] * su] : [o.r[0] * ss, o.r[1] * ss];
    const eu = ax ? su * (o.hl + R) : u, es = ax ? s : ss * (o.hw + R); px = V.st.x + o.f[0] * eu + o.r[0] * es; py = V.st.y + o.f[1] * eu + o.r[1] * es; }
  else { const cu = clamp(u, -o.hl, o.hl), cs = clamp(s, -o.hw, o.hw), cx = V.st.x + o.f[0] * cu + o.r[0] * cs, cy = V.st.y + o.f[1] * cu + o.r[1] * cs, d = Math.hypot(b.x - cx, b.y - cy);
    if (d >= R) return false; nx = (b.x - cx) / d; ny = (b.y - cy) / d; px = cx + nx * R; py = cy + ny * R; }
  const [vx, vy] = velOf(V.st), vn = Math.max(0, vx * nx + vy * ny);
  if (cityWet(px, py)) { b.x = px; b.y = py; } b.vx += nx * vn * PBUOY.give; b.vy += ny * vn * PBUOY.give; V.st.v *= PBUOY.slow; return true;
}
function stepBuoys(W) {   // once a step (sim.js stepWater): shoved by any boat, pulled back by the chain, held in the water
  for (const b of W.buoys) {
    let hit = false; for (const V of W.veh) if (V.t.boat && V.sinkT == null && Math.abs(V.st.x - b.x) < 1 && Math.abs(V.st.y - b.y) < 1 && buoyShove(b, V)) hit = true;
    if (hit) b.hitT = W.cycle;
    const x0 = b.x, y0 = b.y; b.vx = (b.vx + (b.ax - b.x) * PBUOY.k) * PBUOY.damp; b.vy = (b.vy + (b.ay - b.y) * PBUOY.k) * PBUOY.damp; b.x += b.vx; b.y += b.vy;
    const ox = b.x - b.ax, oy = b.y - b.ay, L = Math.hypot(ox, oy);
    if (L > PBUOY.chain) { b.x = b.ax + ox / L * PBUOY.chain; b.y = b.ay + oy / L * PBUOY.chain; const out = (b.vx * ox + b.vy * oy) / L;   // the chain taut
      if (out > 0) { b.vx -= out * ox / L; b.vy -= out * oy / L; } }
    if (!cityWet(b.x, b.y)) { b.x = x0; b.y = y0; b.vx = 0; b.vy = 0; } }   // (against a quay it stops)
}
const buoyLean = (b) => { const k = PBUOY.lean, lx = (b.x - b.ax) * k[0] + b.vx * k[1], ly = (b.y - b.ay) * k[0] + b.vy * k[1], L = Math.hypot(lx, ly);   // its top's tilt
  return L > PBUOY.leanMax ? [lx / L * PBUOY.leanMax, ly / L * PBUOY.leanMax] : [lx, ly]; };

// Z210 (Michał 5.12, the scene „nabrzeże”: „schodki wyglądają jak zniekształcone… Zastąp je drabinką… w mieście z wody można wyjść w dowolnym
// miejscu — powinniśmy to poprawić i dodać więcej schodków lub drabinek”, OWN): ladders in the town's quay walls — one every LADDERS.every b
// along every quay with a free pavement above it (shifted up to 2 b to find one, none under a bridge's deck), one beside each jetty's pier. Out
// of the water only up a ladder (as up the estate's steps): a swimmer within reach of its foot climbs to its top; anywhere else the quay is a
// wall he slides along. People in the water swim to the nearest ladder through the water (waterNext — round the island's corners, never into
// a quay); off a boat onto a ladder's top or a jetty's quay within 1.5 b, else into the water. LADDERS.on: false — out onto any free quay (v198).
const LADDERS = { on: true, every: 12, min: 3, top: 0.35, foot: 0.25, along: 0.5, across: 0.5, shift: [0, 0.5, -0.5, 1, -1, 1.5, -1.5, 2, -2], gap: 3 };
let CITYLADDERS = null, WJOINTS = null;
function cityLadders() {   // made once, on first use: { x, y (on the quay's line), hz, s (the water on its +s side), foot: [x, y], top: [x, y] }
  if (CITYLADDERS) return CITYLADDERS; const out = [], R = CITY.water, wetAt = (x, y) => R.some((q) => x > q[0] && x < q[1] && y > q[2] && y < q[3]);
  const deckNear = (x, y) => CITYW.decks.some((D) => x > D.x0 - 1 && x < D.x1 + 1 && y > D.y0 - 1 && y < D.y1 + 1   // (Z190 coast: only a deck over water by it —
    && (!CITYCOAST || R.some((q) => q[0] < Math.min(D.x1, x + 1) && q[1] > Math.max(D.x0, x - 1) && q[2] < Math.min(D.y1, y + 1) && q[3] > Math.max(D.y0, y - 1))));   // the ring's
  // decks run along the sea's quay on land)
  const make = (hz, e, s, t) => { const P = (u, v) => (hz ? [u, v] : [v, u]), foot = P(t, e + s * LADDERS.foot), top = P(t, e - s * LADDERS.top), [x, y] = P(t, e);
    if (!cityWet(...foot) || underLow(...foot) || !dryFree(...top) || deckNear(x, y)) return null;
    if (out.some((l) => Math.hypot(l.x - x, l.y - y) < LADDERS.gap)) return null; return { x, y, hz, s, foot, top }; };
  if (MAPCAP.waterShapes) return (CITYLADDERS = wpLadders((x, y, top, foot) => !underLow(...foot) && !deckNear(x, y), dryFree)
    .concat(typeof bayLadders === 'function' ? bayLadders(dryFree) : []));   // (Z3: the marina's jetties, bay.js)   // Z228: along the shapes' quays (water_poly.js)
  const put = (hz, e, s, t) => { for (const d of LADDERS.shift) { const l = make(hz, e, s, t + d); if (l) { out.push(l); return; } } };
  for (const J of [cityJetty(), PORTON ? cityPortJetty() : null]) if (J) put(false, J.pier.x0, 1, J.pier.y1 + 0.8);   // beside each jetty's pier
  if (CITYCOAST) out.push(...coastLadders(dryFree));   // Z188/Z195: the jetties', the pier's, the beach's exits (coast.js)
  for (const Q of R) for (const [hz, e, a0, a1, s] of [[true, Q[2], Q[0], Q[1], 1], [true, Q[3], Q[0], Q[1], -1], [false, Q[0], Q[2], Q[3], 1], [false, Q[1], Q[2], Q[3], -1]]) {
    let st = null;   // the runs of this side with land (not more water) beyond, a ladder every LADDERS.every b of each
    for (let t = a0; t <= a1 + 1e-9; t += 0.25) { const ok = t < a1 - 1e-9 && !(hz ? wetAt(t + 0.125, e - s * 0.05) : wetAt(e - s * 0.05, t + 0.125))
        && !(CITYCOAST && coastShore(hz, e, s, t + 0.125));   // (Z188: the beach's shore has its exits)
      if (ok && st == null) st = t; if (ok || st == null) continue; const L = Math.min(t, a1) - st, n = Math.max(1, Math.round(L / LADDERS.every));
      if (L >= LADDERS.min) for (let k = 0; k < n; k++) put(hz, e, s, st + (k + 0.5) * L / n); st = null; } }
  return (CITYLADDERS = out); }
// Z231 (D156): PREWARM — the water's tables that were made on first use (the ladders, the way to them through the water, the river's current) are
// made while the town's world is built: the first swimmer of the zatoka (8 players dispersed, step 771 of z231_rooms_test) cost the host one step
// of 71 ms, over the room's 43.5. They read only the map (its water, FIXED as built) — the same tables, the same steps after (z231_wallgrid_test).
// PREWARM.on false (build_core.sh PREWARM=0, the page ?prewarm=0): made on first use again.
const PREWARM = { on: CITYSW('prewarm', typeof FURKI_PREWARM !== 'undefined' ? FURKI_PREWARM : true) };
function cityPrewarm() { if (!PREWARM.on || !MAPCAP.city) return; cityLadders(); if (MAPCAP.waterShapes) { wpCurrentBuild(); wpField(); } }   // (world_city.js newCityWorld)
function ladderAt(x, y) {   // the ladder whose foot a swimmer at (x, y) reaches, or null
  for (const l of cityLadders()) { const u = l.hz ? x - l.x : y - l.y, v = ((l.hz ? y : x) - (l.hz ? l.y : l.x)) * l.s; if (Math.abs(u) < LADDERS.along && v > -0.05 && v < LADDERS.across) return l; }
  return null; }
function waterNext(x, y, tx, ty) {   // where to head next on the way through the water to (tx, ty): there, when one water rectangle holds both, else the
  // middle of the first joint between rectangles on the shortest way (joints: where two rectangles overlap or touch along a side)
  if (MAPCAP.waterShapes) return wpNext(x, y, tx, ty);   // Z228 (water_poly.js)
  const R = CITY.water, inR = (i, px, py) => px >= R[i][0] && px <= R[i][1] && py >= R[i][2] && py <= R[i][3], n = R.length;
  if (!WJOINTS) { WJOINTS = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const a = R[i], b = R[j], x0 = Math.max(a[0], b[0]), x1 = Math.min(a[1], b[1]);
    const y0 = Math.max(a[2], b[2]), y1 = Math.min(a[3], b[3]); if (x0 <= x1 && y0 <= y1 && (x0 < x1 || y0 < y1)) WJOINTS.push({ i, j, p: [(x0 + x1) / 2, (y0 + y1) / 2] }); } }
  const from = [], to = []; for (let i = 0; i < n; i++) { if (inR(i, x, y)) from.push(i); if (inR(i, tx, ty)) to.push(i); }
  if (!from.length || !to.length || from.some((i) => to.includes(i))) return [tx, ty];
  const J = WJOINTS, d = J.map((q) => (from.includes(q.i) || from.includes(q.j) ? Math.hypot(q.p[0] - x, q.p[1] - y) : Infinity)), first = J.map((q, k) => k), done = J.map(() => false);
  let best = Infinity, go = null;
  for (;;) { let k = -1; for (let m = 0; m < J.length; m++) if (!done[m] && d[m] < Infinity && (k < 0 || d[m] < d[k])) k = m; if (k < 0) break; done[k] = true; const q = J[k];
    if (to.includes(q.i) || to.includes(q.j)) { const e = d[k] + Math.hypot(tx - q.p[0], ty - q.p[1]); if (e < best) { best = e; go = J[first[k]].p; } }
    for (let m = 0; m < J.length; m++) { const o = J[m]; if (done[m] || !(o.i === q.i || o.i === q.j || o.j === q.i || o.j === q.j)) continue;
      const e = d[k] + Math.hypot(o.p[0] - q.p[0], o.p[1] - q.p[1]); if (e < d[m]) { d[m] = e; first[m] = first[k]; } } }
  return go ? [...go] : [tx, ty]; }
function ladderGoal(x, y) {   // a swimmer's goal: { x, y, up } — up a ladder he is at (its top), else the next point towards the nearest ladder's foot
  const at = ladderAt(x, y); if (at) return { x: at.top[0], y: at.top[1], up: true }; let best = null, bd = Infinity;
  if (MAPCAP.waterShapes) { const q = wpGoal(x, y); if (q) return { x: q[0], y: q[1], up: false }; }   // Z228: down the field to the nearest ladder through the water
  for (const l of cityLadders()) { const d = Math.hypot(l.foot[0] - x, l.foot[1] - y) + (cityWaterAt(x, y) === cityWaterAt(...l.foot) ? 0 : 6); if (d < bd) { bd = d; best = l; } }
  if (!best) return null; const [nx, ny] = waterNext(x, y, ...best.foot); return { x: nx, y: ny, up: false }; }
function ladderExit(st) {   // off a boat: a ladder's top or a jetty's quay within 1.5 b ({ x, y, d }), or null
  let best = null; for (const p of [...cityLadders().map((l) => l.top), ...W0J(), ...(CITYCOAST || MAPCAP.waterShapes ? coastQuay(st) : [])]) { const d = Math.hypot(p[0] - st.x, p[1] - st.y);
    if (d < 1.5 && (!best || d < best.d)) best = { x: p[0], y: p[1], d }; }
  return best; }
const W0J = () => [cityJetty(), PORTON ? cityPortJetty() : null].filter(Boolean).map((J) => [J.quay.x, J.quay.y]);
