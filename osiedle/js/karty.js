// @furki rank=905 core
// @furki export=KARTY,kartyDz,kartyDzAt,kartyHand,kartyTok,kartyAuto,kartyHear,kartyLeave,kartyFrame,kartyApply
// @furki switch=KARTY url=karty default=on z=Z320 d=D446 v=v246 — KARTY=0: no tokens, cards nor districts (the automat books nothing; the ops refuse)
// furki — Z320 MG7 „żetony, karty, dzielnice” (AGENTOWE §12; zmg7, D446–D451). W.eko changes only by the tape's five ops: the automat books
// what play earned (kartyAuto), a chat line is a command for its sender's seat (kartyHear) — a replay gives the same books.
const KARTY = { on: CITYSW('karty', typeof FURKI_KARTY !== 'undefined' ? FURKI_KARTY : true), max: 9, reka: 5, co: 2760, czynsz: 1380, dlug: 2760, deszcz: 2070,
  za: { zlecenie: 1, wyscig: 2, czynsz: 1 },   // (steps: 2 min, 1 min, 2 min, 90 s)
  talia: {   // r: the pace's class (AGENTOWE §8.1), z: tokens, cel: at a rival; at: its place or the reason (pure); go: its effect
    blokada: { n: 'Blokada mostu', r: 'M', z: 2, tu: () => korekMosty().length > 0, at: (W, P) => kMost(W, posOf(W, P)) || 'każdy most ktoś widzi',
      go: (W, P, T, [x, y, R]) => { for (let j = -2, k = R.w / 6; j <= 2; j++) addProp(W, j % 2 ? 'cone' : 'crate', R.hz ? x : x + j * k, R.hz ? y + j * k : y); return { most: R.o.name }; } },
    nalot: { n: 'Nalot policji na rywala', r: 'S', z: 1, cel: 1, at: (W, P, T) => (polOf(W).off ? 'policja ma wolne' : (T.wanted | 0) >= polOf(W).max ? 'już ma komplet' : kAt(W, T)),
      go: (W, P, T) => { raiseWanted(W, 1, 'nalot (karta)', T); } },
    deszcz: { n: 'Deszcz', r: 'S', z: 1, at: (W, P) => (W.eko.rain ? 'już leje' : kAt(W, P)), go: (W) => { W.eko.rain = W.cycle + KARTY.deszcz; W.weather = { force: TAPE.rain, karta: 1 }; } },
    karetka: { n: 'Karetka na sygnale', r: 'S', z: 1, cel: 1, at: (W, P, T) => (!W.calls || W.calls.some((c) => !c.done && c.kind === 'med') ? 'karetka zajęta' : kAt(W, T)),
      go: (W, P, T, at) => (addCall(W, 'med', at[0], at[1]) ? {} : 'karetka nie dojedzie') },
    pozyczka: { n: 'Pożyczka u Zdziśka', z: 0, at: (W, P) => (W.eko.dl[P.id] != null ? 'najpierw oddaj Zdziśkowi' : kartyTok(W, P.id) > 6 ? 'sakiewka za pełna' : kAt(W, P)),
      go: (W, P) => { kAdd(W, P.id, 3); W.eko.dl[P.id] = W.cycle + KARTY.dlug; } } } };
KARTY.ids = Object.keys(KARTY.talia);
RND.KARTY = 46;
let KDZ = null;
function kartyDz() {   // CITY.areas joined by name: [{ name, r: [[x0, x1, y0, y1]], s, cena 3–6 by size }]
  if (KDZ) return KDZ; const m = new Map(); for (const A of (MAPCAP.city && CITY.areas) || []) { if (!A.name) continue;
    const d = m.get(A.name) || { name: A.name, r: [], s: 0 }; d.r.push([A.x0, A.x1, A.y0, A.y1]); d.s += (A.x1 - A.x0) * (A.y1 - A.y0); m.set(A.name, d); }
  const L = [...m.values()], o = L.slice().sort((a, b) => a.s - b.s || (a.name < b.name ? -1 : 1));
  for (const d of L) d.cena = 3 + Math.round((3 * o.indexOf(d)) / Math.max(1, L.length - 1)); return (KDZ = L); }
const kartyDzAt = (x, y) => kartyDz().findIndex((d) => d.r.some((r) => x >= r[0] && x < r[1] && y >= r[2] && y < r[3]));
const kAt = (W, P) => { const q = posOf(W, P); return [q.x, q.y]; };
const kDzOf = (W, P) => kartyDzAt(...kAt(W, P));
const kCena = (W, dz) => { const d = kartyDz()[dz]; return !d ? 0 : W.eko && W.eko.dz[dz] != null ? Math.min(9, 2 * d.cena) : d.cena; };   // (a rival's: double)
const kEko = (W) => W.eko || (W.eko = { t: {}, h: {}, dr: {}, got: [], rent: {}, dz: {}, dl: {}, rain: 0, last: null });
const kartyTok = (W, id) => (W.eko && W.eko.t[id]) | 0;
const kartyHand = (W, id) => (W.eko && W.eko.h[id]) || [];
const kP = (W, id) => W.players.find((Q) => Q.id === id && !Q.dead);
const kSay = (W, lk, dla, v = {}) => { mgOut(W, { at: W.cycle + 1, k: 'karta', lk, i: W.cycle, dla, v }); };
const kAdd = (W, id, n) => { const E = kEko(W); E.t[id] = Math.max(0, Math.min(KARTY.max, (E.t[id] | 0) + n)); };
const kMost = (W, T) => korekMosty().map((R) => { let m = (R.a + R.b) / 2;   // (3 b before the water, out of every view, the nearest)
  for (let u = R.a + 2; u < R.b; u++) if (wetRaw(R.hz ? u : R.c, R.hz ? R.c : u)) { m = Math.max(R.a + 1, u - 3); break; } return R.hz ? [m, R.c, R] : [R.c, m, R]; })
  .filter((B) => NEAR.out(W, B[0], B[1], 4)).sort((p, q) => Math.hypot(p[0] - T.x, p[1] - T.y) - Math.hypot(q[0] - T.x, q[1] - T.y))[0];
function kPlay(W, a) {   // the card, its victim (named, else the leader), its place, its tokens (one less in your district), the pace (mg_tempo.js) → why or the play
  const P = kP(W, a.dla), k = kartyHand(W, a.dla)[a.i], D = KARTY.talia[k]; if (!P) return 'gracza nie ma'; if (!D) return 'nie masz tej karty';
  const T = D.cel && (a.cel != null ? a.cel !== P.id && kP(W, a.cel) : W.players.filter((Q) => Q !== P && !Q.dead).sort((x, y) => (y.score | 0) - (x.score | 0) || x.id - y.id)[0]);
  if (D.cel && !T) return 'brak rywala'; const at = D.at(W, P, T); if (typeof at === 'string') return at;
  const z = Math.max(0, D.z - (W.eko.dz[kartyDzAt(at[0], at[1])] === a.dla)); return kartyTok(W, a.dla) < z ? `brak żetonów (${z})` : (D.r && tempoCheck(W, D.r)) || { P, T, at, z, k, D }; }
const kOp = (args, check, run) => ({ args: { dla: ['player', !!args.co], ...args }, role: ['host', 'auto', 'agent'], cost: 0, cool: 0, run,
  check: (W, a) => (!KARTY.on ? 'wyłączone' : !args.co && !kP(W, a.dla) ? 'gracza nie ma' : check(W, a, W.eko || kEko({}))) });
Object.assign(OPS, {   // tape.js: check, then run, in one step; a refusal writes nothing
  'token.give': kOp({ za: ['enum', Object.keys(KARTY.za)], ref: ['int', 0, 2147483647] }, (W, a, E) => (kartyTok(W, a.dla) >= KARTY.max ? 'pełna sakiewka (9)'
    : a.za === 'czynsz' ? (E.dz[a.ref] === a.dla && W.cycle - (E.rent[a.dla] ?? -1e9) >= KARTY.czynsz && W.players.some((Q) => Q.id !== a.dla && !Q.dead && kDzOf(W, Q) === a.ref)
      ? null : 'bez czynszu')   // (rent: one a minute per owner, while a rival stands in his district)
    : E.got.includes(a.za + a.ref) ? 'już było' : a.za === 'zlecenie' ? ((W.jobs || { list: [] }).list.some((o) => o.id === a.ref && o.st === 'done' && o.paid === a.dla) ? null : 'nie ma takiego zlecenia')
    : (venueOf(W, a.ref) || {}).won === a.dla ? null : 'nie wygrał'),
  (W, a) => { const E = kEko(W); kAdd(W, a.dla, KARTY.za[a.za]); if (a.za === 'czynsz') E.rent[a.dla] = W.cycle; else E.got = [...E.got.slice(-95), a.za + a.ref]; }),
  'card.draw': kOp({ za: ['enum', ['czas', 'zeton', 'dach']], ref: ['int', 0, 2147483647, 0] }, (W, a, E) => (kartyHand(W, a.dla).length >= KARTY.reka ? 'pełna ręka (5)'
    : a.za === 'dach' ? (typeof dachKarta === 'function' && dachKarta(W, a.dla, a.ref) && !E.got.includes('dach' + a.ref) ? null : 'nie ma takiej karty z dachu')
    : a.za === 'zeton' ? (kartyTok(W, a.dla) < 1 ? 'brak żetonów (1)' : null)
    : W.cycle - (E.dr[a.dla] ?? -1e9) < KARTY.co ? `odczekaj ${Math.ceil((E.dr[a.dla] + KARTY.co - W.cycle) / 23)} s` : null),
  (W, a, m) => { const E = kEko(W), L = KARTY.ids.filter((k) => !KARTY.talia[k].tu || KARTY.talia[k].tu()); if (a.za === 'zeton') kAdd(W, a.dla, -1);
    else if (a.za === 'dach') E.got = [...E.got.slice(-95), 'dach' + a.ref]; else E.dr[a.dla] = W.cycle;
    (E.h[a.dla] = E.h[a.dla] || []).push(L[h32(RND.KARTY, W.seed | 0, m.seq) % L.length]); }),   // (by the command's seq: a replay deals the same)
  'card.play': kOp({ i: ['int', 0, 4], cel: ['player', true] }, (W, a) => { const r = kPlay(W, a); return typeof r === 'string' ? r : null; },
    (W, a) => { const { P, T, at, z, k, D } = kPlay(W, a), v = D.go(W, P, T, at); if (typeof v === 'string') return v;   // (an effect that gives up: nothing paid)
      const E = W.eko; kAdd(W, P.id, -z); E.h[P.id].splice(a.i, 1); E.last = [KARTY.ids.indexOf(k), at[0] | 0, at[1] | 0, W.cycle]; if (D.r) tempoNote(W, D.r);
      kSay(W, 'karta_' + k, P.id, { cel: T ? mgNick(W, T.id) : '', ...v }); }),
  'district.buy': kOp({ dz: ['int', 0, 63], c: ['int', 0, 9] }, (W, a, E) => { const c = kCena(W, a.dz);   // c: the price the buyer saw (another bought it first: refused)
    return !kartyDz()[a.dz] ? (kartyDz().length ? 'nie ma takiej dzielnicy' : 'ta plansza nie ma dzielnic') : kDzOf(W, kP(W, a.dla)) !== a.dz ? 'musisz w niej stać' : E.dz[a.dz] === a.dla ? 'już twoja'
      : c !== a.c ? `cena już ${c}` : kartyTok(W, a.dla) < c ? `brak żetonów (${c})` : null; },
  (W, a) => { const E = kEko(W), own = E.dz[a.dz]; kAdd(W, a.dla, -a.c); E.dz[a.dz] = a.dla;
    kSay(W, own != null ? 'karta_przejecie' : 'karta_dzielnica', a.dla, { dz: kartyDz()[a.dz].name, n: a.c, byly: own != null ? mgNick(W, own) : '' }); }),
  'eko.termin': kOp({ co: ['enum', ['deszcz', 'dlug']] }, (W, a, E) => { const d = a.co === 'deszcz' ? E.rain || null : E.dl[a.dla]; return d != null && W.cycle >= d ? null : 'jeszcze nie'; },
  (W, a) => { const E = W.eko, P = kP(W, a.dla); if (a.co === 'deszcz') { E.rain = 0; if ((W.weather || {}).karta) W.weather = { force: null }; return; }
    delete E.dl[a.dla]; if (kartyTok(W, a.dla) >= 4) { kAdd(W, a.dla, -4); kSay(W, 'karta_oddal', a.dla); return; }   // (Zdzisiek's four, or all and MG5's wheelchair)
    E.t[a.dla] = 0; kSay(W, !P || typeof playerForm !== 'function' || formCheck(W, a) || playerForm(W, P, 'wozek', 1380, 'karta') ? 'karta_kolana' : 'karta_wozek', a.dla); }) });
for (const P of Object.values(typeof PERSONY !== 'undefined' ? PERSONY : {})) Object.assign(P.linie, {
  karta_blokada: ['{nick} zamknął most {most}. Objazd wpław, kto nie umie — niech się uczy.'],
  karta_nalot: ['Nalot! Ktoś doniósł, że {cel} wozi w bagażniku coś śmiesznego. Pozdrowienia od {nick}.', 'Policja dostała cynk na {cel}. Cynk dał {nick}, wujek nic nie wie.'],
  karta_deszcz: ['{nick} zamówił ulewę. Asfalt jak mydło, emeryci jak kręgle.'], karta_karetka: ['Karetka na sygnale pędzi do {cel}. Nikt nie dzwonił, ale {nick} zapłacił.'],
  karta_pozyczka: ['Zdzisiek pożycza {nick} trzy żetony. Za dwie minuty chce cztery. Kolana masz dwa.'],
  karta_dzielnica: ['{nick} kupił {dz} za {n}. Flaga wisi, czynsz leci.'], karta_przejecie: ['{nick} wykupił {dz} spod nosa {byly} za {n}. Wrogie przejęcie, jak w korpo.'],
  karta_oddal: ['{nick} oddał Zdziśkowi cztery. Kolana całe, na razie.'], karta_kolana: ['{nick} nie oddał. Zdzisiek zabrał wszystko, co było.'],
  karta_wozek: ['{nick} nie oddał. Zdzisiek przyszedł z kijem — {nick} jedzie na wózku.'], karta_nie: ['{nick}, nie da rady: {why}.'] });
function kartyAuto(W, A, send) {   // mg_auto.js (the host, between steps; bookkeeping, not the uncle's act): earnings, free draws, rent, dues
  if (!KARTY.on || !TAPE.on || A.act === W.cycle) return; const E = W.eko, S = (A.ek = A.ek || { sent: new Map() }).sent, man = (id) => W.players.some((Q) => Q.id === id && !Q.bot);
  const go = (op, a) => { const k = op + JSON.stringify(a); if (W.cycle - (S.get(k) ?? -1e9) < 23 || OPS[op].check(W, a)) return;   // (asked as the host will: no refusals on the tape)
    S.set(k, W.cycle); if (S.size > 256) S.delete(S.keys().next().value); send(op, a, 'auto'); };
  for (const Q of W.players) if (!Q.bot) go('card.draw', { dla: Q.id, za: 'czas' });
  if (typeof dachKarty === 'function') for (const [p, ref] of dachKarty(W)) if (man(p)) go('card.draw', { dla: p, za: 'dach', ref });   // Z519 (D2692): a card from a roof
  for (const o of W.jobs ? W.jobs.list : []) if (o.st === 'done' && man(o.paid)) go('token.give', { dla: o.paid, za: 'zlecenie', ref: o.id });
  for (const I of W.venues ? W.venues.list : []) if (I.won != null && man(I.won)) go('token.give', { dla: I.won, za: 'wyscig', ref: I.n });
  if (!E) return; for (const dz in E.dz) go('token.give', { dla: E.dz[dz], za: 'czynsz', ref: +dz });
  if (E.rain) go('eko.termin', { co: 'deszcz' }); for (const id in E.dl) go('eko.termin', { co: 'dlug', dla: +id }); }
function kartyHear(W, L, Q, send) {   // mg_auto.js: „/karta N [nick]”, „/kup”, „/dzielnica [price]” → a command for the sender's seat (true: it was one)
  const m = /^\s*[/!](karta|kup|dzielnica)\b\s*(\d)?\s*(.*)$/i.exec(L.text || ''); if (!m || !KARTY.on) return false;
  const k = m[1].toLowerCase(), nm = mgNorm(m[3]).join(''), dz = Math.max(0, kDzOf(W, Q)), T = W.players.find((X) => X.id !== Q.id && mgNorm(mgNick(W, X.id)).join('') === nm);
  const a = k === 'kup' ? { dla: Q.id, za: 'zeton' } : k === 'karta' ? { dla: Q.id, i: Math.max(0, (+m[2] || 1) - 1), ...(T && { cel: T.id }) }
    : { dla: Q.id, dz, c: m[2] ? +m[2] : kCena(W, dz) }, op = { karta: 'card.play', kup: 'card.draw', dzielnica: 'district.buy' }[k];
  const why = k === 'karta' && nm && !T ? 'nie ma takiego gracza' : OPS[op].check(W, a); if (!why) return send(op, a, 'auto'), true;   // (a name of nobody: not the leader)
  const q = mgAutoOf(W), M = ((q.ek = q.ek || { sent: new Map() }).msg = q.ek.msg || []);   // (a refusal: a line beside the world — view_karty.js posts it)
  M.push(mgLine(mgP().linie.karta_nie, W.cycle).replace('{nick}', mgNick(W, Q.id)).replace('{why}', why)); M.splice(0, M.length - 8); return true; }
function kartyLeave(W, id) {   // players.js removePlayer (gone for good; not a seat a bot keeps): his districts free, his purse, hand and loan gone
  const E = W.eko; if (!E) return; for (const o of [E.t, E.h, E.dr, E.rent, E.dl]) if (o) delete o[id]; for (const d in E.dz) if (E.dz[d] === id) delete E.dz[d]; }
function kartyFrame(W) { const E = W.eko; if (!E) return null;   // NETF 'ek': [[id, tokens, cards…]], [[district, id]], last card [k, x, y, step], rain
  return [[...new Set([...Object.keys(E.t), ...Object.keys(E.h)])].map(Number).sort((a, b) => a - b).map((id) => [id, E.t[id] | 0, ...(E.h[id] || []).map((k) => KARTY.ids.indexOf(k))]),
    Object.keys(E.dz).map((d) => [+d, E.dz[d]]), E.last || 0, E.rain ? 1 : 0]; }
function kartyApply(W, d) { if (!Array.isArray(d) || !Array.isArray(d[0]) || !Array.isArray(d[1])) return;
  const E = (W.eko = { guest: true, t: {}, h: {}, dz: {}, dl: {}, last: Array.isArray(d[2]) ? d[2].slice(0, 4).map((x) => x | 0) : null, rain: d[3] ? 1 : 0 });
  for (const r of d[0]) if (Array.isArray(r)) { E.t[r[0] | 0] = Math.min(KARTY.max, r[1] | 0); E.h[r[0] | 0] = r.slice(2, 7).map((i) => KARTY.ids[i]).filter(Boolean); }
  for (const r of d[1]) if (Array.isArray(r)) E.dz[r[0] | 0] = r[1] | 0; }
NETF.add({ key: 'ek', at: 'shared', on: (W) => !!W.eko, of: kartyFrame, apply: kartyApply });   // D449: on a change and once a second
