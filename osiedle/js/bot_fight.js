// @furki rank=1270 core
// furki bots — AI-B4 (MANIFEST-AI §5.6; D88 OWN): Fight on foot. The gun for the range, the aim point (lead and error, bot_aim.js), the
// fire gate; on the move as a player is (fire walking in or out as well as standing — the gate is the same), from level 3 a zigzag while the
// gun is not ready and a slow drift in and out of the best range while it is; cover with a gun: while the gun will not be ready for 12 steps
// or more (a rocket's reload, a long pause in a burst), when outgunned (a machine gun, rocket or flamethrower heard and it is being hit with
// only a pistol in hand), or hurt and low — the nearest spot within 2.4 b that a building cuts off from the foe's shots; out again when ready.
// The brain's side: no world here.
const BOT_RANGE = { pistol: [1.0, 2.4, 3.6], mg: [0.9, 2.0, 3.4], rocket: [2.3, 3.2, 6], flame: [0.5, 1.1, 1.9], fist: [0, 0.2, 0.28] };   // [min, best, max] b
const BOT_GUNV = { pistol: 0.2, mg: 0.26, rocket: 0.3, flame: 0.1 };   // how much a gun is worth to it (D87)
const BOT_FIRE = { to: 1.9 };   // v283drab (D3150): level 4 up takes the flamethrower for a foe this near (b; the flame's own best reach, BOT_RANGE)
// v283drab2 (D3151): level 5 fights for the distance (ch.reach) — it knows the flame's true reach (WEAPON.flame 2.4 b, not the 1.9 b
// the others keep to) and flames from its edge, keeping a foe there; with a longer gun against a foe with the flamethrower in his hands
// (the game draws it, view_ludzie.js ludHeld) it keeps him 2.7–3.5 b off and runs from him inside 2.2 b, out of his reach
const BOT_EDGE = { ...BOT_RANGE, flame: [0.5, 1.6, 2.3] }, BOT_EDGEKEEP = { flame: [1.8, 2.25] }, BOT_REACH = { keep: [2.7, 3.5], run: 2.2 };
const BOT_COVER = { idle: 12, heavy: 90, hurt: 60, low: 40, keep: 90 }, BOT_OFFMAX = 30;
function botGunFor(me, d, R, rocket, fire, RG = BOT_RANGE) {   // the gun to fight with at distance d (keep the one in hand while it suits); the launcher only when rocket
  const have = R.types.filter((t) => me.inv[t] > 0 && (t !== 'rocket' || rocket)), ok = (t) => d >= RG[t][0] && d <= RG[t][2];
  if (fire && have.includes('flame') && me.weapon !== 'flame' && d >= RG.flame[0] && d <= (RG === BOT_RANGE ? BOT_FIRE.to : RG.flame[2])) return 'flame';   // (v283drab, D3150: up close the flamethrower)
  if (me.weapon && have.includes(me.weapon) && ok(me.weapon)) return me.weapon;
  let best = null, bv = -1; for (const t of have) { const v = (ok(t) ? 1 : t === 'rocket' && d < 2.3 ? -0.25 : 0.2) + BOT_GUNV[t]; if (v > bv) { bv = v; best = t; } }
  return bv > 0 ? best : null; }
function botSwitch(P, S, out, want) {   // next/prev taps towards gun `want` (a press, then a release: 2 steps a step of the ring)
  const me = P.me, have = P.map.rules.types.filter((t) => P.me.inv[t] > 0), i = have.indexOf(me.weapon), j = have.indexOf(want);
  if (j < 0 || i === j || S.lastSw) return; const n = have.length, fw = (j - i + n) % n; if (fw <= n - fw) out.next = 1; else out.prev = 1; }
function botAimFire(P, S, out, T, ax, ay, gun, hold) {   // turn towards the aim point (through the filter) and fire when the gate opens (hold: not now)
  const me = P.me, R = P.map.rules, ch = S.ch, Wp = gun ? R.weapons[gun] : null, dA = Math.hypot(ax - me.x, ay - me.y), b = botBear(ax - me.x, ay - me.y);
  if (S.af.id !== T.id) { S.af = { a: me.h, w: 0, id: T.id }; } const want = botFilter(S, b, ch);
  out.steer = botSteerTo(R, me.h, me.turnT, want, 2.5); const hN = me.h + botTurnBy(R, me.turnT, out.steer), err = Math.abs(botWrap(b - hN));   // (a dead zone
  // wider than half a tap: no tapping to and fro round the aim)
  const tol = Math.atan(0.15 / Math.max(0.2, dA)) / BOT_D2R + ch.slack; S.aim = { x: ax, y: ay, fx: me.x, fy: me.y, b, tol, d: dA, id: T.id, gun };
  if (!gun) { if (me.cool <= 0 && T.d < R.fist + 0.12 && err < 25) out.fire = 1; return; }
  const Wsh = P.map.wash; if (Wsh && me.x > Wsh[0] - 0.1 && me.x < Wsh[2] + 0.1 && me.y > Wsh[1] - 0.1 && me.y < Wsh[3] + 0.1) return;   // (the brushes spin it)
  if (P.map.crates.some(([x, y], i) => Math.hypot(x - me.x, y - me.y) < 0.45 && (P.crates.find((q) => q.i === i) || {}).st !== 'gone')) return;   // (on a crate's spot:
  // an item picked up selects its gun — the shot would leave from that one)
  if (hold || me.weapon !== gun || me.cool > 0 || me.inv[gun] <= 0 || dA > Wp.range - 0.05 || err > tol) return;
  if (Math.abs(botWrap(botBear(T.f.x - me.x, T.f.y - me.y) - hN)) > BOT_OFFMAX) return;   // (never with the body turned far off him: the error is a miss, not a wild shot)
  if (gun === 'rocket' && (T.d < 1.2 || dA < 1.2 || T.d < BOT_RANGE.rocket[0])) return;   // never a rocket at a target closer than 1.2 b (nor its own blast)
  if (gun === 'mg') { const B = S.burst; if (B.off > 0) return; if (B.on <= 0) B.on = 4 + Math.floor(botRnd(S) * 5); }
  const a = hN * BOT_D2R; if (!botClear(P, me.x + Math.sin(a) * 0.05, me.y + Math.cos(a) * 0.05, ax, ay, T.id)) { S.noLine++; return; }
  out.fire = 1; S.noLine = 0; if (gun === 'mg' && --S.burst.on <= 0) S.burst.off = 6 + Math.floor(botRnd(S) * 7); }
function botOpen(P, x, y) {   // nothing within 2 b of (x, y) — a building or a car — that a rocket's blast would go off against (D88)
  const M = P.map; for (let k = 0; k < 12; k++) for (const r of [0.5, 1.1, 1.7, 2.0]) { const a = k * 30 * BOT_D2R, px = x + Math.sin(a) * r, py = y + Math.cos(a) * r;
    if (botFixedAt(M, px, py) || P.cars.some((q) => !q.mine && !q.wreck && botInCar(q, px, py, 0.1))) return false; }
  return true; }
function botCoverSpot(P, fx, fy) {   // a free spot within 2.4 b it can walk to straight, which a building cuts off from (fx, fy)
  const me = P.me, M = P.map, L = botLayerAt(M, me); let best = null;
  for (let k = 0; k < 12; k++) for (const r of [0.9, 1.6, 2.4]) { const a = k * 30 * BOT_D2R, x = me.x + Math.sin(a) * r, y = me.y + Math.cos(a) * r, [i, j] = botCell(M, x, y);
    if (botCode(M, i, j) !== 48 || botClearFixed(M, fx, fy, x, y) || botLineL(M, me.x, me.y, L, x, y, false, null) !== 0) continue;
    const v = r + 0.4 * Math.abs(Math.hypot(x - fx, y - fy) - 3); if (!best || v < best.v) best = { v, x, y }; }
  return best && [best.x, best.y]; }
function botCover(P, S, out, T, idle, gun) {   // true while it goes to (or waits in) cover
  const me = P.me, M = S.mem, R = P.map.rules; if (!S.ch.zig || T.d < 1.2) return false;
  const need = idle >= BOT_COVER.idle || (gun === 'pistol' && P.c - M.heavyC < BOT_COVER.heavy && P.c - M.hurtC < BOT_COVER.hurt) || (me.hp < BOT_COVER.low && P.c - M.hurtC < 40);
  if (!need) return false; let C = S.cover; if (C && (C.id !== T.id || P.c - C.c > BOT_COVER.keep)) C = S.cover = null;
  if (!C) { const sp = botCoverSpot(P, T.f.x, T.f.y); C = S.cover = { id: T.id, c: P.c, x: sp ? sp[0] : null, y: sp ? sp[1] : null }; }
  if (C.x == null) return false;   // (no cover near: searched lately)
  S.aim = null; S.af.id = null;
  if (Math.hypot(C.x - me.x, C.y - me.y) > 0.25) { if (botNavTo(P, S, C.x, C.y, out, true) && S.nav.no) { C.x = null; S.nav.no = false; } return true; }
  out.steer = botSteerTo(R, me.h, me.turnT, botBear(T.f.x - me.x, T.f.y - me.y), 3); out.throttle = 0; out.back = 0; return true; }   // in cover: facing out
function botKeepOff(P, S, out, T) {   // a spot 2–3 b off, further from the foe than it stands, kept for 45 steps (a flee point redrawn every step spun it round)
  const me = P.me, M = P.map, R = M.rules; let K = S.keep; if (K && (P.c > K[2] || Math.hypot(K[0] - me.x, K[1] - me.y) < 0.2)) K = S.keep = null;
  if (!K) { const L = botLayerAt(M, me), d0 = Math.hypot(me.x - T.f.x, me.y - T.f.y); let best = null;
    for (let k = 0; k < 12; k++) for (const r of [2, 3]) { const a = k * 30 * BOT_D2R, x = me.x + Math.sin(a) * r, y = me.y + Math.cos(a) * r, [i, j] = botCell(M, x, y);
      const d = Math.hypot(x - T.f.x, y - T.f.y);
      if (d > d0 && botCode(M, i, j) === 48 && botLineL(M, me.x, me.y, L, x, y, false, null) === 0 && (!best || d > best.d)) best = { d, x, y }; }
    K = S.keep = best ? [best.x, best.y, P.c + 45] : [me.x, me.y, P.c + 20]; }
  if (Math.hypot(K[0] - me.x, K[1] - me.y) > 0.2) botNavTo(P, S, K[0], K[1], out, true);
  else { out.steer = botSteerTo(R, me.h, me.turnT, botBear(T.f.x - me.x, T.f.y - me.y), 3); out.throttle = 0; } }   // (there: facing him)
function botFight(P, S, out, T) {   // Fight on foot: the gun for the range, the lead and the aim error, moving as it fights
  const me = P.me, R = P.map.rules, ch = S.ch, O = S.open && S.open[0] === T.id && P.c - S.open[1] < 10 && Math.hypot(S.open[2] - T.f.x, S.open[3] - T.f.y) < 0.3 ? S.open : null;
  const rk = ch.lvl > 2 && me.inv.rocket > 0 && (O ? O[4] : (S.open = [T.id, P.c, T.f.x, T.f.y, botOpen(P, T.f.x, T.f.y)])[4]);   // (the launcher: level 3 up, at a foe
  // in the open — looked at again every 10 steps or when he moved)
  const RG = ch.reach ? BOT_EDGE : BOT_RANGE, gun = botGunFor(me, T.d, R, rk, ch.fire, RG), wk = gun || 'fist', Wp = gun ? R.weapons[gun] : null;
  if (gun && me.weapon !== gun) botSwitch(P, S, out, gun);
  const lk = ch.lerr ? 1 + ch.lerr * (2 * botDraw(S, T.f.since * 7 + T.id) - 1) : 1;   // (v285b, D2925: the map — level 5 leads along his street)
  const [lx, ly] = Wp ? botLeadAt(me, T.f, Wp, ch.lead, ch.lag || 0, lk, P.map) : [T.f.x, T.f.y], b0 = botBear(lx - me.x, ly - me.y), dA = Math.hypot(lx - me.x, ly - me.y);
  const off = botAimNoise(S, P, T.f, T.id, ch, wk) * BOT_D2R * BOT_DREF, b = b0 + Math.max(-35, Math.min(35, Math.atan(off / Math.max(0.3, dA)) / BOT_D2R));
  const ax = me.x + dA * Math.sin(b * BOT_D2R), ay = me.y + dA * Math.cos(b * BOT_D2R), rg = RG[wk];   // (the error is a miss in blocks at the target)
  if (S.burst.off > 0) S.burst.off--; const ready = gun ? me.weapon === gun && me.cool <= 1 && S.burst.off <= 0 : me.cool <= 0;
  if (!gun && me.weapon && me.inv[me.weapon] > 0) { botKeepOff(P, S, out, T); return; }   // a gun in hand it will not use here: no punching with it (the fire
  // key would fire it) — it steps off to a spot it chose, until the launcher can be used
  if (!gun) { if (T.d > rg[2]) botNavTo(P, S, T.f.x, T.f.y, out, true, T.f.z); else botAimFire(P, S, out, T, T.f.x, T.f.y, null); return; }
  if (T.d > rg[2] + 0.3 || S.noLine > 20) { if (botNavTo(P, S, T.f.x, T.f.y, out, ch.sprint, T.f.z) && S.nav.no) { S.block.fight = P.c + 90; S.nav.no = false; }   // out of reach
    if (S.noLine > 20 && ++S.noLine > 45) S.noLine = 0; return; }   // out of range or no clear line for 20 steps: close in (a new line) for a while
  const idle = gun ? (me.weapon !== gun ? 0 : Math.max(me.cool, S.burst.off)) : 0;   // steps before it can shoot again
  if (botCover(P, S, out, T, idle, gun)) return;
  if (botTactic(P, S, out, T, wk)) return;   // AI-B7 (D98): a second armed foe about — to the spot the query chose (bot_tactics.js)
  const fl = ch.reach && T.e && T.e.gun === 'flame' && gun && gun !== 'flame' && Wp.range > BOT_REACH.keep[1];   // (D3151: out of the flamer's reach)
  const kp = fl ? BOT_REACH.keep : (ch.reach && BOT_EDGEKEEP[wk]) || (ch.zig && BOT_TAC.keep[wk]) || [rg[0], rg[2]];   // (AI-B7: the band it keeps the foe in — from level 3: a beginner stands where he stands)
  if (ch.zig && !ready && idle >= 6) { const Z = S.zig; if (P.c >= Z.t) { Z.s = botRnd(S) < 0.5 ? -1 : 1; Z.t = P.c + 16 + Math.floor(botRnd(S) * 14); }
    const away = T.d < kp[0] ? 150 : T.d > kp[1] ? 20 : 90, want = botBear(T.f.x - me.x, T.f.y - me.y) + Z.s * away;   // a step aside (AI-B7: keeping the band)
    out.steer = botSteerTo(R, me.h, me.turnT, want, 3); out.throttle = Math.abs(botWrap(want - me.h)) < 60 ? 1 : 0;
    out.sprint = ch.sprint && me.stam > (me.sprinting ? 30 : 60) ? 1 : 0; S.af.id = null; return; }
  if (ch.zig && ch.sprint && (BOT_TAC.keep[wk] || fl) && T.d < (fl ? BOT_REACH.run : kp[0] - 0.5) && me.stam > (me.sprinting ? 12 : 45)) {   // AI-B7: rushed (a pistol) — away to the band, no shot
    out.steer = botSteerTo(R, me.h, me.turnT, botBear(me.x - T.f.x, me.y - T.f.y), 3); out.throttle = 1; out.sprint = 1; S.af.id = null; return; }
  const near = T.d < rg[0]; out.back = T.d < kp[0] ? 1 : 0; out.throttle = !out.back && T.d > kp[1] ? 1 : 0;   // (in close it backs off to the band; too near: no shot first)
  if (ch.zig && !out.back && !out.throttle) { const Z = S.zig; if (P.c >= Z.dT) { const u = botRnd(S); Z.d = u < 0.35 ? 1 : u < 0.7 ? -1 : 0; Z.dT = P.c + 18 + Math.floor(botRnd(S) * 24); }
    if (Z.d > 0 && T.d > rg[1]) out.throttle = 1; else if (Z.d < 0 && T.d < rg[2] - 0.4) out.back = 1; }   // a slow drift in or out while it aims
  botAimFire(P, S, out, T, ax, ay, gun, near); }
