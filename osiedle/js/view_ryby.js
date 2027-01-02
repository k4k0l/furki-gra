// @furki rank=1376 view
// furki — Z504 (v281g, D2535–D2536): what swims under the surface (ryby.js) — a shoal as small dark slim fish in a wedge behind their leader
// (as the geese walk after the tune), a silver flash now and then; dolphins as grey shadows under the water, each breaking the surface in its
// turn (its back and fin above it, a splash ring where it goes in). The bow ride (D2536, „trochę jak te gęsi”): your boat at speed within
// RYBYV.meet b of a pod — it comes alongside and rides off your bow for up to RYBYV.ride steps while you keep the speed, then dives and is gone
// (this page's own memory — a view, nothing of the game's state).
const RYBYV = { meet: 9, ride: 700, keep: 0.08, start: 0.13, dive: 40, ahead: 1.6, beside: 1.0, ease: 0.3 };
const RYBYRIDE = new Map();   // passage id → { t0, x, y, h, end } (the bow ride on this page)
function rybyRideOf(e, c, P) {   // the leader's place for a pod riding your bow, or null; the ride's end hides the pod after its dive
  const V = P && !P.foot && P.car && P.car.t && P.car.t.boat ? P.car : null; let S = RYBYRIDE.get(e.id);
  if (!S && e.kind === 'delfiny' && V && Math.abs(V.st.v) > RYBYV.start) { const m = rybyCzlonki(e, c)[0];
    if (m && Math.hypot(m.x - V.st.x, m.y - V.st.y) < RYBYV.meet) { S = { e, t0: c, x: m.x, y: m.y, h: Math.atan2(e.ux, e.uy) / D2R, end: null }; RYBYRIDE.set(e.id, S);
      if (RYBYRIDE.size > 40) RYBYRIDE.delete(RYBYRIDE.keys().next().value); } }
  if (!S) return null;
  if (S.end == null && (!V || Math.abs(V.st.v) < RYBYV.keep || c - S.t0 > RYBYV.ride)) S.end = c;
  if (S.end == null && S.c !== c) { S.c = c; const a = V.st.heading * D2R, side = (e.s & 1) ? 1 : -1, tx = V.st.x + Math.sin(a) * RYBYV.ahead + Math.cos(a) * RYBYV.beside * side,
    ty = V.st.y + Math.cos(a) * RYBYV.ahead - Math.sin(a) * RYBYV.beside * side; S.x += (tx - S.x) * RYBYV.ease; S.y += (ty - S.y) * RYBYV.ease; S.h = V.st.heading; }   // (once a step: the same on any frame rate)
  return S; }
function layer_1015_ryby(R) {   // over the water, under everything on it: the passages in view
  if (typeof RYBY !== 'object' || !RYBY.on || !W) return; const { X, Y, sc } = R, c = W.cycle || 0, seed = typeof pogSeedOf === 'function' ? pogSeedOf(W) : W.seed | 0, P = VP();
  const list = rybyAt(seed, c, R.vx0 - 2, R.vy0 - 2, R.vx1 + 2, R.vy1 + 2);   // (+ a pod riding your bow, its cell left behind)
  for (const S of RYBYRIDE.values()) if (c < S.e.c0 + S.e.T && !list.some((e) => e.id === S.e.id)) list.push(S.e);
  for (const e of list) { const S = rybyRideOf(e, c, P); let M, fade = 1;
    if (S) { if (S.end != null) { fade = 1 - (c - S.end) / RYBYV.dive; if (fade <= 0) continue; } M = rybyCzlonki(e, c, S.x, S.y, S.h); } else M = rybyCzlonki(e, c);
    for (const m of M) { if (m.x < R.vx0 - 1 || m.x > R.vx1 + 1 || m.y < R.vy0 - 1 || m.y > R.vy1 + 1 || !inWater(m.x, m.y)) continue;
      const a = m.a * fade; if (a <= 0.02) continue; g.save(); g.translate(X(m.x), Y(m.y)); g.rotate(m.h * D2R);
      if (e.kind === 'ryby') rybaRys(g, sc, a, c, m); else delfinRys(g, sc, a * (S && S.end != null ? fade : 1), m); g.restore(); } } }
function rybaRys(g, sc, a, c, m) {   // a small fish under the surface (head −y), a silver flash now and then
  const L = 0.26 * sc, w = 0.07 * sc, flash = ((Math.floor(m.x * 13 + m.y * 7) + (c >> 3)) % 23) === 0;
  g.fillStyle = flash ? `rgba(220,235,240,${(0.8 * a).toFixed(2)})` : `rgba(4,12,16,${(0.62 * a).toFixed(2)})`; g.beginPath(); g.ellipse(0, 0, w, L / 2, 0, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.moveTo(0, L * 0.42); g.lineTo(-w * 1.1, L * 0.75); g.lineTo(w * 1.1, L * 0.75); g.closePath(); g.fill(); }
function delfinRys(g, sc, a, m) {   // a dolphin: a grey shadow under the water, out of it its back and fin, the splash ring
  const L = 0.95 * sc, w = 0.2 * sc, up = m.z > 0.05;
  g.fillStyle = up ? `rgba(120,132,140,${(0.95 * a).toFixed(2)})` : `rgba(96,128,142,${(0.5 * a).toFixed(2)})`; g.beginPath(); g.ellipse(0, 0, w, L / 2, 0, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.moveTo(0, L * 0.42); g.lineTo(-w * 1.4, L * 0.62); g.lineTo(w * 1.4, L * 0.62); g.closePath(); g.fill();   // the flukes
  g.beginPath(); g.moveTo(0, -L * 0.5); g.lineTo(-w * 0.25, -L * 0.62); g.lineTo(w * 0.25, -L * 0.62); g.closePath(); g.fill();   // the beak
  if (!up) return; g.fillStyle = `rgba(70,80,88,${a.toFixed(2)})`; g.beginPath(); g.moveTo(0, -L * 0.05); g.lineTo(w * 0.15, L * 0.18); g.lineTo(-w * 0.15, L * 0.18);
  g.closePath(); g.fill();   // the fin
  g.strokeStyle = `rgba(230,240,245,${(0.6 * a * m.z).toFixed(2)})`; g.lineWidth = Math.max(1, 0.03 * sc); g.beginPath();
  g.ellipse(0, L * 0.1, w * 1.8 * (1.3 - m.z), L * 0.6, 0, 0, Math.PI * 2); g.stroke(); }   // (the splash ring)
