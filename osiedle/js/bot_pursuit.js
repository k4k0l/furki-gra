// @furki rank=1300 core
// furki bots — MANIFEST-AI AI-B6a (§5.8; D96, OWN): chasing a car from a car — the bot's side only (the police's roles: AI-B6b). The foe as
// the bot remembers it (its place and the velocity its eyes measured, bot_memory.js). Intercept: drive to where the foe will be when the bot
// gets there (its velocity × the time to it, up to 40 steps), not to where it is. Ram: behind it, nearly in line (≤ 25°), closing — full
// gas at its rear. PIT (no published technique): beside its rear quarter (0.3–0.9 b aside, the bot's nose from 0.8 b behind its tail to
// 0.1 b past it), the speeds within 0.06 — the wheel into its side; the game's own car physics decides the rest. The brain's side: no world.
const BOT_PURSUE = { look: 40, ram: 4, ramCone: 25, pitLat: [0.3, 0.9], pitLong: [-0.8, 0.1], pitDv: 0.06, intercept: true };
function botPursue(P, S, F, out) {   // F: the remembered foe in a car { x, y, vx, vy }; → the manoeuvre's name (keys in out)
  const me = P.me, v = me.car ? me.car.v : 0, B = BOT_PURSUE, tv = Math.hypot(F.vx, F.vy), dx = F.x - me.x, dy = F.y - me.y, d = Math.hypot(dx, dy);
  if (tv > 0.02) { const ux = F.vx / tv, uy = F.vy / tv, lon = dx * ux + dy * uy, lat = dx * uy - dy * ux;   // (how far the bot is behind him, and aside)
    const nose = 0.9 - lon, side = Math.abs(lat), cl = v - tv;   // (its nose past his tail: both cars ~0.9 long)
    if (side >= B.pitLat[0] && side <= B.pitLat[1] && nose >= B.pitLong[0] && nose <= B.pitLong[1] && Math.abs(cl) <= B.pitDv) {   // PIT: into its side
      const into = botBear(dx - ux * 0.4, dy - uy * 0.4); botDriveTo(P, S, [[F.x + F.vx * 3, F.y + F.vy * 3]], out); out.steer = botWrap(into - me.h) > 0 ? 1 : -1;   // (his rear corner)
      out.throttle = 1; out.brake = 0; return 'pit'; }
    if (lon > 0 && d < B.ram && Math.abs(botWrap(botBear(dx, dy) - me.h)) <= B.ramCone && cl > -0.01) {   // ram: at its rear
      botDriveTo(P, S, [[F.x, F.y]], out); out.throttle = 1; out.brake = 0; return 'ram'; } }
  const t = B.intercept ? Math.min(B.look, d / Math.max(0.08, v)) : 0, gx = F.x + F.vx * t, gy = F.y + F.vy * t;   // intercept (or a pure chase)
  const RP = botRoadPath(P.map, me.x, me.y, gx, gy); botDriveTo(P, S, RP || [[gx, gy]], out); return B.intercept ? 'intercept' : 'chase'; }
