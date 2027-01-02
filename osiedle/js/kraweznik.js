// @furki rank=588 core
// @furki export=KOLKRAW,kerbUp,kerbWheels,kerbStep,kerbCrossed
// @furki switch=KOLKRAW url=kolkraw default=on z=Z479 d=D1650 v=v273d — KOLKRAW=0: a wheel over a kerb as v272 — no bump, no speed lost, no
// @furki switch=KOLKRAW — kick of the nose, no jolt of the body or the screen, no thud (kraweznik.js)
// furki — Z479 continued (Michał 28.12: „zniknęło ściąganie podczas jazdy kołami na dwóch różnych powierzchniach!”; v273d, D1650, OWN — to his
// veto). The kerb: every lot's edge the board draws with a kerb (view_ground.js: a lot's outline, a village's lot not — a verge), the green
// medians (nawierzchnia.js nawGround), never the asphalt of a curve's arc over the corner of the lot inside it (curves.js bendBox: in the square
// only ri–ro from the centre is road), the diagonal avenue's carriageway through its cut lots (diag.js) nor a dead end's turning circle. A wheel
// of a person's car (jazdaCtl's wheel or gear, as nawStep: the bots, the traffic and the police drive as v272) that went up or down a kerb this
// step (its point raised before and not now, or the other way) — at a walking pace nothing; from KOLKRAW.v0 b/c, fully from v1, f = the share:
//   the speed: × (1 − lose · f) a wheel going up, half that going down; one side of an axle alone (the kerb taken at an angle): that wheel is
//   held — the nose kicked towards it, yaw · f ° (both sides at once — square on: no kick); the host's: a thud (sound.js 'wall', u by f) and
//   the driver's screen shakes once; the body jolts on its springs (view_susp.js → kerbCrossed: every drawn car, a guest's copies too).
// No state: each step from s0 → st and the ground (the guest predicts it the same: dynStep, W null — the motion only). Not in the air, not
// on a flyover's deck (lay 1: over the lots below), not in a rail tunnel (lay −1).
const KOLKRAW = { on: CITYSW('kolkraw', typeof FURKI_KOLKRAW !== 'undefined' ? FURKI_KOLKRAW : true), v0: 0.08, v1: 0.3, lose: 0.03, down: 0.5, yaw: 1.5,
  shake: 2, u: [0.04, 0.1] };   // lose: a wheel's share of the speed at full f; yaw: ° the nose kicked at full f; u: the thud's loudness at f 0 → 1
function kerbBend(x, y) {   // in a curve's square: true raised, false road, null — not in one
  if (!MAPCAP.city || typeof CITYNET === 'undefined' || !CITYNET || typeof bendBox !== 'function') return null;
  for (const B of CITYNET.bends) { const Q = bendBox(B); if (x < Q.x0 || x > Q.x1 || y < Q.y0 || y > Q.y1) continue;
    const d = Math.hypot(x - B.cx, y - B.cy); return d < B.ri || d > B.ro; }
  return null; }
function kerbUp(x, y) {   // a point on the raised side of a kerb (a pavement, a lot, a median) — false: the carriageway
  if (typeof nawGround === 'function' && nawGround(x, y)) return true;   // (a green median between its kerbs)
  const b = kerbBend(x, y); if (b != null) return b;
  if (typeof CITYCULS !== 'undefined') for (let j$0 = 0, A$0 = CITYCULS; j$0 < A$0.length; j$0++) { const Q = A$0[j$0];
    if (Math.hypot(x - Q.x, y - Q.y) < Q.r) return false; }   // (a dead end's circle)
  const l = lotAtXY(x, y); if (!l || l.rural) return false;
  if (l.dgCut && typeof diagSeg === 'function') { const D = diagSeg(x, y); if (D && Math.abs(dgSQ(x, y, D)[1]) <= D.hw) return false; }   // (the diagonal's carriageway)
  return true; }
function kerbWheels(s0, st, t) {   // the wheels (0 FL, 1 FR, 2 RL, 3 RR) over a kerb between two poses: [[i, +1 up / −1 down], …] or null
  const P0 = wheelsAt(s0, t), P1 = wheelsAt(st, t); let out = null;
  for (let i = 0; i < 4; i++) { const a = kerbUp(P0[i][0], P0[i][1]), b = kerbUp(P1[i][0], P1[i][1]); if (a !== b) (out = out || []).push([i, b ? 1 : -1]); }
  return out; }
const kerbF = (v) => Math.max(0, Math.min(1, (v - KOLKRAW.v0) / (KOLKRAW.v1 - KOLKRAW.v0)));   // the share: 0 at a walking pace, 1 from v1
function kerbStep(V, c, s0, W) {   // wheels.js dynStep, after the speed bumps: a person's car over a kerb (W null: the guest's prediction — the motion only)
  if (!KOLKRAW.on || (c.wheel == null && c.gear == null) || V.air || V.lay) return;
  const st = V.st, f = kerbF(Math.min(s0.v, st.v)); if (!(f > 0)) return; const hit = kerbWheels(s0, st, V.t); if (!hit) return;
  for (const [, up] of hit) st.v *= 1 - KOLKRAW.lose * f * (up > 0 ? 1 : KOLKRAW.down);
  const back = Math.cos((st.heading - st.phi) * D2R) < 0 ? -1 : 1, at = (i) => hit.some((h) => h[0] === i);
  for (const [l, r] of [[0, 1], [2, 3]]) { const a = at(l), b = at(r); if (a !== b) st.heading += (a ? -1 : 1) * KOLKRAW.yaw * f * back; }   // (WHEELS: a left wheel held
  // turns the nose left — the heading down, as KOLA's drag)
  if (!W) return; W.sfx.push({ type: 'wall', u: KOLKRAW.u[0] + (KOLKRAW.u[1] - KOLKRAW.u[0]) * f, x: st.x, y: st.y });
  if (W.players && W.players.some((Q) => Q.car === V && !Q.foot)) W.shake = Math.max(W.shake || 0, Math.round(1 + (KOLKRAW.shake - 1) * f)); wstrzas(W, Math.round(1 + (KOLKRAW.shake - 1) * f), V); }
function kerbCrossed(s0, st, t, n = 1) {   // view_susp.js: a drawn vehicle's wheel over a kerb in its last n steps → { u: its share f, pitch: −1 front, +1 rear,
  // roll: −1 left, +1 right, 0 both sides } or null
  if (!KOLKRAW.on) return null; const f = kerbF(Math.hypot(st.x - s0.x, st.y - s0.y) / n); if (!(f > 0)) return null;
  const hit = kerbWheels(s0, st, t); if (!hit) return null; const sd = hit.reduce((a, [i]) => a + (i % 2 ? 1 : -1), 0);
  return { u: f, pitch: hit[0][0] < 2 ? -1 : 1, roll: Math.sign(sd) }; }
