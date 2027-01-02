// @furki rank=1363 core
// @furki export=PROTEST,protestSpot,protestStart,stepProtest,protestPeds,protAt
// @furki switch=PROTEST url=protest default=on z=Z369 d=D1315 v=v271 — PROTEST=0: no protest march with banners nor „last generation” sit-in on the street
// @furki switch=PROTEST — by the market square; the town as v270
// @furki switch=PROTLEZ url=protlez default=on z=Z369 d=D2665 v=v281 — PROTLEZ=0: no third happening — nobody lies across a lane by the market
// @furki switch=PROTLEZ — square for the cars to drive round, shouting at them; the glued ones and the march by turns as v280
// furki — Z369 (Michał 22.12, docs/plan-2212.md: „manifestacje z transparentami i protestujący ostatniej generacji leżący na ulicy, blokujący
// ruch”; zreag v271, D1315–D1317, OWN): the town reacts — two happenings as rows of one table (PROTEST.rows), on the two-way street that passes
// the market square nearest (protestSpot: the board's data, never a fixed point): KLEJ — four of „the last generation” sitting glued across
// both lanes under their banner; MARSZ — a column of eight with banners walking the street's middle there and back, chanting. Both block the
// traffic as any person in the road does (traffic.js: the cars stop before people, honk); a driver waiting long gets out to argue (sometimes he
// kicks one) and goes back to his car (drivers.js 'back'). You can drag a glued one off the road (walk into him: the glue tears his palms — blood
// on the asphalt — and he runs off screaming), run them over, or wait: at their time they get up and walk away, and the traffic moves.
// v283fixC (D3125, feel decision, to Michał's veto; zlimo miasto seed 7: a limousine 654 c in the queue behind the glued ones, ttl 3450): a
// car held by them (the glued ones, the march — not the lying ones, whom the cars drive round) keeps waiting before them as before (its driver
// argues; the horn's ladder turns a long wait round, drvmind.js hornStep), but PROTEST.turn steps after they sat down (the word has spread) their
// stretch of street closes for the routes (closures.js: the cars coming go round it, none is born on it) until they leave.
// A happening is born when somebody comes within PROTEST.near b of the spot and none of its places is in anyone's view (like the town's
// walkers), after PROTEST.first steps and PROTEST.every after the last; KLEJ and MARSZ by turns; it ends at its time, when nobody is left in the
// road, or when nobody is near any more (its people then walk off as passers-by). Its people are walkers with a role (sim.js reroute: knocked
// down, they come back to it) and their own modes (skutki.js PEDMODE: klej, demo, klotnia). State: W.protest (made by the first one — none: no
// field, the golden traces). Draws: h32(RND.PROTEST) only. The network: one shared entry (NETF 'pr') — the happening, its people's numbers.
const PROTEST = { on: !!MAPCAP.city && typeof BRON === 'object' && BRON.on && typeof REAG === 'object' && REAG.on && CITYSW('protest', typeof FURKI_PROTEST !== 'undefined' ? FURKI_PROTEST : true),
  near: 30, first: 23 * 20, every: 23 * 150, wait: 120, argue: 150, turn: 200, off: 1.4, pid0: 7.5e6, chant: 23 * 20,   // turn: D3125
  rows: {
    klej: { n: 4, tryb: 'klej', ttl: 23 * 150, nazwa: 'ostatnie pokolenie', transparent: 'OSTATNIE POKOLENIE — KLIMAT UMIERA', zg: 'Z369', scena: 'protest-klej',
      okrzyk: ['„Nie zejdziemy, dopóki rząd nie zadziała!”', '„Klimat umiera, a ty trąbisz!”', '„Przyklejeni na amen!”'] },
    marsz: { n: 8, tryb: 'demo', ttl: 23 * 100, v: 0.022, len: 12, nazwa: 'manifestacja', transparent: ['PRECZ!', 'DOŚĆ!', 'STOP!', 'WOLNOŚĆ!'], zg: 'Z369', scena: 'protest-marsz',
      okrzyk: ['„Precz z podwyżkami!”', '„Ręce precz od naszych działek!”', '„Chcemy tramwaju, nie obwodnicy!”', '„Złodzieje, złodzieje!”'] },
    lezy: { n: 4, tryb: 'lezy', ttl: 23 * 120, nazwa: 'leżący protest', transparent: 'ZIEMIA PŁONIE — A TY JEDZIESZ?', zg: 'Z369', scena: 'protest-lezy',
      okrzyk: ['„Leżymy, bo planeta umiera!”', '„Objedź nas, jeśli masz sumienie!”', '„Każde auto to gwóźdź do trumny!”'],
      krzyk: ['MORDERCO KLIMATU!', 'OMIJAJ NAS!', 'WYSIĄDŹ Z AUTA!', 'SPALINY ZABIJAJĄ!', 'TY TEŻ MASZ DZIECI?!'], near: 1.7, cd: 46, tell: 230 } },
  kierowca: ['kierowca: „Złaź z jezdni, gówniarzu, do roboty idź!”', 'kierowca: „Ja do pracy jadę, a wy co?!”', 'kierowca: „Zaraz cię odkleję, zobaczysz!”'] };
PROTEST.lez = PROTEST.on && CITYSW('protlez', typeof FURKI_PROTLEZ !== 'undefined' ? FURKI_PROTLEZ : true);   // Z369 (v281n, D2665): the lying ones' row on
// (Michał accepted 31.12, „protestujący ostatniej generacji leżący na ulicy”): four lie across ONE lane of the street under their banner — the
// cars drive round them on the other lane (omijanie.js: a living person lying in the lane — round when the oncoming lane is free, else they
// wait; never over him), and a car passing close gets shouted at (T.yell: a word over the one nearest, drawn by view_protest.js; a scream;
// a line to those near now and then); by turns with the glued ones and the march (protKind)
Object.assign(RND, { PROTEST: 122 });   // (rnd.js: each purpose its own stream)
const protR = (W, ...k) => u01(h32(RND.PROTEST, (W.seed ?? 7) | 0, ...k.map((v) => Math.round(v * 16))));
let PROTSPOT;
function protestSpot() {   // the two-way street nearest the market square, passing it: { ax: 'v'|'h', c — its line, a — the market's place along it, name } | null
  if (PROTSPOT !== undefined) return PROTSPOT; PROTSPOT = null; if (!PROTEST.on || !CITY.market) return null; const m = CITY.market; let best = null;
  for (const [ax, L, c0, a0] of [['v', CITY.v, m.x, m.y], ['h', CITY.h, m.y, m.x]]) for (const r of L) { const o = r[3] || {};
    if (o.cls === 'one' || o.bridge || o.cul || r[1] > a0 - 14 || r[2] < a0 + 14) continue; const d = Math.abs(r[0] - c0); if (d > 14 || (best && d >= best.d)) continue;
    best = { ax, c: r[0], a: a0, d, name: o.name || '' }; }
  return (PROTSPOT = best); }
const protAt = (S, u, along) => (S.ax === 'v' ? [S.c + u, S.a + along] : [S.a + along, S.c + u]);   // (u across the street, along it)
function protPlaces(S, kind, W) {   // where its people are born: KLEJ across both lanes; MARSZ two files at one end of its stretch
  const R = PROTEST.rows[kind]; if (kind === 'klej') return [-1.1, -0.38, 0.38, 1.1].map((u) => protAt(S, u, 0));
  if (kind === 'lezy') { const sd = W && protR(W, (W.protest && W.protest.k) || 0, 6) < 0.5 ? 1 : -1; return [-0.9, -0.3, 0.3, 0.9].map((a) => protAt(S, sd * 0.72, a)); }   // (one lane)
  const dir = W && protR(W, (W.protest && W.protest.k) || 0, 1) < 0.5 ? 1 : -1;   // (the column's head first, its ranks behind it)
  return Array.from({ length: R.n }, (_, i) => protAt(S, (i % 2 ? 0.42 : -0.42), -dir * (R.len + Math.floor(i / 2) * 0.6))); }
function protNearestLot(x, y) { let b = LOTS[0], bd = Infinity;   // (the lot a protester walks off to when it is over)
  for (const l of LOTS) { const d = Math.hypot(Math.max(l.x0 - x, 0, x - l.x1), Math.max(l.y0 - y, 0, y - l.y1)); if (d < bd) { bd = d; b = l; } } return b; }
function protestStart(W, kind) {   // a happening now at the spot (the scenes; stepProtest when its time and place are right) → its state | null
  const S = protestSpot(); if (!S) return null; const R = PROTEST.rows[kind], T = W.protest || (W.protest = { k: 0, on: 0, next: 0 });
  const P = protPlaces(S, kind, W), dir = kind === 'marsz' ? Math.sign(-(P[0][S.ax === 'v' ? 1 : 0] - S.a)) || 1 : 0, pids = [];
  P.forEach(([x, y], i) => { const l = protNearestLot(x, y), pid = PROTEST.pid0 + T.k * 16 + i;
    const p = paceBorn(W, { x, y, h: kind === 'klej' || kind === 'lezy' ? (S.ax === 'v' ? 90 : 0) : (S.ax === 'v' ? (dir > 0 ? 0 : 180) : (dir > 0 ? 90 : 270)), spd: 0.06,
      col: ['p1', 'p2', 'p3', 'p4', 'p5', 'p6'][Math.floor(protR(W, T.k, i, 2) * 6)], mode: R.tryb, lot: l, dir: 1, ci: 0, tx: x, ty: y, timer: 0, cool: 1e9, pid });
    p.role = R.tryb; p.prot = { kind, i, x0: x, y0: y, dir, leg: 0 }; W.peds.push(p); pids.push(pid); });
  Object.assign(T, { on: 1, kind, t0: W.cycle, end: W.cycle + R.ttl, pids, k: T.k + 1, x: S.ax === 'v' ? S.c : S.a, y: S.ax === 'v' ? S.a : S.c });
  if (kind !== 'lezy') protClose(W, T);   // v283fixC (D3125): the street stretch they block closed for the traffic's routes (closures.js)
  event(W, 'hit', kind === 'klej' ? `ostatnie pokolenie przykleja się do jezdni: ${S.name || 'ulica przy rynku'} stoi!` : kind === 'lezy' ? `protestujący kładą się w poprzek pasa: ${S.name || 'ulica przy rynku'} — auta muszą ich objeżdżać`
    : `manifestacja z transparentami idzie środkiem jezdni: ${S.name || 'ulica przy rynku'}`); T.yell = null; return T; }
const protEvLane = (W, edges) => !!W.cityEvents && W.cityEvents.list.some((e) => e.st !== 'done' && Array.isArray(e.to) && e.to.some((q) => q && q.from
  && edges.some((g) => g[0] === q.from[0] && g[1] === q.from[1] && g[2] === q.dir)));   // v283 (D3129): the church's lane of a wedding on — not closed under it
  // (z236 zatoka: a protest on the church's street closed it, the convoy sent to a lane 37 b off never got there in its time)
function protClose(W, T) {   // D3125: the street's stretch between the two junctions either side of the happening closed PROTEST.turn after it began to its end
  // (closures.js: the routes go round it, no car is born on it) — when closing it strands no junction (closeKeeps); else as before
  if (!MAPCAP.city || typeof closeAdd !== 'function' || !CITYNET) return; const S = protestSpot(), hz = S.ax !== 'v', u = hz ? T.x : T.y, c = hz ? T.y : T.x;
  let P0 = null, P1 = null; for (const N of CITYNET.junctions) { if (Math.abs((hz ? N.y : N.x) - c) > 0.01) continue; const t = hz ? N.x : N.y;   // (the junctions on
    if (t < u && (!P0 || t > (hz ? P0.x : P0.y))) P0 = N; if (t > u && (!P1 || t < (hz ? P1.x : P1.y))) P1 = N; }   // its street either side of it)
  if (!P0 || !P1) return; const edges = [];   // (the stretch's directed edges as closeStretches gives them: the junction left, its way)
  for (const [p, q] of [[P0, P1], [P1, P0]]) { const e = nbrs(p.i, p.j).find((r) => r[0] === q.i && r[1] === q.j); if (e) edges.push([p.i, p.j, e[2]]); }
  if (!edges.length || !closeKeeps(edges) || protEvLane(W, edges)) return; const Rn = CITYRUNS.find((Q) => Q.hz === hz && Math.abs(Q.c - c) < 0.01 && u >= Q.a && u <= Q.b);
  const w = Rn ? Rn.w / 2 : 1.5, a = (hz ? P0.x : P0.y) + TRAFFIC.box, b = (hz ? P1.x : P1.y) - TRAFFIC.box;
  closeAdd(W, 'prot' + T.k, edges, hz ? [a, c - w, b, c + w] : [c - w, a, c + w, b], PROTEST.rows[T.kind].nazwa, W.cycle + PROTEST.turn, T.end); }
const protestPeds = (W) => (W.protest && W.protest.on ? W.peds.filter((p) => p.prot && W.protest.pids.includes(p.pid)) : []);
function protEnd(W, why) {   // the happening over: its people walk off as passers-by (the glue's solvent, the march's end)
  const T = W.protest; for (const p of protestPeds(W)) { p.prot = null; p.role = null; if (!['dead', 'gone', 'carried', 'down', 'burning', 'czolga', 'porazony'].includes(p.mode)) reroute(p); }
  T.on = 0; T.next = W.cycle + PROTEST.every; T.why = why; const Z = typeof closeOf === 'function' ? closeOf(W, 'prot' + T.k) : null; if (Z) Z.t1 = W.cycle;   // (D3125)
  if (why === 'czas') event(W, 'door', T.kind === 'klej' ? 'ostatnie pokolenie rozkleja się i schodzi z jezdni — ruch rusza' : T.kind === 'lezy' ? 'leżący wstają, zwijają transparent i schodzą z jezdni'
    : 'manifestacja się rozchodzi — ruch rusza'); }
PEDMODE.klej = (W, p) => { p.walking = false; return true; };   // glued: sits where he is
PEDMODE.lezy = (W, p) => { p.walking = false; return true; };   // Z369 (D2665): lies across the lane where he is
const protKind = (k) => (PROTEST.lez ? ['klej', 'marsz', 'lezy'][k % 3] : k % 2 ? 'marsz' : 'klej');   // (the happenings by turns)
if (PROTEST.lez && typeof OMIJ === 'object') OMIJ.lie.add('lezy');   // (omijanie.js: a living person lying in the lane — the cars go round, never over)
PEDMODE.demo = (W, p) => {   // marching the street's middle: to the stretch's far end and back, at the column's pace
  const S = protestSpot(), q = p.prot; if (!S || !q) { p.role = null; reroute(p); return true; } const R = PROTEST.rows.marsz, r = Math.floor(q.i / 2), nr = R.n / 2;
  const along = q.leg ? -q.dir * (R.len - (nr - 1 - r) * 0.6) : q.dir * (R.len - r * 0.6);   // (there with its head first; back — the last rank leads)
  const [tx, ty] = protAt(S, q.i % 2 ? 0.42 : -0.42, along); p.walking = true;
  if (Math.hypot(tx - p.x, ty - p.y) < 0.05) { if (!q.leg) q.leg = 1; else p.walking = false; return true; } runTo(p, tx, ty, R.v); return true; };
PEDMODE.klotnia = (W, p) => {   // a driver who waited too long: up to the nearest protester, shouts (sometimes a kick), then back to his car
  const L = protestPeds(W).filter((q) => q.mode !== 'dead'), q = L.sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
  if (!q || --p.timer <= 0) { request(W, p, 'back'); return true; } const d = Math.hypot(q.x - p.x, q.y - p.y);
  if (d > 0.32) { runTo(p, q.x, q.y, 0.045); p.walking = true; return true; } p.walking = false;
  if (p.timer === Math.round(PROTEST.argue / 2) && protR(W, p.x, p.y, W.cycle, 3) < 0.4) { request(W, q, 'down'); q.timer = 40; W.sfx.push({ type: 'knock', x: q.x, y: q.y });
    event(W, 'hit', 'kierowca kopie przyklejonego — reszta wrzeszczy'); }
  return true; };
if (PROTEST.on) Object.assign(MODECLASS, { klej: 1, demo: 0, klotnia: 2, lezy: 1 });
function protDrag(W, p, S) {   // a player on foot walking into a glued one drags him along — off the road he runs, screaming
  for (const Q of W.players) { const f = Q.foot; if (!f || Q.dead || !f.walking || f.hop) continue; const dx = p.x - f.x, dy = p.y - f.y, d = Math.hypot(dx, dy), a = f.heading * D2R;
    if (d > 0.26 || dx * Math.sin(a) + dy * Math.cos(a) <= 0) continue; p.x += Math.sin(a) * WALK * 0.9; p.y += Math.cos(a) * WALK * 0.9;
    if (!p.prot.torn) { p.prot.torn = 1; W.splats.push({ x: p.prot.x0, y: p.prot.y0, r: 0.06, col: 'rgba(150,18,16,0.85)' }); if (W.splats.length > 60) W.splats.shift();
      W.sfx.push({ type: 'scream', x: p.x, y: p.y }); event(W, 'hit', 'odrywasz go od asfaltu — skóra z dłoni zostaje na jezdni!', Q.id); }
    if (Math.hypot(p.x - p.prot.x0, p.y - p.prot.y0) > PROTEST.off) { p.prot = null; p.role = null; request(W, p, 'panic'); p.timer = 90; p.from = [f.x, f.y]; }
    return; } }
function stepProtest(W, ps) {   // reakcja.js stepReag: a happening born, kept, ended; the drivers who waited too long; the dragging; the chants
  if (!PROTEST.on) return; const S = protestSpot(); if (!S) return; const T = W.protest, [sx, sy] = protAt(S, 0, 0), dn = Math.min(Infinity, ...ps.map((p) => Math.hypot(p.x - sx, p.y - sy)));
  if (!T || !T.on) { if (W.cycle < ((T && T.next) || PROTEST.first) || dn > PROTEST.near) return; const kind = protKind((T && T.k) || 0);
    if (protPlaces(S, kind, W).every(([x, y]) => NEAR.out(W, x, y, 1))) protestStart(W, kind); return; }
  const L = protestPeds(W), up = L.filter((p) => p.prot && !['dead', 'gone', 'carried'].includes(p.mode));
  if (W.cycle >= T.end || !up.length || dn > 2 * PROTEST.near) { protEnd(W, W.cycle >= T.end ? 'czas' : up.length ? 'daleko' : 'pusto'); return; }
  if (T.kind === 'klej') for (let j$0 = 0, A$0 = up; j$0 < A$0.length; j$0++) { const p = A$0[j$0]; if (p.mode === 'klej') protDrag(W, p, S); }
  if (T.kind === 'lezy') protYell(W, T, up);
  for (let j$0 = 0, A$0 = W.veh; j$0 < A$0.length; j$0++) { const V = A$0[j$0];
    if (!V.ai || Math.abs(V.st.v) > 0.01 || V.prOut || Math.hypot(V.st.x - T.x, V.st.y - T.y) > (T.kind === 'klej' ? 4 : PROTEST.rows.marsz.len + 3)) continue;
    if (!up.some((p) => Math.hypot(p.x - V.st.x, p.y - V.st.y) < V.t.L / 2 + 1.6)) continue;   // (stopped with one of them before it)
    V.prW = (V.prW || 0) + 1; if (V.prW < PROTEST.wait || V.t.bus || V.t.police || V.cop) continue; V.prOut = 1; const d = driverOut(W, V, 'klotnia'); d.timer = PROTEST.argue;
    event(W, 'hit', PROTEST.kierowca[Math.floor(protR(W, V.uid ?? W.veh.indexOf(V), W.cycle, 4) * PROTEST.kierowca.length)]); }   // (v272: a service unit — SUKA, an ambulance — has no uid)
  if ((W.cycle - T.t0) % PROTEST.chant === 0 && dn < 14) { const R = PROTEST.rows[T.kind]; event(W, 'hit', `${R.nazwa}: ${R.okrzyk[Math.floor(protR(W, T.k, W.cycle, 5) * R.okrzyk.length)]}`);
    W.sfx.push({ type: 'scream', x: sx, y: sy }); } }
function protYell(W, T, up) {   // Z369 (D2665): a car passing close to the lying ones (moving, within the row's near b) — the nearest shouts at it
  const R = PROTEST.rows.lezy; if (T.yell && W.cycle - T.yell.c < R.cd) return;
  for (const V of W.veh) { if (Math.abs(V.st.v) < 0.02 || V.t.boat || Math.abs(V.st.x - T.x) > 4 || Math.abs(V.st.y - T.y) > 4) continue; let b = null, bd = R.near;
    for (const p of up) { if (p.mode !== 'lezy') continue; const d = Math.hypot(p.x - V.st.x, p.y - V.st.y); if (d < bd) { bd = d; b = p; } } if (!b) continue;
    const n = Math.floor(protR(W, T.k, W.cycle, 7) * R.krzyk.length); T.yell = { c: W.cycle, pid: b.pid, n }; W.sfx.push({ type: 'scream', x: b.x, y: b.y });
    if (W.cycle - (T.told ?? -1e9) >= R.tell) { T.told = W.cycle; for (const P of W.players) { if (P.dead) continue; const q = posOf(W, P);
      if (Math.hypot(q.x - b.x, q.y - b.y) < 14) event(W, 'hit', `leżący wrzeszczy na objeżdżające auto: „${R.krzyk[n]}”`, P.id); } }
    return; } }
NETF.add({ key: 'pr', at: 'shared', on: (W) => !!W.protest,   // D1317: the happening — on, its kind, its times, its people's numbers (the banners: view_protest.js)
  of: (W) => { const T = W.protest, o = [T.on | 0, T.kind || '', T.t0 | 0, T.end | 0, T.pids || [], T.k | 0, +(T.x || 0).toFixed(2), +(T.y || 0).toFixed(2)];
    if (T.yell) o.push([T.yell.c | 0, T.yell.pid, T.yell.n | 0]); return o; },   // (D2665: the lying ones' shout, while there is one)
  apply: (W, d) => { if (!Array.isArray(d) || d.length < 8) return; const T = W.protest || (W.protest = { k: 0, on: 0, next: 0 });
    Object.assign(T, { on: d[0] | 0, kind: String(d[1] || ''), t0: d[2] | 0, end: d[3] | 0, pids: Array.isArray(d[4]) ? d[4].map(Number) : [], k: d[5] | 0, x: +d[6] || 0, y: +d[7] || 0 });
    T.yell = Array.isArray(d[8]) ? { c: d[8][0] | 0, pid: +d[8][1], n: d[8][2] | 0 } : null; } });
