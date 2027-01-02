// @furki rank=912 core
// @furki export=LOWCY,trybMaze,trybPed,trybLowcy
// furki — Z389 „Obława na kwartale” (Michał 22.12: „Tryb pac man xD w kwartale miasta! Pomyśl o tym”; plan-2212: our own mode in the spirit of
// „run and collect in a maze” — no name, figures, colours, dots or music of any existing game; D623, OWN). The maze is a real city block: the
// pavements round its four lots and the crossings between them (pavenet.js — the corners inside the block's outer streets, the edges between
// them), its streets the radiowóz's own (CITYNET's nine junctions). The hunters are rows of LOWCY — each a brain of its own, as data:
//   radiowóz        — 'wprost': keeps to the block's streets, after whoever it has seen within `wzrok` b; out of sight to where it saw him last;
//   straż miejska   — 'odcina': makes for the spot `przod` b ahead of the nearest one, along his way (it cuts the corner he is going to);
//   dziadek na wózku— 'trop': slow, follows the trail itself — where the nearest one walked `wstecz` × 8 steps ago (he comes from behind);
//   ochroniarz      — 'patrol': walks the ring of his own lot; one within `zasieg` b of it — after him, off it — back to his round.
// Each moves along the graph's edges at its speed and at every corner takes the way that brings it nearest its goal (never straight back but at a
// dead end). Caught (within `lap` b, on foot): r.kara points off (never below 0), down r.lezy s, r.ochrona s safe. The kebab (odwroc): for r.s s
// they flee — the way that takes them furthest from the nearest one — at `vs`, and whoever runs into one knocks it over (a puppet: ragsim.js, as
// any killed — no crime: kill(…, false)) for r.za points; it comes back home r.wraca s later. In the network game with wariant 1 one player — the
// host — is the hunters' boss (role 'szef'; tryb.start wariant 1 — the console's /tryb oblawa szef, the TRYBY menu's line in the network game, refused
// with fewer than 2 people): he collects nothing, eats no kebab, a touch of his catches (not in the kebab's time), each catch his r.kara points; the
// bots flee him as a hunter. The hunters are people of the mode's place (venue.js: tagged ven, tidied by that frame after the end) moved here (stepVenuePed →
// trybPed: they stand still for the crowd's step, the mode moves them); the radiowóz a car of the place (VT POLICE, its lights on), set on its way
// each step.
const LOWCY = {
  radiowoz: { nazwa: 'radiowóz', graf: 'jezdnia', v: 0.07, vs: 0.045, mozg: 'wprost', wzrok: 16, pamiec: 10, lap: 0.75, auto: 'POLICE' },
  straz: { nazwa: 'straż miejska', graf: 'chodnik', v: 0.057, vs: 0.04, mozg: 'odcina', przod: 5, lap: 0.42, kol: 'tr_straz' },
  dziadek: { nazwa: 'dziadek na wózku', graf: 'chodnik', v: 0.046, vs: 0.034, mozg: 'trop', wstecz: 5, lap: 0.45, kol: 'tr_dziadek' },
  ochroniarz: { nazwa: 'ochroniarz z centrum', graf: 'chodnik', v: 0.061, vs: 0.04, mozg: 'patrol', zasieg: 7, lap: 0.42, kol: 'tr_ochr' } };
const LOWV = { trail: 8, keep: 14, knock: 0.15 };
const TRYBMZ = new WeakMap();
function trybMaze(P) {   // the block's maze: { nodes [{x, y, n}], edges [[a, b]], road { nodes, edges }, home, kebab, hole, lots } — once per place and core
  if (!P || P.kind !== 'kwartal' || typeof paveNet !== 'function') return null; if (TRYBMZ.has(P)) return TRYBMZ.get(P);
  const G = paveNet(), x0 = P.xs[0], x1 = P.xs[2], y0 = P.ys[0], y1 = P.ys[2], ix = new Map(), nodes = [], edges = [];
  G.nodes.forEach((N, i) => { if (N.x > x0 && N.x < x1 && N.y > y0 && N.y < y1) { ix.set(i, nodes.length); nodes.push({ x: N.x, y: N.y, n: [] }); } });
  for (const E of G.edges) { const a = ix.get(E.a), b = ix.get(E.b); if (a == null || b == null || a === b) continue; edges.push([a, b]); nodes[a].n.push(b); nodes[b].n.push(a); }
  const rn = trybNode(P).map((N) => ({ x: N.x, y: N.y, n: [] })), re = [];
  rn.forEach((A, a) => rn.forEach((B, b) => { if (b <= a) return; const same = Math.abs(A.x - B.x) < 0.01 ? 'x' : Math.abs(A.y - B.y) < 0.01 ? 'y' : null; if (!same) return;
    const mid = rn.some((C) => C !== A && C !== B && (same === 'x' ? Math.abs(C.x - A.x) < 0.01 && (C.y - A.y) * (C.y - B.y) < 0 : Math.abs(C.y - A.y) < 0.01 && (C.x - A.x) * (C.x - B.x) < 0));
    if (!mid) { re.push([a, b]); A.n.push(b); B.n.push(a); } }));
  const at = (x, y, L = nodes) => { let b = 0, bd = 1e9; L.forEach((q, i) => { const d = Math.hypot(q.x - x, q.y - y); if (d < bd) { bd = d; b = i; } }); return b; };
  const cx = P.xs[1], cy = P.ys[1], home = nodes.map((q, i) => [Math.hypot(q.x - cx, q.y - cy), i]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, 4).map(([, i]) => nodes[i]);
  const kebab = [[x1, y1], [x0, y0], [x0, y1], [x1, y0]].map(([x, y]) => nodes[at(x, y)]), hole = [[x0, y1], [x1, y0]].map(([x, y]) => nodes[at(x, y)]);
  const lots = [[x0, cx, cy, y1], [cx, x1, cy, y1], [x0, cx, y0, cy], [cx, x1, y0, cy]].map(([a, b, c, d]) => nodes.map((q, i) => i)
    .filter((i) => nodes[i].x > a && nodes[i].x < b && nodes[i].y > c && nodes[i].y < d));
  const m = { nodes, edges, road: { nodes: rn, edges: re }, home, kebab: kebab.slice(0, 2), hole, lots, at }; TRYBMZ.set(P, m); return m; }
function trybPed(W, p) {   // venue.js stepVenuePed: a hunter of the live mode stands for the crowd's step (the mode moves him) → true; else false (a passer-by)
  const T = W.tryb; if (!T || T.st !== 'on' || T.vn !== p.ven || !T.v.lowcy) return false; p.walking = true; return true; }
const lowFright = (W, T) => !!T.v.odwroc && W.cycle < T.v.odwroc.do;
const lowObj = (W, T, H) => (H.g === 'jezdnia' ? W.veh.find((V) => V.tryb === T.n && V.trybL === H.k) : W.peds.find((p) => p.ven === T.vn && p.tryb === H.k)) || null;
function lowBorn(W, T, H) {   // the hunter's body at his home: a person of the place, or its radiowóz
  const R = LOWCY[H.kind], m = trybMaze(T.P), G = H.g === 'jezdnia' ? m.road : m, q = G.nodes[H.dom]; H.a = H.b = H.dom; H.t = 0; H.x = q.x; H.y = q.y; H.out = 0;
  if (H.g === 'jezdnia') { const V = { id: R.auto, t: VT[R.auto], st: { v: 0, heading: 0, phi: 0, delta: 0, yaw: 0, spin: 0, x: q.x, y: q.y, w: 0 }, dmg: 0, state: 'ok', fireT: 0,
    pax: 0, uid: TRYB.uid + 2e5 + (T.n % 4096) * 8 + H.k, tryb: T.n, trybL: H.k, ven: T.vn, lightsT: 46 }; W.veh.push(V); return; }
  const p = newPed(W, q.x, q.y, 'crewman'); Object.assign(p, { crew: 'crewman', ven: T.vn, vk: null, tryb: H.k, col: R.kol, h: 0, walking: true, spd: R.v, cool: 1e9 }); delete p.ubior; }   // D1850: no district's clothes over
// the hunter's own colour (zycie.js zyCol via newPed's paceBorn; p.ubior drawn over p.col and sent to a guest as his colour — town.mjs)
function lowGoal(W, T, H) {   // the brain's goal [x, y] (null: none — it wanders), from what the hunter sees of the participants
  const R = LOWCY[H.kind], S = T.v.lowcy, c = W.cycle; if (c < (H.calm || 0)) { const m = trybMaze(T.P), G = H.g === 'jezdnia' ? m.road : m; return [G.nodes[H.dom].x, G.nodes[H.dom].y]; }
  const n = lowPrey(W, T, H.x, H.y); if (!n) return null;   // (after a catch: back home a while — never camping on the one caught)
  if (R.mozg === 'wprost') { if (n.d <= R.wzrok) { H.mem = [n.p.x, n.p.y, c]; return H.mem; } return H.mem && c - H.mem[2] < R.pamiec * TRYB.cps ? H.mem : null; }
  if (R.mozg === 'odcina') { const h = (n.p.heading || 0) * D2R; return [n.p.x + Math.sin(h) * R.przod, n.p.y + Math.cos(h) * R.przod]; }
  if (R.mozg === 'trop') { const L = S.trail[n.Q.id] || []; return L.length ? L[Math.max(0, L.length - 1 - R.wstecz)] : [n.p.x, n.p.y]; }
  const m = trybMaze(T.P), ring = m.lots[H.lot] || [], ctr = ring.length ? ring.reduce((a, i) => [a[0] + m.nodes[i].x / ring.length, a[1] + m.nodes[i].y / ring.length], [0, 0]) : [H.x, H.y];
  if (n.d <= R.zasieg && Math.hypot(n.p.x - ctr[0], n.p.y - ctr[1]) <= R.zasieg + 4) return [n.p.x, n.p.y];
  if (!ring.length) return null; const q = m.nodes[ring[H.pat % ring.length]]; if (Math.hypot(q.x - H.x, q.y - H.y) < 1) H.pat++; return [q.x, q.y]; }
function lowPrey(W, T, x, y) {   // the nearest participant a hunter may go for: alive, on foot, not the boss, not safe after a catch
  let best = null, bd = 1e9; const S = T.v.lowcy;
  for (const id of T.ucz) { if (T.role[id] === 'szef' || (S.imm[id] || 0) > W.cycle) continue; const Q = trybLive(W, id); if (!Q || !Q.foot) continue;
    const d = Math.hypot(Q.foot.x - x, Q.foot.y - y); if (d < bd) { bd = d; best = Q; } }
  return best ? { Q: best, d: bd, p: best.foot } : null; }
function lowStep(W, T, H, r) {   // one step of one hunter along his graph
  const R = LOWCY[H.kind], m = trybMaze(T.P), G = H.g === 'jezdnia' ? m.road : m, fr = lowFright(W, T), O = lowObj(W, T, H);
  if (!O || (O.mode && (O.mode === 'dead' || O.mode === 'carried')) || O.state === 'wreck') {   // (run over, shot, blown up: back home later; the body no hunter's)
    if (O) { O.tryb = null; O.trybL = null; } H.out = W.cycle + Math.round(r.wraca * TRYB.cps); return; }
  if (O.mode === 'down') return; let s = fr ? R.vs : R.v;
  while (s > 1e-6) { const A = G.nodes[H.a], B = G.nodes[H.b], L = Math.hypot(B.x - A.x, B.y - A.y);
    if (H.t + s < L) { H.t += s; s = 0; break; } s -= L - H.t; H.t = 0; const prev = H.a; H.a = H.b; const N = G.nodes[H.a], opts = N.n.filter((j) => j !== prev);
    const goal = fr ? null : lowGoal(W, T, H), runFrom = fr ? lowPrey(W, T, N.x, N.y) || trybNear(W, T, N.x, N.y) : null, L2 = opts.length ? opts : N.n;
    let best = L2[0], bv = 1e18; for (const j of L2) { const q = G.nodes[j];
      const v = runFrom ? -Math.hypot(q.x - runFrom.p.x, q.y - runFrom.p.y) : goal ? Math.hypot(q.x - goal[0], q.y - goal[1]) : trybDraw(T, 11, H.k, W.cycle, j) % 1000;
      if (v < bv - 1e-9) { bv = v; best = j; } }
    H.b = best == null ? H.a : best; if (H.b === H.a) break; }
  const A = G.nodes[H.a], B = G.nodes[H.b], L = Math.hypot(B.x - A.x, B.y - A.y) || 1, f = H.t / L; H.x = A.x + (B.x - A.x) * f; H.y = A.y + (B.y - A.y) * f;
  const h = Math.atan2(B.x - A.x, B.y - A.y) / D2R;
  if (O.st) { Object.assign(O.st, { x: H.x, y: H.y, heading: h, phi: h, v: 0, w: 0 }); O.lightsT = 46; } else { O.x = H.x; O.y = H.y; O.h = h; O.walking = true; } }
TRYB.verb('lowcy', { check: (r) => (Array.isArray(r.kto) && r.kto.length && r.kto.every((k) => LOWCY[k]) && Number.isInteger(r.kara) && r.lezy > 0 && r.ochrona > 0
    && Number.isInteger(r.za) && r.wraca > 0 ? null : 'kto (LOWCY), kara, lezy, ochrona, za, wraca'),
  start(W, T, r) { const m = trybMaze(T.P); if (!m) return; const S = T.v.lowcy = { h: [], imm: {}, trail: {}, lap: {} };
    if (T.a.wariant === 1 && T.ucz.filter((id) => !T.bots.includes(id)).length >= 2) T.role[T.ucz[0]] = 'szef';
    r.kto.forEach((kind, k) => { const R = LOWCY[kind], g = R.graf, G = g === 'jezdnia' ? m.road : m, dom = g === 'jezdnia' ? m.at(lowMid(T).x, lowMid(T).y, G.nodes)
      : G.nodes.indexOf(m.home[k % m.home.length]); const H = { k, kind, g, dom, a: dom, b: dom, t: 0, x: 0, y: 0, out: 0, mem: null, pat: k, lot: k % 4 }; S.h.push(H); lowBorn(W, T, H); }); },
  tick(W, T, r) { const S = T.v.lowcy; if (!S) return; const c = W.cycle, fr = lowFright(W, T);
    if (c % LOWV.trail === 0) for (const id of T.ucz) { const Q = trybLive(W, id); if (!Q || !Q.foot) continue; const L = S.trail[id] || (S.trail[id] = []);
      L.push([Math.round(Q.foot.x * 100) / 100, Math.round(Q.foot.y * 100) / 100]); if (L.length > LOWV.keep) L.shift(); }
    for (const H of S.h) { if (H.out) { if (c >= H.out) lowBorn(W, T, H); continue; } lowStep(W, T, H, r); if (H.out) continue;
      for (const id of T.ucz) { const Q = trybLive(W, id); if (!Q || !Q.foot || T.role[id] === 'szef') continue; const d = Math.hypot(Q.foot.x - H.x, Q.foot.y - H.y);
        if (d > LOWCY[H.kind].lap + (fr ? LOWV.knock : 0)) continue; if (fr) { lowKnock(W, T, H, r, Q); break; }
        if ((S.imm[id] || 0) > c || Q.foot.down > 0) continue; lowCatch(W, T, r, Q, LOWCY[H.kind].nazwa, null); H.calm = c + Math.round(r.ochrona * TRYB.cps); } }
    for (const boss of fr ? [] : T.ucz.filter((id) => T.role[id] === 'szef')) { const B = trybLive(W, boss); if (!B) continue;   // (the kebab's time: he catches no one)
      for (const id of T.ucz) { if (id === boss) continue; const Q = trybLive(W, id); if (!Q || !Q.foot || (S.imm[id] || 0) > c || Q.foot.down > 0 || !trybTouch(W, B, Q)) continue;
        lowCatch(W, T, r, Q, trybNick(W, boss), boss); } } },
  seen(W, T, r, P, o) { const S = T.v.lowcy; if (!S || !P.foot) return; const fr = lowFright(W, T); let b = null, bd = 1e9;
    for (const H of S.h) { if (H.out) continue; const d = Math.hypot(H.x - P.foot.x, H.y - P.foot.y); if (d < bd) { bd = d; b = [H.x, H.y]; } }
    const sz = T.ucz.find((id) => T.role[id] === 'szef'), Z = sz != null && sz !== P.id && !fr ? trybLive(W, sz) : null;   // (the boss: one more to flee, never one to ram)
    if (Z) { const q = posOf(W, Z), d = Math.hypot(q.x - P.foot.x, q.y - P.foot.y); if (d < bd) { bd = d; b = [q.x, q.y]; } }
    if (!b) return; if (fr && bd < 10) { o.cel = b; o.od = null; } else if (!fr && bd < 4.5) o.od = b; },
  pub(W, T, r, o) { if (T.v.lowcy) o.szef = T.ucz.find((id) => T.role[id] === 'szef') ?? null; },   // (where they are: their bodies — people and the radiowóz —
  // come to a guest as any person and car do; never their positions here, the key would change every frame: D625)
  mine(W, T, r, P, o) { const S = T.v.lowcy; if (S) { o.lap = S.lap[P.id] || 0; o.imm = S.imm[P.id] || 0; } },
  hud(r, o, mine, me, c, L, nick) { if (o.st) return; if (o.szef === me) L.push('jesteś szefem obławy — łap ich dotykiem'); else if (o.szef != null) L.push(`szef obławy: ${nick(o.szef)}`);
    if (mine.imm > c) L.push(`złapany — chwila spokoju ${Math.ceil((mine.imm - c) / TRYB.cps)} s`); } });
const lowMid = (T) => ({ x: T.P.xs[1], y: T.P.ys[1] });
function lowCatch(W, T, r, Q, kto, boss) {   // participant Q caught: points off (never below 0), down, safe a while; the boss gets them
  const S = T.v.lowcy, c = W.cycle, d = Math.min(r.kara, T.pts[Q.id] || 0); if (d) trybPkt(W, T, Q.id, -d, null, Q.foot.x, Q.foot.y); if (boss != null) trybPkt(W, T, boss, r.kara, 'złapany!');
  Q.foot.down = Math.round(r.lezy * TRYB.cps); S.imm[Q.id] = c + Math.round(r.ochrona * TRYB.cps); S.lap[Q.id] = (S.lap[Q.id] || 0) + 1;
  event(W, 'door', `${kto} cię złapał!${d ? ` −${d} pkt` : ''}`, Q.id); trybSay(W, T, 'zlapany', { kto: trybNick(W, Q.id), lowca: kto }); }
function lowKnock(W, T, H, r, Q) {   // in the kebab's time: Q runs into hunter H — knocked over (a person: a puppet; the radiowóz: smoking, stopped), r.za points, back later
  const O = lowObj(W, T, H); H.out = W.cycle + Math.round(r.wraca * TRYB.cps); trybPkt(W, T, Q.id, r.za, `staranowany: ${LOWCY[H.kind].nazwa} +${r.za}`, H.x, H.y);
  if (O && O.st) { W.smoke.push({ x: O.st.x, y: O.st.y, t: 0, fire: false, big: true, s: 0.5 }); W.flashes.push({ x: O.st.x, y: O.st.y, r: 1.4, a: 0.6, t: 8 }); vehRemove(W, O, 'venue'); }
  else if (O) { request(W, O, 'walk'); O.crew = null; O.tryb = null; kill(W, O, null, `${LOWCY[H.kind].nazwa} staranowany`, { burst: [Q.foot.x, Q.foot.y] }, false); }
  trybSay(W, T, 'taran', { kto: trybNick(W, Q.id), lowca: LOWCY[H.kind].nazwa }); }
const trybLowcy = (W) => (W.tryb && W.tryb.v && W.tryb.v.lowcy ? W.tryb.v.lowcy.h : []);
