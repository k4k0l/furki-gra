// @furki rank=2119 view
// furki — v281j (Z500; D2580–D2599; PLAN-RAMY §3 pt 3: a feature's own scenes file): the game master's registry (mg_reg.js). Alone with the uncle,
// his chat line opened with the words already typed (as Michał wrote them, no „wujku”), sent by itself a moment later — then what he asked for
// happens and the uncle says so in his window. The real path: view_czat.js czatSend → the uncle at this page (mg_auto.js) → the tape → the step.
SCENY.push(...(({ me, drive }) => {
  const L = [], spot = (W) => drive(W, CITY.X.srod, CITY.Y.mk + 3, 'N');
  const wpisz = (lines, gap) => {   // the page only: T's line opens with the words typed, Enter after a beat — one line every `gap` ms
    if (typeof document === 'undefined' || typeof czatOn !== 'function') return; czatOn();
    lines.forEach((t, k) => setTimeout(() => { if (typeof czatOpen !== 'function' || !czatOpen()) return; CZATV.inp.value = t;
      setTimeout(() => { czatSend(CZATV.inp.value); CZATV.inp.value = ''; czatClose(); }, 1600); }, 2500 + k * gap)); };
  L.push({ id: 'mg-wyrzutnia', map: 'zatoka', zg: ['Z500'], night: false, title: 'Wujek daje wyrzutnię na „daj mi wyrzutnię” (bez „wujku”, z literówkami też)',
    check: 'Po ~2 s otwiera się linia czatu z wpisanym „daj mi wyrzutnię”, po chwili sama się wysyła: wujek w okienku u góry „Masz, …: wyrzutnia…”, a w ręku masz '
      + 'wyrzutnię z rakietami (ikona broni, F strzela). Sam napisz T „dej mi wyżutnie”, „chcę czołg”, „niech pada”, „noc”, „ulecz mnie”, „napraw mi auto” — '
      + 'każde działa i wujek coś burknie; „wujku pomoc” albo Menu → JAK GRAĆ → CO JEST W GRZE → „Wujek na życzenie” mówi, o co jeszcze prosić.',
    setup: (W) => { spot(W); wpisz(['daj mi wyrzutnię'], 0); }, ok: (W) => !!me(W) });
  L.push({ id: 'mg-moce', map: 'zatoka', zg: ['Z500'], night: false, title: 'Wujek ustawia wszystko: broń, pojazd, pogoda, pora, policja, zdrowie',
    check: 'Co 6 s sama wpisuje się i wysyła jedna prośba (bez „wujku”, jak piszesz): „chcę piłę łańcuchową” (piła w ręku), „chce czolg” (czołg obok — E), '
      + '„niech pada” (deszcz), „noc” (zegar na 23:00, ciemno), „daj mi 3 gwiazdki” (pościg), „policja ma wolne” (pościg znika, nikt nie ściga), „ulecz mnie” '
      + '(zdrowie z 40 do 100). '
      + 'Na każdą wujek odpowiada swoim zdaniem w okienku; za szybko jedna po drugiej — „Wujek nie bankomat”.',
    setup: (W) => { spot(W); me(W).hp = 40; wpisz(['chcę piłę łańcuchową', 'chce czolg', 'niech pada', 'noc', 'daj mi 3 gwiazdki', 'policja ma wolne', 'ulecz mnie'], 6000); },
    ok: (W) => !!me(W) && me(W).hp === 40 });
  return L;
})(SCENY.kit));
