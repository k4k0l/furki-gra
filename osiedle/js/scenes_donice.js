// @furki rank=2015 view
// furki — Z350 (zwyp, D480–D481; RAMA-A pt 7: a feature's own scenes file): the promenade's planters — a lorry shoves them, a car bounces off,
// a rocket breaks them into rubble (donice.js). Rank 2018: before scenes2.js (2030), whose page part reads the list for ?scena=id at load.
SCENY.push(...(({ me, clear, arm, seenRect }) => {
  const L = [], mouth = () => { const P = CITYCT.dpt, S = P.segs[0], F = P.planters.filter((q) => q.y1 <= S.D.y0 + 2);   // (the first mouth from the south)
    const q = F.filter((o) => o.x0 > P.x + 0.5).sort((a, b) => a.x0 - b.x0)[0];   // (the planter east of the middle one: the promenade's trees stand down its middle)
    return { x: (q.x0 + q.x1) / 2, y: Math.min(...F.map((o) => o.y0)), F }; };
  L.push({ id: 'deptak-donice', map: 'zatoka', zg: ['Z350', 'Z190'], night: false, title: 'Deptak: ciężkie donice na wjeździe — ciężarówka, wybuch, gruz',
    check: 'Siedzisz w śmieciarce przed wjazdem na deptak zastawionym ciężkimi donicami: dodaj gazu — spychasz donicę i wjeżdżasz, stoliki kawiarni koziołkują, '
      + 'a zwykłe auto odbiłoby się od niej jak od ściany. Wysiądź (Enter) i strzel z wyrzutni w donicę obok — rozsypie się w gruz i zostanie przejazd.',
    setup: (W) => { const m = mouth(), P = me(W), V = P.car, x = m.x, y = m.y - 1.6; clear(W, x, y, 4); P.foot = null; P.entering = null; P.dead = 0;
      V.id = 'GARB'; V.t = VT.GARB; Object.assign(V.st, { x, y, heading: 0, phi: 0, v: 0, delta: 0, yaw: 0, spin: 0, w: 0 }); V.lay = 0; V.air = null; V.state = 'ok';
      V.dmg = 0; arm(W, { rocket: 3 }); },
    ok: (W) => { const P = me(W), V = P.car, m = mouth(); return !P.foot && !!V && V.t === VT.GARB && W.veh.includes(V) && m.F.length >= 3 && m.F.some((q) => seenRect(W, q))
      && typeof dnHeavy === 'function' && dnHeavy(V); } });
  return L;
})(SCENY.kit));
