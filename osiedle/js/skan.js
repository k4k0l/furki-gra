// @furki rank=1031 core
// @furki export=SKAN,skanVeh,skanPeds,skanOf,skanFar,skanPut,skanCarPeds,arcNear,skanMiss,skanChk,skanBlocks,skanLoopVeh,skanLoopPut,skanLoop,skanLoopEnd,skanMissW
// @furki phase=skanLoopVeh | F2 przed ruchem aut | oba | v275u (D2030): kopia aut (miejsca, długość, szerokość) dla pętli aut — sito targetSpeed, exitBlocker, gawkSlow; w SKAN, nic w W
// @furki phase=skanLoopPut | F3 ruch pojazdów | oba | v275u (D2030): w pętli aut — wpis auta i-1 poprawiony na początku tury auta i (czysta wobec W)
// @furki phase=skanLoopEnd | F4 po ruchu pojazdów | oba | v275u (D2030): koniec pętli aut — kopii nie ma (skanLoop: null, skany żywe jak przedtem)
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
const SKAN = { on: true, m: 0.5, check: false, q: 0, bad: 0, cur: null, lv: null, g: 4, gcells: 36, grid: true, w: 0 };   // (g, gcells, grid: v283perfB's cells — below; w: skanSame)
function skanVeh(W) {   // the cars' copy: W.veh's objects and their middles
  const L = W.veh, n = L.length, C = { L, n, car: true, stamp: SKAN.w, o: L.slice(), x: new Float64Array(n), y: new Float64Array(n) };
  for (let i = 0; i < n; i++) { const s = L[i].st; C.x[i] = s.x; C.y[i] = s.y; } return C; }
function skanPeds(W) {   // the people's copy: W.peds's objects and their places
  const L = W.peds, n = L.length, C = { L, n, stamp: SKAN.w, o: L.slice(), x: new Float64Array(n), y: new Float64Array(n) };
  for (let i = 0; i < n; i++) { const p = L[i]; C.x[i] = p.x; C.y[i] = p.y; } return C; }
function skanFar(C, i, o, x, y, r) {   // the copy C says thing i of its list (the object o there now) is farther than r + SKAN.m from (x, y) on an axis —
  // a scan whose own test is |dx| > r || |dy| > r may pass it by; false: no copy of it (another list, past its end, another object) or near — the live test
  if (!C || i >= C.n || C.o[i] !== o) return false; const m = r + SKAN.m;
  if (!(Math.abs(C.x[i] - x) > m || Math.abs(C.y[i] - y) > m)) return false;
  if (SKAN.check) { SKAN.q++; const q = C.car ? o.st : o; if (!(Math.abs(q.x - x) > r || Math.abs(q.y - y) > r)) SKAN.bad++; }   // (live it was near: a miss)
  return true; }
function skanChk(q, x, y, r) { SKAN.q++; if (!(Math.abs(q.x - x) > r || Math.abs(q.y - y) > r)) SKAN.bad++; }   // SKAN.check: one the sieve passed by (q: its place now)
function skanPut(C, i, o) { if (C && i < C.n && C.o[i] === o) { const x0 = C.x[i], y0 = C.y[i]; C.x[i] = o.x; C.y[i] = o.y; if (C.G) skanGridMove(C, i, x0, y0); } }   // the people's
// copy: person i's place after his turn (its cell too, when the copy has a grid — v283perfB)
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
  const n = L.length, C = { L, n, stamp: SKAN.w, o: L.slice(), b: new Uint8Array(n), bi: [] };
  for (let k = 0; k < n; k++) { C.b[k] = L[k].block ? 1 : 0; if (C.b[k]) C.bi.push(k); }   // (bi: v283perfB)
  A.blk = { c: W.cycle, i: i >= 0 ? i : Infinity, C }; return C; }
// v275u (D2030, OWN): the cars' copy for tick()'s loop over the cars — taken before it, car i-1's entry put right as car i's turn starts (each car's turn
// moves only that car: the walls, pushes and trailers come after the loop), so the cars that ask about the others in their turns (traffic.js targetSpeed's
// cars ahead, exitBlocker's exit lane, witness.js gawkSlow's wreck round it) sieve the list by the copy's numbers (SKAN.m wider), then test the object as before;
// l, w: each car's length and width (a car's type is not changed in the loop); none outside the loop (skanLoop: null — the live scans as before)
function skanLoopVeh(W) { const C = skanVeh(W), n = C.n; C.W = W; C.c = W.cycle; C.l = new Float64Array(n); C.w = new Float64Array(n); let lm = 0, wm = 0;
  for (let i = 0; i < n; i++) { const t = C.o[i].t; C.l[i] = t.L; C.w[i] = t.W; lm = skanMax(lm, t.L); wm = skanMax(wm, t.W); } C.lm = lm; C.wm = wm; SKAN.lv = C; return C; }
const skanMax = (m, v) => (v > m ? v : v <= m ? m : Infinity);   // (v283perfB: the longest and widest — one not a number: Infinity, every index)
function skanLoopPut(C, i) { if (C && i >= 0 && i < C.n && C.L[i] === C.o[i]) { const s = C.o[i].st, x0 = C.x[i], y0 = C.y[i]; C.x[i] = s.x; C.y[i] = s.y;
  if (C.G) skanGridMove(C, i, x0, y0); } }   // (after car i's turn; v283perfB: its cell)
const skanLoop = (W) => (SKAN.lv && SKAN.lv.W === W && SKAN.lv.c === W.cycle ? SKAN.lv : null);   // the loop's cars' copy now, or none
function skanLoopEnd(C) { if (SKAN.lv === C) SKAN.lv = null; }
function skanMissW(q, ox, oy, f0, f1, hi, lat) {   // SKAN.check: a car the loop's sieve passed by — live in the window 0 < ahead < hi, |side| < lat (a miss)
  SKAN.q++; const rx = q.x - ox, ry = q.y - oy, a = rx * f0 + ry * f1; if (a > 0 && a < hi && Math.abs(rx * f1 - ry * f0) < lat) SKAN.bad++; }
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
// v283perfB (OWN, 31.12 — z231_rooms zatoka 8d over its budget): a copy's grid. The loops that read a whole copy for every car or person (traffic.js
// targetSpeed's people and cars ahead, exitBlocker's exit lane; witness.js gawkSlow; sim.js stepPeds's cars; collide.js vehicleVsPeds's people) ask it
// for the indices whose copied point lies in a box round their window — a superset of what their sieve lets through, in the list's order; each of those
// goes through the loop's own tests as before, every other one is a thing its sieve would have passed by (no draw, no write: the same step). Only while
// the list is the copy's, of its length, every object at its index, the box a number and SKAN.check off (the tests' count: every index as before); a put
// moves its entry's cell; a point not a finite number (or past the grid) is in every answer. S: the loop's own state (S.q its indices; null: every one)
const skanCell = (x, y) => { const a = Math.floor(x / SKAN.g), b = Math.floor(y / SKAN.g); return a >= -4096 && a < 4096 && b >= -4096 && b < 4096 ? (a + 4096) * 8192 + b + 4096 : -1; };
function skanGrid(C) {   // the cells as a hash (open addressing, key → the head of its list in nx) — typed arrays, no Map; F: the points off the grid
  const n = C.n; let m = 64; while (m < 4 * n) m *= 2; const G = { m, used: 0, key: new Int32Array(m).fill(-1), head: new Int32Array(m).fill(-1), nx: new Int32Array(n) };
  C.G = G; C.GF = []; for (let i = 0; i < n; i++) skanGridIn(C, G, i); return G; }
function skanSlot(G, k) { let s = Math.imul(k, -1640531535) >>> 0 & (G.m - 1); while (G.key[s] !== -1 && G.key[s] !== k) s = (s + 1) & (G.m - 1); return s; }
function skanGridIn(C, G, i) { const k = skanCell(C.x[i], C.y[i]); if (k < 0) { C.GF.push(i); return true; } const s = skanSlot(G, k);
  if (G.key[s] === -1) { if (2 * (G.used + 1) > G.m) return false; G.key[s] = k; G.used++; } G.nx[i] = G.head[s]; G.head[s] = i; return true; }
function skanGridMove(C, i, x0, y0) { const G = C.G, a = skanCell(x0, y0), b = skanCell(C.x[i], C.y[i]); if (a === b) return;   // entry i moved from (x0, y0)
  if (a < 0) { const j = C.GF.indexOf(i); if (j >= 0) C.GF.splice(j, 1); }
  else { const s = skanSlot(G, a); let q = G.head[s], p = -1; while (q !== -1 && q !== i) { p = q; q = G.nx[q]; } if (q === i) { if (p < 0) G.head[s] = G.nx[i]; else G.nx[p] = G.nx[i]; } }
  if (b < 0) { let k = C.GF.length; while (k > 0 && C.GF[k - 1] > i) k--; C.GF.splice(k, 0, i); } else if (!skanGridIn(C, G, i)) { C.G = null; C.GF = null; } }   // (a full table:
// made anew at the next ask, from the copy's numbers now)
function skanBox(S, C, L, x0, x1, y0, y1) {   // → the first index a loop over L visits; skanNext the next ones
  S.q = null; S.k = 0; if (!SKAN.grid || SKAN.check || !C || C.L !== L || L.length !== C.n || !(x0 <= x1 && y0 <= y1)) return 0;
  const g = SKAN.g, a0 = Math.max(-4096, Math.floor(x0 / g)), a1 = Math.min(4095, Math.floor(x1 / g)), b0 = Math.max(-4096, Math.floor(y0 / g)), b1 = Math.min(4095, Math.floor(y1 / g));
  if (!((a1 - a0 + 1) * (b1 - b0 + 1) <= SKAN.gcells)) return 0;   // (a wide window: every index)
  if (!skanSame(C, L)) return 0;
  const G = C.G || skanGrid(C), q = S.b || (S.b = []); q.length = 0;
  for (let a = a0; a <= a1; a++) for (let b = b0; b <= b1; b++) { const k = (a + 4096) * 8192 + b + 4096, s = skanSlot(G, k); if (G.key[s] !== k) continue;
    for (let i = G.head[s]; i !== -1; i = G.nx[i]) q.push(i); }
  for (let k = 0; k < C.GF.length; k++) q.push(C.GF[k]);
  for (let k = 1; k < q.length; k++) { const v = q[k]; let j = k - 1; while (j >= 0 && q[j] > v) { q[j + 1] = q[j]; j--; } q[j + 1] = v; }   // (ascending: the list's order)
  S.q = q; S.n = L.length; return q.length ? q[0] : L.length; }
// v283perfC (round 3, OWN): skanBox and skanBlk checked every object of the copy against the list on every ask — O(n) an ask, ~60–80 µs a step on
// the Nucbox (z231 zatoka 8d). The lists W.veh, W.peds and W.props change in the game only by a push (the length: a copy of another length is
// never used), by a new list (C.L !== L) or by a write at an index — three, all in sim.js (the start's two crossers, the respawn), and each bumps
// SKAN.w; so the objects are checked once, then again only after such a write (zwyd_skan_test (3): no other in-place write of the three lists)
function skanSame(C, L) { if (C.stamp === SKAN.w) return true; const o = C.o; for (let i = 0; i < C.n; i++) if (o[i] !== L[i]) return false; C.stamp = SKAN.w; return true; }
const SPCS = { q: null, k: 0, b: null, n: 0, x: 0, y: 0, r: 0 };   // (sim.js stepPeds's cars — its grid state)
function skanBlk(S, C, L) {   // targetSpeed's props: only the ones that were a block at the copy (C.bi) — the others its flag passes by (as skanBox's rules)
  S.q = null; S.k = 0; if (!SKAN.grid || SKAN.check || !C || C.L !== L || L.length !== C.n || !skanSame(C, L)) return 0;
  S.q = C.bi; S.n = L.length; return C.bi.length ? C.bi[0] : L.length; }
function skanNext(S, L, i) { const q = S.q; if (!q) return i + 1; if (L.length !== S.n) { S.q = null; return i + 1; }   // (the list grew or shrank in the loop:
  return ++S.k < q.length ? q[S.k] : L.length; }   // on index by index from here, as before)
function skanWin(S, C, L, sx, sy, f0, f1, a0, a1, w) {   // a window along f (a unit vector) from (sx, sy): a0..a1 ahead, ±w aside — its box
  if (!(Math.abs(f0 * f0 + f1 * f1 - 1) < 1e-9)) { S.q = null; return 0; } const e = 0.01, ax = Math.abs(f1) * w + e, ay = Math.abs(f0) * w + e;
  return skanBox(S, C, L, sx + Math.min(a0 * f0, a1 * f0) - ax, sx + Math.max(a0 * f0, a1 * f0) + ax, sy + Math.min(a0 * f1, a1 * f1) - ay, sy + Math.max(a0 * f1, a1 * f1) + ay); }
function skanAt(S, C, L, x, y, r) { S.x = x; S.y = y; S.r = r; return skanBox(S, C, L, x - r - 0.01, x + r + 0.01, y - r - 0.01, y + r + 0.01); }   // within r of (x, y) on both axes
function skanNextAt(S, C, L, i, x, y) {   // skanAt's next index after i — the box moved with (x, y) (a push in the loop): asked again past i
  if (!S.q) return i + 1; if (x === S.x && y === S.y) return skanNext(S, L, i); const r = S.r; S.x = x; S.y = y;
  let k = skanBox(S, C, L, x - r - 0.01, x + r + 0.01, y - r - 0.01, y + r + 0.01); if (!S.q) return i + 1;   // (no grid now: on index by index)
  while (k <= i && k < L.length) k = skanNext(S, L, k); return S.q || k > i ? k : i + 1; }
