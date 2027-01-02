// @furki rank=2047 view
// furki — M10 „Pogoda i woda” (zpog, D700–D709; PLAN-RAMY §3 pt 3: a feature's own scenes file): one scene a row of POGODA and the cases that
// show its frames — each set up by the game's own functions on a fresh world (pogoda.js pogSet: the weather as the player's settings choose it).
SCENY.push(...(({ me, drive }) => {
  const L = [], wx = (id) => { RAINS.force = pogSet(id); }, carOK = (W) => { const P = me(W); return !P.foot && !!P.car && W.veh.includes(P.car); };
  const fill = (W, l) => { W.pog = W.pog || { lv: {}, clr: {}, n: 0 }; for (const Q of pogNiecki()) W.pog.lv[Q.id] = l; };
  L.push({ id: 'pog-ulewa-przejazd', map: 'zatoka', zg: ['Z378', 'Z287'], day: { h: 13 }, title: 'Ulewa: zalany przejazd pod estakadą portową, ruch jedzie objazdem',
    check: 'Leje, a przed Tobą na ulicy Bursztynowej przejazd pod estakadą portową stoi w brunatnej wodzie z kręgami deszczu — zamknięty, auta jadą objazdem, '
      + 'na pełnej mapie (M) jest niebieski, w kronice (G) „ulewa → zalany przejazd”. Wjedź w wodę: auto ciężko brnie i hamuje słabo.',
    setup: (W) => { wx('ulewa'); drive(W, 216.5, 132, 'E'); fill(W, 0.8); },
    ok: (W) => carOK(W) && pogNow(W).id === 'ulewa' && pogNiecki().length === 2 && pogNiecki().every((Q) => pogLevel(W, Q.id) > 0.5) });
  const sn = typeof SNIEG === 'object' && SNIEG.on;   // D2190 (v277c, Michał 30.12: „Rezygnujemy ze śnieżycy”): the snow scenes only with snow (v281r D2731: on again)
  if (sn) L.push({ id: 'pog-snieg-plug', map: 'zatoka', zg: ['Z378'], day: { h: 11 }, title: 'Śnieg: białe chodniki i dachy, pług odśnieża pas',
    check: 'Pada śnieg (płatki lecą z wiatrem), chodniki, podwórka i płaskie dachy są białe, jezdnia szara od błota pośniegowego (zui1, Z455), stojące auta mają białe czapy, '
      + 'a Twoje auto buksuje i hamuje długo. '
      + 'Pomarańczowy pług z lemieszem i migającym kogutem jedzie przed Tobą i zostawia ciemny, mokry pas (zabierz go i naciśnij K — zlecenie odśnieżania).',
    setup: (W) => { wx('snieg'); const P = me(W); drive(W, 205, 132, 'E'); const S = P.car.st; if (typeof pogSnowSettle === 'function') pogSnowSettle(W);   // (v281r: the snow
      // lying settled — it builds up over 4 min)
      const V = { id: 'PLOW', t: VT.PLOW, st: { v: 0.04, heading: 90, phi: 90, delta: 0, yaw: 0, spin: 0, x: S.x + 2.4, y: S.y, w: 0 }, dmg: 0, state: 'ok',
        ai: { lane: 0, d: 'E', turn: null, arc: null, wait: 0, hit: 0, cruise: 0.05 } }; W.veh.push(V);
      W.pog = W.pog || { lv: {}, clr: {}, n: 0 }; for (let x = S.x - 8; x < S.x + 2.6; x += 0.5) for (const dy of [-0.4, 0.4]) W.pog.clr[pogCell(x, S.y + dy)] = W.cycle; },
    // (the lane behind the plough, where it came from: cleared)
    ok: (W) => carOK(W) && pogNow(W).snow > 0.9 && W.veh.some((V) => V.t.plug) });
  if (sn) L.push({ id: 'pog-plug-zlecenie', map: 'zatoka', zg: ['Z378', 'Z370'], day: { h: 10 }, title: 'Zlecenie pługu: odśnieżasz ulicę za pieniądze',
    check: 'Siedzisz w pługu na służbie: pasek „Pług: jedź na zasypaną ulicę …”, strzałka i nitka GPS prowadzą do celu. '
      + 'Dojedź, stań i jedź po białym — za Tobą zostaje czarny pas, a po 60 polach „ulica odśnieżona” i zapłata.',
    setup: (W) => { wx('snieg'); drive(W, 205, 132, 'E'); if (typeof pogSnowSettle === 'function') pogSnowSettle(W); W.pog = W.pog || { lv: {}, clr: {}, n: 0 }; if (!W.calls) { W.calls = []; W.nextCall = 1; } forceZaw(W, 'plug'); },
    ok: (W) => carOK(W) && me(W).car.t.plug && jobState(W).list.some((o) => o.def === 'plug' && o.by === me(W).id) });
  L.push({ id: 'pog-brud-myjnia', map: 'zatoka', zg: ['Z287'], day: { h: 12 }, title: 'Brudne auto i myjnia: przejedź przez szczotki',
    check: 'Twoje auto jest oblepione błotem (brązowe zacieki i plamy), a przed Tobą myjnia: przejedź przez szczotki na wprost i wyjedziesz czysty. '
      + (sn ? 'Brud rośnie na mokrym, w błocie i po śniegu, a ulewa go powoli spłukuje.' : 'Brud rośnie na mokrym i w błocie, a ulewa go powoli spłukuje.'),
    setup: (W) => { wx('sucho'); const P = me(W), V = P.car; P.foot = null; P.entering = null; Object.assign(V.st, { x: WASH.x0 - 2.4, y: WASH.lineY, heading: 90, phi: 90, v: 0 });
      V.dirt = 0.9; },
    ok: (W) => carOK(W) && (me(W).car.dirt || 0) > 0.5 });
  L.push({ id: 'pog-mgla', map: 'zatoka', zg: ['Z378'], day: { h: 7 }, title: 'Mgła o świcie: widać tylko blisko',
    check: 'Wszystko dalej niż kilka bloków ginie w szarym mleku; blisko auta widać normalnie, światła latarni i aut rozmyte. Jezdnia sucha — auto prowadzi się jak zwykle.',
    setup: (W) => { wx('mgla'); drive(W, 205, 132, 'E'); },
    ok: (W) => carOK(W) && pogNow(W).id === 'mgla' });
  L.push({ id: 'pog-chmury', map: 'zatoka', zg: ['Z378'], day: { h: 12 }, title: 'Cienie chmur nad miastem w pogodny dzień',
    check: 'Słońce: po ulicach i dachach powoli przesuwają się miękkie, ciemniejsze plamy cieni chmur (z wiatrem, na wschód). Nocą ich nie ma.',
    setup: (W) => { wx('sucho'); drive(W, 205, 132, 'E'); if (typeof pogCloudNear !== 'function') return; let bt = 0, bd = Infinity;   // (a moment of the first
      for (let t = 0; t < 2400; t += 20) { const d = Math.abs(pogCloudNear(W.seed, t, 205.5, 132) - 0.8); if (d < bd) { bd = d; bt = t; } } W.cycle = bt; },   // hours with a cloud's edge by you)
    ok: (W) => carOK(W) && pogNow(W).id === 'sucho' });
  L.push({ id: 'pog-deszcz-hamowanie', map: 'zatoka', zg: ['Z284'], day: { h: 15 }, title: 'Deszcz: auta miasta hamują dłużej, odblaski na szybach',
    check: 'Pada deszcz: auta miasta hamują wcześniej i dłużej przed światłami i przed innymi (ok. 1,4 × dalej niż na sucho), na szybach jasne odblaski. '
      + 'Stłuczka Twoim autem na mokrym trafia do kroniki (G) jako „śliska jezdnia (deszcz) → stłuczka”.',
    setup: (W) => { wx('deszcz'); drive(W, 205, 132, 'E'); },
    ok: (W) => carOK(W) && pogDecel(W) < 0.8 });
  return L;
})(SCENY.kit));
