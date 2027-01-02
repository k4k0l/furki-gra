// @furki rank=1105 core
// @furki export=REAK,REAKROWS,REAKPOJ,reakAuto,reakLook,reakPick
// @furki switch=REAK url=reak default=on z=Z313 d=D1820 v=v274i — REAK=0: the uncle says nothing of his own about shot tyres, tunnels, the ferry,
// @furki switch=REAK — the szał, Mietek's workshop, the cash convoy, the bazaar, the building site, the protests, the odd vehicles, the night, the bots (as v273)
// furki — v274i (the MG pillar's audit 29.12, D1820–D1823, OWN — to Michał's veto): what the game got since v270 and the uncle never said a word
// about. His own scripted words (Michał: the uncle's lines are written by Claude, not by a model), the kinds reak_<row> of mg.say — so a replay of
// the tape says the same without this file (mg.js mgText: the persona's line by its index). OBSERVER ONLY, as kronika.js: reakLook compares the
// world with the automat's last look (A.reak, beside the world — never W) and gives the edges — a tyre of HIS car flat or on its rim, he under a
// tunnel's cover, the ferry casting off with him on its deck, his szał, armour or a bomb bought at Mietek's, the convoy stopped by him or its
// money his, a stall of the bazaar or the building site down next to him, a protest by him, the quad, the golf cart, the „suka”, the crane or
// the camper taken, the night falling (to all), his death while a bot's frags rose. reakAuto (mg_auto.js mgAutoStep, at the host between steps)
// says one at most per look and only in a quiet moment (no joke told, no poll open, no call to the model out, REAK.cisza s since his last act);
// a fact not said within REAK.swiezy s is dropped; REAK.odstep s between two of these lines to one player (a line to all counts for all),
// REAK.znowu s between two of one kind; the line itself: none said within REAK.powt s (the world's memory — everyone reads the chat).
const REAK = { on: CITYSW('reak', typeof FURKI_REAK !== 'undefined' ? FURKI_REAK : true), cps: 23, odstep: 45, znowu: 300, cisza: 8, swiezy: 20, powt: 600,
  blisko: { duze: 8, protest: 14 }, moc: 10 };   // (s; b — who is next to a stall or a site, a protest; moc: the uncle's own „przebij mu opony” this recent — no second line)
const REAKROWS = { kapec: { pri: 5 }, felga: { pri: 6 }, tunel: { pri: 2 }, prom: { pri: 3 }, szal: { pri: 7 }, pancerz: { pri: 4 }, bomba: { pri: 6 },
  konwoj: { pri: 8 }, skok: { pri: 9 }, bazar: { pri: 5 }, budowa: { pri: 6 }, klej: { pri: 4 }, marsz: { pri: 3 }, quad: { pri: 3 }, golf: { pri: 3 },
  suka: { pri: 4 }, dzwig: { pri: 4 }, kamper: { pri: 3 }, noc: { pri: 1 }, bot: { pri: 7 },
  limo: { pri: 4 }, limopas: { pri: 6 }, limowrak: { pri: 5 }, swiadek: { pri: 6 } };   // (pri: which one goes first when two wait; limo*: v274k, D1842 — limuzyna.js v274d)
const REAKPOJ = ['quad', 'golf', 'suka', 'dzwig', 'kamper'];   // (pojazdy2.js POJ2ROWS: the row's own flag in V.t)
Object.assign(RND, { REAK: 141 });   // (rnd.js: its own stream — never the automat's jokes' nor the world's)
for (const k of Object.keys(REAKROWS)) if (!MG.kinds.includes('reak_' + k)) MG.kinds.push('reak_' + k);   // (mg.js mg.say: appended — a recorded tape plays as before)
const reakMem = (A) => A.reak || (A.reak = { k: 0, seen: 0, p: {}, opony: new WeakMap(), pan: new WeakSet(), bomb: new WeakSet(), kon: new Set(), prot: new Set(),
  duze: {}, bf: {}, used: {}, last: {}, kind: {}, pend: [], ferry: null, pora: null, limo: new WeakSet(), lwrak: new WeakSet() });
function reakNear(W, x, y, r) { let best = null, bd = r;   // the nearest living human within r
  for (const P of W.players) { if (P.bot || P.dead > 0) continue; const q = posOf(W, P); if (!q) continue; const d = Math.hypot(q.x - x, q.y - y); if (d < bd) { bd = d; best = P; } }
  return best; }
const reakMoc = (W) => !!W.mg && W.mg.out.some((o) => o.lk === 'moc_opony' && W.cycle - o.at < REAK.moc * REAK.cps);
function reakLook(W, M) {   // the edges since the last look → [{ k, dla, c }] (dla null: to all); the first look only remembers
  const out = [], c = W.cycle, base = !M.seen, add = (k, dla) => { if (!base) out.push({ k, dla, c }); }; M.seen = 1;
  const F = W.ferry, cast = !!F && F.phase === 'cross' && M.ferry !== 'cross'; M.ferry = F ? F.phase : null;
  let botKill = false; for (const B of W.players) { if (!B.bot) continue; const f = B.frags | 0; if (M.bf[B.id] != null && f > M.bf[B.id]) botKill = true; M.bf[B.id] = f; }
  const K = W.konwoj && W.konwoj.cur, T = W.protest && W.protest.on ? W.protest : null;
  for (const P of W.players) { if (P.bot) continue; const id = P.id, S = M.p[id] || (M.p[id] = {}), V = !P.foot && P.car && W.veh.includes(P.car) ? P.car : null;
    if (V) { const k = V.opony ? V.opony.k : [], f = k.filter((x) => x > 0).length, r = k.filter((x) => x === 2).length, o = M.opony.get(V);
      if (o && f > o.f && !reakMoc(W)) add('kapec', id); else if (o && r > o.r) add('felga', id); M.opony.set(V, { f, r }); }
    const tin = typeof tunRoof === 'function' && tunRoof(P.foot || V); if (tin && !S.tun) add('tunel', id); S.tun = tin;
    if (cast && typeof onDeck === 'function') { const q = posOf(W, P); if (q && onDeck(q.x, q.y)) add('prom', id); }
    const s1 = P.combo ? P.combo.s1 || 0 : 0; if (s1 > c && s1 !== S.szal) add('szal', id); S.szal = s1;
    if (V && V.t.pancerz && !M.pan.has(V)) { M.pan.add(V); if (typeof warszIn === 'function' && warszIn(W, P)) add('pancerz', id); }
    if (V && V.bomba && V.bomba.by === id && !M.bomb.has(V.bomba)) { M.bomb.add(V.bomba); add('bomba', id); }
    if (V && V.t.limo && V !== S.veh && !M.limo.has(V)) { M.limo.add(V); add(V.uid != null && W.peds.some((p) => p.limoPas === V.uid) ? 'limopas' : 'limo', id); }   // (D1842: its
    // passenger thrown out of the back door — limuzyna.js limoJack — is the better line; a limousine once his: not again)
    const typ = V ? REAKPOJ.find((t) => V.t[t]) : null; if (typ && V !== S.veh) add(typ, id); S.veh = V;
    const dead = P.dead > 0; if (dead && !S.dead && botKill) add('bot', id); S.dead = dead;
    if (typeof SWIADEK === 'object' && SWIADEK.on) { const ws = P.witStop || 0; if (S.wit != null && ws > S.wit) add('swiadek', id); S.wit = ws; }   // Z485 (v281a,
    // D2403): a witness's call to the police stopped (swiadek.js witStop — killed, scared, lost him)
    if (K && K.by === id && !M.kon.has('n' + K.id)) { M.kon.add('n' + K.id); add('konwoj', id); }
    if (K && K.st === 'koniec' && K.why === 'skok' && K.paid && K.paid[id] > 0 && !M.kon.has(`s${K.id}:${id}`)) { M.kon.add(`s${K.id}:${id}`); add('skok', id); }
    if (T && !M.prot.has(`${T.k}:${id}`)) { const q = posOf(W, P); if (q && Math.hypot(q.x - T.x, q.y - T.y) < REAK.blisko.protest) { M.prot.add(`${T.k}:${id}`);
      add(T.kind === 'klej' ? 'klej' : 'marsz', id); } } }
  if (W.duze && typeof DUZE === 'object' && DUZE.on && typeof duzeFix === 'function') for (const X of duzeFix()) { const st = W.duze.st[X.i], s = st ? st.s : null;
    const was = M.duze[X.i]; M.duze[X.i] = s; if (!s || s === was) continue;
    const k = X.k === 'szczeka' || X.k === 'kiosk' ? 'bazar' : X.k === 'rusztowanie' || X.k === 'dzwig' ? 'budowa' : null, Q = k ? reakNear(W, X.x, X.y, REAK.blisko.duze) : null;
    if (Q) add(k, Q.id); }
  for (const V of W.veh) { if (!V.t || !V.t.limo || V.state !== 'wreck' || M.lwrak.has(V)) continue; M.lwrak.add(V);   // a limousine wrecked: his, else the nearest
    const P = W.players.find((Q) => !Q.bot && Q.car === V) || reakNear(W, V.st.x, V.st.y, REAK.blisko.duze); if (P) add('limowrak', P.id); }   // (D1842)
  const pora = typeof zyPora === 'function' && typeof ZYCIE === 'object' && ZYCIE.on ? zyPora(W) : null; if (pora === 'noc' && M.pora && M.pora !== 'noc') add('noc', null);
  M.pora = pora;
  for (const k of Object.keys(REAKROWS)) { const r = REAKROWS[k]; if (r.look) r.look(W, M, (dla) => add(k, dla)); }   // v281l (D2614): another module's row — its own edge
  return out; }
function reakPick(W, M, k) {   // the index of kind k's line to say now: none said within REAK.powt s, else the longest ago (the automat's own stream)
  const L = PERSONY[MG.persona].linie['reak_' + k] || [''], U = M.used[k] || (M.used[k] = {}), c = W.cycle, at = (j) => U[j] ?? -1e12, all = L.map((_, j) => j);
  const free = all.filter((j) => c - at(j) >= REAK.powt * REAK.cps); M.k++;
  return free.length ? free[h32(RND.REAK, W.seed | 0, M.k) % free.length] : all.sort((a, b) => at(a) - at(b))[0]; }
function reakAuto(W, A, play, telling) {   // mg_auto.js mgAutoStep (the host, between steps): the edges seen, one line said when it may
  if (!REAK.on || !MG.on || !W || !W.players || !W.players.some((Q) => !Q.bot)) return; const M = reakMem(A), c = W.cycle, s = REAK.cps;
  for (const f of reakLook(W, M)) M.pend.push(f);
  const gone = (t, g) => t != null && c - t < g * s, who = (f) => (f.dla == null ? '*' : f.dla);
  M.pend = M.pend.filter((f) => c - f.c <= REAK.swiezy * s && !gone(M.kind[who(f) + ':' + f.k], REAK.znowu) && (f.dla == null || W.players.some((Q) => Q.id === f.dla)));
  if (!M.pend.length || A.act === c || telling() || c - A.act < REAK.cisza * s || (W.poll && W.poll.st === 'open') || (typeof mgmBusy === 'function' && mgmBusy())) return;
  const lastAny = Math.max(-1e12, ...Object.values(M.last)), may = (f) => (f.dla == null ? !gone(lastAny, REAK.odstep)
    : !gone(M.last[f.dla], REAK.odstep) && !gone(M.last['*'], REAK.odstep));
  const f = M.pend.filter(may).sort((a, b) => REAKROWS[b.k].pri - REAKROWS[a.k].pri || a.c - b.c)[0]; if (!f) return;
  const j = reakPick(W, M, f.k), m = play('mg.say', f.dla == null ? { k: 'reak_' + f.k, i: j } : { k: 'reak_' + f.k, i: j, dla: f.dla });
  M.pend.splice(M.pend.indexOf(f), 1); if (!m || !m.seq) return;
  M.used[f.k][j] = c; M.last[who(f)] = c; M.kind[who(f) + ':' + f.k] = c; }
if (typeof PERSONY === 'object') for (const P of Object.values(PERSONY)) Object.assign(P.linie, {   // his words ({nick}: the one it is about — said TO him, a vocative)
  reak_kapec: ['{nick}, złapałeś kapcia. Ściąga cię w bok jak ciotkę Halinę do bufetu.',
    'Przestrzelili ci oponę, {nick}. Zapasówkę wujek sprzedał w dziewięćdziesiątym, nie pytaj.',
    'Psss, słyszę stąd, {nick}. Kapeć. Wulkanizator nie pyta, skąd dziura po kuli, tylko bierze stówę.',
    'Guma poszła, {nick}. Jedziesz teraz jak wujek po trzecim weselu, bokiem i z hałasem.'],
  reak_felga: ['Jedziesz na samej feldze, {nick}, iskry lecą jak na sylwestra. Tylko nikt nie bije brawa.',
    'Felga po asfalcie, aż sąsiedzi myślą, że ktoś szlifuje kaloryfer. {nick}, jest trzecia w nocy.',
    'Na feldze daleko nie zajedziesz, {nick}. Chociaż nieboszczyk Zenek tak dojechał do samego Radomia.'],
  reak_tunel: ['{nick}, w tunelu nie ma zasięgu. Matka nie zadzwoni, policja też nie. Raj.',
    'Tunel, {nick}! Nie dotykaj trzeciej szyny, bo się usmażysz jak skwarka na weselu.',
    'Ciemno, wilgotno i śmierdzi szczynami. Tunel, {nick}, jak klatka schodowa u Stasia.',
    'W tunelu cię nie widać, {nick}. Wujek chował tu kiedyś malucha przed komornikiem.'],
  reak_prom: ['{nick}, płyniesz promem. Jak zatonie, to chociaż pogrzeb będzie z widokiem na wodę.',
    'Prom odbija, {nick}! Kapitan pije od rana, więc trzymaj się czegoś mocno.',
    'Na promie policja cię nie goni, {nick}. Nie płynie, bo nie umie pływać.',
    'Rejs promem, {nick}. Kamizelek ratunkowych nie ma, ale wujek wierzy w ciebie. Trochę.'],
  reak_szal: ['{nick}, wpadłeś w szał! Wujek tak miał po pierwszym kieliszku na komunii.',
    'Szał, {nick}! Teraz wszystko liczy się podwójnie, nawet emeryci na pasach.',
    'Patrzcie go, wpadł w szał! {nick}, ksiądz proboszcz już szykuje kropidło.'],
  reak_pancerz: ['{nick}, opancerzyłeś auto u Mietka. Teraz jak czołg, tylko głupszy i z radiem.',
    'Blachy przyspawane, {nick}? Mietek spawa po pijaku. Do wody nie wjeżdżaj, pójdziesz na dno jak kamień.',
    'Pancerz za twoje punkty, {nick}. Za tę kasę mogłeś matce kupić nową wersalkę.'],
  reak_bomba: ['{nick}, bomba w aucie? Wujek nic nie widział. Ale kiełbasę na grilla już kupił.',
    'Mietek wsadził ci bombę pod siedzenie, {nick}. Tylko sam na niej nie siadaj, durniu.',
    'Bomba w aucie, jak na wsi przy sporze o miedzę. Brawo, {nick}.'],
  reak_konwoj: ['{nick}, napadasz na konwój z kasą? Wujek zawsze wiedział, że coś z ciebie będzie.',
    'Konwój stanął, {nick}! Bierz worki i spierdalaj, zanim przyjadą ci z pałami.',
    'Skok na konwój, {nick}. Kuzyn Rysiek zrobił to samo w dziewięćdziesiątym ósmym. Do dziś siedzi.'],
  reak_skok: ['{nick}, kasa z konwoju twoja! Wujek bierze dziesięć procent za milczenie.',
    'Udało się, {nick}! Tylko nie kupuj od razu złotego łańcucha, bo cię namierzą.',
    'Worki w dziupli, {nick}. Kuzyn Rysiek płacze w celi ze wzruszenia.'],
  reak_bazar: ['Rozwaliłeś budę na bazarze, {nick}, a pani Grażyna zbiera gacie z błota. Przeklina cały twój ród.',
    'Bazar w gruzach, {nick}! Ruskie fajki po złotówce, kto pierwszy, ten lepszy.',
    'Pan Zbyszek dwadzieścia lat sprzedawał tam skarpety, {nick}. Komuna go nie ruszyła, a ty tak.'],
  reak_budowa: ['{nick}, budowa poleciała w dół. Majster dopiero otworzył drugie piwo.',
    'Zawaliła się budowa, {nick}! Inwestor mówi, że i tak miało być taniej.',
    'Kto stał na budowie pod spodem, {nick}, ten teraz leży płasko jak naleśnik.'],
  reak_klej: ['{nick}, ostatnie pokolenie przykleiło się do jezdni. Klej trzyma, a ty masz zderzak.',
    'Wujek by przyklejonych odkleił, ale rozpuszczalnik ma tylko do picia. Radź sobie, {nick}.',
    'Mówią, że klimat umiera, a wujek patrzy na twój zderzak, {nick}. Nie tylko klimat.'],
  reak_marsz: ['Manifestacja, {nick}. Transparenty, gwizdki, koniec świata. Wujek proponuje objazd. Przez nich.',
    'Za komuny marsz z transparentami kończył się pałą, {nick}. Dziś musisz sam.',
    'Marsz zablokował ulicę, {nick}. Trąbienie nie pomaga, wujek sprawdzał w osiemdziesiątym pierwszym.'],
  reak_quad: ['{nick}, ukradłeś quada ratownikowi. Topielcy muszą sobie dziś radzić sami.',
    'Quad, {nick}? Ostatni, co nim jeździł po plaży, dalej tam leży.',
    'Ratownik biegnie za tobą, {nick}. Ktoś się topi, ale spokojnie, nie śpiesz się.'],
  reak_golf: ['{nick}, wózek golfowy? Tym się jeździ po trawie za dziesięć tysięcy, nie po ludziach. Ale próbuj.',
    'Prezes z parku dzwoni do adwokata i do kochanki, {nick}. Wózek golfowy był jego.',
    'Wózkiem golfowym uciekasz, {nick}? Policja popłacze się ze śmiechu, zanim cię złapie.'],
  reak_suka: ['{nick}, ukradłeś sukę! Więźniarkę, znaczy. Ktoś puka z tyłu, nie otwieraj.',
    'Jedziesz suką, {nick}. Wujek siedział w takiej w osiemdziesiątym drugim. Śmierdzi tak samo.',
    'Suka policyjna, {nick}! Zgarniaj teraz ludzi z przystanków i wyrabiaj normę.'],
  reak_dzwig: ['{nick}, dźwigiem po mieście? Każdy zakręt to jedna kamienica mniej.',
    'Dźwig samojezdny, {nick}! Ubezpieczyciel zemdlał już drugi raz dzisiaj.',
    'Jedziesz dźwigiem, {nick}. Czterdzieści ton głupoty na kołach. Wujek jest wzruszony.'],
  reak_kamper: ['{nick}, kamperem jak Niemiec na wczasach. Brakuje tylko skarpet do sandałów.',
    'Kamper, {nick}! Z tyłu jest łóżko. Nie pytaj wujka, skąd wie, co się na nim działo.',
    'W kamperze uciekasz przed policją i od razu srasz do kibla, {nick}. Wygoda.'],
  reak_noc: ['Noc w mieście. Emeryci zeszli z ulic, pijaczki wyszły spod sklepu. Polowanie się zmienia.',
    'Ciemno już. Na ulicach tylko pijacy, dokerzy i ci, co nie mają do kogo wracać.',
    'Zrobiła się noc. Matka dawno śpi, więc wujek nikomu nie powie, co robicie.',
    'Noc, a pijani włażą pod koła bez patrzenia. Sami się proszą, ułatwiają robotę.'],
  reak_bot: ['{nick}, zabił cię bot. Kawałek kodu. Wujek się wstydzi, że jesteśmy rodziną.',
    'Bot cię sprzątnął, {nick}! Komputer, który nawet nie pije. Hańba.',
    'Przegrałeś z maszyną, jak dziadek z kombajnem, {nick}. Ale dziadek chociaż był pijany.'],
  reak_limo: ['{nick}, ukradłeś limuzynę! Wujek zawsze wiedział, że skończysz w lepszym towarzystwie. Albo w gorszym.',   // (v274k, D1842)
    'Limuzyna, {nick}? Sześć metrów karoserii, a ty dalej parkujesz na miejscu dla inwalidów.',
    '{nick}, w barku z tyłu jest szampan. Pij, zanim przyjdzie właściciel z adwokatem.',
    'Jedziesz limuzyną jak prezes spółdzielni, {nick}. Brakuje tylko długów i kochanki.'],
  reak_limopas: ['{nick}, wyrzuciłeś grubą rybę na asfalt. Teraz leży i krzyczy jak karp przed Wigilią.',
    'Prezes wyleciał z tylnego siedzenia, {nick}. Pierwszy raz w życiu dotknął chodnika.',
    '{nick}, wywaliłeś pasażera z limuzyny. Tak się kończy wożenie dupy po mieście.',
    'Pasażer wyleciał, a szofer podniósł ręce. Pierwszy uczciwy dzień w jego życiu, {nick}.'],
  reak_limowrak: ['{nick}, rozwaliłeś limuzynę. Leasing płacze, a bank już wysyła windykatora.',
    'Z limuzyny została kupa żelastwa, {nick}. Mietek weźmie na złom, da dwie stówy.',
    'Limuzyna w ogniu, {nick}! Szampan w barku poszedł pierwszy, jak na sylwestra u prezesa.',
    '{nick}, sześć metrów luksusu w kawałkach. Ubezpieczyciel dostał zawału, prezes też.'],
  reak_swiadek: ['{nick}, świadek schował telefon. W tym mieście nikt nic nie widział, jak u nas na klatce w dziewięćdziesiątym.',
    'Nikt nie zadzwonił, {nick}. Wujek zawsze mówił: dobry świadek to świadek z krótką pamięcią.',
    'Telefon na policję nie poszedł, {nick}, gliniarze dalej jedzą pączki. Jedź, tylko już nie po ludziach.',
    'Uff, {nick}. Świadek nie zdążył. Następnym razem nie licz na szczęście, licz na gaz.'] });
