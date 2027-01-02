// @furki rank=910 core
// @furki export=DRAG,stepDrag,dragControl,dragGeo,dragFront,dragStaged,dragFrame,dragApply,dragClass
// furki — Z278 (Michał 18.12 21:13: „Może dałoby się wykorzystać pas lotniska do wyścigów na proste??? Ultrathink to chyba dobry pomysł.”; D220,
// OWN): drag races on the old airfield's runway (map_zatoka_a.js `airfield.drag`; airfield.js calls stepDrag while a player is near). Two lanes
// on the runway's west end, a start line, a light tree between the lanes, a finish line `dist` b on (80 b: a quarter mile in the game's scale —
// the B car ~9.6 s, the sports A ~6.7 s, the slow C ~12.6 s, then a long runway to brake on). Stop your car in a lane at the line (its nose within
// the stage window, standing, pointing down the strip) for a second: when the other lane is free a local racer pulls up in it — a car of your
// car's class (the town's tiers: A, B/D, C), his reaction and a slight wobble drawn from RND.DRAG for that race; when another player stands in the
// other lane, you race him (the host runs the start; the guests see the same tree and times: town.mjs dr, replicate.mjs). The tree: the stage
// lamps, three ambers half a second apart, green; leaving the line before green — red, the race lost. Timing as the strips do: reaction (green →
// your nose over the start line), elapsed (start line → finish line), the trap speed at the finish (km/h as the speedometer: b/step × 300),
// all from the exact crossing within the step. The first nose over the finish without a red wins. A session board of the best times per car.
// The racer drives straight at full throttle down his lane, his own controller (dragControl: no town traffic rule, no lane of the town's net)
// and leaves when nobody is near. Draws: h32(RND.DRAG, seed, race, i) only.
const DRAG = { lane: 0.7, win: [-1, -0.02], stopV: 0.012, stageT: 23,
  tree: [23, 35, 47, 59], back: 11, roll: 0.085, cool: 160, show: 276, max: 23 * 25, wait: 460, kmh: 300, out: 2.4, best: 6, rt: [5, 12], jump: 0.07 };
Object.assign(RND, { DRAG: 41 });   // (rnd.js: each purpose its own stream; WIND 42, MEET 43 — airfield.js)
const DRAGNAMES = ['Mirek', 'Kazik', 'Zbyszek', 'Heniek', 'Jola', 'Grażyna', 'Waldek', 'Rysiek'];
const dragGeo = () => { const A = CITY.airfield.drag; return { lanes: A.lanes, x0: A.start, x1: A.start + A.dist, dist: A.dist, tree: A.tree }; };
const dragFront = (V) => V.st.x + Math.sin(V.st.heading * D2R) * V.t.L / 2;
const dragIn = (V, y) => Math.abs(V.st.y - y) < DRAG.lane && Math.abs(wrap(V.st.heading - 90)) < 25;   // in that lane, pointing down the strip
function dragStaged(V, y) { const G = dragGeo(), f = dragFront(V); return dragIn(V, y) && f > G.x0 + DRAG.win[0] && f < G.x0 + DRAG.win[1] && Math.abs(V.st.v) < DRAG.stopV; }
const dragLane = () => ({ pid: null, car: null, npc: false, stg: 0, f0: null, out: -1, fin: -1, v: 0, red: false, dnf: false, who: '' });
const dragClass = (id) => (id === 'A' || id === 'TANK' ? 'A' : ['C', 'VAN', 'AMB', 'ICE', 'FORK', 'ROLLER', 'TRACTOR', 'COMBINE', 'BUS', 'FIRE'].includes(id) ? 'C' : 'B');
function stepDrag(W) {   // airfield.js stepAirfield: the strip's state machine (host only — a guest takes the host's: dragApply)
  const G = dragGeo(), c = W.cycle;
  const D = W.drag || (W.drag = { n: 0, ph: 'idle', c: c - DRAG.cool, g: -1, L: [dragLane(), dragLane()], res: null, best: [], log: [], wait: 0 });
  if (D.ph === 'idle') {
    if (c % 23 === 0) vehRemove(W, W.veh.filter((V) => V.drag && !(V.drag.n === D.n && c - D.c < DRAG.cool)   // (an old race's racer, nobody near: gone home)
      && !W.players.some((P) => Math.hypot(posOf(W, P).x - V.st.x, posOf(W, P).y - V.st.y) < 16)), 'drag');
    if (c - D.c < DRAG.cool) return;
    G.lanes.forEach((y, k) => { const L = D.L[k], P = W.players.find((Q) => Q.car && !Q.foot && !Q.dead && dragStaged(Q.car, y));
      if (P && L.pid === P.id) L.stg++; else Object.assign(L, dragLane(), P ? { pid: P.id, car: P.car, stg: 1 } : {}); });
    const ready = D.L.map((L) => L.pid != null && L.stg >= DRAG.stageT); if (!ready[0] && !ready[1]) return;
    D.wait = dusterRunway(W.seed, c, c + DRAG.max + DRAG.wait, W.dayOff || 0) && !(SAMOL.on && samolotIn(W)) ? 1 : 0; if (D.wait) return;   // (Z512: a plane driven off — no flight)   // (the plane on the runway soon: nobody starts)
    if (ready[0] && ready[1]) { D.n++; dragGo(W, D, 'tree'); return; }
    const k = ready[0] ? 1 : 0, y = G.lanes[k], near = W.veh.some((V) => Math.abs(V.st.y - y) < 1.5 && V.st.x > G.x0 - 16 && V.st.x < G.x0 + 3);
    if (near) return;   // (someone else in the other lane, or coming: no racer called)
    D.n++; dragCall(W, D, k, D.L[1 - k].car); dragGo(W, D, 'call'); return; }
  const lanes = D.L.filter((L) => L.car); if (D.ph === 'tree' && c >= D.g) D.ph = 'run';
  if (D.ph === 'call') { const N = D.L.find((L) => L.npc), H = D.L.find((L) => !L.npc && L.car);
    if (!H || !W.veh.includes(N.car) || (!dragStaged(H.car, G.lanes[D.L.indexOf(H)]) && c - D.c > 46) || c - D.c > DRAG.wait) { dragEnd(W, D, 'call'); return; }
    if (dragStaged(N.car, G.lanes[D.L.indexOf(N)])) dragGo(W, D, 'tree'); return; }
  for (const L of lanes) { const V = L.car, f = dragFront(V), f0 = L.f0 == null ? f : L.f0; L.f0 = f; if (L.red || L.dnf || L.fin >= 0) continue;
    const y = G.lanes[D.L.indexOf(L)]; if (!W.veh.includes(V) || V.state === 'wreck' || Math.abs(V.st.y - y) > DRAG.out || Math.abs(wrap(V.st.heading - 90)) > 70) { L.dnf = true; continue; }
    const cross = (x) => (f0 <= x && f > x ? c - 1 + (x - f0) / Math.max(1e-9, f - f0) : -1);   // (the step's exact moment its nose crossed x)
    if (L.out < 0) { const t = cross(G.x0); if (t >= 0) { L.out = t; if (D.ph === 'tree' || t < D.g) L.red = true; } }
    if (L.out >= 0 && !L.red) { const t = cross(G.x1); if (t >= 0) { L.fin = t; L.v = Math.round(V.st.v * DRAG.kmh); } } }
  if (D.ph === 'tree' && lanes.some((L) => !L.npc && !L.red && !dragIn(L.car, G.lanes[D.L.indexOf(L)]))) lanes.forEach((L) => { if (!L.npc && !dragIn(L.car, G.lanes[D.L.indexOf(L)])) L.dnf = true; });
  const over = lanes.every((L) => L.red || L.dnf || L.fin >= 0) || c - D.g > DRAG.max;
  if ((D.ph === 'run' || D.ph === 'tree') && over) dragEnd(W, D, 'done');
  if (D.ph === 'done' && c - D.c > DRAG.show) { D.ph = 'idle'; D.c = c; D.L = [dragLane(), dragLane()]; } }
function dragGo(W, D, ph) { D.ph = ph; D.c = W.cycle; if (ph === 'tree') { D.g = W.cycle + DRAG.tree[3]; D.L.forEach((L) => { L.f0 = null; }); } }
function dragCall(W, D, k, rival) {   // a local racer in lane k: a car of the rival's class, from behind the line, rolling up to stage
  const G = dragGeo(), u = (i) => u01(h32(RND.DRAG, W.seed | 0, D.n, i)), cl = dragClass(rival ? rival.id : 'B'), id = cl === 'B' ? (u(0) < 0.5 ? 'B' : 'D') : cl;
  const x = G.x0 - DRAG.back, y = G.lanes[k], jump = u(1) < DRAG.jump, rt = DRAG.rt[0] + Math.floor(u(2) * (DRAG.rt[1] - DRAG.rt[0] + 1));
  const V = { id, t: VT[id], st: { v: 0, heading: 90, phi: 90, delta: 0, yaw: 0, spin: 0, x, y, w: 0 }, dmg: 0, state: 'ok', fireT: 0,
    drag: { k, rt: jump ? -(2 + Math.floor(u(3) * 4)) : rt, wob: u(4) * 6.28, amp: 0.02 + 0.03 * u(5), n: D.n } };   // (no uid: none of the traffic's numbers)
  W.veh.push(V); Object.assign(D.L[k], dragLane(), { car: V, npc: true, who: `${DRAGNAMES[Math.floor(u(6) * DRAGNAMES.length)]} (miejscowy)` }); return V; }
function dragEnd(W, D, why) {   // the race over (or the call given up): its result, the board, the radio's fact
  const c = W.cycle; D.ph = 'done'; D.c = c; if (why === 'call') { D.res = null; D.ph = 'idle'; D.L = [dragLane(), dragLane()]; return; }
  const nk = (id) => (typeof mgNick === 'function' && W.players.some((Q) => Q.id === id) ? mgNick(W, id) : `gracz ${id}`);   // zmpgracz (D972): his name
  const who = (L) => (L.npc ? L.who : W.players.length > 1 ? nk(L.pid) : 'Ty'), sec = (t) => Math.round(t / CPS * 1000) / 1000;
  const R = D.L.map((L) => (L.car ? { who: who(L), pid: L.pid, npc: L.npc, m: L.car.id, red: L.red, dnf: L.dnf || (L.fin < 0 && !L.red),
    rt: L.out >= 0 ? sec(L.out - D.g) : null, et: L.fin >= 0 ? sec(L.fin - L.out) : null, v: L.fin >= 0 ? L.v : null, fin: L.fin } : null));
  const ok = R.filter((r) => r && !r.red && r.fin >= 0), red = R.filter((r) => r && r.red);
  const win = red.length === 1 && R.filter(Boolean).length === 2 ? R.findIndex((r) => r && !r.red) : ok.length ? R.indexOf(ok.reduce((a, b) => (b.fin < a.fin ? b : a))) : -1;
  D.res = { n: D.n, R, win, c };
  for (const r of ok) { const e = D.best.find((q) => q.m === r.m); if (!e || r.et < e.et) { if (e) D.best.splice(D.best.indexOf(e), 1); D.best.push({ m: r.m, et: r.et, v: r.v, who: r.who }); } }
  D.best.sort((a, b) => a.et - b.et); D.best.length = Math.min(D.best.length, DRAG.best);
  if (win >= 0 && !R[win].npc) D.log.push({ n: D.n, c, who: R[win].who, pid: R[win].pid, et: R[win].et, m: R[win].m, vs: R[1 - win] ? R[1 - win].who : '' });
  if (D.log.length > 8) D.log.shift(); }
function dragControl(W, V) {   // sim.js: the local racer — rolls up to the line, waits, full throttle at green + his reaction, holds his lane, brakes at the end
  const Q = V.drag, D = W.drag, G = dragGeo(), y = G.lanes[Q.k], st = V.st, f = dragFront(V), herr = wrap(st.heading - 90);
  const wob = D && D.ph === 'run' ? Q.amp * Math.sin(W.cycle * 0.11 + Q.wob) : 0, steer = clamp(0.35 * (st.y - y) - herr / 24 + wob, -0.25, 0.25);
  const mine = D && D.n === Q.n, L = mine ? D.L[Q.k] : null, STOP = { throttle: 0, brake: 1, steer, back: 0 };
  if (!mine || D.ph === 'idle' || D.ph === 'done' || (L && (L.fin >= 0 || L.dnf))) return STOP;
  if (D.ph === 'call') { const d = G.x0 - 0.3 - f; return d < 0.12 ? STOP : { throttle: st.v < Math.min(DRAG.roll, 0.02 + 0.03 * d) ? 1 : 0, brake: st.v > 0.02 + 0.04 * d ? 1 : 0, steer, back: 0 }; }
  return W.cycle >= D.g + Q.rt ? { throttle: 1, brake: 0, steer, back: 0 } : STOP; }
function dragSleep(W) {   // airfield.js: nobody near the airfield — the racers go home, a race in progress is dropped
  const D = W.drag; vehRemove(W, W.veh.filter((V) => V.drag), 'drag');
  if (D.ph !== 'idle') { D.ph = 'idle'; D.c = W.cycle; D.res = null; D.L = [dragLane(), dragLane()]; } }
function dragLamps(D, k, c) {   // lane k's lamps now: stage, the three ambers, green, red (view_drag.js; the host's and a guest's copy alike)
  const L = D.L[k]; if (!L || (!L.car && !L.nid && L.pid == null)) return null; const T = DRAG.tree, tr = D.ph === 'tree' || D.ph === 'run' || D.ph === 'done';
  return { stage: D.ph === 'call' || tr || (D.ph === 'idle' && L.stg > 0), amb: [0, 1, 2].map((i) => D.ph === 'tree' && c >= D.c + T[i]),
    green: (D.ph === 'run' || D.ph === 'done') && !L.red && c >= D.g && D.g >= 0, red: L.red }; }
// ---- the network game (town.mjs dragFor → the frame's `dr`; replicate.mjs → dragApply): the phase and its clock, the lanes (whose car — the
// player's id or the racer's net id — the times, red, out), the last result, the board
function dragFrame(W, nid) { const D = W.drag; if (!D) return null;
  return [D.n, D.ph, D.c, D.g, D.L.map((L) => [L.pid, L.car ? nid(L.car) : 0, L.npc ? 1 : 0, L.red ? 1 : 0, L.dnf ? 1 : 0, L.out, L.fin, L.who, L.stg > 0 ? 1 : 0]), D.res, D.best, D.wait]; }
function dragApply(W, f) { const [n, ph, c, g, L, res, best, wait] = f;
  W.drag = { n, ph, c, g, L: L.map(([pid, nid, npc, red, dnf, out, fin, who, stg]) => ({ ...dragLane(), pid, nid, npc: !!npc, red: !!red, dnf: !!dnf, out, fin, who, stg })),
    res, best, log: [], wait, guest: true }; }
