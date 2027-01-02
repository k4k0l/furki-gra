// @furki rank=1069 core
// @furki export=GANG,gangKrzywda,gangDzielnica,gangStart,stepGang,gangSeen,gangAuto,gangPub,gangApply
// @furki switch=GANG url=gang default=on z=Z418 d=D1397 v=v271 — GANG=0: no district remembers its own — the tracksuits you killed are only
// @furki switch=GANG — people, nobody comes for you (a world with no such killing has no W.gang: the traces as without it)
// @furki phase=stepGang | F8 policja | miasto | P9 (zpamiec, D1397): rewanż ekipy z dzielnicy — koniec, odjazd i zniknięcie jej ludzi (W.gang)
// furki — P9 „Miasto pamięta: gang z dzielnicy się rewanżuje” (docs/plan-2212.md, Michał 22.12 01:17 „Przyjmuję też wszystkie twoje pomysły!”;
// zpamiec, D1397, OWN). Not a game for small children (Michał 19.12): kill the boys in tracksuits on their own block and they come back for you.
// Who belongs: the sporty walkers (peds_pace.js paceK 'sporty' — the tracksuits) of a district of the town (CITY.areas, not the fields, the
// woods, a farm). The memory table (W.gang.m[district][player]: n — how many of them he killed, c — the last, rew — how many were paid back),
// written in the step by collide.js kill (gangKrzywda). The revenge: GANG.prog of them unpaid, GANG.po after the last — the town's director
// (the game master's automat, gangAuto from mg_auto.js, as the uncle's bounty: the tape's op gang.rewanz by 'auto') sends GANG.ludzi of the
// district's boys in their own cars, seated out of every frame GANG.r b away (as list_gonczy.js's hunters: bots of the bots' stack, their
// only foe him — bot_percept.js, driven at him by gangSeen). The end: he dies (paid back — the district's count settled), he is busted, all
// of them dead (he won — the badge), GANG.czas over (they give up); then they drive away and go out of every human's sight. One at a time;
// never while a wanted list (list_gonczy.js) or a mode's match is on. Its network copy: the frame's 'gg' (who, where from, till when).
const GANG = { on: CITYSW('gang', typeof FURKI_GANG !== 'undefined' ? FURKI_GANG : true), prog: 2, po: 20 * 23, czas: 120 * 23, ludzi: 2, bot0: 51, r: [18, 32],
  odstep: 120 * 23, odjazd: 30 * 23, daleko: 22, piesz: 14, blisko: 6, uid: 3.9e6, lvlBot: 3, kolor: '#2b3a9e', bron: { pistol: 40, mg: 60 },
  imiona: ['Seba', 'Dżastin', 'Mati', 'Kamil'], kinds: ['las', 'pole', 'gospodarstwo'], rows: {}, krzywdy: [] };   // (po, czas, odstep, odjazd: steps; r, daleko, piesz, blisko: b)
// v281l (Z514, D2610): the revenge as a ROW — GANG itself is the district's row; another module adds its own to GANG.rows (zemsta.js: the family's)
// with its men, names, colour, guns, by car or on foot, its words and its own memory (row.moze / row.ile / row.koniec); GANG.krzywdy — the other
// rows' ears on a kill (collide.js kill → gangKrzywda). A revenge of a row is one of W.gang.on as ever: one at a time, whoever's row it is.
const gangRow = (L) => (L && L.row && GANG.rows[L.row]) || GANG;
Object.assign(RND, { GANG: 116 });   // (rnd.js: each purpose its own stream)
function gangDzielnica(x, y) {   // the district a tracksuit belongs to (its name) — null: the fields, the woods, a farm, no town
  if (!MAPCAP.city) return null; const A = (CITY.areas || []).find((Q) => x >= Q.x0 && x < Q.x1 && y >= Q.y0 && y < Q.y1);
  return A && !A.rural && !GANG.kinds.includes(A.kind) ? A.name : null; }
function gangKrzywda(W, p, Q) {   // collide.js kill: player Q killed person p — one of a district's boys? into the memory table
  for (const f of GANG.krzywdy) f(W, p, Q);   // (v281l: the other rows' memories — each checks its own switch)
  if (!GANG.on || !Q || Q.bot || !p || p.cop || p.paceK !== 'sporty') return; const d = gangDzielnica(p.x, p.y); if (!d) return;
  const G = W.gang || (W.gang = { m: {}, on: null, n: 0, cE: null, log: [] }), m = G.m[d] || (G.m[d] = {}), r = m[Q.id] || (m[Q.id] = { n: 0, c: 0, rew: 0 });
  r.n++; r.c = W.cycle; G.log.push({ k: 'krzywda', d, kto: Q.id, c: W.cycle, x: p.x, y: p.y }); if (G.log.length > 24) G.log.shift(); }
const gangLive = (W) => (W.gang && W.gang.on && W.gang.on.st === 'on' ? W.gang.on : null);
function gangSpot(W, P, k, n, r = GANG.r) {   // a junction r b from P (the row's), out of every frame, free of cars — by a hash (no draw)
  const q = posOf(W, P), L = [...CITYNET.nodes.values()].filter((N) => { const d = Math.hypot(N.x - q.x, N.y - q.y); return !N.dead && d >= r[0] && d <= r[1]
    && !inWater(N.x, N.y) && NEAR.out(W, N.x, N.y, 2) && !W.veh.some((V) => Math.abs(V.st.x - N.x) < 1.2 && Math.abs(V.st.y - N.y) < 1.2); });
  if (!L.length) return null; const key = (N) => h32(RND.GANG, W.seed | 0, n, k, Math.round(N.x * 10) * 100003 + Math.round(N.y * 10));
  L.sort((a, b) => key(a) - key(b) || a.x - b.x || a.y - b.y); const N = L[0]; return [N.x, N.y, Math.atan2(q.x - N.x, q.y - N.y) / D2R]; }
function gangStart(W, pid, d, R = GANG) {   // the district's boys (R: another row's men) come for player pid → null or why (refused: nothing made)
  if (R === GANG ? !GANG.on : !R.on()) return 'gang wyłączony'; if (!MAPCAP.city || typeof CITYNET === 'undefined') return 'brak miasta na tej planszy'; const P = playerById(W, pid);
  if (!P || P.bot || P.dead > 0 || P.busted > 0) return 'nie ma takiego gracza'; if (gangLive(W)) return 'już trwa rewanż';
  if (typeof lgLive === 'function' && lgLive(W)) return 'trwa list gończy'; if (W.tryb && W.tryb.st === 'on') return 'trwa tryb';
  const own = R !== GANG, why0 = own ? R.moze(W, pid) : null; if (why0) return why0;   // (v281l: a row's own memory says if anyone holds a grudge)
  const G = W.gang || (W.gang = { m: {}, on: null, n: 0, cE: null, log: [] }), r = G.m[d] && G.m[d][pid]; if (!own && (!r || r.n - r.rew < 1)) return 'nikt z tej dzielnicy nie ma żalu';
  const n = ++G.n, q = posOf(W, P), ile = own ? R.ile(W, pid) : r.n - r.rew, ludzi = own ? R.ludzi(W, n) : GANG.ludzi, pie = own && R.pieszo(W, n);
  G.on = { n, st: 'on', kto: pid, d, c0: W.cycle, c1: W.cycle + (own ? R.czas : GANG.czas), low: [], why: null, cE: null, tr: {}, ile, ...(own ? { row: R.id, pie } : {}) };
  for (let k = 0; k < ludzi; k++) { let s = gangSpot(W, P, k, n, pie ? R.rPieszo : own ? R.r : GANG.r), foot = pie;
    if (!s && pie) { s = gangSpot(W, P, k, n, R.r); foot = false; }   // (no corner near enough out of every frame: this one comes by car)
    if (!s) continue; const id = GANG.bot0 + k; if (W.players.some((X) => X.id === id)) continue;
    const [x, y, h] = s, b = botSeat(W, id, x, y, h, GANG.lvlBot, BOT_CHARS[(k + 2) % BOT_CHARS.length].name), Q = playerById(W, id); b.gang = n;
    if (P.car && !P.foot) b.K.car[P.id] = { c: W.cycle };
    const im = own ? R.imie(k, n) : GANG.imiona[(n + k) % GANG.imiona.length], kol = own ? R.kolor : GANG.kolor, B = own ? R.bron : GANG.bron;
    Q.name = `${im} · ${d} [BOT]`; Q.col = kol; Q.gangCel = pid; Q.inv = { pistol: B.pistol, mg: k ? B.mg : 0, rocket: 0, flame: 0 };
    Q.weapon = k && B.mg ? 'mg' : 'pistol'; Q.wanted = 0; if (own) Q.gangRow = R.id;
    if (!foot) { const V = { id: 'B', t: VT.B, st: { v: 0, heading: h, phi: h, delta: 0, yaw: 0, spin: 0, x, y, w: 0 }, dmg: 0, state: 'ok', uid: GANG.uid + n * 8 + k, gang: n, paint: kol };
      W.veh.push(V); Q.foot = null; Q.car = V; } G.on.low.push(id); }
  if (own && !G.on.low.length) { G.on = null; G.n--; return 'nie ma skąd przyjechać'; }   // (v281l: a row's revenge with nobody seated is not started)
  G.log.push({ k: 'rewanz', d, kto: pid, c: W.cycle, x: q.x, y: q.y, ...(own ? { row: R.id } : {}) }); if (G.log.length > 24) G.log.shift();
  event(W, 'door', own ? R.tekst.start(G.on) : `Chłopaki z dzielnicy ${d} jadą po Ciebie — za ${G.on.ile === 1 ? 'kolegę' : G.on.ile + ' kolegów'}. Dwa auta, dresy, kije i nie tylko.`, pid);
  W.sfx.push({ type: own ? R.sfx : 'siren', to: pid }); return null; }
function gangEnd(W, why) {   // the end: paid back (his death), busted, beaten (all of them dead), given up; then they drive away
  const L = W.gang.on, G = W.gang, P = playerById(W, L.kto); L.st = 'koniec'; L.why = why; L.cE = W.cycle; G.cE = W.cycle; const r = G.m[L.d] && G.m[L.d][L.kto];
  if (why === 'wyrownane' && r) r.rew = r.n; if (why === 'pokonani' && r) r.rew = r.n;   // (beaten: the district lets it go — until the next of its boys)
  const R = gangRow(L); if (R !== GANG) { R.koniec(W, L, why); const t = R.tekst[why]; if (t && P) event(W, why === 'pokonani' ? 'pick' : 'door', t(L), P.id);
    G.log.push({ k: 'koniec', d: L.d, kto: L.kto, c: W.cycle, jak: why, row: R.id }); if (G.log.length > 24) G.log.shift(); return; }
  const t = { wyrownane: `Chłopaki z dzielnicy ${L.d} wyrównali rachunki. Następnym razem omijaj ich blok.`, zatrzymany: `Policja zgarnęła Cię, zanim chłopaki z dzielnicy ${L.d} zdążyli`,
    pokonani: `Rozjechałeś całą ekipę z dzielnicy ${L.d}. Na ich bloku mówią o Tobie z szacunkiem i strachem.`, odpuscili: `Chłopaki z dzielnicy ${L.d} odpuścili — na razie`,
    wyszedl: '' }[why];
  if (t && P) event(W, why === 'pokonani' ? 'pick' : 'door', t, P.id); G.log.push({ k: 'koniec', d: L.d, kto: L.kto, c: W.cycle, jak: why }); if (G.log.length > 24) G.log.shift(); }
function stepGang(W) {   // sim.js tick, after the police: the revenge's end, its boys' doors, their leaving
  const G = W.gang, L = G && G.on; if (!GANG.on || !L || L.done) return; const on = L.st === 'on', P = playerById(W, L.kto), go = [];
  if (on) { const alive = L.low.filter((id) => { const Q = playerById(W, id); return Q && !(Q.dead > 0); });
    if (!P || !W.players.includes(P)) gangEnd(W, 'wyszedl'); else if (P.dead > 0) gangEnd(W, 'wyrownane'); else if (P.busted > 0) gangEnd(W, 'zatrzymany');
    else if (L.low.length && !alive.length) gangEnd(W, 'pokonani'); else if (W.cycle >= L.c1 || !L.low.length) gangEnd(W, 'odpuscili'); }
  const live = L.st === 'on';
  for (const id of L.low) { const Q = playerById(W, id); if (!Q) { go.push(id); continue; } const me = posOf(W, Q);
    if (Q.dead > 0) { if (Q.dead < 20) go.push(id); continue; }
    if (live && P && P.car && !P.foot) { const b = (W.bots || []).find((o) => o.id === id); if (b && b.K) b.K.car[P.id] = { c: W.cycle }; }
    if (live && P && Q.car && !Q.foot && !Q.entering) { const t = posOf(W, P), d = Math.hypot(t.x - me.x, t.y - me.y), stoi = Q.car.st.v < 0.03 && (P.foot || P.car.st.v < 0.03);
      Q.gangStoj = stoi && d < 3 ? (Q.gangStoj | 0) + 1 : 0; if ((P.foot && d < GANG.blisko && Q.car.st.v < 0.05) || Q.gangStoj > 46) { Q.gangStoj = 0; door(W, Q); } }
    if (!live) { const far = W.players.filter((H) => !H.bot).every((H) => { const h = posOf(W, H); return Math.hypot(h.x - me.x, h.y - me.y) > GANG.daleko; });
      if (far || W.cycle - L.cE > GANG.odjazd) go.push(id); } }
  for (const id of go) { const Q = playerById(W, id), V = Q && Q.car && Q.car.gang === L.n ? Q.car : null; if (Q) removePlayer(W, id);
    if (W.bots) { W.bots = W.bots.filter((b) => b.id !== id); if (!W.bots.length) delete W.bots; } if (V && !W.players.some((H) => H.car === V)) vehRemove(W, V, 'home');
    L.low = L.low.filter((q) => q !== id); }
  if (!live && !L.low.length) L.done = true; }
function gangSeen(W, P) {   // bot_percept.js: what a district's boy is told (as list_gonczy.js lgSeen) — null: his own brain (on foot by him: the fight)
  const L = W.gang && W.gang.on; if (!L || P.gangCel == null || !L.low.includes(P.id)) return null; const me = posOf(W, P), o = { cel: null, od: null, trasa: null, stoj: false };
  const S = L.tr, route = (x, y) => { const r = S[P.id]; if (r && W.cycle - r[0] < 46 && Math.hypot(r[1] - x, r[2] - y) < 2) return r[3];
    const R = trybRoute(me.x, me.y, x, y); S[P.id] = [W.cycle, x, y, R]; return R; };
  const T = playerById(W, L.kto), t = T ? posOf(W, T) : me;
  if (L.st !== 'on') { const d = Math.hypot(me.x - t.x, me.y - t.y) || 1; o.cel = [me.x + (me.x - t.x) / d * 30, me.y + (me.y - t.y) / d * 30];
    if (P.car && !P.foot) o.trasa = route(o.cel[0], o.cel[1]); return o; }
  if (!T) return o; const d = Math.hypot(t.x - me.x, t.y - me.y); if (P.foot) return d > GANG.piesz ? { ...o, cel: [t.x, t.y] } : null;
  const ahead = T.car && !T.foot ? 1.5 : 0, h = T.car && !T.foot ? T.car.st.heading * D2R : 0;
  o.cel = [t.x + Math.sin(h) * ahead, t.y + Math.cos(h) * ahead]; if (d > 8) o.trasa = route(t.x, t.y); return o; }
function gangAuto(W, A, play) {   // mg_auto.js mgAutoStep (the host, between steps): a district with unpaid boys and the quiet after — the tape's gang.rewanz by 'auto'
  const G = W.gang; if (!GANG.on || !G || gangLive(W) || (G.cE != null && W.cycle - G.cE < GANG.odstep)) return;
  if ((typeof lgLive === 'function' && lgLive(W)) || (W.tryb && W.tryb.st === 'on')) return;
  for (const P of W.players) { if (P.bot || P.dead > 0 || P.busted > 0) continue;
    for (const d of Object.keys(G.m)) { const r = G.m[d][P.id]; if (!r || r.n - r.rew < GANG.prog || W.cycle - r.c < GANG.po) continue;
      const i = (CITY.areas || []).findIndex((Q) => Q.name === d); if (i >= 0) { play('gang.rewanz', { dla: P.id, d: i }); return; } } } }
const gangPub = (W) => { const L = W.gang && W.gang.on; return L && !L.done ? [L.n, L.st === 'on' ? 0 : 1, L.kto, L.d, L.c1, L.why || '', L.low.slice(), ...(L.row ? [L.row] : [])] : null; };
function gangApply(W, d) { if (!Array.isArray(d) || !d[0]) { if (W.gang && W.gang.guest) W.gang = null; return; }
  W.gang = { guest: true, m: {}, n: d[0], log: [], on: { n: d[0], st: d[1] ? 'koniec' : 'on', kto: d[2], d: d[3], c1: d[4], why: d[5] || null, low: d[6] || [], tr: {}, ...(typeof d[7] === 'string' && GANG.rows[d[7]] ? { row: d[7] } : {}) } }; }
NETF.add({ key: 'gg', of: (W) => gangPub(W), sig: (out) => (out ? JSON.stringify(out) : ''), send: (out) => out || [0], apply: gangApply });
onPlayerGone((W, id) => { if (!W.gang) return; for (const d of Object.keys(W.gang.m)) delete W.gang.m[d][id]; if (W.gang.on && W.gang.on.tr) delete W.gang.on.tr[id]; });   // (Z231)
Object.assign(OPS, {
  'gang.rewanz': { args: { dla: ['player', false], d: ['int', 0, 99] }, role: MG.who, cost: 0, cool: 23,
    show: (W, a) => `rewanż dzielnicy ${((CITY.areas || [])[a.d] || {}).name || a.d}`,
    check: (W, a) => (!GANG.on ? 'gang wyłączony' : gangLive(W) ? 'już trwa rewanż' : !(CITY.areas || [])[a.d] ? 'nie ma takiej dzielnicy' : null),
    run: (W, a) => gangStart(W, a.dla, CITY.areas[a.d].name) } });
