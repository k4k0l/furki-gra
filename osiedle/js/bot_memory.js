// @furki rank=1240 core
// furki bots — AI-B2 (MANIFEST-AI §5.3): the bot's memory, plain JSON in its state, written only from Percepts. Enemies last seen
// { x, y, vx, vy, c, since } — forgotten after the level's memC steps (60–400); `since` is the step the current sighting began (the
// reaction clock; a step out of the frame ends a sighting). Crates { e: when seen empty, t: the item's kind once seen }; a crate seen empty
// is back after the respawn (1200 steps), as a human learns. What it heard (shots, rockets, blasts) only as when — never where (D40). The
// police only while it sees them hunting (a car with its light bar flashing, an officer on foot): one driving off is no threat.
function botMemNew() { return { foes: {}, crates: {}, shotC: -1e9, rocketC: -1e9, boomC: -1e9, heavyC: -1e9, copC: -1e9, copX: 0, copY: 0, ammo: 0, hp: 100, hurtC: -1e9,
  drawC: -1e9, carNo: null }; }
function botRemember(S, P, ch) {   // fold one Percept into the memory (S: the bot's state, P: the Percept, ch: its character)
  const M = S.mem, c = P.c, me = P.me;
  for (const e of P.foes) { const k = String(e.id), f = M.foes[k];
    if (f && f.c === c - 1 && !f.dead) { const rx = e.x - f.x, ry = e.y - f.y, sp = Math.hypot(rx, ry), ps = Math.hypot(f.vx, f.vy);
      if (sp > 0.02 && ps > 0.02 && (rx * f.vx + ry * f.vy) / (sp * ps) < 0.7) f.turnC = c;   // it changed direction (aim is worse for a while)
      f.vx = sp > 0.6 ? 0 : 0.5 * f.vx + 0.5 * rx; f.vy = sp > 0.6 ? 0 : 0.5 * f.vy + 0.5 * ry; }   // (a jump of > 0.6 b: a respawn, not motion)
    else M.foes[k] = { vx: 0, vy: 0, since: c, turnC: -1e9, react: null };
    const g = M.foes[k]; g.x = e.x; g.y = e.y; g.c = c; g.z = e.z; g.foot = e.foot; g.dead = e.dead; g.down = e.down; }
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
