// @furki rank=2053 view
// furki — the scene of P6 (flaszki.js; zsz1, D744): you on a roof by a bottle. The check runs in the core alone (scenes_test.js).
SCENY.push(...(({ stand }) => [{ id: 'flaszki', map: 'zatoka', zg: ['Z415'], night: false, title: 'Flaszki na dachach: wejdź po schodach przeciwpożarowych, zbierz',
  check: 'Stoisz na dachu bloku obok zielonej flaszki z etykietą (błyska): podejdź — „Flaszka na dachu, masz 1 z 12”, licznik FLASZKI po lewej; '
    + 'pozostałe leżą na innych dachach ze schodami przeciwpożarowymi (cała mapa M: ile zostało), za osiem odznaka „Dachowiec”.',
  setup: (W) => { const q = flaszSloty()[0], P = W.players[0]; if (!q) return; stand(W, q.x + 0.6, q.y, 270); Object.assign(P.foot, { roof: ROOFNET, z: 0 }); },
  ok: (W) => !!W.players[0].foot && !!W.players[0].foot.roof && flaszSloty().length >= 8 }])(SCENY.kit));
