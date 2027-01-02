// @furki rank=1028 core
// @furki export=RECE,receSpot,receAuta,receSam
// @furki switch=MGRECE url=mgrece default=on z=Z458 d=D1355 v=v271 — MGRECE=0: the game master as before zmgzywy — no vehicle, no crowd, no „myśli…”,
// @furki switch=MGRECE — no wallet/clock/events in the model's data, no dictionary in its prompt (the ops stay on the tape for a replay)
// furki — zmgzywy (Z456, Z458: Michał 27.12 „Czy mistrz gry działa???”, „Jak poprosić o coś mistrz gry? czemu się nie odzywa?”, „Wujek musi
// mieć większą władzę!”; D1355–D1362, OWN). The live harness (experiments/zmgzywy_live.mjs: the real gpt-oss-120b, 21 chat lines, 100 s idle,
// four events) found what the uncle could not do or did not know: „daj mi czołg”, „ogarnij mi furę”, „dorzuć przechodniów” — no hand for it
// („Czołgu nie ma w ofercie”); „ile mam kasy?” — his data had no tokens; „pięć gwiazdek”, „kałach” — words the catalog did not name; a blast,
// a death, an arrest never reached him (fakty.js 'zdarz', D1358); 3–6 s of silence before every answer. Here, as data rows of mg_moc.js:
//   moc.auto  {dla, typ}  — a vehicle of VT parked by the player (a tank with 6 shells, a sports car, a police car, a bus…) — at most RECE.max
//                           of the uncle's standing at once; a free spot 1.4–5 b from him (receSpot: no building, no water, no car, no one)
//   moc.tlum  {dla, n}    — n passers-by (3–12) set down 3–7 b from him, walking their lots' rings (crowd.js newPed, sim.js reroute)
//   „myśli…”              — a chat line to him still unanswered after RECE.ack ms: the uncle says he heard it (mg.say 'mysli', the automat's)
//   the model's data      — portfel (each player's tokens), swiat (the hour), zdarzenia (the chronicle's last 30 s: who crashed, blew up…)
//   the prompt            — a dictionary of the players' words (gwiazdki = the police level, burza = ulewa, kałach = mg, fura = auto …)
//   receSam               — D1364 (the Z336 observation, docs/obserwacja-2912.md: „z MG i bez MG świat jest identyczny”, the same poll at 1:30 and
//                           „Nikt nie głosował” at 1:50 in every district): the automat (no model) at its decision point sometimes ACTS on its own —
//                           a storm, a police raid on a player, a weapon crate, a car set alight, people turning on him, a zombie horde — via the
//                           same ops (prosba 0: the pace's class S, what a player asked for stays — mocPace), at most once in RECE.sam s; its
//                           choices from its own stream seeded by the district the first player stands in (kronGdzie) and the time; the jokes'
//                           and lines' order too (mgAutoOf A.k offset once); one idle player gets no new poll within RECE.poll s
const RECE = { on: CITYSW('mgrece', typeof FURKI_MGRECE !== 'undefined' ? FURKI_MGRECE : true), max: 3, ack: 2500, sam: 150, chec: 60, poll: 600, cisza: 90, tlum: [3, 12, 6], tlumMax: 30, lim: { auto: 60, tlum: 45 },
  typy: { czolg: 'TANK', sportowe: 'A', zwykle: 'B', wolne: 'C', radiowoz: 'POLICE', autobus: 'BUS', dostawczak: 'VAN', karetka: 'AMB', straz: 'FIRE',
    lodziarka: 'ICE', walec: 'ROLLER', pancerna: 'SWAT', widlak: 'FORK', limuzyna: 'LIMO' },   // (limuzyna: v274d, D1772 — limuzyna.js)
  slowa: { czolg: 'czolg', czolgu: 'czolg', tank: 'czolg', sportowe: 'sportowe', sportowa: 'sportowe', szybka: 'sportowe', szybkie: 'sportowe', wyscigowka: 'sportowe',
    fura: 'sportowe', fure: 'sportowe', bryka: 'sportowe', bryke: 'sportowe', auto: 'zwykle', samochod: 'zwykle', radiowoz: 'radiowoz', policyjny: 'radiowoz',
    autobus: 'autobus', bus: 'autobus', dostawczak: 'dostawczak', van: 'dostawczak', karetka: 'karetka', karetke: 'karetka', straz: 'straz', strazacki: 'straz',
    lodziarka: 'lodziarka', lodziarke: 'lodziarka', walec: 'walec', pancerna: 'pancerna', pancerniak: 'pancerna', swat: 'pancerna', widlak: 'widlak',
    limuzyna: 'limuzyna', limuzyne: 'limuzyna', limuzyny: 'limuzyna', limuzyn: 'limuzyna', limo: 'limuzyna', limuzynka: 'limuzyna', limuzynke: 'limuzyna' } };   // (not „wózek”: the form, mg_moc.js)
Object.assign(RND, { RECE: 99 });   // (rnd.js: its own stream — which spot, which line)
const RECENA = / (napus\w*|bij\w*|bic|atak\w*|rzuc\w* sie|wrog\w*|nienawi\w*|tluk\w*|lincz\w*|pobi\w*) /;   // (a crowd ON someone: mg_czar.js 'nastawienie')
const receF = { prosba: ['int', 0, 1], cicho: ['int', 0, 1], i: ['int', 0, 63] };
const receAuta = (W) => W.veh.filter((V) => V.mgr && V.state !== 'wreck' && V.sinkT == null).length;   // (the uncle's vehicles still standing)
function receSpot(W, P, t, seq) {   // a free spot for a vehicle of type t by the player (pure: 32 tries by the op's seq, 1,4–3,2 b then to 5 b) → [x, y, heading] or null
  const p = posOf(W, P), h0 = p.heading || 0, r = Math.max(t.L, t.W) / 2 + 0.12;
  for (let k = 0; k < 32; k++) { const a = (h0 + 90 * (k % 4) + (h32(RND.RECE, W.seed | 0, seq, k) % 60) - 30) * D2R, d = 1.4 + (h32(RND.RECE, W.seed | 0, seq, k, 1) % 100) / 100 * (k < 16 ? 1.8 : 3.6);
    const x = p.x + Math.sin(a) * d, y = p.y + Math.cos(a) * d; if (x < 2 || y < 2 || x > WW - 3 || y > WH - 3) continue;
    if (typeof wetRaw === 'function' && wetRaw(x, y)) continue;
    if (fixedNear(x - r, y - r, x + r, y + r).some((F) => F.x1 >= x - r && F.x0 <= x + r && F.y1 >= y - r && F.y0 <= y + r)) continue;
    if (W.veh.some((V) => Math.hypot(V.st.x - x, V.st.y - y) < r + 0.9) || W.players.some((Q) => { const q = posOf(W, Q); return Math.hypot(q.x - x, q.y - y) < r + 0.3; })) continue;
    return [x, y, Math.round(h0 / 90) * 90 % 360]; }
  return null; }
function receTlumAt(W, P, n, seq) {   // n spots 3–7 b from the player where a walker may stand (no building, no water)
  const p = posOf(W, P), out = [];
  for (let k = 0; k < n * 4 && out.length < n; k++) { const a = (h32(RND.RECE, W.seed | 0, seq, k, 2) % 360) * D2R, d = 3 + (h32(RND.RECE, W.seed | 0, seq, k, 3) % 100) / 25;
    const x = p.x + Math.sin(a) * d, y = p.y + Math.cos(a) * d; if (x < 1 || y < 1 || x > WW - 2 || y > WH - 2 || (typeof wetRaw === 'function' && wetRaw(x, y))) continue;
    if (fixedNear(x - 0.1, y - 0.1, x + 0.1, y + 0.1).some((F) => F.x1 >= x - 0.1 && F.x0 <= x + 0.1 && F.y1 >= y - 0.1 && F.y0 <= y + 0.1)) continue; out.push([x, y]); }
  return out; }
if (RECE.on && typeof MOC === 'object' && MOC.on) {
  Object.assign(MOC.klasy, { auto: 'S', tlum: 'S' }); Object.assign(MOC.lim, RECE.lim); MOC.limK.auto = () => 'auto'; MOC.limK.tlum = () => 'tlum'; MOC.odDla.push('auto', 'tlum');
  Object.assign(OPS, {
    'moc.auto': { args: { dla: ['player', false], typ: ['enum', () => Object.keys(RECE.typy)], ...receF }, role: MOC.who, cost: 0, cool: 0,
      show: (W, a) => `${a.typ} dla ${mgNick(W, a.dla)}`,
      check: (W, a) => { const P = mocP(W, a.dla), t = VT[RECE.typy[a.typ]]; if (!mocLive(P)) return 'gracza nie ma'; if (!t) return 'takiego pojazdu tu nie ma';
        if (receAuta(W) >= RECE.max) return 'wujek nie ma więcej aut'; if (!receSpot(W, P, t, W.cycle)) return 'nie ma gdzie postawić'; return mocPace(W, a, 'auto'); },
      run: (W, a) => { const P = mocP(W, a.dla), id = RECE.typy[a.typ], t = VT[id], s = receSpot(W, P, t, W.cycle); if (!s) return 'nie ma gdzie postawić';
        const V = { uid: typeof kitUid === 'function' ? kitUid(W) : W.nextUid++, id, t, st: kitSt(s[0], s[1], s[2]), dmg: 0, state: 'ok', fireT: 0, mgr: 1 };
        if (t.tank) Object.assign(V, { turret: 0, shells: 6 }); W.veh.push(V); mocNote(W, a, 'auto'); mocSay(W, a, 'moc_auto', { auto: t.name.replace(/^[A-Z] · /, '') }); return null; } },
    'moc.tlum': { args: { dla: ['player', false], n: ['int', RECE.tlum[0], RECE.tlum[1]], ...receF }, role: MOC.who, cost: 0, cool: 0,
      show: (W, a) => `${a.n} ludzi do ${mgNick(W, a.dla)}`,
      check: (W, a) => { const P = mocP(W, a.dla); if (!mocLive(P)) return 'gracza nie ma';
        if (W.peds.filter((p) => p.mgr && p.mode !== 'dead' && p.mode !== 'gone').length + a.n > RECE.tlumMax) return 'za dużo ludzi wujka';
        if (receTlumAt(W, P, a.n, W.cycle).length < a.n) return 'nie ma skąd przyjść'; return mocPace(W, a, 'tlum'); },
      run: (W, a) => { const P = mocP(W, a.dla), L = receTlumAt(W, P, a.n, W.cycle); if (L.length < a.n) return 'nie ma skąd przyjść';
        for (const [x, y] of L) { const p = newPed(W, x, y, 'walk'); p.mgr = 1; if (typeof reroute === 'function') reroute(p); }
        mocNote(W, a, 'tlum'); mocSay(W, a, 'moc_tlum', { n: a.n }); return null; } } });
  const typ = (o) => mocEnum(o.rodzaj ?? o.typ ?? o.pojazd ?? o.id, Object.keys(RECE.typy), RECE.slowa);
  Object.assign(MOCK, {
    auto: (W, o, R, txt) => { const t = typ(o) || (o.rodzaj == null && o.typ == null && typeof o.tekst === 'string' ? mocTekst(o.tekst, { czolg: / czolg/, radiowoz: / radiow/,
      autobus: / autobus/ }) : null) || 'sportowe'; const L = mocGracz(W, o.gracz, R); if (!L.length) return 'zły gracz';
      return [{ op: 'moc.auto', a: { dla: L[0], typ: t, ...mocArgs(o, R, txt) } }]; },
    tlum: (W, o, R, txt) => { if (R && R.kind === 'czat' && MOCK.nastawienie && RECENA.test(' ' + mgNorm(R.tekst || '').join(' ') + ' '))
      return MOCK.nastawienie(W, { ...o, komenda: 'nastawienie', rodzaj: 'wrog' }, R, txt);   // (people set ON him — the live run's „napuść na mnie ludzi” → tlum)
      const L = mocGracz(W, o.gracz, R); if (!L.length) return 'zły gracz';
      const n = Number.isInteger(o.ile) ? Math.max(RECE.tlum[0], Math.min(RECE.tlum[1], o.ile)) : RECE.tlum[2];
      return [{ op: 'moc.tlum', a: { dla: L[0], n, ...mocArgs(o, R, txt) } }]; } });
  Object.assign(MOCKOM, { pojazd: 'auto', czolg: 'auto', samochod: 'auto', fura: 'auto', przechodnie: 'tlum', ludzie_tu: 'tlum', tlumy: 'tlum' });
  if (typeof MGM === 'object') { for (const k of ['auto', 'pojazd', 'czolg', 'samochod', 'fura', 'tlum', 'przechodnie', 'tlumy']) MGM.kom[k] = 'moc';
    MGM.sysExt.push(' POJAZDY I LUDZIE: "auto" {"gracz", "rodzaj": "czolg"|"sportowe"|"zwykle"|"radiowoz"|"autobus"|"dostawczak"|"karetka"|"straz"|"lodziarka"|"walec"'
      + '|"pancerna"} — stawia pojazd obok gracza, wsiada E (np. „daj mi czołg” → {"komenda": "auto", "gracz": "ja", "rodzaj": "czolg"}; „ogarnij furę” → "sportowe");'
      + ' "tlum" {"gracz", "ile"?: 3–12} — więcej zwykłych przechodniów koło gracza (np. „dorzuć ludzi”, „więcej przechodniów”); ludzie NA kogoś'
      + ' („napuść na mnie ludzi”, „niech biją syna”) to "nastawienie" "wrog", nigdy "tlum".'
      + ' SŁOWNIK GRACZY: „gwiazdki”, „pięć gwiazdek”, „list gończy na mnie” = poziom pościgu → "policja" {"poziom": 1–5} (5 gwiazdek = "poziom": 5);'
      + ' „burza” = "ulewa";' + (SNIEG.on ? ' „zima”, „sypnij śniegiem” = "snieg";' : '')   // (D2190: no snow — not in the dictionary)
      + ' „kałach”, „AK”, „karabin”, „automat” = "mg"; „bazooka”, „RPG” = "rocket"; „hajs”, „kasa”, „siano” = "kasa";'
      + ' „fura”, „bryka”, „czołg” = "auto"; „zrób dzień / noc / rano / wieczór” = "czas" (zegar), nie pogoda. Pytanie o stan („ile mam kasy”, „która godzina”, „ile mam gwiazdek”) — "powiedz" z liczbą z danych ("portfel", "swiat",'
      + ' "gracze"). W "zdarzenia" — co się właśnie stało (wybuch, stłuczka, śmierć, areszt): skomentuj krótko i złośliwie.'
      + ' Zawsze po polsku, nawet gdy ktoś pisze po angielsku.');
    MGM.ctxExt.push((W, R) => { const out = { portfel: {}, swiat: { godzina: typeof czarHour === 'function' ? Math.floor(czarHour(W)) : null } };
      for (const P of W.players) if (!P.bot) out.portfel[mgNick(W, P.id)] = { zetony: typeof kartyTok === 'function' ? kartyTok(W, P.id) : 0, punkty: P.score | 0 };
      const ev = typeof kronLook === 'function' ? kronLook(W) : [], c = W.cycle, s = MOC.cps;
      const z = ev.filter((e) => e.kto != null && c - e.c <= 30 * s && W.players.some((P) => P.id === e.kto && !P.bot)).slice(-5)
        .map((e) => ({ co: e.z, kto: mgNick(W, e.kto), od_s: Math.max(0, Math.round((c - e.c) / s)) }));
      if (z.length) out.zdarzenia = z; return out; });
    MGM.ack = RECE.ack; }
  MOC.parse.push(({ s, has, kto, Q, W, w }) => {   // a vehicle or a crowd, asked for with a giving verb (the base rows: weather, police, weapons… go on)
    const daj = / (daj\w*|ogarnij|zalatw\w*|podstaw\w*|wyczaruj|skombinuj|zorganizuj|przywiez\w*|zesl\w*|dorzuc\w*|sciagnij|zawolaj|przysl\w*|chce|potrzebuje|zrob) /;
    if (!has(daj) || has(/ (zabierz|odbierz|nasl|wysl|na (mnie|niego|syna|go)) /)) return null;
    const who = () => (kto != null ? kto : mocWho(W, w, Q)) || 'ja';
    const v = w.map((x) => RECE.slowa[x]).find(Boolean) || (has(/ czolg/) ? 'czolg' : null);
    if (v && !has(/ (polic|gliny|psy|poscig)/)) return { komenda: 'auto', rodzaj: v, gracz: who() };
    if (has(/ (przechodn|pieszych|gapiow|tlum|wiecej ludzi|ludzi tu|ludzi do)/)) return { komenda: 'tlum', gracz: who() };
    return null; });
  MG.kinds.push('mysli');   // (mg.js mg.say: appended — a recorded tape plays as before)
  for (const P of Object.values(PERSONY)) Object.assign(P.linie, {
    mysli: ['Słyszę, {nick}, słyszę. Wujek kombinuje…', 'Już, już, {nick}. Wujek szuka okularów.', 'Chwila, {nick}. Wujek dzwoni do szwagra.',
      'Spokojnie, {nick}, wujek myśli. To trwa.'],
    moc_auto: ['Masz, {nick}: {auto}. Prosto z komisu u Zenka, bez papierów.', '{nick}, {auto} stoi obok. Wsiadaj (E), tylko nie rysuj.'],
    moc_tlum: ['Wujek zwołał {n} ludzi do {nick}. Gapie lecą jak na wypadek.', '{n} przechodniów idzie do {nick}. Festyn, czy co?'],
    fakt_zdarz: ['{nick}, wujek widział. Matka też zobaczy, w Kurierze.', 'No pięknie, {nick}. Tego się nie da odzobaczyć.'] }); }
// v275f (D1922; the newcomer's probe: at 76 s and 82 s of a first game — the tutorial still on its first steps — „Całe miasto nienawidzi Młodego”: 20
// punches in 20 s, health 94 → 10 on foot): in the world's first RECE.rozgrzewka s the uncle's own acts against the player himself (his car alight,
// the town on him, the horde) wait — the weather, a police star and a weapons drop still come; what a player ASKS for is not held (0: as v274)
RECE.rozgrzewka = 180;   // s
const receZimny = (W) => RECE.rozgrzewka > 0 && W.cycle < RECE.rozgrzewka * MOC.cps;
const RECESAM = [   // the automat's own acts (W, P, r) → [op, args] or null; each still checked by the host (mgmValid) and at the step
  (W, P, r) => { const L = ['ulewa', 'snieg', 'mgla', 'deszcz'].filter((w) => (w !== 'snieg' || SNIEG.on)   // (D2190: no snow — the uncle's own weather never it)
    && w !== (typeof pogNow === 'function' ? pogNow(W).id : '')); return ['moc.pogoda', { w: L[r(L.length)] }]; },
  (W, P) => ['moc.policja', { dla: P.id, lv: Math.min(5, (P.wanted || 0) + 1) }],
  (W, P) => ['moc.zdarzenie', { co: 'zrzut', dla: P.id }],
  (W, P) => (receZimny(W) ? null : ['moc.zdarzenie', { co: 'pozar', dla: P.id }]),
  (W, P) => (OPS['moc.nastawienie'] && !receZimny(W) ? ['moc.nastawienie', { dla: P.id, k: 'wrog', sek: 20 }] : null),
  (W, P, r) => (r(3) || receZimny(W) ? null : ['moc.zdarzenie', { co: 'horda', dla: P.id }])];   // (the horde: one time in three it comes up)
function receSam(W, A, play, F, ph) {   // mg_tempo.js tempoAuto, the automat's decision point (no model) → true: handled here (tempoDecide skipped)
  if (!RECE.on || typeof MOC !== 'object' || !MOC.on || typeof mgmValid !== 'function' || (typeof MGM === 'object' && MGM.on)) return false;   // (a model set —
  // even past its limit: the automat's fallback as before, zmg34 M8)
  const people = W.players.filter((Q) => !Q.bot && mocLive(Q)); if (!people.length) return false;
  const S = A.rece || (A.rece = { last: -1e9, k: 0 }), c = W.cycle, s = MOC.cps, p = posOf(W, people[0]);
  const key = typeof kronGdzie === 'function' ? mgmHash(String(kronGdzie(p.x, p.y) || '')) : 0;
  if (!S.seeded) { S.seeded = 1; A.k = (A.k + key % 1009) | 0; }   // (the jokes and the lines: another order in each district — mg_auto.js mgRnd)
  const r = (n) => (n > 0 ? h32(RND.RECE, W.seed | 0, key, Math.floor(c / (15 * s)), ++S.k) % n : 0);
  const idle = !W.players.some((Q) => (Q.wanted || 0) > 0) && !(W.poll && W.poll.st === 'open') && !F.some((f) => f.ft === 'scen') && !(typeof MGM === 'object' && MGM.czat.some((x) => x.c != null && x.c <= c && c - x.c < RECE.cisza * s));   // (only when nothing
  // happens and nobody talks — never into the players' own banter, zmgmoc2 B1)
  if (idle && c - S.last >= RECE.sam * s && (ph === 'spokoj' || ph === 'narastanie') && r(100) < RECE.chec) {
    const P = people[r(people.length)], k0 = r(RECESAM.length);
    for (let j = 0; j < RECESAM.length; j++) { const x = RECESAM[(k0 + j) % RECESAM.length](W, P, r); if (!x) continue;
      const a = { ...x[1], prosba: 0, cicho: 0, i: r(64) }; if (mgmValid(W, x[0], a)) continue;
      play(x[0], a, 'auto'); S.last = c; return true; } }
  return people.length === 1 && !!W.poll && W.poll.c0 != null && c - W.poll.c0 < RECE.poll * s;   // (one idle player: one poll in 10 min, not three)
}
