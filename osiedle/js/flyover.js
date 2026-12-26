// @furki rank=370 core
// furki sandbox — v116 (Z117, D48, OWN; PROJEKT-PLANSZY „Estakady”): the town's flyovers in the simulation. Each raised part of a run
// (maps.js opts.fly → world_city.js FLY) follows the estate viaduct's rules (Z107, world.js viaStep) along its own axis: onto a ramp from
// the street end you are up (layer 1); in the deck's footprint you keep the layer you came in on; the railings hold you on the deck;
// from under the deck towards a ramp you hit its end (the abutment). People never stand on a raised ramp; the police drive up a ramp
// to reach you on the deck. Called from sim.js (layerStep, footLayerStep, stepPeds, keepOffRamps, door) only when CITY — the estate's
// own viaduct code runs unchanged.
const flyAlong = (S, h) => (S.hz ? Math.abs(Math.sin(h * D2R)) : Math.abs(Math.cos(h * D2R))) > 0.7;   // heading along the span (sim.js viaNS)
function flyBlock(S, o) {   // ran into the abutment from under the deck: back to the deck's end
  if (S.hz) o.x = clamp(o.x, S.t0, S.t1); else o.y = clamp(o.y, S.t0, S.t1); }
const flyPost = (S, p) => (S.hz ? { x0: p - 0.25, x1: p + 0.25, y0: S.c - 0.25, y1: S.c + 0.25 } : { x0: S.c - 0.25, x1: S.c + 0.25, y0: p - 0.25, y1: p + 0.25 });   // a pillar
function flyLayer(W, V, mine) {   // sim.js layerStep in the town: one vehicle
  const st = V.st, S = flyAt(st.x, st.y); railPosts(V);   // (v118: the rail's pillars, rail.js)
  if (viaStep(V, st.x, st.y, !!S && flyAlong(S, st.heading))) { flyBlock(S, st); st.v = 0; V.viaSq = true; }
  if (S && !V.lay) for (const p of S.pillars) { const F = flyPost(S, p); if (Math.abs((S.hz ? st.x : st.y) - p) > V.t.L / 2 + 0.3) continue;   // under the deck: its pillars
    const o = obb(V), m = sat(o.poly, rectPoly(F), [[1, 0], [0, 1], o.f, o.r]); if (m) { st.x += m.n[0] * (m.depth + 1e-4); st.y += m.n[1] * (m.depth + 1e-4); postHit(st, m.n); } }
  const D = V.lay && flyDeckAt(st.x, st.y); if (!D) return;   // the railings: the car's half-extent across the span stays on the deck
  const a = st.heading * D2R, s = Math.abs(Math.sin(a)), c = Math.abs(Math.cos(a)), hw = (D.hz ? c : s) * V.t.L / 2 + (D.hz ? s : c) * V.t.W / 2 + 0.03;
  const q = D.hz ? st.y : st.x, lo = D.c - D.w / 2 + hw, hi = D.c + D.w / 2 - hw; if (q >= lo && q <= hi) return;
  if (D.hz) st.y = clamp(q, lo, hi); else st.x = clamp(q, lo, hi);
  st.v *= (mine ?? W.players.some((Q) => V === Q.car && !Q.foot)) ? 0.6 : 0.95;   // (AI and police slide along the railing, as on the estate)
}
function flyFoot(f) {   // sim.js footLayerStep in the town: you on foot
  railPostsFoot(f); const S = flyAt(f.x, f.y); if (viaStep(f, f.x, f.y, !!S && flyAlong(S, f.heading))) { flyBlock(S, f); f.viaSq = true; }   // (v118: rail.js)
  if (S && !f.lay) for (const p of S.pillars) { const F = flyPost(S, p), cx = clamp(f.x, F.x0, F.x1), cy = clamp(f.y, F.y0, F.y1), d = Math.hypot(f.x - cx, f.y - cy);
    if (d < 0.1 && d > 1e-6) { f.x = cx + (f.x - cx) / d * 0.1; f.y = cy + (f.y - cy) / d * 0.1; }   // (walking into a pillar under the deck)
    else if (d <= 1e-6) { const e = [[F.x0 - 0.1, f.y], [F.x1 + 0.1, f.y], [f.x, F.y0 - 0.1], [f.x, F.y1 + 0.1]]   // (a sprint step inside it: out by
      .reduce((a, b) => (Math.hypot(b[0] - f.x, b[1] - f.y) < Math.hypot(a[0] - f.x, a[1] - f.y) ? b : a)); f.x = e[0]; f.y = e[1]; } }   // the nearest side)
  const D = f.lay && flyDeckAt(f.x, f.y); if (!D) return; const lo = D.c - D.w / 2 + 0.12, hi = D.c + D.w / 2 - 0.12;
  if (D.hz) f.y = clamp(f.y, lo, hi); else f.x = clamp(f.x, lo, hi);
}
function flyExit(f, V) {   // getting out of a car on a flyover: you stand at its level (the door spot held inside the railings)
  const S = flyAt(V.st.x, V.st.y); if (!S) return; if (!V.lay) { f.lay = 0; f.viaSq = !!V.viaSq; return; }   // (under the deck: you stay below)
  const lo = S.c - S.w / 2 + 0.12, hi = S.c + S.w / 2 - 0.12;
  if (S.hz) f.y = clamp(f.y, lo, hi); else f.x = clamp(f.x, lo, hi); f.lay = V.lay; f.viaSq = V.viaSq; }
function flyAside(p, ox, oy) {   // stepPeds: a step onto a raised ramp → a step aside towards the street's edge (across the span), then along
  const S = flyAt(p.x, p.y) || flyAt(ox, oy); p.x = ox; p.y = oy; if (!S) return; const q = S.hz ? oy : ox, e = q < S.c ? S.c - S.w / 2 - 0.25 : S.c + S.w / 2 + 0.25;
  if (S.hz) p.y = oy + Math.sign(e - oy) * 0.05; else p.x = ox + Math.sign(e - ox) * 0.05; }
function flyOff(p) {   // keepOffRamps: a person on a raised ramp → its nearest edge: under the deck, past a side wall, or down the ramp
  const S = flyAt(p.x, p.y); if (!S) return; const u = S.hz ? p.x : p.y, q = S.hz ? p.y : p.x, s = u < S.t0 ? -1 : 1, top = s < 0 ? S.t0 : S.t1, H = S.w / 2;
  const opts = [[top - s * 0.01, q], [u, S.c - H - 0.2], [u, S.c + H + 0.2], [top + s * (S.ramp * 0.75 + 0.01), q]];   // [u, q]
  const [bu, bq] = opts.reduce((a, b) => (Math.hypot(b[0] - u, b[1] - q) < Math.hypot(a[0] - u, a[1] - q) ? b : a));
  if (S.hz) { p.x = bu; p.y = bq; } else { p.x = bq; p.y = bu; } }
function flyGoal(V, me, meLay) {   // police_city.js cityNav: a level apart on a flyover — the police car first drives up the ramp nearer to
  // it (you are up), or on off the deck the way it is going (you are down); { x, y, J } (J: the junction before the ramp) or null
  const cl = V.lay || 0, st = V.st; if (cl === (meLay || 0)) return null;
  const S = cl ? flyAt(st.x, st.y) : flyAt(me.x, me.y); if (!S) return null;
  const on = (u, s) => { const d = S.hz ? (s > 0 ? 'E' : 'W') : (s > 0 ? 'N' : 'S'), [ox, oy] = cityLaneOff(d, S.hz ? u : S.c, S.hz ? S.c : u, 0);
    return S.hz ? { x: u, y: S.c + oy } : { x: S.c + ox, y: u }; };
  const u = S.hz ? st.x : st.y;
  if (cl) { const s = Math.cos((st.heading - (S.hz ? 90 : 0)) * D2R) >= 0 ? 1 : -1; return { ...on(s > 0 ? S.f1 + 2 : S.f0 - 2, s), J: null }; }
  const s = Math.abs(u - S.f0) <= Math.abs(u - S.f1) ? 1 : -1, foot = s > 0 ? S.f0 : S.f1, L = CITYNET.lines.get((S.hz ? 'h' : 'v') + S.c) || [];   // (up from f0: along +u)
  const J = L.filter((N) => !N.dead && ((S.hz ? N.x : N.y) - foot) * s < 0)
    .reduce((b, N) => (!b || Math.abs((S.hz ? N.x : N.y) - foot) < Math.abs((S.hz ? b.x : b.y) - foot) ? N : b), null);
  const q = S.hz ? st.y : st.x, lined = Math.abs(q - S.c) < S.w / 2 && J && (u - (S.hz ? J.x : J.y)) * s > -0.5 && (foot - u) * s > -S.ramp;   // already on the
  // street between that junction and the ramp: straight up it
  return { ...on(s > 0 ? S.f0 + S.ramp * 0.6 : S.f1 - S.ramp * 0.6, s), J: lined ? null : J };
}
function flyCopSpot(W, S, me) {   // police_city.js cityCopSpot when you are up on a flyover: a lane just before the foot of a ramp, heading up
  // it, out of everyone's sight, within the police's reach (POLICE.far) — the nearer foot first; { x, y, h } or null
  let best = null;
  for (const s of [1, -1]) for (let k = 1; k <= 2.5; k += 0.5) { const u = s > 0 ? S.f0 - k : S.f1 + k, d = S.hz ? (s > 0 ? 'E' : 'W') : (s > 0 ? 'N' : 'S');
    const [ox, oy] = cityLaneOff(d, S.hz ? u : S.c, S.hz ? S.c : u, 0), x = S.hz ? u : S.c + ox, y = S.hz ? S.c + oy : u, dd = Math.hypot(x - me.x, y - me.y);
    if (dd > POLICE.far - 2 || wetRaw(x, y) || !NEAR.out(W, x, y) || W.veh.some((U) => Math.hypot(U.st.x - x, U.st.y - y) < 1.6)) continue;
    if (!best || dd < best.d) best = { x, y, h: headOf(d), d: dd }; }
  return best;
}
