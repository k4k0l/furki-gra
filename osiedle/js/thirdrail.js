// @furki rank=390 core
// @furki switch=RAILOFF url=railoff default=on z=Z211 d=D313 v=v241 — RAILOFF=0: an officer off duty walking past a station's stairs climbs them again after you (v240; only with SPAWNBACK)
// @furki export=THIRDRAIL,RAILBED,railBedAt,railCarAt,copRail,railZapPlayer,playerStation
// furki sandbox — Z211 (Michał 5.12, scenka „stacja-osiedle”: „Na tory powinno dać się wejść i (…) na skutek »kontaktu z 3 szyną«
// gracz czy inny ludek dostaje szoku elektrycznego — animacja kościotrupka wstrząsanego przez błyskawice i pozostaje zwęglone ciało”, OWN):
// at each station of the town's rail the track bed beside the platform is walked (from the platform's edge a step down onto it, the length of
// the platform); along its far side runs the third rail — touch it (within `touch` of its line) and you are shocked: THIRDRAIL.T steps of
// shaking in flashes (view_zap.js: a skeleton, our own look), then a charred body stays on the bed. A train runs over whoever is on the
// bed in its way; a standing one pushes him back toward the platform. An officer chasing you on foot climbs the station's stairs after
// you (where he waited at the foot before, Z20), runs to you on the platform; on the bed he dives at you — past you, onto the rail if you
// stand by it — and dies the same way. Nobody's crime: a shock or a train is an accident.
// on: false — v199: the platform's edge holds, nobody climbs a station's stairs but the players.
const THIRDRAIL = { on: true, q3: 0.42, touch: 0.1, T: 40, reach: 0.25, near: 0.28, carM: 0.06, lunge: 0.45, over: 0.3, dive: 6, grab: 0.6, shout: 70 };   // T: steps of the shock;
// reach: an officer this near a station's stairs' foot goes up; near: his touch arrest; carM: a car's margin; lunge, over, dive: at you on the bed he dives past
// you; grab: from the platform's edge he reaches you; shout: steps between his „ZEJDŹ Z TORÓW!”
const RAILBED = RAIL ? RAIL.st.map((S) => { const C = RAILC, h = C.plat / 2, at = (u, q) => [S.x + S.e[0] * u + S.n[0] * q, S.y + S.e[1] * u + S.n[1] * q];
  const [ax, ay] = at(-h, -C.edge), [bx, by] = at(h, C.edge + 0.3);   // (0.3 into the platform: one walk from it, never a gap at its edge)
  return { x0: Math.min(ax, bx), x1: Math.max(ax, bx), y0: Math.min(ay, by), y1: Math.max(ay, by), h: RAIL.lv, bed: S.k, S, noFall: true }; }) : [];
function railBedAt(x, y, m = 0) {   // the track bed at a point (roofs.js onRoofAt, roofH: walked as a roof at the deck's level); none with the switch off
  if (!THIRDRAIL.on) return undefined; return RAILBED.find((R) => x > R.x0 + m && x < R.x1 - m && y > R.y0 + m && y < R.y1 - m); }
const bedQ = (B, x, y) => (x - B.S.x) * B.S.n[0] + (y - B.S.y) * B.S.n[1];   // across the track from its middle line, + toward the platform
const onThird = (B, x, y) => bedQ(B, x, y) < -THIRDRAIL.q3 + THIRDRAIL.touch;
function railCarAt(t, x, y) {   // the car of a train over a point at step t (its body and a margin): { T, A } or null
  const C = RAILC, m = THIRDRAIL.carM;
  for (const T of railTrains(t)) for (const A of T.cars) { const u = (x - A.x) * A.f[0] + (y - A.y) * A.f[1], v = (x - A.x) * A.f[1] - (y - A.y) * A.f[0];
    if (Math.abs(u) < C.carL / 2 + m && Math.abs(v) < C.carW / 2 + m) return { T, A }; }
  return null; }
function bedStep(W, o, B) {   // one on the bed (a player's foot or an officer): 'train' — run over, 'zap' — on the third rail, null — nothing; a standing
  // train pushes him out of its body toward the platform
  const hit = railCarAt(W.cycle, o.x, o.y); if (hit && hit.T.k < 0) return 'train';
  if (hit) { const q = RAILC.carW / 2 + THIRDRAIL.carM + 0.01, d = q - bedQ(B, o.x, o.y); o.x += B.S.n[0] * d; o.y += B.S.n[1] * d; return null; }
  return onThird(B, o.x, o.y) ? 'zap' : null; }
function bedBody(W, x, y, h, charred) {   // the body on the bed, drawn at the deck's level (view_zap.js; view_ground.js leaves it)
  W.bodies.push({ x, y, h, col: charred ? 'burnt' : 'p1', kind: charred ? 'charred' : 'body', z: RAIL.lv, t0: W.cycle }); while (W.bodies.length > GORE.keep) W.bodies.shift(); }
function railZapPlayer(W, P) {   // rail.js railRide, each step of each player in the town: you on the bed
  if (!THIRDRAIL.on || !RAIL) return; if (P.charred && !P.dead) P.charred = null; if (P.railL && !P.wanted) P.railL = null; const f = P.foot;
  if (P.zap && P.zap.tesla) return;   // (M2, D564: a Tesla bomb's shock — skutki.js stepBron counts it)
  if (P.zap) { if (!f || P.dead) { P.zap = null; return; } f.down = Math.max(f.down || 0, 2); f.walking = false;
    if (++P.zap.t >= THIRDRAIL.T) { P.zap = null; P.charred = W.cycle; playerDies(W, 'porażenie prądem — trzecia szyna', P); bedBody(W, f.x, f.y, f.heading, true); } return; }
  if (!f || P.dead || f.ride || f.stair || f.fall || !f.roof) return; const B = railBedAt(f.x, f.y); if (!B) return;
  const r = bedStep(W, f, B);
  if (r === 'train') { playerDies(W, 'przejechała Cię kolejka na torach', P); bedBody(W, f.x, f.y, f.heading, false); W.shake = Math.max(W.shake || 0, 10); wstrzas(W, 10, P); }
  else if (r === 'zap') { P.zap = { t: 0 }; f.down = THIRDRAIL.T + 2; W.sfx.push({ type: 'zap', to: P.id }); W.shake = Math.max(W.shake || 0, 6); wstrzas(W, 6, P); } }
function railPedDies(W, p, how, charred) {   // an officer up there: shocked or run over — nobody's crime; the body stays on the bed
  if (!request(W, p, 'dead')) return; p.zap = null; bedBody(W, p.x, p.y, p.h || 0, charred); addCall(W, 'med', p.x, p.y); W.sfx.push({ type: 'kill' });
  stimEmit(W, 'corpse', p.x, p.y, p.pid ?? null); event(W, 'kill', how); W.respawn.push(90); }
function playerStation(P) {   // the station a player is at — on its platform or its bed (−1: none, also on its stairs or in a train)
  const f = P.foot; if (!f || P.dead || P.busted || f.ride || f.stair || !f.roof) return -1; const B = railBedAt(f.x, f.y); return B ? B.bed : railStOf(f); }
function upInside(p, k, bed) {   // keep an officer up there on the station's platform (bed: or its bed)
  const S = RAIL.st[k], P = S.plat, B = RAILBED[k], m = 0.12, inR = (R, x, y) => x > R.x0 + m && x < R.x1 - m && y > R.y0 + m && y < R.y1 - m;
  if (inR(P, p.x, p.y) || (bed && inR(B, p.x, p.y))) return; let best = null;
  for (const R of bed ? [P, B] : [P]) { const x = clamp(p.x, R.x0 + m + 1e-3, R.x1 - m - 1e-3), y = clamp(p.y, R.y0 + m + 1e-3, R.y1 - m - 1e-3), d = Math.hypot(x - p.x, y - p.y);
    if (!best || d < best[2]) best = [x, y, d]; }
  p.x = best[0]; p.y = best[1]; }
// The officers know the third rail (the check of 2527ea5: 51 went up in a 6000-step chase, 46 charred): at a station only the first one up while
// you are on its bed in this chase (P.railL, forgotten at wanted 0) goes for you there — he may dive onto the rail; every other waits on the
// platform's edge nearest you, shouts „ZEJDŹ Z TORÓW!” and grabs you (the touch arrest, `grab` reach) when you step back toward the platform.
// Off duty while up there (callOff, police_fair.js copWalk) he goes down the stairs first, then walks off.
// RAILOFF (D313, OWN; z211_thirdrail_test (7) on miasto, with SPAWNBACK on): sent off duty up there (callOff), an officer went down the stairs
// and walked back to his unit's car (Z182, copBackStep) — parked by the stairs this time, his way passed their foot within reach while you still
// stood on the bed: stepCop asks copRail first, and it took him up again as if after you, now with no „off” on his climb — he stayed up there
// for good. On: an officer off duty never starts up a station's stairs
const RAILOFF = { on: CITYSW('railoff', typeof FURKI_RAILOFF !== 'undefined' ? FURKI_RAILOFF : true) };
function copRail(W, p, P) {   // police.js stepCop: an officer after you up a station's stairs, on its platform and its bed → true while it moves him
  if (!THIRDRAIL.on || !RAIL) return false; const C = THIRDRAIL;
  if (p.zap) { if (++p.zap.t >= C.T) railPedDies(W, p, 'policjant porażony prądem na torach (trzecia szyna)', true); return true; }
  const U = p.rail, k = U && U.off ? -1 : playerStation(P);
  if (!U && RAILOFF.on && SPAWNBACK.on && p.copOff) return false;   // (RAILOFF: off duty — no stairs)
  if (!U) { if (k < 0) return false; const L = RAIL.st[k].stairs.find((Q) => Math.hypot(Q.base.x - p.x, Q.base.y - p.y) < C.reach); if (!L) return false;   // the normal
    p.rail = { L, s: 0.01, dir: 1, k }; p.upZ = 0; return true; }   // chase brings him to the nearest stairs' foot (Z20); there he goes up
  const L = U.L, sp = (p.spd || POLICE.run) * 0.8;
  if (U.dir) { U.s += U.dir * sp; const q = stairAt(L, U.s); p.x = q.x; p.y = q.y; p.upZ = q.z; p.h = Math.atan2(q.ux * U.dir, q.uy * U.dir) / D2R;
    if (U.s >= L.len) { U.dir = 0; p.x = L.top.x; p.y = L.top.y; p.upZ = RAIL.lv; }   // up on the platform
    else if (U.s <= 0) { p.rail = null; p.upZ = undefined; p.x = L.base.x; p.y = L.base.y; if (U.off) copWalk(W, p, U.off); }   // down on the pavement: the
    return true; }   // chase as before (off duty: he walks off now)
  if (k !== U.k) { const T = RAIL.st[U.k].stairs.reduce((a, b) => (Math.hypot(a.top.x - p.x, a.top.y - p.y) <= Math.hypot(b.top.x - p.x, b.top.y - p.y) ? a : b));   // you left:
    runTo(p, T.top.x, T.top.y, sp); upInside(p, U.k, false); if (Math.hypot(T.top.x - p.x, T.top.y - p.y) < 0.05) { U.L = T; U.s = T.len - 0.01; U.dir = -1; }
    p.arrestT = 0; U.dive = null; return true; }   // down
  const f = P.foot, dx = f.x - p.x, dy = f.y - p.y, d = Math.hypot(dx, dy), D = U.dive, onB = !!railBedAt(f.x, f.y), Ls = P.railL || (P.railL = {});
  if (onB && !U.rookie && !Ls[k]) { Ls[k] = 1; U.rookie = true; }   // the first one up at this station in this chase
  const go = U.rookie || !onB;   // to you; the rookie at you on the bed lunges — past you, by `over` (once: after it he knows too)
  if (D) { D.t++; p.x = D.x0 + (D.x1 - D.x0) * D.t / C.dive; p.y = D.y0 + (D.y1 - D.y0) * D.t / C.dive; if (D.t >= C.dive) { U.dive = null; U.rookie = false; } }
  else if (go && onB && !P.zap && d > 1e-6 && d < C.lunge) { U.dive = { x0: p.x, y0: p.y, x1: f.x + dx / d * C.over, y1: f.y + dy / d * C.over, t: 0 }; return true; }
  else if (go) runTo(p, f.x, f.y, p.spd || POLICE.run);
  else { const Pl = RAIL.st[k].plat, m = 0.13; runTo(p, clamp(f.x, Pl.x0 + m, Pl.x1 - m), clamp(f.y, Pl.y0 + m, Pl.y1 - m), p.spd || POLICE.run);   // the edge nearest you
    if (!U.sayC || W.cycle - U.sayC > C.shout) { U.sayC = W.cycle; copSay(W, p, 11); } }
  upInside(p, k, go || !!D); const B = railBedAt(p.x, p.y);
  if (B) { const r = bedStep(W, p, B); if (r === 'train') { railPedDies(W, p, 'policjanta przejechała kolejka na torach', false); return true; }
    if (r === 'zap') { p.zap = { t: 0 }; U.dive = null; W.sfx.push({ type: 'zap' }); return true; } }
  p.arrestT = !P.zap && !U.dive && Math.hypot(f.x - p.x, f.y - p.y) < (go ? C.near : C.grab) ? (p.arrestT || 0) + 1 : 0;   // (the touch arrest, v163; from the edge: a grab)
  if (p.arrestT >= POLICE.arrestFoot) busted(W, P);
  return true; }
