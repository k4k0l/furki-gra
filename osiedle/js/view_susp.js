// @furki rank=1610 view
// furki — Z301 layer 3 (Michał 19.12: „auta powinny się przechylać, gibać? Przecież są na zawieszeniu … pobujać się na zawieszeniu”;
// docs/design/fizyka-aut.md F1, D266, OWN; drawing only): each drawn vehicle's body rocks on three springs with dampers — pitch (the body
// slides towards the nose braking, back on the throttle), roll (out of a turn) and heave (up over a speed bump, view scale) — driven by its own
// motion step by step (its speed's change, its turn rate × speed, a hit's sudden change of velocity, a speed bump under a wheel: bumps.js
// bumpCrossed), so traffic on its rails and a network guest's copies rock too. x'' = ω²(target − x) − 2ζωx' at f = 1.5 Hz, ζ = 0.3 (about
// twice a real car's sway: Michał wants to see it), integrated per simulation step semi-implicitly (Catto: stable at any ω·dt < 2) and drawn
// (the dive: pm · tanh(a / as) — a gentle brake already shows, a hard one no more than pm; so a car rocks back when it comes to a stop;
// on the throttle it squats half as much)
// between steps; the tyres stay on the ground (drawn under the body at the axles — they peek out on the side the body leans away from).
// The simulation never reads it (its load transfer is wheels.js SUSP, quasi-static). A bus and a fire engine sway more, the sporty A less,
// a tank, the roller and a forklift not at all. SUSP.on false (?susp=0): drawn as v236.
const SUSPV = { peek: 0.015, f: 1.5, z: 0.3, pm: 0.05, as: 0.012, squat: 0.5, kr: 0.45, kh: 1.2, hit: 0.35, hitV: 0.09, max: 0.07, maxZ: 0.06, bump: 0.09, kerb: 0.35, n: 8,
  soft: { BUS: 1.6, FIRE: 1.4, VAN: 1.3, AMB: 1.3, ICE: 1.3, SWAT: 1.2, A: 0.7 } };
const SUSPS = new WeakMap();   // vehicle → its springs (the picture's own, beside the world)
const suspK = (V) => (V.t.tank || V.t.roller || V.t.fork || V.t.boat ? 0 : SUSPV.soft[V.id] || 1);
function suspStep(S, ax, ay, k) {   // one simulation step of the three springs: targets from the accelerations, ω and ζ from SUSPV
  const w = 2 * Math.PI * SUSPV.f / (typeof CPS !== 'undefined' ? CPS : 23), d = 2 * SUSPV.z * w;
  const tp = clamp(-SUSPV.pm * Math.tanh(ax / SUSPV.as) * (ax > 0 ? SUSPV.squat : 1) * k, -SUSPV.max, SUSPV.max), tr = clamp(-SUSPV.kr * ay * k, -SUSPV.max, SUSPV.max);
  S.dp += w * w * (tp - S.p) - d * S.dp; S.p += S.dp; S.dr += w * w * (tr - S.r) - d * S.dr; S.r += S.dr; S.dz += -w * w * S.z - d * S.dz; S.z += S.dz;
  S.p = clamp(S.p, -SUSPV.max, SUSPV.max); S.r = clamp(S.r, -SUSPV.max, SUSPV.max); S.z = clamp(S.z, -SUSPV.maxZ, SUSPV.maxZ); }
function suspOf(V, cyc) {   // → the springs after this step ({ p: along the nose, r: to its right, z: up — in b }, with last step's for between steps)
  const k = suspK(V); if (!k || typeof SUSP === 'undefined' || !SUSP.on) return null; const st = V.st, v = typeof signedV === 'function' ? signedV(st) : st.v;
  const vel = [st.v * Math.sin(st.phi * D2R), st.v * Math.cos(st.phi * D2R)];
  let S = SUSPS.get(V); if (!S) { S = { c: cyc, v, h: st.heading, vel, x: st.x, y: st.y, w: st.w || 0, phi: st.phi, p: 0, dp: 0, r: 0, dr: 0, z: 0, dz: 0, p0: 0, r0: 0,
    z0: 0 }; SUSPS.set(V, S); return S; }
  if (cyc === S.c) return S; const n = Math.max(1, Math.min(SUSPV.n, cyc - S.c)); S.p0 = S.p; S.r0 = S.r; S.z0 = S.z;
  if (cyc < S.c || Math.hypot(st.x - S.x, st.y - S.y) > 3) { Object.assign(S, { c: cyc, v, h: st.heading, vel, x: st.x, y: st.y, w: st.w || 0, phi: st.phi }); return S; }   // (a jump)
  const a = st.heading * D2R, f = [Math.sin(a), Math.cos(a)], r = [Math.cos(a), -Math.sin(a)], dv = [(vel[0] - S.vel[0]) / n, (vel[1] - S.vel[1]) / n];
  const jolt = Math.abs((st.w || 0) - S.w) > 0.5 || Math.abs(v - S.v) / n > SUSPV.hitV || Math.abs(wrap(wrap(st.phi - S.phi) - wrap(st.heading - S.h))) / n > 15;   // (not a turn
  // nor a brake: a spin from a hit, a speed lost at once, the way it goes thrown aside)
  if (jolt) { S.dp -= SUSPV.hit * (dv[0] * f[0] + dv[1] * f[1]) * k; S.dr -= SUSPV.hit * (dv[0] * r[0] + dv[1] * r[1]) * k; }   // a hit: the body lags
  if (typeof bumpCrossed === 'function') { const b = bumpCrossed({ x: S.x, y: S.y, heading: S.h }, st, V.t); if (b) { const u = Math.min(0.6, b.u / n);
    S.dz += SUSPV.bump * u * k; S.dp += SUSPV.bump * 0.5 * u * b.pitch * k; } }   // (a bump: up, the nose first)
  if (typeof kerbCrossed === 'function') { const b = kerbCrossed({ x: S.x, y: S.y, heading: S.h }, st, V.t, n); if (b) { const u = SUSPV.kerb * b.u;   // D1650: over a kerb
    S.dz += SUSPV.bump * u * k; S.dp += SUSPV.bump * 0.5 * u * b.pitch * k; S.dr += SUSPV.bump * 0.5 * u * b.roll * k; } }   // (a jolt: up, that end and that side first)
  if (typeof pupBump === 'function') { const b = pupBump({ x: S.x, y: S.y, heading: S.h }, st, V.t); if (b) { const u = Math.min(0.6, b.u / n) * PUPV.bump;
    S.dz += SUSPV.bump * u * k; S.dp += SUSPV.bump * 0.5 * u * b.pitch * k; } }   // Z303 (D400): a body under a wheel — a mini bump (view_ragsim.js)
  const ax = (v - S.v) / n, ay = v * wrap(st.heading - S.h) * D2R / n; for (let i = 0; i < n; i++) suspStep(S, ax, ay, k);
  Object.assign(S, { c: cyc, v, h: st.heading, vel, x: st.x, y: st.y, w: st.w || 0, phi: st.phi }); return S; }
function suspDraw(g, V, sc, cyc, al = 1, look = null) {   // view_actors.js, in the vehicle's own frame (its nose towards −y): the tyres on the ground, then
  // the body moved by its springs — everything drawn after this in the frame (the body, its roof's lamps and signs) rocks with it
  // Z427 (D862): the tyres drawn at rest too (v260: only while the springs moved — a stopped wreck's wheels vanished), at the body's own axles
  // (look: view_cars.js carLook — else 0.31 L), moved in with a bent side (view_pojazdy.js strefyTyres) and SUSPV.peek out of it — never past
  // the collision box (Z166): an unbent car's under its body, as before
  const S = suspOf(V, cyc); if (!S) return; const p = S.p0 + (S.p - S.p0) * al, r = S.r0 + (S.r - S.r0) * al, z = S.z0 + (S.z - S.z0) * al;
  const L = V.t.L, hw = V.t.W / 2, G = look && look.g, ys = G && G.tyre ? G.tyre : [-0.31 * L, 0.31 * L], e = SUSPV.peek; g.fillStyle = '#15110e'; g.beginPath();
  const T = G && G.tyreXY ? G.tyreXY : typeof strefyTyres === 'function' ? strefyTyres(V, L, V.t.W, ys) : ys.map((y) => [[-hw, y], [hw, y]]);   // (one source: view_pojazdy.js)
  for (const A of T) for (const s of [-1, 1]) { const [x, ty] = A[s < 0 ? 0 : 1];
    const o = s < 0 ? Math.max(-hw, x - e) : Math.min(hw, x + e); g.rect((s < 0 ? o : o - 0.09) * sc, (ty - 0.075) * sc, 0.09 * sc, 0.15 * sc); }
  g.fill(); if (Math.abs(p) + Math.abs(r) + Math.abs(z) < 0.003) return;
  g.translate(r * sc, -p * sc); if (z) { const k = 1 + SUSPV.kh * z; g.scale(k, k); } }
// Z302 (D267, OWN): the speed bumps (bumps.js BUMPS) on the ground — a raised strip across the street in yellow and black chevrons, a lit edge
// on its far side and a shadow on its near one, and a warning sign (a white triangle, a red rim, a black hump) by the right-hand kerb 2 b before it
const BUMPV = { y: '#e3b13a', k: '#1f1b17', lit: 'rgba(255,240,200,0.55)', dark: 'rgba(0,0,0,0.35)', step: 0.36, sign: 0.34, ahead: 2 };
function drawBumps(R) {   // view_ground.js, after the street's marks
  if (typeof BUMPS === 'undefined' || !BUMPS.length) return; const { X, Y, sc, vis } = R, h = PROGI.wd / 2, V = BUMPV;
  for (const b of BUMPS) { const q = b.w / 2 - 0.12, box = b.hz ? { x0: b.t - h, x1: b.t + h, y0: b.c - q, y1: b.c + q } : { x0: b.c - q, x1: b.c + q, y0: b.t - h, y1: b.t + h };
    if (!vis({ x0: box.x0 - 3, x1: box.x1 + 3, y0: box.y0 - 3, y1: box.y1 + 3 })) continue;
    g.fillStyle = V.y; g.fillRect(X(box.x0), Y(box.y1), (box.x1 - box.x0) * sc, (box.y1 - box.y0) * sc); g.fillStyle = V.k; g.beginPath();
    for (let u = -q; u < q; u += 2 * V.step) { const a = u, c = Math.min(q, u + V.step * 0.6);   // (a chevron: a slanted black band every other step across)
      if (b.hz) { g.moveTo(X(box.x0), Y(b.c + a)); g.lineTo(X(box.x1), Y(b.c + a + V.step * 0.5)); g.lineTo(X(box.x1), Y(b.c + Math.min(q, c + V.step * 0.5))); g.lineTo(X(box.x0), Y(b.c + c)); }
      else { g.moveTo(X(b.c + a), Y(box.y0)); g.lineTo(X(b.c + a + V.step * 0.5), Y(box.y1)); g.lineTo(X(b.c + Math.min(q, c + V.step * 0.5)), Y(box.y1)); g.lineTo(X(b.c + c), Y(box.y0)); }
      g.closePath(); }
    g.fill(); const e = Math.max(1, 0.035 * sc); g.fillStyle = V.lit; g.fillRect(X(box.x0), Y(box.y1), (box.x1 - box.x0) * sc, e);   // (its top edge lit, its foot dark)
    g.fillStyle = V.dark; g.fillRect(X(box.x0), Y(box.y0) - e, (box.x1 - box.x0) * sc, e);
    for (const s of [1, -1]) { const [x, y] = b.hz ? [b.t - s * V.ahead, b.c - s * (b.w / 2 + 0.25)] : [b.c + s * (b.w / 2 + 0.25), b.t - s * V.ahead], r = V.sign * sc;   // (both ways)
      g.fillStyle = '#c8281e'; g.beginPath(); g.moveTo(X(x), Y(y) - r * 0.6); g.lineTo(X(x) + r * 0.55, Y(y) + r * 0.38); g.lineTo(X(x) - r * 0.55, Y(y) + r * 0.38); g.closePath(); g.fill();
      g.fillStyle = '#f4efe4'; g.beginPath(); g.moveTo(X(x), Y(y) - r * 0.36); g.lineTo(X(x) + r * 0.36, Y(y) + r * 0.25); g.lineTo(X(x) - r * 0.36, Y(y) + r * 0.25); g.closePath(); g.fill();
      g.fillStyle = V.k; g.beginPath(); g.ellipse(X(x), Y(y) + r * 0.2, r * 0.2, r * 0.1, 0, Math.PI, 0); g.fill(); } } }
