// @furki rank=2064 view
// furki — the scenes of Z411 (combo.js, view_combo.js) and Z413 (warsztat.js, view_warsztat.js) on „Miasto nad Zatoką” (zcombo, D1325–D1333):
// a run at the port's ramp for a jump and a chain, the runway's slalom of parked cars to pass on a hand's width with the handbrake's slides,
// Mietek's menu in the respray bay, and a bought car bomb to get out of and run from. The checks run in the core alone (scenes_test.js).
SCENY.push(...(({ me, drive }) => {
  const L = [], rw = () => CITY.places.runway;
  const seat = (W, id, x, y, h) => { const P = me(W), old = P.car, V = pojNowy(W, id, x, y, h); P.foot = null; P.entering = null; P.dead = 0; P.busted = 0; P.car = V;
    if (old && old !== V) vehRemove(W, old, 'scene'); W.drive = W.veh.indexOf(V); P.cam = { h: 1, dh: 0, LE: 0, LN: 0, dLE: 0, dLN: 0, run: 0 }; return V; };
  const bay = (W, cash) => { const S = SPRAY, x = (S.x0 + S.x1) / 2, y = (S.y0 + S.y1) / 2; vehRemove(W, W.veh.filter((U) => Math.hypot(U.st.x - x, U.st.y - y) <= 2.5), 'scene');
    const V = seat(W, 'A', x, y, 180); me(W).score = cash; return V; };   // (facing the bay's open side)
  L.push({ id: 'combo-rampa', map: 'zatoka', zg: ['Z411'], night: false, title: 'Combo: skok z rampy, poślizg, rozjechany — mnożnik przy punktach, Komputerek komentuje',
    check: 'Sportowe A przed skocznią w terminalu portowym: skocz, po lądowaniu od razu ręczny (spacja) w zakręcie, potem otarcie, auto minięte na włos albo przechodzień — '
      + 'przy punktach w rogu „×2 · …” rośnie z każdą sztuczką (do 3 s przerwy), od ×5 czerwony SZAŁ na 15 s, a Komputerek komentuje na dole. '
      + 'Po chwili spokoju combo wypłaca punkty razy mnożnik, mocna stłuczka je zabiera („i po combo…”).',
    setup: (W) => { const R = RAMPS[0], a = R.h * D2R, x = R.x - Math.sin(a) * 9, y = R.y - Math.cos(a) * 9; vehRemove(W, W.veh.filter((U) => Math.hypot(U.st.x - x, U.st.y - y) <= 2), 'scene');
      seat(W, 'A', x, y, R.h); },
    ok: (W) => !me(W).foot && !!me(W).car && COMBO.on && RAMPS.length > 0 });
  L.push({ id: 'combo-slalom', map: 'zatoka', zg: ['Z411'], night: false, title: 'Combo: slalom na pasie lotniska — na włos obok aut, poślizgi ręcznym',
    check: 'Na pasie startowym stoją dwa rzędy aut z wąską szczeliną: przejedź między nimi szybko, nie dotykając (każde auto minięte na włos to sztuczka), '
      + 'na końcu zawróć ręcznym w poślizgu. Mnożnik przy punktach rośnie, uderzenie w auto zabiera combo, lekkie otarcie się liczy.',
    setup: (W) => { const p = rw(); seat(W, 'A', p.x - 18, p.y, 90);
      for (let k = 0; k < 6; k++) for (const sd of [-1, 1]) pojNowy(W, 'B', p.x - 12 + k * 2.4, p.y + sd * 0.78, 90); },
    ok: (W) => !me(W).foot && W.veh.filter((V) => V.id === 'B').length >= 12 });
  L.push({ id: 'warsztat-mietek', map: 'zatoka', zg: ['Z413', 'Z362'], night: false, title: 'Warsztat u Mietka: menu w lakierni — lakier, nitro, pancerz, bomba',
    check: 'Stoisz autem w lakierni (tablica WARSZTAT U MIETKA), masz 3000 pkt i dwie gwiazdki; po chwili otwiera się menu Mietka: ◀ ▶ (Z / X, pad LB / RB, '
      + 'telefon ◀ ▶) wybór, strzał albo klakson kupuje. Przemalowanie za darmo zdejmuje gwiazdki, nitro +3 (−400) dokłada do paska NITRO, opancerzenie (−1200) '
      + 'daje szare blachy i ciężkie auto, za mało punktów — Mietek odmawia, a wyjazd zamyka menu.',
    setup: (W) => { bay(W, 3000); raiseWanted(W, 2, 'scena', me(W)); },
    ok: (W) => { const P = me(W); return !P.foot && !!warszIn(W, P) && (P.score | 0) === 3000; } });
  L.push({ id: 'warsztat-bomba', map: 'zatoka', zg: ['Z413'], night: false, title: 'Bomba w aucie od Mietka: wysiądź, uciekaj — 5 s i bum (albo na pilota: klakson)',
    check: 'W menu Mietka wybierz „Bomba z zapalnikiem” (▶ trzy razy), kup strzałem i wysiądź (E): nad autem BOMBA 5…1 s, miga czerwone światło, tyka — '
      + 'uciekaj, auto wybucha i zabija stojących obok. Druga, „Bomba na pilota”: wysiądź, odejdź kilka kroków i wciśnij KLAKSON (H).',
    setup: (W) => { bay(W, 5000); },
    ok: (W) => { const P = me(W); return !P.foot && !!warszIn(W, P); } });
  return L;
})(SCENY.kit));
