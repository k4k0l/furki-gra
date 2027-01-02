// @furki rank=2099 view
// furki — v281e (Z491 koty, Z498 aligator, Z496 UFO, Z497 kanały; D2480–D2487; PLAN-RAMY §3 pt 7: a feature's own scenes file): the rare things
// at once — a cat crossing in front of you, the black cat (then the junction), the alligator out of a manhole, the saucer, a closed manhole
// to go down by. Each finds its place by your start (the first that fits), as the tests do (v281e_przebiegi_test, v281e_ufo_test, v281e_kanal_test).
SCENY.push(...(({ me, stand, drive }) => {
  const L = [], free = (x, y, m = 0.15) => !inWater(x, y) && !fixedNear(x - m, y - m, x + m, y + m).some((F) => F.kind !== 'tree' && x > F.x0 - m && x < F.x1 + m && y > F.y0 - m && y < F.y1 + m);
  const start = (W) => { const P = me(W), q = P.car ? P.car.st : P.foot; return [q.x, q.y]; };
  const byStart = (W, A, f) => { const [x0, y0] = start(W); return A.slice().sort((a, b) => Math.hypot(f(a)[0] - x0, f(a)[1] - y0) - Math.hypot(f(b)[0] - x0, f(b)[1] - y0)); };
  const face = (x, y, tx, ty) => (Math.atan2(tx - x, ty - y) / D2R + 360) % 360;
  function catSpot(W) {   // a pavement point with a cat's line in front of it: [stand x, y, line]
    const [x0, y0] = start(W), D = byStart(W, przDoors(x0, y0, 40), (d) => [d.x, d.y]);
    for (const d of D.slice(0, 80)) for (const u of [0.7, 1.1]) { const x = d.x + d.nx * u, y = d.y + d.ny * u; if (!free(x, y, 0.2) || oslRun(x, y, true) || oslRun(x, y, false)) continue;
      const C = przSpots('kot', x, y, [0.3, 2.6]); if (C.length) return [x, y, C[0]]; }
    return null; }
  L.push({ id: 'kot-ulica', map: 'zatoka', zg: ['Z491'], day: { h: 12 }, title: 'Kot przebiega przez ulicę na skos',
    check: 'Stoisz na chodniku; z drzwi obok wychodzi kot (rudy, szary, pręgowany albo łaciaty), przebiega na skos przez jezdnię, w połowie przystaje i patrzy na Ciebie, '
      + 'potem znika w drzwiach po drugiej stronie. Wsiądź do auta i spróbuj go rozjechać (R powtarza scenkę): płaski kot w kałuży krwi, w pasku „kot rozjechany”.',
    setup: (W) => { const s = catSpot(W); if (!s) return; const [x, y, ln] = s; stand(W, x, y, face(x, y, (ln[0] + ln[2]) / 2, (ln[1] + ln[3]) / 2), { clear: 0.6 });
      W.sceneZ = przForce(W, 'kot', me(W), { line: ln }); },
    ok: (W) => !!me(W).foot && !!W.sceneZ && W.przeb.list.includes(W.sceneZ) });
  function jxSpot(W) {   // a junction near you, a street into it and a cat's line by the car's place on it: [street x, y, direction, line]
    const [x0, y0] = start(W), J = byStart(W, CITYNET.junctions.filter((q) => q.n >= 3 && !q.wies), (q) => [q.x, q.y]);
    for (const j of J.slice(0, 40)) for (const d of ['N', 'E', 'S', 'W']) { const b = BACK[d], [dx, dy] = DIRS[d]; if (!j.ex[b]) continue; const nx = CITYNET.next(j, b);
      if (!nx || Math.hypot(nx.x - j.x, nx.y - j.y) < 9) continue; const x = j.x - dx * 5, y = j.y - dy * 5, C = przSpots('kot', x, y, [0.5, 4]); if (C.length) return [x, y, d, C[0]]; }
    return null; }
  L.push({ id: 'czarny-kot', map: 'zatoka', zg: ['Z491'], day: { h: 12 }, title: 'Czarny kot — na skrzyżowaniu taranuje cię auto',
    check: 'Stoisz autem przed skrzyżowaniem, przed maską przebiega CZARNY kot (żółte oczy); w pasku „czarny kot przebiegł ci drogę”, wujek ostrzega. Wjedź w skrzyżowanie: '
      + 'najbliższe auto rusza prosto na Ciebie i wjeżdża w Twój wóz („czarny kot się mści…”); gdy nikogo tam nie ma — na następnym skrzyżowaniu.',
    setup: (W) => { const s = jxSpot(W); if (!s) return; const [x, y, d, ln] = s; drive(W, x, y, d, { clear: 2 }); W.sceneZ = przForce(W, 'kot', me(W), { line: ln, czarny: true });
      if (W.sceneZ) W.sceneZ.c0 = W.cycle - Math.round(W.sceneZ.len * 0.45 / PRZK.kot.v); },   // (it comes out midway: the curse in a moment)
    ok: (W) => !me(W).foot && !!W.sceneZ && W.sceneZ.czarny });
  function aliSpot(W) {   // a pavement point by a manhole with an alligator's line: [stand x, y, line]
    const [x0, y0] = start(W), G = sewNet(), Mh = byStart(W, G.mh, (q) => [q.x, q.y]);
    for (const m of Mh.slice(0, 60)) { const C = przSpots('aligator', m.x, m.y, [0, 0.01]); if (!C.length) continue; const ln = C[0], L = Math.hypot(ln[2] - ln[0], ln[3] - ln[1]);
      for (const s of [1, -1]) { const x = m.x + (ln[3] - ln[1]) / L * 1.2 * s, y = m.y - (ln[2] - ln[0]) / L * 1.2 * s;   // (beside its way, not on it)
        if (free(x, y, 0.2) && !oslRun(x, y, true) && !oslRun(x, y, false)) return [x, y, ln]; } }
    return null; }
  L.push({ id: 'aligator', map: 'zatoka', zg: ['Z498'], day: { h: 12 }, title: 'Aligator wyłazi ze studzienki',
    check: 'Obok Ciebie właz odsuwa się na bok i wyłazi z niego aligator, sunie przez jezdnię do następnej studzienki (ta się otwiera) i w niej znika; w pasku i u wujka „ALIGATOR”. '
      + 'Wsiądź do auta (R powtarza) i rozjedź go: dwie połówki gada, długa smuga i kawałki rozrzucone po jezdni, +150, wujek komentuje.',
    setup: (W) => { const s = aliSpot(W); if (!s) return; const [x, y, ln] = s; stand(W, x, y, face(x, y, ln[2], ln[3]), { clear: 0.6 }); W.sceneZ = przForce(W, 'aligator', me(W), { line: ln }); },
    ok: (W) => !!me(W).foot && !!W.sceneZ && W.sceneZ.k === 'aligator' });
  const RING = [[0.7, 0], [-0.7, 0], [0, 0.7], [0, -0.7], [1.2, 0.6], [-1.2, -0.6], [0.6, -1.2], [-0.6, 1.2]], SIDE = [[2.2, 0], [-2.2, 0], [0, 2.2], [0, -2.2]];
  function ufoPlace(W) {   // an open place near you with room for five passers-by round its middle, and where you stand 2.2 b off it
    const [x0, y0] = start(W); for (let r = 0; r < 30; r += 0.5) for (let a = 0; a < 16; a++) { const cx = x0 + Math.sin(a * 0.3927) * r, cy = y0 + Math.cos(a * 0.3927) * r;
      if (!free(cx, cy, 0.2)) continue; const pts = RING.map(([u, v]) => [cx + u, cy + v]).filter(([x, y]) => free(x, y, 0.2)); if (pts.length < 6) continue;
      const at = SIDE.map(([u, v]) => [cx + u, cy + v]).find(([x, y]) => free(x, y, 0.25) && !oslRun(x, y, true) && !oslRun(x, y, false)); if (at) return { cx, cy, pts: pts.slice(0, 6), at }; }
    return null; }
  L.push({ id: 'ufo', map: 'zatoka', zg: ['Z496'], day: { h: 21 }, title: 'Spodek porywa ludzi',
    check: 'Nad miasto nadlatuje świecący spodek z kręcącymi się światłami i zawisa obok Ciebie nad przechodniami; zielony promień wciąga ich po kolei w górę (ludzie wokół uciekają '
      + 'w panice), po kilkunastu sekundach odlatuje; wujek komentuje przylot i ile osób zabrali.',
    setup: (W) => { const s = ufoPlace(W); if (!s) return; const { cx, cy, pts, at } = s; stand(W, at[0], at[1], face(at[0], at[1], cx, cy), { clear: 0.6 });
      for (const [a, b] of pts) { const p = newPed(W, a, b, 'idle'); if (p) { p.timer = 4000; p.h = 0; } }
      W.sceneU = ufoForce(W, me(W), { spot: [cx, cy] }); },
    ok: (W) => !!W.sceneU && W.ufo.list.length === 1 });
  L.push({ id: 'kanal-podwaz', map: 'zatoka', zg: ['Z497'], day: { h: 12 }, title: 'Wejście do kanału przez właz',
    check: 'Stoisz na żeliwnym włazie (nad nim napis „E — podważ właz”). Wciśnij E: pokrywa odsuwa się przez chwilę (zgrzyt), schodzisz do kanału i pokrywa opada nad Tobą; '
      + 'na dole ↑ idź, ↓ zawróć, ←/→ odnoga, a wyjdziesz tylko otwartym włazem (świeci z góry, strzałka na brzegu ekranu).',
    setup: (W) => { const [x0, y0] = start(W), G = sewNet(), Mh = byStart(W, G.mh, (q) => [q.x, q.y]).filter((q) => free(q.x, q.y, 0.2) && !(W.sewer && W.sewer.open.includes(q.id)));
      const m = Mh[0]; if (!m) return; stand(W, m.x, m.y, 0, { clear: 2.5 }); W.sceneM = m.id; },
    ok: (W) => !!me(W).foot && W.sceneM != null && Math.hypot(sewNet().mh[W.sceneM].x - me(W).foot.x, sewNet().mh[W.sceneM].y - me(W).foot.y) < 0.05 });
  return L;
})(SCENY.kit));
