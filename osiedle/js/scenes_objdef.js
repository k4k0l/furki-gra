// @furki rank=2024 view
// furki — Z319, Z318 (D373, D374; PLAN-RAMY §3 pt 7: a feature's own scenes file): the column of wheelchairs and the punishment, both from
// the tape — the game master's hands (tape.js; here the host plays them at once, as the GM's command is played: logged in W.tape). Rank 2024: before
// scenes2.js (2030), whose page part reads the list for ?scena=id at load.
SCENY.push(...(({ me, stand, footOK, seen }) => {
  const L = [], spot = { x: 194, y: 119.68, h: 270 };   // (zatoka: the pavement of the street north of the start, the column comes along it from the west)
  const tapeNow = (W, op, a) => { const m = tapeSend(W, op, a, 'host'); if (m && m.seq) stepTape(W); return (W.tape || []).find((e) => e.seq === (m && m.seq)); };
  L.push({ id: 'wozki-kolumna', map: 'zatoka', zg: ['Z319', 'Z310'], night: false, title: 'Kolumna wózków inwalidzkich jedzie chodnikiem',
    check: 'Z zachodu jedzie chodnikiem kolumna 8 ludzi na wózkach (polecenie MG „obj.spawn” na Taśmie): bardzo wolno, jeden za drugim w odstępie, '
      + 'objeżdżają latarnie i drzewa, na jezdnię zjeżdżają tylko na przejściu przy skrzyżowaniu (obniżony krawężnik). Strzel w powietrze (Ctrl) — '
      + 'stają i wygrażają pięściami (za wolni, żeby uciekać); wjedź w ostatniego autem — on leży, a wózek toczy się dalej sam.',
    setup: (W) => { stand(W, spot.x, spot.y, spot.h, { clear: 1 }); const P = me(W); P.inv.pistol = Math.max(P.inv.pistol || 0, 60); P.weapon = 'pistol';
      tapeNow(W, 'obj.spawn', { def: 'wozek', n: 8, x: 187, y: 119, tx: 214, ty: 130, ttl: 300 }); },
    ok: (W) => footOK(W) && W.peds.filter((p) => p.def && p.mode === 'obj').length === 8 && W.peds.some((p) => p.def && seen(W, p.x, p.y)) });
  L.push({ id: 'wozek-kara', map: 'zatoka', zg: ['Z318'], night: false, title: 'Kara MG: gracz zamieniony w inwalidę na wózku',
    check: 'Mistrz gry dał Ci karę „wózek” na 60 s (polecenie „player.form” na Taśmie): siedzisz na wózku, ruszasz jak bardzo wolne auto (strzałki — gaz, '
      + 'skręt; wstecz wolniej), z chodnika zjedziesz tylko na przejściu przy skrzyżowaniu, Enter przy aucie obok — „Na wózku nie wsiądziesz do auta.”. '
      + 'Na dole ekranu odlicza się czas kary; po nim wstajesz i przez 3 min MG nie da Ci następnej.',
    setup: (W) => { const f = stand(W, spot.x, spot.y, spot.h, { clear: 1.5 }), P = me(W), V = P.car;
      if (V) { Object.assign(V.st, { x: f.x - 0.6, y: 118.35, heading: 270, phi: 270, v: 0, delta: 0, yaw: 0, spin: 0, w: 0 }); V.lay = 0; V.air = null; }   // (your car at the kerb ahead)
      tapeNow(W, 'player.form', { dla: P.id, forma: 'wozek', ttl: 60, powod: 'mg' }); },
    ok: (W) => footOK(W) && !!me(W).form && me(W).form.f === 'wozek' });
  return L;
})(SCENY.kit));
