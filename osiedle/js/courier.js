// @furki rank=980 core
// @furki export=COURIER,KURBOOTH,courierDoor,courierBoothAt,cityCourierGraph,startCourier,courierGraph,nearNode,bagGoal,newRound,K1BOT,k1Bot,hunters,winRound,isPtok,pOf,ptok,stepCourier,BAGOUT
// furki sandbox — K1 (OWN): the courier with the money. A fast pedestrian carries one bag and runs through the town along the pavements,
// across the roads, over the west bridge and through the places only people can pass (K2: the yard, the alley); hunted, he runs away
// from whoever is nearest, left alone he hides in the yard or the alley for a while. Knock the holder down (a car, a shot, a punch) and
// the bag falls — one object, never scattered money (rejected). A rival (a bot on the bots' stack, AI-B3) hunts it too and fights you for it. D3, both
// to try: 'deliver' — bring the bag to the marked spot; 'hold' — keep it for N cycles in a row. Single player with a bot, before the network.
const COURIER = { on: false, spd: 0.075, rivals: 1, mode: 'deliver', holdN: 600, dropR: 0.8, sprint: 250, tired: 0.045, threat: 6, calm: 300, hide: 400,
  reach: 0.35, down: 45, next: 400, dropMin: 15 };
let CNODES = null;
function courierGraph() {   // ring corners of every lot, the mid-sides where a passage leaves the yard block / the alley, the west bridge walkway
  if (CNODES) return CNODES; if (KIT && KIT.courier) return (CNODES = cityCourierGraph());   // Z379 (zkurier, D1150): a town board's from its data
  const N = [], add = (x, y, hide) => (N.push({ x, y, hide: !!hide, n: [] }), N.length - 1);
  const link = (a, b) => { const d = Math.hypot(N[a].x - N[b].x, N[a].y - N[b].y); N[a].n.push([b, d]); N[b].n.push([a, d]); };
  const cor = new Map(), yard = COURT.b, al = COURT.alley.b;
  for (const l of LOTS) { const rg = ringOf(l), c = rg.map(([x, y]) => add(x, y)); cor.set(l, c); const mx = (l.x0 + l.x1) / 2, my = (l.y0 + l.y1) / 2, mids = [null, null, null, null];   // N E S W sides
    if (l.x0 < yard.x0 && l.x1 > yard.x1 && l.y0 < yard.y0 && l.y1 > yard.y1) { mids[0] = add(mx, l.y1 - 0.3); mids[1] = add(l.x1 - 0.3, my); mids[2] = add(mx, l.y0 + 0.3); mids[3] = add(l.x0 + 0.3, my); const C = add(mx, my, true); mids.forEach((m) => link(m, C)); }
    if (l.x0 < al.x0 && l.x1 > al.x1 && l.y0 < al.y0 && l.y1 > al.y1) { const ay = COURT.alley.my; mids[1] = add(l.x1 - 0.3, ay); mids[3] = add(l.x0 + 0.3, ay); const A = add(mx, ay, true); link(mids[1], A); link(A, mids[3]); }
    for (let k = 0; k < 4; k++) { const a = c[k], b = c[(k + 1) % 4], m = mids[k]; if (m != null) { link(a, m); link(m, b); } else link(a, b); } }   // NW→NE (N side), NE→SE (E), SE→SW (S), SW→NW (W)
  for (const l of LOTS) for (const o of LOTS) { const a = cor.get(l), b = cor.get(o);
    if (o.j === l.j && o.i === l.i + 1) { link(a[1], b[0]); link(a[2], b[3]); }   // across a north–south street
    if (o.i === l.i && o.j === l.j + 1 && !acrossRiver(l.j, o.j)) { link(a[0], b[3]); link(a[1], b[2]); } }   // across an east–west street
  { const s = LOTS.find((l) => l.i === 0 && l.j === RIVER.row - 1), n = LOTS.find((l) => l.i === 0 && l.j === RIVER.row), x = bridgeX(0) + ROAD / 2 - 0.25, b0 = add(x, s.y1 - 0.3), b1 = add(x, n.y0 + 0.3); link(cor.get(s)[0], b0); link(b0, b1); link(b1, cor.get(n)[3]); }   // the west bridge
  return (CNODES = N);
}
// Z379 (zkurier, D1150, OWN; Michał 22.12 01:34 „przenieść ze starej planszy … wszystko, co interaktywne, a zgubione … jako dane planszy”): on a
// town board the courier runs the board's own pavement net (pavenet.js: the corners round each junction, the pavements along the streets, the
// crossings) inside the district its data gives him (KIT.courier.area: x0, x1, y0, y1), and hides at its places (KIT.courier.hide: a square's
// trees off the pavement, each joined to the two nearest corners in plain sight). Only the net's largest connected piece is kept (no corner he
// cannot leave). The estate keeps its own graph above.
function cityCourierGraph() { const K = KIT.courier, [x0, x1, y0, y1] = K.area, G = paveNet(), N = [], at = new Map();
  const add = (x, y, hide) => (N.push({ x, y, hide: !!hide, n: [] }), N.length - 1);
  const link = (a, b) => { const d = Math.hypot(N[a].x - N[b].x, N[a].y - N[b].y); N[a].n.push([b, d]); N[b].n.push([a, d]); };
  G.nodes.forEach((q, k) => { if (q.x >= x0 && q.x <= x1 && q.y >= y0 && q.y <= y1) at.set(k, add(q.x, q.y)); });
  for (const e of G.edges) if (!e.ferry && !e.draw && at.has(e.a) && at.has(e.b)) link(at.get(e.a), at.get(e.b));
  for (const [x, y] of K.hide || []) { const o = N.map((q, i) => [Math.hypot(q.x - x, q.y - y), i]).filter(([, i]) => !N[i].hide).sort((a, b) => a[0] - b[0]);
    const h = add(x, y, true); let k = 0; for (const [, i] of o.slice(0, 8)) if (k < 2 && clearLine(x, y, N[i].x, N[i].y)) { link(h, i); k++; } }
  const comp = new Int32Array(N.length).fill(-1); let best = -1, bestN = 0;   // the connected pieces; the largest one kept
  for (let s = 0, c = 0; s < N.length; s++) { if (comp[s] >= 0) continue; const st = [s]; comp[s] = c; let n = 0;
    while (st.length) { const u = st.pop(); n++; for (const [v] of N[u].n) if (comp[v] < 0) { comp[v] = c; st.push(v); } }
    if (n > bestN) { bestN = n; best = c; } c++; }
  const re = new Int32Array(N.length).fill(-1), out = []; N.forEach((q, i) => { if (comp[i] === best) { re[i] = out.length; out.push(q); } });
  for (const q of out) q.n = q.n.filter(([v]) => re[v] >= 0).map(([v, d]) => [re[v], d]);
  return out; }
const nearNode = (x, y) => { const N = courierGraph(), o = N.map((q, i) => [Math.hypot(q.x - x, q.y - y), i]).sort((a, b) => a[0] - b[0]);   // the nearest node in plain sight (not one behind a wall)
  for (const [, i] of o.slice(0, 6)) if (clearLine(x, y, N[i].x, N[i].y)) return i; return o[0][1]; };
function cPath(from, to, pen) {   // Dijkstra over ~60 nodes; pen(i) adds a cost for passing a node (near a hunter)
  const N = courierGraph(), d = N.map(() => 1e9), prev = N.map(() => -1), done = N.map(() => false); d[from] = 0;
  for (;;) { let u = -1; for (let i = 0; i < N.length; i++) if (!done[i] && (u < 0 || d[i] < d[u])) u = i; if (u < 0 || d[u] >= 1e9 || u === to) break; done[u] = true;
    for (const [v, w] of N[u].n) { const nd = d[u] + w + (pen ? pen(v) : 0); if (nd < d[v]) { d[v] = nd; prev[v] = u; } } }
  const out = []; for (let v = to; v >= 0; v = prev[v]) { out.unshift(v); if (v === from) break; } return out[0] === from ? out : [from];
}
const clearLine = (x0, y0, x1, y1) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 0.15), m = 0.08;
  const e = 1e-9, ax = Math.min(x0, x1) - e, bx = Math.max(x0, x1) + e, ay = Math.min(y0, y1) - e, by = Math.max(y0, y1) + e;   // Z396 (zpion, D782): only the walls
  const Fs = FIXED.filter((F) => F.x0 - m < bx && F.x1 + m > ax && F.y0 - m < by && F.y1 + m > ay);   // whose margin meets the line's box (e: a rounding's room) can hold a sample point:
  for (let k = 1; k < n; k++) { const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n;   // the same answer, the sample loop over a few walls, not all
    if (inWater(x, y) || Fs.some((F) => x > F.x0 - m && x < F.x1 + m && y > F.y0 - m && y < F.y1 + m)) return false; } return true; };
function follow(p, spd) { const N = courierGraph(); if (!p.path || p.k >= p.path.length) { p.walking = false; return true; } const q = N[p.path[p.k]];
  const dq = Math.hypot(q.x - p.x, q.y - p.y); if (p.leg !== p.path[p.k] || dq < p.bd - 0.02) { p.leg = p.path[p.k]; p.bd = dq; p.stk = 0; } else p.stk = (p.stk || 0) + 0.5;   // no progress towards the node for 40 c: something stands on the pavement (a booth, a parked car)
  if (p.ban && --p.ban.t <= 0) p.ban = null;
  if (p.stk > 20) { p.att = (p.att || 0) + 1; p.stk = 0;
    if (p.att > 4) { p.ban = { node: p.path[p.k], t: 600 }; p.path = null; p.att = 0; p.det = null; p.walking = false; return true; }   /* still stuck (a parked car across the pavement): give that node up for a while, plan again */
    const d = Math.hypot(q.x - p.x, q.y - p.y) || 1, s = (p.side = -(p.side || -1)), w = p.att > 2 ? 0.3 : 0.35, f = p.att > 2 ? -0.5 * (p.att - 2) : Math.min(0.45, d); p.det = { x: p.x - (q.y - p.y) / d * w * s + (q.x - p.x) / d * f, y: p.y + (q.x - p.x) / d * w * s + (q.y - p.y) / d * f, t: 0 }; }   /* a step sideways and on past it (one side, then the other); wedged in a pocket (a booth, a car on the pavement): back out */
  if (p.det && (p.det.t++ > 30 || Math.hypot(p.det.x - p.x, p.det.y - p.y) < 0.05)) p.det = null; const g = p.det || q;
  p.tx = q.x; p.ty = q.y; runTo(p, g.x, g.y, spd); p.walking = true;   /* tx/ty: the walk-round of a car in the way (sim.js Z31) aims here */ [p.x, p.y] = pushOutCircle(p.x, p.y, 0.09, { veh: [] }); if (Math.hypot(q.x - p.x, q.y - p.y) < 0.12) { p.k++; p.att = 0; } return true; }
const cSegDist = (p, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, L = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / L)); return Math.hypot(a.x + dx * t - p.x, a.y + dy * t - p.y); };
const cGoTo = (W, p, node, pen) => { const N = courierGraph();   // a node under a standing vehicle (a parked bus over the pavement) costs a lot; a replan mid-edge does not walk back
  const blk = N.map((q) => W.veh.some((V) => V.sinkT == null && Math.abs(V.st.x - q.x) < 1.3 && Math.abs(V.st.y - q.y) < 1.3 && pedContact(W, V, obb(V), { x: q.x, y: q.y })));
  p.path = cPath(nearNode(p.x, p.y), node, (v) => (blk[v] ? 40 : 0) + (p.ban && v === p.ban.node ? 60 : 0) + (pen ? pen(v) : 0)); p.k = 0;
  if (p.path.length > 1) { const a = N[p.path[0]], b = N[p.path[1]]; if (cSegDist(p, a, b) < 0.25 && Math.hypot(b.x - p.x, b.y - p.y) < Math.hypot(b.x - a.x, b.y - a.y)) p.k = 1; } };
// Z379 (zkurier, D1151, OWN): on a town board the game starts at the courier's booth of its data (KIT.courier.booth: the board's booth nearest
// that point) — the door key on foot by it starts it (solo: with the rival bot, as the estate's page switch does; in a room: the courier
// match of MP5, no bot) and by it again ends it (not a room's match: its score ends it). The estate starts it from its page's switch, as before.
const KURBOOTH = { r: 0.6, at: null };
function courierBoothAt() { if (KURBOOTH.at) return KURBOOTH.at; const [x, y] = KIT.courier.booth; let b = null, d = 1e9;   // (built once: FIXED is the board's)
  for (const F of FIXED) if (F.kind === 'booth') { const cx = (F.x0 + F.x1) / 2, cy = (F.y0 + F.y1) / 2, e = Math.hypot(cx - x, cy - y); if (e < d) { d = e; b = { x: cx, y: cy }; } }
  return (KURBOOTH.at = b || { x, y }); }
function courierDoor(W, P) {   // sim.js door: → what the door key said by the courier's booth (null: he is not by it)
  if (!KIT || !KIT.courier || !P.foot || P.bot) return null; const b = courierBoothAt(); if (Math.hypot(P.foot.x - b.x, P.foot.y - b.y) > KURBOOTH.r) return null;
  const alone = !W.netRoom && W.players.filter((Q) => !Q.bot).length === 1;   // zkurier2 (D1154): the rival bot's seat only when you play alone —
  // with others (a room, a second player beside you, a test's drivers) they are the rivals: the match of MP5, no seat added
  if (!W.game) { if (alone) startCourier(W); else startMatch(W, COURIER.mode);
    event(W, 'door', 'budka kuriera: kurier z kasą zaraz wybiegnie z torbą — zdobądź ją, rywal też poluje'); return 'Budka kuriera: zaczyna się gra w kuriera z kasą.'; }
  if (W.game.to) return 'Mecz kuriera trwa — kończy go wynik.';
  stopCourier(W); event(W, 'door', 'budka kuriera: koniec gry w kuriera'); return 'Budka kuriera: koniec gry w kuriera.'; }
const ptok = (P) => (P.id ? 'player' + P.id : 'player');   // MP1 S5.4: a player as the bag's holder (the first one: 'player', as before)
const isPtok = (h) => typeof h === 'string' && h.startsWith('player'), pOf = (W, h) => playerById(W, h === 'player' ? 0 : +h.slice(6));
function hunters(W, p) {   // the players (on foot or in a car) — the rival bots among them
  const out = []; for (const P of W.players) if (!P.dead) { const me = posOf(W, P); out.push({ x: me.x, y: me.y, who: P.id ? ptok(P) : 'you' }); } return out; }
function flee(W, p, spd) {   // away from the nearest hunter, through the passages when they help; left alone: hide, then wander
  const N = courierGraph(), hs = hunters(W, p), th = hs.reduce((a, h) => { const d = Math.hypot(h.x - p.x, h.y - p.y); return d < a.d ? { ...h, d } : a; }, { d: 1e9 });
  if (th.d < COURIER.threat) { p.calm = 0; p.hideT = 0; p.hiding = false;
    if (!p.path || p.k >= p.path.length || W.cycle % 40 === 0) { let best = -1, bs = -1e9; N.forEach((q, i) => { const dp = Math.hypot(q.x - p.x, q.y - p.y); if (dp > 14 || dp < 1.5) return; const s = Math.hypot(q.x - th.x, q.y - th.y) - 0.3 * dp + (q.hide ? 3 : 0); if (s > bs) { bs = s; best = i; } });
      if (best >= 0) cGoTo(W, p, best, (v) => (Math.hypot(N[v].x - th.x, N[v].y - th.y) < 3 ? 30 : 0)); } }
  else { p.calm = (p.calm || 0) + 1; if (p.hideT > 0) { p.hideT--; p.walking = false; return true; }
    if (p.calm === COURIER.calm) { let best = 0, bd = 1e9; N.forEach((q, i) => { const d = Math.hypot(q.x - p.x, q.y - p.y); if (q.hide && d < bd) { bd = d; best = i; } }); cGoTo(W, p, best); p.hiding = true; }
    else if (!p.path || p.k >= p.path.length) { if (p.hiding) { p.hideT = COURIER.hide; p.hiding = false; p.hid = (p.hid || 0) + 1; p.calm = 0; return true; } cGoTo(W, p,
      Math.floor(W.pR() * N.length)); } }
  return follow(p, spd);
}
function stepCourierPed(W, p) {
  if (p.mode === 'courier') { const hunted = hunters(W, p).some((h) => Math.hypot(h.x - p.x, h.y - p.y) < COURIER.threat); p.sta = Math.max(0, Math.min(1, (p.sta ?? 1) + (hunted ? -1 / COURIER.sprint : 0.6 / COURIER.sprint)));
    if (p.sta <= 0) p.tired = true; else if (p.sta > 0.5) p.tired = false; return flee(W, p, p.tired ? COURIER.tired : COURIER.spd); }   // he sprints for a while, then has to slow down
  return true;   // (AI-B3: the rival is a bot on the bots' stack now — bot_k1.js; no ped plays it)
}
function knockHolder(W, h) { if (isPtok(h)) { const H = pOf(W, h); if (H && H.foot) H.foot.down = COURIER.down;   // (S8: he may have left)
    if (H) event(W, 'hit', 'rywal cię powalił — torba upada', H.id); } else { h.mode = 'down';
  h.timer = COURIER.down; } dropBag(W); }
function bagTake(W, who) { const b = W.bag; b.holder = who; b.t = 0; W.game.changes++; if (isPtok(who) && !k1Bot(W, who)) event(W, 'door', 'masz torbę!', pOf(W, who).id);
  else event(W, 'door', 'rywal ma torbę'); }   // S5.5: told to him
function dropBag(W) { const b = W.bag; if (!b || !b.holder) return; const h = b.holder; b.holder = null; b.t = 0; let x = b.x, y = b.y;
  if (LEVELHIT.on) { const H = isPtok(h) ? pOf(W, h) : null, q = H ? H.foot : h; b.lay = q && q.lay ? q.lay : 0; }   // Z178: it lies where it fell (deck or street)
  if (!isPtok(h) && h.role === 'courier') { h.role = null; reroute(h); }   // the courier is out of it: an ordinary passer-by now
  if (inWater(x, y) || FIXED.some((F) => x > F.x0 && x < F.x1 && y > F.y0 && y < F.y1)) { const q = courierGraph()[nearNode(x, y)]; x = q.x; y = q.y; } b.x = x; b.y = y; b.lie = 0; }
function courierPunch(W, f, P = W.players[0]) {   // fists (weapons.js punch): the bag holder within reach goes down (S5.4: another player too)
  const b = W.bag; if (!b || !b.holder || b.holder === ptok(P)) return; const h = b.holder, H = isPtok(h) ? pOf(W, h) : null; if (H && !H.foot) return;
  const q = H ? H.foot : h, rx = q.x - P.foot.x, ry = q.y - P.foot.y, ahead = rx * f[0] + ry * f[1];
  if (LEVELHIT.on && !sameZ(H ? footZ(q) : pedZ(q), footZ(P.foot))) return;   // Z178: not across the viaduct's levels (one on the deck, one under it)
  if (ahead > -0.05 && ahead < 0.45 && Math.abs(rx * f[1] - ry * f[0]) < 0.25) { knockHolder(W, h); event(W, 'hit', 'cios — torba upada'); }
}
const farNode = (W, far) => { const N = courierGraph(); let i = 0; for (let k = 0; k < 40; k++) { i = Math.floor(W.pR() * N.length);
  if (NEAR.of(W, N[i].x, N[i].y).d > far) break; } return N[i]; };   // S5.4: far from every player
function newCourierPed(W, role, far) { const q = farNode(W, far), p = newPed(W, q.x, q.y, role); p.role = role; p.col = role; p.spd = COURIER.spd; p.cool = 0; return p; }   // (W.peds)
// AI-B3 (D100, OWN): the rival is a bot on the bots' stack — a player ('[BOT]', ids 21…) whose keys its brain (bot_k1.js) decides after each
// step from what its screen and the bar show; it walks, sprints, hops a bonnet and punches by the game's rules, as you do (it ran 0.068 always)
const K1BOT = { first: 21, lvl: 3 };
function k1Seat(W, k, far) { const q = farNode(W, far), C = BOT_CHARS[(k + 1) % BOT_CHARS.length];
  const b = botSeat(W, K1BOT.first + k, q.x, q.y, 0, K1BOT.lvl, C.name, W.game.bots); b.S.k1 = true; return b; }
const k1Keys = (W, P) => (P.bot && W.game && W.game.bots ? (W.game.bots.find((b) => b.id === P.id) || {}).out : null);   // (sim.js: its keys this step)
function k1Think(W) { const G = W.game; if (!G || !G.bots) return;   // (sim.js: after the step, as ui.js runs the ?bots ones)
  while (G.bots.length < G.rivals && W.players.length) k1Seat(W, G.bots.length, 8); botsThink(W, G.bots); }   // (they sit down after the first step, far from you)
const k1Bot = (W, h) => isPtok(h) && !!W.game && (W.game.bots || []).some((b) => 'player' + b.id === h);   // a rival bot's token
function bagGoal(W, P) {   // G1 (GPT's review): what the bar tells you, by who has the bag (it said 'deliver' while the courier still ran with it)
  const G = W.game, b = W.bag; if (!G || !b) return 'kurier zaraz wyjdzie z torbą'; const h = b.holder;
  if (h === (P ? ptok(P) : 'player')) return G.mode === 'hold' ? `utrzymaj torbę jeszcze ${Math.max(0, Math.ceil((COURIER.holdN - b.t) / CPS))} s` : 'dowieź torbę na metę';
  if (isPtok(h)) return k1Bot(W, h) ? 'odbierz torbę rywalowi' : 'odbierz torbę innemu graczowi';   // S5.4
  if (!h) return 'torba leży — podnieś ją'; return roleOf(h) === 'courier' ? 'złap kuriera z torbą' : 'odbierz torbę rywalowi'; }
// G2: no tip from the last round
function newRound(W) { W.tips = []; W.tipMsg = null; const G = W.game, N = courierGraph(), c = newCourierPed(W, 'courier', 12); G.round++; G.t0 = W.cycle; G.changes = 0; W.bag = { x: c.x, y: c.y,
  holder: c, t: 0 };
  let i = 0; for (let k = 0; k < 60; k++) { i = Math.floor(W.pR() * N.length); if (!N[i].hide && Math.hypot(N[i].x - c.x, N[i].y - c.y) > COURIER.dropMin) break; }
  G.mode = G.want || COURIER.mode; G.dropNode = i; G.drop = { x: N[i].x, y: N[i].y };
  event(W, 'door', G.mode === 'hold' ? `kurier z kasą! zdobądź torbę i utrzymaj ją ${Math.round(COURIER.holdN / CPS)} s` : 'kurier z kasą! zdobądź torbę i dowieź ją na metę'); }
function startCourier(W, rivals = COURIER.rivals) { W.game = { mode: COURIER.mode, score: { you: 0, rival: 0 }, round: 0, nextT: 60, log: [], changes: 0, rivals,
  bots: rivals ? [] : undefined }; W.bag = null; }   // (MP5: a match without the bot rival); the rival bots: k1Think
function stopCourier(W) { for (const p of W.peds) if (p.role) { p.role = null; reroute(p); } for (const b of (W.game && W.game.bots) || []) removePlayer(W, b.id);
  W.game = null; W.bag = null; }
function winRound(W, who) { const G = W.game, b = W.bag, you = who === 'player', bot = k1Bot(W, who), k = you ? 'you' : isPtok(who) && !bot ? who : 'rival';   // S5.4
  G.score[k] = (G.score[k] || 0) + 1; G.log.push({ round: G.round, mode: G.mode, winner: k, t: W.cycle - G.t0, changes: G.changes });
  W.popups.push({ x: b.x, y: b.y, txt: you ? 'KASA TWOJA!' : isPtok(who) && !bot ? 'GRACZ WYGRAŁ' : 'RYWAL WYGRAŁ', t: 34, big: true });
  if (G.to && G.score[k] >= G.to) G.over = { winner: k, c: W.cycle, why: 'wynik' };   // MP5: the match is won
  if (!isPtok(who) || bot) event(W, 'door', `rywal wygrywa rundę ${G.round} (${G.score.you}:${G.score.rival})`);   // S5.5: the winner is told he won, the others who did
  else for (const Q of W.players) event(W, 'door', `${ptok(Q) === who ? 'wygrywasz' : 'inny gracz wygrywa'} ${G.over ? 'MECZ' : 'rundę ' + G.round} (${tally(G, Q)})`, Q.id); W.bag = null;
    G.nextT = COURIER.next;
  for (const p of W.peds) if (p.role === 'courier') { p.role = null; reroute(p); } }
function stepCourier(W) {   // the round, the bag (a dead rival bot comes back as a player does, sim.js)
  const G = W.game; if (!G) return;
  if (G.over) { if (G.over.why === 'wynik' && W.cycle - G.over.c >= MATCH.again) rematch(W); return; }   // MP5: the table, then a rematch
  const b = W.bag; if (!b) { if (--G.nextT <= 0) newRound(W); return; }
  const h = b.holder;
  if (isPtok(h)) { const H = pOf(W, h); if (!H) dropBag(W); else if (H.dead || H.busted || (H.foot && H.foot.down > 0)) { dropBag(W); event(W, 'hit', 'tracisz torbę', H.id); }   // S5.4
    else { const me = posOf(W, H); b.x = me.x; b.y = me.y; } }
  else if (h) { if (h.mode !== h.role || h.mode === 'dead') dropBag(W); else { b.x = h.x; b.y = h.y; } }
  else { b.lie++; if (BAGOUT.on) bagOut(W, b); for (const P of W.players) if (P.foot && !P.dead && !P.foot.down && Math.hypot(P.foot.x - b.x, P.foot.y - b.y) < COURIER.reach
    && !(LEVELHIT.on && !sameZ(footZ(P.foot), levelOf(b.x, b.y, b.lay)))) {   // Z178: a bag lying on the deck is not picked up from under it
    bagTake(W, ptok(P)); break; } }   // S5.4: whoever reaches it first (the first player before the others, as before)
  if (b.holder && b.holder.role !== 'courier') { b.t++;
    if (G.mode === 'deliver' && Math.hypot(b.x - G.drop.x, b.y - G.drop.y) < COURIER.dropR) winRound(W, b.holder);
    else if (G.mode === 'hold' && b.t >= COURIER.holdN) winRound(W, b.holder); }
}
// MP5 (CEL-MP, OWN D67): the courier match for 2–4 people through the network (town.mjs createTown({ match })). No bot rival — the
// other players are the rivals; D3's two ways to win are the host's choice ('deliver' by default); the first to 3 rounds wins the match;
// its table stays for 15 s, then a rematch from 0. The host leaving ends it for the guests with the last table (town_demo.mjs).
const MATCH = { to: 3, again: 450 };
const roleOf = (h) => (typeof h === 'string' ? h : h && h.role);   // a ped holder by his role (the guest gets the role's name)
const scoreKey = (P) => (P.id ? ptok(P) : 'you');   // whose point a round is (winRound)
const tally = (G, Q) => (G.to ? `${G.score[scoreKey(Q)] || 0} z ${G.to}` : `${G.score.you}:${G.score.rival}`);
function startMatch(W, mode) { startCourier(W, 0); Object.assign(W.game, { want: mode === 'hold' ? 'hold' : 'deliver', to: MATCH.to, score: {}, over: null }); }
function rematch(W) { const G = W.game; G.score = {}; G.over = null; G.log = []; G.nextT = COURIER.next; event(W, 'door', 'rewanż — nowy mecz od zera'); }
const matchTable = (W) => { const G = W.game, ks = W.players.map(scoreKey).concat(G.rivals ? ['rival'] : []);   // the players in the room, the best first
  return ks.map((k) => [k, G.score[k] || 0]).sort((a, b) => b[1] - a[1]); };
// Z214 follow-up (the coordinator's mp5_match_test on the merged tree: a 3-player match stalled from step ~30 000 — the bag lay under a
// street sweeper's wreck in a pile-up of service cars, 0.37 b from the nearest player, who walked into the wreck for 6000 steps; a wreck is
// never driven off, and its tow truck was a wreck too, OWN): a bag lying under a standing vehicle (a wreck, a parked car — not one driving
// over it) slides out at once to the nearest side of its box, clear of walls, where a walker can pick it up. BAGOUT.on = false: v193.
const BAGOUT = { on: true, r: 0.14, still: 0.01 };
function bagOut(W, b) {   // stepCourier, the bag lying: out from under whatever stands on it
  let moved = false;
  for (const V of W.veh) { if (V.t.boat || V.air || V.sinkT != null || Math.abs(V.st.v) > BAGOUT.still || Math.abs(V.st.x - b.x) > V.t.L || Math.abs(V.st.y - b.y) > V.t.L) continue;
    if (MAPCAP.city && apartAt(V, b.x, b.y, b.lay)) continue; const c = pedContact(W, V, obb(V), { x: b.x, y: b.y, rad: BAGOUT.r }); if (!c) continue;
    b.x += c.n[0] * (c.depth + 0.01); b.y += c.n[1] * (c.depth + 0.01); moved = true; }
  if (moved) [b.x, b.y] = pushOutFixed(b.x, b.y, BAGOUT.r); }   // (out of a wall it was pushed against; left alone where nothing covers it)
