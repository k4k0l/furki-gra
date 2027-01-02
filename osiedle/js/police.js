// @furki rank=1050 core
// @furki export=POLICE,SPRAY,raiseWanted,navPoint,busted,copShoot,crime,addCop,roadblock,policeNear,release,callOff,stepCop,spawnCop,tgt,huntOf,stepPolice,stepPoliceFor,coolWanted
// furki sandbox — police, from stage S5 (OBS-mod in the demo) unless marked OWN.
// S5: wanted levels 0–4 seen (four heads; every level-4 run ended in a reset first, so the cap is unknown); no decay (level 1
// held ≥ 3450 c unseen); at levels 1–4 only white police cars and officers on foot; police cars close in from behind and
// ram / box in; first car in a car view ≈ 175 c after level 3; arrest on foot ≈ 250 c after level 3, in a car ≈ 190 c after
// stopping; after the reset: level 0, score kept, the player elsewhere. Running over an officer scores +1000.
// OWN: level 5 (roadblock + armoured van, the user's request after later games of the series), police car speed (= car B),
// crew of 2, running 0.09 b/c, arrest contact times, weapons taken at the arrest, respray at level ≥ 1 (at 0: nothing, OBS).
const POLICE = { units: [0, 1, 1, 2, 4, 6], vans: [0, 0, 0, 0, 1, 2], max: 5,   // Z123 (OWN): level 4 four units (was 3), 5 six (was 4); armoured vans
  vmax: 0.25, delay: 120,   // vmax: fastest pursuit chord seen (S5 follow-up; true top speed OWN)
  spawn: [9, 13], sight: 8, crew: 2, run: 0.09, footExit: 3, carExit: 2.5,
  arrestFoot: 25, arrestCar: 30, bustedT: 70, cool: 600,   // cool (OWN, D28, Z108): cycles unseen by the police per level dropped
   pKill: 0.25, pCop: 0.5, far: 26, paints: ['#c9433a', '#3d8f5a', '#d8c04a', '#7b4fb0', '#e07a2e'],
  fair: true, pvp: true, cap: true, budget: 8 };   // Z150 / Z164 (police_fair.js, D118–D120; all off: the trace before them byte for byte)
// Z166 (the verifier, OWN): a paid respray never gives back the colour the car already has (the same single draw of W.cR — the trace stays; its
// paints are none of the cars' own, view_cars.js CARPAINT)
const resprayPaint = (V, u) => { const n = POLICE.paints.length, i = Math.floor(u * n); return POLICE.paints[POLICE.paints[i] === V.paint ? (i + 1) % n : i]; };
// Z123 (Michał 25.11: „pięć poziomów ścigania i rosnąca siła … wóz pancerny, antyterroryści z karabinami”, OWN): from level 4 the
// armoured van brings a squad of four on foot; their rifles fire bursts of 3 from up to 6 b at you on foot (10 health a bullet: a burst ≈
// a pistol shot's 25, from twice as far) or at your car (a hit each — past smoke the engine weakens, the 16th blows it up); the van stops
// 4.5 b from you and they get out
const SWAT = { level: 4, squad: 4, exit: 5, every: 45, burst: 3, gap: 4, range: 6, min: 0.45, dmg: 10, spread: 3, first: 15 };
const SPRAY = (MAPCAP.city && CITYSPRAY) || { x0: 17.55, x1: 18.85, y0: 16.0, y1: 17.4 };   // OWN placement; the demo's map has 15 spray bays on roofed road bays
// (S5); Z117 slice 6: in the town the drive-in bay of a Zakłady hall (world_city.js cityPlaces)

function raiseWanted(W, n, why, P = W.players[0]) {
  if (!P) return; P.formW = 0;   // S8: nobody to hunt (Z318 formy.js)
  const old = P.wanted || 0; P.wanted = Math.min(polOf(W).max, old + n); if (P.wanted === old) return;   // (Z150 modes: mild 3, off 0)
  P.wantedT = W.cycle; P.unseenT = 0; P.wantedFlash = 40; copSee(W, P, true);   // (AI-B6b: the crime is reported where it happened)
  event(W, 'wanted', `poszukiwanie ${old} → ${P.wanted}: ${why}`, P.id);
}
const policeNear = (W, x, y, z) => (COPEYE.on ? !!copEyes(W, x, y, z) : W.veh.some((V) => V.t.police && V.state !== 'wreck' && Math.hypot(V.st.x - x, V.st.y - y) < POLICE.sight)
  || W.peds.some((p) => p.mode === 'cop' && Math.hypot(p.x - x, p.y - y) < POLICE.sight));   // Z159: the eyes (police_eyes.js; z — the level)
const tgt = (W, u) => u.target ?? (W.players[0] && W.players[0].id);   // MP1 S5.1: the player a unit hunts (none set: the first player, as before)
const huntOf = (W, u) => W.players.find((Q) => Q.id === tgt(W, u)) || (POLICE.fair && u.target != null ? null : W.players[0]);   // (Z150 fair: his target left —
// nobody, the unit goes home; it went after the first player, in a network room the host)
const isDriven = (W, V) => W.players.some((Q) => Q.car === V);   // a player's car (also the one he left last, D11) is never a unit
const crimeUp = (W, P, why, said, heavy) => easeRaise(W, P, said, heavy);   // Z272 (police_ease.js; why: the old wording, kept at the calls)
function crime(W, kind, x, y, P = W.players[0]) {   // Z126: the level rises for the one who did it (it rose for the first player)
  if (MAPCAP.base && baseCrime(W, kind, x, y, P)) return;   // Z193: inside the military base's wall — its own alarm, not the town's police (base_army.js)
  if (!P || polOf(W).off) return;   // S8: nobody did it; Z150: no police   // what raises the level (S5); 'seen by police' is the agent's hypothesis (OWN)
  if (typeof SLUZBA === 'object' && SLUZBA.on && dutyCrime(W, kind, P)) return;   // v284 (D2885): on duty in a police car — the pay docked, no police (zawody.js)
  if (typeof LAGS === 'object' && LAGS.on && LAGS.kinds.has(kind)) lagsEnd(W, P);   // v284 (D2882): an officer hit, a police car shot — no newcomer's grace
  const seen = policeNear(W, x, y, zOfP(P)), lv = P.wanted || 0;   // (Z159: at the culprit's level; Z272: at level 1 and up
  // an unseen killing waits for its witness too — it rose at once)
  if (kind === 'kill') { if (seen) crimeUp(W, P, 'zabity pieszy przy policji', 'zabójstwo na oczach policji', true);
    else if (MAPCAP.city) witnessCrime(W, kind, x, y, P);   // Z124
    else if (W.cR() < POLICE.pKill) crimeUp(W, P, 'zabity pieszy (w oryginale 1 z 4 pierwszych zabójstw)', 'ktoś zgłosił zabójstwo', false); }
  else if (kind === 'runover') { if (seen) crimeUp(W, P, 'przejechany pieszy na oczach policji', 'potrącenie na oczach policji', true);
    else if (MAPCAP.city) witnessCrime(W, kind, x, y, P); }
  else if (kind === 'copKill') { if (W.cR() < POLICE.pCop) crimeUp(W, P, 'zabity policjant (w oryginale 1 z 2)', 'zabity policjant', true); }
  else if (kind === 'copHit') { if (lv < 2) crimeUp(W, P, 'pobity policjant', 'pobity policjant', false); }   // Z119 (OWN)
  else if (kind === 'policeHit') { if (lv === 0) crimeUp(W, P, 'uderzenie w radiowóz (E0)', 'uderzyłeś w radiowóz', false); }
  else if (kind === 'policeShot' || kind === 'policeBlown') { const blown = kind === 'policeBlown';
    if (lv === 0 || blown) crimeUp(W, P, blown ? 'wysadzony radiowóz' : 'strzał w radiowóz', blown ? 'wysadzony radiowóz' : 'strzał w radiowóz', blown); }
}

function laneOn(axis, road, sign) { const [ox, oy] = laneOff(axis === 'v' ? (sign > 0 ? 'N' : 'S') : (sign > 0 ? 'E' : 'W')); return axis === 'v' ? road + ox : road + oy; }
function navPoint(V, me, W) {   // road-following pursuit: along the road you are on towards the player's road, then straight at him
  if (MAPCAP.city) return cityNav(V, me, W);   // Z117: the town's net of junctions (police_city.js)
  const st = V.st, vx = nearest(VROADS, st.x), hy = nearest(HDRIVE, st.y), inV = Math.abs(st.x - vx) < ROAD / 2, deck = !!V.lay && inViaSquare(st.x, st.y);
  const inH = Math.abs(st.y - hy) < ROAD / 2 && !deck;   // Z107: on the viaduct's deck there is no row 2 to turn into
  const H = W && (V.cop ? huntOf(W, V.cop) : W.players[0]), meLay = (H && (H.foot ? H.foot.lay : H.car.lay)) || 0;   // S5.1
  if ((V.lay || 0) !== meLay && vx === VIA.x && onVia(st.x, st.y) && Math.abs(me.y - VIA.y) < ROAD / 2 + 1) {   // you are under the viaduct and it is on it (or the
    // other way round): drive on to the next junction off it, the way it is going, and come round from there
    const up = Math.cos(st.heading * D2R) >= 0, row = up ? HDRIVE.find((y) => y > VIA.y + ROAD / 2) : [...HDRIVE].reverse().find((y) => y < VIA.y - ROAD / 2);
    return [laneOn('v', vx, up ? 1 : -1), row != null ? row : (up ? WH - 1 : 1)]; }
  const mvx = nearest(VROADS, me.x), mhy = nearest(HDRIVE, me.y), d = Math.hypot(me.x - st.x, me.y - st.y);
  const sa = riverSide(st.y), sb = riverSide(me.y);
  if (sa && sb && sa !== sb) {   // M1: across the river — to the nearest bridge first, then over it
    const bx = RIVER.bridges.filter((i) => !(W && i === RIVER.draw && gatesDown(W))).map(bridgeX).reduce(   // M3: not over a raised drawbridge
     (a, b) => (Math.abs(b - st.x) < Math.abs(a - st.x) ? b : a));
    if (Math.abs(st.x - bx) < ROAD / 2) return [laneOn('v', bx, Math.sign(me.y - st.y)), me.y];
    if (inH) return [bx, laneOn('h', hy, Math.sign(bx - st.x))];
    const row = HDRIVE.filter((y) => riverSide(y) === sa).reduce((a, b) => (Math.abs(b - st.y) < Math.abs(a - st.y) ? b : a));
    return [inV ? laneOn('v', vx, Math.sign(row - st.y)) : st.x, row];
  }
  if (d < 3 || (inV && mvx === vx && Math.abs(me.x - vx) < ROAD / 2 + 1) || (inH && mhy === hy && Math.abs(me.y - hy) < ROAD / 2 + 1)) return [me.x, me.y];
  const blocked = vx === VIA.x && mhy === VIA.y && !(mvx === vx && Math.abs(me.x - vx) < ROAD / 2 + 1);   // Z107: street 3 has no way into row 2 (it ping-ponged)
  if (blocked && inV && inH) return [mvx === vx ? me.x : mvx, laneOn('h', hy, Math.sign(me.x - st.x))];   // at its junction: along the row, never back onto street 3
  if (blocked && inV) { const up = Math.cos(st.heading * D2R) >= 0, row = up ? HDRIVE.find((y) => y > st.y + 0.5) : [...HDRIVE].reverse().find((y) => y < st.y - 0.5);
    if (row != null && row !== VIA.y) return [laneOn('v', vx, up ? 1 : -1), row]; }   // on to the next junction the way it is going
  if (inV && inH) return Math.abs(me.x - st.x) > Math.abs(me.y - st.y) ? [mvx === vx ? me.x : mvx, laneOn('h', hy, Math.sign(me.x - st.x))] : [laneOn('v', vx, Math.sign(me.y - st.y)), mhy === hy ? me.y : mhy];
  if (inV) return [laneOn('v', vx, Math.sign(mhy - st.y)), mhy];
  if (inH) return [mvx, laneOn('h', hy, Math.sign(mvx - st.x))];
  return Math.abs(st.x - vx) < Math.abs(st.y - hy) ? [vx, st.y] : [st.x, hy];
}
function copControl(W, V) {   // physics driving for police cars (chase / roadblock / leaving)
  const cp = V.cop, st = V.st; if (cp.mode !== 'chase') return EMPTYCOP.on && cp.mode === 'leave' ? copHome(W, V) : { throttle: 0, brake: 1, steer: 0, back: 0 };   // (Z182:
  // a unit sent home drives home)
  const P = huntOf(W, cp); if (!P) { cp.mode = 'leave'; return { throttle: 0, brake: 1, steer: 0, back: 0 }; }   // S8: his target left
  if (EMPTYCOP.on && copParked(W, V, P)) return { throttle: 0, brake: 1, steer: 0, back: 0 };   // Z182: nobody inside — it stands (police_eyes.js)
  if (copSewHold(W, V, P)) return { throttle: 0, brake: 1, steer: 0, back: 0 };   // Z285 (D1450): at the manhole it watches — it stands (police_sewer.js)
  const me = posOf(W, P), [tx, ty] = navPoint(V, copAim(W, V, P), W), d = Math.hypot(me.x - st.x, me.y - st.y);   // S5.1: his target; AI-B6b: where it aims (police_ai.js)
  const e = wrap(Math.atan2(tx - st.x, ty - st.y) / D2R - st.heading), meSlow = !!P.foot || P.car.st.v < 0.03, tac = RAMS.on ? copRam(W, V, P) : null;   // Z213: its hits
  if (cp.revT > 0) { cp.revT--; return { throttle: 0, brake: 0, back: 1, steer: -(Math.sign(e) || 1) }; }
  { const g = gateAhead(W, V); if (g != null && g > -0.2 && g < 1 + st.v * 10) return { throttle: 0, brake: 1, steer: 0, back: 0 }; }   // M3: a closed drawbridge gate stops the police too (navPoint then picks the other bridge)
  const lost = copBlind(W, P), dk = lost ? Math.hypot(P.lkp[0] - st.x, P.lkp[1] - st.y) : d;   // Z159: out of contact it stops only at the
  // last known place, and only to let its crew out to search on foot (then it searches the junctions round it); v116: not a level apart
  const slow = lost ? !!P.lkpFoot || Math.hypot(P.lkp[2], P.lkp[3]) < 0.03 : meSlow, onFoot = lost ? !!P.lkpFoot : !!P.foot;   // (out of contact: as last seen)
  const pb = PARAMS[V.t.p], stopIn = pb ? st.v / (pb.k + pb.kb) : 0;   // zfix244 (D427): its own braking distance — at 0.21 b/c a fixed 1.3 b rammed a standing car
  if (slow && dk < (V.t.swat ? SWAT.exit - 0.5 : onFoot ? POLICE.footExit : 1.3 + stopIn) && !(lost && !(cp.crew > (V.driverDead ? 1 : 0))) && !(MAPCAP.city && cityApart(W, V, P))
    && !copSearched(W, cp, P)) {   // (Z182: its crew searched there on foot and came back — it searches the junctions round it)
    if (COPEYE.on && !lost) cp.hold = W.cycle; return { throttle: 0, brake: 1, steer: 0, back: 0 }; }   // stop beside him; the crew gets out (Z159: it holds there)
  if (tac && !meSlow) return copRamDrive(W, V, P, tac);   // Z213: another tactic after two hits while you drive (police_ram.js; still: it stops beside you)
  if (st.v < 0.01) { if (++cp.stuckT > 30) { cp.revT = 25; cp.stuckT = 0; } } else cp.stuckT = 0;
  const ed = typeof copDodge === 'function' ? copDodge(V, e) : e, sharp = Math.abs(ed) > 70;   // (COPPOST: round a pillar ahead — police_city.js)
  const ctl = { throttle: (sharp && st.v > 0.08) || st.v > POLICE.vmax ? 0 : 1, brake: sharp && st.v > 0.12 ? 1 : 0, back: 0, steer: clamp(ed / 25, -1, 1) };
  return COPIDM.on ? copFollow(W, V, P, ctl) : ctl;   // Z325: the car ahead in its lane (police_idm.js)
}
function addCop(W, x, y, h, type, mode, target) {   // S5.1: target — the hunted player's id
  const V = { id: type, t: VT[type], st: { v: mode === 'chase' ? 0.12 : 0, heading: h, phi: h, delta: 0, yaw: 0, spin: 0, x, y, w: 0 }, dmg: 0, state: 'ok', ai: null,
    cop: { mode, crew: VT[type].swat ? SWAT.squad : POLICE.crew, stuckT: 0, revT: 0, target, ...(POLICE.cap ? { u: copUnitNew(W) } : {}) } };   // Z123: the van's squad
  W.veh.push(V); return V;
}
function spawnCop(W, me, type, P = W.players[0]) {   // on a road 9–13 b away, preferably behind the player (S5: came from behind-left), heading towards him
  if (MAPCAP.city) { if (cityCopDoor(W, me, type, P)) return; const s = cityCopSpot(W, me, P); if (s) addCop(W, s.x, s.y, s.h, type, 'chase', P.id); return; }   // Z117: on a lane of the town
  if (copFromStation(W, me, type, P)) return;   // K24 / D2: by the station it comes out of the gate
  const a = posOf(W, P).heading * D2R, f = [Math.sin(a), Math.cos(a)]; let best = null;
  const tryAt = (x, y, h) => { const d = Math.hypot(x - me.x, y - me.y); if (d < POLICE.spawn[0] || d > POLICE.spawn[1] || x < 1 || y < 1 || x > WW - 1 || y > WH - 1) return;
    if (inWater(x, y) || (!onBridge(x) && y > RIVER.y0 - RIVER.turn && y < RIVER.y1 + RIVER.turn) || (onDrawRoad(x) && y > RIVER.y0 - DRAW.gate - 1.5 && y < RIVER.y1 + DRAW.gate + 1.5)) return;   // M1, M3
    if (W.veh.some((U) => Math.hypot(U.st.x - x, U.st.y - y) < 1.6) || !NEAR.out(W, x, y)) return;   /* Z95: never in view */ const s = -((x - me.x) * f[0] + (y - me.y) * f[1]) / d + W.cR() * 0.5;
    if (!best || s > best.s) best = { x, y, h, s }; };
  for (const vx of VROADS) for (let y = 1; y < WH; y += 1) { const up = me.y > y; tryAt(laneOn('v', vx, up ? 1 : -1), y, up ? 0 : 180); }
  for (const hy of HDRIVE) for (let x = 1; x < WW; x += 1) { const right = me.x > x; tryAt(x, laneOn('h', hy, right ? 1 : -1), right ? 90 : 270); }
  if (best) addCop(W, best.x, best.y, best.h, type, 'chase', P.id);
}
function roadblock(W, me, P = W.players[0]) {   // OWN (level 5): two police cars across the road ahead of the player
  if (MAPCAP.city) return cityRoadblock(W, me, P);   // Z117
  const a = posOf(W, P).heading * D2R, f = [Math.sin(a), Math.cos(a)];
  // Z95: past the far edge of the view — from the view's centre (the camera leads up to ~3 b at speed), half the widest view, 2 b more
  const vert = Math.abs(f[1]) > Math.abs(f[0]), ahead = (vert ? viewTall(P) : 5.9) * CAM.hmax / 2 + 2, cx = me.x + (P.cam.LE || 0), cy = me.y + (P.cam.LN || 0);
  const x = vert ? nearest(VROADS, me.x) : cx + Math.sign(f[0]) * ahead, y = vert ? cy + Math.sign(f[1]) * ahead : nearest(HDRIVE, me.y);
  if (x < 1 || y < 1 || x > WW - 1 || y > WH - 1 || inWater(x, y) || inWater(x + 0.7, y + 0.7) || inWater(x - 0.7, y - 0.7)) return;
  const E = copEdgeAt(x, y, !vert); if (E && COPAI.on && !copFreeExit(me.x, me.y, !vert, E)) return;   // AI-B6b: a blocked edge, never your last way out
  if (POLICE.cap && copUnits(W, null) >= POLICE.budget) return;   // Z164: the world's 8 include roadblocks (one unit of two cars)
  P.roadblock = true;   // (only once it stands: a failed spot used to cancel the roadblock for the whole chase — review v55)
  const u = POLICE.cap ? copUnitNew(W) : undefined;
  for (const s of [-0.7, 0.7]) { const B = addCop(W, vert ? x + s : x, vert ? y : y + s, vert ? 90 : 0, 'POLICE', 'block', P.id); B.cop.edge = E; if (u) B.cop.u = u; }
  event(W, 'wanted', 'blokada drogi przed Tobą — kolczatka i radiowozy w poprzek', P.id);
}
function busted(W, P = W.players[0]) { if (P.busted) return; P.busted = POLICE.bustedT; W.sfx.push({ type: 'kill', to: P.id }); event(W, 'kill', 'ARESZTOWANY', P.id);
  if (P.car && !P.foot) { const V = P.car; V.at = null; V.burn = 0; V.launch = 0; V.st.v = 0; V.st.w = 0; }   // D785 (v268, OWN): arrested in a car (slow:
  // under 0.03 b/c) — the officers take the keys and hold it: the automatic in P, the burnout over, the car stands (his keys dropped at once — the handbrake
  // off, the gas pedal still easing up — launched a car held in a burnout from under the officer; z117_net_predict, the flyover, seed 11)
  if (POLICE.fair && W.players.length > 1) event(W, 'kill', `${P.name || 'gracz ' + P.id} — ARESZTOWANY`); }   // Z150: told to everyone
function farSpot(W, x, y) {   // a pavement point 8–14 b away (S5: after the arrest the player reappears elsewhere)
  let best = null; for (const l of LOTS) for (const [px, py] of ringOf(l)) { const d = Math.hypot(px - x, py - y); if (d < 8 || d > 14) continue; const s = W.cR();
    if (!best || s > best.s) best = { x: px, y: py, s }; }
  return best || safeSpot(W, x, y);
}
function release(W, P = W.players[0]) {   // S5: level 0, score kept, the player elsewhere; OWN: weapons taken, all police leave
  const at = posOf(W, P), s = MAPCAP.city && CITYPOLICE ? CITYPOLICE.door : farSpot(W, at.x, at.y);   // Z117 slice 6: in the town at the police station's door
  const pol = polOf(W), zw = P.formW; P.formW = 0; P.wanted = 0; P.roadblock = false; (MPFIX.on ? P : W).hp = 100;   // Z318 zw: a zombie's — no fine
  if (!pol.keepArms && !zw) { P.inv = { pistol: 0, mg: 0, rocket: 0, flame: 0 }; P.weapon = null; }
  P.fireLock = true; const fine = zw ? 'wypuszczony: za zombie bez mandatu' : polFine(W, P);   // Z150 mild: MANDAT −500; MPFIX: healed
  const stay = copsStay(W, P); vehRemove(W, W.veh.filter((V) => V.cop && tgt(W, V.cop) === P.id && !stay.has(V)), 'release');   // his units
  W.peds = W.peds.filter((p) => !(POLICE.fair ? copOnDuty(p) : copUp(p)) || tgt(W, p) !== P.id || stay.has(p)); P.cuff = null;   // (R7: with
  // the tackle the lying ones
  // too; Z150: those in another player's view go home instead of vanishing there — a car stands till nobody sees it, an officer walks off)
  P.foot = { x: s.x, y: s.y, heading: at.heading || 0, walking: false, down: 0 }; P.entering = null;
  event(W, 'door', fine || 'wypuszczony z dołka: kartoteka czysta, wynik zostaje, broń w depozycie', P.id);
}
const COPGUN = { level: 3, every: 40, first: 20, range: 3, min: 0.45, dmg: 25, hitR: 0.15, regen: 10 };   // D14, D32 (OWN, Michał 29.11)
function copShoot(W, p, me, d, P) {   // D14: from wanted 3 an officer on foot fires his pistol at you on foot — ≤ 3 b, in sight, not yet at
  // arrest reach, every 40 c; he aims where you are (no lead), so running across his line can make him miss
  if ((P.wanted || 0) < COPGUN.level || d > COPGUN.range || d < COPGUN.min || !polOf(W).gun) return;   // S5.1: his target's level; Z150 mild: no guns
  if ((p.gunT = (p.gunT ?? COPGUN.first) - 1) > 0 || !clearLine(p.x, p.y, me.x, me.y)) return;
  if (!sameZ(pedZ(p), footZ(me))) return;   // Z116: you are a level apart (the deck, a roof) — no line of fire
  p.gunT = COPGUN.every; const a = Math.atan2(me.x - p.x, me.y - p.y), w = WEAPON.pistol, fx = Math.sin(a), fy = Math.cos(a);
  W.shots.push({ x: p.x + fx * SHOT0, y: p.y + fy * SHOT0, vx: fx * w.speed, vy: fy * w.speed, left: w.range - SHOT0, w: 'pistol', t: 0, high: false, by: 'cop', z: pedZ(p) });
  W.sfx.push({ type: 'shot', w: 'pistol' }); stimEmit(W, 'shot', p.x, p.y, p.pid ?? 'cop'); W.flashes.push({ x: p.x + fx * 0.3, y: p.y + fy * 0.3, r: 0.45, a: 0.5, t: 2 });
}
function swatShoot(W, p, P, me, V) {   // Z123: bursts at you on foot or at your car, aimed with a little spread
  const t = me || V.st, d = Math.hypot(t.x - p.x, t.y - p.y);
  if ((P.wanted || 0) < SWAT.level || d > SWAT.range || d < SWAT.min || !polOf(W).gun) return;
  if ((p.gunT = (p.gunT ?? SWAT.first) - 1) > 0 || !clearLine(p.x, p.y, t.x, t.y) || !sameZ(pedZ(p), me ? footZ(me) : vehZ(V))) return;   // Z116
  p.burstN = ((p.burstN || 0) + 1) % SWAT.burst; p.gunT = p.burstN ? SWAT.gap : SWAT.every;
  const a = Math.atan2(t.x - p.x, t.y - p.y) + (W.cR() - 0.5) * 2 * SWAT.spread * D2R, w = WEAPON.mg, fx = Math.sin(a), fy = Math.cos(a);
  W.shots.push({ x: p.x + fx * SHOT0, y: p.y + fy * SHOT0, vx: fx * w.speed, vy: fy * w.speed, left: SWAT.range + 0.5 - SHOT0, w: 'mg', t: 0, high: false, by: 'cop', swat: true,
    z: pedZ(p) });
  W.sfx.push({ type: 'shot', w: 'mg' }); stimEmit(W, 'shot', p.x, p.y, p.pid ?? 'cop'); W.flashes.push({ x: p.x + fx * 0.3, y: p.y + fy * 0.3, r: 0.5, a: 0.55, t: 2 });
}
function swatCar(W, V, s) {   // Z123: a trooper's bullet in a car (not a police one): a hit as from yours — no score, no crime
  if (V.t.police || tankProof(V)) return; V.hits = (V.hits || 0) + 1; W.sparks.push({ x: s.x, y: s.y, vx: -s.vx * 0.2, vy: -s.vy * 0.2, t: 0 });
  if (V.hits >= DMG.hitsToExplode) explode(W, V, 'swat', null); else if (V.state === 'ok' && V.hits >= DMG.hitsToExplode / 2) V.state = 'smoke'; }
function copBullet(W, s) {   // D14, D32: a police bullet takes 25 of your 100 health (4 hits kill) and kills a passer-by — not your crime;
  // it stops on anything else (a building, a crate, a prop, a car) and never hits an officer
  for (const P of W.players) { const f = P.foot; if (!f || P.dead || P.busted || P.entering || (P.cuff && typeof CUFFDOWN !== 'undefined' && CUFFDOWN.on) || Math.hypot(f.x - s.x, f.y - s.y) > COPGUN.hitR || !sameZ(s.z, footZ(f))) continue;
    const dmg = s.swat ? SWAT.dmg : COPGUN.dmg; P.hp = Math.max(0, (P.hp ?? 100) - dmg); W.flashes.push({ x: f.x, y: f.y, r: 0.35, a: 0.6, t: 4 }); W.sfx.push({ type: 'knock' });
    W.popups.push({ x: f.x, y: f.y, txt: '-' + dmg, t: 30 });
    if (P.hp <= 0) playerDies(W, 'zastrzelony przez policję', P); else event(W, 'hit', `policja cię trafiła — zdrowie ${P.hp}`, P.id); return true; }
  if (FIXED.some((F) => s.x > F.x0 && s.x < F.x1 && s.y > F.y0 && s.y < F.y1)) return true;
  const p = W.peds.find((q) => q.mode !== 'dead' && q.mode !== 'burning' && !q.cop && Math.hypot(q.x - s.x, q.y - s.y) < 0.12);
  if (p) { kill(W, p, { st: { heading: Math.atan2(s.vx, s.vy) / D2R }, state: 'cop' }, 'pieszy trafiony kulą policji'); return true; }   // not by you
  return W.crates.some((c) => c.st === 'crate' && Math.hypot(c.x - s.x, c.y - s.y) < CRATE.r)
    || (W.props || []).some((q) => !q.gone && q.kind !== 'trash' && Math.hypot(q.x - s.x, q.y - s.y) < q.r)
    || W.veh.some((U) => U.state !== 'wreck' && pedContact(W, U, obb(U), { x: s.x, y: s.y }) && (!s.swat || !swatCar(W, U, s)));   // Z123: it hits the car
}
function stepCop(W, p) {   // an officer on foot runs to the player (or the driver's door of his car) and arrests him
  const P = huntOf(W, p); if (!P) { p.mode = 'gone'; return; }   // S8: his target left
  if (MAPCAP.city && copRail(W, p, P)) return;   // Z211: after you up a station's stairs, onto its platform and the track bed (thirdrail.js)
  if (EMPTYCOP.on && p.back != null && copBackStep(W, p, P)) return;   // Z182: back to his unit's car (police_eyes.js)
  if (P.busted || P.dead) return;   // S5.1: he hunts his own target
  const me = P.foot, V = P.foot ? null : P.car, a = V ? V.st.heading * D2R : 0;
  const eye = COPEYE.on, met = !eye || copContact(W, P), ref = eye && P.lkp ? { x: P.lkp[0], y: P.lkp[1] } : me;   // Z159: out of contact the last known place
  const up = me && (eye && !met ? !!P.lkpUp : !!(me.roof || me.climb || me.stair || me.ride))   // (Z159: out of contact — only if they saw you go up)
    && ROOFNET.ladders.reduce((b, L) => (Math.hypot(L.base.x - ref.x, L.base.y - ref.y) < Math.hypot(b.base.x - ref.x, b.base.y - ref.y) ? L
      : b));   // Z20: you are up on the roofs — he waits at the nearest ladder (Z159: the one by where you were last seen)
  const foot = TACKLE.on && !!me && !up && !P.crane && !me.step && met; if (p.tk && !foot) p.tk = null; if (foot && copTackle(W, p, P, me)) return;   // Z149: his shout, dive,
  // knee (police_tackle.js); in the crane's cabin and on a truck's rear step no dive — the touch arrest of v163 stays there (the verifier)
  const tx = up ? up.base.x : me ? me.x : V.st.x + Math.cos(a) * (V.t.W / 2 + 0.15), ty = up ? up.base.y : me ? me.y : V.st.y - Math.sin(a) * (V.t.W / 2 + 0.15);
  let gx = tx, gy = ty; if (foot) [gx, gy] = standPoint(p, me); else if (!met && !up && P.lkp) [gx, gy] = P.lkp;   // (Z159: to where you were last seen)
  if (eye && !MAPCAP.city) { const g = copDeck(W, p, met ? !!me && me.lay === 1 && inViaSquare(me.x, me.y) : !!P.lkpDeck); if (g) [gx, gy] = g; }   // Z159: the deck by a ramp
  if (typeof CITYCT !== 'undefined' && CITYCT) [gx, gy] = courtWay(p, gx, gy);   // Z197: into a kamienica's courtyard through its gate (courts.js)
  const ax = gx, ay = gy;   // (where he is going, before a side-step round a corner)
  if (p.det) { if (p.det.t++ > 60 || Math.hypot(p.det.x - p.x, p.det.y - p.y) < 0.12) p.det = null; else { gx = p.det.x; gy = p.det.y; } }
  runTo(p, gx, gy, p.spd); [p.x, p.y] = pushOutCircle(p.x, p.y, 0.09, W); if (foot) keepOff(W, p, me); const d = Math.hypot(tx - p.x, ty - p.y);
  if (eye && !met && !up) { const da = Math.hypot(ax - p.x, ay - p.y), k = Math.round(ax * 4) + ',' + Math.round(ay * 4); if (p.aimK !== k) { p.aimK = k; p.aimD = da + 0.02; }
    if (da < COPEYE.at || da > p.aimD - 0.01) p.lostT = (p.lostT || 0) + 1; else p.aimD = da;   // (there, or no nearer to it — a wall: the verifier's officer stood
    if (p.lostT >= COPEYE.lost) { copLost(W, p); return; } } else { p.lostT = 0; p.aimK = null; }   // at one for 1199 steps)
  const dg = eye ? Math.hypot(gx - p.x, gy - p.y) : d;   // (Z159: stuck — on the way to his goal, not to you: at the last known place he is not stuck)
  { const [ox, oy] = p.lp || [p.x + 1, p.y]; p.lp = [p.x, p.y]; p.stuckT = Math.hypot(p.x - ox, p.y - oy) < 0.004 && dg > 0.3 ? (p.stuckT || 0) + 1 : 0;   // v52: walked into a building
    // corner: a step round it
    if (p.stuckT > 20 && !p.det) { const s = (p.side = -(p.side || -1)); p.det = { x: p.x - (ty - p.y) / d * 0.9 * s, y: p.y + (tx - p.x) / d * 0.9 * s, t: 0 }; p.stuckT = 0; } }
  if (eye && met && !up && d <= (p.swat ? SWAT.range : COPGUN.range) && P.wanted >= (p.swat ? SWAT.level : COPGUN.level)) p.h = Math.atan2(tx - p.x, ty - p.y) / D2R;   // (Z159:
  // in contact and in his gun's reach he turns to you to aim — a side-step round a corner no longer looks away from you)
  const aim = !eye || (!P.cuff && copEyeSees(W, { u: p, car: false, x: p.x, y: p.y, z: pedZ(p), h: p.h || 0, o: COPEYE.foot }, (me || V.st).x, (me || V.st).y, zOfP(P)));   // Z159: he
  if (!aim) { /* fires only at what he sees (the verifier), never at you in cuffs */ }
  else if (me && typeof cuffHold === 'function' && cuffHold(W, p, P, me, d)) { /* Z327: hands on, no shot (police_cuff.js) */ }
  else if (p.swat) swatShoot(W, p, P, me, V); else if (me && !up) copShoot(W, p, me, d, P);   // D14; Z123: a trooper's rifle
  p.arrestT = !up && !foot && sameZ(pedZ(p), me ? footZ(me) : vehZ(V)) && d < (me ? 0.28 : 0.35) && (me || V.st.v < 0.03) ? (p.arrestT || 0) + 1 : 0;
  // (v116 town, Z140 estate: only at your level)
  if (V && p.arrestT) carPull(W, P, p.arrestT); if (p.arrestT >= (me ? POLICE.arrestFoot : POLICE.arrestCar)) busted(W, P);   // Z149: WYCIĄGANIE (a bar)
  const far = eye && !met && P.lkp ? { x: P.lkp[0], y: P.lkp[1] } : me || V.st;
  if (Math.hypot(p.x - far.x, p.y - far.y) > 12) { if (EMPTYCOP.on && copCarOf(W, p)) p.back = W.cycle; else if (NEAR.out(W, p.x, p.y, 1)) p.mode = 'gone'; }   // (Z159: out of
  // contact — 12 b from where you were last seen; he gives up there first; Z182: back to his unit's car, if it is there; zpoj, D666: with no car
  // he goes only out of everyone's sight — in a split screen's other half he vanished in view, z162_popin_test-wies)
}
function callOff(W, me, P = W.players[0], lost) {   // level 0: the patrols drive away, the officers on foot walk off and stay ordinary passers-by (Z108: after a respray
  // they ran 80 c and then turned back into officers coming for you — reroute makes a knocked-down officer get up as one)
  for (const V of W.veh) if (V.cop && !isDriven(W, V) && tgt(W, V.cop) === P.id) copGo(V);   // S5.1: his units only
  for (const p of W.peds) if ((POLICE.fair ? copOnDuty(p) : copUp(p)) && tgt(W, p) === P.id) { copWalk(W, p, me); if (lost && COPEYE.on) copSay(W, p, 8); } }   // (R7, Z149:
  // one lying after a dive walks off when he gets up; Z150 fair: a swimming one climbs out off duty; Z159 lost: the star drop took you to 0 — „ZGUBILIŚMY GO…”)
function coolWanted(W, P = W.players[0]) {   // Z108 (Michał: "stopień ścigania powinien chyba maleć z czasem"), D28 (OWN — S5 saw no decay: level 1 held ≥ 3450 c
  // unseen): every POLICE.cool cycles that no police car or officer has you within sight, the level drops by one; a sighting or a crime
  // starts the count again
  const lv = P.wanted || 0; if (!lv) { P.unseenT = 0; return; } const me = posOf(W, P);
  if (COPEYE.on ? P.eyeC === W.cycle : policeNear(W, me.x, me.y)) { P.unseenT = 0; return; }   // (Z159: copSee has just looked — in some cone, or the ladder's wait)
  const pol = polOf(W); if ((P.unseenT = (P.unseenT || 0) + 1) < easeCool(W, lv)) return;   // (Z150 mild: 230; Z272: 300 at level 1–2)
  P.unseenT = 0; P.wanted = lv - 1; P.wantedFlash = 40; if (P.wanted < 5) P.roadblock = false;
  event(W, 'wanted', `poszukiwanie ${lv} → ${P.wanted}: zgubiłeś policję`, P.id); if (!P.wanted) callOff(W, me, P, true);
  else { const ch = W.veh.filter((V) => V.cop && V.cop.mode === 'chase' && !isDriven(W, V) && tgt(W, V.cop) === P.id && V.state !== 'wreck');
    if (POLICE.cap) copTrim(W, P, pol.units[P.wanted]); else ch.slice(pol.units[P.wanted]).forEach(copGo); } }   // the units over the new level's count
  // go home (Z164: and the officers on foot of the units sent home)
function stepPolice(W) {   // MP1 S5.1: his own units; Z124: the town's witnesses
  for (const P of copOrder(W)) stepPoliceFor(W, P); if (MAPCAP.city) stepWitnesses(W); stepEase(W);   // (Z272: police_ease.js)
  stimSirens(W); copBlocks(W); if (COPEYE.on) copTidy(W);
  if (EMPTYCOP.on) copAbandon(W); }   // Z182: an abandoned police car is fetched (police_eyes.js)
function stepPoliceFor(W, P) {
  if (P.busted > 0) { if (--P.busted === 0) release(W, P); return; }
  if (P.wantedFlash > 0) P.wantedFlash--;
  copSee(W, P); coolWanted(W, P);   // AI-B6b: the radio (police_ai.js); Z108 / D28
  copSewWatch(W, P);   // Z285 (D1450): seen going down a manhole — the units watch the open ones near it (police_sewer.js)
  const me = posOf(W, P), lv = P.wanted || 0, driven = P.car, mine = (V) => V.cop && !isDriven(W, V) && tgt(W, V.cop) === P.id;
  const chasing = () => W.veh.filter((V) => mine(V) && V.cop.mode === 'chase' && V.state !== 'wreck').length;
  const pol = polOf(W), room = () => (POLICE.cap ? copRoom(W, P, pol.units[lv], pol.budget) : chasing() < pol.units[lv]);   // Z164: his units with their
  // officers, the world's 8 (Z150 mild: one unit, 3 in the world)
  if (lv > 0) for (const V of W.veh) if (V.t.police && V.ai && !V.ai.exit && Math.hypot(V.st.x - me.x, V.st.y - me.y) < 14 && room()) {   // patrols join
    lockDrop(W, V); V.ai = null; V.cop = { mode: 'chase', crew: POLICE.crew, stuckT: 0, revT: 0, target: P.id, ...(POLICE.cap ? { u: copUnitNew(W) } : {}) }; }
  if (lv > 0 && W.cycle - P.wantedT > pol.delay && W.cycle % pol.every === 0 && room())   // (Z150 mild: the first after 230 steps, then every 92)
    spawnCop(W, copAt(W, P), W.veh.filter((V) => mine(V) && V.t.swat && V.state !== 'wreck').length < pol.vans[lv] ? 'SWAT' : 'POLICE', P);   // Z123; AI-B6b
  if (lv >= 5 && pol.block && !P.roadblock && !P.foot && (!COPAI.on || copSeen(W, P))) roadblock(W, me, P);   // (AI-B6b: only while they see you)
  for (const V of W.veh) if (mine(V) && V.cop.crew > (V.driverDead ? 1 : 0) && V.cop.mode === 'chase' && V.st.v < 0.02 && V.state !== 'wreck'
    && V.sinkT == null && !(V.ai && V.ai.exit) && !copSearched(W, V.cop, P)) {   // the crew gets out (Z108: not of a wreck or a sinking car; the driver you shot
    // stays in his seat; Z182: not where it searched on foot already)
    const van = !!V.t.swat, lost = copBlind(W, P), d = lost ? Math.hypot(V.st.x - P.lkp[0], V.st.y - P.lkp[1]) : Math.hypot(V.st.x - me.x, V.st.y - me.y);
    // Z123: the squad gets out within its rifles' reach (Z159: out of contact — at the last known place, to search on foot, by what they know of you there)
    const onFoot = lost ? !!P.lkpFoot : !!P.foot, still = () => (lost ? Math.hypot(P.lkp[2], P.lkp[3]) : driven.st.v) < 0.03;
    if ((van ? d < SWAT.exit : onFoot ? d < POLICE.footExit + 0.5 : d < POLICE.carExit && still()) && !(MAPCAP.city && (cityApart(W, V, P) || V.lay || flyAt(V.st.x, V.st.y)))) {
      const a = V.st.heading * D2R;   // (v116: nor on a flyover or its ramp — the officers on foot know no levels)
      V.cop.crew--;   // (v116: a level apart — on a flyover and under it — the crew stays in)
      W.peds.push({ x: V.st.x - Math.cos(a) * (V.t.W / 2 + 0.2), y: V.st.y + Math.sin(a) * (V.t.W / 2 + 0.2), h: V.st.heading - 90, spd: POLICE.run, col: van ? 'swat' : 'cop',
        mode: 'cop', cop: true, lot: LOTS[0], dir: 1, ci: 0, tx: 0, ty: 0, timer: 0, cool: 0, arrestT: 0, target: P.id, ...(van ? { swat: true } : {}),
        ...(V.cop.u != null ? { unit: V.cop.u } : {}), ...(COPEYE.on && !MAPCAP.city && V.lay === 1 && inViaSquare(V.st.x, V.st.y) ? { lay: 1 } : {}) }); } }   // (Z164: the officers
  // out of a car are its unit; Z159: out on the estate's deck — on the deck)
  const at = copAt(W, P), gone = (V) => mine(V) && (Math.hypot(V.st.x - at.x, V.st.y - at.y) > (V.cop.mode === 'leave' ? 9 : POLICE.far)) && NEAR.out(W, V.st.x, V.st.y)
    && !copOnWay(W, V, P);   // (Z241: on zatoka not a unit on its way round the bay to a man in contact — police_city.js)
  // (AT1: 9 b from you can still be on screen — the camera leads a fast car by up to 3 b; a police car vanished in view)
  vehRemove(W, W.veh.filter(gone), 'home');
  const inBay = (!MAPCAP.city || CITYSPRAY) && !P.foot && me.x > SPRAY.x0 && me.x < SPRAY.x1 && me.y > SPRAY.y0 && me.y < SPRAY.y1 && me.v < 0.02;   // respray (lakiernia)
  P.sprayT = inBay ? (P.sprayT || 0) + 1 : 0;
  if (P.sprayT === 25) { if (lv === 0) event(W, 'pick', polOf(W).off ? 'lakiernia: policja wyłączona — lakier tylko dla urody'
    : 'lakiernia: przy poziomie 0 nic się nie dzieje (jak w oryginale)', P.id);
    else { P.wanted = 0; P.roadblock = false; driven.paint = resprayPaint(driven, W.cR()); W.sfx.push({ type: 'pickup' });
      callOff(W, me, P);
      event(W, 'wanted', 'lakiernia: nowy kolor, poszukiwanie 0', P.id); } }
  if (W.cycle % 24 === 0 && W.veh.some((V) => V.cop && V.cop.mode === 'chase' && Math.hypot(V.st.x - me.x, V.st.y - me.y) < 8)) W.sfx.push({ type: 'siren' });
}
