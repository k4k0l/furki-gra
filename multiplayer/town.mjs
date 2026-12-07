// The town through the room (CEL-MP MP2): the Osiedle adapter — join / leave / step / view — over the classic-script sandbox globals
// (newWorld, newPlayer, removePlayer, tick, posOf, eventsFor, sfxFor). One room owns one world. The guest builds the fixed town itself from
// the seed and the map (static data once, in the greeting); every frame carries only what moves, round each player's largest view.
import { netMapId } from './netmap.mjs';   // Z117 slice 9: the estate keeps 'osiedle-town-2'; the big town (?map=miasto) has its own id
const CITYID = typeof CITY !== 'undefined' && CITY ? CITY.id : null;   // Z228: the map's own id (zatoka)
export const MAP = netMapId(typeof CITY !== 'undefined' && !!CITY, typeof PORTON !== 'undefined' && PORTON, CITYID);   // (a page of the other map cannot join)
export const VIEW = { w: 12.1, h: 9.13, margin: 3, lead: 10, slack: 2 };   // the widest frame a player can see (5.9 × 4.45 × the highest camera, 2.05)
// + 3 b; Z117 slice 9 (the verifier): ahead of a moving car as far as his prediction shows him ahead of the frame — up to `lead` steps of its
// velocity (≈ 430 ms: an RTT up to ~300 ms), less the `slack` the margin already gives past the longest body (a bus: 0.92 b); was 9.1 high
const r3 = (v) => Math.round(v * 1000) / 1000, r1 = (v) => Math.round(v * 10) / 10, r4 = (v) => Math.round(v * 1e4) / 1e4;
const tail = (a) => { let n = a.length; while (n && !a[n - 1]) n--; return a.slice(0, n); };   // Z149: the trailing zeros off
const dyn = (V) => { const chase = V.cop && V.cop.mode === 'chase' && V.state !== 'wreck';   // MP3: a car moving on its own physics — where it slides, its wheel,
  if ((V.ai && !V.ai.hit && !V.ai.rejoin && !V.ai.lostT) || (V.st.v < 1e-4 && !V.st.w && !chase)) return 0;   // its spin; a chasing police car also its driver
  const d = [r1(V.st.phi), r3(V.st.delta || 0), r3(V.st.w || 0)];   // (copControl: reversing, stuck, whom it hunts, its engine)
  return chase ? d.concat([V.cop.revT || 0, V.cop.stuckT || 0, V.cop.target ?? 0, r3(engineOf(V))]) : d; };
const brakes = (V) => { const ok = V.state !== 'wreck';   // MP3: the host steps it with the brake on (sim.js tick: its control) — a knocked or lost traffic driver,
  if (V.cop && ok) return V.cop.mode !== 'chase';   // a police car not chasing (copControl)
  return !!V.ai && !!(V.ai.hit || V.ai.rejoin || V.ai.lostT) && !(V.ai.rejoin && !V.ai.hit && ok) && !((V.stuckGas || V.roller || V.boat) && ok); };
const doorsOf = (W) => { const d = typeof GATES !== 'undefined' && GATES.on ? gateFrames(W) : null; return d ? { doors: d } : {}; };   // Z157: the bases' doors
// (one frame 0–6 each, sent only while one is not shut — gates.js)
const gameOf = (G) => [G.mode, G.round, G.drop ? r3(G.drop.x) : 0, G.drop ? r3(G.drop.y) : 0, G.to || 0, G.over ? G.over.winner : null, G.over ? G.over.c : 0];   // MP5
const EVERY = 23;   // v166: the event log goes again at least this often (a step a frame: once a second at 23/s) — frames may be lost (Z117 port: the buoys too)
const FINE = 3;   // Z131 (v114): a vehicle this close to the player's own car comes with its exact state — a wedge (a wall, a bus) and a start
// from a standstill turn on the last digits; rounded to 0.001 the guest's car left the wall the other way (seed 9, Node 25, 30/s)
const fine = (V) => [V.st.x, V.st.y, V.st.heading, V.st.phi, V.st.v, V.st.delta || 0, V.st.yaw || 0, V.st.spin || 0, V.st.w || 0];
const sound = (e) => { const o = { type: e.type }; for (const k of ['u', 'd', 'vol', 'pan']) if (Number.isFinite(e[k])) o[k] = Math.round(e[k] * 100) / 100;
  if (e.w) o.w = e.w; return o; };   // Z109: a sound with what the sandbox's sound needs — how hard, how far, how loud, which gun (was its name only)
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
const CRST = ['crate', 'breaking', 'item', 'gone'];   // Z117 slice 9: a weapon crate's state in a frame (weapons.js stepCrates)
export function createTown(seed = 7, opts = {}) {   // opts.match: 'deliver' | 'hold' — MP5's courier match (the estate only, courier.js)
  const W = newWorld(seed); removePlayer(W, 0);   // the room's players join one by one
  W.police = opts.police || 'mild';   // Z150 (D122): the host's choice before the room starts — 'mild' by default ('full' as solo, 'off')
  if (opts.match && !CITY) startMatch(W, opts.match);
  let nid = 1; const nidOf = (o) => o.nid || (o.nid = nid++);   // a net id: given at first sight, never reused (W.veh / W.peds objects)
  const BOTMP = { first: 101, lvl: 3 }, taken = new Set(); let botNext = BOTMP.first;   // AI-B8 (D104): the room's bots; seats kept for guests
  const k1 = () => !!(W.game && W.game.to);   // (a courier match: the bots play K1, bot_k1.js)
  const doors = new Map(), town = CITY ? townSpot(W) : null, spawnAt = () => { const p = W.peds.find((q) => q.mode === 'walk') || (town ? null : W.peds[0]);
    return p ? [p.x, p.y, Math.atan2(p.tx - p.x, p.ty - p.y) / D2R] : town(); };   // where a walker is (Z117 slice 9: the town has nobody yet when the host
  // joins — its people are born round the players — then by the sandbox's start)
  const crates0 = (W.crates || []).length;   // (the crates every guest's copy starts with; a later one comes with its place)
  return {
    world: W, seed,
    welcome(id) { return { map: MAP, seed, you: id }; },
    join(id) { if (taken.has(id)) { const P = botLeave(W, id); taken.delete(id); doors.set(id, (P && P.doorSeen) || 0); return; }   // back: his seat again
      const [x, y, h] = spawnAt(), P = newPlayer(W, id, x, y, h); doors.set(id, 0);
      if (typeof gadgetKit === 'function') gadgetKit(W, P); },   // Z189: a drone and an RC car each (gadgets.js)
    leave(id, played = true) { this.forget(id);   // Z231: his page is gone (a page back at a kept seat starts its copy afresh)
      if (opts.takeover && played && W.players.some((Q) => Q.id === id)) { botTake(W, id, BOTMP.lvl, k1()); taken.add(id); return; }   // AI-B8:
      // a bot keeps it (Z117 slice 9: not the seat of a page that never played — it closed at the welcome)
      removePlayer(W, id); doors.delete(id); },
    forget(id) {   // Z231 (GitHub #3 §2): what was sent to a page that left — every per-guest map below drops him (they grew with every guest ever seen)
      for (const S of [this.looks, this.buoySent, this.crateSent, this.fenceSent, this.hedgeSent, this.turSent, this.evSent]) if (S) S.delete(id); },
    kept(id) { return taken.has(id); },   // (room.mjs rejoin: a seat a bot keeps for him)
    addBot(lvl = BOTMP.lvl) { const id = botNext++, [x, y, h] = CITY ? botSpot(W, id - BOTMP.first) : spawnAt(), C = BOT_CHARS[(id - BOTMP.first) % BOT_CHARS.length];
      // (a bot of the room, '… [BOT]'; in the town where the sandbox seats its bots: a pavement 7–16 b from the host, out of everyone's sight)
      const b = botSeat(W, id, x, y, h, lvl, C.name); if (k1()) b.S.k1 = true; return id; },
    removeBot(id) { if (taken.has(id)) return; botLeave(W, id); removePlayer(W, id); this.forget(id); },
    step(inputs) {   // inputs: Map id → { throttle, brake, back, steer, door: new presses, fire, horn, … } (room.mjs counts one-off actions)
      const players = {};
      for (const [id, c] of inputs) { const d = (doors.get(id) || 0) + (c.door || 0); doors.set(id, d);
        players[id] = { throttle: c.throttle, brake: c.brake, back: c.back, steer: c.steer, fire: c.fire ? 1 : 0, horn: c.horn ? 1 : 0, next: c.next ? 1 : 0,
          prev: c.prev ? 1 : 0, sprint: c.sprint ? 1 : 0, jump: c.jump ? 1 : 0, drift: c.drift ? 1 : 0, door: d, ...(c.tap != null ? { tap: c.tap } : {}) }; }   // (Z149:
        // tap — the fire key's key-downs this step, the cuff bar's presses; an older page sends none)
      if (W.bots) { const bc = botControls(W); for (const k of Object.keys(bc)) if (!(k in players)) players[k] = bc[k]; }   // AI-B8: the bots' keys
      tick(W, { players }); this.lastSfx = W.sfx.slice(); if (W.bots) botsThink(W); W.sfx.length = 0;   // (they look and listen after the step)
    },
    buoysFor(id, near) {   // Z117 port: [index, x, y, vx, vy] of the buoys in his view that moved since his last frame — all in view once a second
      const S = this.buoySent || (this.buoySent = new Map()), o = S.get(id) || { c: -1e9, last: new Map() }, all = W.cycle - o.c >= EVERY || W.cycle < o.c, out = [];
      W.buoys.forEach((b, i) => { if (!near(b.x, b.y)) return; const q = [i, r3(b.x), r3(b.y), r4(b.vx), r4(b.vy)], k = q.join();
        if (all || o.last.get(i) !== k) { out.push(q); o.last.set(i, k); } });
      if (all) o.c = W.cycle; S.set(id, o); return out.length ? out : undefined; },
    cratesFor(id, near) {   // Z117 slice 9: [index, state] of the crates in his view that changed since his last frame, every one in view once a second
      // as the buoys (frames may be lost — a crate back on its spot was never told again); a crate his copy has not got (the estate's phone tips)
      // with its place and kind; a standing one he never had news of: nothing (his copy starts with it standing)
      const S = this.crateSent || (this.crateSent = new Map()), o = S.get(id) || { c: -1e9, last: new Map() }, all = W.cycle - o.c >= EVERY || W.cycle < o.c, out = [];
      (W.crates || []).forEach((q, i) => { if (!near(q.x, q.y)) return; const s = CRST.indexOf(q.st);
        if (!all && (o.last.get(i) === s || (!o.last.has(i) && !s && i < crates0))) return;
        out.push(i < crates0 ? [i, s] : [i, s, r3(q.x), r3(q.y), q.type]); o.last.set(i, s); });
      if (all) o.c = W.cycle; S.set(id, o); return out.length ? out : undefined; },
    fencesFor(id, near) {   // Z191: [fid, side, …] of the fences knocked down in his view — when that list changed, and once a second (lost frames);
      // nothing while none ever lay in his view (the frame as before)
      if (typeof FENCE === 'undefined' || !FENCE.on || !W.fenceDown || typeof FENCES === 'undefined' || !FENCES) return undefined;
      const S = this.fenceSent || (this.fenceSent = new Map()), o = S.get(id) || { c: -1e9, sig: '' }, out = [];
      for (const k of Object.keys(W.fenceDown)) { const q = FENCES.list[k]; if (q && near((q.x0 + q.x1) / 2, (q.y0 + q.y1) / 2)) out.push(+k, W.fenceDown[k]); }
      const sig = out.join(); if (sig === o.sig && W.cycle - o.c < EVERY && W.cycle >= o.c) return undefined; if (!sig && !o.sig) return undefined;
      S.set(id, { c: W.cycle, sig }); return out; },
    hedgesFor(id, near) {   // Z227: [hid, side, …] of the hedge pieces torn out in his view — as the fences (when that list changed, and once a second)
      if (typeof HEDGE === 'undefined' || !HEDGE.on || !W.hedgeDown || typeof HEDGES === 'undefined' || !HEDGES) return undefined;
      const S = this.hedgeSent || (this.hedgeSent = new Map()), o = S.get(id) || { c: -1e9, sig: '' }, out = [];
      for (const k of Object.keys(W.hedgeDown)) { const q = HEDGES.list[k]; if (q && near((q.x0 + q.x1) / 2, (q.y0 + q.y1) / 2)) out.push(+k, W.hedgeDown[k]); }
      const sig = out.join(); if (sig === o.sig && W.cycle - o.c < EVERY && W.cycle >= o.c) return undefined; if (!sig && !o.sig) return undefined;
      S.set(id, { c: W.cycle, sig }); return out; },
    view(id) {   // what player id sees: rounded arrays, net ids; the shared state always; his own car's full state (prediction, MP3)
      const P = W.players.find((Q) => Q.id === id); if (!P) return null;
      const me = posOf(W, P), eye0 = P.gadget || me, cx = eye0.x + (P.cam.LE || 0), cy = eye0.y + (P.cam.LN || 0), hx = VIEW.w / 2 + VIEW.margin, hy = VIEW.h / 2 + VIEW.margin;
      const [ux, uy] = P.car && !P.foot ? velOf(P.car.st) : [0, 0], fw = (u) => Math.sign(u) * Math.max(0, Math.abs(u) * VIEW.lead - VIEW.slack);   // (ahead)
      const ax = fw(ux), ay = fw(uy), near = (x, y) => x - cx > Math.min(0, ax) - hx && x - cx < Math.max(0, ax) + hx && y - cy > Math.min(0, ay) - hy
        && y - cy < Math.max(0, ay) + hy;
      const mine = P.car && !P.foot ? P.car : null, close = (V) => mine && V !== mine && Math.hypot(V.st.x - mine.st.x, V.st.y - mine.st.y) < FINE;
      const E = P.wanted > 0 && typeof COPEYE !== 'undefined' && COPEYE.on ? new Map(copEyeUnits(W).filter((e) => e.car).map((e) => [e.u, e])) : null, mz = E && zOfP(P);
      const eb = (V) => { const e = E && E.get(V); return e ? 4096 | (copEyeSees(W, e, me.x, me.y, mz) ? 8192 : 0) : 0; };   // Z159: a police car with eyes, one that sees him
      const vs = W.veh.filter((V) => near(V.st.x, V.st.y) || W.players.some((Q) => Q.car === V)), veh = vs.map((V) => [nidOf(V), V.id, r3(V.st.x), r3(V.st.y), r1(V.st.heading),
        r3(V.st.v), V.state === 'ok' ? 0 : V.state === 'smoke' ? 1 : 2, (V.cop && V.cop.mode === 'chase' ? 1 : 0) | (V.sinkT != null ? 2 : 0) | (V.alarmT > 0 ? 4 : 0)
        | (V.ai && !V.ai.hit && !V.ai.rejoin && !V.ai.lostT ? 8 : 0) | (V.lay === 1 ? 16 : V.lay == null ? 64 : 0) | (V.viaSq ? 32 : 0) | (V.air ? 128 : 0)
        | (V.crush && V.crush.by ? 256 : 0) | (V.crush && V.crush.seat ? 512 : 0) | (brakes(V) ? 1024 : 0) | (V.ai ? 2048 : 0) | eb(V)
        | (V.sinkT != null ? Math.min(63, V.sinkT) << 14 : 0) | (V.cop && typeof EMPTYCOP !== 'undefined' && EMPTYCOP.on && copEmpty(V) ? 1 << 20 : 0) | (V.ramp ? 1 << 21 : 0)
        | (V.cboat && V.cboat.go === 'chase' ? 1 << 22 : 0), dyn(V)]   // Z215: 1 << 22 — the police boat chases (its lights, its minimap dot)
        .concat(close(V) ? [fine(V)] : []));   // 8: rails; Z159: eyes 4096/8192; Z117 slice 9: the sinking's step; Z182: 1 << 20 — an empty police car;
      // Z221: 1 << 21 — a tow truck's platform lowered (its bed drawn so)
      // 16/64/32/128 (MP3): its layer at the viaduct (on the deck / not yet set), in the crossing square, in the air — the host never collides across them;
      // 256/512: pinned under a roller's drum (K34: no shove between them), crushed to the seat; 1024: it brakes; 2048: a traffic driver (a knock takes him off the rails);
      // 8: rails; 4096 / 8192 (Z159, only while he is wanted): a police car with eyes / one that sees him now — the guest's minimap draws exactly these cones
      const peds = W.peds.filter((p) => near(p.x, p.y)).map((p) => { const t = [nidOf(p), r3(p.x), r3(p.y), r1(p.h || 0), p.mode, p.col], k = p.cop ? TKPH[tkOf(p)] || 0 : 0;
        const b = p.cop ? sayOf(W, p) : 0, bl = BLOWDOLL.on && p.blowC != null && W.cycle - p.blowC < BLOWDOLL.fresh;   // Z208: a fresh blow (its step, direction, kick)
        if (p.upZ != null) return t.concat([k, b, bl ? p.blowC : null, bl ? p.blowA : null, bl ? p.blowK : null, r1(p.upZ)], p.zap ? [1] : []);   // Z211: up at a station
        return bl ? t.concat([k, b, p.blowC, p.blowA, p.blowK]) : k || b ? t.concat([k, b]) : t; });   // Z149: an officer's phase (1 shout, 2 dive, 3 knee) and bubble
      const fz = (f) => { if (f.swim) return [-1]; const z = CITY ? footZ(f) : 0; return z > 0.05 ? [r1(z)] : []; };   // v118: in the town a level up (a
      // platform, a train, the flyover's deck) — drawn there; the estate's roofs and viaduct: no 4th element; Z117 slice 9: −1 — he swims (both maps)
      const players = W.players.map((Q) => [Q.id, Q.foot ? [r3(Q.foot.x), r3(Q.foot.y), r1(Q.foot.heading), ...fz(Q.foot)] : null, Q.car ? nidOf(Q.car) : 0, Q.hp, Q.wanted || 0,
        Q.score || 0, Q.dead ? 1 : 0, Q.busted ? 1 : 0, Q.entering ? Q.entering.phase : 0, Q.punchT || 0, (Q.punchN || 0) % 2,   // Z111: his punch (odd: a jab)
        Q.bot ? [Q.name, Q.col || null] : 0,   // AI-B8: a bot's tag — the guest draws '… [BOT]' over it (view_bots.js)
        ...tail([Q.foot && Q.foot.down > 0 ? 1 : 0, Math.round(barOf(W, Q) * 100) / 100, Q.foot ? sayOf(W, Q) : 0])]);   // Z149: lying (knocked down, in cuffs),
        // the KAJDANKI / WYCIĄGANIE bar, his bubble ('PUSZCZAJ!') — only as far as one is not 0 (the frame budget: most rows stay 12 long)
      const A = P.car && P.car.air, own = P.car && !P.foot ? (({ x, y, heading, phi, v, delta, yaw, spin, w }) => [x, y, heading, phi, v, delta, yaw, spin, w,
        P.car.lay ?? null, P.car.viaSq ? 1 : 0, A ? A.t : -1, A ? A.T : 0, A && A.water ? 1 : 0, Math.round(engineOf(P.car) * 1000) / 1000,
        P.car.burn || 0, P.car.launch || 0, ...(P.car.bog || P.car.spinT || P.car.freeT ? [[P.car.bog || 0, P.car.spinT || 0, P.car.freeT || 0, P.car.ped || 0]] : [])])(P.car.st)
        : null;   // (MP3: its layer, a jump;
      // Z129: its engine — a damaged car is weaker, the guest's prediction must know); Z188: dug into the sand — only while it is: the hole, the spinning, the grip after, the last pedal
      const f = P.foot, busy = !f || !!(f.roof || f.stair || f.ride || f.climb || f.fall || f.scoot || f.down > 0 || f.slide || f.step || P.entering || P.dead
        || P.busted || P.crane || P.gadget), foot = f && !P.car ? [f.x, f.y, f.heading, f.turnT || 0, f.stam ?? SPRINT.max, f.sprinting ? 1 : 0, f.hop ? f.hop.t : -1, f.hop ? f.hop.T : 0,
        f.hop ? f.hop.v : 0, f.jumpPrev ? 1 : 0, f.lay ?? null, f.viaSq ? 1 : 0, busy ? 1 : 0, f.swim ? f.swim.t : -1,
        ...(CITY && (f.ride || f.roof || f.stair) ? [[f.ride ? f.ride.j : -1, f.ride ? f.ride.k : -1, f.roof ? 1 : 0, f.stair ? (f.stair.L && f.stair.L.rail ? f.stair.L.st : -2)
          : -1, r3(f.z || 0)]] : [])] : null;   // MP3.2: his exact walk; Z117 slice 9: on the rail (in a train, on a platform or its stairs) — his camera
      // (busy: a ladder, a roof, a scooter, knocked down, getting in — the host leads)
      const shots = W.shots.filter((s) => near(s.x, s.y)).map((s) => [r3(s.x), r3(s.y), s.w]);
      const gd = (W.gad || []).filter((g) => g.pid === id || near(g.x, g.y)).map((g) => [g.pid, g.k === 'rc' ? 1 : 0, r3(g.x), r3(g.y), r1(g.h), r1(g.alt || 0),
        g.bat, g.nades]);   // Z189: the drones and RC cars in his view (his own always) — where, which way, how high, the battery, the grenades left
      const gn = (W.nades || []).filter((n) => near(n.x, n.y)).map((n) => [r3(n.x), r3(n.y), n.t, r1(n.z0 || 0)]);   // Z189: the grenades falling
      const bl = (W.blasts || []).filter((b) => near(b.x, b.y)).map((b) => [r3(b.x), r3(b.y), b.t]);   // Z189: the blasts' rings (only while there are)
      const props = (W.props || []).filter((p) => !p.gone && !p.lifted && Math.hypot(p.x - me.x, p.y - me.y) < 3)   // MP3: the loose things round him (K19: they hold
        .map((p) => [p.kind, r3(p.x), r3(p.y), r4(p.vx), r4(p.vy), p.fr]);   // a car back) — the guest's prediction shoves them as the host
      const sct = SCOOT.wreck ? (W.props || []).filter((p) => p.kind === 'scooter' && !p.gone && !p.lifted && near(p.x, p.y))   // Z167: the scooters in his view —
        .map((p) => [r3(p.x), r3(p.y), r1(p.h || 0), (p.wreck || 0) | (p.fireT > 0 ? 4 : 0) | (p.parked ? 8 : 0)]) : [];   // bent 1, burnt 2, in flames 4, standing 8
      const lk = [], code = typeof carCode === 'function' ? carCode : null;   // Z166 (the verifier): an ordinary car's look code (view_cars.js — a page loads it,
      if (code) { const seen = this.looks || (this.looks = new Map()), mine = seen.get(id) || (seen.set(id, new Map()), seen.get(id));   // the Node tests may not)
        for (const V of vs) { const c = code(V); if (c == null) continue; const n = nidOf(V), was = mine.get(n);   // to each guest once, again when it changes and
          if (!was || was[1] !== c || W.cycle - was[0] >= EVERY || W.cycle < was[0]) { lk.push(n, c); mine.set(n, [W.cycle, c]); } }   // once a second (lost frames)
        if (mine.size > 600) for (const [n, w] of mine) if (W.cycle - w[0] > 20 * EVERY) mine.delete(n); }   // (cars long gone forgotten)
      const shared = { draw: W.draw ? [W.draw.phase, r3(W.draw.a || 0), W.draw.t, W.draw.start || 0] : null,   // (MP3: its clock — the guest predicts it)
        ferry: W.ferry ? [W.ferry.phase, r3(W.ferry.y ?? 0), W.ferry.side ?? 0, W.ferry.t, ...(W.ferry.phase === 'raise' && ferryLane(W) ? [1] : [])] : null,   // (Z228 Z6:
        // 1 — a boat in its lane, maybe out of his view: the ferry waits for it — predict.mjs)
        bag: W.bag ? [W.bag.holder ? roleOf(W.bag.holder) || 'ped' : null, r3(W.bag.x), r3(W.bag.y), W.bag.t || 0] : null,   // MP5: a ped holder's role
        score: W.game ? W.game.score : null, game: W.game ? gameOf(W.game) : null,
        jets: W.jets && W.jets.length ? W.jets.filter((J) => J.x != null).map((J) => [r3(J.x), r3(J.y), r3(J.dx), r3(J.dy), J.t, J.life, r3(J.len || JET.len)]) : null,
        hyd: W.hydrants ? W.hydrants.reduce((m, H, i) => m | (H.broken ? 1 << i : 0), 0) : 0,   // MP3: K22 water jets and broken hydrants (they push a car)
        buoys: W.buoys ? this.buoysFor(id, near) : undefined, ...doorsOf(W),   // Z117 port: the mouths' buoys he sees that moved (none: not sent); Z157: doors
        ball: W.footy && W.ball && near(W.ball.x, W.ball.y) ? [r3(W.ball.x), r3(W.ball.y), W.ball.gone ? 1 : 0] : undefined,   // Z117 slice 11: the courtyard's ball in his view
        pol: ({ off: 0, mild: 1, full: 2 })[polMode(W)] };   // Z150: the police mode every frame (0 off, 1 mild, 2 full) — never in the welcome
      const tur = [], seenT = this.turSent || (this.turSent = new Map()), tm = seenT.get(id) || (seenT.set(id, new Map()), seenT.get(id));   // Z117 slice 9: the
      for (const V of vs) { if (V.id !== 'TANK') continue; const n = nidOf(V), a = r1(V.turret || 0), was = tm.get(n);   // park's tank turns its turret (tank.js:
        if (!was || was[1] !== a || W.cycle - was[0] >= EVERY || W.cycle < was[0] || W.cycle - was[2] > 1) { tur.push([n, a]); tm.set(n, [W.cycle, a, W.cycle]); }
        else was[2] = W.cycle; }   // its gunner's keys) — when (the verifier's second pass: also when it comes back into his view)
      const cr = this.cratesFor(id, near);   // it turned and once a second; the weapon crates he sees taken, opened, back
      const arms = [P.weapon || 0, P.inv.pistol, P.inv.mg, P.inv.rocket, P.inv.flame,
        ...(P.inv.drone != null ? [P.inv.drone, P.inv.rc || 0] : [])];   // Z189: his drone and RC car (only who has the kit)   // Z112: his weapon and ammo (the guest's picture shows them)
      const ev = eventsFor(W, id).slice(0, 3).map((e) => [e.c, e.kind, e.text]), sig = JSON.stringify(ev), sent = this.evSent || (this.evSent = new Map()),
        was = sent.get(id), fresh = !was || was.sig !== sig || W.cycle - was.c >= EVERY || W.cycle < was.c;   // (v166: the log only when it changed, and once a
      if (fresh) sent.set(id, { sig, c: W.cycle });   // second for a frame lost on the way — the motion channel drops, it never repeats; 158 B a frame saved)
      const rb = W.bodies.filter((b) => b.z && near(b.x, b.y)).map((b) => [r3(b.x), r3(b.y), r1(b.h || 0), b.kind === 'charred' ? 1 : 0]);   // Z211: bodies on a station's bed
      const fd = this.fencesFor(id, near);   // Z191: the garden fences knocked down in his view (when that changed, and once a second)
      const hd = this.hedgesFor(id, near);   // Z227: the hedge pieces torn out in his view (as the fences)
      const eye = P.wanted && typeof COPEYE !== 'undefined' && COPEYE.on ? Math.round(Math.min(1, (P.unseenT || 0) / copCool(W)) * 100) / 100 : 0;   // Z159: how long
      // nobody has seen him (his heads blink, the ring fills, his cones go pale) — only while it is not 0
      return { s: seed, c: W.cycle, veh, peds, players, own, foot, arms, shots, props, shared, ...(fresh ? { ev } : {}), ...(eye ? { eye } : {}),
        ...(rb.length ? { rb } : {}), ...(sct.length ? { sct } : {}), ...(lk.length ? { lk } : {}), ...(tur.length ? { tur } : {}), ...(cr ? { cr } : {}), ...(fd ? { fd } : {}), ...(hd ? { hd } : {}),
        ...(gd.length ? { gd } : {}), ...(gn.length ? { gn } : {}), ...(bl.length ? { bl } : {}),   // Z189
        sfx: (this.lastSfx || []).filter((e) => e.to == null || e.to === id).map(sound) };
    }
  };
}
