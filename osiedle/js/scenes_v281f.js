// @furki rank=2095 view
// furki — v281f (Z494 Z502 Z508 Z509; D2500–D2504; PLAN-RAMY §3 pt 3: a feature's own scenes file): the town's traffic with characters — a
// daydreamer's rear-end and the drivers' row (stluczka.js), the zebras at lit junctions and a car through the red (pasy.js), the reckless
// overtaker and the grandpa (charakter.js), the first car ordinary and a sports car to steal (pierwsze.js). Each on „zatoka”, the first
// place that fits by the start; the rare thing happens at once (a scene's own world flags: W.stlTak, W.stlBojka).
SCENY.push(...(({ me, clear, stand }) => {
  const L = [], st = () => CITY.places.start;
  const free = (x, y) => !inWater(x, y) && !fixedNear(x, y, x, y).some((F) => F.kind !== 'tree' && x > F.x0 - 0.12 && x < F.x1 + 0.12 && y > F.y0 - 0.12 && y < F.y1 + 0.12);
  const prosta = (len) => { const S = st(); let best = null;   // a two-way street of one lane a side (along x), len b between its junctions, nearest the start
    for (const [k, line] of CITYNET.lines) { if (k[0] !== 'h') continue; const y = +k.slice(1), Ns = line.slice().sort((a, b) => a.x - b.x);
      for (let i = 0; i + 1 < Ns.length; i++) { const a = Ns[i], b = Ns[i + 1], mx = (a.x + b.x) / 2; if (b.x - a.x < len || a.bend || b.bend || !(a.ex && a.ex.E) || !(b.ex && b.ex.W)) continue;
        const e0 = laneOff('E', mx, y, 0), e9 = laneOff('E', mx, y, 9), w0 = laneOff('W', mx, y, 0); if (Math.abs(e0[1]) > 0.8 || Math.abs(e9[1] - e0[1]) > 0.01 || e0[1] * w0[1] >= 0) continue;
        if ([-8, -4, 0, 4, 8].some((dx) => inWater(mx + dx, y) || (MEDIANS && medMin('E', mx + dx, y) > 0))) continue;
        const d = Math.hypot(mx - S.x, y - S.y); if (!best || d < best.d) best = { d, y, mx, a: a.x, b: b.x }; } }
    return best; };
  const chodnik = (x, y, s) => { for (let d = 1; d < 6; d += 0.05) { const q = y + s * d; if (onPavement(x, q) && free(x, q)) return [x, q]; } return [x, y + s * 2]; };   // (beside the street)
  const auto = (W, id, x, y, d, o = {}) => {   // a town car with its driver (drvmind.js driverOf) on lane 0 of the street whose line is (x, y)
    const uid = W.nextUid++, drv = driverOf(W, uid, x, y), [ox, oy] = laneOff(d, x, y, 0), h = DIRS[d][2];   // (no character: the scene names it)
    if (o.ch) drv.ch = o.ch; if (o.cruise) drv.cruise = o.cruise; if (o.arch) drv.arch = o.arch;
    const V = { uid, id, t: VT[id], st: { v: o.v ?? drv.cruise * 0.8, heading: h, phi: h, delta: 0, yaw: 0, spin: 0, x: x + ox, y: y + oy, w: 0 }, dmg: 0, state: 'ok', fireT: 0,
      ai: { lane: 0, d, turn: null, arc: null, wait: 0, hit: 0, cruise: drv.cruise, drv } }; W.veh.push(V); return V; };
  const tu = (W, len, s = 1) => { const R = prosta(len); if (!R) return null; clear(W, R.mx, R.y, 14); const [x, y] = chodnik(R.mx + 1, R.y, s); stand(W, x, y, 270, { clear: 0.6 }); return R; };   // (s: north 1, south −1)
  const gapa = (W, fight) => { const R = tu(W, 22, -1); if (!R) return; W.stlTak = 1; if (fight) W.stlBojka = 1;   // (this world's own odds: both drivers out, the fight)
    const U = auto(W, 'C', R.mx - 0.6, R.y, 'E', { cruise: 0.05, v: 0.05, arch: 'retiree' }), V = auto(W, 'B', R.mx - 4.4, R.y, 'E', { cruise: 0.17, v: 0.15, arch: fight ? 'seba' : 'commuter' });
    V.ai.gapa = { U, c: W.cycle }; W.sceneStl = [V, U]; };
  L.push({ id: 'stluczka-gapa', map: 'zatoka', zg: ['Z494'], day: { h: 12 }, title: 'Stłuczka: zagapiony wjeżdża w kufer, kierowcy się kłócą',
    check: 'Przed Tobą wolny maluch, za nim kierowca z telefonem nie hamuje i wjeżdża mu w tył (światła awaryjne, w pasku „stłuczka”); obaj wysiadają, '
      + 'schodzą się między autami i drą się na siebie, a po kilku sekundach wsiadają i odjeżdżają — w mieście zdarza się to rzadko (kilka minut), a ze ?stluczka=0 nigdy.',
    setup: (W) => gapa(W, false), ok: (W) => !!(W.sceneStl && W.sceneStl[0].ai && W.sceneStl[0].ai.gapa) && !!me(W).foot });
  L.push({ id: 'stluczka-bojka', map: 'zatoka', zg: ['Z494'], day: { h: 12 }, title: 'Stłuczka kończy się bójką kierowców',
    check: 'Jak w „stluczka-gapa”, ale kierowca z tylnego auta to Seba: po pierwszej wymianie zdań bije drugiego, ten pada na asfalt i po chwili wstaje '
      + '(w pasku „kierowcy biją się po stłuczce”); strzel obok, a obaj uciekają od aut.',
    setup: (W) => gapa(W, true), ok: (W) => !!(W.sceneStl && W.sceneStl[0].ai && W.sceneStl[0].ai.gapa) && !!me(W).foot });
  const redLeft = (W, J) => { const ph = lightPhase(W, J.i, J.j), Lt = TRAFFIC.light, end = Lt.green + Lt.amber + Lt.red;   // → [axis, steps of red left] (the longer)
    const ns = ph.ns === 'r' ? end - ph.nsT : 0, ew = ph.ew === 'r' ? end - ph.ewT : 0; return ns >= ew ? ['ns', ns] : ['ew', ew]; };
  const jx = (W) => { const S = st(), near = (N) => Math.hypot(N.x - S.x, N.y - S.y);   // a lit four-way junction nearest the start, red for one way ≥ 110 steps more
    return [...CITYNET.nodes.values()].filter((N) => !N.dead && !N.bend && !N.nolight && N.ex.N && N.ex.S && N.ex.E && N.ex.W && !(MEDIANS && medMin('N', N.x, N.y - 4) > 0)
      && !(MEDIANS && medMin('E', N.x - 4, N.y) > 0) && redLeft(W, N)[1] >= 110).sort((a, b) => near(a) - near(b))[0]; };
  const crossings = (J) => { const out = [];   // the walkers' crossings at J: { x, y, o, q, l, ci }
    for (const [l, byCi] of CITYCROSS) { const R = ringOf(l); (byCi || []).forEach((opts, ci) => { for (const o of opts || []) { const [x, y] = R[ci], q = pasyOf(x, y, o);
      if (q && q.J === J) out.push({ x, y, o, q, l, ci }); } }); }
    return out; };
  L.push({ id: 'pasy-czerwone', map: 'zatoka', zg: ['Z502'], day: { h: 12 }, title: 'Zebry przy światłach: piesi na zielonym, auto na czerwonym',
    check: 'Na wlotach skrzyżowania ze światłami są białe zebry: jedni piesi idą po nich na swoim zielonym, inni stoją przy krawężniku i czekają, aż im się zapali; '
      + 'jedno auto nie zwalnia i leci na czerwonym prosto w ludzi na pasach (krew, w pasku „leci na czerwonym”) — w mieście rzadko, a ze ?pasy=0 nigdy.',
    setup: (W) => { const J = jx(W); if (!J) return; const ax = redLeft(W, J)[0], d = ax === 'ns' ? 'N' : 'E', [dx, dy] = DIRS[d];
      clear(W, J.x, J.y, 12); const X = crossings(J), onPath = X.filter((c) => c.q.ax !== ax && ((c.x + c.o.tx) / 2 - J.x) * dx + ((c.y + c.o.ty) / 2 - J.y) * dy < 0)
        .sort((a, b) => Math.hypot((a.x + a.o.tx) / 2 - J.x, (a.y + a.o.ty) / 2 - J.y) - Math.hypot((b.x + b.o.tx) / 2 - J.x, (b.y + b.o.ty) / 2 - J.y))[0];
      if (!onPath) return; const c = onPath, mx = (c.x + c.o.tx) / 2, my = (c.y + c.o.ty) / 2, sb = stopBox(J, d);
      const P = stand(W, ...(() => { let best = null; for (let u = -6; u <= 6; u += 0.2) for (let v = -6; v <= 6; v += 0.2) { const x = (J.x + mx) / 2 + u, y = (J.y + my) / 2 + v;
        if (onPavement(x, y) && free(x, y) && (!best || Math.hypot(u, v) < best[2])) best = [x, y, Math.hypot(u, v)]; } return best ? [best[0], best[1]] : [J.x + 3, J.y + 3]; })(), 0, { clear: 0.4 });
      P.heading = Math.atan2(J.x - P.x, J.y - P.y) / D2R;
      const ped = (x, y) => { const p = newPed(W, x, y, 'walk'); if (p) p.picked = true; return p; };
      const lo = laneOff(d, J.x, J.y, 0), len = Math.hypot(c.o.tx - c.x, c.o.ty - c.y), at = ax === 'ns' ? (J.x + lo[0] - c.x) / (c.o.tx - c.x) : (J.y + lo[1] - c.y) / (c.o.ty - c.y);
      for (const u of [-0.45, -0.2, 0.05, 0.3]) { const f = Math.min(0.95, Math.max(0.05, at + u / len)), p = ped(c.x + (c.o.tx - c.x) * f, c.y + (c.o.ty - c.y) * f); if (!p) continue;
        Object.assign(p, { mode: 'cross', lot: c.o.l, ci: c.o.ci, tx: c.o.tx, ty: c.o.ty, cross: [c.o.l, c.o.ci], back: [c.l, c.ci, c.x, c.y], spd: 0.015, pasyZ: 1 }); }   // (on the zebra in
      // its lane, slowly — grannies with their shopping, their green)
      for (const w of X.filter((k) => k.q.ax === ax).slice(0, 3)) { const p = ped(w.x, w.y); if (p) Object.assign(p, { mode: 'pasy', lot: w.l, ci: w.ci, pasy: { o: w.o, q: w.q, t: 0 } }); }
      const lx = ax === 'ns' ? J.x : J.x - sb - 4.5, ly = ax === 'ns' ? J.y - sb - 4.5 : J.y, V = auto(W, 'B', lx, ly, d, { cruise: 0.17, v: 0.16, arch: 'seba' });
      Object.assign(V.ai, { czerw: { k: J.i + ',' + J.j, c: W.cycle + 120 }, turn: d, turnFor: J.i + ',' + J.j }); W.scenePasy = { J, V, ax }; },   // (straight on)
    ok: (W) => !!W.scenePasy && !!W.scenePasy.V.ai && !!W.scenePasy.V.ai.czerw && pasyList().length > 0 && !!me(W).foot });
  L.push({ id: 'wariat-trzeci', map: 'zatoka', zg: ['Z509'], day: { h: 12 }, title: 'Wariat wyprzedza dziadziusia na trzeciego',
    check: 'Przed Tobą dziadziuś wlecze się swoim pasem, a za nim wariat: trąbi, wyjeżdża za oś jezdni i mija go, choć z naprzeciwka jedzie auto — przez chwilę '
      + 'trzy auta obok siebie — po czym wraca na swój pas przed dziadziusiem (ze ?charakter=0 wszyscy jadą grzecznie gęsiego).',
    setup: (W) => { const R = tu(W, 24); if (!R) return; const G = auto(W, 'C', R.mx - 3.2, R.y, 'E', { ch: 'dziadzius', cruise: 0.065, v: 0.065, arch: 'retiree' });
      const V = auto(W, 'B', R.mx - 4.8, R.y, 'E', { ch: 'wariat', cruise: 0.2, v: 0.09, arch: 'seba' }), O = auto(W, 'D', R.mx + 7.5, R.y, 'W', { cruise: 0.13, v: 0.13 });
      W.sceneWar = { G, V, O }; },
    ok: (W) => !!W.sceneWar && W.sceneWar.V.ai.drv.ch === 'wariat' && !!me(W).foot });
  L.push({ id: 'dziadzius', map: 'zatoka', zg: ['Z509'], day: { h: 12 }, title: 'Dziadziuś jedzie bardzo wolno, za nim sznurek aut',
    check: 'Ulicą obok Ciebie dziadziuś jedzie mniej więcej o połowę wolniej niż reszta miasta, a za nim grzecznie wlecze się sznurek aut; nie rusza na żółtym '
      + '— w mieście trafia się rzadko (ze ?charakter=0 nie ma go wcale).',
    setup: (W) => { const R = tu(W, 22); if (!R) return; const G = auto(W, 'C', R.mx - 4, R.y, 'E', { ch: 'dziadzius', cruise: 0.065, v: 0.065, arch: 'retiree' });
      const Q = [-5.4, -6.8].map((dx) => auto(W, 'B', R.mx + dx, R.y, 'E', { cruise: 0.15, v: 0.065, arch: 'commuter' })); W.sceneDz = { G, Q }; },
    ok: (W) => !!W.sceneDz && W.sceneDz.G.ai.drv.ch === 'dziadzius' && !!me(W).foot });
  L.push({ id: 'pierwsze-auto', map: 'zatoka', zg: ['Z508'], day: { h: 12 }, title: 'Pierwsze auto zwykłe, sportowe trzeba ukraść',
    check: 'Zaczynasz w zwykłym aucie B (na prędkościomierzu dobijesz ok. 140 km/h); przed Tobą stoi sportowe A — wysiądź (E), wsiądź do niego i porównaj (dużo szybsze); '
      + 'sportowe trafiają się też rzadko w ruchu, a ze ?pierwsze=0 zaczynasz w A jak dawniej.',
    setup: (W) => { pierwszeStart(W); const S = st(), P = me(W), V = P.car, [ox, oy] = laneOff('N', S.x, S.y, 0); clear(W, S.x + ox, S.y + 2, 4);   // (as the page's start)
      P.foot = null; P.entering = null; Object.assign(V.st, { x: S.x + ox, y: S.y + oy, heading: 0, phi: 0, v: 0, delta: 0, yaw: 0, spin: 0, w: 0 });
      const A = { id: 'A', t: VT.A, st: { v: 0, heading: 0, phi: 0, delta: 0, yaw: 0, spin: 0, x: S.x + ox, y: S.y + oy + 2.6, w: 0 }, dmg: 0, state: 'ok', fireT: 0 }; W.veh.push(A); W.sceneA = A; },
    ok: (W) => { const P = me(W); return !P.foot && !!P.car && P.car.t === VT[pierwszeAuto(st())] && !!W.sceneA && W.veh.includes(W.sceneA); } });
  return L;
})(SCENY.kit));
