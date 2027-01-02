// @furki rank=2107 view
// furki — v285g (Z310, D3010–D3016; PLAN-RAMY §3 pt 7: a feature's own scenes file): the game master's sharper tongue, his three other
// personas, the catalog's five new scenarios and the plan's generic verbs — each from the tape as the GM plays it (the host plays the command
// at once — logged in W.tape, Menu → Taśma).
const TRYBSC = {};   // (the scene's stand-in spectator: one link, its limits as any spectator's — view_trybglos.js)
SCENY.push(...(({ me }) => {
  const L = [], tapeNow = (W, op, a) => { const m = tapeSend(W, op, a, 'host'); if (m && m.seq) stepTape(W); return (W.tape || []).find((e) => e.seq === (m && m.seq)); };
  const live = (W, id) => (W.venues ? W.venues.list.filter((I) => I.st === 'on' && I.def === id).length : 0), here = (W) => !!me(W);
  const chat = () => { if (typeof czatOn === 'function') czatOn(); };
  const nearStain = (W) => { const q = W.olej && W.olej.list[0], p = q && posOf(W, me(W)); if (!q) return; const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy);   // (the stain lies
    if (d > 2.6) { p.x = q.x - dx / d * 2.6; p.y = q.y - dy / d * 2.6; } };   // OLEJ.przed 8 b ahead — off a standing car's screen: the car rolled up to 2.6 b before it)
  L.push({ id: 'wujek-18', map: 'zatoka', zg: ['Z310', 'Z313'], night: false, title: 'Wujek Zdzisiek 18+: docinka i bluzg na bluzg',
    check: 'Czat (T) otwarty: wujek od razu szydzi z Ciebie (docinka), a po chwili sam przeklina, opieprzając Cię za przekleństwo („nie używaj takich brzydkich słów, '
      + 'kurwa, bo powiem matce”). Napisz bluzga — drabina rośnie (różowe, wózek, zombie tylko z ?kultura=1), „wujku, dowcip” — suchar.',
    setup: (W) => { chat(); const P = me(W); tapeNow(W, 'mg.say', { k: 'zaczep', i: 9, dla: P.id }); tapeNow(W, 'mg.warn', { dla: P.id, i: 0 }); },
    ok: (W) => here(W) && !!W.mg && W.mg.out.some((o) => o.k === 'warn') });
  for (const [p, imie, co] of [['soltys', 'Sołtys Kazimierz', 'komunikatami przez megafon („Uwaga, uwaga!”), kopanie rowów i czyn społeczny'],
    ['zbyszek', 'Redaktor Zbyszek', 'relacją na żywo z Radia Zatoka — każdy pościg i każda mielonka jak mecz'],
    ['kuzyn', 'Kuzyn Losowy', 'chaosem bez powodu — i częściej coś robi sam (jego temperament w tempie)']])
    L.push({ id: 'persona-' + p, map: 'zatoka', zg: ['Z310'], night: false, title: `Mistrz gry: ${imie} zamiast wujka`,
      check: `Na czacie (T) mówi ${imie} (komenda mg.persona na Taśmie): przedstawia się, szydzi z Ciebie ${co}. Napisz do niego („${p === 'soltys' ? 'sołtysie' : p === 'zbyszek' ? 'redaktorze' : 'kuzynie'}, dowcip”, `
        + 'bluzg, prośba) — odpowiada swoim głosem; na stałe: panel „Mistrz gry” → persona (także „losowy” — inny co mecz) albo ?persona=' + p + '.',
      setup: (W) => { chat(); tapeNow(W, 'mg.persona', { p }); tapeNow(W, 'mg.say', { k: 'zaczep', i: 3, dla: me(W).id }); },
      ok: (W) => here(W) && !!W.mg && W.mg.persona === p });
  const scen = (id, title, check, extra) => L.push({ id: 'scen-' + id, map: 'zatoka', zg: ['Z310', 'Z315'], night: false, title, check,
    setup: (W) => { chat(); tapeNow(W, 'scen.start', { id, pod: 0 }); }, ok: (W) => here(W) && live(W, id) === 1 && (!extra || extra(W)) });
  scen('procesja', 'Scenariusz MG „Procesja do św. Zdzisława”: kolumna pielgrzymów chodnikiem',
    'Krzyż na mapie (M), strzałka GPS: 22 pielgrzymów w bieli idzie wolno kolumną chodnikiem, sześciu modli się przy starcie. Rozjeżdżaj — po 4 min wujek liczy '
      + '„do nieba skrótem”, reszta znika poza kadrem.');
  scen('czyn', 'Scenariusz MG „Czyn społeczny u Sołtysa”: 30 ludzi zamiata w rzędach',
    'Miotła na mapie (M): na trawniku 30 ludzi w pomarańczowych kamizelkach zamiata w rzędach, między nimi kosze i taczki. Po 150 s wujek podsumowuje ofiary czynu.');
  scen('drogowka', 'Scenariusz MG „Drogówka z suszarką”: blokada i gwiazdka dla lidera',
    'Suszarka na mapie (M): dwa radiowozy w poprzek ulicy, policjanci na krawężnikach. Lider od razu dostaje gwiazdkę, a każdy, kto przejedzie przez blokadę autem, '
      + 'jeszcze jedną (raz) — wujek mówi kto; po 2 min drogówka znika.');
  scen('swinie', 'Scenariusz MG „Świniobicie u Kowalskiego”: świnie uciekły, rzeźnicy gonią',
    'Świnia na mapie (M): sześciu rzeźników w zakrwawionych fartuchach, a między nimi pięć świń (na planszy ze zwierzętami). Pierwsza ubita świnia jest złota — '
      + 'najbliższy gracz dostaje żeton, a po 2 min świnie znikają, gdy nikt nie patrzy.', (W) => !!W.zoo && W.zoo.list.some((a) => a.k === 'pig' && a.home === W.zoo.homes.length - 1));
  L.push({ id: 'scen-zacmienie', map: 'zatoka', zg: ['Z310', 'Z315'], day: { h: 12 }, title: 'Scenariusz MG „Zaćmienie nad Zatoką”: noc w południe, latarnie gasną',
    check: 'W południe nagle noc (zegar skacze na 23:00), a latarnie NIE świecą — ciemno jak w dupie; ośmiu gapiów w parku patrzy w niebo. Po 90 s wraca dzień, '
      + 'zegar tam, gdzie by był.', setup: (W) => { chat(); tapeNow(W, 'scen.start', { id: 'zacmienie', pod: 0 }); }, ok: (W) => here(W) && live(W, 'zacmienie') === 1 });
  L.push({ id: 'mg-znacznik', map: 'zatoka', zg: ['Z310'], night: false, title: 'Czasownik MG area.mark: znacznik obszaru na mapie',
    check: 'Wokół Ciebie różowy, pulsujący przerywany krąg (3 kratki) z bladoróżowym środkiem, na minimapie i mapie dużej (M) ten sam krąg i znaczek „MG” na jego '
      + 'górnej krawędzi; po 2 min gaśnie. Komenda area.mark na Taśmie (r 2–24 — większy obszar: na ekranie róż pod Tobą, krąg na minimapie).',
    setup: (W) => { chat(); tapeNow(W, 'area.mark', { x: 0, y: 0, r: 3, sek: 120, ikona: 'mg', dla: me(W).id }); }, ok: (W) => here(W) && !!W.mgmarks && W.mgmarks.list.length === 1 });
  L.push({ id: 'mg-tlum', map: 'zatoka', zg: ['Z310'], night: false, title: 'Czasownik MG crowd.place: 60 ludzi tańczy w kręgu',
    check: 'Koło na mapie (M), strzałka GPS: w parku poza kadrem 60 ludzi stoi w kręgu i tańczy (kręcą się w miejscu) — „Wiec Wujka Zdziśka”. Po 2 min rozchodzą się poza kadrem.',
    setup: (W) => { chat(); tapeNow(W, 'crowd.place', { n: 60, uklad: 'krag', anim: 'tanczy', skad: 'parki', s: 120 }); },
    ok: (W) => here(W) && !!W.venues && W.venues.list.some((I) => I.st === 'on' && /^gen:/.test(I.def)) });
  L.push({ id: 'mg-lod', map: 'zatoka', zg: ['Z310'], night: false, title: 'Czasownik MG surface.set: lód na jezdni przed Tobą',
    check: 'Przed Tobą na jezdni jasnoniebieska, lśniąca plama lodu (90 s): wjedź — auto jedzie bokiem, hamulec prawie nie działa. Błoto (brązowe) i piana (biała) '
      + 'tą samą komendą (mat), olej jak dawniej.', setup: (W) => { chat(); tapeNow(W, 'surface.set', { dla: me(W).id, mat: 'lod', sek: 90, most: 0 }); nearStain(W); },
    ok: (W) => here(W) && !!W.olej && W.olej.list.some((q) => q.mat === 'lod') });
  L.push({ id: 'trybuna-glos', map: 'zatoka', zg: ['Z310', 'Z311'], night: false, title: 'Głos z trybuny: widz krzyczy, mistrz gry szydzi z trybuny',
    check: 'Na czacie (T) fioletowa linia „Trybuna 1: …” — okrzyk widza z trybuny (w grze przez sieć: widz pisze T, raz na 20 s, trzy na minutę na pokój). '
      + 'Gracze go czytają; mistrz gry odpowiada linią szydzącą z trybuny, ale nic nie wykonuje (widz krzyczy „wujku, zrób noc” — noc nie zapada, bez ankiety i bez kary).',
    setup: (W) => { chat(); if (typeof czatZTrybuny === 'function') czatZTrybuny(TRYBSC, { text: 'Wujku, zrób noc! I daj mu karę, ten frajer jeździ jak emeryt!' });
      tapeNow(W, 'mg.say', { k: 'trybuna', i: 0 }); },
    ok: (W) => here(W) && !!W.mg && W.mg.out.some((o) => o.k === 'trybuna') });
  return L;
})(SCENY.kit));
