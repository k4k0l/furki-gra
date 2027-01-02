// @furki rank=397 core
// @furki export=RAILX,RAILXC,RAILW?,railwName,tunZ,railwAt,railwZ,railwPhase,railwTrain,railwTrains,railwOff,xingState,xingAhead,stepRailX,railwNear,xingNear,xingNoTurn
// @furki switch=RAILX url=railx default=on z=Z305 d=D430 v=v245 — RAILX=0: no village branch on zatoka (no track down from the loop, no trains on it, no
// @furki switch=RAILX — level crossings nor tunnel, nothing taken off its way): the board as v244
// @furki phase=stepRailX | po pchnięciach kroku (po railPeds) | zatoka (dane railw) | pociąg wiejski: przejazdy, uderzenia, piesi przed torem, rogatki, tunel
// furki — Z305 (Michał 19.12: „Kolejka powinna schodzić z estakady na poziom gruntu i robić jeszcze pętle po wsi … skomunikowane wszystkie
// dzielnice … przejazdy kolejowe!!! Z sygnalizacją lampkami i rogatkami, które można przełamać i wpaść pod pociąg :) Zaś w mniej ważnych
// miejscach tylko sygnalizację … kolejka powinna też w którejś części schodzić pod ziemię”; docs/design/kolejka-siec.md T2; K1 D410–D412,
// K2 D430–D433, OWN): the village branch of the loop. The board's data `railw` names the corners of a detour; spliced into the loop's edge that
// holds its two ends (railwPath) it gives the route of the village trains: the loop's own track and stations (rail.js) up to the switch on the
// north ring, down a ramp into Wieś Kościelna, its station, round behind the farmsteads, back under ulica Wiejska in a short tunnel (railtun.js),
// up the other ramp and onto the loop again, the loop's way. On the loop's track they run as its trains do (its speed, its stops at every
// station) half a quarter of its period behind one of them (railwOff): the village station's stop is as long as makes the route's period a whole
// number of the loop's quarters (D431) — they never meet a train of the loop. The timetable is a pure function of the step (a guest draws them
// from the frame's step alone). The level crossings come from the data — wherever the ground track crosses a street or a dirt road: a big one
// (the data's `big` streets) has lights and two half-barriers, a small one lights only. Their state is a function of the step (the timetable),
// except one bit of the world: a smashed barrier arm (W.railx.bm). The train never brakes for anything (P1 of the design): a car on the track is
// smashed and blows up, a walker or you on foot run over. The town's drivers stop at the lights and never drive onto the track without room past
// it (xingAhead, traffic.js); walkers wait off the track while a train is near. Nothing here draws a number.
const RAILXC = { v: RAILC.v, acc: RAILC.acc, dwell: RAILC.dwell, trains: 2, cars: RAILC.cars, carL: RAILC.carL, carW: RAILC.carW, gap: RAILC.gap, cut: RAILC.cut, bed: 0.6,
  warn: 105, delay: 20, armT: 30, clear: 15, stopQ: 0.55, breakV: 0.08, arm: 0.1, post: 0.12, step: 4.5, hold: 0.95, look: [0, 12, 24, 36, 48, 60], hitM: 0.08, fling: 1.5,
  side: 0.24, zGround: 0.35, noTurn: 4, clr: 1.1 };
// v … cut: the loop's (RAILC) — on its track a village train runs as its trains do; bed is the track bed's half width (a hit inside it), warn the
// steps of the lights before the first car is on the crossing, delay the steps after which the arms start down, armT the steps of their move,
// clear the steps after the last car before they go up, stopQ how far before the bed the stop line is, breakV the speed through a lowered arm
// that smashes it (slower is held), arm its half thickness, post a pillar's half side, step the pillars' spacing, hold how far off the middle
// line walkers are kept while a train comes, look the steps ahead they see it, noTurn how near a crossing's middle (and half the car's length
// more) no car of the town turns round (xingNoTurn), clr the half width of the branch's way cleared of trees, sheds and fences (railwClear)
const RAILX = { on: CITYSW('railx', typeof FURKI_RAILX !== 'undefined' ? FURKI_RAILX : true) };
function railwPath(M, D) {   // the loop's corners with each detour spliced in from the loop's edge that holds its first corner to the one that holds its
  // last (the same edge or a later one: Z348's metro leaves aleja Nadmorska and comes back where the loop turns north — D491)
  const P = M.rail && M.rail.path; if (!P) return null; const n = P.length, cuts = [];
  const k = (p, i) => { const A = P[i], B = P[(i + 1) % n], ux = B[0] - A[0], uy = B[1] - A[1], l2 = ux * ux + uy * uy;
    return Math.abs((p[0] - A[0]) * uy - (p[1] - A[1]) * ux) < 1e-6 ? ((p[0] - A[0]) * ux + (p[1] - A[1]) * uy) / l2 : -1; };
  for (const det of D.detours || [D.detour]) { const a = det[0], b = det[det.length - 1]; let f = null;
    for (let i = 0; i < n && !f; i++) { if (!(k(a, i) > 0)) continue;
      for (let j = i; j < n && !f; j++) if (j === i ? k(b, i) > k(a, i) && k(b, i) < 1 : k(b, j) > 0 && k(b, j) < 1) f = { i, j, det }; }
    if (!f) return null; cuts.push(f); }
  const out = []; for (let i = 0; i < n; i++) { out.push(P[i]); const f = cuts.find((c) => c.i === i); if (f) { out.push(...f.det); i = f.j; } }
  return out; }
function tunZ(T, x, y) {   // K2 (D432): the tunnel's level at a point of its line — −deep under its cover (`at`: from portal to portal), down from
  // the ground over `cut` b before each portal (its open cuts); null off it
  if (!T) return null; const [ax, ay, bx, by] = T.at, L = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / L, uy = (by - ay) / L;
  if (Math.abs((x - ax) * uy - (y - ay) * ux) > 0.05) return null; const k = (x - ax) * ux + (y - ay) * uy; if (k < -T.cut || k > L + T.cut) return null;
  return -T.deep * (k < 0 ? 1 + k / T.cut : k > L ? 1 - (k - L) / T.cut : 1); }
function railwBuild(M) {   // the route with its cut corners, its height along it, the crossings, the stations, the pillars, the timetable
  const D = M && M.railw && (typeof railmData === 'function' ? railmData(M.railw) : M.railw); if (!D || !RAILX.on) return null;   // (Z348: the metro)
  const C = RAILXC, P = D.ring ? railwPath(M, D) : D.path; if (!P) return null;
  const n = P.length, pts = [], segs = [], unit = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; };
  for (let i = 0; i < n; i++) { const B = P[i], a = unit(P[(i + n - 1) % n], B), b = unit(B, P[(i + 1) % n]);
    pts.push([B[0] - a[0] * C.cut, B[1] - a[1] * C.cut], [B[0] + b[0] * C.cut, B[1] + b[1] * C.cut]); }
  const mc = new Set(D.mdet || []), mOf = (i) => mc.has(P[Math.floor(i / 2) % n]) || (i % 2 === 1 && mc.has(P[(Math.floor(i / 2) + 1) % n]));   // (Z348: the metro's)
  const onRing = (x, y) => !!(D.ring && RAIL) && RAIL.segs.some((G) => { const k = (x - G.x) * G.ux + (y - G.y) * G.uy;
    return k > -0.01 && k < G.L + 0.01 && Math.abs((x - G.x) * G.uy - (y - G.y) * G.ux) < 0.02; });
  let L = 0; pts.forEach((A, i) => { const B = pts[(i + 1) % pts.length], d = Math.hypot(B[0] - A[0], B[1] - A[1]);
    segs.push({ x: A[0], y: A[1], ux: (B[0] - A[0]) / d, uy: (B[1] - A[1]) / d, s: L, L: d, cut: i % 2 === 0, ring: onRing((A[0] + B[0]) / 2, (A[1] + B[1]) / 2) });
    if (mOf(i) && !segs[i].ring) segs[i].m = 1; L += d; });
  const zAt = (x, y) => {   // the level over a point of the route: on a ramp from lv down to 0, in the tunnel and its cuts (railtun.js), on the
    // ground in the `low` rect, else the deck's level (the loop's)
    for (const [ax, ay, bx, by] of D.ramps) { const ux = bx - ax, uy = by - ay, l2 = ux * ux + uy * uy, k = ((x - ax) * ux + (y - ay) * uy) / l2;
      if (k >= 0 && k <= 1 && Math.abs((x - ax) * uy - (y - ay) * ux) / Math.sqrt(l2) < 0.05) return D.lv * (1 - k); }
    for (const T of D.tunnels || [D.tunnel]) { const t = tunZ(T, x, y); if (t != null) return t; }   // (Z348: the metro's tunnel too)
    if (D.lows) return D.lows.some(([x0, x1, y0, y1]) => x >= x0 && x <= x1 && y >= y0 && y <= y1) ? 0 : D.lv;
    const r = D.low || D.up; if (!r) return 0; const [x0, x1, y0, y1] = r, inR = x >= x0 && x <= x1 && y >= y0 && y <= y1; return D.low ? (inR ? 0 : D.lv) : inR ? D.lv : 0; };
  const at = (s) => { s = ((s % L) + L) % L; let G = segs[0]; for (const Q of segs) if (Q.s <= s) G = Q; const d = s - G.s; return [G.x + G.ux * d, G.y + G.uy * d]; };
  const zs = []; for (let s = 0; s <= L + 0.25; s += 0.25) zs.push(zAt(...at(s)));
  for (const G of segs) { G.z0 = zAt(G.x, G.y); G.z1 = zAt(G.x + G.ux * G.L, G.y + G.uy * G.L); }
  const xs = [], runs = cityRuns(M), big = new Set(D.big || []);   // the crossings: the ground stretches against the streets, then the dirt roads
  for (const G of segs) { if (G.cut || G.ring) continue; const hz = Math.abs(G.ux) > 0.5;
    for (const R of runs) { if (R.hz === hz) continue; const u = hz ? G.y : G.x, a = hz ? G.x : G.y, b = a + (hz ? G.ux : G.uy) * G.L;
      if (u < R.a - 0.01 || u > R.b + 0.01 || R.c < Math.min(a, b) + 1 || R.c > Math.max(a, b) - 1) continue;
      const k = Math.abs(R.c - a), x = hz ? R.c : G.x, y = hz ? G.y : R.c; if (Math.abs(zAt(x, y)) > 0.01) continue;   // (none over a ramp nor the tunnel)
      xs.push({ x, y, s: G.s + k, hz: R.hz, c: R.c, u, w: R.w, name: (R.o && R.o.name) || 'ulica', big: big.has(R.o && R.o.name), dirt: false }); } }
  for (const T of M.dirt || []) for (let i = 1; i < T.pts.length; i++) { const [px, py] = T.pts[i - 1], [qx, qy] = T.pts[i];
    for (const G of segs) { if (G.cut || G.ring) continue; const ex = G.ux * G.L, ey = G.uy * G.L, rx = qx - px, ry = qy - py, den = ex * ry - ey * rx; if (Math.abs(den) < 1e-9) continue;
      const k = ((px - G.x) * ry - (py - G.y) * rx) / den, m = ((px - G.x) * ey - (py - G.y) * ex) / den; if (k <= 0 || k >= 1 || m <= 0 || m >= 1) continue;
      const x = G.x + ex * k, y = G.y + ey * k; if (Math.abs(zAt(x, y)) > 0.01) continue;
      xs.push({ x, y, s: G.s + G.L * k, hz: Math.abs(rx) >= Math.abs(ry), c: Math.abs(rx) >= Math.abs(ry) ? y : x, u: Math.abs(rx) >= Math.abs(ry) ? x : y, w: T.w,
        name: T.name, big: false, dirt: true, d: [rx / Math.hypot(rx, ry), ry / Math.hypot(rx, ry)] }); } }
  xs.sort((A, B) => A.s - B.s); xs.forEach((X, i) => { X.i = i; X.tu = X.hz ? [0, 1] : [1, 0]; });   // tu: the track's way across the road (for the arms)
  const sOf = (x, y) => { const G = segs.find((Q) => !Q.cut && Math.abs((x - Q.x) * Q.uy - (y - Q.y) * Q.ux) < 0.01 && (x - Q.x) * Q.ux + (y - Q.y) * Q.uy >= -0.01
    && (x - Q.x) * Q.ux + (y - Q.y) * Q.uy <= Q.L + 0.01); return G ? { G, s: G.s + (x - G.x) * G.ux + (y - G.y) * G.uy } : null; };
  const own = D.stations.map(([name, x, y, side]) => { const { G, s } = sOf(x, y), nn = { N: [0, 1], S: [0, -1], E: [1, 0], W: [-1, 0] }[side], e = [Math.abs(G.ux), Math.abs(G.uy)];
    const h = D.plat / 2, a = [x + e[0] * h + nn[0] * 0.5, y + e[1] * h + nn[1] * 0.5], b = [x - e[0] * h + nn[0] * 1.5, y - e[1] * h + nn[1] * 1.5];
    const m = !!(D.mst && D.mst.includes(name));
    return { name, x, y, n: nn, e, s, own: true, m, plat: { x0: Math.min(a[0], b[0]), x1: Math.max(a[0], b[0]), y0: Math.min(a[1], b[1]), y1: Math.max(a[1], b[1]) } }; });
  const loop = D.ring && RAIL ? RAIL.st.map((S) => { const q = sOf(S.x, S.y); return q && { name: S.name, x: S.x, y: S.y, n: S.n, e: S.e, s: q.s, ring: S.k, plat: S.plat }; })
    .filter(Boolean) : [];
  const st = [...loop, ...own].sort((A, B) => A.s - B.s); st.forEach((S, k) => { S.k = k; });
  const posts = [];   // the branch's pillars (the loop's own stand already): in pairs on a street's two pavements (off its junctions), single ones under a ramp
  for (const G of segs) { if (G.cut || G.ring) continue; const nx = -G.uy, ny = G.ux; let last = -1e9;
    for (let t = 1; t <= G.L - 1; t += 0.5) { const x = G.x + G.ux * t, y = G.y + G.uy * t, z = zAt(x, y); if (z < 0.6 || t - last < C.step) continue;
      const R = runs.find((Q) => Q.hz === Math.abs(G.ux) > 0.5 && Math.abs(Q.c - (Q.hz ? y : x)) < 0.01 && (Q.hz ? x : y) >= Q.a && (Q.hz ? x : y) <= Q.b);
      if (runs.some((Q) => Q.hz !== (Math.abs(G.ux) > 0.5) && Math.abs((Q.hz ? y : x) - Q.c) < Q.w / 2 + 1.5 && (Q.hz ? x : y) >= Q.a - 1 && (Q.hz ? x : y) <= Q.b + 1)) continue;
      const q = R ? R.w / 2 + C.post + 0.3 : 0, pp = q ? [[x + nx * q, y + ny * q], [x - nx * q, y - ny * q]] : [[x, y]];
      if (pp.some(([px, py]) => FIXED.some((F) => F.kind !== 'tree' && px + 0.3 > F.x0 && px - 0.3 < F.x1 && py + 0.3 > F.y0 && py - 0.3 < F.y1))) continue;
      if (G.m && pp.some(([px, py]) => diagIn(px, py, C.post + 0.3))) continue;   // (Z348: none on a diagonal street)
      for (const [px, py] of pp) posts.push({ x: px, y: py, z, beam: q ? { x, y, nx, ny, q } : null }); last = t; } }
  // the timetable (D431): the loop's legs between stations (its speed, its braking, its stops); the stop at the village station as long as makes
  // the period a whole number q of the loop's quarters — on the loop's track the village trains run half a quarter behind its trains (railwOff)
  const legs = [], ta = C.v / C.acc, da = C.v * ta, Q = D.ring && RAIL ? RAIL.T / RAILC.trains : 0;
  const run = (d) => (d >= da ? { vm: C.v, tt: d / C.v + ta } : { vm: Math.sqrt(d * C.acc), tt: 2 * Math.sqrt(d * C.acc) / C.acc });
  const gaps = st.map((S, k) => (st.length === 1 ? L : ((st[(k + 1) % st.length].s - S.s) % L + L) % L)), T0 = st.reduce((a, S, k) => a + C.dwell + run(gaps[k]).tt, 0);
  const q = Q ? Math.ceil(T0 / Q - 1e-9) : 0, pad = Q ? q * Q - T0 : 0, nOwn = st.filter((S) => S.own).length; let T = 0;   // K3 (D438): the pad
  // shared by the village's own stations (two: 292 steps each, not one of 657)
  const pd = D.mdet && Q ? railwPads(st, gaps, run, Q) : null; if (pd) RAILXC.trains = RAILM.trains;   // Z348 (D492): a pad per branch, three trains
  st.forEach((S, k) => { const dw = C.dwell + (pd ? pd[k] : S.own ? pad / nOwn : 0); S.dwell = dw; legs.push({ t0: T, T: dw, s0: S.s, d: 0, k }); T += dw;
    const r = run(gaps[k]); legs.push({ t0: T, T: r.tt, s0: S.s, d: gaps[k], k: -1, vm: r.vm, to: (k + 1) % st.length }); T += r.tt; });
  return { lv: D.lv, name: D.name, segs, L, zs, xs, st, posts, legs, T, Q, q: pd ? Math.round(T / Q) : q, up: D.up, ramps: D.ramps, low: D.low,
    tunnel: D.tunnel || null, tunnels: D.tunnels || (D.tunnel ? [D.tunnel] : []), ring: !!D.ring, metro: !!D.mdet, mname: D.mname || null };
}
function railwPads(st, gaps, run, Q) {   // Z348 (D492, OWN): with two branches each its own stations' stop: after the first (the metro) the green runs
  // within RAILM.win steps of half a quarter behind a loop train (the shortest stop that gets it there — never nearer a loop train than the loop's
  // stop and its braking), after the last (the village) exactly half a quarter behind again (the period a whole number of quarters, D431)
  const C = RAILXC, n = st.length, pd = Array(n).fill(0), wrap = (x) => ((x % Q) + Q * 1.5) % Q - Q / 2, groups = [];
  for (let k = 0; k < n; k++) { const S = st[k]; if (!S.own) continue; const g = groups[groups.length - 1];
    if (g && g.m === S.m && g.ks[g.ks.length - 1] === k - 1) g.ks.push(k); else groups.push({ m: S.m, ks: [k] }); }
  let dev = 0;
  groups.forEach((g, i) => { const a = (g.ks[0] - 1 + n) % n, b = (g.ks[g.ks.length - 1] + 1) % n; let Tg = 0;
    for (let k = a; k !== b; k = (k + 1) % n) Tg += C.dwell + run(gaps[k]).tt;
    const Tl = ((RAIL.legs[2 * st[b].ring].t0 - RAIL.legs[2 * st[a].ring].t0) % RAIL.T + RAIL.T) % RAIL.T, x = dev + Tg - Tl;
    const p = i === groups.length - 1 ? ((-x % Q) + Q) % Q : Math.abs(wrap(x)) <= RAILM.win ? 0 : (((-RAILM.win - x) % Q) + Q) % Q;
    dev = wrap(x + p); g.ks.forEach((k) => { pd[k] = p / g.ks.length; }); g.pad = p; });
  return pd; }
const RAILW = MAPCAP.railx ? railwBuild(CITY) : null;   // v245: by the capability alone (z233_coupling, MAPCAP: no CITY? site)
const railwName = (c = 0) => (RAILW && RAILW.metro ? ['zielony pociąg', 'zielonego pociągu', 'zielonym pociągiem']   // Z348 (review zuwB): the green trains by
  : ['pociąg wiejski', 'pociągu wiejskiego', 'pociągiem wiejskim'])[c];   // name — with the metro they go to the city too (c: 0 nominative, 1 genitive, 2 instrumental)
if (RAILW && typeof railmThru === 'function') railmThru(RAILW);   // Z349 (D493): the buildings the metro's deck goes through (railm.js)
function railwOff(j) {   // train j's shift in its timetable: on the loop's track half a quarter of the loop's period behind one of its trains, the
  // two of them a whole number of quarters apart (D431: neither ever meets a train of the loop)
  const R = RAILW; return R.Q ? -R.Q / 2 + j * R.Q * Math.round(R.q / RAILXC.trains) : j * R.T / RAILXC.trains; }
const railwTT = (t, j) => { const R = RAILW; return ((t + railwOff(j)) % R.T + R.T) % R.T; };
function railwAt(s) {   // the point at s along the route
  const R = RAILW; s = ((s % R.L) + R.L) % R.L; let lo = 0, hi = R.segs.length - 1;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (R.segs[m].s <= s) lo = m; else hi = m - 1; }
  const G = R.segs[lo], d = s - G.s; return [G.x + G.ux * d, G.y + G.uy * d]; }
const railwZ = (s) => { const R = RAILW, k = (((s % R.L) + R.L) % R.L) / 0.25, i = Math.floor(k), a = R.zs[i] ?? 0, b = R.zs[i + 1] ?? a; return a + (b - a) * (k - i); };
function railwPhase(t, j) {   // train j at step t: s — its middle along the route; k — the station it stands at (−1: running), u — steps in the leg
  const R = RAILW, tt = railwTT(t, j); let lo = 0, hi = R.legs.length - 1;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (R.legs[m].t0 <= tt) lo = m; else hi = m - 1; }
  const G = R.legs[lo], u = tt - G.t0; if (G.k >= 0) return { s: G.s0, k: G.k, u, v: 0 };
  const a = RAILXC.acc, tA = G.vm / a, x = u < tA ? a * u * u / 2 : u > G.T - tA ? G.d - a * (G.T - u) ** 2 / 2 : a * tA * tA / 2 + G.vm * (u - tA);
  return { s: (G.s0 + x) % R.L, k: -1, u, v: u < tA ? a * u : u > G.T - tA ? a * (G.T - u) : G.vm, to: G.to }; }
function railwTrain(t, j) {   // train j's cars at step t: the middle, the heading, the unit forward, the level (on two bogies: a cut corner's chord)
  const C = RAILXC, p = railwPhase(t, j), cars = [];
  for (let k = 0; k < C.cars; k++) { const sc = p.s + ((C.cars - 1) / 2 - k) * (C.carL + C.gap), a = railwAt(sc + C.carL / 3), b = railwAt(sc - C.carL / 3);
    const d = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; cars.push({ x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, h: Math.atan2(a[0] - b[0], a[1] - b[1]) / D2R,
      f: [(a[0] - b[0]) / d, (a[1] - b[1]) / d], z: railwZ(sc), s: sc }); }
  return { j, s: p.s, k: p.k, v: p.v, u: p.u, to: p.to, cars }; }
const railwTrains = (t) => (RAILW ? Array.from({ length: RAILXC.trains }, (_, j) => railwTrain(t, j)) : []);
function xingWindows(R) {   // each crossing: the steps of the period train 0 is on it ([a, b], unrolled over the period's end)
  const C = RAILXC, half = (C.cars * C.carL + (C.cars - 1) * C.gap) / 2;
  for (const X of R.xs) { const on = []; for (let t = 0; t < R.T; t++) { const p = railwPhase(t - railwOff(0), 0), d = Math.abs((((p.s - X.s) % R.L) + R.L * 1.5) % R.L - R.L / 2);
      on.push(d < half + X.w / 2 + 0.3); }
    const win = []; let a = -1; for (let t = 0; t <= R.T; t++) { const o = t < R.T && on[t]; if (o && a < 0) a = t; if (!o && a >= 0) { win.push([a, t - 1]); a = -1; } }
    if (win.length > 1 && win[0][0] === 0 && win[win.length - 1][1] === R.T - 1) { const w = win.pop(); win[0] = [w[0] - R.T, win[0][1]]; }
    X.win = win; } }
if (RAILW) xingWindows(RAILW);
function xingState(X, t) {   // a crossing at step t: on — its lights flash; arm — its barriers' lowering (0 up, 1 down); soon — steps until a train is on it
  // (0: one is on it now; Infinity: none in this period); busy — a car of a train over it now; age — steps since its lights came on
  const R = RAILW, C = RAILXC; let on = false, arm = 0, soon = Infinity, busy = false, age = Infinity;
  for (let j = 0; j < C.trains; j++) { const tt = railwTT(t, j);
    for (const [a0, b0] of X.win) for (const k of [-R.T, 0, R.T]) { const a = a0 + k, b = b0 + k;
      if (tt >= a - C.warn && tt <= b + C.clear + C.armT) { on = true; age = Math.min(age, tt - (a - C.warn)); } if (tt >= a && tt <= b) busy = true;
      if (tt <= b) soon = Math.min(soon, Math.max(0, a - tt));
      if (X.big) arm = Math.max(arm, Math.min(clamp((tt - (a - C.warn + C.delay)) / C.armT, 0, 1), clamp(1 - (tt - b - C.clear) / C.armT, 0, 1))); } }
  return { on, arm, soon, busy, age }; }
const xingArms = (X) => (X.big ? [1, -1].map((sg) => {   // the two half-barriers: each across its approach lane (the right of a car coming to it)
  const a = X.hz ? 0 : 1, q = RAILXC.bed + RAILXC.stopQ * 0.6, u = X.u - sg * q, side = X.hz ? -sg : sg;   // (right-hand traffic: east on the south half)
  const c0 = X.c, c1 = X.c + side * (X.w / 2 + 0.25), lo = Math.min(c0, c1), hi = Math.max(c0, c1), h = RAILXC.arm;
  return { k: sg > 0 ? 0 : 1, sg, pivot: a ? [c1, u] : [u, c1], R: a ? { x0: lo, x1: hi, y0: u - h, y1: u + h } : { x0: u - h, x1: u + h, y0: lo, y1: hi } }; }) : []);
const armBroken = (W, X, A) => !!(W.railx && (W.railx.bm >> (X.i * 2 + A.k)) & 1);
function xingAhead(W, V) {   // traffic.js targetSpeed: the distance from the car's middle to the stop line of a crossing it must stop at, or null
  if (!RAILW || !V.ai || !V.ai.d) return null; const st = V.st, d = V.ai.d, alongX = d === 'E' || d === 'W', sg = d === 'E' || d === 'N' ? 1 : -1;
  for (const X of RAILW.xs) { if (X.dirt || X.hz !== alongX) continue; const lat = (alongX ? st.y : st.x) - X.c; if (Math.abs(lat) > X.w / 2 + 0.3) continue;
    const g = (X.u - sg * (RAILXC.bed + RAILXC.stopQ) - (alongX ? st.x : st.y)) * sg; if (g <= 0 || g > 14) continue;
    const S = xingState(X, W.cycle), full = !S.on && xingExitFull(W, V, X, sg, lat); if (!S.on && !full) continue;
    if (!full && (S.age <= 2 || V.ai.xgo === W.cycle - 1) && g - V.t.L / 2 - 0.3 < st.v * st.v / (2 * TRAFFIC.decel) - 0.02) { V.ai.xgo = W.cycle; continue; }
    // (the lights came on as it was at the line, too close to stop: on over, kept the next steps — the arms start down `delay` steps later, the
    // train ≥ warn − 2 steps away)
    return g; }
  return null; }
function xingExitFull(W, V, X, sg, lat) {   // no room for the car past the track (a car standing there or on the track itself): it waits before it
  const alongX = X.hz, far = X.u + sg * RAILXC.bed;
  for (const U of W.veh) { if (U === V) continue; const ul = (alongX ? U.st.y : U.st.x) - X.c; if (Math.abs(ul) > X.w / 2 + 0.3) continue;
    const du = ((alongX ? U.st.x : U.st.y) - far) * sg, live = U.state !== 'wreck', on = du > -2 * RAILXC.bed - U.t.L / 2;
    if (live && U.st.v <= 0.05 && on && du < 0.4 + U.t.L / 2) return true;   // a live car standing on the track (either lane; a wreck
    // there the drivers pass as any wreck, and the next train shoves it off)
    if (Math.sign(ul) === Math.sign(lat) && (du > 0 || (live && on)) && du < V.t.L + 0.9 + U.t.L / 2) return true; }   // its lane: anyone
  // on the track or within its length + 0.9 b past it, moving or not (repair 20.12: a slow line rolled on together and the last ones stood on the track)
  return false; }
const xingNear = (x, y, r) => !!RAILW && RAILW.xs.some((X) => Math.hypot(X.x - x, X.y - y) < r);   // world_city.js spotOK: no car born on a crossing
const xingNoTurn = (V) => !!RAILW && xingNear(V.st.x, V.st.y, RAILXC.noTurn + V.t.L / 2);   // drvmind.js cityUturn, services_town.js townUturn:
// no turning round by a crossing (repair 20.12: a car turned round past the track, ended past its stop line, broke the arm and the train hit it)
function railwNear(x, y, m) {   // the branch's stretch within m of a point (its s and the side, q) or null — tests, walkers, the view (the loop's
  // own stretches are the loop's: rail.js)
  if (!RAILW) return null;
  for (const G of RAILW.segs) { if (G.ring) continue; const k = (x - G.x) * G.ux + (y - G.y) * G.uy; if (k < -m || k > G.L + m) continue;
    const q = (y - G.y) * G.ux - (x - G.x) * G.uy; if (Math.abs(q) < m) return { G, s: G.s + clamp(k, 0, G.L), q }; }
  return null; }
function trainOver(t, x, y, m) {   // the car of a village train over a point at step t (its body and m more), or null
  for (const T of railwTrains(t)) for (const A of T.cars) { const u = (x - A.x) * A.f[0] + (y - A.y) * A.f[1], v = (x - A.x) * A.f[1] - (y - A.y) * A.f[0];
    if (Math.abs(u) < RAILXC.carL / 2 + m && Math.abs(v) < RAILXC.carW / 2 + m) return { T, A }; }
  return null; }
function stepRailX(W) {   // sim.js tick, after every push of the step: the barriers, the trains' blows, the walkers kept off a coming train, the pillars, the tunnel
  if (!RAILW) return; if (!W.railx) W.railx = { bm: 0, br: [] }; const t = W.cycle, C = RAILXC, trains = railwTrains(t);
  for (let j$0 = 0, A$0 = RAILW.xs; j$0 < A$0.length; j$0++) { const X = A$0[j$0]; if (!X.big) continue; const S = xingState(X, t); if (S.arm < 0.6) continue;
    for (let j$1 = 0, A$1 = xingArms(X); j$1 < A$1.length; j$1++) { const A = A$1[j$1]; if (armBroken(W, X, A)) continue; for (let j$2 = 0, A$2 = W.veh; j$2 < A$2.length; j$2++) { const V = A$2[j$2];
      armHit(W, X, A, V); } } }
  const tun = W.veh.some((V) => V.lay === -1) || W.players.some((P) => P.foot && P.foot.lay === -1);   // Z478 (D1266): someone in a rail tunnel — the trains under its cover hit too
  for (let j$0 = 0, A$0 = trains; j$0 < A$0.length; j$0++) { const T = A$0[j$0]; if (T.v <= 0 && T.k >= 0) continue; for (let j$1 = 0, A$1 = T.cars; j$1 < A$1.length; j$1++) { const A = A$1[j$1];
    if (A.z > C.zGround || (A.z < -0.9 && !tun)) continue; trainBlow(W, T, A); } }
  for (let j$0 = 0, A$0 = W.peds; j$0 < A$0.length; j$0++) { const p = A$0[j$0]; pedWait(W, p); }
  for (let j$0 = 0, A$0 = W.veh; j$0 < A$0.length; j$0++) { const V = A$0[j$0]; postPush(V); } for (let j$0 = 0, A$0 = W.players; j$0 < A$0.length; j$0++) { const P = A$0[j$0];
    if (P.foot && !P.foot.roof && !P.foot.ride && !P.foot.sewer) postFoot(P.foot); }
  if (typeof stepRailTun === 'function') stepRailTun(W);   // K2 (D432): the tunnel's walls and portals, the third rail in its cuts (railtun.js)
  if (typeof stepRailRide === 'function') stepRailRide(W);   // K3 (D452): walkers get on and off the village trains (railride.js)
  if (typeof stepRailFix === 'function') stepRailFix(W);   // K3 (D437): a smashed arm's call, the crew's work, the arm back (railfix.js)
}
function armHit(W, X, A, V) {   // a car against a lowered arm: fast enough — it smashes it (for good, bits on the ground); slower — held back
  if (V.sinkT != null || V.air || V.t.boat) return; const st = V.st, h = 0.5 + V.t.L / 2;
  if (st.x < A.R.x0 - h || st.x > A.R.x1 + h || st.y < A.R.y0 - h || st.y > A.R.y1 + h) return;
  const o = obb(V), m = sat(o.poly, rectPoly(A.R), [[1, 0], [0, 1], o.f, o.r]); if (!m) return;
  const [vx, vy] = velOf(st), vn = Math.abs(X.hz ? vx : vy);
  if (vn >= RAILXC.breakV || V.state === 'wreck') { W.railx.bm |= 1 << (X.i * 2 + A.k); W.railx.br.push({ i: X.i, k: A.k, c: W.cycle, dx: Math.sign(X.hz ? vx : vy) || 1 });
    if (W.railx.br.length > 16) W.railx.br.shift(); st.v *= 0.85; W.sfx.push({ type: 'wall', u: 0.3 }); W.shake = Math.max(W.shake || 0, 4); wstrzas(W, 4, V);
    const P = W.players.find((Q) => !Q.foot && Q.car === V), who = P ? 'przełamałeś' : V.t.name.split(' ')[0] + ' przełamał';
    event(W, 'hit', `${who} rogatkę na przejeździe — ${X.name}`, P ? P.id : undefined);
    if (typeof stimEmit === 'function') stimEmit(W, 'crash', A.pivot[0], A.pivot[1], V.uid); return; }
  st.x += m.n[0] * (m.depth + 1e-4); st.y += m.n[1] * (m.depth + 1e-4); st.v *= 0.3; }
function trainBlow(W, T, A) {   // a train's car on the ground against whatever is on the track: never stops (P1) — cars smashed, people run over
  const C = RAILXC, r = [A.f[1], -A.f[0]], body = { f: A.f, r, hl: C.carL / 2, hw: C.carW / 2, x: A.x, y: A.y }, vT = Math.max(T.v, 0.05);
  const poly = [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([a, b]) => [A.x + A.f[0] * body.hl * a + r[0] * body.hw * b, A.y + A.f[1] * body.hl * a + r[1] * body.hw * b]);
  for (const V of W.veh) { const st = V.st; if (Math.abs(st.x - A.x) > 2.2 || Math.abs(st.y - A.y) > 2.2 || V.sinkT != null || V.air || V.t.boat) continue;
    if (V.lay === -1 || A.z < -0.3 ? Math.abs(levelOf(st.x, st.y, V.lay) - A.z) > 0.5 : typeof apartAt === 'function' && apartAt(V, A.x, A.y, 0)) continue;   // (Z478: in a tunnel by levels)
    const o = obb(V), m = sat(o.poly, poly, [A.f, r, o.f, o.r]); if (!m) continue;
    const sd = Math.sign((st.x - A.x) * r[0] + (st.y - A.y) * r[1]) || 1, wasOk = V.state !== 'wreck';
    st.x += m.n[0] * (m.depth + 0.02); st.y += m.n[1] * (m.depth + 0.02); knock(V, W);
    setVel(st, A.f[0] * vT * C.fling + r[0] * sd * C.side, A.f[1] * vT * C.fling + r[1] * sd * C.side); st.w = clamp((st.w || 0) + sd * 1.6, -3, 3);
    if (!wasOk) continue; const P = W.players.find((Q) => !Q.foot && Q.car === V && !Q.dead);
    explode(W, V, 'train', null); W.shake = Math.max(W.shake || 0, 14); wstrzas(W, 14, V.st); if (P) trainDeath(W, P);
    event(W, 'veh', `${railwName()} zmiótł ${V.t.name.split(' ')[0]} z torów`); }
  const fake = { st: { x: A.x, y: A.y, heading: A.h, phi: A.h, v: vT }, state: 'wreck', t: { L: C.carL, W: C.carW, m: 60, name: 'Pociąg' } };
  for (const p of W.peds) { if (A.z < -0.9 || p.mode === 'dead' || p.mode === 'carried' || Math.abs(p.x - A.x) > 1.5 || Math.abs(p.y - A.y) > 1.5) continue;   // (no walker in the tube)
    const c = pedContact(W, fake, body, p); if (!c) continue; kill(W, p, fake, `${railwName()} przejechał pieszego`, { run: fake, u: 0.5 }, null); W.shake = Math.max(W.shake || 0, 6); wstrzas(W, 6, p); }
  for (const P of W.players) { const f = P.foot; if (!f || P.dead || f.roof || f.ride || f.sewer || f.fall || (f.stair && f.z > 0.3)) continue;
    if ((f.lay === -1 || A.z < -0.3) && Math.abs(footZ(f) - A.z) > 0.5) continue;   // Z478: in a tunnel, by levels (you on the street over its tube: passed)
    const u = (f.x - A.x) * A.f[0] + (f.y - A.y) * A.f[1], v = (f.x - A.x) * r[0] + (f.y - A.y) * r[1];
    if (Math.abs(u) > body.hl + C.hitM || Math.abs(v) > body.hw + C.hitM) continue;
    playerDies(W, `przejechał Cię ${railwName()}`, P); W.shake = Math.max(W.shake || 0, 12); wstrzas(W, 12, P);
    W.bodies.push({ x: f.x - r[0] * 0.15, y: f.y - r[1] * 0.15, h: A.h + 25, col: 'p1', kind: 'half', t0: W.cycle }, { x: f.x + A.f[0] * 0.5, y: f.y + A.f[1] * 0.5, h: A.h - 20,
      col: 'p1', kind: 'half', t0: W.cycle });
    W.smears.push({ x0: f.x, y0: f.y, x1: f.x + A.f[0] * 1.4, y1: f.y + A.f[1] * 1.4, w: 0.18 }); if (W.smears.length > GORE.smears) W.smears.shift();
    while (W.bodies.length > GORE.keep) W.bodies.shift(); } }
function trainDeath(W, P) {   // your car smashed off the crossing: the train's cause, not the blast's (repair 20.12: explode, collide.js, said
  // „Twoje auto wybuchło (śmierć w aucie: założenie)” first and the train's line never came) — its line to you this step is the train's
  const txt = 'pociąg zmiótł Twoje auto z przejazdu', e = W.events.find((q) => q.kind === 'kill' && q.c === W.cycle && q.to === P.id);
  if (!P.dead || !e) { playerDies(W, txt, P); return; } P.deathCause = txt; e.text = txt; }
function pedWait(W, p) {   // a walker by the track while a train comes (seen RAILXC.look steps ahead) is kept off it, on the side he is on
  if (p.mode === 'dead' || p.mode === 'carried' || p.car || p.zap) return; const N = railwNear(p.x, p.y, RAILXC.hold); if (!N) return; const z = railwZ(N.s);
  if (z > RAILXC.zGround || z < -0.9) return; const a = tunAt(p.x, p.y); if (a && a.cut && Math.abs(a.q) < RAILTUN.wall) return;   // between a cut's walls: no side to step to
  const [x, y] = railwAt(N.s), q = N.q || 0.01; if (!RAILXC.look.some((dt) => trainOver(W.cycle + dt, x, y, RAILXC.hold))) return;
  const k = Math.sign(q) * RAILXC.hold - q; p.x += -N.G.uy * k; p.y += N.G.ux * k; }
function postPush(V) {   // a vehicle against a pillar of a ramp — out the shortest way, half its speed gone (as rail.js railPosts)
  if (V.sinkT != null || V.t.boat) return; const st = V.st, h = RAILXC.post, r = V.t.L / 2 + h + 0.05;
  for (const p of RAILW.posts) { if (Math.abs(p.x - st.x) > r || Math.abs(p.y - st.y) > r) continue;
    const o = obb(V), m = sat(o.poly, rectPoly({ x0: p.x - h, x1: p.x + h, y0: p.y - h, y1: p.y + h }), [[1, 0], [0, 1], o.f, o.r]);
    if (m) { st.x += m.n[0] * (m.depth + 1e-4); st.y += m.n[1] * (m.depth + 1e-4); st.v *= 0.5; } } }
function postFoot(f) {   // you on foot round a pillar
  const h = RAILXC.post;
  for (const p of RAILW.posts) { if (Math.abs(p.x - f.x) > 0.4 || Math.abs(p.y - f.y) > 0.4) continue; const cx = clamp(f.x, p.x - h, p.x + h), cy = clamp(f.y, p.y - h, p.y + h);
    const d = Math.hypot(f.x - cx, f.y - cy); if (d >= 0.1) continue; if (d > 1e-6) { f.x = cx + (f.x - cx) / d * 0.1; f.y = cy + (f.y - cy) / d * 0.1; } else f.x = p.x + h + 0.1; } }
function railwClear(R) {   // K2 (D430): the branch's open way (off the loop, not under the tunnel's cover) and its station's platform — no tree, shed,
  // barn, fence nor haystack on it (the forest's grid and the farmsteads are drawn without a number: nothing else moves); over a ramp wider (its picture leans)
  // (Z349: the metro's deck, as the loop's, takes nothing off its way — it goes over the street and through the buildings)
  const box = []; for (const G of R.segs) { if (G.ring) continue;
    for (let k = 0; k <= G.L; k += 0.5) { const x = G.x + G.ux * k, y = G.y + G.uy * k, z = railwZ(G.s + k); if (z < -0.9 || (G.m && z > 0.6)) continue;
      const m = RAILXC.clr + 0.6 * Math.max(0, z);
      box.push({ x0: x - m, x1: x + m, y0: y - m, y1: y + m }); } }
  for (const S of R.st) if (S.own) box.push({ x0: S.plat.x0 - 0.3, x1: S.plat.x1 + 0.3, y0: S.plat.y0 - 0.3, y1: S.plat.y1 + 0.3 });
  const hit = (F) => box.some((B) => F.x1 > B.x0 && F.x0 < B.x1 && F.y1 > B.y0 && F.y0 < B.y1), pt = (F) => (F.cx != null ? { x0: F.cx, x1: F.cx, y0: F.cy, y1: F.cy } : F);
  let gone = 0; for (let i = FIXED.length - 1; i >= 0; i--) { const F = FIXED[i];
    if ((F.kind === 'tree' || (F.kind === 'building' && !F.thru)) && hit(F.kind === 'tree' ? pt(F) : F)) { FIXED.splice(i, 1); gone++; } }
  const lost = []; for (const L of [typeof CITYDECOR !== 'undefined' ? CITYDECOR : [], typeof WIESDECO !== 'undefined' ? WIESDECO : []])
    for (let i = L.length - 1; i >= 0; i--) if (hit(L[i])) { if (L[i].k === 'yard') lost.push(L[i]); L.splice(i, 1); }
  railwYards(lost); if (gone && typeof fixedChanged === 'function') fixedChanged(); R.treesGone = gone; }
function railwYards(lost) {   // v245 (D436, z307): a farmstead's yard the line took — its hens, its pigs' wallow and its dog go with it (animals.js ZOOMAP,
  // pigs.js: set at the board's build, before any world; the line's yard 7 b wide of the wallow, its hens' yard across the rails)
  const Z = typeof ZOOMAP !== 'undefined' ? ZOOMAP : null; if (!Z || !lost.length) return;
  const inY = (x, y) => lost.some((q) => x >= q.x0 && x <= q.x1 && y >= q.y0 && y <= q.y1), same = (Y) => lost.some((q) => q.x0 === Y.x0 && q.x1 === Y.x1 && q.y0 === Y.y0 && q.y1 === Y.y1);
  const drop = (L, gone) => { for (let i = (L || []).length - 1; i >= 0; i--) if (gone(L[i])) L.splice(i, 1); };
  drop(Z.yards, (Y) => !Y.farm && same(Y)); drop(Z.kennels, (K) => inY(K.x, K.y)); drop(Z.wallows, (w) => !w.farm && inY(w.x, w.y)); }
if (RAILW) railwClear(RAILW);
if (RAILW && typeof NETF !== 'undefined') NETF.add({ key: 'rx', name: 'railx', on: (W) => !!(W.railx && (W.railx.bm || W.cycle - (W.railx.fixC ?? -1e9) < 100)),
  of: railxNetOf, apply: railxNetApply });   // K3 (D437): and 100 steps after an arm is mended (its bit back to 0 on the guest)
function railxNetOf(W) {   // a guest: the smashed arms (bits 0–15), whether one went in the last 10 steps (bit 15) and which bits flew the other way
  // (bits 16+): one number — his bits fly as the host's (repair 20.12: the guest had no W.railx.br, his bits lay where they would fall without flying)
  const R = W.railx; let m = R.bm; for (const B of R.br) { if (B.dx < 0) m |= 1 << (16 + B.i * 2 + B.k); if (W.cycle - B.c < 10) m |= 1 << 15; } return m; }
function railxNetApply(W, d) { if (!W.railx) W.railx = { bm: 0, br: [] }; const R = W.railx, bm = d & 0x7fff, fresh = (d >> 15) & 1;
  for (let b = 0; b < 15; b++) if ((bm >> b) & 1 && !((R.bm >> b) & 1)) R.br.push({ i: b >> 1, k: b & 1, c: fresh ? W.cycle : W.cycle - 99, dx: (d >> (16 + b)) & 1 ? -1 : 1 });
  R.bm = bm; R.br = R.br.filter((B) => (bm >> (B.i * 2 + B.k)) & 1); }   // (the rest is the step's; one joining late sees them lying; K3: a mended arm's bits gone)
