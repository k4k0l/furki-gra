// @furki rank=902 core
// @furki export=GEN,genEnc,genSteps,genCheck,genMake,genDefine,genAccept,genArgs,genFromArgs,genAuto,genModel,genHear,genExport,genPollCheck
// @furki switch=GENSCEN url=genscen default=on z=Z321 d=D464 v=v248 — GENSCEN=0: no generated scenarios — gen.def and gen.ankieta refused,
// @furki switch=GENSCEN — the model is not told of nowy_scenariusz, „/wymyśl” is ordinary chat, a guest takes no generated definition
// furki — Z321 „scenariusze generowane” (19.12, z Z310: „AI zna je wszystkie i stosuje, a jeśli się da to nawet generuje :)”; docs/AGENTOWE-FURKI.md
// §4, §11.3 nowy_scenariusz, §16 „Później”; z321, D464–D468, OWN). The game master composes a NEW scenario of the catalog's kind: at most 6 steps,
// each a verb of a closed list over the frame of places (venue.js VENUE.def) — grupa {obiekt, n, uklad, anim} (a group of people, wheelchairs,
// cars or props in one of the frame's layouts), miejsce {skad, znak, co, czyj} (where: a source of places; its mark; its name — two words of
// two closed lists, never free text), zasada {typ: nagroda|kara, gdy: meta|dotrze|pieszo, pkt 50–500} (once per player), czas {s 30–300},
// ogloszenie {nr} (one of the persona's lines), koniec {gdy: czas|nagroda|pusto}. The model (mg_model.js, command nowy_scenariusz) or the
// automat's grammar (genAuto; „/wymyśl” in the chat) writes the steps; the HOST checks every one — the allowlist of keys, enums, whole numbers
// in ranges, the layouts each kind may take, the pool „sceny”'s budget (life.js LIFE.pool), ttl ≤ 300 s, ≤ 8 a match — and only then plays
// `gen.def` on the tape: the steps as numbers (v1..v6, a1..d6), so the tape and the recording hold the whole definition and a replay or a
// guest needs no model. Its id is 'gen:' + the FNV-1a digest of the canonical steps (the same on every machine); `scen.start {id: 'gen:…'}`
// starts it like the catalog's (the place picked out of everyone's frame by NEAR.out, venue.js venuePlan; tidied after its ttl by the frame).
// The game master proposes one by a poll (`gen.ankieta`: „Wujek wymyślił: Zlot Emerytów! 1 TAK · 2 NIE”); the players' vote starts it (poll.js).
// No code is ever run, no text of the model is kept in a definition; a malformed proposal is refused with its reason and nothing changes.
// The guests: the definition rides in the frame's rows ('vn', 'pl' — the steps instead of the catalog's index) and is checked again
// (genAccept). A scenario that ran to its end is the host's to export (view_gen.js: one click, a JSON file to review — never committed by itself).
const GEN = { on: CITYSW('genscen', typeof FURKI_GENSCEN !== 'undefined' ? FURKI_GENSCEN : true), max: 6, mecz: 8, keep: 64, cps: 23, tdef: 120,
  who: ['host', 'local', 'auto', 'agent'], ids: [], hooks: [], pending: null, ask: /^\s*[/!]wymy[sś]l\b/i,
  kroki: ['-', 'grupa', 'miejsce', 'zasada', 'czas', 'ogloszenie', 'koniec'],
  obiekt: ['pieszy', 'wozek', 'zombie', 'A', 'B', 'C', 'ICE', 'ROLLER', 'crate', 'melon', 'cone', 'bin', 'cart'],
  uklad: ['rzedy', 'tlum', 'stragan', 'linia_startu', 'pobocze', 'kolumna'], anim: ['stoi', 'kopie'],
  n: { pieszy: [1, 120], obj: [1, 20], auto: [1, 6], rzecz: [1, 24] },
  wolno: { pieszy: ['rzedy', 'tlum', 'stragan', 'pobocze'], obj: ['kolumna'], auto: ['linia_startu'], rzecz: ['rzedy', 'tlum', 'stragan'] },
  skad: ['pola', 'parki', 'trawniki', 'targ', 'ulice'],
  from: { pola: ['pola', 'parki', 'trawniki'], parki: ['parki', 'trawniki'], trawniki: ['trawniki'], targ: ['targ', 'parki', 'trawniki'], ulice: ['ulice'] },
  znak: ['kartofel', 'kolo', 'flaga', 'piesc'], kol: { kartofel: '#d9b23a', kolo: '#7cc6e8', flaga: '#ff7ae0', piesc: '#e8634a' },
  ikona: { kartofel: 'zniwa', kolo: 'parada', flaga: 'wyscig', piesc: 'awantura' },   // (view_venue.js's badges, by the catalog's scenario that has it)
  co: ['Festyn', 'Zlot', 'Wiec', 'Pochód', 'Turniej', 'Jarmark', 'Odpust', 'Rewia', 'Piknik', 'Zjazd', 'Apel', 'Casting'],
  czyj: ['Sąsiadów', 'Emerytów', 'Działkowców', 'Kibiców', 'Teściowych', 'u Sołtysa', 'u Kowalskiego', 'pod Blokiem', 'Zombie', 'św. Zdzisława',
    'Wujka Zdziśka', 'Ludzi Dobrej Woli'],
  typ: ['nagroda', 'kara'], gdy: ['meta', 'dotrze', 'pieszo'], pkt: [50, 500], s: [30, 300], koniec: ['czas', 'nagroda', 'pusto'],
  blisko: { meta: 3, dotrze: 3, pieszo: 4 },
  ogl: ['Wujek wymyślił coś nowego: {co} — {gdzie}. Znacznik na mapie (M), jazda!', 'Uwaga, uwaga: {co} ({gdzie}). Kto nie przyjdzie, ten frajer.',
    'Komunikat sołectwa: {co}, {gdzie}. Wstęp wolny, wyjście niekoniecznie.', '{co}! {gdzie}! Strzałka prowadzi, ofiary liczy wujek.',
    'Z ostatniej chwili: {co} — {gdzie}. Policja nic nie wie i niech tak zostanie.', 'Mistrz gry ogłasza premierę: {co} ({gdzie}). Bilety rozdaje karetka.'] };
Object.assign(RND, { GEN: 44 });   // (rnd.js: the automat's grammar — never the world's streams)
// the fields of each verb, in the order of its numbers a, b, c, d: [key, list (an enum of GEN) or null (a whole number), default]
const GENF = { grupa: [['obiekt', 'obiekt'], ['n', null], ['uklad', 'uklad'], ['anim', 'anim', 'stoi']], miejsce: [['skad', 'skad'], ['znak', 'znak'], ['co', 'co'], ['czyj', 'czyj']],
  zasada: [['typ', 'typ'], ['gdy', 'gdy'], ['pkt', null]], czas: [['s', null]], ogloszenie: [['nr', null]], koniec: [['gdy', 'koniec']] };
const genOwn = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const genPlain = (o) => { if (!o || typeof o !== 'object' || Array.isArray(o)) return false; const p = Object.getPrototypeOf(o); return p === null || Object.getPrototypeOf(p) === null; };
const genIs = (id) => typeof id === 'string' && /^gen:[0-9a-f]{8}$/.test(id);
const genKind = (ob) => ({ pieszy: 'pieszy', obj: 'obj', auto: 'auto', rzecz: 'rzecz' })[venueKind(ob)] || null;
function genEnc(kroki) {   // the readable steps (the model's JSON) → the steps as numbers [[verb, a, b, c, d], …] or why — the shape only (genCheck: the meaning)
  if (!Array.isArray(kroki)) return 'kroki to nie lista'; if (!kroki.length) return 'brak kroków'; if (kroki.length > GEN.max) return `za dużo kroków (≤ ${GEN.max})`;
  const out = []; for (const s of kroki) { if (!genPlain(s)) return 'krok to nie obiekt'; const k = s.krok, F = typeof k === 'string' && genOwn(GENF, k) ? GENF[k] : null;
    if (!F) return 'nieznany krok: ' + String(k).slice(0, 20); for (const key of Object.keys(s)) if (key !== 'krok' && !F.some((f) => f[0] === key)) return `nieznane pole: ${k}.${key.slice(0, 20)}`;
    const e = [GEN.kroki.indexOf(k), 0, 0, 0, 0];
    for (const [i, [key, list, dflt]] of F.entries()) { const v = genOwn(s, key) ? s[key] : dflt;
      if (v === undefined) return `brak pola: ${k}.${key}`;
      if (list) { const j = typeof v === 'string' ? GEN[list].indexOf(v) : -1; if (j < 0) return `złe pole: ${k}.${key}`; e[i + 1] = j; continue; }
      if (!Number.isInteger(v) || v < 0 || v > 999) return `zła liczba: ${k}.${key}`; e[i + 1] = v; }
    out.push(e); }
  return out; }
function genSteps(e) {   // the steps as numbers → readable (the export, the legend) — the inverse of genEnc
  return e.map(([v, ...p]) => { const k = GEN.kroki[v], o = { krok: k }; GENF[k].forEach(([key, list], i) => { o[key] = list ? GEN[list][p[i]] : p[i]; }); return o; }); }
function genCheck(e) {   // the steps as numbers: their meaning, every rule → null or why (pure)
  if (!Array.isArray(e) || !e.length) return 'brak kroków'; if (e.length > GEN.max) return `za dużo kroków (≤ ${GEN.max})`;
  const ile = {}, need = { ludzie: 0, auta: 0, rzeczy: 0 }, G = [], Z = []; let gdzie = null, koniec = 'czas';
  for (const s of e) { if (!Array.isArray(s) || s.length !== 5 || !s.every((v) => Number.isInteger(v) && v >= 0 && v <= 999)) return 'zły krok';
    const k = GEN.kroki[s[0]], [, a, b, c, d] = s; if (!k || k === '-') return 'nieznany krok'; ile[k] = (ile[k] || 0) + 1;
    if (k === 'grupa') { const ob = GEN.obiekt[a], u = GEN.uklad[c], K = ob ? genKind(ob) : null; if (!K || !u || !GEN.anim[d]) return 'zła grupa';
      if (b < GEN.n[K][0] || b > GEN.n[K][1]) return `zła liczba: ${ob} (${GEN.n[K].join('–')})`; if (!GEN.wolno[K].includes(u)) return `układ ${u} nie dla: ${ob}`;
      if (d && K !== 'pieszy') return 'anim tylko dla ludzi'; need[K === 'pieszy' || K === 'obj' ? 'ludzie' : K === 'auto' ? 'auta' : 'rzeczy'] += b; G.push({ K, u }); continue; }
    if (k === 'miejsce') { if (!GEN.skad[a] || !GEN.znak[b] || !GEN.co[c] || !GEN.czyj[d]) return 'złe miejsce'; gdzie = GEN.skad[a]; continue; }
    if (k === 'zasada') { if (!GEN.typ[a] || !GEN.gdy[b] || c < GEN.pkt[0] || c > GEN.pkt[1] || d) return `zła zasada (pkt ${GEN.pkt.join('–')})`; Z.push([GEN.typ[a], GEN.gdy[b]]); continue; }
    if (b || c || d) return 'zły krok: ' + k;
    if (k === 'czas' && (a < GEN.s[0] || a > GEN.s[1])) return `zły czas (${GEN.s.join('–')} s)`;
    if (k === 'ogloszenie' && a >= GEN.ogl.length) return 'złe ogłoszenie';
    if (k === 'koniec') { if (!GEN.koniec[a]) return 'zły koniec'; koniec = GEN.koniec[a]; } }
  if (ile.miejsce !== 1) return 'jedno miejsce'; if (!ile.grupa || ile.grupa > 4) return 'grupy: 1–4';
  if ((ile.zasada || 0) > 2 || (ile.czas || 0) > 1 || (ile.ogloszenie || 0) > 1 || (ile.koniec || 0) > 1) return 'krok powtórzony';
  if (G.filter((g) => g.K === 'obj').length > 1) return 'jedna kolumna';
  if (G.some((g) => g.u === 'linia_startu' || g.u === 'pobocze') && gdzie !== 'ulice') return 'start i pobocze tylko na ulicy';
  if (Z.some(([, w]) => w === 'meta') && !G.some((g) => g.u === 'linia_startu')) return 'meta bez linii startu';
  if (koniec === 'nagroda' && !Z.some(([t]) => t === 'nagroda')) return 'koniec po nagrodzie bez nagrody';
  if (koniec === 'pusto' && !G.some((g) => g.K === 'pieszy' || g.K === 'obj')) return 'koniec „pusto” bez ludzi';
  const B = LIFE.P.sceny.budget; for (const q of ['ludzie', 'auta', 'rzeczy']) if (need[q] > B[q]) return `ponad budżet: ${q} ${need[q]} > ${B[q]}`;
  return null; }
function genDig(e) { const s = JSON.stringify(e); let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  return h.toString(16).padStart(8, '0'); }
function genMake(kroki) {   // the readable steps → { id, e, def } (built, NOT registered) or { why }
  if (!GEN.on) return { why: 'wyłączone' }; const e = genEnc(kroki); if (typeof e === 'string') return { why: e }; const why = genCheck(e); if (why) return { why };
  const id = 'gen:' + genDig(e); return { id, e, def: VENUE.defs[id] || genBuild(e, id) }; }
function genName(e) { const m = e.find((s) => GEN.kroki[s[0]] === 'miejsce'); return `${GEN.co[m[3]]} ${GEN.czyj[m[4]]}`; }
function genBuild(e, id) {   // the checked steps → a definition of the frame of places (venue.js), its rules made of the steps
  const net = Object.freeze(e.map((s) => Object.freeze(s.slice()))), objects = [], Z = []; let area = null, show = null, ttl = GEN.tdef * GEN.cps, ogl = -1, koniec = 'czas', st = 0;
  for (const [v, a, b, c, d] of e) { const k = GEN.kroki[v];
    if (k === 'grupa') { const ob = GEN.obiekt[a], u = GEN.uklad[c], o = { def: ob, n: b, place: u }; if (d) o.anim = GEN.anim[d];
      if (u === 'stragan') o.side = genKind(ob) === 'rzecz' ? 0 : [1, -1][st++ % 2]; objects.push(o); }
    else if (k === 'miejsce') { const z = GEN.znak[b]; area = { from: GEN.from[GEN.skad[a]], pick: 'poza_kadrem' }; show = { znak: z, gps: true, legenda: genName(e), kol: GEN.kol[z] }; }
    else if (k === 'zasada') Z.push({ typ: GEN.typ[a], gdy: GEN.gdy[b], pkt: c });
    else if (k === 'czas') ttl = a * GEN.cps; else if (k === 'ogloszenie') ogl = a; else if (k === 'koniec') koniec = GEN.koniec[a]; }
  const d = { id, rozm: 'M', slowa: [], area, objects, ttl, show, net, gen: { dig: id.slice(4), kroki: genSteps(e) }, rules: genRules(Z, ogl, koniec) };
  d.rozm = venueNeed(d).ludzie >= 60 ? 'L' : 'M'; return d; }
function genHit(I, P, gdy) {   // does player P meet the rule's condition at place I now?
  if (P.dead) return false; const q = P.foot ? null : P.car ? P.car.st : null, B = GEN.blisko;
  if (gdy === 'pieszo') return !!P.foot && Math.hypot(P.foot.x - I.x, P.foot.y - I.y) <= B.pieszo;
  if (gdy === 'meta') return !!q && !!I.fin && Math.hypot(q.x - I.fin[0], q.y - I.fin[1]) <= B.meta;
  return !!q && Math.hypot(q.x - I.x, q.y - I.y) <= B.dotrze; }
const genNick = (W, P) => (typeof mgNick === 'function' ? mgNick(W, P.id) : 'gracz ' + P.id);
function genRules(Z, ogl, koniec) {   // the rules of the frame (venue.js venueRules): start — the announcement; tick — the rewards and penalties, the end conditions
  const co = (I, d) => d.show.legenda;
  return { start: (W, I, d) => scenSay(W, ogl >= 0 ? 'gen_ogl_' + ogl : 'scen_start', { co: co(I, d), gdzie: scenWhere(I) }),
    tick: (W, I, d) => { if (I.st !== 'on') return; I.gpaid = I.gpaid || [];
      for (const [r, z] of Z.entries()) for (const P of W.players) { const k = r * 1e6 + P.id; if (I.gpaid.includes(k) || !genHit(I, P, z.gdy)) continue; I.gpaid.push(k);
        const s0 = P.score || 0; P.score = z.typ === 'nagroda' ? s0 + z.pkt : Math.max(0, s0 - z.pkt);
        event(W, 'door', `${co(I, d)}: ${z.typ === 'nagroda' ? '+' : '−'}${z.typ === 'nagroda' ? z.pkt : s0 - P.score} pkt`, P.id);
        scenSay(W, 'gen_' + z.typ, { kto: genNick(W, P), co: co(I, d), pkt: z.pkt });
        if (z.typ === 'nagroda' && koniec === 'nagroda') { venueStop(W, I.n, 'nagroda'); return; } }
      if (koniec === 'pusto' && (I.mat || !d.objects.some((o) => o.def === 'pieszy'))) {   // its people all dead (the column's too — it has no spots)
        const T = venueTagged(W, I.n).peds; if (T.length && T.every((p) => p.mode === 'dead' || p.mode === 'carried' || p.mode === 'burning')) venueStop(W, I.n, 'pusto'); } },
    end: (W, I, d, why) => { scenSay(W, why === 'stop' ? 'scen_stop' : 'scen_koniec', { co: co(I, d), k: I.dead.length });
      if (why !== 'stop' && ((I.nmat || 0) > 0 || I.col != null || (I.gpaid || []).length) && W.gen) W.gen.ok[I.def] = { n: I.n, why, ofiar: I.dead.length, c: W.cycle }; } }; }
function genDefine(e) {   // checked steps → the definition registered (once per page, by its digest); the view's hooks told
  const id = 'gen:' + genDig(e); if (VENUE.defs[id]) return VENUE.defs[id]; const d = genBuild(e, id); VENUE.defs[id] = d; GEN.ids.push(id);
  for (const f of GEN.hooks) f(d); return d; }
function genAccept(x) {   // a guest: the steps from the host's frame, checked again → the id kept, or null (a bad or one too many: nothing kept)
  if (!GEN.on || !Array.isArray(x) || x.length > GEN.max || genCheck(x)) return null; const e = x.map((s) => s.slice()), id = 'gen:' + genDig(e);
  if (!VENUE.defs[id] && GEN.ids.length >= GEN.keep) return null; return genDefine(e).id; }
const GENARGS = {}; for (let i = 1; i <= GEN.max; i++) { GENARGS['v' + i] = ['enum', GEN.kroki]; for (const p of 'abcd') GENARGS[p + i] = ['int', 0, 999]; }
function genArgs(e) {   // the steps as numbers → the arguments of gen.def (the unused steps '-' and zeros)
  const a = {}; for (let i = 1; i <= GEN.max; i++) { const s = e[i - 1] || [0, 0, 0, 0, 0]; a['v' + i] = GEN.kroki[s[0]]; [...'abcd'].forEach((p, j) => { a[p + i] = s[j + 1]; }); }
  return a; }
function genFromArgs(a) {   // gen.def's arguments → the steps as numbers or why (after the first '-' nothing but '-' and zeros: one spelling of each)
  const e = []; let gap = false; for (let i = 1; i <= GEN.max; i++) { const v = a['v' + i], p = [...'abcd'].map((q) => a[q + i]);
    if (v === '-') { if (p.some((x) => x)) return 'zły krok'; gap = true; continue; } if (gap) return 'dziura w krokach'; e.push([GEN.kroki.indexOf(v), ...p]); }
  return e; }
const genMine = (W, id) => !!(W.gen && W.gen.ids.includes(id));
const genPollArgs = (W, a) => ({ id: (W.poll ? W.poll.id : 0) + 1, o1: a.id, o2: 'nie', o3: '-', o4: '-', sek: a.sek });
function genPollCheck(W, a, pending) {   // gen.ankieta: the scenario this match's, the fact, the polls' pace and the scenario's class, then poll.open's own check
  if (!GEN.on) return 'wyłączone'; if (!pending && !genMine(W, a.id)) return 'nieznany scenariusz';
  return tempoFakt(W, a, false) || tempoCheck(W, 'A') || tempoCheck(W, tempoRozm(a.id)) || OPS['poll.open'].check(W, genPollArgs(W, a)); }
Object.assign(OPS, {   // the tape (tape.js): the steps as numbers, a scenario's id — never text
  'gen.def': { args: GENARGS, role: GEN.who, cost: 0, cool: 0,
    show: (W, a) => { const e = genFromArgs(a); return 'nowy scenariusz: ' + (typeof e === 'string' || genCheck(e) ? '?' : genName(e)); },
    check: (W, a) => { if (!GEN.on) return 'wyłączone'; const e = genFromArgs(a); if (typeof e === 'string') return e; const why = genCheck(e); if (why) return why;
      const id = 'gen:' + genDig(e); return !genMine(W, id) && W.gen && W.gen.ids.length >= GEN.mecz ? `za dużo scenariuszy w meczu (${GEN.mecz})` : null; },
    run: (W, a) => { const d = genDefine(genFromArgs(a)), G = W.gen || (W.gen = { ids: [], ok: {} }); if (!G.ids.includes(d.id)) G.ids.push(d.id); return null; } },
  'gen.ankieta': { args: { ...TEMPOF, id: ['enum', () => GEN.ids], sek: ['int', 6, 20] }, role: MG.who, cost: 0, cool: 0,
    show: (W, a) => 'MG wymyślił: ' + VENUE.defs[a.id].show.legenda, check: (W, a) => genPollCheck(W, a, GEN.pending === a.id),
    run: (W, a) => { const p = genPollArgs(W, a); W.poll = { id: p.id, o: [a.id, 'nie'], c0: W.cycle, end: W.cycle + a.sek * POLL.cps, st: 'open', res: null };
      pollSay(W, 'ankieta_gen', { co: pollName(a.id), s: a.sek }); tempoNote(W, 'A'); return null; } } });
{ const S = OPS['scen.start'], c0 = S.check, F = OPS['poll.fail'];   // the catalog's own ops take a generated id too — one this match defined (gen.def)
  S.args.id = ['enum', () => SCEN.ids.concat(GEN.ids)]; S.check = (W, a) => (genIs(a.id) && !genMine(W, a.id) ? 'nieznany scenariusz' : c0(W, a));
  F.args.co = ['enum', () => POLL.opts().concat(GEN.ids)]; }
function genTry(e, f) {   // f(id) with the definition known for its duration only (a proposal checked before anything is kept) → f's answer
  const id = 'gen:' + genDig(e), had = !!VENUE.defs[id]; if (!had) { VENUE.defs[id] = genBuild(e, id); GEN.ids.push(id); } GEN.pending = id;
  try { return f(id); } finally { GEN.pending = null; if (!had) { delete VENUE.defs[id]; GEN.ids.pop(); } } }
function genModel(W, o, F) {   // mg_model.js mgmCmds: the model's nowy_scenariusz {kroki} → [gen.def, gen.ankieta] (both checked now) or why; nothing kept on a refusal
  const r = genMake(o.kroki); if (r.why) return r.why; const a = genArgs(r.e), p = { ...F, id: r.id, sek: POLL.sek };
  const no = mgmValid(W, 'gen.def', a) || genTry(r.e, () => mgmValid(W, 'gen.ankieta', p)); if (no) return no;
  return [{ op: 'gen.def', a, pre: true }, { op: 'gen.ankieta', a: p, pre: true }]; }
function genAuto(seed) {   // the automat's grammar: one of four shapes, its numbers from h32(RND.GEN, seed, k) → readable steps (valid by construction)
  let k = 0; const R = (n) => h32(RND.GEN, seed | 0, ++k) % n, pick = (L) => L[R(L.length)], s = 30 * (2 + R(7)), out = [];
  const miejsce = (skad, znak) => ({ krok: 'miejsce', skad, znak, co: pick(GEN.co), czyj: pick(GEN.czyj) }), sh = R(4);
  if (sh === 0) out.push({ krok: 'grupa', obiekt: 'pieszy', n: 20 + R(61), uklad: 'rzedy', anim: 'kopie' }, miejsce(pick(['pola', 'parki']), 'kartofel'),
    { krok: 'zasada', typ: 'nagroda', gdy: 'dotrze', pkt: 50 * (1 + R(6)) });
  else if (sh === 1) out.push({ krok: 'grupa', obiekt: pick(['wozek', 'zombie']), n: 6 + R(11), uklad: 'kolumna' }, { krok: 'grupa', obiekt: 'pieszy', n: 4 + R(7), uklad: 'tlum' },
    miejsce(pick(['parki', 'trawniki']), 'kolo'), { krok: 'koniec', gdy: 'pusto' });
  else if (sh === 2) out.push({ krok: 'grupa', obiekt: pick(['A', 'B', 'C', 'ICE']), n: 2 + R(3), uklad: 'linia_startu' },
    { krok: 'grupa', obiekt: 'pieszy', n: 4 + R(7), uklad: 'pobocze' }, miejsce('ulice', 'flaga'), { krok: 'zasada', typ: 'nagroda', gdy: 'meta', pkt: 100 * (1 + R(5)) },
    { krok: 'koniec', gdy: 'nagroda' });
  else out.push({ krok: 'grupa', obiekt: pick(['crate', 'melon', 'bin']), n: 2 + R(2), uklad: 'stragan' }, { krok: 'grupa', obiekt: 'pieszy', n: 4 + R(7), uklad: 'tlum' },
    miejsce(pick(['targ', 'parki']), 'piesc'), { krok: 'zasada', typ: 'kara', gdy: 'pieszo', pkt: 50 * (1 + R(4)) });
  out.push({ krok: 'czas', s }, { krok: 'ogloszenie', nr: R(GEN.ogl.length) }); return out.slice(0, GEN.max); }
function genHear(W, L, Q, send) {   // mg_auto.js mgAutoStep (the host): „/wymyśl” — the automat composes one (genAuto) that can start here, and asks
  if (!GEN.on || typeof L.text !== 'string' || !GEN.ask.test(L.text) || !Q || Q.bot) return false;
  for (let t = 0; t < 8; t++) { const r = genMake(genAuto(h32(RND.GEN, W.seed | 0, W.cycle, t))); if (r.why) continue;
    const dno = OPS['gen.def'].check(W, genArgs(r.e)); if (dno) { send('poll.fail', { id: 0, co: '-', why: pollWhy(dno) }, 'auto'); return true; }   // (D470: 8 in the match)
    const a = { ft: 'brak', fa: 0, fb: 0, id: r.id, sek: POLL.sek };
    const no = genTry(r.e, (id) => (pollHere(id) ? venueCheck(W, id) || genPollCheck(W, a, true) : 'brak miejsca na tej planszy')); if (/^brak miejsca/.test(no || '')) continue;
    if (no) { send('poll.fail', { id: 0, co: '-', why: pollWhy(no) }, 'auto'); return true; }
    const m = send('gen.def', genArgs(r.e), 'auto'); if (m && m.seq) send('gen.ankieta', a, 'auto'); return true; }
  send('poll.fail', { id: 0, co: '-', why: 'miejsce' }, 'auto'); return true; }
function genExport(W) {   // the host's export (view_gen.js): the scenarios of this match that ran to their end → a plain object for a JSON file to review
  const G = W && W.gen; if (!G) return null; const ok = G.ids.filter((id) => G.ok[id] && VENUE.defs[id]);
  return { furki: 'scenariusze generowane (Z321)', wersja: 1, plansza: MAPNOW.id, uwaga: 'do przejrzenia — '
    + 'dopisanie do katalogu (scen.js) to osobny commit człowieka', scenariusze: ok.map((id) => { const d = VENUE.defs[id];
    return { id, nazwa: d.show.legenda, rozm: d.rozm, kroki: genSteps(d.net), liczby: d.net.map((s) => s.slice()), wynik: G.ok[id] }; }) }; }
// the persona's words (every persona the same until one says them its own way — mg_wujek.js PERSONY); the model's command (mg_model.js)
for (const P of Object.values(typeof PERSONY !== 'undefined' ? PERSONY : {})) { GEN.ogl.forEach((t, i) => { P.linie['gen_ogl_' + i] = [t]; });
  Object.assign(P.linie, { gen_nagroda: ['{kto}: {co} — +{pkt} pkt od wujka.'], gen_kara: ['{kto} wlazł na {co} i płaci: −{pkt} pkt.'],
    ankieta_gen: ['Wujek wymyślił: {co}! 1 TAK · 2 NIE — {s} s.', 'Nowy pomysł wujka: {co}. Robimy? 1 TAK · 2 NIE, {s} s.'] }); }
if (typeof MGM === 'object' && GEN.on) {
  Object.assign(MGM.kom, { nowy_scenariusz: 'gen.def' }); MGM.ext['gen.def'] = genModel;
  MGM.sysExt.push(' "nowy_scenariusz" {"kroki": [≤ 6 kroków ze słownika "nowy_scenariusz" w danych], "tekst"?} — rzadko, własny pomysł: gracze głosują, czy go zagrać.');
  MGM.ctxExt.push((W, R) => (R.kind === 'czat' ? {} : { nowy_scenariusz: { kroki_max: GEN.max, slownik: {
    grupa: { obiekt: GEN.obiekt, n: 'ludzie 1–120, wozek|zombie 1–20, auta (A, B, C, ICE, ROLLER) 1–6, rzeczy 1–24', uklad: GEN.wolno, anim: GEN.anim },
    miejsce: { skad: GEN.skad, znak: GEN.znak, co: GEN.co, czyj: GEN.czyj }, zasada: { typ: GEN.typ, gdy: GEN.gdy, pkt: '50–500' }, czas: { s: '30–300' },
    ogloszenie: { nr: `0–${GEN.ogl.length - 1}` }, koniec: { gdy: GEN.koniec } }, zasady: 'jedno miejsce, 1–4 grupy; linia_startu i pobocze tylko skad ulice; meta tylko z linia_startu',
    przyklad: genAuto(1) } })); }
