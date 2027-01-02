// @furki rank=2017 view
// furki — Z190 / Z306 (zwyp, D476–D478; RAMA-A pt 7: a feature's own scenes file): the promenade on the default board, the market's café
// gardens, the Blokowisko's dumpsters and laundry posts, the village's bales and benches. Rank 2017: before scenes2.js (2030), whose page part
// reads the list for ?scena=id at load.
SCENY.push(...(({ me, clear, stand, drive, seen, seenRect, footOK }) => {
  const L = [], CT = () => CITYCT, D2 = () => (typeof d2Build === 'function' ? d2Build() : []);
  const sitAt = (W, i, t = 2400) => { const s = CT().seats[i], p = newPed(W, s.x, s.y, 'sit'); Object.assign(p, { lot: s.lot, seatI: i, sitGo: 0, timer: t, h: s.h }); return p; };
  const carAt = (W, x, y, h) => { const S = me(W).car.st; drive(W, x, y, 'E', { clear: 1.5 }); clear(W, x, y, 3); Object.assign(S, { x, y, heading: h, phi: h, v: 0 }); };
  const carOK = (W) => { const P = me(W), V = P.car; return !P.foot && !!V && W.veh.includes(V) && !inWater(V.st.x, V.st.y); };
  const nearD2 = (W, k, r) => { const P = me(W), o = P.foot || P.car.st; return D2().filter((q) => q.k === k && Math.hypot(q.x - o.x, q.y - o.y) < r).length; };
  const cafe = () => { const P = CT().dpt, D = P.segs[Math.min(1, P.segs.length - 1)].D, Q = P.cafes.find((c) => c.F.y0 > D.y0 - 2 && c.F.y1 < D.y1 + 2) || P.cafes[0];
    return { D, Q }; };
  L.push({ id: 'deptak', map: 'zatoka', zg: ['Z190'], night: false, title: 'Deptak z kawiarniami w Śródmieściu (Miasto nad Zatoką)',
    check: 'Stoisz na deptaku nad parą ulic Królewska / Królowej: alejka szeroka jak ulica, tylko dla pieszych, przed kawiarniami stoliki i ludzie przy kawie, '
      + 'środkiem drzewa i ławki; pary idą za rękę — zaczep jedno, drugie rzuci się na Ciebie z pięściami. Na mapie (M, cała) napis DEPTAK.',
    setup: (W) => { const { D, Q } = cafe(), [, ty] = Q.t[1]; stand(W, D.x0 + DPT.walk, ty - 0.6, 0, { clear: 2 });
      CT().seats.forEach((s, i) => { if (s.k === 'cafe' && s.lot === D && Math.abs(s.x - Q.x) < 0.01 && Math.abs(s.y - ty) < 2.5 && i % 3) sitAt(W, i); });
      const rg = ringOf(D), p = newPed(W, rg[0][0], ty + 1.6, 'walk'); Object.assign(p, { lot: D, dir: -1, ci: 3, tx: rg[3][0], ty: rg[3][1], h: 180 });
      if (typeof couple === 'function') couple(W, p, 0.2, 'p4'); },
    ok: (W) => { const { Q } = cafe(), [tx, ty] = Q.t[1]; return footOK(W) && seenRect(W, { x0: tx - 0.2, x1: tx + 0.2, y0: ty - 0.2, y1: ty + 0.2 })
      && W.peds.filter((p) => p.mode === 'sit' && seen(W, p.x, p.y)).length >= 2; } });
  L.push({ id: 'ogrodki-rynek', map: 'zatoka', zg: ['Z190', 'Z306'], night: false, title: 'Rynek Starego Miasta: ogródki kawiarniane pod parasolami',
    check: 'Stoisz na rynku między dwoma ogródkami: rzędy stolików, co drugi pod parasolem, przy stolikach ludzie z filiżanką kawy, donice na rogach. '
      + 'Wjedź autem w ogródek — stoliki z parasolami i krzesła przewracają się i koziołkują, a goście z przewróconych krzeseł wstają.',
    setup: (W) => { const G = FILLG[0]; stand(W, G.x + 2.4, G.y - 0.5, 270, { clear: 0.3 });
      G.chairs.forEach((i, k) => { const s = CT().seats[i]; if (k % 3 === 0 && Math.abs(s.y - G.y) < 2.2) sitAt(W, i); }); },
    ok: (W) => footOK(W) && nearD2(W, 'ctable', 4) >= 6 && W.peds.filter((p) => p.mode === 'sit' && seen(W, p.x, p.y)).length >= 2 });
  L.push({ id: 'blokowisko-sprzety', map: 'zatoka', zg: ['Z306'], night: false, title: 'Blokowisko: kwadratowe kontenery na śmieci i suszarki na pranie',
    check: 'Stoisz na trawniku między blokami: w rogu działki kwadratowe kontenery na śmieci (zielony, szary, niebieski), na trawie suszarki z praniem, '
      + 'które łopocze na wietrze, wzdłuż chodnika krzaki. Pchnij kontener pieszo — ledwo drgnie; wjedź w niego autem — przewraca się i sypie śmieciami.',
    setup: (W) => { const q = D2().find((o) => o.k === 'dump' && D2().some((d) => d.k === 'dryer' && Math.hypot(d.x - o.x, d.y - o.y) < 4.5));
      stand(W, q.x + 0.5, q.y + 0.6, 200, { clear: 0.3 }); },
    ok: (W) => footOK(W) && nearD2(W, 'dump', 3) >= 1 && nearD2(W, 'dryer', 5) >= 1 });
  L.push({ id: 'wies-sprzety', map: 'zatoka', zg: ['Z306'], night: false, title: 'Wieś: bele siana na podwórzu gospodarstwa, ławki przy placu i drogach polnych',
    check: 'Stoisz autem na podwórzu gospodarstwa: wzdłuż jego skraju rząd okrągłych bel siana, w rogu sterta kwadratowych kostek; obok, na placu '
      + 'kościelnym, ławki wzdłuż ulic, a przy drogach polnych ławki przodem do drogi. Wjedź w belę — toczy się i sypie słomą; kostka i ławka przewracają się i koziołkują.',
    setup: (W) => { const Y = WGROUND.yard, q = D2().filter((o) => o.k === 'bale' && o.x > Y[0] && o.x < Y[1] && o.y > Y[2] && o.y < Y[3]).sort((a, b) => a.x - b.x)[2];
      carAt(W, q.x, q.y - 2.4, 0); },
    ok: (W) => carOK(W) && nearD2(W, 'bale', 4) >= 3 });
  return L;
})(SCENY.kit));
