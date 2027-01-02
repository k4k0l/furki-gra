// @furki rank=2096 view
// furki — v281g (Z490, Z512, Z503, Z504; D2520–D2539; PLAN-RAMY §3 pt 3: a feature's own scenes file): the helicopter at the military base
// (smiglowiec.js) — the take-off, out of fuel over its pad, out of fuel over the town; the old plane driven as a crawling car (samolot.js); the
// boats round Mewia and along the old port (lodzie.js); a shoal and a pod of dolphins under the surface (ryby.js).
SCENY.push(...(({ me, stand }) => {
  const L = [];
  const boat = (W, id, x, y, h) => { const P = me(W), V = { id, t: VT[id], st: { v: 0, heading: h, phi: h, delta: 0, yaw: 0, spin: 0, x, y, w: 0 }, dmg: 0, state: 'ok', fireT: 0 };
    W.veh.push(V); P.foot = null; P.entering = null; P.car = V; P.dead = 0; P.busted = 0; return V; };
  const beside = (W, k, ax, ay) => {   // your motorboat just beside the boat of class k nearest (ax, ay), heading as it goes (in the water: its lane is clear of the banks)
    const b = lodzAll(W.cycle).filter((q) => q.k === k).sort((p, q) => Math.hypot(p.x - ax, p.y - ay) - Math.hypot(q.x - ax, q.y - ay))[0], a = b.h * D2R;
    for (const s of [1, -1]) { const x = b.x + Math.cos(a) * 2.6 * s + Math.sin(a) * 1.5, y = b.y - Math.sin(a) * 2.6 * s + Math.cos(a) * 1.5;
      if (inWater(x, y) && inWater(x + 1, y) && inWater(x - 1, y) && inWater(x, y + 1) && inWater(x, y - 1)) return boat(W, 'SPEED', x, y, b.h); }
    return boat(W, 'SPEED', ax, ay, b.h); };
  L.push({ id: 'smiglowiec-start', map: 'zatoka', zg: ['Z490'], day: { h: 12 }, title: 'Śmigłowiec z jednostki: start i lot nad miastem',
    check: 'Siedzisz w śmigłowcu na lądowisku jednostki z rozkręconym wirnikiem: ↑ — wznosi się (cień odjeżdża w bok i maleje), leci naprzód nad dachami, ←→ obraca, '
      + 'spacja opuszcza go nad ulicą aż do ziemi, a w rogu pasek PALIWO ubywa; na dachu nie usiądzie, a E w powietrzu mówi „Za wysoko”.',
    setup: (W) => { const [px, py] = heliLotPad(); stand(W, px + 2.2, py, 270, { clear: 3 }); heliLotPut(W, me(W), { rpm: 1, z: 0 }); },
    ok: (W) => !!heliLotOf(W, me(W)) && heliLotOf(W, me(W)).heli.rpm >= 0.95 });
  L.push({ id: 'smiglowiec-ladowisko', map: 'zatoka', zg: ['Z490'], day: { h: 12 }, title: 'Koniec paliwa nad lądowiskiem — siada',
    check: 'Wisisz wysoko nad swoim lądowiskiem z resztką paliwa: za chwilę pasek dochodzi do zera, pasek komunikatów mówi, że śmigłowiec sam siada, i wirnik '
      + 'na wolnych obrotach opuszcza go łagodnie na H — klawisze nic nie robią, a po wylądowaniu paliwo się dolewa.',
    setup: (W) => { const [px, py] = heliLotPad(); stand(W, px + 2.2, py, 270, { clear: 3 }); heliLotPut(W, me(W), { rpm: 1, z: HELIL.cruise, fuel: 45 }); },
    ok: (W) => { const V = heliLotOf(W, me(W)); return !!V && V.heli.z > 6 && V.heli.fuel <= 45; } });
  L.push({ id: 'smiglowiec-wybuch', map: 'zatoka', zg: ['Z490'], day: { h: 12 }, title: 'Koniec paliwa nad miastem — wybuch w powietrzu',
    check: 'Lecisz wysoko nad ulicą daleko od lądowiska z paliwem na trzy sekundy: gdy się skończy, śmigłowiec wybucha w powietrzu (kula ognia, odłamki, wstrząs), '
      + 'giniesz, a płonący wrak spada, kręcąc się, i rozbija się na ulicy wybuchem.',
    setup: (W) => { const [px] = heliLotPad(); stand(W, px, 140, 0, { clear: 3 }); heliLotPut(W, me(W), { x: px, y: 140, rpm: 1, z: HELIL.cruise, fuel: 70 }); },
    ok: (W) => { const V = heliLotOf(W, me(W)); return !!V && V.heli.z > 6 && !!V.air; } });
  L.push({ id: 'samolot-jazda', map: 'zatoka', zg: ['Z512'], day: { h: 20 }, title: 'Stary samolot jedzie jak bardzo wolne auto',
    check: 'Siedzisz w starym dwupłatowcu w otwartym hangarze lotniska: ↑ — śmigło się kręci, samolot wytacza się z hangaru ledwo szybciej od piechura, skręca jak auto, '
      + 'a na pasie startowym na pełnym gazie nigdy się nie wznosi (po chwili pasek mówi, że już nie poleci).',
    setup: (W) => { const [x, y] = CITY.airfield.duster.park; stand(W, x + 2.2, y + 1.5, 270, { clear: 3 }); let V = W.veh.find((U) => U.t.samolot);
      if (!V) { V = samolotNew(); W.veh.push(V); } const P = me(W); P.foot = null; P.entering = null; P.car = V; },
    ok: (W) => { const P = me(W); return !P.foot && !!P.car && !!P.car.t.samolot; } });
  L.push({ id: 'lodzie-mewia', map: 'zatoka', zg: ['Z503'], day: { h: 12 }, water: true, title: 'Żaglówki i motorówki wokół wyspy Mewia',
    check: 'Stoisz motorówką na zatoce przy wyspie Mewia: wokół niej powoli krążą trzy żaglówki z żaglem po zawietrznej, a szerzej, dużo szybciej, przelatują motorówki '
      + 'z białym kilwaterem; wpłyń w którąś — odbijasz się od jej burty.',
    setup: (W) => beside(W, 'zaglowka', 280, 97.5), ok: (W) => { const P = me(W); return !P.foot && !!P.car && !!P.car.t.boat; } });
  L.push({ id: 'lodzie-port', map: 'zatoka', zg: ['Z503'], day: { h: 12 }, water: true, title: 'Kutry wzdłuż starego portu',
    check: 'Stoisz motorówką przed starym portem: wzdłuż brzegu i z powrotem dalej w morzu płyną kutry rybackie — wolniejsze od motorówek, szybsze od żaglówek, '
      + 'z siecią na pokładzie i dymiącym kominem.',
    setup: (W) => beside(W, 'lodz', 150, 42), ok: (W) => { const P = me(W); return !P.foot && !!P.car && !!P.car.t.boat; } });
  L.push({ id: 'ryby-lawica', map: 'zatoka', zg: ['Z504'], day: { h: 12 }, title: 'Ławica ryb przepływa przy plaży',
    check: 'Stoisz na plaży: w wodzie przed Tobą przepływa pod powierzchnią ławica małych ciemnych ryb klinem jak gęsi za przewodnikiem, '
      + 'falując i błyskając srebrem — takie przepłynięcia zdarzają się same co kilka minut.',
    setup: (W) => { stand(W, 250.8, 97, 90, { clear: 2 }); rybyForce('ryby', 253.4, 99, 0, W.cycle); }, ok: (W) => RYBY.force.length > 0 });
  L.push({ id: 'ryby-delfiny', map: 'zatoka', zg: ['Z504'], day: { h: 12 }, water: true, title: 'Delfiny płyną z Twoją łodzią',
    check: 'Stoisz motorówką na zatoce, przed Tobą stado delfinów wynurza się po kolei z pluskiem; ruszaj szybko (↑) obok nich, a przez chwilę popłyną '
      + 'przy Twoim dziobie jak gęsi za lodziarzem, potem zanurkują i znikną.',
    setup: (W) => { boat(W, 'SPEED', 274, 64, 0); rybyForce('delfiny', 276.2, 67, 0, W.cycle); }, ok: (W) => RYBY.force.length > 0 });
  return L;
})(SCENY.kit));
