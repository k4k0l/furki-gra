// @furki rank=1398 view
// furki — M5 „Rzeczy reagujące” (D602–D606, OWN): the reacting things drawn — each row's `rys` names its drawing here (REAGRYS; the loose ones
// through view_props2.js's hooks D2DRAW / D2LOW like fill.js's things): a shopping trolley (a wire basket on four castors, its red handle), a
// hot-dog stand (a red and white cart, its grill with sausages until they spill, a striped parasol until it flies off), a parasol in flight
// (tumbling over the roofs, its shadow on the ground) and lying where it fell, a sausage, a trampoline (legs, blue padding, the black mat —
// torn: a hole), a bouncy castle (walls and four turrets with cones, wobbling; burst: a flat puddle of its colours), the bouncers hopping on
// them (from time — only their number is the core's), a person pushing a trolley (objdef.js rekwizyt `wozek_sklepowy`), gulls and pigeons
// (ptaki.js: sitting, pecking; up — rising away from the threat, circling, back; Z520: bursting up in a cloud, settling further on). View only — nothing in W is written.
const REAGV = { cart: '#c9d2d8', mesh: '#8d979e', handle: '#c8322a', stand: [['#c83a2a', '#f2ead8'], ['#2f6a9e', '#f2ead8'], ['#d8962e', '#5a3a1e'], ['#3f7a3a', '#f2ead8']],
  bun: '#d8a860', saus: '#a8482a', pad: '#2f5d9a', mat: '#1c1d20', castle: ['#e03a3a', '#f0c030', '#3a7ad8', '#3aa84a', '#f2ead8'], kid: ['#e8b48a', '#c88a60'],
  golab: ['#5f6b7c', '#3c4450', '#c8d0da'], mewa: ['#f6f6f2', '#7d8791', '#e8b030'], bird: 1.8 };   // (bird: drawn bigger than life — a pigeon of 0.06 b was 6 px)
const reagPoly = (pts, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let k = 1; k < pts.length; k++) g.lineTo(pts[k][0], pts[k][1]); g.closePath(); g.fill(); };
function reagSpillAt(x, y) {   // a hot-dog stand at (x, y) whose sausages spilled (the few spilled ones looked up where each lies now)
  const S = W.reag; if (!S) return false;
  for (const id in S.spill) { const p = W.d2 && W.d2.up[id], a = W.d2 && W.d2.at[id], q = p || (a ? { x: a[0], y: a[1] } : DECO2 && DECO2[id]); if (q && Math.abs(q.x - x) < 1e-6 && Math.abs(q.y - y) < 1e-6) return true; }
  return false; }
function reagParasolUp(R, x, y, z, rr, C, tilt = 0) {   // a striped parasol: its pole, an octagon of stripes (tilt: leaning, in flight)
  const { proj, sc } = R; g.strokeStyle = '#d8d2c4'; g.lineWidth = Math.max(1, 0.025 * sc); g.beginPath(); g.moveTo(...proj(x, y, z - 0.32)); g.lineTo(...proj(x, y, z)); g.stroke();
  for (let i = 0; i < 8; i++) { const a0 = i * Math.PI / 4 + tilt, a1 = a0 + Math.PI / 4; g.fillStyle = C[i % 2]; g.beginPath(); g.moveTo(...proj(x, y, z + 0.05));
    g.lineTo(...proj(x + Math.sin(a0) * rr, y + Math.cos(a0) * rr, z - 0.02 * Math.cos(a0 * 2))); g.lineTo(...proj(x + Math.sin(a1) * rr, y + Math.cos(a1) * rr, z)); g.closePath(); g.fill(); } }
const REAGD2 = {   // the loose rows' things through view_props2.js (standing: up in perspective; lying or tumbling: flat in their own frame)
  wozek_sklepowy: { up(R, at) { const { sc } = R; d2Box(at, 0.1, 0.13, 0.12, 0.3, 'rgba(141,151,158,0.55)', 'rgba(201,210,216,0.35)');
    g.strokeStyle = REAGV.mesh; g.lineWidth = 1; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(...at(-0.1, k * 0.05, 0.3)); g.lineTo(...at(0.1, k * 0.05, 0.3)); g.stroke(); }
    g.strokeStyle = REAGV.handle; g.lineWidth = Math.max(1.5, 0.025 * sc); g.beginPath(); g.moveTo(...at(-0.1, -0.15, 0.33)); g.lineTo(...at(0.1, -0.15, 0.33)); g.stroke();
    g.fillStyle = '#1c1d20'; for (const [u, w] of [[-0.08, -0.11], [0.08, -0.11], [-0.08, 0.11], [0.08, 0.11]]) { const [px, py] = at(u, w, 0.02); g.fillRect(px - 1, py - 1, 2, 2); }
    return true; },
    flat(q, o, ln) { q(-0.1, -0.13, 0.2, 0.26, 'rgba(201,210,216,0.8)'); for (let k = -2; k <= 2; k++) ln([-0.1, k * 0.05, 0.1, k * 0.05], REAGV.mesh, 0.01);
      q(-0.1, -0.16, 0.2, 0.03, REAGV.handle); } },
  budka_hotdog: { up(R, at, x, y, h, v) { const C = REAGV.stand[(v >> 1) % 4], { sc } = R; d2Box(at, 0.22, 0.13, 0, 0.3, C[0], C[1]);
    d2Box(at, 0.22, 0.135, 0.1, 0.14, C[1], C[1]); d2Box(at, 0.2, 0.11, 0.3, 0.33, '#4a4440', '#3a3430');   // (the stripe, the grill)
    if (!reagSpillAt(x, y)) for (let k = 0; k < 5; k++) { const [a, b] = [at(-0.14 + k * 0.07, -0.04, 0.34), at(-0.14 + k * 0.07, 0.05, 0.34)];
      g.strokeStyle = REAGV.saus; g.lineWidth = Math.max(1.5, 0.03 * sc); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); }
    g.fillStyle = '#1c1d20'; for (const u of [-0.16, 0.16]) { const [px, py] = at(u, 0.13, 0.04); g.beginPath(); g.arc(px, py, Math.max(1.5, 0.04 * sc), 0, 6.283); g.fill(); }
    if (!(v % 2)) reagParasolUp(R, x, y, 0.78, 0.36, C); return true; },
    flat(q, o, ln, v) { const C = REAGV.stand[(v >> 1) % 4]; q(-0.22, -0.13, 0.44, 0.26, C[0]); q(-0.22, -0.03, 0.44, 0.05, C[1]); o(-0.16, 0.13, 0.04, '#1c1d20'); } } };
if (typeof D2DRAW !== 'undefined') Object.assign(D2DRAW, REAGD2);
if (typeof D2LOW !== 'undefined') Object.assign(D2LOW, { wozek_sklepowy: 0.12, budka_hotdog: 0.14 });
function drawReagProp(R, q) {   // view_actors.js: a reacting thing that is a plain prop — a parasol lying where it fell, a sausage
  const { X, Y, sc } = R, r = q.r * sc; g.save(); g.translate(X(q.x), Y(q.y)); g.rotate(q.h * D2R);
  if (q.kind === 'parasol') { const C = typeof FILLV === 'object' && q.v >= 0 ? FILLV.umb[(q.v >> 1) % FILLV.umb.length] : REAGV.stand[0];
    for (let i = 0; i < 8; i++) { const a0 = i * Math.PI / 4, a1 = a0 + Math.PI / 4; g.fillStyle = C[i % 2]; g.beginPath(); g.moveTo(0, 0);
      g.lineTo(Math.sin(a0) * r * 2.4, Math.cos(a0) * r * 1.2); g.lineTo(Math.sin(a1) * r * 2.4, Math.cos(a1) * r * 1.2); g.closePath(); g.fill(); }
    g.strokeStyle = '#d8d2c4'; g.lineWidth = Math.max(1, 0.025 * sc); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, r * 2.6); g.stroke(); }
  else if (q.kind === 'kielbaska') { g.fillStyle = REAGV.saus; g.beginPath(); g.ellipse(0, 0, Math.max(2, r * 0.75), Math.max(3, r * 2), 0, 0, 6.283); g.fill();
    g.fillStyle = 'rgba(255,220,160,0.5)'; g.fillRect(-Math.max(0.5, r * 0.2), -r, Math.max(1, r * 0.3), r * 1.4); }
  else if (typeof DUZEPROPV === 'object' && DUZEPROPV[q.kind]) DUZEPROPV[q.kind](R, q, r);   // Z375 (D1310): planks, poles, bricks (view_reag_duze.js)
  g.restore(); }
function reagKid(R, x, y, z, k, s) {   // a little figure seen from above, z up (a bouncer, arms up while high)
  const { proj, sc } = R, [px, py] = proj(x, y, z), f = sc * persS(PERSP.E, z) * s, up = z > 0.25;
  g.fillStyle = 'rgba(8,5,3,0.25)'; const [hx, hy] = proj(x, y, 0); g.beginPath(); g.ellipse(hx, hy, 0.06 * sc, 0.04 * sc, 0, 0, 6.283); g.fill();
  g.fillStyle = MAT.ped[['p1', 'p2', 'p3', 'p4', 'p5', 'p6'][k % 6]] || '#888'; g.beginPath(); g.ellipse(px, py, 0.07 * f, 0.05 * f, 0, 0, 6.283); g.fill();
  g.strokeStyle = REAGV.kid[k % 2]; g.lineWidth = Math.max(1, 0.025 * f); g.beginPath(); g.moveTo(px - 0.07 * f, py); g.lineTo(px - 0.1 * f, py - (up ? 0.09 : 0.02) * f);
  g.moveTo(px + 0.07 * f, py); g.lineTo(px + 0.1 * f, py - (up ? 0.09 : 0.02) * f); g.stroke();
  g.fillStyle = REAGV.kid[k % 2]; g.beginPath(); g.arc(px, py - 0.01 * f, 0.04 * f, 0, 6.283); g.fill(); }
function reagTrampoline(R, S, st) {   // on the ground: legs, the padding ring, the mat (a hole when torn)
  const { proj, sc } = R, z = 0.18, r = S.r; g.fillStyle = 'rgba(8,5,3,0.25)'; const [sx, sy] = proj(S.x + 0.05, S.y - 0.05, 0); g.beginPath(); g.ellipse(sx, sy, r * sc, r * sc * 0.9, 0, 0, 6.283); g.fill();
  g.strokeStyle = '#6a6e72'; g.lineWidth = Math.max(1, 0.02 * sc); g.beginPath(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; g.moveTo(...proj(S.x + Math.sin(a) * r * 0.9, S.y + Math.cos(a) * r * 0.9, 0));
    g.lineTo(...proj(S.x + Math.sin(a) * r * 0.9, S.y + Math.cos(a) * r * 0.9, z)); } g.stroke();
  const ring = (rr, c) => { const P = []; for (let k = 0; k < 20; k++) { const a = k * Math.PI / 10; P.push(proj(S.x + Math.sin(a) * rr, S.y + Math.cos(a) * rr, z)); } reagPoly(P, c); };
  ring(r, REAGV.pad); ring(r * 0.8, REAGV.mat); if (st.dziura) { ring(r * 0.3, '#5a7a3a'); }
  else { g.strokeStyle = 'rgba(255,255,255,0.12)'; g.lineWidth = 1; const [cx, cy] = proj(S.x, S.y, z); g.beginPath(); g.arc(cx, cy, r * 0.5 * sc, 0, 6.283); g.stroke(); } }
function reagCastle(R, S, st, low) {   // the bouncy castle: inflated — floor, four walls, turrets with cones, wobbling (low: its floor only); burst — flat
  const { proj, sc } = R, r = S.r, C = REAGV.castle, t = W.cycle || 0, box = (x0, y0, x1, y1, z0, z1, side, top) => {
    const c = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; for (let k = 0; k < 4; k++) { const a = c[k], b = c[(k + 1) % 4];
      reagPoly([proj(S.x + a[0], S.y + a[1], z0), proj(S.x + b[0], S.y + b[1], z0), proj(S.x + b[0], S.y + b[1], z1), proj(S.x + a[0], S.y + a[1], z1)], side); }
    reagPoly(c.map(([u, w]) => proj(S.x + u, S.y + w, z1)), top); };
  if (st.pek) { const k = Math.min(1, (t - st.pek + 1) / 40), h = 0.5 * (1 - k) + 0.04; if (!low) return;
    const P = []; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, w = r * (1.05 + 0.18 * Math.sin(i * 2.3)); P.push(proj(S.x + Math.sin(a) * w, S.y + Math.cos(a) * w, 0.02)); }
    reagPoly(P, C[0]); box(-r * 0.6, -r * 0.6, r * 0.6, r * 0.6, 0, h, C[1], C[2]); return; }
  if (low) { g.fillStyle = 'rgba(8,5,3,0.3)'; const [sx, sy] = proj(S.x + 0.1, S.y - 0.1, 0); g.fillRect(sx - r * sc, sy - r * sc, 2 * r * sc, 2 * r * sc);
    box(-r, -r, r, r, 0, 0.16, C[0], C[1]); return; }
  const wob = 0.02 * Math.sin(t * 0.4);
  for (const [x0, y0, x1, y1] of [[-r, r - 0.12, r, r], [-r, -r, -r + 0.12, r], [r - 0.12, -r, r, r]]) box(x0, y0, x1, y1, 0.16, 0.55 + wob, C[2], C[1]);   // (the back and side walls)
  for (const [u, w] of [[-r, -r], [r, -r], [-r, r], [r, r]]) { box(u - 0.11, w - 0.11, u + 0.11, w + 0.11, 0, 0.78 + wob, C[0], C[1]);
    const [tx, ty] = proj(S.x + u, S.y + w, 1.02 + wob); reagPoly([proj(S.x + u - 0.12, S.y + w, 0.78 + wob), [tx, ty], proj(S.x + u + 0.12, S.y + w, 0.78 + wob)], C[3]); }
  box(-r, -r, r, -r + 0.1, 0.16, 0.32 + wob, C[2], C[4]); }   // (the low front wall, open for the children)
function reagBouncersDraw(R, S) {   // a station's bouncers from time: each its own phase, higher on the castle
  const n = reagBouncers(W, S); if (!n || !reagLive(W, S)) return; const T = REAG.rows[S.k], t = W.cycle || 0;
  for (let k = 0; k < n; k++) { const a = (k / n + reagH(S.x, S.y, 11)) * 6.283, ph = ((t + k * 9) % 22) / 22, z = 0.18 + Math.sin(Math.PI * ph) * T.sila * 6;
    reagKid(R, S.x + Math.sin(a) * S.r * 0.45, S.y + Math.cos(a) * S.r * 0.45, z, k + S.i, 1); } }
function birdPos(F, k) {   // a bird's place, height and wing phase: sitting (pecking) or up — rising away, circling, back (a pure function of the flock's state)
  // Z520 (v281q, D2724): from where it took off (s.ox, s.oy) to where it lands (s.lx, s.ly) — further on, or home; scared, the first steps a burst
  // out of the flock (each bird its own way, steeply up — the cloud, „tuman”), a round taken by itself half as wild
  const h = (j) => reagH(F.x, F.y, 40 + k * 7 + j), jx = (h(1) - 0.5) * 2 * F.r, jy = (h(2) - 0.5) * 2 * F.r, sx = F.x + jx, sy = F.y + jy, t = W.cycle || 0, s = W.reag && W.reag.ptaki[F.i];
  if (!s) return { x: sx, y: sy, z: F.z, sit: true, ph: ((t + k * 13) % 40) / 40 };
  const G = typeof GOLEB === 'object' && GOLEB.on, ox = G ? s.ox || 0 : 0, oy = G ? s.oy || 0 : 0, lx = G ? s.lx || 0 : 0, ly = G ? s.ly || 0 : 0;
  if (G && s.l0 && t - s.l0 >= PTAKI.land && (lx || ly)) return { x: sx + lx, y: sy + ly, z: F.z, sit: true, ph: ((t + k * 13) % 40) / 40 };   // (sitting further on)
  const age = t - s.t0, ux = s.ux || 0, uy = s.uy || 1, dist = G ? 1.3 + h(3) * 1.2 : 2.2 + h(3) * 1.6, cx = F.x + ox + ux * dist, cy = F.y + oy + uy * dist, rr = 1.2 + h(4) * 0.8, zz = Math.min(F.z + 2.2 + h(5) * 1.4, G ? Math.max(F.z + 0.8, PERSP.E * 0.62) : Infinity);   // (Z520: under the eye — no bird a screen wide)
  const e = Math.min(1, age / 45), a = h(6) * 6.283 + age * 0.03 * (k % 2 ? 1 : -1), x0 = sx + ox, y0 = sy + oy;
  let x = x0 + (cx + Math.sin(a) * rr * e - x0) * e, y = y0 + (cy + Math.cos(a) * rr * e - y0) * e, z = F.z + (zz - F.z) * Math.min(1, age / (G ? 16 : 25));
  if (G && age < 30) { const bu = Math.sin((Math.PI * age) / 30) * (s.samo ? 0.35 : 0.8) * (0.5 + h(7)), ba = h(8) * 6.283; x += Math.sin(ba) * bu; y += Math.cos(ba) * bu; }   // (the burst)
  if (s.l0) { const b = Math.min(1, (t - s.l0) / PTAKI.land), tx = sx + lx, ty = sy + ly; x += (tx - x) * b; y += (ty - y) * b; z += (F.z - z) * b;
    if (b >= 1) return { x: tx, y: ty, z: F.z, sit: true, ph: 0 }; }
  return { x, y, z, sit: false, ph: ((t + k * (G && age < 30 ? 3 : 5)) % 8) / 8 }; }
function birdTuman(R, F) {   // Z520 (D2724): a scared flock's first steps — feathers drifting down where it sat, a puff of dust off the ground
  const s = W.reag && W.reag.ptaki[F.i], t = (W.cycle || 0) + (R.alpha || 0); if (!s || s.l0 || s.samo) return; const age = t - s.t0; if (age < 0 || age > 40) return;
  const { proj, sc } = R, X = F.x + (s.ox || 0), Y = F.y + (s.oy || 0), q = age / 40;
  if (!F.roof && age < 22) { const [px, py] = proj(X, Y, 0), r = (0.4 + age * 0.05) * sc; g.fillStyle = `rgba(196,184,160,${(0.3 * (1 - age / 22)).toFixed(3)})`;
    g.beginPath(); g.ellipse(px, py, r, r * 0.6, 0, 0, 6.283); g.fill(); }
  const n = Math.min(14, Math.round(F.n * 0.7)); g.fillStyle = `rgba(236,232,224,${(0.85 * (1 - q)).toFixed(3)})`;
  for (let k = 0; k < n; k++) { const a = reagH(F.x, F.y, 90 + k) * 6.283 + Math.sin(age * 0.2 + k) * 0.3, d = (0.2 + reagH(F.x, F.y, 110 + k) * 0.7) * Math.min(1, age / 10);
    const z = F.z + (0.15 + reagH(F.x, F.y, 130 + k) * 0.55) * Math.min(1, age / 6) * (1 - q) + 0.02, [px, py] = proj(X + Math.sin(a) * d, Y + Math.cos(a) * d, z);
    const w = Math.max(1.5, 0.05 * sc), tw = Math.sin(age * 0.5 + k * 1.7); g.fillRect(px - w * (0.5 + 0.5 * Math.abs(tw)), py - w * 0.3, w * (1 + Math.abs(tw)), w * 0.6); } }
function drawBird(R, F, b, k) {   // a pigeon (grey-blue) or a gull (white, grey wings), sitting or flapping
  const { proj, sc } = R, [px, py] = proj(b.x, b.y, b.z), f = sc * persS(PERSP.E, b.z) * (F.gat === 'mewa' ? 1.25 : 1) * REAGV.bird, C = REAGV[F.gat];
  if (!b.sit) { const [hx, hy] = proj(b.x, b.y, F.roof ? F.z : 0); g.fillStyle = 'rgba(8,5,3,0.15)'; g.fillRect(hx - 0.02 * sc, hy - 0.01 * sc, 0.04 * sc, 0.02 * sc); }
  g.save(); g.translate(px, py); g.rotate(reagH(F.x, F.y, 60 + k) * 6.283);
  if (b.sit) { const bob = b.ph < 0.15 ? 0.015 * f : 0; g.fillStyle = C[0]; g.strokeStyle = 'rgba(20,18,16,0.55)'; g.lineWidth = 1; g.beginPath(); g.ellipse(0, 0, 0.03 * f, 0.045 * f, 0, 0, 6.283);
    g.fill(); g.stroke(); g.fillStyle = C[2]; g.fillRect(-0.02 * f, -0.005 * f, 0.04 * f, 0.02 * f);   // (a wing's light patch, an outline: seen on any ground)
    g.fillStyle = C[1]; g.beginPath(); g.arc(0, -0.045 * f - bob, 0.018 * f, 0, 6.283); g.fill(); }
  else { const w = 0.09 * f, up = Math.sin(b.ph * 6.283) * 0.04 * f; g.strokeStyle = C[1]; g.lineWidth = Math.max(1.2, 0.018 * f); g.beginPath();
    g.moveTo(-w, up); g.quadraticCurveTo(-w * 0.4, -0.02 * f, 0, 0); g.quadraticCurveTo(w * 0.4, -0.02 * f, w, up); g.stroke();
    g.fillStyle = C[0]; g.beginPath(); g.ellipse(0, 0, 0.018 * f, 0.035 * f, 0, 0, 6.283); g.fill(); }
  g.restore(); }
function reagInView(R, x, y, m = 2) { return x > R.vx0 - m && x < R.vx1 + m && y > R.vy0 - m && y < R.vy1 + m; }
function drawReagLow(R) {   // under the actors: trampolines, the castles' floors (a burst one flat), the ground flocks sitting
  for (const S of reagFix()) { if (!reagInView(R, S.x, S.y)) continue; const st = reagStation(W, S); if (S.k === 'trampolina') reagTrampoline(R, S, st); else reagCastle(R, S, st, true); }
  for (const F of ptakiList()) { if (F.roof || !reagInView(R, F.x, F.y, 16)) continue; for (let k = 0; k < F.n; k++) { const b = birdPos(F, k); if (b.sit) drawBird(R, F, b, k); } } }
function drawReagHigh(R) {   // over the actors: the castles' walls and turrets, the bouncers, a trolley pushed by its person
  for (const S of reagFix()) { if (!reagInView(R, S.x, S.y)) continue; if (S.k === 'zamek_dmuchany') reagCastle(R, S, reagStation(W, S), false); reagBouncersDraw(R, S); }
  for (const p of W.peds) { if (p.mode !== 'obj' || !reagInView(R, p.x, p.y)) continue; const D = typeof odefOf === 'function' ? odefOf(W, p) : null;
    if (!D || D.wyglad.rekwizyt !== 'wozek_sklepowy') continue; const a = p.h * D2R, x = p.x + Math.sin(a) * 0.26, y = p.y + Math.cos(a) * 0.26;
    const fr = R.proj, at = (u, w, z) => fr(x + Math.cos(a) * u + Math.sin(a) * w, y - Math.sin(a) * u + Math.cos(a) * w, z); REAGD2.wozek_sklepowy.up(R, at); } }
function drawReagSky(R) {   // after the buildings: the parasols in flight (over the roofs), the roof flocks sitting, every flock up in the air
  for (const f of (W.reag && W.reag.fly) || []) { if (!reagInView(R, f.x, f.y, 4)) continue; const C = f.v >= 0 && typeof FILLV === 'object' ? FILLV.umb[(f.v >> 1) % FILLV.umb.length] : REAGV.stand[0];
    const { proj, sc } = R, [hx, hy] = proj(f.x, f.y, 0); g.fillStyle = 'rgba(8,5,3,0.2)'; g.beginPath(); g.ellipse(hx, hy, 0.25 * sc, 0.2 * sc, 0, 0, 6.283); g.fill();
    reagParasolUp(R, f.x, f.y, f.z + 0.3, 0.32, C, f.h * D2R); }
  for (const F of ptakiList()) { if (!reagInView(R, F.x, F.y, 18)) continue; if (typeof GOLEB === 'object' && GOLEB.on) birdTuman(R, F);
    for (let k = 0; k < F.n; k++) { const b = birdPos(F, k); if (F.roof || !b.sit) drawBird(R, F, b, k); } } }
function jak_2397_reag() {   // zmapa (D924): was a line under the whole map — now a row of JAK GRAĆ → CO JEST W GRZE (view_title.js)
  if (!REAG.on || !MAPCAP.city) return null;
  return { t: 'Rzeczy reagujące', d: 'wózki z Galerii Zatoka zjeżdżają po spadzie parkingu, budki z hot-dogami (kiełbaski!), parasole ogródków odfruwają, '
    + 'trampoliny w ogródkach i dmuchany zamek w parku wyrzucają w górę, gołębie i mewy zrywają się (scenki „reag-…”)'
    + (typeof GOLEB === 'object' && GOLEB.on ? '; gołębie siedzą na placach, w każdym parku i na dachach ze schodami przeciwpożarowymi — podbiegnij albo wjedź, a stado zrywa się '
      + 'tumanem i siada dalej, czasem podrywają się same (scenki „golebie-dach”, „golebie-plac”, „golebie-samo”)' : '') }; }
// A1-lite: this module's draw layers (render.js finds them by rank)
function layer_1975_reagLow(R) { if (REAG.on && MAPCAP.city) drawReagLow(R); }   // M5: trampolines, castles' floors, birds on the ground
function layer_2020_reagHigh(R) { if (REAG.on && MAPCAP.city) drawReagHigh(R); }   // M5: castles, bouncers, a trolley pushed
function layer_3420_reagSky(R) { if (REAG.on && MAPCAP.city) drawReagSky(R); }   // M5: parasols flying, birds on the roofs and in the air
