// @furki rank=2065 view
// furki — Z274 (zarc, D1180; STOPLANE, traffic.js jDist): the right turn from an avenue's outer lane at a red light. Until v270 a car there
// was on its turn's arc before its stop window and turned on red (the light, a shut street never checked). You on the corner's pavement of
// aleja zachodnia and obwodnica południowa (miasto 7,0); a car comes down the avenue's outer lane to turn right onto the ring, its light
// red from this step: it stops at its line and turns on green. The check runs in the core alone (scenes_test.js).
SCENY.push({ id: 'aleja-czerwone', map: 'miasto', zg: ['Z274'], night: false, title: 'Prawoskręt z alei na czerwonym: auto czeka przy linii',
  check: 'Stoisz na rogu alei zachodniej i obwodnicy południowej; auto jedzie zewnętrznym pasem alei, żeby skręcić w prawo, a światło właśnie '
    + 'zmieniło się na czerwone. Staje przy swojej linii, przed łukiem skrętu, i skręca dopiero na zielonym (do v270 skręcało w biegu na czerwonym).',
  setup: (W) => { const N = [...CITYNET.nodes.values()].find((q) => q.i === 7 && q.j === 0); if (!N) return; const L = TRAFFIC.light, P = L.green + L.amber + L.red + L.flash;
    SCENY.kit.stand(W, N.x - 4.3, N.y + 3.3, 180, { clear: 1 });   // (the corner's pavement, the car's stop line in view)
    for (let k = 0; k < P && lightPhase(W, 7, 0).nsT !== L.green + L.amber; k++) W.cycle++;   // (its light red from this step)
    const J = junctionAhead(N.x, N.y + 9, 'S'), [ox] = laneOff('S', N.x, N.y + 9, 9), y = N.y + stopBox(J, 'S') + VT.B.L / 2 + 3;
    W.veh.push({ uid: W.nextUid++, id: 'B', t: VT.B, st: { v: 0.15, heading: 180, phi: 180, delta: 0, yaw: 0, spin: 0, x: N.x + ox, y, w: 0 }, dmg: 0, state: 'ok',
      ai: { lane: 9, d: 'S', turn: 'W', turnFor: '7,0', arc: null, wait: 0, hit: 0, cruise: 0.15 } }); },
  ok: (W) => SCENY.kit.footOK(W) && lightPhase(W, 7, 0).ns === 'r' });
