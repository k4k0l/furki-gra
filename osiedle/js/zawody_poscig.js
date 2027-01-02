// @furki rank=1366 core
// @furki export=ZPOL,ZPOLHOOK,zpolTrip,zpolRun,zpolOut,zpolCar,zpolRound
// @furki switch=ZPOL url=zpol default=on z=Z370 d=D1275 v=v271 — ZPOL=0: K in a police car gives the foot chase of v270 again (the thief on foot, zawody.js policja)
// furki — Z370 „policja (pościg)” as a car chase (Michał 28.12 22:29, „8. tak”: get into a police car, K — a stolen car with robbers flees through
// the traffic; ram it till it is wrecked or boxed in, the robbers get out and run or fight, you cuff them on foot — the pay; lose it — failed;
// harder each round). D1275–D1284, OWN, to his veto. A ROW of the jobs' table (jobs.js JOBDEFS, run by zawody.js zawKey / zawMine / zawHint /
// zawEnd: the bar, the ring, the arrow, the GPS thread, the pay once on the host), two stages:
//   gon — the getaway car: born on a lane out of everyone's sight ZPOL.spawn b ahead of you, heading away; a traffic car on the rails (traffic.js,
//     its driver ai.flee — omijanie.js's panic) whose trip is one junction at a time, the way that leads furthest from you (zpolTrip, from trips.js
//     newTrip), faster than the town (ZPOL.cruise), through a red light when the box is free (traffic.js targetSpeed), never pulling over for your
//     siren (drivers.js). A knock puts it on physics and back on its lane as any traffic car's. Stopped: its engine dead (ZPOL.kill — it is a stolen
//     junker: ZPOL.weak × the damage, your police car ZPOL.armour of it), a wreck, boxed in (standing ZPOL.boxT s with you within ZPOL.boxR b),
//     its tyres (ZPOLHOOK.tyres — zopony's, a hook only) or its driver pulled out. Lost: farther than ZPOL.lose b for ZPOL.loseT s.
//   zakuj — the robbers out of its doors: each runs (mode 'uciek', zpolRun — slower than your sprint) or comes at you with his fists (brawl.js);
//     cuffed: you on foot by him ZPOL.hold steps (or by him knocked down), or your police car slow and close (the v255 thief's rule). Every free
//     one away (ZPOL.escape b, out of sight) or dead — the job ends: done and paid for the cuffed ones, failed if none.
// Rounds: W.zpolN[player] done chases — faster car, tougher, longer to box in, more robbers, more of them fight (ZPOL.round).
// With no player on this job the town is v270's: no draw of a world stream (h32 only), every hook asks V.zpol / p.zpol first.
const ZPOL = { on: CITYSW('zpol', typeof FURKI_ZPOL !== 'undefined' ? FURKI_ZPOL : true), spawn: [16, 28], ahead: 0.3, far: [14, 42], near: 7, lose: 40, kill: 0.6,
  boxR: 3, boxV: 0.02, hold: 10, grab: 0.45, down: 0.8, escape: 30, spot: 14, armour: 0.5, uid: 6.2e6, pay: [90, 0.5], za: 60, base: 3200, perB: 30,
  round: (r) => ({ cruise: Math.min(0.235, Math.round((0.175 + 0.015 * r) * 1e3) / 1e3),
    weak: Math.max(1.4, Math.round((2.6 - 0.3 * r) * 10) / 10), boxT: Math.min(5, 2.5 + 0.5 * r), n: Math.min(4, 2 + (r >> 1)),
    fight: Math.min(0.8, Math.round((0.25 + 0.15 * r) * 100) / 100), run: Math.min(0.1, Math.round((0.076 + 0.005 * r) * 1e3) / 1e3), loseT: Math.max(4, 8 - r) }) };
const ZPOLHOOK = { tyres: (W, V) => (V && V.opony ? V.opony.k.filter((k) => k > 0).length : 0) };   // zopony (opony.js V.opony): the flat tyres of V — 2 or more
// stop the getaway car ('opony'); v272 wired it (the two branches met: OPONY off — no V.opony, 0)
const zpolR = (W, ...k) => u01(h32(RND.ZAW, W.seed | 0, 1275, ...k.map((v) => Math.round(v * 16))));
const zpolCar = (W, o) => W.veh.find((V) => V.zpol && V.zpol.o === o.id) || null;
const zpolRobbers = (W, o) => W.peds.filter((p) => p.zpol === o.id);
const zpolRound = (W, id) => ((W.zpolN || {})[id] || 0);
KEEP.def('zpol', (W, V) => !!V.zpol, ['recycle', 'left']);   // (veh_keep.js: the getaway car is never recycled out of sight — it is lost by distance, the job's rule)
Object.assign(MODECLASS, { uciek: 3 }); PEDMODE.uciek = (W, p) => zpolRun(W, p);   // (modes.js class 3 — a threat; sim.js stepSpecial with BRON on)
function zpolSpot(W, me) {   // a lane ZPOL.spawn b from you, out of everyone's sight, heading away from you, ahead preferred: { x, y, d, h } or null
  const a = (me.heading || 0) * D2R, f = [Math.sin(a), Math.cos(a)]; let best = null;
  for (const R of CITYRUNS) { if (R.o.slip || R.b - R.a < 8 || Math.abs(R.c - (R.hz ? me.y : me.x)) > ZPOL.spawn[1]) continue; const at = R.hz ? me.x : me.y;
    for (let t = Math.max(R.a + 3, at - ZPOL.spawn[1]); t <= Math.min(R.b - 3, at + ZPOL.spawn[1]); t += 1) { if (FLY.length && flyAt(R.hz ? t : R.c, R.hz ? R.c : t)) continue;
      const s = Math.sign(t - at) || 1, d = R.hz ? (s > 0 ? 'E' : 'W') : (s > 0 ? 'N' : 'S'); if (R.o.cls === 'one' && R.o.dir !== d) continue;   // (heading away along it)
      const [ox, oy] = cityLaneOff(d, R.hz ? t : R.c, R.hz ? R.c : t, 0), x = R.hz ? t : R.c + ox, y = R.hz ? R.c + oy : t, dd = Math.hypot(x - me.x, y - me.y);
      if (dd < ZPOL.spawn[0] || dd > ZPOL.spawn[1] || wetRaw(x, y) || !NEAR.out(W, x, y, 2) || W.veh.some((U) => Math.hypot(U.st.x - x, U.st.y - y) < 2)) continue;
      const sc = ((x - me.x) * f[0] + (y - me.y) * f[1]) / dd + zpolR(W, x, y, W.cycle) * ZPOL.ahead; if (!best || sc > best.s) best = { x, y, d, h: DIRS[d][2], s: sc }; } }
  return best; }
function zpolFind(W, d, V, o) {   // zawody.js zawFind (a row with find): the getaway car, born now → its call (a car, no call of the services) or null
  const P = playerById(W, o.by), s = P && zpolSpot(W, V.st); if (!s) return null; const r = zpolRound(W, o.by), D = ZPOL.round(r);
  const ids = ['B', 'C', 'D'], id = ids[Math.floor(zpolR(W, o.id, s.x) * ids.length) % ids.length];
  const R = { id, t: VT[id], st: { v: D.cruise * 0.8, heading: s.h, phi: s.h, delta: 0, yaw: 0, spin: 0, x: s.x, y: s.y, w: 0 }, dmg: 0, state: 'ok',
    ai: { lane: 0, d: s.d, turn: null, arc: null, wait: 0, hit: 0, cruise: D.cruise, flee: true }, uid: ZPOL.uid + o.id,
    zpol: { o: o.id, by: o.by, r, n: D.n, box: 0, far: 0, rd: 0 } };
  R.ai.taste = cityTaste(W, R); W.veh.push(R); Object.assign(o, { round: r, zabici: 0, uciekli: 0, vd: V.dmg || 0 });
  P.sirenOn = true; W.sfx.push({ type: 'siren' });   // (your siren on: drivers.js stepHorn keeps it)
  return { id: 0, kind: 'ucieczka', x: s.x, y: s.y, ref: R, gen: 1 }; }
function zpolTrip(W, V, i, j, inDir) {   // trips.js newTrip: the getaway car's next junction — the first step of the way to the junction ZPOL.far b off furthest from its
  // chaser (the ways through his place cost more); one step a trip, so every junction it asks again → true (V.ai.trip set) or false (as any car)
  const Z = V.zpol, P = Z && playerById(W, Z.by); if (!P) return false; const me = posOf(W, P), N0 = copNode(i, j); if (!N0) return false;
  let best = null; for (const N of CITYNET.junctions) { const dd = Math.hypot(N.x - N0[0], N.y - N0[1]); if (dd < ZPOL.far[0] || dd > ZPOL.far[1]) continue;
    const sc = Math.hypot(N.x - me.x, N.y - me.y) - 0.4 * dd + zpolR(W, N.x, N.y, Z.o) * 6; if (!best || sc > best.s) best = { N, s: sc }; }
  if (!best) return false;
  const pen = (a, b, dir) => { const q = nbrs(a, b).find((r) => r[2] === dir), M = q && copNode(q[0], q[1]); return M && Math.hypot(M[0] - me.x, M[1] - me.y) < ZPOL.near ? 300 : 0; };
  const path = planRoute(i, j, inDir, best.N.i, best.N.j, V.ai.taste, pen); if (!path || !path.length) return false;
  const s0 = path[0], q = nbrs(s0.i, s0.j).find((r) => r[2] === s0.dir); if (!q) return false;
  V.ai.trip = { to: [q[0], q[1]], path: [s0], t0: W.cycle, from: [i, j], via: [], svc: true }; return true; }   // (svc: no trip statistics — trips.js finishTrip)
function zpolOut(W, o, R, why) {   // the getaway car stops: its driver off the rails, the robbers out of its doors — run or fight
  const P = playerById(W, o.by), Z = R.zpol, a = R.st.heading * D2R, D = ZPOL.round(Z.r); lockDrop(W, R); R.ai = null; R.st.v = 0; Z.out = why;
  for (let k = 0; k < Z.n; k++) { const side = k % 2 ? -1 : 1, along = (k >> 1) * 0.35 - 0.15;
    const [x, y] = pushOutCircle(R.st.x + Math.cos(a) * side * (R.t.W / 2 + 0.3) + Math.sin(a) * along, R.st.y - Math.sin(a) * side * (R.t.W / 2 + 0.3) + Math.cos(a) * along, 0.09, W);
    const p = newPed(W, x, y, 'walk'); Object.assign(p, { zpol: o.id, col: k % 2 ? 'p6' : 'p3', zpolF: zpolR(W, o.id, k, 7) < D.fight, zpolV: D.run, zpolH: 0 });
    if (p.zpolF && P) startBrawl(W, p, P); else zpolFlee(W, p); }
  W.sfx.push({ type: 'scream', x: R.st.x, y: R.st.y });
  event(W, 'door', `${{ silnik: 'silnik zdechł', wrak: 'auto rozbite', box: 'zablokowany', opony: 'opony przestrzelone', kierowca: 'kierowca wyciągnięty' }[why] || 'auto stoi'}`
    + ` — bandyci (${Z.n}) wyskakują! Wysiądź (E) i zakuj ich: podbiegnij i stój przy nich`, o.by); }
function zpolFlee(W, p) { if (BRON.on) request(W, p, 'uciek'); else { request(W, p, 'panic'); p.timer = REACT2.panicT; } p.walking = true; }   // (BRON off: the town's panic)
function zpolRun(W, p) {   // PEDMODE uciek: a robber running from the one who chases him, slower than a sprint; a wall in the way — a side-step along it
  const o = W.jobs && W.jobs.list.find((q) => q.id === p.zpol), P = o && playerById(W, o.by);
  if (!o || !P || (o.st !== 'taken' && o.st !== 'transit')) { p.zpol = 0; reroute(p); return true; }
  const at = posOf(W, P), dx = p.x - at.x, dy = p.y - at.y, d = Math.hypot(dx, dy) || 1, ox = p.x, oy = p.y;
  if (p.det && (p.det.t++ > 30 || Math.hypot(p.det.x - p.x, p.det.y - p.y) < 0.15)) p.det = null;
  const [gx, gy] = p.det ? [p.det.x, p.det.y] : [p.x + dx / d * 3, p.y + dy / d * 3];
  runTo(p, gx, gy, p.zpolV || 0.08); [p.x, p.y] = pushOutCircle(p.x, p.y, 0.09, { veh: [] }); p.walking = true;
  p.zpolS = Math.hypot(p.x - ox, p.y - oy) < (p.zpolV || 0.08) * 0.3 ? (p.zpolS || 0) + 1 : 0;   // (pressed to a wall: along it, the side away from you)
  if (p.zpolS > 6 && !p.det) { const s = (p.side = -(p.side || -1)); p.det = { x: p.x - dy / d * 2 * s, y: p.y + dx / d * 2 * s, t: 0 }; p.zpolS = 0; }
  return true; }
function zpolDmg(W, o, R, V) {   // the stolen junker takes ZPOL.weak × its crash damage, your police car ZPOL.armour less of its own
  const D = ZPOL.round(R.zpol.r), dr = R.dmg - (R.zpol.rd ?? R.dmg); if (dr > 0 && R.state !== 'wreck') R.dmg = Math.min(0.97, R.dmg + dr * (D.weak - 1));
  if (R.state === 'ok' && R.dmg >= DMG.smoke) R.state = 'smoke'; R.zpol.rd = R.dmg;
  const dv = (V.dmg || 0) - (o.vd ?? V.dmg ?? 0); if (dv > 0 && V.state !== 'wreck') V.dmg -= dv * ZPOL.armour; o.vd = V.dmg || 0; }
const ZPOLV = {   // the stages' verbs (zawody.js ZAWV: (W, o, P, V, arg, d) → true done, a string failed, else on)
  gon(W, o, P, V) { const R = zpolCar(W, o); if (!R) return 'zgubiony'; const Z = R.zpol, me = posOf(W, P), D = ZPOL.round(Z.r);
    o.from.x = zr(R.st.x); o.from.y = zr(R.st.y); if (W.cycle % 20 === 0) o.from.name = jobName(R.st.x, R.st.y); zpolDmg(W, o, R, V);
    if (R.ai) R.ai.yieldT = 0;   // (never pulls over for a siren — drivers.js stepHorn skips it too)
    const dd = Math.hypot(R.st.x - me.x, R.st.y - me.y); Z.far = dd > ZPOL.lose ? Z.far + 1 : 0; if (Z.far > D.loseT * CPS) return 'uciekl';
    const mine = !P.foot && P.car ? P.car : V, db = Math.hypot(R.st.x - mine.st.x, R.st.y - mine.st.y) - (R.t.L + mine.t.L) / 2;
    Z.box = Math.abs(R.st.v) < ZPOL.boxV && db < ZPOL.boxR ? Z.box + 1 : Math.max(0, Z.box - 2);
    const tyres = typeof ZPOLHOOK.tyres === 'function' ? ZPOLHOOK.tyres(W, R) || 0 : 0;
    const why = R.state === 'wreck' ? 'wrak' : R.dmg >= ZPOL.kill ? 'silnik' : tyres >= 2 ? 'opony' : !R.ai ? 'kierowca' : Z.box >= D.boxT * CPS ? 'box' : null;
    if (!why) return false; zpolOut(W, o, R, why); o.st = 'transit'; o.tLoad = W.cycle; o.hold = 0; zpolTo(W, o, P); return true; },
  zakuj(W, o, P, V) { const me = posOf(W, P), L = zpolRobbers(W, o); if (o.st !== 'transit') o.st = 'transit';
    for (const p of L) { if (p.mode === 'dead' || p.mode === 'gone') { if (p.mode === 'dead') o.zabici++; p.zpol = 0; continue; }
      const d = Math.hypot(p.x - me.x, p.y - me.y);
      if (d > ZPOL.escape && NEAR.out(W, p.x, p.y, 1)) { p.zpol = 0; reroute(p); o.uciekli++; event(W, 'door', 'bandyta zniknął w mieście', o.by); continue; }
      const foot = !!P.foot && !P.dead && !(P.foot.down > 0); p.zpolH = foot && d < ZPOL.grab ? p.zpolH + 1 : 0;
      const car = !P.foot && P.car && ((d < P.car.t.L / 2 + ZAW.grab && Math.abs(P.car.st.v) < ZAW.grabV) || (p.mode === 'down' && d < P.car.t.L / 2 + 1.6));
      if (p.zpolH >= ZPOL.hold || (foot && p.mode === 'down' && d < ZPOL.down) || car) { zpolCuff(W, o, p, V); continue; }
      if (p.mode === 'down' || p.mode === 'burning' || p.mode === 'carried' || modeClass(p.mode) >= 4 || p.mode === 'czolga' || p.mode === 'porazony') continue;
      if (p.zpolF) { if (p.mode !== 'brawl' && !(W.cycle % 10)) { if (d < AVENGE.lose - 1) { if (p.mode === 'uciek') modeEnd(W, p, 'walk'); startBrawl(W, p, P); }   // (a fighter:
        else if (p.mode !== 'uciek') zpolFlee(W, p); } }   // at you again while near — knocked down, he gets up and comes back; far off he runs)
      else if (p.mode !== 'uciek' && p.mode !== 'panic') zpolFlee(W, p);
      if (p.mode === 'panic' && !(W.cycle % 10)) { p.from = [me.x, me.y]; p.timer = REACT2.panicT; } }
    if (zpolTo(W, o, P)) return false; return o.n > 0 ? true : o.zabici ? 'zabici' : 'uciekli'; } };
Object.assign(ZAWV, ZPOLV);
function zpolCuff(W, o, p, V) { p.zpol = 0; p.zpolH = 0; p.car = V; request(W, p, 'gone'); o.n++; W.sfx.push({ type: 'knock', x: p.x, y: p.y });
  event(W, 'pick', `bandyta zakuty (${o.n}) — siedzi z tyłu radiowozu${o.n > 1 ? '' : '; reszta jeszcze biega'}`, o.by); }
function zpolTo(W, o, P) {   // the ring, the arrow and the bar on the nearest free robber → false: none left
  const me = posOf(W, P), L = zpolRobbers(W, o).filter((p) => p.mode !== 'dead' && p.mode !== 'gone')
    .sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y) || a.pid - b.pid); if (!L.length) return false;
  o.to = { x: zr(L[0].x), y: zr(L[0].y), name: W.cycle % 20 === 0 || !o.to.name || o.to.name === 'dyspozytor' ? jobName(L[0].x, L[0].y) : o.to.name }; return true; }
function zpolEnd(W, o, V, end) {   // zawody.js zawEnd: the robbers left free walk on, the getaway car still driving — traffic again, as the town's
  for (const p of zpolRobbers(W, o)) { p.zpol = 0; if (p.mode === 'uciek') reroute(p); }
  const R = zpolCar(W, o); if (!R) return; R.zpol = null; if (R.ai) { R.ai.flee = false; R.ai.cruise = 0.15; R.ai.trip = null; }
  if (end === 'done') (W.zpolN = W.zpolN || {})[o.by] = zpolRound(W, o.by) + 1; }
const ZPOLROW = { id: 'poscig', name: 'pościg za uciekającym autem', veh: 'POLICE', flag: 'police', zrodlo: 'ucieczka', gdzie: 'radiowozie (pościg)', find: zpolFind,
  etapy: [{ gon: 'auto' }, { zakuj: 'bandyci' }], pay: ZPOL.pay, za: ZPOL.za, base: ZPOL.base, perB: ZPOL.perB, dowod: { zakuci: 1 }, pieszo: true, konczy: zpolEnd, sluzba: { kara: 25 },
  txt: ZAWT({ title: 'Pościg', offer: 'Radiowóz — pościg za uciekającym autem: K', call: 'skradzione auto ucieka', gen: 'skradzione auto z bandytami ucieka',
    gon: 'taranuj uciekiniera, aż stanie (albo zablokuj go)', zakuj: 'wysiądź (E) i zakuj bandytów — podbiegnij i stój przy nich', done: 'bandyci w kajdankach',
    wreck: 'radiowóz rozbity', ring: ['UCIEKINIER', 'BANDYTA'] }),
  why: ZAWWHY({ uciekl: 'uciekinier ci zwiał', zgubiony: 'uciekinier zniknął', zabici: 'bandyci nie żyją — to nie było zatrzymanie', uciekli: 'bandyci rozpierzchli się po mieście' }),
  radio: ['Pościg ulicami — {place}: skradzione auto zatrzymane, bandyci w kajdankach. Rzecznik policji: „Taranowanie było konieczne”.',
    '{Place}: po pościgu na sygnale uciekinierzy skończyli na masce radiowozu. Dosłownie.'] };
ZPOLROW.plansze = ZAWBOARDS; ZPOLROW.gate = () => ZPOL.on && ZAW.on && MAPCAP.city && MAPCAP.jobs && ZAWBOARDS.includes(MAPNOW.id); JOBDEFS.push(ZPOLROW); ZAWIDS.push(ZPOLROW.id);
{ const R = JOBDEFS.find((d) => d.id === 'policja'), T = R && R.txt;   // D1277: the v255 foot chase lives on as a variant — in the armoured police van (SWAT), the police car's K is the car chase
  if (R) { const v = { veh: ['SWAT', 'POLICE'], flag: ['swat', 'police'], gdzie: ['furgonetce policji (złodziej pieszo)', 'radiowozie'] };
    for (const k of Object.keys(v)) Object.defineProperty(R, k, { get: () => v[k][ZPOL.on ? 0 : 1], enumerable: true });
    const tv = { title: ['Furgonetka policji', T.title], offer: ['Furgonetka policji — złodziej ucieka pieszo: K', T.offer] };
    for (const k of Object.keys(tv)) Object.defineProperty(T, k, { get: () => tv[k][ZPOL.on ? 0 : 1], enumerable: true }); } }
