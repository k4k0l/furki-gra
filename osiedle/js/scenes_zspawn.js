// @furki rank=2035 view
// furki — zspawn (Z392 odrodzenie, Z394 przejście podziemne; D760–D764; PLAN-RAMY §3 pt 3: a feature's own scenes file): each set up by the
// game's own functions on a fresh world (odrodzenie.js odrPoints, odrShieldStart; przejscie.js ppList, ppCross; pogoda.js pogSet).
SCENY.push(...(({ me, stand }) => {
  const L = [], pp = () => ppList()[0], into = (W, U, n) => {   // n walkers of the town put into the underpass, spread along it (the way the walk graph sends them)
    let k = 0; for (const p of W.peds) { if (k >= n) break; if (p.mode !== 'walk' || p.cop || p.role || p.dog) continue; const ab = k % 2 === 0;
      p.lot = ab ? U.l : U.o.l; p.ci = ab ? U.ci : U.o.ci; p.pp = { i: 0, s: U.len * (0.3 + 0.12 * k), dir: ab ? 1 : -1, l: ab ? U.o.l : U.l, ci: ab ? U.o.ci : U.ci };
      request(W, p, 'cross'); p.cross = [p.pp.l, p.pp.ci]; const q = ppAt(U, p.pp.s); p.x = q.x; p.y = q.y; p.pp.z = q.z; p.back = null; k++; } return k; };
  L.push({ id: 'odr-ochrona', map: 'zatoka', zg: ['Z392'], day: { h: 12 }, title: 'Odrodzenie: punkt w Nadmorzu, ochrona miga',
    check: 'Stoisz na punkcie odrodzenia w Nadmorzu, jak po śmierci w grze sieciowej: miga wokół Ciebie biało-niebieski krąg, u góry „OCHRONA PO ODRODZENIU … s” '
      + '(w scence 30 s, w grze 3 s) — strzał albo wsiadanie do auta ją kończy. Na pełnej mapie (M) zielone romby to wszystkie punkty odrodzenia planszy.',
    setup: (W) => { const q = odrPoints().find((o) => o.id === 'zatoka_nadmorze') || odrPoints()[0]; stand(W, q.x, q.y, q.h, { clear: 2 }); me(W).ochr = W.cycle + 30 * CPS; },
    ok: (W) => !!me(W).foot && odrShield(W, me(W)) && odrPoints().length >= 6 });
  L.push({ id: 'pp-suche', map: 'zatoka', zg: ['Z394'], day: { h: 12 }, title: 'Przejście podziemne pod aleją Nadmorską — suche, piesi idą dołem',
    check: 'Przed Tobą schody w dół z niebieskim znakiem, po drugiej stronie alei drugie; pod jezdnią ciemniejszy pas z lampkami — to tunel, ludzie idą nim '
      + 'pod autami. Idź prosto w schody: schodzisz (komunikat), strzałkami idziesz tunelem na drugą stronę, nic Cię tam nie potrąci.',
    setup: (W) => { RAINS.force = pogSet('sucho'); const U = pp(), t = U.path[1]; stand(W, t.x - U.u[0] * 0.6, t.y - U.u[1] * 0.6, Math.atan2(U.u[0], U.u[1]) / D2R, { clear: 1 });
      into(W, U, 3); },
    ok: (W) => !!pp() && !!me(W).foot && !me(W).foot.pp });
  L.push({ id: 'pp-zalane', map: 'zatoka', zg: ['Z394', 'Z378'], day: { h: 13 }, title: 'Ulewa: przejście podziemne zalane, piesi idą górą',
    check: 'Leje, schody i tunel pod aleją stoją w szarej wodzie z kręgami deszczu, piesi przechodzą górą przez pasy, na pełnej mapie (M) przejście jest niebieskie. '
      + 'Zejdź w nie — brniesz wolno, a po ulewie woda powoli opada.',
    setup: (W) => { RAINS.force = pogSet('ulewa'); const U = pp(), t = U.path[1]; W.pp = { lv: { [U.id]: 0.7 } };
      stand(W, t.x - U.u[0] * 0.6, t.y - U.u[1] * 0.6, Math.atan2(U.u[0], U.u[1]) / D2R, { clear: 1 }); },
    ok: (W) => !!pp() && ppLevel(W, pp().id) >= PRZEJ.closed && pogNow(W).id === 'ulewa' });
  L.push({ id: 'pp-noc', map: 'zatoka', zg: ['Z394'], day: { h: 22 }, title: 'Przejście podziemne nocą — oświetlone',
    check: 'Noc: w tunelu pod aleją świecą ciepłe lampy, przy obu zejściach jasno. Ludzie idą dołem także nocą.',
    setup: (W) => { RAINS.force = pogSet('sucho'); const U = pp(), t = U.path[1]; stand(W, t.x - U.u[0] * 1.2, t.y - U.u[1] * 1.2, Math.atan2(U.u[0], U.u[1]) / D2R, { clear: 1 });
      into(W, U, 2); },
    ok: (W) => !!pp() && !!me(W).foot });
  return L;
})(SCENY.kit));
