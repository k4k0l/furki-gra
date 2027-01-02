// @furki rank=1670 view
// furki — Z277 (D219, OWN): the old airfield drawn (airfield.js: its layout, the plane's day). Its look, from primitives (no game's art): the
// runway's concrete in slabs, grey and weathered, joints with weeds, cracks, oil stains, the threshold bars and the end numbers worn half away,
// the centreline's dashes faded; the taxiway with its yellow line almost gone; the apron's big slabs; the open hangar's dark floor; the plane on
// the ground and its shadow under it in flight (render.js after the ground: drawAirGround). In the buildings' order (view_build.js, F.air): the
// arched corrugated hangars — rust in streaks, their doors (the open one: its front half only ribs, the plane under them; the ruin: panels gone),
// the aeroclub's hut with its faded board, the little tower's glass cabin, the fuel tank on its legs, the windsock filling with the wind (windOf),
// the broken fence on its leaning posts. Over the buildings (drawAirHigh): the crop-duster in the air — an old biplane, yellow, its prop a blur
// — and its spray drifting down over the fields. The meet's cars stand with their lamps on (airLit: render.js).
const airSeed = () => (typeof pogSeedOf === 'function' ? pogSeedOf(W) : W.seed);   // Z393 (D762): the weather's seed — the plane, the sock (pogoda_los.js)
const AIRLOOK = { conc: ['#8b877d', '#948f84', '#837f75'], joint: 'rgba(52,50,44,0.55)', crack: 'rgba(40,38,34,0.6)', weed: '#5d7234', paint: 'rgba(226,222,208,0.42)',
  yellow: 'rgba(206,170,64,0.35)', oil: 'rgba(30,28,26,0.22)', floor: '#3d3a35', roof: ['#9a958a', '#7c776d', '#a8a194'], rust: 'rgba(132,72,36,0.16)',
  rib: '#5e5a52', door: '#6f6a5f', body: '#d6b03c', wing: '#cfa62f', strut: '#3b3326', shadow: 'rgba(20,18,14,0.42)', mist: [214, 226, 196] };
const airU = (...k) => u01(h32(4900, ...k));   // (the look's own numbers: never a world stream)
function airSlabs(R, r, s, seedK) {   // concrete in slabs s b long along the strip, a joint down its middle; cracks, weeds, stains — the slabs in view
  const { X, Y, sc } = R, [x0, x1, y0, y1] = r, hz = x1 - x0 >= y1 - y0, a0 = hz ? x0 : y0, a1 = hz ? x1 : y1, b0 = hz ? y0 : x0, b1 = hz ? y1 : x1;
  const v0 = hz ? R.vx0 : R.vy0, v1 = hz ? R.vx1 : R.vy1, P = (a, b) => (hz ? [X(a), Y(b)] : [X(b), Y(a)]);
  const rr = (a, b, c, d) => { const p = P(a, b), q = P(c, d); g.fillRect(Math.min(p[0], q[0]), Math.min(p[1], q[1]), Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1])); };
  for (let k = Math.max(0, Math.floor((v0 - a0) / s)); a0 + k * s < Math.min(a1, v1); k++) { const sa = a0 + k * s, sb = Math.min(a1, sa + s), u = (i) => airU(seedK, k, i);
    g.fillStyle = AIRLOOK.conc[Math.floor(u(0) * 3)]; rr(sa, b0, sb, b1);
    if (u(1) < 0.35) { g.fillStyle = AIRLOOK.oil; g.beginPath(); const [ox, oy] = P(sa + s * u(2), b0 + (b1 - b0) * u(3)); g.ellipse(ox, oy, 0.5 * sc, 0.3 * sc, u(4) * 3, 0, 7); g.fill(); }
    g.strokeStyle = AIRLOOK.crack; g.lineWidth = Math.max(1, 0.03 * sc); g.beginPath();   // a crack or two across the slab, jagged
    for (let c = 0; c < Math.floor(u(5) * 2.4); c++) { const w0 = b1 - b0, st = b0 + w0 * u(6 + c), len = w0 * (0.15 + 0.3 * u(30 + c)), dir = u(31 + c) < 0.5 ? -1 : 1;
      let a = sa + s * (0.15 + 0.7 * u(8 + c)), b = st; g.moveTo(...P(a, b));
      for (let j = 1; j <= 4; j++) { a += (u(10 + c * 9 + j) - 0.5) * 0.6; b = Math.min(b1 - 0.1, Math.max(b0 + 0.1, st + dir * len * j / 4)); g.lineTo(...P(a, b)); } }
    g.stroke(); g.strokeStyle = AIRLOOK.joint; g.lineWidth = Math.max(1, 0.05 * sc); g.beginPath(); g.moveTo(...P(sa, b0)); g.lineTo(...P(sa, b1)); g.stroke();
    g.fillStyle = AIRLOOK.weed; for (let j = 0; j < 5; j++) { const [wx, wy] = P(sa + (u(40 + j) - 0.5) * 0.3, b0 + (b1 - b0) * u(50 + j));   // weeds in the joint
      g.fillRect(wx - 0.06 * sc, wy - 0.06 * sc, Math.max(1, 0.12 * sc), Math.max(1, 0.12 * sc)); } }
  g.strokeStyle = AIRLOOK.joint; g.lineWidth = Math.max(1, 0.04 * sc); g.beginPath(); g.moveTo(...P(Math.max(a0, v0), (b0 + b1) / 2)); g.lineTo(...P(Math.min(a1, v1), (b0 + b1) / 2));
  g.stroke(); }
function drawAirGround(R) {   // render.js after the ground: the paved parts, their worn paint, the open hangar's floor, the plane on the ground, its shadow
  const A = MAPCAP.airfield ? CITY.airfield : null; if (!A || !W) return; const { X, Y, sc, vis } = R, box = (r) => ({ x0: r[0], x1: r[1], y0: r[2], y1: r[3] });
  const L = AIRLOOK, fr = (r, col) => { g.fillStyle = col; g.fillRect(X(r[0]), Y(r[3]), (r[1] - r[0]) * sc, (r[3] - r[2]) * sc); };
  if (vis(box(A.area))) airPaving(R, A, L, fr);
  const p = dusterAt(airSeed(), W.cycle || 0, W.dayOff || 0); if (!p || (typeof samolotIn === 'function' && SAMOL.on && samolotIn(W))) return;   // (the plane and its shadow
  // wherever it is — over the fields too; Z512: a vehicle now — view_actors.js draws it, drawPlaneVeh)
  if (p.z < 0.05) { drawDuster(R, p, 0); return; }
  const sx = 0.55 * p.z, sy = -0.35 * p.z; g.save(); g.globalAlpha = Math.max(0.35, 1 - p.z / 6); drawDuster(R, { ...p, x: p.x + sx, y: p.y + sy }, 0, true); g.restore(); }
function airPaving(R, A, L, fr) {   // drawAirGround: the paved parts, their worn paint, the open hangar's floor
  const { X, Y, sc, vis } = R, box = (r) => ({ x0: r[0], x1: r[1], y0: r[2], y1: r[3] });
  for (const [r, s, k] of [[A.apron, 5, 1], [A.taxi, 4, 2], [A.runway, 6, 3]]) if (vis(box(r))) airSlabs(R, r, s, k);
  const [rx0, rx1, ry0, ry1] = A.runway, ym = (ry0 + ry1) / 2;
  if (vis(box(A.runway))) { g.fillStyle = L.paint;   // the worn markings: threshold bars, the centreline's dashes, the end numbers
    for (const [e, dir] of [[rx0, 1], [rx1, -1]]) for (let k = 0; k < 8; k++) { if (airU(7, e, k) < 0.25) continue; const y = ry0 + 0.5 + k * 0.66, x = e + dir * 0.6;
      fr([Math.min(x, x + dir * 3.2), Math.max(x, x + dir * 3.2), y, y + 0.36], L.paint); }
    for (let x = rx0 + 12; x < rx1 - 12; x += 4) if (x > R.vx0 - 3 && x < R.vx1 && airU(8, Math.round(x)) > 0.2) fr([x, x + 2, ym - 0.08, ym + 0.08], L.paint);
    g.save(); g.font = `800 ${Math.max(8, Math.round(1.5 * sc))}px Inter, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = L.paint;
    for (const [x, rot, t] of [[rx0 + 6, Math.PI / 2, A.ends[0]], [rx1 - 6, -Math.PI / 2, A.ends[1]]]) { g.save(); g.translate(X(x), Y(ym)); g.rotate(rot); g.fillText(t, 0, 0); g.restore(); }
    g.restore(); if (typeof drawDragGround === 'function') drawDragGround(R, A); }   // (Z278: the drag strip's fresh paint, drag.js)
  if (vis(box(A.taxi))) { const tx = (A.taxi[0] + A.taxi[1]) / 2; fr([tx - 0.07, tx + 0.07, A.taxi[2], A.taxi[3]], L.yellow); }
  const Hg = A.hangars.find((q) => q.open); if (Hg) fr(Hg.rect, L.floor); }   // (the open hangar's floor: dark, under the plane)
function drawDuster(R, p, z, shadow) {   // the biplane at (p.x, p.y) heading p.h, at height z (levels) — or its flat shadow
  const { proj, sc } = R, a = p.h * D2R, f = [Math.sin(a), Math.cos(a)], r = [Math.cos(a), -Math.sin(a)], L = AIRLOOK;
  const P = (u, v, dz = 0) => proj(p.x + f[0] * u + r[0] * v, p.y + f[1] * u + r[1] * v, z + dz);
  const poly = (pts, col) => { g.fillStyle = shadow ? L.shadow : col; g.beginPath();
    pts.forEach(([u, v, dz], i) => (i ? g.lineTo(...P(u, v, dz)) : g.moveTo(...P(u, v, dz)))); g.closePath(); g.fill(); };
  poly([[-0.62, -0.42], [-0.62, 0.42], [-0.45, 0.42], [-0.45, -0.42]], L.wing);   // the tail plane
  poly([[0.05, -1.12], [0.05, 1.12], [0.33, 1.12], [0.33, -1.12]], L.wing);   // the lower wing
  poly([[-0.78, -0.05], [-0.78, 0.05], [0.4, 0.13], [0.72, 0.1], [0.72, -0.1], [0.4, -0.13]], L.body);   // the fuselage
  if (shadow) { poly([[0.15, -1.2, 0.15], [0.15, 1.2, 0.15], [0.45, 1.2, 0.15], [0.45, -1.2, 0.15]], L.wing); return; }
  g.strokeStyle = L.strut; g.lineWidth = Math.max(1, 0.03 * sc); for (const v of [-0.85, 0.85]) { g.beginPath(); g.moveTo(...P(0.2, v)); g.lineTo(...P(0.3, v, 0.15)); g.stroke(); }
  poly([[0.15, -1.2, 0.15], [0.15, 1.2, 0.15], [0.45, 1.2, 0.15], [0.45, -1.2, 0.15]], L.wing);   // the upper wing, a little higher
  g.fillStyle = 'rgba(120,40,30,0.7)'; const c = P(0.32, 0, 0.16); g.fillRect(c[0] - 0.12 * sc, c[1] - 0.04 * sc, 0.24 * sc, 0.08 * sc);   // (a faded red band)
  poly([[-0.78, -0.02, 0.02], [-0.78, 0.02, 0.02], [-0.62, 0.02, 0.3], [-0.62, -0.02, 0.3]], L.body);   // the fin
  const on = p.t >= 60 && p.t < DUSTER.len - 260, q = P(0.76, 0);   // the prop: a blur while the engine runs, the blades when it stands
  if (on) { g.fillStyle = 'rgba(60,56,50,0.28)'; g.beginPath(); g.arc(q[0], q[1], 0.36 * sc, 0, 7); g.fill(); }
  else { g.strokeStyle = L.strut; g.lineWidth = Math.max(1, 0.05 * sc); g.beginPath(); g.moveTo(...P(0.76, -0.34)); g.lineTo(...P(0.76, 0.34)); g.stroke(); } }
function drawPlaneVeh(R, V, x, y, hd) {   // Z512 (v281g): the old plane as a vehicle (samolot.js) — the duster's own drawing on the ground, its prop a blur while it moves
  const run = Math.abs(V.st.v) > 0.003 || W.players.some((Q) => !Q.foot && Q.car === V); g.save(); if (V.state === 'wreck') g.filter = 'brightness(0.3) saturate(0.2)';
  drawDuster(R, { x, y, h: hd, t: run && V.state !== 'wreck' ? 100 : -1 }, 0); g.restore(); return true; }
function drawAirHigh(R) {   // render.js after the buildings: the plane in the air and the spray it lays over the fields
  if (!MAPCAP.airfield || !W) return; const p = dusterAt(airSeed(), W.cycle || 0, W.dayOff || 0); if (!p || p.t < 0 || (typeof samolotIn === 'function' && SAMOL.on && samolotIn(W))) return; const { X, Y, sc } = R, P = DUSTER.path, M = AIRLOOK.mist;
  for (let k = 3; k < 180; k += 3) { const t = p.t - k; if (t < 0 || !P[t * 5 + 4]) continue; const age = k / 180, h = P[t * 5 + 2] * D2R;   // the mist behind it, sinking and
    for (const sd of [-0.8, 0, 0.8]) { const j = airU(15, t, sd * 10), x = P[t * 5] + Math.cos(h) * sd * (0.6 + age) + (j - 0.5) * 0.5;   // spreading from the lower wing
      const y = P[t * 5 + 1] - Math.sin(h) * sd * (0.6 + age) + (airU(16, t, sd * 10) - 0.5) * 0.5;
      if (x < R.vx0 - 3 || x > R.vx1 + 3 || y < R.vy0 - 3 || y > R.vy1 + 3) continue; const rr = (0.18 + 0.7 * age) * sc;
      g.fillStyle = `rgba(${M[0]},${M[1]},${M[2]},${(0.16 * (1 - age)).toFixed(3)})`; g.beginPath(); g.arc(X(x), Y(y), rr, 0, 7); g.fill(); } }
  if (p.z >= 0.05 && p.x > R.vx0 - 4 && p.x < R.vx1 + 4 && p.y > R.vy0 - 4 && p.y < R.vy1 + 4) drawDuster(R, p, p.z); }
function drawAirTop(R) {   // render.js after the buildings: the plane in the air, its spray; the drag strip's tree and board (Z278, view_drag.js)
  drawAirHigh(R); if (typeof drawDragHigh === 'function') drawDragHigh(R); }
function drawAirFixed(R, F, prism) {   // view_build.js: a part of the airfield in the buildings' order
  const { proj, sc } = R, L = AIRLOOK, line = (a, b, w, col) => { g.strokeStyle = col; g.lineWidth = Math.max(1, w * sc); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); };
  if (F.air === 'hangar') return drawHangar(R, F, prism);
  if (F.air === 'hwall') { prism(F, 0, 0.5, '#7a756b', '#8f8a7e'); return; }
  if (F.air === 'hut') { prism(F, 0, F.h, '#cdbf9e', '#7a4a36'); const [bx, by] = proj((F.x0 + F.x1) / 2, F.y1 - 0.2, F.h); g.globalAlpha *= 0.85;
    signBoard(g, bx, by, 'AEROKLUB', sc, '#8a7a5a'); g.globalAlpha /= 0.85; return; }
  if (F.air === 'tower') { prism(F, 0, 1.3, '#d6cdb8', '#d6cdb8'); prism(F, 1.3, 1.95, 'rgba(120,150,160,0.85)', '#5a5650'); return; }
  if (F.air === 'tank') { const legs = { ...F, y0: F.y0 + 0.3, y1: F.y1 - 0.3 }; prism(legs, 0, 0.35, '#4d4a44', '#4d4a44');
    prism(F, 0.35, 1.0, '#9aa39a', '#b4bcb2'); const [tx, ty] = proj((F.x0 + F.x1) / 2, (F.y0 + F.y1) / 2, 1.0);
    g.fillStyle = 'rgba(150,40,30,0.55)'; g.fillRect(tx - 0.5 * sc, ty - 0.08 * sc, sc, 0.16 * sc); return; }   // (a faded red stripe)
  if (F.air === 'sock') { const x = (F.x0 + F.x1) / 2, y = (F.y0 + F.y1) / 2, top = proj(x, y, 1.6); line(proj(x, y, 0), top, 0.05, '#c9c4b8');
    const w = windOf(airSeed(), W.cycle || 0), a = (w.a + 180) * D2R, len = 0.4 + 0.6 * w.s, droop = 0.35 * (1 - w.s);   // (it points downwind, droops in a calm)
    for (let k = 0; k < 4; k++) { const u0 = k / 4 * len, u1 = (k + 1) / 4 * len, rw = 0.16 * (1 - 0.45 * k / 4), P = (u, s) => proj(x + Math.sin(a) * u + Math.cos(a) * s,
      y + Math.cos(a) * u - Math.sin(a) * s, 1.6 - droop * u / len);
      g.fillStyle = k % 2 ? '#efe8dc' : '#d4542e'; g.beginPath(); g.moveTo(...P(u0, -rw)); g.lineTo(...P(u1, -rw * 0.9)); g.lineTo(...P(u1, rw * 0.9)); g.lineTo(...P(u0, rw)); g.fill(); }
    return; }
  if (F.air === 'fence') { const hz = F.x1 - F.x0 >= F.y1 - F.y0, a0 = hz ? F.x0 : F.y0, a1 = hz ? F.x1 : F.y1, c = hz ? (F.y0 + F.y1) / 2 : (F.x0 + F.x1) / 2;
    const at = (t, z) => proj(hz ? t : c, hz ? c : t, z), vis = (t) => (hz ? t > R.vx0 - 2 && t < R.vx1 + 2 : t > R.vy0 - 2 && t < R.vy1 + 2);
    for (let t = a0; t <= a1 + 1e-6; t += 2) { if (!vis(t)) continue; const lean = (airU(11, Math.round(t * 10), Math.round(c)) - 0.5) * 0.5;   // posts, some leaning
      line(at(t, 0), proj(hz ? t + lean : c + lean, hz ? c + lean * 0.3 : t, 0.62), 0.06, '#6a5e4c'); }
    for (const z of [0.3, 0.56]) { g.strokeStyle = 'rgba(150,150,140,0.7)'; g.lineWidth = Math.max(1, 0.02 * sc); g.beginPath();
      for (let t = a0; t <= a1 + 1e-6; t += 1) { if (!vis(t)) continue; const sag = Math.sin(((t - a0) % 2) / 2 * Math.PI) * 0.06, q = at(t, z - sag);
        if (t === a0 || !vis(t - 1)) g.moveTo(...q); else g.lineTo(...q); } g.stroke(); } } }
function drawHangar(R, F, prism) {   // an arched corrugated hangar: the arch across x, its doors north; the open one's front half ribs only, the ruin's panels gone
  const { proj, sc } = R, L = AIRLOOK, A = CITY.airfield, Hg = A.hangars[F.hg], [x0, x1, y0, y1] = Hg.rect, he = 0.45, hr = 2.1, n = 12;
  const zAt = (u) => he + (hr - he) * Math.sqrt(Math.max(0, 1 - (2 * u - 1) * (2 * u - 1))), xs = (u) => x0 + (x1 - x0) * u, yf = F.open ? F.y1 : y1;
  prism({ x0, x1, y0, y1: yf }, 0, he, '#7a756b', '#7a756b');   // the low side walls under the arch
  for (const yy of [y0, y1]) { g.fillStyle = yy === y1 ? L.door : '#8a857a'; g.beginPath(); g.moveTo(...proj(x0, yy, 0));   // the gable ends (the door end north)
    for (let k = 0; k <= n; k++) g.lineTo(...proj(xs(k / n), yy, zAt(k / n))); g.lineTo(...proj(x1, yy, 0)); g.closePath();
    if (yy === y1 && F.open) { g.strokeStyle = L.rib; g.lineWidth = Math.max(1, 0.06 * sc); g.stroke(); } else g.fill(); }   // (the open one: its door frame only)
  for (let k = 0; k < n; k++) { const u0 = k / n, u1 = (k + 1) / n, gone = (Hg.ruin && airU(12, F.hg, k) < 0.4);
    const strip = (ya, yb) => { const shade = L.roof[u0 < 0.35 ? 2 : u0 < 0.65 ? 0 : 1]; g.fillStyle = shade; g.beginPath(); g.moveTo(...proj(xs(u0), ya, zAt(u0)));
      g.lineTo(...proj(xs(u1), ya, zAt(u1))); g.lineTo(...proj(xs(u1), yb, zAt(u1))); g.lineTo(...proj(xs(u0), yb, zAt(u0))); g.closePath(); g.fill();
      if (airU(13, F.hg, k) < 0.3) { g.fillStyle = L.rust; g.fill(); } };   // (a rusty streak)
    if (!gone) strip(y0, yf); if (F.open && airU(14, k) < 0.25) strip(yf, yf + (y1 - yf) * 0.4); }   // (the open one: a few panels left over its front)
  g.strokeStyle = L.rib; g.lineWidth = Math.max(1, 0.035 * sc);   // the ribs over the whole length (the corrugation's lines between)
  for (let yy = y0; yy <= y1 + 1e-6; yy += F.open || Hg.ruin ? 1 : (y1 - y0) / 4) { g.beginPath(); for (let k = 0; k <= n; k++) { const q = proj(xs(k / n), yy, zAt(k / n));
    if (k) g.lineTo(...q); else g.moveTo(...q); } g.stroke(); }
  g.strokeStyle = 'rgba(60,58,52,0.35)'; g.lineWidth = 1; for (let k = 1; k < n; k++) { if (Hg.ruin && airU(12, F.hg, k) < 0.4) continue;
    g.beginPath(); g.moveTo(...proj(xs(k / n), y0, zAt(k / n))); g.lineTo(...proj(xs(k / n), yf, zAt(k / n))); g.stroke(); } }
function airLit(V) {   // render.js: a car of the evening's meet keeps its lamps on (standing on the apron in the meet's hours — the clock, a guest too)
  const A = CITY.airfield, [x0, x1, y0, y1] = A.apron, M = A.drag.meet, h = hourOf((W.cycle || 0) + (W.dayOff || 0));   // (zmgmoc round 3: with the uncle's jump)
  return h >= M.hours[0] && h < M.hours[1] && V.st.x > x0 && V.st.x < x1 && V.st.y > y0 && V.st.y < y1 + 1 && !V.ai; }
// A1-lite (v238): this module's draw layers — `function layer_RANK_name(R)` / `hud_RANK_name(c)`, found by render.js in rank order
function layer_1300_airGround(R) { if (MAPCAP.airfield) drawAirGround(R); }   // Z277: the old airfield's concrete, the plane on the ground
function layer_3200_airTop(R) { if (MAPCAP.airfield) drawAirTop(R); }   // Z277: the crop-duster in the air, its spray; Z278: the strip's tree
function jak_2413_samolot() {   // Z512 (v281g, D2525): JAK GRAĆ → CO JEST W GRZE — the old plane you drive
  if (typeof SAMOL !== 'object' || !SAMOL.on) return null;
  return { t: 'Stary samolot', d: 'Na starym lotnisku, w otwartym hangarze, stoi stary dwupłatowiec, gdy nie lata z opryskiem: wsiądź (E) i jedź nim jak bardzo wolnym autem — '
    + 'po pasie startowym też, ale już nie poleci (scenka „samolot-jazda”).' }; }
