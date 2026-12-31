// @furki rank=2036 view
// furki — Z311 „Trybuna” (ztrybuna, D420): the scene of the stand (PLAN-RAMY §3 pt 3: a feature's own scenes file). „trybuna”: the network
// page with a room of two bots on it (multiplayer/town.html?trybuna=demo) — you watch with no car: the board, the tape (rain, a truce, sun),
// the camera behind either bot or free, then „Zapisz mecz” and the record played back. The real room: „Oglądaj” on the network page.
SCENY.push(...(({ me, drive }) => {
  const spot = (W) => drive(W, CITY.X.srod, CITY.Y.mk + 3, 'N'), carOK = (W) => { const P = me(W); return !P.foot && !!P.car && W.veh.includes(P.car); };
  const go = () => { if (typeof location !== 'object' || !location || typeof document === 'undefined' || !/[?&]scena=trybuna\b/.test(location.search)) return;
    location.href = '../multiplayer/town.html?map=zatoka&trybuna=demo'; };   // (the scene's page moves to the network page; the headless test stays here)
  return [{ id: 'trybuna', map: 'zatoka', zg: ['Z311'], night: false, title: 'Trybuna: oglądasz pokój dwóch botów bez auta — tabela, Taśma, kamera, zapis meczu',
    check: 'Strona sieciowa sama otwiera pokój z dwoma botami: pod obrazem panel TRYBUNA (tabela: punkty, zabici, kasa, hp, gwiazdki, broń; Taśma: po 5 s '
      + 'deszcz, po 25 s rozejm, po 50 s słońce), na obrazie „TRYBUNA · oglądasz: …”. 1 i 2 — kamera za botem (albo klik w wiersz), 0 — wolna kamera '
      + '(strzałki), Z — plik zapisu; „Wczytaj zapis meczu” odtwarza go bez sieci i na końcu mówi, że ślad zgadza się z gospodarzem. '
      + 'Prawdziwy pokój: na stronie sieciowej „Oglądaj” i link albo kod od gospodarza.',
    setup: (W) => { spot(W); go(); }, ok: carOK }];
})(SCENY.kit));
