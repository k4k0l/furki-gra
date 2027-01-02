// @furki rank=2089 view
// furki — v285e (Z239, Z293, Z288; D2980–D2988; PLAN-RAMY §3 pt 3: a feature's own scenes file): the sewer crew's van (kanal_ekipa.js), the police after you
// below (kanal_poscig.js), the board's own vehicle (pojazdy_planszy.js) — each scene puts it in front of you at once.
SCENY.push(...(({ me, stand, footOK }) => {
  const L = [], G = () => sewNet(), mhNear = (x, y) => G().mh.slice().sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y));
  const midMh = (x, y) => mhNear(x, y).find((q) => G().nodes[q.n].mid && G().nodes[q.n].e.length === 2 && cityCallEdge(q.x, q.y, 'kanal'));   // (a street's middle: room for a van)
  const across = (M) => { const n = G().nodes[M.n], ox = M.x - n.x, oy = M.y - n.y, L0 = Math.hypot(ox, oy) || 1; return [n.x - ox / L0 * 1.6, n.y - oy / L0 * 1.6, ox / L0, oy / L0]; };
  const eyeAt = (M) => { const n = G().nodes[M.n]; for (let d = 6; d <= 8; d += 0.25) for (const k of n.e) { const E = G().edges[k], s0 = E.a === M.n ? 1 : -1;
    for (let t = 0; t <= E.len; t += 0.25) { const x = n.x + E.ux * s0 * t, y = n.y + E.uy * s0 * t;
      if (Math.abs(Math.hypot(x - M.x, y - M.y) - d) < 0.13 && !inWater(x, y) && copEyeLine(x, y, M.x, M.y)) return [x, y]; } } return [n.x, n.y]; };
  L.push({ id: 'kanal-ekipa', map: 'zatoka', zg: ['Z239'], night: false, title: 'Kanały: ekipa przyjeżdża furgonetką, zamyka pas i otwiera właz',
    check: 'Podjeżdża furgonetka ekipy, staje przy włazie, stawia pachołki skosem za sobą na pasie i wokół włazu, dwóch robotników idzie do włazu i dopiero wtedy '
      + 'właz się otwiera, a auta objeżdżają ją drugim pasem. Po pracy robotnicy wsiadają, pachołki znikają i furgonetka odjeżdża (?sewvan=0 — jak dawniej).',
    setup: (W) => { const S = CITY.places.start, M = midMh(S.x, S.y); if (!M) return; const [x, y, ox, oy] = across(M); stand(W, x, y, (Math.atan2(ox, -oy) / D2R + 360) % 360, { clear: 0.5 });
      const SW = sewState(W); for (const j of SW.jobs) j.done = true; SW.open = []; const j = kvForce(W, M.id, true, 1300); if (j) { j.tOpen = W.cycle + 150; j.tClose = W.cycle + 1100; j.end = W.cycle + 1190; }
      W.sceneKv = j; },
    ok: (W) => footOK(W) && !!W.sceneKv && !!W.sceneKv.van });
  L.push({ id: 'kanal-poscig', map: 'zatoka', zg: ['Z293', 'Z239', 'Z285'], night: false, title: 'Kanały: psy schodzą za Tobą z latarkami — zgub je na rozwidleniu',
    check: 'Na oczach radiowozu zejdź włazem (E) i idź korytarzem: po ~2 s schodzą za Tobą dwaj policjanci z latarkami, a kto Cię ma w snopie (czerwony „!”), '
      + 'biegnie odrobinę szybciej i przy Tobie aresztuje. Skręć na rozwidleniu, zanim Cię zobaczą — policjant zgaduje odnogę, a po pół minuty „zgubiłeś psy w kanałach” (?sewch=0 — nikt nie schodzi).',
    setup: (W) => { const S = CITY.places.start, L1 = mhNear(S.x, S.y), M = L1.find((q) => G().nodes[q.n].e.length >= 3) || L1[0], n = G().nodes[M.n], ox = M.x - n.x, oy = M.y - n.y,
        L0 = Math.hypot(ox, oy) || 1; forceManhole(W, M.id, 4000); L1.filter((q) => q !== M && Math.hypot(q.x - M.x, q.y - M.y) > 6).slice(0, 4).forEach((q) => forceManhole(W, q.id, 4000));
      const P = me(W); stand(W, M.x - ox / L0 * 0.15, M.y - oy / L0 * 0.15, (Math.atan2(-ox, oy) / D2R + 360) % 360, { clear: 0.5 });
      raiseWanted(W, 4, 'scenka', P); P.wantedT = W.cycle - POLICE.delay - 1; const [cx, cy] = eyeAt(M);
      addCop(W, cx, cy, (Math.atan2(M.x - cx, M.y - cy) / D2R + 360) % 360, 'POLICE', 'chase', P.id).st.v = 0; },
    ok: (W) => footOK(W) && (W.sewer || { open: [] }).open.length >= 1 && W.veh.some((V) => V.cop && V.t.police) });
  L.push({ id: 'trojkolowiec', map: 'zatoka', zg: ['Z293', 'Z288'], night: false, title: 'Pojazd planszy: trójkołowiec dostawczy z danych mapy (wieś)',
    check: 'Tuż obok Ciebie na poboczu we wsi stoi żółty trójkołowiec dostawczy — typ pojazdu zdefiniowany w danych planszy, narysowany jej własnym obrazkiem (bez obrazka: żółty pikap). '
      + 'Wsiądź (E) — jedzie wolniej niż zwykłe auto, a takie trójkołowce jeżdżą po wsi w ruchu ulicznym (?vehdef=0 — plansza bez własnych typów).',
    setup: (W) => { if (!VT.TROJKA) return; let spot = null; for (const R of CITYRUNS) { if (spot) break; if (!R.hz) continue; for (let u = R.a + 4; u < R.b - 4 && !spot; u += 2) {
        const x = u, y = R.c + R.w / 4; if (ruralAt(x, y) > 0.9 && !inWater(x, y)) spot = [x, y, R]; } }
      if (!spot) return; const [x, , R] = spot, py = R.c + R.w / 2 + 0.7; stand(W, x - 2.2, py, 90, { clear: 1.5 }); W.sceneTr = pojNowy(W, 'TROJKA', x - 1.0, py, 90); },   // (on the
      // verge beside you, nose east)
    ok: (W) => footOK(W) && !!W.sceneTr && W.veh.includes(W.sceneTr) });
  L.push({ id: 'kanal-zejscie', map: 'zatoka', zg: ['Z293', 'Z239'], night: false, title: 'Kanały: psy wyskakują z radiowozu, biegną do włazu i schodzą po drabinie za Tobą',
    check: 'Jesteś w kanale pod włazem, poszukiwany, a radiowóz stoi kilka bloków dalej na ulicy: na pasku „nad tobą psy biegną do włazu”, potem „PSY SCHODZĄ PO DRABINIE” '
      + 'i w szybie włazu widać, jak policjant schodzi (pojawia się z ciemności), za nim drugi. Ktoś na ulicy (drugi gracz) widzi, jak wyskakują z auta, biegną do włazu i znikają w nim '
      + '(?sewchu=0 — od razu są na dole, jak wcześniej).',
    setup: (W) => { const S = CITY.places.start, M = mhNear(S.x, S.y).find((q) => G().nodes[q.n].e.length >= 2) || mhNear(S.x, S.y)[0]; forceManhole(W, M.id, 4000);
      mhNear(M.x, M.y).filter((q) => q !== M && Math.hypot(q.x - M.x, q.y - M.y) > 6).slice(0, 3).forEach((q) => forceManhole(W, q.id, 4000));
      const P = me(W); stand(W, M.x, M.y, 0, { clear: 0.5 }); raiseWanted(W, 4, 'scenka', P); P.wantedT = W.cycle - POLICE.delay - 1; const [cx, cy] = eyeAt(M);
      addCop(W, cx, cy, (Math.atan2(M.x - cx, M.y - cy) / D2R + 360) % 360, 'POLICE', 'chase', P.id).st.v = 0; sewPut(W, P, M.id); P.lkpSewer = { m: M.id, c: W.cycle, w: [] }; },
    ok: (W) => sewIn(me(W)) && W.veh.some((V) => V.cop && V.t.police) });
  L.push({ id: 'kanal-przyjazd', map: 'zatoka', zg: ['Z239'], night: false, title: 'Kanały: dwa włazy w planie przed Tobą — furgonetka podjeżdża na Twoich oczach, potem druga',
    check: 'Stoisz między dwoma włazami, które ekipy otworzą za ok. 30 s: do bliższego od razu jedzie furgonetka (zza kadru), staje, stawia pachołki, robotnicy idą do włazu; '
      + 'kiedy jest na miejscu, rusza druga do dalszego. Włazy otwierają się dopiero po przyjeździe (?sewvanp=0 — furgonetka tylko, gdy nie patrzysz).',
    setup: (W) => { const S = CITY.places.start, A = midMh(S.x, S.y); if (!A) return; const B = mhNear(A.x, A.y).find((q) => q !== A && G().nodes[q.n].mid && G().nodes[q.n].e.length === 2
        && Math.hypot(q.x - A.x, q.y - A.y) > 4 && Math.hypot(q.x - A.x, q.y - A.y) < 8 && cityCallEdge(q.x, q.y, 'kanal')); const SW = sewState(W); for (const j of SW.jobs) j.done = true; SW.open = [];
      const [px, py, ox, oy] = across(A); stand(W, px, py, (Math.atan2(ox, -oy) / D2R + 360) % 360, { clear: 0.5 });   // (across the street from the nearer one)
      W.sceneKp = [A, B].filter(Boolean).map((q) => { const j = forceManhole(W, q.id, 2400); j.forced = false; j.tOpen = W.cycle + 690; SW.open = SW.open.filter((m) => m !== q.id); return j; }); },
    ok: (W) => footOK(W) && !!W.sceneKp && W.sceneKp.length >= 1 });
  L.push({ id: 'mg-trojkolowce', map: 'miasto', zg: ['Z288', 'Z319'], night: false, title: 'Wujek: „dawaj trójkołowce” — nowy typ pojazdu w trakcie gry',
    check: 'Napisz na czacie (T) „wujku, dawaj trójkołowce” (albo „wymyśl ogórki”, „niech jeżdżą mikrusy”): obok Ciebie staje żółty trójkołowiec dostawczy, wujek coś mówi, a po chwili '
      + 'trójkołowce jeżdżą w ruchu ulicznym po mieście. Ta scenka od razu robi to za Ciebie (?mgveh=0 — wujek tego nie umie).',
    setup: (W) => { const P = me(W); if (typeof MOCK !== 'object' || !MOCK.typ || !OPS['moc.typ']) return; const C = MOCK.typ(W, { komenda: 'typ', rodzaj: 'trojkolowiec', gracz: 'ja' },
      { kind: 'czat', dla: P.id, q: W.cycle }, ''); if (Array.isArray(C)) for (const c of C) if (!OPS[c.op].check(W, c.a)) OPS[c.op].run(W, c.a); },
    ok: (W) => !!W.mgVeh && !!W.mgVeh.TROJKA });
  return L;
})(SCENY.kit));
