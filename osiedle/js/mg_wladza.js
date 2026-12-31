// @furki rank=1029 core
// @furki export=WLADZA,wladzaStep,wladzaOf
// @furki switch=MGWLADZA url=mgwladza default=on z=Z458 d=D1981 v=v275 — MGWLADZA=0: the game master as v275 — no rocket raid, no geese, no clock spun or stopped:
// @furki switch=MGWLADZA — those commands unknown to the model, the parser and his own initiative (the ops stay on the tape for a replay, refused)
// furki — v275n (Michał 27.12 13:35 „Wujek musi mieć większą władzę!”, 14:04 „manipulować czasem…”; docs/AGENTOWE-FURKI.md v2 §6 „Deszcz rakiet”,
// „Lodziarz i gęsi”; D1980–D1983, OWN — to his veto). Three more hands of the game master, ops of the tape as mg_moc.js's (checked by the host,
// run at the step, recorded — a replay needs no model; a player's wish under his own pace, the uncle's own idea under the pace's class; each with
// its notice in the chat, a line in the feed, and over by itself):
//   moc.nalot {dla, n}       — a rocket raid on a player: n rockets (3–12), one every WLADZA.nalot.gap steps, each falling 1,6–6 b from where he
//                              is when it is aimed, a red flicker and a whine for a second before it bursts (weapons.js blast — nobody's: no
//                              points, no police); at most WLADZA.nalot.max raids at once; his death ends it
//   moc.gesi  {dla, sek}     — „Lodziarz i gęsi” on the player's own car: it plays the ice-cream tune for sek s and the passers-by follow it
//                              like geese (icecream.js callPeople / stepIcePed — the trick Michał loves, Z102, untouched); on foot it waits for
//                              him to get back in; sek 0 — over at once
//   moc.tempo {k, sek}       — the clock: 'szybko' — the day runs WLADZA.tempo.x times as fast (the light, the lamps, the night's drivers follow,
//                              W.dayOff — the guest's copy by NETF 'dz', mg_czar.js), 'stop' — it stands, 'zwykle' — as it was
// Stepped from mg_czar.js czarStep (sim.js tick: the host's world only — W.moc is never sent). Its own initiative (mg_rece.js RECESAM) waits for
// the world's warm-up (RECE.rozgrzewka) like the other acts against the player.
const WLADZA = { on: CITYSW('mgwladza', typeof FURKI_MGWLADZA !== 'undefined' ? FURKI_MGWLADZA : true), cps: 23,
  nalot: { n: [3, 12, 6], r: [1.6, 6], warn: 23, gap: 9, first: 46, max: 2, flick: 4 },   // (rockets; b from him; steps of warning, between two, before the first)
  gesi: { sek: [15, 120, 45] }, tempo: { k: ['szybko', 'stop', 'zwykle'], sek: [10, 90, 40], x: 24 } };   // (x: the clock's speed when it runs fast)
Object.assign(RND, { WLADZA: 171 });   // (rnd.js: its own stream — where a rocket falls)
const wlF = { prosba: ['int', 0, 1], cicho: ['int', 0, 1], i: ['int', 0, 63] };
const wlS = (W) => { const S = mocSt(W); if (!S.wl) S.wl = { nalot: [], gesi: {}, tempo: null }; return S.wl; };   // (W.moc: the host's, never sent)
const wlOff = () => (!WLADZA.on || !MOC.on ? 'wyłączone' : null);
const wlCof = (a, undo) => !!(undo && a.prosba);   // (a player ending it — never under the pace, as mg_czar.js czarCof)
Object.assign(MOC.klasy, { nalot: 'M', gesi: 'S', tempo: 'S' }); MOC.inny.push('gesi'); MOC.odDla.push('tempo');
Object.assign(MOC.protK, { nalot: (a) => 'w' + a.dla, gesi: (a) => 'g' + a.dla, tempo: () => 'czas' });
Object.assign(MOC.lim, { nalot: 90 }); MOC.limK.nalot = () => 'nalot'; MOC.limK.tempo = () => 'czas';   // (a raid once in 90 s for each player; the clock: the
// same minute as mg_czar.js moc.czas)
const wlNick = (W, id) => (typeof mgNick === 'function' ? mgNick(W, id) : 'gracz ' + id);
Object.assign(OPS, {
  'moc.nalot': { args: { dla: ['player', false], n: ['int', WLADZA.nalot.n[0], WLADZA.nalot.n[1]], od: ['player', true], ...wlF }, role: MOC.who, cost: 0, cool: 0,
    show: (W, a) => `nalot na ${wlNick(W, a.dla)} (${a.n})`,
    check: (W, a) => { const no = wlOff(); if (no) return no; if (!mocLive(mocP(W, a.dla))) return 'gracza nie ma'; const L = W.moc && W.moc.wl ? W.moc.wl.nalot : [];
      if (L.some((R) => R.dla === a.dla)) return 'już leci'; if (L.length >= WLADZA.nalot.max) return 'za dużo nalotów'; return mocPace(W, a, 'nalot'); },
    run: (W, a, m) => { const S = wlS(W); S.nalot.push({ dla: a.dla, n: a.n, k: 0, next: W.cycle + WLADZA.nalot.first, c0: W.cycle, seq: (m && m.seq) | 0, cur: null });
      mocNote(W, a, 'nalot'); mocSay(W, a, 'moc_nalot', { n: a.n }); event(W, 'hit', `NALOT na ${wlNick(W, a.dla)}! ${a.n} rakiet z nieba — uciekaj!`); return null; } },
  'moc.gesi': { args: { dla: ['player', false], sek: ['int', 0, WLADZA.gesi.sek[1]], od: ['player', true], ...wlF }, role: MOC.who, cost: 0, cool: 0,
    show: (W, a) => `${wlNick(W, a.dla)}: ${a.sek ? 'gęsi ' + a.sek + ' s' : 'koniec gęsi'}`,
    check: (W, a) => { const no = wlOff(); if (no) return no; const P = mocP(W, a.dla); if (!mocLive(P)) return 'gracza nie ma';
      const on = !!(W.moc && W.moc.wl && W.moc.wl.gesi[a.dla]); if (!a.sek) return on ? null : 'już tak jest'; if (a.sek < WLADZA.gesi.sek[0]) return 'za krótko';
      if (on) return 'już tak jest'; if (P.foot || !P.car) return 'pieszo — melodyjka gra z auta'; return mocPace(W, a, 'gesi'); },
    run: (W, a) => { const S = wlS(W); if (!a.sek) wlGesiEnd(W, a.dla); else S.gesi[a.dla] = { end: W.cycle + a.sek * WLADZA.cps, V: null };
      if (!wlCof(a, !a.sek)) mocNote(W, a, 'gesi'); mocSay(W, a, a.sek ? 'moc_gesi' : 'moc_gesi_nie');
      event(W, 'pick', a.sek ? 'Z Twojego auta gra melodyjka lodziarza — ludzie idą za Tobą jak gęsi' : 'Melodyjka ucichła — gęsi się rozchodzą', a.dla); return null; } },
  'moc.tempo': { args: { k: ['enum', WLADZA.tempo.k], sek: ['int', WLADZA.tempo.sek[0], WLADZA.tempo.sek[1]], dla: ['player', true], ...wlF }, role: MOC.who, cost: 0,
    cool: 0, show: (W, a) => `zegar: ${a.k}`,
    check: (W, a) => { const no = wlOff(); if (no) return no; const T = W.moc && W.moc.wl ? W.moc.wl.tempo : null;
      if (a.k === 'zwykle' ? !T : T && T.k === a.k) return 'już tak jest'; return wlCof(a, a.k === 'zwykle') ? null : mocPace(W, a, 'tempo'); },
    run: (W, a) => { const S = wlS(W); S.tempo = a.k === 'zwykle' ? null : { k: a.k, end: W.cycle + a.sek * WLADZA.cps };
      if (!wlCof(a, a.k === 'zwykle')) mocNote(W, a, 'tempo'); mocSay(W, a, 'moc_tempo_' + a.k);
      event(W, 'door', a.k === 'szybko' ? 'Wujek kręci zegarem — doba leci w kilka minut' : a.k === 'stop' ? 'Wujek zatrzymał zegar — czas stoi'
        : 'Zegar znowu chodzi normalnie.'); return null; } } });
// ---- the step (mg_czar.js czarStep): the raids' rockets, the geese's tune, the clock
function wlAim(W, R) {   // where the next rocket of a raid falls: round the player now, from its own stream (the raid's seq, the rocket's number)
  const P = mocP(W, R.dla), p = posOf(W, P), [r0, r1] = WLADZA.nalot.r;
  for (let t = 0; t < 8; t++) { const a = (h32(RND.WLADZA, W.seed | 0, R.seq, R.k, t) % 360) * D2R, d = r0 + (h32(RND.WLADZA, W.seed | 0, R.seq, R.k, t, 1) % 100) / 100 * (r1 - r0);
    const x = p.x + Math.sin(a) * d, y = p.y + Math.cos(a) * d; if (x > 1 && y > 1 && x < WW - 2 && y < WH - 2) return { x, y, at: W.cycle + WLADZA.nalot.warn }; }
  return { x: p.x + r0, y: p.y, at: W.cycle + WLADZA.nalot.warn }; }
function wlNalot(W, S) {
  const N = WLADZA.nalot; S.nalot = S.nalot.filter((R) => { const P = mocP(W, R.dla); if (!mocLive(P)) return false;
    if (!R.cur && W.cycle >= R.next) { R.cur = wlAim(W, R); W.sfx.push({ type: 'whine' }); }
    if (R.cur && W.cycle < R.cur.at && (R.cur.at - W.cycle) % N.flick === 0) W.flashes.push({ x: R.cur.x, y: R.cur.y, r: 0.7, a: 0.9, t: 3 });   // (the warning flicker)
    if (R.cur && W.cycle >= R.cur.at) { blast(W, R.cur.x, R.cur.y, WEAPON.rocket.splash, false); R.k++; R.cur = null; R.next = W.cycle + N.gap;
      if (R.k >= R.n) { event(W, 'hit', 'Nalot się skończył. Zostały leje i cisza.', R.dla); return false; } }
    return true; }); }
function wlGesiEnd(W, id) {   // the tune over: the car stops playing (its passers-by go back — icecream.js stepIcePed hears nothing)
  const S = W.moc && W.moc.wl; if (!S) return; const G = S.gesi[id]; if (G && G.V && G.V.wlGesi === id) { G.V.tuneT = 0; delete G.V.wlGesi; } delete S.gesi[id]; }
function wlGesi(W, S) {
  for (const id of Object.keys(S.gesi)) { const G = S.gesi[id], P = mocP(W, +id);
    if (!P || !mocLive(P) || G.end <= W.cycle) { wlGesiEnd(W, +id); if (P) event(W, 'pick', 'Melodyjka ucichła — gęsi się rozchodzą', P.id); continue; }
    const V = !P.foot && P.car && W.veh.includes(P.car) && P.car.state !== 'wreck' ? P.car : null;
    if (G.V && G.V !== V && G.V.wlGesi === +id) { G.V.tuneT = 0; delete G.V.wlGesi; } G.V = V; if (!V) continue;   // (on foot: it waits for him)
    V.wlGesi = +id; V.tuneT = Math.max(V.tuneT || 0, 2); stimEmit(W, 'tune', V.st.x, V.st.y, V.uid);
    if (W.cycle % ICE.every === 0) callPeople(W, V); if (W.cycle % ICE.tune === 0) W.sfx.push({ type: 'tune' }); } }
function wlTempo(W, S) {
  const T = S.tempo; if (!T) return; const dc = DAYCLOCK.dayC;
  if (T.end <= W.cycle) { S.tempo = null; event(W, 'door', 'Zegar znowu chodzi normalnie.'); return; }
  W.dayOff = (((W.dayOff || 0) + (T.k === 'szybko' ? WLADZA.tempo.x - 1 : -1)) % dc + dc) % dc; }
function wladzaStep(W) {   // mg_czar.js czarStep (the host's step, W.moc there)
  if (!WLADZA.on || !W.moc || !W.moc.wl) return; const S = W.moc.wl; if (S.nalot.length) wlNalot(W, S); wlGesi(W, S); wlTempo(W, S); }
const wladzaOf = (W) => (W.moc && W.moc.wl ? { nalot: W.moc.wl.nalot.length, gesi: Object.keys(W.moc.wl.gesi).map(Number), tempo: W.moc.wl.tempo && W.moc.wl.tempo.k } : null);
// ---- the model's commands, the parser's rows, the uncle's own initiative
if (WLADZA.on && MOC.on) {
  const od = (R) => (R && R.kind === 'czat' && R.dla != null ? R.dla : undefined), cl = (v, r) => (Number.isInteger(v) ? Math.max(r[0], Math.min(r[1], v)) : r[2]);
  Object.assign(MOCK, {
    nalot: (W, o, R, txt) => { const L = mocGracz(W, o.gracz, R); if (!L.length) return 'zły gracz'; const n = cl(o.ile ?? o.n, WLADZA.nalot.n);
      return L.slice(0, WLADZA.nalot.max).map((id, j) => ({ op: 'moc.nalot', a: { dla: id, n, od: od(R), ...mocArgs(o, R, txt || j) } })); },
    gesi: (W, o, R, txt) => { const L = mocGracz(W, o.gracz, R); if (!L.length) return 'zły gracz'; const stop = o.koniec === true || o.sek === 0 || o.rodzaj === 'koniec';
      const sek = stop ? 0 : cl(o.sek, WLADZA.gesi.sek); return L.map((id, j) => ({ op: 'moc.gesi', a: { dla: id, sek, od: od(R), ...mocArgs(o, R, txt || j) } })); },
    tempo: (W, o, R, txt) => { const k = mocEnum(o.rodzaj ?? o.k ?? o.id, WLADZA.tempo.k, { szybciej: 'szybko', przyspiesz: 'szybko', timelapse: 'szybko', szybki: 'szybko',
      zatrzymaj: 'stop', zamroz: 'stop', stoj: 'stop', normalnie: 'zwykle', normalny: 'zwykle', koniec: 'zwykle', zwykly: 'zwykle' }); if (!k) return 'złe tempo';
      return [{ op: 'moc.tempo', a: { k, sek: cl(o.sek, WLADZA.tempo.sek), dla: R && R.dla != null ? R.dla : undefined, ...mocArgs(o, R, txt) } }]; } });
  Object.assign(MOCKOM, { bombardowanie: 'nalot', rakiety: 'nalot', deszcz_rakiet: 'nalot', artyleria: 'nalot', ostrzal: 'nalot', lodziarz: 'gesi', melodyjka: 'gesi',
    tempo_czasu: 'tempo', timelapse: 'tempo', czas_stop: 'tempo' });
  if (typeof MGM === 'object') { for (const k of ['nalot', 'gesi', 'tempo', 'bombardowanie', 'rakiety', 'deszcz_rakiet', 'artyleria', 'ostrzal', 'lodziarz', 'melodyjka',
    'tempo_czasu', 'timelapse', 'czas_stop']) MGM.kom[k] = 'moc';
    MGM.sysExt.push(' WIĘKSZA WŁADZA: "nalot" {"gracz", "ile"?: 3–12} — deszcz rakiet wokół gracza, ostrzeżenie sekundę przed każdą (np. „zbombarduj syna”,'
      + ' „deszcz rakiet na mnie” → {"komenda": "nalot", "gracz": "ja"}); "gesi" {"gracz", "sek"?: 15–120, "koniec"?: true} — z auta gracza gra melodyjka'
      + ' lodziarza i ludzie idą za nim jak gęsi (np. „niech ludzie chodzą za mną jak gęsi”); "tempo" {"rodzaj": "szybko"|"stop"|"zwykle", "sek"?: 10–90}'
      + ' — zegar pędzi (doba w kilka minut) albo stoi (np. „przyspiesz czas” → {"komenda": "tempo", "rodzaj": "szybko"}; „zatrzymaj czas” → "stop").'
      + ' Konkretna godzina („zrób noc”) to nadal "czas".'); }
  const LUDW = /^(wszyscy|wszystkich|ludzie|ludzi|przechodnie|tlum|npc|miasto|kazdy|niech)$/;
  const CZASW = / (czas|czasu|czasem|zegar|zegara|zegarem|zegarek|doba|dobe|doby|tempo) /;
  MOC.parse.push(({ W, s, w, has, kto, Q }) => {   // → a command of the three, or null (the base parser goes on)
    const tgt = () => (kto != null ? kto : mocWho(W, w, Q)) || 'ja';
    if (has(CZASW) && !has(/ (godzin|noc|nocy|dzien|dnia|rano|wieczor|poludni) /)) {
      if (has(/ (przesta\w*|dosc|koniec|wylacz\w*|normaln\w*|pusc|puszcz\w*|odmroz\w*|odblokuj\w*|zwykl\w*) /)) return { komenda: 'tempo', rodzaj: 'zwykle' };
      if (has(/ (zatrzymaj\w*|zatrzymac|stop|zamroz\w*|wstrzymaj\w*|stanie|stanal|zastyg\w*|stoj) /)) return { komenda: 'tempo', rodzaj: 'stop' };
      if (has(/ (przyspiesz\w*|szybciej|zakrec\w*|nakrec\w*|pogon\w*|popedz\w*|leci|lecial|zapierdal\w*|timelaps\w*|przewin\w*) /)) return { komenda: 'tempo', rodzaj: 'szybko' }; }
    if (has(/ (nalot\w*|zbombard\w*|bombard\w*|bombami|artyler\w*|ostrzal\w*|ostrzel\w*|rakietami) /) || has(/ deszcz\w* rakiet/) || has(/ zrzuc\w* (\w+ )?bomb/))
      return { komenda: 'nalot', gracz: tgt() };
    const lud = w.some((x) => LUDW.test(x)), follow = has(/ (chodz\w*|idz\w*|ida|lez\w*|lazl?\w*|maszeruj\w*|podaz\w*|biegn\w*|biega\w*|lec\w*) za (mna|nim|nami|soba|\w+) /);
    if (has(/ (gesi|gesiego|gaski|kaczuszki|kaczki|melodyjk\w*) /) || (lud && follow))
      return { komenda: 'gesi', gracz: tgt(), ...(has(/ (przesta\w*|koniec|dosc|wylacz\w*|stop|zabierz) /) ? { koniec: true } : {}) };
    return null; });
  MOC.goly.push('zrob nalot(?: na @)?');   // (its bare shape — mg_moc.js mocGoly)
  if (typeof RECESAM === 'object') RECESAM.push(   // the automat's own acts (mg_rece.js receSam) — after the warm-up, as the others against the player
    (W, P) => (receZimny(W) ? null : ['moc.nalot', { dla: P.id, n: 5 }]),
    (W, P) => (receZimny(W) || P.foot || !P.car ? null : ['moc.gesi', { dla: P.id, sek: 40 }]),
    (W) => (receZimny(W) ? null : ['moc.tempo', { k: 'szybko', sek: 30 }])); }
for (const P of Object.values(PERSONY)) Object.assign(P.linie, {   // the notices ({nick}: the one it is about) — our words, never the model's
  moc_nalot: ['Nalot na {nick}! {n} rakiet z działki szwagra. Kto przeżyje, ten stawia.',
    '{nick}, wujek dzwonił do kolegi z artylerii. Kolega pije od rana, celuje mniej więcej w ciebie.', 'Deszcz rakiet nad {nick}. Parasol nie pomoże, różaniec może.',
    'Uwaga, {nick}: {n} rakiet w drodze. Jak usłyszysz gwizd, to już po tobie.', '{nick}, wujek odpalił fajerwerki z sylwestra dziewięćdziesiątego dziewiątego. Te nie gasną.',
    'Bombardowanie dywanowe, {nick}. Dywan z przedpokoju też poleciał.', 'Ostrzał na {nick}! Sąsiedzi chowają się w piwnicy, a babcia Halinka nagrywa telefonem.',
    '{nick}, {n} rakiet i każda z dedykacją od wujka. Uciekaj zygzakiem, jak po weselu.', 'Lecą na {nick}! Wujek mówi, że to ćwiczenia. Ksiądz mówi, że to kara.',
    'Wujek wezwał nalot na {nick}. Resztę leja dowiezie kurier.'],
  moc_gesi: ['Wujek puścił melodyjkę z auta {nick}. Ludzie idą za nim jak gęsi za mamą.',
    '{nick} gra jak lodziarz. Całe osiedle drepcze za nim gęsiego. Lodów nie ma, ale nikt nie pyta.', 'Gęsi, gęsi, do domu! A dom to teraz auto, którym jedzie {nick}.',
    '{nick}, masz fanklub. Idą za tobą jak kondukt za trumną, tylko weselej.', 'Melodyjka gra, {nick} jedzie, a tłum za nim jak kaczki. Wujek płacze ze śmiechu.',
    'Pochód pierwszomajowy za {nick}. Kto się potknie, ten pod koła.', 'Ludzie lecą za {nick} jak muchy do kompotu. Hamuj ostrożnie, gęsi są miękkie.',
    'Wujek zrobił z {nick} lodziarza. Dzieci płaczą, emeryci biegną, nikt nie dostanie loda.', '{nick}, za tobą idzie pół dzielnicy. Skręć do rzeki, pójdą i tam.'],
  moc_gesi_nie: ['Melodyjka zgasła. Gęsi wracają do swoich spraw, {nick}.', 'Koniec pochodu, {nick}. Ludzie się rozchodzą, jakby nic.'],
  moc_tempo_szybko: ['Wujek zakręcił zegarem. Doba leci jak emerytura — zanim się obejrzysz, po wszystkim.', 'Czas przyspiesza! Słońce lata po niebie jak pijany gołąb.',
    'Wujek nakręcił zegar po babci. Dzień, noc, dzień — jak trzydniowe wesele w pigułce.', 'Przewijam! Rano, wieczór, rano. Matka nie nadąża z obiadami.',
    'Czas leci jak głupi. Kto się nie zestarzeje, ten nie gra.', 'Szybciej, szybciej! Latarnie mrugają jak dyskoteka w remizie.',
    'Wujek trzyma palec na przewijaniu jak na kasecie wideo. Zaraz wciągnie taśmę.', 'Doba w kilka minut. Kogut zwariował, sowa dostała zawału.',
    'Czas pędzi jak polonez z górki bez hamulców. Trzymajcie się czegoś.'],
  moc_tempo_stop: ['Wujek zatrzymał zegar. Godzina stoi jak kolejka w urzędzie.', 'Czas stanął. Słońce wisi i ani drgnie, jak wujek po trzeciej setce.',
    'Stop! Zegar nie tyka. Rachunki niestety tykają dalej.', 'Wujek wyjął baterię z zegara. Teraz zawsze będzie ta godzina, przynajmniej przez chwilę.',
    'Czas zamrożony jak schabowy w zamrażarce u teściowej.', 'Zegar stoi. Kto miał zdążyć, już nie musi.', 'Czas się zatrzymał. Jak za komuny, tylko półki pełne.',
    'Wujek kazał zegarowi stać. Stoi. Lepiej niż kuzyn w wojsku.'],
  moc_tempo_zwykle: ['Zegar znowu tyka normalnie. Szkoda, było ciekawie.', 'Czas wraca do normy. Wujek idzie spać.'] });
