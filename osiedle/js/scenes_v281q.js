// @furki rank=2093 view
// furki — v281q (Z519 part 2: the roofs' things; Z520: pigeons; D2710–D2729; PLAN-RAMY §3 pt 3: a feature's own scenes file): on a roof among the
// stacks (smoking), the AC units (the fan turning, steam or a draught off the side), old cans and a beach chair; pigeons on a roof you run up to,
// pigeons on a square — they burst up in a cloud and settle further on; a flock taking off by itself (the scene starts one at once).
// The places as v281q_dachy_golebie_test.js finds them: the reachable roof nearest the board's start with the things asked for, the flocks of ptakiList.
SCENY.push(...(({ me, stand }) => {
  const L = [], face = (x, y, tx, ty) => (Math.atan2(tx - x, ty - y) / D2R + 360) % 360, st = () => (CITY.places && CITY.places.start) || { x: WW / 2, y: WH / 2 };
  const near = (A, f) => { const s = st(); return A.slice().sort((a, b) => Math.hypot(f(a).x - s.x, f(a).y - s.y) - Math.hypot(f(b).x - s.x, f(b).y - s.y))[0]; };
  const roof = (W, x, y, hd) => { const f = stand(W, x, y, hd, { clear: 0 }); f.roof = ROOFNET; return f; };
  const free = (W, q, x, y) => onRoofAt(x, y) && !dachRzeczy(W).all.some((o) => Math.abs(o.x - x) < o.rx + 0.12 && Math.abs(o.y - y) < o.ry + 0.12);
  const spotBy = (W, q) => { for (const d of [0.65, 0.85, 1.1]) for (const [ux, uy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {   // a free spot on the roof d b off the thing, facing it
    const x = q.x + ux * (q.rx + d), y = q.y + uy * (q.ry + d); if (free(W, q, x, y)) return [x, y, face(x, y, q.x, q.y)]; } return null; };
  const onReach = (q) => dachDachy().some((R) => q.x > R.x0 && q.x < R.x1 && q.y > R.y0 && q.y < R.y1);
  const thing = (W, ks) => { const A = dachRzeczy(W).all.filter((q) => ks.includes(q.k) && onReach(q) && spotBy(W, q)); return near(A, (q) => q); };
  const upTh = (W) => { const f = me(W).foot; return !!f && !!f.roof && !!W.sceneRz && Math.hypot(W.sceneRz.x - f.x, W.sceneRz.y - f.y) < 2.5; };
  const at = (ks) => (W) => { const q = thing(W, ks); if (!q) return; W.sceneRz = q; const [x, y, hd] = spotBy(W, q); roof(W, x, y, hd); };
  L.push({ id: 'dach-rzeczy', map: 'zatoka', zg: ['Z519'], day: { h: 12 }, title: 'Dachy: kominy dymią, klimatyzatory wieją, stare puszki',
    check: 'Na dachu przed Tobą ceglany komin (z czarnego wylotu ciągle leci dym) albo skrzynia klimatyzatora z kręcącym się wentylatorem — jedne zieją parą, inne wieją '
      + 'smugami powietrza w bok; wokół stare puszki, gdzieniegdzie leżak. W komin i klimatyzator nie wejdziesz (obchodzisz), po puszkach przejdziesz — i tak na prawie każdym płaskim dachu miasta.',
    setup: at(['komin', 'hvac']), ok: upTh });
  L.push({ id: 'dach-lezak', map: 'zatoka', zg: ['Z519'], day: { h: 12 }, title: 'Dachy: leżak plażowy na dachu',
    check: 'Na dachu przed Tobą pasiasty leżak plażowy na drewnianym stelażu (cień na papie), obok zwykle puszki — ktoś tu się opalał. Leżaki stoją gdzieniegdzie, '
      + 'częściej na blokowisku i nad morzem, w każdej grze gdzie indziej.',
    setup: (W) => { const q = thing(W, ['lezak']) || thing(W, ['puszki', 'komin', 'hvac']); if (!q) return; W.sceneRz = q; const [x, y, hd] = spotBy(W, q); roof(W, x, y, hd); }, ok: upTh });
  const flock = (W, F) => { if (W.reag && W.reag.ptaki) delete W.reag.ptaki[F.i]; W.sceneF = F.i; };
  const sits = (W) => W.sceneF != null && !(W.reag && W.reag.ptaki && W.reag.ptaki[W.sceneF]);
  L.push({ id: 'golebie-dach', map: 'zatoka', zg: ['Z520'], day: { h: 12 }, title: 'Gołębie na dachu: podbiegnij, a stado się zrywa',
    check: 'Na dachu przed Tobą siedzi stado gołębi: biegnij w nie — całe stado zrywa się tumanem (pióra lecą), krąży i, póki jesteś na dachu, siada dalej, na drugim końcu dachu. '
      + 'Zejdziesz albo spłoszysz je znów — wracają na swoje miejsce; gołębie siedzą na wielu dachach ze schodami przeciwpożarowymi.',
    setup: (W) => { const A = ptakiList().filter((F) => F.roof && F.gat === 'golab' && dachDachy().some((R) => F.x > R.x0 && F.x < R.x1 && F.y > R.y0 && F.y < R.y1));
      const B = A.slice().sort((a, b) => a.z - b.z || Math.hypot(a.x - st().x, a.y - st().y) - Math.hypot(b.x - st().x, b.y - st().y));   // (a low roof first: more of it on the screen)
      for (const [ux, uy, d] of [[1, 0, 2.55], [-1, 0, 2.55], [0, -1, 2.5], [0, 1, 2.5]]) for (const F of B) {   // (from the side first: the screen is wider than tall)
        const x = F.x + ux * d, y = F.y + uy * d; if (![1, 2, d].every((e) => onRoofAt(F.x + ux * e, F.y + uy * e))) continue;
        flock(W, F); roof(W, x, y, face(x, y, F.x, F.y)); return; } },
    ok: (W) => sits(W) && !!me(W).foot && !!me(W).foot.roof });
  const ground = (W, d) => { const A = ptakiList().filter((F) => !F.roof && F.gat === 'golab').sort((a, b) => Math.hypot(a.x - st().x, a.y - st().y) - Math.hypot(b.x - st().x, b.y - st().y));
    for (const [ux, uy] of [[1, 0], [-1, 0], [0.8, 0.6], [-0.8, 0.6], [0.8, -0.6], [-0.8, -0.6], [0, -1], [0, 1]]) for (const F of A) {   // (from the side first: the screen is wider than tall)
      const x = F.x + ux * d, y = F.y + uy * d, way = [0.6, 1.2, 1.8, 2.4, 3, d].map((e) => [F.x + ux * e, F.y + uy * e]);   // (the run to them clear: no wall, tree, water; one lot)
      if (zpLot(x, y) !== zpLot(F.x, F.y) || way.some(([px, py]) => inWater(px, py) || FIXED.some((Q) => px > Q.x0 - 0.3 && px < Q.x1 + 0.3 && py > Q.y0 - 0.3 && py < Q.y1 + 0.3))) continue;
      flock(W, F); stand(W, x, y, face(x, y, F.x, F.y), { clear: 3 }); return F; }
    return null; };
  L.push({ id: 'golebie-plac', map: 'zatoka', zg: ['Z520'], day: { h: 12 }, title: 'Gołębie na placu: wbiegnij albo wjedź — tuman w powietrze',
    check: 'Przed Tobą na placu albo w parku stado gołębi dziobie ziemię: wbiegnij w nie albo wjedź autem — zrywają się tumanem (kurz, pióra), krążą i, póki stoisz w pobliżu, siadają kilka metrów dalej. '
      + 'Gołębie są na placach, w każdym parku i na dachach.',
    setup: (W) => { ground(W, 3.4); }, ok: (W) => sits(W) && !!me(W).foot && !me(W).foot.roof });
  L.push({ id: 'golebie-samo', map: 'zatoka', zg: ['Z520'], day: { h: 12 }, title: 'Żywe miasto: gołębie same podrywają się do lotu',
    check: 'Stoisz spokojnie obok stada gołębi — co jakiś czas (mniej więcej raz na minutę każde stado) samo podrywa się bez powodu, robi rundkę i wraca na swoje miejsce; '
      + 'tu jedno zrywa się od razu.',
    setup: (W) => { const F = ground(W, 3.6); if (!F) return; reagSt(W).ptaki[F.i] = { t0: W.cycle, ux: 0.6, uy: 0.8, l0: 0, ox: 0, oy: 0, samo: 1 }; W.sceneF = F.i; },
    ok: (W) => W.sceneF != null && !!(W.reag && W.reag.ptaki[W.sceneF] && W.reag.ptaki[W.sceneF].samo) });
  return L;
})(SCENY.kit));
