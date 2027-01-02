// @furki rank=1352 core
// @furki export=RAGSIM,RAGLINK,ragBorn,ragZoo,stepRagsim,ragPieces,ragMedNear,ragMedPicked,ragMedLeft,ragMedT
// @furki switch=RAGDOLL url=ragdoll default=on z=Z303 d=D400 v=v245 — RAGDOLL=0: the dead lie as v243 — no puppet (the body where it fell), no bump
// @furki switch=RAGDOLL — under a wheel, no drag, no torn limbs, no kicked head, the paramedics as v243; the traces are v243's to the byte
// @furki phase=stepRagsim | F8 pojazdy a ludzie | oba | Z303 (D400–D403): kukiełki zabitych — Verlet, więzy, zawiasy, rozerwanie, próg pod kołem, wleczenie, kopnięta głowa
// furki — R2 + R3 of docs/design/ragdoll.md (Z303, Michał 19.12: „model rag doll … ciała zachowywały się jak kukiełki … przejechany … jak próg
// zwalniający w mini wersji … wlekło przed lub za samochodem … kończyny na zawiasach … rozerwanie … głową ludzika można by grać w piłkę …
// sanitariusze … zbierać wszystkie części ciała”; D400–D403, OWN). The one killed (collide.js kill → ragBorn) and a farm animal dead (animals_gore.js
// zooDie → ragZoo) get a puppet: 7 point masses — pelvis 0, chest 1, head 2, two hands 3 4 (a quadruped: its forelegs), two feet 5 6 — joined by
// 6 distance links (RAGLINK: torso, neck, two arms, two legs), integrated by Verlet (Jakobsen 2001: no velocities, 3 fixed passes of the links
// in a fixed order) with a height z (thrown up, falling back with g). Hinges: the neck within ±50° of the spine, a leg within ±60° of it (the
// point put back on the cone's edge, no trigonometry). Tearing (gore): a link whose correction in one step is over its tear (a yank) or whose
// wear (wheels over it, the drag) is over its hp breaks — the piece cut off is a part of its own (a head, an arm, a leg, the top half) with an
// entry of its own in W.bodies (kind 'bit', .part): the paramedics collect it, the sweeper sweeps it, the network tells it. A run-over at
// GORE.split and more is the two halves gore laid (the torso torn at once) and a limb or the head off by chance (h32); a blast flings and tears.
// Cars: a point under a wheel is a small speed bump — the car loses RAGSIM.lose of its speed a wheel (× the body's weight: a cow is a big bump),
// the body is pushed and worn; the front of a moving car shoves a body before it (now and then it slips under); a wheel may snag it — then it
// is dragged under the car (a blood smear every 3 steps) till the car slows, 60 steps, or it comes loose by chance. A walking player kicks a
// head or a loose part like a ball (a corpse he walks into flops). Budget: within LIFE ring r0 of a player a puppet wakes (at most `act`
// awake, the nearest), past r1 it sleeps — still, a decal; one still for `nap` steps sleeps too. Draws: h32(RND.RAGSIM) only — never W.R /
// W.pR / W.xR (gore's xR draws unchanged). The guest: ragnet.js (key rg), the drawing: view_ragsim.js.
LIFE.pool({ id: 'kukly', ring: [24, 32], budget: { act: 16, keep: 80 }, z: 'Z303', step: 'ragsim.js: stepRagsim (ragAwake)' });
Object.assign(RND, { RAGSIM: 61 });   // (rnd.js: each purpose its own stream)
const RAGSIM = { on: CITYSW('ragdoll', typeof FURKI_RAGDOLL !== 'undefined' ? FURKI_RAGDOLL : true), it: 3, g: 0.011, fg: 0.8, fa: 0.985, still: 0.002, nap: 12, wall: 0.004,
  act: LIFE.P.kukly.budget.act, ring: LIFE.P.kukly.ring,
  len: [0.12, 0.075, 0.12, 0.12, 0.15, 0.15], tear: [0.24, 0.1, 0.12, 0.12, 0.14, 0.14], hp: [4, 1.1, 1, 1, 1.3, 1.3],   // (per link: b, |Δ| b a step, wear)
  cone: { neck: 0.643, leg: 0.5 },   // (cos 50°, cos 60°)
  tearU: 0.15, tearK: 3.5, tearMax: 0.85, blastP: 0.65, blastR: 3, blastV: 0.16,
  lose: 0.012, bwGap: 12, ww: 0.045, pr: [0.07, 0.07, 0.04, 0.035, 0.035, 0.035, 0.035], belly: 0.12, side: 0.05, crush: 0.42, bumpZ: 0.12, snag: 0.3, shoveN: [3, 14], shove: 0.1, wearE: 0.02,
  drag: { v: 0.045, off: 0.02, max: 60, free: 1 / 120, trail: 3, wear: 0.02, w: 0.06 },
  kick: { r: 0.13, v: 0.17, up: 0.05, cool: 6, body: 0.35 },
  med: { r: 10, home: 520, max: 700 } };
const RAGLINK = [[0, 1], [1, 2], [1, 3], [1, 4], [0, 5], [0, 6]], RAGPART = ['top', 'head', 'arm', 'arm', 'leg', 'leg'];
const RLA = RAGLINK.map((k) => k[0]), RLB = RAGLINK.map((k) => k[1]);   // (the links' ends, flat: ragMove's passes)
const RAGKICK = new WeakMap();   // (a player's foot → where it was last step: how fast he walks into a head)
const RAGBLAST = new WeakSet();   // (the blasts already felt)
const ragR = (W, R, ...k) => u01(h32(RND.RAGSIM, W.seed | 0, R.id, ...k));
function ragNew(W, o) {   // a puppet lying along heading h (degrees: the chest ahead of the pelvis) at (x, y), scale s, weight m
  const R = { id: (W.ragN = (W.ragN || 0) + 1), k: o.k, s: o.s, m: o.m, col: o.col, p: o.p || null, a: o.a || null, b: null, ent: new Array(7).fill(null),
    x: new Float64Array(7), y: new Float64Array(7), z: new Float64Array(7), px: new Float64Array(7), py: new Float64Array(7), pz: new Float64Array(7),
    L: RAGSIM.len.map((l) => l * o.s), mask: 63, gone: 0, dmg: new Float64Array(6), nap: 0, zz: false, hk: null, x0: o.x, y0: o.y, n: 1, got: 0, kc: 0, t0: W.cycle,
    sv: null, bw: null, torn: null, goal: 0, ax: 0, ay: 0, am: null };   // (every field from birth: one shape for every puppet — the step's loops stay fast)
  const a = o.h * D2R, f = [Math.sin(a), Math.cos(a)], r = [Math.cos(a), -Math.sin(a)], L = R.L;
  const b0 = o.a ? -L[0] / 2 : 0, j = o.a ? 0 : 0.02 * o.s;   // (an animal: its centre between pelvis and chest, every link at its length — it lies still)
  const at = [[b0, 0], [b0 + L[0], 0], [b0 + L[0] + L[1], 0], [b0 + L[0] - L[2] * 0.3, -L[2] * 0.954], [b0 + L[0] - L[2] * 0.3, L[2] * 0.954],
    [b0 - L[4] * 0.97, -L[4] * 0.243], [b0 - L[4] * 0.97, L[4] * 0.243]];
  for (let i = 0; i < 7; i++) { const u = at[i][0] + (ragR(W, R, i, 1) - 0.5) * j, v = at[i][1] + (ragR(W, R, i, 2) - 0.5) * j;
    R.x[i] = R.px[i] = o.x + f[0] * u + r[0] * v; R.y[i] = R.py[i] = o.y + f[1] * u + r[1] * v; }
  (W.rags || (W.rags = [])).push(R); return R; }
function ragPush(R, i, vx, vy, vz) { R.px[i] = R.x[i] - vx; R.py[i] = R.y[i] - vy; R.pz[i] = R.z[i] - vz; }   // (point i now moves so)
function ragPieces(R) {   // the pieces: for each point the smallest point of its piece (links intact, both ends there)
  const c = [0, 1, 2, 3, 4, 5, 6]; for (let k = 0; k < 3; k++) RAGLINK.forEach(([a, b], l) => { if (R.mask >> l & 1) { const m = Math.min(c[a], c[b]); c[a] = c[b] = m; } });
  return c; }
function ragEntry(W, R, i, piece) {   // a new piece of the body: its own entry in W.bodies (a part the paramedics collect, the network tells)
  const e = { x: R.x[i], y: R.y[i], h: 0, col: R.col, kind: 'bit', t0: W.cycle, part: piece, pup: R }; W.bodies.push(e); R.n++;
  while (W.bodies.length > GORE.keep) W.bodies.shift(); return e; }
function ragTear(W, R, l, why) {   // link l breaks: the piece cut off gets an entry (not for an animal: its corpse is one thing)
  if (!(R.mask >> l & 1)) return; R.mask &= ~(1 << l); R.zz = false; R.nap = 0; (R.torn || (R.torn = [])).push([l, W.cycle, why || 'hit']); if (!R.b) return;
  const c = ragPieces(R), [a, b] = RAGLINK[l], ch = c[a] === c[b] ? -1 : c[b] === c[0] ? a : b; if (ch < 0) return;   // (still joined round the other way: none)
  const root = c[ch], e = ragEntry(W, R, root, RAGPART[l]); for (let i = 0; i < 7; i++) if (c[i] === root) R.ent[i] = e;
  W.smears.push({ x0: R.x[a], y0: R.y[a], x1: R.x[b], y1: R.y[b], w: 0.05 + 0.03 * R.s, rag: 1 }); if (W.smears.length > GORE.smears) W.smears.shift();
  if (why && R.p && W.players.some((P) => !P.dead && Math.hypot(posOf(W, P).x - R.x[0], posOf(W, P).y - R.y[0]) < 6))
    event(W, 'kill', `${{ head: 'głowa', arm: 'ręka', leg: 'noga', top: 'pół trupa' }[RAGPART[l]]} ${why}`); }
function ragBorn(W, p, V, st) {   // collide.js kill, after gore: the puppet on the entries gore laid (1, or the 2 halves of a fast run-over)
  const run = !!(st && st.run && st.u >= GORE.split), n = run ? 2 : 1, E = W.bodies.slice(-n); if (E.length < n || E.some((e) => e.pup)) return null;
  const h = run ? E[1].h - 25 : E[0].h, R = ragNew(W, { k: 'ped', s: 1, m: 1, col: E[n - 1].col, p, x: E[0].x, y: E[0].y, h });
  R.b = E[0]; R.ent.fill(E[0]); for (const e of E) e.pup = R;
  const vs = V && V.st, [vx, vy] = vs && Number.isFinite(vs.v) && Number.isFinite(vs.phi) ? velOf(vs) : [0, 0];   // (a bullet's, a scene's 'car' is a heading only:
  // police.js, base_army.js, scenes.js — no speed, no NaN)
  const u = Math.hypot(vx, vy), lag = [0.9, 0.7, 0.5, 0.6, 0.6, 1, 1];   // (the legs take the bumper, the head lags)
  if (run) { R.mask &= ~1; R.n = 2; for (const i of [1, 2, 3, 4]) R.ent[i] = E[1]; const dx = E[1].x - E[0].x, dy = E[1].y - E[0].y;
    for (const i of [1, 2, 3, 4]) { R.x[i] += dx; R.y[i] += dy; R.px[i] += dx; R.py[i] += dy; } }
  for (let i = 0; i < 7; i++) { const q = i > 2 ? (ragR(W, R, i, 15) - 0.5) * 0.5 * u : 0;   // (the limbs fling out sideways)
    ragPush(R, i, vx * lag[i] * (1 + (ragR(W, R, i, 3) - 0.5) * 0.3) + vy * q, vy * lag[i] * (1 + (ragR(W, R, i, 4) - 0.5) * 0.3) - vx * q, u > 0.06 ? Math.min(0.09, u * 0.35) : 0); }
  if (st && st.burst) { const [bx, by] = st.burst; let dx = R.x[0] - bx, dy = R.y[0] - by; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
    for (let i = 0; i < 7; i++) { const s = RAGSIM.blastV * (0.6 + ragR(W, R, i, 5) * 0.8), q = (ragR(W, R, i, 6) - 0.5) * 0.9;
      ragPush(R, i, (dx + dy * q) * s, (dy - dx * q) * s, 0.06 + ragR(W, R, i, 7) * 0.05); }
    for (let l = 1; l < 6; l++) if (ragR(W, R, l, 8) < (st.tear ?? RAGSIM.blastP)) ragTear(W, R, l, st.sawn ? 'odcięta piłą' : st.why || null); }   // (M2: the chainsaw's own; Z489: a signature's)
  else if (u >= RAGSIM.tearU) { const pr = Math.min(RAGSIM.tearMax, (u - RAGSIM.tearU) * RAGSIM.tearK + 0.15);
    for (let l = 1; l < 6; l++) if (ragR(W, R, l, 8) < pr) ragTear(W, R, l, null); }
  return R; }
function ragZoo(W, a, style, h) {   // animals_gore.js zooDie: a farm animal's corpse as a puppet (the corpse drawn where its pelvis–chest lie)
  if (!a || a.pup || typeof ZK === 'undefined' || !ZK[a.k]) return null; const K = (typeof AGORE !== 'undefined' && AGORE.K[a.k]) || {}, s = ZK[a.k].r / RULE.pedR;
  const R = ragNew(W, { k: a.k, s, m: K.m || (s > 1 ? 0.6 : 0.25), col: a.col || 'p1', a, x: a.x, y: a.y, h: a.h || 0 }); a.pup = R;
  R.ax = a.x; R.ay = a.y; R.am = [(R.x[0] + R.x[1]) / 2, (R.y[0] + R.y[1]) / 2, a.h || 0];   // (where it fell: a.x stays to the bit until the puppet moves)
  if (style === 'run') { const hh = (h ?? a.h ?? 0) * D2R, v = 0.09 / Math.sqrt(Math.max(1, R.m));   // (run over: flung — a cow less than a hen; a plain death,
    // a shot, a blast lie where they fell — the blast's parts are animals_gore's drawing)
    for (let i = 0; i < 7; i++) ragPush(R, i, Math.sin(hh) * v * (0.7 + ragR(W, R, i, 3) * 0.5), Math.cos(hh) * v * (0.7 + ragR(W, R, i, 4) * 0.5), 0.05); }
  return R; }
// ---- the step ----
function ragAwake(W) {   // the budget: awake only within r0 of a player (past r1 asleep), at most `act` of them, the nearest
  const L = [], D = NEAR.d(W);   // v248 (D471): NEAR.of's distance with the players' places once a step (near.js; was ragNearD here, v247 D460)
  for (const R of W.rags) { if (R.zz) continue; const d = D(R.x[0], R.y[0]); if (d > RAGSIM.ring[1]) { ragSleep(R); continue; } L.push([d, R]); }
  if (L.length > RAGSIM.act) { L.sort((a, b) => a[0] - b[0] || a[1].id - b[1].id); for (let k = RAGSIM.act; k < L.length; k++) ragSleep(L[k][1]); } }
function ragWake(W, R) { if (!R.zz) return true; if (NEAR.of(W, R.x[0], R.y[0]).d > RAGSIM.ring[0]) return false; R.zz = false; R.nap = 0; return true; }
function ragSleep(R) { R.zz = true; R.hk = null; for (let i = 0; i < 7; i++) { R.px[i] = R.x[i]; R.py[i] = R.y[i]; R.pz[i] = R.z[i] = 0; } ragSync(R); }
function ragSync(R) {   // the body's entries (and the dead person) where its pieces lie: the paramedics walk there, the network tells it
  const seen = new Set(); for (let i = 0; i < 7; i++) { const e = R.ent[i]; if (!e || seen.has(e) || (R.gone >> i & 1)) continue; seen.add(e);
    e.x = Math.round(R.x[i] * 1e3) / 1e3; e.y = Math.round(R.y[i] * 1e3) / 1e3; }
  if (R.p && !(R.gone & 1)) { R.p.x = R.x[0]; R.p.y = R.y[0]; } }
const RAGNL = [], RAGSET = new Set();   // (ragMove: the boxes in a point's own reach, one list reused — D3172)
const RAGSEEN = new WeakMap();   // (a world → its W.bodies as the last prune saw it: unchanged — nothing to prune)
function ragPrune(W) {   // entries gone from the ground (picked, swept, over GORE.keep): their points gone; nothing left — the puppet goes
  const L = W.bodies, o = RAGSEEN.get(W); let zoo = false; for (let k = 0; k < W.rags.length; k++) if (W.rags[k].a) { zoo = true; break; }
  if (!zoo && o && o.L === L && o.n === L.length && o.a === L[0] && o.z === L[L.length - 1] && o.r === W.rags.length) return;
  const B = RAGSET; B.clear(); for (let k = 0; k < L.length; k++) B.add(L[k]);   // (D3172: one set reused, the list kept when nobody goes — the same puppets, same order)
  const keep = (R) => { if (R.a) return W.zoo && W.zoo.list.includes(R.a) && R.a.st === 'dead' && (R.a.pup === R); if (R.live) return true;   // (Z384: hose.js's own)
    let any = false; for (let i = 0; i < 7; i++) { if (R.ent[i] && B.has(R.ent[i])) any = true; else R.gone |= 1 << i; } if (!any) R.hk = null; return any; };
  const G = W.rags; let out = null; for (let k = 0; k < G.length; k++) { if (keep(G[k])) { if (out) out.push(G[k]); } else if (!out) out = G.slice(0, k); }
  if (out) W.rags = out; B.clear();
  RAGSEEN.set(W, { L, n: L.length, a: L[0], z: L[L.length - 1], r: W.rags.length }); }
function ragCars(W) {   // the moving vehicles over and into the puppets: the bump, the shove before the bumper, the snag under a wheel
  if (!W.rags.length) return; let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const R of W.rags) { x0 = Math.min(x0, R.x[0]); x1 = Math.max(x1, R.x[0]); y0 = Math.min(y0, R.y[0]); y1 = Math.max(y1, R.y[0]); }
  for (const V of W.veh) { const st = V.st; if (st.v < 0.005 || V.sinkT != null || V.t.boat || st.x < x0 - 4 || st.x > x1 + 4 || st.y < y0 - 4 || st.y > y1 + 4) continue;
    let o = null; for (const R of W.rags) { if (Math.abs(R.x[0] - st.x) > V.t.L / 2 + 3 || Math.abs(R.y[0] - st.y) > V.t.L / 2 + 3) continue;
      if (MAPCAP.city && apartAt(V, R.x[0], R.y[0], 0)) continue;   // (Z107 / v116, as every car-to-person check: a car up on a flyover is not over the dead below)
      if (!o) o = obb(V); ragCar(W, V, o, R); } } }
function ragCar(W, V, o, R) {   // one vehicle over one puppet
  let sv = 0, vx = 0, vy = 0, wf = 0, wr = 0, hit = 0, cs = false;   // (the car's speed only once a point is under it: most pairs have none)
  for (let i = 0; i < 7; i++) { if (R.gone >> i & 1 || R.z[i] > RAGSIM.bumpZ * R.s) continue; const dx = R.x[i] - o.x, dy = R.y[i] - o.y;
    const lf = dx * o.f[0] + dy * o.f[1], lr = dx * o.r[0] + dy * o.r[1]; if (Math.abs(lr) > o.hw + 0.02 || Math.abs(lf) > o.hl + 0.04) continue;
    if (!cs) { cs = true; sv = signedV(V.st); [vx, vy] = velOf(V.st); wf = V.t.L * KOLA.f; wr = V.t.W * KOLA.s; }
    if (!ragWake(W, R)) return; if (R.hk && R.hk.i === i) continue;
    const nose = sv > 0 ? lf > o.hl - RAGSIM.shove : lf < -o.hl + RAGSIM.shove;
    if (nose && (!R.sv || R.sv.V !== V)) R.sv = { V, n: 0, max: Math.floor(RAGSIM.shoveN[0] + ragR(W, R, W.cycle, 9) * RAGSIM.shoveN[1] * Math.min(3, 0.1 / Math.abs(sv))) };
    if (nose && R.sv.n < R.sv.max) {   // before the bumper: shoved along with the car a while (longer, the slower it goes), then it slips under
      if (R.sv.c !== W.cycle) { R.sv.c = W.cycle; R.sv.n++; }
      const t = (sv > 0 ? o.hl + 0.02 : -o.hl - 0.02) - lf; R.x[i] += o.f[0] * t; R.y[i] += o.f[1] * t; ragPush(R, i, vx * 1.02, vy * 1.02, Math.abs(sv) > 0.12 ? 0.03 : 0); continue; }
    if (nose && R.sv.n === R.sv.max) { R.sv.n++; const q = (ragR(W, R, W.cycle, 14) - 0.5) * 2 * RAGSIM.side;   // (it slips under: tumbles aside — to a wheel)
      for (let j = 0; j < 7; j++) { R.px[j] -= o.r[0] * q; R.py[j] -= o.r[1] * q; } }
    R.px[i] -= (vx - (R.x[i] - R.px[i])) * RAGSIM.belly; R.py[i] -= (vy - (R.y[i] - R.py[i])) * RAGSIM.belly;   // (the car's belly drags it a little)
    const lf0 = lf + sv; for (let w = 0; w < 4; w++) { const fw = WHEELS[w][0] * wf, rw = WHEELS[w][1] * wr;   // a wheel rolled over the point this step
      if ((lf0 - fw) * (lf - fw) > 0 || lf0 === lf || Math.abs(lr - rw) > RAGSIM.ww + RAGSIM.pr[i] * R.s || (hit >> w & 1)) continue; hit |= 1 << w;
      if (!R.bw || R.bw.V !== V || W.cycle - R.bw.c > RAGSIM.bwGap) R.bw = { V, w: 0, c: W.cycle }; R.bw.c = W.cycle;   // (one pass of this car)
      if (i < 2 && !(R.bw.w >> w & 1) && !(R.hk && R.hk.V === V)) { R.bw.w |= 1 << w; V.st.v *= 1 - RAGSIM.lose * R.m; }   // (each wheel once a pass, over the torso:
      const l = i === 0 || i === 1 ? 0 : i - 1; R.dmg[l] += RAGSIM.crush * Math.sqrt(V.t.m || 1) / R.s;   // the mini speed bump; a hand or a foot only crushed)
      ragPush(R, i, vx * 0.35, vy * 0.35, 0); W.sfx.push({ type: 'knock', x: R.x[i], y: R.y[i] }); V.ragBumpC = W.cycle;
      if (W.players.some((P) => !P.foot && P.car === V)) { W.shake = Math.max(W.shake || 0, R.m >= 2 ? 4 : 2); wstrzas(W, R.m >= 2 ? 4 : 2, V); }
      if (R.p && !R.live && !R.hk && !W.rags.some((Q) => Q.hk && Q.hk.V === V) && Math.abs(sv) >= RAGSIM.drag.v && ragR(W, R, W.cycle, i, 10) < RAGSIM.snag) {   // (Z384: not the living)
        R.hk = { V, i, f: lf, r: lr, t: 0 }; V.blood = 1; if (isDriven(W, V)) evDla(W, 'carry', 'trup zaczepił o koło — wleczesz go pod autem', W.players.find((Q) => Q.car === V)); } } } }
function ragDrag(W, R) {   // hooked under a car: the point rides with it, the rest dragged behind; a smear every few steps; loose when the car slows
  const H = R.hk, V = H.V, sv = W.veh.includes(V) ? signedV(V.st) : 0;
  if (!W.veh.includes(V) || Math.abs(sv) < RAGSIM.drag.off || ++H.t > RAGSIM.drag.max || ragR(W, R, W.cycle, 11) < RAGSIM.drag.free || (R.gone >> H.i & 1)) {
    const [vx, vy] = W.veh.includes(V) ? velOf(V.st) : [0, 0]; ragPush(R, H.i, vx * 0.8, vy * 0.8, 0); R.hk = null; return; }
  const a = V.st.heading * D2R, f = [Math.sin(a), Math.cos(a)], r = [Math.cos(a), -Math.sin(a)], i = H.i, ox = R.x[i], oy = R.y[i];
  R.x[i] = V.st.x + f[0] * H.f + r[0] * H.r; R.y[i] = V.st.y + f[1] * H.f + r[1] * H.r; R.z[i] = 0; R.px[i] = ox; R.py[i] = oy; R.pz[i] = 0;
  const l = i === 0 || i === 1 ? 0 : i - 1; R.dmg[l] += RAGSIM.drag.wear * Math.abs(sv) / 0.1;
  if (H.sx == null) { H.sx = R.x[i]; H.sy = R.y[i]; }
  if (H.t % RAGSIM.drag.trail === 0) { W.smears.push({ x0: H.sx, y0: H.sy, x1: R.x[i], y1: R.y[i], w: RAGSIM.drag.w * R.s, rag: 1 }); H.sx = R.x[i]; H.sy = R.y[i];
    if (W.smears.length > GORE.smears) W.smears.shift(); } }
function ragKicks(W) {   // a walking player into a head or a loose part: kicked like a ball; into a corpse: it flops a little
  for (const P of W.players) { const f = P.foot; if (!f || P.dead) continue; let last = RAGKICK.get(f); if (!last) RAGKICK.set(f, last = [f.x, f.y]);
    const mx = f.x - last[0], my = f.y - last[1], sp = Math.hypot(mx, my); last[0] = f.x; last[1] = f.y; if (sp < 0.004 || sp > 0.5) continue;
    for (const R of W.rags) { if (Math.abs(R.x[0] - f.x) > 2.5 || Math.abs(R.y[0] - f.y) > 2.5) continue; const kr = RAGSIM.kick.r * Math.max(1, R.s); let c = null;
      for (let i = 0; i < 7; i++) { if (R.gone >> i & 1 || R.z[i] > 0.1) continue; const dx = R.x[i] - f.x, dy = R.y[i] - f.y;
        if (Math.abs(dx) > kr || Math.abs(dy) > kr || Math.hypot(dx, dy) > kr) continue; if (!c) c = ragPieces(R);   // (the box first; the pieces once a point is in reach —
        // the mask does not change in this loop: the same pieces as before it)
        const solo = c.filter((q) => q === c[i]).length === 1; if (!ragWake(W, R)) break;
        if (solo && R.p) { if (W.cycle - R.kc < RAGSIM.kick.cool) continue; R.kc = W.cycle; const s = RAGSIM.kick.v * Math.min(1.4, 0.6 + sp / 0.08);
          ragPush(R, i, mx / sp * s + dx * 0.2, my / sp * s + dy * 0.2, RAGSIM.kick.up); W.sfx.push({ type: 'knock', x: R.x[i], y: R.y[i] });
          if (i === 2) { R.goal = (R.goal || 0) + 1; if (R.goal === 1) W.popups.push({ x: R.x[i], y: R.y[i], txt: 'GŁÓWKA!', t: 30 }); event(W, 'kill', 'kopnąłeś głowę jak piłkę', P.id); } }
        else ragPush(R, i, mx * RAGSIM.kick.body, my * RAGSIM.kick.body, 0); } } } }
function ragBlasts(W) {   // a fresh blast (a rocket's, a car's) flings the puppets round it and tears them
  for (const B of W.blasts || []) { if (RAGBLAST.has(B)) continue; RAGBLAST.add(B);
    for (const R of W.rags) { if (R.t0 >= W.cycle - 1) continue; const d0 = Math.hypot(R.x[0] - B.x, R.y[0] - B.y); if (d0 > RAGSIM.blastR || !ragWake(W, R)) continue;
      const k = 1 - d0 / RAGSIM.blastR;
      for (let i = 0; i < 7; i++) { const dx = R.x[i] - B.x, dy = R.y[i] - B.y, d = Math.hypot(dx, dy) || 1, s = RAGSIM.blastV * k * (0.7 + ragR(W, R, W.cycle, i, 12) * 0.6) / Math.sqrt(R.m);
        ragPush(R, i, dx / d * s, dy / d * s, 0.07 * k); }
      if (R.b) for (let l = 1; l < 6; l++) if (ragR(W, R, W.cycle, l, 13) < RAGSIM.blastP * k) ragTear(W, R, l, 'urwana wybuchem'); } } }
function ragMove(W, R) {   // one Verlet step: inertia and friction (ground / air), g, the links 3 passes, the hinges, the walls; tearing; asleep when still
  const gone = R.gone; let m = 0;   // (R.gone does not change within a step's move)
  for (let i = 0; i < 7; i++) { if (gone >> i & 1) continue; const fr = R.z[i] > 0.01 ? RAGSIM.fa : RAGSIM.fg, vx = (R.x[i] - R.px[i]) * fr, vy = (R.y[i] - R.py[i]) * fr;
    let vz = R.z[i] - R.pz[i] - RAGSIM.g; R.px[i] = R.x[i]; R.py[i] = R.y[i]; R.pz[i] = R.z[i]; R.x[i] += vx; R.y[i] += vy; R.z[i] += vz;
    if (R.z[i] < 0) { R.z[i] = 0; R.pz[i] = vz < -0.02 ? 0.25 * vz : 0; vz = 0; } }
  if (R.hk) ragDrag(W, R);
  const pin = R.hk ? R.hk.i : -1;
  for (let it = 0; it < RAGSIM.it; it++) for (let l = 0; l < 6; l++) { if (!(R.mask >> l & 1)) continue; const a = RLA[l], b = RLB[l]; if (gone >> a & 1 || gone >> b & 1) continue;
    const dx = R.x[b] - R.x[a], dy = R.y[b] - R.y[a], dz = R.z[b] - R.z[a], d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-9, e = d - R.L[l];
    if (it === 0 && R.b) { const ae = Math.abs(e), yank = ae > RAGSIM.tear[l] * R.s; if (ae > RAGSIM.wearE * R.s && a !== pin && b !== pin) R.dmg[l] += (ae - RAGSIM.wearE * R.s) * 2 / R.s;
      if (yank || R.dmg[l] > RAGSIM.hp[l]) { ragTear(W, R, l, yank ? 'wyrwana' : R.hk ? 'urwana pod autem' : 'oderwana'); continue; } }
    const wa = a === pin ? 0 : b === pin ? 1 : 0.5, wb = 1 - wa, k = e / d;
    R.x[a] += dx * k * wa; R.y[a] += dy * k * wa; R.z[a] += dz * k * wa; R.x[b] -= dx * k * wb; R.y[b] -= dy * k * wb; R.z[b] -= dz * k * wb; }
  ragCones(R); let FN = null, FW = false;   // v247 (D460): the boxes near the whole puppet, asked once (grid.js fixedNear) — not once a moving point
  for (let i = 0; i < 7; i++) { if (gone >> i & 1) continue; if (R.z[i] < 0) R.z[i] = 0;
    if (R.z[i] < 0.3 && i !== pin && Math.abs(R.x[i] - R.px[i]) + Math.abs(R.y[i] - R.py[i]) > RAGSIM.wall) { if (!FN) { FN = ragFixed(R, gone, 0.03); FW = ragTouch(R, gone, FN); }
      if (FW) { const px = R.x[i], py = R.y[i], NL = RAGNL; NL.length = 0;
        for (let k = 0; k < FN.length; k++) { const F = FN[k]; if (F.x1 >= px - 1.03 && F.x0 <= px + 1.03 && F.y1 >= py - 1.03 && F.y0 <= py + 1.03) NL.push(F); }   // (the boxes in its own reach)
      const [qx, qy] = pushOutList(NL, px, py, 0.03, 1) || pushOutList(FIXED, px, py, 0.03, 0); if (qx !== R.x[i] || qy !== R.y[i]) { R.x[i] = qx; R.y[i] = qy; R.px[i] = qx; R.py[i] = qy; } } }
    m = Math.max(m, Math.abs(R.x[i] - R.px[i]) + Math.abs(R.y[i] - R.py[i]) + Math.abs(R.z[i] - R.pz[i])); }
  if (R.a) { const mx = (R.x[0] + R.x[1]) / 2 - R.am[0], my = (R.y[0] + R.y[1]) / 2 - R.am[1];   // (the animal's corpse with its puppet — moved at all)
    if (Math.abs(mx) + Math.abs(my) > 1e-6) { R.a.x = R.ax + mx; R.a.y = R.ay + my; R.a.px = R.a.x; R.a.py = R.a.y; R.a.h = wrap(Math.atan2(R.x[1] - R.x[0], R.y[1] - R.y[0]) / D2R); } }
  if (!R.hk && m < RAGSIM.still) { if (++R.nap >= RAGSIM.nap) ragSleep(R); } else R.nap = 0; }
function ragFixed(R, gone, r) {   // the fixed boxes that may touch any point of R within r + 1 b, in FIXED's order; each point then keeps those touching its own
  // square of r + 1 b — every box pushOutFixed's near list could push it out of (grid.js gives cells: a superset of those), in the same order; one it leaves out lies
  // over r + 1 b off the point in x or y, out of reach while a push keeps it within 1 b (sim.js pushOutList, AI-F1; past that: all of FIXED) — the same pushes
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; for (let i = 0; i < 7; i++) { if (gone >> i & 1) continue;
    x0 = Math.min(x0, R.x[i]); x1 = Math.max(x1, R.x[i]); y0 = Math.min(y0, R.y[i]); y1 = Math.max(y1, R.y[i]); }
  return fixedNear(x0 - r - 1, y0 - r - 1, x1 + r + 1, y1 + r + 1); }
function ragTouch(R, gone, FN) {   // D3172: may any point touch a box of FN now? — none within 0.031 b of the puppet's box (pushOutList's reach 0.03 + 1e-6): no push
  // for any point (each stays within that box till its own turn), pushOutList would hand every one back where it is
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; for (let i = 0; i < 7; i++) { if (gone >> i & 1) continue;
    x0 = Math.min(x0, R.x[i]); x1 = Math.max(x1, R.x[i]); y0 = Math.min(y0, R.y[i]); y1 = Math.max(y1, R.y[i]); }
  for (let k = 0; k < FN.length; k++) { const F = FN[k]; if (F.x1 >= x0 - 0.031 && F.x0 <= x1 + 0.031 && F.y1 >= y0 - 0.031 && F.y0 <= y1 + 0.031) return true; }
  return false; }
function ragCone(R, base, i, ax, ay, c) {   // point i onto the cone's edge round axis (ax, ay) from point base (ragCones; v283rag D3172: no closure a call)
  const dx = R.x[i] - R.x[base], dy = R.y[i] - R.y[base], d = Math.sqrt(dx * dx + dy * dy); if (d < 1e-6) return;
  const dot = (dx * ax + dy * ay) / d; if (dot >= c) return; const sd = dx * ay - dy * ax < 0 ? -1 : 1, s = Math.sqrt(1 - c * c);
  const nx = ax * c + sd * ay * s, ny = ay * c - sd * ax * s; R.x[i] = R.x[base] + nx * d; R.y[i] = R.y[base] + ny * d; }
function ragCones(R) {   // the hinges: the head within ±50° of the spine, a leg within ±60° of the spine's line down (2-D, no trigonometry)
  if (!(R.mask & 1) || R.gone & 3) return; const ux = R.x[1] - R.x[0], uy = R.y[1] - R.y[0], u = Math.sqrt(ux * ux + uy * uy); if (u < 1e-6) return;
  if (R.mask >> 1 & 1 && !(R.gone >> 2 & 1)) ragCone(R, 1, 2, ux / u, uy / u, RAGSIM.cone.neck);
  if (R.mask >> 4 & 1 && !(R.gone >> 5 & 1)) ragCone(R, 0, 5, -ux / u, -uy / u, RAGSIM.cone.leg);
  if (R.mask >> 5 & 1 && !(R.gone >> 6 & 1)) ragCone(R, 0, 6, -ux / u, -uy / u, RAGSIM.cone.leg); }
function stepRagsim(W) {   // sim.js tick, after stepCarried: the puppets of the dead
  if (!W.rags || !W.rags.length) return; ragPrune(W); if (!W.rags.length) return;
  ragBlasts(W); ragCars(W); ragKicks(W); ragAwake(W);
  for (const R of W.rags) if (!R.zz && !(R.live && R.t0 === W.cycle)) ragMove(W, R); }   // (v272fix, D1518: a person flung this step — reakcja.js reagFling — is
// drawn first where he was flung from, the flight from the next step: a rider hit off his bike at 0.54 b/c was first seen 1.35 b from it — z162_popin)
// ---- the paramedics (crews.js MEDIC): every part of a body they started on, the body's parts counted ----
const ragMedNear = (b, c) => !!(b.pup && b.pup.p && Math.hypot(b.pup.x0 - c.x, b.pup.y0 - c.y) < MEDIC.r && Math.hypot(b.x - c.x, b.y - c.y) < RAGSIM.med.r);   // (one of
// the called-for dead, wherever its part flew)
function ragMedPicked(W, M, gone) {   // crews.js medicPick: the entries gone on the stretcher — the bodies count their parts; a whole one: KOMPLET
  for (const e of gone) { const R = e.pup; if (!R || !R.p) continue; R.got++; if (R.got === R.n && R.n > 1) {
    W.popups.push({ x: e.x, y: e.y, txt: `KOMPLET ${R.n}/${R.n}`, t: 40 }); event(W, 'door', `sanitariusze zebrali wszystkie ${R.n} części jednego nieboszczyka`); } } }
const ragMedLeft = (W, c) => { const L = W.bodies;   // (D3172: a plain loop, W.bodies.some's answer)
  for (let k = 0; k < L.length; k++) { const b = L[k]; if (b.pup && b.pup.got > 0 && b.pup.got < b.pup.n && ragMedNear(b, c)) return true; } return false; };   // (a body begun, parts still lying)
const ragMedT = (W, c, T, X) => (RAGSIM.on && ragMedLeft(W, c) ? X : T);   // (the job's limit: longer while a begun body has parts lying)
