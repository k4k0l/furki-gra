// @furki rank=2101 view
// furki — v281l (Z514 parts 1, 2, 4; D2610–D2620; PLAN-RAMY §3 pt 3: a feature's own scenes file): the town's rare happenings at once — the
// drunk driver weaving by you (pijak.js), the gulls' raid on a walker by the beach and on you after you drive through their flock (mewy.js),
// the brother-in-law with his mates coming for you (zemsta.js, gang.js's row 'rodzina'). In the game each comes rarely, minutes apart.
SCENY.push(...(({ me, stand, arm }) => {
  const L = [], free = (x, y) => !inWater(x, y) && !fixedNear(x - 0.3, y - 0.3, x + 0.3, y + 0.3).some((F) => F.kind !== 'tree' && x > F.x0 - 0.3 && x < F.x1 + 0.3 && y > F.y0 - 0.3 && y < F.y1 + 0.3);
  const near = (W) => { const P = me(W), q = P.car ? P.car.st : P.foot; return [q.x, q.y]; };
  const beach = () => mewyStada().map((F, f) => ({ F, f })).find((o) => o.F.mewy === 1);
  L.push({ id: 'pijak-kierowca', map: 'zatoka', zg: ['Z514'], day: { h: 12 }, title: 'Pijany kierowca jedzie zygzakiem, za nim radiowóz',
    check: 'Stoisz na chodniku: auto obok rusza zygzakiem — wjeżdża na krawężniki, nie hamuje przed ludźmi, za nim radiowóz z kogutem, a w pasku ostrzeżenie o pijanym kierowcy, '
      + 'po chwili też słowo wujka. Po ok. 40 s zjeżdża albo policja go zatrzymuje („dmuchał w balonik”), a w grze dzieje się to samo samo z siebie co kilka minut.',
    setup: (W) => { const [x0, y0] = near(W), P = me(W), cand = () => W.veh.filter((V) => V.ai && pijFree(W, V) && !V.t.van && V.st.v > 0.05 && Math.hypot(V.st.x - x0, V.st.y - y0) < 16)
      .sort((a, b) => Math.hypot(a.st.x - x0, a.st.y - y0) - Math.hypot(b.st.x - x0, b.st.y - y0));
      const zaw = (V, f) => W.veh.some((U) => { if (U === V) return false; const rx = U.st.x - V.st.x, ry = U.st.y - V.st.y, al = rx * f[0] + ry * f[1];
        return al > 0 && al < 6 && Math.abs(rx * f[1] - ry * f[0]) < 1.2; });   // (nothing right in front of it: a bus at its stop held the drunk up)
      const go = () => { for (const V of cand().slice(0, 12)) { const a = V.st.heading * D2R, f = [Math.sin(a), Math.cos(a)], s = [f[1], -f[0]]; if (zaw(V, f)) continue;
        for (const side of [1, -1]) { const x = V.st.x + f[0] * 4.5 + s[0] * side * 2.6, y = V.st.y + f[1] * 4.5 + s[1] * side * 2.6; if (!free(x, y) || krawezNa(x, y)) continue;
          stand(W, x, y, (V.st.heading + 180) % 360, { clear: 0.6 }); if (pijakStart(W, P.id)) return false; const C = W.pijak.cur;
          if (!C.goni) pijGoni(W, W.veh.find((U) => U.uid === C.uid), C); W.scenePij = C.n; return true; } } return false; };
      for (let c = 0; c < 2400; c++) { if (c % 12 === 0 && go()) return; tick(W, NOCTL); W.sfx.length = 0; } },   // (a fresh town has hardly any traffic: it comes in)
    ok: (W) => !!me(W).foot && !!(W.pijak && W.pijak.cur && W.pijak.cur.st === 'on' && W.scenePij) });
  L.push({ id: 'mewy-nalot', map: 'zatoka', zg: ['Z514'], day: { h: 12 }, title: 'Mewy na plaży rzucają się na przechodnia',
    check: 'Przy stadzie mew na plaży stoi dwóch przechodniów: mewy krążą nad jednym i dziobią go po kolei, on ucieka z krzykiem, słychać skrzeczenie, po chwili słowo wujka. '
      + 'Po ok. 12 s mewy odlatują; w grze takie naloty zdarzają się same, gdy kręcisz się przy plaży.',
    setup: (W) => { const o = beach(); if (!o) return; const { F, f } = o, P = me(W); for (const [dx, dy] of [[-3.5, 0], [3.5, 0], [0, -3.2], [0, 3.2]]) { if (!free(F.x + dx, F.y + dy)) continue;
      stand(W, F.x + dx, F.y + dy, Math.atan2(-dx, -dy) / D2R, { clear: 0.6 }); break; }
      const ps = [[1.2, 0.6], [-1, -0.8]].map(([dx, dy]) => newPed(W, F.x + dx, F.y + dy, 'idle')).filter(Boolean); for (const p of ps) { p.timer = 3000; p.h = 0; }
      if (ps[0] && !mewyNalot(W, f, { ped: ps[0].pid }, 'samo')) W.sceneMew = 1; arm(W, { pistol: 10 }); P.weapon = null; },
    ok: (W) => !!me(W).foot && !!W.sceneMew && !!(W.mewy && W.mewy.cur && W.mewy.cur.ped != null) });
  L.push({ id: 'mewy-zemsta', map: 'zatoka', zg: ['Z514'], day: { h: 12 }, title: 'Rozjedź mewę — stado leci za Tobą',
    check: 'Jedź prosto (↑) w stado mew na deptaku: jedna zostaje pod kołami, a całe stado krąży nad Tobą i dziobie — w aucie tylko skrzeczy i stuka, wysiądź (E), '
      + 'a dziobie po głowie (zdrowie w dół, nigdy do zera); ucieknij 16 b od stada albo przeczekaj 12 s — odpuszczą (to samo po strzale przy stadzie).',
    setup: (W) => { const P = me(W), V = P.car; let put = null;   // (the promenade's flock, else the car park's: no car drives on the beach's sand)
      const Fs = mewyStada().filter((F) => F.mewy === 2).concat(mewyStada().filter((F) => !F.mewy));
      for (const F of Fs) { if (put) break; for (const [dx, dy, h] of [[-3, 0, 90], [3, 0, 270], [0, -3, 0], [0, 3, 180]]) { const x = F.x + dx, y = F.y + dy;
        if ([[0, 0], [0.5, 0.5], [-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5]].every(([u, v]) => free(x + u, y + v)) && !W.veh.some((U) => U !== V && Math.hypot(U.st.x - x, U.st.y - y) < 1.5)) { put = [x, y, h]; break; } } }
      if (!put) return; P.foot = null; P.entering = null; P.dead = 0;
      Object.assign(V.st, { x: put[0], y: put[1], heading: put[2], phi: put[2], v: 0, delta: 0, yaw: 0, spin: 0, w: 0 }); V.lay = 0; V.air = null; W.sceneMewZ = 1; },
    ok: (W) => !!me(W).car && !me(W).foot && !!W.sceneMewZ });
  L.push({ id: 'zemsta-rodzina', map: 'zatoka', zg: ['Z514'], day: { h: 12 }, title: 'Zemsta rodziny: szwagier-dresiarz z kolegami po Ciebie',
    check: 'Pasek: „Szwagier … z kolegami jedzie (albo idzie) po Ciebie — za szwagra, którego rozjechałeś”, zaraz potem słowo wujka; po chwili zza rogu nadjeżdżają '
      + 'w bordowych dresach (2–3, z pistoletami) i polują na Ciebie — w grze przychodzą sami, kilka minut po tym, jak kogoś zabijesz (rzadko, tylko gdy grasz sam).',
    setup: (W) => { const P = me(W); arm(W, { pistol: 20, mg: 30 }); const Z = W.zemsta || (W.zemsta = { m: {}, cE: null, n: 0 });
      Z.m[P.id] = { n: 1, c: W.cycle, rew: 0, kiedy: W.cycle }; W.sceneZem = !gangStart(W, P.id, 'rodzina', ZEMROW); },
    ok: (W) => !!W.sceneZem && !!(W.gang && W.gang.on && W.gang.on.row === 'rodzina' && W.gang.on.low.length >= 2) });
  return L;
})(SCENY.kit));
