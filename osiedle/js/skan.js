// @furki rank=1031 core
// @furki export=SKAN,skanVeh,skanPeds,skanOf,skanFar,skanPut,skanCarPeds,arcNear,skanMiss,skanChk,skanBlocks
// furki — zwyd (OWN, 25.12): copies of where the cars and the people are, for the scans of the step that read every car or person for
// every person or car. A person's or a car's object comes in some 30 shapes (the modes and features each add their own fields), so every
// read of p.x or V.st over the whole list is the slow kind; the same numbers from a typed array are read many times faster. A copy is only
// a first sieve: a scan takes from it the things within its reach plus SKAN.m, then tests each of those on the object itself, as before —
// the same things in the same order (the list's), as long as nothing in the copied list moves farther than SKAN.m while the copy is used.
// Who keeps a copy fresh: sim.js stepPeds — the cars' copy for its loop (nothing moves a car while the people walk) and the people's
// copy, his own entry put right after each person's turn (only he moves in it); traffic.js targetSpeed — the people's copy for the cars' loop
// of tick() (nobody walks while the cars move): taken at its first car and kept while the next car asking is further on in W.veh in the same
// step — by the index tick()'s forEach hands down (railStep, vehicleVsPeds: i), never looked up; a car asking again, or one before it, takes
// it anew, and a call without the index (a test by hand) takes a fresh one and keeps none (the reuse rule and the copy rule: z232_phases_test
// (4); only tick()'s two car loops reach these copies; nothing moves a person or a car but the stepped one while a copy is in use); collide.js vehicleVsPeds — the same for tick()'s
// loop of the cars against the people after they walked, each person's entry put after the car's turn with him (a dodge, a push). A list that changed (another array, length, an object
// at an index) is read live from that index on. SKAN.check (tests only): each sieve also runs over the whole list live and counts in
// SKAN.bad a thing the sieve missed (zwyd_skan_test.js); SKAN.q counts the sieves.
const SKAN = { on: true, m: 0.5, check: false, q: 0, bad: 0, cur: null };
function skanVeh(W) {   // the cars' copy: W.veh's objects and their middles
  const L = W.veh, n = L.length, C = { L, n, car: true, o: L.slice(), x: new Float64Array(n), y: new Float64Array(n) };
  for (let i = 0; i < n; i++) { const s = L[i].st; C.x[i] = s.x; C.y[i] = s.y; } return C; }
function skanPeds(W) {   // the people's copy: W.peds's objects and their places
  const L = W.peds, n = L.length, C = { L, n, o: L.slice(), x: new Float64Array(n), y: new Float64Array(n) };
  for (let i = 0; i < n; i++) { const p = L[i]; C.x[i] = p.x; C.y[i] = p.y; } return C; }
function skanFar(C, i, o, x, y, r) {   // the copy C says thing i of its list (the object o there now) is farther than r + SKAN.m from (x, y) on an axis —
  // a scan whose own test is |dx| > r || |dy| > r may pass it by; false: no copy of it (another list, past its end, another object) or near — the live test
  if (!C || i >= C.n || C.o[i] !== o) return false; const m = r + SKAN.m;
  if (!(Math.abs(C.x[i] - x) > m || Math.abs(C.y[i] - y) > m)) return false;
  if (SKAN.check) { SKAN.q++; const q = C.car ? o.st : o; if (!(Math.abs(q.x - x) > r || Math.abs(q.y - y) > r)) SKAN.bad++; }   // (live it was near: a miss)
  return true; }
function skanChk(q, x, y, r) { SKAN.q++; if (!(Math.abs(q.x - x) > r || Math.abs(q.y - y) > r)) SKAN.bad++; }   // SKAN.check: one the sieve passed by (q: its place now)
function skanPut(C, i, o) { if (C && i < C.n && C.o[i] === o) { C.x[i] = o.x; C.y[i] = o.y; } }   // the people's copy: person i's place after his turn
const SKANCAR = new WeakMap();   // (per world: the loops' copies of the people — not in W, nothing of it saved or sent)
function skanCarPeds(W, V, k = 'car', i) {   // the people's copy for car V of a loop over the cars (above; k: which loop — 'car' targetSpeed, 'hit' vehicleVsPeds;
  // i: V's index in that loop, tick() passes its forEach's — no index (a test calling by hand): a fresh copy, and none kept for the loop's next car)
  const A = SKANCAR.get(W) || (SKANCAR.set(W, {}), SKANCAR.get(W)), M = A[k];
  if (!(i >= 0)) { const C = skanPeds(W); A[k] = { c: W.cycle, i: Infinity, C }; return C; }
  if (M && M.c === W.cycle && i > M.i && M.C.L === W.peds) { M.i = i; return M.C; }
  const C = skanPeds(W); A[k] = { c: W.cycle, i, C }; return C; }
function skanBlocks(W, V, i) {   // targetSpeed: the props' block flags for the cars' loop, by index ({ n, o, b }) — a prop's flag is set when it is made (addProp, then
  // block = true: road works' cones, kit_town.js, surface.js) and never after, so a prop that was no block at the copy is none for the loop (a new one: past n)
  const A = SKANCAR.get(W) || (SKANCAR.set(W, {}), SKANCAR.get(W)), M = A.blk, L = W.props || [];   // (i: as skanCarPeds — none: a fresh copy, none kept)
  if (i >= 0 && M && M.c === W.cycle && i > M.i && M.C.L === L) { M.i = i; return M.C; }
  const n = L.length, C = { L, n, o: L.slice(), b: new Uint8Array(n) }; for (let k = 0; k < n; k++) C.b[k] = L[k].block ? 1 : 0;
  A.blk = { c: W.cycle, i: i >= 0 ? i : Infinity, C }; return C; }
const skanOf = (W, k) => (SKAN.cur && SKAN.cur.W === W ? SKAN.cur[k] : null);   // the copy in use now (k: 'v' the cars, 'p' the people), or none
function arcNear(L, PX, PY, gx, gy, reach) {   // traffic.js targetSpeed: the things of L (in L's order) whose middle is within reach of the probe points' box — every one an arc's
  // probe can meet (inPath: at most L/2 + W/2 + 0.6 off its middle; a person: W/2 + 0.1 off the point); none when there are no points (no probe either)
  if (!PX.length) return []; let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (let i = 0; i < PX.length; i++) { x0 = Math.min(x0, PX[i]); x1 = Math.max(x1, PX[i]); y0 = Math.min(y0, PY[i]); y1 = Math.max(y1, PY[i]); }
  if (!(x0 <= x1 && y0 <= y1)) return L;   // (a probe point not a number: the whole list, as before)
  const out = [];
  if (gx === 'car') { const k = reach; for (const q of L) { const s = q.st, x = s.x, y = s.y, r = (q.t.L + q.t.W) / 2 + k;   // (the cars: gx 'car', reach the margin
      if (x >= x0 - r && x <= x1 + r && y >= y0 - r && y <= y1 + r) out.push(q); } return out; }   // past half of length + width — no closure a car)
  if (gx === 'ped') { const r = reach; for (const q of L) { const x = q.x, y = q.y; if (x >= x0 - r && x <= x1 + r && y >= y0 - r && y <= y1 + r) out.push(q); } return out; }
  for (const q of L) { const x = gx(q), y = gy(q), r = reach(q); if (x >= x0 - r && x <= x1 + r && y >= y0 - r && y <= y1 + r) out.push(q); }
  return out; }
function skanMiss(rx, ry, f0, f1, lo, hi) {   // traffic.js targetSpeed, SKAN.check: a person the sieve passed by — in the window live (a miss)
  SKAN.q++; const a = rx * f0 + ry * f1; if (a > lo && a < hi && Math.abs(rx * f1 - ry * f0) < 0.4) SKAN.bad++; }
