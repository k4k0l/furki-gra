// @furki rank=1230 core
// @furki export=botPercept,botFrame,botSeesPlayer
// furki bots — AI-B2 (MANIFEST-AI §5.3; D79, D80 OWN): the Percept — what a human in the bot's seat has on his screen and in his ears,
// built by the host from the world (with the seat and bot_sight.js, the only bot code that reads W) and handed to the brain, which never sees
// the world. Sight: exactly what the bot's screen shows (bot_sight.js — its own camera, the tilted view, whatever a building or the deck
// hides). A player in a car is a car like any other: he is a foe (and the car his) only when the bot saw him get into that car on its screen,
// and only while it can still follow that car (100 steps out of sight and it has lost it). Its own state exactly, as the HUD shows it.
// Hearing (D40 before F2b, D80): every sound only as { kind, loud } — no place, no direction; a human hears it mono, at the same loudness.
const BOT_FRAME = { w: 5.9, h: 5.9 * 0.75 };   // the view in blocks at zoom 1: render.js 5.9·h across, the 4:3 game screen
function botFrame(W, P) { return botView(W, P).F; }   // the bot's frame [x0, y0, x1, y1] on the ground: centred on it plus the camera's lead
const botIn = (F, x, y, m = 0) => x >= F[0] - m && x <= F[2] + m && y >= F[1] - m && y <= F[3] + m;
// how loud a sound is to a human (sound.js gains; ≥ 0.6 loud, ≥ 0.25 middling, else quiet) — the class is all the bot gets
const BOT_LOUD = { boom: 3, kill: 2, glass: 2, splash: 2, knock: 2, carry: 2, crush: 2 };
function botLoud(e) {
  if (e.type === 'shot') return e.w === 'flame' ? 1 : 2; if (e.type === 'wall' || e.type === 'veh') { const g = 0.12 + (e.u || 0) * 2.2; return g >= 0.6 ? 3 : g >= 0.25 ? 2 : 1; }
  if (e.type === 'bark') return 0.3 * (e.vol ?? 1) >= 0.25 ? 2 : 1; return BOT_LOUD[e.type] || 1; }
const botHeld = (Q) => { const k = Q.held !== undefined ? Q.held : Q.weapon; return k && typeof WEAPON === 'object' && WEAPON[k] && WEAPON[k].kind !== 'gadget' ? k : null; };   // v283drab2 (D3151): the gun in his hands, as view_ludzie.js ludHeld draws it
const botFootZ = (f) => (f.swim ? LEVEL.water : levelOf(f.x, f.y, f.lay));   // the level a walker is drawn at (view_levels.js thingZ)
function botPercept(W, P, K) {   // the Percept of player P (a bot's seat) after this step; K: what its eyes have followed (the seat keeps it, plain JSON)
  const V = botView(W, P), F = V.F, f = P.foot, Vc = !f && P.car, st = f || (Vc && Vc.st) || { x: 0, y: 0, heading: 0 }, inv = P.inv || {}, c = W.cycle;
  K = K || {}; K.foot = K.foot || {}; K.car = K.car || {};
  const me = { id: P.id, x: st.x, y: st.y, h: st.heading, foot: !!f, hp: P.hp ?? 100, dead: P.dead || 0, busted: P.busted || 0, entering: !!P.entering,
    inv: { pistol: inv.pistol || 0, mg: inv.mg || 0, rocket: inv.rocket || 0, flame: inv.flame || 0 }, weapon: P.weapon || null, cool: P.cool || 0,
    lastSwitch: P.lastSwitch || 0, fireLock: !!P.fireLock, wanted: P.wanted || 0, frags: P.frags || 0, score: P.score || 0, z: f ? footZ(f) : Vc ? vehZ(Vc) : 0,
    stam: f ? f.stam ?? SPRINT.max : 0, sprinting: !!(f && f.sprinting), turnT: (f && f.turnT) || 0, hop: !!(f && f.hop), down: (f && f.down) || 0, cuff: !!P.cuff,
    swim: !!(f && f.swim), under: !!(f && f.pp), roof: !!(f && (f.roof || f.stair || f.climb || f.fall)), stair: !!(f && f.stair), up: !!(f && f.roof), fall: !!(f && f.fall), lay: V.lay,
    car: Vc ? { v: Vc.st.v, phi: Vc.st.phi, L: Vc.t.L, W: Vc.t.W, wreck: Vc.state === 'wreck', boat: !!Vc.t.boat, cls: Vc.t.p } : null };   // (AI-B5: its own car's class)
  const seen = new Map(), carVis = (U) => { if (!seen.has(U)) seen.set(U, botCarVis(V, U)); return seen.get(U); }, foes = [];
  const jeden = P.lgLowca ?? P.gangCel;   // (P3, zsz1 D743: a bounty hunter sees one foe — his mark; P9, zpamiec D1397: a gang's boy too)
  for (const Q of W.players) { if (Q === P || (jeden != null && Q.id !== jeden)) continue;
    if (Q.foot) { delete K.car[Q.id]; const q = Q.foot; if (!botWalks(Q) || !botVis(V, q.x, q.y, botFootZ(q), 0.1, false)) continue; K.foot[Q.id] = c;
      const e = { id: Q.id, x: q.x, y: q.y, h: q.heading, foot: true, dead: (Q.dead || 0) > 0, down: q.down > 0, z: footZ(q), name: Q.name || null,
        gun: botHeld(Q) };   // (D3151: the gun in his hands)
      if (BOTWID.on && !botVis(V, q.x, q.y, botFootZ(q), 0.1, false, true)) e.far = true; foes.push(e); continue; }   // (v278d, D2281: seen on the wide screen only)
    const U = Q.car; if (!U) continue; let k = K.car[Q.id]; const vis = carVis(U);
    if (!k && vis && K.foot[Q.id] >= c - 3) k = K.car[Q.id] = { c };   // it saw him get into this car
    if (k && vis) k.c = c; if (k && c - k.c > 100) { delete K.car[Q.id]; k = null; }   // (lost from sight too long: one car among many)
    if (k && vis) { const e = { id: Q.id, x: U.st.x, y: U.st.y, h: U.st.heading, foot: false, dead: (Q.dead || 0) > 0, down: false, z: vehZ(U), name: Q.name || null };
      if (BOTWID.on && !(botCarVis(V, U, true) && botOnScr(V, ...botPj(V, U.st.x, U.st.y, e.z), true))) e.far = true; foes.push(e); } }   // D2761: its gun
  // only at a car whose middle is on its old screen — not one with only a corner in it (z125: a pistol at a car 2.6 b off, its nose on screen)
  const fx0 = F[0] - 1, fy0 = F[1] - 1, fx1 = F[2] + 1, fy1 = F[3] + 1, near = (x, y) => x >= fx0 && x <= fx1 && y >= fy0 && y <= fy1;   // (the frame and 1 b round it:
  // a thing up or down a level is drawn a little off its ground spot)
  const shots = []; for (const s of W.shots) if (botIn(F, s.x, s.y)) shots.push({ x: s.x, y: s.y, vx: s.vx, vy: s.vy, w: s.w, mine: s.pid === P.id, cop: s.by === 'cop' });
  const drv = new Map(); for (const Q of W.players) if (!Q.foot && Q.car) drv.set(Q.car, Q);
  const cars = []; for (const U of W.veh) { if (!botIn(F, U.st.x, U.st.y, U.t.L / 2 + 1.2) || !carVis(U)) continue; const D = drv.get(U);
    const pl = D && D !== P && K.car[D.id] ? D.id : null, [vx, vy] = velOf(U.st), cop = !!(U.t.police || U.cop), wreck = U.state === 'wreck', boat = !!U.t.boat;
    cars.push({ x: U.st.x, y: U.st.y, h: U.st.heading, vx, vy, v: U.st.v, L: U.t.L, W: U.t.W, cop, chase: cop && ((U.cop && U.cop.mode === 'chase') || U.lightsT > 0),
      pl, free: !cop && !wreck && !boat && pl == null && U !== Vc, wreck, boat, mine: !!Vc && U === Vc }); }   // (chase: its light bar flashing)
  const peds = []; for (const p of W.peds) if (near(p.x, p.y) && p.mode !== 'dead' && p.mode !== 'gone' && p.mode !== 'carried'
    && !(p.mode === 'swim' && underDeck(p.x, p.y))   // (Z117 port: a swimmer under a fixed deck is not drawn)
    && botVis(V, p.x, p.y, p.mode === 'swim' ? LEVEL.water : levelOf(p.x, p.y), 0.1, true)) peds.push({ x: p.x, y: p.y, cop: p.mode === 'cop' || !!p.cop });
  const crates = []; (W.crates || []).forEach((q, i) => { if (near(q.x, q.y) && botVis(V, q.x, q.y, groundZ(q.x, q.y), CRATE.r, true))
    crates.push({ i, st: q.st, type: q.st === 'item' ? q.type : null }); });
  const props = []; for (const q of W.props || []) if (near(q.x, q.y) && !q.gone && q.kind !== 'trash' && botVis(V, q.x, q.y, groundZ(q.x, q.y), q.r, true))
    props.push({ x: q.x, y: q.y, r: q.r });   // K19, K22: a bin, a melon, a hydrant — a shot stops on it
  for (const q of W.hydrants || []) if (near(q.x, q.y) && !q.broken && botVis(V, q.x, q.y, groundZ(q.x, q.y), JET.r, true)) props.push({ x: q.x, y: q.y, r: JET.r + 0.03 });
  const sounds = []; for (const e of W.sfx) if (e.to == null || e.to === P.id) sounds.push({ kind: e.type + (e.type === 'shot' && e.w ? ':' + e.w : ''), loud: botLoud(e) });
  const dyn = {}; if (!MAPCAP.city && W.draw && botIn(F, bridgeX(RIVER.draw), (RIVER.y0 + RIVER.y1) / 2, 2.5)) dyn.drawUp = !!(gatesDown(W) || W.draw.a > 0);   // M3: gates, leaves
  const G = W.game, b = W.bag, h = b && b.holder, H = h && isPtok(h) ? pOf(W, h) : null;   // AI-B3: what the courier's bar and arrows tell a human
  const game = G && !G.over && G.drop ? { mode: G.mode, bag: b ? [b.x, b.y] : null, drop: [G.drop.x, G.drop.y], inCar: !!(H && !H.foot),
    hold: !h ? 'none' : !isPtok(h) ? 'courier' : h === ptok(P) ? 'me' : 'foe' } : null;
  const tryb = typeof trybSeen === 'function' ? trybSeen(W, P) : null;   // M6 (ztryb, D627): what a mode's HUD tells a bot of it (tryb.js; null: none)
  const lgo = !tryb && typeof lgSeen === 'function' ? lgSeen(W, P) || (typeof gangSeen === 'function' ? gangSeen(W, P) : null) : null;   // P3 (zsz1, D743): a
  // bounty hunter told where his mark is (list_gonczy.js); P9 (zpamiec, D1397): a district's boy where the one he hunts is (gang.js)
  return { c, frame: F, me, foes, shots, cars, peds, crates, props, sounds, dyn, game, tryb: tryb || lgo, map: botMapOf(W), radar: botRadar(W, P, st, K) };
}
// Z125 (zboty, D1411, OWN): the corner map — what your HUD shows of the others (view_minimap.js: the estate whole, a town board 96 b round you),
// so a bot's HUD shows it too (MANIFEST-AI §5.3 „HUD: to samo co u człowieka”). Only the dots further than BOTRADAR.min (no frame reaches that
// far: what is nearer it must see with its eyes — ai_b2_fair_test 1), rounded to BOTRADAR.q b as a dot on a small map is; nobody in a car hidden.
const BOTRADAR = { win: 96, min: 24, q: 2, human: 0.6, wayC: 46 };
// At the wheel on a town board, the dot it would go for (the nearest, a human's weighed BOTRADAR.human as bot_brain.js BOTHUNT does) gets `way`:
// the streets' shortest way there (tryb.js trybRoute — the map's own streets, static knowledge a driver has, as a mode's GPS; kept in K for
// BOTRADAR.wayC steps) — so it drives round the water and the blocks, not at the dot (zboty: a tank drove into the bay after a dot over the water).
function botRadar(W, P, st, K) {   // → [{ id, x, y, foot, bot, way? }] the living players on the bot's corner map, beyond its eyes' reach
  const o = [], h = BOTRADAR.win / 2, r = (v) => Math.round(v / BOTRADAR.q) * BOTRADAR.q;
  for (const Q of W.players) { if (Q === P || Q.dead || Q.busted || (P.lgLowca != null && Q.id !== P.lgLowca)) continue; const q = Q.foot || (Q.car && Q.car.st); if (!q) continue;
    const dx = q.x - st.x, dy = q.y - st.y; if ((MAPCAP.city && (Math.abs(dx) > h || Math.abs(dy) > h)) || Math.hypot(dx, dy) <= BOTRADAR.min) continue;
    o.push({ id: Q.id, x: r(q.x), y: r(q.y), foot: !!Q.foot, bot: !!Q.bot }); }
  if (MAPCAP.city && o.length && !P.foot && P.car && K && typeof trybRoute === 'function') { let b = null, bw = 1e9;
    for (const q of o) { const w = Math.hypot(q.x - st.x, q.y - st.y) * (q.bot ? 1 : BOTRADAR.human); if (w < bw) { bw = w; b = q; } }
    const k = K.way; if (k && W.cycle - k[0] < BOTRADAR.wayC && k[1] === b.x && k[2] === b.y) b.way = k[3];
    else { b.way = trybRoute(st.x, st.y, b.x, b.y); K.way = [W.cycle, b.x, b.y, b.way]; } }
  return o; }
function botSeesPlayer(W, P, Q) {   // does P's screen show player Q (the tests' independent of the Percept's bookkeeping): on foot where drawn, or his car
  const V = botView(W, P); return Q.foot ? botWalks(Q) && botVis(V, Q.foot.x, Q.foot.y, botFootZ(Q.foot), 0.1, false) : !!Q.car && botCarVis(V, Q.car); }
if (typeof onPlayerGone === 'function') onPlayerGone((W, id) => { for (const b of W.bots || []) if (b.K) for (const m of [b.K.foot, b.K.car]) if (m) delete m[id]; });   // Z231 (D422)
if (typeof onPlayerGone === 'function') onPlayerGone((W, id) => { for (const b of W.bots || []) { const S = b.S; if (!S) continue;   // Z231 (D422), v250: a gone player (here, not in
  delete S.searched[id]; delete S.mem.foes[id]; if (S.nz.id === id) S.nz.id = null; if (S.af.id === id) S.af.id = null; } });   // bot_brain.js: the brain never reads W) forgotten in the bot's own state — never hunted as a memory
if (typeof onPlayerGone === 'function') onPlayerGone((W, id) => { for (const b of W.bots || []) { const S = b.S; if (!S) continue;   // Z125 (v276c):
  for (const k of ['trail', 'trailC', 'rkv']) if (S.mem[k]) delete S.mem[k][id];   // D2208 (v276k): his last look's step (trailC) and walk (rkv) too
  if (S.trasa && S.trasa[2] === id) S.trasa = null; if (S.rak && Number(S.rak.id) === id) S.rak = null; } });   // (and no patrol or rocket plan for him)
// a gone player's places forgotten too (bot_trasa.js, D2111; bot_rakieta.js, D2110)
