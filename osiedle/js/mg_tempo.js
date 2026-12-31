// @furki rank=898 core
// @furki export=TEMPO,tempoWait,tempoCheck,tempoInfo,tempoAuto,tempoNapiecie,tempoFaza,tempoDecide
// @furki switch=INICJATYWA url=inicjatywa default=on z=Z316 d=D391 v=v244 — INICJATYWA=0: the automat takes no initiative of its own
// @furki switch=INICJATYWA — (no line on a fact, no poll, no scenario of its own; the ops stay for the host and the model; the step as with it)
// furki — Z316 „inicjatywa i tempo” (MG3; Michał 19.12 01:22: „Może robić i jedne i drugie! XD Tylko by robić rzeczy duże musi mieć wyczucie
// upływającego czasu by nie robił tego na okrągło..”; docs/AGENTOWE-FURKI.md v2 §8; zmg34, D391–D393, OWN). The game master acts on facts
// (fakty.js) of his own accord: a line about a fact, a poll of the catalog, a scenario — and the HOST keeps the pace, whoever proposes it (the
// automat here, the model in mg_model.js): three ops of the tape, each carrying the fact it grew from (ft, fa, fb — D346: a fact gone →
// 'nieaktualne', the world untouched), each checked against the pace at the step (tempoCheck — W.mgt and the catalog's places only: a replay
// of the tape is refused and run the same without any automat):
//   mg.fakt    {ft, fa, fb, i}            — the persona's line about the fact (its words: fakt_<type> of the persona, the i-th); once per fact id;
//   mg.scen    {ft, fa, fb, id}           — a scenario of the catalog started by the game master (as scen.start: the place from the seq's seed);
//   mg.ankieta {ft, fa, fb, o1, o2, o3, sek} — a poll of 1–3 scenarios and „nie” (poll.js poll.open's check and run; poll.js closes it).
// The pace (OWN, §8.1, in the game's seconds): class 0 — a line every 8 s at most; A — a poll every 30 s; S 30 s apart, 6 in 5 min, 2 at
// once; M 2 min apart, 3 in 10 min, 1 at once; L 8 min apart, 2 in 20 min, 1 at once; after an L 60 s of quiet (lines only); and at most
// 3 interventions (polls and scenarios — not the talk) a minute. A scenario started by a poll or the host counts too (its place in W.venues). Limits are the
// host's and the same for every temperament; the temperament (persona's data) only sets how often the automat looks and how much it wants.
// The automat (tempoAuto, from mg_auto.js between steps, at the host): a line on each new fact; at its decision points (90 s calm, 45 s
// rising, 30 s at the peak, none while it fades — the L4D curve of §8.2) a poll when it is quiet, M when it rises, L at the peak.
const TEMPO = { on: CITYSW('inicjatywa', typeof FURKI_INICJATYWA !== 'undefined' ? FURKI_INICJATYWA : true), cps: 23, persona: 'wujek',
  klasy: { 0: { odstep: 8 }, A: { odstep: 30 }, S: { odstep: 30, ile: 6, okno: 300, naraz: 2 }, M: { odstep: 120, ile: 3, okno: 600, naraz: 1 },
    L: { odstep: 480, ile: 2, okno: 1200, naraz: 1 } }, cisza: 60, min: { ile: 3, okno: 60 }, keep: 16, said: 64,
  start: 90, co: { spokoj: 90, narastanie: 45, szczyt: 30 }, wait: 3, peak: 0.6, calm: 0.15, fade: 60,
  temperament: { wujek: { odstep: 1, chec: 0.5, los: 0.2 }, zbyszek: { odstep: 1.4, chec: 0.3, los: 0.2 }, kuzyn: { odstep: 0.4, chec: 1, los: 0.9 } } };
// (temperament: odstep — how often he looks (× co), chec — how likely he goes for M or L when he may, los — how often he picks at random)
Object.assign(RND, { TEMPO: 39 });   // (rnd.js: the initiative's own stream — never the automat's jokes' nor the world's)
const tempoT = () => TEMPO.temperament[TEMPO.persona] || TEMPO.temperament.wujek;
const tempoRozm = (id) => (VENUE.defs[id] && VENUE.defs[id].rozm) || 'M';
function tempoLog(W) {   // what the game master did, by class: W.mgt (its own ops) and the catalog's places started by anyone (polls, the host)
  const M = W.mgt, L = M ? [].concat(...Object.values(M.log)) : [], ns = new Set(L.map((e) => e.n).filter((n) => n != null));
  for (const I of W.venues ? W.venues.list : []) if (VENUE.defs[I.def] && VENUE.defs[I.def].rozm && !ns.has(I.n)) L.push({ c: I.t0, r: tempoRozm(I.def), n: I.n });
  return L.sort((x, y) => x.c - y.c); }
function tempoWait(W, r) {   // class r (0, A, S, M, L) → [steps to wait, why] — pure: W.mgt, W.venues, W.poll
  const c = W.cycle, s = TEMPO.cps, L = tempoLog(W), K = TEMPO.klasy[r]; let w = 0, why = '';
  const up = (n, y) => { if (n > w) { w = n; why = y; } };
  const min = L.filter((e) => e.r !== '0' && e.c > c - TEMPO.min.okno * s);   // (the interventions — polls and scenarios; talk has its own pace)
  if (r !== '0' && min.length >= TEMPO.min.ile) up(min[min.length - TEMPO.min.ile].c + TEMPO.min.okno * s - c, 'limit na minutę');
  if (r !== '0') { const l = L.filter((e) => e.r === 'L').pop(); if (l) up(l.c + TEMPO.cisza * s - c, 'cisza po L'); }
  if (r === 'A' && W.poll) up((W.poll.res ? W.poll.res.c : W.poll.end) + K.odstep * s - c, 'odstęp');
  const same = L.filter((e) => e.r === r); if (same.length) up(same[same.length - 1].c + K.odstep * s - c, 'odstęp');
  if (K.ile) { const win = same.filter((e) => e.c > c - K.okno * s); if (win.length >= K.ile) up(win[win.length - K.ile].c + K.okno * s - c, 'limit w oknie'); }
  return [Math.max(0, w), why]; }
function tempoCheck(W, r) {   // null — class r may go now, else the reason (the tape's answer)
  const [w, why] = tempoWait(W, r); if (w > 0) return `odczekaj ${Math.ceil(w / TEMPO.cps)} s (${why})`;
  const K = TEMPO.klasy[r]; if (K.naraz && typeof venueLive === 'function' && venueLive(W).filter((I) => I.st === 'on' && VENUE.defs[I.def].rozm === r).length >= K.naraz) return `już trwa ${r}`;
  return null; }
function tempoNapiecie(W, F) {   // the tension 0–1 (§8.2): the police after someone, kills in the last minute, a jam, a scenario on
  const wan = Math.max(0, ...W.players.map((P) => P.wanted || 0)), k = typeof faktyKills === 'function' ? faktyKills(W, 60) : 0;
  const v = 0.4 * Math.min(1, wan / 3) + 0.4 * Math.min(1, k / 10) + (F.some((f) => f.ft === 'korek') ? 0.1 : 0) + (F.some((f) => f.ft === 'scen') ? 0.1 : 0);
  return Math.round(v * 100) / 100; }
function tempoFaza(W, nap, T) {   // spokoj, narastanie, szczyt, wygaszanie (T: the automat's memory — the last peak)
  if (nap >= TEMPO.peak) { T.peak = W.cycle; return 'szczyt'; } if (nap < TEMPO.calm) return 'spokoj';
  return T.peak != null && W.cycle - T.peak < TEMPO.fade * TEMPO.cps ? 'wygaszanie' : 'narastanie'; }
function tempoInfo(W, F = typeof faktyLook === 'function' ? faktyLook(W) : [], T = {}) {   // the pace as data (the model's „sense of time”, the panel)
  const s = TEMPO.cps, za = (r) => Math.ceil(tempoWait(W, r)[0] / s), L = tempoLog(W), l = L.filter((e) => e.r === 'L').pop(), nap = tempoNapiecie(W, F);
  return { czas_s: Math.floor(W.cycle / s), faza: tempoFaza(W, nap, { peak: T.peak }), napiecie: nap, od_L_s: l ? Math.floor((W.cycle - l.c) / s) : null,
    L_za_s: za('L'), M_za_s: za('M'), ankieta_za_s: za('A'), linia_za_s: za('0'),
    na_minute: `${L.filter((e) => e.r !== '0' && e.c > W.cycle - TEMPO.min.okno * s).length}/${TEMPO.min.ile}` }; }
const tempoMgt = (W) => W.mgt || (W.mgt = { log: { 0: [], A: [], S: [], M: [], L: [] }, said: [] });
function tempoNote(W, r, n) { const L = tempoMgt(W).log[r]; L.push({ c: W.cycle, r, n }); if (L.length > TEMPO.keep) L.shift(); }
function tempoSaid(W, id) { const S = tempoMgt(W).said; S.push(id); if (S.length > TEMPO.said) S.shift(); }
const tempoWas = (W, ft, fa, fb) => ft !== 'brak' && !!W.mgt && W.mgt.said.includes(faktId(ft, fa, fb));
function tempoFakt(W, a, line) {   // the common check of the ops: the fact holds (D346), a line not said twice
  if (!faktLive(W, a.ft, a.fa, a.fb)) return 'nieaktualne';
  if (line && (tempoWas(W, a.ft, a.fa, a.fb) || (a.ft === 'korek' && W.mg && W.mg.korek && W.mg.korek.includes(`most:${a.fa}:${a.fb}`)))) return 'już było';
  return null; }
const TEMPOF = { ft: ['enum', FAKTY.typy], fa: ['int', 0, 2147483647], fb: ['int', 0, 2147483647] };
const tempoOpts = () => ['-', 'nie', ...SCEN.ids];
const tempoPoll = (W, a) => { const o = [a.o1, a.o2, a.o3].filter((x) => x !== '-' && x !== 'nie');
  return { id: (W.poll ? W.poll.id : 0) + 1, o1: o[0] || '-', o2: o[1] || 'nie', o3: o[1] ? (o[2] || 'nie') : '-', o4: o[1] && o[2] ? 'nie' : '-', sek: a.sek }; };
function tempoPollCheck(W, a) {   // mg.ankieta: the fact, the polls' pace, every option's own class, then poll.open's own check
  const no = tempoFakt(W, a, false); if (no) return no; const o = [a.o1, a.o2, a.o3].filter((x) => x !== '-' && x !== 'nie'); if (!o.length) return 'brak scenariusza';
  const t = tempoCheck(W, 'A'); if (t) return t; for (const x of o) { const q = tempoCheck(W, tempoRozm(x)); if (q) return q; }
  return OPS['poll.open'].check(W, tempoPoll(W, a)); }
Object.assign(OPS, {   // the game master's initiative (tape.js): the fact it grew from and numbers or the catalog's ids — never text
  'mg.fakt': { args: { ...TEMPOF, n: ['int', 0, 9999], i: ['int', 0, 63] }, role: MG.who, cost: 0, cool: 0,
    show: (W, a) => `MG o fakcie ${faktId(a.ft, a.fa, a.fb)}`,
    check: (W, a) => (a.ft === 'brak' || a.ft === 'scen' ? 'zły fakt' : tempoFakt(W, a, true) || tempoCheck(W, '0')),
    run: (W, a) => { tempoSaid(W, faktId(a.ft, a.fa, a.fb)); tempoNote(W, '0'); const who = a.ft === 'cisza' ? null : a.fa;   // (the words from the args
      const v = { poziom: a.fb, n: a.n, s: a.ft === 'cisza' ? a.n : FAKTY.rzez.okno / FAKTY.cps, auta: a.n };   // only: a replay says the same)
      mgOut(W, { at: W.cycle + 1, k: 'fakt', lk: 'fakt_' + a.ft, i: a.i, dla: who, f: [a.ft, a.fa, a.fb], v }); return null; } },
  'mg.scen': { args: { ...TEMPOF, id: ['enum', () => SCEN.ids] }, role: MG.who, cost: 1, cool: 20 * 23,
    show: (W, a) => `MG sam: ${VENUE.defs[a.id].show.legenda}`,
    check: (W, a) => (a.ft === 'brak' ? 'zły fakt' : tempoFakt(W, a, false) || tempoCheck(W, tempoRozm(a.id)) || venueCheck(W, a.id)),   // (a chat wish: a poll, not this)
    run: (W, a, m) => { const r = venueStart(W, a.id, { seed: h32(RND.VENUE, W.seed | 0, m.seq), by: m.by, pod: 0 }); if (typeof r === 'string') return r;
      tempoNote(W, tempoRozm(a.id), r.n); return null; } },
  'mg.ankieta': { args: { ...TEMPOF, o1: ['enum', tempoOpts], o2: ['enum', tempoOpts], o3: ['enum', tempoOpts], sek: ['int', 6, 20] }, role: MG.who, cost: 0, cool: 0,
    show: (W, a) => 'MG pyta: ' + [a.o1, a.o2, a.o3].filter((x) => x !== '-' && x !== 'nie').map((x) => VENUE.defs[x].show.legenda).join(' · '),
    check: tempoPollCheck,
    run: (W, a, m) => { const why = OPS['poll.open'].run(W, tempoPoll(W, a), m); if (!why) tempoNote(W, 'A'); return why; } } });
MG.live.fakt = (W, o) => !!(o.f && faktLive(W, o.f[0], o.f[1], o.f[2]));   // (a due line whose fact is gone: not read — mg.js mgDue)
for (const P of Object.values(typeof PERSONY !== 'undefined' ? PERSONY : {})) Object.assign(P.linie, {   // the persona's words for the facts ({nick}: the one it is about)
  fakt_poscig: ['{nick}, masz już {poziom} gwiazdki. Matka by się wstydziła, a wujek jest dumny.', 'Policja goni {nick} na poziomie {poziom}. Wujek trzyma kciuki. Za policję.',
    'Poziom {poziom}, {nick}! Jeszcze trochę i przyjadą z telewizji.'],
  fakt_rzez: ['{nick}: {n} ludzi w {s} sekund. Kowalski już szuka nowych żniwiarzy.', 'Ej, {nick}, {n} trupów w {s} sekund? Zakład pogrzebowy dziękuje za zlecenie.',
    '{n} w {s} sekund. {nick}, ty nie jeździsz, ty kosisz.'],
  fakt_cisza: ['Nudno. Od {s} sekund nikt nikogo nie przejechał. Co wy, na pogrzebie?', 'Cisza jak w kościele. Wujek zaraz coś wymyśli.'],
  fakt_korek: ['Most zastawiony, w kolejce {auta} aut. Ktoś tu lubi komunikację zbiorową.'] });
const tempoMem = (A) => A.tm || (A.tm = { next: A.c0 + TEMPO.start * TEMPO.cps, k: 0, peak: null, seen: new Set() });
const tempoRnd = (W, T, n) => (n > 0 ? h32(RND.TEMPO, W.seed | 0, ++T.k) % n : 0);
const tempoU = (W, T) => tempoRnd(W, T, 1000) / 1000;
const tempoN = (f) => Math.min(9999, f.ft === 'rzez' ? f.v.n : f.ft === 'cisza' ? f.v.s : f.ft === 'korek' ? f.v.auta : f.b) | 0;
function tempoDecide(W, A, play, F, ph, line) {   // the automat's one decision (line: a line or nothing) → the command it played ({op, a}) or null
  const T = tempoMem(A), fr = F.filter((f) => f.ft !== 'korek' && f.ft !== 'scen' && f.ft !== 'cisza' && !tempoWas(W, f.ft, f.a, f.b)).pop();
  const ref = (f) => ({ ft: f.ft, fa: f.a, fb: f.b }), go = (op, a) => { const m = play(op, a, 'auto'); return m && m.seq ? { op, a } : null; };
  const say = (f) => { const h = tempoRnd(W, T, 64), one = (i) => go('mg.fakt', { ...ref(f), n: tempoN(f), i });   // (v274k, D1840: mg_powt.js — no line of a
    return typeof powtFakt === 'function' ? powtFakt(A, f.ft, h, W.cycle, one) : one(h); };   // fact's kind twice in 10 min; the stream drawn as before)
  if (fr && !tempoCheck(W, '0')) return say(fr); if (line) return null;
  const t = tempoT(), may = (r) => SCEN.ids.filter((id) => tempoRozm(id) === r && pollHere(id) && !venueCheck(W, id) && !tempoCheck(W, r));
  const pick = (L) => L[tempoRnd(W, T, L.length)], src = F.filter((f) => f.ft === 'rzez' || f.ft === 'poscig').pop() || F.find((f) => f.ft === 'cisza');
  if (!src) return null;
  if (ph === 'spokoj' || (ph === 'narastanie' && tempoU(W, T) < t.los)) { const o = SCEN.ids.filter((id) => pollHere(id) && !venueCheck(W, id) && !tempoCheck(W, tempoRozm(id)));
    if (o.length && !tempoCheck(W, 'A') && !(W.poll && W.poll.st === 'open')) { const L = o.slice(); const a = { ...ref(src), o1: '-', o2: '-', o3: '-', sek: 20 };
      for (const k of ['o1', 'o2', 'o3']) if (L.length) a[k] = L.splice(tempoRnd(W, T, L.length), 1)[0]; return go('mg.ankieta', a); }
    return src.ft === 'cisza' && !tempoWas(W, 'cisza', src.a, src.b) && !tempoCheck(W, '0') ? say(src) : null; }   // (nothing can start: he grumbles once)
  if (ph === 'szczyt' && tempoU(W, T) < t.chec) { const L = may('L'); if (L.length) return go('mg.scen', { ...ref(src), id: pick(L) }); }
  if ((ph === 'szczyt' || ph === 'narastanie') && tempoU(W, T) < t.chec) { const M = may('M'); if (M.length) return go('mg.scen', { ...ref(src), id: pick(M) }); }
  return null; }
function tempoAuto(W, A, play, telling) {   // mg_auto.js mgAutoStep (the host, between steps): the model's answers, a line on a new fact, the decision points
  if (!MG.on || !FAKTY.on || !W.players.some((Q) => !Q.bot)) return; const T = tempoMem(A), F = faktyLook(W), c = W.cycle, s = TEMPO.cps;
  const fb = typeof mgmDrain === 'function' ? mgmDrain(W, A, play) : null;   // (mg_model.js: its answers played; 'inic' — it failed: the automat decides once, now)
  const ph = tempoFaza(W, tempoNapiecie(W, F), T), model = typeof mgmReady === 'function' && mgmReady();
  if (fb === 'inic') { tempoDecide(W, A, play, F, ph); T.next = c + TEMPO.co.narastanie * s; return; }
  if (!TEMPO.on || telling() || A.act === c) return;   // (one thing at a time: not while he tells a joke, nor in a look that already did something)
  const fresh = F.filter((f) => !T.seen.has(f.id) && c - f.c >= TEMPO.wait * s); for (const f of fresh) T.seen.add(f.id);
  const busy = typeof mgmBusy === 'function' && mgmBusy();
  if (fresh.some((f) => f.ft !== 'scen' && f.ft !== 'korek' && f.ft !== 'cisza')) {   // a new fact: the model is told at once, else the automat's line
    if (model) { mgmAsk(W, A, 'inic', null); T.next = c + TEMPO.co.narastanie * s; return; } if (!busy) { tempoDecide(W, A, play, F, ph, true); return; } }
  if (c < T.next || ph === 'wygaszanie' || busy) return; T.next = c + Math.round((TEMPO.co[ph] || TEMPO.co.spokoj) * tempoT().odstep * s);
  if (model) { mgmAsk(W, A, 'inic', null); return; } if (typeof receSam === 'function' && receSam(W, A, play, F, ph)) return;   // (zmgzywy D1364: mg_rece.js)
  tempoDecide(W, A, play, F, ph); }
