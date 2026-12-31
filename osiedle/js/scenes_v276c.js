// @furki rank=2091 view
// furki — v276c (Z125 boty; D2111; PLAN-RAMY §3 pt 3: a feature's own scenes file): the bot that remembers where it used to see you (bot_trasa.js).
// (The rocket at where you come out, bot_rakieta.js, is off by default and has no scene yet — D2110.)
SCENY.push(...(({ me, stand, arm }) => {
  const L = [];
  const freeAt = (W) => { const M = botMapOf(W); return (x, y) => { const i = Math.floor(x / M.cell), j = Math.floor(y / M.cell), k = j * M.nx + i;
    return i > 0 && j > 0 && i < M.nx - 1 && j < M.ny - 1 && M.grid.charCodeAt(k) === 48; }; };
  const start = (W) => { const P = me(W), q = P.car ? P.car.st : P.foot; return [q.x, q.y]; };
  L.push({ id: 'bot-pamieta-trasy', map: 'zatoka', zg: ['Z125'], day: { h: 12 }, title: 'Bot pamięta, gdzie Cię widywał, i tam Cię szuka',
    check: 'Cichy [BOT] Cię widzi: ucieknij daleko (ponad 50 kroków, za bloki) i odczekaj — bot nie łazi losowo, tylko wraca biegiem tam, gdzie Cię widział, '
      + 'staje i się rozgląda, a w pasku mówi coś w rodzaju „Zawsze tu łazisz. Poczekam.”; wróć tam, to Cię znajdzie (?trasa=0: po zgubieniu łazi, gdzie popadnie).',
    setup: (W) => { const [x, y] = start(W), free = freeAt(W); let sp = null;
      for (let k = 0; k < 3000 && !sp; k++) { const a = k * 2.399, d = 2 + (k % 100) * 0.6, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d;
        if ([0, 1, 2, 3, 4, 5].every((s) => free(px + s, py))) sp = [px, py]; }
      if (!sp) return; stand(W, sp[0], sp[1], 90, { clear: 1 }); arm(W, { pistol: 30 });
      const B = botSeat(W, 53, sp[0] + 5, sp[1], 270, 2, 'Cichy'), Q = W.players.find((P) => P.id === 53); if (Q) { Q.inv = { ...Q.inv, pistol: 40 }; Q.weapon = 'pistol'; }
      W.sceneBot = !!B; },
    ok: (W) => !!me(W).foot && !!W.sceneBot && (W.bots || []).some((b) => b.id === 53) });
  return L;
})(SCENY.kit));
