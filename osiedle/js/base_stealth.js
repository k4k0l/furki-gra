// @furki rank=1130 core
// @furki export=STEALTH,milEyes,milSeen,eyeSees,stealthK,towerLook,vaultWall,baseHint
// furki — Z276 (Michał 18.12: „Wyobraź sobie wkradnięcie się na teren bazy i rozjuszenie strażników i wojska tylko jeśli a) zobaczą nas
// wkradających się przez ogrodzenie lub bramę b) gdy już się wkradliśmy to dopiero gdy komuś zrobimy krzywdę reagują - wyobraź sobie cały pluton
// wojskowych strzelających do playera... Odpuszczają, gdy opuści bazę - to taka ekstra policja w bazie wojskowej.”; D218, OWN): the base's own
// rule, one player at a time (W.base.al), apart from the town's police. (a) Coming in: through the gate, or over the wall — on foot, hold the jump
// key and walk into the wall: after STEALTH.vault.hold steps you climb over (STEALTH.vault.T steps, the barbed wire takes 5 health). Only if one
// of the base's eyes sees you while you come in — the gate's passage, the climb — the alarm; unseen, you are in and nobody minds you. The eyes: each
// soldier on duty looks along his heading (a sentry ±60° to 7 b, a patrol 6.5 b, the drill and the platoons ahead ±50° to about 5 b — busy), anyone
// within 1.2 b notices you whichever way he faces; the lookout on the watchtower sweeps round (±32° to 11 b, over the wall — it stands high);
// buildings hide you (police_eyes.js copEyeLine); at night the soldiers see 45% less far (the game's clock: dayclock.js), in the rain 30% less
// (grip.js rainSlot) — the lookout keeps 80% (its searchlight). (b) Inside: only a harm — a soldier knocked down or killed (your fist, your car,
// your gun: police.js crime → baseCrime for a death), the tank or a truck of the motor pool taken while one of them sees you — the alarm. On
// the alarm every soldier within 16 b closes in on you (the sentries hold the gate; one closer than 1.8 b backs off first) and the STEALTH.shooters
// nearest fire bursts from about 3 b (5 health a hit, a car as by the police's bullets — escapable: STEALTH.gun); out of the base (past the wall
// and 1.5 b) for 1.5 s — they give up and go back to their
// routine. Always on (its switch BASESTEALTH went in D363; v235's rule — „Stój!”, fire after 5 s — went with it).
const STEALTH = {
  eye: { sentry: [7, 60], patrol: [6.5, 60], drill: [5, 50], sarge: [5.5, 55], rec: [4.5, 50], corp: [5.5, 55], any: [5.5, 55] }, ring: 1.2,
  tower: { r: 11, half: 32, turn: 0.6, keep: 0.8 }, night: 0.45, rain: 0.3, gate: 0.7, margin: 1.5, giveUp: 45, engage: 16, shooters: 3, stand: 3, near: 1.8,
  gun: { range: 6, first: 30, every: 60, gap: 4, burst: 3, spread: 6, dmg: 5, hitR: 0.15, look: 6 },
  vault: { hold: 10, T: 45, reach: 0.17, face: 0.7, over: 0.36, hurt: 5, clear: 0.14 }, harm: { r: 2.5, carV: 0.02 },
  say: { gate: 'zauważyli cię w bramie', wall: 'zauważyli cię na murze', harm: 'krzywda w jednostce', tank: 'kradzież czołgu na oczach żołnierzy',
    truck: 'kradzież ciężarówki na oczach żołnierzy', off: 'Żołnierze odpuścili — jesteś poza jednostką.', stop: 'STÓJ!',
    climb: 'Przełazisz przez mur jednostki — drut kolczasty drapie (−5 zdrowia).', full: 'Po drugiej stronie muru nie ma miejsca.' },
  hint: { out: 3, in: 2.5, outTxt: 'JEDNOSTKA WOJSKOWA · Trzymaj skok (spacja) i idź w mur — przełazisz · w bramie i na murze nie daj się zobaczyć',
    wallTxt: 'JEDNOSTKA WOJSKOWA · Przełazisz przez mur — jeśli cię teraz zobaczą, alarm',
    inTxt: 'JEDNOSTKA WOJSKOWA · Jesteś w środku — nikt cię nie rusza, dopóki kogoś nie skrzywdzisz albo nie ukradniesz wozu na ich oczach' } };
const colRole = (c) => (c === 'milR' ? 'rec' : c === 'milS' ? 'sarge' : c && c.startsWith('milC') ? 'corp' : 'any');   // (a guest's soldiers: by their uniform)
function stealthK(W) {   // how far the base's eyes see now: the night (the game's clock), the rain (its window by the clock, or the host's weather)
  const c = Math.max(0, W.cycle || 0), dk = darkOf(hourOf(c + (W.dayOff || 0)));
  let rn = 0; if (RAINS.force != null) rn = RAINS.force > 0 ? 1 : 0; else if (RAINS.on) { const s = rainSlot(pogSeedOf(W), Math.floor(c / RAINS.slot)); rn = s && c >= s[0] && c <= s[1] ? s[2] : 0; }
  return (1 - STEALTH.night * dk) * (1 - STEALTH.rain * rn);
}
const towerLook = (c) => (c * STEALTH.tower.turn) % 360;   // the lookout's searchlight sweeps round once in 600 steps
function milEyes(W) {   // every pair of the base's eyes this step: { x, y, h, r, half, ring, p } — the soldiers on duty, the lookout on the tower
  const out = [], k = stealthK(W), S = STEALTH;
  for (const p of W.peds) { if (!(p.mil || (p.col && String(p.col).startsWith('mil'))) || p.mode !== 'mil') continue;
    const e = S.eye[p.mil ? p.mil.role : colRole(p.col)] || S.eye.any; out.push({ x: p.x, y: p.y, h: p.h || 0, r: e[0] * k, half: e[1], ring: S.ring, p }); }
  const T = MILBASE.parts.find((F) => F.mil === 'tower');
  if (T) out.push({ x: (T.x0 + T.x1) / 2, y: (T.y0 + T.y1) / 2, h: towerLook(W.cycle || 0), r: S.tower.r * Math.max(k, S.tower.keep), half: S.tower.half, ring: 0, tower: true });
  return out;
}
function eyeSees(e, x, y) { const dx = x - e.x, dy = y - e.y, d = Math.hypot(dx, dy); if (d > e.r) return false;   // the range, the cone or the ring, the line
  if (d > e.ring && Math.abs(wrap(Math.atan2(dx, dy) / D2R - e.h)) > e.half) return false;
  return copEyeLine(e.x, e.y, x, y); }
const milSeen = (W, x, y) => milEyes(W).find((e) => eyeSees(e, x, y)) || null;   // the first eyes that see the point, or null
function milCaught(W, P, e, why) {   // seen coming in: „STÓJ!” over the one who saw, the alarm
  if (e && e.p) { e.p.saw = W.cycle; W.popups.push({ x: e.p.x, y: e.p.y + 0.3, txt: STEALTH.say.stop, t: 40 }); }
  milAlarm(W, P, why);
}
function stealthWatch(W, P) {   // base_army.js stepBase (BASESTEALTH): one player — the climb, seen coming in, out of the base: they give up
  const A = milAl(W, P), S = STEALTH, f = P.foot;
  if (P.dead || P.busted) { A.lv = 0; A.calm = 0; A.out = null; if (f) { f.vault = null; f.vaultHold = 0; } return; }
  if (f && f.vault) vaultStep(W, P, A); else if (f) vaultTry(W, P);
  const me = posOf(W, P), G = MILBASE.gate, inside = milIn(me.x, me.y), inward = G.side === 'N' ? G.y - me.y : me.y - G.y;   // (past the gate's line: > 0)
  const atGate = me.x > G.x0 - S.gate && me.x < G.x1 + S.gate && inward > -0.15 && inward < S.gate;   // (the gate's passage — not the pavement before it)
  if (A.out == null) A.out = !inside;
  if (A.lv < 2 && A.out && atGate && !(f && f.vault)) { const e = milSeen(W, me.x, me.y); if (e) milCaught(W, P, e, S.say.gate); }   // (a): the gate
  if (!atGate && !(f && f.vault)) A.out = !inside;   // (the side he is on; in the gate's passage — the side he came from)
  if (A.lv < 2 && P.entering && P.entering.V && P.entering.V.pool && milIn(me.x, me.y)) { const e = milSeen(W, me.x, me.y); if (e) milCaught(W, P, e, S.say.truck); }
  if (A.lv < 2) { A.calm = 0; return; }
  if (milIn(me.x, me.y, S.margin)) { A.calm = 0; return; }
  if (++A.calm > S.giveUp) { A.lv = 0; A.calm = 0; A.t = 0; event(W, 'wanted', S.say.off, P.id); }   // out of the base: they let you go
}
function vaultWall(f) {   // the wall's box he presses on, facing it (within reach), and the way through it: { F, nx, ny } — or null
  const V = STEALTH.vault, a = f.heading * D2R, fx = Math.sin(a), fy = Math.cos(a);
  for (const F of MILBASE.parts) { if (F.mil !== 'wall') continue; const cx = clamp(f.x, F.x0, F.x1), cy = clamp(f.y, F.y0, F.y1), d = Math.hypot(f.x - cx, f.y - cy);
    if (d > V.reach || d < 1e-6) continue; const nx = (cx - f.x) / d, ny = (cy - f.y) / d; if (nx * fx + ny * fy < V.face) continue; return { F, nx, ny }; }
  return null;
}
function vaultTry(W, P) {   // holding the jump key and walking into the base's wall: after a moment, over it
  const f = P.foot, V = STEALTH.vault;
  if (!f.jumpPrev || !f.walking || f.swim || f.roof || f.climb || f.stair || f.fall || f.scoot || f.sewer || f.ride || f.down > 0 || P.entering) { f.vaultHold = 0; return; }
  const w = vaultWall(f); if (!w) { f.vaultHold = 0; return; } f.vaultHold = (f.vaultHold || 0) + 1; if (f.vaultHold < V.hold) return; f.vaultHold = 0;
  const F = w.F, hz = F.x1 - F.x0 >= F.y1 - F.y0, bx = hz ? f.x : w.nx > 0 ? F.x1 + V.over : F.x0 - V.over, by = hz ? (w.ny > 0 ? F.y1 + V.over : F.y0 - V.over) : f.y;
  if (inWater(bx, by) || blockedAt(W, bx, by, V.clear)) { if (W.cycle - (f.vaultSaid ?? -1e9) > 90) { f.vaultSaid = W.cycle; event(W, 'door', STEALTH.say.full, P.id); } return; }
  f.vault = { t: 0, T: V.T, a: [f.x, f.y], b: [bx, by], in: !milIn(f.x, f.y) }; f.walking = false; f.hop = null;
  P.hp = Math.max(1, (P.hp ?? 100) - V.hurt); W.sfx.push({ type: 'hop' }); event(W, 'hit', STEALTH.say.climb, P.id);
}
function vaultStep(W, P, A) {   // on the wall: up, over, down; seen while coming in — caught
  const f = P.foot, q = f.vault, u = ++q.t / q.T, s = u * u * (3 - 2 * u);
  f.x = q.a[0] + (q.b[0] - q.a[0]) * s; f.y = q.a[1] + (q.b[1] - q.a[1]) * s; f.walking = false;
  if (q.in && A.lv < 2) { const e = milSeen(W, f.x, f.y); if (e) milCaught(W, P, e, STEALTH.say.wall); }
  if (q.t >= q.T) { f.vault = null; f.jumpPrev = true; [f.x, f.y] = pushOutCircle(f.x, f.y, 0.1, W); }
}
// Z276 round 2 (the review: the climb was told nowhere in the game — a player walks in at the gate, is seen, shot, and the base plays as v235):
// the bar under the picture on foot by the base's wall (view_base2.js drawBaseHint) — outside within STEALTH.hint.out b: how to climb over and
// that the gate and the wall are watched; on the wall: you are on it; inside within STEALTH.hint.in b of the wall: what sets them off (his rule b).
// Read by the view only, never by the step; from the player's place alone, so a guest's copy shows it as well (his copy has no alarm state: there
// it stays up on the alarm too). Nothing on the alarm, in a car, underground, in the water.
function baseHint(W, P) {   // the bar's text for player P by the base's wall, or null
  if (!MILBASE || !W.base || !P || !P.foot || P.dead || P.busted) return null; const f = P.foot, T = STEALTH.hint;
  if (f.sewer || f.swim || ((W.base.al || {})[P.id] || {}).lv >= 2) return null;
  if (f.vault) return T.wallTxt;
  if (!milIn(f.x, f.y)) return milIn(f.x, f.y, T.out) ? T.outTxt : null;
  return milIn(f.x, f.y, -T.in) ? null : T.inTxt;
}
function harmBy(W, p) {   // who knocked this soldier down: the nearest player who could have — a fist just thrown, a car on the move
  let best = null;
  for (const P of W.players) { if (P.dead || P.busted) continue; const q = posOf(W, P), d = Math.hypot(q.x - p.x, q.y - p.y), lim = P.foot ? 0.8 : (P.car.t.L / 2 + 1);
    const could = P.foot ? P.punchT > 0 : Math.abs(P.car.st.v) > STEALTH.harm.carV; if (!could || d > Math.min(lim, STEALTH.harm.r) || (best && d >= best.d)) continue; best = { P, d }; }
  return best && best.P;
}
function stealthStep(W) {   // base_army.js stepBase, last: a soldier just knocked down or killed — the alarm for whoever did it; who fires at whom
  for (let j$0 = 0, A$0 = W.peds; j$0 < A$0.length; j$0++) { const p = A$0[j$0];
    if (!p.mil) continue; const hurt = p.mode === 'down' || p.mode === 'dead' || p.mode === 'carried' || p.mode === 'burning';
    if (!hurt) { p.milHurt = 0; continue; } if (p.milHurt) continue; p.milHurt = W.cycle; const P = harmBy(W, p); if (P) milAlarm(W, P, STEALTH.say.harm); }
  const F = (W.base.fire = {});
  for (let j$0 = 0, A$0 = W.players; j$0 < A$0.length; j$0++) { const P = A$0[j$0];
    const A = W.base.al[P.id]; if (!A || A.lv < 2) continue; const q = posOf(W, P), d = (p) => Math.hypot(p.x - q.x, p.y - q.y);
    F[P.id] = new Set(W.peds.filter((p) => p.mil && p.mode === 'mil' && d(p) <= STEALTH.gun.range).sort((a, b) => d(a) - d(b) || a.pid - b.pid)
      .slice(0, STEALTH.shooters).map((p) => p.pid)); }
}
