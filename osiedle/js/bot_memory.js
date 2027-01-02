// @furki rank=1240 core
// @furki switch=PRZEW url=przew default=on z=Z125 d=D1992 v=v275 — PRZEW=0: bot nie czeka za rogiem i nie zauważa szybciej tam, gdzie się spodziewał (jak v274)
// furki bots — AI-B2 (MANIFEST-AI §5.3): the bot's memory, plain JSON in its state, written only from Percepts. Enemies last seen
// { x, y, vx, vy, c, since } — forgotten after the level's memC steps (60–400); `since` is the step the current sighting began (the
// reaction clock; a step out of the frame ends a sighting). Crates { e: when seen empty, t: the item's kind once seen }; a crate seen empty
// is back after the respawn (1200 steps), as a human learns. What it heard (shots, rockets, blasts) only as when — never where (D40). The
// police only while it sees them hunting (a car with its light bar flashing, an officer on foot): one driving off is no threat.
// Z125 (v275o, D1992, OWN; MANIFEST-AI §5.1 „przewidywanie wynurzenia”): a foe who went out of sight a moment ago (≤ BOTPRZEW.win steps) and comes
// back where the bot expected him — within BOTPRZEW.r b of where he was lost (the corner) or of where his last velocity was taking him (as Chase's
// goal, ≤ 20 steps of it) — is a sighting it was waiting for: its reaction (bot_brain.js botSees) is BOTPRZEW.k of the usual. Level 2 and up.
// And it waits for him (bot_brain.js botPrzewWait): armed, 2.5–8 b from where he was lost, a clear line to it — it stops and holds its body on
// that point up to BOTPRZEW.wait steps (a camper more often: its character's camp), instead of running round the corner into him.
const BOTPRZEW = { on: typeof CITYSW === 'function' ? CITYSW('przew', typeof FURKI_PRZEW !== 'undefined' ? FURKI_PRZEW : true) : true, win: 120, r: 2.5, k: 0.35,
  wait: 75, near: 2.5, far: 8, camp0: 0.25, campK: 0.7 };
function botPrzewHit(f, e, c, ch) { if (!BOTPRZEW.on || !(ch.lvl >= 2) || c - f.c > BOTPRZEW.win) return false; const age = Math.min(20, c - f.c), r2 = BOTPRZEW.r * BOTPRZEW.r;
  const dx = e.x - f.x, dy = e.y - f.y, px = e.x - (f.x + f.vx * age), py = e.y - (f.y + f.vy * age); return dx * dx + dy * dy <= r2 || px * px + py * py <= r2; }
function botMemNew() { return { foes: {}, crates: {}, shotC: -1e9, rocketC: -1e9, boomC: -1e9, heavyC: -1e9, copC: -1e9, copX: 0, copY: 0, ammo: 0, hp: 100, hurtC: -1e9,
  drawC: -1e9, carNo: null }; }
function botRemember(S, P, ch) {   // fold one Percept into the memory (S: the bot's state, P: the Percept, ch: its character)
  const M = S.mem, c = P.c, me = P.me;
  for (const e of P.foes) { const k = String(e.id), f = M.foes[k];
    if (f && f.c === c - 1 && !f.dead) { const rx = e.x - f.x, ry = e.y - f.y, sp = Math.hypot(rx, ry), ps = Math.hypot(f.vx, f.vy);
      if (sp > 0.02 && ps > 0.02 && (rx * f.vx + ry * f.vy) / (sp * ps) < 0.7) f.turnC = c;   // it changed direction (aim is worse for a while)
      f.vx = sp > 0.6 ? 0 : 0.5 * f.vx + 0.5 * rx; f.vy = sp > 0.6 ? 0 : 0.5 * f.vy + 0.5 * ry; }   // (a jump of > 0.6 b: a respawn, not motion)
    else M.foes[k] = { vx: 0, vy: 0, since: c, turnC: -1e9, react: null, pre: f && !f.dead && botPrzewHit(f, e, c, ch) ? 1 : 0 };   // (Z125 v275o, D1992: where it
    // waited for him to come out)
    const g = M.foes[k]; g.x = e.x; g.y = e.y; g.c = c; g.z = e.z; g.foot = e.foot; g.dead = e.dead; g.down = e.down; if (e.far) g.far = 1; else if (g.far) delete g.far;   // (far: BOTWID)
    if (typeof botTrasaNote === 'function') botTrasaNote(M, e, c);   // Z125 (v276c, D2111): his places, kept long (bot_trasa.js)
    if (typeof botRakNote === 'function') botRakNote(M, e, c); }   // (v276c, D2110: his walk over short gaps of sight, bot_rakieta.js)
  for (const k of Object.keys(M.foes)) if (c - M.foes[k].c > ch.memC) delete M.foes[k];
  for (const q of P.crates) { const k = String(q.i), m = M.crates[k] || (M.crates[k] = { e: null, t: null });
    if (q.st === 'gone') { if (m.e == null || c - m.e >= P.map.rules.respawn) m.e = c; } else { m.e = null; if (q.type) m.t = q.type; } }   // (m.no: unreachable until)
  const ammo = me.inv.pistol + me.inv.mg + me.inv.rocket + me.inv.flame, fired = ammo < M.ammo && !me.dead; M.ammo = ammo;
  let own = fired ? 'shot:' + me.weapon : null;   // (its own shot this step is not someone else's)
  for (const s of P.sounds) { if (s.kind === own) { own = null; continue; }
    if (s.kind.startsWith('shot:')) { M.shotC = c; if (s.kind === 'shot:rocket') M.rocketC = c; if (s.kind !== 'shot:pistol') M.heavyC = c; } else if (s.kind === 'boom') M.boomC = c; }
  for (const q of P.cars) if (q.cop && q.chase && !q.wreck) { M.copC = c; M.copX = q.x; M.copY = q.y; }
  for (const q of P.peds) if (q.cop) { M.copC = c; M.copX = q.x; M.copY = q.y; }
  if (P.dyn && P.dyn.drawUp != null) M.drawC = P.dyn.drawUp ? c : -1e9;   // M3: the drawbridge seen up (water) or down again
  if (me.hp < M.hp && !me.dead) M.hurtC = c; M.hp = me.hp;
}
function botCrateFree(S, P, i) { const m = S.mem.crates[String(i)]; return !m || (!(m.no > P.c) && (m.e == null || P.c - m.e >= P.map.rules.respawn)); }   // worth
// walking to (not seen empty lately, not found out of its reach lately)
