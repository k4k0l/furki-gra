// @furki rank=1213 core
// @furki export=SCEN5,scen5Leader,zacmOn
// @furki switch=SCEN5 url=scen5 default=on z=Z310 d=D3012 v=v285g — SCEN5=0: the catalog as v281 — no procession, no community work, no traffic patrol,
// @furki switch=SCEN5 — no pig-sticking, no eclipse (scen.start, the polls, the uncle's initiative and the model know only the four of zd)
// furki — v285g (Z310 review D2887: „z katalogu v1 brakuje Procesji, Czynu społecznego, Drogówki, Świniobicia, Zaćmienia”; docs/AGENTOWE-FURKI.md v2
// §6 rows 6, 7, 12, 13, 15; D3012–D3014, OWN — to Michał's veto). Five more rows of the catalog (scen.js scenDef over the frame of places, venue.js):
// data rows, each through a mechanism already in the game — nothing new in the world's own step:
//   procesja  — „Procesja do św. Zdzisława”: 22 pilgrims in white (an object definition of objdef.js: a person's look, a slow march, the
//               column's brain on the pavements — objstep.js objColumn, as the wheelchair parade) and 6 kneeling at its start, 4 min;
//   czyn      — „Czyn społeczny u Sołtysa”: 30 people in rows on a lawn, sweeping (bent to the broom), 4 bins and 2 barrows among them, 150 s;
//   drogowka  — „Drogówka z suszarką”: two police cars across a straight street's start with 4 officers on the kerbs; the leader gets a
//               star at once (police.js raiseWanted), and every player who drives through the blockade one more (once each), 2 min;
//   swinie    — „Świniobicie u Kowalskiego”: 6 butchers round a lot and — on a board with farm animals (animals.js ZOOMAP) — 5 pigs loose
//               among them (pigs.js stepPig in a home of their own, as mg_wladza2.js lets cows out); the first pig killed is the golden
//               one: the nearest player gets a token of the cards (karty.js kAdd); the pigs go when nobody sees them after the end, 2 min;
//   zacmienie — „Zaćmienie nad Zatoką”: the clock jumped to 23:00 (mg_czar.js czarSet — the uncle's own „zrób noc”) and the street lamps out
//               (view_clock.js: its light asks zacmOn), 8 onlookers staring up in a park; at the end the clock back where it would be, 90 s.
// Every one starts ONLY from the tape (scen.start), its place out of everyone's frame, its people tidied by the frame (zd_venue_test V2).
const SCEN5 = { on: CITYSW('scen5', typeof FURKI_SCEN5 !== 'undefined' ? FURKI_SCEN5 : true), cps: 23, blok: 3, swin: { n: 5, r: 3, yard: 4.5 }, zacm: 23 };
const scen5Leader = (W) => W.players.filter((P) => !P.bot && !P.dead).sort((a, b) => (b.score | 0) - (a.score | 0) || a.id - b.id)[0] || null;
const scen5Nick = (W, P) => (typeof mgNick === 'function' ? mgNick(W, P.id) : 'gracz ' + P.id);
Object.assign(VENUE.anim, { zamiata: (W, p) => (W.cycle + p.vk * 5) % 16 < 8, modli: () => false, maszeruje: () => true,   // (sweeping: bent quicker than the hoe)
  tanczy: (W, p) => { p.h = (p.h + ((W.cycle + p.vk * 11) % 46 < 23 ? 40 : -40) + 360) % 360; return (W.cycle + p.vk) % 10 < 5; } });
const zacmOn = (W) => !!W && !!W.venues && W.venues.list.some((I) => I.def === 'zacmienie' && I.st === 'on');   // (view_clock.js: the lamps out)
const scen5End = (lk) => (W, I, d, why) => scenSay(W, why === 'czas' ? lk : 'scen_stop', { co: d.show.legenda, k: I.dead.length, n: I.sp.length, z: I.sp.length - I.dead.length });
if (SCEN5.on) {
  { const p = odefMake({ id: 'pielgrzym', nazwa: 'pielgrzym', wyglad: { baza: 'pieszy', postawa: 'stoi', rekwizyt: 'brak', kolory: ['#efe9dc'], skala: 1 },
    ruch: { rodzaj: 'czlap', vmax: 0.03, przysp: 0.003, skret: 8, kraweznik: 'tak' }, zachowanie: { mozg: 'kolumna', siec: 'chodnik', odstep: 0.55 },
    cechy: { panika: 0.4 }, cialo: { hp: 1, masa: 0.7, po_smierci: 'cialo' } }).def; OBJDEF.CAT.pielgrzym = p; OBJDEF.byDig[p.dig] = p; }
  scenDef({ id: 'procesja', rozm: 'L', slowa: ['procesj', 'pielgrzym', 'odpust', 'ksiadz', 'koscie'], area: { from: ['parki', 'trawniki'], pick: 'poza_kadrem' },
    objects: [{ def: 'pielgrzym', n: 22, place: 'kolumna', min: 22 }, { def: 'pieszy', n: 6, place: 'tlum', r0: 1.4, r1: 2.8, min: 3, anim: 'modli', cols: ['pielg'] }],
    ttl: 240 * 23, show: { znak: 'krzyz', gps: true, legenda: 'Procesja do św. Zdzisława', kol: '#f4efe2' },
    rules: { start: scenStart, end: scen5End('scen_procesja_koniec') } });
  scenDef({ id: 'czyn', rozm: 'M', slowa: ['czynem', 'czynu', 'czynie', 'sprzat', 'spoleczn', 'subotnik', 'miotl'], area: { from: ['parki', 'trawniki'], pick: 'poza_kadrem' },
    objects: [{ def: 'pieszy', n: 30, place: 'rzedy', anim: 'zamiata', min: 12, cols: ['czyn', 'p2', 'czyn', 'p5'] }, { def: 'bin', n: 4, place: 'tlum', r0: 2, r1: 4, min: 1 },
      { def: 'cart', n: 2, place: 'tlum', r0: 2, r1: 4, min: 1 }], ttl: 150 * 23,
    show: { znak: 'miotla', gps: true, legenda: 'Czyn społeczny u Sołtysa', kol: '#e0742a' },
    rules: { start: scenStart, end: scen5End('scen_czyn_koniec') } });
  scenDef({ id: 'drogowka', rozm: 'M', slowa: ['drogowk', 'suszar', 'mandat', 'blokad', 'radiow'], area: { from: ['ulice'], pick: 'poza_kadrem' },
    objects: [{ def: 'POLICE', n: 2, place: 'linia_startu', min: 1 }, { def: 'pieszy', n: 4, place: 'pobocze', min: 3, cols: ['drog'] }], ttl: 120 * 23,
    show: { znak: 'suszarka', gps: true, legenda: 'Drogówka z suszarką', kol: '#5b8cff' },
    rules: { start: (W, I, d) => { scenStart(W, I, d); const L = scen5Leader(W); I.blok = []; I.fin = null;   // (the street's finish: not a race — no mark, no GPS to it)
     
      if (L) { raiseWanted(W, 1, 'drogówka: lider na celowniku', L); scenSay(W, 'scen_drogowka_lider', { kto: scen5Nick(W, L) }); } },
    tick: (W, I) => { for (const P of W.players) { if (P.foot || !P.car || P.dead || I.blok.includes(P.id)) continue;   // through the blockade in a car: a star, once
      if (Math.hypot(P.car.st.x - I.x, P.car.st.y - I.y) > SCEN5.blok) continue; I.blok.push(P.id); raiseWanted(W, 1, 'drogówka: przejazd przez blokadę', P);
      scenSay(W, 'scen_drogowka_mandat', { kto: scen5Nick(W, P) }); } }, end: scen5End('scen_drogowka_koniec') } });
  scenDef({ id: 'swinie', rozm: 'M', slowa: ['swini', 'swin', 'prosiak', 'kielbas', 'rzezni', 'wieprz'], area: { from: ['trawniki', 'parki'], pick: 'poza_kadrem' },
    objects: [{ def: 'pieszy', n: 6, place: 'tlum', r0: 1.6, r1: 3.4, min: 3, cols: ['rzez'] }], ttl: 120 * 23,
    show: { znak: 'swinia', gps: true, legenda: 'Świniobicie u Kowalskiego', kol: '#f19bb0' },
    rules: { start: (W, I, d) => { scenStart(W, I, d); scen5Pigs(W, I); }, tick: scen5PigTick, tidy: scen5PigsGone,
      end: (W, I, d, why) => { scen5End('scen_swinie_koniec')(W, I, d, why); if (I.swin) I.swin.end = W.cycle; } } });
  scenDef({ id: 'zacmienie', rozm: 'M', slowa: ['zacmien', 'ciemn', 'ksiezyc', 'apokalip'], area: { from: ['parki', 'trawniki'], pick: 'poza_kadrem' },
    objects: [{ def: 'pieszy', n: 8, place: 'tlum', r0: 1.4, r1: 3.6, min: 3, anim: 'modli' }], ttl: 90 * 23,
    show: { znak: 'ksiezyc', gps: true, legenda: 'Zaćmienie nad Zatoką', kol: '#9aa6ff' },
    rules: { start: (W, I, d) => { scenStart(W, I, d); const C = DAYCLOCK.dayC, o0 = W.dayOff || 0; czarSet(W, SCEN5.zacm); I.zoff = (((W.dayOff - o0) % C) + C) % C; },
      end: (W, I, d, why) => { const C = DAYCLOCK.dayC; W.dayOff = ((((W.dayOff || 0) - (I.zoff || 0)) % C) + C) % C; W.hour = czarHour(W); scen5End('scen_zacmienie_koniec')(W, I, d, why); } } }); }
function scen5Pigs(W, I) {   // the pigs among the butchers: a home of their own at the place (the zoo's tail — gone again after the end), on a board with animals
  if (!ZOOMAP || !MAPCAP.animals) return; const Z = W.zoo || (W.zoo = zooWorld(W)), S = SCEN5.swin, hi = Z.homes.length, i0 = Z.list.length, y = S.yard;
  Z.homes.push({ kind: 'wallow', a: 'pig', x: I.x, y: I.y, r: S.r, x0: I.x - S.r, x1: I.x + S.r, y0: I.y - S.r, y1: I.y + S.r, rad: S.r, yard: [I.x - y, I.x + y, I.y - y, I.y + y], scen: I.n });
  for (let k = 0; k < S.n; k++) { const t = (k / S.n) * 2 * Math.PI, d = 0.6 + 1.4 * u01(h32(RND.VENUE, I.seed, 77, k)), x = I.x + Math.sin(t) * d, yy = I.y + Math.cos(t) * d;
    Z.list.push({ id: Z.list.length, k: 'pig', home: hi, x, y: yy, px: x, py: yy, h: h32(RND.VENUE, I.seed, 78, k) % 360, st: 'root', t: 20 + k * 9, v: k % 4, i: k }); }
  I.swin = { hi, i0, n: S.n, gold: i0, paid: false, end: null }; }
function scen5PigTick(W, I) {   // the golden pig (the first): killed — the nearest player within 4 b gets a token, once
  const S = I.swin, Z = W.zoo; if (!S || S.paid || !Z || !Z.list[S.gold] || Z.list[S.gold].st !== 'dead') return; S.paid = true; const a = Z.list[S.gold];
  let best = null, bd = 4; for (const P of W.players) { if (P.dead) continue; const q = posOf(W, P), e = Math.hypot(q.x - a.x, q.y - a.y); if (e < bd) { bd = e; best = P; } }
  if (best && typeof kAdd === 'function') kAdd(W, best.id, 1); scenSay(W, best ? 'scen_swinie_zlota' : 'scen_swinie_zlota_nikt', { kto: best ? scen5Nick(W, best) : '' }); }
function scen5PigsGone(W, I, hard) {   // the frame's tidy (venue.js venueTidy, rules.tidy): the pigs of the ended place go when nobody sees them (hard: anyway) → all gone
  const S = I.swin, Z = W.zoo; if (!S || S.gone || !Z) return true; if (!hard && !NEAR.out(W, I.x, I.y, SCEN5.swin.yard)) return false; S.gone = true;
  if (Z.homes.length === S.hi + 1 && Z.list.length === S.i0 + S.n) { Z.list.length = S.i0; Z.homes.length = S.hi; return true; }   // (the zoo's tail: cut off)
  return true; }   // (another herd came after them — mg_wladza2.js cows: they stay in their home on the lot, as the farm's animals do)
for (const P of Object.values(typeof PERSONY !== 'undefined' ? PERSONY : {})) Object.assign(P.linie, {   // the uncle's words (mg_persony.js: the other personas' own)
  scen_procesja_koniec: ['Procesja doszła. Z {n} pielgrzymów do nieba skrótem poszło {k}. Ksiądz mówi, że to się liczy jako cud.',
    'Koniec procesji. {k} rozjechanych świętych, reszta poszła na piwo. Odpust zaliczony.'],
  scen_czyn_koniec: ['Czyn społeczny skończony: {k} z {n} sprzątaczy zostało w trawie. Sołtys mówi, że to też śmieci.',
    'Posprzątane. {k} ofiar czynu. Kiełbasy i tak nie było, więc nikt nie płacze.'],
  scen_drogowka_lider: ['Drogówka wzięła na celownik lidera: {kto}, gwiazdka za samo bycie zajebistym.'],
  scen_drogowka_mandat: ['{kto} przejechał przez blokadę jak przez kartofle. Gwiazdka i mandat do ściany.'],
  scen_drogowka_koniec: ['Drogówka zwija suszarkę. Mandatów nikt nie zapłacił, bo wszyscy mieli wyjebane.'],
  scen_swinie_zlota: ['{kto} ubił złotą świnię! Żeton za kiełbasę. Kowalski płacze, ale kaszanka będzie.'],
  scen_swinie_zlota_nikt: ['Złota świnia padła sama, ze strachu. Nikt nie dostał żetonu, łajzy.'],
  scen_swinie_koniec: ['Koniec świniobicia. {k} rzeźników leży obok świń. W tej wsi to normalne.',
    'Świniobicie skończone. Kto przeżył, ten je kaszankę, kto nie — sam jest kaszanką.'],
  scen_zacmienie_koniec: ['Zaćmienie minęło. Słońce wraca, a {k} gapiów już go nie zobaczy.', 'Jasno znowu. Kto rozjeżdżał w ciemności, niech się nie przyznaje.'] });
