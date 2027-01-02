// @furki rank=1090 core
// @furki export=COPBOAT,copBoatHome,copBoatPrey,copBoatChasing
// furki sandbox — Z215 (Michał 5.12, the scene „nabrzeże”: „Dodajmy jeszcze na wodzie w mieście co najmniej jedną łódkę policyjną! Teraz w wodzie
// nikt nas nie ściga.”, OWN): a police motorboat moored in the river at the quay nearest the police station. While a player is wanted (≥ 1 star)
// and in the water — swimming, or in a boat — within 160 b of it, it sets off for him with its lights on, through the water (water_city.js
// waterNext: round the island's corners, never into a quay); it drives like any motorboat (swim.js stepBoat, keepAfloat). A swimmer: it comes
// alongside slowly and the officers pull him out — the bar fills over POLICE.arrestCar steps while he is within reach and the boat nearly still,
// then BUSTED (police.js busted). A boat: it rams it at full speed; alongside, the officers hold its gunwale (its speed × 0.85 a step) and
// the same bar fills while both are nearly still. Near him (10 b) it keeps the police's sight of him (no star lost while it is on him). Nobody
// to chase — back to its mooring. The minimap shows it as a police car (view_minimap.js); the network guest sees it, its lights by a frame bit
// (town.mjs 1 << 22). Deterministic, no draws. COPBOAT.on: false — no police boat (the trace of v198).
const COPBOAT = { on: true, level: 1, see: 160, vmax: 0.3, slow: 0.08, still: 0.04, reach: 0.45, touch: 0.25, hold: 0.85, seen: 10, moor: 0.4, edge: 1.2 };
Object.assign(VT, { COPBOAT: { name: 'łódź policyjna', p: 'B', L: 1.1, W: 0.46, col: 'police', m: 1, boat: true, copboat: true, drive: 'none' } });
function copBoatHome() {   // the water point nearest the police station's middle: 1.2 b in from its quays, in one water only (not where two join), clear
  // of the ladders, the buoys and the bridges; its bow along the water's long side
  if (!MAPCAP.city || !CITYPOLICE) return null; const [mx, my] = CITYPOLICE.mid, e = COPBOAT.edge; let best = null;
  if (MAPCAP.waterShapes) return copBoatHomePoly(mx, my, e);   // Z3: the shapes' water (CITY.water is [] there)
  for (const q of CITY.water) for (let x = q[0] + e; x <= q[1] - e; x += 1) for (let y = q[2] + e; y <= q[3] - e; y += 1) { const d = Math.hypot(x - mx, y - my);
    if ((best && d >= best.d) || !inWater(x, y) || underLow(x, y) || CITY.water.filter((r) => x > r[0] && x < r[1] && y > r[2] && y < r[3]).length !== 1) continue;
    if (cityLadders().some((l) => Math.hypot(l.foot[0] - x, l.foot[1] - y) < 2) || cityBuoys().some((b) => Math.hypot(b.x - x, b.y - y) < 1.5)) continue;
    if (CITYW.decks.some((D) => x > D.x0 - 3 && x < D.x1 + 3 && y > D.y0 - 3 && y < D.y1 + 3)) continue;
    best = { x, y, d, h: q[3] - q[2] > q[1] - q[0] ? 0 : 90 }; }
  return best; }
function copBoatHomePoly(mx, my, e) {   // Z3: on the shapes' water — 1 b grid points of the river (not the sea, docks, basins), clear of land by e
  // all round, of the ladders, the buoys, the decks; its bow along the current
  const H = CITY.places && CITY.places.copHome; if (H) return { x: H.x, y: H.y, d: Math.hypot(H.x - mx, H.y - my), h: H.h };   // (the board names it: no search at load)
  let best = null; const clear = (x, y) => [[e, 0], [-e, 0], [0, e], [0, -e], [e, e], [-e, e], [e, -e], [-e, -e]].every(([a, b]) => wpWet(x + a, y + b));
  for (const B of WPOLY.boxes) for (let x = Math.ceil(B.x0); x <= B.x1; x += 1) for (let y = Math.ceil(B.y0); y <= B.y1; y += 1) { const d = Math.hypot(x - mx, y - my);
    if ((best && d >= best.d) || !inWater(x, y) || underLow(x, y) || !clear(x, y)) continue; const S = wpShape(x, y); if (!S || S.sea || S.still) continue;
    if (cityLadders().some((l) => Math.hypot(l.foot[0] - x, l.foot[1] - y) < 2) || cityBuoys().some((b) => Math.hypot(b.x - x, b.y - y) < 1.5)) continue;
    if (CITYW.decks.some((D) => x > D.x0 - 3 && x < D.x1 + 3 && y > D.y0 - 3 && y < D.y1 + 3)) continue; const [cx, cy] = wpCurrent(x, y);
    best = { x, y, d, h: Math.round(Math.atan2(cx, cy) / D2R) || 0 }; }
  return best; }
function copBoatWorld(W, mk) {   // newCityWorld: the boat at its mooring (after every other vehicle of the town)
  if (!COPBOAT.on) return; const H = copBoatHome(); if (!H) return;
  W.veh.push({ ...mk('COPBOAT', H.x, H.y, H.h), t: VT.COPBOAT, boat: { cop: true }, cboat: { go: 'moor', hx: H.x, hy: H.y, grabT: 0, prey: null } }); }
const copBoatChasing = (V) => (V.cboat ? V.cboat.go === 'chase' : !!V.cbChase);   // (the guest: its frame's bit)
function copBoatPrey(W, V) {   // the wanted player in the water or in a boat nearest to it within COPBOAT.see: { P, o (his place), swim, d }
  let best = null;
  for (const P of W.players) { if ((P.wanted || 0) < COPBOAT.level || P.dead || P.busted) continue;
    const swim = !!P.foot && !!P.foot.swim, boat = !P.foot && !!P.car && !!P.car.t.boat && P.car !== V && P.car.sinkT == null; if (!swim && !boat) continue;
    const o = swim ? P.foot : P.car.st, d = Math.hypot(o.x - V.st.x, o.y - V.st.y); if (d < COPBOAT.see && (!best || d < best.d)) best = { P, o, swim, d }; }
  return best; }
function copBoatControl(W, V) {   // swim.js boatControl: the police boat's helm this step
  const B = V.cboat, st = V.st, T = copBoatPrey(W, V), stop = { throttle: 0, brake: 1, steer: 0, back: 0 };
  if (T && B.go !== 'chase') { B.go = 'chase'; B.grabT = 0; event(W, 'wanted', 'łódź policyjna płynie do Ciebie (Z215)', T.P.id); }
  if (!T && B.go === 'chase') { B.go = 'home'; B.grabT = 0; }
  if (B.go !== 'chase' && Math.hypot(st.x - B.hx, st.y - B.hy) < COPBOAT.moor) { B.go = 'moor'; return stop; }
  if (B.go === 'moor' && Math.hypot(st.x - B.hx, st.y - B.hy) < 2) return stop; if (B.go === 'moor') B.go = 'home';   // (shoved off it: back)
  if (T) { V.lightsT = 2; if (T.d < COPBOAT.seen) T.P.unseenT = 0; }   // (services.js counts its lights down)
  let gx = B.hx, gy = B.hy, reach = 0;
  if (T) { const tb = T.swim ? null : T.P.car; reach = tb ? (V.t.L + tb.t.L) / 2 + COPBOAT.touch : V.t.L / 2 + COPBOAT.reach; [gx, gy] = [T.o.x, T.o.y];
    if (tb) { const [vx, vy] = velOf(tb.st), k = Math.min(20, T.d / COPBOAT.vmax), lx = gx + vx * k, ly = gy + vy * k; if (cityWet(lx, ly)) [gx, gy] = [lx, ly]; }   // (where it will be)
    if (T.d < reach) { if (tb) tb.st.v *= COPBOAT.hold;   // the officers hold its gunwale
      if (st.v < COPBOAT.slow && (!tb || tb.st.v < COPBOAT.still)) { B.grabT++; carPull(W, T.P, B.grabT); if (B.grabT >= POLICE.arrestCar) { busted(W, T.P); B.grabT = 0; } } else B.grabT = 0;
      if (!tb) return MAPCAP.waterShapes && T.d > reach * 0.6 ? { throttle: st.v < 0.012 ? 1 : 0, brake: st.v > 0.02 ? 1 : 0, back: 0, steer: 0 } : stop;   // (Z3: on the shapes'
    } else B.grabT = 0; }   // river the swimmer drifts with the current: the boat creeps after him, never falls back out of reach)
  const [wx, wy] = waterNext(st.x, st.y, gx, gy), e = wrap(Math.atan2(wx - st.x, wy - st.y) / D2R - st.heading), lead = wrap(e - (st.yaw || 0) * 6);
  B.stuck = st.v < 0.01 ? (B.stuck || 0) + 1 : 0; if (B.stuck > 40) { B.backT = 30; B.stuck = 0; }
  if (B.backT > 0) { B.backT--; return { throttle: 0, brake: 0, back: 1, steer: -clamp(lead / 25, -1, 1) }; }
  const dg = Math.hypot(gx - st.x, gy - st.y), want = T && !T.swim ? COPBOAT.vmax : clamp((dg - Math.max(reach, 0.3)) * 0.05, 0.02, COPBOAT.vmax), v = signedV(st);
  const sharp = Math.abs(e) > 60;
  return { throttle: v < want && !(sharp && v > 0.1) ? 1 : 0, brake: v > want + 0.03 || (sharp && v > 0.16) ? 1 : 0, back: 0, steer: clamp(lead / 25, -1, 1) };
}
