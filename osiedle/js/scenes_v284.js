// @furki rank=2105 view
// furki — v284 (D2880–D2885; PLAN-RAMY §3 pt 3: a feature's own scenes file): leftovers of the night of 31.12 — the pavement runner who slides
// round a tree (osl_obejscie.js), a newcomer's first 45 s without a star (start_lagodny.js), the police car's job: on duty no arrest for the
// passers-by of the chase, the thief who tires (zawody.js SLUZBA, ZAWZAD). On „Miasto nad Zatoką”, by your start.
SCENY.push(...(({ me, stand, arm, drive }) => {
  const L = [], near = (W) => { const P = me(W), q = P.car ? P.car.st : P.foot; return [q.x, q.y]; };
  const free = (x, y, m) => !inWater(x, y) && !FIXED.some((F) => x > F.x0 - m && x < F.x1 + m && y > F.y0 - m && y < F.y1 + m);
  const ped = (W, x, y, h) => { const p = newPed(W, x, y, 'idle'); return p ? Object.assign(p, { timer: 3000, h }) : null; };
  function treeOnRing(W) {   // the nearest tree standing on a block's ring (the pavement's middle line), 2.5 b of it free before it → { l, e, t, at, F }
    const [x0, y0] = near(W), Ls = LOTS.slice().sort((a, b) => Math.hypot((a.x0 + a.x1) / 2 - x0, (a.y0 + a.y1) / 2 - y0) - Math.hypot((b.x0 + b.x1) / 2 - x0, (b.y0 + b.y1) / 2 - y0));
    for (const l of Ls.slice(0, 60)) { const rg = ringOf(l);
      for (let e = 0; e < rg.length; e++) { const a = rg[e], b = rg[(e + 1) % rg.length], n = Math.hypot(b[0] - a[0], b[1] - a[1]); if (n < 5) continue;
        const t = [(b[0] - a[0]) / n, (b[1] - a[1]) / n];
        for (const F of fixedNear(Math.min(a[0], b[0]) - 0.3, Math.min(a[1], b[1]) - 0.3, Math.max(a[0], b[0]) + 0.3, Math.max(a[1], b[1]) + 0.3)) { if (F.kind !== 'tree') continue;
          const cx = (F.x0 + F.x1) / 2, cy = (F.y0 + F.y1) / 2, s = (cx - a[0]) * t[0] + (cy - a[1]) * t[1], off = Math.abs((cx - a[0]) * t[1] - (cy - a[1]) * t[0]);
          if (off > 0.12 || s < 3 || s > n - 1) continue; const at = [a[0] + t[0] * (s - 1.4), a[1] + t[1] * (s - 1.4)];
          if (![0.4, 1.4, 2.4].every((u) => free(a[0] + t[0] * (s - 0.3 - u), a[1] + t[1] * (s - 0.3 - u), 0.12))) continue;
          return { l, e, t, at, F, ci: (e + 1) % rg.length }; } } }
    return null; }
  L.push({ id: 'obejscie-drzewo', map: 'zatoka', zg: ['Z124'], day: { h: 12 }, title: 'Uciekający chodnikiem obiega drzewo, zamiast w nie biec',
    check: 'Przechodzień w panice biegnie chodnikiem do rogu, a na środku chodnika stoi drzewo: kilka kroków przed nim skręca bokiem (od strony domów), '
      + 'obiega pień i biegnie dalej do rogu — nie drepcze w miejscu przed drzewem. Z ?obejscie=0 staje przed pniem i przebiera nogami, aż panika minie (jak w 1.0).',
    setup: (W) => { const R = treeOnRing(W); if (!R) return; const [x, y] = R.at, h = Math.atan2(R.t[0], R.t[1]) / D2R;
      stand(W, x - R.t[0] * 3.5 + R.t[1] * 0.9, y - R.t[1] * 3.5 - R.t[0] * 0.9, h, { clear: 1 }); const p = ped(W, x, y, h); if (!p) return;
      request(W, p, 'panic'); p.from = [x - R.t[0] * 3, y - R.t[1] * 3]; p.timer = 400; p.mate = null; p.look = null;
      p.osl = { k: 'chodnik', l: R.l, ci: R.ci, dir: 1, f: p.from, c: W.cycle }; W.sceneObch = p; },
    ok: (W) => !!W.sceneObch && W.peds.includes(W.sceneObch) && W.sceneObch.mode === 'panic' });
  L.push({ id: 'gwiazdka-nowicjusz', map: 'zatoka', zg: ['Z508'], day: { h: 12 }, title: 'Nowicjusz: pierwsza gwiazdka nie od razu (45 s)',
    check: 'Stoisz z pistoletem przy trzech przechodniach z zegarem nowicjusza (jak w pierwszej grze): zastrzel kogoś — w pasku „ktoś dzwoni na policję — radiowóz '
      + 'będzie za chwilę”, a gwiazdka zapala się dopiero 45 s od startu scenki (pobity policjant albo strzał w radiowóz — od razu). Z ?lagodny_start=0 gwiazdka przy pierwszym telefonie świadka, jak w 1.0.',
    setup: (W) => { const [x, y] = near(W); stand(W, x, y, 90, { clear: 2 }); arm(W, { pistol: 10 }); const P = me(W), f = P.foot;
      for (const k of [0, 1, 2]) ped(W, f.x + 1.6 + k * 0.6, f.y + 0.4 * (k - 1), 270); lagsArm(W, P); },
    ok: (W) => !!me(W).foot && (me(W).lagsEnd || 0) > W.cycle });
  const duty = (W) => { const S = CITY.places.start; drive(W, S.x, S.y, 'N'); return forceZaw(W, 'policja', me(W)); };
  L.push({ id: 'sluzba-radiowoz', map: 'zatoka', zg: ['Z370'], night: false, title: 'Na służbie: potrącony w pościgu to potrącenie z pensji, nie areszt',
    check: 'Jesteś na służbie (zadanie policji), przed maską dwóch przechodniów: przejedź ich — bez gwiazdek i radiowozów kolegów, w pasku „dyspozytor: potrącony '
      + 'przechodzień na służbie — −25 zł z wypłaty”, zapłata zadania maleje (po pobiciu policjanta albo zejściu ze służby — jak zawsze). Z ?sluzba=0 potrącenie daje gwiazdki jak w 1.0.',
    setup: (W) => { const o = duty(W), V = me(W).car; if (!o || !V) return; const a = V.st.heading * D2R, f = [Math.sin(a), Math.cos(a)];
      for (const k of [3, 4.2]) ped(W, V.st.x + f[0] * k, V.st.y + f[1] * k, V.st.heading + 90); },
    ok: (W) => { const P = me(W); return !P.foot && !!jobDuty(W, P); } });
  L.push({ id: 'zadyszka-zlodziej', map: 'zatoka', zg: ['Z370'], night: false, title: 'Złodziej z zadania policji łapie zadyszkę',
    check: 'Złodziej ucieka przed Twoim wozem od dobrej chwili: za ok. 2 s staje zgięty wpół na prawie 3 s (w pasku „złodziej łapie zadyszkę — stanął, dogoń go teraz!”), '
      + 'potem co ok. 9 s — dojedź powoli i stań przy nim, kajdanki. Z ?zadyszka=0 biegnie bez przerwy, jak w 1.0.',
    setup: (W) => { const o = duty(W), V = me(W).car; if (!o || !V) return;
      let at = null; for (let k = 0; k < 24 && !at; k++) { const a = k * Math.PI / 12, x = V.st.x + Math.cos(a) * 7, y = V.st.y + Math.sin(a) * 7; if (free(x, y, 0.3)) at = [x, y]; }
      const q = at && newPed(W, at[0], at[1], 'walk'); if (!q) return;   // (a passer-by 7 b off — the town's walkers come with its first steps)
      if (o.czeka) zawCalled(W, o, zawDef(o), V, { id: 0, kind: 'sprawca', x: q.x, y: q.y, ped: q, gen: 1 });   // (the dispatcher's call now: he is pointed out — zawGen's call)
      const p = zawSpr(W, o); if (!p) return;
      o.etap = 1; o.run = ZAWZAD.tire - 46; request(W, p, 'panic'); p.from = [V.st.x, V.st.y]; p.timer = REACT2.panicT; W.sceneZad = o; },
    ok: (W) => !!W.sceneZad && !!zawSpr(W, W.sceneZad) && !me(W).foot });
  return L;
})(SCENY.kit));
