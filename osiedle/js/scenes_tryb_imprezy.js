// @furki rank=2054 view
// furki — the scenes of P1's rest (tryb_imprezy.js; zsz1, D742): each mode started from the tape as the host plays it, 6 s on.
SCENY.push(...(({ me }) => {
  const L = [], tape = (W, op, a) => { const m = tapeSend(W, op, a, 'host'); if (m && m.seq) stepTape(W); return (W.tape || []).find((e) => e.seq === (m && m.seq)); };
  const run = (W, n) => { for (let k = 0; k < n; k++) { tick(W, W.bots ? { players: { [W.players[0].id]: NOCTL, ...botControls(W) } } : NOCTL); if (W.bots) botsThink(W); W.sfx.length = 0; } };
  const go = (W, id) => { const R = TRYB.defs[id]; tape(W, 'tryb.start', { id, boty: R.gracze.boty, wariant: 0, gdzie: 0 }); run(W, 6 * 23); };
  const mode = (id, title, check) => L.push({ id: 'tryb-' + id, map: 'zatoka', zg: ['Z410'], night: false, title, check, setup: (W) => go(W, id),
    ok: (W) => !!me(W) && !!W.tryb && W.tryb.id === id });
  mode('derby', 'Tryb „Derby na parkingu Galerii”: taranuj rywali',
    'Ty i 3 boty w autach na parkingu Galerii Zatoka, obrzeże w pachołkach i czerwono-białej linii: każde mocne uderzenie w rywala to punkt dla tego, kto wjechał '
      + '(TARAN! +1), auta się nie palą. U góry zegar i tabela; menu Esc → TRYBY albo konsola /tryb derby.');
  mode('taksowki', 'Tryb „Wyścig taksówkarzy”: machający pasażerowie, kursy pod adres',
    'Wszyscy w taksówkach (kogut na dachu): na chodnikach machają pasażerowie z napisem TAXI! — podjedź, stań, wsiada; żółty krąg pod adresem — stań w nim: kurs na czas to 2 pkt. '
      + 'Kto pierwszy do pasażera, ten wiezie.');
  mode('kury', 'Tryb „Łapanie kur” na podwórku gospodarstwa',
    'Pieszo na podwórku gospodarstwa we wsi: dziesięć białych kur ucieka przed Tobą i botami, po krótkim biegu przystają — dotknij kurę, a jest Twoja (zapędź je w róg płotu). '
      + 'Wszystkie złapane albo 2 min — koniec i tabela.');
  return L;
})(SCENY.kit));
