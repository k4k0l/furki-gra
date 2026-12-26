// @furki rank=1340 core
// @furki export=botBrain,botNew
// furki bots — AI-B4 (MANIFEST-AI §5.5–5.6; D81–D87 OWN): the brain. botBrain(percept, state) → the keys a human would press this step;
// it never gets the world (a test runs it in a bare vm context on a frozen Percept) and never writes a position. The state is plain JSON.
// Modes by utility (products of simple curves) with hysteresis: the current mode +0.15, one it dropped blocked 60 steps; re-scored every
// 3 steps (staggered by id). GrabNearby (crates; picking one up selects its gun — the switch back costs presses), Fight on foot (bot_fight.js),
// Chase (the last place it saw you), Retreat (low health), Hide (unarmed against a gun), Carjack (only a car it has not seen a player get
// into — D9; a car whose door said "Zajęte" is left alone a while — crude driving until AI-B5), EvadePolice (only police hunting with lights),
// Roam. First of all: off the fire escape or a roof, out of the river (bot_moves.js); then the dodges.
const BOT_MODES = ['grab', 'fight', 'chase', 'retreat', 'hide', 'carjack', 'evade', 'roam'];
const BOTCAR = { again: 25, no: 600, rock: 12 };   // D76: out of a car — the door every 25 steps, the car it left is not taken for 600, a rock 12 steps
const BOT_HYST = { bonus: 0.15, block: 60, every: 3, crate: 1.3 };
function botNew(id, lvl, name, seed) {   // a fresh bot state (all plain JSON)
  return { v: 2, id, ch: botChar(lvl, name), rs: (seed >>> 0) || 1, rn: 0, mode: 'roam', modeC: 0, block: {}, top: [], mem: botMemNew(), aim: null,
    af: { a: 0, w: 0, id: null }, nz: { e: 0, t: 0, c: 0, w: null, id: null }, tgt: null, crate: -1, roam: null, car: null,
    nav: { path: [], c: -1e9, gx: -99, gy: -99, sx: 0, sy: 0, sc: 0, tc: 0, best: 1e9, bestC: 0, bx: 0, by: 0, bgx: -99, bgy: -99, stk: 0, backT: -1e9, bad: [], no: false,
      lastC: -1e9 },
    zig: { s: 1, t: 0, d: 0, dT: 0 }, burst: { on: 0, off: 0 }, dodge: { seen: -1e9, react: 0, h0: 0, side: 0, c: -1e9, hr: 0 }, door: 0, doorC: -1e9, outTry: 0,
    crateTry: [-1, 0], noLine: 0, inCarC: -1e9, lastSw: 0, searched: {}, cover: null, fromK: 0, stair: null, sw: null, jack: null, dstk: 0, open: null, keep: null }; }
const botArmed = (me) => me.inv.pistol + me.inv.mg + me.inv.rocket + me.inv.flame > 0;
function botSees(P, S) {   // the visible foe it has noticed (its reaction time passed): { e, f, id, d } or null
  let best = null; for (const e of P.foes) { if (e.dead || Math.abs(e.z - P.me.z) > 0.5) continue; const f = S.mem.foes[String(e.id)];
    if (!f) continue; if (f.react == null) f.react = Math.round(S.ch.reactC * (0.85 + 0.5 * botDraw(S, f.since * 31 + e.id)));
    if (P.c - f.since < f.react) continue; const d = Math.hypot(e.x - P.me.x, e.y - P.me.y) - (e.id === S.tgt ? 0.5 : 0);
    if (!best || d < best.d) best = { e, f, id: e.id, d }; }
  if (best) best.d = Math.hypot(best.e.x - P.me.x, best.e.y - P.me.y); return best; }
function botRecall(P, S) {   // the freshest remembered foe out of view (alive, not yet searched)
  let best = null; for (const k of Object.keys(S.mem.foes)) { const f = S.mem.foes[k]; if (f.dead || f.c === P.c || S.searched[k] === f.c) continue;
    if (!best || f.c > best.f.c) best = { f, id: k }; } return best; }
function botChoose(P, S) {   // score every mode, keep the best with hysteresis
  const me = P.me, ch = S.ch, R = P.map.rules, T = botSees(P, S), F = !T && botRecall(P, S), armed = botArmed(me), hp = me.hp, u = {};
  const ammoLow = armed && R.types.every((t) => me.inv[t] <= 0 || me.inv[t] / R.weapons[t].per < 6), threat = T || (F && P.c - F.f.c < 60);
  const foeArmed = P.c - S.mem.shotC < 400;
  u.fight = T ? (armed ? 0.7 + 0.25 * ch.aggr : T.d < 1.6 ? 0.45 : 0.12) * (hp < 30 ? 0.65 : 1) : 0;
  u.chase = F ? 0.5 * Math.max(0, 1 - (P.c - F.f.c) / ch.memC) * (0.5 + 0.5 * ch.veng) * (armed ? 1 : 0.25) : 0;
  u.retreat = threat && hp < 60 ? (60 - hp) / 60 * (0.4 + 0.6 * ch.self) * (foeArmed ? 1 : 0.5) + (armed ? 0 : 0.1) : 0;
  u.hide = !armed && threat && foeArmed ? 0.5 + 0.3 * ch.camp : 0;
  const ring = me.inv.rocket > 0 && !(me.inv.pistol > 0) && !(me.inv.mg > 0) ? R.rocketKnock * R.weapons.rocket.splash + R.crateR + 0.45 : 0;
  let gi = -1, gu = 0; P.map.crates.forEach(([x, y], i) => { if (!botCrateFree(S, P, i)) return; const m = S.mem.crates[String(i)], t = m && m.t;
    if (t === 'flame' && armed) return; const need = !armed ? 1 : ammoLow ? 0.6 : 0.3, d0 = Math.hypot(x - me.x, y - me.y), d = ring ? Math.abs(d0 - ring) : d0;
    const v = (need / (1 + d / 6) * (T && armed ? 0.3 : 1) - (armed && t && t !== me.weapon ? 0.03 : 0)) * (S.mode === 'grab' && i === S.crate ? BOT_HYST.crate : 1);
    if (v > gu) { gu = v; gi = i; } });   // D78: the launcher-only bot measures to its firing ring; the crate it is after keeps a bonus
  u.grab = gu; const car = botCarNear(P, S), far = F && Math.hypot(F.f.x - me.x, F.f.y - me.y) > 14; u.carjack = car && !T ? (me.wanted >= 2 ? 0.75 : far ? 0.3 * ch.jack : 0) : 0;
  u.evade = me.wanted >= 1 && P.c - S.mem.copC < 150 ? (0.35 + 0.12 * me.wanted) * (0.5 + ch.cops) : 0; u.roam = 0.1;
  let pick = null, pu = -1; const sc = [];
  for (const m of BOT_MODES) { let v = u[m] || 0; if (v <= 0) continue; if ((S.block[m] || -1e9) > P.c && !(m === 'fight' && T && T.d < 2)) continue;
    v += (botRnd(S) - 0.5) * ch.decide; if (m === S.mode) v += BOT_HYST.bonus; sc.push([m, Math.round(v * 100) / 100]); if (v > pu) { pu = v; pick = m; } }
  S.top = sc.sort((a, b) => b[1] - a[1]).slice(0, 3);
  if (!pick) { pick = 'roam'; S.block.roam = -1e9; }
  if (pick !== S.mode) { if ((u[S.mode] || 0) > 0) S.block[S.mode] = P.c + BOT_HYST.block; S.mode = pick; S.modeC = P.c; S.nav.c = -1e9; S.roam = null; }
  if (pick === 'grab' && gi !== S.crate) { S.crate = gi; S.modeC = P.c; } S.tgt = T ? T.id : F ? Number(F.id) : null; S.car = car ? [car.x, car.y] : null; }
function botCarNear(P, S) { const no = S && S.mem.carNo && S.mem.carNo[2] > P.c ? S.mem.carNo : null; let best = null;   // a car to take: not one it saw a player get into
  for (const q of P.cars) { if (!q.free || q.v > 0.12 || (no && Math.hypot(q.x - no[0], q.y - no[1]) < 0.8)) continue;
    const d = Math.hypot(q.x - P.me.x, q.y - P.me.y); if (d < 4 && (!best || d < best.d)) best = { x: q.x, y: q.y, d, L: q.L }; } return best; }
function botJack(P, S, out) {   // Carjack: to the car's door and the door key; two presses that got it nowhere — "Zajęte": that car is left alone a while
  const q = botCarNear(P, S); if (!q) return; if (q.d - q.L / 2 >= 0.55) { botNavTo(P, S, q.x, q.y, out, true); return; } if (P.c - S.doorC <= 30) return;
  const J = S.jack && Math.hypot(S.jack[0] - q.x, S.jack[1] - q.y) < 0.5 ? S.jack : (S.jack = [q.x, q.y, 0]);
  if (++J[2] > 2) { S.mem.carNo = [q.x, q.y, P.c + 600]; S.jack = null; return; } S.door++; out.door = S.door; S.doorC = P.c; S.outTry = 0; }
function botDrive(P, S, out) {   // in a car (Carjack, D9): crude pure pursuit with digital keys until AI-B5; out again when the job is done or stuck
  const me = P.me, R = P.map.rules, v = me.car ? me.car.v : 0; if (S.inCarC < 0 || S.inCarC > P.c) S.inCarC = P.c; S.jack = null;
  const cop = P.c - S.mem.copC < 200, F = botRecall(P, S), Fc = Object.values(S.mem.foes).find((f) => !f.dead && f.foot === false && P.c - f.c < 60);   // (AI-B6a:
  // a foe in a car seen lately — the bot stays at the wheel while its eyes catch up)
  const ag = (f) => (BOT_PURSUE.intercept ? Math.min(BOT_PURSUE.look, P.c - f.c) : 0);   // (AI-B6a: where a remembered car foe has got to by now)
  const goal = cop ? [me.x + (me.x - S.mem.copX) * 4, me.y + (me.y - S.mem.copY) * 4] : F ? (F.f.foot === false ? [F.f.x + F.f.vx * ag(F.f), F.f.y + F.f.vy * ag(F.f)]
    : [F.f.x, F.f.y]) : Fc ? [Fc.x + Fc.vx * ag(Fc), Fc.y + Fc.vy * ag(Fc)] : S.roam;
  const T = botSees(P, S);   // (a foe near: noticed only after its reaction time, as a shot is)
  if (T && !T.f.foot && !(me.car && me.car.wreck)) { S.inCarC = P.c; S.pursue = botPursue(P, S, T.f, out); return out; }   // AI-B6a: a foe in a car — after it
  const leave = (T && T.d < 3) || P.c - S.inCarC > (cop ? 900 : 450) || S.dstk >= 3;   // (or 120 steps stuck)
  if (leave || !goal || (me.car && me.car.wreck)) { out.brake = 1; if (v < 0.04 && P.c - S.doorC > BOTCAR.again) {   // D76: pressed again until out
      S.door++; out.door = S.door; S.doorC = P.c; S.outTry++; S.mem.carNo = [me.x, me.y, P.c + BOTCAR.no]; }   // (the car it leaves: not again for a while)
    if (S.outTry >= 2 && P.c - S.doorC < BOTCAR.rock) { out.brake = 0; if ((S.outTry >> 1) & 1) out.back = 1; else out.throttle = 1; }   // (the door will not open: rock it)
    return out; }
  S.outTry = 0; const gx = Math.max(1, Math.min(P.map.w - 1, goal[0])), gy = Math.max(1, Math.min(P.map.h - 1, goal[1])), N = S.nav;
  if (P.c - N.c > 45 || !N.path.length) { N.path = botPath(P.map, me.x, me.y, me.lay, gx, gy, null, false, null); N.c = P.c; }
  while (N.path.length > 1 && Math.hypot(N.path[0][0] - me.x, N.path[0][1] - me.y) < 1.2) N.path.shift();
  const RP = botRoadPath(P.map, me.x, me.y, gx, gy);   // AI-B5 (D94): on the estate along the streets; pure pursuit, pulses, v_max(r) (bot_drive.js)
  botDriveTo(P, S, RP || (N.path.length ? N.path.map((q) => [q[0], q[1]]) : [[gx, gy]]), out);
  if (P.c - N.sc >= 40) { S.dstk = Math.hypot(me.x - N.sx, me.y - N.sy) > 0.3 ? 0 : S.dstk + 1; N.sx = me.x; N.sy = me.y; N.sc = P.c; }
  if (S.dstk) { out.throttle = 0; out.back = 1; out.steer = -out.steer; } return out; }
function botBrain(P, S) {   // one step of thinking: the Percept of the step that just ended → the keys for the next step (one step late, as yours)
  const me = P.me, out = { throttle: 0, brake: 0, back: 0, steer: 0, fire: 0, next: 0, prev: 0, horn: 0, drift: 1, sprint: 0, jump: 0, door: S.door };
  botRemember(S, P, S.ch); botLaneSee(P, S); S.aim = null;   // (AI-B3: the busy streets it sees)
  if (me.dead || me.busted || me.entering) { S.af.id = null; S.burst = { on: 0, off: 0 }; S.lastSw = 0; return out; }
  if (me.cuff) { out.jump = P.c % BOT_CUFF[S.ch.lvl - 1] === 0 ? 1 : 0; return out; }   // Z149: in cuffs it hammers jump (bot_chars.js)
  if (P.tryb && !me.foot) { S.lastSw = 0; return botTryb(P, S, out); }   // M6 (ztryb, D627): in a mode's match its bot drives as its HUD tells, any other bot out of its way (bot_tryb.js)
  if (!me.foot) { botDrive(P, S, out); S.lastSw = 0; return out; }
  if (me.stair || me.up) { botOffRoof(P, S, out); S.lastSw = 0; return out; } S.stair = null;   // Z104, Z20: off the fire escape and the roofs first
  if (me.swim) { botSwim(P, S, out); S.lastSw = 0; return out; } S.sw = null;   // K6: out of the river by the steps
  if (S.k1) { if (!botBag(P, S, out)) botRoam(P, S, out); botDodge(P, S, out); S.lastSw = 0; return out; }   // AI-B3: the courier's rival (bot_k1.js)
  if (P.tryb) { botTryb(P, S, out); botDodge(P, S, out); S.lastSw = 0; return out; }   // M6 (ztryb, D627): on foot the same — no fight while a match is on (bot_tryb.js)
  if ((P.c + S.id) % BOT_HYST.every === 0 || (S.mode === 'fight' && !botSees(P, S))) botChoose(P, S);
  const T = botSees(P, S);
  if (S.mode === 'fight' && T) botFight(P, S, out, T);
  else if (S.mode === 'grab') botGrab(P, S, out);
  else if (S.mode === 'chase') { const F = botRecall(P, S); if (F) { const age = Math.min(20, P.c - F.f.c), gx = F.f.x + F.f.vx * age, gy = F.f.y + F.f.vy * age;
    if (botNavTo(P, S, gx, gy, out, S.ch.sprint, F.f.z) || Math.hypot(gx - me.x, gy - me.y) < 0.6) { S.searched[F.id] = F.f.c; S.nav.no = false; } } }
  else if (S.mode === 'retreat' || S.mode === 'hide') { const F = T ? T.f : S.mem.foes[String(S.tgt)]; if (F) (S.mode === 'hide' ? botHide : botFrom)(P, S, out, F.x, F.y, true); }
  else if (S.mode === 'evade') botFrom(P, S, out, S.mem.copX, S.mem.copY, true);
  else if (S.mode === 'carjack' && S.car) botJack(P, S, out);
  else botRoam(P, S, out);
  botDodge(P, S, out); if ((out.fire && S.aim && S.aim.gun && S.aim.gun !== me.weapon) || out.next || out.prev) out.fire = 0;   // (never in the step of a switch:
  // the game turns the ring first, the shot would leave from the next gun)
  S.lastSw = out.next || out.prev ? 1 : 0; return out; }
