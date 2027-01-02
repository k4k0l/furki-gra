// @furki rank=620 core
// @furki export=PACE,paceOf,paceBorn,paceStep,runWhy,busFor,busHurry,lightHurry,carHurry,missedRun
// furki sandbox — Z169 (Michał 4.12: „Przechodnie powinni mieć zróżnicowane prędkości — jeśli nie są w trybie biegu. Kiedy powinien być
// tryb biegu? Gdy się spieszą. Gdy uciekają.”; OWN, D-n). Every person born on a pavement (sim.js spawnPed, cityPeds; crowd.js newPed) gets
// a kind from counter randomness (rnd.js h32 of the world's seed and his own number — no draw of W.R or W.pR, nobody else's moves change):
// a pensioner (16 %) or a child (10 %) walks slower, the ordinary half at the old pace, a businessman (14 %) briskly, a sporty one (12 %)
// fastest; inside his kind his 'pace' trait (traits.js) spreads it. The slow kinds lie all below 0.065 and the fast all above, in equal
// shares, the ordinary are symmetric round it — so the median stays the original's 0.065 b/step (OBS) while the spread grows from ±14 %
// to 0.044–0.087 (p10–p90 about 0.048–0.077).
// Running (p.run holds the reason): fleeing — mode 'flee', wherever the game sets it (a shot, a crash, a burning car, the police, a dog, a
// fist, the roller) — and hurrying: to the stop a bus is pulling into and on to its door, across the street when the cars' light is
// about to turn green (the estate: flashing amber, red's last 40 steps) or a car would reach him in under 40 steps (MANIFEST-AI AI-P3's
// "pośpiech"), aboard the ferry while it blinks before leaving. A runner goes at his own run speed (0.10–0.12, as panic's 0.11) and walks
// again at his own pace when the reason ends. Who ran for a bus or the ferry and saw it go shakes his fist at it ('EJ!', witness.js).
// PACE.on = false: the game as it was before Z169, to the bit.
const PACE = { on: true, mid: 0.065, run: 0.11, busSee: 8, door: 1.2, ttc: 40, carV: 0.03, carLat: 0.9, lightT: 40, junction: 1, near: 10,
  kinds: [['senior', 0.16, 0.74, 0.08, 0.91], ['kid', 0.1, 0.84, 0.08, 1], ['plain', 0.48, 1, 0.1, 1], ['brisk', 0.14, 1.13, 0.06, 1],
    ['sporty', 0.12, 1.24, 0.08, 1.09]],   // [kind, share, walk × the median, ± spread by the pace trait, run × PACE.run]
  say: { bus: 'autobus odjechał mu sprzed nosa — wygraża pięścią', ferry: 'prom odbił mu sprzed nosa — wygraża pięścią' } };
function paceOf(seed, key, KL) {   // → { kind, walk, run } of person key in the world of seed (pure: the same on every machine; KL — a district's
  // kinds, zycie.js zyKinds; none: the town's own)
  const u = u01(h32(seed | 0, key | 0, RND.PACE)), t = pedTraits(seed, key).pace, K = KL || PACE.kinds; let a = 0, k = K[K.length - 1];
  for (const q of K) { a += q[1]; if (u < a) { k = q; break; } }
  return { kind: k[0], walk: PACE.mid * k[2] * (1 + k[3] * (2 * t - 1)), run: PACE.run * k[4] }; }
function paceBorn(W, p) {   // a person just born on a pavement: his own walking pace and run (his number: pid, or the town's own count)
  if (!PACE.on) return p; const key = p.pid ?? 1e6 + (W.paceN = (W.paceN || 0) + 1), KL = zyKinds(W, p.x, p.y), o = paceOf(W.seed ?? 7, key, KL);
  p.spd = o.walk; p.pace = o.walk; p.runV = o.run; p.paceK = o.kind;
  if (KL) { p.zyN = key; const u = /^p[1-6]$/.test(p.col) && zyCol(W, p, key); if (u) { p.ubior = u; p.ubiorNa = p.col; } }   // Z336 (zycie.js, D1467): the district's kinds at this hour, their clothes
  // (p.ubior: drawn over his colour p.col, which stays the town's p1–p6 — view_actors.js, view_ludzie.js; a guest gets it as his colour, town.mjs;
  // D1865: only one born in the town's p1–p6 (a fare, a protester, a role born in its colour keeps it); p.ubiorNa — the colour it was given on: a role's
  // colour set later wins, zycie.js pedLook)
  return p; }
const nearIdx = (arr, v) => { let b = 0; for (let i = 1; i < arr.length; i++) if (Math.abs(arr[i] - v) < Math.abs(arr[b] - v)) b = i; return b; };
function busFor(V, s) {   // bus V is pulling into stop s (in its lane, ≤ 8 b before it, not just served) or stands at it
  if (!V.t.bus || !V.ai || V.state === 'wreck') return false; const ai = V.ai; if (ai.dwell > 0) return ai.atStop === s.id;
  if (ai.arc || ai.d !== s.dir || ai.served === s.id) return false; const [dx, dy] = DIRS[ai.d], lat = dx ? Math.abs(V.st.y - s.y) : Math.abs(V.st.x - s.x);
  const along = (s.x - V.st.x) * dx + (s.y - V.st.y) * dy; return lat <= 0.9 && along > -0.2 && along < PACE.busSee; }
function busHurry(W, p) {   // to the stop while its bus pulls in; to the door — on, if he ran to the stop, or from further than 1.2 b
  if (p.mode === 'board') { const V = p.bus; if (!V || !V.ai || !(V.ai.dwell > 0)) return false; if (p.run === 'bus') return true;
    const [dx, dy] = doorOfBus(V); return Math.hypot(dx - p.x, dy - p.y) > PACE.door; }
  if (OFERTA.on && ofStoi(W, p)) return false;   // (D2907: one standing still, between his looks — oferta.js)
  const s = W.stops && W.stops[p.stop]; if (!s || Math.hypot(s.px - p.x, s.py - p.y) < CROWD.gather + 0.3) return false;
  return OFERTA.on ? ofBusFor(W, s) : W.veh.some((V) => busFor(V, s)); }   // (D2907: one look a step a stop — oferta.js)
function lightHurry(W, p) {   // the estate: at a corner whose light for the cars he walks across is about to turn green
  if (MAPCAP.city) return false; const ax = Math.abs(p.tx - p.x) >= Math.abs(p.ty - p.y), i = nearIdx(VROADS, p.x), j = nearIdx(HROADS, p.y);   // (ax: over a north–south street)
  if ((ax ? Math.abs(p.y - HROADS[j]) : Math.abs(p.x - VROADS[i])) > ROAD / 2 + PACE.junction || j === RIVER.row || (i === VIA.i && j === VIA.j)) return false;
  // (mid-block, the quay's dead ends and the bridges' row, under the viaduct: no light)
  const L = TRAFFIC.light, ph = lightPhase(W, i, j), m = ax ? ph.ns : ph.ew, t = ax ? ph.nsT : ph.ewT;
  return m === 'f' || (m === 'r' && t >= L.green + L.amber + L.red - PACE.lightT); }
function carHurry(W, p) {   // a moving car on his level, its way across the rest of his crossing, would get there in under 40 steps
  for (let j$0 = 0, A$0 = W.veh; j$0 < A$0.length; j$0++) { const V = A$0[j$0]; if (V.state === 'wreck' || V.t.boat || V.sinkT != null) continue; const [vx, vy] = velOf(V.st), sp = Math.hypot(vx, vy);
    if (sp < PACE.carV || (p.pasyZ && V.ai && V.ai.czerw)) continue;   // Z502 (D2503): on his green he trusts the red — not the one running it (pasy.js)
    const dx = p.x - V.st.x, dy = p.y - V.st.y, reach = sp * PACE.ttc + V.t.L;
    if (Math.abs(dx) > reach || Math.abs(dy) > reach || (MAPCAP.city && apartAt(V, p.x, p.y, 0))) continue;
    const along = (dx * vx + dy * vy) / sp, lp = (dx * vy - dy * vx) / sp, lt = ((p.tx - V.st.x) * vy - (p.ty - V.st.y) * vx) / sp;   // (lp, lt: him and where
    // he goes, to either side of the car's line)
    if (along > 0 && (lp * lt < 0 || Math.min(Math.abs(lp), Math.abs(lt)) < V.t.W / 2 + PACE.carLat) && along - V.t.L / 2 < sp * PACE.ttc) return true; }
  return false; }
function runWhy(W, p) {   // why he runs now (null: he walks)
  if (p.mode === 'flee') return 'flee';
  if (p.mode === 'busWait' || p.mode === 'board') return busHurry(W, p) ? 'bus' : null;
  if (p.mode === 'ferry') { const F = W.ferry; return F && p.fer && p.fer.stage === 'board' && F.phase === 'dock' && F.t > FERRY.dock - FERRY.warn ? 'ferry' : null; }
  if (p.mode === 'cross') return lightHurry(W, p) || carHurry(W, p) ? 'cross' : null;
  return null; }
function missedRun(W, p) {   // he ran for the bus or the ferry and it left without him: he stops and shakes his fist at it (Z152)
  let at = null;
  if (p.run === 'bus' && p.mode === 'board' && p.bus && !(p.bus.ai && p.bus.ai.dwell > 0)) { at = [p.bus.st.x, p.bus.st.y]; p.bus = null; }
  else if (p.run === 'ferry' && p.mode === 'ferry' && p.fer && p.fer.stage === 'board' && W.ferry && !rampOpen(W.ferry, p.fer.from) && DECK) {
    at = [(DECK.x0 + DECK.x1) / 2, (DECK.y0 + DECK.y1) / 2]; p.fer = null; }
  if (!at) return false; const why = p.run; p.spd = p.walk0; p.run = null; p.angry = { x: at[0], y: at[1] }; shakeFist(p);
  if (W.players.some((P) => !P.dead && Math.hypot(posOf(W, P).x - p.x, posOf(W, P).y - p.y) < PACE.near)) event(W, 'door', PACE.say[why]);
  return true; }
function paceStep(W, p) {   // sim.js stepPeds, before he moves: run (and how fast) or walk again at his own pace
  if (p.cop || p.role || p.scoot) { if (p.run) { if (p.scoot) p.walkSpd = p.walk0; else p.spd = p.walk0; p.run = null; } return; }   // (their own speeds)
  if (p.run && missedRun(W, p)) return;
  const why = runWhy(W, p);
  if (why && !p.run) p.walk0 = p.spd;
  if (why) p.spd = Math.max(p.walk0, p.runV ?? PACE.run);
  else if (p.run) p.spd = p.run === 'flee' && p.pace ? p.pace : p.walk0;   // (a flee may have set its own speed: S4's slow walk-off, the roller's driver)
  p.run = why; }
