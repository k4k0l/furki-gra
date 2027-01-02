// @furki rank=1350 core
// @furki export=botsTo,botSeat,botsThink,botControls,BOTSEAT
// furki bots — the seats (AI-B4; D84, D85 OWN): ?bots=N (1–3) or BOTY in the start menu puts N bots into the game as players — newPlayer on a
// pavement 7–16 b from you, out of everyone's sight, each with a character's name ("[BOT]"), colour and level. The host's side (it reads W):
// after every step botsThink builds each bot's Percept and runs its brain; the keys it returns go into the next step's per-player map
// (botControls) — one step late, like yours. A bot writes nothing else into the world. With no bots W.bots does not exist: the world as before.
const BOTSEAT = { first: 11, max: 3, near: 7, far: 16, lvl: 3 };
const botHash = (k) => { let x = (k ^ 0x9e3779b9) >>> 0; x ^= x >>> 16; x = Math.imul(x, 0x7feb352d); x ^= x >>> 15; x = Math.imul(x, 0x846ca68b); x ^= x >>> 16; return x >>> 0; };
function botSpot(W, k) {   // [x, y, heading] for the k-th bot: a pavement point by the lots, chosen by a hash of k (never the world's random streams)
  const me = W.players.length ? posOf(W, W.players[0]) : { x: WW / 2, y: WH / 2 }, pts = [];
  for (const l of LOTS) { const rg = ringOf(l); for (let e = 0; e < 4; e++) { const a = rg[e], b = rg[(e + 1) % 4], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]));
    for (let s = 0; s < n; s++) pts.push([a[0] + (b[0] - a[0]) * s / n, a[1] + (b[1] - a[1]) * s / n, Math.atan2(b[0] - a[0], b[1] - a[1]) / D2R]); } }
  const ok = (p, lo, hi) => { const d = Math.hypot(p[0] - me.x, p[1] - me.y); return d >= lo && d <= hi && NEAR.out(W, p[0], p[1]) && !inWater(p[0], p[1])
    && !FIXED.some((F) => p[0] > F.x0 - 0.2 && p[0] < F.x1 + 0.2 && p[1] > F.y0 - 0.2 && p[1] < F.y1 + 0.2) && !W.veh.some((V) => Math.hypot(V.st.x - p[0], V.st.y - p[1]) < V.t.L / 2 + 0.4)
    && !W.players.some((Q) => { const q = posOf(W, Q); return Math.hypot(q.x - p[0], q.y - p[1]) < 3; }); };
  for (const [lo, hi] of [[BOTSEAT.near, BOTSEAT.far], [BOTSEAT.near, 2 * BOTSEAT.far], [3, 1e9]]) { const c = pts.filter((p) => ok(p, lo, hi));
    if (c.length) return c[botHash(k * 7919 + c.length) % c.length]; }
  return [me.x + 3, me.y, 0]; }
function botsTo(W, n, lvl = BOTSEAT.lvl) {   // seat or unseat bots so that there are n (0–3) of level lvl — the menu's own: a mode's bots (b.tryb) are its match's
  n = Math.max(0, Math.min(BOTSEAT.max, n | 0)); const A = W.bots || [], B = A.filter((b) => !b.tryb);   // (M6, ztryb: tryb.js seats and unseats those)
  while (B.length > n) { const b = B.pop(); A.splice(A.indexOf(b), 1); removePlayer(W, b.id); }
  while (B.length < n) { const k = B.length, id = BOTSEAT.first + k, C = BOT_CHARS[k % BOT_CHARS.length]; W.bots = A; const [x, y, h] = botSpot(W, k);
    B.push(botSeat(W, id, x, y, h, lvl, C.name)); }
  if (A.length) W.bots = A; else delete W.bots; return B.length; }
function botSeat(W, id, x, y, h, lvl, name, list) {   // one bot into the world (the tests' duels; the courier's rivals: their list) — a player on foot + its brain
  const C = BOT_CHARS.find((c) => c.name === name) || BOT_CHARS[0], P = newPlayer(W, id, x, y, h); P.name = C.name + ' [BOT]'; P.col = C.col; P.bot = true;
  const b = { id, S: botNew(id, lvl, C.name, botHash(id * 131 + (lvl | 0) * 17 + W.cycle)), out: { ...NOCTL, horn: 0, drift: 1, sprint: 0, jump: 0, door: 0 },
    K: { foot: {}, car: {} } };   // (K: what its eyes followed — who it saw get into which car; plain JSON, the host's side)
  (list || (W.bots = W.bots || [])).push(b); return b; }
function botControls(W) { const o = {}; for (const b of W.bots || []) o[b.id] = b.out; return o; }   // the keys each bot pressed (decided after the last step)
function botsThink(W, list = W.bots) {   // after a step (before its sounds are cleared): every bot looks, listens and decides its keys for the next step
  for (const b of list || []) { const P = W.players.find((Q) => Q.id === b.id); if (P) b.out = botBrain(botPercept(W, P, b.K || (b.K = { foot: {}, car: {} })), b.S); }
  if (typeof botGadka === 'function') botGadka(W, list); }   // Z125 (zboty, D1412): the menu's bots talk to you (bot_gadka.js)
// AI-B8 (D104, OWN): a guest who left keeps his seat — his player, car and score — driven by a bot ('… [BOT]') until he comes back
function botTake(W, id, lvl, k1) {   // → the bot's entry (a courier match: its K1 brain)
  const P = W.players.find((Q) => Q.id === id); if (!P) return null; const C = BOT_CHARS[id % BOT_CHARS.length];
  if (P.gadget && typeof gadgetEnd === 'function') gadgetEnd(W, P, 'bot');   // Z189 review: a bot does not fly the leaver's drone
  P.bot = true; P.name0 = P.name ?? null; P.col0 = P.col ?? null; P.name = (P.name || 'gracz ' + id) + ' [BOT]'; P.col = P.col || C.col;
  const b = { id, S: botNew(id, lvl, C.name, botHash(id * 131 + W.cycle)), out: { ...NOCTL, horn: 0, drift: 1, sprint: 0, jump: 0, door: P.doorSeen ?? 0 },
    K: { foot: {}, car: {} }, kept: true };
  b.S.door = P.doorSeen ?? 0; if (k1) b.S.k1 = true; (W.bots = W.bots || []).push(b); return b; }
function botLeave(W, id) {   // he is back: the seat is his again (the bot's brain goes, his name and colour come back)
  const P = W.players.find((Q) => Q.id === id); W.bots = (W.bots || []).filter((b) => b.id !== id); if (!W.bots.length) delete W.bots;
  if (P) { P.bot = false; P.name = P.name0 ?? undefined; P.col = P.col0 ?? undefined; delete P.name0; delete P.col0; } return P; }

