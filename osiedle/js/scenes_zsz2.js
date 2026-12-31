// @furki rank=2059 view
// furki — the scenes of the branch zsz2 (RAMA-A pt 7: a feature's own scenes file) on the default board: the aquapark's slide on the beach
// (Z385, zjezdzalnia.js — you by its stairs, two kids on it), the glass of a rocket's blast at a block (Z363, szklo.js — a launcher in your hand,
// a window row already blown out, people walking under the next one) and the drivers round a body in the road (Z303-r O1, omijanie.js).
SCENY.push(...(({ me, stand, arm, clear }) => {
  const L = [], D2 = Math.PI / 180, free = (x, y, m = 0.3) => !inWater(x, y) && !FIXED.some((F) => x > F.x0 - m && x < F.x1 + m && y > F.y0 - m && y < F.y1 + m);
  const park = (W, x, y) => { const V = me(W).car; if (!V) return;   // (your car out of the scene's way)
    for (const [a, b] of [[x - 5, y], [x, y + 5], [x, y - 5], [x - 7, y + 3]]) if (free(a, b, 0.8)) { Object.assign(V.st, { x: a, y: b, v: 0 }); return; } };
  const onFoot = (W) => { const f = me(W).foot; return !!f && (f.roof || f.stair || free(f.x, f.y, 0)); };
  L.push({ id: 'aquapark-zjazd', map: 'zatoka', zg: ['Z385'], night: false, title: 'Zjeżdżalnia aquaparku nad zatoką: wejdź, zjedź, plusk',
    check: 'Obok Ciebie na plaży biało-niebieska wieża z napisem ZJEŻDŻALNIA, nad Tobą żółta rynna w łuku nad wodą: obejdź wieżę, wejdź w schody od lądu (od zachodu), '
      + 'na górze idź na wschód do rynny — zjeżdżasz coraz szybciej, wylatujesz z jej końca z pluskiem (piana, krople) do zatoki i wypływasz na plażę. '
      + 'Dwa dzieciaki już tam są (jeden na schodach, drugi w rynnie), inni czasem też zjeżdżają.',
    setup: (W) => { const Z = ZJ[0]; if (!Z) return; const b = Z.L.base, F = Z.F; stand(W, F.x1 + 1.8, F.y0 + 0.2, 270, { clear: 3 }); park(W, b.x - 3, b.y);   // (east of it: the chute in view)
      if (BRON.on) for (const [f, s] of [['schody', 0.9], ['jazda', 2.2]]) { const p = newPed(W, b.x - 0.4, b.y + 0.6, 'walk');   // (the kids' mode is M2's PEDMODE: ?bron=0 — none)
        Object.assign(p, { paceK: 'kid', picked: true, col: f === 'jazda' ? 'p4' : 'p2', mode: 'zjazd', zj: { Z: 0, f, s, v: 0.12, t: 0 } }); } },
    ok: (W) => ZJ.length > 0 && onFoot(W) && (!BRON.on || W.peds.filter((p) => p.zj).length >= 1) });
  const block = () => { const s = CITY.places.start;   // a block of 3+ storeys with windows near the start, its south wall on an open pavement
    const B = FIXED.filter((F) => F.kind === 'building' && (F.h || 1) >= 3 && F.x1 - F.x0 >= 4 && szkloSiatka(F) && free((F.x0 + F.x1) / 2, F.y0 - 3.2, 0.2)
      && free((F.x0 + F.x1) / 2 + 2, F.y0 - 0.6, 0.2) && free((F.x0 + F.x1) / 2 - 2, F.y0 - 0.6, 0.2));
    return B.sort((a, b) => Math.hypot((a.x0 + a.x1) / 2 - s.x, a.y0 - s.y) - Math.hypot((b.x0 + b.x1) / 2 - s.x, b.y0 - s.y))[0] || null; };
  L.push({ id: 'szklo-lawina', map: 'zatoka', zg: ['Z363'], night: false, title: 'Lawina szkła: rakieta przy bloku wybija okna',
    check: 'Po lewej rakieta już wybuchła przy ścianie bloku: okna w promieniu są czarnymi dziurami z zębami szkła, a odłamki sypią się migocząc na chodnik i tam leżą. '
      + 'Strzel z wyrzutni (F) w ścianę nad przechodniami po prawej — szkło spada na nich: trafiony pada i czołga się, krwawiąc, reszta ucieka (granat z drona robi to samo).',
    setup: (W) => { const F = block(); if (!F) return; const mx = (F.x0 + F.x1) / 2; stand(W, mx, F.y0 - 1.5, 0, { clear: 4 }); arm(W, { rocket: 6 }); park(W, mx, F.y0 - 3.2);
      clear(W, mx, F.y0 - 1, 5); blast(W, mx - 2.6, F.y0 - 0.7, WEAPON.rocket.splash, me(W), 0, WEAPON.rocket);   // (2.7 b from you: out of its knock-down)
      for (let k = 0; k < 4; k++) { const p = newPed(W, mx + 1.2 + k * 0.45, F.y0 - 0.7, 'walk'); Object.assign(p, { picked: true, h: 90, tx: mx + 6, ty: F.y0 - 0.7 }); } },
    ok: (W) => onFoot(W) && !!W.szklo && Object.keys(W.szklo.okna).length >= 4 && me(W).weapon === 'rocket' });
  const lane = (W) => { for (const V of W.veh) { const ai = V.ai;   // a car (no bike, no bus) on a straight
    if (!ai || ai.arc || V.t.bus || V.t.moto || V.t.L < 0.6 || !(V.st.v > 0.04) || Math.abs(ai.off || 0) > 0.02) continue;
    const J = junctionAhead(V.st.x, V.st.y, ai.d); if (J && Math.hypot(J.x - V.st.x, J.y - V.st.y) < 9) continue; const [lox, loy] = laneOff(ai.d, V.st.x, V.st.y, ai.lane);
    if (Math.abs(lox || loy) < 0.3) continue; const a = V.st.heading * D2, f = [Math.sin(a), Math.cos(a)], bx = V.st.x + f[0] * 5, by = V.st.y + f[1] * 5;
    if (!free(bx, by, 0.3)) continue; const pv = (x, y) => free(x, y, 0.2) && (typeof onPavement !== 'function' || onPavement(x, y));   // (you on its kerb's pavement)
    for (const side of [1, -1]) for (let d = 0.8; d <= 3; d += 0.1) { const px = bx + f[1] * d * side, py = by - f[0] * d * side; if (pv(px, py)) return { V, bx, by, px, py, f }; } }
    return null; };
  L.push({ id: 'omijanie-ciala', map: 'zatoka', zg: ['Z303'], night: false, title: 'Kierowcy objeżdżają ciało na jezdni',
    check: 'Na pasie przed Tobą leży ciało, nadjeżdżające auto zwalnia, odbija łukiem na bok tam, gdzie jest miejsce i nic nie jedzie z naprzeciwka, '
      + 'mija je i wraca na swój pas — nie po nim. '
      + 'Strzel albo wysadź coś obok: kierowca w panice już nie patrzy i jedzie po ciele.',
    // (setup: the town runs on until such a car comes, at most 600 steps)
    setup: (W) => { let S = null; for (let c = 0; c < 600 && !(c >= 40 && (S = lane(W))); c++) tick(W, {}); if (!S) return;
      stand(W, S.px, S.py, (Math.atan2(S.bx - S.px, S.by - S.py) / D2 + 360) % 360, { clear: 1 });
      W.peds = W.peds.filter((p) => Math.hypot(p.x - S.bx, p.y - S.by) > 3); W.bodies.push({ x: S.bx, y: S.by, h: 70, col: 'p3', kind: 'body', t0: W.cycle });
      W.splats.push({ x: S.bx, y: S.by, r: 0.18, col: 'rgba(150,18,16,0.85)' }); },
    ok: (W) => onFoot(W) && W.bodies.some((b) => b.kind === 'body') });
  return L;
})(SCENY.kit));
