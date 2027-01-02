// @furki rank=911 core
// @furki export=trybTouch,trybBox,trybItems,trybNode,trybLeg,TRYBV
// furki — M6 (ztryb, D621–D623, OWN): the verbs of the modes' rows (tryb.js TRYB.verb) — each one part of a mode, read from its row, the same for
// every row that names it. A verb: { check(r, row) → why, objects(r, row) → the place's objects (venue.js), start, tick, end, clear (W, T, r, row),
// seen(W, T, r, P, o) — what a bot is told (o.cel, o.od, o.trasa, o.stoj), pub(W, T, r, o) — what everyone sees, mine(W, T, r, P, o) — what only P
// is told, hud(r, pub, mine, me, c, linie, nick, at) — the HUD's lines from pub and mine only (the guest has nothing else) }.
//   blokada — the place shut to traffic (closures.js closeAdd: the cars route round it, none born in it) and cones at its mouths (VENUE.put.wjazdy);
//   przekaz — a thing passed on by touch or a ram (bomba: the holder's contact with another participant, then r.cool s of rest);
//   wybuch  — the thing goes off after r.s seconds (drawn from the seed): a blast at its holder (his car smashed, on foot knocked down — nobody
//             killed: a party game, D622), r.pkt points, a new one with someone else r.pauza s later; each one's blasts kept (the tie-break
//             bez_wybuchu: tryb.js TRYB.remisy);
//   strefa  — hold a stretch (the bridge's middle r.dl b): the one in it nearest its middle is the king — r.pkt every r.co s, alone or not (two or
//             more: the HUD says r.walka, the rest push him off);
//   zbierz  — things laid along the maze's pavements every r.odstep b (pączki): on foot each is r.pkt; all of them taken — the end;
//   odwroc  — r.n things (kebab z ostrym) at the maze's corners: taken, the hunters flee for r.s s and can be rammed (tryb_lowcy.js);
//   skrot   — two manholes (the canal under the block): stand on one a moment, out of the other; the hunters cannot follow;
//   dostawa — a parcel for each participant: to an address r.min–r.max b on along the pavements, a deadline from the distance; delivered —
//             a point (× the mnoznik's streak), the next parcel from there; late — nothing, the streak gone;
//   mnoznik — the streak's multiplier (dostawa: × seria, at most r.max).
const TRYBV = { touch: 0.12, foot: 0.16, item: 0.42, kebab: 0.45, hole: 0.45, holeT: 10, holeCool: 4 * 23 };
const trybLive = (W, id) => { const Q = playerById(W, id); return Q && !Q.dead && !Q.busted ? Q : null; };
function trybTouch(W, A, B) {   // two participants touch: two cars' boxes (TRYBV.touch b more each way) meet — a ram —, a car's box at one on foot, two on foot
  const ca = A.car && !A.foot ? A.car : null, cb = B.car && !B.foot ? B.car : null, m = TRYBV.touch;
  if (ca && cb) { const a = obb({ st: ca.st, t: { L: ca.t.L + 2 * m, W: ca.t.W + 2 * m } }), b = obb({ st: cb.st, t: { L: cb.t.L + 2 * m, W: cb.t.W + 2 * m } });
    return !!sat(a.poly, b.poly, [a.f, a.r, b.f, b.r]); }
  if (ca || cb) { const o = obb(ca || cb), f = ca ? B.foot : A.foot; if (!f) return false; const lx = (f.x - o.x) * o.f[0] + (f.y - o.y) * o.f[1], lr = (f.x - o.x) * o.r[0] + (f.y - o.y) * o.r[1];
    return Math.hypot(lx - clamp(lx, -o.hl, o.hl), lr - clamp(lr, -o.hw, o.hw)) < TRYBV.foot + m; }
  const a = posOf(W, A), b = posOf(W, B); return Math.hypot(a.x - b.x, a.y - b.y) < 2 * TRYBV.foot + m; }
function trybBox(P, m = 0) {   // the place's box [x0, y0, x1, y1] (m b more each way): the block between its outer streets, the bridge's span
  if (P.kind === 'kwartal') return [P.xs[0] - m, P.ys[0] - m, P.xs[2] + m, P.ys[2] + m];
  if (P.box) return [P.box[0] - m, P.box[1] - m, P.box[2] + m, P.box[3] + m];   // (zsz1, D742: a place with its own box — the car park, the yard)
  if (P.kind === 'most') { const h = P.w / 2 + 0.6; return P.hz ? [P.a - m, P.c - h - m, P.b + m, P.c + h + m] : [P.c - h - m, P.a - m, P.c + h + m, P.b + m]; }
  return [P.x - 6 - m, P.y - 6 - m, P.x + 6 + m, P.y + 6 + m]; }
const trybIn = (B, x, y) => x >= B[0] && x <= B[2] && y >= B[1] && y <= B[3];
const trybNear = (W, T, x, y, but) => { let best = null, bd = 1e9; for (const id of T.ucz) { if (id === but) continue; const Q = trybLive(W, id); if (!Q) continue;
  const q = posOf(W, Q), d = Math.hypot(q.x - x, q.y - y); if (d < bd) { bd = d; best = Q; } } return best ? { Q: best, d: bd, p: posOf(W, best) } : null; };
const trybBits = (A) => { let s = ''; for (let i = 0; i < A.length; i += 4) s += ((A[i] | 0) + 2 * (A[i + 1] | 0) + 4 * (A[i + 2] | 0) + 8 * (A[i + 3] | 0)).toString(16); return s; };
const trybBit = (s, i) => !!s && ((parseInt(s[i >> 2] || '0', 16) >> (i & 3)) & 1) === 1;
function trybNode(P, kind) {   // the block's junction nodes (CITYNET) inside its box — the streets' graph a car of the mode keeps to
  const B = trybBox(P, 0.01); return [...CITYNET.nodes.values()].filter((N) => !N.dead && trybIn(B, N.x, N.y) && (!kind || N[kind])); }
const trybFar = (P, x, y) => { let b = null, bd = -1; for (const N of trybNode(P)) { const d = Math.hypot(N.x - x, N.y - y); if (d > bd) { bd = d; b = N; } } return b; };
function trybTrasa(W, T, P, x1, y1, box) {   // a bot's way along the streets to (x1, y1), planned again after 46 steps or when the goal moved 2 b — kept in
  const S = T.tr || (T.tr = {}), o = S[P.id], me = posOf(W, P);   // the match's state (T.tr: bot id → [cycle, goal x, goal y, points] — plain JSON, gone with it)
  if (o && W.cycle - o[0] < 46 && W.cycle >= o[0] && Math.hypot(o[1] - x1, o[2] - y1) < 2) return o[3];
  const R = trybRoute(me.x, me.y, x1, y1, box); S[P.id] = [W.cycle, x1, y1, R]; return R; }
const trybAuto = (W, P) => { const Q = playerById(W, P.id); return !!(Q && Q.car && !Q.foot); };
// ---- blokada
TRYB.verb('blokada', { check: (r) => (Number.isInteger(r.pacholki) && r.pacholki >= 2 && r.pacholki <= 24 ? null : 'pacholki 2–24'),
  objects: (r) => [{ def: 'cone', n: r.pacholki, place: 'wjazdy', min: 2 }],
  start(W, T, r) { if (!r.ruch || typeof closeAdd !== 'function') return; const B = trybBox(T.P, 1.5), E = [], at = new Map([...CITYNET.nodes.values()].map((N) => [N, 1]));
    for (const N of at.keys()) for (const d of ['E', 'W', 'N', 'S']) { if (!N.ex[d]) continue; const Q = CITYNET.next(N, d); if (!Q) continue;
      const mx = (N.x + Q.x) / 2, my = (N.y + Q.y) / 2; if (trybIn(B, mx, my) || trybIn(B, N.x, N.y) && trybIn(B, Q.x, Q.y)) E.push([N.i, N.j, d]); }
    T.v.blokada = closeAdd(W, 'tr' + T.n, E, B, 'tryb', W.cycle, T.end + TRYB.after); },
  end(W, T) { const Z = T.v.blokada; if (Z) { Z.t1 = W.cycle; Z.hold = false; } }, clear(W, T) { const Z = T.v.blokada; if (Z) { Z.t1 = Math.min(Z.t1, W.cycle); Z.hold = false; } } });
Object.assign(VENUE.put, {
  wjazdy(W, R, P, o) {   // cones across the place's mouths: the block's streets out of it, the bridge's two ends (as many as o.n, spread over them)
    const M = []; if (P.kind === 'most') { for (const t of [P.a - 1.2, P.b + 1.2]) M.push(P.hz ? [t, P.c, true] : [P.c, t, false]); }
    else if (P.kind === 'kwartal') { const B = trybBox(P, 0.01);
      for (const N of trybNode(P)) for (const d of ['E', 'W', 'N', 'S']) { const Q = CITYNET.next(N, d); if (!Q || trybIn(B, Q.x, Q.y)) continue;
        const u = DIRS[d]; M.push([N.x + u[0] * 2.6, N.y + u[1] * 2.6, d === 'E' || d === 'W']); } }
    const out = []; if (!M.length) return out;
    for (let k = 0; k < o.n; k++) { const [x, y, hz] = M[k % M.length], lat = ((Math.floor(k / M.length) % 3) - 1) * 0.9; out.push(hz ? [x, y + lat, 0] : [x + lat, y, 0]); }
    return out; },
  stos(W, R, P, o) {   // the couriers' parcels by the base: on the pavement's corners nearest it (pavenet.js), each one free ground
    const G = typeof paveNet === 'function' ? paveNet() : null, out = []; if (!G) return out;
    const L = G.nodes.map((N) => [Math.hypot(N.x - P.x, N.y - P.y), N]).filter(([d]) => d < 15).sort((a, b) => a[0] - b[0] || a[1].x - b[1].x);
    for (const [, N] of L) { if (out.length >= o.n) break; if (venueFree(W, N.x, N.y, 0.25) && !out.some((q) => Math.hypot(q[0] - N.x, q[1] - N.y) < 1)) out.push([N.x, N.y, 0]); }
    return out; } });
// ---- przekaz, wybuch
TRYB.verb('przekaz', { check: (r) => (typeof r.co === 'string' && r.cool > 0 ? null : 'co, cool'),
  start(W, T, r) { T.v.przekaz = { kto: T.ucz[trybDraw(T, 1) % T.ucz.length], cool: T.go, n: {} }; },
  tick(W, T, r) { const S = T.v.przekaz; if (S.kto == null || W.cycle < S.cool) return; const A = trybLive(W, S.kto); if (!A) return;
    for (const id of T.ucz) { if (id === S.kto) continue; const B = trybLive(W, id); if (!B || !trybTouch(W, A, B)) continue;
      S.n[A.id] = (S.n[A.id] || 0) + 1; S.kto = id; S.cool = W.cycle + Math.round(r.cool * TRYB.cps); const q = posOf(W, B);
      W.popups.push({ x: q.x, y: q.y, txt: r.co.toUpperCase() + '!', t: 30, big: true }); event(W, 'door', `podałeś: ${r.co} ma ${trybNick(W, id)}`, A.id);
      event(W, 'door', `MASZ ${(r.co_b || r.co).toUpperCase()}! oddaj ją — wjedź w kogoś`, id); W.sfx.push({ type: 'hit' }); return; } },
  seen(W, T, r, P, o) { const S = T.v.przekaz, me = posOf(W, P); if (S.kto == null) return; const box = trybBox(T.P, 0.01);
    if (S.kto === P.id) { const n = trybNear(W, T, me.x, me.y, P.id); if (n) { o.cel = [n.p.x, n.p.y]; o.trasa = n.d > 7 && trybAuto(W, P) ? trybTrasa(W, T, P, n.p.x, n.p.y, box) : null; } return; }
    const H = trybLive(W, S.kto); if (!H) return; const h = posOf(W, H), F = trybFar(T.P, h.x, h.y); o.od = [h.x, h.y];
    if (F) { o.cel = [F.x, F.y]; o.trasa = trybAuto(W, P) ? trybTrasa(W, T, P, F.x, F.y, box) : null; } },
  pub(W, T, r, o) { o.kto = T.v.przekaz.kto; },
  hud(r, o, mine, me, c, L, nick) { if (o.st || o.kto == null) return; L.push(o.kto === me ? `MASZ ${(r.co_b || r.co).toUpperCase()} — wjedź w kogoś!` : `${r.co}: ${nick(o.kto)} — uciekaj!`); } });
TRYB.verb('wybuch', { check: (r) => (Array.isArray(r.s) && r.s[0] >= 5 && r.s[1] >= r.s[0] && Number.isInteger(r.pkt) && r.pauza > 0 ? null : 's, pkt, pauza'),
  start(W, T, r) { T.v.wybuch = { fuse: T.go + trybFuse(T, r, 0), k: 0, pause: null, last: null, u: {} }; },
  tick(W, T, r) { const S = T.v.wybuch, P = T.v.przekaz; if (!P) return; const c = W.cycle;
    if (P.kto == null) { if (S.pause != null && c >= S.pause) { const L = T.ucz.filter((id) => id !== S.last && trybLive(W, id)); if (!L.length) return;
      P.kto = L[trybDraw(T, 3, S.k) % L.length]; P.cool = c + 23; S.fuse = c + trybFuse(T, r, S.k + 1); S.pause = null;
      event(W, 'door', `nowa bomba — ma ją ${trybNick(W, P.kto)}`); event(W, 'door', 'MASZ NOWĄ BOMBĘ! oddaj ją', P.kto); } return; }
    if (c < S.fuse) return; const Q = playerById(W, P.kto), q = Q ? posOf(W, Q) : null; S.k++; S.last = P.kto; P.kto = null; S.pause = c + Math.round(r.pauza * TRYB.cps);
    if (!Q || !q) return; (S.u[Q.id] || (S.u[Q.id] = [])).push(c); trybBoom(W, Q, q); trybPkt(W, T, Q.id, r.pkt, `BUM! ${r.co} wybuchła u Ciebie (${r.pkt} pkt)`, q.x, q.y); trybSay(W, T, 'wybuch', { kto: trybNick(W, Q.id) }); },
  pub(W, T, r, o) { const S = T.v.wybuch; o.fuse = T.v.przekaz && T.v.przekaz.kto != null ? S.fuse : null; o.pauza = S.pause; o.bum = S.k; },
  hud(r, o, mine, me, c, L) { if (o.st) return; if (o.fuse != null && c >= o.go) L.push(`wybuch za ${Math.max(0, Math.ceil((o.fuse - c) / TRYB.cps))} s`);
    else if (o.pauza != null) L.push(`${r.nowa || 'nowa: ' + r.co} za ${Math.max(0, Math.ceil((o.pauza - c) / TRYB.cps))} s`); } });
const trybFuse = (T, r, k) => Math.round((r.s[0] + (trybDraw(T, 2, k) % 1000) / 1000 * (r.s[1] - r.s[0])) * TRYB.cps);
function trybBoom(W, Q, q) {   // the blast at the holder: a flash, the boom, the shake and a scorch; his car smashed and thrown about, on foot down — nobody dies
  W.blasts.push({ x: q.x, y: q.y, t: 0 }); W.flashes.push({ x: q.x, y: q.y, r: 2.6, a: 1, t: 12 }); W.sfx.push({ type: 'boom' }); W.shake = 10; wstrzas(W, 10, q);
  W.scorch.push({ x: q.x, y: q.y, r: 0.7 }); while (W.scorch.length > 40) W.scorch.shift();
  if (Q.car && !Q.foot) { const V = Q.car; V.dmg = Math.min(0.9, (V.dmg || 0) + 0.45); if (V.state === 'ok') V.state = 'smoke'; V.st.w = 3; V.st.v *= 0.3; }
  else if (Q.foot) { Q.foot.down = 45; Q.hp = Math.max(20, Q.hp - 40); } }
// ---- strefa
TRYB.verb('strefa', { check: (r) => (r.dl >= 4 && Number.isInteger(r.pkt) && r.co >= 1 && typeof r.pusto === 'string' && typeof r.walka === 'string' ? null : 'dl, pkt, co, pusto, walka'),
  start(W, T, r) { const P = T.P, m = P.kind === 'most' ? (P.a + P.b) / 2 : P.hz ? P.x : P.y, h = (P.w || 3) / 2 + 0.3;
    const B = P.kind !== 'most' ? trybBox(P) : P.hz ? [m - r.dl / 2, P.c - h, m + r.dl / 2, P.c + h] : [P.c - h, m - r.dl / 2, P.c + h, m + r.dl / 2];
    T.v.strefa = { B: B.map((v) => Math.round(v * 100) / 100), krol: null, tlok: 0, n: {}, say: -1e9 }; },
  tick(W, T, r) {   // the king: of those in the stretch, the one nearest its middle (alone or not — the rest push him off); a point every r.co s
    const S = T.v.strefa, cx = (S.B[0] + S.B[2]) / 2, cy = (S.B[1] + S.B[3]) / 2; let k = null, kd = 1e9, n = 0;
    for (const id of T.ucz) { const Q = trybLive(W, id); if (!Q) continue; const q = posOf(W, Q); if (!trybIn(S.B, q.x, q.y)) continue; n++;
      const d = Math.hypot(q.x - cx, q.y - cy); if (d < kd - 1e-9) { kd = d; k = id; } }
    if (k !== S.krol && k != null) { event(W, 'door', `JESTEŚ: ${r.nazwa} — utrzymaj się!`, k);
      if (W.cycle - S.say >= 10 * TRYB.cps) { S.say = W.cycle; trybSay(W, T, 'krol', { kto: trybNick(W, k) }); } }   // lanrc: the uncle's „Most w rękach”
    // at most once in 10 s (the playtest: ~25 lines in 28 s while bots and players swapped the crown); the new king's own JESTEŚ every time
    S.krol = k; S.tlok = n;
    if (k != null && (W.cycle - T.go) % Math.round(r.co * TRYB.cps) === 0) { S.n[k] = (S.n[k] || 0) + 1; trybPkt(W, T, k, r.pkt); } },
  seen(W, T, r, P, o) { const S = T.v.strefa, me = posOf(W, P), cx = (S.B[0] + S.B[2]) / 2, cy = (S.B[1] + S.B[3]) / 2;
    const K = S.krol != null && S.krol !== P.id ? trybLive(W, S.krol) : null, in0 = trybIn(S.B, me.x, me.y);
    if (K && in0) { const q = posOf(W, K); o.cel = [q.x, q.y]; return; }   // (in the stretch, someone else nearer its middle: into him)
    o.cel = [cx, cy]; o.stoj = in0 && Math.hypot(me.x - cx, me.y - cy) < 1.2; o.trasa = !in0 && trybAuto(W, P) && Math.hypot(cx - me.x, cy - me.y) > 8 ? trybTrasa(W, T, P, cx, cy) : null; },
  pub(W, T, r, o) { o.krol = T.v.strefa.krol; o.tlok = T.v.strefa.tlok; o.B = T.v.strefa.B; },
  hud(r, o, mine, me, c, L, nick) { if (o.st) return; const pkt = `+${r.pkt} na ${r.co > 1 ? r.co + ' s' : 'sekundę'}`;
    const tlok = o.tlok > 1 ? ` · ${r.walka}` : '';
    L.push(o.krol == null ? r.pusto : o.krol === me ? `${r.nazwa}: TY — ${pkt}${o.tlok > 1 ? ' · spychają cię!' : ''}` : `${r.nazwa}: ${nick(o.krol)}${tlok} — zepchnij go!`); } });
// ---- zbierz, odwroc, skrot (the maze's things: tryb_lowcy.js trybMaze)
function trybItems(P, r) {   // the things along the maze's pavements, every r.odstep b, clear of the hunters' home, the kebabs and the manholes — the same on every machine
  if (TRYBIT.has(P) && TRYBIT.get(P)[0] === r) return TRYBIT.get(P)[1]; const m = trybMaze(P); if (!m) return []; const keep = [...m.home, ...m.kebab, ...m.hole], out = [];
  for (const [a, b] of m.edges) { const A = m.nodes[a], B = m.nodes[b], L = Math.hypot(B.x - A.x, B.y - A.y), n = Math.max(1, Math.floor(L / r.odstep));
    for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, x = A.x + (B.x - A.x) * t, y = A.y + (B.y - A.y) * t;
      if (keep.some((q) => Math.hypot(q.x - x, q.y - y) < 1.1)) continue; out.push([Math.round(x * 100) / 100, Math.round(y * 100) / 100]); } }
  TRYBIT.set(P, [r, out]); return out; }
const TRYBIT = new WeakMap();   // (the things of a place and its rule: once per core)
TRYB.verb('zbierz', { check: (r) => (r.odstep >= 1.5 && Number.isInteger(r.pkt) && typeof r.co === 'string' ? null : 'odstep, pkt, co'),
  start(W, T, r) { T.v.zbierz = { got: trybItems(T.P, r).map(() => 0), n: {} }; },
  tick(W, T, r) { const S = T.v.zbierz, I = trybItems(T.P, r); let left = 0;
    for (const id of T.ucz) { if (T.role[id] === 'szef') continue; const Q = trybLive(W, id); if (!Q || !Q.foot || Q.foot.down > 0) continue; const q = Q.foot;
      for (let i = 0; i < I.length; i++) if (!S.got[i] && Math.abs(I[i][0] - q.x) < TRYBV.item && Math.abs(I[i][1] - q.y) < TRYBV.item) { S.got[i] = 1; S.n[id] = (S.n[id] || 0) + 1;
        trybPkt(W, T, id, r.pkt); if (i % 7 === 0) W.sfx.push({ type: 'coin' }); } }
    for (const g of S.got) if (!g) left++; if (!left && r.koniec === 'wszystkie') trybEnd(W, 'wszystkie'); },
  seen(W, T, r, P, o) { const S = T.v.zbierz, I = trybItems(T.P, r), me = posOf(W, P); let b = -1, bd = 1e9;
    I.forEach((q, i) => { if (S.got[i]) return; const d = Math.hypot(q[0] - me.x, q[1] - me.y); if (d < bd) { bd = d; b = i; } }); if (b >= 0) o.cel = I[b].slice(); },
  pub(W, T, r, o) { const S = T.v.zbierz; o.zb = trybBits(S.got); o.zl = S.got.filter((g) => !g).length; },
  hud(r, o, mine, me, c, L) { if (!o.st) L.push(`${r.co_m || r.co}: zostało ${o.zl}${mine.zb != null ? ` · Twoje ${mine.zb}` : ''}${r.pieszo ? ' · zbierasz pieszo' : ''}`); },
  mine(W, T, r, P, o) { o.zb = T.v.zbierz.n[P.id] || 0; } });
TRYB.verb('odwroc', { check: (r) => (Number.isInteger(r.n) && r.n >= 1 && r.s >= 3 ? null : 'n, s'),
  start(W, T, r) { T.v.odwroc = { got: [], do: 0, kto: null }; },
  tick(W, T, r) { const S = T.v.odwroc, K = trybMaze(T.P).kebab.slice(0, r.n);
    for (const id of T.ucz) { const Q = trybLive(W, id); if (!Q || !Q.foot || T.role[id] === 'szef') continue;   // (the boss of the hunt eats no kebab)
      K.forEach((q, i) => { if (S.got.includes(i) || Math.hypot(q.x - Q.foot.x, q.y - Q.foot.y) > TRYBV.kebab) return; S.got.push(i); S.do = W.cycle + Math.round(r.s * TRYB.cps); S.kto = id;
        trybSay(W, T, 'kebab', { kto: trybNick(W, id), s: r.s }); event(W, 'door', `${r.co.toUpperCase()}! łowcy uciekają ${r.s} s — taranuj ich!`, id); W.sfx.push({ type: 'coin' }); }); } },
  pub(W, T, r, o) { const S = T.v.odwroc; o.kb = S.got.slice(); o.strach = S.do || null; },
  hud(r, o, mine, me, c, L) { if (!o.st && c < o.strach) L.push(`${r.co.toUpperCase()}: łowcy uciekają jeszcze ${Math.ceil((o.strach - c) / TRYB.cps)} s — taranuj ich!`); } });
TRYB.verb('skrot', { check: (r) => (typeof r.co === 'string' ? null : 'co'),
  start(W, T) { T.v.skrot = { t: {}, cool: {} }; },
  tick(W, T) { const S = T.v.skrot, H = trybMaze(T.P).hole; if (H.length < 2) return;
    for (const id of T.ucz) { const Q = trybLive(W, id); if (!Q || !Q.foot || W.cycle < (S.cool[id] || 0)) continue;
      const f = Q.foot, k = H.findIndex((q) => Math.hypot(q.x - f.x, q.y - f.y) < TRYBV.hole);
      if (k < 0) { S.t[id] = 0; continue; } if ((S.t[id] = (S.t[id] || 0) + 1) < TRYBV.holeT) continue; const o = H[1 - k];
      f.x = o.x; f.y = o.y; f.walking = false; S.t[id] = 0; S.cool[id] = W.cycle + TRYBV.holeCool; event(W, 'door', 'skrót kanałem — wychodzisz po drugiej stronie', id); } } });
// ---- dostawa, mnoznik
function trybLeg(W, T, r, id, from, k) {   // participant id's parcel k from `from`: an address r.min–r.max b on (a pavement corner, dry, not shut), its deadline
  const G = paveNet(), Z = W.closed || [], L = G.nodes.filter((N) => { const d = Math.hypot(N.x - from[0], N.y - from[1]); return d >= r.min && d <= r.max
    && !wetRaw(N.x, N.y) && !Z.some((q) => q.t1 > W.cycle && q.box && closeIn(q.box, N.x, N.y, 1)); });
  if (!L.length) return null; const N = L[trybDraw(T, 7, id, k) % L.length], d = Math.hypot(N.x - from[0], N.y - from[1]);
  return { x: Math.round(N.x * 100) / 100, y: Math.round(N.y * 100) / 100, adr: trybStreet(N.x, N.y), dl: W.cycle + Math.round(d / r.tempo) + r.zapas * TRYB.cps, k, d: Math.round(d) }; }
function trybStreet(x, y) { let b = null, bd = 1e9; for (const R of CITYRUNS) { if (!R.o || !R.o.name) continue; const t = Math.max(R.a, Math.min(R.b, R.hz ? x : y));
  const d = R.hz ? Math.hypot(x - t, y - R.c) : Math.hypot(x - R.c, y - t); if (d < bd) { bd = d; b = R.o.name; } } return (b || 'adres bez nazwy').split(',')[0]; }
TRYB.verb('dostawa', { check: (r) => (r.min >= 10 && r.max > r.min && r.r > 0 && r.tempo > 0 && r.zapas >= 0 ? null : 'min, max, r, tempo, zapas'),
  objects: () => [{ def: 'crate', n: 3, place: 'stos', min: 1 }],
  start(W, T, r) { const S = T.v.dostawa = {}; for (const id of T.ucz) { const q = posOf(W, playerById(W, id)); S[id] = { leg: trybLeg(W, T, r, id, [q.x, q.y], 0), seria: 0, n: 0 }; } },
  tick(W, T, r, row) { const M = trybRule(row, 'mnoznik'), c = W.cycle;
    for (const id of T.ucz) { const S = T.v.dostawa[id], Q = trybLive(W, id); if (!S || !S.leg || !Q) continue; const q = posOf(W, Q), L = S.leg;
      if (Math.hypot(q.x - L.x, q.y - L.y) > r.r) continue; const ok = c <= L.dl, m = ok ? (M ? Math.min(M.max, S.seria + 1) : 1) : 0;
      if (ok) { S.seria++; S.n++; trybPkt(W, T, id, m, `doręczone: ${L.adr} — +${m}${m > 1 ? ` (seria ×${m})` : ''}`, L.x, L.y); W.sfx.push({ type: 'coin' }); }
      else { S.seria = 0; event(W, 'door', `spóźniona paczka: ${L.adr} — 0 pkt, seria od nowa`, id); }
      S.leg = trybLeg(W, T, r, id, [L.x, L.y], L.k + 1); } },
  seen(W, T, r, P, o) { const S = T.v.dostawa[P.id]; if (!S || !S.leg) return; const me = posOf(W, P); o.cel = [S.leg.x, S.leg.y];
    if (trybAuto(W, P)) o.trasa = trybTrasa(W, T, P, S.leg.x, S.leg.y); },
  mine(W, T, r, P, o) { const S = T.v.dostawa[P.id]; if (!S || !S.leg) return; o.cel = [S.leg.x, S.leg.y]; o.adr = S.leg.adr; o.dl = S.leg.dl; o.seria = S.seria; o.dn = S.n; },
  hud(r, o, mine, me, c, L, nick, at) { if (o.st || !mine.cel) return; const d = at ? Math.round(Math.hypot(mine.cel[0] - at.x, mine.cel[1] - at.y)) : 0, left = Math.ceil((mine.dl - c) / TRYB.cps);
    const M = TRYB.defs[o.id] ? trybRule(TRYB.defs[o.id], 'mnoznik') : null;   // (the streak's multiplier: its rule's max)
    L.push(`paczka → ${mine.adr} · ${d} bl · ${left >= 0 ? `zostało ${left} s` : 'SPÓŹNIONA'}${M && mine.seria ? ` · seria ×${Math.min(M.max, mine.seria + 1)}` : ''}`); } });
TRYB.verb('mnoznik', { check: (r) => (Number.isInteger(r.max) && r.max >= 2 && r.za === 'seria' ? null : 'max, za') });
