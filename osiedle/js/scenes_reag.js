// @furki rank=2011 view
// furki — M5 „Rzeczy reagujące” and Z366's mall (zreag, D600–D606; PLAN-RAMY §3 pt 7: a feature's own scenes file): one scene per row of the
// reacting things' table (reakcja.js REAG — its row's `scena`) and the mall (miejsce.js). Where each thing stands is the board's (the mall's data,
// the café gardens, the parks, Ogrody's gardens, the market square): the scenes find them, never a fixed point but the mall's own. Rank 2011:
// before scenes2.js (2030), whose page part reads the list for ?scena=id at load.
SCENY.push(...(({ me, stand, footOK, seen }) => {
  const L = [], cam0 = (P) => { P.cam = { h: 1, dh: 0, LE: 0, LN: 0, dLE: 0, dLN: 0, run: 0 }; };
  function car(W, x, y, h, v = 0) {   // you behind your car's wheel here, rolling at v
    const P = me(W), V = P.car && W.veh.includes(P.car) ? P.car : W.veh[0]; P.foot = null; P.entering = null; P.dead = 0; P.busted = 0; P.hp = 100;
    if (V.ai) { lockDrop(W, V); V.ai = null; } P.car = V; W.drive = W.veh.indexOf(V); cam0(P);
    Object.assign(V.st, { x, y, heading: h, phi: h, v, delta: 0, yaw: 0, spin: 0, w: 0 }); V.lay = 0; V.air = null; return V; }
  const M0 = () => (typeof MIEJSCA !== 'undefined' && MIEJSCA[0]) || null, has = () => typeof REAG === 'object' && REAG.on;
  const station = (k, full) => (has() ? reagFix().filter((S) => S.k === k).sort((a, b) => (full ? b.n0 - a.n0 : 0))[0] : null);
  const cafe = () => (has() ? d2Build().find((q) => q.k === 'ctable' && !(q.v % 2)) : null);
  L.push({ id: 'reag-centrum', map: 'zatoka', zg: ['Z366'], night: false, title: 'Centrum handlowe Galeria Zatoka z dużym parkingiem',
    check: 'Stoisz przed wejściem do Galerii Zatoka (Blokowisko, nad rzeką): niski szklany budynek z wielkim napisem nad drzwiami (nocą świeci), na zachód '
      + 'od niego parking — białe linie miejsc, strzałki w dół spadku (parking opada ku ulicy), kilkanaście zaparkowanych aut; przy drzwiach wiata z dwoma rzędami '
      + 'wózków sklepowych i budka z hot-dogami. Na mapie (M, cała) budynek i napis CENTRUM HANDLOWE — Galeria Zatoka.',
    setup: (W) => { const M = M0(); if (!M) return; stand(W, M.budynek[0] - 0.9, M.mid[1] + 0.8, 90, { clear: 0.3 }); },   // (by the doors, the corral north of you)
    ok: (W) => footOK(W) && !!M0() && seen(W, M0().budynek[0], M0().mid[1]) });
  L.push({ id: 'reag-wozki', map: 'zatoka', zg: ['Z366', 'Z385'], night: false, title: 'Wózek sklepowy zjeżdża po spadzie parkingu w auto',
    check: 'Idź na wózek przed Tobą (strzałka w górę): pchasz go, puszczony toczy się w dół spadku parkingu coraz szybciej i wali w auto w alejce — '
      + 'alarm i iskry. Auto rozrzuca wózki (mocno uderzony się przewraca), strzał wózek odbija, wybuch przewraca.',
    setup: (W) => { const M = M0(); if (!M) return; const [x, y] = M.luzem[0]; stand(W, x + 0.45, y, 270, { clear: 0.3 });
      W.veh.push({ uid: W.nextUid++, id: 'C', t: VT.C, st: { v: 0, heading: 90, phi: 90, delta: 0, yaw: 0, spin: 0, x: x - 5.5, y, w: 0 }, dmg: 0, state: 'ok' }); },   // (one waiting in the aisle)
    ok: (W) => footOK(W) && !!M0() });
  L.push({ id: 'reag-hotdog', map: 'zatoka', zg: ['Z385'], night: false, title: 'Budka z hot-dogami: przewraca się, kiełbaski się rozsypują',
    check: 'Toczysz się autem prosto na budkę z hot-dogami przy wejściu do Galerii Zatoka: budka przewraca się, z rusztu sypią się kiełbaski (toczą się, '
      + 'rozjechane szybko — plama musztardy z keczupem), jej parasol odfruwa i ląduje kawałek dalej. Strzał w budkę też zrzuca kiełbaski.',
    setup: (W) => { const M = M0(); if (!M) return; const [x, y] = M.stoiska[0]; car(W, x - 2.5, y, 90, 0.13); },
    ok: (W) => !!M0() && seen(W, M0().stoiska[0][0], M0().stoiska[0][1]) });
  L.push({ id: 'reag-parasole', map: 'zatoka', zg: ['Z385', 'Z190'], night: false, title: 'Parasol ogródka kawiarni wyrwany odfruwa',
    check: 'Toczysz się autem w stolik ogródka kawiarni pod parasolem: stolik się przewraca, a parasol wyrwany z niego koziołkuje w powietrzu nad '
      + 'ogródkiem (cień na ziemi) i spada kawałek dalej, gdzie leży. Rakieta w ogródek — parasole lecą wysoko.',
    setup: (W) => { const q = cafe(); if (!q) return; car(W, q.x, q.y - 1.9, 0, 0.1); },
    ok: (W) => !!cafe() && seen(W, cafe().x, cafe().y) });
  L.push({ id: 'reag-trampolina', map: 'zatoka', zg: ['Z385', 'Z386'], night: false, title: 'Trampolina w ogródku wyrzuca wysoko',
    check: 'Wejdź na trampolinę za domem w Ogrodach: wybija Cię wysoko (duży skok, cień na ziemi) i odbija, póki nie zejdziesz. '
      + 'Auto wjeżdżające wylatuje jak ze skoczni, dzieciak z trampoliny jak kukiełka, a strzał robi w niej dziurę.',
    setup: (W) => { const S = station('trampolina', true); if (!S) return; stand(W, S.x, S.y - S.r - 0.5, 0, { clear: 0.3 }); },
    ok: (W) => footOK(W) && !!station('trampolina') });
  L.push({ id: 'reag-zamek', map: 'zatoka', zg: ['Z385'], night: false, title: 'Dmuchany zamek na festynie w parku: dzieciaki wylatują jak kukiełki',
    check: 'Toczysz się autem w dmuchany zamek w parku: auto wylatuje w górę, a skaczące dzieciaki wylatują jak kukiełki, lądują na trawie i uciekają. '
      + 'Pieszo skaczesz na nim wysoko, a strzał albo wybuch sprawia, że zamek pęka i flaczeje.',
    setup: (W) => { const S = station('zamek_dmuchany'); if (!S) return; car(W, S.x, S.y - S.r - 1.1, 0, 0.1); },
    ok: (W) => !!station('zamek_dmuchany') && seen(W, station('zamek_dmuchany').x, station('zamek_dmuchany').y) });
  L.push({ id: 'reag-ptaki', map: 'zatoka', zg: ['Z377', 'Z385'], night: false, title: 'Gołębie na rynku zrywają się, gdy podejdziesz albo strzelisz',
    check: 'Podejdź do gołębi dziobiących przed Tobą na rynku: zrywają się, odlatują od Ciebie, krążą nad dachami i po ok. 13 s spokoju wracają. '
      + 'Strzał, wybuch, klakson albo przejeżdżające auto też je płoszą (mewy siedzą nad morzem, w porcie i na dachach).',
    setup: (W) => { const F = has() && ptakiList().find((q) => !q.roof && q.gat === 'golab'); if (!F) return; stand(W, F.x - 2.7, F.y, 90, { clear: 0.3 }); },   // (beyond od_dzwieku.blisko 2.4: they sit till you step closer)
    ok: (W) => footOK(W) && has() && ptakiList().length > 0 });
  L.push({ id: 'reag-bezdomny', map: 'zatoka', zg: ['Z377', 'Z366'], night: false, title: 'Bezdomny z wózkiem sklepowym (obiekt z części)',
    check: 'Chodnikiem idzie bezdomny i pcha przed sobą wózek sklepowy (polecenie MG „obj.spawn bezdomny” na Taśmie — ta sama definicja z części co wózek '
      + 'inwalidzki). Potrąć go autem: on leży, a wózek toczy się dalej sam.',
    setup: (W) => { stand(W, 194, 119.68, 90, { clear: 1 }); const m = tapeSend(W, 'obj.spawn', { def: 'bezdomny', n: 1, x: 196, y: 119, tx: 186, ty: 119, ttl: 300 }, 'host');
      if (m && m.seq) stepTape(W); },
    ok: (W) => footOK(W) && W.peds.some((p) => p.def && p.mode === 'obj') });
  return L;
})(SCENY.kit));
