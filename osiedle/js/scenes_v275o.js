// @furki rank=2085 view
// furki — v275o (Z124 ludzie, Z125 boty; D1990–D1992; PLAN-RAMY §3 pt 3: a feature's own scenes file): the fear wave (fala_strachu.js), the driver
// who leans out of his window in a queue (wychyl.js) and the bot that waits for you at the corner (bot_memory.js BOTPRZEW, bot_brain.js botPrzewWait).
SCENY.push(...(({ me, stand, arm }) => {
  const L = [];
  const spot = (W, x0, y0, need) => {   // a pavement point near (x0, y0) where every offset of `need` is free pavement too (the bots' walk grid)
    const M = botMapOf(W), free = (x, y) => { const i = Math.floor(x / M.cell), j = Math.floor(y / M.cell), k = j * M.nx + i;
      return i > 0 && j > 0 && i < M.nx - 1 && j < M.ny - 1 && M.grid.charCodeAt(k) === 48 && !M.bv.charCodeAt(k) && !M.bh.charCodeAt(k); };
    for (let k = 0; k < 6000; k++) { const a = k * 2.399, d = 2 + (k % 120) * 0.7, x = x0 + Math.cos(a) * d, y = y0 + Math.sin(a) * d;
      if (need.every(([dx, dy]) => free(x + dx, y + dy))) return [x, y]; } return [x0, y0]; };
  const start = (W) => { const P = me(W), q = P.car ? P.car.st : P.foot; return [q.x, q.y]; };
  const ROW = [2, 4, 5, 6, 7.5, 9, 10.5, 12, 13.2, 14.5];
  L.push({ id: 'fala-strachu', map: 'zatoka', zg: ['Z124'], day: { h: 12 }, title: 'Fala strachu: po strzale uciekają kolejni, jak domino',
    check: 'Strzel dwa razy w bok (F, F) przy rzędzie dziesięciu przechodniów: ci w zasięgu huku uciekają biegiem, a za nimi dalsi, którzy tylko widzą '
      + 'uciekających — fala idzie wzdłuż chodnika, ktoś krzyczy, po chwili wracają do swoich spraw. Jeden strzał — tylko najbliżsi odchodzą, jak dawniej.',
    setup: (W) => { const [x, y] = start(W), need = []; for (let s = -1; s <= 15; s += 0.5) need.push([s, 0], [s, 0.6], [s, -0.6]);
      const [sx, sy] = spot(W, x, y, need); stand(W, sx, sy, 270, { clear: 1 }); arm(W, { pistol: 10 });
      const ws = ROW.map((d) => newPed(W, sx + d, sy, 'idle')); ws.forEach((p) => Object.assign(p, { timer: 3000, h: 0 })); W.sceneFala = ws.length; },
    ok: (W) => !!me(W).foot && W.sceneFala >= 8 });
  L.push({ id: 'kierowca-wychyla', map: 'zatoka', zg: ['Z124'], day: { h: 12 }, title: 'Kierowca w korku wychyla się przez okno i wygraża',
    check: 'Stoisz na jezdni przed jadącym autem: kierowca staje, trąbi, a przy drugim klaksonie wychyla się przez okno — głowa i pięść za szybą, nad autem '
      + 'okrzyk („NO JEDŹ!”), w pasku raz „kierowca wychyla się przez okno i wygraża ci pięścią: …”. Emeryt rzadko się wychyla — wtedy poczekaj na następne auto.',
    setup: (W) => { for (let k = 0; k < 300; k++) { tick(W, { players: { [me(W).id]: NOCTL } }); W.sfx.length = 0; }   // (the town's cars and their drivers first)
      const V = W.veh.filter((U) => U.ai && U.ai.drv && !U.svc && !U.cop && !U.t.bus && !U.t.police && !U.t.moto && !U.t.boat && U !== me(W).car && U.ai.drv.arch !== 'retiree')
        .sort((a, b) => a.uid - b.uid)[0]; if (!V) return; const a = V.st.heading * D2R;
      stand(W, V.st.x + Math.sin(a) * (V.t.L / 2 + 1.2), V.st.y + Math.cos(a) * (V.t.L / 2 + 1.2), (V.st.heading + 180) % 360); W.sceneWychyl = V; },
    ok: (W) => !!me(W).foot && !!W.sceneWychyl && W.veh.includes(W.sceneWychyl) });
  L.push({ id: 'bot-za-rogiem', map: 'zatoka', zg: ['Z125'], day: { h: 12 }, title: 'Bot czeka za rogiem tam, gdzie zniknąłeś',
    check: 'Cichy [BOT] z pistoletem stoi kilka kroków od Ciebie: daj się zobaczyć i schowaj za róg bloku — nie wbiega za Tobą, tylko staje z bronią wycelowaną '
      + 'w miejsce, gdzie zniknąłeś. Wyjdź tym samym rogiem, a strzela prawie od razu; z drugiej strony bloku dłużej się zbiera.',
    setup: (W) => { const [x, y] = start(W), [sx, sy] = spot(W, x, y, [[0, 0], [6, 0], [3, 0]]); stand(W, sx, sy, 90, { clear: 1 }); arm(W, { pistol: 30 });
      const B = botSeat(W, 51, sx + 6, sy, 270, 3, 'Cichy'), Q = W.players.find((P) => P.id === 51); if (Q) { Q.inv = { ...Q.inv, pistol: 40 }; Q.weapon = 'pistol'; } W.sceneBot = !!B; },
    ok: (W) => !!me(W).foot && !!W.sceneBot && (W.bots || []).some((b) => b.id === 51) });
  return L;
})(SCENY.kit));
