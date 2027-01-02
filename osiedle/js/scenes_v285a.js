// @furki rank=2195 view
// furki — v285a (Z124 ludzie, AI-P4/AI-P5; D2900–D2904; PLAN-RAMY §3 pt 3: a feature's own scenes file): the stop by your start with its bench,
// the market's kiosk and its queue, a phone booth in use (oferta.js), an uneasy district after a shootout (niepokoj.js).
SCENY.push(...(({ me, stand, arm }) => {
  const L = [], free = (x, y) => !fixedNear(x, y, x, y).some((F) => F.kind !== 'tree' && x > F.x0 - 0.1 && x < F.x1 + 0.1 && y > F.y0 - 0.1 && y < F.y1 + 0.1)
    && !inWater(x, y) && !krawezNa(x, y);
  const near = (W) => { const P = me(W), q = P.car ? P.car.st : P.foot; return [q.x, q.y]; };
  const spotOf = (W, k) => { const [x0, y0] = near(W); return ofSpots().filter((s) => s.k === k).sort((a, b) => Math.hypot(a.x - x0, a.y - y0) - Math.hypot(b.x - x0, b.y - y0))[0] || null; };
  function standBy(W, s, back) {   // you on the pavement about back b from a spot, facing it (the nearest clear point of a ring round it, the queue's line first)
    for (const d of [back, back - 0.4, back + 0.4, back - 0.8, back + 0.8]) for (let a = 0; a < 360; a += 30) { const r = a * D2R, ux = s.nx * Math.cos(r) - s.ny * Math.sin(r),
      uy = s.ny * Math.cos(r) + s.nx * Math.sin(r), x = s.x + ux * d, y = s.y + uy * d;
      if (d > 0.5 && free(x, y)) { stand(W, x, y, Math.atan2(s.x - x, s.y - y) / D2R, { clear: 0.3 }); return true; } }
    return false; }
  function queue(W, s, n, t) {   // n people at the spot's window and behind it, t steps for the first
    for (const p of W.peds) if (p.of && p.of.i === s.i) { p.of = null; reroute(p); }   // (whoever was there already: off on his walk)
    const out = []; for (let q = 0; q < n; q++) { const [x, y] = ofSlot(s, q), p = newPed(W, x, y, 'oferta'); if (!p) break;
      p.of = { i: s.i, q, t: q ? 120 : t, at: false, go: 0, wait: 0, co: OFERTAROWS[s.k].co[q % OFERTAROWS[s.k].co.length] }; out.push(p); }
    return out; }
  L.push({ id: 'przystanek-lawka', map: 'zatoka', zg: ['Z124'], day: { h: 12 }, title: 'Przystanek z ławką pod wiatą i autobus',
    check: 'Przy przystanku z wiatą (z ?przystanki=1 to nowy „Nadmorze, Hotelowa” tuż przy starcie) czeka czterech ludzi: dwóch najdłużej czekających siedzi '
      + 'na ławce, reszta stoi, a autobus z ruchu podjeżdża do zatoczki i ich zabiera. Z ?oferta=0 wszyscy stoją jak dawniej.',
    setup: (W) => { const [x0, y0] = near(W), s = (W.stops || []).find((q) => q.name === 'Nadmorze, Hotelowa')
      || (W.stops || []).filter((q) => !q.pks).sort((a, b) => Math.hypot(a.x - x0, a.y - y0) - Math.hypot(b.x - x0, b.y - y0))[0]; if (!s) return;   // (PRZYST off: the nearest with a shelter)
      for (const [d, t] of [[2.2, 0], [2.6, 0.6], [1.8, -0.8]]) { const x = s.x + s.nx * d + s.ny * t, y = s.y + s.ny * d + s.nx * t;
        if (free(x, y)) { stand(W, x, y, Math.atan2(-s.nx, -s.ny) / D2R, { clear: 0.3 }); break; } }
      for (let k = 0; k < 4; k++) { const p = newPed(W, s.px + s.ny * (k - 1.5) * 0.3, s.py + s.nx * (k - 1.5) * 0.3, 'busWait'); if (!p) break; p.stop = s.id; p.waitT = 900 - k * 200; }
      W.sceneOfStop = s.id; },
    ok: (W) => W.sceneOfStop != null && W.peds.filter((p) => p.mode === 'busWait' && p.stop === W.sceneOfStop).length >= 3 });
  L.push({ id: 'kiosk-kolejka', map: 'zatoka', zg: ['Z124'], day: { h: 12 }, title: 'Kolejka do kiosku na rynku',
    check: 'Przy okienku kiosku na rynku ktoś kupuje (pod koniec ma w ręce gazetę, fajki, zdrapkę albo bilet), za nim dwie osoby przesuwają się, gdy odejdzie, '
      + 'a potem przechodnie podchodzą sami. Strzel (F) — kolejka się rozbiega.',
    setup: (W) => { const s = spotOf(W, 'kiosk'); if (!s || !standBy(W, s, 2.2)) return; arm(W, { pistol: 10 }); W.sceneOf = queue(W, s, 3, 90).length; },
    ok: (W) => !!me(W).foot && W.sceneOf >= 2 });
  L.push({ id: 'budka-telefon', map: 'zatoka', zg: ['Z124'], day: { h: 12 }, title: 'Ktoś dzwoni z budki telefonicznej',
    check: 'Przy budce telefonicznej obok startu (Hotelowa Zachodnia) stoi ktoś ze słuchawką przy uchu; po kilkunastu sekundach odwiesza i idzie dalej, a drugi, '
      + 'który czekał za nim, podchodzi do aparatu. Poczekaj dłużej — przechodnie sami podchodzą zadzwonić.',
    setup: (W) => { const s = spotOf(W, 'budka'); if (!s || !standBy(W, s, 1.8)) return; W.sceneOf = queue(W, s, 2, 300).length; },
    ok: (W) => !!me(W).foot && W.sceneOf >= 1 });
  L.push({ id: 'niepokoj', map: 'zatoka', zg: ['Z124'], day: { h: 12 }, title: 'Niespokojna okolica po strzelaninie',
    check: 'Po strzelaninie w pasku „okolica jest niespokojna po przemocy …”: przechodnie idą szybciej, urywają rozmowy, część znika w bramach i klatkach, '
      + 'więc przez parę minut ulica jest pustsza (z ?ai=1 czerwone kwadraty niepokoju). Z ?niepokoj=0 okolica od razu wraca do normy.',
    setup: (W) => { const [x, y] = near(W); stand(W, x, y, 0, { clear: 0.3 }); arm(W, { pistol: 10 }); niepRaise(W, x, y, 1);
      for (const P of W.players) { P.niepWas = 0; P.niepTold = null; } W.sceneNiep = [x, y]; },
    ok: (W) => !!W.sceneNiep && niepAt(W, W.sceneNiep[0], W.sceneNiep[1]) >= NIEP.hot });
  L.push({ id: 'podworze-schron', map: 'zatoka', zg: ['Z124'], day: { h: 12 }, title: 'Ucieczka na podwórze kamienicy',   // v285a (D2908): podworze.js
    check: 'Strzel (F) przy bramie kamienicy na Starówce: pięciu przechodniów ucieka bramą na podwórze i kuca w środku pod ścianą obok bramy, gdzie z ulicy ich nie widać, '
      + 'a po chwili wychodzi. Z ?podworze=0 kucają we wnękach bram albo uciekają chodnikiem.',
    setup: (W) => { const S = typeof podwSchrony === 'function' ? podwSchrony().find((q) => q.k === 'podworze') : null; if (!S) return;
      const [mx, my] = S.mouth, sp = S.spot(0), u = Math.abs(sp[0] - mx) > Math.abs(sp[1] - my) ? [Math.sign(sp[0] - mx), 0] : [0, Math.sign(sp[1] - my)], t = [u[1], u[0]];
      stand(W, mx + t[0] * 6 - u[0] * 0.3, my + t[1] * 6 - u[1] * 0.3, Math.atan2(t[0], t[1]) / D2R, { clear: 0.3 }); arm(W, { pistol: 10 }); const out = [];
      for (let k = 0; k < 5; k++) { const p = newPed(W, mx + t[0] * ((k - 2) * 0.6 + 1.5) - u[0] * 0.25, my + t[1] * ((k - 2) * 0.6 + 1.5) - u[1] * 0.25, 'idle');   // (as scenes_v276b.js)
        if (p) out.push(Object.assign(p, { timer: 3000, h: 0 })); }
      W.sceneOf = out.length; },
    ok: (W) => !!me(W).foot && W.sceneOf >= 3 });
  L.push({ id: 'kierowcy-otoczenie', map: 'zatoka', zg: ['Z124'], day: { h: 12 }, title: 'Kierowcy zwalniają przy ciele, trąbią, uciekają od strzałów',   // v285a (D2910–D2912)
    check: 'Przy ciele i gapiach przy krawężniku auta zwalniają, żeby popatrzeć, a gdy wejdziesz na jezdnię, kierowca trąbi, zanim stanie. '
      + 'Po strzale (F) auta odjeżdżają szybciej, a jadące prosto na ciebie hamuje i zawraca (z ?otocz=0 jak dawniej).',
    setup: (W) => { const [x0, y0] = near(W), s = (W.stops || []).filter((q) => !q.pks).sort((a, b) => Math.hypot(a.x - x0, a.y - y0) - Math.hypot(b.x - x0, b.y - y0))[0]; if (!s) return;
      const ax = s.ny ? 1 : 0, ay = s.nx ? 1 : 0, bx = s.x + s.nx * 0.95 + ax * 3, by = s.y + s.ny * 0.95 + ay * 3;   // (along its street, 3 b on: the body at the kerb)
      stand(W, s.px - ax * 1.5, s.py - ay * 1.5, Math.atan2(ax, ay) / D2R, { clear: 0.3 }); arm(W, { pistol: 10 });
      W.bodies.push({ x: bx, y: by, h: 90, col: 'p2', kind: 'body', t0: W.cycle });
      for (let k = 0; k < 4; k++) { const p = newPed(W, bx + s.nx * (0.5 + 0.25 * (k % 2)) + ax * (k - 1.5) * 0.4, by + s.ny * (0.5 + 0.25 * (k % 2)) + ay * (k - 1.5) * 0.4, 'idle');
        if (p) Object.assign(p, { timer: 3000, h: Math.atan2(bx - p.x, by - p.y) / D2R }); }   // (gapie round the body)
      W.sceneOtocz = [bx, by]; },
    ok: (W) => !!W.sceneOtocz && !!me(W).foot });
  return L;
})(SCENY.kit));
