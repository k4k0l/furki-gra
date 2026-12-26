// @furki rank=1280 core
// @furki export=knock
// furki bots — AI-B4 (MANIFEST-AI §5.5–5.6; D83, D86 OWN): the brain's other moves. GrabNearby (open a crate with fists, a bullet or —
// from beyond its own blast, on a clear line — a rocket), Retreat and EvadePolice (walk away; another way when that one has none), Hide
// (unarmed: behind a building), Roam; dodges (a rocket in view after the level's reaction, as a shot's, never sooner; a rocket heard while it
// fights, after the same reaction; a car coming at it); off the fire escape and the roofs (Z104, Z20: face down the flight and walk on, never
// stopping on a landing — that turns you round); out of the river by the nearest steps in the quay (K6). The brain's side: no world here.
function botGrab(P, S, out) {   // GrabNearby: walk to the crate, open it (fists, a bullet, or a rocket from afar), walk over the item
  const me = P.me, M = P.map, R = M.rules, i = S.crate, c = M.crates[i]; if (!c) { S.nav.c = -1e9; return; } if (P.c - S.modeC > 300) { botNoWay(P, S, i); return; }
  const q = P.crates.find((k) => k.i === i), d = Math.hypot(c[0] - me.x, c[1] - me.y), st = q ? q.st : 'crate';
  const gun = me.inv.pistol > 0 ? 'pistol' : me.inv.mg > 0 ? 'mg' : me.inv.rocket > 0 ? 'rocket' : null;
  const knock = R.rocketKnock * R.weapons.rocket.splash + R.crateR + 0.3, far = gun ? 1.2 : 0.3;   // (a rocket's blast knocks down to 2.24 b)
  if (st === 'gone') return; if (me.inv.flame > 0 && !gun && st === 'crate') { botNoWay(P, S, i); return; }   // only a flamethrower: not this one
  if (gun === 'rocket' && st === 'crate') {   // a rocket: from a spot beyond its own blast, east or west within 45° (the screen is wider than tall: in view)
    const r = knock + 0.15, sp = [0, 25, -25, 45, -45, 180, 155, 205, 135, 225].map((t) => [c[0] + r * Math.cos(t * BOT_D2R), c[1] + r * Math.sin(t * BOT_D2R)])
      .filter(([x, y]) => { const [a, b] = botCell(M, x, y); return botCode(M, a, b) === 48 && botClearFixed(M, x, y, c[0], c[1]); })
      .sort((u, v) => Math.hypot(u[0] - me.x, u[1] - me.y) - Math.hypot(v[0] - me.x, v[1] - me.y))[0];
    if (!sp) { botNoWay(P, S, i); return; }
    if (Math.hypot(sp[0] - me.x, sp[1] - me.y) > 0.12 || !q) { if (botNavTo(P, S, sp[0], sp[1], out, true, c[2]) && S.nav.no) botNoWay(P, S, i); return; } }
  else if (st !== 'crate' || !q) { if ((st !== 'breaking' || d > 0.6) && botNavTo(P, S, c[0], c[1], out, d > 3, c[2]) && S.nav.no) botNoWay(P, S, i); return; }
  if (gun && me.weapon !== gun) botSwitch(P, S, out, gun);
  const here = Math.abs(me.z - c[2]) < 0.3 && botClearFixed(M, me.x, me.y, c[0], c[1]);   // (on its level, nothing built between — a ramp's wall is)
  if (gun !== 'rocket' && (d > far || !here)) { if (botNavTo(P, S, c[0], c[1], out, d > 3, c[2]) && S.nav.no) botNoWay(P, S, i); return; }
  if (gun === 'rocket' && (!here || d < knock)) { botNoWay(P, S, i); return; }
  if (gun === 'rocket' && [...P.foes, ...P.peds].some((q) => !q.dead && Math.hypot(q.x - c[0], q.y - c[1]) < knock)) return;   // (nobody by the crate: its blast)
  const b = botBear(c[0] - me.x, c[1] - me.y); out.steer = botSteerTo(R, me.h, me.turnT, b, 1.5);
  const hN = me.h + botTurnBy(R, me.turnT, out.steer), err = Math.abs(botWrap(b - hN)), tol = Math.atan(R.crateR / Math.max(0.2, d)) / BOT_D2R;
  const a = hN * BOT_D2R, ex = c[0] - (c[0] - me.x) / Math.max(d, 1e-6) * R.crateR, ey = c[1] - (c[1] - me.y) / Math.max(d, 1e-6) * R.crateR;   // (where it bursts)
  if (me.cool <= 0 && err < (gun ? tol : 25) && (!gun || me.weapon === gun)
    && (gun ? botClear(P, me.x + Math.sin(a) * 0.05, me.y + Math.cos(a) * 0.05, ex, ey, null, i) : botClearFixed(M, me.x, me.y, c[0], c[1]))) {
    out.fire = 1; if (gun) S.aim = { x: c[0], y: c[1], fx: me.x, fy: me.y, b, tol, d, id: 'crate:' + i, gun };
    if (S.crateTry[0] !== i) S.crateTry = [i, 0]; if (++S.crateTry[1] > 15) botNoWay(P, S, i); } }   // (a crate it cannot open: let it be)
function botNoWay(P, S, i) { const k = String(i), m = S.mem.crates[k] || (S.mem.crates[k] = { e: null, t: null }); m.no = P.c + 600; S.nav.no = false; S.nav.c = -1e9; }   // try later
function botFrom(P, S, out, x, y, run) {   // walk away from (x, y): 6 b further along the line, or a side that is free (another, when that one has no way)
  const me = P.me, M = P.map, dx = me.x - x, dy = me.y - y, l = Math.hypot(dx, dy) || 1, T = [0, 40, -40, 80, -80, 120, -120];
  for (let k = 0; k < T.length; k++) { const a = Math.atan2(dx, dy) + T[(k + S.fromK) % T.length] * BOT_D2R, gx = me.x + Math.sin(a) * 6, gy = me.y + Math.cos(a) * 6, [i, j] = botCell(M, gx, gy);
    if (botCode(M, i, j) === 48) { if (botNavTo(P, S, gx, gy, out, run) && S.nav.no) { S.fromK = (S.fromK + 1) % T.length; S.nav.no = false; } return; } }
  if (botNavTo(P, S, me.x + dx / l * 3, me.y + dy / l * 3, out, run) && S.nav.no) { S.fromK = (S.fromK + 1) % T.length; S.nav.no = false; } }
function botHide(P, S, out, x, y) {   // Hide: the nearest free spot within 4 b that a building cuts off from where the threat is
  const me = P.me, M = P.map; if (!S.roam || P.c - S.modeC > 200) { let best = null;
    for (let k = 0; k < 16; k++) for (const r of [1.8, 3.2]) { const a = k * 22.5 * BOT_D2R, gx = me.x + Math.sin(a) * r, gy = me.y + Math.cos(a) * r, [i, j] = botCell(M, gx, gy);
      if (botCode(M, i, j) !== 48 || botSeeWalk(M, x, y, gx, gy, true)) continue; const v = Math.hypot(gx - x, gy - y) - r * 0.5; if (!best || v > best.v) best = { v, gx, gy }; }
    S.roam = best ? [best.gx, best.gy] : null; }
  if (S.roam) { if (botNavTo(P, S, S.roam[0], S.roam[1], out, true) && S.nav.no) { S.roam = null; S.nav.no = false; } } else botFrom(P, S, out, x, y, true); }
function botRoamPick(S, M) { const k = Math.floor(botRnd(S) * (M.crates.length + M.lots.length)); if (k < M.crates.length) return M.crates[k].slice(0, 2);
  const l = M.lots[k - M.crates.length], cr = Math.floor(botRnd(S) * 4); return [cr % 2 ? l[2] - 0.3 : l[0] + 0.3, cr < 2 ? l[3] - 0.3 : l[1] + 0.3]; }
function botRoam(P, S, out) {   // Roam: to a crate spot or a lot's corner — of two picked at random the further (it covers the map); then the next
  const me = P.me, M = P.map; if (!S.roam || Math.hypot(S.roam[0] - me.x, S.roam[1] - me.y) < 0.6 || P.c - S.modeC > 900) {
    const a = botRoamPick(S, M), b = botRoamPick(S, M); S.roam = Math.hypot(a[0] - me.x, a[1] - me.y) > Math.hypot(b[0] - me.x, b[1] - me.y) ? a : b; S.modeC = P.c; }
  if (botNavTo(P, S, S.roam[0], S.roam[1], out, false) && S.nav.no) { S.roam = null; S.nav.no = false; } }
const botReact = (S, k) => Math.round(S.ch.reactC * (1 + 0.35 * botDraw(S, k)));   // a dodge's reaction: the level's own (level 5: 6–8 steps), never quicker
function botDodge(P, S, out) {   // a rocket in view coming at it, a rocket heard while it fights, a car about to hit it: the best move of its own walk model
  const me = P.me, R = P.map.rules, ch = S.ch, D = S.dodge; if (!ch.dodge || !me.foot || me.swim || me.stair || me.up) return;
  let threat = null; for (const s of P.shots) { if (s.w !== 'rocket' || s.mine) continue; const rx = me.x - s.x, ry = me.y - s.y, u2 = s.vx * s.vx + s.vy * s.vy, t = (rx * s.vx + ry * s.vy) / u2;
    if (t <= 0 || t > 30) continue; const mx = s.x + s.vx * t - me.x, my = s.y + s.vy * t - me.y; if (Math.hypot(mx, my) < 0.9 && (!threat || t < threat.t)) threat = { s, t }; }
  if (ch.cars) for (const q of P.cars) { if (q.mine || q.v < 0.05 || q.wreck) continue; const rx = me.x - q.x, ry = me.y - q.y, u2 = q.vx * q.vx + q.vy * q.vy, t = (rx * q.vx + ry * q.vy) / u2;
    if (t <= 0 || t > 20) continue; if (Math.hypot(q.x + q.vx * t - me.x, q.y + q.vy * t - me.y) < q.W / 2 + 0.35 && (!threat || t < threat.t)) threat = { s: q, t, car: 1 }; }
  if (threat) { if (D.seen < P.c - 40) { D.seen = P.c; D.react = botReact(S, P.c * 7 + 1); } if (P.c - D.seen < D.react) return;
    const s = threat.s, T = Math.min(30, Math.ceil(threat.t) + 3); let best = null;
    for (const k of [{ throttle: 1, sprint: 1 }, { back: 1 }, { steer: -1, throttle: 1, sprint: 1 }, { steer: 1, throttle: 1, sprint: 1 }, { jump: 1, throttle: 1, sprint: 1 }]) {
      const pos = botWalkSim(R, me, k, T); let mn = Infinity; pos.forEach(([x, y], j) => { mn = Math.min(mn, Math.hypot(x - s.x - s.vx * (j + 1), y - s.y - s.vy * (j + 1))); });
      if (!best || mn > best.mn) best = { k, mn }; }
    Object.assign(out, { throttle: 0, back: 0, steer: 0, sprint: 0, jump: 0, fire: 0 }, best.k); S.aim = null; return; }
  D.seen = -1e9; const ago = P.c - S.mem.rocketC; let last = -1e9; for (const k of Object.keys(S.mem.foes)) last = Math.max(last, S.mem.foes[k].c);
  if (ch.hear && (S.mode === 'fight' || S.mode === 'chase' || P.c - last < 90)) {
    if (D.c !== S.mem.rocketC) { D.c = S.mem.rocketC; D.hr = botReact(S, D.c * 7 + 3); D.h0 = me.h; D.side = botDraw(S, D.c * 7 + 5) < 0.5 ? -1 : 1; }
    if (ago < D.hr || ago > D.hr + 15) return; const want = D.h0 + D.side * 45;   // (from where? unknown: 45° off its heading crosses a line ahead and one beside alike)
    Object.assign(out, { throttle: 1, back: 0, sprint: 1, jump: 0, fire: 0, steer: botSteerTo(R, me.h, me.turnT, want, 4) }); S.aim = null; } }
function botOffRoof(P, S, out) {   // on the fire escape: face down the flight it is on and walk on; on a roof: to the top of a flight (over the footbridge first)
  const me = P.me, M = P.map, R = M.rules, T = S.stair;
  if (me.stair) { if (T && T.t && me.z <= T.z + 1e-6) { out.throttle = 1; S.stair = { z: me.z, t: 1 }; return; }   // going down: on, no stop on a landing
    let best = null; for (const L of M.ladders) for (let k = 1; k < L.path.length; k++) { const a = L.path[k - 1], b = L.path[k], dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
      const l2 = dx * dx + dy * dy + dz * dz || 1, t = Math.max(0, Math.min(1, ((me.x - a[0]) * dx + (me.y - a[1]) * dy + (me.z - a[2]) * dz) / l2));
      const e = Math.hypot(a[0] + dx * t - me.x, a[1] + dy * t - me.y, a[2] + dz * t - me.z); if ((dx || dy) && (!best || e < best.e)) best = { e, dx, dy }; }
    if (!best) return; const want = botBear(-best.dx, -best.dy), e = botWrap(want - me.h);   // (down = against the way up this flight)
    if (Math.abs(e) > 20) { out.steer = botSteerTo(R, me.h, me.turnT, want, 3); S.stair = { z: me.z, t: 0 }; } else { out.throttle = 1; S.stair = { z: me.z, t: 1 }; } return; }
  const inR = (r, x, y) => x > r[0] && x < r[2] && y > r[1] && y < r[3], rf = M.roofs.find((r) => inR(r, me.x, me.y)); if (!rf) return;
  let L = M.ladders.find((Q) => inR(rf, Q.top[0], Q.top[1])), tgt = L && L.top;
  if (!L) for (const r2 of M.roofs) { if (r2 === rf || !M.ladders.some((Q) => inR(r2, Q.top[0], Q.top[1]))) continue;   // the footbridge: to where it meets such a roof
    const x0 = Math.max(rf[0], r2[0]), x1 = Math.min(rf[2], r2[2]), y0 = Math.max(rf[1], r2[1]), y1 = Math.min(rf[3], r2[3]); if (x0 < x1 && y0 < y1) { tgt = [(x0 + x1) / 2, (y0 + y1) / 2]; break; } }
  if (!tgt) return; const d = Math.hypot(tgt[0] - me.x, tgt[1] - me.y), want = L && d < 0.25 ? (L.out > 0 ? 90 : 270) : botBear(tgt[0] - me.x, tgt[1] - me.y), e = botWrap(want - me.h);
  out.steer = botSteerTo(R, me.h, me.turnT, want, 3); out.throttle = Math.abs(e) < (L && d < 0.25 ? 20 : 40) ? 1 : 0; }   // (at the top: out over the parapet onto the stairs)
function botSwim(P, S, out) {   // K6: in the river — to the nearest steps in the quay (the k-th nearest after it got nowhere for 40 steps)
  const me = P.me, M = P.map, R = M.rules, W2 = S.sw || (S.sw = { x: me.x, y: me.y, c: P.c, k: 0 });
  if (P.c - W2.c >= 40) { if (Math.hypot(me.x - W2.x, me.y - W2.y) < 0.2) W2.k++; W2.x = me.x; W2.y = me.y; W2.c = P.c; }
  const opts = M.landings.map(([x, y, s, fx, fy]) => (fx != null ? [fx, fy] : [x, y - s * 0.3])).sort((a, b) => Math.hypot(a[0] - me.x, a[1] - me.y) - Math.hypot(b[0] - me.x, b[1] - me.y));
  const g = opts[W2.k % Math.max(1, opts.length)]; if (!g) return; const want = botBear(g[0] - me.x, g[1] - me.y);
  out.steer = botSteerTo(R, me.h, me.turnT, want, 3); out.throttle = Math.abs(botWrap(want - me.h)) < 60 ? 1 : 0; }
