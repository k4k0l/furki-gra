// furki — Z138: more scenes (scenes.js holds the first part of the list and its helpers, SCENY.kit; this file adds to the same list and
// carries the page part at its end, so ?scena sees the whole list). Loaded right after scenes.js (index.html; make_sceny.mjs and scenes_test read both).
SCENY.push(...(({ me, clear, stand, drive, arm, seen, seenRect, footOK }) => {
  const L = [], CT = () => (typeof CITYCT !== 'undefined' && CITYCT ? CITYCT : null);
  const sitAt = (W, i, t = 2400) => { const s = CT().seats[i], p = newPed(W, s.x, s.y, 'sit'); Object.assign(p, { lot: s.lot, seatI: i, sitGo: 0, timer: t, h: s.h }); return p; };
  // ---- Z190 / Z197 (Michał 5.12, the map's revision, slice 1): the promenade with its cafés, a kamienica's courtyard through its gate, a couple
  const cafe = () => { const P = CT().dpt, D = P.segs[1].D, Q = P.cafes.find((c) => c.side === 'E' && c.F.y0 > D.y0 - 2 && c.F.y1 < D.y1 + 2); return { D, Q }; };
  L.push({ id: 'deptak', map: 'miasto', zg: ['Z190', 'Z117'], night: false, title: 'Deptak z kawiarniami',
    check: 'Stoisz na deptaku w Śródmieściu: alejka szeroka jak aleja, tylko dla pieszych (na końcach donice — auto nie wjedzie), przed kawiarnią stoliki i ludzie '
      + 'przy kawie, środkiem drzewa, trawniki i ławki.',
    setup: (W) => { const { D, Q } = cafe(), [tx, ty] = Q.t[1]; stand(W, D.x0 + DPT.walk, ty - 0.6, 0, { clear: 2 });
      CT().seats.forEach((s, i) => { if (s.k === 'cafe' && s.lot === D && Math.abs(s.x - Q.x) < 0.01 && Math.abs(s.y - ty) < 2.5 && i % 3) sitAt(W, i); }); },
    ok: (W) => { const { Q } = cafe(), [tx, ty] = Q.t[1]; return footOK(W) && seenRect(W, { x0: tx - 0.2, x1: tx + 0.2, y0: ty - 0.2, y1: ty + 0.2 })
      && W.peds.filter((p) => p.mode === 'sit' && seen(W, p.x, p.y)).length >= 2; } });
  L.push({ id: 'podworko', map: 'miasto', zg: ['Z197', 'Z117'], night: false, title: 'Podwórko kamienicy przez bramę',
    check: 'Stoisz w bramie kamienicy w Śródmieściu: przed Tobą podwórko w środku kwartału z ławkami i trzepakiem, za Tobą słupki — przejdziesz pieszo, auto nie. '
      + 'Ludzie przechodzą tędy na skróty, przysiadają na ławkach, a policjant pobiegnie za Tobą przez bramę.',
    setup: (W) => { const K = CT().kam[0], G = K.gates[0]; stand(W, G.x - 0.3, (G.y0 + G.y1) / 2 + 0.2, 0, { clear: 2 });
      CT().seats.forEach((s, i) => { if (s.lot === K.A) sitAt(W, i); }); },
    ok: (W) => { const K = CT().kam[0], G = K.gates[0]; return footOK(W) && seenRect(W, K.I) && seenRect(W, { x0: G.x - 0.6, x1: G.x + 0.6, y0: G.y0, y1: G.y1 })
      && W.peds.some((p) => p.mode === 'sit' && seen(W, p.x, p.y)); } });
  L.push({ id: 'para', map: 'miasto', zg: ['Z190', 'Z206'], night: false, title: 'Para za rękę na deptaku',
    check: 'Para idzie deptakiem za rękę prosto na Ciebie — uderz jedno z nich (F bez broni) albo potrąć autem, a drugie rzuci się na Ciebie z pięściami, '
      + 'jak właściciel psa.',
    setup: (W) => { const D = CT().dpt.segs[1].D, rg = ringOf(D), x = rg[0][0], y = (D.y0 + D.y1) / 2; stand(W, x, y - 0.9, 0, { clear: 3 });
      const p = newPed(W, x, y + 1.0, 'walk'); Object.assign(p, { lot: D, dir: -1, ci: 3, tx: rg[3][0], ty: rg[3][1], h: 180 }); couple(W, p, 0.2, 'p4'); },
    ok: (W) => footOK(W) && W.peds.some((p) => p.mode === 'couple' && p.cid != null && seen(W, p.x, p.y)) });
  // ---- Z190 / Z188 / Z195 (Michał 5.12, the map's revision, slice 2): the island's beach, the pier, the marina, a car in the sand
  const BCH = () => (typeof CITYBEACH !== 'undefined' ? CITYBEACH : null), near = (x, y, r, k) => CT().seats.map((s, i) => [s, i])
    .filter(([s]) => s.beach && (!k || s.k === k) && Math.hypot(s.x - x, s.y - y) < r).map(([, i]) => i);
  const carOK = (W) => { const P = me(W), V = P.car; return !P.foot && !!V && W.veh.includes(V) && !inWater(V.st.x, V.st.y); };
  L.push({ id: 'plaza', map: 'miasto', zg: ['Z188', 'Z190'], night: false, title: 'Plaża na wybrzeżu wyspy',
    check: 'Stoisz na nadmorskim deptaku z desek (to nie deptak z kawiarniami): przed Tobą piasek, ludzie leżą na ręcznikach i siedzą grupkami na kocach '
      + '(czerwono-biała krata i inne), parasole, wzdłuż deptaka palmy, dalej płycizna i fale z pianą wbiegające na piasek. Ktoś wejdzie do wody i wróci, '
      + 'potrącony autem parasol przewróci się i poleci jak śmietnik, a z morza wyjdziesz na plaży w dowolnym miejscu.',
    setup: (W) => { const s = CT().seats.filter((q) => q.beach && q.x < 256.3 && q.y > 150 && q.y < 230).sort((a, b) => Math.abs(a.y - 176) - Math.abs(b.y - 176))[0];
      stand(W, 253.6, s.y, 90, { clear: 2 }); near(256, s.y, 4.5).forEach((i, k) => { if (k % 4 !== 3) sitAt(W, i, 4000); }); },
    ok: (W) => footOK(W) && !!BCH() && seenRect(W, { x0: 255, x1: 256, y0: me(W).foot.y - 1, y1: me(W).foot.y + 1 })
      && W.peds.filter((p) => p.mode === 'sit' && seen(W, p.x, p.y)).length >= 2 });
  L.push({ id: 'molo', map: 'miasto', zg: ['Z188', 'Z210'], night: false, title: 'Molo w głąb morza',
    check: 'Stoisz na molo, które odchodzi od nadmorskiego deptaka w głąb morza: deski na palach, barierki, na głowicy wędkarze. Przy wejściu słupki '
      + '(auto nie wjedzie, pieszo przejdziesz), a skacząc do wody wyjdziesz po drabince na molo albo na plaży.',
    setup: (W) => { const P = BCH().pier; stand(W, P.head[1] - 2.2, P.y, 90, { clear: 2 }); CT().beach.anglers.forEach((i) => sitAt(W, i, 9000)); },
    ok: (W) => { const P = BCH().pier, f = me(W).foot; return footOK(W) && !inWater(f.x, f.y) && inWater(f.x, P.head[2] - 0.4)
      && W.peds.some((p) => p.mode === 'sit' && seen(W, p.x, p.y)); } });
  L.push({ id: 'marina', map: 'miasto', zg: ['Z195', 'Z210'], night: false, title: 'Marina za falochronem',
    check: 'Stoisz na tekowym pomoście mariny przy Starym Porcie: przy pomostach stoją szybkie motorówki (czerwony pas) i powolne jachty z masztem. '
      + 'Wsiądź do motorówki klawiszem drzwi — jest szybsza niż ta w porcie, jacht płynie wolno, a na końcach pomostów są drabinki z wody.',
    setup: (W) => { const R = CITYMARINA, y = R.at[0]; stand(W, R.x0 + 4.6, y, 90, { clear: 1 }); },
    ok: (W) => footOK(W) && W.veh.filter((V) => (V.t.fast || V.t.yacht) && seen(W, V.st.x, V.st.y)).length >= 3 });
  L.push({ id: 'auto-na-piasku', map: 'miasto', zg: ['Z188'], night: false, title: 'Auto na piasku: poślizg, kurz, zakopanie',
    check: 'Jedziesz autem po plaży: na sypkim piasku auto ślizga się w zakrętach i zwalnia, za nim chmura pyłu (na asfalcie jeździ jak zawsze). Zatrzymaj się '
      + 'w głębokim piasku i daj gaz — koła zakopią się i buksują, wyjedziesz na wstecznym.',
    setup: (W) => { const P = me(W), V = P.car; clear(W, 258.5, 158, 4); P.foot = null; P.entering = null;
      Object.assign(V.st, { x: 258.5, y: 152, heading: 0, phi: 0, v: 0.32, delta: 0, yaw: 0, spin: 0, w: 0 }); V.lay = 0; V.air = null;
      P.cam = { h: 1, dh: 0, LE: 0, LN: 0, dLE: 0, dLN: 0, run: 0 }; },
    ok: (W) => carOK(W) && sandAt(me(W).car.st.x, me(W).car.st.y) > 0.5 });
  // ---- Z227 (Michał 6.12): the gardens' hedges — a car tears through, a gap stays
  const hedgeAt = () => { const H = typeof hedgeGrid === 'function' ? hedgeGrid().list : [], free = (x0, y0, x1, y1) => !FIXED.some((F) => F.x0 - 0.05 < x1 && F.x1 + 0.05 > x0
    && F.y0 - 0.05 < y1 && F.y1 + 0.05 > y0) && !fencesNear(x0, y0, x1, y1).length;
    const ok = H.filter((q) => q.y1 - q.y0 > q.x1 - q.x0 && q.of.hids.length >= 3 && q.hid !== q.of.hids[0] && q.hid !== q.of.hids[q.of.hids.length - 1]
      && free((q.x0 + q.x1) / 2 - 2.4, (q.y0 + q.y1) / 2 - 0.6, (q.x0 + q.x1) / 2 + 2.4, (q.y0 + q.y1) / 2 + 0.6)
      && !hedgesNear((q.x0 + q.x1) / 2 - 2.4, (q.y0 + q.y1) / 2 - 0.6, (q.x0 + q.x1) / 2 + 2.4, (q.y0 + q.y1) / 2 + 0.6).some((o) => o.of !== q.of));
    const q = ok[Math.floor(ok.length / 2)]; return q && { q, x: (q.x0 + q.x1) / 2, y: (q.y0 + q.y1) / 2 }; };
  L.push({ id: 'zywoplot', map: 'miasto', zg: ['Z227', 'Z191'], night: false, title: 'Żywopłot: auto przebija się przez krzaki',
    check: 'Stoisz autem w ogrodzie na Ogrodach, przed Tobą żywopłot między działkami: daj gazu — auto przebije się przez krzaki i zwolni mocniej niż na płotku, '
      + 'polecą liście i gałązki, a zostanie wyrwa z połamanymi gałęziami, przez którą przejedziesz i przejdziesz. Pieszo przez stojący żywopłot nie przejdziesz.',
    setup: (W) => { const h = hedgeAt(), P = me(W), V = P.car, x = h.x - 1.6; clear(W, x, h.y, 3); P.foot = null; P.entering = null;
      Object.assign(V.st, { x, y: h.y, heading: 90, phi: 90, v: 0, delta: 0, yaw: 0, spin: 0, w: 0 }); V.lay = 0; V.air = null;
      P.cam = { h: 1, dh: 0, LE: 0, LN: 0, dLE: 0, dLN: 0, run: 0 }; },
    ok: (W) => { const h = hedgeAt(); return !!h && carOK(W) && seenRect(W, h.q) && (W.hedgeDown || {})[h.q.hid] == null; } });
  // ---- Z190 (the map's revision, slice 3 — maps.js gridBreak): a street that ends in a T and jogs on, a square in Zakłady, a street ending at a park
  const G = () => CITY.X, GY = () => CITY.Y;   // (carOK: the coast's, above)
  L.push({ id: 'miasto-t', map: 'miasto', zg: ['Z190', 'Z117'], night: false, title: 'Ulica kończy się na T, dalej przesunięta',
    check: 'Jedziesz na północ ulicą w Ogrodach, a ona kończy się na poprzecznej — skrzyżowanie T, na mapie (M) siatka nie jest już równą kratką. '
      + 'Skręć w prawo, po pół kwartału w lewo i jedziesz dalej na północ przesuniętą ulicą (uskok).',
    setup: (W) => { drive(W, G().os1, GY().og1 - 1.8, 'N'); }, ok: (W) => carOK(W) && seen(W, G().os1, GY().og1) && seen(W, G().os1 + 2, GY().og1) });
  L.push({ id: 'skwer-zaklady', map: 'miasto', zg: ['Z190', 'Z128'], night: false, title: 'Skwer w Zakładach',
    check: 'Stoisz na chodniku przy skwerze między halami Zakładów: trawa, dwie przecinające się ścieżki, drzewa. Wzdłuż ulicy na południe od niego '
      + 'rząd drzew na chodniku (zak3).',
    setup: (W) => { stand(W, G().os1 + 1.8, (GY().zak3 + GY().isS) / 2 + 4.5, 90, { clear: 2 }); },
    ok: (W) => footOK(W) && LOTS.some((l) => l.park && l.kind === 'zaklady' && seenRect(W, l)) && FIXED.some((F) => F.kind === 'tree' && seen(W, F.cx, F.cy)) });
  L.push({ id: 'park-koniec-ulicy', map: 'miasto', zg: ['Z190', 'Z128'], night: false, title: 'Ulica kończy się na parku',
    check: 'Stoisz na Osiedlu tam, gdzie ulica kończy się na parku: przed Tobą trawa i drzewa, za Tobą ulica, która dalej nie biegnie, i poprzeczna '
      + 'w lewo i w prawo. Po drugiej stronie parku ta sama ulica zaczyna się od nowa.',
    setup: (W) => { stand(W, G().os2 + 0.3, GY().os2 + 1.8, 0, { clear: 2 }); },
    ok: (W) => footOK(W) && seen(W, G().os2, GY().os2) && LOTS.some((l) => l.park && l.kind === 'osiedle' && seenRect(W, l)) });
  // ---- Z226 / Z225 (Michał 6.12, the map's revision, slice 3 step B): the avenues' green median, the rail over it, a curve of the ring
  const palmZebra = () => MEDIANS.zebras.filter((Z) => !Z.hz && Math.abs(Z.c - G().aven) < 0.01 && Z.t > 130 && FIXED.some((F) => F.palm && F.median && F.cy > Z.t && F.cy - Z.t < 2.6))
    .sort((a, b) => a.t - b.t)[0];   // the southernmost crossing of Śródmieście's avenue with a palm just north of it
  L.push({ id: 'aleja-pas-zieleni', map: 'miasto', zg: ['Z226', 'Z190'], night: false, title: 'Aleja z pasem zieleni i palmami',
    check: 'Stoisz przy alei w Śródmieściu: dwie jezdnie (po dwa pasy) rozdziela szeroki pas trawy z palmami. Przy skrzyżowaniu pas ma przerwę '
      + '— wybrukowaną wysepkę, przez którą idą zebry przez obie jezdnie; ludzie przechodzą tędy na drugą stronę.',
    setup: (W) => { const Z = palmZebra(); stand(W, Z.c - 2.6, Z.t + 1, 90, { clear: 2 }); },   // (on the island's west zebra, by the kerb)
    ok: (W) => footOK(W) && !!MEDIANS && FIXED.some((F) => F.palm && F.median && seen(W, F.cx, F.cy)) && MEDIANS.zebras.some((Z) => seen(W, Z.c, Z.t)) });
  L.push({ id: 'aleja-pod-kolejka', map: 'miasto', zg: ['Z226', 'Z143'], night: false, title: 'Kolejka nad pasem zieleni alei',
    check: 'Stoisz przy alei zachodniej w Zakładach, pod estakadą kolejki: tor biegnie nad pasem trawy między jezdniami, filary stoją w trawie '
      + '(nie na chodnikach). Poczekaj na pociąg.',
    setup: (W) => { const p = RAIL.posts.find((q) => medianAt(q.x, q.y) && q.y > 50); stand(W, p.x - 0.9, p.y + 1.6, 90, { clear: 2 }); },   // (in the grass)
    ok: (W) => footOK(W) && !!MEDIANS && RAIL.posts.some((p) => medianAt(p.x, p.y) && seen(W, p.x, p.y)) });
  L.push({ id: 'ulica-luk', map: 'miasto', zg: ['Z225', 'Z190'], night: false, title: 'Obwodnica skręca łukiem',
    check: 'Jedziesz obwodnicą południową na wschód, do rogu miasta nad morzem: zamiast kąta prostego obwodnica skręca szerokim łukiem na północ — '
      + 'jezdnia, krawężniki, bariera i pasy idą po łuku, auta ruchu jadą nim swoim pasem. Ręcznie też się nim jedzie.',
    setup: (W) => { drive(W, G().ringE - 10, GY().ringS, 'E'); },   // (2 b before the arc starts)
    ok: (W) => carOK(W) && CITYNET.bends.some((B) => B.cls === 'ring' && seen(W, B.x + B.sx * B.r, B.y)) });
  // ---- Z189 (Michał 5.12): the special weapons — the FPV drone with grenades, the RC car with a bomb (gadgets.js)
  L.push({ id: 'dron', zg: ['Z189'], night: false, title: 'Dron FPV z granatami',
    check: 'Masz w ręku drona: ogień — startuje, klawisze ruchu nim latają (nad budynkiem przed Tobą, kamera za dronem), ogień zrzuca granat (3), '
      + 'klawisz broni albo pusta bateria (20 s) oddaje Ci sterowanie — Twoje ciało stoi i można je trafić.',
    setup: (W) => { stand(W, 16.5, 12.8, 0, { clear: 1 }); arm(W, { drone: 1, rc: 1 }); },   // (south of the small block in the middle: the drone flies north over it)
    ok: (W) => footOK(W) && me(W).weapon === 'drone' && me(W).inv.drone > 0 && !me(W).gadget });
  L.push({ id: 'rc-bomba', zg: ['Z189'], night: false, title: 'Samochodzik RC z bombą',
    check: 'Masz samochodzik RC z bombą: ogień — stawiasz go, klawisze ruchu nim jeżdżą (pod zaparkowanym autem przed Tobą przejedzie), '
      + 'ogień — DETONACJA jak bomba w aucie; zasięg 18 b, bateria 30 s.',
    setup: (W) => { stand(W, 16.5, 18.6, 180, { clear: 2 }); arm(W, { rc: 1, drone: 1 });
      W.veh.push({ id: 'A', t: VT.A, st: { v: 0, heading: 90, phi: 90, delta: 0, yaw: 0, spin: 0, x: 16.5, y: 17, w: 0 }, dmg: 0, state: 'ok', fireT: 0 }); },
    ok: (W) => footOK(W) && me(W).weapon === 'rc' && W.veh.some((V) => V.id === 'A' && V.state === 'ok' && seen(W, V.st.x, V.st.y)) });
  // ---- Z228 (MAPA-ZATOKA.md, D142): the new board „Miasto nad Zatoką”, slices Z0–Z1 — its plan on the map, along the river, the headland
  const ZX = () => CITY.X, ZP = () => CITY.places, wetSeen = (W) => { const a = (me(W).foot || me(W).car.st); let n = 0;
    for (let dx = -2.5; dx <= 2.5; dx += 0.5) for (let dy = -2; dy <= 2; dy += 0.5) if (wetRaw(a.x + dx, a.y + dy)) n++; return n; };
  L.push({ id: 'zatoka-rzut', map: 'zatoka', zg: ['Z228'], night: false, title: 'Nowa plansza: Miasto nad Zatoką na mapie',
    check: 'Mapa (M) pokazuje całą planszę 320 × 320: zatokę z plażą w łuku, skalisty cypel, zatoczkę mariny, wysepkę Mewią, rzekę z czterema zakolami '
      + 'do rozlewiska wokół wyspy Stoczni, starorzecze, las na zachodzie i północy, obwodnicę z łukami na rogach i sześć mostów — miasto jeszcze puste (dzielnice: Z2).',
    setup: (W) => { drive(W, ZX().nad, ZP().start.y, 'N'); if (typeof MINI === 'object') MINI.view = 'big'; },
    ok: (W) => carOK(W) && CITY.id === 'zatoka' && !!WPOLY && CITY.shapes.some((S) => S.river) });
  L.push({ id: 'zatoka-rzeka', map: 'zatoka', zg: ['Z228'], night: false, title: 'Rzeka z zakolami: przejazd wzdłuż',
    check: 'Stoisz autem przed mostem w Ogrodach: przed Tobą rzeka szeroka na 14 b z nabrzeżem, drabinkami i bojami toru wodnego; prąd płynie na wschód. '
      + 'Przejedź most, skręć obwodnicą na wschód i jedź Staromiejską i Śródmiejską nad kolejnymi zakolami aż do rozlewiska przy wyspie Stoczni.',
    setup: (W) => { drive(W, ZX().zak, 265.5, 'N'); }, ok: (W) => carOK(W) && wetSeen(W) > 0 });
  L.push({ id: 'zatoka-cypel', map: 'zatoka', zg: ['Z228'], night: false, title: 'Cypel skalisty z miejscem na latarnię',
    check: 'Stoisz na skalistym cyplu na południu zatoki: dookoła skały i otwarte morze, na czubku okrągły plac pod latarnię (Z3). Wskocz do wody — '
      + 'na skały wyjdziesz w każdym miejscu, bez drabinki (D142: na otwartym morzu wyjściem są plaża, skały cypla i wysepka).',
    setup: (W) => { stand(W, ZP().cape.x, ZP().cape.y, 135, { clear: 2 }); }, ok: (W) => footOK(W) && wetSeen(W) > 0 });
  // ---- Z225 (the diagonal avenue, slice 1): from the market's corner towards the north bridge
  L.push({ id: 'aleja-ukosna', map: 'miasto', zg: ['Z225'], night: false, title: 'Ukośna aleja od rynku ku mostowi',
    check: 'Jedziesz ukośną aleją od rogu rynku ku obwodnicy przy moście północnym: jezdnia pod kątem 45° z krawężnikami, chodnikami i podwójną linią, '
      + 'budynki cofnięte schodkami. Auta ruchu jadą nią w obie strony swoimi pasami, wjeżdżają na jej końcach i przecinają skrzyżowanie w połowie na prosto.',
    setup: (W) => { const [x, y] = dgXY(7, DIAG.lanes[0]), h = DIRS.G[2]; drive(W, x, y, 'N'); Object.assign(me(W).car.st, { x, y, heading: h, phi: h }); },   // (on its lane)
    ok: (W) => carOK(W) && DIAG.on && seen(W, ...dgXY(9, 0)) });
  // ---- Z228 slice Z2: the districts — the old town in the river's loop, the estate's superblocks, the gardens' dead-end lanes
  const ZY = () => CITY.Y;
  L.push({ id: 'zatoka-staremiasto', map: 'zatoka', zg: ['Z228', 'Z197', 'Z225'], night: false, title: 'Stare Miasto: Planty, rynek, kamienice',
    check: 'Stoisz autem na ulicy Grodzkiej przy rynku, w pętli rzeki: wokół Starego Miasta biegną Planty — ulica z łukami na czterech rogach i parkami w narożnikach. '
      + 'Obok Ciebie rynek między dwiema jednokierunkowymi (dołem na wschód, górą na zachód), po bokach kamienice z dziedzińcami i bramami.',
    setup: (W) => { drive(W, ZX().srod, ZY().mk + 3, 'N'); }, ok: (W) => carOK(W) && LOTS.some((l) => l.market && seenRect(W, l)) });
  L.push({ id: 'zatoka-osiedle', map: 'zatoka', zg: ['Z228', 'Z225', 'Z197'], night: false, title: 'Osiedle: superblok z pętlą',
    check: 'Jedziesz pętlą w superbloku Osiedla na wschód, tuż za łukiem: pętla to ulica z łukami na rogach, w niej bloki z podwórkami '
      + '(trzepak, piaskownica, ławki), dookoła aleja Zakładowa z drzewami w pasie zieleni. Objedź pętlę dookoła.',
    setup: (W) => { drive(W, ZX().a + 7, ZY().l1, 'E'); }, ok: (W) => carOK(W) && CITYNET.bends.some((B) => Math.abs(B.y - ZY().l1) < 0.1 && seenRect(W, bendBox(B))) });
  L.push({ id: 'zatoka-ogrody', map: 'zatoka', zg: ['Z228', 'Z136', 'Z225'], night: false, title: 'Ogrody: ślepa uliczka z placykiem do zawracania',
    check: 'Stoisz autem na końcu ulicy Różanej między domkami z ogródkami: to ślepa uliczka — kończy się okrągłym placykiem do zawracania (zawróć na nim). Za nim park nad starorzeczem; '
      + 'dalej w Ogrodach ulice skręcają łukami (róg Sadowej) i przesuwają się o pół kwartału.',
    setup: (W) => { drive(W, 56, ZY().mk, 'E'); }, ok: (W) => carOK(W) && CITYCULS.some((C) => seen(W, C.x, C.y)) });
  // ---- Z228 slice Z3 (Z194, Z200): the water with a job — the port, containers and their crane, the ship in the dock, the ferry, the lighthouse,
  // the beach, the marina, the rail
  const ZB = () => CITY.bay, deckOn = (W) => { const f = me(W).foot; return !!f && !!f.roof && !!(onRoofAt(f.x, f.y, 0) || {}).ship; };
  L.push({ id: 'zatoka-port', map: 'zatoka', zg: ['Z228', 'Z200'], night: false, title: 'Stary Port: baseny, molo z kontenerami, nabrzeże promowe',
    check: 'Jedziesz na północ Nabrzeżem Promowym w Starym Porcie: po lewej ramię rzeki i nad Tobą tor kolejki ze stacją Stary Port, po prawej basen portowy, '
      + 'za nim molo z kolorowymi kontenerami w stosach po 1–4. Dalej most zwodzony na wyspę Stoczni, a za Portową estakada nad Mostem Portowym.',
    setup: (W) => { drive(W, ZX().nh, 74, 'N'); }, ok: (W) => carOK(W) && CITY.shapes.some((S) => S.name === 'basen 1') });
  L.push({ id: 'zatoka-kontenery', map: 'zatoka', zg: ['Z228', 'Z200'], night: false, title: 'Terminal kontenerowy z suwnicą',
    check: 'Stoisz przy terminalu na nabrzeżu Zakładów: stosy kontenerów w kolorach, 1–4 jeden na drugim (autem ich nie przejedziesz). Nad nimi suwnica na dwóch szynach: '
      + 'podjeżdża, opuszcza chwytak, podnosi kontener (cień na ziemi) i przenosi go na inny stos — co kilkadziesiąt sekund następny.',
    setup: (W) => { stand(W, ZP().crane.x, ZP().crane.y, 180, { clear: 1 }); W.cycle = 300; }, ok: (W) => footOK(W) && !!bayCrane(W.cycle) });
  L.push({ id: 'zatoka-statek', map: 'zatoka', zg: ['Z228', 'Z194'], night: false, title: 'Statek w suchym doku: wejdź na pokład',
    check: 'Stoisz na nabrzeżu suchego doku Stoczni przed trapem statku m/s Zatoka: idź w prawo, a trapem wejdziesz na pokład dwa piętra nad ulicą (auto nie wjedzie). '
      + 'Przejdź się po pokładzie wśród luków, relingu i nadbudówki z kominem — nie spadniesz z niego, a trapem zejdziesz z powrotem.',
    setup: (W) => { const g = ZP().ship.gang; stand(W, g[0], g[1], 90, { clear: 2 }); },
    ok: (W) => { const f = me(W).foot, g = ZP().ship.gang; return !!f && (deckOn(W) || Math.hypot(f.x - g[0], f.y - g[1]) < 3); } });
  L.push({ id: 'zatoka-prom', map: 'zatoka', zg: ['Z228'], night: false, title: 'Prom przez wschodnie ramię albo most zwodzony',
    check: 'Stoisz autem na wschodniej ulicy wyspy Stoczni przy pochylni promu, który kursuje przez ramię rzeki do Starego Portu, a na północy co jakiś czas podnosi się most zwodzony. '
      + 'Wjedź na prom, gdy rampa leży — albo objedź mostem i porównaj czas.',
    setup: (W) => { drive(W, ZX().isE, ZY().isS + 5, 'S'); }, ok: (W) => carOK(W) && !!W.ferry && !!W.draw });
  L.push({ id: 'zatoka-latarnia', map: 'zatoka', zg: ['Z228'], night: true, title: 'Latarnia na cyplu nocą',
    check: 'Nocą stoisz na skałach cypla przy biało-czerwonej latarni: na górze świeci laterna, jej snop światła obraca się nad zatoką i miastem. '
      + 'Dookoła skały i morze — z wody wyjdziesz na skały w każdym miejscu.',
    setup: (W) => { stand(W, ZP().cape.x, ZP().cape.y, 315, { clear: 1 }); }, ok: (W) => !!me(W).foot && FIXED.some((F) => F.kind === 'lhouse' && seenRect(W, F)) });
  L.push({ id: 'zatoka-plaza', map: 'zatoka', zg: ['Z228', 'Z188'], night: false, title: 'Plaża w łuku zatoki',
    check: 'Stoisz na plaży w łuku zatoki wśród ręczników, koców piknikowych, parasoli i palm; ludzie leżą i siedzą, co jakiś czas ktoś idzie postać w falach i wraca. '
      + 'Autem po piasku: ślizga się, w sypkim można się zakopać, przy prędkości kurzy.',
    setup: (W) => { stand(W, ZP().beach.x, ZP().beach.y, 90, { clear: 1 }); }, ok: (W) => footOK(W) && (CT() && CT().beach ? CT().beach.towels.length > 0 : false) });
  L.push({ id: 'zatoka-marina', map: 'zatoka', zg: ['Z228', 'Z195'], night: false, title: 'Marina w zatoczce za falochronem',
    check: 'Stoisz na tekowym pomoście mariny: po obu stronach motorówki i jachty. Klawiszem drzwi wsiądziesz do łodzi; wypłyń na północ od falochronu, '
      + 'okrąż cypel i popłyń na wysepkę Mewią — na jej skały wyjdziesz wszędzie.',
    setup: (W) => { stand(W, ZP().jetty.x, ZP().jetty.y, 90, { clear: 1 }); }, ok: (W) => footOK(W) && W.veh.some((V) => V.moor && seen(W, V.st.x, V.st.y)) });
  L.push({ id: 'zatoka-kolejka', map: 'zatoka', zg: ['Z228', 'Z143', 'Z211'], night: false, title: 'Kolejka: stacja Stocznia przy doku',
    check: 'Stoisz u stóp schodów stacji Stocznia: wejdź na peron, poczekaj na pociąg (pętla przez 7 stacji: Zakłady, Stocznia, Stary Port, Nadmorze, Śródmieście, '
      + 'Stare Miasto, Ogrody) i wsiądź klawiszem drzwi. Nie schodź na tory — przy dalszej krawędzi trzecia szyna.',
    setup: (W) => { const S = RAIL.st.find((q) => q.name === 'Stocznia'), L0 = S.stairs[0]; stand(W, L0.base.x, L0.base.y, 0, { clear: 1 }); },
    ok: (W) => { const f = me(W).foot; return !!f && RAIL.st.some((S) => Math.hypot(S.x - f.x, S.y - f.y) < 7); } });
  // ---- Z228 slice Z5 (Z225, Z226): streets off the axes (diag.js), the rail over the avenue's green median
  const ZD = (name) => DIAGS.filter((D) => D.name === name);
  L.push({ id: 'zatoka-ukosy', map: 'zatoka', zg: ['Z228', 'Z225'], night: false, title: 'Ulice pod kątem: aleja Jagiellońska do skrzyżowania sześciu ramion',
    check: 'Jedziesz ukośną aleją Jagiellońską (krawężniki, chodniki, budynki cofnięte schodkami) ku skrzyżowaniu sześciu ramion Zakole × Floriańska × aleja '
      + 'Piastowska — auta jadą przez nie razem, gdy ich drogi się nie przecinają, i bez korka; wjeżdżają na ukos i zjeżdżają skrętem 45° lub 135°. Inne ukosy: '
      + 'trzy ulice promieniste z rogów rynku (Mariacka, Szewska, Sienna), róg obwodnicy ukosem na północnym wschodzie, droga nadmorska łukiem wzdłuż '
      + 'plaży i kręte uliczki Kręta i Wąska w Ogrodach.',
    setup: (W) => { const D = ZD('aleja Jagiellońska')[0], [x, y] = dgXY(7, D.lanes[0], D), h = DIRS[D.G][2]; drive(W, x, y, 'N');
      Object.assign(me(W).car.st, { x, y, heading: h, phi: h }); },   // (on its lane, its way)
    ok: (W) => { const D = ZD('aleja Jagiellońska')[0]; return carOK(W) && !!D && seen(W, ...dgXY(9, 0, D)); } });
  L.push({ id: 'zatoka-bulwar', map: 'zatoka', zg: ['Z228', 'Z226'], night: false, title: 'Bulwar: kolejka nad pasem zieleni alei Nadmorskiej',
    check: 'Jedziesz na północ aleją Nadmorską przez Nadmorze: tor kolejki biegnie nad pasem zieleni między jezdniami, filary stoją w nim (żaden na chodniku), '
      + 'dalej stacja Nadmorze nad aleją, a w Śródmieściu tor dalej nad aleją aż do Śródmiejskiej, ze stacją Śródmieście; palmy Śródmieścia rosną teraz na '
      + 'pasie alei Palmowej obok.',
    setup: (W) => { const p = RAIL.posts.find((q) => Math.abs(q.x - ZX().nad) < 0.01 && q.y > 150); drive(W, ZX().nad, p.y - 1, 'N'); },
    ok: (W) => carOK(W) && !!RAIL && RAIL.posts.some((p) => Math.abs(p.x - ZX().nad) < 0.01 && seen(W, p.x, p.y)) });
  L.push({ id: 'zatoka-nadmorska', map: 'zatoka', zg: ['Z228', 'Z225'], night: false, title: 'Droga nadmorska: obwodnica łukiem wzdłuż plaży',
    check: 'Jedziesz obwodnicą na północ od ulicy Plażowej: droga skręca łukiem wzdłuż plaży (pięć odcinków pod kątem, z prawej piasek, chodnik i trochę trawy), '
      + 'potem na północ obok przystani mariny do ulicy przy rynku Śródmieścia — auta jadą swoim pasem także na łamaniach łuku.',
    setup: (W) => { const D = ZD('droga nadmorska')[0], [x, y] = dgXY(4, D.lanes[0], D), h = DIRS[D.G][2]; drive(W, x, y, 'N');
      Object.assign(me(W).car.st, { x, y, heading: h, phi: h }); },
    ok: (W) => { const D = ZD('droga nadmorska')[0]; return carOK(W) && !!D && seen(W, ...dgXY(5.5, 0, D)); } });
  return L;
})(SCENY.kit));
// ---- the page: ?scena=id (&map=miasto for the town) — straight into the scene, the card over the game. Nothing without ?scena.
(() => {
  if (typeof document === 'undefined' || typeof location === 'undefined' || !location.search) return;
  const q = new URLSearchParams(location.search), id = q.get('scena');
  if (id == null || typeof reset !== 'function' || !document.getElementById('world')) return;   // (the network page loads this file too)
  const n = SCENY.length, i = SCENY.findIndex((S) => S.id === id), S = SCENY[i];
  const href = (T) => { const u = new URL(location.href); u.search = '?scena=' + encodeURIComponent(T.id) + (T.map ? '&map=' + T.map : ''); return u.href; };
  if (S && (S.map || '') !== (CITY ? CITY.id : '')) { location.replace(href(S)); return; }   // the scene's own map
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const card = document.createElement('div'); card.id = 'scena-card'; card.setAttribute('role', 'note'); document.body.appendChild(card);
  if (!S) { card.innerHTML = `<b>Nie ma scenki „${esc(id)}”.</b> <a href="sceny.html">Lista scenek</a>`; return; }
  card.innerHTML = `<div class="t">Scenka ${i + 1} z ${n} · ${esc(S.zg.join(', '))}</div><b>${esc(S.title)}</b> — ${esc(S.check)}<div class="k"><kbd>I</kbd> schowaj / pokaż `
    + '· <kbd>R</kbd> od nowa · <kbd>N</kbd> następna · <kbd>P</kbd> poprzednia scenka · <kbd>Esc</kbd> menu · <a href="sceny.html">lista do sprawdzenia</a></div>';
  const run = () => { const o = (k) => document.getElementById(k);
    if (S.night != null && o('opt-night')) o('opt-night').checked = S.night; if (o('opt-split')) o('opt-split').checked = !!S.split;
    if (typeof DAYCYCLE === 'object') { const d = S.day, c = o('opt-cycle'); DAYCYCLE.auto = !!d; if (c) c.checked = !!d;   // Z216: the clock's scenes — the cycle from
      DAYCYCLE.shift = d ? Math.round(((d.h - DAYCLOCK.start + 24) % 24) * DAYCLOCK.hourC) : 0; if (typeof WEATHER === 'object') WEATHER.force = d && d.rain != null ? d.rain : null; }   // its hour
    S.setup(W); keepPose(W); prevPose = null; };
  const r0 = reset; reset = () => { r0(); run(); };   // R (and the button): the scene again, not a plain new world   // eslint-disable-line no-global-assign
  if (typeof TITLE === 'object' && TITLE && TITLE.pass) for (const k of ['KeyI', 'KeyR', 'KeyN', 'KeyP']) TITLE.pass.add(k);   // the start screen lets these through
  run(); if (S.menu && typeof TITLE === 'object' && TITLE) TITLE.show();
  addEventListener('keydown', (e) => { if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName) || e.repeat) return;
    if (e.code === 'KeyP') { e.stopImmediatePropagation(); e.preventDefault(); location.href = href(SCENY[(i - 1 + n) % n]); } }, true);   // Z201: P — the previous
  // scene (in a scene P is not the pause: captured before ui.js)
  addEventListener('keydown', (e) => { if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName) || e.repeat) return;
    if (e.code === 'KeyI') card.hidden = !card.hidden; else if (e.code === 'KeyN') location.href = href(SCENY[(i + 1) % n]); });
})();
