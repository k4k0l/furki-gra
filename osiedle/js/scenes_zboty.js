// @furki rank=2081 view
// furki — zboty (Z125 boty, Z124 ludzie; D1411–D1415; PLAN-RAMY §3 pt 3: a feature's own scenes file): each set up by the game's own functions
// on a fresh world of „Miasto nad Zatoką” (bot_seat.js botsTo, pamiec_strzalu.js p.strz, collide.js explode).
SCENY.push(...(({ me, stand, arm }) => {
  const L = [];
  const spot = (W, x0, y0, need) => {   // a pavement point near (x0, y0) where every offset of `need` is free pavement too (the bots' walk grid)
    const M = botMapOf(W), free = (x, y) => { const i = Math.floor(x / M.cell), j = Math.floor(y / M.cell), k = j * M.nx + i;
      return i > 0 && j > 0 && i < M.nx - 1 && j < M.ny - 1 && M.grid.charCodeAt(k) === 48 && !M.bv.charCodeAt(k) && !M.bh.charCodeAt(k); };
    for (let k = 0; k < 3000; k++) { const a = k * 2.399, d = 2 + (k % 60) * 0.8, x = x0 + Math.cos(a) * d, y = y0 + Math.sin(a) * d;
      if (need.every(([dx, dy]) => free(x + dx, y + dy))) return [x, y]; } return [x0, y0]; };
  const start = (W) => { const P = me(W), q = P.car ? P.car.st : P.foot; return [q.x, q.y]; };
  L.push({ id: 'boty-poluja', map: 'zatoka', zg: ['Z125'], day: { h: 12 }, title: 'Boty polują: szukają Cię po minimapie, przyjeżdżają autem, gadają',
    check: 'Dwa boty (Dzik i Babcia, poziom 3) startują niedaleko — odejdź albo odjedź daleko, a ich czerwone kropki na minimapie ruszą za Twoją: biegiem '
      + 'albo porwanym autem ulicami. Gdy Cię zobaczą, strzelają, a w pasku wiadomości rzucają docinki („Dzik [BOT]: …”), także gdy zabijesz któregoś.',
    setup: (W) => { const [x, y] = start(W), [sx, sy] = spot(W, x, y, [[0, 0]]); stand(W, sx, sy, 0, { clear: 1 }); arm(W, { pistol: 30 }); botsTo(W, 0); botsTo(W, 2, 3); },
    ok: (W) => (W.bots || []).length === 2 && !!me(W).foot });
  L.push({ id: 'swiadek-strzalu', map: 'zatoka', zg: ['Z124'], day: { h: 12 }, title: 'Przechodzień pamięta, kto strzelał',
    check: 'Przechodzień 4 kroki przed Tobą widział przed chwilą, jak strzelałeś: podejdź do niego (broń możesz schować), a krzyknie i ucieknie, w pasku '
      + '„przechodzień cię poznał: …”. Strzel raz w bok przy kimś innym, odejdź i wróć do niego po kilku sekundach — to samo; kto nie widział, nic nie robi.',
    setup: (W) => { const [x, y] = start(W), [sx, sy] = spot(W, x, y, [[0, 0], [4, 0], [2, 0], [4, 1]]); stand(W, sx, sy, 90, { clear: 1 }); arm(W, { pistol: 10 });
      const p = W.peds.find((q) => !q.dog && !q.role && !q.cop && !q.scoot && q.mode !== 'dead' && q.mode !== 'gone');
      if (p) { Object.assign(p, { x: sx + 4, y: sy, h: 270, mode: 'idle', timer: 2000 });
        p.strz = { id: me(W).id, c: W.cycle - PAMS.quiet - 10, told: false }; W.sceneWit = p; } },
    ok: (W) => !!me(W).foot && !!W.sceneWit && pamsZna(W, W.sceneWit, me(W).id) });
  L.push({ id: 'gapie-telefony', map: 'zatoka', zg: ['Z124'], day: { h: 12 }, title: 'Gapie nagrywają wrak telefonami',
    check: 'Obok Ciebie płonie wrak, wokół stają przechodnie. Po kilku sekundach część z nich gapi się z telefonem w ręku — jasny ekranik nad głową, '
      + 'co jakiś czas błysk flesza — a w pasku raz: „gapie nagrywają wrak telefonami …”.',
    setup: (W) => { const [x, y] = start(W), need = [[0, 0], [-3, 0]]; for (let k = 0; k < 6; k++) need.push([3 + (k % 3) * 0.6, -1.5 + Math.floor(k / 3) * 3]);
      const [sx, sy] = spot(W, x, y, need), V = W.veh.find((U) => U.ai && !U.t.bus && !U.t.boat && !U.t.police && !U.cop && U !== me(W).car);
      stand(W, sx - 3, sy, 90, { clear: 1 }); if (!V) return; Object.assign(V.st, { x: sx, y: sy, v: 0 }); V.ai = null; explode(W, V, 'shot', null);
      const ws = W.peds.filter((p) => p.mode === 'walk' && !p.dog && !p.role && !p.scoot && !p.cop).slice(0, 6);
      ws.forEach((p, k) => Object.assign(p, { x: sx + need[k + 2][0], y: sy + need[k + 2][1] })); W.sceneWreck = V; },
    ok: (W) => !!me(W).foot && !!W.sceneWreck && W.sceneWreck.state === 'wreck' });
  L.push({ id: 'zboty2-deathmatch', map: 'zatoka', zg: ['Z125'], day: { h: 12 }, title: 'Deathmatch w kwartale: Ty i 3 boty, do 10 fragów',
    check: 'Start → TRYBY → DEATHMATCH W KWARTALE (tu już ruszył): Ty i trzy boty pieszo w zamkniętym kwartale, każdy z pistoletem, skrzynki z bronią '
      + 'na chodnikach, u góry zegar i tabela fragów. Zabity bot to +1 w tabeli, Ty po śmierci wracasz do kwartału, a kto pierwszy ma 10, wygrywa.',
    setup: (W) => { if (typeof czatOn === 'function') czatOn(); const m = tapeSend(W, 'tryb.start', { id: 'deathmatch', boty: 0, wariant: 0, gdzie: 0, pelne: 1, poziom: 3 }, 'host');
      if (m && m.seq) stepTape(W); for (let k = 0; k < 4 * 23; k++) { tick(W, { players: { [me(W).id]: NOCTL, ...botControls(W) } }); botsThink(W); W.sfx.length = 0; } },
    ok: (W) => !!W.tryb && W.tryb.id === 'deathmatch' && W.tryb.bots.length === 3 });   // (zboty2, D1493)
  return L;
})(SCENY.kit));
