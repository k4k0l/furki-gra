// @furki rank=2094 view
// furki — v281n (Z515 the life director, Z517 the pigs' soft edge; D2650–D2661; PLAN-RAMY §3 pt 3: a feature's own scenes file). You stand on
// the pavement at the corner of the Starówka's busiest junction (the junction as the test finds it: most exits, lights, nearest the district's
// middle — the map's data), and the director's rows are started at once (rezStart); the pigs by the farm's wallow. Z369's lying protesters:
// scenes_protest.js (protest-lezy).
SCENY.push(...(({ me, stand, footOK }) => {
  const L = [], on = () => typeof REZ === 'object' && REZ.on;
  function corner(kind) {   // the pavement point nearest the junction of the district `kind` (else of the first district) → [x, y] | null
    const AS = MAPCAP.city && CITY.areas || [], A = AS.find((q) => q.kind === kind) || AS[0]; if (!A || !CITYNET) return null; const mx = (A.x0 + A.x1) / 2, my = (A.y0 + A.y1) / 2;
    const J = CITYNET.junctions.filter((N) => !N.dead && N.n >= 3 && N.x > A.x0 + 4 && N.x < A.x1 - 4 && N.y > A.y0 + 4 && N.y < A.y1 - 4 && !wetRaw(N.x, N.y)); if (!J.length) return null;
    const sc = (N) => (N.nolight ? 0 : 1000) + N.n * 100 - Math.hypot(N.x - mx, N.y - my), N = J.reduce((b, q) => (sc(q) > sc(b) ? q : b)); let best = null, bd = 1e9;
    for (const l of LOTS) for (const r of ringOf(l)) { const d = Math.hypot(r[0] - N.x, r[1] - N.y); if (d < bd) { bd = d; best = r; } } return best; }
  function here(W, kind = 'stare') { const c = corner(kind); if (c) stand(W, c[0], c[1], 0, { clear: 0.3 }); return me(W); }
  function two(W) {   // two walkers on your block's pavement, 2.5 b apart in your frame (for a meeting now)
    const P = me(W), f = P.foot, l = LOTS.find((q) => ringOf(q).some((r) => Math.hypot(r[0] - f.x, r[1] - f.y) < 0.05)); if (!l) return;
    const rg = ringOf(l), i = rg.findIndex((r) => Math.hypot(r[0] - f.x, r[1] - f.y) < 0.05), a = rg[i], b = rg[(i + 1) % 4], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    for (const u of [1.2, 3.7]) { const t = Math.min(u, d - 0.3), p = newPed(W, a[0] + (b[0] - a[0]) * t / d, a[1] + (b[1] - a[1]) * t / d, 'walk'); p.lot = l; p.ci = (i + 1) % 4; p.tx = b[0]; p.ty = b[1]; } }
  const did = (W, k) => !!W.rez && W.rez.log.some((e) => e.k === k);
  L.push({ id: 'rez-stoj', map: 'zatoka', zg: ['Z515'], day: { h: 12 }, title: 'Stoisz na rogu — miasto żyje samo',
    check: 'Nie dotykaj klawiszy przez minutę: co kilkanaście sekund w kadrze dzieje się coś samo — dwoje się spotyka i gada, ktoś się kłóci (czasem '
      + 'popchnie), ktoś drze się do telefonu, przechodzi ktoś z psem, ktoś wbiega i krzyczy, że uciekł mu autobus, żebrak podchodzi po złotówkę, kierowca '
      + 'wychyla się przez okno, czasem auto psuje się na pasie. Ruszysz się — reżyser przestaje (z ?rez=0 jest tylko to, co miasto robi samo).',
    setup: (W) => { here(W); },
    ok: (W) => footOK(W) && on() });
  L.push({ id: 'rez-klotnia', map: 'zatoka', zg: ['Z515'], day: { h: 12 }, title: 'Dwóch przechodniów kłóci się obok ciebie',
    check: 'Obok Ciebie jeden przechodzień podchodzi do drugiego i zaczynają się kłócić — nad każdym jego słowa („Co się gapisz, kurwa?!” — „A co, nie '
      + 'wolno?!” albo o dwie dychy, albo o miejsce parkingowe); po kilku sekundach jeden czasem popchnie drugiego, ten pada i wstaje.',
    setup: (W) => { const P = here(W); two(W); rezStart(W, P, 'klotnia'); },
    ok: (W) => footOK(W) && on() && did(W, 'klotnia') });
  L.push({ id: 'rez-pies', map: 'zatoka', zg: ['Z515'], day: { h: 12 }, title: 'Ktoś przychodzi z psem',
    check: 'Po chwili w kadr wchodzi ktoś z psem na smyczy (z miejsca, którego nie widzisz): pies obwąchuje, a podejdziesz za blisko — szczeka i broni pana.',
    setup: (W) => { const P = here(W); rezStart(W, P, 'pies'); },
    ok: (W) => footOK(W) && on() && did(W, 'pies') });
  L.push({ id: 'rez-zebrak', map: 'zatoka', zg: ['Z515'], day: { h: 12 }, title: 'Żebrak podchodzi po złotówkę',
    check: 'Ktoś podchodzi wprost do Ciebie i staje: „Szefie, złotóweczka?”, „Poratujesz na bułkę?” albo „Masz szluga, brat?”. To samo, gdy stoisz autem — podchodzi do szyby.',
    setup: (W) => { const P = here(W, 'osiedle'); rezStart(W, P, 'zebrak'); },
    ok: (W) => footOK(W) && on() && did(W, 'zebrak') });
  L.push({ id: 'rez-spoznienie', map: 'zatoka', zg: ['Z515'], day: { h: 12 }, title: 'Ktoś wbiega — uciekł mu autobus',
    check: 'Ktoś wbiega biegiem w kadr, staje i krzyczy: „Kurwa, uciekł mi!”, „No i po autobusie…” albo „Szef mnie zabije…”, potem idzie dalej.',
    setup: (W) => { const P = here(W, 'srodmiescie'); rezStart(W, P, 'spoznienie'); },
    ok: (W) => footOK(W) && on() && did(W, 'spoznienie') });
  L.push({ id: 'swinie-poza-blotem', map: 'zatoka', zg: ['Z517'], day: { h: 12 }, title: 'Świnie wychodzą trochę z błota i wracają',
    check: 'Stań przy kałuży błota na podwórzu gospodarstwa i poczekaj minutę: świnie taplają się w błocie, ale co jakiś czas któraś wychodzi na trawę '
      + 'obok (do ok. metra od brzegu), ryje tam i wraca — nigdy za płot ani w ścianę, w trawie się nie tarza. Z ?pigroam=0 trzymają się dokładnego obrysu jak dawniej.',
    setup: (W) => { const F = typeof ZOOMAP === 'object' && ZOOMAP && ZOOMAP.wallows && ZOOMAP.wallows.find((w) => w.farm); if (!F) return;
      stand(W, F.x + F.r + 2.6, F.y, 270, { clear: 0.3 }); if (!W.zoo) W.zoo = zooWorld(W); },
    ok: (W) => footOK(W) && typeof PIGS === 'object' && PIGS.roam > 0 && !!W.zoo });
  return L; })(SCENY.kit));
