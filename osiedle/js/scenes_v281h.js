// @furki rank=2104 view
// furki — v281h (Z501 the pavement in motion, Z505 the rain's splashes, Z506 the tracks on sand and grass, Z495 the snow's powder; D2540–D2559;
// PLAN-RAMY §3 pt 3: a feature's own scenes file). Each place found from the board's data (a long town street with pavements both sides, the
// beach's sand, a lawn) — the first that fits by your start; the snow scenes only while SNIEG is on (v281r D2731: on by default again).
SCENY.push(...(({ me, drive }) => {
  const L = [], carOK = (W) => { const P = me(W); return !P.foot && !!P.car && W.veh.includes(P.car); }, at = (W) => { const P = me(W), q = P.car ? P.car.st : P.foot; return [q.x, q.y]; };
  const street = (W) => { const [x0, y0] = at(W), lotAt = (x, y) => LOTS.some((l) => !l.plaza && x > l.x0 && x < l.x1 && y > l.y0 && y < l.y1);   // (a long street, pavements both sides)
    const cov = (q) => { let k = 0; for (let x = q.a + 2; x < q.a + 42; x += 1) k += lotAt(x, q.c + q.w / 2 + 0.3) + lotAt(x, q.c - q.w / 2 - 0.3); return k; };
    return CITYRUNS.filter((q) => q.hz && q.b - q.a > 46 && q.w >= 3 && !q.o.fly && q.c > 30 && q.c < WH - 30).map((q) => [cov(q) - Math.hypot(q.a - x0, q.c - y0) / 20, q])
      .sort((a, b) => b[0] - a[0])[0][1]; };
  const ground = (W, kind, step = 1) => { const [x0, y0] = at(W); let best = null;   // the nearest point where the ground keeps this kind of track (slady.js sladZiemRodzaj), 3 b of it east
    const k = SLADZIEM.kinds.indexOf(kind); for (let x = 2; x < WW - 6; x += step) for (let y = 2; y < WH - 2; y += step) {
      if (sladZiemRodzaj(x, y) !== k || sladZiemRodzaj(x + 3, y) !== k || sladZiemRodzaj(x, y + 0.6) !== k || sladZiemRodzaj(x, y - 0.6) !== k) continue;
      const d = Math.hypot(x - x0, y - y0); if (!best || d < best[2]) best = [x, y, d]; }
    return best; };
  const put = (W, x, y, h, v) => { const P = me(W), V = P.car; P.foot = null; P.entering = null; Object.assign(V.st, { x, y, heading: h, phi: h, v, delta: 0, yaw: 0, spin: 0, w: 0 });
    V.lay = 0; V.air = null; V.tkP = null; V.tkK = null; P.cam = { h: 1, dh: 0, LE: 0, LN: 0, dLE: 0, dLN: 0, run: 0 }; return V; };
  L.push({ id: 'chodnik-szybko', map: 'zatoka', zg: ['Z501'], day: { h: 12 }, title: 'Szybka jazda wzdłuż chodnika: płyty stoją, nie pływają',
    check: 'Jedziesz długą prostą ulicą z chodnikami — wciśnij gaz do dechy, potem hamuj: kamera się oddala i przybliża, a płyty chodnika, ich spoiny '
      + 'i kratka filtra stoją przy krawężnikach jak przyklejone (najwyżej czasem płyta urośnie o piksel). Z ?pixkotwica=0&pixsnap=0 wzór pływa jak w v280.',
    setup: (W) => { const S = street(W); drive(W, S.a + 4, S.c, 'E', { v: 0.2 }); },
    ok: (W) => carOK(W) && me(W).car.st.v > 0.1 });   // (the view's switches PIXANC, PIXSNAP are not in the core the scenes run on)
  L.push({ id: 'deszcz-krople', map: 'zatoka', zg: ['Z505'], day: { h: 12 }, title: 'Deszcz: krople rozpryskują się na jezdni i chodnikach',
    check: 'Pada deszcz: na jezdni, chodnikach i placach co chwilę rozbryzgują się krople — małe kręgi z kropelkami, które stoją w miejscu, gdy jedziesz; '
      + 'w kałużach kręgów więcej, w ulewie gęściej, na dachach i wodzie wcale. Z ?krople=0 — bez rozprysków.',
    setup: (W) => { RAINS.force = pogSet('deszcz'); const S = street(W); drive(W, S.a + 20, S.c, 'E'); },
    ok: (W) => carOK(W) && pogNow(W).id === 'deszcz' });
  L.push({ id: 'slady-piasek', map: 'zatoka', zg: ['Z506'], day: { h: 12 }, title: 'Ślady kół na piasku plaży',
    check: 'Stoisz autem na piasku plaży — przejedź po nim i zawróć: za tylnymi kołami zostają ciemne bruzdy z jasnym brzegiem, które bledną i znikają '
      + 'po około półtorej minuty. Na asfalcie i chodniku nie zostaje nic poza śladami hamowania i palenia gumy, jak dotąd.',
    setup: (W) => { const p = ground(W, 'piasek'); if (!p) return; put(W, p[0], p[1], 90, 0); W.sceneSlad = 'piasek'; },
    ok: (W) => carOK(W) && W.sceneSlad === 'piasek' && sladZiemRodzaj(me(W).car.st.x, me(W).car.st.y) === SLADZIEM.kinds.indexOf('piasek') });
  L.push({ id: 'slady-trawa', map: 'zatoka', zg: ['Z506'], day: { h: 12 }, title: 'Zielone i brązowe ślady kół na trawie',
    check: 'Stoisz autem na trawniku — przejedź po nim: za tylnymi kołami zostaje ciemnozielona, przygnieciona trawa z brązową ziemią pośrodku śladu, '
      + 'a na polnej drodze i w błocie brązowe koleiny; bledną przez około dwie minuty. Z ?sladziem=0 — bez śladów.',
    setup: (W) => { const p = ground(W, 'trawa', 0.5); if (!p) return; put(W, p[0], p[1], 90, 0); W.sceneSlad = 'trawa'; },
    ok: (W) => carOK(W) && W.sceneSlad === 'trawa' && sladZiemRodzaj(me(W).car.st.x, me(W).car.st.y) === SLADZIEM.kinds.indexOf('trawa') });
  const sn = typeof SNIEG === 'object' && SNIEG.on;   // (the snow scenes only with snow: v281r D2731 — on by default again)
  if (sn) L.push({ id: 'snieg-proszek', map: 'zatoka', zg: ['Z495'], day: { h: 12 }, title: 'Śnieg osiada jak proszek — powoli i plamami',
    check: 'Zaczyna padać śnieg: przez pół minuty nic, potem na chodnikach i podwórkach biały pył plamami, po dwóch minutach plamy bieleją i się łączą, '
      + 'dachy bieleją jeden po drugim, po 3–4 minutach chodniki są białe, a jezdnia zostaje szara. Z ?proszek=0 — jak w v276, wszystko białe od razu.',
    setup: (W) => { RAINS.force = pogSet('snieg'); const S = street(W); drive(W, S.a + 20, S.c, 'E'); pogSnowSettle(W, 0); },   // (v281r: the core's cover from zero)
    ok: (W) => carOK(W) && pogNow(W).id === 'snieg' });
  if (sn) L.push({ id: 'snieg-proszek-pol', map: 'zatoka', zg: ['Z495'], day: { h: 12 }, title: 'Śnieg w połowie: plamy bieli i pyłu',
    check: 'Śnieg pada od półtorej minuty: chodniki w plamach — białe łaty, obok pył na płytach i gołe miejsca, dachy jedne białe, inne przyprószone. '
      + 'Poczekaj dwie minuty — plamy się łączą, chodniki bieleją do końca.',
    setup: (W) => { RAINS.force = pogSet('snieg'); const S = street(W); drive(W, S.a + 20, S.c, 'E'); pogSnowSettle(W, 0.4); },   // (v281r: the core's cover at 40 %)
    ok: (W) => carOK(W) && pogNow(W).id === 'snieg' });
  return L;
})(SCENY.kit));
