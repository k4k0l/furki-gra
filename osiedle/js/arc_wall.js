// @furki rank=456 core
// @furki export=ARCWALL,arcWallKeep,arcCarry
// @furki switch=ARCWALL url=arcwall default=on d=D434 v=v245 — ARCWALL=0: a car on its arc pushed out of a wall is put back on its arc in the next step, as v244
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
