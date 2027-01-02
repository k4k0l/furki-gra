// @furki rank=2068 view
// furki — Z475 (Michał 28.12 22:29, zgalka, D1205–D1212): the phone's stick in a car, „KIERUNEK JAZDY” (view_galka.js), to feel on a laptop too — the
// scene turns the touch mode on (the mouse works the stick and the buttons as a finger does) and puts you in the sports car A on the old airfield's
// empty runway („zatoka”), heading east; the scheme of this visit is „kier” whatever the browser keeps (the menu's switch still changes it).
SCENY.push(...(({ me }) => {
  const R = () => CITY.places.runway;   // (map_zatoka_a.js: x 200, y 432, heading 90 — the runway's middle, east)
  return [{ id: 'galka-kierunek', map: 'zatoka', zg: ['Z475'], night: false, title: 'Gałka w aucie (telefon): pokazujesz, dokąd jechać — auto samo skręca, zawraca i nie cofa',
    check: 'Przytrzymaj myszą (działa jak palec) lewy dolny róg i wychyl gałkę tam, dokąd chcesz jechać: auto samo skręca w tę stronę, gałka za autem to nawrót '
      + 'przodem (nigdy wsteczny), puszczona — auto toczy się, RĘCZNY hamuje, a z gałką w bok zarzuca tyłem; nos w ścianie i gałka w drugą stronę — samo '
      + 'wycofa i zawróci. Stary układ (w bok skręt, w górę gaz, w dół hamulec i wsteczny): Esc → USTAWIENIA → GAŁKA W AUCIE albo ☰ → JAZDA.',
    setup: (W) => { const P = me(W), p = R(), old = P.car, A = { id: 'gA', t: VT.A, st: { v: 0, heading: 90, phi: 90, delta: 0, yaw: 0, spin: 0, x: p.x, y: p.y, w: 0 },
      dmg: 0, state: 'ok', fireT: 0 };
      W.veh.push(A); P.foot = null; P.entering = null; P.dead = 0; P.busted = 0; P.car = A; if (old && old !== A) vehRemove(W, old, 'scene'); W.drive = W.veh.indexOf(A);
      P.cam = { h: 1, dh: 0, LE: 0, LN: 0, dLE: 0, dLN: 0, run: 0 };
      if (typeof mobileSet === 'function') mobileSet(true);
      if (typeof GALKA === 'object') GALKA.q = 'kier'; },
    ok: (W) => { const P = me(W), V = P.car, p = R(); return !P.foot && !!V && V.t === VT.A && W.veh.includes(V) && Math.abs(V.st.y - p.y) < 0.5; } }];
})(SCENY.kit));
