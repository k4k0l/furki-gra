// @furki rank=2030 view
// furki — Z138: more scenes (scenes.js holds the first part of the list and its helpers, SCENY.kit; this file adds to the same list and
// carries the page part at its end, so ?scena sees the whole list). Loaded right after scenes.js (index.html; make_sceny.mjs and scenes_test read both).
SCENY.push(...(({ me, clear, stand, drive, arm, seen, seenRect, footOK }) => {
  const L = [], CT = () => (typeof CITYCT !== 'undefined' && CITYCT ? CITYCT : null);
  const sitAt = (W, i, t = 2400) => { const s = CT().seats[i], p = newPed(W, s.x, s.y, 'sit'); Object.assign(p, { lot: s.lot, seatI: i, sitGo: 0, timer: t, h: s.h }); return p; };
  // ---- Z190 / Z197 (Michał 5.12, the map's revision, slice 1): the promenade with its cafés, a kamienica's courtyard through its gate, a couple
  const cafe = () => { const P = CT().dpt, D = P.segs[1].D, Q = P.cafes.find((c) => c.side === 'E' && c.F.y0 > D.y0 - 2 && c.F.y1 < D.y1 + 2); return { D, Q }; };
  L.push({ id: 'deptak-miasto', map: 'miasto', zg: ['Z190', 'Z117'], night: false, title: 'Deptak z kawiarniami',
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
    check: 'Stoisz na Blokowisku tam, gdzie ulica kończy się na parku: przed Tobą trawa i drzewa, za Tobą ulica, która dalej nie biegnie, i poprzeczna '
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
  // ---- Z271 (Michał 18.12: „efekty pikselowe podczas strzałów i uderzeń pocisków”, D212): the shooting effects, by day and by night
  const shots = (W) => { stand(W, 16.5, 18.6, 180, { clear: 2.5 }); arm(W, { mg: 99, pistol: 20, rocket: 10, flame: 50 });
    W.veh.push({ id: 'A', t: VT.A, st: { v: 0, heading: 90, phi: 90, delta: 0, yaw: 0, spin: 0, x: 16.5, y: 17, w: 0 }, dmg: 0, state: 'ok', fireT: 0 });
    const p = newPed(W, 17.6, 17.4, 'idle'); Object.assign(p, { h: 0, timer: 2400 }); };
  const shotsOK = (W) => footOK(W) && me(W).weapon === 'mg' && W.veh.some((V) => V.id === 'A' && V.state === 'ok' && seen(W, V.st.x, V.st.y));
  for (const night of [false, true]) L.push({ id: night ? 'strzaly-noc' : 'strzaly', zg: ['Z271'], night, title: `Efekty strzałów i trafień (${night ? 'noc' : 'dzień'})`,
    check: 'Masz karabin, pistolet, wyrzutnię i miotacz (X/Z zmienia broń), przed Tobą zaparkowane auto, obok przechodzień: błysk u lufy, smuga pocisku, '
      + 'iskry z auta, odpryski i kurz ze ściany, czerwona mgiełka z trafionego, dym za rakietą, wybuch z kulą ognia i dymem — od v236 pikselowe (Z279), '
      + 'gładkie jak w v235 z ?fxpix=0.',
    setup: shots, ok: shotsOK });
  // ---- Z279 (Michał 18.12: „efekty zderzeń (pikselowe) … latających fragmentów w kolorze karoserii”, „efekty pikselowe podczas strzałów”, D221)
  L.push({ id: 'strzaly-piksele', zg: ['Z279', 'Z271'], night: false, title: 'Pikselowe efekty strzałów i trafień',
    check: 'Masz karabin, pistolet, wyrzutnię i miotacz (X/Z zmienia broń), przed Tobą zaparkowane auto, obok przechodzień: błysk u lufy, smuga pocisku, iskry, '
      + 'kurz, krew, ogień i dym wybuchu — z kwadratowych pikseli jednej wielkości, ostre, bez rozmycia; trafione auto sypie odpryski swojego lakieru.',
    setup: shots, ok: shotsOK });
  const crashAt = (W) => { const a = me(W).car.st; let best = null;   // a building with open ground 3.2 b south of its south wall's middle (no water, no block)
    const free = (x, y) => !inWater(x, y) && !FIXED.some((F) => x > F.x0 - 0.3 && x < F.x1 + 0.3 && y > F.y0 - 0.3 && y < F.y1 + 0.3);
    for (const F of FIXED) { if (F.kind !== 'building' || F.x1 - F.x0 < 2) continue; const x = (F.x0 + F.x1) / 2, y = F.y0 - 3.2; let ok = true;
      for (let d = 0.3; d <= 3.2 && ok; d += 0.3) ok = free(x, F.y0 - d) && free(x - 1.2, F.y0 - d) && free(x + 1.2, F.y0 - d);
      const d = Math.hypot(x - a.x, y - a.y); if (ok && (!best || d < best[2])) best = [x, y, d]; }
    return best; };
  const crash = (W) => { const [x, y] = crashAt(W), P = me(W), V = P.car; clear(W, x, y + 1, 5); P.foot = null; P.entering = null; P.dead = 0; P.busted = 0;
    Object.assign(V.st, { x, y: y - 0.6, heading: 0, phi: 0, v: 0, delta: 0, yaw: 0, spin: 0, w: 0 }); V.ai = null; V.lay = 0; V.air = null;
    P.cam = { h: 1, dh: 0, LE: 0, LN: 0, dLE: 0, dLN: 0, run: 0 };
    for (const [id, dx, dy] of [['B', 0.1, 1.4], ['C', 1.5, 0.6]]) W.veh.push({ id, t: VT[id], st: { v: 0, heading: 90, phi: 90, delta: 0, yaw: 0, spin: 0, x: x + dx, y: y + dy, w: 0 },
      dmg: 0, state: 'ok', fireT: 0 }); };
  const crashOK = (W) => carOK(W) && W.veh.filter((V) => (V.id === 'B' || V.id === 'C') && !V.ai && seen(W, V.st.x, V.st.y)).length >= 2;
  for (const night of [false, true]) L.push({ id: night ? 'zderzenie-odlamki-noc' : 'zderzenie-odlamki', map: 'zatoka', zg: ['Z279'], night,
    title: `Odłamki karoserii przy zderzeniu (${night ? 'noc' : 'dzień'})`,
    check: 'Przed Tobą zaparkowane auto bokiem, za nim ściana: wjedź w nie — z miejsca zderzenia lecą kawałki karoserii obu aut w ich kolorach (z ciemniejszym brzegiem), '
      + 'trochę szkła, przy mocnym uderzeniu czarna guma i iskry; lecą łukiem z cieniem, odbijają się, ślizgają, leżą parę sekund i znikają piksel po pikselu. '
      + 'Twoje lecą dalej przed siebie (nad drugie auto), jego zostają przy miejscu uderzenia, żaden nie wraca nad auto, z którego odpadł; '
      + 'lekkie stuknięcie — kilka, mocne — chmura; potem w ścianę i w drugie auto z prawej.',
    setup: crash, ok: crashOK });
  // ---- Z228 (MAPA-ZATOKA.md, D142): the new board „Miasto nad Zatoką”, slices Z0–Z1 — its plan on the map, along the river, the headland
  const ZX = () => CITY.X, ZP = () => CITY.places, wetSeen = (W) => { const a = (me(W).foot || me(W).car.st); let n = 0;
    for (let dx = -2.5; dx <= 2.5; dx += 0.5) for (let dy = -2; dy <= 2; dy += 0.5) if (wetRaw(a.x + dx, a.y + dy)) n++; return n; };
  L.push({ id: 'zatoka-rzut', map: 'zatoka', zg: ['Z228'], night: false, title: 'Nowa plansza: Miasto nad Zatoką na mapie',
    check: 'Mapa (M) pokazuje całą planszę 320 × 320: zatokę z plażą w łuku, skalisty cypel, zatoczkę mariny, wysepkę Mewią, rzekę z czterema zakolami '
      + 'do rozlewiska wokół wyspy Stoczni, starorzecze, las na zachodzie i północy, obwodnicę z łukami na rogach i sześć mostów — miasto jeszcze puste (dzielnice: Z2).',
    setup: (W) => { drive(W, ZX().nad, ZP().start.y, 'N'); if (typeof MINI === 'object') MINI.view = 'big'; },
    ok: (W) => carOK(W) && CITY.id === 'zatoka' && !!MAPCAP.waterShapes && CITY.shapes.some((S) => S.river) });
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
  L.push({ id: 'zatoka-staremiasto', map: 'zatoka', zg: ['Z228', 'Z197', 'Z225'], night: false, title: 'Starówka: Planty, rynek, kamienice',
    check: 'Stoisz autem na ulicy Grodzkiej przy rynku, w pętli rzeki: wokół Starówki biegną Planty — ulica z łukami na czterech rogach i parkami w narożnikach. '
      + 'Obok Ciebie rynek między dwiema jednokierunkowymi (dołem na wschód, górą na zachód), po bokach kamienice z dziedzińcami i bramami.',
    setup: (W) => { drive(W, ZX().srod, ZY().mk + 3, 'N'); }, ok: (W) => carOK(W) && LOTS.some((l) => l.market && seenRect(W, l)) });
  L.push({ id: 'zatoka-osiedle', map: 'zatoka', zg: ['Z228', 'Z225', 'Z197'], night: false, title: 'Blokowisko: superblok z pętlą',
    check: 'Jedziesz pętlą w superbloku Blokowiska na wschód, tuż za łukiem: pętla to ulica z łukami na rogach, w niej bloki z podwórkami '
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
    check: 'Stoisz u stóp schodów stacji Stocznia: wejdź na peron, poczekaj na pociąg (pętla przez 8 stacji: Zakłady, Stocznia, Stary Port, Nadmorze, Śródmieście, '
      + 'Starówka, Ogrody, Blokowisko) i wsiądź klawiszem drzwi. Nie schodź na tory — przy dalszej krawędzi trzecia szyna.',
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
  // ---- Z236 C1 (D157): the town's events — each started by hand at the place nearest the start (events_town.js forceEvent; the calendar
  // itself starts them anywhere in the town, unseen)
  const evAt = (kind) => { const S = CITY.places.start, L = evPlaces().filter((q) => (EVDEFS.find((d) => d.id === kind).areas[q.kind] || 0) > 0);
    return L.sort((a, b) => Math.hypot(a.x - S.x, a.y - S.y) - Math.hypot(b.x - S.x, b.y - S.y))[0]; };
  const evOf = (W, kind) => (W.cityEvents ? W.cityEvents.list : []).find((e) => e.def === kind && e.forced && e.mat);
  const evSeenN = (W, e) => W.peds.filter((p) => p.cev === e.id && seen(W, p.x, p.y)).length;
  L.push({ id: 'zdarzenie-kiermasz', map: 'zatoka', zg: ['Z236'], night: false, title: 'Zdarzenie w mieście: kiermasz ze straganami',
    check: 'Stoisz przed kiermaszem: trzy skrzynki arbuzów, za nimi dwóch sprzedawców w fartuchach, przed nimi trzech kupujących przechodzi wzdłuż straganu. '
      + 'Rozbij skrzynkę autem albo potrąć kogoś — wszyscy uciekają, a kiermasz się kończy (w grze zaczyna się sam, gdzieś w mieście, poza Twoim widokiem).',
    setup: (W) => { const e = forceEvent(W, 'kiermasz', 5, evAt('kiermasz')), al = e.ax ? [1, 0] : [0, 1], n = [-al[1] * e.sd, al[0] * e.sd];
      stand(W, e.x - n[0] * 1.6, e.y - n[1] * 1.6, (Math.atan2(n[0], n[1]) / D2R + 360) % 360, { clear: 1 }); },
    ok: (W) => { const e = evOf(W, 'kiermasz'); return footOK(W) && !!e && evSeenN(W, e) === 5
      && W.props.filter((q) => q.cev === e.id && !q.gone && seen(W, q.x, q.y)).length === 3; } });
  L.push({ id: 'zdarzenie-orkiestra', map: 'zatoka', zg: ['Z236'], night: false, title: 'Zdarzenie w mieście: przemarsz orkiestry dętej',
    check: 'Obok Ciebie rusza orkiestra dęta: kapelmistrz w białym mundurze z buławą, za nim trzy pary w bordowych mundurach ze złotymi trąbkami; idą chodnikiem '
      + 'przez skrzyżowania i grają (słychać coraz ciszej, gdy się oddalają). Idź za nimi albo zajedź im drogę.',
    setup: (W) => { const P = evAt('orkiestra'), e = forceEvent(W, 'orkiestra', 9, P), [x, y, ux, uy] = [e.pts[0], e.pts[1], e.pts[2] - e.pts[0], e.pts[3] - e.pts[1]];
      const d = Math.hypot(ux, uy) || 1; stand(W, x + uy / d * 0.9, y - ux / d * 0.9, (Math.atan2(-uy, ux) / D2R + 360) % 360, { clear: 1 }); },
    ok: (W) => { const e = evOf(W, 'orkiestra'); return footOK(W) && !!e && evSeenN(W, e) >= 5; } });
  // ---- Z236 C2 (D197): the festival on a closed side street (the village's church square), the wedding's convoy to the registry office
  const evAt2 = (kind) => { const S = CITY.places.church || CITY.places.start, d = EVDEFS.find((q) => q.id === kind), ch = MAPVENUES.find((v) => v.kind === 'kosciol');
    const cl = ch && inLotAt(ch.x, ch.y), at = cl ? [{ x: ch.x, y: ch.y, kind: cl.kind || '' }] : [];   // (Z268: by the church first — its square's street)
    return [...at, ...evPlaces()].filter((q) => (d.areas[q.kind] || 0) > 0).sort((a, b) => Math.hypot(a.x - S.x, a.y - S.y) - Math.hypot(b.x - S.x, b.y - S.y)); };
  const festNear = (W) => { for (const q of evAt2('festyn')) { const e = forceEvent(W, 'festyn', 5, q); if (e) return e; } return null; };
  L.push({ id: 'festyn', map: 'zatoka', zg: ['Z236', 'Z268'], night: false, title: 'Zdarzenie: festyn na placu kościelnym we wsi za miastem, ulica zamknięta',
    check: 'Przed Tobą scena z banerem FESTYN, trzech muzyków gra polkę, a publiczność stoi na chodniku i na zamkniętej ulicy (pachołki na końcach), '
      + 'przechodnie przystają, auta jadą objazdem. Wjedź w tłum — wszyscy uciekają i festyn się kończy.',
    setup: (W) => { const e = festNear(W), n = e.ax ? [0, e.sd] : [e.sd, 0]; stand(W, e.x - n[0] * 1.5, e.y - n[1] * 1.5, (Math.atan2(n[0], n[1]) / D2R + 360) % 360, { clear: 1 }); },
    ok: (W) => { const e = (W.cityEvents ? W.cityEvents.list : []).find((q) => q.def === 'festyn' && q.stage); return footOK(W) && !!e && seen(W, e.x, e.y)
      && W.peds.filter((p) => p.cev === e.id && seen(W, p.x, p.y)).length >= 6; } });
  L.push({ id: 'wesele', map: 'zatoka', zg: ['Z236'], night: false, title: 'Zdarzenie: orszak weselny jedzie przez miasto',
    check: 'Przed Tobą rusza orszak weselny: białe auto ze wstążkami w „V” i balonikami, za nim trzy auta gości z białymi kokardami; trąbią, stają na światłach '
      + 'i jadą do urzędu stanu cywilnego przy rynku (cel z danych planszy). Jedź za nimi — tam stają przy krawężniku, po chwili rozjeżdżają się.',
    setup: (W) => { const e = forceEvent(W, 'wesele', 5, null), C = wedCars(W, e), V = C[C.length - 1], a = V.st.heading * D2R;
      stand(W, V.st.x + Math.sin(a) * 1.2 + Math.cos(a) * 1.8, V.st.y + Math.cos(a) * 1.2 - Math.sin(a) * 1.8, V.st.heading, { clear: 1 }); },
    ok: (W) => footOK(W) && W.veh.filter((V) => V.t.wed && seen(W, V.st.x, V.st.y)).length >= 2 });
  // ---- Z237 (D158): the radio's news from the world's real state — a market starts, a car burns, the police set off after you (radio_news.js
  // makes its lines from these changes only; the page plays them between the station's loops)
  L.push({ id: 'radio-wiadomosci', map: 'zatoka', zg: ['Z237'], night: false, title: 'Radio: wiadomości z miasta z prawdziwych zdarzeń',
    check: 'Siedzisz w aucie z radiem (B — nasza stacja, nie „na żywo”); w mieście właśnie ruszył kiermasz, obok zapala się auto (wybuchnie za ~10 s), a policja rusza za Tobą. '
      + 'Po końcu pętli utworu (do ~30 s) muzyka cichnie, u dołu „RADIO ZATOKA 96,6 · WIADOMOŚCI” z tymi zdarzeniami i nazwą dzielnicy lub ulicy, '
      + 'kolejne co ≥ 20 s — z polskim głosem przeglądarki czyta je lektor.',
    setup: (W) => { const S = ZP().start; drive(W, S.x, S.y, 'N'); forceEvent(W, 'kiermasz', 7, evAt('kiermasz')); const P = me(W), s0 = P.car.st, h = s0.heading;
      const V = { id: 'B', t: VT.B, st: { v: 0, heading: h, phi: h, delta: 0, yaw: 0, spin: 0, x: s0.x + Math.sin(h * D2R) * 7, y: s0.y + Math.cos(h * D2R) * 7, w: 0 },
        dmg: 0, state: 'ok', fireT: 0 }; W.veh.push(V);   // (a parked car 7 b ahead in your lane, set alight)
      igniteCar(W, V); raiseWanted(W, 2, 'scenka', P); },   // (it blows up later — the fire call then: W.calls is made by the first step; not kit.wanted:
    // its units set off at once, the chase would be old news)
    ok: (W) => carOK(W) && !!evOf(W, 'kiermasz') && W.veh.some((V) => V.onFire > 0) && me(W).wanted >= 2 });
  // ---- Z238 (D159): jobs — your car made a pizza car a little before the pizzeria nearest the start, one order offered there (jobs.js forceJob;
  // in the game the town's pizza drivers do the orders on their own — pull one out of his car and the role is yours)
  L.push({ id: 'zlecenie-pizza', map: 'zatoka', zg: ['Z238'], night: false, title: 'Zawód: dostawca pizzy — przyjmij zlecenie klawiszem K',
    check: 'Siedzisz w czerwonym maluchu z białym kartonem na dachu przed pizzerią, u dołu „Dostawa pizzy — przyjmij zlecenie: K”; po K jedź do pierścienia '
      + 'PIZZERIA, potem KLIENT (stań na chwilę przy każdym), a u celu „pizza dowieziona — … zł” — uderz w coś z pizzą w aucie, a karton wypadnie na jezdnię.',
    setup: (W) => { const S = ZP().start, P0 = jobPlaces(), sh = P0.shop.PIZZA.slice().sort((a, b) => Math.hypot(a[0] - S.x, a[1] - S.y) - Math.hypot(b[0] - S.x, b[1] - S.y))[0];
      const a = P0.addr.find((q) => { const d = Math.hypot(q[0] - sh[0], q[1] - sh[1]); return d > 25 && d < 50; }), o = forceJob(W, sh, a, 5), e = o.from.e[0], hz = !!DIRS[e.dir][0];
      drive(W, hz ? o.from.x - DIRS[e.dir][0] * 6 : e.c, hz ? e.c : o.from.y - DIRS[e.dir][1] * 6, e.dir); const V = me(W).car; V.id = 'PIZZA'; V.t = VT.PIZZA; },
    ok: (W) => carOK(W) && !!me(W).car.t.pizza && jobHint(W, me(W)) === 'Dostawa pizzy — przyjmij zlecenie: K' && W.jobs.list.some((o) => o.forced && o.st === 'offered') });
  // ---- Z238 taxi (D194): your car made a taxi a little before a fare hailing at the kerb by the start (taxi.js forceFare; in the game the taxis
  // stand at the ranks by the stations, the town's taxis drive fares on their own — take one and the role is yours)
  L.push({ id: 'taksowka', map: 'zatoka', zg: ['Z238'], night: false, title: 'Zawód: taksówkarz — przyjmij kurs klawiszem K, zawieź pasażera',
    check: 'Siedzisz w żółtej taksówce z kogutem TAXI, przy krawężniku macha pasażer w beżowym płaszczu, u dołu „Taksówka — przyjmij kurs: K”. '
      + 'K i stań przy nim — wsiądzie, licznik „kurs: … zł, cel: …” rośnie, u celu (pierścień CEL) zapłaci; uderz w coś albo driftuj, a krzyknie i wyskoczy.',
    setup: (W) => { const S = ZP().start, A = jobPlaces().addr.map((q) => [Math.hypot(q[0] - S.x, q[1] - S.y), q]).sort((a, b) => a[0] - b[0]).map((e) => e[1]);
      let o = null; for (const a of A.slice(0, 12)) { const b = A.find((q) => { const d = Math.hypot(q[0] - a[0], q[1] - a[1]); return d > 40 && d < 70; });
        if (b && (o = forceFare(W, a, b, 5))) break; }
      const e = o.from.e[0], hz = !!DIRS[e.dir][0]; drive(W, hz ? o.from.x - DIRS[e.dir][0] * 3.5 : e.c, hz ? e.c : o.from.y - DIRS[e.dir][1] * 3.5, e.dir);   // (he is in view)
      const V = me(W).car; V.id = 'TAXI'; V.t = VT.TAXI; },
    ok: (W) => carOK(W) && !!me(W).car.t.taxi && jobHint(W, me(W)) === 'Taksówka — przyjmij kurs: K' && W.jobs.list.some((o) => o.forced && o.def === 'taxi' && o.st === 'offered')
      && W.peds.some((p) => p.fare && p.col === 'fare') });
  // ---- Z298 (D240): a mission's way — your pizza car before the pizzeria nearest the start with the pizza loaded, the customer lo–hi b off (jobs.js
  // forceJob, the order yours in transit): the arrow round the car, the edge arrow, the target's dot and the GPS thread on the map (view_gps.js)
  const mission = (W, lo, hi) => { const S = ZP().start, P0 = jobPlaces(), sh = P0.shop.PIZZA.slice().sort((a, b) => Math.hypot(a[0] - S.x, a[1] - S.y) - Math.hypot(b[0] - S.x, b[1] - S.y))[0];
    const a = P0.addr.find((q) => { const d = Math.hypot(q[0] - sh[0], q[1] - sh[1]); return d > lo && d < hi; }), o = forceJob(W, sh, a, 5), e = o.from.e[0], hz = !!DIRS[e.dir][0];
    drive(W, hz ? o.from.x - DIRS[e.dir][0] * 6 : e.c, hz ? e.c : o.from.y - DIRS[e.dir][1] * 6, e.dir); const P = me(W), V = P.car; V.id = 'PIZZA'; V.t = VT.PIZZA;
    Object.assign(o, { st: 'transit', by: P.id, tTake: W.cycle, tLoad: W.cycle, dmg: V.dmg || 0, hold: 0 }); V.job = o.id; return o; };
  const onMission = (W) => carOK(W) && !!me(W).car.t.pizza && W.jobs.list.some((o) => o.forced && o.st === 'transit' && o.by === me(W).id && me(W).car.job === o.id);
  L.push({ id: 'misja-strzalka', map: 'zatoka', zg: ['Z298'], night: false, title: 'Misja: strzałka wokół auta wskazuje cel',
    check: 'Siedzisz w aucie pizzy z kartonem w środku, klient jest poza ekranem: wokół auta duża zielona strzałka z napisem „klient … bl” wskazuje go '
      + '(obróć auto — strzałka zostaje skierowana na cel), przy krawędzi ekranu druga strzałka, na mapie w rogu zielona kropka celu i różowa nitka trasy.',
    setup: (W) => { mission(W, 25, 50); }, ok: onMission });
  L.push({ id: 'misja-gps', map: 'zatoka', zg: ['Z298'], night: false, title: 'Misja: trasa jak w GPS na minimapie (dzień)',
    check: 'Klient daleko: na mapie w rogu różowa nitka z jasnymi grotami biegnie ulicami od Ciebie do zielonej kropki celu (jednokierunkowe tylko w ich stronę); '
      + 'zjedź z niej w boczną ulicę — po pół sekundy nitka liczy się od nowa. M: cała plansza z tą samą trasą.',
    setup: (W) => { mission(W, 60, 90); }, ok: onMission });
  L.push({ id: 'misja-gps-noc', map: 'zatoka', zg: ['Z298'], night: true, title: 'Misja: trasa GPS i strzałka nocą',
    check: 'To samo nocą: strzałka wokół auta i jej napis, nitka trasy i kropka celu na mapie w rogu mają być tak samo wyraźne jak w dzień.',
    setup: (W) => { mission(W, 60, 90); }, ok: onMission });
  // ---- Z239 (D160–D163): the sewers — an open manhole by the start with its crew (sewer.js forceManhole); in the game the crews open them by the world's
  // calendar (crews.js road works with W.seed), anywhere in the town
  const mhNear = (x, y) => sewNet().mh.slice().sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y));
  L.push({ id: 'kanal-wlaz', map: 'zatoka', zg: ['Z239'], night: false, title: 'Kanały: otwarta studzienka i zejście do kanału (E)',
    check: 'Stoisz przy otwartej studzience (czarny otwór na chodniku, pokrywa odsunięta, pachołki, dwóch robotników w pomarańczowych kamizelkach); E — schodzisz '
      + 'do ciemnego kanału: strzałka w górę idzie korytarzem, w dół zawraca, w lewo / w prawo wybiera odnogę na rozwidleniu, wyjście tylko otwartym włazem '
      + '(świeci z góry, napis WYJŚCIE i strzałka przy krawędzi) — E przy nim wychodzisz na chodnik.',
    setup: (W) => { const S = ZP().start, M = mhNear(S.x, S.y)[0], n = sewNet().nodes[M.n], ox = M.x - n.x, oy = M.y - n.y, L0 = Math.hypot(ox, oy) || 1;
      forceManhole(W, M.id, 4000, true); stand(W, M.x + ox / L0 * 0.4 + oy / L0 * 1.2, M.y + oy / L0 * 0.4 - ox / L0 * 1.2, (Math.atan2(-oy, ox) / D2R + 360) % 360, { clear: 0.5 }); },
    ok: (W) => footOK(W) && (W.sewer || { open: [] }).open.some((m) => { const M = sewNet().mh[m]; return seen(W, M.x, M.y); }) });
  L.push({ id: 'kanal-pod-ziemia', map: 'zatoka', zg: ['Z239'], night: false, title: 'Kanały: pod ziemią — szukaj otwartego włazu',
    check: 'Jesteś w kanale pod ulicą (ciemne korytarze, kanał z wodą środkiem, okrągłe komory na skrzyżowaniach); właz nad Tobą zamknięty, otwarty jest kawałek dalej '
      + '— u dołu „KANAŁ · … otwarte włazy: 1 · najbliższy … bl”, strzałka przy krawędzi; dojdź tam strzałkami i wyjdź E.',
    setup: (W) => { const S = ZP().start, L1 = mhNear(S.x, S.y), M = L1[0], far = L1.find((q) => Math.hypot(q.x - M.x, q.y - M.y) > 9) || L1[1];
      forceManhole(W, far.id, 4000); sewPut(W, me(W), M.id); },
    ok: (W) => sewIn(me(W)) && (W.sewer || { open: [] }).open.length >= 1 });
  // Z285 (zkanal, D1450–D1452): the police see you go down — their cars watch the nearest open manholes (police_sewer.js SEWWATCH)
  const eyeAt = (M) => { const n = sewNet().nodes[M.n]; for (let d = 6; d <= 8; d += 0.25) for (const k of n.e) { const E = sewNet().edges[k], s0 = E.a === M.n ? 1 : -1;
    for (let t = 0; t <= E.len; t += 0.25) { const x = n.x + E.ux * s0 * t, y = n.y + E.uy * s0 * t;
      if (Math.abs(Math.hypot(x - M.x, y - M.y) - d) < 0.13 && !inWater(x, y) && copEyeLine(x, y, M.x, M.y)) return [x, y]; } } return [n.x, n.y]; };
  L.push({ id: 'kanal-psy', map: 'zatoka', zg: ['Z285', 'Z239'], night: false, title: 'Kanały: policja widzi, jak schodzisz — pilnuje najbliższych włazów',
    check: 'Masz 4 gwiazdki, radiowóz patrzy na Ciebie, studzienka obok otwarta (i cztery inne w okolicy) — od razu E: schodzisz do kanału na oczach policji, '
      + 'po chwili „psy pilnują studzienek: …”, na pasku „psy pilnują N”, a w kanale pilnowane włazy migają na niebiesko-czerwono z napisem PSY PILNUJĄ '
      + '(strzałka do najbliższego bez psów; na mapie M pierścień pół czerwony, pół niebieski). Policja nie wie, gdzie jesteś: pilnuje najwyżej trzech '
      + 'najbliższych otwartych, nigdy wszystkich, po minucie odpuszcza — wyjdź pilnowanym, a radiowóz od razu Cię widzi; innym — uciekasz.',
    setup: (W) => { const S = ZP().start, L1 = mhNear(S.x, S.y), M = L1[0], n = sewNet().nodes[M.n], ox = M.x - n.x, oy = M.y - n.y, L0 = Math.hypot(ox, oy) || 1;
      forceManhole(W, M.id, 4000, true); L1.filter((q) => q !== M && Math.hypot(q.x - M.x, q.y - M.y) > 4).slice(0, 4).forEach((q) => forceManhole(W, q.id, 4000));
      const P = me(W); stand(W, M.x + ox / L0 * 0.4 + oy / L0 * 1.2, M.y + oy / L0 * 0.4 - ox / L0 * 1.2, (Math.atan2(-oy, ox) / D2R + 360) % 360, { clear: 0.5 });
      raiseWanted(W, 4, 'scenka', P); P.wantedT = W.cycle - POLICE.delay - 1; const [cx, cy] = eyeAt(M);
      addCop(W, cx, cy, (Math.atan2(M.x - cx, M.y - cy) / D2R + 360) % 360, 'POLICE', 'chase', P.id).st.v = 0; },
    ok: (W) => footOK(W) && (W.sewer || { open: [] }).open.length >= 3 && W.veh.some((V) => V.cop && V.t.police) });
  // ---- Z233 fixture „wieś”, Z240 steps 2–3 (MAPA-WIES.md, D174–D176): the field, the farm's tractor, the mud in the rain — places by name; Z268
  // (D209): on „Miasto nad Zatoką”, its village north of the ring (map_zatoka_w.js) — the scenes show the board Michał plays
  const WP = () => CITY.places, onField = (W, p) => { const S = me(W).car.st; drive(W, p.x, p.y, 'E', { clear: 1.5 });
    Object.assign(S, { x: p.x, y: p.y, heading: p.heading, phi: p.heading }); };
  L.push({ id: 'wies-pole', map: 'zatoka', zg: ['Z240', 'Z233', 'Z268'], night: false, title: 'Wieś za miastem: auto w polu kukurydzy',
    check: 'Stoisz autem w kukurydzy na polach nad zatoką, za obwodnicą na północ od miasta: dodaj gazu — koła buksują i rzucają brązowy pył, '
      + 'auto rusza wolniej niż na asfalcie, a w ostrym zakręcie ucieka tyłem. '
      + 'Na drodze polnej obok trzyma się lepiej, na szosie jak zwykle.', setup: (W) => onField(W, WP().field),
    ok: (W) => carOK(W) && (groundAt(me(W).car.st.x, me(W).car.st.y) || {}).k === 'pole' });
  L.push({ id: 'wies-traktor', map: 'zatoka', zg: ['Z240', 'Z233', 'Z268'], night: false, title: 'Wieś za miastem: traktor na podwórzu gospodarstwa',
    check: 'Obok stoi traktor — wsiądź (drzwi) i wyjedź drogą polną w pole: jest wolny, ale nie buksuje tam, gdzie auto grzęźnie. Na polu przy Szkolnej pracuje '
      + 'traktor (tam i z powrotem), dalej na polach nad zatoką drugi i kombajn; przed szosą czekają, aż przejadą auta.',
    setup: (W) => { const T = W.veh.find((V) => V.t.tractor && !V.farm); stand(W, T.st.x + 1.1, T.st.y - 0.4, 270, { clear: 0.3 }); },
    ok: (W) => footOK(W) && W.veh.some((V) => V.t.tractor && !V.farm && seen(W, V.st.x, V.st.y)) && W.veh.some((V) => V.farm) });   // (Z268: the far ones asleep)
  L.push({ id: 'wies-bloto', map: 'zatoka', zg: ['Z240', 'Z268'], day: { h: 14, rain: 0.85 }, title: 'Wieś za miastem: błoto i kałuża na drodze polnej w deszczu',
    check: 'Pada: droga polna za wsią to błoto, w zagłębieniu przed Tobą stoi kałuża. Ruszaj — koła buksują w miejscu, spod kół lecą grudki błota, a kałuża '
      + 'hamuje auto; traktor z podwórza przejechałby tędy prawie jak po suchym.', setup: (W) => onField(W, WP().mud),
    ok: (W) => carOK(W) && (groundAt(me(W).car.st.x, me(W).car.st.y) || {}).k === 'grunt' });
  // ---- Z277 (D219): the old airfield past the village's fields and the north forest (map_zatoka_a.js, airfield.js) — places by name; the plane's
  // flight by the timetable (a scene puts the clock in it: dusterFlight)
  const AF = () => CITY.airfield, flightAt = (W, t) => { for (let k = 0; k < 40; k++) { const c0 = dusterFlight(W.seed, k); if (c0 >= 0) { W.cycle = c0 + t; return c0; } } return -1; };
  L.push({ id: 'lotnisko', map: 'zatoka', zg: ['Z277'], night: false, title: 'Stare lotnisko za polami i lasem: hangary, pas, rękaw',
    check: 'Jedziesz żwirówką z końca ulicy Szkolnej przez Las Północny i przez otwartą bramę w połamanym płocie na płytę starego lotniska: '
      + 'trzy łukowe hangary z blachy (w otwartym żółty dwupłatowiec, jeden bez połowy blach), budka AEROKLUB z wieżyczką, zbiornik paliwa, na zachód dwa stawy. '
      + 'Dalej drogą kołowania na pas: popękany beton w płytach, chwasty w szczelinach, wyblakłe pasy progu i numery 09 i 27, rękaw na maszcie pokazuje wiatr.',
    setup: (W) => { const p = WP().track; drive(W, p.x, p.y, 'N', { clear: 1.5 }); Object.assign(me(W).car.st, { x: p.x, y: p.y, heading: 0, phi: 0 }); },
    ok: (W) => carOK(W) && (groundAt(me(W).car.st.x, me(W).car.st.y) || {}).k === 'grunt' && W.veh.length >= 1 });
  L.push({ id: 'lotnisko-opryski', map: 'zatoka', zg: ['Z277'], night: false, title: 'Stare lotnisko: dwupłatowiec pryska pola nad zatoką',
    check: 'Stoisz autem w rzepaku nad zatoką: ze wschodu nisko nad polem nadlatuje żółty dwupłatowiec z lotniska, za nim opada mgiełka oprysku, po ziemi sunie jego cień. '
      + 'To jego ostatni przelot — potem nad lasem na północ, lądowanie na pasie, kołowanie do otwartego hangaru, wepchnięty ogonem (jedź za nim żwirówką z końca Szkolnej).',
    setup: (W) => { flightAt(W, 3200); drive(W, 262, 355.6, 'W', { clear: 1.5 }); Object.assign(me(W).car.st, { x: 262, y: 355.6, heading: 270, phi: 270 }); },
    ok: (W) => carOK(W) && (() => { const q = dusterAt(W.seed, W.cycle); return q.t > 0 && q.z > 0; })() });
  // ---- Z278 (D220): the drag strip on the runway (drag.js) — your car staged in the south lane; the evening's meet by the apron (airfield.js)
  L.push({ id: 'lotnisko-wyscig', map: 'zatoka', zg: ['Z278', 'Z277'], night: false, title: 'Stare lotnisko: wyścig na prostą z miejscowym',
    check: 'Stoisz autem w lewym torze tuż przed linią START na pasie; stój — po sekundzie obok podjeżdża miejscowy kierowca autem Twojej klasy, na słupku '
      + 'zapalają się trzy żółte co pół sekundy, potem zielone: gaz! (ruszysz za wcześnie — czerwone, przegrana). '
      + 'Na mecie po 80 bl na górze ekranu Twój czas reakcji, czas przejazdu i prędkość, jego też, kto wygrał i rekord sesji; tablica REKORDY przy płycie.',
    setup: (W) => { const G = dragGeo(), p = WP().dragLane; drive(W, p.x, p.y, 'E', { clear: 1.5 }); const V = me(W).car;
      Object.assign(V.st, { x: G.x0 - 0.45 - V.t.L / 2, y: G.lanes[0], heading: 90, phi: 90, v: 0 }); },
    ok: (W) => carOK(W) && dragStaged(me(W).car, dragGeo().lanes[0]) });
  L.push({ id: 'lotnisko-zlot', map: 'zatoka', zg: ['Z278', 'Z277'], day: { h: 20.5 }, title: 'Stare lotnisko wieczorem: zlot aut przy płycie',
    check: 'Wieczór: jedziesz żwirówką na lotnisko — na skraju płyty stoi kilka aut miejscowych z zapalonymi światłami, obok gromadka ludzi; '
      + 'to oni ścigają się na pasie (stań w torze przy linii START, a któryś podjedzie).',
    setup: (W) => { W.cycle = Math.round((20.5 - DAYCLOCK.start) * DAYCLOCK.hourC); const p = WP().track; drive(W, p.x, p.y - 30, 'N', { clear: 1.5 });
      Object.assign(me(W).car.st, { x: p.x, y: p.y - 30, heading: 0, phi: 0 }); for (let i = 0; i < 24; i++) tick(W, { throttle: 0, brake: 1, steer: 0, back: 0 });
      Object.assign(me(W).car.st, { x: p.x, y: CITY.airfield.apron[2] - 9, heading: 0, phi: 0, v: 0 }); for (let i = 0; i < 24; i++) tick(W, { throttle: 0, brake: 1, steer: 0, back: 0 });
      Object.assign(me(W).car.st, { x: p.x - 0.8, y: CITY.airfield.apron[2] + 2.8, heading: 0, phi: 0, v: 0 }); },
    ok: (W) => carOK(W) && W.veh.filter((V) => V.meet).length >= 4 && W.peds.filter((q) => q.meet && /^ev[123]$/.test(q.col)).length >= 5 });   // (in plain clothes, no crew vest)
  // ---- Z299 (D241): the farm animals — the farm's dog on its chain and the hens on its yard; the ducks on the pond, the clock a little before
  // their flight (animals.js: built at the first step — here at once, so the scene's own check sees them)
  const zoo = (W) => W.zoo || (W.zoo = zooWorld(W)), zSeen = (W, k) => zoo(W).list.filter((a) => a.k === k && !a.hid && a.st !== 'air' && seen(W, a.x, a.y)).length;
  L.push({ id: 'wies-zwierzeta', map: 'zatoka', zg: ['Z299'], night: false, title: 'Wieś: pies na łańcuchu przy budzie, kury na podwórzu gospodarstwa',
    check: 'Stoisz na podwórzu gospodarstwa przy budzie: pies szczeka i rzuca się na Ciebie do końca napiętego łańcucha, obok dziobią kury z kogutem — '
      + 'wejdź albo wjedź wolno autem między nie, a rozbiegną się na boki (szybko — rozjedziesz, Z304). Dalej, za płotami z bramą i korytem: konie na wybiegu '
      + 'na wschód za domem (kłus, czasem galop dookoła), krowy na pastwisku nad rzeką na zachodzie, owce za Wsią Wschodnią; podejdź — muczenie, beczenie, rżenie.',
    setup: (W) => { const K = ZOOMAP.kennels[0], Z = zoo(W), H = Z.homes.findIndex((q) => q.kind === 'yard'), Y = Z.homes[H]; stand(W, K.x - 1.9, K.y + 0.4, 90, { clear: 0.3 });
      Z.list.filter((a) => a.home === H).forEach((a, i) => { a.x = a.px = clamp(K.x - 2.6 + (i % 3) * 0.45, Y.x0, Y.x1); a.y = a.py = clamp(K.y - 0.6 - Math.floor(i / 3) * 0.35, Y.y0, Y.y1); }); },
    ok: (W) => footOK(W) && zSeen(W, 'dog') >= 1 && zSeen(W, 'hen') >= 3 });
  L.push({ id: 'staw-kaczki', map: 'zatoka', zg: ['Z299'], night: false, title: 'Wieś: kaczki na stawie — i to one latają po niebie',
    check: 'Stoisz na brzegu stawu na Placu Kościelnym: stadko kaczek (kaczory z zieloną głową) pływa razem, każda z kilwaterem w kształcie V, a gdy '
      + 'podejdziesz nad wodę, odpływają na drugą stronę. Za kilkanaście sekund zbiorą się na środku, rozbiegną po wodzie i odlecą (cienie na trawie), po około '
      + 'minucie wrócą i wylądują na stawie — to ich klucz widać czasem wysoko nad miastem, innych ptaków na tej planszy nie ma.',
    setup: (W) => { const P = ZOOMAP.pond; let t0 = 0; for (let c = W.cycle; c < W.cycle + 4600 * 30 && !t0; c += 10) { const F = duckFlight(c); if (F && F.phase === 'gather') t0 = F.t0; }
      W.cycle = Math.max(W.cycle, t0 - DUCK.gather - 300); const Z = zoo(W), H = Z.homes.find((q) => q.kind === 'pond'), x = P.x1 - 2.2;
      Object.assign(H.s, { x, y: P.y, tx: x, ty: P.y, h: 0 }); Z.list.filter((a) => a.k === 'duck').forEach((a) => { [a.x, a.y] = duckSlot(x, P.y, 0, a.i, 1); a.px = a.x; a.py = a.y; });
      stand(W, P.x1 + 0.6, P.y, 270, { clear: 0.3 }); },   // (the flock on the near half of the pond)
    ok: (W) => footOK(W) && zSeen(W, 'duck') >= 3 && zoo(W).list.every((a) => a.k !== 'duck' || onPond(a.x, a.y)) });
  L.push({ id: 'wies-rzez', map: 'zatoka', zg: ['Z304', 'Z307'], night: false, title: 'Wieś: świnie w błocie — i zwierzęta krwawią i giną jak piesi',
    check: 'Stoisz z bronią przy kałuży błota na podwórzu gospodarstwa: świnie taplają się, ryją i chrząkają, spłoszone uciekają, ale z błota nie wychodzą. Strzel, '
      + 'podpal, rozjedź — krew jak u pieszych, u świni, krowy i konia dużo większa kałuża, kury w chmurze pierza; trupy zostają, stado się rozbiega, krowa wgniata maskę.',
    setup: (W) => { const F = ZOOMAP.wallows.find((w) => w.farm); stand(W, F.x + 0.3, F.y + F.r, 180, { clear: 0.3 }); arm(W, { flame: 10, mg: 20, rocket: 3 }); zoo(W); },
    ok: (W) => footOK(W) && zSeen(W, 'pig') >= 3 });
  // ---- Z193 (D180–D184): the military base in the Zakłady corner of the ring — its gate on ulica Fabryczna, its tank by the hangar (base.js, base_army.js)
  const milSeen = (W) => W.peds.filter((p) => p.mil && p.mode === 'mil' && seen(W, p.x, p.y)).length;
  L.push({ id: 'baza-wojskowa', map: 'zatoka', zg: ['Z193'], night: false, title: 'Baza wojskowa: brama z wartownikiem, plac apelowy, flaga',
    check: 'Stoisz na chodniku Fabrycznej przed bramą jednostki wojskowej: mur z drutem kolczastym, szlaban w biało-czerwone pasy, budka i wartownicy w zielonych '
      + 'mundurach i hełmach, z karabinami, za bramą plac apelowy z kolumną w marszu i łopoczącą flagą, a co półtorej minuty z hangaru wyjeżdża oliwkowa ciężarówka '
      + 'z białą gwiazdą w kole, nad bramą i na Fabrycznej tablice JEDNOSTKA WOJSKOWA. Wejdź bramą — wartownicy Cię widzą: „STÓJ!” i alarm; '
      + 'wyjdź za mur, a po chwili odpuszczą (Z276).',
    setup: (W) => { const G = MILBASE.gate; stand(W, G.x + 0.9, G.y + 0.35, 180, { clear: 1 }); },
    ok: (W) => footOK(W) && !!W.base && milSeen(W) >= 2 && seenRect(W, { x0: MILBASE.gate.x0, x1: MILBASE.gate.x1, y0: MILBASE.gate.y - 0.2, y1: MILBASE.gate.y }) });
  L.push({ id: 'baza-czolg', map: 'zatoka', zg: ['Z193', 'Z122'], night: false, title: 'Baza wojskowa: ukradnij czołg',
    check: 'Stoisz przy czołgu za hangarem jednostki — wsiądź (drzwi); jeśli któryś żołnierz widzi to akurat, alarm (Z276): jedzie wolno, auta się od niego odbijają, kule '
      + 'krzeszą iskry, zmiana broni obraca wieżę, strzał to pocisk z działa (6 sztuk, potem „brak pocisków”). Wyjedź bramą od Fabrycznej (szlaban połamiesz) '
      + '— alarm ogłasza tylko jednostka, policja miasta nic nie wie, a niezajęty czołg co 2 minuty sam objeżdża koszary.',
    setup: (W) => { const T = W.base.tank; stand(W, T.st.x, T.st.y + 1, 180, { clear: 0.5 }); },
    ok: (W) => footOK(W) && !!W.base && W.veh.includes(W.base.tank) && !W.base.tank.milT.stolen && seen(W, W.base.tank.st.x, W.base.tank.st.y) });
  // ---- Z276 (D218): the base as Michał pictured it — the helicopter's circuit, the platoons on their track, over the wall unseen at night
  const HB = () => MILBASE.D.heli, inBase = (W, x, y, h) => { stand(W, x, y, h, { clear: 0.5 }); };   // (put inside: nobody saw you come in)
  L.push({ id: 'baza-smiglowiec', map: 'zatoka', zg: ['Z276', 'Z193'], night: false, title: 'Baza wojskowa: lądowisko, śmigłowiec startuje',
    check: 'Stoisz na terenie jednostki przy lądowisku: za 3 s śmigłowiec na bliższym lądowisku zapuszcza wirnik (spod łopat kurz), unosi się, zawisa, obraca '
      + 'i odlatuje nad Fabryczną, las i zatokę, po ~45 s wraca, siada i gaśnie. Drugi stoi z łopatami w spoczynku — wjedź w niego autem: stoi jak ściana.',
    setup: (W) => { W.cycle = HB().first - 90; const [x, y] = HB().pads[HB().fly]; inBase(W, x - 2.6, y - 0.6, 90); },
    ok: (W) => footOK(W) && !!W.base && seen(W, HB().pads[HB().fly][0], HB().pads[HB().fly][1]) });
  L.push({ id: 'baza-pluton', map: 'zatoka', zg: ['Z276', 'Z193'], night: false, title: 'Baza wojskowa: plutony rekrutów biegną z kapralem',
    check: 'Stoisz przy bieżni wokół placu apelowego: dwa plutony rekrutów biegną kolumną dwójkową, na czele kapral (rogatywka, żółte belki na ramionach) — '
      + 'woła „RAZ, DWA!”, „KTO NIE BIEGA…”, pluton odpowiada. W środku kolumna maszeruje i staje w dwóch szeregach przed flagą, obok rzędy zielonych ciężarówek.',
    setup: (W) => inBase(W, 25, 96.4, 180),
    ok: (W) => footOK(W) && !!W.base && milSeen(W) >= 4 });
  L.push({ id: 'baza-przelaz', map: 'zatoka', zg: ['Z276'], day: { h: 8 }, title: 'Baza wojskowa nocą: przełaź przez mur niezauważony',   // (h 8: the clock runs unshifted —
    // the night is the world's own clock, W.cycle at 22:00 in its setup: the soldiers' eyes read that one, base_stealth.js stealthK)
    check: 'Noc, stoisz pieszo pod południowym murem jednostki i pasek na dole mówi „Trzymaj skok (spacja) i idź w mur — przełazisz” (drut kolczasty: '
      + '−5 zdrowia); wieża omiata teren reflektorem, patrol chodzi wzdłuż muru, żółte kliny przy Tobie to ich wzrok (czerwony: widzą Cię) — zobaczą Cię '
      + 'na murze albo w bramie, alarm. Niezauważony chodzisz po bazie spokojnie, dopóki nikogo nie skrzywdzisz — wtedy zbiegają się żołnierze z okolicy '
      + '(do 16 bloków), strzela najbliższa trójka, a odpuszczają, gdy wyjdziesz za mur.',
    setup: (W) => { W.cycle = (22 - DAYCLOCK.start) * DAYCLOCK.hourC; stand(W, 40.5, MILBASE.O.y0 - 0.12, 0, { clear: 0.5 }); },
    ok: (W) => footOK(W) && !!W.base && !milIn(me(W).foot.x, me(W).foot.y) && milIn(me(W).foot.x, me(W).foot.y, 0.3) && baseHint(W, me(W)) === STEALTH.hint.outTxt });
  // ---- Z260 (D192): the newcomer's first minutes — the game's messages on the picture (view_msgs.js), the key card (view_keycard.js), the menu
  const carGap = (W) => { const f = me(W).foot; return f ? Math.min(...W.veh.map((V) => Math.hypot(V.st.x - f.x, V.st.y - f.y) - V.t.L / 2)) : 0; };
  L.push({ id: 'pierwsze-minuty', map: 'zatoka', zg: ['Z260'], night: false, title: 'Pierwsze minuty: komunikaty na obrazie, karta klawiszy, menu',
    check: 'Stoisz pieszo na chodniku z dala od aut: wciśnij E — u dołu obrazu, nad wskaźnikami, pojawi się „Za daleko od pojazdu.” i po kilku sekundach zgaśnie '
      + '(bez numerków i dopisków w nawiasach). Esc: JAK GRAĆ jest czwarte, ramka wybranej linii nie zasłania następnej, a po JAK GRAĆ kolejny start planszy z menu pokaże kartę klawiszy.',
    setup: (W) => { const S = ZP().start, M = mhNear(S.x, S.y)[0], n = sewNet().nodes[M.n], ox = M.x - n.x, oy = M.y - n.y, L0 = Math.hypot(ox, oy) || 1;
      stand(W, M.x + ox / L0 * 0.4 + oy / L0 * 1.2, M.y + oy / L0 * 0.4 - ox / L0 * 1.2, (Math.atan2(-oy, ox) / D2R + 360) % 360, { clear: 3 }); },
    ok: (W) => footOK(W) && carGap(W) > 1 });
  // ---- Z281 (D223, D234): the tape of commands — the scene switches it on (as ?zyczenia=1) and shows its panel; the game alone: none (view_tape.js tapeOn)
  L.push({ id: 'tasma', map: 'zatoka', zg: ['Z281'], night: false, title: 'Taśma komend (życzenia): pogoda, zdarzenie, rozejm z panelu',
    check: 'W lewym dolnym rogu panel TAŚMA: „orkiestra” daje wpis „ok” (ludzie z instrumentami stają gdzieś poza ekranem) albo powód odmowy, zaraz potem „deszcz” '
      + 'odpowiada „brak żetonów” (gdy orkiestra przeszła: start 2, +1 co minutę), a po „rozejm 30 s” przez pół minuty każda komenda dostaje „rozejm”. '
      + 'Taśma jest domyślnie włączona (MG1, D293): przełącznik w menu jest zawsze, ?zyczenia=0 ją wyłącza.',
    setup: (W) => { drive(W, ZX().srod, ZY().mk + 3, 'N'); if (typeof tapeOn === 'function') tapeOn(true); }, ok: (W) => carOK(W) });
  return L;
})(SCENY.kit));
// ---- the page: ?scena=id (&map=miasto for the town) — straight into the scene, the card over the game. Nothing without ?scena.
// D562: it starts when the page's last script is in (index.html's loader: 'furki-skrypty') — the scenes of the files after this one
// (scenes_zfx.js … scenes_oko.js) were „Nie ma scenki” in the browser; a page without that loader (a test, the network page) starts at once.
function afterScripts(f) { const d = typeof document === 'object' && document && document.getElementById ? document : null;
  const LD = typeof window === 'object' && window ? window.FURKI_LADUJ : null;   // (only the page's real loader, still loading — a test's stand-in document or the network page: at once)
  if (d && LD && typeof LD === 'object' && !LD.done && !window.FURKI_SKRYPTY && typeof addEventListener === 'function') addEventListener('furki-skrypty', f, { once: true }); else f(); }
afterScripts(() => {
  if (typeof document === 'undefined' || typeof location === 'undefined' || !location.search) return;
  const q = new URLSearchParams(location.search), id = q.get('scena');
  if (id == null || typeof reset !== 'function' || !document.getElementById('world')) return;   // (the network page loads this file too)
  const n = SCENY.length, i = SCENY.findIndex((S) => S.id === id), S = SCENY[i];
  const href = (T) => { const u = new URL(location.href); u.search = '?scena=' + encodeURIComponent(T.id) + (T.map ? '&map=' + T.map : ''); return u.href; };
  if (S && (S.map || '') !== (MAPCAP.city ? CITY.id : '')) { location.replace(href(S)); return; }   // the scene's own map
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
  const step = (d) => (typeof KOLEJKA === 'object' && KOLEJKA.on ? KOLEJKA.go(d) : (location.href = href(SCENY[(i + d + n) % n])));   // zsprawdz (D1255): the queue's N, P
  addEventListener('keydown', (e) => { if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName) || e.repeat) return;   // Z201: P — the previous scene (not the pause:
    if (e.code === 'KeyP') { e.stopImmediatePropagation(); e.preventDefault(); step(-1); } }, true);   // in a scene P is captured before ui.js)
  addEventListener('keydown', (e) => { if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName) || e.repeat) return;
    if (e.code === 'KeyI') card.hidden = !card.hidden; else if (e.code === 'KeyN') step(1); });
});
