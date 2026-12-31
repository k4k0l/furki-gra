// @furki rank=2084 view
// furki — the scenes of Z286 (branch v275d, D1910–D1912, pas_blok.js; RAMA-A pt 7: a feature's own scenes file) on the default board: what shuts a
// lane in the town — a crash's mess on the carriageway, road works in a lane, a broken-down car with its hazards, a hurt driver and the ambulance.
// Each setup runs the town until a car drives a straight two-way street (at most 600 steps), lays the thing in its lane and puts you on the
// pavement beside it.
SCENY.push(...(({ stand }) => {
  const L = [], D2 = Math.PI / 180, free = (x, y, m = 0.2) => !inWater(x, y) && !FIXED.some((F) => x > F.x0 - m && x < F.x1 + m && y > F.y0 - m && y < F.y1 + m);
  function spot(S, at) {   // a pavement point beside the spot at b ahead of S's car (a tree or a kiosk there: a step along)
    const bx = S.x + S.f[0] * at, by = S.y + S.f[1] * at;
    for (const u of [0, -1, 1, -2, 2]) for (const d of [1.4, -1.4, 1.8, -1.8, 2.4, -2.4, 3.2, -3.2]) {
      const px = bx + S.f[0] * u + S.f[1] * d, py = by + S.f[1] * u - S.f[0] * d; if (free(px, py) && !pasOnRoad(px, py)) return [px, py, bx, by]; }
    return null; }
  function lane(W, ok, at) {   // a picked car (pasPick) with a pavement beside the spot at b ahead of it — you there, facing the spot
    let k = 0, S = null; const R = () => ((++k * 0.6180339887) % 1), ok2 = (Q) => (!ok || ok(Q)) && !!spot(Q, at);
    for (let c = 0; c < 600 && !(c >= 40 && (S = pasPick(W, R, false, ok2))); c++) tick(W, {}); if (!S) return null;
    const [px, py, bx, by] = spot(S, at); stand(W, px, py, (Math.atan2(bx - px, by - py) / D2 + 360) % 360, { clear: 0.4 }); return S; }
  const onFoot = (W) => !!W.players[0].foot;
  L.push({ id: 'balagan-na-jezdni', map: 'zatoka', zg: ['Z286'], night: false, title: 'Bałagan po stłuczce na jezdni: kierowcy objeżdżają, zamiatarka sprząta',
    check: 'Na pasie przed Tobą leżą resztki stłuczki — kawałki zderzaka, opona, szkło. Nadjeżdżające auta zwalniają i odbijają łukiem na środek, gdy z naprzeciwka nic nie jedzie '
      + '(nie najeżdżają na gruz); po chwili przyjeżdża zamiatarka i zgarnia wszystko szczotkami, a w pasku zdarzeń: „po stłuczce jezdnia jak po sylwestrze…”.',
    setup: (W) => { const S = lane(W, null, 4); if (S) pasGruz(W, S.x + S.f[0] * 4, S.y + S.f[1] * 4, 0.2, null); },
    ok: (W) => onFoot(W) && W.props.some((q) => q.gruz && !q.gone) });
  L.push({ id: 'remont-pasa', map: 'zatoka', zg: ['Z286'], night: false, title: 'Remont na jezdni: pachołki, drogowcy w kamizelkach, objazd przeciwnym pasem',
    check: 'Przed Tobą na pasie stoi pięć pomarańczowych pachołków, między nimi dwóch drogowców w kamizelkach pochyla się nad dziurą. Auta zwalniają, czekają, aż przeciwny '
      + 'pas będzie wolny, i objeżdżają roboty środkiem; nowe auta wybierają inną drogę (pas zamknięty), a po zakończeniu zostaje jaśniejsza łata.',
    setup: (W) => { const S = lane(W, (Q) => pasRoadOK(W, Q), PASZAMK.at); if (S) pasRemont(W, S); },
    ok: (W) => onFoot(W) && !!W.pas && W.pas.road.some((j) => !j.done) });
  L.push({ id: 'awaria-laweta', map: 'zatoka', zg: ['Z286'], night: false, title: 'Awaria na pasie: auto na awaryjnych czeka na lawetę',
    check: 'Przed Tobą auto stanęło na swoim pasie: mrugają światła awaryjne, spod maski bucha para, za nim stoi pachołek. Inne auta objeżdżają je środkiem, gdy z naprzeciwka '
      + 'nic nie jedzie, a po chwili przyjeżdża laweta, ładuje grata i odjeżdża — pas znów wolny („laweta zabrała grata…”).',
    setup: (W) => { const S = lane(W, null, 0); if (S) pasAwaria(W, S); },
    ok: (W) => onFoot(W) && !!W.pas && W.pas.awaria.some((a) => !a.done) });
  L.push({ id: 'karetka-ranny', map: 'zatoka', zg: ['Z286'], night: false, title: 'Ranny kierowca po stłuczce: karetka, sanitariusze idą do auta',
    check: 'Przed Tobą auto po stłuczce stoi na awaryjnych, kierowca jest ranny („kierowca wisi na pasach…”), a karetka na sygnale staje kawałek za nim, nie na zderzaku. '
      + 'Dwóch sanitariuszy z noszami podchodzi do drzwi kierowcy, klęka i wyciąga go („żyje, klnie i pyta o numer polisy”), wracają, wsiadają i karetka od razu objeżdża '
      + 'auto rannego środkiem, gdy z naprzeciwka nic nie jedzie (albo zawraca); potem laweta zabiera auto.',
    setup: (W) => { const S = lane(W, null, 0); if (S) pasRanny(W, S.V); },
    ok: (W) => onFoot(W) && !!W.pas && W.pas.ranni.some((r) => !r.done) });
  return L;
})(SCENY.kit));
