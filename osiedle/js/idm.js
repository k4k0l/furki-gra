// furki — MANIFEST-AI AI-T1 (§4.7; D103, OWN): car following in the town by the Intelligent Driver Model (Treiber, Hennecke, Helbing 2000),
// beside traffic.js's hooks. A car ahead in the lane is no longer a wall at the end of 'look' (stand, wait 29 steps, go: the saw) but a
// leader: a = a_max·[1 − (v/v0)⁴ − (s*/s)²] with s* = s0 + v·T + v·Δv / (2√(a_max·b)), clamped to [−0.03, a_max] — a stronger wish counts as
// "too tight" (IDM.tight) — and v ≥ 0, one step. The leader's place and speed come from the snapshot taken before any car moved this
// step (D42: two phases), so the order of W.veh changes nothing. The lights, the junction box, the exit, people, cones, the gate, you and
// the arcs stay the stops they were (traffic.js's target 0, braking 0.03). The town only (W.city); the estate waits for D29.
const IDM = { s0: 0.48, T: 9, b: 0.02, delta: 4, see: 10, side: 0.5, tight: 0, steps: 0, on: true };   // (on: false — the town of v154, the cause check)
const IDM_S = new WeakMap();   // world → the step's snapshot (scratch beside the world, never in it)
function idmSnap(W) { if (!W.city) return; const S = IDM_S.get(W) || new Map(); IDM_S.set(W, S); S.clear();   // the step's first phase: where everybody is
  for (const V of W.veh) S.set(V, [V.st.x, V.st.y, V.st.v, V.st.heading]); }
function idmLead(W, V, f) {   // the nearest car ahead in its lane (from the snapshot): { s: the bumper gap, dv: its own speed minus the leader's along f }
  const st = V.st, S = IDM_S.get(W); let best = null;
  for (const U of W.veh) { if (U === V || apart(V, U) || atWater(U)) continue;   // (Z117 port: never a boat under the deck)
    const q = (S && S.get(U)) || [U.st.x, U.st.y, U.st.v, U.st.heading];
    const rx = q[0] - st.x, ry = q[1] - st.y, ahead = rx * f[0] + ry * f[1]; if (ahead <= 0 || ahead > IDM.see || Math.abs(rx * f[1] - ry * f[0]) >= IDM.side) continue;
    const s = ahead - (U.t.L + V.t.L) / 2; if (best && s >= best.s) continue; const cu = Math.cos((q[3] - st.heading) * D2R);
    best = { s, dv: st.v - q[2] * cu, U }; }
  return best; }
const idmAcc = (v, v0, s, dv, a, Tk = 1) => { const ss = IDM.s0 + Math.max(0, v * IDM.T * Tk + v * dv / (2 * Math.sqrt(a * IDM.b)));   // (Tk: AI-T2's driver)
  return a * (1 - (v / Math.max(1e-6, v0)) ** IDM.delta - (ss / Math.max(0.01, s)) ** 2); };
function idmStep(V, v0, a) {   // → the car's speed after this step (railStep, the town, target > 0, off an arc)
  const L = V.ai.lead, v = V.st.v, s = L ? L.s : 1e9, dv = L ? L.dv : 0, Tk = V.ai.drv ? V.ai.drv.Tk : 1, acc = idmAcc(v, v0, s, dv, a, Tk); IDM.steps++;
  if (L) { const ss = IDM.s0 + Math.max(0, v * IDM.T * Tk + v * dv / (2 * Math.sqrt(a * IDM.b))); if (a * (ss / Math.max(0.01, s)) ** 2 > TRAFFIC.decel + a) IDM.tight++; }
  if (L && acc < 0) V.ai.waitOn = L.U;   // (the reason: jamT, the gridlock breaker and services read it)
  return Math.max(0, v + Math.max(-TRAFFIC.decel, Math.min(a, acc))); }
