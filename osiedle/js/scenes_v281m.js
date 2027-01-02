// @furki rank=2102 view
// furki — v281m (Z514 parts 3, 5, 6; D2630–D2649; a feature's own scenes file): the uncle's backroom in a garage (zaplecze.js), the street race at
// the lights (wyscig_sw.js), the funeral with its hearse (pogrzeb.js) — each at once, by your start on „Miasto nad Zatoką”.
SCENY.push(...(({ me, stand, drive, clear }) => {
  const L = [], start = () => CITY.places.start;
  const lane2 = () => {   // the nearest junction to your start with a two-lane approach: { x, y (the street's line 3.4 b before it), d }
    const S = start(), out = [];
    for (const N of CITYNET.nodes.values()) for (const d of ['N', 'E', 'S', 'W']) { const [dx, dy] = DIRS[d], x = N.x - dx * 3.4, y = N.y - dy * 3.4, J = junctionAhead(x, y, d);
      if (!J || J.i !== N.i || J.j !== N.j || J.dead || !exitOK(J, d)) continue; const a = laneOff(d, x, y, 0), b = laneOff(d, x, y, 9);
      if (Math.hypot(a[0] - b[0], a[1] - b[1]) >= 0.8) out.push([Math.hypot(N.x - S.x, N.y - S.y), { x, y, d }]); }
    return (out.sort((p, q) => p[0] - q[0])[0] || [0, null])[1]; };
  const rival = (W, x, y, d, ln) => {   // one of the town's cars moved to lane ln of the street line (x, y), heading d — a driver of the traffic
    const P = me(W), V = W.veh.filter((U) => U.ai && !U.svc && !U.cop && !U.t.bus && !U.t.moto && !U.t.boat && U !== P.car && U.state === 'ok' && U.uid != null)
      .sort((a, b) => a.uid - b.uid)[0]; if (!V) return null; const [ox, oy] = laneOff(d, x, y, ln), h = DIRS[d][2];
    Object.assign(V.st, { x: x + ox, y: y + oy, heading: h, phi: h, v: 0, delta: 0, yaw: 0, spin: 0, w: 0 });
    Object.assign(V.ai, { d, lane: ln, turn: null, arc: null, wait: 0, hit: 0, decided: null, rejoin: null, exit: null, lostT: 0 }); return V; };
  L.push({ id: 'zaplecze', map: 'zatoka', zg: ['Z514'], day: { h: 13 }, title: 'Zaplecze u wujka: broń za żetony w garażu',
    check: 'Stoisz pieszo z 6 żetonami na podjeździe garażu z tablicą „ZAPLECZE U WUJKA”: po chwili otwiera się cennik wujka (klamka 1, karabin 2, piła 2, miotacz 3, '
      + 'Tesla 3, wyrzutnia 4, laser 4), ◀ ▶ (Z / X) wybiera, strzał (F) albo klakson kupuje — żetony maleją, broń w ręku, w pasku linijka wujka o tej broni, '
      + 'bez żetonów „wujek nie daje na krechę”, a gdy odejdziesz, cennik znika. Na mapie M jest miejsce „zaplecze wujka”, a wujek po zdobyciu żetonów sam podpowiada, gdzie to jest.',
    setup: (W) => { const G = zapGarage(); if (!G) return; const P = me(W); stand(W, G.x, G.y, 90, { clear: 0.8 }); if (typeof kAdd === 'function') kAdd(W, P.id, 6 - kartyTok(W, P.id)); },
    ok: (W) => { const P = me(W); return !!P.foot && !!zapAt(W, P) && kartyTok(W, P.id) === 6 && zapIds().length >= 4; } });
  L.push({ id: 'wyscig-swiatla', map: 'zatoka', zg: ['Z514'], day: { h: 13 }, title: 'Wyścig spod świateł: auto obok pali gumę i wyzywa',
    check: 'Stoisz autem przy krawężniku przed skrzyżowaniem, obok na lewym pasie auto miasta, którego kierowca pali gumę (dym spod kół, pisk), trąbi i wyzywa w pasku; '
      + 'na skrzyżowaniu przed wami szachownica META i nitka GPS. Na zielonym rusza szybciej niż zwykłe auta — dojedź pierwszy (+2 żetony i linijka wujka), '
      + 'a przegrasz, to kierowca drwi i wujek też.',
    setup: (W) => { const Q = lane2(); if (!Q) return; const V0 = drive(W, Q.x, Q.y, Q.d, { lane: 9, clear: 4 }), V = rival(W, Q.x, Q.y, Q.d, 0); if (!V) return;
      const M = wswMeta(V); if (M) W.sceneWsw = wswStart(W, 'gracz', V, null, me(W), M); return V0; },
    ok: (W) => { const P = me(W); return !P.foot && !!W.sceneWsw && W.sceneWsw.st === 'gaz' && !!wswCur(W, P.id); } });
  L.push({ id: 'wyscig-miasto', map: 'zatoka', zg: ['Z514'], day: { h: 13 }, title: 'Dwa auta miasta ścigają się same spod świateł',
    check: 'Stoisz pieszo przy skrzyżowaniu, przed tobą dwa auta miasta obok siebie: oba palą gumę, ruszają ostro i gnają prosto do następnego skrzyżowania, '
      + 'a w pasku „Dwa auta palą gumę spod świateł — wyścig uliczny!”. Samo dzieje się co kilka minut, gdy przy tobie dwa auta staną obok siebie na czerwonym.',
    setup: (W) => { const Q = lane2(); if (!Q) return; const [dx, dy] = DIRS[Q.d], A = rival(W, Q.x, Q.y, Q.d, 0); if (!A) return;
      const B = W.veh.filter((U) => U.ai && !U.svc && !U.cop && !U.t.bus && !U.t.moto && !U.t.boat && U !== me(W).car && U !== A && U.state === 'ok' && U.uid != null)
        .sort((a, b) => a.uid - b.uid)[0]; if (!B) return; const [ox, oy] = laneOff(Q.d, Q.x, Q.y, 9), h = DIRS[Q.d][2];
      Object.assign(B.st, { x: Q.x + ox, y: Q.y + oy, heading: h, phi: h, v: 0, delta: 0, yaw: 0, spin: 0, w: 0 });
      Object.assign(B.ai, { d: Q.d, lane: 9, turn: null, arc: null, wait: 0, hit: 0, decided: null, rejoin: null, exit: null, lostT: 0 });
      const side = [dy, -dx], px = Q.x + side[0] * 2.6 - dx * 2.5, py = Q.y + side[1] * 2.6 - dy * 2.5; stand(W, px, py, DIRS[Q.d][2], { clear: 0.5 });
      const M = wswMeta(A); if (M) W.sceneWsw = wswStart(W, 'npc', A, B, null, M); },
    ok: (W) => !!me(W).foot && !!W.sceneWsw && W.sceneWsw.k === 'npc' && wswCars(W, W.sceneWsw).length === 2 });
  const curb = (W) => {   // a pavement point by a street near your start and its street's kerb lane point: [foot, kerb] — the convoy's house there
    const S = start(); for (let r = 3; r < 40; r += 1) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = S.x + dx * r, y = S.y + dy * r;
      if (cityCallEdge(x, y, 'wesele')) return { x, y }; } return { x: S.x, y: S.y }; };
  L.push({ id: 'pogrzeb', map: 'zatoka', zg: ['Z514'], day: { h: 12 }, title: 'Pogrzeb: kondukt z karawanem jedzie powoli przez miasto',
    check: 'Przy tobie rusza kondukt żałobny — czarny karawan z trumną, za nim trzy ciemne auta z zapalonymi światłami i czarną wstążką — i jedzie wolno, bez trąbienia, '
      + 'przez światła do kościoła we Wsi Kościelnej (na mapie M krzyż przy karawanie), a pod kościołem żałobnicy idą pieszo za księdzem. '
      + 'W mieście kondukt przejeżdża sam co kilka minut, czasem obok ciebie.',
    setup: (W) => { const H = curb(W), e = pogForce(W, H); W.scenePog = e; const C = e ? pogCars(W, e) : [], V = C[1] || C[0]; if (!V) return;
      const a = V.st.heading * D2R, x = V.st.x + Math.cos(a) * 1.5, y = V.st.y - Math.sin(a) * 1.5; stand(W, x, y, V.st.heading, { clear: 0.3 }); return me(W).foot; },   // (on its kerb side)
    ok: (W) => !!W.scenePog && pogCars(W, W.scenePog).length === 4 && pogCars(W, W.scenePog)[0].id === 'KARAWAN' });
  L.push({ id: 'pogrzeb-pamiec', map: 'zatoka', zg: ['Z514'], day: { h: 12 }, title: 'Wjedź w kondukt — wujek pamięta to do końca gry',
    check: 'Siedzisz w aucie tuż za konduktem żałobnym: wjedź w ostatnie auto, a w pasku „…wujek to zapamięta do końca gry”, '
      + 'wujek mówi to po swojemu i potem co dwie i pół minuty do tego wraca. Odtąd zaplecze wujka liczy ci o żeton drożej („Ty od pogrzebu?”), '
      + 'a po wyścigu spod świateł wujek też wspomina pogrzeb.',
    setup: (W) => { const H = curb(W), e = pogForce(W, H); W.scenePog = e; const C = e ? pogCars(W, e) : []; const T = C[C.length - 1]; if (!T) return;
      const P = me(W), V = P.car, a = T.st.heading * D2R, bx = T.st.x - Math.sin(a) * 2.6, by = T.st.y - Math.cos(a) * 2.6;
      clear(W, bx, by, 1); P.foot = null; P.entering = null; Object.assign(V.st, { x: bx, y: by, heading: T.st.heading, phi: T.st.heading, v: 0, delta: 0, yaw: 0, spin: 0, w: 0 }); return V; },
    ok: (W) => { const P = me(W); return !P.foot && !!W.scenePog && pogCars(W, W.scenePog).length === 4 && !pogPam(W, P.id); } });
  L.push({ id: 'pogrzeb-zalobnicy', map: 'zatoka', zg: ['Z514'], day: { h: 12 }, title: 'Żałobnicy idą pieszo za księdzem',
    check: 'Przed tobą na chodniku idzie kondukt pieszy: ksiądz w czerni z białą koloratką na czele, za nim ośmiu żałobników w czerni parami, powoli. '
      + 'W mieście wychodzą spod kościoła, gdy dojedzie tam karawan — rozjedź któregoś, a wujek zapamięta to do końca gry.',
    setup: (W) => { const S = start(), e = forceEvent(W, 'zalobnicy', 7, { x: S.x + 2, y: S.y + 2, kind: '' }); W.sceneZal = e; if (!e) return; const a = evSpots(W, e).people[0];
      stand(W, a[0] + 1.2, a[1] + 1.2, 0, { clear: 0.3 }); },
    ok: (W) => !!W.sceneZal && W.peds.filter((p) => p.cev === W.sceneZal.id).length === 9 });
  return L;
})(SCENY.kit));
