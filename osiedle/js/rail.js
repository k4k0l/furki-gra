// @furki rank=380 core
// @furki export=RAIL?,RAILC,railTrain,railTrains,railPhase,railAt,cityRail,railStOf
// furki sandbox — v118 (Z117 slice 5, D53, OWN; PROJEKT-PLANSZY „Kolej”): the town's elevated rail in the simulation. One track at level 2 (D108)
// round a closed loop over the streets' middle lines and over the water (maps.js rail; each corner cut at 45° over its junction), five
// stations — a platform beside the track over the street, two stairs down to the pavement from its two ends. The trains keep a timetable
// that is a pure function of the step (W.cycle): a guest of the network game draws the same trains from the frame's step alone (no train in
// the frames). On foot it is the estate's roofs (roofs.js ROOFNET): the stairs are its ladders, the platforms its roofs (you never fall off
// one); the door key at an open door of a train standing at the station gets you in — you ride where it goes (no car, no officer, no shot
// or blast from the street reaches you up there) — and out at a station onto its platform. The pillars stand in pairs on the two pavements
// (a beam across the street under the deck), off the carriageway: a car, you on foot and the people walking run into them (flyover.js flyLayer,
// flyFoot, railPeds). On a platform and in a train the camera frames the station or leads as in a car (railCam), the screen says what to do
// (railTip). Called from roofs.js, flyover.js, sim.js; drawn by view_rail.js.
const RAILC = { cut: 2, carL: 1.5, carW: 0.8, gap: 0.2, cars: 2, trains: 4, v: 0.22, acc: 0.003, dwell: 180, open: 20, close: 30, plat: 4, stair: 3,
  post: 0.1, step: 5, reach: 0.8, edge: 0.55, cell: 8, ease: 6, camH: 1.75, foot: 0.13, pedR: 0.08, stairClr: 0.35 };   // edge: the platform's track side from the middle line; post: a
// pillar's half side; cell: their grid; ease: steps of the walk between the door mark and the car; camH: the camera's height on a platform; foot: a stair's half width;
// pedR: how far a person keeps off a pillar (his drawn body: no overlap in the picture); stairClr: a tree's crown off a stair's flight (Z346)
function cityRail(M) {   // the track (straight and cut segments with their place s along it), stations, platforms, stairs, pillars, timetable
  const D = M.rail; if (!D) return null; const C = RAILC, P = D.path, n = P.length, lv = D.lv, runs = cityRuns(M), pts = [], segs = [];
  const unit = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; };
  for (let i = 0; i < n; i++) { const B = P[i], a = unit(P[(i + n - 1) % n], B), b = unit(B, P[(i + 1) % n]);
    pts.push([B[0] - a[0] * C.cut, B[1] - a[1] * C.cut], [B[0] + b[0] * C.cut, B[1] + b[1] * C.cut]); }
  let L = 0; pts.forEach((A, i) => { const B = pts[(i + 1) % pts.length], d = Math.hypot(B[0] - A[0], B[1] - A[1]);
    segs.push({ x: A[0], y: A[1], ux: (B[0] - A[0]) / d, uy: (B[1] - A[1]) / d, s: L, L: d, cut: i % 2 === 0 }); L += d; });
  const runAt = (hz, c, u) => runs.find((R) => R.hz === hz && Math.abs(R.c - c) < 0.01 && u >= R.a - 0.01 && u <= R.b + 0.01);
  const wet = M.shapes ? mapWet(M) : (x, y) => M.water.some(([x0, x1, y0, y1]) => x > x0 && x < x1 && y > y0 && y < y1);   // (Z3: the shapes' raster on zatoka)
  const st = D.stations.map(([name, x, y, side], k) => {
    const S = segs.find((G) => !G.cut && Math.abs((x - G.x) * G.uy - (y - G.y) * G.ux) < 0.01 && (x - G.x) * G.ux + (y - G.y) * G.uy >= 0
      && (x - G.x) * G.ux + (y - G.y) * G.uy <= G.L), hz = Math.abs(S.ux) > 0.5, R = runAt(hz, hz ? y : x, hz ? x : y), hw = (R ? R.w : 3) / 2;
    const nn = { N: [0, 1], S: [0, -1], E: [1, 0], W: [-1, 0] }[side], e = hz ? [1, 0] : [0, 1], h = C.plat / 2, qs = hw + 0.2;
    const at = (u, q) => [x + e[0] * u + nn[0] * q, y + e[1] * u + nn[1] * q], [ax, ay] = at(-h, C.edge), [bx, by] = at(h, hw + 0.35);
    const plat = { x0: Math.min(ax, bx), x1: Math.max(ax, bx), y0: Math.min(ay, by), y1: Math.max(ay, by), h: lv, name: `peron ${name}`, st: k, noFall: true };
    const stairs = [-1, 1].map((sg) => { const pt = (u, z) => { const [px, py] = at(sg * u, qs); return { x: px, y: py, z }; };   // up from the pavement
      // along the kerb to the platform's end, then a step in onto it
      const path = [pt(h + C.stair + 0.15, 0), pt(h + C.stair, 0), pt(h, lv), pt(h - 0.35, lv)]; let len = 0;
      for (let i = 1; i < path.length; i++) len += Math.hypot(path[i].x - path[i - 1].x, path[i].y - path[i - 1].y);
      return { base: { x: path[0].x, y: path[0].y }, top: { x: path[3].x, y: path[3].y }, wall: { x: path[2].x, y: path[2].y, h: lv }, path, len, dn: [e[0] * sg, e[1] * sg],
        rail: true, st: k, n: nn, upMsg: `jesteś na peronie: ${name} — do wagonu wsiądziesz klawiszem drzwi`, downMsg: 'zszedłeś z peronu na chodnik' }; });
    return { name, x, y, k, s: S.s + (x - S.x) * S.ux + (y - S.y) * S.uy, hz, n: nn, e, hw, plat, stairs }; });
  const posts = [], bents = [], grid = new Map();   // the supports: a pair of pillars on the two pavements, a beam across the street under the
  // deck — off the carriageway, every 5 b of a straight stretch; never over water (1.5 b clear), never by a crossing street (its band and 1.5 b
  // more: its junction, the people's crossings at the lots' corners), never at a station's stairs, never against a tree or a building
  const fixedAt = (x, y) => typeof FIXED !== 'undefined' && FIXED.some((F) => F.kind !== 'wall' && x + C.post + 0.15 > F.x0 && x - C.post - 0.15 < F.x1
    && y + C.post + 0.15 > F.y0 && y - C.post - 0.15 < F.y1);
  const atStairs = (x, y) => st.some((S) => { const u = Math.abs((x - S.x) * S.e[0] + (y - S.y) * S.e[1]), q = Math.abs((x - S.x) * S.n[0] + (y - S.y) * S.n[1]);
    return q < 0.5 && u > C.plat / 2 - 0.4 && u < C.plat / 2 + C.stair + 0.6; });
  for (const G of segs) { if (G.cut) continue; const hz = Math.abs(G.ux) > 0.5, nx = -G.uy, ny = G.ux; let last = -1e9;
    for (let t = 2.5; t <= G.L - 2.5; t += 0.5) { const x = G.x + G.ux * t, y = G.y + G.uy * t, u = hz ? x : y, c = hz ? y : x, R = runAt(hz, c, u);
      if (t - last < C.step || !R || [-1.5, 0, 1.5].some((k) => wet(x + G.ux * k, y + G.uy * k)) || atStairs(x, y)) continue;
      if (runs.some((Q) => Q.hz !== hz && c >= Q.a - 0.01 && c <= Q.b + 0.01 && Math.abs(u - Q.c) < Q.w / 2 + 1.5)) continue;
      const q = R.o.med ? 0 : R.w / 2 + C.post, P = q ? [[x + nx * q, y + ny * q], [x - nx * q, y - ny * q]] : [[x, y]];   // Z226: on an avenue one pillar in its median
      if (P.some(([px, py]) => wet(px, py) || fixedAt(px, py) || (CITY.diags && diagIn(px, py, C.post + 0.15)))) continue;   // (Z5: nor on a diagonal)
      bents.push({ x, y, nx, ny, q }); last = t;
      for (const [px, py] of P) { const p = { x: px, y: py }, key = Math.floor(px / C.cell) * 1024 + Math.floor(py / C.cell); posts.push(p);
        if (!grid.has(key)) grid.set(key, []); grid.get(key).push(p); } } }
  const legs = [], ta = C.v / C.acc, da = C.v * ta; let T = 0;   // the timetable: stand at each station, run to the next (speed up, keep on, brake)
  st.forEach((S, k) => { legs.push({ t0: T, T: C.dwell, s0: S.s, d: 0, k }); T += C.dwell;
    const d = ((st[(k + 1) % st.length].s - S.s) % L + L) % L, vm = d >= da ? C.v : Math.sqrt(d * C.acc), tt = d >= da ? d / C.v + ta : 2 * vm / C.acc;
    legs.push({ t0: T, T: tt, s0: S.s, d, k: -1, vm, to: (k + 1) % st.length }); T += tt; });
  return { lv, segs, L, st, posts, bents, grid, legs, T, plats: st.map((S) => S.plat), stairs: st.flatMap((S) => S.stairs), along: D.along || 0 };
}
const RAIL = MAPCAP.city ? cityRail(CITY) : null;
function railStairsClear(R) {   // Z346 (D482): no tree on or through a station's stairs (Michał 21.12: „Niektóre schody na stację prowadzą przez drzewo w schodach”):
  // a pavement tree whose crown comes within RAILC.stairClr of a stair's flight (foot to the platform's edge) goes; after world.js's draws (FIXED's per-index looks kept)
  const near = (x, y, m) => R.stairs.some((L) => L.path.some((A, i) => { if (!i) return false; const B = L.path[i - 1], dx = B.x - A.x, dy = B.y - A.y;
    const u = Math.max(0, Math.min(1, ((x - A.x) * dx + (y - A.y) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(A.x + dx * u - x, A.y + dy * u - y) < m; }));
  let gone = 0; for (let i = FIXED.length - 1; i >= 0; i--) { const F = FIXED[i];
    if (F.kind === 'tree' && near(F.cx, F.cy, (F.r || 0.4) + RAILC.foot + RAILC.stairClr)) { FIXED.splice(i, 1); gone++; } }
  if (gone) fixedChanged(); R.treesGone = gone; }
if (RAIL) railStairsClear(RAIL);
function railAt(s) {   // the point at s along the track
  const R = RAIL; s = ((s % R.L) + R.L) % R.L; let lo = 0, hi = R.segs.length - 1;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (R.segs[m].s <= s) lo = m; else hi = m - 1; }
  const G = R.segs[lo], d = s - G.s; return [G.x + G.ux * d, G.y + G.uy * d]; }
function railPhase(t, j) {   // train j at step t: s — its middle along the track; k — the station it stands at (−1: on the way to `to`), u — steps in
  const R = RAIL, tt = ((t + j * R.T / RAILC.trains) % R.T + R.T) % R.T; let lo = 0, hi = R.legs.length - 1;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (R.legs[m].t0 <= tt) lo = m; else hi = m - 1; }
  const G = R.legs[lo], u = tt - G.t0; if (G.k >= 0) return { s: G.s0, k: G.k, u, to: (G.k + 1) % R.st.length };
  const a = RAILC.acc, tA = G.vm / a, x = u < tA ? a * u * u / 2 : u > G.T - tA ? G.d - a * (G.T - u) ** 2 / 2 : a * tA * tA / 2 + G.vm * (u - tA);
  return { s: (G.s0 + x) % R.L, k: -1, u, to: G.to };
}
function railTrain(t, j) {   // train j at step t (a fraction of a step for the picture between steps): its cars — the middle, the heading, the unit
  // forward (each car on two bogies on the track: through a cut corner it takes the chord) — whether its doors are open, where it stands or goes
  const C = RAILC, p = railPhase(t, j), cars = [];
  for (let k = 0; k < C.cars; k++) { const sc = p.s + ((C.cars - 1) / 2 - k) * (C.carL + C.gap), a = railAt(sc + C.carL / 3), b = railAt(sc - C.carL / 3);
    const d = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; cars.push({ x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, h: Math.atan2(a[0] - b[0], a[1] - b[1]) / D2R,
      f: [(a[0] - b[0]) / d, (a[1] - b[1]) / d] }); }
  return { j, s: p.s, k: p.k, u: p.u, to: p.to, open: p.k >= 0 && p.u >= C.open && p.u <= C.dwell - C.close, cars };
}
const railTrains = (t) => Array.from({ length: RAILC.trains }, (_, j) => railTrain(t, j));
function railWait(t, k) {   // steps until a train's doors open at station k
  const R = RAIL, t0 = R.legs[2 * k].t0 + RAILC.open; let best = Infinity;
  for (let j = 0; j < RAILC.trains; j++) { const tt = ((t + j * R.T / RAILC.trains) % R.T + R.T) % R.T; best = Math.min(best, ((t0 - tt) % R.T + R.T) % R.T); }
  return best; }
const railStOf = (f) => { const R = f && f.roof && !f.ride && onRoofAt(f.x, f.y, 0); return R && R.st != null ? R.st : -1; };   // the platform you stand on (−1: none)
const railAtSt = (f) => (railStOf(f) >= 0 ? railStOf(f) : f.stair && f.stair.L.rail && f.z > 1 ? f.stair.L.st : -1);   // … or the top of its stairs
function railNearDoor(f, T, S) {   // the open door of train T nearest you on station S's platform (≤ RAILC.reach), or null
  let best = null; T.cars.forEach((A, k) => { const d = Math.hypot(A.x + S.n[0] * RAILC.carW / 2 - f.x, A.y + S.n[1] * RAILC.carW / 2 - f.y);
    if (d < RAILC.reach && (!best || d < best.d)) best = { d, k, A }; }); return best; }
function railDoor(W, P) {   // roofs.js ladderDoor in the town: the door key on a platform or in a train → what you are told (null: not the rail's)
  const f = P.foot, C = RAILC; if (!RAIL || !f) return null; const name = (k) => RAIL.st[k].name, k0 = railStOf(f);
  const rw = typeof railwDoor === 'function' ? railwDoor(W, P) : null; if (rw) return rw;   // Z305 K3 (D452): a village train's door, in or out (railride.js)
  if (!f.ride && k0 < 0) return null; if (P.dead) return 'Nie żyjesz — za chwilę wrócisz na chodnik.';   // (a body gets neither in nor out)
  if (f.ride) { if (f.ride.out) return 'Wysiadasz.'; const T = railTrain(W.cycle, f.ride.j);
    if (!T.open) return T.k < 0 ? `Jedziesz — następna stacja: ${name(T.to)}.` : T.u < C.open ? 'Drzwi zaraz się otworzą.' : `Drzwi już zamknięte — jedziesz do stacji ${name(T.to)}.`;
    const S = RAIL.st[T.k], A = T.cars[f.ride.k], u = clamp((A.x - S.x) * S.e[0] + (A.y - S.y) * S.e[1], -C.plat / 2 + 0.3, C.plat / 2 - 0.3), q = C.edge + 0.3;
    f.ride.out = { x: S.x + S.e[0] * u + S.n[0] * q, y: S.y + S.e[1] * u + S.n[1] * q, k: 0 }; f.ride.e = null; f.heading = Math.atan2(S.n[0], S.n[1]) / D2R;   // out onto the
    W.sfx.push({ type: 'carry' }); return `Wysiadasz: ${S.name}. Na chodnik zejdziesz schodami z końca peronu.`; }   // platform in RAILC.ease steps (railRide)
  const next = name((k0 + 1) % RAIL.st.length), T = railTrains(W.cycle).find((Q) => Q.k === k0);
  if (!T || !T.open) return T && T.u < C.open ? 'Drzwi zaraz się otworzą — stań przy żółtym znaku drzwi.'
    : `${T ? 'Drzwi już zamknięte. Następna k' : 'K'}olejka do stacji ${next} za ${Math.ceil(railWait(W.cycle, k0) / CPS)} s — stań przy żółtym znaku drzwi.`;
  const best = railNearDoor(f, T, RAIL.st[k0]); if (!best) return 'Podejdź do otwartych drzwi wagonu (żółty znak na peronie).';
  const A = best.A, du = clamp((f.x - A.x) * A.f[0] + (f.y - A.y) * A.f[1], -0.45, 0.45), x = A.x + A.f[0] * du, y = A.y + A.f[1] * du;
  f.ride = { j: T.j, k: best.k, du, dh: wrap(f.heading - A.h), e: { x: f.x - x, y: f.y - y, k: 0 } }; f.z = RAIL.lv; f.walking = false;   // in RAILC.ease steps
  W.sfx.push({ type: 'carry' }); return `Wsiadasz — ${railLoopName()} jedzie do stacji ${next}. Wysiądziesz klawiszem drzwi na stacji.`
    + (typeof RAILSW !== 'undefined' && RAILSW.length ? ` Do wsi${RAILW && RAILW.metro ? ' i do metra' : ''} skręca tylko zielony pociąg.` : '');   // Z347 (D490): which
  // train goes where (Z348: the metro too)
}
const railLoopName = () => (typeof RAILSW !== 'undefined' && RAILSW.length ? 'czerwona kolejka pętli' : 'kolejka');   // Z347 (D490): the loop's own trains by colour
function railRide(W, P) {   // roofs.js stepRoofs: you ride — where your car will be after this step (W.cycle + 1: the picture and the frames); getting in and
  // out is a short walk between the door mark and the car (RAILC.ease steps), never a jump; a platform holds you (railKeep); the screen tells you what to do
  const f = P.foot; if (!RAIL) return; railZapPlayer(W, P); railTip(W, P); if (!f) return; railKeep(f); const R = f.ride; if (!R) return;   // (Z211: the track bed, thirdrail.js)
  if (R.w) { railwRide(W, P); return; }   // Z305 K3 (D452): in a village train (railride.js)
  const A = railTrain(W.cycle + 1, R.j).cars[R.k], x = A.x + A.f[0] * R.du, y = A.y + A.f[1] * R.du, n = RAILC.ease;
  if (R.out) { const o = R.out, k = ++o.k / n; f.x = x + (o.x - x) * k; f.y = y + (o.y - y) * k; f.walking = true; f.roof = onRoofAt(f.x, f.y, 0) ? ROOFNET : null;
    if (o.k >= n) { f.ride = null; f.roof = ROOFNET; f.z = 0; f.walking = false; f.offT = W.cycle; } return; }   // (over the platform's floor: on it)
  const e = R.e ? Math.max(0, 1 - ++R.e.k / n) : 0; f.x = x + (R.e ? R.e.x * e : 0); f.y = y + (R.e ? R.e.y * e : 0); f.walking = !!R.e; if (R.e && !e) R.e = null;
  f.roof = R.e && onRoofAt(f.x, f.y, 0) ? ROOFNET : null; f.heading = A.h + R.dh; f.z = RAIL.lv; }
function railKeep(f) {   // a platform holds you: thrown (a blast) or pushed off it, you are put back on its nearest edge — never on the track or in the air
  if (!RAIL || !f.roof || f.stair || f.fall || f.ride || onRoofAt(f.x, f.y, 0)) return; let b = null;
  for (const R of RAIL.plats) { const x = clamp(f.x, R.x0 + 0.13, R.x1 - 0.13), y = clamp(f.y, R.y0 + 0.13, R.y1 - 0.13), d = Math.hypot(x - f.x, y - f.y);
    if (!b || d < b[2]) b = [x, y, d]; }
  if (b) { f.x = b[0]; f.y = b[1]; } }
function railTip(W, P) {   // the rail's instructions in the picture — the HUD's tip line (view_hud.js; the event log is hidden in the full-screen game),
  // kept up while they hold, faded out after: how to get in, the wait, the next station, how to get out and down
  const f = P.foot, st = RAIL.st, E = 'klawiszem E', nm = (k) => st[k].name; let t = typeof railwTip === 'function' ? railwTip(W, P) : null;   // Z305 K3:
  if (P.dead) t = null;   // a village train's first (railride.js)
  else if (t) {}   // (said)
  else if (!f) { const c = !P.busted && P.car && P.car.st, L = c && Math.abs(c.v) < 0.03 && RAIL.stairs.find((Q) => Math.hypot(Q.base.x - c.x, Q.base.y - c.y) < 2.5);   // Z143: in a car
    if (L) t = `Stacja ${nm(L.st)} — zaparkuj byle jak, wysiądź ${E} i po schodach na peron`; }
  else if (f.ride) { const T = railTrain(W.cycle, f.ride.j), S = T.k >= 0 ? st[T.k] : null;
    t = f.ride.out ? `Wysiadasz: ${S ? S.name : ''}` : T.open ? `${S.name}: drzwi otwarte — wysiądziesz ${E}` : S && T.u < RAILC.open ? `${S.name} — zaraz otworzą się drzwi`
      : railswTip(W, f) || `Jedziesz do: ${nm(T.to)} · tam wysiądziesz ${E}`; }
  else { const k = railAtSt(f);
    if (k >= 0) { const T = railTrains(W.cycle).find((Q) => Q.k === k), nx = nm((k + 1) % st.length);
      t = f.offT != null && W.cycle - f.offT < 150 ? `Wysiadłeś: ${nm(k)} · na dół schodami z końca peronu`
        : T && T.open ? (railNearDoor(f, T, st[k]) ? `Drzwi otwarte — wsiądź ${E} (do: ${nx})` : 'Drzwi otwarte — stań przy żółtym znaku, wciśnij E')
          : T && T.u < RAILC.open ? `Kolejka do: ${nx} — zaraz otworzy drzwi` : `Peron ${nm(k)} · kolejka do: ${nx} za ${Math.ceil(railWait(W.cycle, k) / CPS)} s`
            + railswPlat(W, k); }
    else if (f.roof && !P.zap && railBedAt(f.x, f.y)) t = 'Jesteś na torach — przy dalszej krawędzi trzecia szyna pod prądem!';   // Z211 (thirdrail.js)
    else if (!f.stair && !f.roof) { const L = RAIL.stairs.find((Q) => Math.abs(Q.base.x - f.x) < 1.2 && Math.abs(Q.base.y - f.y) < 1.2);
      if (L) t = `Stacja ${nm(L.st)} — po schodach na peron`; } }
  if (t) { if (!P.tipMsg || P.tipMsg.text !== t || W.cycle - P.tipMsg.t0 > 20) P.tipMsg = { text: t, t0: W.cycle, rail: 1 }; }
  else if (P.tipMsg && P.tipMsg.rail === 1) P.tipMsg = { text: P.tipMsg.text, t0: W.cycle - 110, rail: 2 }; }   // (it no longer holds: gone in 1 s)
function railswTip(W, f) {   // Z347 (D490): riding toward the points — which way your train goes there (null: none near)
  const A = typeof railswAhead === 'function' ? railswAhead(f, W.cycle) : null; if (!A) return null;
  const to = A.S.m ? 'do metra (przez bloki Śródmieścia i tunel pod Nadmorzem)' : 'do Wsi Kościelnej';   // (Z348: which branch)
  return A.branch ? (A.S.kind === 'out' ? `Zwrotnica przełożona — skręcasz ${to}` : 'Zwrotnica — wjeżdżasz z powrotem na pętlę')
    : `Zwrotnica: czerwona kolejka jedzie prosto, pętlą — ${A.S.m ? 'do metra' : 'do wsi'} skręca tylko zielony pociąg`; }
function railswPlat(W, k) {   // Z347 (D490): on a loop platform also the village train's next departure (what you wait for, by colour)
  const N = typeof railswNext === 'function' ? railswNext(k, W.cycle) : null; return N ? ` · zielony do: ${N.to} za ${Math.ceil(N.dt / CPS)} s` : ''; }
function railCam(W, P) {   // sim.js stepCamera's input on the rail (null: not on it): riding — the train's speed and heading (zoom and lead as in a car at that
  // speed); in it at a station or on a platform — the station framed (zoomed out, the track and the train in the picture); all lifted to the deck's level
  const f = P.foot; if (!RAIL || !f || P.dead) return null; if (f.ride && f.ride.w && typeof railwCam === 'function') return railwCam(W, P);   // Z305 K3: a village train
  const k = f.ride ? -1 : railAtSt(f); if (!f.ride && k < 0) return null;
  const E = PERSP.E, up = (hA) => Math.tan(TILT.deg * D2R) * E * (VIEWF.on ? viewH(hA, VIEWF.def) / CAM.hmax : 1) * (persS(E, RAIL.lv) - 1);   // (the deck is
  // drawn that far north of its footprint with the tilt on; v119 eye; Z162: at the default drawn zoom of the aimed h — never a viewer's own choice)
  if (k >= 0) { const S = RAIL.st[k], m = (S.hw + 0.35) / 2 - ((f.x - S.x) * S.n[0] + (f.y - S.y) * S.n[1]);   // (across: midway from the track to the
    if (RAIL.along) { const a = -((f.x - S.x) * S.e[0] + (f.y - S.y) * S.e[1]), h = RAIL.along;   // Z228 Z6 (map data rail.along, the new board): on the
      // station's middle along its axis too, from a little higher — a south–north station's stairs (10.3 b apart, their middles drawn 8.1 b apart) are
      // taller than the 4:3 picture at camH (7.7 b)
      return { v: 0, phi: 0, aim: { h, E: S.n[0] * m + S.e[0] * a, N: S.n[1] * m + S.e[1] * a + up(h) } }; }
    return { v: 0, phi: 0, aim: { h: RAILC.camH, E: S.n[0] * m, N: S.n[1] * m + up(RAILC.camH) } }; }   // platform's far edge — the train and the stairs both in view)
  const T = railTrain(W.cycle, f.ride.j), v = ((railPhase(W.cycle + 1, f.ride.j).s - T.s) % RAIL.L + RAIL.L) % RAIL.L;
  if (T.k >= 0) { const S = RAIL.st[T.k]; return { v: 0, phi: 0, aim: { h: 1.5, E: S.n[0] * 0.3, N: S.n[1] * 0.3 + up(1.5) } }; }
  return { v, phi: T.cars[f.ride.k].h, aim: { E: 0, N: up((P.cam && P.cam.h) || 1) } }; }
const railUp = (f) => !!f && !!(f.ride || f.roof || (f.stair && f.z > 0.3));   // a player up on the rail (or its stairs): no car, no fist from the street
function railPostsNear(x, y) {   // the pillars in the 3 × 3 cells round a point
  const out = [], C = RAILC.cell, gx = Math.floor(x / C), gy = Math.floor(y / C);
  for (let i = -1; i <= 1; i++) for (let k = -1; k <= 1; k++) { const L = RAIL.grid.get((gx + i) * 1024 + gy + k); if (L) for (const p of L) out.push(p); }
  return out; }
function railPosts(V) {   // flyover.js flyLayer: a vehicle runs into a pillar — out the shortest way, half its speed gone (as under the flyover)
  if (!RAIL) return; const st = V.st, h = RAILC.post, r = V.t.L / 2 + h + 0.05;
  for (const p of railPostsNear(st.x, st.y)) { if (Math.abs(p.x - st.x) > r || Math.abs(p.y - st.y) > r) continue;
    const o = obb(V), m = sat(o.poly, rectPoly({ x0: p.x - h, x1: p.x + h, y0: p.y - h, y1: p.y + h }), [[1, 0], [0, 1], o.f, o.r]);
    if (m) { st.x += m.n[0] * (m.depth + 1e-4); st.y += m.n[1] * (m.depth + 1e-4); postHit(st, m.n); } } }
function postHit(st, n) {   // v259: out of a pillar — the speed into it gone, half of the rest (along its face) kept; was half of all, and a car held
  const [vx, vy] = velOf(st), vn = vx * n[0] + vy * n[1]; if (vn < 0) setVel(st, (vx - vn * n[0]) * 0.5, (vy - vn * n[1]) * 0.5); else st.v *= 0.5; }   // into it
// head-on kept 0.03 b/c standing still (zatoka, z230's U-turn, seed 7 c 532: its driver's unstick never saw it stuck — 1200 steps at one pillar)
function railPostsFoot(f) {   // flyover.js flyFoot: you on foot walk round a pillar (a sprint step inside it: out by the nearest side)
  if (!RAIL) return; const h = RAILC.post;
  for (const p of railPostsNear(f.x, f.y)) { const cx = clamp(f.x, p.x - h, p.x + h), cy = clamp(f.y, p.y - h, p.y + h), d = Math.hypot(f.x - cx, f.y - cy);
    if (d >= 0.1) continue; if (d > 1e-6) { f.x = cx + (f.x - cx) / d * 0.1; f.y = cy + (f.y - cy) / d * 0.1; continue; }
    const e = [[p.x - h - 0.1, f.y], [p.x + h + 0.1, f.y], [f.x, p.y - h - 0.1], [f.x, p.y + h + 0.1]]
      .reduce((a, b) => (Math.hypot(b[0] - f.x, b[1] - f.y) < Math.hypot(a[0] - f.x, a[1] - f.y) ? b : a)); f.x = e[0]; f.y = e[1]; } }
function railPed(p) {   // a person never inside a pillar (RAILC.pedR off its faces: his body never over it): he steps aside of it, across the way he
  // goes (to the side he is on), and walks on past it along that side; never pressed to its face (no way past)
  if (p.mode === 'dead' || p.mode === 'carried') return; const C = RAILC.cell, h = RAILC.post + RAILC.pedR, cx = Math.floor(p.x / C), cy = Math.floor(p.y / C);
  for (let i = -1; i <= 1; i++) for (let k = -1; k <= 1; k++) { const L = RAIL.grid.get((cx + i) * 1024 + cy + k); if (!L) continue;
    for (const q of L) { const dx = p.x - q.x, dy = p.y - q.y; if (Math.abs(dx) >= h || Math.abs(dy) >= h) continue;
      const ux = (p.tx ?? p.x) - p.x, uy = (p.ty ?? p.y) - p.y, side = ux || uy ? Math.abs(ux) >= Math.abs(uy) : Math.abs(dy) > Math.abs(dx);   // (no goal: the
      if (side) p.y = q.y + (dy < 0 ? -h : h); else p.x = q.x + (dx < 0 ? -h : h); } } }   // shallower way out)
const railPeds = (W) => { if (RAIL) for (const p of W.peds) railPed(p); };   // sim.js tick, after every push of the cycle
