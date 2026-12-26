// @furki rank=896 core
// @furki export=POLL,pollHear,pollAuto,pollMem,pollCount,pollFrame,pollApply
// furki — Z314 „ankieta” (MG2; Michał 19.12, Z310: „Model odczytuje intencje, propaguje do graczy ankietę (boty głosu nie mają, ani gracze którzy
// wstrzymali się od głosu w wyznaczonym czasie), szybkie wciśnięcie numeru udziela odpowiedzi, wyświetlenie animacja o wyniku głosowania i na
// koniec stosuje się do prośby”; docs/AGENTOWE-FURKI.md §7, §14, D254; D386, D387, OWN). Two ops of the tape (tape.js), arguments only
// numbers and the catalog's ids (scen.js):
//   poll.open  {id, o1..o4, sek} — 2–4 options, each a scenario of the catalog or 'nie' ('-': none — only after the last), 6–20 s; one at a time,
//              30 s between two by the same author; W.poll holds id, o, c0, end, st (open, closed) and res — the game master says it in the chat;
//   poll.close {id, w, g1..g4, why} — the result as counted by the host: the option won (−1: nobody voted), the votes, why (wynik, remis, pusto);
//              its line in the chat; the stamp on every screen (view_poll.js).
//   poll.fail  {id, co, why} — what was asked or won cannot start (why: a word of POLL.whys, never text): id 0 — a request answered without a
//              poll, else the won poll's scenario (W.poll.fail); the uncle's line says why (D388, the review of zd).
// The votes are NOT in the world: the host counts them beside it (pollMem, a WeakMap — as the automat's memory, mg_auto.js) from the chat's
// lines (pollHear, view_czat.js czatOut: solo, the host's own and every guest's — a guest's line reaches the host as `say` on `control`, the
// seat is the connection's, never the packet's): a line that is just a number 1–4 while a poll is open is a vote — one per player (his first),
// only from the people connected when it opened (never a bot, D254), swallowed (the uncle does not answer a vote). Clicking an option sends the
// same line (view_poll.js). At the deadline (or when every voter has voted) the automat (pollAuto, from mg_auto.js mgAutoStep, outside the
// step, author 'auto') plays poll.close with the counts — a tie by the persona's liver, h32(RND.MG, seed, poll id) — and, POLL.anim later
// (the stamp's 2 s), `scen.start` of the winner. Everything that changes the world is a command on the tape: a replay (rec.js cmds) plays
// the same polls, results and scenarios without a vote, a chat or anyone deciding again. Requests: the host's own „/ankieta [what]” in the
// chat (catalog ids or keywords; nothing: three of the catalog and „nie”), and any player's line with a scenario's keywords (SCEN slowa) —
// „wyślijmy ludzi na kartofle” → „Żniwa u Kowalskiego? 1 TAK · 2 NIE”. The guests' copy: W.poll in the frame's shared part (NETF 'pl').
const POLL = { sek: 10, anim: 2 * 23, cool: 30 * 23, keep: 4, who: ['host', 'local', 'auto', 'agent'], cps: 23,
  opts: () => ['-', 'nie', ...SCEN.ids, ...POLL.kary], kary: [], cmd: /^\s*[/!]ankieta\b(.*)$/i, stary: 60 * 23,
  chce: ['zrob', 'zrobmy', 'zrobcie', 'dawaj', 'dawajcie', 'chce', 'chcemy', 'chcecie', 'wyslij', 'wyslijmy', 'wyslijcie', 'odpal', 'odpalmy', 'odpalcie',
    'pusc', 'puscmy', 'puscie', 'zorganizuj', 'zorganizujmy', 'urzadz', 'urzadzmy', 'zacznijmy', 'robimy', 'wujku', 'wujek'],
  whys: ['trwa', 'naraz', 'budzet', 'miejsce', 'czeka', 'inne'],
  whyTxt: { trwa: 'to już trwa', naraz: 'za dużo się dzieje naraz', budzet: 'za dużo ludzi w mieście naraz', miejsce: 'nie ma gdzie tego zrobić',
    czeka: 'jeszcze nie pora', inne: 'coś nie wyszło' } };
// (stary — a request older than this is not asked any more, D346; chce — the words that make a chat line a wish, mgNorm's spelling: a keyword
// alone („psy mnie ścigają”, „idę na targ”) is talk, not a request — the review of zd)
const POLLMEM = new WeakMap();
const pollMem = (W) => { let S = POLLMEM.get(W); if (!S) POLLMEM.set(W, (S = { want: [], id: 0, votes: new Map(), voters: [], started: 0, closed: 0, sq: null })); return S; };
const pollHere = (id) => POLL.kary.includes(id) || VENUE.places(VENUE.defs[id].area.from).length > 0;   // (a scenario this board has a place for — the race needs a long street)
const pollOk = (W, x) => x === 'nie' || (pollHere(x) && !venueCheck(W, x));   // (an option that can start now: on this board, the frame's budget free)
function pollWhy(s) {   // a refusal's text (venue.js venueCheck, venuePlan, tape.js) → POLL.whys
  s = typeof s === 'string' ? s : ''; if (s === 'już trwa') return 'trwa'; if (s === 'za dużo miejsc naraz') return 'naraz';
  if (s.startsWith('brak budżetu')) return 'budzet'; if (/miejsc|planszy/.test(s)) return 'miejsce'; if (/^odczekaj|^rozejm/.test(s)) return 'czeka'; return 'inne'; }
const pollName = (o) => (o === 'nie' ? 'nie' : POLL.kary.includes(o) ? FORMY[o.slice(2)].nazwa : VENUE.defs[o] ? VENUE.defs[o].show.legenda : o);
function pollSay(W, lk, v, dla) {   // the game master's line about the poll (mg.js ring; the host's chat relays it to every guest)
  if (typeof MG !== 'undefined' && MG.on && typeof mgOut === 'function') mgOut(W, { at: W.cycle + 1, k: 'ankieta', lk, i: W.cycle, v, ...(dla != null ? { dla } : {}) }); }
function pollCheck(W, a) {   // poll.open: one at a time, 2–4 options, '-' only after the last, no option twice, at least one scenario
  if (W.poll && W.poll.st === 'open') return 'ankieta już trwa'; const o = [a.o1, a.o2, a.o3, a.o4], k = o.indexOf('-'), L = k < 0 ? o : o.slice(0, k);
  if (L.length < 2 || o.slice(L.length).some((x) => x !== '-')) return 'zła lista opcji'; if (new Set(L).size !== L.length) return 'opcja dwa razy';
  if (!L.some((x) => x !== 'nie')) return 'brak scenariusza'; if (L.some((x) => x !== 'nie' && !pollHere(x))) return 'brak miejsca na tej planszy';
  const kara = L.filter((x) => POLL.kary.includes(x)).length;   // Z318 (D443): forms and „nie” for one
  if ((a.dla != null) !== kara > 0 || (kara && L.some((x) => x !== 'nie' && !POLL.kary.includes(x)))) return 'zła lista opcji';
  if (kara) { const no = formCheck(W, a); if (no) return no; }
  for (const x of L) if (x !== 'nie' && !kara) { const no = venueCheck(W, x); if (no) return no; }   // (never ask about what could not start — the review of zd)
  if (W.poll && a.id <= W.poll.id) return 'stary numer ankiety'; return null; }
Object.assign(RND, { POLL: 38 });   // (rnd.js: the automat's choice of three for an empty „/ankieta” — never the world's streams)
Object.assign(OPS, {
  'poll.open': { args: { id: ['int', 1, 9999], o1: ['enum', POLL.opts], o2: ['enum', POLL.opts], o3: ['enum', POLL.opts], o4: ['enum', POLL.opts], sek: ['int', 6, 20], dla: ['player', true] },
    role: POLL.who, cost: 0, cool: POLL.cool, check: pollCheck,
    show: (W, a) => 'ankieta: ' + [a.o1, a.o2, a.o3, a.o4].filter((x) => x !== '-').map((x, i) => `${i + 1} ${pollName(x)}`).join(' · '),
    run: (W, a) => { const o = [a.o1, a.o2, a.o3, a.o4].filter((x) => x !== '-');
      W.poll = { id: a.id, o, c0: W.cycle, end: W.cycle + a.sek * POLL.cps, st: 'open', res: null }; if (a.dla != null) W.poll.dla = a.dla;
      const lk = a.dla != null ? 'ankieta_kara' : o.length === 2 && o[1] === 'nie' ? 'ankieta_tak' : 'ankieta';
      pollSay(W, lk, { co: pollName(o[0]), lista: o.map((x, i) => `${i + 1} ${pollName(x)}`).join(' · '), s: a.sek }, a.dla);
      return null; } },
  'poll.close': { args: { id: ['int', 1, 9999], w: ['int', -1, 3], g1: ['int', 0, 64], g2: ['int', 0, 64], g3: ['int', 0, 64], g4: ['int', 0, 64],
    why: ['enum', ['wynik', 'remis', 'pusto']] }, role: POLL.who, cost: 0, cool: 0,
    show: (W, a) => (a.w < 0 ? 'ankieta: nikt nie głosował' : `ankieta: wygrywa ${a.w + 1} (${[a.g1, a.g2, a.g3, a.g4].join(':')})`),
    check: (W, a) => { const P = W.poll; if (!P || P.st !== 'open' || P.id !== a.id) return 'brak takiej ankiety'; if (a.w >= P.o.length) return 'zła opcja';
      if ((a.w < 0) !== (a.why === 'pusto')) return 'zły wynik'; return null; },
    run: (W, a) => { const P = W.poll, g = [a.g1, a.g2, a.g3, a.g4].slice(0, P.o.length); P.st = 'closed'; P.res = { w: a.w, g, why: a.why, c: W.cycle };
      const ok = a.w >= 0 && P.o[a.w] !== 'nie', v = { co: a.w >= 0 ? pollName(P.o[a.w]) : '', wynik: g.join(':') };
      pollSay(W, a.w < 0 ? 'ankieta_pusto' : !ok ? 'ankieta_nie' : a.why === 'remis' ? 'ankieta_remis' : 'ankieta_tak_wynik', v); return null; } },
  'poll.fail': { args: { id: ['int', 0, 9999], co: ['enum', POLL.opts], why: ['enum', POLL.whys] }, role: POLL.who, cost: 0, cool: 0,
    show: (W, a) => `ankieta: ${a.co === '-' ? 'nic' : pollName(a.co)} nie rusza (${POLL.whyTxt[a.why]})`,
    check: (W, a) => { if (!a.id) return null; const P = W.poll; return P && P.id === a.id && P.st === 'closed' && !P.fail ? null : 'brak takiej ankiety'; },
    run: (W, a) => { if (a.id) W.poll.fail = a.why;   // (id 0: a request that could not become a poll; else the won scenario that could not start)
      pollSay(W, a.co === '-' ? 'ankieta_brak' : a.id ? 'ankieta_fail' : 'ankieta_nic', { co: pollName(a.co), why: POLL.whyTxt[a.why] }); return null; } } });
function pollCount(W, S) {   // the host's count → poll.close's arguments (a tie: the persona's liver — h32(RND.MG, seed, poll id), D254)
  const P = W.poll, g = P.o.map(() => 0); for (const k of S.votes.values()) g[k]++; const top = Math.max(...g), best = g.map((n, i) => [n, i]).filter(([n]) => n === top && n > 0);
  const w = !best.length ? -1 : best.length === 1 ? best[0][1] : best[h32(RND.MG, W.seed | 0, P.id) % best.length][1];
  const a = { id: P.id, w, g1: g[0] || 0, g2: g[1] || 0, g3: g[2] || 0, g4: g[3] || 0, why: w < 0 ? 'pusto' : best.length > 1 ? 'remis' : 'wynik' };
  for (const k of ['g1', 'g2', 'g3', 'g4']) a[k] = Math.min(64, a[k]); return a; }
function pollWant(W, text) {   // the options a request names: catalog ids or keywords after „/ankieta”; none — three of the catalog that can start now, by the stream, and „nie”
  const w = typeof mgNorm === 'function' ? mgNorm(text) : [], hit = SCEN.ids.filter(pollHere).filter((id) => w.some((x) => x === id || (VENUE.defs[id].slowa || []).some((k) => x.startsWith(k))));
  if (hit.length) return [...hit.slice(0, 3), 'nie'].slice(0, hit.length === 1 ? 2 : 4);
  const S = pollMem(W), L = SCEN.ids.filter((x) => pollOk(W, x)), out = []; let k = 0;
  while (out.length < 3 && L.length) out.push(L.splice(h32(RND.POLL, W.seed | 0, S.id + 1, W.cycle, ++k) % L.length, 1)[0]); return [...out, 'nie']; }
function pollHear(W, L, me) {   // view_czat.js czatOut, the host (solo too): a chat line → true when it was the poll's (a vote, the host's request)
  if (!W || !L || L.who !== 'gracz' || typeof L.text !== 'string') return false; const S = pollMem(W), t = L.text.trim(), P = W.poll;
  const cm = POLL.cmd.exec(t); if (cm) { if (me && L.from === me.id && S.want.length < 2) S.want.push({ o: pollWant(W, cm[1]), from: L.from, c: W.cycle }); return true; }
  if (P && P.st === 'open' && /^[1-4]$/.test(t)) { pollSeen(W, S); const k = +t - 1, who = W.players.find((Q) => Q.id === L.from);
    if (who && !who.bot && S.voters.includes(who.id) && !S.votes.has(who.id) && k < P.o.length) S.votes.set(who.id, k); return true; }
  const w = typeof mgNorm === 'function' ? mgNorm(t) : []; if (!w.some((x) => POLL.chce.includes(x))) return false;   // (a wish word first: a keyword alone is talk)
  const id = SCEN.ids.filter(pollHere).find((q) => w.some((x) => (VENUE.defs[q].slowa || []).some((k) => x.startsWith(k))));
  if (id && S.want.length < 2 && !S.want.some((q) => q.o[0] === id)) S.want.push({ o: [id, 'nie'], from: L.from, c: W.cycle });
  return false; }
function pollSeen(W, S) {   // a new poll in the world: its voters are the people connected now (never a bot), nobody has voted
  if (!W.poll || S.id === W.poll.id) return; S.id = W.poll.id; S.votes = new Map();
  S.voters = W.players.filter((Q) => !Q.bot && Q.id !== W.poll.dla).map((Q) => Q.id); }   // (Z318)
function pollAuto(W, A, play) {   // mg_auto.js mgAutoStep (the host, outside the step): open what was asked, close at the deadline, start the winner
  const S = pollMem(W), P = W.poll, c = W.cycle; if (P) pollSeen(W, S);
  if (P && P.st === 'open') { if (S.closed !== P.id && (c >= P.end || (S.voters.length && S.voters.every((id) => S.votes.has(id))))) {
    const m = play('poll.close', pollCount(W, S)); if (m && m.seq) S.closed = P.id; } return; }
  if (S.sq) { const t = (W.tape || []).find((r) => r.seq === S.sq.seq);   // the winner's scen.start, refused at its step (no place out of view): the uncle says so
    if (t && !t.ok) play('poll.fail', { id: S.sq.id, co: S.sq.co, why: pollWhy(t.why) }); if (t || c > S.sq.c + POLL.anim) S.sq = null; else return; }
  if (P && P.res && P.res.w >= 0 && S.started !== P.id && c >= P.res.c + POLL.anim) { S.started = P.id; const o = P.o[P.res.w]; if (o === 'nie') return;
    if (POLL.kary.includes(o)) { karaStart(W, P, o, play); return; }   // Z318 (D443)
    const no = venueCheck(W, o); if (no) { play('poll.fail', { id: P.id, co: o, why: pollWhy(no) }); return; }   // (it cannot start now: said, not tried)
    const m = play('scen.start', { id: o, pod: P.id }); if (m && m.seq) S.sq = { seq: m.seq, id: P.id, co: o, c }; return; }
  while (S.want.length && c - S.want[0].c > POLL.stary) S.want.shift();   // D346: a request not asked within POLL.stary is stale — dropped
  const q = S.want[0]; if (!q || (P && c < (P.res ? P.res.c : P.end) + POLL.anim)) return;
  const o = q.o.filter((x) => pollOk(W, x)); if (!o.some((x) => x !== 'nie')) { S.want.shift();   // nothing of it can start now: the uncle says why, no poll
    const x = q.o.find((y) => y !== 'nie') || '-', on = SCEN.ids.filter(pollHere), no = x !== '-' ? venueCheck(W, x) : on.length ? venueCheck(W, on[0]) : 'brak miejsca';
    play('poll.fail', { id: 0, co: x, why: pollWhy(no) }); return; }
  if (W.tapeSt && W.tapeSt.cool && W.tapeSt.cool['auto poll.open'] > c) return;   // (the tape's 30 s between two polls: wait, keep the request)
  const oo = o.concat(['-', '-', '-']).slice(0, 4), m = play('poll.open', { id: (P ? P.id : 0) + 1, o1: oo[0], o2: oo[1], o3: oo[2], o4: oo[3], sek: POLL.sek });
  if (m && m.seq) S.want.shift(); }   // (taken off the queue only once the tape took it)
for (const P of Object.values(typeof PERSONY !== 'undefined' ? PERSONY : {})) Object.assign(P.linie, {   // the persona's words for the poll
  ankieta: ['Ankieta! {lista}. Wpiszcie numer albo kliknijcie — {s} s.', 'Głosujemy, ludzie: {lista}. Numer na czacie, {s} s, boty nie głosują.'],
  ankieta_tak: ['Słyszę, że chcecie: {co}? 1 TAK · 2 NIE — {s} s na numer.', 'Mam zrobić: {co}? 1 TAK, 2 NIE. {s} s.'],
  ankieta_tak_wynik: ['PRZYJĘTO: {co} ({wynik}). Za dwie sekundy ruszamy.', 'Lud zdecydował ({wynik}): {co}. Pieczątka przybita.'],
  ankieta_remis: ['Remis ({wynik}), więc zdecydowała moja wątroba: {co}.'],
  ankieta_nie: ['ODRZUCONO ({wynik}). Nie to nie, siedźcie w domach.'],
  ankieta_pusto: ['Nikt nie głosował. Mistrz gry obrażony.', 'Zero głosów. To ja już nic nie robię.'],
  ankieta_fail: ['Miało być: {co}, ale {why}. Wujek przeprasza, pieczątka nieważna.', '{co} — przyjęte, ale nie ruszy: {why}. Innym razem.'],
  ankieta_nic: ['{co}? Nie teraz — {why}.', '{co}? Poczekajcie, {why}.'],
  ankieta_brak: ['Nie ma teraz czego ogłaszać — {why}.'] });
function pollFrame(W) { const P = W.poll; if (!P) return null;   // NETF 'pl': [id, options' indices, end, open?, the winner, the votes…]
  return [P.id, P.o.map((x) => (VENUE.defs[x] && VENUE.defs[x].net) || POLL.opts().indexOf(x)),   // (Z321, D466: a generated scenario as its steps)
    P.end, P.st === 'open' ? 1 : 0, P.res ? P.res.w : -2, P.res ? P.res.g : [], P.c0, P.res ? P.res.c : 0, P.res ? P.res.why : '', P.dla ?? -1];
}
function pollApply(W, d) { if (!Array.isArray(d) || !Array.isArray(d[1])) return; const O = POLL.opts();
  const o = d[1].map((i) => (Array.isArray(i) ? (typeof genAccept === 'function' ? genAccept(i) : null) : O[i])).filter((x) => x && x !== '-');   // (Z321: steps — gen.js)
  W.poll = { id: d[0] | 0, o, end: d[2] | 0, st: d[3] ? 'open' : 'closed', c0: d[6] | 0, res: d[4] > -2 ? { w: d[4] | 0, g: Array.isArray(d[5]) ? d[5].map((n) => n | 0) : [],
    c: d[7] | 0, why: ['wynik', 'remis', 'pusto'].includes(d[8]) ? d[8] : 'wynik' } : null, guest: true }; if (d[9] >= 0) W.poll.dla = d[9] | 0; }
NETF.add({ key: 'pl', at: 'shared', on: (W) => !!W.poll && !W.poll.guest, of: pollFrame, apply: pollApply });   // D387: the poll for the guests' panel
