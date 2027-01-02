// @furki rank=1420 view
// furki sandbox — Z105/Z106 (OWN): levels in the view. The river lies a level down: its surface, waves and everything floating are drawn
// at −1 in the same perspective as the buildings, so the far quay wall shows and the near one hides the water under it; the ferry deck
// floats half a level down; the west bridge climbs its ramps to +1, crosses flat and comes down, on side walls. Heights come from
// groundZ (world.js); this module only draws. lastView keeps the last frame's camera for the browser tests (AUTOTEST AT2).
let lastView = null;
function thingZ(x, y, o) {   // the level a thing is drawn at: afloat or sinking → the water; in the air off the quay → falling to it
  if (o && (o.boat || o.sink || o.swim)) return LEVEL.water; if (o && o.air && o.air.water) return LEVEL.water * Math.min(1, o.air.t / o.air.T);
  return levelOf(x, y, o && o.lay); }   // (Z107: up on the viaduct's deck)
// Z212 (Michał 5.12: „Proceduralny asfalt na estakadzie podczas chodu wygląda jakby przesuwał się w paralaksie”): a raised road's asphalt was
// laid as on the ground (render.js anchor: the pattern pinned at street level), so on a deck drawn at its height it slid as the camera moved.
// Now each piece of a deck or a ramp gets the pattern's affine from three of its own corners at their heights: a texel stays on its world
// point. A ramp is cut into DECKTEX.n strips (its picture is not affine along the climb). on: false — the ground's anchor (v199).
const DECKTEX = { on: true, n: 6, px: 64 };
function deckAffine(proj, px, A, B, C) {   // the pattern's matrix that puts the texel (x·px, −y·px) of world points A, B, C (x, y, z) at their pictures
  const P = [A, B, C].map((p) => proj(p[0], p[1], p[2])), T = [A, B, C].map((p) => [p[0] * px, -p[1] * px]);
  const u1 = T[1][0] - T[0][0], v1 = T[1][1] - T[0][1], u2 = T[2][0] - T[0][0], v2 = T[2][1] - T[0][1], det = u1 * v2 - u2 * v1; if (Math.abs(det) < 1e-9) return null;
  const ex = [P[1][0] - P[0][0], P[1][1] - P[0][1]], ey = [P[2][0] - P[0][0], P[2][1] - P[0][1]];
  const a = (ex[0] * v2 - ey[0] * v1) / det, b = (ex[1] * v2 - ey[1] * v1) / det, c = (ey[0] * u1 - ex[0] * u2) / det, d = (ey[1] * u1 - ex[1] * u2) / det;
  return [a, b, c, d, P[0][0] - a * T[0][0] - c * T[0][1], P[0][1] - b * T[0][0] - d * T[0][1]]; }
const deckCuts = (us) => { const out = [us[0]]; for (let k = 0; k < 3; k++) { const n = k === 1 ? 1 : DECKTEX.n;   // the ramps in strips, the flat span whole
  for (let i = 1; i <= n; i++) out.push(us[k] + (us[k + 1] - us[k]) * i / n); } return out; };
function deckFill(g, proj, pat, cuts, piece, quad) {   // each piece between two cuts filled with the pattern laid at its own corners
  for (let i = 0; i + 1 < cuts.length; i++) { if (cuts[i + 1] - cuts[i] < 1e-6) continue; const Q = piece(cuts[i], cuts[i + 1]);
    const m = pat && pat.setTransform ? deckAffine(proj, DECKTEX.px, Q[0], Q[1], Q[3]) : null; if (m) pat.setTransform(new DOMMatrix(m));
    g.fillStyle = pat; quad(Q); } }   // (the style set again after the transform: Chrome takes it at the fill, node's canvas at the set)
function drawRiver(g, W, at, proj, cx, cy, sc, vx0, vx1, asphalt, alpha = 1) {   // the water at −1, clipped to the river bed: the far wall shows, the near one hides it
  const [XW, YW] = at(LEVEL.water), top = proj(0, RIVER.y1, 0), bot = proj(WW, RIVER.y0, 0); g.save(); g.beginPath();
  g.rect(Math.min(top[0], bot[0]), Math.min(top[1], bot[1]), Math.abs(bot[0] - top[0]), Math.abs(bot[1] - top[1])); g.clip();
  const quad = (pts) => { g.beginPath(); for (const [x, y, z] of pts) g.lineTo(...proj(x, y, z)); g.closePath(); g.fill(); }, D = LEVEL.water;
  const NZ = WATERNOISE.on && drawWaterNoise(g, XW, YW, at(LEVEL.water)[2], { x0: 0, x1: WW, y0: RIVER.y0, y1: RIVER.y1 }, [WATERNOISE.drift, 0],
    (W.cycle || 0) - 1 + alpha, typeof LIGHT === 'object' ? LIGHT : null);   // Z187: the noise (view_perlin.js); the flat fill and the streaks without it
  if (!NZ) { g.fillStyle = MAT.water; quad([[0, RIVER.y0, D], [WW, RIVER.y0, D], [WW, RIVER.y1, D], [0, RIVER.y1, D]]); } g.strokeStyle = MAT.waterHi; g.lineWidth = Math.max(1, sc * 0.03);
  if (!NZ) for (let k = 0; k < 40; k++) { const x = ((k * 7.31 + W.cycle * 0.004 * (1 + (k % 3))) % WW), y = RIVER.y0 + 0.3 + ((k * 3.17) % (ROAD - 0.6)); if (x < vx0 || x > vx1) continue;
    g.beginPath(); g.moveTo(XW(x), YW(y)); g.lineTo(XW(x + 0.35 + (k % 4) * 0.1), YW(y)); g.stroke(); }
  drawQuayWalls(g, proj, cx, cy, vx0, vx1, sc);   // Z46 → Z105: now down to the water a whole level below
  const low = RIVER.bridges.slice(1).map(bridgeX), xw = bridgeX(RIVER.bridges[0]);   // the low bridges' piers (drawbridge, street 3), the west bridge's shadow
  g.fillStyle = 'rgba(6,12,14,0.55)'; for (const bx of [...low, xw]) quad([[bx - ROAD / 2 + 0.25, RIVER.y0, D], [bx + ROAD / 2 + 0.35, RIVER.y0, D], [bx + ROAD / 2 + 0.35, RIVER.y1, D],
    [bx - ROAD / 2 + 0.25, RIVER.y1, D]]);
  g.fillStyle = '#4e463c'; for (const xd of low) for (const sx of [xd - ROAD / 2, xd + ROAD / 2]) if ((cx > sx) === (sx > xd)) quad([[sx, RIVER.y0, 0], [sx, RIVER.y1, 0], [sx, RIVER.y1, D], [sx,
    RIVER.y0, D]]);
  for (const V of W.veh) if (V.sinkT != null && V.sinkT < SINK + 30) { const r = (0.2 + V.sinkT * 0.02) * sc; g.strokeStyle = `rgba(220,235,240,${Math.max(0, 0.6 - V.sinkT / 150).toFixed(2)})`;
    g.beginPath(); g.ellipse(XW(V.st.x), YW(V.st.y), r, r * 0.7, 0, 0, Math.PI * 2); g.stroke(); }
  g.restore(); g.fillStyle = MAT.quay; for (const [y0, y1] of [[RIVER.y0 - 0.08, RIVER.y0], [RIVER.y1, RIVER.y1 + 0.08]]) quad([[0, y0, 0], [WW, y0, 0], [WW, y1, 0], [0, y1, 0]]);
  g.fillStyle = asphalt; for (const xd of low) quad([[xd - ROAD / 2, RIVER.y0 - 0.08, 0], [xd + ROAD / 2, RIVER.y0 - 0.08, 0], [xd + ROAD / 2, RIVER.y1 + 0.08, 0],
    [xd - ROAD / 2, RIVER.y1 + 0.08, 0]]); }
function drawRaisedBridge(g, proj, cx, sc, vy0, vy1, asphalt) {   // Z106: the west bridge — ramps, the flat span over the river, side walls
  drawRamped(g, proj, cx, sc, vy0, vy1, asphalt, bridgeX(RIVER.bridges[0]), RIVER.y0, RIVER.y1); }
function drawViaduct(g, proj, cx, sc, vy0, vy1, asphalt, under) {   // Z107: street 3 over row 2; see-through while you are under it
  if (under) g.globalAlpha = 0.45; drawRamped(g, proj, cx, sc, vy0, vy1, asphalt, VIA.x, VIA.y - ROAD / 2, VIA.y + ROAD / 2, true); g.globalAlpha = 1; }
function drawRamped(g, proj, cx, sc, vy0, vy1, asphalt, xm, sy0, sy1, shade) {   // a road climbing a ramp to +1, a flat span from sy0 to sy1, a ramp down
  const x0 = xm - ROAD / 2, x1 = x0 + ROAD, R = LEVEL.ramp, H = LEVEL.deck, ys = [sy0 - R, sy0, sy1, sy1 + R], zs = [0, H, H, 0];
  if (ys[3] < vy0 || ys[0] > vy1) return; const quad = (pts) => { g.beginPath(); for (const [x, y, z] of pts) g.lineTo(...proj(x, y, z)); g.closePath(); g.fill(); };
  if (shade) { g.fillStyle = 'rgba(6,8,10,0.45)'; quad([[x0 + 0.25, sy0, 0], [x1 + 0.4, sy0, 0], [x1 + 0.4, sy1, 0], [x0 + 0.25, sy1, 0]]); }
  // (a viaduct over a road casts its shadow on it, as the bridge does on the water)
  for (const sx of [x0, x1]) { if ((cx > sx) !== (sx === x1)) continue; g.fillStyle = '#6e6254';   // the side wall the eye sees
    for (let k = 0; k < 3; k++) { const b = k === 1 ? H - 0.35 : 0; quad([[sx, ys[k], b], [sx, ys[k + 1], b], [sx, ys[k + 1], zs[k + 1]], [sx, ys[k], zs[k]]]); } }   // over the water only the girder
  const zAt = (y) => (y <= ys[0] || y >= ys[3] ? 0 : y < ys[1] ? H * (y - ys[0]) / R : y > ys[2] ? H * (ys[3] - y) / R : H);
  if (DECKTEX.on) deckFill(g, proj, asphalt, deckCuts(ys), (a, b) => [[x0, a, zAt(a)], [x1, a, zAt(a)], [x1, b, zAt(b)], [x0, b, zAt(b)]], quad);   // Z212
  else { g.fillStyle = asphalt; for (let k = 0; k < 3; k++) quad([[x0, ys[k], zs[k]], [x1, ys[k], zs[k]], [x1, ys[k + 1], zs[k + 1]], [x0, ys[k + 1], zs[k + 1]]]); }
  g.strokeStyle = MAT.dash; g.lineWidth = Math.max(1, sc * 0.05); const mx = (x0 + x1) / 2;
  for (let y = ys[0] + 0.4; y < ys[3] - 0.3; y += 1) { const z = zAt(y), z2 = zAt(y + 0.5); g.beginPath(); g.moveTo(...proj(mx, y, z)); g.lineTo(...proj(mx, y + 0.5, z2)); g.stroke();
    }
  g.strokeStyle = '#c9b48a'; g.lineWidth = Math.max(1.5, sc * 0.04);   // the railings, a little above the deck
  for (const rx of [x0 + 0.06, x1 - 0.06]) { g.beginPath(); for (let k = 0; k < 4; k++) g.lineTo(...proj(rx, ys[k], zs[k] + 0.12)); g.stroke(); } }
// v116 (Z117, D48, OWN): a town flyover (world_city.js FLY) drawn along either axis with its own width — the estate's drawRamped made
// general: the ramps and the deck in asphalt along the height profile, the fast road's barrier and lane marks, railings, the faces the eye
// sees (the ramps' side walls, the deck's girder, the abutments' ends under the deck), pillars under it off the streets below; its
// shadow lies on the ground (drawFlyShadow, before the cars below). Drawn between the cars below it and those on it (view_actors.js).
const flyPt = (S, proj) => (u, q, z) => (S.hz ? proj(u, q, z) : proj(q, u, z));
function drawFlyShadow(g, R, S) {   // the deck's shadow on the ground, cast toward +x/−y like the buildings' (0.33 b per storey of height)
  const { proj, vis } = R, P = flyPt(S, proj), q0 = S.c - S.w / 2, q1 = S.c + S.w / 2, us = [S.f0, S.t0, S.t1, S.f1], zs = [0, S.lv, S.lv, 0];
  if (!vis(S.hz ? { x0: S.f0 - 1, x1: S.f1 + 1, y0: q0 - 1, y1: q1 + 1 } : { x0: q0 - 1, x1: q1 + 1, y0: S.f0 - 1, y1: S.f1 + 1 })) return;
  const off = (z) => (S.hz ? [0.45 * z, -0.45 * z] : [-0.45 * z, 0.45 * z]), pts = [];   // [du, dq] (with the parapet a little more than a storey's 0.33)
  for (let k = 0; k < 4; k++) { const [du, dq] = off(zs[k]); pts.push([us[k] + du, q0 + dq]); }
  for (let k = 3; k >= 0; k--) { const [du, dq] = off(zs[k]); pts.push([us[k] + du, q1 + dq]); }
  g.fillStyle = MAT.shadow; g.beginPath(); for (const [u, q] of pts) g.lineTo(...P(u, q, 0)); g.closePath(); g.fill(); }
function drawFly(g, R, S, alpha, asphalt) {
  const { proj, sc, vis } = R, P = flyPt(S, proj), H = S.lv, q0 = S.c - S.w / 2, q1 = S.c + S.w / 2, us = [S.f0, S.t0, S.t1, S.f1], zs = [0, H, H, 0];
  if (!vis(S.hz ? { x0: S.f0 - 2, x1: S.f1 + 2, y0: q0 - 2, y1: q1 + 2 } : { x0: q0 - 2, x1: q1 + 2, y0: S.f0 - 2, y1: S.f1 + 2 })) return;
  const eu = S.hz ? R.ex : R.ey, eq = S.hz ? R.ey : R.ex, zAt = (u) => (u <= S.f0 || u >= S.f1 ? 0 : u < S.t0 ? H * (u - S.f0) / S.ramp : u > S.t1 ? H * (S.f1 - u) / S.ramp : H);
  const quad = (pts) => { g.beginPath(); for (const [u, q, z] of pts) g.lineTo(...P(u, q, z)); g.closePath(); g.fill(); };
  g.save(); g.globalAlpha = alpha;
  for (const p of S.pillars || []) { const a0 = p - 0.25, a1 = p + 0.25, b0 = S.c - 0.25, b1 = S.c + 0.25, h = H - 0.35; g.fillStyle = '#7d7062';   // a pillar: the faces the eye sees
    if (eu < a0) quad([[a0, b0, 0], [a0, b1, 0], [a0, b1, h], [a0, b0, h]]); if (eu > a1) quad([[a1, b0, 0], [a1, b1, 0], [a1, b1, h], [a1, b0, h]]);
    g.fillStyle = '#685c50'; if (eq < b0) quad([[a0, b0, 0], [a1, b0, 0], [a1, b0, h], [a0, b0, h]]); if (eq > b1) quad([[a0, b1, 0], [a1, b1, 0], [a1, b1, h], [a0, b1, h]]); }
  g.fillStyle = '#5a5044'; for (const [ua, face] of [[S.t0, 1], [S.t1, -1]]) if ((eu - ua) * face > 0) quad([[ua, q0, 0], [ua, q1, 0], [ua, q1, H - 0.35], [ua, q0, H - 0.35]]);   // the
  // abutments' ends, toward the space under the deck
  for (const sq of [q0, q1]) { if ((eq > sq) !== (sq === q1)) continue; g.fillStyle = '#6e6254';   // the side the eye sees: ramp walls, the girder along the deck
    for (let k = 0; k < 3; k++) { const b = k === 1 ? H - 0.35 : 0; quad([[us[k], sq, b], [us[k + 1], sq, b], [us[k + 1], sq, zs[k + 1] + 0.12], [us[k], sq, zs[k] + 0.12]]); } }
  const w3 = (u, q, z) => (S.hz ? [u, q, z] : [q, u, z]);   // Z212: the deck's asphalt laid on the world at the deck's own height (deckFill)
  if (DECKTEX.on) deckFill(g, proj, asphalt, deckCuts(us), (a, b) => [w3(a, q0, zAt(a)), w3(a, q1, zAt(a)), w3(b, q1, zAt(b)), w3(b, q0, zAt(b))],
    (pts) => { g.beginPath(); for (const [x, y, z] of pts) g.lineTo(...proj(x, y, z)); g.closePath(); g.fill(); });
  else { g.fillStyle = asphalt; for (let k = 0; k < 3; k++) quad([[us[k], q0, zs[k]], [us[k], q1, zs[k]], [us[k + 1], q1, zs[k + 1]], [us[k + 1], q0, zs[k + 1]]]); }
  g.fillStyle = 'rgba(236,226,206,0.07)'; for (let k = 0; k < 3; k++) quad([[us[k], q0, zs[k]], [us[k], q1, zs[k]], [us[k + 1], q1, zs[k + 1]], [us[k + 1], q0, zs[k + 1]]]);
  if (alpha < 1 && FLYSEE.on) g.globalAlpha = alpha * FLYSEE.marks;   // Z249 v228: see-through, its light marks faint (FLYSEE, below)
  g.fillStyle = '#b3a791'; for (const [a, b] of [[q0, q0 + 0.16], [q1 - 0.16, q1]]) for (let k = 0; k < 3; k++)   // the parapets: concrete, 0.12 above the road
    quad([[us[k], a, zs[k] + 0.12], [us[k], b, zs[k] + 0.12], [us[k + 1], b, zs[k + 1] + 0.12], [us[k + 1], a, zs[k + 1] + 0.12]]);
  const line = (q, a, b, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(...P(a, q, zAt(a) + 0.01)); g.lineTo(...P(b, q, zAt(b) + 0.01)); g.stroke(); };
  const dw = Math.max(1, sc * 0.06), fast = S.cls === 'fast' || S.cls === 'ring' || S.cls === 'ave';
  for (let u = S.f0 + 0.3; u + 0.5 < S.f1 - 0.3; u += 1) { const b = Math.min(u + 1, S.f1 - 0.3);
    if (fast) { line(S.c, u, b, Math.max(2, sc * 0.26), '#8e8a80'); line(S.c, u, b, Math.max(1, sc * 0.08), '#c9c4b8');   // the barrier
      if (Math.round(u - S.f0) % 2 === 0) for (const k of [-1.35, 1.35]) line(S.c + k, u, u + 0.6, dw, 'rgba(236,228,210,0.8)'); }
    else line(S.c, u, u + 0.5, dw, MAT.dash); }
  g.strokeStyle = '#c9b48a'; g.lineWidth = Math.max(1.5, sc * 0.04);   // the railings, a little above the deck
  for (const rq of [q0 + 0.08, q1 - 0.08]) { g.beginPath(); for (let k = 0; k < 4; k++) g.lineTo(...P(us[k], rq, zs[k] + 0.2)); g.stroke(); }
  g.restore(); }
function flyHides(R, S, me) {   // you are on the ground under the deck, or just beyond it where its picture lies over you (the eye looks down at 28°)
  if (!me || me.lay) return false; const x = me.st.x, y = me.st.y, s = persS(R.E, S.lv), wx = R.ex + (x - R.ex) / s, wy = R.ey + (y - R.ey) / s;
  const inS = (px, py, m) => { const u = S.hz ? px : py, q = S.hz ? py : px; return Math.abs(q - S.c) < S.w / 2 && u > S.t0 - m && u < S.t1 + m; };
  return inS(x, y, 0) || inS(wx, wy, S.ramp * 0.5); }
// Z249 v228 (the leftover „chodnik pod estakadą przecina Most Portowy w poziomie (221–227,113)”): driving under a flyover (Most Portowy under
// the port's flyover) its deck is drawn see-through (0.45) — but its parapets, railings and the barrier, light concrete 0.16 b wide, still
// stood out: two pale strips across the street below, read as a pavement crossing it at ground level. See-through, the deck's light marks
// are drawn at FLYSEE.marks of its alpha (the deck's asphalt as before). FLYSEE.on = false or ?flysee=0: as v227. Drawing only.
const FLYSEE = { on: typeof CITYSW === 'function' ? CITYSW('flysee', true, 'view') : true, marks: 0.3 };
function drawFlyDecks(g, R, me) { for (const S of FLY) drawFly(g, R, S, flyHides(R, S, me) ? 0.45 : 1, R.anchor(PAT.asphalt, 64)); }   // see-through when it hides you
