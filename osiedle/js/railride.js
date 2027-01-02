// @furki rank=399 core
// @furki export=RAILRIDE,railwStand,railwWait,railwPlatAt,railwDoor,railwRide,railwTip,railwCam,railwHid,stepRailRide
// @furki switch=RAILRIDE url=railride default=on z=Z305 d=D452 v=v246 — RAILRIDE=0: nobody gets on a village train (no door, no ride, no
// @furki switch=RAILRIDE — walkers getting on or off at its stations): as zkolej2
// furki — Z305 K3 (Michał 19.12: „Kolejka powinna schodzić z estakady … skomunikowane wszystkie dzielnice”; D433 (4) planned it, D452, OWN):
// riding the village trains (railx.js). The loop's own ride (rail.js railDoor, railRide, railCam, railTip) is the model, word for word where it
// can be: the door key by an open door of a village train standing at a station gets you in — on a platform of the loop (its 7 stations: the
// village trains stop there half a quarter of the loop's period after its own trains, never with one) or on the low platform of a station of
// the village's own (Wieś Kościelna by ulica Wiejska, Leśna at the far end of its loop, D438); you ride where it goes — down the ramp, through
// the village, through the tunnel (not drawn under its cover), up again — the camera with you as in a car at its speed; the door key at any
// station gets you out onto its platform (the loop's: up there, down its stairs; the village's: on the ground). Each player of the network game
// gets in and out on his own (the host's step; his row carries the train, town.mjs); a guest draws the others in the train. Walkers get on
// and off at the village's own stations (a few, from the step: no draw of the world's numbers but a new walker's colour): when the doors
// open there, those carried get off (RAILRIDE.offMax at most) and up to RAILRIDE.onMax of the walkers within RAILRIDE.pedR of the platform walk to
// a door and are gone inside; the trains carry the count (W.railx.pax). Nothing here draws a number but the walker's colour (newPed).
const RAILRIDE = { on: CITYSW('railride', typeof FURKI_RAILRIDE !== 'undefined' ? FURKI_RAILRIDE : true), open: 20, close: 30, reach: 0.8, ease: 6, step: 1.0,
  pedR: 6, onMax: 2, onP: 0.6, offMax: 2, camH: 1.5 };   // open, close: the steps after it stands before its doors open, before it leaves they shut (the
// loop's RAILC); reach: how near a door you get in; ease: the steps of the walk between the door and the car; step: how far off the middle line a
// walker gets in and out (the platform's middle — railx.js pedWait keeps walkers 0.95 b off a train); pedR: how far from the platform's middle
// a walker may decide to get on; onP: the share of those who do
Object.assign(RND, { RAILW: 47 });   // (rnd.js: each purpose its own stream — who gets on a village train)
function railwStand(t, j) {   // village train j at step t standing at a station: { T, S, open } (null: running)
  if (!RAILW) return null; const T = railwTrain(t, j); if (T.k < 0) return null; const S = RAILW.st[T.k];
  return { T, S, open: T.u >= RAILRIDE.open && T.u <= S.dwell - RAILRIDE.close }; }
const railwAtSt = (t, k) => { for (let j = 0; j < RAILXC.trains; j++) { const A = railwStand(t, j); if (A && A.S.k === k) return A; } return null; };
function railwWait(t, k) {   // steps until a village train's doors open at station k of its route
  const R = RAILW, t0 = R.legs[2 * k].t0 + RAILRIDE.open; let best = Infinity;
  for (let j = 0; j < RAILXC.trains; j++) { const tt = ((t + railwOff(j)) % R.T + R.T) % R.T; best = Math.min(best, ((t0 - tt) % R.T + R.T) % R.T); }
  return best; }
const railwPlatAt = (x, y, m) => (RAILW ? RAILW.st.find((S) => S.own && x > S.plat.x0 - m && x < S.plat.x1 + m && y > S.plat.y0 - m && y < S.plat.y1 + m) || null : null);
function railwStOf(f) {   // the village route's station you stand at: a loop platform (its route's entry) or the village's own low platform; null: none
  if (!RAILW || !RAILRIDE.on || !f || f.ride) return null; const k0 = railStOf(f);
  if (k0 >= 0) return RAILW.st.find((S) => S.ring === k0) || null; return f.roof || f.stair ? null : railwPlatAt(f.x, f.y, 0.3); }
function railwDoorNear(f, T, S) {   // the door of train T nearest you on station S's platform side (≤ RAILRIDE.reach), or null
  let best = null; T.cars.forEach((A, k) => { const d = Math.hypot(A.x + S.n[0] * RAILXC.carW / 2 - f.x, A.y + S.n[1] * RAILXC.carW / 2 - f.y);
    if (d < RAILRIDE.reach && (!best || d < best.d)) best = { d, k, A }; }); return best; }
const railwNext = (k) => RAILW.st[(k + 1) % RAILW.st.length].name;
function railwDoor(W, P) {   // rail.js railDoor: the door key by a village train → what you are told (null: not the village train's — the loop's own then)
  const f = P.foot; if (!RAILW || !RAILRIDE.on || !f) return null;
  if (f.ride && f.ride.w) return P.dead ? 'Nie żyjesz — za chwilę wrócisz na chodnik.' : railwOut(W, P);
  if (f.ride || P.dead) return null; const S = railwStOf(f); if (!S) return null; const A = railwAtSt(W.cycle, S.k);
  if (!A) return S.own ? `Stacja ${S.name} — ${railwName()} za ${Math.ceil(railwWait(W.cycle, S.k) / CPS)} s; stań przy żółtym znaku drzwi.` : null;   // (on the
  // loop's platform with no village train there: the loop's own door)
  if (!A.open) return A.T.u < RAILRIDE.open ? `Drzwi ${railwName(1)} zaraz się otworzą — stań przy żółtym znaku drzwi.` : `Drzwi już zamknięte — następny ${railwName()} za `
    + `${Math.ceil(railwWait(W.cycle, S.k) / CPS)} s.`;
  const best = railwDoorNear(f, A.T, S); if (!best) return `Podejdź do otwartych drzwi ${railwName(1)} (żółty znak na peronie).`;
  const C = best.A, du = clamp((f.x - C.x) * C.f[0] + (f.y - C.y) * C.f[1], -0.45, 0.45), x = C.x + C.f[0] * du, y = C.y + C.f[1] * du;
  f.ride = { w: 1, j: A.T.j, k: best.k, du, dh: wrap(f.heading - C.h), e: { x: f.x - x, y: f.y - y, k: 0 }, up: S.ring != null }; f.z = C.z; f.walking = false;
  W.sfx.push({ type: 'carry' }); return `Wsiadasz do ${railwName(1)} — jedzie do stacji ${railwNext(S.k)}. Wysiądziesz klawiszem drzwi na każdej stacji.`; }
function railwOut(W, P) {   // the door key in a village train: out onto the platform of the station it stands at with its doors open
  const f = P.foot, R = f.ride; if (R.out) return 'Wysiadasz.'; const T = railwTrain(W.cycle, R.j), S = T.k >= 0 ? RAILW.st[T.k] : null, A = S && railwStand(W.cycle, R.j);
  if (!A || !A.open) return !S ? `Jedziesz ${railwName(2)} — następna stacja: ${RAILW.st[T.to].name}.`
    : T.u < RAILRIDE.open ? 'Drzwi zaraz się otworzą.' : `Drzwi już zamknięte — jedziesz do stacji ${railwNext(S.k)}.`;
  const C = T.cars[R.k], h = (S.own ? 4 : RAILC.plat) / 2 - 0.3, u = clamp((C.x - S.x) * S.e[0] + (C.y - S.y) * S.e[1], -h, h), q = S.own ? 1.0 : RAILC.edge + 0.3;
  R.out = { x: S.x + S.e[0] * u + S.n[0] * q, y: S.y + S.e[1] * u + S.n[1] * q, k: 0, up: S.ring != null }; R.e = null; f.heading = Math.atan2(S.n[0], S.n[1]) / D2R;
  W.sfx.push({ type: 'carry' }); return S.own ? `Wysiadasz: ${S.name}.` : `Wysiadasz: ${S.name}. Na chodnik zejdziesz schodami z końca peronu.`; }
function railwRide(W, P) {   // rail.js railRide: you ride a village train — where your car will be after this step; in and out a short walk (RAILRIDE.ease)
  const f = P.foot, R = f.ride, A = railwTrain(W.cycle + 1, R.j).cars[R.k], x = A.x + A.f[0] * R.du, y = A.y + A.f[1] * R.du, n = RAILRIDE.ease;
  if (R.out) { const o = R.out, k = ++o.k / n; f.x = x + (o.x - x) * k; f.y = y + (o.y - y) * k; f.walking = true; f.z = A.z * (1 - k);
    f.roof = o.up && onRoofAt(f.x, f.y, 0) ? ROOFNET : null;
    if (o.k >= n) { f.ride = null; f.roof = o.up ? ROOFNET : null; f.z = 0; f.walking = false; f.offT = W.cycle; } return; }   // (the loop's platform: on it)
  const e = R.e ? Math.max(0, 1 - ++R.e.k / n) : 0; f.x = x + (R.e ? R.e.x * e : 0); f.y = y + (R.e ? R.e.y * e : 0); f.walking = !!R.e; if (R.e && !e) R.e = null;
  f.roof = R.e && R.up && onRoofAt(f.x, f.y, 0) ? ROOFNET : null; f.heading = A.h + R.dh; f.z = A.z; }
function railwTip(W, P) {   // rail.js railTip: the village train's line in the picture (null: none — the loop's own then)
  const f = P.foot, E = 'klawiszem E'; if (!RAILW || !RAILRIDE.on || !f || P.dead) return null;
  if (f.ride && f.ride.w) { const T = railwTrain(W.cycle, f.ride.j), A = railwStand(W.cycle, f.ride.j), S = A && A.S;
    return f.ride.out ? `Wysiadasz: ${S ? S.name : ''}` : A && A.open ? `${S.name}: drzwi otwarte — wysiądziesz ${E}` : S && T.u < RAILRIDE.open ? `${S.name} — zaraz otworzą się drzwi`
      : (typeof railswTip === 'function' && railswTip(W, f))   // (Z347: the points)
      || `${railwName().replace(/^./, (c) => c.toUpperCase())} do: ${RAILW.st[T.to ?? 0].name} · tam wysiądziesz ${E}`; }
  if (f.ride) return null; const S = railwStOf(f) || (!f.roof && !f.stair ? railwPlatAt(f.x, f.y, 1.5) : null); if (!S) return null; const A = railwAtSt(W.cycle, S.k);
  if (f.offT != null && W.cycle - f.offT < 150 && S.own) return `Wysiadłeś: ${S.name}`;
  if (A && A.open) return railwDoorNear(f, A.T, S) ? `${railwCol()}: drzwi otwarte — wsiądź ${E} (do: ${railwNext(S.k)})`
    : `${railwCol()}: drzwi otwarte — stań przy żółtym znaku, wciśnij E`;
  if (A) return `${railwCol()} do: ${railwNext(S.k)} — zaraz otworzy drzwi`;
  return S.own ? `Stacja ${S.name} · ${railwName()} do: ${railwNext(S.k)} za ${Math.ceil(railwWait(W.cycle, S.k) / CPS)} s` : null; }
const railwCol = () => (typeof RAILSWC !== 'undefined' && RAILSWC.on && RAILSW.length ? (RAILW.metro ? 'Zielony pociąg' : 'Zielony pociąg wiejski')
  : 'Pociąg wiejski');   // Z347 (D490): the village trains by colour (Z348: with the metro just green — it goes there too)
function railwCam(W, P) {   // rail.js railCam: riding a village train — its speed and heading, lifted to its level (zoom and lead as in a car); standing — the station
  const f = P.foot, R = f.ride, T = railwTrain(W.cycle, R.j), z = Math.max(0, T.cars[R.k].z), E = PERSP.E;
  const up = (hA) => Math.tan(TILT.deg * D2R) * E * (VIEWF.on ? viewH(hA, VIEWF.def) / CAM.hmax : 1) * (persS(E, z) - 1);   // (as rail.js railCam's)
  if (T.k >= 0) { const S = RAILW.st[T.k]; return { v: 0, phi: 0, aim: { h: RAILRIDE.camH, E: S.n[0] * 0.3, N: S.n[1] * 0.3 + up(RAILRIDE.camH) } }; }
  const v = ((railwPhase(W.cycle + 1, R.j).s - T.s) % RAILW.L + RAILW.L) % RAILW.L;
  return { v, phi: T.cars[R.k].h, aim: { E: 0, N: up((P.cam && P.cam.h) || 1) } }; }
const railwHid = (f) => !!(f && f.ride && f.ride.w && (f.ride.j === -1 || (typeof tunHidden === 'function' && tunHidden(f.x, f.y))
  || (typeof railmIn === 'function' && railmIn(f.x, f.y, f.z ?? 0))));   // view_rail.js footUpZ: a rider under a
// tunnel's cover or (Z349) in a building the metro goes through is not drawn (a guest's copy of another player: the frame's level −3 — replicate.mjs
// gives him such a ride, j −1: hidden wherever his rounded place falls — Z348, the cover's edge)
const railwPax = (p) => p.mode === 'walk' && !p.role && !p.crew && !p.dog && !p.busk && !p.cop && !p.cev && !p.scoot && !p.fan && !p.ven && !p.fare && !p.rwb && !p.car;
function stepRailRide(W) {   // railx.js stepRailX: at the village's own stations, as the doors open — those carried get off, a few walkers near get on
  if (!RAILW || !RAILRIDE.on) return; const X = W.railx, C = RAILRIDE; if (!X.pax) X.pax = Array(RAILXC.trains).fill(0); let gone = false;
  for (let j = 0; j < RAILXC.trains; j++) { const A = railwStand(W.cycle, j); if (!A || !A.S.own) continue; const { T, S } = A, lap = Math.floor((W.cycle + railwOff(j)) / RAILW.T);
    const door = (k) => [T.cars[k].x + S.n[0] * C.step, T.cars[k].y + S.n[1] * C.step];
    if (T.u >= C.open && T.u - 1 < C.open) {   // the doors open this step
      const off = Math.min(X.pax[j], h32(RND.RAILW, j, S.k, lap, 1) % (C.offMax + 1));
      for (let i = 0; i < off; i++) { const [dx, dy] = door(i % RAILXC.cars), p = newPed(W, dx + S.e[0] * 0.2 * i, dy + S.e[1] * 0.2 * i, 'alight'), a = (i % 2 ? 1 : -1) * 0.8;
        p.tx = dx + S.n[0] * 2.5 + S.e[0] * a; p.ty = dy + S.n[1] * 2.5 + S.e[1] * a; p.timer = 160; p.h = Math.atan2(S.n[0], S.n[1]) / D2R; X.pax[j]--; }
      const mx = (S.plat.x0 + S.plat.x1) / 2, my = (S.plat.y0 + S.plat.y1) / 2;
      const near = W.peds.filter((p) => railwPax(p) && Math.hypot(p.x - mx, p.y - my) < C.pedR).sort((a, b) => (a.pid ?? 0) - (b.pid ?? 0));
      let on = 0; for (let j$0 = 0, A$0 = near; j$0 < A$0.length; j$0++) { const p = A$0[j$0]; if (on >= C.onMax) break; if (u01(h32(RND.RAILW, p.pid ?? 0, j, lap)) >= C.onP) continue;
        const k = on % RAILXC.cars, [dx, dy] = door(k); if (!request(W, p, 'alight')) continue; p.tx = dx; p.ty = dy; p.timer = Math.max(1, Math.floor(S.dwell - C.close - T.u));
        p.rwb = { j, k }; on++; } }
    for (let j$0 = 0, A$0 = W.peds; j$0 < A$0.length; j$0++) { const p = A$0[j$0]; if (!p.rwb || p.rwb.j !== j) continue; const [dx, dy] = door(p.rwb.k);
      if (A.open && Math.hypot(p.x - dx, p.y - dy) < 0.2 && (p.mode === 'alight' || p.mode === 'walk')) { request(W, p, 'gone'); p.rwb = null; X.pax[j]++; gone = true; } } }
  for (let j$0 = 0, A$0 = W.peds; j$0 < A$0.length; j$0++) { const p = A$0[j$0];
    if (p.rwb) { const A = railwStand(W.cycle, p.rwb.j); if (!A || !A.open || (p.mode !== 'alight' && p.mode !== 'walk')) p.rwb = null; } }   // (the doors shut,
  // a fright: he stays)
  if (gone) W.peds = W.peds.filter((p) => p.mode !== 'gone'); }
