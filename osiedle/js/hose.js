// @furki rank=1355 core
// @furki export=HOSE,hoseReach,hoseSees,inJetW,hoseFling,stepHoseDolls
// @furki switch=HOSEWALL url=hosewall default=on z=Z384 d=D524 v=v249 — HOSEWALL=0: the water passes fences, hedges and the base's walls as v248 (fields.js jetReach: a sampled walk
// @furki switch=HOSEWALL — that stops only at the other fixed boxes, every 0.05 b)
// @furki switch=HOSEDOLL url=hosedoll default=on z=Z384 d=D525 v=v249 — HOSEDOLL=0: a person in a jet slides along it as v248 (fields.js stepFields: shoved 0.11 b a step, dodging)
// @furki phase=stepHoseDolls | F8 pojazdy a ludzie | oba | Z384 (D525): kukiełki ludzi z sikawki — ciało za pelvis, wstają, gdy spoczną
// furki — Z384 (Michał 22.12: „sikawka straży: miota ludźmi jak kukiełkami, dopóki na czymś się nie zatrzymają (zamiast przesuwać); strumień nie może
// przechodzić przez ściany i płoty (błąd)”; D524, D525, OWN). One jet emitter (fields.js JET: a broken hydrant's and the fire engine's cannon,
// firetruck.js) — so a hydrant's water does the same (Z385 asks for that too).
// (1) HOSEWALL (D524): the water's reach is the first thing in its way along the line — any fixed box but a tree and a low bridge rail (now a
// fence, a wall of the base, a square's railing, the works' fence too), a garden fence's standing section (CITYDECOR, breakable.js; knocked
// down — it lies, the water goes over) and a standing hedge piece — by exact ray-box and ray-segment crossing (a section has no thickness:
// v248's walk every 0.05 b stepped over the thin ones).
// (2) HOSEDOLL (D525): a person the water hits becomes a puppet of the ragdoll framework (ragsim.js, Z303: 7 points, links, hinges, the walls)
// that the stream drives — each point pushed along the water (the light ones more: arms flail), lifted now and then (it tumbles) — while it is
// in the jet; out of it, friction stops it, or a wall, a fence (the gardens' fences and hedges too — hoseFences: they are no fixed boxes), a car it
// is thrown against: once it lies still (the puppet asleep, RAGSIM.nap)
// the person gets up where the pelvis lies (mode down, HOSE.up steps). The person follows the pelvis every step (p.x, p.y: cars, the walkers,
// the network see him there); the guest draws him knocked down (Z60's rag doll) where the host has him — the puppet's pose is the host's only
// (ragnet.js tells the dead ones). Killed while flung — the kill's own puppet (ragBorn), this one goes. No tearing (no body), no hook under a
// wheel. Draws: ragsim.js's own h32 stream (RND.RAGSIM) — never W.R / W.pR. The player on foot is still thrown along and knocked down as before.
const HOSE = { wall: CITYSW('hosewall', typeof FURKI_HOSEWALL !== 'undefined' ? FURKI_HOSEWALL : true),
  doll: CITYSW('hosedoll', typeof FURKI_HOSEDOLL !== 'undefined' ? FURKI_HOSEDOLL : true),
  push: 0.032, w: [1, 1, 1.15, 1.35, 1.35, 0.85, 0.85], lift: 0.035, liftP: 0.18, up: 30, max: 600, pass: { tree: 1, rail: 1 }, start: 0.1, gap: 0.04 };
function rayBox(x, y, dx, dy, F, t1) {   // the ray (x, y) + t (dx, dy) entering the box F before t1 → t, or Infinity (starting inside: 0)
  let a = 0, b = t1;
  for (const [o, d, lo, hi] of [[x, dx, F.x0, F.x1], [y, dy, F.y0, F.y1]]) {
    if (Math.abs(d) < 1e-12) { if (o < lo || o > hi) return Infinity; continue; }
    let u = (lo - o) / d, v = (hi - o) / d; if (u > v) [u, v] = [v, u]; if (u > a) a = u; if (v < b) b = v; if (a > b) return Infinity; }
  return a; }
function hoseReach(W, x, y, dx, dy, max) {   // D524: how far the water goes from (x, y) along (dx, dy) before the first wall, fence or hedge (≤ max)
  const x1 = x + dx * max, y1 = y + dy * max, bx0 = Math.min(x, x1), bx1 = Math.max(x, x1), by0 = Math.min(y, y1), by1 = Math.max(y, y1); let t = max;
  for (const F of fixedNear(bx0, by0, bx1, by1)) { if (HOSE.pass[F.kind]) continue; const u = rayBox(x, y, dx, dy, F, t); if (u < t) t = u; }
  const down = (W && W.fenceDown) || {}, hd = (W && W.hedgeDown) || {};
  for (const q of fencesNear(bx0, by0, bx1, by1)) { if (down[q.fid]) continue; const u = rayBox(x, y, dx, dy, q, t); if (u < t) t = u; }   // (a section: a box of no width)
  for (const q of hedgesNear(bx0, by0, bx1, by1)) { if (hd[q.hid]) continue; const u = rayBox(x, y, dx, dy, q, t); if (u < t) t = u; }
  return Math.max(HOSE.start, t); }   // (from inside a wall: as v248's first sample)
// D526 (v249, the zfx review): the stream is a band (JET.half) and its length is the centre line's — a jet at a slant to a fence, a wall's corner
// or a hedge reaches past it at the band's side (a passer-by 0.12 b behind a garden fence was flung on the far side). HOSEWALL: a thing in the band
// is wet only when the water's straight way from the nozzle to it is clear (the same rule as the reach: hoseReach, trees and low rails let it by).
function hoseSees(W, J, x, y) {   // whether the water from J's nozzle gets to (x, y) with nothing in the way
  const dx = x - J.x, dy = y - J.y, d = Math.hypot(dx, dy); if (d <= HOSE.start) return true; return hoseReach(W, J.x, J.y, dx / d, dy / d, d) >= d - 1e-9; }
function inJetW(W, J, x, y, pad = 0) {   // fields.js, firetruck.js, crews.js, here: inJet, and with HOSEWALL only what the water gets to (D526)
  const a = inJet(J, x, y, pad); return a != null && HOSE.wall && !hoseSees(W, J, x, y) ? null : a; }
function hoseFling(W, J, p, fade) {   // fields.js stepFields: a person in a jet → a puppet driven by the water (true), or false (v248's slide)
  // D527 (v249): not in a network room (town.mjs W.netRoom) — the puppet's pose is the host's only (ragnet.js), its world drifts from the twin's
  // past the 8 players' puppet budget (z303_rag_budget, seed 23 +8 %); there the water slides people as v248, solo and split screen fling them
  if (!HOSE.doll || W.netRoom || !RAGSIM.on || p.mode === 'swim' || p.under || p.mode === 'cop' || p.scoot) return false;
  let R = p.hoseR;
  if (!R || !W.rags || !W.rags.includes(R)) { R = ragNew(W, { k: 'ped', s: 1, m: 1, col: p.col, p, x: p.x, y: p.y, h: Math.atan2(J.dx, J.dy) / D2R + 180 });
    R.live = true; p.hoseR = R; W.sfx.push({ type: 'knock', x: p.x, y: p.y }); }
  request(W, p, 'down'); p.timer = Math.max(p.timer || 0, HOSE.up); p.walking = false; R.zz = false; R.nap = 0;
  const f = HOSE.push * fade;
  for (let i = 0; i < 7; i++) { const a = inJetW(W, J, R.x[i], R.y[i], 0.12); if (a == null) continue; const k = f * HOSE.w[i] * (1 - a / (J.len || JET.len) * 0.5);
    R.px[i] -= J.dx * k; R.py[i] -= J.dy * k; if (R.z[i] < 0.02 && ragR(W, R, W.cycle, i, 21) < HOSE.liftP) R.pz[i] = R.z[i] - HOSE.lift * fade; }
  return true; }
function hoseFences(W, R) {   // the garden fences and hedges are no fixed boxes (breakable.js: cars knock them down) — a flung point that crossed a standing
  // section this step is put back on its own side against it, its speed across gone; one that went into a standing hedge piece back where it was
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (let i = 0; i < 7; i++) { x0 = Math.min(x0, R.x[i], R.px[i]); x1 = Math.max(x1, R.x[i], R.px[i]); y0 = Math.min(y0, R.y[i], R.py[i]); y1 = Math.max(y1, R.y[i], R.py[i]); }
  const down = W.fenceDown || {}, hd = W.hedgeDown || {}, FS = fencesNear(x0 - 0.1, y0 - 0.1, x1 + 0.1, y1 + 0.1).filter((q) => !down[q.fid]);
  const HS = hedgesNear(x0 - 0.1, y0 - 0.1, x1 + 0.1, y1 + 0.1).filter((q) => !hd[q.hid]); if (!FS.length && !HS.length) return;
  for (let i = 0; i < 7; i++) {
    for (const q of FS) { const hz = q.y1 - q.y0 < q.x1 - q.x0, c = hz ? q.y0 : q.x0, a0 = hz ? R.py[i] : R.px[i], a1 = hz ? R.y[i] : R.x[i];
      const s0 = a0 - c, s1 = a1 - c; if (s0 === 0 || s0 * s1 > 0) continue; const t = s0 / (s0 - s1), u = hz ? R.px[i] + (R.x[i] - R.px[i]) * t : R.py[i] + (R.y[i] - R.py[i]) * t;
      if (u < (hz ? q.x0 : q.y0) - 0.03 || u > (hz ? q.x1 : q.y1) + 0.03) continue; const back = c + Math.sign(s0) * HOSE.gap;
      if (hz) { R.y[i] = R.py[i] = back; R.x[i] = R.px[i] = u; } else { R.x[i] = R.px[i] = back; R.y[i] = R.py[i] = u; } }
    for (const q of HS) if (R.x[i] > q.x0 - 0.02 && R.x[i] < q.x1 + 0.02 && R.y[i] > q.y0 - 0.02 && R.y[i] < q.y1 + 0.02) { R.x[i] = R.px[i]; R.y[i] = R.py[i]; } } }
function stepHoseDolls(W) {   // sim.js tick, after stepRagsim: the flung people follow their puppets; one lying still out of the water gets up
  if (!W.rags || !W.rags.length) return; let gone = null;
  for (const R of W.rags) { if (!R.live || R.fall != null) continue; const p = R.p;   // (Z519: a fall's puppet is dachy.js's)
    if (!p || p.hoseR !== R || p.mode === 'dead' || p.mode === 'carried' || !W.peds.includes(p)) { (gone || (gone = [])).push(R); if (p && p.hoseR === R) p.hoseR = null; continue; }
    if (!R.zz) hoseFences(W, R); p.x = R.x[0]; p.y = R.y[0]; p.h = wrap(Math.atan2(R.x[1] - R.x[0], R.y[1] - R.y[0]) / D2R);
    request(W, p, 'down'); p.timer = HOSE.up;   // (modes.js; down while flung: sim.js keeps him lying; up HOSE.up steps after the release)
    const J = (W.jets || []).find((Q) => inJetW(W, Q, R.x[0], R.y[0], 0.2) != null);
    if (J) { R.zz = false; R.nap = 0; if (SMIERC.on && smiercHose(W, J, R, p)) { p.hoseR = null; (gone || (gone = [])).push(R); } continue; }   // (in the water: awake, driven;
    // Z489 (D2444): a fire engine's water holding him at a wall till he bursts — smierci.js)
    if (R.zz || W.cycle - R.t0 > HOSE.max) { p.hoseR = null; (gone || (gone = [])).push(R); } }
  if (gone) W.rags = W.rags.filter((R) => !gone.includes(R)); }
