// @furki rank=1255 core
// @furki export=botUlicaWalk,botUlicaOf,botUlicaCut,botUlicaX,botUlicaFree,botLeadAt
// @furki switch=ULICA url=ulica default=on z=Z125 d=D2924 v=v285 — ULICA=0: bot nie przewiduje ulicy — prowadzi cel w linii prostej, goni tam, gdzie Cię widział (jak v284)
// furki bots — Z125 (v285b, D2924–D2927, OWN; MANIFEST-AI §5.1 „przewidywanie”, as Quake 3's bots read the level's routes): the bot predicts
// the street. Who walks or drives along a street keeps to it: on along its axis, at the same distance from its middle (his pavement or lane),
// to its next crossing; there on (the street goes on), or round the corner into the crossing street when it ends there (a corner, a T).
// From the map a human knows before he plays (bot_map.js: the carriageways as axis-aligned bands) and the foe's last place and velocity —
// no world here. Used by: the lead of level 5's shots (bot_aim.js botLeadAt 'path': where he will be along the street, not through a wall),
// the cut-off of level 3 up (bot_brain.js Chase: the first point of his street it can reach before he does — at a crossing it waits for him
// at the street's exit), the chase by car (bot_brain.js botDrive: where his car will be along the streets), the wait at the corner (the
// street's exit he walks to) and the rocket from round the corner (bot_rakieta.js: his walk turns at the corner instead of into the wall).
// The bands' crossings are cached per map key (a pure function of the frozen map, as bot_nav.js's grid bytes).
const BOTULICA = { on: typeof CITYSW === 'function' ? CITYSW('ulica', typeof FURKI_ULICA !== 'undefined' ? FURKI_ULICA : true) : true,
  side: 2.2, align: 0.8, sp: 0.004, lvl: 3, look: 90, cut: 4, cutV: 0.03, cutA: 0.95, far: 8, gap: 0.6, arm: 2, at: 0.6, wait: 40,
  st: 0.25 };   // side: how far past a band's edge is still its pavement (b);
// align: |cos| of his way to its axis; lvl: the cut-off's lowest level; look: steps of his walk it reasons about; cut: the steps between tries;
// cutV / cutA / far: the cut-off only after a man walking (≥ 0.03 b a step) straight along his street (|cos| ≥ 0.95), to a point ≤ 8 b off;
// arm: a side street's free run (b) that counts as a way on; at: how near the cut-off point is there; wait: steps it waits past his time there;
// gap: a band's end that near a crossing street ends at it; st: the step (b) of the walk back to a wall
let BOTUL_K = null, BOTUL_X = null;
function botUlicaX(M) {   // per band: its axis (hz: along x), its middle line c, half width w, ends a0 < a1 and its crossings [u, k] sorted by u
  if (BOTUL_K === M.key && BOTUL_X) return BOTUL_X; const B = M.bands || [];
  const X = B.map((b) => { const hz = b[2] - b[0] >= b[3] - b[1]; return hz ? { hz, c: (b[1] + b[3]) / 2, w: (b[3] - b[1]) / 2, a0: b[0], a1: b[2], J: [] }
    : { hz, c: (b[0] + b[2]) / 2, w: (b[2] - b[0]) / 2, a0: b[1], a1: b[3], J: [] }; });
  X.forEach((A, i) => X.forEach((Bq, k) => { if (k === i || Bq.hz === A.hz) return;   // a crossing: a band across this one whose line meets it
    if (Bq.c >= A.a0 - Bq.w && Bq.c <= A.a1 + Bq.w && A.c >= Bq.a0 - A.w && A.c <= Bq.a1 + A.w) A.J.push([Bq.c, k]); }));
  for (const A of X) A.J.sort((p, q) => p[0] - q[0]); BOTUL_K = M.key; BOTUL_X = X; return X; }
function botUlicaOf(M, x, y, vx, vy) {   // the street he keeps to: { k, u, o, sg, sp } (u along its axis, o off its middle, sg ±1 his way) or null
  const s = Math.hypot(vx, vy); if (!M || !M.bands || s < BOTULICA.sp) return null; const X = botUlicaX(M); let best = null;
  for (let k = 0; k < X.length; k++) { const A = X[k], va = A.hz ? vx : vy, u = A.hz ? x : y, o = (A.hz ? y : x) - A.c;
    if (Math.abs(va) < BOTULICA.align * s || Math.abs(o) > A.w + BOTULICA.side || u < A.a0 - 1 || u > A.a1 + 1) continue;
    if (!best || Math.abs(o) < Math.abs(best.o)) best = { k, u, o, sg: Math.sign(va), sp: Math.abs(va) }; }
  return best; }
function botUlicaFree(M, x, y) {   // ground a man or a car can be on: inside the map, in no building (its exact rectangle) and not in the water
  const i = Math.floor(x / M.cell), j = Math.floor(y / M.cell); if (i < 0 || j < 0 || i >= M.nx || j >= M.ny) return false;
  return M.grid.charCodeAt(j * M.nx + i) !== 50 && !botFixedAt(M, x, y); }
function botUlicaPt(A, u, o) { return A.hz ? [u, A.c + o] : [A.c + o, u]; }
function botUlicaBand(M, x, y, vx, vy, T, turn) {   // along the street's band: on along its axis at the same distance off its middle, to its end;
  // where it ends at a crossing street, round the corner into it (the one arm of an L; at a T it waits at the exit unless turn says which way)
  const q = botUlicaOf(M, x, y, vx, vy); if (!q) return [x + vx * T, y + vy * T, 0]; const X = botUlicaX(M), A = X[q.k], L = q.sp * T, Z = BOTULICA;
  const end = q.sg > 0 ? A.a1 : A.a0, ahead = A.J.filter((j) => (j[0] - q.u) * q.sg > -X[j[1]].w * 0.5);   // (the crossings before him; one he is in: ahead)
  const last = ahead.length ? ahead[q.sg > 0 ? ahead.length - 1 : 0] : null, endsAt = last && Math.abs(end - last[0]) <= X[last[1]].w + Z.gap ? last : null;
  const u1 = q.u + q.sg * L; if (!endsAt || (u1 - endsAt[0]) * q.sg <= 0) {   // on along it (to the street's end when there is no crossing there)
    const uc = q.sg > 0 ? Math.min(u1, end) : Math.max(u1, end); return [...botUlicaPt(A, uc, q.o), uc === u1 ? 1 : 2]; }
  if (!turn && Math.abs(q.o) > A.w && botUlicaFree(M, x + vx * T, y + vy * T)) return [x + vx * T, y + vy * T, 0];   // v283 (D3061): on the pavement
  // and the ground goes on past the L (a square, a park, a zebra over the crossing street) — a man goes on; on the carriageway he follows the road
  // (round the corner the guess missed by 3.9 b where the line missed by 0.1 b, v285b_ulica_test's walkers; the cars there do turn)
  const Bq = X[endsAt[1]], rest = L - Math.abs(endsAt[0] - q.u), right = A.hz ? -q.sg : q.sg;   // the street ends at a crossing: round the corner into it
  // (right: the crossing street's way right of his — east-going (+x) it is −y, north-going (+y) it is +x)
  const up = Bq.a1 - A.c, dn = A.c - Bq.a0, two = Math.min(up, dn) > Z.arm;   // (two arms: a T — which way he goes it cannot know)
  if (!turn && two) return [...botUlicaPt(A, endsAt[0], q.o), 2];   // (so it waits at the street's exit)
  const dir = turn ? turn * right : up >= dn ? 1 : -1, d1 = A.hz ? [q.sg, 0] : [0, q.sg], off = A.hz ? [0, q.o] : [q.o, 0];
  const side = Math.sign(off[0] * d1[1] - off[1] * d1[0]) || 1, uB = dir > 0 ? Math.min(Bq.a1, A.c + rest) : Math.max(Bq.a0, A.c - rest);   // (side: +1 right of his way)
  const oB = (Bq.hz ? -dir : dir) * side * Math.min(Math.abs(q.o), Bq.w + Z.side * 0.5);   // (right stays right round the corner)
  return [...botUlicaPt(Bq, uB, oB), 3]; }
function botUlicaWalk(M, x, y, vx, vy, T, turn = 0) {   // where he is after T steps along his street → [x, y, how] (how: 0 linear — no street, 1 on it,
  // 2 stopped: at its end, at its exit, at a wall; 3 round the corner); turn ±1: at a T's end right / left of his way
  const r = botUlicaBand(M, x, y, vx, vy, T, turn); if (!r[2] || botUlicaFree(M, r[0], r[1])) return r;
  const Z = BOTULICA, n = Math.ceil(Math.hypot(r[0] - x, r[1] - y) / Z.st);   // (the guess in a building: he walks into the wall on his way there and stops at
  // it — a door, a gate; following the wall round was measured worse on the game's walkers, v285b_ulica_test)
  let px = x, py = y; for (let k = 1; k <= n; k++) { const t = k / n, qx = x + (r[0] - x) * t, qy = y + (r[1] - y) * t; if (!botUlicaFree(M, qx, qy)) break; px = qx; py = qy; }
  return [px, py, 2]; }
function botUlicaCut(P, S, f, age) {   // Chase, level 3 up: the first point of his street ahead it reaches before he does → [x, y, t] or null
  const me = P.me, R = P.map.rules, v = R.walk * (S.ch.sprint ? R.sprintK : 1); if (!BOTULICA.on || !(S.ch.lvl >= BOTULICA.lvl) || f.foot === false) return null;
  const q = botUlicaOf(P.map, f.x, f.y, f.vx, f.vy), Z = BOTULICA, s = Math.hypot(f.vx, f.vy);   // (only a man going steadily along it: a walk that wanders
  if (!q || s < Z.cutV || q.sp < Z.cutA * s) return null;   // or turns round sent its bots far off — zboty_boty_test's tournament, you walking in circles)
  for (let t = age + Z.cut; t <= age + Z.look; t += Z.cut) { const [x, y, how] = botUlicaWalk(P.map, f.x, f.y, f.vx, f.vy, t), d = Math.hypot(x - me.x, y - me.y);
    if (d > Z.far) { if (how === 2) return null; continue; }   // (never a point further than BOTULICA.far b off: past that, the old search)
    if (d <= v * (t - age) * 1.15 || how === 2) return [x, y, t]; }   // (his street's end: it waits for him there)
  return null; }
function botUlicaGo(P, S, f, T, turn = 0) {   // where foe memory f is T steps on: along his street from level 3 up (ULICA), else straight on
  if (!BOTULICA.on || !(S.ch.lvl >= BOTULICA.lvl)) return [f.x + f.vx * T, f.y + f.vy * T]; const q = botUlicaWalk(P.map, f.x, f.y, f.vx, f.vy, T, turn); return [q[0], q[1]]; }
function botUlicaChase(P, S, F, out) {   // Chase, level 3 up → the point to run to (the cut-off), or true when it waits at the exit this step, or null
  const f = F.f, age = P.c - f.c; let K = S.ucut;   // (S.ucut: [his step, his id, x, y, his step there] — once a loss, plain JSON)
  if (!K || K[0] !== f.c || K[1] !== F.id) { const q = botUlicaCut(P, S, f, age); K = S.ucut = [f.c, F.id, q ? q[0] : null, q ? q[1] : 0, q ? q[2] : 0]; }
  if (K[2] == null) return null; const me = P.me, d = Math.hypot(K[2] - me.x, K[3] - me.y);
  if (d > BOTULICA.at) return [K[2], K[3]]; if (age > K[4] + BOTULICA.wait) return null;   // (there and he has not come: the old search)
  const [bx, by] = botUlicaWalk(P.map, f.x, f.y, f.vx, f.vy, Math.max(0, K[4] - 12));   // (it waits facing the way he comes along his street)
  out.throttle = 0; out.back = 0; out.sprint = 0; out.steer = botSteerTo(P.map.rules, me.h, me.turnT, botBear(bx - me.x, by - me.y), 3); return true; }
