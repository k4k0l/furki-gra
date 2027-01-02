// @furki rank=2196 view
// furki — v285b (Z125 boty; D2924–D2929; PLAN-RAMY §3 pt 3: a feature's own scenes file): a bot of level 5 hunts you — it predicts the
// street (bot_ulica.js: the lead along your street, the cut-off, the wait at the street's exit, its car after yours along the streets);
// bot5-rakieta: a bot of level 5 sends a rocket round the corner into the wall by you (bot_rakieta.js botRakSplash, RAKPRZEW — D2932).
SCENY.push(...(({ me, stand, arm }) => {
  const L = [];
  const freeAt = (W) => { const M = botMapOf(W); return (x, y) => { const i = Math.floor(x / M.cell), j = Math.floor(y / M.cell), k = j * M.nx + i;
    return i > 0 && j > 0 && i < M.nx - 1 && j < M.ny - 1 && M.grid.charCodeAt(k) === 48; }; };
  const start = (W) => { const P = me(W), q = P.car ? P.car.st : P.foot; return [q.x, q.y]; };
  L.push({ id: 'bot5-poluje', map: 'zatoka', zg: ['Z125'], day: { h: 12 }, title: 'Bot poziomu 5 poluje na Ciebie i przewiduje ulicę',
    check: 'Dzik [BOT] (poziom 5, z pistoletem) stoi ~2,6 b od Ciebie, na Twoim ekranie: uciekaj chodnikiem wzdłuż ulicy i skręć za blok — bot nie biegnie tam, gdzie zniknąłeś, '
      + 'tylko na skos do punktu Twojej ulicy przed Tobą (odcina drogę), a przy skrzyżowaniu w kształcie T staje u wylotu ulicy z bronią w Twoją stronę. '
      + 'Strzelając, prowadzi Cię wzdłuż ulicy, nie przez ścianę, a autem jedzie za Twoim autem ulicami (z ?ulica=0 biegnie w ostatnie miejsce, gdzie Cię widział).',
    setup: (W) => { const [x, y] = start(W), free = freeAt(W); let sp = null;
      for (let k = 0; k < 3000 && !sp; k++) { const a = k * 2.399, d = 2 + (k % 100) * 0.6, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d;
        if ([0, 2, 4, 6, 8, 10].every((s) => free(px + s, py))) sp = [px, py]; }
      if (!sp) return; stand(W, sp[0], sp[1], 270, { clear: 1 }); arm(W, { pistol: 30 });
      const B = botSeat(W, 55, sp[0] + 2.6, sp[1], 270, 5, 'Dzik'), Q = W.players.find((P) => P.id === 55); if (Q) { Q.inv = { ...Q.inv, pistol: 60 }; Q.weapon = 'pistol'; }
      W.sceneBot = !!B; },   // v285b (D2934): 2.6 b, not 10 — at 10 b it was off its screen (5.9 × 4.4 b) and only roamed (render_node, 80 steps)
    ok: (W) => !!me(W).foot && !!W.sceneBot && (W.bots || []).some((b) => b.id === 55 && b.S.ch.lvl === 5) });
  L.push({ id: 'bot5-rakieta', map: 'zatoka', zg: ['Z125'], day: { h: 12 }, title: 'Bot poziomu 5 posyła rakietę zza rogu',   // v285b (D2932): RAKPRZEW
    check: 'Stoisz za rogiem budynku, a Dzik [BOT] (poziom 5, z wyrzutnią) po drugiej stronie Cię nie widzi, ale pamięta, gdzie jesteś — zaraz posyła rakietę w ścianę przy Tobie '
      + 'i wybuch sięga za róg (zabija do 0,8 b, przewraca do 2,2 b); z ?rakprzew=0 tylko czeka za rogiem.',
    setup: (W) => { const M = botMapOf(W), Wr = M.rules.weapons.rocket, [x, y] = start(W), free = freeAt(W); let sp = null;
      for (let k = 0; k < 6000 && !sp; k++) { const a = k * 2.399, d = 2 + (k % 150) * 0.4, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d; if (!free(px, py)) continue;
        for (let j = 0; j < 16 && !sp; j++) { const b = j * Math.PI / 8, r = 3.6, bx = px + Math.cos(b) * r, by = py + Math.sin(b) * r, h = Math.atan2(px - bx, py - by) / D2R;
          if (!free(bx, by) || botClearFixed(M, bx, by, px, py)) continue; const rb = botRakRay(M, bx, by, h, Wr), hx = bx + Math.sin(h * D2R) * rb, hy = by + Math.cos(h * D2R) * rb;
          const tall = (M.buckets[Math.floor(hy / M.bk) * M.bx + Math.floor(hx / M.bk)] || []).some((q) => M.hz && M.hz[q] > 0 && hx > M.rects[q][0] && hx < M.rects[q][2]
            && hy > M.rects[q][1] && hy < M.rects[q][3]);   // (a building's wall, not a tree)
          if (tall && rb >= 2.4 && Math.hypot(hx - px, hy - py) <= 1) sp = [px, py, bx, by, h]; } }   // (a thin wall between: its burst ≤ 1 b from you)
      if (!sp) return; stand(W, sp[0], sp[1], 0, { clear: 1 });
      const B = botSeat(W, 56, sp[2], sp[3], Math.round(sp[4] / 4) * 4, 5, 'Dzik'), Q = W.players.find((P) => P.id === 56), id = me(W).id;
      if (Q) { Q.inv = { ...Q.inv, rocket: 10 }; Q.weapon = 'rocket'; }
      if (B) { B.S.mem.foes[String(id)] = { x: sp[0], y: sp[1], vx: 0, vy: 0, c: W.cycle - 2, since: W.cycle - 100, turnC: -1e9, react: 0, z: 0, foot: true, dead: false, down: false };
        Object.assign(B.S, { mode: 'chase', modeC: W.cycle }); }
      W.sceneBot = !!B; },
    ok: (W) => !!me(W).foot && !!W.sceneBot && (W.bots || []).some((b) => b.id === 56 && b.S.ch.lvl === 5) });
  return L;
})(SCENY.kit));
