// @furki rank=2086 view
// furki — v276b (Z124 ludzie; D2100–D2101; PLAN-RAMY §3 pt 3: a feature's own scenes file): people in panic hide in a gateway or behind a car,
// and run along the pavement instead of over the street (oslona.js). The sites as z124_oslona_test.js finds them, the first that fits by your start.
SCENY.push(...(({ me, stand, arm }) => {
  const L = [], ok = (x, y) => !fixedNear(x, y, x, y).some((F) => F.kind !== 'tree' && x > F.x0 - 0.1 && x < F.x1 + 0.1 && y > F.y0 - 0.1 && y < F.y1 + 0.1)
    && !inWater(x, y) && !krawezNa(x, y);
  const near = (W) => { const P = me(W), q = P.car ? P.car.st : P.foot; return [q.x, q.y]; };
  const idle = (W, pts) => pts.map(([x, y]) => newPed(W, x, y, 'idle')).filter(Boolean).map((p) => Object.assign(p, { timer: 3000, h: 0 }));
  L.push({ id: 'oslona-brama', map: 'zatoka', zg: ['Z124'], day: { h: 12 }, title: 'Po strzałach ludzie chowają się w bramie',
    check: 'Strzel dwa razy wzdłuż ulicy (F, F): z czterech przechodniów przy drzwiach kamienicy część biegnie do bramy (drzwi klatki) i kuca w niej przodem '
      + 'do ściany, reszta ucieka chodnikiem, a w pasku raz „ludzie chowają się przed strzałami: …”. Po kilku–kilkunastu sekundach ciszy wstają i wracają do '
      + 'swoich spraw; kto stał tuż przy Tobie, najpierw ucieka prosto, a z ?oslona=0 wszyscy biegną prosto jak dawniej.',
    setup: (W) => { const [x0, y0] = near(W), Fs = FIXED.filter((F) => F.kind === 'building' && oslDoors(F).length)
      .sort((a, b) => Math.hypot((a.x0 + a.x1) / 2 - x0, (a.y0 + a.y1) / 2 - y0) - Math.hypot((b.x0 + b.x1) / 2 - x0, (b.y0 + b.y1) / 2 - y0));
      for (const F of Fs.slice(0, 60)) for (const D of oslDoors(F)) for (const s of [1, -1]) { const t = [-D.ny * s, D.nx * s], at = (u, o) => [D.x + t[0] * u + D.nx * o, D.y + t[1] * u + D.ny * o];
        const T = at(4.5, 0.6), pts = [-1.2, -0.4, 0.4, 1.2].map((u) => at(u, 0.45)); if (!ok(...T) || !pts.every((p) => ok(...p))) continue;
        stand(W, T[0], T[1], Math.atan2(t[0], t[1]) / D2R, { clear: 1 }); arm(W, { pistol: 10 }); W.sceneOsl = idle(W, pts).length; return; } },
    ok: (W) => !!me(W).foot && W.sceneOsl >= 3 });
  L.push({ id: 'oslona-auto', map: 'zatoka', zg: ['Z124'], day: { h: 12 }, title: 'Po strzałach ludzie kucają za zaparkowanym autem',
    check: 'Stoisz na jezdni za autem stojącym przy krawężniku, za nim na chodniku czterech przechodniów — strzel dwa razy (F, F): dwóch kuca za autem po jego '
      + 'drugiej stronie, reszta ucieka chodnikiem albo do bramy. Odjedź tym autem albo je podpal, a ci za nim zrywają się i uciekają.',
    setup: (W) => { const [x0, y0] = near(W), P = me(W), V = W.veh.filter((U) => U !== P.car && !U.t.boat && !U.t.moto && !U.t.bus && U.t.L >= 0.8 && U.t.L <= 1.4)
      .sort((a, b) => a.uid - b.uid)[0]; if (!V) return; const hw = V.t.W / 2;
      const Ls = LOTS.slice().sort((a, b) => Math.hypot((a.x0 + a.x1) / 2 - x0, (a.y0 + a.y1) / 2 - y0) - Math.hypot((b.x0 + b.x1) / 2 - x0, (b.y0 + b.y1) / 2 - y0));
      for (const l of Ls.slice(0, 80)) { const rg = ringOf(l), cx = (l.x0 + l.x1) / 2, cy = (l.y0 + l.y1) / 2;
        for (let e = 0; e < rg.length; e++) { const a = rg[e], b = rg[(e + 1) % rg.length], n = Math.hypot(b[0] - a[0], b[1] - a[1]); if (n < 6) continue;
          const t = [(b[0] - a[0]) / n, (b[1] - a[1]) / n], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; let o = [t[1], -t[0]];
          if (o[0] * (m[0] - cx) + o[1] * (m[1] - cy) < 0) o = [-o[0], -o[1]];   // (outward, to the street)
          const C = [m[0] + o[0] * (0.42 + hw), m[1] + o[1] * (0.42 + hw)], T = [C[0] + o[0] * (hw + 2.2) + t[0], C[1] + o[1] * (hw + 2.2) + t[1]];
          const pts = [-1.2, -0.4, 0.4, 1.2].map((u) => [m[0] + t[0] * u, m[1] + t[1] * u]);
          if (!krawezNa(...C) || !krawezNa(...T) || !pts.every((p) => ok(...p))) continue;
          Object.assign(V.st, { x: C[0], y: C[1], heading: Math.atan2(t[0], t[1]) / D2R, phi: Math.atan2(t[0], t[1]) / D2R, v: 0, delta: 0, yaw: 0, spin: 0, w: 0 }); V.ai = null;
          stand(W, T[0], T[1], Math.atan2(t[0], t[1]) / D2R, { clear: 0.6 }); arm(W, { pistol: 10 }); W.sceneOsl = idle(W, pts).length; W.sceneOslV = V; return; } } },
    ok: (W) => !!me(W).foot && W.sceneOsl >= 3 && !!W.sceneOslV });
  return L;
})(SCENY.kit));
