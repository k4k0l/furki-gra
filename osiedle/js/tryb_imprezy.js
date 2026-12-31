// @furki rank=914 core
// @furki export=TRYBIMP,trybKury,trybKurs
// furki — M6 the rest of P1 „tryby imprezowe dla znajomych” (docs/plan-2212.md, Michał 22.12 01:34 „zgadzam się na wszystkie”: derby na parkingu
// centrum handlowego — „Destruction Derby z Twoich wcześniejszych życzeń”, wyścig taksówkarzy, łapanie kur; plan-mechaniki §3 M6; zsz1, D742, OWN).
// Three ROWS of the modes' table (tryb.js TRYB.def, after tryb_rows.js's — the network's index: append only), three new sources of places and
// four new verbs (tryb.js TRYB.source, TRYB.verb — the frame does the rest: the start from the tape, the menu TRYBY, the console /tryb, the
// map's marker, the game master, the bots, the table, „jeszcze raz”, the tidying):
//   derby     — „Derby na parkingu Galerii”: in cars on the mall's car park (a board's big place with its car park, miejsce.js MIEJSCA — the
//               zatoka's Galeria Zatoka); every ram of another participant's car at r.moc b/c or more is a point for the one who drove into it
//               (his speed towards the other the larger), the same pair again after r.cool s; nobody's car blows up (tryb.js trybArmour);
//   taksowki  — „Wyścig taksówkarzy”: everyone in a taxi (verb `taksowki`: the mode's cars look like taxis) from a rank by the start; fares wait on the
//               pavements (verb `kurs`): stop by one (≤ r.r b, under r.stoj b/c) — he gets in; drive him to his address and stop — a point (+1
//               more when on time); the first to a waiting fare takes him, a new one waits elsewhere;
//   kury      — „Łapanie kur”: on foot in the farm's yard (the village's, animals.js ZOOMAP): r.n hens of the mode run from whoever comes near
//               (within r.strach b), round the yard, tired after a dash; touch one — yours (+1); all caught — the end.
// Draws: h32(RND.TRYB) only (tryb.js trybDraw). Drawn: view_tryb_imprezy.js (the hens, the waiting fares, your fare's address).
const TRYBIMP = { derbyR: 0.12, kuraR: 0.22, kurV: 0.052, kurPaus: 10, kurBieg: 30 };
const trybSqr = (x) => Math.round(x * 100) / 100;
// ---- the places
TRYB.source('parking', { places() {   // a board's big places with a car park (the mall's): its box, its middle
  const S = trybStart0(); return (typeof MIEJSCA === 'object' ? MIEJSCA : []).filter((M) => M.parking).map((M) => { const [x0, x1, y0, y1] = M.parking;
    return { kind: 'parking', x: (x0 + x1) / 2, y: (y0 + y1) / 2, box: [x0, y0, x1, y1], name: 'parking: ' + (M.nazwa || M.T.nazwa), d: Math.hypot((x0 + x1) / 2 - S.x, (y0 + y1) / 2 - S.y) }; })
    .sort((a, b) => a.d - b.d); },
spots(P, n) {   // round the car park's edge, facing its middle
  const [x0, y0, x1, y1] = P.box, m = 1.2, L = [[x0 + m, y0 + m], [x1 - m, y1 - m], [x1 - m, y0 + m], [x0 + m, y1 - m], [(x0 + x1) / 2, y0 + m], [(x0 + x1) / 2, y1 - m],
    [x0 + m, (y0 + y1) / 2], [x1 - m, (y0 + y1) / 2]];
  return L.slice(0, n).map(([x, y]) => [x, y, Math.atan2(P.x - x, P.y - y) / D2R]); } });
TRYB.source('postoj', { places() {   // the taxis' rank of the race: up the start's street (as the couriers' base: never the spot where you appear)
  const B = TRYB.src.baza.places()[0]; return B ? [{ ...B, kind: 'postoj', name: 'postój taksówek, ' + trybAreaName(B.x, B.y) }] : []; },
spots: (P, n) => TRYB.src.baza.spots(P, n) });
TRYB.source('podworko', { places() {   // the farm's yard (the village's animals' data): its box, its middle
  const Z = typeof ZOOMAP === 'object' && ZOOMAP ? ZOOMAP.yards.filter((Y) => Y.farm) : [];
  return Z.map((Y) => ({ kind: 'podworko', x: (Y.x0 + Y.x1) / 2, y: (Y.y0 + Y.y1) / 2, box: [Y.x0, Y.y0, Y.x1, Y.y1], name: 'podwórko gospodarstwa' })); },
spots(P, n) { const [x0, y0, x1, y1] = P.box, m = 0.5, L = [[x0 + m, y0 + m], [x1 - m, y1 - m], [x1 - m, y0 + m], [x0 + m, y1 - m]];
  return L.slice(0, n).map(([x, y]) => [x, y, Math.atan2(P.x - x, P.y - y) / D2R]); } });
VENUE.put.obwod = function (W, R, P, o) {   // o.n things spread round the place's box edge (inset 0.3 b), each on free ground — the derby's cones, the yard's crates
  const [x0, y0, x1, y1] = trybBox(P, -0.3), L = 2 * (x1 - x0) + 2 * (y1 - y0), out = [];
  for (let k = 0; k < o.n * 3 && out.length < o.n; k++) { let u = ((k * 0.618034) % 1) * L; const pt = u < x1 - x0 ? [x0 + u, y0] : (u -= x1 - x0) < y1 - y0 ? [x1, y0 + u]
    : (u -= y1 - y0) < x1 - x0 ? [x1 - u, y1] : [x0, y1 - (u - (x1 - x0))]; if (venueFree(W, pt[0], pt[1], 0.25)) out.push([pt[0], pt[1], 0]); }
  return out; };
// ---- derby
TRYB.verb('derby', { check: (r) => (r.moc > 0 && Number.isInteger(r.pkt) && r.cool > 0 ? null : 'moc, pkt, cool'), objects: () => [{ def: 'cone', n: 12, place: 'obwod', min: 4 }],
  start(W, T) { T.v.derby = { n: {}, cool: {} }; },
  tick(W, T, r) { const S = T.v.derby, B = trybBox(T.P, 0.5);
    for (let a = 0; a < T.ucz.length; a++) for (let b = a + 1; b < T.ucz.length; b++) { const A = trybLive(W, T.ucz[a]), Bp = trybLive(W, T.ucz[b]);
      if (!A || !Bp || !A.car || A.foot || !Bp.car || Bp.foot) continue; const pa = A.car.st, pb = Bp.car.st; if (!trybIn(B, pa.x, pa.y) || !trybIn(B, pb.x, pb.y)) continue;
      const k = A.id + ':' + Bp.id; if (W.cycle < (S.cool[k] || 0) || !trybTouch(W, A, Bp)) continue;
      const dx = pb.x - pa.x, dy = pb.y - pa.y, d = Math.hypot(dx, dy) || 1, [ax, ay] = velOf(pa), [bx, by] = velOf(pb), ua = (ax * dx + ay * dy) / d, ub = -(bx * dx + by * dy) / d;
      if (ua + ub < r.moc) continue; const R = ua >= ub ? A : Bp; S.cool[k] = W.cycle + Math.round(r.cool * TRYB.cps); S.n[R.id] = (S.n[R.id] || 0) + 1;
      trybPkt(W, T, R.id, r.pkt, `TARAN! +${r.pkt}`, (pa.x + pb.x) / 2, (pa.y + pb.y) / 2); W.sfx.push({ type: 'hit' });
      if (S.n[R.id] % 3 === 1) trybSay(W, T, 'taran', { kto: trybNick(W, R.id) }); } },
  seen(W, T, r, P, o) { const me = posOf(W, P), n = trybNear(W, T, me.x, me.y, P.id); if (!n) return; const Q = n.Q.car && !n.Q.foot ? n.Q.car.st : null;
    o.cel = Q ? [Q.x + Math.sin(Q.heading * D2R) * 0.6, Q.y + Math.cos(Q.heading * D2R) * 0.6] : [n.p.x, n.p.y]; },   // (into his side, a little ahead of him)
  pub(W, T, r, o) { o.dz = Object.values(T.v.derby.n).reduce((s, v) => s + v, 0); },
  hud(r, o, mine, me, c, L) { if (!o.st) L.push(`taranuj rywali na parkingu: każde mocne uderzenie to punkt · taranów razem: ${o.dz || 0}`); } });
// ---- the taxis' race: taksowki (the mode's cars are taxis), kurs (the fares)
TRYB.verb('taksowki', { check: () => null, objects: () => [{ def: 'crate', n: 2, place: 'stos', min: 1 }],   // (the luggage by the rank)
  start(W, T) { for (const V of W.veh) if (V.tryb === T.n) V.look = 'taxi'; } });   // (the look of a taxi — a saloon with the roof sign, view_cars.js; its row stays
// the mode's car: a TAXI row would be the town's taxi of taxi.js, its fares and its rank)
function trybKurs(W, T, r, k, from) {   // waiting fare k: a pavement corner 0.4–0.6 of r.min–r.max b from `from`, dry — the board's own pavement net only
  // (never the closures of the moment: „jeszcze raz” puts the same fares back, D624)
  const G = paveNet(), lo = r.min * 0.4, hi = r.max * 0.6, L = G.nodes.filter((N) => { const d = Math.hypot(N.x - from[0], N.y - from[1]); return d >= lo && d <= hi && !wetRaw(N.x, N.y); });
  if (!L.length) return null; const N = L[trybDraw(T, 24, k) % L.length]; return { x: trybSqr(N.x), y: trybSqr(N.y), adr: trybStreet(N.x, N.y), k }; }
TRYB.verb('kurs', { check: (r) => (r.n >= 1 && r.min >= 10 && r.max > r.min && r.r > 0 && r.stoj > 0 && r.tempo > 0 ? null : 'n, min, max, r, stoj, tempo'),
  start(W, T, r) { const S = T.v.kurs = { pas: [], wz: {}, n: {}, k: 0 }, B = [T.P.x, T.P.y]; for (let i = 0; i < r.n; i++) { const q = trybKurs(W, T, r, S.k++, B); if (q) S.pas.push(q); } },
  tick(W, T, r) { const S = T.v.kurs;
    for (const id of T.ucz) { const Q = trybLive(W, id); if (!Q || !Q.car || Q.foot) continue; const st = Q.car.st, F = S.wz[id];
      if (F) { if (Math.hypot(st.x - F.x, st.y - F.y) > r.r || st.v > r.stoj) continue; const ok = W.cycle <= F.dl, p = r.pkt + (ok ? 1 : 0); S.n[id] = (S.n[id] || 0) + 1;
        trybPkt(W, T, id, p, `kurs dowieziony: ${F.adr} — +${p}${ok ? ' (na czas)' : ''}`, F.x, F.y); W.sfx.push({ type: 'coin' }); delete S.wz[id]; continue; }
      const i = S.pas.findIndex((q) => Math.hypot(st.x - q.x, st.y - q.y) <= r.r); if (i < 0 || st.v > r.stoj) continue; const q = S.pas[i];
      const L = trybLeg(W, T, r, id, [q.x, q.y], 1000 + S.k); if (!L) continue; S.pas.splice(i, 1); S.wz[id] = L; event(W, 'door', `pasażer wsiada: na ${L.adr} (${L.d} bl)`, id);
      const nq = trybKurs(W, T, r, S.k++, [T.P.x, T.P.y]); if (nq) S.pas.push(nq); } },
  seen(W, T, r, P, o) { const S = T.v.kurs, F = S.wz[P.id], me = posOf(W, P), go = (x, y) => { o.cel = [x, y]; if (Math.hypot(x - me.x, y - me.y) > 6) o.trasa = trybTrasa(W, T, P, x, y);
    else if (Math.hypot(x - me.x, y - me.y) < r.r * 0.7) o.stoj = true; };
    if (F) { go(F.x, F.y); return; } let b = null, bd = 1e9; for (const q of S.pas) { const d = Math.hypot(q.x - me.x, q.y - me.y); if (d < bd) { bd = d; b = q; } } if (b) go(b.x, b.y); },
  pub(W, T, r, o) { o.pas = T.v.kurs.pas.map((q) => [q.x, q.y]); },
  mine(W, T, r, P, o) { const S = T.v.kurs, F = S.wz[P.id]; o.kn = S.n[P.id] || 0;
    if (F) { o.cel = [F.x, F.y]; o.adr = F.adr; o.dl = F.dl; o.wiezie = 1; o.lab = 'kurs: ' + F.adr; return; }   // (his fare's address: the GPS, view_tryb.js)
    const me = posOf(W, P); let b = null, bd = 1e9; for (const q of S.pas) { const d = Math.hypot(q.x - me.x, q.y - me.y); if (d < bd) { bd = d; b = q; } }
    if (b) { o.cel = [b.x, b.y]; o.adr = b.adr; o.lab = 'pasażer: ' + b.adr; } },   // (the nearest waiting fare: the GPS leads there)
  hud(r, o, mine, me, c, L, nick, at) { if (o.st) return; if (mine.wiezie && mine.cel) { const d = at ? Math.round(Math.hypot(mine.cel[0] - at.x, mine.cel[1] - at.y)) : 0;
    L.push(`kurs → ${mine.adr} · ${d} bl · ${mine.dl >= c ? `na czas jeszcze ${Math.ceil((mine.dl - c) / TRYB.cps)} s` : 'po czasie'} · stań pod adresem`); }
    else L.push(`pasażerowie czekają: ${(o.pas || []).length}${mine.adr ? ` · najbliższy: ${mine.adr}` : ''} — podjedź i stań (machają: TAXI!) · Twoje kursy: ${mine.kn || 0}`); } });
// ---- the hens
function trybKury(T, r) {   // the mode's hens at the start: r.n spots in the yard (a hash of the seed)
  const [x0, y0, x1, y1] = trybBox(T.P, -0.4); return Array.from({ length: r.n }, (_, i) => [trybSqr(x0 + (trybDraw(T, 21, i) % 1000) / 1000 * (x1 - x0)),
    trybSqr(y0 + (trybDraw(T, 22, i) % 1000) / 1000 * (y1 - y0))]); }
TRYB.verb('kury', { check: (r) => (r.n >= 1 && r.strach > 0 && Number.isInteger(r.pkt) ? null : 'n, strach, pkt'), objects: () => [{ def: 'crate', n: 3, place: 'obwod', min: 1 }],
  start(W, T, r) { T.v.kury = { h: trybKury(T, r), got: Array(r.n).fill(0), t: Array(r.n).fill(0), n: {} }; },
  tick(W, T, r) { const S = T.v.kury, B = trybBox(T.P, -0.25), I = TRYBIMP; let left = 0;
    S.h.forEach((q, i) => { if (S.got[i]) return; let best = null, bd = r.strach;
      for (const id of T.ucz) { const Q = trybLive(W, id); if (!Q || !Q.foot || Q.foot.down > 0) continue; const d = Math.hypot(Q.foot.x - q[0], Q.foot.y - q[1]);
        if (d < I.kuraR) { S.got[i] = id; S.n[id] = (S.n[id] || 0) + 1; trybPkt(W, T, id, r.pkt, `kura złapana! (${S.n[id]})`, q[0], q[1]); W.sfx.push({ type: 'coin' }); return; }
        if (d < bd) { bd = d; best = Q.foot; } }
      left++; const t = S.t[i] = (S.t[i] + 1) % (I.kurBieg + I.kurPaus); if (!best || t >= I.kurBieg) return;   // (a dash, then a breath)
      const dx = q[0] - best.x, dy = q[1] - best.y, d = Math.hypot(dx, dy) || 1, w = ((trybDraw(T, 23, i, W.cycle >> 4) % 1000) / 1000 - 0.5) * 1.2;
      let nx = q[0] + (dx / d * Math.cos(w) - dy / d * Math.sin(w)) * I.kurV, ny = q[1] + (dy / d * Math.cos(w) + dx / d * Math.sin(w)) * I.kurV;
      if (nx < B[0] || nx > B[2]) nx = q[0] - (nx - q[0]); if (ny < B[1] || ny > B[3]) ny = q[1] - (ny - q[1]);   // (at the fence: back along it)
      q[0] = trybSqr(clamp(nx, B[0], B[2])); q[1] = trybSqr(clamp(ny, B[1], B[3])); });
    if (!left && r.koniec === 'wszystkie') trybEnd(W, 'wszystkie'); },
  seen(W, T, r, P, o) { const S = T.v.kury, me = posOf(W, P); let b = -1, bd = 1e9; S.h.forEach((q, i) => { if (S.got[i]) return; const d = Math.hypot(q[0] - me.x, q[1] - me.y);
    if (d < bd) { bd = d; b = i; } }); if (b >= 0) o.cel = S.h[b].slice(); },
  pub(W, T, r, o) { const S = T.v.kury; o.kh = S.h.map((q, i) => [q[0], q[1], S.got[i] ? 1 : 0]); },
  mine(W, T, r, P, o) { o.kn = T.v.kury.n[P.id] || 0; },
  hud(r, o, mine, me, c, L) { if (!o.st) L.push(`kury: zostało ${(o.kh || []).filter((q) => !q[2]).length} · Twoje ${mine.kn || 0} · zapędź je w róg podwórka`); } });
// ---- the rows (appended after tryb_rows.js's: the network's index)
for (const row of [
  { id: 'derby', nazwa: 'Derby na parkingu Galerii', opis: 'na parkingu centrum handlowego taranuj auta rywali — każde mocne uderzenie to punkt, auta się nie palą',
    plansze: { ma: ['miejsca', 'townTraffic'] }, gracze: { min: 2, max: 8, boty: 3, sklad: 4 }, miejsce: { from: 'parking' }, pojazd: 'auto', czas: 150,
    reguly: [{ v: 'derby', moc: 0.08, pkt: 1, cool: 2 }], wynik: 'najwiecej', remis: ['pierwszy'], hud: ['czas', 'tabela'], odznaka: { znak: 'taran', kol: '#ff4a3a' },
    wujek: { start: ['Derby na parkingu, {gdzie}! Wózki sklepowe schowane, ochrona poszła na kawę. Taranujcie się — kto mocniej, ten lepszy.'],
      koniec: ['Koniec derby. Najwięcej taranów: {kto} ({pkt}). Blacharze z całej Zatoki dziękują.'], taran: ['{kto} taranuje jak czołg. Lakier płacze.', 'Taran! {kto} nie zna litości.'] },
    start: { menu: true, konsola: true, znacznik: true }, dowod: { tarany: 1, zwyciezca: true }, siec: ['kazdy_dla_siebie'] },
  { id: 'taksowki', nazwa: 'Wyścig taksówkarzy', opis: 'taksówką po mieście: podjedź do machającego pasażera, stań, dowieź go pod adres — kurs na czas to dwa punkty',
    plansze: { ma: ['townTraffic', 'jobs'] }, gracze: { min: 1, max: 8, boty: 2, sklad: 3 }, miejsce: { from: 'postoj' }, pojazd: 'auto', czas: 240,
    reguly: [{ v: 'taksowki' }, { v: 'kurs', n: 3, min: 30, max: 100, r: 1.4, stoj: 0.06, tempo: 0.12, zapas: 20, pkt: 1 }], wynik: 'najwiecej', remis: ['pierwszy'],
    hud: ['czas', 'kurs', 'tabela'], odznaka: { znak: 'taxi', kol: '#f2c230' },
    wujek: { start: ['Taksówkarze, {gdzie}! Pasażerowie machają na chodnikach. Kto pierwszy, ten wiezie — licznik bije, korki nie czekają.'],
      koniec: ['Koniec zmiany. Taksówkarz dnia: {kto} — {pkt} pkt. Reszta wraca na postój i narzeka na Ubera.'] },
    start: { menu: true, konsola: true, znacznik: true }, dowod: { kursy: 1, zwyciezca: true }, siec: ['kazdy_dla_siebie'] },
  { id: 'kury', nazwa: 'Łapanie kur', opis: 'pieszo na podwórku gospodarstwa: kury uciekają — zapędź je w róg i złap jak najwięcej',
    plansze: { ma: ['animals', 'farm'] }, gracze: { min: 1, max: 4, boty: 2 }, miejsce: { from: 'podworko' }, pojazd: 'pieszo', czas: 120,
    reguly: [{ v: 'kury', n: 10, strach: 2.2, pkt: 1, koniec: 'wszystkie' }], wynik: 'najwiecej', remis: ['pierwszy'], hud: ['czas', 'kury', 'tabela'],
    odznaka: { znak: 'kura', kol: '#f4efe2' },
    wujek: { start: ['Łapanie kur na podwórku! Gospodyni wyszła do kościoła, pies śpi. Kto złapie najwięcej — rosół gratis.'],
      koniec: ['Koniec łapania. Mistrz kurnika: {kto} ({pkt} kur). Reszta w pierzu.'] },
    start: { menu: true, konsola: true, znacznik: true }, dowod: { kury: 1, zwyciezca: true }, siec: ['kazdy_dla_siebie'] }]) TRYB.def(row);
