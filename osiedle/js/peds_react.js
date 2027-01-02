// @furki rank=610 core
// @furki export=panic,REACT2
// furki sandbox — Z88 (OWN): people react to what happens around them.
// Panic: an explosion sends everyone calm within 6 b running away from it for 80 c, some of them screaming.
// A chat: two walkers meeting face to face sometimes stop and talk 120–240 c ("…" over them); a car coming ends it.
// Gawkers: by a burning car or a fresh wreck (≤ 600 c) walkers within 5 b stop and watch 150–300 c, keeping ≥ 1.2 b away.
// Choices come from a hash of place and cycle, not W.pR(): the shared random stream — and everybody else's moves — stay as they were.
const REACT2 = { panicR: 6, panicT: 80, panicV: 0.11, chatR: 0.6, chatP: 0.06, chatT: [120, 240], chatCool: 2000, gawkR: 5, gawkP: 0.3, gawkT: [150, 300],
  gawkMin: 1.2, gawkCool: 1500, fresh: 600, carNear: 1.5 };
// an integer hash of the place (to 1/1000 b) and the cycle — exact on every JS engine. (v57's sin(·)·43758 version differed between
// node 22 and 25 at the 11th digit, which flipped choices: K13 passed on the laptop and failed on the Nucbox with the same core)
const hash3 = (a, b, c) => { let h = Math.imul(Math.floor(a * 1000) | 0, 0x9e3779b1) ^ Math.imul(Math.floor(b * 1000) | 0, 0x85ebca6b) ^ Math.imul(c | 0, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 16), 0x7feb352d); h = Math.imul(h ^ (h >>> 15), 0x846ca68b); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const CALM = new Set(['walk', 'cross', 'idle', 'chat', 'gawk', 'sit', 'couple']);   // (Z190: a café guest, a couple)
function panic(W, x, y) {   // an explosion at x, y
  for (const p of W.peds) { if ((!(W.ai2 ? SCARED : CALM).has(p.mode) && !crewCalm(p)) || p.scoot || Math.hypot(p.x - x, p.y - y) >= REACT2.panicR) continue;   // (a rider
    // rides on; Z245: a worker runs too — crews.js)
    if (p.mate) p.mate.mate = null; modeKeep(W, p); request(W, p, 'panic'); p.from = [x, y]; p.timer = REACT2.panicT; p.mate = null; p.look = null;
    if (hash3(p.x, p.y, W.cycle) < 0.3) W.sfx.push({ type: 'scream' }); } }
function stepPanic(W, p) {
  if (typeof OSL === 'object' && OSL.on && oslPanic(W, p)) return true;   // Z124 (v276b, D2100–D2101): to a gateway or behind a car, else along the pavement (oslona.js)
  const dx = p.x - p.from[0], dy = p.y - p.from[1], d = Math.hypot(dx, dy) || 1; p.walking = true;
  if (typeof UC === 'object' && UC.on) { const [sx, sy] = ucKrok(W, p, dx / d, dy / d, REACT2.panicV); ucMove(p, sx, sy, dx / d, dy / d, REACT2.panicV);
    [p.x, p.y] = pushOutFixed(p.x, p.y, 0.09); }   // Z492 (v281d, D2460–D2461): meandering, in the flock (ucieczka.js)
  else { p.h = Math.atan2(dx, dy) / D2R; [p.x, p.y] = pushOutFixed(p.x + dx / d * REACT2.panicV, p.y + dy / d * REACT2.panicV, 0.09); }
  if (--p.timer <= 0 && !modeBack(W, p)) reroute(p); return true; }
const carComing = (W, p) => W.veh.some((V) => V.st.v > 0.05 && Math.hypot(V.st.x - p.x, V.st.y - p.y) < REACT2.carNear);
function stepChat(W, p) {
  const q = p.mate; p.walking = false; if (q && W.peds.includes(q)) p.h = Math.atan2(q.x - p.x, q.y - p.y) / D2R;
  if (--p.timer <= 0 || !q || q.mode !== 'chat' || carComing(W, p)) { request(W, p, 'walk'); p.mate = null; p.chatAt = W.cycle; } return true; }
function stepGawk(W, p) {
  const V = p.look, here = V && W.veh.includes(V); p.walking = false;
  if (here) { const dx = V.st.x - p.x, dy = V.st.y - p.y, d = Math.hypot(dx, dy) || 1; p.h = Math.atan2(dx, dy) / D2R;
    if (d < REACT2.gawkMin) [p.x, p.y] = pushOutFixed(p.x - dx / d * 0.03, p.y - dy / d * 0.03, 0.09); }
  if (--p.timer <= 0 || !here || carComing(W, p)) { request(W, p, 'walk'); p.look = null; p.gawkAt = W.cycle; } return true; }
// v283perfC (OWN, z231_rooms zatoka 8d — p95 sits on the steps % 10): the talk's pairs were every walker against every person (150² a 10th step);
// now each asks only the people in the stripes of x round his own (REACT2.chatR wide, two each side — the pass's own |dx| test then as before) in
// W.peds's order — a superset of the pairs that test lets through. Nothing in this pass moves a person or changes the list (request: a plain
// write of the mode), so the stripes made at its start hold for all of it; one whose x is not a finite number is in every answer, and one asking
// from such a place asks the whole list
function reactX(W) { const L = W.peds, R = REACT2.chatR, m = new Map(), bad = [], all = [];
  for (let i = 0; i < L.length; i++) { const x = L[i].x; all.push(i); if (!Number.isFinite(x) || !(R > 0)) { bad.push(i); continue; } const b = Math.floor(x / R);
    const e = m.get(b); if (e) e.push(i); else m.set(b, [i]); } return { m, bad, all, R }; }
function reactNear(W, X, x) { if (!Number.isFinite(x) || !(X.R > 0)) return X.all; const b = Math.floor(x / X.R), out = X.bad.slice();
  for (let k = b - 2; k <= b + 2; k++) { const e = X.m.get(k); if (e) for (const i of e) out.push(i); } return out.sort((a, c) => a - c); }
function stepReact(W) {   // every 10 c: who stops to watch, who stops to talk
  if (taktC(W, 'react') % 10) return; const X = reactX(W), hot = W.veh.filter((V) => V.onFire > 0 || (V.state === 'wreck' && V.sinkT == null && W.cycle - (V.wreckAt ?? -1e9) < REACT2.fresh));
  for (const p of W.peds) { if (p.mode !== 'walk' || p.dog || p.role || p.scoot) continue;   // (not a scooter rider: K14)
    if (hot.length && W.cycle - (p.gawkAt ?? -1e9) >= REACT2.gawkCool) { const V = hot.find((U) => Math.hypot(U.st.x - p.x, U.st.y - p.y) < REACT2.gawkR);
      if (V && hash3(p.x, p.y, W.cycle) < REACT2.gawkP) { request(W, p, 'gawk'); p.look = V;
        p.timer = Math.round(REACT2.gawkT[0] + hash3(p.y, p.x, W.cycle) * (REACT2.gawkT[1] - REACT2.gawkT[0])); continue;
        } }
    if (W.cycle - (p.chatAt ?? -1e9) < REACT2.chatCool) continue;
    const Q = reactNear(W, X, p.x); for (let k = 0; k < Q.length; k++) { const q = W.peds[Q[k]], ex = q.x - p.x; if (ex > REACT2.chatR || ex < -REACT2.chatR) continue;   // (v283perfB: hypot
    // ≥ |dx| — the same pairs, fewer reads; v283perfC: only the ones in the stripes round p.x, in the list's order)
      if (q === p || q.mode !== 'walk' || q.dog || q.role || q.scoot || W.cycle - (q.chatAt ?? -1e9) < REACT2.chatCool) continue;
      const d = Math.hypot(q.x - p.x, q.y - p.y); if (d > REACT2.chatR || d < 0.15) continue;
      const a = p.h * D2R, b = q.h * D2R; if (Math.sin(a) * Math.sin(b) + Math.cos(a) * Math.cos(b) > -0.5) continue;   // face to face,
      if (Math.sin(a) * (q.x - p.x) + Math.cos(a) * (q.y - p.y) <= 0) continue;   // still coming towards each other (not just passed, back to back)
      if (hash3(p.x + q.x, p.y + q.y, W.cycle) > REACT2.chatP) continue;
      const T = Math.round(REACT2.chatT[0] + hash3(q.x, p.y, W.cycle) * (REACT2.chatT[1] - REACT2.chatT[0]));
      request(W, p, 'chat'); request(W, q, 'chat'); p.mate = q; q.mate = p; p.timer = q.timer = T;
      p.h = Math.atan2(q.x - p.x, q.y - p.y) / D2R; q.h = p.h + 180; break; } } }   // (they turn to each other)
