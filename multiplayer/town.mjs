// The town through the room (CEL-MP MP2): the Osiedle adapter — join / leave / step / view — over the classic-script sandbox globals
// (newWorld, newPlayer, removePlayer, tick, posOf, eventsFor, sfxFor). One room owns one world. The guest builds the fixed town itself from
// the seed and the map (static data once, in the greeting); every frame carries only what moves, round each player's largest view.
import { netMapId } from './netmap.mjs';   // Z117 slice 9: the estate keeps 'osiedle-town-2'; the big town (?map=miasto) has its own id
const CITYID = typeof CITY !== 'undefined' && CITY ? CITY.id : null;   // Z228: the map's own id (zatoka)
export const MAP = netMapId(typeof CITY !== 'undefined' && !!CITY, typeof PORTON !== 'undefined' && PORTON, CITYID);   // (a page of the other map cannot join)
export const VIEW = { w: 12.1, h: 9.13, margin: 3, lead: 10, slack: 2 };   // the widest frame a player can see (5.9 × 4.45 × the highest camera, 2.05)
// + 3 b; Z117 slice 9 (the verifier): ahead of a moving car as far as his prediction shows him ahead of the frame — up to `lead` steps of its
// velocity (≈ 430 ms: an RTT up to ~300 ms), less the `slack` the margin already gives past the longest body (a bus: 0.92 b); was 9.1 high
const crashArm = (W, V) => !!(W.tryb && !W.tryb.guest && W.tryb.st === 'on' && V.tryb != null && V.tryb === W.tryb.n && V.trybL == null);   // znet2 (D1171): as
// tryb.js trybArmour for a crash — a match's car smashed, never a wreck (the guest's prediction caps its damage there)
const r3 = (v) => Math.round(v * 1000) / 1000, r1 = (v) => Math.round(v * 10) / 10, r4 = (v) => Math.round(v * 1e4) / 1e4;
function jetsIn(W, near) {   // lanrc (mp2_budget: dense p95 at its 2.5 KB): the K22 water jets whose mouth or reach is in his view — the picture and the
  // prediction's fields (predict.mjs) only use those round him; before every jet of the town went in every frame (one 40–50 B, its clock ticks)
  const out = []; for (const J of W.jets || []) { if (J.x == null) continue; const L = J.len || JET.len;
    if (near(J.x, J.y) || near(J.x + J.dx * L, J.y + J.dy * L)) out.push([r3(J.x), r3(J.y), r3(J.dx), r3(J.dy), J.t, J.life, r3(L)]); }
  return out.length ? out : null; }
const tail = (a) => { let n = a.length; while (n && !a[n - 1]) n--; return a.slice(0, n); };   // Z149: the trailing zeros off
const dyn = (V) => { const chase = V.cop && V.cop.mode === 'chase' && V.state !== 'wreck';   // MP3: a car moving on its own physics — where it slides, its wheel,
  if ((V.ai && !V.ai.hit && !V.ai.rejoin && !V.ai.lostT) || (V.st.v < 1e-4 && !V.st.w && !chase)) return 0;   // its spin; a chasing police car also its driver
  const d = [r1(V.st.phi), r3(V.st.delta || 0), r3(V.st.w || 0)];   // (copControl: reversing, stuck, whom it hunts, its engine)
  return chase ? d.concat([V.cop.revT || 0, V.cop.stuckT || 0, V.cop.target ?? 0, r3(engineOf(V))], typeof copEmpty === 'function' && copEmpty(V) ? [1] : []) : d; };   // zfix244: [7] empty
const brakes = (V) => { const ok = V.state !== 'wreck';   // MP3: the host steps it with the brake on (sim.js tick: its control) — a knocked or lost traffic driver,
  if (V.cop && ok) return V.cop.mode !== 'chase';   // a police car not chasing (copControl)
  return !!V.ai && !!(V.ai.hit || V.ai.rejoin || V.ai.lostT) && !(V.ai.rejoin && !V.ai.hit && ok) && !((V.stuckGas || V.roller || V.boat) && ok); };
const doorsOf = (W) => { const d = typeof GATES !== 'undefined' && GATES.on ? gateFrames(W) : null; return d ? { doors: d } : {}; };   // Z157: the bases' doors
// (one frame 0–6 each, sent only while one is not shut — gates.js)
const gameOf = (G) => [G.mode, G.round, G.drop ? r3(G.drop.x) : 0, G.drop ? r3(G.drop.y) : 0, G.to || 0, G.over ? G.over.winner : null, G.over ? G.over.c : 0];   // MP5
// znet (D1118, OWN): the boats in the ferry's lane while it waits for them — [x, y, the way it moves (phi), speed, its turn in the last step] each: the
// guest's prediction moves them on (predict.mjs laneStep) and lets the ferry go when the lane clears, as the host's does — a stand-in boat that never
// moved held his predicted ferry until a frame showed it crossing: 4 inputs of 0.16–0.64 b on its deck (z117_net_predict_test, the ferry held for a boat)
const laneBoats = (W) => W.veh.filter((V) => V.t.boat && Math.abs(fw(V.st.x, V.st.y) - FX.w) < FERRY.L / 2 + 0.8).map((V) => [Math.round(V.st.x * 1000) / 1000,
  Math.round(V.st.y * 1000) / 1000, Math.round((V.st.phi ?? V.st.heading) * 100) / 100, Math.round(V.st.v * 10000) / 10000,
  Math.round((V.prevH != null ? wrap(V.st.heading - V.prevH) : 0) * 100) / 100]);   // (ferry.js ferryLane's own test)
const EVLOG = { keep: 64 };   // znet (D1116): the frames carrying a log he has not acknowledged yet, kept by tick (VD.keep's 2.8 s)
const EVERY = 23;   // v166: the event log goes again at least this often (a step a frame: once a second at 23/s) — frames may be lost (Z117 port: the buoys too)
const FINE = 3;   // Z131 (v114): a vehicle this close to the player's own car comes with its exact state — a wedge (a wall, a bus) and a start
// from a standstill turn on the last digits; rounded to 0.001 the guest's car left the wall the other way (seed 9, Node 25, 30/s)
const fine = (V) => [V.st.x, V.st.y, V.st.heading, V.st.phi, V.st.v, V.st.delta || 0, V.st.yaw || 0, V.st.spin || 0, V.st.w || 0];
const sound = (e) => { const o = { type: e.type }; for (const k of ['u', 'd', 'vol', 'pan']) if (Number.isFinite(e[k])) o[k] = Math.round(e[k] * 100) / 100;
  if (e.w) o.w = e.w; return o; };   // Z109: a sound with what the sandbox's sound needs — how hard, how far, how loud, which gun (was its name only)
function sfxPack(L) {   // lanrc (mp2_budget: dense p95 at its 2.5 KB — ~5 identical {"type":"scrape"} a step in a swarm of cars): one sound the same to the
  // byte as an earlier one of this step is folded into it, n: how many (room.mjs Replica plays it n times — the guest hears every one, as before)
  const out = [], at = new Map(); for (const e of L) { const k = JSON.stringify(e), i = at.get(k); if (i == null) { at.set(k, out.length); out.push(e); }
    else out[i] = { ...out[i], n: (out[i].n || 1) + 1 }; } return out; }
const TOWNJOIN = { r: 2, turn: 2.4, apart: 0.6, near: 1 };   // Z117 slice 9 (OWN): with nobody walking in the town yet, a player joins round the sandbox's
// start — each a step on round a 2 b circle (then wider), on the nearest free pavement point (collide.js safeSpot: never in a building, ≥ 2.5 b from
// a wreck, clear of the cars), never within `apart` of another player (several joining at once landed on one spot)
function townSpot(W) { let k = 0; const S = CITY.places.start;
  return () => { let p = null, first = null, by = null; for (let t = 0; t < 18 && !by; t++) { const a = k++ * TOWNJOIN.turn, r = TOWNJOIN.r + Math.floor(t / 6);
    p = safeSpot(W, S.x + Math.sin(a) * r, S.y + Math.cos(a) * r);
    if (W.players.some((Q) => Q.foot && Math.hypot(Q.foot.x - p.x, Q.foot.y - p.y) < TOWNJOIN.apart)) continue;
    first = first || p; if (Math.hypot(p.x - S.x, p.y - S.y) <= r + TOWNJOIN.near) by = p; }   // (by the start: within its circle's r + near of it — a start
  // in a junction: its near corner, not the pavement past the cross street the circle's spot is nearest)
  p = by || first || p; return [p.x, p.y, S.heading || 0]; }; }
const AHEAD = { d: 3, k: 0.9 };   // zfix241 (D351, OWN): a guest is born where the first walker is, facing his way — with ArrowUp he walks off. v241's
// traffic left that walker 1.2 b before a tree's trunk (z269-menu-http: 0.04–0.43 b in 2 s). A spot counts when a player's walk from it, held
// `d` b along that way, makes every step at least `k` of a full one (the game's own push: buildings, fences, trunks, cars standing there),
// never into the water, from a pavement (not a carriageway: cement.js onPavement)
const eyeAt = ([x, y]) => ({ id: -1, foot: { x, y, heading: 0, walking: false, down: 0 }, cam: { h: 1, LE: 0, LN: 0 }, inv: {}, hp: 0, wanted: 0 });   // Z311 (D417): the free
// camera's point as a player that is nobody (view(id, { at })): no car, no weapon, never in W.players
function roomAhead(W, x, y, h) { if (typeof onPavement === 'function' && !onPavement(x, y)) return false;
  const sx = Math.sin(h * D2R) * WALK, sy = Math.cos(h * D2R) * WALK; let px = x, py = y;
  for (let i = 0, n = Math.ceil(AHEAD.d / WALK); i < n; i++) { const [nx, ny] = pushOutCircle(px + sx, py + sy, 0.1, W);
    if (Math.hypot(nx - px, ny - py) < AHEAD.k * WALK || inWater(nx, ny)) return false; px = nx; py = ny; }
  return true; }
export function createTown(seed = 7, opts = {}) {   // opts.match: 'deliver' | 'hold' — MP5's courier match (the estate, a board with KIT.courier; courier.js)
  const W = newWorld(seed); removePlayer(W, 0);   // the room's players join one by one
  W.netRoom = true;   // D527 (v249, hose.js hoseFling): in a room the hydrant's and the cannon's water slides people as v248, no puppets of the living
  if (Number.isFinite(opts.pogSeed)) W.pogSeed = opts.pogSeed | 0;
  if (typeof odrPoints === 'function') odrPoints();   // Z392 (D760): the spawn points worked out before the first step, never mid-game
  W.police = opts.police || 'off';   // Z150 (D122): the host's choice before the room starts; zlan (Z471, D1056, Michał 28.12): 'off' by default ('mild', 'full' as solo)
  if (opts.konwoj && typeof konwojArm === 'function') konwojArm(W);   // Z414 (zkonwoj, D1340): the host page's room — the cash convoy on its clock (konwoj.js)
  if (opts.match && (!CITY || MAPCAP.courier)) startMatch(W, opts.match);   // Z379 (zkurier, D1152): a town board whose data has the courier too
  let nid = 1; const nidOf = (o) => o.nid || (o.nid = nid++);   // a net id: given at first sight, never reused (W.veh / W.peds objects)
  const gGhost = new WeakMap(); let gSeq = 1e9;   // Z311 (D417): netgore.js hands its ids (NETGORE.ids, seq) at first sight — ragnet's puppets in a view —
  const peekGore = (f) => { if (typeof NETGORE !== 'object' || !NETGORE || !NETGORE.ids) return f(); const ids = NETGORE.ids, seq = NETGORE.seq;   // so in a spectator's
    NETGORE.ids = { get: (q) => ids.get(q) ?? gGhost.get(q), set: (q, i) => { gGhost.set(q, i); return NETGORE.ids; } }; NETGORE.seq = gSeq;   // view a new one is his
    try { return f(); } finally { gSeq = NETGORE.seq; NETGORE.ids = ids; NETGORE.seq = seq; } };   // (over 1e9), the players' ids and count as without him
  const ghost = new WeakMap(); let gn = 0; const peekNid = (o) => o.nid || ghost.get(o) || (ghost.set(o, -(++gn)), -gn);   // Z311 (D417): a spectator's net id — a ghost one (< 0), never a new
  const BOTMP = { first: 101, lvl: 3 }, taken = new Set(); let botNext = BOTMP.first, hiPage = 0;   // AI-B8 (D104): the room's bots; seats kept for guests (hiPage: the highest page id seen)
  const SEATS = opts.seats || 8, added = [];   // Z231 (D421): the world holds at most SEATS players — the pages, the seats bots keep for them, the room's bots
  const k1 = () => !!(W.game && W.game.to);   // (a courier match: the bots play K1, bot_k1.js)
  const jobK = new Map();   // Z238: each player's job key, a counter as the door's (jobs.js jobPresses)
  const doors = new Map(), town = CITY ? townSpot(W) : null, hd = (q) => Math.atan2(q.tx - q.x, q.ty - q.y) / D2R, spawnAt = () => {
    const walk = W.peds.filter((q) => q.mode === 'walk'), p = walk.find((q) => roomAhead(W, q.x, q.y, hd(q))) || (town ? null : walk[0] || W.peds[0]);
    return p ? [p.x, p.y, hd(p)] : town(); };   // where a walker is (Z117 slice 9: the town has nobody yet when the host joins — its people are born round
  // the players — then by the sandbox's start); zfix241 (D351): a walker with room ahead of him, else (the town) by the start as the host
  const crates0 = (W.crates || []).length;   // (the crates every guest's copy starts with; a later one comes with its place)
  const LOOKC = new WeakMap();   // v283perfA: car → [the step, its look code] (view_cars.js carCode once a step, not once a guest)
  const NF = NETF.host();   // A2 (D355): the frame's keys from NETF entries (netf.js, netf_keys.js) — what was told to whom, per entry
  return {
    ...NF.maps(),   // (each entry's per-guest map as before: crateSent, fenceSent, … — z231_leave_test)
    world: W, seed, opts,   // (v245: what the town was made with — the match record's, trybuna.mjs TB.host)
    vdelta: true,   // Z231c (D454): room.mjs codes this game's cars and people against a guest's acknowledged frame (vdelta.mjs)
    welcome(id) { return { map: MAP, seed, you: id }; },
    join(id) { if (taken.has(id)) { const P = botLeave(W, id); taken.delete(id); doors.set(id, (P && P.doorSeen) || 0); jobK.set(id, (P && P.jobSeen) || 0); return; }   // back: his seat again
      this.seat(); hiPage = Math.max(hiPage, id);   // Z231 (D421): a full world frees a seat for a page first
      const o = typeof odrJoin === 'function' ? odrJoin(W) : null, [x, y, h] = o || spawnAt(), P = newPlayer(W, id, x, y, h); doors.set(id, 0); jobK.set(id, 0);
      if (o) odrShieldStart(W, P);   // Z392 (D760, D761): a guest on a spawn point out of the others' sight, protected (odrodzenie.js); the host — as before
      if (typeof gadgetKit === 'function') gadgetKit(W, P); },   // Z189: a drone and an RC car each (gadgets.js)
    leave(id, played = true) { this.forget(id);   // Z231: his page is gone (a page back at a kept seat starts its copy afresh)
      if (opts.takeover && played && W.players.some((Q) => Q.id === id)) { botTake(W, id, BOTMP.lvl, k1()); taken.add(id); return; }   // AI-B8:
      // a bot keeps it (Z117 slice 9: not the seat of a page that never played — it closed at the welcome)
      removePlayer(W, id); doors.delete(id); jobK.delete(id); },
    forget(id) {   // Z231 (GitHub #3 §2): what was sent to a page that left — every per-guest map below drops him (they grew with every guest ever seen)
      for (const S of [this.looks, this.turSent, this.evSent]) if (S) S.delete(id);
      NF.forget(id); },   // A2 (D355): what the NETF entries told him (netf.js) — the drag strip's too (Z278 forgot to)
    kept(id) { return taken.has(id); },   // (room.mjs rejoin: a seat a bot keeps for him)
    watcher() { return { NF: NETF.host(), looks: new Map(), turSent: new Map(), evSent: new Map() }; },   // Z311 (D417): a spectator's own
    has(id) { return W.players.some((Q) => Q.id === id) || (id >= BOTMP.first && id < botNext); },   // Z231 (D421): room.mjs gives a page no id a bot of the room has
    // or ever had (both counted from 101 on; review z231b: a departed bot's id went to a new page, old V.outBy pointed at him — korek.js, carBlame)
    idMaps() { return { doors, jobK, taken }; },   // Z231: the seats' own per-id state (the soak and the seats' test read their sizes)
    seat() {   // Z231 (D421): with SEATS players in the world the oldest kept seat goes (its bot and player leave), then the newest room bot; the room's
      // own limit (room.mjs capacity) refuses a 9th page — so a guest's leave can no longer add a player for good (v244: 16 players after 10 min)
      while (W.players.length >= SEATS) { const id = taken.size ? taken.values().next().value : added.length ? added[added.length - 1] : null; if (id == null) return;
        botLeave(W, id); removePlayer(W, id); taken.delete(id); doors.delete(id); jobK.delete(id); this.forget(id); const a = added.indexOf(id); if (a >= 0) added.splice(a, 1); } },
    addBot(lvl = BOTMP.lvl) { if (W.players.length >= SEATS) return null;   // Z231 (D421): no seat — the page says so
      let id = botNext++; while (W.players.some((Q) => Q.id === id) || id <= hiPage) id = botNext++;   // (a page's id counted up to 101 on: the bot takes the next id no page ever had)
      const [x, y, h] = CITY ? botSpot(W, id - BOTMP.first) : spawnAt(), C = BOT_CHARS[(id - BOTMP.first) % BOT_CHARS.length];
      // (a bot of the room, '… [BOT]'; in the town where the sandbox seats its bots: a pavement 7–16 b from the host, out of everyone's sight)
      const b = botSeat(W, id, x, y, h, lvl, C.name); if (k1()) b.S.k1 = true; added.push(id); return id; },
    police(m) {   // zlan (Z471, D1056): the host's page turns the police on while he is still alone in his room — polSet as the solo game's
      // USTAWIENIA (police_modes.js); → true when it changed. The match's record keeps it as an event (trybuna.mjs 'p'), the guests read it per frame
      if (!['off', 'mild', 'full'].includes(m) || m === W.police) return false; if (typeof polSet === 'function') polSet(W, m); else W.police = m; return true; },
    removeBot(id) { if (taken.has(id)) return; botLeave(W, id); removePlayer(W, id); this.forget(id); if (added.includes(id)) added.splice(added.indexOf(id), 1); },
    step(inputs) {   // inputs: Map id → { throttle, brake, back, steer, door: new presses, fire, horn, … } (room.mjs counts one-off actions)
      const players = {};
      for (const [id, c] of inputs) { const d = (doors.get(id) || 0) + (c.door || 0), jk = (jobK.get(id) || 0) + (c.job || 0); doors.set(id, d); jobK.set(id, jk);
        players[id] = { throttle: c.throttle, brake: c.brake, back: c.back, steer: c.steer, fire: c.fire ? 1 : 0, horn: c.horn ? 1 : 0, next: c.next ? 1 : 0,
          prev: c.prev ? 1 : 0, sprint: c.sprint ? 1 : 0, jump: c.jump ? 1 : 0, drift: c.drift ? 1 : 0, door: d, job: jk, ...(c.tap != null ? { tap: c.tap } : {}),
          ...(c.pedal != null ? { pedal: c.pedal } : {}) }; }   // (Z149:
        // tap — the fire key's key-downs this step, the cuff bar's presses; an older page sends none; Z353: an analog pedal's depth, room.mjs PEDAL)
      if (W.bots) { const bc = botControls(W); for (const k of Object.keys(bc)) if (!(k in players)) players[k] = bc[k]; }   // AI-B8: the bots' keys
      tick(W, { players }); this.lastSfx = W.sfx.slice(); if (W.bots) botsThink(W); W.sfx.length = 0;   // (they look and listen after the step)
    },
    view(id, watch, net) { return watch ? peekGore(() => this.look(id, watch)) : this.look(id, null, net); },   // Z311 (D417): a spectator's frame hands out no gore id either
    // (znet, D1116: net — { tick, ack } of a page that acknowledges its frames, room.mjs frame; none: an older page, a test, a spectator)
    look(id, watch, net) {   // what player id sees: rounded arrays, net ids; the shared state always; his own car's full state (prediction, MP3)
      // Z311 (ztrybuna, D417): watch — a spectator's { st, at }: what he was told is kept in st (town.watcher), never in a player's maps; at [x, y] — the free camera's
      // point instead of a player; his net ids never hand out a new one (ghost ids for things no player saw yet): the players' frames stay as without him
      const H = watch ? watch.st : this, NFW = watch ? watch.st.NF : NF, nidW = watch ? peekNid : nidOf;
      const P = watch && watch.at ? eyeAt(watch.at) : W.players.find((Q) => Q.id === id); if (!P) return null;
      const me = posOf(W, P), eye0 = P.gadget || me, cx = eye0.x + (P.cam.LE || 0), cy = eye0.y + (P.cam.LN || 0), hx = VIEW.w / 2 + VIEW.margin, hy = VIEW.h / 2 + VIEW.margin;
      const [ux, uy] = P.car && !P.foot ? velOf(P.car.st) : [0, 0], fw = (u) => Math.sign(u) * Math.max(0, Math.abs(u) * VIEW.lead - VIEW.slack);   // (ahead)
      const ax = fw(ux), ay = fw(uy), nx0 = Math.min(0, ax) - hx, nx1 = Math.max(0, ax) + hx, ny0 = Math.min(0, ay) - hy, ny1 = Math.max(0, ay) + hy;   // v283perfA:
      const near = (x, y) => x - cx > nx0 && x - cx < nx1 && y - cy > ny0 && y - cy < ny1;   // the view's bounds once a frame (the same numbers, compared as before)
      const nc = { near, P, nid: nidW, crates0, look: typeof carCode === 'function' ? carCode : null };   // A2: what a NETF entry may read (netf.js); look: an
      // ordinary car's look code (view_cars.js carCode, as Z166's lk below — a page loads it, the Node tests may not), so a core entry never names view code (zawody.js zawFrame, v255 fix)
      const mine = P.car && !P.foot ? P.car : null, close = (V) => mine && V !== mine && Math.hypot(V.st.x - mine.st.x, V.st.y - mine.st.y) < FINE;
      const E = P.wanted > 0 && typeof COPEYE !== 'undefined' && COPEYE.on ? NETF.memo(W, 'copeye', W.veh.length, () => new Map(copEyeUnits(W).filter((e) => e.car)
        .map((e) => [e.u, e]))) : null, mz = E && zOfP(P);   // v283perfA: the police cars' eyes once a step for all wanted guests (NETF.memo; read only)
      const eb = (V) => { const e = E && E.get(V); return e ? 4096 | (copEyeSees(W, e, me.x, me.y, mz) ? 8192 : 0) : 0; };   // Z159: a police car with eyes, one that sees him
      const pcar = new Set(); for (const Q of W.players) if (Q.car) pcar.add(Q.car);   // zwyd: the players' cars once (was: every player asked for every car)
      const vs = W.veh.filter((V) => near(V.st.x, V.st.y) || pcar.has(V)), veh = vs.map((V) => [nidW(V), V.id, r3(V.st.x), r3(V.st.y), r1(V.st.heading),
        r3(V.st.v), V.state === 'ok' ? 0 : V.state === 'smoke' ? 1 : 2, (V.cop && V.cop.mode === 'chase' ? 1 : 0) | (V.sinkT != null ? 2 : 0) | (V.alarmT > 0 ? 4 : 0)
        | (V.ai && !V.ai.hit && !V.ai.rejoin && !V.ai.lostT ? 8 : 0) | (V.lay === 1 ? 16 : V.lay == null ? 64 : 0) | (V.viaSq ? 32 : 0) | (V.air ? 128 : 0)
        | (V.crush && V.crush.by ? 256 : 0) | (V.crush && V.crush.seat ? 512 : 0) | (brakes(V) ? 1024 : 0) | (V.ai ? 2048 : 0) | eb(V)
        | (V.sinkT != null ? Math.min(63, V.sinkT) << 14 : 0) | (V.cop && typeof EMPTYCOP !== 'undefined' && EMPTYCOP.on && copEmpty(V) ? 1 << 20 : 0) | (V.ramp ? 1 << 21 : 0)
        | (V.cboat && V.cboat.go === 'chase' ? 1 << 22 : 0) | (V.cab ? 1 << 23 : 0)
        | (V.burn > 0 ? 1 << 24 : 0) | (V.slOn ? 1 << 25 : 0) | (V.lay === -1 ? 1 << 26 : 0), dyn(V)]   // Z215: 1 << 22 — the police boat chases (its lights, its minimap dot)
        // zv269 (Z453, D902): 1 << 24 — a burnout, 1 << 25 — it leaves tyre marks this step (the host's slady.js sladyKrok: the guest lays the same)
        // Z478 (ztunel, D1267): 1 << 26 — in a rail tunnel (lay −1: its cut or its tube — drawn down there, a level under the street; railtun.js)
        .concat(close(V) ? [fine(V)] : []));   // 8: rails; Z159: eyes 4096/8192; Z117 slice 9: the sinking's step; Z182: 1 << 20 — an empty police car;
      // Z221: 1 << 21 — a tow truck's platform lowered (its bed drawn so); Z238 taxi: 1 << 23 — a cab taken from its driver (the taxi's role, taxi.js)
      // 16/64/32/128 (MP3): its layer at the viaduct (on the deck / not yet set), in the crossing square, in the air — the host never collides across them;
      // 256/512: pinned under a roller's drum (K34: no shove between them), crushed to the seat; 1024: it brakes; 2048: a traffic driver (a knock takes him off the rails);
      // 8: rails; 4096 / 8192 (Z159, only while he is wanted): a police car with eyes / one that sees him now — the guest's minimap draws exactly these cones
      nc.vehN = vs.filter((V) => near(V.st.x, V.st.y)); nc.pedN = W.peds.filter((p) => near(p.x, p.y));   // zwyd: the cars and people in his view, in the lists' order —
      // a NETF entry may scan these instead of the whole lists (the same things: it tests near itself too)
      const peds = nc.pedN.map((p) => { const t = [nidW(p), r3(p.x), r3(p.y), r1(p.h || 0), p.mode, pedLook(p)], k = p.cop ? TKPH[tkOf(p)] || 0 : 0;
        const b = p.cop ? sayOf(W, p) : 0, bl = BLOWDOLL.on && p.blowC != null && W.cycle - p.blowC < BLOWDOLL.fresh;   // Z208: a fresh blow (its step, direction, kick)
        if (p.upZ != null) return t.concat([k, b, bl ? p.blowC : null, bl ? p.blowA : null, bl ? p.blowK : null, r1(p.upZ)], p.zap ? [1] : []);   // Z211: up at a station
        return bl ? t.concat([k, b, p.blowC, p.blowA, p.blowK]) : k || b ? t.concat([k, b]) : t; });   // Z149: an officer's phase (1 shout, 2 dive, 3 knee) and bubble
      const fz = (f) => { if (f.swim) return [-1]; if (f.sewer) return [-2]; if (typeof railwHid === 'function' && railwHid(f)) return [-3];   // (Z305 K3: under the tunnel's cover)
        if (f.lay === -1 && !f.ride) return [-4];   // Z478 (D1267): −4 — on foot in a rail tunnel (its cut or its tube: lay −1, drawn down there)
        const z = CITY ? footZ(f) : 0; return f.ride ? [r1(Math.max(0, z)), 1] : z > 0.05 ? [r1(z)] : []; };   // Z345: a 5th 1 — in a train (inside, not drawn); v118: a level up (a
      // platform, a train, the flyover's deck) — drawn there; the estate's roofs and viaduct: no 4th element; Z117 slice 9: −1 — he swims (both maps);
      // Z239: −2 — he is in the sewer (not drawn on the street)
      const players = W.players.map((Q) => [Q.id, Q.foot ? [r3(Q.foot.x), r3(Q.foot.y), r1(Q.foot.heading), ...fz(Q.foot)] : null, Q.car ? nidW(Q.car) : 0, Q.hp, Q.wanted || 0,
        Q.score || 0, Q.dead ? 1 : 0, Q.busted ? 1 : 0, Q.entering ? Q.entering.phase : 0, Q.punchT || 0, (Q.punchN || 0) % 2,   // Z111: his punch (odd: a jab)
        Q.bot ? [Q.name, Q.col || null] : 0,   // AI-B8: a bot's tag — the guest draws '… [BOT]' over it (view_bots.js)
        ...tail([Q.foot && Q.foot.down > 0 ? 1 : 0, Math.round(barOf(W, Q) * 100) / 100, Q.foot ? sayOf(W, Q) : 0])]);   // Z149: lying (knocked down, in cuffs),
        // the KAJDANKI / WYCIĄGANIE bar, his bubble ('PUSZCZAJ!') — only as far as one is not 0 (the frame budget: most rows stay 12 long)
      const A = P.car && P.car.air, own = P.car && !P.foot ? (({ x, y, heading, phi, v, delta, yaw, spin, w }) => [x, y, heading, phi, v, delta, yaw, spin, w,
        P.car.lay ?? null, P.car.viaSq ? 1 : 0, A ? A.t : -1, A ? A.T : 0, A && A.water ? 1 : 0, Math.round(engineOf(P.car) * 1000) / 1000,
        P.car.burn || 0, P.car.launch || 0, ...tail([P.car.bog || P.car.spinT || P.car.freeT ? [P.car.bog || 0, P.car.spinT || 0, P.car.freeT || 0, P.car.ped || 0] : 0,
          P.car.wet || 0, autoWire(P.car.at), nitroWire(P.car), P.car.pg || 0,
          typeof pijWire === 'function' ? pijWire(P) : 0, P.car.washTwist || 0, P.car.dmg ? r4(P.car.dmg) : 0, P.car.hits || 0,
          P.car.dmg && crashArm(W, P.car) ? 1 : 0, typeof oponyWire === 'function' ? oponyWire(P.car) : 0, P.car.pgw || 0])])(P.car.st) : null;   // Z477 (zopony, D1243): [27] his tyres;
            // D1651 (v273d): [28] the snow under each wheel when it differs (pogoda.js pogGrip)
            // znet2 (D1171): [24] its damage, [25] bullets, [26] no wreck   // (MP3: its layer, a jump; M10 (zpog, D707): [21] the
      // snow or water under it; Z461 (zmgmoc, D963): [22] the drunk driver's queue (mg_czar.js pijWire — 0 sober: the frame as before); fixd270 (D1035):
      // [23] the car wash's turn (fields.js washTwist, ±1; 0 outside — predict.mjs washStep);
      // Z129: its engine — a damaged car is weaker, the guest's prediction must know); Z188: dug into the sand — only while it is: the hole, the spinning, the grip after, the last pedal;
      // Z240: the wet road under it (grip.js wetOf, in eighths) — only while it is wet: the host's rain rules the guest's prediction; Z353: [19] the
      // automatic — gear, pedals, the brake key's hold, the gear's number, the shift, rpm (automat.js autoWire) — once it is out of P; zpoj (D662): [20] its nitro —
      // charges, the burn's steps left, the press spent (nitro.js nitroWire) — the guest's prediction fires a charge only as the host would
      const f = P.foot, busy = !f || !!(f.roof || f.stair || f.ride || f.climb || f.fall || f.scoot || f.sewer || f.down > 0 || f.slide || f.step || f.vault || f.zjazd || P.entering || P.dead
        || P.busted || P.crane || P.gadget), foot = f && !P.car ? [f.x, f.y, f.heading, f.turnT || 0, f.stam ?? SPRINT.max, f.sprinting ? 1 : 0, f.hop ? f.hop.t : -1, f.hop ? f.hop.T : 0,
        f.hop ? f.hop.v : 0, f.jumpPrev ? 1 : 0, f.lay ?? null, f.viaSq ? 1 : 0, busy ? 1 : 0, f.swim ? f.swim.t : -1,
        ...(CITY && (f.ride || f.roof || f.stair) ? [[f.ride ? f.ride.j + (f.ride.w ? 100 : 0) : -1, f.ride ? f.ride.k : -1, f.roof ? 1 : 0, f.stair ? (f.stair.L && f.stair.L.rail ? f.stair.L.st : -2)
          : -1, r3(f.z || 0)]] : [])] : null;   // MP3.2: his exact walk; Z117 slice 9: on the rail (in a train, on a platform or its stairs) — his camera
      // (busy: a ladder, a roof, a scooter, knocked down, getting in, Z276: over the base's wall — the host leads)
      const shots = W.shots.filter((s) => near(s.x, s.y)).map((s) => [r3(s.x), r3(s.y), s.w]);
      const gd = (W.gad || []).filter((g) => g.pid === id || near(g.x, g.y)).map((g) => [g.pid, g.k === 'rc' ? 1 : 0, r3(g.x), r3(g.y), r1(g.h), r1(g.alt || 0),
        g.bat, g.nades]);   // Z189: the drones and RC cars in his view (his own always) — where, which way, how high, the battery, the grenades left
      const gn = (W.nades || []).filter((n) => near(n.x, n.y)).map((n) => [r3(n.x), r3(n.y), n.t, r1(n.z0 || 0)]);   // Z189: the grenades falling
      const bl = (W.blasts || []).filter((b) => near(b.x, b.y)).map((b) => [r3(b.x), r3(b.y), b.t]);   // Z189: the blasts' rings (only while there are)
      const props = (W.props || []).filter((p) => !p.gone && !p.lifted && Math.abs(p.x - me.x) < 3 && Math.abs(p.y - me.y) < 3   // v283perfA: a box first (hypot ≥ each side)
        && Math.hypot(p.x - me.x, p.y - me.y) < 3)   // MP3: the loose things round him (K19: they hold
        .map((p) => [p.kind, r3(p.x), r3(p.y), r4(p.vx), r4(p.vy), p.fr]);   // a car back) — the guest's prediction shoves them as the host
      const sct = SCOOT.wreck ? (W.props || []).filter((p) => p.kind === 'scooter' && !p.gone && !p.lifted && near(p.x, p.y))   // Z167: the scooters in his view —
        .map((p) => [r3(p.x), r3(p.y), r1(p.h || 0), (p.wreck || 0) | (p.fireT > 0 ? 4 : 0) | (p.parked ? 8 : 0)]) : [];   // bent 1, burnt 2, in flames 4, standing 8
      const lk = [], code = typeof carCode === 'function' ? carCode : null;   // Z166 (the verifier): an ordinary car's look code (view_cars.js — a page loads it,
      if (code) { const seen = H.looks || (H.looks = new Map()), mine = seen.get(id) || (seen.set(id, new Map()), seen.get(id));   // the Node tests may not)
        for (const V of vs) { const lc = LOOKC.get(V), c = lc && lc[0] === W.cycle ? lc[1] : code(V); if (!lc || lc[0] !== W.cycle) LOOKC.set(V, [W.cycle, c]);   // v283perfA:
          if (c == null) continue; const n = nidW(V), was = mine.get(n);   // a car's look code once a step for all guests' frames   // to each guest once, again when it changes and
          if (!was || was[1] !== c || W.cycle - was[0] >= EVERY || W.cycle < was[0]) { lk.push(n, c); mine.set(n, [W.cycle, c]); } }   // once a second (lost frames)
        if (mine.size > 600) for (const [n, w] of mine) if (W.cycle - w[0] > 20 * EVERY) mine.delete(n); }   // (cars long gone forgotten)
      const shared = { draw: W.draw ? [W.draw.phase, r3(W.draw.a || 0), W.draw.t, W.draw.start || 0] : null,   // (MP3: its clock — the guest predicts it)
        ferry: W.ferry ? [W.ferry.phase, r3(W.ferry.y ?? 0), W.ferry.side ?? 0, W.ferry.t, ...(W.ferry.phase === 'raise' && ferryLane(W) ? [1, laneBoats(W)] : [])] : null,
        // (Z228 Z6: 1 — a boat in its lane, maybe out of his view: the ferry waits for it — predict.mjs; znet, D1118: and those boats' motion)
        bag: W.bag ? [W.bag.holder ? roleOf(W.bag.holder) || 'ped' : null, r3(W.bag.x), r3(W.bag.y), W.bag.t || 0] : null,   // MP5: a ped holder's role
        score: W.game ? W.game.score : null, game: W.game ? gameOf(W.game) : null,
        jets: jetsIn(W, near), hyd: W.hydrants ? W.hydrants.reduce((m, H, i) => m | (H.broken ? 1 << i : 0), 0) : 0,   // MP3: K22 water jets and broken hydrants (they
        // push a car); lanrc: the jets in his view only (jetsIn)
        ...NFW.part(W, id, nc, 'shared'), ...doorsOf(W),   // Z117 port: the mouths' buoys he sees that moved (none: not sent; netf_keys.js); Z157: doors
        ball: W.footy && W.ball && near(W.ball.x, W.ball.y) ? [r3(W.ball.x), r3(W.ball.y), W.ball.gone ? 1 : 0] : undefined,   // Z117 slice 11: the courtyard's ball in his view
        pol: ({ off: 0, mild: 1, full: 2 })[polMode(W)],   // Z150: the police mode every frame (0 off, 1 mild, 2 full) — never in the welcome
        ...(W.ops && W.ops.length ? { op: W.ops } : {}),   // zv269 (Z451, D905): the operators' ids (operator.js) — none: not sent
        ...(typeof rainForce === 'function' && rainForce(W) != null ? { rf: rainForce(W) } : {}) };   // Z266: the host's weather (Z281: the world's, grip.js; none: the clock's)
      const tur = [], seenT = H.turSent || (H.turSent = new Map()), tm = seenT.get(id) || (seenT.set(id, new Map()), seenT.get(id));   // Z117 slice 9: the
      for (const V of vs) { if (V.id !== 'TANK') continue; const n = nidW(V), a = r1(V.turret || 0), was = tm.get(n);   // park's tank turns its turret (tank.js:
        if (!was || was[1] !== a || W.cycle - was[0] >= EVERY || W.cycle < was[0] || W.cycle - was[2] > 1) { tur.push([n, a]); tm.set(n, [W.cycle, a, W.cycle, was && was[1] !== a ? 1 : 0]); }
        else { if (was[3]) { tur.push([n, a]); was[3] = 0; } was[2] = W.cycle; } }   // its gunner's keys) — when (the verifier's second pass: also when it comes back into his view)
      // (v274n, D1867: a new angle once more in the next frame — one frame lost, or passed over by a newer one, no longer leaves his turret wrong a second)
      const nf = NFW.part(W, id, nc);   // it turned and once a second); A2: the NETF entries (netf_keys.js: cr, fd, hd, ce, jb, sw, dr — v242's keys, its order)
      const arms = [P.weapon || 0, P.inv.pistol, P.inv.mg, P.inv.rocket, P.inv.flame,
        ...(P.inv.drone != null ? [P.inv.drone, P.inv.rc || 0] : [])];   // Z189: his drone and RC car (only who has the kit)   // Z112: his weapon and ammo (the guest's picture shows them)
      const sent = H.evSent || (H.evSent = new Map()), was = sent.get(id), evA = eventsFor(W, id), evK = (e) => `${e.c}|${e.kind}|${e.text}`;
      const evS = net && !watch ? (was && was.r ? was : { ...(was || {}), r: new Map(), conf: null }) : null;   // znet (D1116): what he acknowledged
      if (evS) { if (evS.r.has(net.ack)) evS.conf = evS.r.get(net.ack); for (const t of [...evS.r.keys()]) if (t <= net.ack || evS.r.size > EVLOG.keep) evS.r.delete(t); }
      const evC = evS && evS.conf != null ? evA.findIndex((e) => evK(e) === evS.conf) : -1, evP = !!evS && evA.length > 0 && evC !== 0;   // lines he has not confirmed
      const ev = evA.slice(0, evP ? Math.max(3, evC < 0 ? evA.length : evC) : 3).map((e) => (e.to != null ? [e.c, e.kind, e.text, 1] : [e.c, e.kind, e.text])), sig = JSON.stringify(ev),
        fresh = evP || !was || was.sig !== sig || W.cycle - was.c >= EVERY || W.cycle < was.c;   // (v166: the log only when it changed, and once a
      if (fresh) { sent.set(id, { ...(evS || {}), sig, c: W.cycle }); if (evS && evA.length) evS.r.set(net.tick, evK(evA[0])); }   // second for a frame lost on the way
      // — the motion channel drops, it never repeats; 158 B a frame saved. znet, D1116: to a page that acknowledges its frames (fa) the log rides in
      // every frame until a frame with his newest line is acknowledged, with every line he has not confirmed — not only the 3 newest: a lost frame and
      // 3 newer lines within the second's repeat lost „działko wodne włączone” for good. An older page, a test, a spectator: as v166)
      const rb = W.bodies.filter((b) => b.z && near(b.x, b.y)).map((b) => [r3(b.x), r3(b.y), r1(b.h || 0), b.kind === 'charred' ? 1 : 0]
        .concat(typeof RAIL === 'object' && RAIL && b.z !== RAIL.lv ? [r1(b.z)] : []));   // Z211: bodies on a station's bed; Z305 K2: its level when not the deck's (the tunnel's cut)
      const zo = typeof zooFrame === 'function' ? zooFrame(W, near) : null;   // Z299: the farm animals in his view (animals.js; none: not sent)
      const dg = typeof dogFrame === 'function' ? dogFrame(W, near, (p) => (nc.pedN.includes(p) ? nidW(p) : 0)) : null;   // zmpgracz: the dogs in his view (dogs.js;
      // none: not sent) — the one biting him was drawn only on the host's page; the leash's owner by net id while he is in view
      const d2 = typeof d2Frame === 'function' && PROPS2.on ? d2Frame(W, near) : null;   // Z306: the household things off their place in his view (props2.js)
      const eye = P.wanted && typeof COPEYE !== 'undefined' && COPEYE.on ? Math.round(Math.min(1, (P.unseenT || 0) / copCool(W, P.wanted)) * 100) / 100 : 0;   // Z159: how long
      // nobody has seen him (his heads blink, the ring fills, his cones go pale) — only while it is not 0
      return { s: seed, c: W.cycle, veh, peds, players, own, foot, arms, shots, props, shared, ...(fresh ? { ev } : {}), ...(eye ? { eye } : {}),
        ...(rb.length ? { rb } : {}), ...(sct.length ? { sct } : {}), ...(lk.length ? { lk } : {}), ...(tur.length ? { tur } : {}), ...nf,
        ...(zo ? { zo } : {}), ...(dg ? { dg } : {}), ...(d2 ? { d2 } : {}),   // A2: the NETF keys (Z117 slice 9, Z191, Z227, Z236 C1, Z238, Z239, Z278, then new ones); Z299; Z306
        ...(gd.length ? { gd } : {}), ...(gn.length ? { gn } : {}), ...(bl.length ? { bl } : {}),   // Z189
        sfx: sfxPack((this.lastSfx || []).filter((e) => e.to == null || e.to === id).map(sound)) };   // (lanrc: the same sound twice in a step — once, n times)
    }
  };
}
