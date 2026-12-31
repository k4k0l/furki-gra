// @furki rank=1940 view
// furki — Z237 (6.12, od Michała przez ChatGPT, GitHub PR #4 D: „informacja radiowa wynika z faktycznego stanu świata, a nie z losowo
// wygenerowanej historyjki”; OWN, D158): the town's news on the car radio. VIEW only (multiplayer/core.mjs VIEW_ONLY): it reads the world
// and never writes it, never draws a number from any world stream (W.R, h32(RND.…)), so the simulation and its traces are byte for byte
// the same with it or without. A small feed of FACTS, each a real change of the world's state seen between two looks (every `every`
// steps): a town event started or ended and why (events_town.js W.cityEvents), a service call made and how it ended (W.calls: fire, med,
// tow, sweep — a unit came, or it lapsed with none), a police chase at level ≥ chaseLv with a unit chasing and its end, road works started
// (crews.js W.roadJobs), the rain starting and stopping (grip.js rainSlot — the clock the picture and the grip share), the drawbridge's
// gates going down (bridge.js W.draw), the ferry held for a boat in its lane (ferry.js W.ferry), the hour; M9 (zkron, D682): a chain of the
// town's events with its cause once it has 3 links (kronika.js kronZdanie — „…: najpierw …, potem …, a na koniec …. Przyczyna: …”). Nothing else: no fact without
// its change, no change made up. Each kind has a priority, a time to live (stale news is dropped), a cooldown (one kind does not flood the
// air) and every fact a key (never twice); the queue holds at most `max`, the least urgent goes first. The words: Polish templates, a few
// variants each, the variant chosen from the fact's id (the same fact, the same line, every time). Our own fictional newsroom, „Radio
// Zatoka 96,6”, whose bulletin our stations (radio.js) relay between their loops: in a car, the radio on one of OUR stations (never over a
// live stream), at the end of the station's loop the music dips (RADIO.newsDuck), the line shows at the bottom (drawNews) and, when the
// reader can (view_lektor.js, Z312: eSpeak-NG; ?lektor=sys: the browser's Polish voice), it is read at the radio's volume (?lektor=0: never); no voice: the caption alone.
// Single player only: the network game has no radio (D129); each client would build its own feed from the world it sees. ?newsfeed=0: off.
function newsFeed(opts = {}) {
  const KINDS = {   // pri: higher first · ttl: steps a fact stays on air before it is stale · cool: steps before another of the kind
    chase4: { pri: 9, ttl: 700, cool: 1200 }, chase: { pri: 8, ttl: 700, cool: 1800 }, evhit: { pri: 7, ttl: 2400, cool: 300 },
    fire: { pri: 7, ttl: 2400, cool: 600 }, med: { pri: 6, ttl: 2400, cool: 600 }, draw: { pri: 6, ttl: 500, cool: 1800 },
    evstart: { pri: 5, ttl: 3000, cool: 300 }, ferry: { pri: 5, ttl: 600, cool: 1800 }, done: { pri: 4, ttl: 2400, cool: 900 },
    tow: { pri: 4, ttl: 2400, cool: 900 }, sweep: { pri: 3, ttl: 2400, cool: 900 }, road: { pri: 4, ttl: 3000, cool: 900 },
    chaseend: { pri: 4, ttl: 900, cool: 1800 }, rain: { pri: 4, ttl: 1200, cool: 2400 }, dry: { pri: 2, ttl: 1500, cool: 2400 },
    evend: { pri: 2, ttl: 2400, cool: 1200 }, hour: { pri: 1, ttl: 500, cool: 2000 }, drag: { pri: 5, ttl: 2400, cool: 600 },   // Z278: a drag race won
    zawod: { pri: 6, ttl: 2400, cool: 300 },   // M3 (zawody.js): your service job done
    korek: { pri: 7, ttl: 1400, cool: 600 },   // Z335 (D346): a bridge blocked by a player's abandoned bus or truck (korek.js) — dropped at its turn when it is gone
    kron: { pri: 7, ttl: 3000, cool: 900 } };   // M9 (zkron, D682): a chain of the town's events with its cause (kronika.js kronZdanie) — Z283; before its own calls' news
  const T = {   // {place}: a street („ulica Portowa”) or a district („dzielnica Ogrody”) — always before a colon or after a dash, so no Polish case
    // ending is ever needed; {area}: the district's name after „dzielnicy”; {lv}: a number; {h}: the hour
    evstart_kiermasz: ['W dzielnicy {area} ruszył kiermasz ze straganami — arbuzy prosto ze skrzynek. Przejeżdżając, zwolnijcie.',
      'Dzwonią słuchacze: w dzielnicy {area} kiermasz! Stragany stoją, sprzedawcy zachwalają arbuzy.',
      'Kiermasz w dzielnicy {area}: szczęki rozstawione, skrzynki arbuzów pełne. Zapraszamy, ale pieszo.'],
    evstart_orkiestra: ['Z dzielnicy {area} wyrusza orkiestra dęta — przemarsz chodnikami, trąbki już grają.',
      'W dzielnicy {area} rusza przemarsz orkiestry dętej. Kierowcy, cierpliwości na przejściach.',
      'Mundury wyprasowane, buława w górze: w dzielnicy {area} maszeruje orkiestra dęta.'],
    evhit_rozbity: ['Pech na kiermaszu w dzielnicy {area}: auto wjechało w stragany, arbuzy na chodniku. Kiermasz zakończony.',
      'Z ostatniej chwili, dzielnica {area}: rozbite skrzynki na kiermaszu, sprzedawcy uciekli. Po handlu.'],
    evhit_ranny: ['Przykra wiadomość z dzielnicy {area}: ucierpiał ktoś z uczestników — {what} przerwany.',
      'Dzielnica {area}: {what} przerwany, ktoś z uczestników ranny. Ludzie się rozbiegli.'],
    evend_kiermasz: ['Kiermasz w dzielnicy {area} już się zwija. Do zobaczenia następnym razem.',
      'Koniec handlu w dzielnicy {area} — kiermasz zakończony zgodnie z planem.'],
    // Z236 C2 (D197): the festival (its closed street by name), the wedding's convoy (its church or registry office), the run
    evstart_festyn: ['{Place}: ulica zamknięta, scena stoi — w dzielnicy {area} festyn! Kierowcy, objazdem.',
      'W dzielnicy {area} festyn ze sceną: orkiestra gra, ludzie się schodzą. Zamknięte — {place}.'],
    evend_festyn: ['Festyn w dzielnicy {area} dobiegł końca — scena się zwija, ulica wkrótce otwarta.',
      'Koniec festynu w dzielnicy {area}. Dziękujemy muzykom, a kierowcom za cierpliwość.'],
    evstart_wesele: ['Klaksony w dzielnicy {area}: rusza orszak weselny, cel — {venue}. Młodej parze wszystkiego najlepszego!',
      'Uwaga kierowcy, w dzielnicy {area} jedzie orszak weselny, cel — {venue}. Trąbią, ale jadą przepisowo.'],
    evend_wesele: ['Orszak weselny z dzielnicy {area} dotarł i się rozjechał. Sto lat dla młodej pary!',
      'Po orszaku weselnym z dzielnicy {area} tylko wstążki na wietrze — goście już na sali.'],
    evstart_bieg: ['Z dzielnicy {area} wystartował bieg uliczny — dresy, numery, pełne tempo. Uważajcie na przejściach.',
      'Bieg uliczny w dzielnicy {area}: biegacze na chodnikach, kibice klaszczą.'],
    evend_bieg: ['Biegacze z dzielnicy {area} na mecie. Gratulujemy wszystkim, którzy dobiegli!',
      'Bieg uliczny z dzielnicy {area} zakończony — chodniki znów dla spacerowiczów.'],
    evhit_rozbity_wesele: ['Pech orszaku weselnego z dzielnicy {area}: stłuczka po drodze, reszta aut jedzie dalej sama.',
      'Z ostatniej chwili, dzielnica {area}: auto z orszaku weselnego rozbite. Młoda para cała, humory gorsze.'],
    evhit_porwany_wesele: ['Skandal w dzielnicy {area}: ktoś ukradł auto z orszaku weselnego! Policja szuka sprawcy.',
      'Z ostatniej chwili, dzielnica {area}: porwano auto weselne — wstążki i baloniki odjechały w nieznanym kierunku.'],
    evend_orkiestra: ['Orkiestra dęta z dzielnicy {area} zakończyła przemarsz. Brawo dla muzyków!',
      'Przemarsz orkiestry dętej z dzielnicy {area} dobiegł końca — na ulicach znów ciszej.'],
    fire: ['Z ostatniej chwili, {place}: pożar samochodu. Wezwano straż pożarną.', '{Place}: płonie auto, straż pożarna wezwana. Omijajcie z daleka.',
      'Słuchacze donoszą o dymie — {place}: pali się samochód, jest wezwanie do straży.'],
    med: ['{Place}: ktoś potrzebuje pomocy, wezwano karetkę.', 'Pilne, {place}: karetka wezwana do poszkodowanego.',
      'Z ostatniej chwili — {place}: zgłoszenie do pogotowia, karetka w drodze.'],
    firecold: ['{Place}: spalony wrak, straż pożarna wezwana, żeby go polać.', 'Po pożarze — {place}: straż jedzie do spalonego wraku.'],
    tow: ['{Place}: rozbite auto czeka na lawetę.', 'Utrudnienie — {place}: wezwano lawetę do rozbitego auta.'],
    sweep: ['{Place}: bałagan na ulicy, wezwano zamiatarkę.', 'Bałagan na ulicy — {place}. Zamiatarka już wezwana.'],
    done_fire: ['{Place}: po pożarze — strażacy polali wrak wodą i odjechali.', 'Straż pożarna zakończyła akcję — {place}.'],
    done_med: ['{Place}: sanitariusze zakończyli akcję, karetka odjeżdża.', 'Karetka skończyła pracę — {place}.'],
    done_tow: ['{Place}: laweta zabrała rozbite auto.', 'Rozbite auto zabrane — {place}. Dziękujemy lawecie.'],
    done_sweep: ['{Place}: zamiatarka posprzątała, ulica czysta.', 'Posprzątane — {place}. Dziękujemy służbom miejskim.'],
    lapsed: ['{Place}: zgłoszenie wygasło — nikt z ekipy nie dojechał.', 'Zgłoszenie — {place} — zamknięte bez przyjazdu służb.'],
    chase: ['Uwaga kierowcy, {place}: trwa pościg policji, poziom poszukiwania {lv}. Zjedźcie na bok.',
      'Pościg! {Place}: radiowozy za uciekającym, poziom poszukiwania {lv}.', 'Policja w akcji — {place}: pościg, poziom poszukiwania {lv}. Ostrożnie.'],
    chase4: ['Gorąco w mieście — {place}: poziom poszukiwania już {lv}, policja ściąga posiłki.',
      'Z ostatniej chwili, {place}: pościg się zaostrza, poziom poszukiwania {lv}.'],
    chaseend: ['Koniec pościgu — {place}. Poszukiwanie odwołane.', '{Place}: pościg zakończony, poziom poszukiwania spadł do zera.'],
    road: ['Roboty drogowe — {place}: ekipa w pomarańczowych kamizelkach, pachołki na chodniku.',
      '{Place}: drogowcy przy pracy, pachołki ustawione. Uważajcie na ludzi.'],
    rain: ['Zaczyna padać. Jezdnie robią się śliskie — hamujcie wcześniej.', 'Nad miastem deszcz! Mokry asfalt, wycieraczki w ruch.'],
    dry: ['Przestało padać, ale asfalt jeszcze mokry. Spokojnie na zakrętach.', 'Deszcz ustał. Jezdnie będą schły jeszcze dłuższą chwilę.'],
    draw: ['Most zwodzony idzie w górę — szlabany w dół, chwila postoju.', 'Uwaga, most zwodzony: dzwonek, szlabany, przęsło zaraz się podniesie.'],
    ferry: ['Prom ma opóźnienie: czeka, aż przepłynie łódka w jego torze.', 'Komunikat żeglugi: prom stoi przy nabrzeżu, przepuszcza łódkę.'],
    drag: ['Na starym lotnisku znów ścigali się na prostą: {who} wygrywa ćwiartkę w {t} sekundy, rywal: {vs}. Wieś Kościelna prosi o ciszę.',
      'Z pasa starego lotniska: {who} wygrywa, ćwierć mili w {t} sekundy; przegrany: {vs}. Rekordziści, uważajcie na dwupłatowiec.',   // (v236: {vs} in the nominative)
      'Słuchacze donoszą o wyścigu na starym lotnisku: zwycięzca — {who}, {t} sekundy na ćwiartce. Rywal, {vs}, obiecuje rewanż.'],   // Z278 (D220)
    // Z335 (D346): {place} the bridge; the queue's length is added after the line (scan: „W kolejce: 3 auta.”) — fictional, as every name here (D334)
    korek_autobus: ['{Place}: porzucony autobus zatarasował przejazd. Kierowcy, objazdem.',
      'Utrudnienie — {place}: autobus bez kierowcy blokuje most. Przewoźnik przeprasza, choć tym razem to naprawdę nie jego wina.'],
    korek_ciezarowka: ['{Place}: porzucona ciężarówka blokuje most. Wybierzcie objazd.',
      'Korek — {place}: ciężarówka bez kierowcy na środku jezdni. Policja szuka właściciela, właściciel szuka wymówki.'],
    korek_betoniarka: ['{Place}: betoniarka blokuje most. Ratusz obiecał trwałe rozwiązanie problemu przejazdu przez most. Beton już wiąże.'],
    kron_wstep: ['Z kroniki miasta.', 'Kronika miasta, Radio Zatoka 96,6.', 'A teraz łańcuch zdarzeń.'],   // M9 (zkron, D682): before the chain's sentence (kronZdanie)
    hour: ['Radio Zatoka 96,6 — jest godzina {h}.', 'Wybiła godzina {h}. Słuchacie Radia Zatoka.', 'Godzina {h}, a Wy z nami: Radio Zatoka 96,6.'] };
  if (typeof JOBDEFS === 'object') for (const d of JOBDEFS) if (d.radio) T['zawod_' + d.id] = d.radio;   // M3: the job's row has its own words
  const N = { KINDS, T, STATION: 'Radio Zatoka 96,6', on: opts.on !== false, every: 30, fresh: 90, max: 6, chaseLv: 2, keep: 300,
    W: null, scanC: -1, S: null, queue: [], seen: new Map(), lastKind: {}, log: [], made: 0 };
  const hash = (s) => { let h = 2166136261; for (let j = 0; j < s.length; j++) h = Math.imul(h ^ s.charCodeAt(j), 16777619); return h >>> 0; };   // (FNV-1a)
  const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
  N.variant = (key, id) => { const L = T[key]; return L ? L[hash(id) % L.length] : ''; };
  N.fill = (s, v) => s.replace(/\{(\w+)\}/g, (m, k) => { const x = v[k.toLowerCase()]; return x == null ? m : k[0] === k[0].toUpperCase() ? cap(String(x)) : String(x); });
  N.text = (key, id, v) => N.fill(N.variant(key, id), v || {});
  const city = () => (typeof CITY !== 'undefined' && CITY ? CITY : null);
  N.areaAt = (x, y) => { const C = city(), A = C && (C.areas || []).find((Q) => x >= Q.x0 && x < Q.x1 && y >= Q.y0 && y < Q.y1); return A ? A.name : ''; };
  N.streetAt = (x, y) => {   // the named street whose carriageway is nearest (within 3 b), else ''
    const R0 = typeof CITYRUNS !== 'undefined' && city() ? CITYRUNS : []; let best = '', bd = 3;
    for (const R of R0) { if (!R.o || !R.o.name) continue; const u = R.hz ? x : y, c = R.hz ? y : x; if (u < R.a - 1 || u > R.b + 1) continue;
      const d = Math.max(0, Math.abs(c - R.c) - (R.w || 0) / 2); if (d < bd) { bd = d; best = R.o.name; } }
    return best; };
  N.placeAt = (x, y) => { const s = N.streetAt(x, y); if (s) return s; const a = N.areaAt(x, y); return a ? 'dzielnica ' + a : city() ? 'centrum miasta' : 'osiedle'; };
  const evDef = (id) => (typeof EVDEFS !== 'undefined' ? EVDEFS.find((d) => d.id === id) : null) || { id, name: id };
  const rainF = (W) => (typeof rainForce === 'function' ? rainForce(W) : RAINS.force);   // (Z281: the world's weather — grip.js; read only)
  const rainOn = (W) => {   // grip.js / view_weather.js: the same clock and switches the picture uses
    if (typeof RAINS === 'undefined' || typeof rainSlot !== 'function') return false; const f = rainF(W); if (f != null) return f > 0; if (!RAINS.on) return false;
    const c = Math.max(0, W.cycle || 0), s = rainSlot(typeof pogSeedOf === 'function' ? pogSeedOf(W) : W.seed | 0, Math.floor(c / RAINS.slot)); return !!s && c >= s[0] && c <= s[1]; };
  const rainFrom = (W) => { if (typeof RAINS === 'undefined' || rainF(W) != null) return -1e9; const c = Math.max(0, W.cycle || 0);
    const s = rainSlot(typeof pogSeedOf === 'function' ? pogSeedOf(W) : W.seed | 0, Math.floor(c / RAINS.slot)); return s ? s[0] : -1e9; };
  const chasing = (W) => (W.veh || []).some((V) => V.cop && V.cop.mode === 'chase');
  const hourOfW = (W) => (typeof hourOf === 'function' ? Math.floor(hourOf(Math.max(0, W.cycle || 0) + (W.dayOff || 0))) : null);   // (zmgmoc round 3: the uncle's jump)
  // ---- the feed: a fact in, or not; stale out; the most urgent out
  N.add = (f, c) => {   // f: { id, kind, key, text, ref } — a duplicate key, a kind in its cooldown, nothing: dropped; the queue's least urgent goes over max
    const K = KINDS[f.kind]; if (!N.on || !K || !f.text) return false; N.log.push({ ...f, c }); if (N.log.length > N.keep) N.log.shift();
    if (N.seen.has(f.key)) return false; N.seen.set(f.key, c); if (N.seen.size > N.keep) N.seen.delete(N.seen.keys().next().value);
    if (N.lastKind[f.kind] != null && c - N.lastKind[f.kind] < K.cool) return false; N.lastKind[f.kind] = c;
    N.queue.push({ ...f, pri: K.pri, t: c, ttl: K.ttl }); N.made++; if (N.onFact && !NEWSNET.own.includes(f.kind)) N.onFact(f, c);   // D973: the host tells his guests
    while (N.queue.length > N.max) { let k = 0; for (let i = 1; i < N.queue.length; i++) { const a = N.queue[i], b = N.queue[k]; if (a.pri < b.pri || (a.pri === b.pri && a.t < b.t)) k = i; }
      N.queue.splice(k, 1); }
    return true; };
  N.expire = (c) => { N.queue = N.queue.filter((f) => c - f.t <= f.ttl && c >= f.t); };
  N.take = (c) => { N.expire(c); if (!N.queue.length) return null; let k = 0;
    N.queue = N.queue.filter((f) => !f.live || !N.W || typeof korekLive !== 'function' || !!korekLive(N.W, f.live[0], f.live[1]));   // Z335: still true?
    if (!N.queue.length) return null;
    for (let i = 1; i < N.queue.length; i++) { const a = N.queue[i], b = N.queue[k]; if (a.pri > b.pri || (a.pri === b.pri && a.t > b.t)) k = i; }   // (urgent first, then the newest)
    return N.queue.splice(k, 1)[0]; };
  N.hear = (f, c) => {   // zmpgracz (D973): a fact the host's feed queued (town_demo.mjs: the control channel's {kind: 'news'}) — checked, then queued as his own
    if (!f || typeof f !== 'object' || typeof f.text !== 'string' || typeof f.kind !== 'string' || !KINDS[f.kind] || NEWSNET.own.includes(f.kind)) return false;
    const text = f.text.replace(/[\u0000-\u001f]/g, ' ').slice(0, NEWSNET.max), key = String(f.key ?? f.id ?? text).slice(0, 80);
    return N.add({ id: key, kind: f.kind, key, text, ref: null }, Number.isFinite(c) ? c : 0); };   // (no ref, no live check: the host made both)
  N.reset = () => { N.W = null; N.S = null; N.scanC = -1; N.queue = []; N.seen = new Map(); N.lastKind = {}; };
  const fact = (out, kind, id, key, v, ref, tkey) => out.push({ id, kind, key: key || id, text: N.text(tkey || kind, id, v), ref });
  N.scan = (W, P) => {   // one look at the world: its facts since the last look (the first look of a world: only what started ≤ fresh steps ago)
    const c = W.cycle || 0, base = !N.S, S = N.S || (N.S = { ev: new Map(), calls: new Map(), road: new Set(), lv: 0, ep: 0, said: false, lv4: false,
      rain: null, draw: null, ferry: -1, hour: null, korek: new Set(), kron: new Set() }), out = [], fresh = (t) => !base || c - t <= N.fresh;
    const evs = W.cityEvents && !W.cityEvents.guest ? W.cityEvents.list : [];
    for (const e of evs) { const was = S.ev.get(e.id), d = evDef(e.def), v = { area: e.area || N.areaAt(e.x, e.y) || 'miejskiej', what: d.name,
      place: e.box ? N.placeAt((e.box[0] + e.box[2]) / 2, (e.box[1] + e.box[3]) / 2) : N.placeAt(e.x, e.y), venue: e.vname || 'kościół' };   // (the festival: its closed street)
      if (was === undefined && e.st === 'on' && fresh(e.t0)) fact(out, 'evstart', `ev${e.id}:${e.seed}:on`, null, v, ['ev', e.id, 'on'], 'evstart_' + e.def);
      if (was !== undefined && was !== e.st && e.st === 'end') { const hit = e.why === 'rozbity' || e.why === 'ranny' || e.why === 'porwany';
        const k = !hit ? 'evend_' + e.def : N.T['evhit_' + e.why + '_' + e.def] ? 'evhit_' + e.why + '_' + e.def : 'evhit_' + e.why;   // (C2: the wedding's own words)
        if (N.T[k]) fact(out, hit ? 'evhit' : 'evend', `ev${e.id}:${e.seed}:${e.why}`, null, v, ['ev', e.id, 'end', e.why], k); }
      S.ev.set(e.id, e.st); }
    for (const C of W.calls || []) { const was = S.calls.get(C.id), place = N.placeAt(C.x, C.y), v = { place };
      if (!was) { S.calls.set(C.id, { kind: C.kind, unit: !!C.unit, done: !!C.done });
        const cold = C.kind === 'fire' && !(C.ref && (C.ref.flameT > 0 || C.ref.burnT > 0 || C.ref.onFire > 0));   // (a cold burnt wreck: crews.js DOUSE's call)
        if (!C.done && KINDS[C.kind] && fresh(C.t)) fact(out, C.kind, `call${C.id}:${C.kind}:${C.t}`, null, v, ['call', C.id, C.kind], cold ? 'firecold' : C.kind); continue; }
      if (C.unit) was.unit = true;
      if (C.done && !was.done) { was.done = true; if (!KINDS[C.kind]) continue;
        fact(out, 'done', `call${C.id}:${C.kind}:${C.t}:${was.unit ? 'ok' : 'lapsed'}`, null, v, ['call', C.id, C.kind, was.unit ? 'ok' : 'lapsed'], was.unit ? 'done_' + C.kind : 'lapsed'); } }
    const lv = P ? P.wanted || 0 : 0, me = P && typeof posOf === 'function' && (P.foot || P.car) ? posOf(W, P) : null, here = me ? N.placeAt(me.x, me.y) : 'miasto';
    if (lv === 0 && S.lv > 0) { if (S.said) fact(out, 'chaseend', `chase${S.ep}:end`, null, { place: here }, ['wanted', 0]); S.ep++; S.said = false; S.lv4 = false; }
    if (lv >= N.chaseLv && !S.said) { if (!fresh(P.wantedT || 0)) S.said = true;   // (a chase already on at the first look: not news)
      else if (chasing(W)) { S.said = true; fact(out, 'chase', `chase${S.ep}:${P.wantedT || 0}`, null, { place: here, lv }, ['wanted', lv]); } }
    if (lv >= 4 && S.said && !S.lv4 && chasing(W)) { S.lv4 = true; if (!base) fact(out, 'chase4', `chase${S.ep}:4`, null, { place: here, lv }, ['wanted', lv]); }
    S.lv = lv;
    for (const j of W.roadJobs || []) { const k = `road${j.c0}:${Math.round(j.x * 10)}:${Math.round(j.y * 10)}`; if (S.road.has(k)) continue; S.road.add(k);
      if (!j.done && fresh(j.c0)) fact(out, 'road', k, null, { place: N.placeAt(j.x, j.y) }, ['road', j.c0]); }
    const rn = rainOn(W); if (S.rain !== null && rn !== S.rain) fact(out, rn ? 'rain' : 'dry', `rain${Math.floor(c / 600)}:${rn ? 1 : 0}`, null, {}, ['rain', rn]);
    else if (S.rain === null && rn && c - rainFrom(W) <= N.fresh) fact(out, 'rain', `rain${Math.floor(c / 600)}:1`, null, {}, ['rain', true]);
    S.rain = rn;
    const D = W.draw, dp = D ? D.phase : null; if (dp === 'warn' && S.draw !== 'warn' && (S.draw !== null || D.t <= N.fresh)) fact(out, 'draw', `draw${c - D.t}`, null, {}, ['draw', 'warn']);
    S.draw = dp;
    const F = W.ferry; if (F && F.phase === 'raise' && F.t > 90 && S.ferry !== F.trips && (!base || F.t <= 90 + N.fresh)) {   // (held for a boat: ferry.js)
      S.ferry = F.trips; fact(out, 'ferry', `ferry${F.trips}`, null, {}, ['ferry', F.trips]); }
    for (const r of (W.drag && !W.drag.guest && W.drag.log) || []) { if ((P && r.pid !== P.id) || !fresh(r.c)) continue;   // Z278: your drag race won (drag.js W.drag.log)
      fact(out, 'drag', `drag${r.n}:${r.c}`, null, { who: 'nasz słuchacz', vs: r.vs, t: String(r.et).replace('.', ',') }, ['drag', r.n]); }
    for (const r of W.zawLog || []) { if ((P && r.by !== P.id) || !fresh(r.c) || !T['zawod_' + r.def]) continue;   // M3 (zawody.js): your service job done
      fact(out, 'zawod', `zaw${r.id}:${r.c}`, null, { place: r.place }, ['zawod', r.id], 'zawod_' + r.def); }
    for (const r of typeof korekLook === 'function' ? korekLook(W) : []) { if (r.koniec != null || r.n < KOREK.min || S.korek.has(r.id)) continue; S.korek.add(r.id);   // Z335: once per
      fact(out, 'korek', r.id, null, { place: r.most }, ['korek', r.id], 'korek_' + r.pojazd); const f = out[out.length - 1];   // blockage (the observer's record: got back in and
      f.text += ` W kolejce: ${korekAuta(r.n)}.`; f.live = r.cur; }   // out again — the same one); f.live: the record's leaving now (korek.js keeps it current)
    if (typeof kronLancuchy === 'function' && KRONIKA.on) { kronLook(W); for (const L of kronLancuchy(W, { min: KRONIKA.radio.min })) {   // M9: a chain of ≥ 3 links, once
      if (S.kron.has(L.root)) continue; S.kron.add(L.root); const k = 'kron' + L.root;
      if (fresh(L.c1)) out.push({ id: k, kind: 'kron', key: k, text: N.variant('kron_wstep', k) + ' ' + kronZdanie(W, L), ref: ['kron', L.root] }); } }
    const h = hourOfW(W); if (h != null && S.hour != null && h !== S.hour) fact(out, 'hour', `hour${Math.floor(c / 2400)}:${h}`, null, { h: String(h) }, ['hour', h]);
    S.hour = h;
    return out; };
  N.observe = (W, P) => {   // every frame (or step): a look every `every` steps — a new world starts a new baseline; facts into the queue
    if (!N.on || !W || N.remote) return 0; if (W !== N.W) { N.reset(); N.W = W; }   // (D973: remote — a guest's copy has not the host's calls, events, chases: his news come from the host)
    const c = W.cycle || 0; if (N.scanC >= 0 && c >= N.scanC && c - N.scanC < N.every) return 0; N.scanC = c;
    let n = 0; for (const f of N.scan(W, P || (W.players && W.players[0]))) if (N.add(f, c)) n++; N.expire(c); return n; };
  return N; }
// zmpgracz (D973; D129 lifted for the network game): own — the kinds about the host himself (his service job: „your … done”), never told to a guest;
// max — a heard line's length at most
const NEWSNET = { own: ['zawod'], max: 400 };
// ---- the bulletin on the air: between two loops of our station, a caption and, when it can, a voice
const NEWS = (() => {
  const q = typeof location === 'object' && location && location.search ? new URLSearchParams(location.search) : null;
  const N = newsFeed({ on: !(q && q.get('newsfeed') === '0') });
  Object.assign(N, { lektor: !(q && q.get('lektor') === '0'), gap: 20000, minT: 4500, perCh: 75, maxT: 14000, duckTo: 0.3, cur: null, curT: -1e9, lastT: -1e9,
    loopK: null, loopS: null, spoken: 0, voiceName: null });
  N.now = () => (typeof performance === 'object' && performance ? performance.now() : Date.now());
  const synth = () => (typeof speechSynthesis === 'object' && speechSynthesis && typeof SpeechSynthesisUtterance === 'function' ? speechSynthesis : null);
  N.voice = () => { const S = synth(); if (!S || !S.getVoices) return null; const L = S.getVoices() || [];   // D330: ONLY a local Polish voice
    return L.find((v) => v && /^pl([-_]|$)/i.test(v.lang || '') && v.localService === true) || null; };   // (a network voice would send the text out: caption alone)
  const sndOn = () => { const o = typeof document === 'object' && document && document.getElementById ? document.getElementById('opt-snd') : null; return !o || !!o.checked; };
  N.volume = () => { const R = typeof RADIO === 'object' && RADIO ? RADIO : null; return sndOn() && R ? Math.max(0, Math.min(1, 0.9 * (R.duck == null ? 1 : R.duck))) : 0; };
  N.speak = (text) => {   // a Polish voice at the radio's volume, or nothing (never an English voice reading Polish, never waiting for it)
    const LK = typeof LEKTOR === 'object' && LEKTOR ? LEKTOR : null, m = LK ? LK.which() : 'sys';   // Z312: Komputerek (view_lektor.js); ?lektor=sys — below
    if (N.lektor && m !== 'sys') { const vol = N.volume(); if (m === 'off' || vol <= 0) return null;
      const h = (LK.speak || LK.say)(text, { persona: 'radio', vol, onend: () => { if (N.cur && N.cur.u === h) N.cur.over = true; } }); if (h) { N.spoken++; N.voiceName = 'komputerek'; } return h; }
    const S = synth(), v = N.lektor ? N.voice() : null, vol = N.volume(); if (!S || !v || vol <= 0) return null;
    try { const u = new SpeechSynthesisUtterance(text); u.voice = v; u.lang = v.lang; u.rate = 1.05; u.pitch = 1; u.volume = vol;
      u.onend = u.onerror = () => { if (N.cur && N.cur.u === u) N.cur.over = true; }; S.cancel(); S.speak(u); N.spoken++; N.voiceName = v.name; return u; }
    catch (e) { return null; } };
  N.stop = () => { const S = synth(), u = N.cur && N.cur.u; if (u && typeof u.stop === 'function') u.stop(); else if (u && S) { try { S.cancel(); } catch (e) { } }   // (Z312: ours, or the browser's)
    N.cur = null; if (typeof RADIO === 'object' && RADIO) RADIO.newsDuck = 1; };
  N.frame = (W, P) => {   // ui.js, every frame after RADIO.frame: look at the world, then the bulletin — started at a loop's end, ended when read
    try { if (!N.on) return; N.observe(W, P); const R = typeof RADIO === 'object' && RADIO ? RADIO : null, s = R && R.cur;
      const stop = (typeof paused !== 'undefined' && paused) || (typeof TITLE === 'object' && TITLE && TITLE.shown), t = N.now();
      const air = !!(R && R.car && s && !s.live && !stop && sndOn());   // (our station playing in your car: a live stream is never talked over)
      const mute = !!(N.cur && N.cur.u && N.cur.u.mute);   // (D333: the reader failed on this line — the caption keeps its reading time)
      if (N.cur) { const d = t - N.curT, said = N.cur.u && !mute ? Math.max(N.maxT, (N.cur.u.dur || 0) + 1500) : N.cur.dur;
        if (!air || (N.cur.over && d > (mute ? N.cur.dur : 1500)) || d > said) { N.stop(); N.lastT = t; } return; }
      if (!air) { N.loopK = null; return; } const len = R.pattern(s).length, k = Math.floor((R.i || 0) / len), edge = N.loopS === s && N.loopK != null && k !== N.loopK;
      N.loopK = k; N.loopS = s; if (!edge || t - N.lastT < N.gap) return;
      const f = N.take(W.cycle || 0); if (!f) return;
      if (f.kind === 'kron' && f.ref && typeof kronAired === 'function') kronAired(W, f.ref[1]);   // M9: the chain gets its last link — the radio told it
      // (D973: a fact heard from the host has no ref)
      N.cur = { f, text: f.text, dur: Math.min(N.maxT, Math.max(N.minT, f.text.length * N.perCh)), u: null, over: false }; N.curT = t; R.newsDuck = N.duckTo;
      N.cur.u = N.speak(f.text); }
    catch (e) { if (!N.err) { N.err = e; if (typeof console === 'object') console.error('wiadomości:', e); } } };   // (the news never stops the game)
  return N; })();
const newsMine = () => typeof W === 'object' && !!W && VP() === ((typeof RADIO === 'object' && RADIO && RADIO.who) || W.players[0]);   // the radio's owner (D973: a guest's own; else the first player — a split screen's left half, the host)
function newsLines(c) {   // the bulletin's box now: its font, lines, width and height (null: off the air, or not your radio) — drawNews, view_msgs.js
  const N = NEWS, C = N.cur; if (!C || !newsMine() || (typeof DOL === 'object' && DOL.on)) return null;   // (zui4: in the bar — no box, nothing to lay out; D973: whose radio)
  const { Wd, Hd } = c, fs = Math.max(13, Wd / 52), lh = fs * 1.3, lay = typeof hudLayout === 'function' && typeof hudMini === 'function';   // Z260: laid out with the
  const room = lay ? hudLayout({ Wd, Hd, mini: hudMini(c) }).strip.w - 28 : Infinity, maxW = Math.max(fs * 12, Math.min(Wd * 0.72, 900, room));   // map and the strip
  g.save(); g.font = `500 ${fs}px "Space Grotesk", Inter, sans-serif`;
  const lines = []; let cur = ''; for (const w of C.text.split(' ')) { const t = cur ? cur + ' ' + w : w; if (cur && g.measureText(t).width > maxW) { lines.push(cur); cur = w; } else cur = t; }
  if (cur) lines.push(cur); const L = lines.slice(0, 4), tw = Math.min(maxW, Math.max(...L.map((l) => g.measureText(l).width), fs * 12)); g.restore();
  return { fs, lh, L, tw, lay, w: tw + 28, h: lh * (L.length + 1) + 12 }; }
function newsSize(c) { const s = newsLines(c); return s ? { w: s.w, h: s.h } : null; }
function drawNews(c) {   // view_hud.js: the bulletin's line, bottom centre over the station's name — your own radio only (Z260: over the left column,
  // clear of the corner map: view_msgs.js hudLayout; a page without it — the old place)
  if (typeof dolBox === 'function' && dolBox(c, 'radio')) { const C = NEWS.cur, a = C && newsMine() ? NEWS.now() - NEWS.curT : -1;   // zui4 (D1050, U-06): ONE line
    if (a >= 0) dolSlide(c, 'radio', '♪', 'Wiadomości — ' + C.text, a, C.dur, { a: Math.min(1, a / 250) }); return; }   // in the bar's radio compartment, not a box over your car
  const N = NEWS, s = newsLines(c); if (!s) return; const age = N.now() - N.curT, { Wd, Hd } = c, { fs, lh, L, tw, h } = s;
  const box = s.lay ? hudLayout({ Wd, Hd, mini: hudMini(c), newsW: s.w, newsH: h }).news : null;
  const y = box ? box.y : Hd - 24 - Wd / 30 - h - (W.game ? Wd / 30 + 8 : 0), cx = box ? box.x + box.w / 2 : Wd / 2;
  g.save(); g.globalAlpha = Math.min(1, age / 250);
  g.fillStyle = 'rgba(14,10,8,0.78)'; g.fillRect(cx - tw / 2 - 14, y, tw + 28, h); g.textAlign = 'center';
  g.fillStyle = '#ffb347'; g.font = `700 ${fs * 0.8}px "Space Grotesk", Inter, sans-serif`; g.fillText(('♪ ' + N.STATION + ' · wiadomości').toUpperCase(), cx, y + lh * 0.85);
  g.fillStyle = '#ffe2b0'; g.font = `500 ${fs}px "Space Grotesk", Inter, sans-serif`; L.forEach((l, i) => g.fillText(l, cx, y + lh * (i + 1.85)));
  g.restore(); }
// A1-lite (v238): this module's draw layers — `function layer_RANK_name(R)` / `hud_RANK_name(c)`, found by render.js in rank order
function hud_2000_news(c) { drawNews(c); }   // Z237: the news bulletin's line while it is on the air
