// @furki rank=2039 view
// furki — Z426 „ruszanie” (Michał 26.12 13:42: „Samochody teraz reagują zbyt wolno - żeby zacząć jechać lub cofać... zajmuje to pewnie ponad
// sekundę”; D850, jazda.js RUSZ, automat.js autoStep): the old airfield's empty runway on „zatoka” — you in the sports car A just got in (P),
// a tank parked 0.3 b ahead of a car B (to lean on it and back off), and beside them the bus, a van, the tractor and a motorbike to try (E).
SCENY.push(...(({ me }) => {
  const one = (W, id, k, x, y, h) => { if (!VT[k]) return null; const V = { id, t: VT[k], st: { v: 0, heading: h, phi: h, delta: 0, yaw: 0, spin: 0, x, y, w: 0 }, dmg: 0,
    state: 'ok', fireT: 0 }; W.veh.push(V); return V; };
  const R = () => CITY.places.runway;   // (map_zatoka_a.js: the runway's middle, east)
  return [{ id: 'ruszanie', map: 'zatoka', zg: ['Z426'], night: false, title: 'Ruszanie: auto rusza i cofa od razu — z miejsca, po cofnięciu, od ściany',
    check: 'W sportowym A (właśnie wsiadłeś) ↓ od razu cofa, a po cofnięciu ↑ od razu jedzie w przód; z jazdy trzymany ↓ — auto staje i po ćwierć sekundy cofa, '
      + 'puszczony na stopie — stoi; stuknięty ↓ na postoju wrzuca wsteczny, ale auto dalej stoi (nie pełznie w tył); '
      + 'B przed czołgiem, autobus, dostawczak, traktor i motocykl (E) też ruszają w obie strony od razu (link z &rusz=0 — jak w v267).',
    setup: (W) => { const P = me(W), p = R(), old = P.car, A = one(W, 'rA', 'A', p.x, p.y - 1.2, 90);
      P.foot = null; P.entering = null; P.dead = 0; P.busted = 0; P.car = A; A.at = null; if (old && old !== A) vehRemove(W, old, 'scene'); W.drive = W.veh.indexOf(A);
      one(W, 'rB', 'B', p.x + 8, p.y - 1.2, 90); one(W, 'rT', 'TANK', p.x + 8 + VT.B.L / 2 + 1.05, p.y - 1.2, 90);
      one(W, 'rBUS', 'BUS', p.x + 4, p.y + 2.2, 90); one(W, 'rVAN', 'VAN', p.x + 9, p.y + 2.2, 90); one(W, 'rTR', 'TRACTOR', p.x + 13, p.y + 2.2, 90);
      one(W, 'rM', 'MOTO', p.x + 16, p.y + 2.2, 90); P.cam = { h: 1, dh: 0, LE: 0, LN: 0, dLE: 0, dLN: 0, run: 0 }; },
    ok: (W) => { const P = me(W), V = P.car, p = R(); return !P.foot && !!V && V.t === VT.A && W.veh.includes(V) && !V.at && Math.abs(V.st.y - (p.y - 1.2)) < 0.5
      && ['B', 'TANK', 'BUS', 'VAN'].every((k) => W.veh.some((O) => O.t === VT[k])); } }];
})(SCENY.kit));
