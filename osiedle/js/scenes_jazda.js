// @furki rank=2032 view
// furki — Z353 „jazda-test” (Michał 22.12 00:23 and 01:13: „to wszystko powinny być automaty”, D499–D503, D508–D511; jazda.js, automat.js): the old
// airfield's empty runway on „zatoka” (144 × 6 b) to feel the automatic — the pedal's depth, the coast, the creep, the gears, the reverse on a held
// brake, the turn — you in the sports car A mid-runway heading east, beside you on its north edge a car B, a van and the bus to compare.
SCENY.push(...(({ me }) => {
  const one = (W, id, k, x, y, h) => { const V = { id, t: VT[k], st: { v: 0, heading: h, phi: h, delta: 0, yaw: 0, spin: 0, x, y, w: 0 }, dmg: 0, state: 'ok', fireT: 0 };
    W.veh.push(V); return V; };
  const R = () => CITY.places.runway;   // (map_zatoka_a.js: x 200, y 432, heading 90 — the runway's middle, east)
  return [{ id: 'jazda-test', map: 'zatoka', zg: ['Z353'], night: false, title: 'Jazda-test: automat — gaz, toczenie się, pełzanie, biegi, wsteczny i zawracanie na pustym pasie lotniska',
    check: 'Sportowe A z automatem (P do pierwszego ↑): trzymaj ↑ — gaz wciska się w ok. 0,8 s, słychać biegi (panel: D1…D5 i obroty), puść — auto toczy się długo, '
      + 'na biegu pełznie, w mieście wystarczy czasem lekko wcisnąć ↑, do dechy przy jeździe kickdown, ↓ hamuje — zatrzymane na ↓ auto stoi (na światłach), póki nie dasz ↑; '
      + (typeof RUSZ === 'object' && RUSZ && RUSZ.on ? '↓ na postoju od razu wrzuca wsteczny (wtedy ↑ hamuje; Z426, scenka ruszanie). '
        : 'stojąc na ↓ ok. 1 s wrzucasz wsteczny (wtedy ↑ hamuje). ')
      + 'Zawracanie przy małej prędkości wychodzi jednym łukiem (ulica 3 b), obok B, dostawczak i autobus do porównania (wsiądź E), na telefonie gałka to analogowy pedał, '
      + 'link z &gaz=0&skret=0 — jak w v247.',
    setup: (W) => { const P = me(W), p = R(), old = P.car, A = one(W, 'jA', 'A', p.x, p.y - 1.2, 90);
      P.foot = null; P.entering = null; P.dead = 0; P.busted = 0; P.car = A; if (old && old !== A) vehRemove(W, old, 'scene'); W.drive = W.veh.indexOf(A);
      one(W, 'jB', 'B', p.x + 8, p.y + 2.2, 90); one(W, 'jVAN', 'VAN', p.x + 12, p.y + 2.2, 90); one(W, 'jBUS', 'BUS', p.x + 17.5, p.y + 2.2, 90);
      P.cam = { h: 1, dh: 0, LE: 0, LN: 0, dLE: 0, dLN: 0, run: 0 }; },
    ok: (W) => { const P = me(W), V = P.car, p = R(); return !P.foot && !!V && V.t === VT.A && W.veh.includes(V) && Math.abs(V.st.y - (p.y - 1.2)) < 0.5
      && ['B', 'VAN', 'BUS'].every((k) => W.veh.some((O) => O.t === VT[k] && Math.abs(O.st.y - (p.y + 2.2)) < 0.3)); } }];
})(SCENY.kit));
