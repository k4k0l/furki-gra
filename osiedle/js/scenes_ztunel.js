// @furki rank=2074 view
// furki — ztunel (Z478, D1265–D1268; PLAN-RAMY §3 pt 3: a feature's own scenes file): one scene per way under something that had none — the two
// rail tunnels of „zatoka” walked and driven through (railtun.js tunLayer), a train in the tube, the drives under the port flyover's deck (zatoka,
// miasto). The underpass (Z394) and the car wash (K21) have theirs (scenes_zspawn.js, scenes_zport.js); the flooded drive scenes_pogoda.js.
SCENY.push(...(({ me, stand, clear }) => {
  const L = [], TU = (i) => (typeof TUNS !== 'undefined' ? TUNS[i] || null : null), hd = (U, d) => (Math.atan2(U.u[0] * d, U.u[1] * d) / D2R + 360) % 360;
  const onU = (U, A) => { const dx = A.x - U.at[0], dy = A.y - U.at[1], k = dx * U.u[0] + dy * U.u[1], q = dx * U.n[0] + dy * U.n[1];   // a train car on U's
    return k > -U.cut - 12 && k < U.L + U.cut + 12 && Math.abs(q) < 1.5; };   // line: in the tube, the cuts or the track 12 b before them (where you start)
  const quiet = (U, need, from = 0) => { for (let t = from; t < RAILW.T * 2; t += 5) { let ok = true;   // the first step from which no train is at U for `need` steps
    for (let d = 0; d < need && ok; d += 10) ok = !railwTrains(t + d).some((T) => T.cars.some((A) => onU(U, A))); if (ok) return t; } return 0; };
  const inCar = (W, x, y, h) => { const P = me(W), V = P.car; clear(W, x, y, 3); P.foot = null; P.entering = null; P.dead = 0; P.busted = 0;
    Object.assign(V.st, { x, y, heading: h, phi: h, v: 0, delta: 0, yaw: 0, spin: 0, w: 0 }); V.lay = 0; V.viaSq = false; V.air = null; return V; };
  const near = (W, U) => { const P = me(W), o = P.foot || (P.car && P.car.st); return !!o && Math.hypot(o.x - U.mid[0], o.y - U.mid[1]) < U.L / 2 + U.cut + 4; };
  for (const [i, nm, gdzie] of [[0, 'wies', 'pod ulicą Wiejską i zagrodami'], [1, 'metro', 'pod Nadmorzem: pod aleją Nadmorską, Hotelową Zachodnią i blokami']]) {
    L.push({ id: `tun-${nm}-auto`, map: 'zatoka', zg: ['Z478', i ? 'Z348' : 'Z305'], day: { h: 12 }, title: `Tunel kolejki ${gdzie} — przejazd autem`,
      check: 'Siedzisz w aucie na torze przed wykopem: jedź prosto wzdłuż torów w czarny wylot, tunelem pod ulicą i domami (widać go jako ciemny pas z lampkami, '
        + 'domy nad Tobą są przezroczyste, auta z ulicy Cię nie dotykają) i drugim wykopem z powrotem na tor. Pociągu przez ~40 s nie ma, potem w tunelu zmiecie auto.',
      setup: (W) => { const U = TU(i), [x, y] = U.P(-U.cut - 1.5, 0); inCar(W, x, y, hd(U, 1)); W.cycle = quiet(U, 1200); },
      ok: (W) => !!TU(i) && !!me(W).car && !me(W).foot && near(W, TU(i)) });
    L.push({ id: `tun-${nm}-pieszo`, map: 'zatoka', zg: ['Z478', i ? 'Z348' : 'Z305'], day: { h: 12 }, title: `Tunel kolejki ${gdzie} — przejście pieszo`,
      check: 'Stoisz na torze przed wykopem: idź (Shift — biegiem) środkiem toru w dół do wylotu i tunelem na drugą stronę, w wykopach nie stawaj na trzeciej '
        + 'szynie pod żółtą osłoną z boku (razi prądem). Pod ulicą widać tunel jako ciemny pas z lampkami, pociągu przez ~40 s nie ma.',
      setup: (W) => { const U = TU(i), [x, y] = U.P(-U.cut - 1, 0); stand(W, x, y, hd(U, 1), { clear: 1 }); W.cycle = quiet(U, 1200); },
      ok: (W) => !!TU(i) && !!me(W).foot && near(W, TU(i)) }); }
  L.push({ id: 'tun-pociag', map: 'zatoka', zg: ['Z478', 'Z305'], day: { h: 12 }, title: 'W tunelu pod Wiejską nadjeżdża pociąg — uciekaj!',
    check: 'Stoisz w środku tunelu pod ulicą Wiejską (ciemny pas z lampkami pod ulicą). Za kilka sekund z jednej strony błysną reflektory zielonego pociągu: '
      + 'biegnij (Shift) do najbliższego wylotu i wyjdź wykopem na bok — zostaniesz w tunelu, pociąg Cię przejedzie.',
    setup: (W) => { const U = TU(0), [x, y] = U.P(U.L / 2, 0); stand(W, x, y, hd(U, 1), { clear: 1 }); me(W).foot.lay = -1;
      let t1 = 0; for (let t = 0; t < RAILW.T * 2 && !t1; t += 2) if (railwTrains(t).some((T) => T.cars.some((A) => {
        const a = tunAt(A.x, A.y); return a && a.U === U && Math.abs(a.k - U.L / 2) < 0.6; }))) t1 = t;
      W.cycle = Math.max(0, t1 - 220); },
    ok: (W) => !!TU(0) && !!me(W).foot && me(W).foot.lay === -1 });
  for (const [map, k, nm] of [['zatoka', 0, 'Bursztynowa'], ['zatoka', 1, 'Plażowa'],
    ['miasto', 0, 'południe'], ['miasto', 1, 'północ']]) {
    L.push({ id: `pod-estakada-${map[0]}${k + 1}`, map, zg: ['Z478', 'Z117'], day: { h: 12 }, title: `Przejazd pod estakadą portową (${nm}) — na sucho`,
      check: 'Siedzisz w aucie na ulicy przed estakadą portową: jedź prosto pod jej pomostem między filarami, tędy jeżdżą też auta z ruchu i chodzą piesi, a nad Tobą '
        + 'jadą auta po estakadzie. W ulewie ten przejazd zalewa woda (scenka „Ulewa: zalany przejazd…”).',
      setup: (W) => { RAINS.force = pogSet('sucho'); const N = pogNiecki()[k], hz = N.x1 - N.x0 > N.y1 - N.y0, cx = (N.x0 + N.x1) / 2, cy = (N.y0 + N.y1) / 2;
        inCar(W, hz ? N.x0 - 3 : cx - 0.3, hz ? cy + 0.3 : N.y0 - 3, hz ? 90 : 0); },
      ok: (W) => typeof pogNiecki === 'function' && pogNiecki().length > k && !!me(W).car && !me(W).foot }); }
  return L;
})(SCENY.kit));
