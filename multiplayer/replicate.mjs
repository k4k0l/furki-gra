// The guest's copy of the town (CEL-MP MP2): the fixed town is built from the seed (newWorld) — the host's frames bring what moves. The guest
// never steps the world; it keeps each vehicle and person by its net id (the same object from frame to frame, so drawing can smooth it), the
// players with their cars, the shots, the shared state (drawbridge, ferry, bag, score) and the messages for it; its own camera it steps itself.
export function guestWorld(seed) { const W = newWorld(seed); removePlayer(W, 0); W.veh = []; W.peds = []; W.shots = []; W.byNid = new Map(); return W; }
const STATE = ['ok', 'smoke', 'wreck'];
export function applyView(W, v, myId) {
  const dc = W.cycle != null ? Math.max(0, v.c - W.cycle) : 0; W.cycle = v.c; const old = W.byNid, keep = new Map();   // (dc: steps since the last frame)
  W.veh = v.veh.map(([nid, type, x, y, h, sp, s, f, dyn, fine]) => { let V = old.get(nid);
    if (!V) V = { nid, id: type, t: VT[type], st: { x, y, heading: h, phi: h, v: sp, delta: 0, yaw: 0, spin: 0, w: 0 }, dmg: 0, state: 'ok', ai: null };
    if (!V.t || (VT[type] && V.t !== VT[type])) V.t = VT[type] || VT.B;   // v285e (D2988): a type the uncle made in play, before its fields came (NETF vt): drawn as a B till then
    V.pv = { x: V.st.x, y: V.st.y, h: V.st.heading }; const dc = V.seen != null ? v.c - V.seen : 0; V.seen = v.c;   // MP3: its velocity over the frames
    V.vel = dc > 0 && dc < 6 ? [(x - V.st.x) / dc, (y - V.st.y) / dc] : [sp * Math.sin(h * D2R), sp * Math.cos(h * D2R)];
    V.turn = dc > 0 && dc < 6 ? wrap(h - V.st.heading) / dc : 0; V.acc = dc > 0 && dc < 6 ? (sp - V.st.v) / dc : 0;   // D43: how it turns and brakes (8 steps ahead at 30/s)
    Object.assign(V.st, { x, y, heading: h, v: sp }); V.state = STATE[s]; V.rail = !!(f & 8); V.fine = !!fine;   // Z131 (v114): close to my car — exact
    if (fine) Object.assign(V.st, { x: fine[0], y: fine[1], heading: fine[2], phi: fine[3], v: fine[4], delta: fine[5], yaw: fine[6], spin: fine[7], w: fine[8] });
    V.cop = f & 1 ? { mode: 'chase' } : null; V.sinkT = f & 2 ? (f >> 14) & 63 : null; V.alarmT = f & 4 ? 1 : 0; keep.set(nid, V);   // (Z117 slice 9: how far sunk)
    V.lay = f & 16 ? 1 : f & (1 << 26) ? -1 : f & 64 ? undefined : 0; V.viaSq = !!(f & 32); V.netAir = !!(f & 128);   // MP3: its layer (drawn on the deck), up in the air,
    V.pinned = f & 256 ? (f & 512 ? 2 : 1) : 0; V.brakes = !!(f & 1024); V.driver = !!(f & 2048); V.dyn = dyn || null; V.eyes = !!(f & 4096); V.seesMe = !!(f & 8192);
    V.netBurn = !!(f & 16777216); V.netSlad = !!(f & 33554432);   // zv269 (Z453, D902): a burnout; it leaves tyre marks (the host's verdict: slady.js)
    V.empty = !!(f & 1048576); V.ramp = !!(f & 2097152); V.cab = f & 8388608 ? 1 : 0; V.cbChase = !!(f & 4194304); if (V.t && V.t.copboat) V.lightsT = V.cbChase ? 2 : 0;   // Z215: the police boat
    return V; });   // under a roller (2: to the seat); its driver; Z182: an empty police car (the minimap's grey ring, its radio)
  W.bodies = (v.rb || []).map(([x, y, h, c, z]) => ({ x, y, h, col: c ? 'burnt' : 'p1', kind: c ? 'charred' : 'body', z: z != null ? z : typeof RAIL === 'object' && RAIL ? RAIL.lv : 2,
    t0: null }))   // (Z305 K2: z — a body on the tunnel's cut, railtun.js)
    .concat(W.netBodies || []);   // Z211: on a bed; R1 (D357): the dead on the ground as the host's last NETF gb had them (netgore.js)
  W.peds = v.peds.map(([nid, x, y, h, mode, col, ph, bub, bc, ba, bk, uz, zp]) => { let p = old.get(nid); if (!p) p = { nid, x, y, h, mode, col };
    const dc = p.seen != null ? v.c - p.seen : 0; p.seen = v.c; p.vx = dc > 0 && dc < 6 ? (x - p.x) / dc : 0; p.vy = dc > 0 && dc < 6 ? (y - p.y) / dc : 0;   // Z169: his
    // speed over the frames — the page draws his step by it (a runner runs), no new field in the frame
    Object.assign(p, { x, y, h, mode, col, walking: mode === 'walk' || mode === 'cop' || mode === 'flee' || mode === 'brawl' || mode === 'couple' }); keep.set(nid, p);   // (Z190: a pair walks)
    p.tk = TKNAME[ph] || null; p.bub = bub || 0; p.cop = mode === 'cop' || !!ph || !!bub || (mode === 'down' && (col === 'cop' || col === 'swat'));   // Z149: an officer's
    if (bc != null) Object.assign(p, { blowC: bc, blowA: ba, blowK: bk });
    p.upZ = uz != null ? uz : undefined; p.zap = zp ? p.zap || { t: 0 } : null;   // Z211: an officer up at a station (thirdrail.js), shocked   // Z208: his last blow — the rag doll thrown its way (view_ragdoll.js)
    return p; });   // phase and bubble (none in an older frame); an officer (the page draws his words and him over the players by it: talkShown, copOver)
  W.byNid = keep;
  if (v.lk) { const L = W.looks || (W.looks = new Map()); for (let i = 0; i + 1 < v.lk.length; i += 2) L.set(v.lk[i], v.lk[i + 1]); }   // Z166: the host's look codes, kept by
  if (W.looks) for (const V of W.veh) { const c = W.looks.get(V.nid); if (c != null) V.lookCode = c; }   // net id (a car back in view keeps its look at once)
  if (v.tur) for (const [n, a] of v.tur) { const V = keep.get(n); if (V) V.turret = a; }   // Z117 slice 9: the tank's turret (when it turns, once a second)
  if (W.crates) for (const q of W.crates) if (q.st === 'breaking') q.t = Math.max(0, q.t - dc);   // a crate breaking open: its 12 steps (CRATE.breakCycles)
  const was = new Map(W.players.map((Q) => [Q.id, Q]));
  W.players = v.players.map(([id, foot, carNid, hp, wanted, score, dead, busted, entering, punchT, kick, tag, down, bar, bub]) => {
    const Q = was.get(id) || { id, cam: { h: 1, dh: 0, LE: 0, LN: 0, dLE: 0, dLN: 0, run: 0 }, inv: { pistol: 0, mg: 0, rocket: 0, flame: 0 }, weapon: null };
    Q.foot = foot ? { ...(Q.foot || {}), x: foot[0], y: foot[1], heading: foot[2], walking: !!(Q.foot && (Q.foot.x !== foot[0] || Q.foot.y !== foot[1])),
      nz: foot[3] > 0 ? foot[3] : 0, swim: foot[3] === -1 ? (Q.foot && Q.foot.swim) || { t: 0 } : null, sewer: foot[3] === -2 ? { net: 1 } : null,
      ...(foot[3] === -4 ? { lay: -1 } : Q.foot && Q.foot.lay === -1 ? { lay: 0 } : {}),   // Z478 (D1267): −4 — on foot in a rail tunnel (lay −1); out of it — the street's
      ...(foot[3] === -3 ? { ride: { w: 1, j: -1, k: -1 }, z: -1 } : foot[4] === 1 ? { ride: { j: -1, k: -1 } } : { ride: null }) } : null;   // Z305 K3: −3 — in a village train under the
    // tunnel's cover (not drawn); Z345 (D485): a 5th 1 — in a train anywhere, inside its car (not drawn, view_hud.js drawUp)   // v118: his level when up (a platform, a train
    // of the rail, the flyover's deck) — drawn there; Z117 slice 9: −1 — he swims (drawn in the water, with rings; hidden under a deck); Z239: −2 — in the sewer
    Q.car = carNid ? keep.get(carNid) : undefined; Object.assign(Q, { hp, wanted, score, dead, busted, entering: entering ? { phase: entering } : null });
    Q.punchT = punchT || 0; Q.punchN = kick || 0;   // Z111: everyone's punch is drawn
    Q.bot = Array.isArray(tag); if (Q.bot) { Q.name = tag[0]; if (tag[1]) Q.col = tag[1]; }   // AI-B8: a bot's tag
    if (Q.foot) Q.foot.down = down ? 1 : 0; Q.bar = bar || 0; Q.bub = bub || 0;   // Z149: lying (drawn so), the cuff or pull-out bar, his bubble (a 12-field row: none)
    return Q; });
  const me = W.players.find((Q) => Q.id === myId);
  if (me && v.own && me.car) { const [x, y, heading, phi, sp, delta, yaw, spin, w] = v.own; Object.assign(me.car.st, { x, y, heading, phi, v: sp, delta, yaw, spin, w }); }
  if (me && v.arms) { me.weapon = v.arms[0] || null; me.inv = { ...(W.netBronInv || {}), pistol: v.arms[1], mg: v.arms[2], rocket: v.arms[3], flame: v.arms[4] }; }   // Z112
  // (M2, D564: the new weapons' counts as NETF ba last told them — bronnet.js)
  if (me && v.arms && v.arms.length > 5) Object.assign(me.inv, { drone: v.arms[5], rc: v.arms[6] });   // Z189: his drone and RC car
  if (me && me.foot) { const r = v.foot && Array.isArray(v.foot[14]) ? v.foot[14] : null, f = me.foot;   // Z117 slice 9: on the rail — in a train, on a platform
    f.ride = r && r[0] >= 100 ? { w: 1, j: r[0] - 100, k: r[1] } : r && r[0] >= 0 ? { j: r[0], k: r[1] } : null;   // (Z305 K3: ≥ 100 — a village train)
    f.roof = r && r[2] ? true : null; f.z = r ? r[4] : 0;   // or its stairs, as the host has him
    f.stair = r && r[3] !== -1 ? { L: r[3] >= 0 ? { rail: true, st: r[3] } : {} } : null; }   // (the camera frames it as his: rail.js railCam)
  const rc = me && me.foot && W.city && typeof railCam === 'function' ? railCam({ cycle: W.cycle - 1 }, me) : null;   // (the host frames him in the step,
  // before its count goes on: sim.js tick)
  if (me) me.cam = stepCamera(me.cam, me.foot ? rc || { v: 0, phi: 0 } : me.car ? me.car.st : { v: 0, phi: 0 });
  W.shots = v.shots.map(([x, y, w]) => ({ x, y, w, vx: 0, vy: 0, left: 1, t: 0 }));
  { const was = new Map((W.gad || []).map((g) => [g.pid, g]));   // Z189: the drones and RC cars in view (gadgets.js), the grenades falling, the blasts' rings
    W.gad = (v.gd || []).map(([pid, rc, x, y, h, alt, bat, nades]) => { const o = was.get(pid);
      return { pid, k: rc ? 'rc' : 'drone', x, y, h, alt, bat, nades, px: o ? o.x : x, py: o ? o.y : y }; });
    for (const Q of W.players) Q.gadget = W.gad.find((g) => g.pid === Q.id) || null;
    W.nades = (v.gn || []).map(([x, y, t, z0]) => ({ x, y, t, z0, vx: 0, vy: 0 })); W.blasts = (v.bl || []).map(([x, y, t]) => ({ x, y, t })); }
  W.netProps = (v.props || []).filter(([kind]) => PROP[kind]).map(([kind, x, y, vx, vy, fr]) => ({ ...PROP[kind], kind, x, y, vx, vy, fr, w: 0, h: 0 }));   // MP3: for the prediction
  if (me && !me.foot && me.car && typeof d2Near === 'function' && PROPS2.on) W.netProps.push(...d2Near(W, me.car.st.x, me.car.st.y, 3));   // Z306: the sleeping ones too
  if (W.props) W.props = W.props.filter((q) => !q.net).concat((v.sct || []).map(([x, y, h, f]) => ({ ...PROP.scooter, kind: 'scooter', x, y, h, vx: 0, vy: 0, w: 0,
    net: true, down: true, wreck: f & 3, fireT: f & 4 ? SWRECK.fireT / 3 : 0, parked: !!(f & 8) })));   // Z167: the scooters in view, drawn as the host has them
  const S = v.shared || {};
  if (S.draw && W.draw) { W.draw.phase = S.draw[0]; W.draw.a = S.draw[1]; W.draw.t = S.draw[2] ?? W.draw.t; W.draw.start = S.draw[3] ?? W.draw.start; }
  if (S.ferry && W.ferry) { W.ferry.phase = S.ferry[0]; W.ferry.y = S.ferry[1]; W.ferry.side = S.ferry[2]; W.ferry.t = S.ferry[3]; W.ferry.lane = !!S.ferry[4];
    W.ferry.laneB = Array.isArray(S.ferry[5]) ? S.ferry[5] : null;   // (znet, D1118: the boats in its lane and how they move — an older host: none)
    DECK = deckRect(W.ferry); }   // (Z228 Z6: lane — a boat in its lane, the host's ferry waits for it)
  if (W.jets) W.jets = (S.jets || []).map(([x, y, dx, dy, t, life, len]) => ({ x, y, dx, dy, t, life, len }));   // K22: the water jets, the broken hydrants
  if (W.hydrants) W.hydrants.forEach((H, i) => { H.broken = !!((S.hyd || 0) & (1 << i)); });
  if (S.ball && W.ball) Object.assign(W.ball, { x: S.ball[0], y: S.ball[1], gone: !!S.ball[2] });   // Z117 slice 11: the courtyard's ball, where the host has it
  W.bag = S.bag ? { holder: S.bag[0], x: S.bag[1], y: S.bag[2], t: S.bag[3] || 0 } : null;
  if (typeof goreStep === 'function') goreStep(W, dc);   // R1 (D357): the host's flying parts this copy got fly on as his do (netgore.js), then the new ones come
  NETF.apply(W, v, { me: myId });   // A2 (D355): the NETF entries' keys (netf_keys.js — the crates, fences, hedges, the town's events, his order, the sewer,
  // the drag strip, the buoys; then new ones), each where the host has it
  if (typeof d2Apply === 'function' && PROPS2.on) d2Apply(W, v.d2);   // Z306: the household things where the host has them (props2.js; kept out of view)
  if (typeof zooApply === 'function') zooApply(W, v.zo, v.c);   // Z299: the farm animals in view where the host has them, the rest hidden (animals.js)
  if (typeof dogApply === 'function') dogApply(W, v.dg, v.c, keep);   // zmpgracz: the dogs in view where the host has them, none out of it (dogs.js; the guest never steps them)
  if (typeof GATES !== 'undefined' && GATES.on) gateFramesSet(W, S.doors);   // Z157: the bases' doors (none in a frame: all shut) — drawn, and a unit behind a shut one hidden
  W.ops = Array.isArray(S.op) ? S.op.filter((x) => Number.isInteger(x)) : [];   // zv269 (Z451, D905): the host's operators (operator.js opMay)
  W.police = ['off', 'mild', 'full'][S.pol] ?? 'full';   // Z150: the host's police mode (an older host: full — its police were)
  if (typeof RAINS === 'object') RAINS.force = typeof S.rf === 'number' ? S.rf : null;   // Z266: the host's weather rules the picture (the grip: own[18])
  if (me) me.unseenT = v.eye && typeof copCool === 'function' ? Math.round(v.eye * copCool(W, me.wanted)) : 0;   // Z159: out of every cone this long (an older host:
  // never; after the mode — mild's star is 230 steps, the verifier: the first frame used full's 600)
  if (S.score) W.game = { ...(W.game || {}), score: S.score };
  if (S.game) { const [mode, round, dx, dy, to, win, oc] = S.game, G = W.game || (W.game = { score: {} });   // MP5: the match — its way to win, the finish,
    Object.assign(G, { mode, round, drop: { x: dx, y: dy }, to, rivals: 0, over: win != null ? { winner: win, why: 'wynik', c: oc } : null }); }   // its end
  if (v.ev) W.events = v.ev.map(([c, kind, text, me]) => (me ? { c, kind, text, to: myId } : { c, kind, text }));   // (v166: a frame without it keeps the log —
  // the host sends it when it changes; Z260: a 4th field 1 — said to this guest alone: his strip shows it, view_msgs.js)
  return me;
}
