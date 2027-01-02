// @furki rank=1340 core
// @furki export=botBrain,botNew
// furki bots — AI-B4 (MANIFEST-AI §5.5–5.6; D81–D87 OWN): the brain. botBrain(percept, state) → the keys a human would press this step;
// it never gets the world (a test runs it in a bare vm context on a frozen Percept) and never writes a position. The state is plain JSON.
// Modes by utility (products of simple curves) with hysteresis: the current mode +0.15, one it dropped blocked 60 steps; re-scored every
// 3 steps (staggered by id). GrabNearby (crates; picking one up selects its gun — the switch back costs presses), Fight on foot (bot_fight.js),
// Chase (the last place it saw you), Retreat (low health), Hide (unarmed against a gun), Carjack (only a car it has not seen a player get
// into — D9; a car whose door said "Zajęte" is left alone a while — crude driving until AI-B5), EvadePolice (only police hunting with lights),
// Roam. First of all: off the fire escape or a roof, out of the river (bot_moves.js); then the dodges.
const BOT_MODES = ['grab', 'fight', 'chase', 'retreat', 'hide', 'carjack', 'evade', 'hunt', 'patrol', 'roam'];   // (hunt: Z125 zboty, D1411; patrol: v276c, D2111)
const BOTCAR = { again: 25, no: 600, rock: 12 };   // D76: out of a car — the door every 25 steps, the car it left is not taken for 600, a rock 12 steps
const BOT_HYST = { bonus: 0.15, block: 60, every: 3, crate: 1.3 };
const BOTHIDE = { hp: 70, near: 8, max: 180, rest: 360 };   // zboty2 (D1496): hides only below 70 hp with the foe within 8 b, ≤ 180 steps, then 360 not
function botNew(id, lvl, name, seed) {   // a fresh bot state (all plain JSON)
  return { v: 2, id, ch: botChar(lvl, name), rs: (seed >>> 0) || 1, rn: 0, mode: 'roam', modeC: 0, block: {}, top: [], mem: botMemNew(), aim: null,
    af: { a: 0, w: 0, id: null }, nz: { e: 0, t: 0, c: 0, w: null, id: null }, tgt: null, crate: -1, roam: null, car: null,
    nav: { path: [], c: -1e9, gx: -99, gy: -99, sx: 0, sy: 0, sc: 0, tc: 0, best: 1e9, bestC: 0, bx: 0, by: 0, bgx: -99, bgy: -99, stk: 0, backT: -1e9, bad: [], no: false,
      lastC: -1e9 },
    zig: { s: 1, t: 0, d: 0, dT: 0 }, burst: { on: 0, off: 0 }, dodge: { seen: -1e9, react: 0, h0: 0, side: 0, c: -1e9, hr: 0 }, door: 0, doorC: -1e9, outTry: 0,
    crateTry: [-1, 0], noLine: 0, inCarC: -1e9, lastSw: 0, searched: {}, cover: null, fromK: 0, stair: null, sw: null, jack: null, dstk: 0, open: null, keep: null, hunt: null, przew: null }; }
const botArmed = (me) => me.inv.pistol + me.inv.mg + me.inv.rocket + me.inv.flame > 0;
function botSees(P, S) {   // the visible foe it has noticed (its reaction time passed): { e, f, id, d } or null
  let best = null; for (const e of P.foes) { if (e.dead || e.far || Math.abs(e.z - P.me.z) > 0.5) continue; const f = S.mem.foes[String(e.id)];   // (far: v278d, D2281 —
  // seen on the wide screen only: never fought, only gone after)
    if (!f) continue; if (f.react == null) f.react = Math.round(S.ch.reactC * (0.85 + 0.5 * botDraw(S, f.since * 31 + e.id)) * (f.pre ? BOTPRZEW.k : 1));   // (D1992)
    if (P.c - f.since < f.react) continue; const d = Math.hypot(e.x - P.me.x, e.y - P.me.y) - (e.id === S.tgt ? 0.5 : 0);
    if (!best || d < best.d) best = { e, f, id: e.id, d }; }
  if (best) best.d = Math.hypot(best.e.x - P.me.x, best.e.y - P.me.y); return best; }
function botRecall(P, S) {   // the freshest remembered foe out of view (alive, not yet searched) — or one in view far off (BOTWID, v278d D2281)
  let best = null; for (const k of Object.keys(S.mem.foes)) { const f = S.mem.foes[k]; if (f.dead || (f.c === P.c && !f.far) || S.searched[k] === f.c) continue;
    if (!best || f.c > best.f.c) best = { f, id: k }; } return best; }
const BOT_STAND = 3.6;   // v283drab2 (D3151): level 5 (ch.stand) fights on, hurt, with a foe within this (b); farther off it falls back behind a building
function botChoose(P, S) {   // score every mode, keep the best with hysteresis
  const me = P.me, ch = S.ch, R = P.map.rules, T = botSees(P, S), F = !T && botRecall(P, S), armed = botArmed(me), hp = me.hp, u = {};
  const ammoLow = armed && R.types.every((t) => me.inv[t] <= 0 || me.inv[t] / R.weapons[t].per < 6), threat = T || (F && P.c - F.f.c < 60);
  const foeArmed = P.c - S.mem.shotC < 400;
  u.fight = T ? (armed ? 0.7 + 0.25 * ch.aggr : T.d < 1.6 ? 0.45 : 0.12) * (hp < 30 ? 0.65 : 1) : 0;
  u.chase = F ? 0.5 * Math.max(0, 1 - (P.c - F.f.c) / ch.memC) * (0.5 + 0.5 * ch.veng) * (armed ? 1 : 0.25) : 0;
  u.retreat = threat && hp < 60 ? (60 - hp) / 60 * (0.4 + 0.6 * ch.self) * (foeArmed ? 1 : 0.5) + (armed ? 0 : 0.1) : 0;
  if (ch.stand && T && armed && T.d < BOT_STAND) u.retreat = 0;   // (v283drab2, D3151: level 5 with a gun does not turn its back on a foe this near)
  const tq = T ? T.f : F ? F.f : null, tD = tq ? Math.hypot(tq.x - me.x, tq.y - me.y) : 1e9, hid = S.mode === 'hide' && P.c - S.modeC > BOTHIDE.max;
  if (hid) S.block.hide = P.c + BOTHIDE.rest;   // zboty2 (D1496): hidden long enough — off for a gun now (an unarmed bot hid whole minutes: the tournament)
  u.hide = !armed && threat && foeArmed && hp < BOTHIDE.hp && tD < BOTHIDE.near && !hid ? 0.5 + 0.3 * ch.camp : 0;   // (only hurt, the foe near)
  const ring = me.inv.rocket > 0 && !(me.inv.pistol > 0) && !(me.inv.mg > 0) ? R.rocketKnock * R.weapons.rocket.splash + R.crateR + 0.45 : 0;
  let gi = -1, gu = 0; P.map.crates.forEach(([x, y], i) => { if (!botCrateFree(S, P, i)) return; const m = S.mem.crates[String(i)], t = m && m.t;
    // (v283drab, D3150: from level 4 with a machine gun for the range a flamethrower for up close is worth picking up too)
    if (t === 'flame' && armed && !(ch.fire && me.inv.mg > 0 && !(me.inv.flame > 0))) return; const need = !armed ? 1 : ammoLow ? 0.6 : 0.3, d0 = Math.hypot(x - me.x, y - me.y), d = ring ? Math.abs(d0 - ring) : d0;
    const v = (need / (1 + d / 6) * (T && armed ? 0.3 : 1) - (armed && t && t !== me.weapon ? 0.03 : 0)) * (S.mode === 'grab' && i === S.crate ? BOT_HYST.crate : 1);
    if (v > gu) { gu = v; gi = i; } });   // D78: the launcher-only bot measures to its firing ring; the crate it is after keeps a bonus
  u.grab = gu; const car = botCarNear(P, S), far = F && Math.hypot(F.f.x - me.x, F.f.y - me.y) > 14; u.carjack = car && !T ? (me.wanted >= 2 ? 0.75 : far ? 0.3 * ch.jack : 0) : 0;
  const Hn = !T && !F ? botHuntPick(P, S) : null; u.hunt = Hn ? (armed ? BOTHUNT.u + BOTHUNT.aggr * ch.aggr : BOTHUNT.bare) : 0;   // Z125 (D1411): after a dot on its map
  if (Hn && car && Hn.d > BOTHUNT.drive && ch.jack > 0) u.carjack = Math.max(u.carjack, BOTHUNT.jack + BOTHUNT.jackK * ch.jack);   // (far: a car first)
  const Tr = !T && !F && !Hn && armed && !P.foes.some((e) => !e.dead) && typeof botTrasaPick === 'function' ? botTrasaPick(P, S) : null;   // Z125 (v276c, D2111):
  // his places it remembers — only with nobody in view (one it has not noticed yet is its reaction's business)
  u.patrol = Tr ? BOTTRASA.u + BOTTRASA.uK * ch.camp : 0;   // (bot_trasa.js — instead of roaming at random)
  u.evade = me.wanted >= 1 && P.c - S.mem.copC < 150 ? (0.35 + 0.12 * me.wanted) * (0.5 + ch.cops) : 0; u.roam = 0.1;
  let pick = null, pu = -1; const sc = [];
  for (const m of BOT_MODES) { let v = u[m] || 0; if (v <= 0) continue; if ((S.block[m] || -1e9) > P.c && !(m === 'fight' && T && T.d < 2)) continue;
    v += (botRnd(S) - 0.5) * ch.decide; if (m === S.mode) v += BOT_HYST.bonus; sc.push([m, Math.round(v * 100) / 100]); if (v > pu) { pu = v; pick = m; } }
  S.top = sc.sort((a, b) => b[1] - a[1]).slice(0, 3);
  if (!pick) { pick = 'roam'; S.block.roam = -1e9; }
  if (pick !== S.mode) { if ((u[S.mode] || 0) > 0) S.block[S.mode] = P.c + BOT_HYST.block; S.mode = pick; S.modeC = P.c; S.nav.c = -1e9; S.roam = null; }
  if (pick === 'grab' && gi !== S.crate) { S.crate = gi; S.modeC = P.c; } S.tgt = T ? T.id : F ? Number(F.id) : null; S.car = car ? [car.x, car.y] : null; }
function botCarNo(S, x, y, now, dur) {   // zboty2: the cars it gave up on — a list (one remembered car let two side by side swap forever: bot_boty tournament)
  const L = (S.mem.carNo && typeof S.mem.carNo[0] === 'number' ? [S.mem.carNo] : S.mem.carNo || []).filter((q) => q[2] > now);
  L.push([x, y, now + dur]); S.mem.carNo = L.slice(-4); }
function botCarNear(P, S) { const no = S && S.mem.carNo ? (typeof S.mem.carNo[0] === 'number' ? [S.mem.carNo] : S.mem.carNo).filter((q) => q[2] > P.c) : [];
  let best = null;   // a car to take: not one it saw a player get into, nor one it gave up on lately
  for (const q of P.cars) { if (!q.free || q.v > 0.12 || no.some((n) => Math.hypot(q.x - n[0], q.y - n[1]) < 0.8)) continue;
    const d = Math.hypot(q.x - P.me.x, q.y - P.me.y); if (d < 4 && (!best || d < best.d)) best = { x: q.x, y: q.y, d, L: q.L }; } return best; }
function botJack(P, S, out) {   // Carjack: to the car's door and the door key; two presses that got it nowhere — "Zajęte": that car is left alone a while
  const q = botCarNear(P, S); if (!q) return; if (q.d - q.L / 2 >= 0.55) { botNavTo(P, S, q.x, q.y, out, true); return; } if (P.c - S.doorC <= 30) return;
  const J = S.jack && Math.hypot(S.jack[0] - q.x, S.jack[1] - q.y) < 0.5 ? S.jack : (S.jack = [q.x, q.y, 0]);
  if (++J[2] > 2) { botCarNo(S, q.x, q.y, P.c, 600); S.jack = null; return; } S.door++; out.door = S.door; S.doorC = P.c; S.outTry = 0; }
function botDrive(P, S, out) {   // in a car (Carjack, D9): crude pure pursuit with digital keys until AI-B5; out again when the job is done or stuck
  const me = P.me, R = P.map.rules, v = me.car ? me.car.v : 0; if (S.inCarC < 0 || S.inCarC > P.c) S.inCarC = P.c; S.jack = null;
  const cop = P.c - S.mem.copC < 200, F = botRecall(P, S), Fc = Object.values(S.mem.foes).find((f) => !f.dead && f.foot === false && P.c - f.c < 60);   // (AI-B6a:
  // a foe in a car seen lately — the bot stays at the wheel while its eyes catch up)
  const ag = (f) => (BOT_PURSUE.intercept ? Math.min(BOT_PURSUE.look, P.c - f.c) : 0);   // (AI-B6a: where a remembered car foe has got to by now)
  const go = (f) => (typeof botUlicaGo === 'function' ? botUlicaGo(P, S, f, ag(f)) : [f.x + f.vx * ag(f), f.y + f.vy * ag(f)]);   // (v285b, D2927: his car along the streets)
  const goal = cop ? [me.x + (me.x - S.mem.copX) * 4, me.y + (me.y - S.mem.copY) * 4] : F ? (F.f.foot === false ? go(F.f)
    : [F.f.x, F.f.y]) : Fc ? go(Fc) : (!cop && botHuntPick(P, S)) ? S.hunt.slice(0, 2) : S.roam;   // (Z125 D1411: a dot on its map)
  const T = botSees(P, S);   // (a foe near: noticed only after its reaction time, as a shot is)
  if (T && !T.f.foot && !(me.car && me.car.wreck)) { S.inCarC = P.c; S.pursue = botPursue(P, S, T.f, out); return out; }   // AI-B6a: a foe in a car — after it
  const leave = (T && T.d < 3) || P.c - S.inCarC > (cop || S.hunt ? 900 : 450) || S.dstk >= 3;   // (or 120 steps stuck; hunting: as long as running from the police)
  if (leave || !goal || (me.car && me.car.wreck)) { out.brake = 1; if (v < 0.04 && P.c - S.doorC > BOTCAR.again) {   // D76: pressed again until out
      S.door++; out.door = S.door; S.doorC = P.c; S.outTry++; botCarNo(S, me.x, me.y, P.c, BOTCAR.no); }   // (the car it leaves: not again for a while)
    if (S.outTry >= 2 && P.c - S.doorC < BOTCAR.rock) { out.brake = 0; if ((S.outTry >> 1) & 1) out.back = 1; else out.throttle = 1; }   // (the door will not open: rock it)
    return out; }
  S.outTry = 0; const gx = Math.max(1, Math.min(P.map.w - 1, goal[0])), gy = Math.max(1, Math.min(P.map.h - 1, goal[1])), N = S.nav;
  if (P.c - N.c > 45 || !N.path.length) { N.path = botPath(P.map, me.x, me.y, me.lay, gx, gy, null, false, null); N.c = P.c; }
  while (N.path.length > 1 && Math.hypot(N.path[0][0] - me.x, N.path[0][1] - me.y) < 1.2) N.path.shift();
  const RP = botRoadPath(P.map, me.x, me.y, gx, gy);   // AI-B5 (D94): on the estate along the streets; pure pursuit, pulses, v_max(r) (bot_drive.js)
  const Hw = !RP && S.hunt && goal && goal[0] === S.hunt[0] && goal[1] === S.hunt[1] && (P.radar || []).find((q) => q.id === S.hunt[2] && q.way);   // Z125 (D1411): the
  const way = Hw && Hw.way.length > 1 ? botKeepRight(Hw.way.slice(0, -1)).concat([goal]) : null;   // streets' way to the dot it hunts (bot_percept.js botRadar)
  botDriveTo(P, S, RP || way || (N.path.length ? N.path.map((q) => [q[0], q[1]]) : [[gx, gy]]), out);
  if (P.c - N.sc >= 40) { S.dstk = Math.hypot(me.x - N.sx, me.y - N.sy) > 0.3 ? 0 : S.dstk + 1; N.sx = me.x; N.sy = me.y; N.sc = P.c; }
  if (S.dstk) { out.throttle = 0; out.back = 1; out.steer = -out.steer; } return out; }
function botBrain(P, S) {   // one step of thinking: the Percept of the step that just ended → the keys for the next step (one step late, as yours)
  const me = P.me, out = { throttle: 0, brake: 0, back: 0, steer: 0, fire: 0, next: 0, prev: 0, horn: 0, drift: 1, sprint: 0, jump: 0, door: S.door };
  botRemember(S, P, S.ch); botLaneSee(P, S); S.aim = null;   // (AI-B3: the busy streets it sees)
  if (me.dead || me.busted || me.entering) { S.af.id = null; S.burst = { on: 0, off: 0 }; S.lastSw = 0; return out; }
  if (me.cuff) { out.jump = P.c % BOT_CUFF[S.ch.lvl - 1] === 0 ? 1 : 0; return out; }   // Z149: in cuffs it hammers jump (bot_chars.js)
  const fr = P.tryb && P.tryb.walka;   // Z125 (zboty2, D1493): a deathmatch — its bots fight as in free play (tryb_dm.js)
  if (P.tryb && !fr && !me.foot) { S.lastSw = 0; return botTryb(P, S, out); }   // M6 (ztryb, D627): in a mode's match its bot drives as its HUD tells, any other bot out of its way (bot_tryb.js)
  if (!me.foot && S.k1 && P.game && P.game.hold === 'me' && P.game.mode === 'hold') { out.brake = 1; S.lastSw = 0; return out; }   // v283fixC (D3127): K1's
  // 'hold' with the bag in a car — it sits there till its time is up (bot_k1.js)
  if (!me.foot) { botDrive(P, S, out); S.lastSw = 0; return out; } S.inCarC = -1e9;   // v276 (D2215): on foot the ride's clock is cleared — the next car is a new ride
  if (me.stair || me.up) { botOffRoof(P, S, out); S.lastSw = 0; return out; } S.stair = null;   // Z104, Z20: off the fire escape and the roofs first
  if (me.swim) { botSwim(P, S, out); S.lastSw = 0; return out; } S.sw = null;   // K6: out of the river by the steps
  if (me.under) { out.throttle = 1; S.lastSw = 0; return out; }   // Z125 (zboty, D1413): in an underpass (przejscie.js) — on along it and out at its end, as you walk it
  if (S.k1) { if (!botBag(P, S, out)) botRoam(P, S, out); botDodge(P, S, out); S.lastSw = 0; return out; }   // AI-B3: the courier's rival (bot_k1.js)
  if (P.tryb && !fr) { botTryb(P, S, out); botDodge(P, S, out); S.lastSw = 0; return out; }   // M6 (ztryb, D627): on foot the same — no fight while a match is on (bot_tryb.js)
  if ((P.c + S.id) % BOT_HYST.every === 0 || (S.mode === 'fight' && !botSees(P, S))) botChoose(P, S);
  const T = botSees(P, S);
  if (S.mode === 'fight' && T) botFight(P, S, out, T);
  else if (S.mode === 'grab') botGrab(P, S, out);
  else if (S.mode === 'chase') { const F = botRecall(P, S), rk = F && typeof botRakPrzew === 'function' && botRakPrzew(P, S, F, out);   // (v276c, D2110: bot_rakieta.js)
    const cu = F && !rk && typeof botUlicaChase === 'function' ? botUlicaChase(P, S, F, out) : null;   // (v285b, D2926: bot_ulica.js — the cut-off, the wait at the exit)
    if (F && !rk && cu !== true && !botPrzewWait(P, S, F, out)) { const age = Math.min(20, P.c - F.f.c), gx = cu ? cu[0] : F.f.x + F.f.vx * age, gy = cu ? cu[1] : F.f.y + F.f.vy * age;
    if (botNavTo(P, S, gx, gy, out, S.ch.sprint, F.f.z) || Math.hypot(gx - me.x, gy - me.y) < 0.6) { S.searched[F.id] = F.f.c; S.nav.no = false; } } }
  else if (S.mode === 'retreat' || S.mode === 'hide') { const F = T ? T.f : S.mem.foes[String(S.tgt)]; if (F) (S.mode === 'hide' || (S.ch.stand && S.mode === 'retreat') ? botHide : botFrom)(P, S, out, F.x, F.y, true); }
  else if (S.mode === 'evade') botFrom(P, S, out, S.mem.copX, S.mem.copY, true);
  else if (S.mode === 'carjack' && S.car) botJack(P, S, out);
  else if (S.mode === 'hunt' && S.hunt) botHunt(P, S, out);
  else if (S.mode === 'patrol' && S.trasa) botPatrol(P, S, out);   // Z125 (v276c, D2111): bot_trasa.js
  else botRoam(P, S, out);
  botDodge(P, S, out); if ((out.fire && S.aim && S.aim.gun && S.aim.gun !== me.weapon) || out.next || out.prev) out.fire = 0;   // (never in the step of a switch:
  // the game turns the ring first, the shot would leave from the next gun)
  S.lastSw = out.next || out.prev ? 1 : 0; return out; }
// Z125 (zboty, D1411, OWN): Hunt — nothing in sight or memory, a dot on its corner map (the Percept's radar, bot_percept.js): there, at a run, in
// a car when it is far and one stands by (Carjack, then botDrive to the dot). A human's dot weighs more (BOTHUNT.human: a match against you is
// what a solo game is for); the dot it follows is kept while it is on the map, its last place when it drops off (inside the eyes' reach): it
// walks there and looks — then roams as before. Plain JSON: S.hunt = [x, y, id, step].
const BOTHUNT = { u: 0.3, aggr: 0.2, bare: 0.06, drive: 20, jack: 0.45, jackK: 0.35, human: 0.6, reach: 1.5, stale: 1500 };
function botHuntPick(P, S) {   // → { x, y, id, d } the dot it hunts (S.hunt kept up to date), or null
  const me = P.me, R = P.radar || []; let best = null, bw = 1e9;
  for (const q of R) { const d = Math.hypot(q.x - me.x, q.y - me.y), w = d * (q.bot ? 1 : BOTHUNT.human) * (S.hunt && S.hunt[2] === q.id ? 0.8 : 1); if (w < bw) { bw = w; best = { ...q, d }; } }
  if (best) { S.hunt = [best.x, best.y, best.id, P.c]; return best; }
  if (S.hunt && (P.c - S.hunt[3] > BOTHUNT.stale || Math.hypot(S.hunt[0] - me.x, S.hunt[1] - me.y) < BOTHUNT.reach)) S.hunt = null;
  return S.hunt ? { x: S.hunt[0], y: S.hunt[1], id: S.hunt[2], d: Math.hypot(S.hunt[0] - me.x, S.hunt[1] - me.y) } : null; }
function botHunt(P, S, out) {   // on foot to the dot (botNavTo's window: the nearest reached cell when it is further); no way there — given up a while
  const H = S.hunt; if (botNavTo(P, S, H[0], H[1], out, S.ch.sprint) && S.nav.no) { S.nav.no = false; S.hunt = null; S.block.hunt = P.c + BOT_HYST.block; } }
function botPrzewWait(P, S, F, out) {   // Z125 (v275o, D1992): Chase — wait for him at the corner, the body on where he went out of sight (bot_memory.js BOTPRZEW)
  const me = P.me, f = F.f, Z = BOTPRZEW, age = P.c - f.c; if (!Z.on || !(S.ch.lvl >= 2) || age > Z.wait || !botArmed(me) || f.foot === false || !age) return false;   // (age 0:
  // in view far off — BOTWID: nothing to wait for, it goes after him)
  const d = Math.hypot(f.x - me.x, f.y - me.y); if (d < Z.near || d > Z.far || botDraw(S, f.c * 13 + Number(F.id)) >= Z.camp0 + Z.campK * S.ch.camp) return false;
  if (!botClearFixed(P.map, me.x, me.y, f.x, f.y)) return false; const a = Math.min(8, age);
  const [wx, wy] = typeof botUlicaGo === 'function' ? botUlicaGo(P, S, f, a) : [f.x + f.vx * a, f.y + f.vy * a];   // (v285b, D2926: along his street)
  out.throttle = 0; out.back = 0; out.steer = botSteerTo(P.map.rules, me.h, me.turnT, botBear(wx - me.x, wy - me.y), 3); S.przew = f.c; return true; }
