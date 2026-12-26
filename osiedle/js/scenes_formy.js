// @furki rank=2016 view
// furki — Z318 MG5 (zmg5, D441): the zombie from the tape, as the game master plays it.
SCENY.push(...(({ me, stand, footOK }) => {
  const L = [], spot = { x: 194, y: 119.68, h: 270 };
  const tapeNow = (W, op, a) => { const m = tapeSend(W, op, a, 'host'); if (m && m.seq) stepTape(W); };
  L.push({ id: 'kara-zombie', map: 'zatoka', zg: ['Z318'], night: true, title: 'Kara MG: gracz zamieniony w zombie gryzie ludzików',
    check: 'Mistrz gry zrobił z Ciebie zombie na 90 s (polecenie „player.form” na Taśmie): zielony, z czaszką nad głową, człapiesz wolniej niż chód, '
      + 'broń nie strzela, do auta nie wsiądziesz, a policja już Cię szuka. Wejdź w przechodnia — gryziesz: pada we krwi (bez punktów), reszta się rozchodzi; '
      + 'na dole czas kary, śmierć i areszt ją kończą, potem 3 min ochrony, a na mapie M — linia legendy kar.',
    setup: (W) => { stand(W, spot.x, spot.y, spot.h, { clear: 1.5 }); tapeNow(W, 'player.form', { dla: me(W).id, forma: 'zombie', ttl: 90, powod: 'mg' }); },
    ok: (W) => footOK(W) && !!me(W).form && me(W).form.f === 'zombie' });
  return L;
})(SCENY.kit));
