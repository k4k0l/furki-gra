// @furki rank=2083 view
// furki — the scenes of the limousine (v274d, D1770–D1774; limuzyna.js): on „Miasto nad Zatoką” — one waiting with its chauffeur at the
// kerb by the Klub Syrena at night (E: the chauffeur steps out, the passenger is thrown out and swears), and you at its wheel on the old
// airfield's runway (long, heavy, wide in the turns, rear drive). The checks run in the core alone (scenes_test.js).
SCENY.push(...(({ me, stand }) => {
  const L = [];
  const seat = (W, V) => { const P = me(W), old = P.car; P.foot = null; P.entering = null; P.dead = 0; P.busted = 0; P.car = V; if (old && old !== V) vehRemove(W, old, 'scene');
    W.drive = W.veh.indexOf(V); P.cam = { h: 1, dh: 0, LE: 0, LN: 0, dLE: 0, dLN: 0, run: 0 }; return V; };
  const klub = () => (typeof LMBOARD !== 'undefined' && LMBOARD.find((q) => q.k === 'klub')) || null;
  const noc = (W) => { W.cycle = Math.round(((23 - DAYCLOCK.start + 24) % 24) * DAYCLOCK.hourC); };   // (23:00 on the clock)
  const czeka = (W) => W.veh.find((V) => V.t.limo && V.ai && V.limoScena);
  L.push({ id: 'limo-noc', map: 'zatoka', zg: ['Z336'], night: true, title: 'Limuzyna z szoferem czeka nocą pod Klubem Syrena',
    check: 'Noc, stoisz pod klubem; przy krawężniku czeka długa czarna limuzyna (chromowane listwy, przyciemniane szyby, chorągiewka na masce, szofer w czarnej '
      + 'czapce za kierownicą). E przy niej: szofer wysiada z rękami w górze („ja tylko wożę”), a pasażer (w garniturze albo w futrze) wylatuje tylnymi drzwiami i klnie na Ciebie '
      + '(napis nad nim i w pasku), a limuzyna jest Twoja — ciężka, wolna, skręca szeroko, na gazie w zakręcie ucieka jej tył.',
    setup: (W) => { const P = klub(); if (!P) return; noc(W); const hy = HROADS.filter((y) => y < P.rect[2]).reduce((a, b) => Math.max(a, b), -1e9);
      const [ox, oy] = laneOff('W', P.x, hy), V = pojNowy(W, 'LIMO', P.x + 1.2 + ox, hy + oy, 270, { ai: 'W', cruise: 0.12 }); V.uid = POJ.uid + 777; V.ai.yieldT = 99999; V.limoScena = 1;
      stand(W, P.x - 1.4, hy + oy + 1.0, 180, { clear: 0.3 }); },
    ok: (W) => { const f = me(W).foot, V = czeka(W); return !!f && !!V && Math.hypot(V.st.x - f.x, V.st.y - f.y) < 4; } });
  L.push({ id: 'limo-jazda', map: 'zatoka', zg: ['Z336'], night: false, title: 'Za kierownicą limuzyny na pasie lotniska',
    check: 'Siedzisz w czarnej limuzynie na pasie startowym: rozpędza się wolniej niż zwykłe auto, hamuje dłużej, skręca szeroko — prawie jak autobus, '
      + 'a na gazie w zakręcie tył wychodzi (napęd na tył). Rozbij ją o coś — wgniecenia i odpadające części, ale zostaje długą limuzyną.',
    setup: (W) => { const p = CITY.places.runway || CITY.places.start; seat(W, pojNowy(W, 'LIMO', p.x, p.y, 90)); },
    ok: (W) => { const V = me(W).car; return !me(W).foot && !!V && !!V.t.limo; } });
  return L;
})(SCENY.kit));
