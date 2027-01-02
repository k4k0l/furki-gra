// @furki rank=1080 core
// @furki export=TACKLE,CUFF,TALK,TKPH,copTackle,cuffPress,cuffStep,breakFree,copSay,sayOf,talkShown,barOf,copOver,pullOf,WRIGGLE
// furki sandbox — Z149 (Michał 4.12: „Ścigający policjant, gdy nas dotknie, wchodzi w gracza i nie można go zgubić; niewidoczny, a za kilka
// sekund areszt. Policjant powinien obalać na ziemię — trzeba dać graczowi szansę ucieczki”), D111; every number OWN and per step (D107: the
// pace buttons change only the real time). An officer on foot no longer arrests you by touch: he stops 0.25 b from you, and within 0.6 b at
// your level, with a clear line, he shouts (a tell of 9 steps at walking pace), then dives 6 steps straight at where you were when the dive
// began. A hit knocks you down and he kneels: the cuff bar is a tug-of-war — it fills, your presses of jump or fire empty it; full: BUSTED,
// empty: you break free. A miss or a wall: he lies 35 steps. In a car nothing changes (30 steps at your door), a bar only shows it.
// TACKLE.on = false: the touch arrest of v163, byte for byte (the golden traces).
const TACKLE = { on: true, stand: 0.25, reach: 0.6, tell: 9, lunge: 6, v: 0.15, hit: 0.19, shove: 0.12, kneel: 0.25, miss: 35, slide: 0.25, cool: 46, ep: 3 };
// stand: centre to centre (bodies 0.10 + 0.09); cool: between two dives' starts; ep: farther than this the contact ends (the next shout is whole)
const CUFF = { bar0: 0.35, T: 46, two: 1.6, near: 0.35, let: 0.45, press: 0.1, gap: 2, free: 23, push: 0.15, grace: 35, stam: 40 };
// T: steps from empty to full for one officer; two: a second one kneeling within near; press: a new press of jump or fire, gap steps apart at
// least (11.5 a second at 23/s counts at most); free: the officers lie this long when you break free, pushed push b; grace: no shout at you
const TALK = { T: 35, gap: 23, max: 3, txt: ['', 'STÓJ! POLICJA!', '!', 'AŁA!', 'KUPA MAŁA!', 'TAMTEN!', 'PUSZCZAJ!', 'ZGUBIŁEM GO…', 'ZGUBILIŚMY GO…', 'MANDAT!',
  'GDZIE MÓJ RADIOWÓZ?!', 'ZEJDŹ Z TORÓW!'] };   // Z152: bubbles (11 — Z211: at you on a station's track bed, thirdrail.js)
// (7, 8 — Z159: an officer who lost you at your last known place; your level down to 0 by the star drop; 9 — Z150: a mild arrest's fine; 10 —
// Z182: his unit's car is gone; a code a guest's list lacks is not drawn — talkShown)
// (a bubble 35 steps; one officer's next ≥ 23 steps after his last one started — it waits; ≤ 3 drawn, nearest first; codes 1–2, the
// warning, always drawn — and he never starts a shout he could not show)
const TKPH = { tell: 1, lunge: 2, kneel: 3 }, TKNAME = [null, 'tell', 'lunge', 'kneel'];   // the network's phase codes (town.mjs, replicate.mjs)
const copUp = (p) => p.mode === 'cop' || (TACKLE.on && !!p.cop && !p.copOff && p.mode === 'down');   // R7: an officer on duty (lying ones too)
function copSay(W, q, k) {   // a bubble over an officer (or a player): it starts now, or waits till 23 steps after his last one started (the one
  // showing stays till then; a newer word replaces a waiting one)
  if (q.sayQ && q.sayQC <= W.cycle) { q.sayK = q.sayQ; q.sayC = q.sayQC; q.sayQ = 0; }   // the waiting one has started
  if (q.sayQ) { q.sayQ = k; return; }
  const c0 = q.sayC ?? -1e9; if (W.cycle >= c0 + TALK.gap) { q.sayK = k; q.sayC = W.cycle; } else { q.sayQ = k; q.sayQC = c0 + TALK.gap; } }
const sayLast = (q) => (q.sayQ ? q.sayQC : q.sayC ?? -1e9);   // when his newest bubble starts (or started)
const GONE = new Set(['dead', 'burning', 'gone']);   // (no word, no phase from these — a queued 'AŁA!' dies with him)
function sayOf(W, q) {   // the bubble shown over him now (from the end of the step it started in, 35 steps); a guest reads his frame's code (q.bub)
  if (q.bub != null) return q.bub; if (GONE.has(q.mode)) return 0; const on = q.sayQ && W.cycle > q.sayQC, k = on ? q.sayQ : q.sayK, c = on ? q.sayQC : q.sayC;
  return k && W.cycle > c && W.cycle - c <= TALK.T ? k : 0; }
function talkShown(W, cx, cy, inView) {   // the bubbles to draw: in view, the nearest TALK.max (not a wall of text) — a tackle warning always
  const all = [], add = (q, x, y) => { const k = sayOf(W, q); if (k && TALK.txt[k] && inView(x, y)) all.push({ k, x, y, d: Math.hypot(x - cx, y - cy), txt: TALK.txt[k] }); };
  for (const p of W.peds) if (p.cop) add(p, p.x, p.y);
  for (const Q of W.players) if (Q.foot) add(Q, Q.foot.x, Q.foot.y);
  return all.sort((a, b) => a.d - b.d).filter((b, i) => i < TALK.max || b.k <= 2); }
const tkOf = (p) => (p.mode === 'cop' ? p.tk || null : null);   // his phase (only while he is on his feet as an officer: a stale one is no phase)
const zFoot = (f) => (f.nz && f.lay == null ? f.nz : footZ(f));   // a player's level (a guest's copy: the frame's level when up)
const copOver = (W, p) => !!p.cop && !GONE.has(p.mode) && (!!tkOf(p) || W.players.some((Q) => Q.foot && Math.hypot(Q.foot.x - p.x, Q.foot.y - p.y) <= 0.5
  && sameZ(pedZ(p), zFoot(Q.foot))));   // (view_actors.js: drawn after the players — he was hidden under your sprite; only at your level, Z140)
const pullOf = (W, Q) => (Q.pullC != null && W.cycle - Q.pullC <= 1 ? Q.pull : 0);   // the car's pull-out this step (0–1)
const barOf = (W, Q) => (Q.cuff ? Math.min(1, Q.cuff.bar) : pullOf(W, Q) || Q.bar || 0);   // the bar over a player: KAJDANKI on foot, WYCIĄGANIE in a car
function carPull(W, P, t) { const v = t / POLICE.arrestCar; P.pull = P.pullC === W.cycle ? Math.max(P.pull, v) : v; P.pullC = W.cycle; }   // (the officer furthest on)
function standPoint(p, f) { const dx = p.x - f.x, dy = p.y - f.y, d = Math.hypot(dx, dy) || 1; return [f.x + dx / d * TACKLE.stand, f.y + dy / d * TACKLE.stand]; }
function keepOff(W, p, f) {   // never in you: back to the stand-off when closer (you walked into him)
  const dx = p.x - f.x, dy = p.y - f.y, d = Math.hypot(dx, dy); if (d >= TACKLE.stand) return;
  const a = d > 1e-6 ? [dx / d, dy / d] : [-Math.sin((f.heading || 0) * D2R), -Math.cos((f.heading || 0) * D2R)];
  [p.x, p.y] = pushOutFixed(f.x + a[0] * TACKLE.stand, f.y + a[1] * TACKLE.stand, 0.09); }
const kneelers = (W, P) => W.peds.filter((q) => q.tk === 'kneel' && q.mode === 'cop' && W.cycle - q.tkW <= 1 && tgt(W, q) === P.id).length;
const tellOK = (W, p, P, f, d) => d <= TACKLE.reach + 1e-9 && !P.crane && !f.swim && !f.fall && !f.step && !(P.tkFree > W.cycle)
  && W.cycle + TACKLE.tell - (p.tkC ?? -1e9) >= TACKLE.cool && W.cycle >= sayLast(p) + TALK.gap && sameZ(pedZ(p), footZ(f)) && clearLine(p.x, p.y, f.x, f.y);
// (on foot at his level, in his sight; not swimming, falling, on a truck's step or in the crane; not in your grace; his last dive 46 steps
// before this one; his last bubble 23 steps back — the shout is always shown)
function copTackle(W, p, P, f) {   // stepCop, a target on foot: true while he is in a phase — the shout, the dive, the knee (this step is his)
  if (p.tk && W.cycle - (p.tkW ?? W.cycle) > 1) p.tk = null;   // interrupted (knocked down, run over): from the start
  if (P.cuff && p.tk === 'tell') p.tk = null;   // another one got you first: no dive, he comes to kneel
  const d = Math.hypot(f.x - p.x, f.y - p.y); if (d > TACKLE.ep) p.tkN = 0;   // a new contact: the whole shout again
  if (!p.tk) {
    if (P.cuff) { if (d > CUFF.near || kneelers(W, P) >= 2 || (LEVELCATCH.on && !sameZ(pedZ(p), footZ(f)))) return false; kneelAt(W, p, P); copSay(W, p, 4); return true; }   // the second:
    // faster (Z220: at your level)
    if (typeof cuffDown === 'function' && cuffDown(W, p, P, f, d)) return true;   // Z327: lying — he cuffs you at once (police_cuff.js)
    if (!tellOK(W, p, P, f, d)) return false;
    p.tk = 'tell'; p.tkT = 0; copSay(W, p, p.tkN ? 2 : 1); p.tkN = (p.tkN || 0) + 1; }
  p.tkW = W.cycle;
  if (p.tk === 'kneel') { cuffStep(W, p, P); return true; }
  if (p.tk === 'tell' && p.tkT++ < TACKLE.tell) { const [gx, gy] = standPoint(p, f); runTo(p, gx, gy, WALK); [p.x, p.y] = pushOutCircle(p.x, p.y, 0.09, W);
    keepOff(W, p, f); p.h = Math.atan2(f.x - p.x, f.y - p.y) / D2R; return true; }
  if (p.tk === 'tell') { const u = d || 1; p.tk = 'lunge'; p.tkT = 0; p.tkC = W.cycle; p.tkA = [(f.x - p.x) / u, (f.y - p.y) / u]; }   // locked: where you are now
  const [ax, ay] = p.tkA, nx = p.x + ax * TACKLE.v, ny = p.y + ay * TACKLE.v, wet = inWater(nx, ny), [qx, qy] = pushOutCircle(nx, ny, 0.09, W);
  const wall = wet || Math.hypot(qx - nx, qy - ny) > 0.02; if (!wet) { p.x = qx; p.y = qy; } p.tkT++; p.h = Math.atan2(ax, ay) / D2R;   // (into a car: a wall too)
  const e = Math.hypot(f.x - p.x, f.y - p.y);
  if (!wall && !P.cuff && e <= TACKLE.hit && !f.hop && sameZ(pedZ(p), footZ(f))) { tackle(W, p, P, f); return true; }   // (in a hop he dives under you)
  if (P.cuff && e <= CUFF.near && kneelers(W, P) < 2 && (!LEVELCATCH.on || sameZ(pedZ(p), footZ(f)))) { kneelAt(W, p, P); copSay(W, p, 4); return true; }   // another got
  // you first: he kneels too (Z220: at your level)
  if (wall || p.tkT >= TACKLE.lunge) faceplant(W, p, !wall);
  return true; }
function tackle(W, p, P, f) {   // a hit: you go down, shoved along his dive; he kneels beside you — the cuff bar starts at 0.35
  const [ax, ay] = p.tkA, sx = f.x + ax * TACKLE.shove, sy = f.y + ay * TACKLE.shove; if (!inWater(sx, sy)) [f.x, f.y] = pushOutCircle(sx, sy, 0.1, W, f.lay);   // (at the quay:
  // no shove — Z140, he never cuffs a swimmer)
  f.walking = false; f.sprinting = false; f.slide = null; f.down = Math.max(f.down || 0, 2); P.entering = null;
  P.cuff = { bar: CUFF.bar0, by: 0, c: W.cycle, j: 1, f: 1, pc: -1e9 }; kneelAt(W, p, P, p.tkA);   // (j, f: held — a key already down is no press)
  if (WRIGGLE.on && wriggleRoll(W)) P.cuff.slip = W.cycle + WRIGGLE.after;   // Z214: this time his grip is loose — you slip out in a moment
  W.sfx.push({ type: 'knock' }); event(W, 'hit', 'policjant Cię obalił — wal SPACJĘ albo strzał, żeby się wyrwać', P.id); }
// Z214 (Michał 5.12, the scene policja-obalenie: „Powinna być jakaś szansa (nie zawsze), że uda się wyswobodzić policjantowi (…) Zwiększmy
// szansę na wyrwanie się, proszę, ale takie 25%?”, OWN): every tackle that knocks you down draws once from the world's seeded counter (rnd.js
// h32 — the seed, the step, the world's count of draws; no other stream moves): 1 in 4 his grip is loose and 8 steps after the hit you wriggle out
// whatever you press („PUSZCZAJ!”), the kneeling officers lie 46 steps (2 s), 35 steps of grace as after the tug-of-war; else the
// cuff bar as before (Z149: your presses can still empty it). WRIGGLE.on = false: v193 byte for byte.
const WRIGGLE = { on: true, p: 0.25, after: 8, lie: 46 };
function wriggleRoll(W) { W.wrigN = (W.wrigN || 0) + 1; return u01(h32(W.seed | 0, W.cycle | 0, W.wrigN, RND.WRIGGLE)) < WRIGGLE.p; }   // (the step of the hit too:
// a scene started again is not the same every time you are caught a step later)
function wriggleOut(W, P) {   // the loose grip's moment: you are out — as when the bar empties, the officers lie longer
  breakFree(W, P); for (const q of W.peds) if (q.mode === 'down' && q.cop && tgt(W, q) === P.id && q.timer === CUFF.free) q.timer = WRIGGLE.lie; }   // (its
  // „PUSZCZAJ! — wyrwałeś się” is the tug-of-war's)
function kneelAt(W, p, P, dir) {   // he kneels 0.25 b beside you: behind you along his dive (the second one on his own side)
  const f = P.foot, ux = dir ? -dir[0] : p.x - f.x, uy = dir ? -dir[1] : p.y - f.y, u = Math.hypot(ux, uy) || 1;
  const kx = f.x + ux / u * TACKLE.kneel, ky = f.y + uy / u * TACKLE.kneel; if (!inWater(kx, ky)) [p.x, p.y] = pushOutCircle(kx, ky, 0.09, W);   // (by the water: where he is)
  p.tk = 'kneel'; p.tkW = W.cycle; p.tkn = p.tkn || (W.tkn = (W.tkn || 0) + 1); if (!P.cuff.by) P.cuff.by = p.tkn; p.h = Math.atan2(f.x - p.x, f.y - p.y) / D2R; }
function faceplant(W, p, slide) {   // a miss or a wall: he lies 35 steps, then gets up an officer again ('AŁA!')
  const [ax, ay] = p.tkA || [0, 0], sx = p.x + ax * TACKLE.slide, sy = p.y + ay * TACKLE.slide;
  if (slide && !inWater(sx, sy)) [p.x, p.y] = pushOutCircle(sx, sy, 0.09, W);
  p.tk = null; request(W, p, 'down'); p.timer = TACKLE.miss; p.after = ['cop', 0, W.cycle + 1e9]; copSay(W, p, 3); W.sfx.push({ type: 'knock' }); }
function cuffStep(W, p, P) {   // a kneeling officer's step: the bar fills 1/46 (a second one within 0.35 b adds 0.6 of it: × 1.6); full — BUSTED
  // (run by each kneeling officer from stepCop, so a scene that steps one officer alone still fills it)
  const C = P.cuff, f = P.foot, d = f ? Math.hypot(f.x - p.x, f.y - p.y) : 1e9;
  if (!C || d > CUFF.let || f.swim || inWater(f.x, f.y) || !sameZ(pedZ(p), footZ(f))) { p.tk = null; return; }   // (pushed off, into the water, a level apart: he lets go)
  if (C.by !== p.tkn && !W.peds.some((q) => q.tkn === C.by && q.tk === 'kneel' && q.mode === 'cop' && W.cycle - q.tkW <= 1)) C.by = p.tkn;   // the first let go: he leads
  const lead = C.by === p.tkn; if (!lead && d > CUFF.near) return;
  C.bar += (lead ? 1 : CUFF.two - 1) / polOf(W).cuff; C.c = W.cycle;   // (Z150 mild: 69 steps)
  p.h = Math.atan2(f.x - p.x, f.y - p.y) / D2R;
  if (C.bar >= 1) busted(W, P); }
function cuffPress(W, P, c) {   // playerIn, before the keys are zeroed: in cuffs every new press of jump or fire (≥ 2 steps apart) takes 0.10 off
  const C = P.cuff, f = P.foot; if (!f || P.dead) { P.cuff = null; return; }
  if (P.busted) { f.down = Math.max(f.down || 0, 2); f.walking = false; P.entering = null; return; }   // (arrested: lying till let out)
  if (W.cycle - C.c > 1 || f.swim) { P.cuff = null; standUp(P, f); return; }   // nobody kneeled on you the last step (or you are in the water): up
  if (C.slip != null && W.cycle >= C.slip) { wriggleOut(W, P); return; }   // Z214: the loose grip
  f.down = Math.max(f.down || 0, 2); f.walking = false; P.entering = null;
  const j = c.jump ? 1 : 0, x = c.fire ? 1 : 0, tap = c.tap != null ? c.tap > 0 : x && !C.f, press = (j && !C.j) || tap; C.j = j; C.f = x;   // (c.tap: the network's
  // key-downs of fire — there a held trigger counts on, and a late input made it look like hammering)
  if (press && W.cycle - C.pc >= CUFF.gap) { C.pc = W.cycle; C.bar -= CUFF.press; if (C.bar <= 1e-9) breakFree(W, P); } }
function breakFree(W, P) {   // the bar emptied: the kneeling officers fall back (down 23 steps, 0.15 b off), you get 35 steps of grace, stamina ≥ 40
  const f = P.foot;
  for (const q of W.peds) if (q.tk === 'kneel' && q.mode === 'cop' && tgt(W, q) === P.id) { const dx = q.x - f.x, dy = q.y - f.y, u = Math.hypot(dx, dy) || 1;
    [q.x, q.y] = pushOutCircle(q.x + dx / u * CUFF.push, q.y + dy / u * CUFF.push, 0.09, W); q.tk = null; request(W, q, 'down'); q.timer = CUFF.free; q.after = ['cop', 0, W.cycle + 1e9]; }
  P.cuff = null; standUp(P, f); P.tkFree = W.cycle + CUFF.grace; f.stam = Math.max(f.stam ?? SPRINT.max, CUFF.stam);
  copSay(W, P, 6); W.sfx.push({ type: 'knock' }); event(W, 'hit', 'PUSZCZAJ! — wyrwałeś się, uciekaj', P.id); }
function standUp(P, f) { f.down = 0; P.fireLock = true; f.jumpPrev = true; }   // up: this step's press fires nothing, hops nowhere — the next fresh one may
function copPunched(W, p, P) {   // weapons.js fistHit: a blow ends his phase; one kneeling on somebody else lets go and goes for you ('TAMTEN!')
  if (!TACKLE.on || !p.tk) return; if (p.tk === 'kneel' && tgt(W, p) !== P.id) { p.target = P.id; copSay(W, p, 5); } p.tk = null; }
