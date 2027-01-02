// @furki rank=1120 core
// @furki export=COPEYE,eyeZ,zOfP,copContact,copEyeUnits,copLook,copEyeLine,copEyeSees,copEyes,copSeeEyes,copHud,copCool,copLost,EMPTYCOP,copEmpty,copCarOf,copParked,copSearched,copBackStep
// @furki export=copTaken,copRadio,copOffWalk,LEVELCATCH,copRampOK,copDeck,copSteps
// furki sandbox — Z159 (Michał 4.12: „Policja powinna mieć stożek obserwacji widoczny na minimapie (…) i jeśli uda nam się uciec
// ze stożka, to stopniowo spada nam poziom pościgu”), D121 (changes D102 and the 'seen' of D28); every number OWN, per step (D107). The
// police see through eyes, not by distance: a police car (a traffic patrol, or a unit with someone at the wheel — not a wreck, not sinking,
// not a car a player drives or left) looks ±45° along its heading up to 9 b, an officer on his feet ±60° up to 7 b; within 2 b (1.5 b on
// foot) they notice you whichever way they face. A building or the bay's wall in between hides you (water does not: a patrol on the bank
// sees a swimmer or a boat — the verifier's fix, the river is no free hiding place); another storey hides you (the deck, a roof, the
// flyover, the rail). Out of contact a stopped car looks round ±60°, an officer at your last known place ±70° (a sweep of 92 steps).
// One check (copEyes) for every 'seen': crimes, fights (D119), the radio's last known place and the star drop — only steps out of every
// cone count; an officer waiting at the foot of the ladder by your last known place keeps the contact while you are up on that roof (a
// moving train is a way out). An officer out of contact runs to your last known place, looks round 92 steps, says „ZGUBIŁEM GO…” and walks
// off; an officer or a trooper fires only at what he sees; a car stops and lets its crew out beside you only with contact (or within its
// 2-b ring). COPEYE.on = false: v178 byte for byte (the distance rule, police.js policeNear).
const COPEYE = { on: true, car: { r: 9, half: 45, ring: 2 }, foot: { r: 7, half: 60, ring: 1.5 }, sweep: { car: 60, foot: 70, T: 92 }, lost: 92, pad: 0.08,
  at: 0.3, ladder: 1, opaque: new Set(['building', 'baywall']) };   // at: an officer this close to your last known place is there; ladder: at its foot
const eyeZ = (z) => (z === LEVEL.water ? 0 : z || 0);   // (the verifier: a swimmer or a boat is at the bank's level for the eyes, not a storey down)
const zOfP = (P) => (P.foot ? footZ(P.foot) : P.car ? vehZ(P.car) : 0);   // a player's level (on foot or in his car)
const copContact = (W, P) => !!P && !!P.lkp && W.cycle - P.lkp[4] <= 1;   // a unit saw him in the last police pass (the cars move before it)
const copBlind = (W, P) => COPEYE.on && !!P.lkp && !P.busted && !P.cuff && !copContact(W, P);   // out of contact — never while they have him (in cuffs,
// arrested: no more sightings then, and his unit's empty car drove into his car and the officers by it)
function copEyeUnits(W) {   // every pair of police eyes: `{ u, car, x, y, z, h, o }` (o: its cone)
  const out = [];
  for (const V of W.veh) { if (!V.t || !V.t.police || V.state === 'wreck' || V.sinkT != null || isDriven(W, V)) continue;
    const cp = V.cop, wheel = !!V.ai || (!!cp && (EMPTYCOP.on ? !copEmpty(V) : cp.crew > (V.driverDead ? 1 : 0) || (V.st.v > 0.02 && !V.driverDead)
      || (cp.hold != null && W.cycle - cp.hold <= 1 && V.st.v < 0.02)));   // (an empty car sees nothing; one moving has a driver after all; the verifier: one that
    // stopped beside you in contact holds — it went blind, lost you, crept on and pushed you into the river)
    if (wheel) out.push({ u: V, car: true, x: V.st.x, y: V.st.y, z: vehZ(V), h: V.st.heading, o: COPEYE.car }); }
  for (const p of W.peds) if (p.cop && p.mode === 'cop' && !p.copOff) out.push({ u: p, car: false, x: p.x, y: p.y, z: pedZ(p), h: p.h || 0, o: COPEYE.foot });
  return out; }
function copLook(W, e) {   // where the eyes look (degrees): the heading, or out of contact the sweep — a stopped car ±60°, an officer at the spot ±70°
  const u = e.u, P = u.cop && u.cop.target != null ? huntOf(W, u.cop) : !e.car && u.target != null ? huntOf(W, u) : null;
  if (!P || copContact(W, P)) return e.h;
  const s = Math.sin(2 * Math.PI * (W.cycle % COPEYE.sweep.T) / COPEYE.sweep.T);
  if (e.car) return u.st.v < 0.02 ? e.h + COPEYE.sweep.car * s : e.h;
  return u.lostT > 0 ? e.h + COPEYE.sweep.foot * s : e.h; }
function copEyeLine(x0, y0, x1, y1) {   // nothing opaque between two points: building and bay-wall boxes (h ≥ 1) + 0.08 b, a slab test each
  const m = COPEYE.pad, dx = x1 - x0, dy = y1 - y0;
  for (const F of fixedNear(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m)) {
    if (!COPEYE.opaque.has(F.kind) || !(F.h >= 1)) continue; const a0 = F.x0 - m, a1 = F.x1 + m, b0 = F.y0 - m, b1 = F.y1 + m;
    const inA = x0 > a0 && x0 < a1 && y0 > b0 && y0 < b1, inB = x1 > a0 && x1 < a1 && y1 > b0 && y1 < b1; if (inA || inB) continue;   // (his own wall, your roof)
    let t0 = 0, t1 = 1;
    for (const [p, d, lo, hi] of [[x0, dx, a0, a1], [y0, dy, b0, b1]]) {
      if (Math.abs(d) < 1e-12) { if (p <= lo || p >= hi) { t0 = 2; break; } continue; }
      let u = (lo - p) / d, v = (hi - p) / d; if (u > v) [u, v] = [v, u]; t0 = Math.max(t0, u); t1 = Math.min(t1, v); if (t0 >= t1) break; }
    if (t0 < t1) return false; }
  return true; }
function copEyeSees(W, e, x, y, z) {   // these eyes see the point (x, y) at level z: the range, the ring or the cone, the storey, the line
  const dx = x - e.x, dy = y - e.y, d = Math.hypot(dx, dy); if (d > e.o.r) return false;
  if (d > e.o.ring) { const a = Math.abs(wrap(Math.atan2(dx, dy) / D2R - copLook(W, e))); if (a > e.o.half) return false; }
  return sameZ(eyeZ(e.z), eyeZ(z)) && copEyeLine(e.x, e.y, x, y); }
function copEyes(W, x, y, z) {   // the first police eyes that see the point, or null (police.js policeNear)
  for (const e of copEyeUnits(W)) if (copEyeSees(W, e, x, y, z)) return e.u;
  return null; }
function copLadderWait(W, P) {   // up on a roof (not riding a train), seen going up there: an officer of his at the foot of the ladder by the last known
  // place keeps the contact (the verifier: a climb nobody saw froze the stars too)
  const f = P.foot; if (!f || !(f.roof || f.climb || f.stair) || f.ride || !P.lkp || !P.lkpUp || !ROOFNET.ladders.length) return false; const L = copLadderOf(P.lkp[0], P.lkp[1]);
  return W.peds.some((p) => p.cop && p.mode === 'cop' && !p.copOff && tgt(W, p) === P.id && Math.hypot(p.x - L.base.x, p.y - L.base.y) < COPEYE.ladder); }
const copLadderOf = (x, y) => ROOFNET.ladders.reduce((b, L) => (Math.hypot(L.base.x - x, L.base.y - y) < Math.hypot(b.base.x - x, b.base.y - y) ? L : b));
function copSeeEyes(W, P) {   // the radio's pass (police_ai.js copSee): does anybody see him now → P.eyeC (the star drop's contact; the ladder's too)
  const me = posOf(W, P), u = copEyes(W, me.x, me.y, zOfP(P)); if (u || copLadderWait(W, P)) P.eyeC = W.cycle;
  return !!u; }
function copLkpMore(P) {   // with the last known place: what else they know — on foot or in a car, seen up on a roof or its ladder, on the estate's deck
  const f = P.foot; P.lkpFoot = !!f; P.lkpUp = !!f && !!(f.roof || f.climb || f.stair); P.lkpDeck = !MAPCAP.city && !!f && f.lay === 1 && inViaSquare(f.x, f.y); }
function copDeck(W, p, up) {   // the estate's viaduct: an officer goes up the nearer ramp onto the deck (up) or down off it — the people keep off the
  // raised ramps otherwise (sim.js keepOffRamps); → the point to walk to, or null (the verifier: the deck was a sure way out)
  const H = ROAD / 2, s = Math.sign(p.y - VIA.y) || 1, foot = VIA.y + s * (H + LEVEL.ramp + 0.3), onD = p.lay === 1 && inViaSquare(p.x, p.y);
  if (up) { if (onD) { p.viaUp = false; return null; } if (inViaSquare(p.x, p.y) && p.viaUp) {
      if (LEVELCATCH.on && !(p.viaZ && p.viaZ[1] === W.cycle - 1 && p.viaZ[0] > LEVELCATCH.top)) { p.viaUp = false; return [VIA.x, foot]; }   // Z220: not off the ramp's top
      p.lay = 1; p.viaUp = false; return null; }   // up there
    if (!p.viaUp && (Math.abs(p.x - VIA.x) > H - 0.1 || Math.abs(p.y - foot) > 0.35)) return [VIA.x, foot];   // to the ramp's foot on street 3 first
    p.viaUp = true; if (LEVELCATCH.on) p.viaZ = [groundZ(p.x, p.y), W.cycle]; return [VIA.x, VIA.y]; }
  if (p.lay !== 1) { p.viaDn = false; return null; } if (!onVia(p.x, p.y)) { p.lay = undefined; p.viaDn = false; return null; }   // down
  p.viaDn = true; return [VIA.x, foot]; }
// Z220 (Michał 5.12, the scene wiadukt-strzal: „ZNOWU POLICJANT ARESZTOWAŁ MNIE SPOD WIADUKTU!”, a return of Z116/Z140, OWN): an officer sent
// up the estate's viaduct (copDeck) was stopped at the ramp's raised part like every walker (sim.js stepPeds), slid along its outside wall at
// street level into the square under the deck and was put on the deck there (lay 1) — he stood on the deck beside you at once and dived; going
// down he slid off the deck's side the same way. Now an officer on his way up or down walks the ramp itself — only along it (from the street
// at its foot or from the deck: his level changes by under 0.3 a step, never up into it from under the deck) — he is on the deck only off the
// ramp's top (his ground ≥ 0.6 the step before; else back to the ramp's foot), and on the deck and its ramps the railings hold him. Every
// catch already keeps to its level (the touch arrest, the shout, the dive, the knee: Z140, Z149); a second officer kneels beside you only at
// your level, and a dog's bite reaches only its own level. LEVELCATCH.on = false: v193 byte for byte.
const LEVELCATCH = { on: true, top: 0.6, step: 0.3, rail: 0.12 };
function copRampOK(p, ox, oy) {   // sim.js stepPeds, every person's move: true — an officer walking the ramp, not to be kept off it (also the railing)
  if (MAPCAP.city || !p.cop || !onVia(ox, oy)) return false;
  if (p.lay === 1) p.x = clamp(p.x, VIA.x - ROAD / 2 + LEVELCATCH.rail, VIA.x + ROAD / 2 - LEVELCATCH.rail);   // (the deck's and the ramps' railings)
  else if (inViaSquare(p.x, p.y) && !inViaSquare(ox, oy) && groundZ(ox, oy) > LEVELCATCH.top) p.lay = 1;   // off the ramp's top: onto the deck, not through it
  if (p.lay === 1 && !onVia(p.x, p.y)) p.lay = undefined;   // off the ramp's foot: the street
  return (!!p.viaUp || !!p.viaDn) && Math.abs(levelOf(p.x, p.y, p.lay) - levelOf(ox, oy, p.lay)) < LEVELCATCH.step; }
function copTidy(W) {   // an officer gone off duty is a passer-by in uniform — out of everyone's sight and 12 b from every player he goes home (the
  // verifier: 8 of them walked the estate after 3000 steps; the town's people are culled already)
  if (W.cycle % 23) return; W.peds = W.peds.filter((p) => !(p.copOff && (p.col === 'cop' || p.col === 'swat') && p.mode !== 'down' && !p.cop
    && NEAR.of(W, p.x, p.y).d > 12 && NEAR.out(W, p.x, p.y))); }
function copHud(W, P) {   // Z159 (view_hud.js): your heads while nobody sees you — dimmed every other 12 steps; the ring: the time to the star's drop
  if (!COPEYE.on || !(P.wanted > 0) || !(P.unseenT > 0)) return { dim: false, ring: 0 };
  return { dim: Math.floor(W.cycle / 12) % 2 === 1, ring: Math.min(1, P.unseenT / copCool(W, P.wanted)) }; }
const copCool = (W, lv) => easeCool(W, lv || 0);   // the cycles per star in force at level lv (the HUD's ring, the network's fraction; Z150 mild: 230; Z272: 300 at 1–2)
function copLost(W, p) {   // an officer at your last known place who has not seen you for 92 steps: „ZGUBIŁEM GO…”, he walks off a passer-by (Z182: back
  // to his unit's car — its crew again; the car gone: „GDZIE MÓJ RADIOWÓZ?!” and off)
  copSay(W, p, 7); if (EMPTYCOP.on && p.unit != null) { if (copCarOf(W, p)) { p.back = W.cycle; p.lostT = 0; p.aimK = null; p.tk = null; p.det = null; return; } copSay(W, p, 10); }
  copOffWalk(W, p); }
function copOffWalk(W, p) {   // he walks off a passer-by (copLost's way)
  const a = (p.h || 0) * D2R; request(W, p, 'flee'); p.timer = 80; p.car = { st: { x: p.x - Math.sin(a), y: p.y - Math.cos(a) } }; p.copOff = true; p.tk = null; }
// Z182 (Michał 5.12: „Policyjny samochód, z którego wyszło obu policjantów i stoi pusty — nie może dalej wskazywać na mapce stożka
// poszukiwań (…) rozwiązać śmiesznie i pasująco do gry”), every number OWN, per step (D107). A police car with nobody inside (its crew out,
// a shot driver alone in his seat) has no eyes and does not drive: it stands where they left it, its lights flashing. Officers who lose you
// walk back to their unit's car (Z164: V.cop.u = p.unit) and get in; the car then searches the junctions round your last known place with
// its eyes (its crew does not get out there again — only a new sighting starts that over), and out of contact it waits for every one of
// them walking back. The car gone (stolen, wrecked, towed, sunk): „GDZIE MÓJ RADIOWÓZ?!” and he walks off. An officer walking back who sees
// you is after you again; after 400 steps on the way he gives up. A unit sent home (the level dropped, its count trimmed, called off): its
// officers walk back to its car too and it drives to the station's gate (a car of a unit gone home used to stand till nobody saw it — an
// empty one now stood on the courier's bag for good: mp5_match_test). The view: an empty car's radio squawks over it (copRadio); getting
// into one tells you the dispatcher's line (copTaken). An abandoned one (nobody of its unit left to come back — killed, gone home, gone) is
// fetched: on the estate the workshop's tow truck takes it („Laweta po porzucony radiowóz”); in the town (no tow calls there) it is gone once
// nobody sees it, and seen 900 steps on, an officer walks up from out of sight and drives it home. EMPTYCOP.on = false: v188 byte for byte.
const EMPTYCOP = { on: true, walk: 0.06, door: 0.15, side: 0.3, wait: 400, gate: 1.5, homeV: 0.15, every: 184, show: 46,
  radio: ['Centrala do zero-siedem, zgłoś się!', 'Zero-siedem? Halo?', '…szszsz… pączki stygną… szszsz…', 'Kto zostawił koguta na chodzie?!'],
  taken: 'Centrala: Zero-siedem, gdzie jesteście? …Zaraz, kto mówi?!', tow: 'Laweta po porzucony radiowóz', fetch: 900 };   // every: the radio's line every
// 8 s, shown 2 s; fetch: the town's abandoned car waits this long for its officer
const copEmpty = (V) => !!V.cop && !!V.t && !!V.t.police && !(V.cop.crew > (V.driverDead ? 1 : 0));   // nobody alive inside
const copCarOf = (W, p) => (p.unit == null ? null : W.veh.find((V) => V.cop && V.cop.u === p.unit && V.state !== 'wreck' && V.sinkT == null && !isDriven(W, V)) || null);
const copSearched = (W, cp, P) => EMPTYCOP.on && cp.back != null && copBlind(W, P) && P.lkp[4] <= cp.back;   // its crew searched there on foot and is back
const copWaits = (W, u) => u != null && W.peds.some((p) => p.back != null && p.unit === u && !GONE.has(p.mode));   // one of the unit walks back to it
function copParked(W, V, P) {   // police.js copControl: it stands — empty, or out of contact waiting for an officer of its walking back
  return copEmpty(V) || (copBlind(W, P) && copWaits(W, V.cop.u)); }
function copBackStep(W, p, P) {   // police.js stepCop: an officer walking back to his car (p.home: sent home, off duty) → true while this step is his
  const V = copCarOf(W, p); if (!V || W.cycle - p.back > EMPTYCOP.wait) { if (!V && !p.home) copSay(W, p, 10); p.back = null; p.home = null; copOffWalk(W, p);
    return true; }   // (gone meanwhile)
  const me = posOf(W, P), eye = { u: p, car: false, x: p.x, y: p.y, z: pedZ(p), h: p.h || 0, o: COPEYE.foot };
  if (!p.home && copContact(W, P) && !P.cuff && copEyeSees(W, eye, me.x, me.y, zOfP(P))) { p.back = null; return false; }   // he sees you: after you
  const a = V.st.heading * D2R, dx = V.st.x - Math.cos(a) * (V.t.W / 2 + 0.2), dy = V.st.y + Math.sin(a) * (V.t.W / 2 + 0.2);   // the door he got out by
  if (Math.hypot(dx - p.x, dy - p.y) < EMPTYCOP.door || Math.hypot(V.st.x - p.x, V.st.y - p.y) < V.t.W / 2 + EMPTYCOP.side) {   // at its door or its side: in
    V.cop.crew++; V.cop.back = W.cycle; p.back = null; p.car = V; request(W, p, 'gone'); return true; }   // (v219: p.car — into this car, not gone)
  const [gx, gy] = p.det ? [p.det.x, p.det.y] : [dx, dy]; runTo(p, gx, gy, EMPTYCOP.walk); [p.x, p.y] = pushOutCircle(p.x, p.y, 0.09, W);
  if (p.det && (p.det.t++ > 60 || Math.hypot(p.det.x - p.x, p.det.y - p.y) < 0.12)) p.det = null;
  const [ox, oy] = p.lp || [p.x + 1, p.y]; p.lp = [p.x, p.y]; p.stuckT = Math.hypot(p.x - ox, p.y - oy) < 0.004 ? (p.stuckT || 0) + 1 : 0;
  if (p.stuckT > 20 && !p.det) { const s = (p.side = -(p.side || -1)), d = Math.hypot(dx - p.x, dy - p.y) || 1;   // a corner: a step round it (stepCop's way)
    p.det = { x: p.x - (dy - p.y) / d * 0.9 * s, y: p.y + (dx - p.x) / d * 0.9 * s, t: 0 }; p.stuckT = 0; }
  return true; }
function copHomeWalk(W, p) {   // police_fair.js copWalk: a unit sent home — an officer on his feet walks back to its car (off duty) and they drive home
  if (!EMPTYCOP.on || p.mode !== 'cop' || !copCarOf(W, p)) return false; p.copOff = true; p.home = true; p.back = W.cycle; p.tk = null; p.det = null; return true; }
const copSteps = (V) => !!V.cop && (V.cop.mode === 'chase' || (EMPTYCOP.on && V.cop.mode === 'leave'));   // sim.js: a unit's car its control drives
function copHome(W, V) {   // police.js copControl: a unit sent home drives to its station's gate once its crew is in (empty, waiting, no station: it stands)
  const cp = V.cop, st = V.st, B = W.bases && W.bases.police, stop = { throttle: 0, brake: 1, steer: 0, back: 0 };
  if (!B || copEmpty(V) || copWaits(W, cp.u) || Math.hypot(B.lx - st.x, B.ly - st.y) < EMPTYCOP.gate) return stop;
  const [tx, ty] = navPoint(V, { x: B.lx, y: B.ly }, W), e = wrap(Math.atan2(tx - st.x, ty - st.y) / D2R - st.heading);
  if (cp.revT > 0) { cp.revT--; return { throttle: 0, brake: 0, back: 1, steer: -(Math.sign(e) || 1) }; }
  { const g = gateAhead(W, V); if (g != null && g > -0.2 && g < 1 + st.v * 10) return stop; }   // (a closed drawbridge gate)
  if (st.v < 0.01) { if (++cp.stuckT > 30) { cp.revT = 25; cp.stuckT = 0; } } else cp.stuckT = 0;   // (stuck: back off a little, as a chase does)
  const sharp = Math.abs(e) > 70;
  return { throttle: (sharp && st.v > 0.08) || st.v > EMPTYCOP.homeV ? 0 : 1, brake: sharp && st.v > 0.12 ? 1 : 0, back: 0, steer: clamp(e / 25, -1, 1) }; }
const copLonely = (W, V) => EMPTYCOP.on && !!V.cop && copEmpty(V) && V.state !== 'wreck' && V.sinkT == null && !isDriven(W, V)
  && !W.peds.some((p) => p.unit != null && p.unit === V.cop.u && (copOnDuty(p) || (p.back != null && !GONE.has(p.mode))));   // abandoned: nobody of its unit to come back
function copAbandon(W) {   // police.js stepPolice, every 23 steps: an abandoned police car — the estate calls the workshop's tow truck (tow.js picks it up);
  // the town (no tow calls there): gone once nobody sees it; seen 900 steps on — an officer comes from out of sight and drives it home
  if (W.cycle % 23) return; const gone = [];
  for (const V of W.veh) { if (!copLonely(W, V)) { if (V.cop) V.cop.lone = null; continue; } const cp = V.cop; if (cp.lone == null) cp.lone = W.cycle;
    if (!MAPCAP.city) { if (!V.towCalled && W.bases && W.bases.tow && addCall(W, 'tow', V.st.x, V.st.y, V)) { V.towCalled = true; event(W, 'door', EMPTYCOP.tow); } continue; }
    if (NEAR.out(W, V.st.x, V.st.y)) gone.push(V); else if (W.cycle - cp.lone >= EMPTYCOP.fetch) copFetch(W, V); }
  vehRemove(W, gone, 'home'); }
function copFetch(W, V) {   // the town: an officer out of everyone's sight 4–10 b off with a clear way to it walks up, gets in, the unit goes home
  const P = W.players.reduce((b, Q) => { const q = posOf(W, Q), d = Math.hypot(q.x - V.st.x, q.y - V.st.y); return !b || d < b.d ? { Q, d } : b; }, null); if (!P) return;
  let at = null; for (let r = 4; r <= 10 && !at; r += 2) for (let k = 0; k < 16 && !at; k++) { const a = k * Math.PI / 8, x = V.st.x + r * Math.sin(a), y = V.st.y + r * Math.cos(a);
    if (NEAR.out(W, x, y) && !inWater(x, y) && !FIXED.some((F) => x > F.x0 && x < F.x1 && y > F.y0 && y < F.y1) && clearLine(x, y, V.st.x, V.st.y)) at = [x, y]; }
  if (!at) return; const cp = V.cop; if (cp.u == null) cp.u = copUnitNew(W); copGo(V); cp.lone = null;
  W.peds.push({ x: at[0], y: at[1], h: 0, spd: POLICE.run, col: 'cop', mode: 'cop', cop: true, copOff: true, home: true, back: W.cycle, unit: cp.u, target: P.Q.id,
    lot: LOTS[0], dir: 1, ci: 0, tx: 0, ty: 0, timer: 0, cool: 0, arrestT: 0 }); }
function copTaken(W, V, P) {   // sim.js: P climbed into a car that was a unit's — the dispatcher calls it (an empty police car), it is no unit any more
  if (EMPTYCOP.on && copEmpty(V)) event(W, 'door', EMPTYCOP.taken, P.id); V.cop = null; }
function copRadio(W, inView) {   // view (view_hud.js): an empty police car's radio — one line over it every 184 steps for 46, in turn; by the cycle and the car
  const out = []; if (!EMPTYCOP.on) return out;
  for (const V of W.veh) { if (!V.t || !V.t.police || V.state === 'wreck' || V.sinkT != null || !(W.byNid ? V.empty : copEmpty(V) && !isDriven(W, V))) continue;
    const key = (V.cop && V.cop.u) ?? V.nid ?? 0, t = W.cycle + key * 53; if (t % EMPTYCOP.every >= EMPTYCOP.show || !inView(V.st.x, V.st.y)) continue;
    out.push({ V, x: V.st.x, y: V.st.y, txt: EMPTYCOP.radio[Math.floor(t / EMPTYCOP.every) % EMPTYCOP.radio.length] }); }
  return out; }
