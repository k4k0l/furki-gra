// @furki rank=280 core
// @furki export=HELI,heliAt,heliAll,heliBox,heliWay,heliSched
// furki — Z276 (Michał 18.12: „…na terenie bazy lądowiska śmigłowców Huey”; D218, OWN): the base's two utility helicopters on the helipad
// (map_zatoka.js base.heli). Everything here is a function of the game's clock — where each one is, how high, its heading, its rotor's speed and
// angle — so every player, a guest too (his world's clock comes in each frame), sees the same helicopter in the same place with nothing sent.
// One stands with its blades still; the other flies a circuit every `every` steps (from `first`): it spools up (its rotor from still to full in
// HELI.spool steps, the rotor wash raising dust), lifts to a hover, turns onto its way, flies round the base and the town's edge (over Fabryczna,
// the forest, the bay) climbing to HELI.cruise storeys, comes back to a hover over its pad, turns back, sets down and spools down. On the ground a
// helicopter stands as a wall does (heliSolid, base_army.js stepBase): cars are pushed out of it with a knock, people round it; in the air it is
// no obstacle. Flying one is not in the game (D218: an open question). Loaded after base.js (milPath, milAt), before world.js.
const HELI = { L: 2.6, nose: 1.0, half: 0.42, rotor: 1.4, spool: 200, lift: 120, hover: 60, back: 60, land: 150, down: 300, alt: 1.5, cruise: 3.2, v: 0.12,
  climb: 0.18, rot: 0.95, ground: 0.12, step: 0.5 };   // (L: nose to the tail rotor, b; v: its mean speed on the circuit, b a step; rot: the rotor's
// radians a step at full speed; climb: the share of the circuit spent climbing at its start and coming down at its end; ground: below this it stands)
let HELIWAY = null, HELISCHED = null, HELIOUT = -1;   // HELIOUT — Z490 (v281g): the pad whose helicopter is a vehicle you fly (smiglowiec.js), not the clock's
const heliSS = (t) => { const u = Math.min(1, Math.max(0, t)); return u * u * (3 - 2 * u); };   // 0 → 1, flat at both ends
const heliEase = (t) => { const u = Math.min(1, Math.max(0, t)); return u * u * u * (u * (u * 6 - 15) + 10); };   // the circuit: off slowly, slowly in
const heliTurn = (a, b, u) => (a + ((((b - a) % 360) + 540) % 360 - 180) * u + 360) % 360;   // a heading turned towards b by the share u
function heliWay() {   // the circuit (once): from over its pad through the route's points back over it — a Catmull-Rom curve, a point every ~0.5 b
  if (HELIWAY) return HELIWAY; const H = MILBASE.D.heli, [px, py] = H.pads[H.fly], P = [[px, py], ...H.route, [px, py]], out = [];
  for (let i = 0; i < P.length - 1; i++) { const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
    const n = Math.max(2, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / HELI.step));
    for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map((a) => 0.5 * (2 * p1[a] + (p2[a] - p0[a]) * t + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * t2 + (3 * p1[a] - p0[a] - 3 * p2[a] + p3[a]) * t3))); } }
  out.push([px, py]); const Q = milPath(out, false); Q.T = Math.round(Q.len / HELI.v); return (HELIWAY = Q);
}
function heliSched() {   // the circuit's phases (once): [name, length in steps, the rotor's speed at its start and end]; I — the rotor's turn so far (∫ speed)
  if (HELISCHED) return HELISCHED; const K = HELI, T = heliWay().T, list = [];
  let t = 0, I = 0;
  for (const [k, n, r0, r1] of [['spool', K.spool, 0, 1], ['lift', K.lift, 1, 1], ['hover', K.hover, 1, 1], ['fly', T, 1, 1], ['back', K.back, 1, 1], ['land', K.land, 1, 1],
    ['down', K.down, 1, 0]]) { list.push({ k, t0: t, t1: t + n, n, r0, r1, I }); t += n; I += n * (r0 + r1) / 2; }
  return (HELISCHED = { list, end: t, I });
}
function heliAt(i, c) {   // helicopter i at step c: its place x y, height z in storeys, heading h, rotor speed rpm 0–1, rotor angle rot in radians, phase ph
  const H = MILBASE.D.heli, [px, py, ph] = H.pads[i], K = HELI;
  const still = { x: px, y: py, z: 0, h: ph, rpm: 0, rot: 0.6 + i * 0.9, ph: 'rest' };
  if (i !== H.fly || c < H.first) return still;
  const S = heliSched(), n = Math.floor((c - H.first) / H.every), u = c - H.first - n * H.every, base = n * S.I;
  const P = S.list.find((q) => u >= q.t0 && u < q.t1); if (!P) return { ...still, rot: still.rot + K.rot * (base + S.I) };
  const t = u - P.t0, f = t / P.n, rot = still.rot + K.rot * (base + P.I + t * P.r0 + (P.r1 - P.r0) * t * t / (2 * P.n)), rpm = P.r0 + (P.r1 - P.r0) * f;
  const Q = heliWay(), h0 = heliHead(Q, 0), h1 = heliHead(Q, Q.len - 0.01), o = { x: px, y: py, z: 0, h: ph, rpm, rot, ph: P.k };
  if (P.k === 'lift') o.z = K.alt * heliSS(f);
  else if (P.k === 'hover') { o.z = K.alt; o.h = heliTurn(ph, h0, heliSS(f)); }
  else if (P.k === 'fly') { const s = Q.len * heliEase(f), p = milAt(Q, s), up = heliSS(f / K.climb) * heliSS((1 - f) / K.climb);
    Object.assign(o, { x: p.x, y: p.y, z: K.alt + (K.cruise - K.alt) * up, h: heliHead(Q, s) }); }
  else if (P.k === 'back') { o.z = K.alt; o.h = heliTurn(h1, ph, heliSS(f)); }
  else if (P.k === 'land') o.z = K.alt * (1 - heliSS(f));
  return o;
}
function heliHead(Q, s) { const a = milAt(Q, Math.max(0, s - 0.6)), b = milAt(Q, Math.min(Q.len, s + 0.9));   // its heading along the way (smoothed)
  return Math.hypot(b.x - a.x, b.y - a.y) < 1e-6 ? a.h : (Math.atan2(b.x - a.x, b.y - a.y) / D2R + 360) % 360; }
function heliBox(a) {   // the ground footprint of a standing helicopter (its pad's heading: north, east, south or west), a box along the axes
  const q = Math.round(a.h / 90) % 4, f = HELI.nose, b = HELI.L - HELI.nose, w = HELI.half;
  const [x0, x1, y0, y1] = q === 0 ? [-w, w, -b, f] : q === 1 ? [-b, f, -w, w] : q === 2 ? [-w, w, -f, b] : [-f, b, -w, w];
  return { x0: a.x + x0, x1: a.x + x1, y0: a.y + y0, y1: a.y + y1 };
}
const heliAll = (c) => (MILBASE && MILBASE.D.heli ? MILBASE.D.heli.pads.map((_, i) => heliAt(i, c)).filter((_, i) => i !== HELIOUT) : []);   // (tests, the page)
function heliSolid(W) {   // base_army.js stepBase: a helicopter on the ground stands as a wall does — a car is pushed out of it (a knock, as on a wall),
  // a player or a soldier round it; up in the air it is no obstacle
  for (const a of heliAll(W.cycle)) { if (a.z > HELI.ground) continue; const B = heliBox(a), m = HELI.L + 1.6, near = (x, y) => Math.abs(x - a.x) < m && Math.abs(y - a.y) < m;
    for (const V of W.veh) { if (V.sinkT != null || V.air || !near(V.st.x, V.st.y)) continue; const o = obb(V), h = sat(o.poly, rectPoly(B), [[1, 0], [0, 1], o.f, o.r]);
      if (h && h.depth > 1e-6) { V.st.x += h.n[0] * (h.depth + 1e-4); V.st.y += h.n[1] * (h.depth + 1e-4); hitFixed(W, V, h.n, 'post'); } }
    for (const P of W.players) { const f = P.foot; if (f && !P.dead && near(f.x, f.y)) [f.x, f.y] = pushOutList([B], f.x, f.y, 0.1); }
    for (const p of W.peds) if (p.mil && near(p.x, p.y)) [p.x, p.y] = pushOutList([B], p.x, p.y, 0.09); }
}
