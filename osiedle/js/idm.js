// @furki rank=1180 core
// @furki export=IDM,idmAcc,idmLead,idmStep,idmSnap
// furki — MANIFEST-AI AI-T1 (§4.7; D103, OWN): car following in the town by the Intelligent Driver Model (Treiber, Hennecke, Helbing 2000),
// beside traffic.js's hooks. A car ahead in the lane is no longer a wall at the end of 'look' (stand, wait 29 steps, go: the saw) but a
// leader: a = a_max·[1 − (v/v0)⁴ − (s*/s)²] with s* = s0 + v·T + v·Δv / (2√(a_max·b)), clamped to [−0.03, a_max] — a stronger wish counts as
// "too tight" (IDM.tight) — and v ≥ 0, one step. The leader's place and speed come from the snapshot taken before any car moved this
// step (D42: two phases), so the order of W.veh changes nothing. The lights, the junction box, the exit, people, cones, the gate, you and
// the arcs stay the stops they were (traffic.js's target 0, braking 0.03). The town only (W.city); the estate waits for D29.
const IDM = { s0: 0.48, T: 9, b: 0.02, delta: 4, see: 10, side: 0.5, tight: 0, steps: 0, on: true };   // (on: false — the town of v154, the cause check)
const IDM_S = new WeakMap();   // world → the step's snapshot (scratch beside the world, never in it)
const IDM_A = new WeakMap();   // zwyd: the same snapshot by W.veh's index (typed arrays: idmLead reads it for every car without a lookup)
function idmSnap(W) { if (!MAPCAP.townTraffic) return; const S = IDM_S.get(W) || new Map(); IDM_S.set(W, S); S.clear();   // the step's first phase: where everybody is
  const n = W.veh.length, A = { n, o: W.veh.slice(), x: new Float64Array(n), y: new Float64Array(n) }; IDM_A.set(W, A);
  W.veh.forEach((V, i) => { const q = [V.st.x, V.st.y, V.st.v, V.st.heading]; S.set(V, q); A.x[i] = q[0]; A.y[i] = q[1]; }); }
function idmLead(W, V, f) {   // the nearest car ahead in its lane (from the snapshot): { s: the bumper gap, dv: its own speed minus the leader's along f }
  const st = V.st, S = IDM_S.get(W), A = IDM_A.get(W), VL = W.veh, sx = st.x, sy = st.y, f0 = f[0], f1 = f[1]; let best = null;
  for (let i = 0; i < VL.length; i++) { const U = VL[i]; if (U === V) continue;   // zperf (D406): the window first, the pure tests after — the same leader
    const k = !!A && i < A.n && A.o[i] === U, qx = k ? A.x[i] : null;   // (zwyd: U's snapshot by its index — the same numbers as S's)
    const q = k ? null : (S && S.get(U)) || [U.st.x, U.st.y, U.st.v, U.st.heading];
    const rx = (k ? qx : q[0]) - sx, ry = (k ? A.y[i] : q[1]) - sy, ahead = rx * f0 + ry * f1; if (ahead <= 0 || ahead > IDM.see || Math.abs(rx * f1 - ry * f0) >= IDM.side) continue;
    if (apart(V, U) || atWater(U) || (PASB.on && pasSkip(W, V, U))) continue;   // (Z117 port: never a boat under the deck; Z286: a broken-down car — round it)
    const s = ahead - (U.t.L + V.t.L) / 2; if (best && s >= best.s) continue; const Q = q || S.get(U), cu = Math.cos((Q[3] - st.heading) * D2R);
    best = { s, dv: st.v - Q[2] * cu, U }; }
  return best; }
const idmAcc = (v, v0, s, dv, a, Tk = 1) => { const ss = IDM.s0 + Math.max(0, v * IDM.T * Tk + v * dv / (2 * Math.sqrt(a * IDM.b)));   // (Tk: AI-T2's driver)
  return a * (1 - (v / Math.max(1e-6, v0)) ** IDM.delta - (ss / Math.max(0.01, s)) ** 2); };
function idmStep(V, v0, a) {   // → the car's speed after this step (railStep, the town, target > 0, off an arc)
  const L = V.ai.lead, v = V.st.v, s = L ? L.s : 1e9, dv = L ? L.dv : 0, Tk = V.ai.drv ? V.ai.drv.Tk : 1, acc = idmAcc(v, v0, s, dv, a, Tk); IDM.steps++;
  if (L) { const ss = IDM.s0 + Math.max(0, v * IDM.T * Tk + v * dv / (2 * Math.sqrt(a * IDM.b))); if (a * (ss / Math.max(0.01, s)) ** 2 > TRAFFIC.decel + a) IDM.tight++; }
  if (L && acc < 0) V.ai.waitOn = L.U;   // (the reason: jamT, the gridlock breaker and services read it)
  return Math.max(0, v + Math.max(-TRAFFIC.decel, Math.min(a, acc))); }
