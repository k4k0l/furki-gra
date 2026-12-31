// @furki rank=456 core
// @furki export=ARCWALL,arcWallKeep,arcCarry,ARCJACK,arcRejoin
// @furki switch=ARCWALL url=arcwall default=on d=D434 v=v245 — ARCWALL=0: a car on its arc pushed out of a wall is put back on its arc in the next step, as v244
// @furki switch=ARCJACK url=arcjack default=on d=D1033 v=v270 — ARCJACK=0: a car on its arc that physics moved while a player walked to its door is put back on its arc at once, as v269
// furki sandbox — v245 (D434, OWN; chaos on linux, seed 7, step 2157: an 'arc' jump of 0.43 b of a traffic car on the estate). The car had
// pulled over to the kerb by the map's west edge (ai.off −0.52 b) and turned left from there: its arc keeps the start offset, which fades
// out along the turn (v58, traffic.js plan.o), and the rear swung into the edge's wall. The wall took each step's turn back and pushed it
// out (sim.js wallStep, wallTurnBack), the arc put it on its curve again in the next step, the lag grew for six steps and went at once
// when the corner was clear. Now the wall's push is kept on the arc (ai.arc.p) and shrinks by ARCWALL.back a step — the car slides along
// the wall's face and back onto its curve, never more than its speed and 0.06 b a step; the turn ends only once the push is gone.
// A car whose arc meets no wall turns exactly as before (no ai.arc.p: the same numbers).
const ARCWALL = { on: CITYSW('arcwall', typeof FURKI_ARCWALL !== 'undefined' ? FURKI_ARCWALL : true), back: 0.06 };
function arcWallKeep(V, x1, y1) {   // sim.js wallStep: the wall moved a car on its arc from (x1, y1) — that push stays on its arc
  const A = ARCWALL.on && V.ai && V.ai.arc; if (!A || (V.st.x === x1 && V.st.y === y1)) return;
  A.p = [(A.p ? A.p[0] : 0) + V.st.x - x1, (A.p ? A.p[1] : 0) + V.st.y - y1]; }
function arcCarry(A) {   // traffic.js, the arc's step: the push kept, ARCWALL.back b shorter each step → [dx, dy], or null once gone
  if (!A.p) return null; const m = Math.hypot(A.p[0], A.p[1]), k = m > ARCWALL.back ? (m - ARCWALL.back) / m : 0;
  A.p = k ? [A.p[0] * k, A.p[1] * k] : null; return A.p; }
// D1033 (OWN; v270 chaos_courier on the Nucbox, seed 23, step 2843: an 'arc' jump of 0.54 b of a traffic car by the estate's west edge). The
// random player walked to the door of a car halfway into its left turn: a car someone walks to is off its rails (sim.js `jacked`), so for 14
// steps physics braked it straight along its heading while its arc's angle stood still; he gave up (a move key) and the next rail step put it
// back on the arc at its old angle, 0.54 b behind. Now the first rail step after such steps goes on along the arc from its point nearest the
// car (the angle of the car round the arc's centre, within the turn) and what is left over — off the curve sideways — is kept as the wall's
// push (ai.arc.p, arcCarry above): it slides back onto the curve 0.06 b a step. A car nobody walked to turns exactly as before.
const ARCJACK = { on: CITYSW('arcjack', typeof FURKI_ARCJACK !== 'undefined' ? FURKI_ARCJACK : true) };
function arcRejoin(V) {   // traffic.js, the arc's step after steps off the rails (sim.js: ai.arcOff) — the arc from where the car stands
  const A = V.ai.arc, st = V.st, sw = Math.abs(A.sweep), sg = Math.sign(A.sweep), T = 2 * Math.PI;
  let k = (((sg * (Math.atan2(st.x - A.C[0], st.y - A.C[1]) - A.a0)) % T) + T) % T;   // how far round its turn the car stands
  k = k > sw + (T - sw) / 2 ? 0 : Math.min(k, sw); V.ai.ang = A.a0 + sg * k;   // (behind the arc's start: its start; past its end: its end)
  const fade = A.o ? 1 - k / sw : 0, x = A.C[0] + Math.sin(V.ai.ang) * A.R + (A.o ? A.o[0] * fade : 0), y = A.C[1] + Math.cos(V.ai.ang) * A.R + (A.o ? A.o[1] * fade : 0);
  A.p = st.x !== x || st.y !== y ? [st.x - x, st.y - y] : null; }   // (the rest: kept as a wall's push)
